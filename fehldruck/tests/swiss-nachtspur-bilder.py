"""Ortsgebundene WebGL-Proben der Hinweise von Zürich bis Meggen."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


PROBE = """
window.ortSehen=([n,x,y,z,a,b,c,signal])=>{
 const spiel=newGame(false,'swiss0'+n)
 Object.assign(spiel.p,{x,y,z,yaw:Math.atan2(a-x,z-c),pitch:Math.atan2(b-y-1.65,Math.hypot(a-x,c-z))})
 if(n===1)Object.assign(spiel.sw.auftakt,{tv:true,nei:true,ausgeruestet:true})
 if(n===4){
  if(signal==='alarm')spiel.sw.nachtspur={regie:true,gestoppt:true}
  if(signal==='beleg')spiel.sw.evidence=true
  if(signal==='offen')Object.assign(spiel.sw.doors[29],{open:1,ziel:1,used:true})
 }
 begin(spiel);previous=null
 options.quality='ultra';options.low=false;scale=1;resize()
 render(0)
 return camera.position.toArray()
}
"""
ORTE = {
    '01-lieferzettel': [1,188.64,4,198,188.64,4.69,202.59],
    '01-arbeitsflaeche': [1,8.08,12,3.68,8.71,12.97,.4],
    '01-eingang': [1,-2.76,0,21.66,-.81,1.03,18.06],
    '01-tramkante': [1,5.42,4.113,169.69,12.56,5.18,166.76],
    '02-galerie-nord': [2,-121,9.62,-74,-120.98,7.86,-55.92],
    '02-galerie-sued': [2,-135,9.62,-49.7,-120.98,7.86,-55.92],
    '02-sortierband': [2,18.3,0,1,15.3,1.98,-2.61],
    '02-stellwand-west': [2,194.2,0,232,201.6,2,233.5],
    '02-stellwand-ost': [2,208,0,232,201.6,2,233.5],
    '03-kontrolle': [3,69,0,3.6,105,5,0],
    '03-pfoertner': [3,2997,0,-3,2993.7,1.45,-9.5],
    '03-waschplatz': [3,2838,0,79,2839,1.36,88],
    '04-regie': [4,10.35,12,8.14,12.895,13.132,5.53],
    '04-regie-alarm': [4,10.35,12,8.14,12.895,13.132,5.53,'alarm'],
    '04-dachflur': [4,16.54,12,1.37,16.5,12.83,5],
    '04-dachflur-offen': [4,16.54,12,1.37,16.5,12.83,5,'offen'],
    '04-steg': [4,-12,0,83,-17.67,1,90],
    '04-steg-beleg': [4,-12,0,83,-17.67,1,90,'beleg'],
}


def pruefen(browser, url, ziel):
    page = browser.new_page(viewport={'width':960, 'height':540}, device_scale_factor=1)
    fehler = []
    page.on('pageerror', lambda e: fehler.append(str(e)))
    page.on('console', lambda m: fehler.append(m.text) if m.type == 'error' else None)

    def instrument(route):
        src = (GAME/'main.js').read_text('utf8')
        assert 'resize();menu()' in src and 'function animate(now){' in src
        src = src.replace('resize();menu()', PROBE+'\nresize();menu()')
        src = src.replace('function animate(now){', 'function animate(now){if(window.ortSehen)return')
        route.fulfill(content_type='text/javascript; charset=utf-8', body=src.encode())

    page.route('**/fehldruck/main.js', instrument)
    page.goto(url, wait_until='domcontentloaded', timeout=120000)
    page.wait_for_selector('#new:visible,#fail:visible', timeout=120000)
    assert not fehler and not page.locator('#fail').is_visible(), fehler
    for name, punkt in ORTE.items():
        kamera = page.evaluate('args=>ortSehen(args)', punkt)
        page.screenshot(path=ziel/f'{name}.jpg', quality=91)
        assert not fehler, fehler
        print(name, kamera, flush=True)
    page.close()


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--shots', type=Path, required=True)
    args = parser.parse_args()
    args.shots.mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0), partial(Handler,directory=GAME.parent)) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        b = pw.chromium.launch(channel='chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
        try:
            pruefen(b, f'http://127.0.0.1:{server.server_port}/fehldruck/', args.shots)
        finally:
            b.close()
            server.shutdown()
