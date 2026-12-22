"""Die zwölf Dienstrollen in einer neutralen WebGL-Ansicht vergleichen.

python -B tests/swiss-dienst-bild.py <Ausgabeordner>
"""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import Handler, GAME


PROBE = """
async () => {
 const {newGame}=await import('/fehldruck/mission.js')
 const {cast,setAppearance}=await import('/fehldruck/actors.js')
 const T=THREE,welt=new T.Scene(),bild=new T.Scene()
 const bilder=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,document.createElement('canvas')]))
 const crew=cast(welt,bilder,newGame()),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.setSize(1800,720)
 r.setClearColor(0x899693)
 if(T.SRGBColorSpace)r.outputColorSpace=T.SRGBColorSpace
 else if(T.sRGBEncoding)r.outputEncoding=T.sRGBEncoding
 r.setScissorTest(true)
 const sonne=new T.DirectionalLight(0xffefd6,1.35)
 sonne.position.set(2,5,-3)
 bild.add(sonne,new T.HemisphereLight(0xfffcf1,0xa3a6af,1.36))
 const cam=new T.PerspectiveCamera(27,300/360,.01,24),liste=[]
 for(const [j,[n,id]] of [[2,6],[6,4],[1,8],[3,16],[4,8],[9,18],[8,10],[11,6],[7,18],[9,2],[8,11],[12,18]].entries()){
  const s=newGame(false,'swiss'+String(n).padStart(2,0)),e=s.enemies[id]
  crew.select(s);crew.update(s,1/60,{gore:'off'})
  const rig=crew.rigs[id],obj=rig.root,p=obj.parent
  setAppearance(rig,rig.profile,2)
  if(!obj.visible)throw Error(e.posten+' fehlt')
  bild.add(obj)
  const a=e.yaw+(j%2===0?-.38:.44)
  const abstand=e.kind==='melee'?5.64:e.kind==='shield'?5.2:4.48
  cam.position.set(e.x+Math.sin(a)*abstand,e.y+1.31,e.z-Math.cos(a)*abstand)
  cam.lookAt(e.x,e.y+.97,e.z)
  const x=j%6*300,y=j<6?360:0
  r.setViewport(x,y,300,360);r.setScissor(x,y,300,360)
  r.setClearColor(j%2===0?0xa7b3af:0xc4c8bf);r.render(bild,cam)
  p.add(obj)
  liste.push([e.posten,e.sw.rolle,rig.schnitt])
 }
 return [r.domElement.toDataURL('image/png'),liste]
}
"""


def main():
    parser = ArgumentParser()
    parser.add_argument('ausgabe', type=Path)
    ziel = parser.parse_args().ausgabe
    ziel.mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(GAME.parent))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', headless=True,
                                     args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        try:
            page = browser.new_page()
            page.route('**/__dienst', lambda route: route.fulfill(
                content_type='text/html', body='<script src="/assets/cast/three.min.js"></script>'))
            page.goto(f'http://127.0.0.1:{server.server_port}/__dienst')
            png, rollen = page.evaluate(PROBE)
            print(rollen)
            assert len({q[1] for q in rollen}) == 12
            (ziel / 'swissman-dienst.png').write_bytes(b64decode(png.partition(',')[2]))
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    main()
