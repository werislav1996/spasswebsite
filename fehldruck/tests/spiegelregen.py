"""Die echte Druckhaus-Szene und das Spiegelziel in Chrome prüfen."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import argparse
from playwright.sync_api import sync_playwright
from browser import GAME, Handler


class Site(Handler):
    def do_GET(self):
        if self.path != '/fehldruck/regenprobe':
            return super().do_GET()
        page = b'<!doctype html><link rel="icon" href="data:,"><style>body{margin:0}</style><script src="../assets/cast/three.min.js"></script>'
        self.send_response(200)
        self.send_header('Content-Type', 'text/html')
        self.send_header('Content-Length', str(len(page)))
        self.end_headers()
        self.wfile.write(page)


PROBE = r"""async () => {
 const T=THREE
 const {newGame}=await import('./mission.js')
 const {buildWorld}=await import('./world.js')
 const {spiegelregen}=await import('./spiegelregen.js')
 const {solids}=await import('./layout.js')
 const s=newGame(),scene=new T.Scene(),story=new T.Group(),renderer=new T.WebGLRenderer({antialias:false})
 renderer.setSize(800,450)
 document.body.appendChild(renderer.domElement)
 scene.add(story)
 const world=buildWorld(story),camera=new T.PerspectiveCamera(67,16/9,.048,196)
 scene.background=story.background
 const update=spiegelregen(scene,story,renderer,camera)
 let calls=0,target=null
 const original=renderer.render.bind(renderer)
 renderer.render=(o,c)=>{
  if(c!==camera){calls++;target=renderer.getRenderTarget()}
  return original(o,c)
 }
 const check=(b,msg)=>{if(!b)throw Error(msg)}
 function show(x,y,z,lx,ly,lz,t,opts={}){
  s.t=t
  camera.position.set(x,y,z);camera.lookAt(lx,ly,lz);camera.updateMatrixWorld()
  world.update(s,.016,opts)
  update(s,opts)
  check(renderer.getRenderTarget()===null,'Renderziel blieb aktiv')
  renderer.render(scene,camera)
  check(renderer.getContext().getError()===0,'WebGL-Fehler')
 }
 const plaza=(t,opts)=>show(21.7,1.94,78.9,18.2,.46,74.5,t,opts)
 plaza(1)
 check(calls===1,'Erster Spiegelpass fehlt '+calls)
 const pixels=new Uint8Array(384*240*4)
 renderer.readRenderTargetPixels(target,0,0,384,240,pixels)
 const samples=new Set()
 for(let i=0;i<pixels.length;i+=64)samples.add(pixels[i]*65536+pixels[i+1]*256+pixels[i+2])
 check(samples.size>40,'Keine Strukturen im Spiegelbild '+samples.size)
 plaza(1.07)
 check(calls===1,'Keine Drosselung')
 plaza(1.16)
 check(calls===2,'Spiegelbild nicht nachgeführt')
 show(21.7,1.94,78.9,27,3,81,2)
 check(calls===2,'Spiegelpass hinter dem Rücken')
 plaza(2.4,{low:true});plaza(2.8,{mobile:true})
 check(calls===2,'Zusatzpass bei reduzierter Qualität')
 show(23,1.67,58.4,23,.2,54.3,3.2)
 check(calls===3,'Zweite Pfütze')
 const panes=solids.filter(o=>o.kind==='pane')
 for(const p of panes)check(story.getObjectByName('Tropfen-'+p.damageId),'Fehlende Scheibe '+p.damageId)
 const glass=()=>show(75.4,1.7,69.81,75.4,1.98,66,4.1)
 glass()
 const m=story.getObjectByName('Tropfen-rampe2')
 check(m.visible,'Rinnsale fehlen')
 s.damage.rampe2={level:1,at:s.t}
 glass()
 check(!m.visible,'Schwebende Tropfen')
 check(calls===3,'Zusatzpass in der Oststrasse')
 delete s.damage.rampe2
 // In der Laborfront darf ohne Person auch kein Werksschützer erscheinen.
 const {cast}=await import('./actors.js')
 const images=Object.fromEntries(['ted','lara','diana','martin'].map(key=>[key,Object.assign(document.createElement('canvas'),{width:32,height:42})]))
 const bühne=new T.Group(),crew=cast(bühne,images,s),wache=s.enemies[12]
 scene.add(bühne)
 Object.assign(s.p,{x:85,y:5,z:24})
 const labor=t=>{crew.update(s,.016,{});show(85,6.5,24,85,6.5,26.6,t)}
 const sicht=()=>bühne.getObjectByName('Leuchttisch – anwesende Personen').children.filter(o=>o.visible)
 Object.assign(wache,{x:85,y:5,z:21})
 labor(4.21)
 const quelle=[]
 crew.rigs[wache.id].root.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.color)quelle.push(o)})
 const teile=sicht()
 check(teile.length>4&&teile.length===quelle.length,'Person fehlt oder doppelt im Glas')
 check(teile.every((m,i)=>m.geometry===quelle[i].geometry&&m.matrix.equals(quelle[i].matrixWorld)),'Falsche Person im Glas')
 Object.assign(wache,{x:76,z:7})
 labor(4.29)
 check(!sicht().length,'Verwaistes Abbild im Labor')
 scene.remove(bühne)
 window.plaza=()=>plaza(5.2)
 window.glass=glass
 window.disposeRain=()=>{update.dispose();check(!story.getObjectByName('Regenlache'),'Ressourcen am Szenenbaum')}
 return {panes:panes.length,calls,colors:samples.size,labor:teile.length}
}"""


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--shots', type=Path)
    args = parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Site, directory=GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        try:
            browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
            p = browser.new_page(viewport={'width':800,'height':450})
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.on('console', lambda e: errors.append(e.text) if e.type == 'error' else None)
            p.goto(f'http://127.0.0.1:{host.server_port}/fehldruck/regenprobe')
            result = p.evaluate(PROBE)
            if args.shots:
                args.shots.mkdir(parents=True, exist_ok=True)
                for view in ('plaza', 'glass'):
                    p.evaluate(f'window.{view}()')
                    p.screenshot(path=args.shots/(view+'.jpg'), quality=92)
            p.evaluate('window.disposeRain()')
            assert not errors, errors
            print('WebGL mit spiegelndem Asphalt und Regen auf Glas geprüft.', result)
            browser.close()
        finally:
            host.shutdown()
