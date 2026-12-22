"""Menü über den normalen Einstieg, danach separate Bildproben aus Spielzuständen.
Die Bildkamera ist allein für Nahaufnahmen versetzt. Keine Fortschrittsmessung.
"""
import json
from base64 import b64decode
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME

PROBE = """
let foto=null
window.aufnahmeZeit=()=>s.t
window.nahbild=()=>{render(0);return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]}
window.aufnahme=([stand,p,v,fov,treffer])=>{
  foto={p,v,fov}
  begin(stand)
  previous=null
  if(treffer){
    let punkt
    for(let i=0;i<180&&!punkt;i++){
      step(s,{},1/120,e=>{
        if(e.type==='hostile'&&e.attacker===14)punkt=e.end
        emit(e)
      })
    }
    if(!punkt||!s.sw.adlerauge.warnschuss)throw Error('S1 ohne Warnschuss')
    foto.p=[punkt.x-2.8,punkt.y+1.23,punkt.z-3.65]
    foto.v=[punkt.x,punkt.y,punkt.z]
    for(let i=0;i<5;i++){step(s,{},1/120,emit);render(1/120)}
  }
  render(0)
}
"""
KAMERA = """
 if(foto?.p){
   camera.position.set(...foto.p)
   camera.lookAt(...foto.v)
   camera.fov=foto.fov
   camera.updateProjectionMatrix()
   camera.updateMatrixWorld()
 }
"""
def xyz(p,h=0):
    return [p['x'],p['y']+h,p['z']]

def kapitel(b,url,ordner):
    for width,height in [(1440,900),(740,360),(844,390)]:
        touch=width<1000
        p=b.new_page(viewport=dict(width=width,height=height),is_mobile=touch,has_touch=touch)
        fehler=[]
        p.on('pageerror',lambda e:fehler.append(str(e)))
        p.goto(url,wait_until='domcontentloaded',timeout=120000)
        p.locator('#swissman').click(timeout=90000)
        liste=p.locator('.swListe button')
        assert liste.count()==13 and liste.nth(0).is_enabled() and liste.nth(1).is_disabled()
        assert liste.nth(7).inner_text().lower()=='08 adlerauge'
        p.evaluate("localStorage.setItem('nassfutter.fehldruck.swissman.v1.kapitel','12')")
        p.reload(wait_until='domcontentloaded',timeout=120000)
        p.locator('#swissman').click(timeout=90000)
        liste.last.scroll_into_view_if_needed()
        assert liste.last.is_enabled() and liste.last.inner_text().lower()=='13 eidgenosse'
        k=liste.last.bounding_box()
        assert k['y']>=0 and k['y']+k['height']<=height+1,k
        p.screenshot(path=ordner/f'Kapitel-{width}.jpg',quality=92)
        liste.nth(7).click()
        p.wait_for_selector('#game:visible')
        p.wait_for_timeout(780)
        p.screenshot(path=ordner/f'Einstieg-{width}.jpg',quality=92)
        assert not fehler,fehler
        print('Menü und Start',width,k,flush=True)
        p.close()

