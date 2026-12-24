"""Isolierte Bedienprobe an den realen Fahrzeugsitzen im laufenden Spiel.

Der lokale Server ergänzt main.js um die Aufstellung neben dem Fahrzeug
und einen Nur-Lese-Zugriff. Ab dort laufen die unveränderten Bedienelemente,
der reguläre Animationsrahmen und die Simulation. Keine Kampagnenzeitmessung.
"""
from argparse import ArgumentParser
from subprocess import check_output
import json
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME
from bedienung7 import PAD

PROBE = """
window.fahrzeugStart=async ([n,k,stand])=>{
 const {achse,fahrzeugMasse}=await import('./swiss-fuhrpark.js')
 const {face}=await import('./space.js')
 const q=stand||newGame(false,'swiss'+String(n).padStart(2,'0'))
 const v=q.sw.ride.flotte.find(w=>w.id===k)
 if(!stand&&!q.sw.seat){
  const p=achse(v,-fahrzeugMasse(v.kind).w/2-.94,.25)
  Object.assign(q.p,p,{yaw:face(p,v),pitch:-.154})
 }
 begin(q)
}
window.neuladen=async()=>{
 const {lesen}=await import('./swiss-lauf.js')
 const q=lesen(JSON.stringify(s))
 if(!q)throw Error('Ungültiger Sitzstand')
 begin(q)
}
window.vorspulen=async()=>{
 const {step}=await import('./mission.js')
 while(s.sw.flugplatz.sekunden<43&&s.mode==='play')step(s,{},1/120)
}
window.todprobe=()=>{s.p.hp=0;s.mode='dead';render(0)}
window.menueprobe=()=>menu()
window.sitzstand=()=>{
 const v=s.sw.ride.flotte.find(w=>w.id===s.sw.seat)
 const d=v?.optik?-v.optik.y/Math.tan(s.p.pitch):0
 const punkt=v?.optik?[v.optik.x+Math.sin(s.p.yaw)*d,v.optik.z-Math.cos(s.p.yaw)*d]:null
 return {punkt,mode:s.mode,t:s.t,seat:s.sw.seat,state:v?.state,yaw:s.p.yaw,pitch:s.p.pitch,
  winkel:v?.bildwinkel,stufe:v?.stufe,waffe:v?.waffe,hp:s.p.hp,slot:s.w.slot,
  health:!!document.getElementById('health').getClientRects().length,ammo:!!document.getElementById('ammo').getClientRects().length,
  speed:v?.speed,weg:v?.km||v?.meter,zoom:v?.zoom,alt:v?.secondary,blick:v?.look,
  schuss:s.sw.ride.schuss,fuss:s.stats.shots-s.sw.ride.schuss}
}
"""


