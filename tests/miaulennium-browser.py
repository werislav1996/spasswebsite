"""Playwright + lokales Chrome. Eigener HTTP-Ursprung und frische Browserprofile."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

repo = Path(__file__).resolve().parents[1]
shots = os.environ.get('MIA_SHOTS')

class Site(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def do_GET(self):
        if not self.path.startswith('/spasswebsite/'):
            return self.send_error(404)
        self.path = self.path[len('/spasswebsite'):]
        super().do_GET()

def snap(page, name):
    if shots:
        page.screenshot(path=Path(shots) / (name+'.jpg'), quality=92)

def click(page, value):
    page.locator('[data-page="'+value+'"]').first.click()

def start(page):
    click(page, 'quick')
    page.wait_for_function('MIA.session().view.r.info.render.calls>0')
    snap(page, 'Sofortspiel')
    click(page, 'begin')
    page.wait_for_function('MIA.session().game?.time > .05')
    assert page.evaluate('MIA.session().sound.clips.teams.duration>17')
    print('Spiel', page.evaluate('MIA.session().game.map.name'), page.evaluate('document.pointerLockElement?.id'))

def test(browser, url):
    page=browser.new_page(viewport=dict(width=1366,height=768))
    errors=[]
    page.on("pageerror",lambda e: (print('ERROR',e),errors.append(str(e))))
    page.on('response',lambda r: errors.append(r.url[:90]) if r.status>=400 and not r.url.endswith('favicon.ico') else None)
    page.set_default_timeout(15000)
    page.goto(url)
    page.keyboard.press('/')
    page.locator('#search-input').fill('Capture the Can')
    page.locator('.projects [data-game=miaulennium] a').click()
    page.wait_for_url(url+'miaulennium/index.html')
    page.evaluate('document.fonts.ready')
    snap(page,'Hauptmenue')
    for key in ['actor','weapon','stats','help','settings','atlas','tournament']:
        click(page,key)
        if key=='settings':
            page.locator('[data-pref="invert"]').check()
            page.locator('[data-field=cross]').select_option('2')
        if key in ['actor','weapon','atlas']:
            page.locator('[data-pick="3"]').click()
            page.wait_for_timeout(250)
            snap(page,key)
        click(page,'home')
    page.reload()
    assert page.evaluate('MIA.session().settings.invert && MIA.session().settings.cross===2')
    start(page)
    before=page.evaluate('MIA.session().game.player.ammo[2]')
    if not page.evaluate('!!document.pointerLockElement'):
        page.mouse.move(660,352)
    page.mouse.down()
    page.wait_for_function('initial=>MIA.session().game.player.ammo[2]<initial',arg=before)
    page.keyboard.down('w')
    page.wait_for_timeout(350)
    page.mouse.up()
    page.keyboard.up('w')
    assert page.evaluate('document.pointerLockElement?.id==="game"')
    snap(page,'Im-Spiel')
    page.keyboard.down('Tab')
    page.wait_for_selector('#board:visible')
    assert page.locator('#board tbody tr').count()==8
    page.keyboard.up('Tab')
    page.keyboard.press('Escape')
    page.wait_for_function('MIA.session().paused')
    t=page.evaluate('MIA.session().game.time')
    page.wait_for_timeout(200)
    assert t==page.evaluate('MIA.session().game.time')
    click(page,'resume')
    page.wait_for_function('!MIA.session().paused')
    page.keyboard.press('Escape')
    click(page,'exit')
    click(page,'tournament')
    click(page,'begin')
    page.wait_for_function('MIA.session().game?.time>0')
    # Den Endzustand gezielt erreichen, keine Aussage über die Spielstärke.
    page.evaluate('''() => {
        const g=MIA.session().game;
        g.player.score=g.limit-1;g.actors[1].grace=0;
        g.hurt(g.actors[1],g.player,500,2);g.check();
    }''')
    page.wait_for_selector('[data-page=next]')
    snap(page,'Ligawertung')
    click(page,'next')
    assert page.evaluate('MIA.session().game.options.stage===1')
    page.reload()
    assert page.evaluate('MIA.session().stats.stage===1')
    click(page,'tournament')
    assert page.locator('[data-pick="1"]').is_enabled()
    assert not page.locator('[data-pick="2"]').is_enabled()
    click(page,'home')
    with page.expect_download() as info:
        page.locator('[download]').click()
    file=Path(info.value.path())
    assert file.read_bytes()==(repo/'miaulennium'/'MIAULENNIUM.html').read_bytes()
    page.locator('.exit[href*="index.html"]').click()
    page.wait_for_url(url+'index.html#spiele')
    assert page.locator('.recent-grid [data-game=miaulennium]').count()==1
    page.context.set_offline(True)
    for doc in ['index.html','MIAULENNIUM.html']:
        page.goto((repo/'miaulennium'/doc).as_uri())
        start(page)
        assert page.evaluate('MIA.session().game.actors.length===8')
        if doc=='MIAULENNIUM.html':
            assert page.evaluate('MIA.offline && !document.querySelector("script[src],link[rel=stylesheet]")')
            assert not page.evaluate("performance.getEntriesByType('resource').some(e=>/^https?:/.test(e.name))")
    page.close()
    assert not errors, errors

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=repo))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
            print('Chrome',browser.version)
            test(browser,f'http://127.0.0.1:{server.server_port}/spasswebsite/')
            browser.close()
    finally:
        server.shutdown()
