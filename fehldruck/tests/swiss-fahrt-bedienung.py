"""Isolierte Bedienprobe an den realen Fahrzeugsitzen im laufenden Spiel.

Der lokale Server ergänzt main.js um die Aufstellung neben dem Fahrzeug
und einen Nur-Lese-Zugriff. Ab dort laufen die unveränderten Bedienelemente,
der reguläre Animationsrahmen und die Simulation. Keine Kampagnenzeitmessung.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME
from bedienung7 import PAD

PROBE = """
window.fahrzeugStart=async ([n,k])=>{
 const {achse,fahrzeugMasse}=await import('./swiss-fuhrpark.js')
 const {face}=await import('./space.js')
 const q=newGame(false,'swiss'+String(n).padStart(2,'0'))
 const v=q.sw.ride.flotte.find(w=>w.id===k)
 if(!q.sw.seat){
  const p=achse(v,-fahrzeugMasse(v.kind).w/2-.94,.25)
  Object.assign(q.p,p,{yaw:face(p,v),pitch:-.154})
 }
 begin(q)
}
window.sitzstand=()=>{
 const v=s.sw.ride.flotte.find(w=>w.id===s.sw.seat)
 return {mode:s.mode,t:s.t,seat:s.sw.seat,state:v?.state,yaw:s.p.yaw,pitch:s.p.pitch,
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
    page.wait_for_selector('#new:visible', timeout=65000)
    cdp = page.context.new_cdp_session(page)

    def lesen():
        return page.evaluate('sitzstand()')

    def warte(test):
        page.wait_for_function('()=>{const v=sitzstand();return ' + test + '}')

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
        page.evaluate('fahrzeugStart', [n, key])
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
            warte('v.alt')
            if touch:
                taste('aim')
                wische(465, 155, 33, -8, .15)
            else:
                pad(6, axes=(0, 0, .48, -.16), frames=8)
            warte('v.zoom')
            assert abs(lesen()['yaw']-anfang['yaw']) > .01
            if touch:
                taste('fire')
            else:
                pad(6, 7, frames=3)
                pad(6)
            warte('v.schuss>=1')
        if touch:
            assert page.evaluate('''()=>{
                const b=document.getElementById('bubble')
                return b.hidden||b.getBoundingClientRect().bottom<innerHeight-38
            }'''), 'Funkmeldung überdeckt Instrumente'
        print('Touch' if touch else 'Pad', n, lesen(), flush=True)
        if shots:
            page.screenshot(path=shots / f'{n:02}-bedienung-{key}-{w}.jpg', quality=90)
        if n != 3:
            if touch:
                taste('aim')
            else:
                pad()
            warte('!v.zoom')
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
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Sitz, directory=GAME.parent)) as web, sync_playwright() as pw:
        Thread(target=web.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=['--enable-gpu', '--use-angle=d3d11'])
        try:
            for touch in (False, True):
                pruefen(browser, f'http://127.0.0.1:{web.server_port}/fehldruck/', touch, args.shots)
        finally:
            browser.close()
            web.shutdown()
