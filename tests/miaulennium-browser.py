"""Playwright + lokales Chrome. Eigener HTTP-Ursprung und frische Browserprofile."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
from pathlib import Path
from tempfile import TemporaryDirectory
import os
from playwright.sync_api import sync_playwright

repo = Path(__file__).resolve().parents[1]
shots = os.environ.get('MIA_SHOTS')

class Site(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def copyfile(self, source, outputfile):
        # Beim Absprung aus dem Katalog stoppt Chrome ausstehende Vorschaubilder.
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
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

def test(browser, url, download_dir):
    page=browser.new_page(viewport=dict(width=1366,height=768))
    errors=[]
    page.on("pageerror",lambda e: (print('ERROR',e),errors.append(str(e))))
    page.on('response',lambda r: errors.append(r.url[:90]) if r.status>=400 and not r.url.endswith('favicon.ico') else None)
    page.set_default_timeout(35000)
    page.goto(url)
    # Vor der Umbenennung gespeicherte ID und Einstellungen in einem isolierten Profil.
    page.evaluate("""() => {
        localStorage.setItem('nassfutter.favorites', JSON.stringify(['miaulennium']));
        localStorage.setItem('nassfutter.miaulennium.v1', JSON.stringify({stats:{frags:27},settings:{sfx:54}}));
    }""")
    page.reload()
    page.keyboard.press('/')
    card=page.locator('.projects [data-game=miaulennium]')
    assert card.locator('.project-title').text_content()=='Unreal Tedament'
    assert card.locator('.save').get_attribute('aria-pressed')=='true'
    for query in ['Capture the Can','Miaulennium','Arena Tournament','Unreal Tedament']:
        page.locator('#search-input').fill(query)
        assert card.is_visible(), query
    card.locator('img').evaluate('img => img.decode()')
    snap(page,'Katalog')
    card.locator('a').click()
    page.wait_for_url(url+'miaulennium/index.html')
    page.evaluate('document.fonts.ready')
    assert page.title()=='Unreal Tedament · Nassfutter Studios'
    assert page.get_by_role('img',name='Unreal Tedament',exact=True).is_visible()
    assert page.evaluate('MIA.session().stats.frags===27 && MIA.session().settings.sfx===54')
    snap(page,'Hauptmenue')
    for key in ['actor','weapon','stats','help','settings','atlas','tournament']:
        click(page,key)
        if key=='settings':
            page.locator('[data-pref="invert"]').check()
            page.locator('[data-field=cross]').select_option('2')
        if key=='atlas':
            page.locator('#formation').click()
            page.wait_for_function("MIA.session().view.flyby && document.querySelector('#formation').getAttribute('aria-pressed')==='true'")
            snap(page,'Formationsflug')
            page.locator('#formation').click()
            page.locator('[data-panel-step=camera][data-dir="1"]').click()
            assert page.locator('#cameraIndex').text_content()=='02'
            page.locator('#arenaToggle').click()
        if key in ['actor','weapon','atlas']:
            page.locator('[data-pick="3"]').click()
            if key=='atlas':
                assert page.evaluate('MIA.session().view.map.id===3 && !MIA.session().view.flyby')
            else:
                page.locator('#rotation').click()
                assert page.locator('#rotation').text_content().strip()=='Drehen'
                page.locator('#rotation').click()
                assert page.locator('#rotation').text_content().strip()=='Drehung anhalten'
            page.wait_for_timeout(250)
            snap(page,key)
        click(page,'home')
    page.reload()
    assert page.evaluate('MIA.session().settings.invert && MIA.session().settings.cross===2')
    start(page)
    assert page.evaluate('MIA.session().game.map.id===8 && MIA.session().game.player.weapon===4 && document.getElementById("touch").hidden')
    before=page.evaluate('MIA.session().game.player.ammo[4]')
    if not page.evaluate('!!document.pointerLockElement'):
        page.mouse.move(660,352)
    page.mouse.down()
    page.wait_for_function('initial=>MIA.session().game.player.ammo[4]<initial',arg=before)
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
    click(page,'options')
    page.locator('#overlay [data-pref=music]').fill('27')
    assert page.evaluate('MIA.session().settings.music===27')
    snap(page,'Pause-Optionen')
    click(page,'pause')
    assert page.evaluate('MIA.session().paused && !!document.querySelector(".dialog")')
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
    assert info.value.suggested_filename=='Unreal-Tedament.html'
    file=Path(download_dir)/info.value.suggested_filename
    info.value.save_as(file)
    assert file.read_bytes()==(repo/'miaulennium'/'MIAULENNIUM.html').read_bytes()
    page.locator('.exit[href*="index.html"]').click()
    page.wait_for_url(url+'index.html#spiele')
    assert page.locator('.recent-grid [data-game=miaulennium]').count()==1
    page.context.set_offline(True)
    for doc in ['index.html','MIAULENNIUM.html']:
        # Die heruntergeladene Datei steht in einem leeren Ordner ohne lokale Nachbarressourcen.
        path=file if doc=='MIAULENNIUM.html' else repo/'miaulennium'/doc
        page.goto(path.as_uri())
        assert page.title()=='Unreal Tedament · Nassfutter Studios'
        assert page.locator('.crest').get_attribute('aria-label')=='Unreal Tedament'
        start(page)
        assert page.evaluate('MIA.session().game.actors.length===8')
        if doc=='MIAULENNIUM.html':
            assert page.evaluate('MIA.offline && !document.querySelector("script[src],link[rel=stylesheet]")')
            assert page.evaluate("getComputedStyle(document.getElementById('damage')).display==='grid'")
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
            with TemporaryDirectory() as download_dir:
                test(browser,f'http://127.0.0.1:{server.server_port}/spasswebsite/',download_dir)
            browser.close()
    finally:
        server.shutdown()
