"""Isolierte Pultprobe ab der gesicherten Nische mit normalen Browser-Eingaben.

Der Testserver stellt die Figuren auf und beobachtet den Weltdurchgang. Die
Eingabeschleife, die Uhr, die Kamera und die Trefferprüfung laufen im Spiel.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME, graphics
from bedienung7 import PAD

PROBE = """
let letzteWelt
const weltRender=renderer.render.bind(renderer)
renderer.render=(raum,kamera)=>{
 const result=weltRender(raum,kamera)
 if(raum===scene&&kamera===camera)letzteWelt={
  aufrufe:renderer.info.render.calls,dreiecke:renderer.info.render.triangles,
  geometrien:renderer.info.memory.geometries,texturen:renderer.info.memory.textures,
  objekte:renderer.renderLists.get(scene,0).opaque.length+renderer.renderLists.get(scene,0).transparent.length}
 return result
}
window.pultStart=async reduziert=>{
 const {adlerBediener}=await import('./swiss-adlerauge-karte.js')
 const q=newGame(false,'swiss13')
 Object.assign(q.p,adlerBediener,{yaw:0,pitch:-.29})
 q.sw.reached=q.sw.phase=q.stage=q.checkpoint=3
 for(const e of q.enemies.slice(0,10))e.escaped=true
 // Das Fahrzeug steht an seiner echten Bucht. Sein Signal ist noch nicht aktiv.
 const v=q.sw.konvoi.find(v=>v.id==='swiss13/apcWest')
 Object.assign(v,{x:-17,y:10,z:-89,zustand:'Posten',stand:0})
 options.quality='ultra';options.low=reduziert;options.motion=reduziert
 scale=reduziert?.65:1;resize()
 begin(q)
}
window.pultStand=()=>({
 mode:s.mode,t:s.t,d:s.sw.adlerauge.drohnen,schuesse:s.stats.shots,hp:s.p.hp,
 unten:s.w.slots[s.w.slot].under?.active,slot:s.w.slot,x:s.p.x,y:s.p.y,z:s.p.z,
 yaw:s.p.yaw,pitch:s.p.pitch,cam:[camera.position.x,camera.position.y,camera.position.z],
 bild:letzteWelt,stufe:options.low,fov:camera.fov,
 ziel:s.sw.konvoi.find(v=>v.id==='swiss13/apcWest').hp
})
window.pultObjekte=()=>{
 let objekte=0,gruppen=0
 const geometrien=new Set()
 scene.traverse(g=>{
  if(!g.name.startsWith('Predator '))return
  gruppen++
  g.traverse(o=>{objekte++;if(o.geometry)geometrien.add(o.geometry.uuid)})
 })
 return {gruppen,objekte,geometrien:geometrien.size}
}
window.messen=async n=>{
 const frames=[],sicht=[],calls=[]
 let vor
 for(let i=0;i<=n;i++){
  const t=await new Promise(requestAnimationFrame)
  if(i){frames.push(t-vor);sicht.push(letzteWelt.objekte);calls.push(letzteWelt.aufrufe)}
  vor=t
 }
 const p=(serie,q)=>+serie.sort((a,b)=>a-b)[Math.ceil(q*serie.length)-1].toFixed(2)
 return {bilder:n,p50:p(frames,.5),p95:p(frames,.95),sichtbar:p(sicht,.5),aufrufe:p(calls,.5),...letzteWelt}
}
"""


class Pult(Handler):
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


def pruefen(browser, url, w, h, low, args):
    touch = w < 1200
    mirror = touch and w == 740
    name = f'{w}x{h}-' + ('reduziert' if low else 'normal')
    page = browser.new_page(viewport=dict(width=w, height=h), has_touch=touch, is_mobile=touch,
                            device_scale_factor=1)
    page.set_default_timeout(40000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    if touch:
        data = {'landscape': {'size': 115 if mirror else 100, 'mirror': mirror, 'profil': 'standard'}}
        page.add_init_script("localStorage.setItem('nassfutter.fehldruck.touch.v1'," + json.dumps(json.dumps(data)) + ")")
    else:
        page.add_init_script(PAD)
    page.goto(url, wait_until='domcontentloaded', timeout=120000)
    assert not errors, errors
    page.wait_for_selector('#swissman:visible,#fail:visible', timeout=120000)
    assert not errors and not page.locator('#fail').is_visible(), errors
    cdp = page.context.new_cdp_session(page)

    def warte(test):
        page.wait_for_function('()=>{const v=pultStand();return ' + test + '}')

    def lesen():
        return page.evaluate('pultStand()')

    def foto(n):
        page.screenshot(path=args.shots / f'{name}-{n}.jpg', quality=91)

    def druck(key):
        if touch:
            button = page.locator(f'#touch button[data-key="{key}"]')
            box = button.bounding_box()
            assert box and 0 <= box['x'] <= w-box['width'] and 0 <= box['y'] <= h-box['height'], (key, box)
            assert min(box['width'], box['height']) >= 44
            button.tap()
        else:
            page.keyboard.press(dict(use='f', alt='b')[key])

    def pad(*buttons, connected=True):
        page.evaluate('o=>samplePad(o)', dict(buttons=buttons, connected=connected))

    def speicher():
        cdp.send('HeapProfiler.collectGarbage')
        # DOM-Zähler umfassen auch temporäre Audioquellen. Die Eingabelistener
        # an Fenster und Dokumentbaum getrennt und ohne eigene Listener zählen.
        n = 0
        for target in ['window', 'document']:
            obj = cdp.send('Runtime.evaluate', dict(expression=target))['result']['objectId']
            try:
                events = cdp.send('DOMDebugger.getEventListeners', dict(objectId=obj, depth=-1, pierce=True))
                n += len(events['listeners'])
            finally:
                cdp.send('Runtime.releaseObject', dict(objectId=obj))
        return dict(eingabeListener=n, pult=page.evaluate('pultObjekte()'),
                    heap=cdp.send('Runtime.getHeapUsage')['usedSize'], **cdp.send('Memory.getDOMCounters'),
                    **lesen()['bild'])

    print('Start', name, flush=True)
    try:
        page.evaluate('pultStart', low)
        warte("v.t>.4&&v.mode==='play'&&v.bild")
        if not touch and page.locator('#dragMouse').is_visible():
            page.locator('#dragMouse').click()
        if touch:
            assert page.locator('#touch').evaluate("t=>t.classList.contains('mirrored')") == mirror
        start = lesen()
        foto('pult')
        result = dict(name=name, touch=touch, gespiegelt=mirror, browser=browser.version)
        result['fuss'] = page.evaluate('messen', args.bilder)
        result['vorher'] = speicher()
        druck('use')
        warte('v.d.aktiv?.frei===1')
        assert not page.locator('#goal').is_visible()
        foto('west')
        assert lesen()['cam'][1] > 60
        result['predator'] = page.evaluate('messen', args.bilder)
        result['imBild'] = speicher()
        druck('alt')
        warte('v.d.wahl===1&&v.d.aktiv&&v.t-v.d.aktiv.ab>.35')
        foto('ost-gesperrt')
        if touch:
            assert page.locator('#touch button[data-key=fire]').get_attribute('aria-disabled') == 'true'
            prueftasten = page.locator('#touch > button[data-key]:visible').evaluate_all('b=>b.map(x=>x.dataset.key)')
            assert sorted(prueftasten) == ['aim','alt','fire','use'], prueftasten
            druck('aim')
            warte('v.d.aktiv.zoom')
            vorher = lesen()['d']['aktiv']['yaw']
            for typ, punkte in [('touchStart', [dict(x=320, y=156, id=1)]),
                                ('touchMove', [dict(x=364, y=169, id=1)]), ('touchEnd', [])]:
                cdp.send('Input.dispatchTouchEvent', {'type': typ, 'touchPoints': punkte})
            warte(f'Math.abs(v.d.aktiv.yaw-({vorher}))>.01')
        else:
            page.mouse.down(button='right')
            warte('v.d.aktiv.zoom')
            page.mouse.up(button='right')
            warte('!v.d.aktiv.zoom')
            for k in ['t', 'u', 'z', 'g', '2', 'r']:
                page.keyboard.press(k)
            page.mouse.click(w/2, h/2)
        druck('use')
        warte('!v.d.aktiv')
        assert lesen()['d']['ladungen'] == [2, 2]
        assert all(start[k] == lesen()[k] for k in ('x','y','z','yaw','pitch','schuesse','unten','slot'))
        result['zurueckAmPult'] = speicher()
        foto('zurueck')
        if not touch and not low:
            # Warmes Pult mit beiden bereits benutzten Blicken. Jeweils erst
            # nach einem gerenderten Wechsel und expliziter GC messen.
            druck('use')
            warte('v.d.aktiv&&v.t-v.d.aktiv.ab>.4')
            for j in range(6):
                druck('alt')
                warte(f'v.d.wahl==={j%2}&&v.d.aktiv&&v.t-v.d.aktiv.ab>.4')
            result['wechsel'] = [speicher()]
            for j in range(10):
                druck('alt')
                warte(f'v.d.wahl==={j%2}&&v.d.aktiv&&v.t-v.d.aktiv.ab>.34')
                result['wechsel'].append(speicher())
            # Andere Effekte und einmalige Browser-Listener können auslaufen.
            folge = result['wechsel']
            print('Wechsel', [(q['jsEventListeners'], q['geometrien'], q['heap']) for q in folge],flush=True)
            (args.shots/'wechsel.json').write_text(json.dumps(folge, indent=2),'utf8')
            assert all(q['eingabeListener'] == folge[0]['eingabeListener'] for q in folge)
            # Globale Geometrien umfassen Fahrzeuge, LOD und dynamische Spuren.
            # Die beiden Drohnen bleiben erhalten. Die Flugoptik braucht kein eigenes Modell.
            assert folge[0]['pult']['gruppen'] == 2 and folge[0]['pult']['geometrien'] > 0
            assert all(q['pult'] == folge[0]['pult'] for q in folge)
            result['ohneWechsel'] = []
            for _ in range(10):
                page.wait_for_timeout(400)
                result['ohneWechsel'].append(speicher())
            (args.shots / (name + '.json')).write_text(json.dumps(result, indent=2), 'utf8')
            page.keyboard.press('Escape')
            warte("v.mode==='paused'&&!v.d.aktiv")
            page.locator('#resume').click()
            warte("v.mode==='play'")
            druck('use')
            warte('v.d.aktiv')
            page.evaluate("window.dispatchEvent(new Event('blur'))")
            warte("v.mode==='paused'&&!v.d.aktiv")
            page.locator('#resume').click()
            warte("v.mode==='play'")
            pad(0); pad()
            warte('v.d.aktiv')
            pad(5); pad()
            warte('v.d.wahl===0')
            pad(6)
            warte('v.d.aktiv.zoom')
            pad()
            page.keyboard.press('b')
            warte('!v.d.aktiv')
            pad(0); pad()
            warte('v.d.aktiv?.frei===1')
            pad(7); pad()
            warte('v.d.angriff&&v.d.angriff.ort.y<63')
            page.evaluate('o=>samplePad(o)', dict(axes=[0,0,-.95,0],frames=6))
            pad()
            warte('v.d.angriff.yaw<v.d.angriff.kurs-.02')
            foto('stick')
            pad(connected=False)
            warte("v.mode==='paused'&&!v.d.aktiv&&!v.d.angriff")
            assert lesen()['d']['ladungen']==[1,2] and lesen()['ziel']>0
            page.locator('#resume').click()
            warte("v.mode==='play'")
            assert lesen()['schuesse'] == 0
            pad(0); pad()
            warte('v.d.aktiv')
            pad(connected=False)
            warte("v.mode==='paused'&&!v.d.aktiv")
            page.locator('#resume').click()
        if touch:
            druck('use')
            warte('v.d.aktiv')
            cdp.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[dict(x=351,y=155,id=2)]})
            cdp.send('Input.dispatchTouchEvent', {'type':'touchCancel','touchPoints':[]})
            warte('!v.d.aktiv')
        page.evaluate('pultStart', low)
        warte('v.t>.3')
        druck('use')
        warte('v.d.aktiv?.frei===1')
        if touch:
            druck('fire')
        else:
            page.mouse.click(w/2,h/2)
        warte('v.d.angriff&&v.d.angriff.ort.y<50')
        luft = lesen()
        ort = luft['d']['angriff']['ort']
        assert all(abs(a-ort[k])<1e-5 for a,k in zip(luft['cam'],'xyz'))
        assert luft['d']['ladungen']==[1,2]
        foto('anflug')
        if touch:
            tasten = page.locator('#touch > button[data-key]:visible').evaluate_all('b=>b.map(x=>x.dataset.key)')
            assert sorted(tasten)==['aim','fire','use'], tasten
            for typ, punkte in [('touchStart', [dict(x=318,y=151,id=3)]),
                               ('touchMove', [dict(x=425,y=155,id=3)]), ('touchEnd', [])]:
                cdp.send('Input.dispatchTouchEvent', {'type': typ, 'touchPoints': punkte})
            warte('v.d.angriff.yaw>v.d.angriff.kurs+.02')
            druck('aim')
            warte('v.fov===16')
            foto('gelenkt')
            druck('use')
        elif low:
            page.mouse.down(button='right')
            page.mouse.move(w/2-136,h/2+5,steps=5)
            warte('Math.abs(v.d.angriff.yaw-v.d.angriff.kurs)>.01&&v.fov===16')
            page.mouse.up(button='right')
            foto('gelenkt')
            page.evaluate("window.dispatchEvent(new Event('blur'))")
            warte("v.mode==='paused'&&!v.d.aktiv&&!v.d.angriff")
            page.locator('#resume').click()
            warte("v.mode==='play'")
        warte('!v.d.aktiv&&v.d.ladungen[0]===1')
        assert lesen()['schuesse'] == 0
        warte('v.cam[1]<40')
        assert not lesen()['d']['angriff'] and (lesen()['ziel']>0)==bool(low or touch)
        foto('nach-angriff')
        # Eigenständiger Start. Ohne zusätzliche Bildschirmkopien zwischen
        # den Klicks reicht das verkürzte Flugfenster auch bei Software-WebGL.
        page.evaluate('pultStart', low)
        warte('v.t>.3')
        druck('use')
        warte('v.d.aktiv?.frei===1')
        for klick in range(2):
            if touch:
                druck('fire')
            else:
                page.mouse.click(w/2,h/2)
            if klick == 0:
                warte('v.d.angriff?.losgelassen&&!v.d.angriff.boost')
        warte('v.d.angriff?.boost&&v.d.ladungen[0]===1')
        foto('boost')
        warte('!v.d.aktiv&&v.ziel===0')
        assert lesen()['schuesse']==0
        assert not errors, errors
        result['rueckkehr'] = page.evaluate('messen', args.bilder)
        (args.shots / (name + '.json')).write_text(json.dumps(result, indent=2), 'utf8')
        print(json.dumps(result),flush=True)
    except Exception:
        print('Fehler', errors, page.evaluate('window.pultStand?.()'),flush=True)
        foto('fehler')
        raise
    finally:
        page.close()


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--shots', type=Path, default=GAME.parent/'tmp/adlerauge/pult')
    parser.add_argument('--breiten', default='1440,740,844')
    parser.add_argument('--stufen', default='normal,reduziert')
    parser.add_argument('--bilder', type=int, default=32)
    parser.add_argument('--software', action='store_true')
    args = parser.parse_args()
    args.shots.mkdir(exist_ok=True, parents=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Pult, directory=GAME.parent)) as web, sync_playwright() as pw:
        Thread(target=web.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=(['--use-angle=swiftshader','--enable-unsafe-swiftshader']
                                     if args.software else ['--enable-gpu','--use-angle=d3d11']) + ['--mute-audio'])
        try:
            graphics(browser)
            for w in map(int, args.breiten.split(',')):
                for stufe in args.stufen.split(','):
                    pruefen(browser, f'http://127.0.0.1:{web.server_port}/fehldruck/', w,
                            {1440:900,740:360,844:390}[w], stufe=='reduziert', args)
        finally:
            browser.close()
            web.shutdown()
