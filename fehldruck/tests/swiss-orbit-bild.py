"""Optik aus gesicherten 120-Hz-Takten. Die Bodenansichten sind eigene Standproben."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import runpy
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

bilder = """
 const {lesen}=await import('./swiss-lauf.js')
 const {step}=await import('./mission.js')
 const {untergrund}=await import('./swiss-karte.js')
 probe([10,'ac'])
 serie=[1]
 await personal()
 window.optik=(raw)=>{
  s=lesen(raw)
  if(!s)throw Error('Ungültige Bildquelle')
  v=eigeneFahrt(s)
  const lage=fahrtBlick(s,map)
  render()
  return [s.sw.flugplatz.sekunden,lage.x,lage.y,lage.z,lage.yaw,lage.pitch,lage.fov]
 }
 window.boden=()=>{
  for(let j=0;j<120*28&&s.sw.seat;j++)step(s,{use:v.state==='halt'},1/120,()=>{})
  if(s.sw.seat||s.mode!=='play')throw Error('Kein regulärer Ausstieg')
 }
 // Kamera nur auf realem Boden, ohne Änderungen am gesicherten Kontrollpunkt.
 window.stelle=([x,z,X,Z])=>{
  const y=untergrund(map,x,z,0)
  if(Math.abs(y)>.08||!stand(s,x,y,z,.33,1.74))throw Error('Kein Stand '+[x,z,y])
  Object.assign(s.p,{x,y,z,yaw:face({x,z},{x:X,z:Z}),pitch:.028})
  render()
  return [x,y+s.p.eye,z,s.p.yaw,s.p.pitch]
 }
}"""

def main():
    p=ArgumentParser()
    p.add_argument('--bilder',type=Path,required=True)
    p.add_argument('--shots',type=Path,required=True)
    p.add_argument('--touch',action='store_true')
    o=p.parse_args()
    o.shots.mkdir(parents=True,exist_ok=True)
    basis=runpy.run_path(str(GAME/'tests/swiss-fahrt.py'))
    w,h=(844,390) if o.touch else (1366,768)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as web,sync_playwright() as pw:
        Thread(target=web.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        page=browser.new_page(viewport={'width':w,'height':h},has_touch=o.touch,is_mobile=o.touch)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.route('**/fehldruck/steuerstand',lambda r:r.fulfill(content_type='text/html',body=basis['seite']))
        page.goto(f'http://127.0.0.1:{web.server_port}/fehldruck/steuerstand')
        page.evaluate(basis['probe'].rstrip()[:-1]+bilder)
        daten={}
        def foto(name,wert):
            assert not errors,errors
            daten[name]=wert
            page.screenshot(path=o.shots/(name+'.jpg'),type='jpeg',quality=94)
        for stand in sorted(o.bilder.glob('*.json')):
            foto(stand.stem,page.evaluate('optik',stand.read_text('utf8')))
        page.evaluate('optik',(o.bilder/'R3-t230.json').read_text('utf8'))
        page.evaluate('boden()')
        for name,lage in {
            'fracht-west':[-144,161,-177,168],
            'wartung':[-133,182,-157,177],
            'schwere-ausfahrten':[91,-85,100,-122],
            'rueckwaertig':[101,-148,105,-121],
            'fracht-ost':[145,-74,154,-110],
            'heliplatz':[51,-75,60,-58],
            'trupp4':[148,153,143,138],
            'suedtor':[221,176,214,196],
            'nordspur':[202,-25,186,-94],
            'talstation':[253,-170,283,-180],
        }.items():
            foto('stand-'+name,page.evaluate('stelle',lage))
        (o.shots/'orte.json').write_text(json.dumps(daten,indent=1),'utf8')
        print(len(daten),'Aufnahmen',w,h,flush=True)
        page.evaluate('halt()')
        browser.close()
        web.shutdown()

if __name__=='__main__':
    main()
