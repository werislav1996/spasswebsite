"""Echte UI im Gefecht. Nur das Auslesen des Spiels ist instrumentiert."""
from argparse import ArgumentParser
from threading import Thread
from functools import partial
from pathlib import Path
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from umbau import Site, GAME, PAD, INIT

def check(browser, url, w, h, folder=None):
    mobile = w < 500 or h < 500
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=mobile, is_mobile=mobile)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.add_init_script(INIT + PAD)
    p.set_default_timeout(16000)
    p.goto(url)
    p.wait_for_selector('#swissman:visible', timeout=65000)
    choose = p.tap if mobile else p.click
    choose('#practice')
    def wait(q):
        p.wait_for_function('()=>{const v=readTest();return ' + q + '}')
    def press(*buttons,frames=3):
        p.evaluate('o=>samplePad(o)',dict(buttons=buttons,frames=frames))
    def read():
        return p.evaluate('readTest()')
    def ready():
        wait("v.mode==='play'&&v.ready")
    def bounds():
        p.wait_for_selector('#montage.bereit')
        blocked=p.eval_on_selector_all('#montage button', '''buttons=>buttons.flatMap(b=>{
         const r=b.getBoundingClientRect(),a=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
         return r.left<0||r.top<0||r.right>innerWidth+.1||r.bottom>innerHeight+.1||!b.contains(a)?[b.textContent]:[]
        })''')
        assert not blocked, (w,h,blocked)
    ready()
    p.keyboard.press('3')
    wait("v.gun.id==='bow'");ready()
    p.keyboard.press('u');bounds()
    before=read()['gun']
    choose('[data-part=load]');choose('[data-value=explosive]');bounds()
    assert before==read()['gun']
    assert 'Explosivbolzen' in p.locator('#montage .wahl p').inner_text()
    choose('[data-action=back]');ready()
    assert before==read()['gun']
    if mobile:
        p.keyboard.press('u');bounds()
        choose('[data-part=load]');choose('[data-value=explosive]');bounds()
        p.wait_for_timeout(420)
        if folder:
            folder.mkdir(parents=True,exist_ok=True)
            p.screenshot(path=folder/f'ladung-{w}.jpg',quality=89)
        choose('[data-action=ok]')
    else:
        press(12,frames=24);press();bounds()
        press(12);press()
        assert p.locator('#montage [data-part=load]').get_attribute('aria-pressed')=='true'
        press(15);press()
        assert p.locator('#montage [data-value=explosive]').get_attribute('aria-pressed')=='true'
        press(0);press()
    wait('v.reload')
    assert not read()['gun'].get('rounds')
    ready()
    assert read()['gun']['rounds']==['explosive']
    assert not read()['shots']
    p.keyboard.press('Shift+Digit5');wait("v.gun.id==='fern'");ready()
    p.keyboard.press('u');bounds()
    choose('[data-part=muzzle]');choose('[data-value=suppressor]')
    choose('[data-part=load]');choose('[data-value=fire]');bounds()
    choose('[data-action=ok]');wait('v.reload');ready()
    assert read()['gun']['silencer'] and set(read()['gun']['rounds'])=={'fire'}
    if mobile:
        choose('[data-key=aim]');wait('v.aim>.7')
        choose('[data-key=fire]');wait('v.shots===1')
    assert not errors, errors
    print(w,h,'Vorschau, Abbruch, Explosivbolzen, Dämpfer und Brand geladen.',flush=True)
    p.close()

if __name__=='__main__':
    cli=ArgumentParser(description=__doc__)
    cli.add_argument('--shots',type=Path)
    args=cli.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as web,sync_playwright() as pw:
        Thread(target=web.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        try:
            for w,h in [(390,844),(844,390),(1366,768)]:
                check(browser,f'http://127.0.0.1:{web.server_port}/fehldruck/',w,h,args.shots)
        finally:
            browser.close();web.shutdown()
