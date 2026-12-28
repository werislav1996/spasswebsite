"""Prüft echte DOM-Eingaben, Touch-Rad und ein simuliertes Standardpad.
Die Simulation läuft in kontrollierten Schritten ohne WebGL-Renderpass.
"""
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler
from bedienung7 import PAD

TEST = """
import {input} from './controls.js'
import {leitstand} from './leitstand.js'
import {newGame,step} from './mission.js'
import {makeGun,current,commitConfig} from './weapons.js'
import {config} from './ausruestung.js'
import {touchLayout} from './touch-layout.js'
import {tastenbild} from './tastenbild.js'
const $=id=>document.getElementById(id)
for(const id of ['loading','menu','modal'])$(id).hidden=true
$('game').hidden=false
const state=()=>s,noop=()=>{},o={sensitivity:1,assist:0},dt=1/120
const s=newGame(true),controls=input(state,()=>o,noop)
const pad=leitstand(state,noop,noop,noop,noop,o,null,null)
touchLayout(controls,noop)
const g=s.w.slots[1]=makeGun('w1887')
s.w.slot=1
if(!commitConfig(s.w,{...config(g),akimbo:true},s.t))throw Error('Waffenpaar')
if(!controls.mobile())$('dragPref').click()
controls.lock()
window.takt=(n=1,tasten=[])=>{
 for(const [n,b] of virtualPad.buttons.entries()){
  b.pressed=tasten.includes(n);b.value=+b.pressed
 }
 for(let j=0;j<n;j++){
  pad.poll(performance.now())
  const i=pad.merge(controls.sample(Infinity),s,dt)
  step(s,i,dt,noop)
 }
 tastenbild(s,null,controls.mobile())
 const gun=current(s.w)
 return [gun.id,!!gun.handwahl,gun.left,gun.mag,s.w.serial]
}
window.start=takt(180)
"""


def pruefen(browser, url, touch):
    page = browser.new_page(viewport={'width': 844, 'height': 390}, has_touch=touch, is_mobile=touch)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.add_init_script(PAD)
    page.route('**/fehldruck/main.js', lambda route: route.fulfill(body=TEST, content_type='text/javascript'))
    page.goto(url)
    page.set_default_timeout(5000)
    assert not errors, errors
    assert page.evaluate('start') == ['w1887', False, 5, 5, 0]
    def tick(n=1, *keys):
        return page.evaluate('a=>takt(...a)', [n, keys])
    if touch:
        def tap(key):
            page.tap(f'#touch [data-key="{key}"]')
        tap('alt')
        assert tick(24)[1]
        tp = page.context.new_cdp_session(page)
        points = []
        for key, name in [('aim', 'Links'), ('fire', 'Rechts')]:
            btn = page.locator(f'#touch [data-key="{key}"]')
            assert btn.get_attribute('aria-label') == name
            box = btn.bounding_box()
            points.append(dict(x=box['x']+box['width']/2, y=box['y']+box['height']/2, id=len(points)+1))
            tp.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=points))
        assert tick()[2:] == [4, 4, 2]
        tp.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
        tick(120)
        tap('aim')
        assert tick()[2:] == [3, 4, 3]
        tap('fire')
        assert tick()[2:] == [3, 3, 4]
        tick(120)
        btn = page.locator('#touch [data-key="swap"]').bounding_box()
        tp.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=[
            dict(x=btn['x']+btn['width']/2, y=btn['y']+btn['height']/2, id=1)]))
        page.wait_for_selector('#weaponWheel:visible')
        tp.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
        ids = []
        for _ in range(14):
            models = page.locator('#sectors [data-weapon]').evaluate_all('list=>list.map(el=>el.dataset.weapon)')
            assert 4 <= len(models) <= 8
            ids.extend(models)
            page.tap('#waffengruppen [data-page="1"]')
        assert len(set(ids)) == len(ids) == 100 and 'dual' not in ids
        assert page.locator('#sectors .equipped').get_attribute('data-weapon') == 'w1887'
    else:
        # Eine vorher gedrückte Zieltaste darf beim Umschalten nicht feuern.
        page.mouse.move(412,212)
        page.mouse.down(button='right')
        tick(24)
        page.keyboard.press('b')
        assert tick(24)[1:] == [True, 5, 5, 0]
        page.keyboard.press('b')
        assert tick(24)[1:] == [False, 5, 5, 0]
        page.mouse.up(button='right')
        tick()
        assert tick(24,6)[1:] == [False, 5, 5, 0]
        assert tick(24,6,5)[1:] == [True, 5, 5, 0]
        tick(24)
        page.mouse.down(button='left')
        page.mouse.down(button='right')
        assert tick()[2:] == [4, 4, 2]
        page.mouse.up(button='right')
        page.mouse.up(button='left')
        tick(120)
        page.mouse.click(412,212,button='right')
        assert tick()[2:] == [4, 3, 3]
        tick(120)
        assert not tick(1,5)[1]
        tick(30)
        assert tick(1,5)[1]
        tick(30)
        assert tick(1,6)[2:] == [3, 3, 4]
        assert tick(1,7)[2:] == [3, 2, 5]
        tick(120)
        assert tick(1,6,7)[2:] == [2, 1, 7]
        tick(120)
        page.keyboard.press('8')
        assert tick(260)[:4] == ['pistol', False, 12, 12]
        assert tick(1,12,5)[1]
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent))
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=which('chromium'))
            for touch in (False, True):
                pruefen(browser, f'http://127.0.0.1:{server.server_port}/fehldruck/', touch)
            browser.close()
        print('Akimbo mit Maus, Touch und Standardpad sowie 100 Modelle auf 14 Seiten geprüft.')
    finally:
        server.shutdown()
        server.server_close()
