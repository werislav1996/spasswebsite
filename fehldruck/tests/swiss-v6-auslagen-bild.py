"""Echte Schweizer Welt und Koffermodelle aus Greifhöhe für die Sichtkontrolle."""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import Handler, GAME, graphics

SZENE = """
async n=>{
 const {buildSwiss}=await import('./swiss-welt.js')
 const {newGame}=await import('./mission.js')
 const {karte}=await import('./swiss-karte.js')
 const {createPickups}=await import('./pickups.js')
 const {eyes}=await import('./space.js')
 const s=newGame(false,'swiss'+String(n).padStart(2,'0')),m=karte(s.op)
 const T=window.THREE,scene=new T.Scene()
 const kamera=new T.PerspectiveCamera(62,16/9,.048,196)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(896,504)
 const welt=buildSwiss(scene,m,{},kamera)
 const funde=createPickups(new T.Scene(),scene)
 scene.add(new T.HemisphereLight(0xfff9ed,0x9da8a1,1.2))
 const reihe=document.createElement('canvas'),ctx=reihe.getContext('2d')
 reihe.width=480*m.auslagen.length;reihe.height=300
 const fotos=[]
 for(const [j,f] of m.auslagen.entries()){
  Object.assign(s.p,{x:f.x+1.36*Math.sin(f.winkel),z:f.z+1.36*Math.cos(f.winkel),y:f.boden})
  kamera.position.copy(eyes(s.p));kamera.lookAt(f.x,f.y+.16,f.z);kamera.updateMatrixWorld()
  welt.update(s,1/60,{})
  funde.update(s)
  renderer.render(scene,kamera)
  fotos.push([f.waffe,renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]])
  ctx.drawImage(renderer.domElement,j*480,0,480,270)
  ctx.fillStyle='#141a19';ctx.fillRect(j*480,270,480,30)
  ctx.fillStyle='#f3edde';ctx.font='17px sans-serif'
  ctx.fillText(n+'  /  '+f.raum+'  /  '+f.waffe,j*480+8,291)
 }
 fotos.push(['gruppe',reihe.toDataURL('image/jpeg',.94).split(',')[1]])
 welt.dispose()
 if(n===10){
  const {cast}=await import('./actors.js')
  const {gangStart}=await import('./gang.js')
  const bilder=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,document.createElement('canvas')]))
  const muster=new T.Scene(),gruppe=cast(new T.Group(),bilder,s),licht=new T.DirectionalLight(0xfff5da,1.75)
  licht.position.set(5,7,-6)
  muster.add(new T.HemisphereLight(0xffffff,0xa1aaab,1.3),licht)
  muster.background=new T.Color(0xcddad6)
  const cam=new T.PerspectiveCamera(20,1,.05,60)
  renderer.setSize(480,480)
  reihe.width=1440;reihe.height=510
  for(const [j,rolle] of ['nahschutz','riegel','ausguck'].entries()){
   const e=s.enemies.find(w=>w.sw.rolle===rolle)
   Object.assign(e,{state:'combat',visible:true,yaw:0,wind:.5,raise:-1})
   Object.assign(s.p,{x:e.x,y:e.y,z:e.z-2})
   const root=gruppe.rigs[e.id].root
   muster.add(root)
   gangStart(s)
   gruppe.update(s,1/60,{})
   cam.position.set(e.x+4,e.y+1.64,e.z-4.8);cam.lookAt(e.x,e.y+1,e.z-.2)
   renderer.render(muster,cam)
   ctx.drawImage(renderer.domElement,j*480,0)
   ctx.fillStyle='#141a19';ctx.fillRect(j*480,480,480,30)
   ctx.fillStyle='#f3edde';ctx.font='17px sans-serif'
   ctx.fillText(root.name+'  /  '+gruppe.rigs[e.id].job.id,j*480+8,501)
   root.removeFromParent()
  }
  fotos.push(['dienst',reihe.toDataURL('image/jpeg',.96).split(',')[1]])
 }
 renderer.dispose()
 return fotos
}
"""


def main():
    arg = ArgumentParser(description=__doc__)
    arg.add_argument('ziel', type=Path)
    arg.add_argument('nummer', type=int, nargs='*')
    a = arg.parse_args()
    a.ziel.mkdir(exist_ok=True, parents=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as web, sync_playwright() as pw:
        Thread(target=web.serve_forever, daemon=True).start()
        chrome = pw.chromium.launch(channel='chrome', args=['--enable-gpu', '--mute-audio'])
        graphics(chrome)
        try:
            for n in a.nummer or range(1, 14):
                p = chrome.new_page()
                fehler = []
                p.on('pageerror', lambda e: fehler.append(str(e)))
                p.route('**/versuch.html', lambda r: r.fulfill(content_type='text/html', body=
                        '<script src="../assets/cast/three.min.js"></script>'))
                p.goto(f'http://127.0.0.1:{web.server_port}/fehldruck/versuch.html')
                for id, daten in p.evaluate(SZENE, n):
                    (a.ziel / f'auslage-{n:02}-{id}.jpg').write_bytes(b64decode(daten))
                p.close()
                assert not fehler, fehler
                print(n, 'gespeichert', flush=True)
        finally:
            chrome.close()
            web.shutdown()


if __name__ == '__main__':
    main()