def galerie(b,url,ordner,quelle):
    p=b.new_page(viewport={'width':1440,'height':900})
    fehler=[]
    p.on('pageerror',lambda e:fehler.append(str(e)))
    def instrument(route):
        code=(GAME/'main.js').read_text('utf8')
        code=code.replace('resize();menu()',PROBE+'\nresize();menu()')
        code=code.replace('requestAnimationFrame(animate)\n  const elapsedMs','requestAnimationFrame(animate)\n  if(foto){render(0);return}\n  const elapsedMs')
        code=code.replace('   flotte.update(s,delta,options)',KAMERA+'\n   flotte.update(s,delta,options)')
        code=code.replace('  renderer.render(scene,camera)\n  if(title)return','  renderer.render(scene,camera)\n  if(title||foto?.p)return')
        route.fulfill(content_type='text/javascript; charset=utf-8',body=code.encode())
    p.route('**/fehldruck/main.js',instrument)
    p.goto(url,wait_until='domcontentloaded',timeout=120000)
    p.wait_for_selector('#swissman:visible',timeout=90000)
    p.add_style_tag(content='#game > *:not(canvas):not(#view) {visibility:hidden !important}')
    for datei in sorted(quelle.glob('*.json')):
        name=datei.stem
        # Für den flüchtigen Einschlag laufen ab der Reflexion echte Simulationstakte.
        quelle_bild=quelle/'S1.json' if name=='Einschlag' else datei
        s=json.loads(quelle_bild.read_text('utf8'))
        e=s['enemies']
        wagen={v['id'].split('/')[1]:v for v in s['sw']['konvoi']}
        pos=[-14,37.65,-1.45]
        if name.startswith('S2'):pos=[0,37.65,-2.2]
        if name in ['H1-abgefangen','H1-Landung','S3','Schlusslicht','H2']:pos=[14,37.65,-1.45]
        ziel,fov={
          'Anlieferung':([-46,11.95,109.8],46),
          'Abfahrt':([s['sw']['adlerauge']['zug']['x']-11,9.5,-76],19),
          'Einschlag':(None,41),
          'S1':(xyz(e[14],1.5),6),
          'S2-Treppe':(xyz(e[17],1),11),'S2-Wechsel':(xyz(e[17],1),10),
          'S2-Dach':(xyz(e[17],1),9),'S3':(xyz(e[31],1),7),
          'R1':(xyz(wagen['R1'],1),14),
          'H1-abgefangen':(xyz(wagen['R2'],1.5),13),
          'H1-Landung':(xyz(wagen['R2'],1.5),14),
          'H2':(xyz(wagen['heliAngriff'],1.5),18),
          'Schlusslicht':([58,9.6,-76],13),
          'Viadukt':([-6,8,-76],27),'Fahrzeughalle':([97,11.6,72],65)
        }.get(name,([0,0,0],50))
        if name=='Anlieferung':pos=[-52,11.65,119]
        if name=='H2':pos=[42,42,-23]
        if name=='R1':pos=[-62,22,-78]
        if name=='S2-Wechsel':pos=[-2,28,-92]
        if name=='H1-abgefangen':pos=[42,52,-44]
        if name=='Viadukt':pos=[0,37.65,-2.2]
        if name=='Fahrzeughalle':pos=xyz(s['p'],1.65)
        if name.startswith('Predator'):pos=None
        p.evaluate('args=>aufnahme(args)',[s,pos,ziel,fov,name=='Einschlag'])
        p.wait_for_timeout(140)
        if pos is None:
            p.screenshot(path=ordner/f'{name}.jpg',quality=93)
        else:
            # Die Fotokamera hat kein eigenes HUD. Nur die Geometrie aufnehmen.
            (ordner/f'{name}.jpg').write_bytes(b64decode(p.evaluate('()=>window.nahbild()')))
        print(name,round(p.evaluate('()=>window.aufnahmeZeit()'),2),flush=True)
        assert not fehler,fehler
    p.close()

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--ordner',type=Path,default=GAME.parent/'tmp/adlerauge')
    parser.add_argument('--port',type=int,default=8224)
    parser.add_argument('--nur-bilder',action='store_true')
    args=parser.parse_args()
    ordner=args.ordner/'bilder'
    ordner.mkdir(exist_ok=True,parents=True)
    with ThreadingHTTPServer(('127.0.0.1',args.port),partial(Handler,directory=GAME.parent)) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--mute-audio'])
        url=f'http://127.0.0.1:{server.server_port}/fehldruck/'
        try:
            if not args.nur_bilder:kapitel(b,url,ordner)
            galerie(b,url,ordner,args.ordner/'szenen')
        finally:
            b.close()
            server.shutdown()