class Sitz(Handler):
    def do_GET(self):
        if self.path != '/fehldruck/main.js':
            return super().do_GET()
        src = (GAME / 'main.js').read_text('utf8')
        assert src.count('resize();menu()') == 1
        data = src.replace('resize();menu()', PROBE + '\nresize();menu()').encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def pruefen(browser, url, touch, shots):
    w, h = (844, 390) if touch else (1366, 768)
    page = browser.new_page(viewport=dict(width=w, height=h), has_touch=touch, is_mobile=touch)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(15000)
    if not touch:
        page.add_init_script(PAD)
    page.goto(url)
    page.wait_for_selector('#swissman:visible', timeout=65000)
    cdp = page.context.new_cdp_session(page)

    def lesen():
        return page.evaluate('sitzstand()')

    def warte(test):
        try:
            page.wait_for_function('()=>{const v=sitzstand();return ' + test + '}')
        except Exception:
            print('Eingabe', test, lesen(), errors, flush=True)
            raise

    def pad(*buttons, frames=3, axes=(0, 0, 0, 0)):
        page.evaluate('o=>samplePad(o)', dict(buttons=buttons, frames=frames, axes=axes))

    def taste(key):
        if touch:
            button = page.locator(f'#touch button[data-key="{key}"]')
            box = button.bounding_box()
            assert box and 0 <= box['x'] < w and 0 <= box['y'] < h, (key, box)
            button.tap()
        else:
            pad(dict(use=0, alt=5, jump=4, fire=7)[key])
            pad()

    def wische(x, y, dx, dy, seconds):
        def senden(kind, punkte):
            cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': punkte})
        senden('touchStart', [dict(x=x, y=y, id=1)])
        senden('touchMove', [dict(x=x+dx, y=y+dy, id=1)])
        warte('v.t>' + str(lesen()['t'] + seconds))
        senden('touchEnd', [])

    for n, key in [(3, 'car1'), (6, 'heli'), (9, 'heli'), (10, 'ac'), (11, 'tank')]:
        page.evaluate('fahrzeugStart', [n, key, anlauf if n == 10 else None])
        warte("v.mode==='play'&&v.t>.28")
        if not touch:
            pad()
        if n != 3:
            taste('use')
            warte("v.state==='fahrt'")
        anfang = lesen()
        if n == 3:
            taste('alt')
            warte('v.blick')
            taste('alt')
            warte('!v.blick')
        else:
            taste('alt')
            warte("v.waffe==='spreng'" if n == 10 else 'v.alt')
            if touch:
                taste('aim')
                wische(465, 155, 60 if n == 10 else 33, -8, .15)
            else:
                pad(6, axes=(0, 0, .48, -.16), frames=8)
            warte('v.zoom')
            if n == 10:
                # Die Optik bewegt sich im Orbit. Der Weltpunkt isoliert die Eingabe.
                assert sum((a-b)**2 for a, b in zip(lesen()['punkt'], anfang['punkt'])) > 1
            else:
                assert abs(lesen()['yaw']-anfang['yaw']) > .005
            if touch:
                taste('fire')
            else:
                pad(6, 7, frames=3)
                pad(6)
            warte('v.schuss>=1')
            if n == 10:
                assert not lesen()['health'] and not lesen()['ammo']
                for waffe in ['schwer', 'minigun', 'spreng']:
                    taste('alt')
                    warte('v.waffe==='+json.dumps(waffe))
                assert lesen()['schuss'] == 1
                if touch:
                    taste('swap')
                else:
                    pad(6)
                    warte('v.stufe===1')
                    pad(6, 3)
                    pad(6)
                warte('v.winkel===5')
                assert not lesen()['health'] and anfang['hp'] == lesen()['hp']
                if touch:
                    taste('swap')
                else:
                    pad(6, 3)
                    pad(6)
                warte('v.winkel===53')
                assert anfang['slot'] == lesen()['slot']
        if touch:
            assert page.evaluate('''()=>{
                const b=document.getElementById('bubble')
                return b.hidden||b.getBoundingClientRect().bottom<innerHeight-38
            }'''), 'Funkmeldung überdeckt Instrumente'
        print('Touch' if touch else 'Pad', n, lesen(), flush=True)
        if shots:
            page.screenshot(path=shots / f'{n:02}-bedienung-{key}-{w}.jpg', quality=90)
        if n != 3:
            if touch and n != 10:
                taste('aim')
            elif not touch:
                pad()
            warte('!v.zoom')
        if n == 10:
            if not touch:
                page.keyboard.press('b')
                warte("v.waffe==='schwer'")
                page.mouse.move(438, 243)
                for delta, stufe in [(-85, 1), (-85, 2), (85, 1), (85, 0)]:
                    page.mouse.wheel(0, delta)
                    warte('v.stufe==='+str(stufe))
                    assert lesen()['slot'] == anfang['slot']
                page.mouse.down(button='right')
                warte('v.winkel===15')
                page.mouse.up(button='right')
                warte('v.winkel===53')
                page.mouse.click(438, 243)
                warte('v.schuss===2')
            page.evaluate('neuladen()')
            warte("v.state==='fahrt'&&!v.health&&!v.ammo")
            page.keyboard.press('Escape')
            warte("v.mode==='paused'")
            pause = lesen()
            page.wait_for_timeout(150)
            assert lesen() == pause and not pause['health']
            page.keyboard.press('Escape')
            warte("v.mode==='play'")
            page.evaluate('vorspulen()')
            if touch:
                taste('use')
            else:
                page.keyboard.press('f')
            warte('!v.seat&&v.health&&v.ammo')
            assert lesen()['hp'] == anfang['hp']
            if shots:
                page.screenshot(path=shots / f'10-nach-abbruch-{w}.jpg', quality=90)
            page.evaluate('fahrzeugStart', [n, key, anlauf])
            warte("v.mode==='play'&&v.health")
            taste('use')
            warte("v.state==='fahrt'&&!v.health")
            page.evaluate('todprobe()')
            warte("v.mode==='dead'&&v.health")
            page.evaluate('menueprobe()')
            assert page.evaluate("!document.querySelector('#game').classList.contains('fernstation')")
        if n in (3, 11):
            if touch:
                wische(134, 276, 3, -49, .51)
            else:
                pad(axes=(.05, -.78, 0, 0), frames=25)
            assert lesen()['weg'] > .08
            taste('jump')
            warte('Math.abs(v.speed)<.001')
            taste('use')
            warte('!v.seat')
            assert lesen()['fuss'] == 0, 'Waffe nach Ausstieg ausgelöst'
        assert not errors, errors
    page.close()


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--shots', type=Path)
    args = parser.parse_args()
    if args.shots:
        args.shots.mkdir(exist_ok=True, parents=True)
    script = "import {vorEinstieg} from './tests/swiss-fernstation.mjs'; process.stdout.write(JSON.stringify(vorEinstieg()))"
    anlauf = json.loads(check_output(['node', '--input-type=module', '-e', script], cwd=GAME))
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Sitz, directory=GAME.parent)) as web, sync_playwright() as pw:
        Thread(target=web.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=['--enable-gpu', '--use-angle=d3d11'])
        try:
            for touch in (False, True):
                pruefen(browser, f'http://127.0.0.1:{web.server_port}/fehldruck/', touch, args.shots)
        finally:
            browser.close()
            web.shutdown()
