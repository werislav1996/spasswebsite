"""Reproduzierbare WebGL-Bilder. Der Versuch hält die Uhr nach echten step-Aufrufen an.

Die Pult-Aufstellung ist isoliert. Der Spielrenderer bestimmt die Kamera und die
Optik für alle Flüge. Die Rundgangbilder verwenden getrennte Spielerpositionen.
"""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler, graphics

PROBE = """
window.probe08=async ([seite,anzahl,blick,ost,fuss,boost])=>{
 const {adlerBediener}=await import('./swiss-adlerauge-karte.js')
 const {drohnenBlick}=await import('./swiss-adlerauge-drohnen.js')
 const {face,angle,dist}=await import('./space.js')
 const spiel=newGame(false,'swiss13')
 if(blick){
  const [x,y,z,X,Y,Z]=blick
  Object.assign(spiel.p,{x,y,z,yaw:Math.atan2(X-x,z-Z),pitch:Math.atan2(Y-y-1.65,Math.hypot(X-x,Z-z))})
 }else{
  Object.assign(spiel.p,adlerBediener,{yaw:0,pitch:-.15})
  spiel.sw.reached=spiel.sw.phase=spiel.stage=spiel.checkpoint=3
  for(const e of spiel.enemies.slice(0,10))e.escaped=true
  const v=spiel.sw.konvoi.find(v=>v.id===(ost?'swiss13/apcOst':'swiss13/apcWest'))
  if(!fuss)Object.assign(v,{x:ost?42:-17,y:10,z:ost?-87:-89,zustand:'Posten',stand:0})
 }
 begin(spiel);previous=null
 options.quality='ultra';options.low=false;scale=1;resize()
 const d=s.sw.adlerauge.drohnen,tick=i=>step(s,i,1/120,emit)
 if(!blick){
  tick({use:true})
  if(ost)tick({alt:true})
  for(let i=0;i<50;i++){
   const b=drohnenBlick(s),e=s.enemies[15]
   tick(fuss?{dx:angle(face(b,e)-b.yaw)/.79,dy:(Math.atan2(e.y+1.18-b.y,dist(b,e))-b.pitch)/.79}:{})
  }
  if(d.aktiv.frei!==1)throw Error(d.aktiv.grund)
  if(fuss&&d.aktiv.ziel!==15)throw Error('Falsche Figur')
  if(anzahl>=0)tick({pressed:true,fire:true})
  for(let i=0;i<anzahl;i++)tick({dx:i<40?.009*seite:0,pressed:boost&&i===16,fire:boost&&i===16})
 }
 render(0)
 const q=d.angriff,cam=camera.position.toArray()
 if(q&&Math.hypot(cam[0]-q.ort.x,cam[1]-q.ort.y,cam[2]-q.ort.z)>1e-6)throw Error('Kameraversatz')
 return {cam,zeit:q?s.t-q.ab:null,ergebnis:q?.ergebnis,ladungen:d.ladungen,aktiv:!!d.aktiv,
  boost:q?.boost,hp:s.enemies[15].hp}
}
"""
ORTE = {
    'tor': [-52,10,119,-52,12.5,105],
    'querung': [-54,10,92,-38,11.8,92],
    'kabel': [-41,10,92,-17,11.7,92],
    'west': [-68,10,77,-68,16,66],
    'hofblick': [-26.5,36,13.8,-54,11.65,103],
    'bahn': [-14,36,-1.45,-49,9,-76],
    'steg': [14,36,-1.45,59,10,-76],
    'pultweg': [0,36,-1.4,.68,37.1,.51],
    'hallenpodest': [75,18,51,60,19.6,51],
}

def pruefen(browser, url, ziel, rundgang):
    page=browser.new_page(viewport=dict(width=1120,height=630),device_scale_factor=1)
    fehler=[]
    page.on('pageerror',lambda e:fehler.append(str(e)))
    page.on('console',lambda m:fehler.append(m.text) if m.type=='error' else None)

    def instrument(route):
        src=(GAME/'main.js').read_text('utf8')
        assert 'resize();menu()' in src and 'function animate(now){' in src
        src=src.replace('resize();menu()',PROBE+'\nresize();menu()')
        src=src.replace('function animate(now){','function animate(now){if(window.probe08)return')
        route.fulfill(content_type='text/javascript; charset=utf-8',body=src.encode())

    page.route('**/fehldruck/main.js',instrument)
    page.goto(url,wait_until='domcontentloaded',timeout=120000)
    assert not fehler,fehler
    page.wait_for_selector('#swissman:visible,#fail:visible',timeout=120000)
    assert not fehler and not page.locator('#fail').is_visible(),fehler

    def bild(name,seite=0,n=0,blick=None,ost=False,fuss=False,boost=False):
        wert=page.evaluate('args=>probe08(args)',[seite,n,blick,ost,fuss,boost])
        page.screenshot(path=ziel/f'{name}.jpg',quality=89)
        assert not fehler,fehler
        print(name,wert,flush=True)
        return wert

    assert bild('freigabe',0,-1)['ladungen']==[2,2]
    links=bild('links',-1,212)
    rechts=bild('rechts',1,212)
    assert links['cam'][0]+8<rechts['cam'][0] and links['cam'][1:2]==rechts['cam'][1:2]
    assert bild('kurs',0,212)['ladungen']==[1,2]
    assert bild('ostportal',0,106,ost=True)['ladungen']==[2,1]
    assert bild('kontakt',0,430)['ergebnis']=='Treffer'
    assert bild('verfehlt',-1,478)['ergebnis']=='Verfehlt'
    ende=bild('zurueck',0,525)
    assert not ende['aktiv'] and ende['ladungen']==[1,2] and ende['cam'][1]<40
    if rundgang:
        for name,ort in ORTE.items():
            bild(name,blick=ort)
    for w,h in [(1120,630),(800,600),(640,360)]:
        page.set_viewport_size(dict(width=w,height=h))
        assert bild(f'figur-{w}',n=-1,fuss=True)['ladungen']==[2,2]
        assert bild(f'boost-{w}',n=112,fuss=True,boost=True)['boost']
    treffer=bild('figur-kontakt',n=255,fuss=True,boost=True)
    assert treffer['ergebnis']=='Treffer' and treffer['hp']==0 and treffer['ladungen']==[1,2]
    page.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--shots',type=Path,default=GAME.parent/'tmp/level08-bilder')
    parser.add_argument('--rundgang',action='store_true')
    args=parser.parse_args()
    args.shots.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
        try:
            graphics(b)
            pruefen(b,f'http://127.0.0.1:{server.server_port}/fehldruck/',args.shots,args.rundgang)
        finally:
            b.close()
            server.shutdown()
