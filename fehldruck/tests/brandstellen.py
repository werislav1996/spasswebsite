"""Chrome-Prüfung der beiden Brandorte und der schweren Koffer im mobilen Profil."""
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME
from spiegelregen import Site


PROBE = r"""async () => {
 const {buildWorld}=await import('./world.js')
 const {buildEdition}=await import('./world-extras.js')
 const {newGame}=await import('./mission.js')
 const {createPickups}=await import('./pickups.js')
 const {ausgabeort}=await import('./beute.js')
 const T=THREE,opts={low:true,mobile:true,flash:true,motion:true}
 function check(test,msg){if(!test)throw Error(msg)}
 const renderer=new T.WebGLRenderer({antialias:false})
 renderer.setSize(640,360)
 const cam=new T.PerspectiveCamera(68,16/9,.05,185)
 const scene=new T.Scene()
 const story=new T.Group()
 scene.add(story)
 const welt=buildWorld(story),villa=buildEdition(scene,'villa')
 const zeichnen=()=>{
  renderer.render(scene,cam)
  check(renderer.getContext().getError()===0,'WebGL')
 }
 const hof=scene.getObjectByName('edition-villa')
 for(const [op,id,x,z,modell] of [[null,'annahmePritsche',35.2,93.58,welt],['villa','villaLaster',6.26,71,villa]]){
  const s=newGame(false,op)
  hof.visible=!!op
  story.visible=!op
  cam.position.set(x+4.7,2,z+2.1)
  cam.lookAt(x,1.6,z)
  const sichtbar=name=>scene.getObjectByName(name+'-'+id).visible
  for(const level of [0,1,2]){
   if(level)s.damage[id]={level,at:0,from:1}
   s.t=.5
   modell.update(s,.016,opts)
   zeichnen()
   check(sichtbar('intakt')===(level!==2),id+' Karosserie')
   check(sichtbar('warnung')===(level===1),id+' Warnung')
   check(sichtbar('ausgebrannt')===(level===2),id+' Wrack')
   check(sichtbar('rauch')===(level!==0),id+' Rauch')
  }
  s.t=8
  modell.update(s,.016,opts)
  check(!sichtbar('rauch')&&sichtbar('ausgebrannt'),id+' Ende')
 }
 story.visible=hof.visible=false
 const fund=createPickups(story,scene),masse={}
 for(const [op,id] of [['depot','gatling'],['port','quad']]){
  const s=newGame(false,op),p=ausgabeort(s,id)
  Object.assign(s.p,{x:p.x,z:p.z+1.6})
  fund.update(s)
  cam.position.set(p.x,2.23,p.z+1.27)
  cam.lookAt(p.x,p.y,p.z)
  zeichnen()
  const gun=scene.getObjectByName('Exemplar · '+id)
  check(gun?.parent?.visible,id+' Fund fehlt')
  const box=new T.Box3().setFromObject(gun),mass=box.getSize(new T.Vector3())
  check(Math.abs(box.min.y-(p.y-.06))<.001,id+' Einlage '+box.min.y)
  check(mass.x<=1.12&&mass.z<=.50&&mass.x>.5,id+' Koffergrösse '+mass.toArray())
  masse[id]=mass.toArray().map(v=>Math.round(v*1000))
  s.items[id]=null
  fund.update(s)
  check(!gun.parent.visible,id+' liegt nach Aufnahme noch da')
 }
 return masse
}"""


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Site, directory=GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        try:
            browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
            page = browser.new_page(viewport={'width': 640, 'height': 360})
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda e: errors.append(e.text) if e.type == 'error' else None)
            page.goto(f'http://127.0.0.1:{host.server_port}/fehldruck/regenprobe')
            result = page.evaluate(PROBE)
            assert not errors, errors
            print('Beide Wracks, Warnphasen und Koffer geprüft. Waffenmasse in mm', result)
            browser.close()
        finally:
            host.shutdown()
