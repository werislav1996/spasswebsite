"""Vier Titelseiten, Druckplatte, Versand und Kiosk mit echtem WebGL prüfen.

python -B -X utf8 fehldruck/tests/druckbilder.py [--gpu] [--shots ORDNER]
Kontrollierte Bildproben mit festen Spielwerten. Nur --shots schreibt Dateien.
"""
import argparse
import sys
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

sys.dont_write_bytecode = True
from browser import GAME, Handler


class Site(Handler):
    def do_GET(self):
        if self.path != '/fehldruck/druckbilder':
            return super().do_GET()
        page = b'''<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,">
        <link rel="stylesheet" href="./style.css"><script src="../assets/cast/three.min.js"></script>
        </head><body></body></html>'''
        self.send_response(200)
        self.send_header('Content-Type', 'text/html')
        self.send_header('Content-Length', str(len(page)))
        self.end_headers()
        self.wfile.write(page)


PROBE = r"""async shots=>{
 const {loadCast,negative,front,paperScene}=await import('./paper.js')
 const {newGame}=await import('./mission.js'),{buildWorld}=await import('./world.js')
 const {createArms}=await import('./arms.js'),{COPIES}=await import('./layout.js')
 const expect=(ok,msg)=>{if(!ok)throw Error(msg)}
 const images=await loadCast(),photo=negative(images)
 const s=newGame(),pages=[front(images,photo),front(images,photo,true)]
 const scene=new THREE.Scene(),world=buildWorld(scene),papers=paperScene(scene,pages,photo,images)
 const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(900,560)
 const camera=new THREE.PerspectiveCamera(52,900/560,.05,185)
 const proof=scene.getObjectByName('Druckplatte 02')
 const packs=Array.from({length:COPIES},(_,i)=>scene.getObjectByName('Versandpaket '+i))
 const texture=o=>o.children.find(q=>q.material?.map?.image===pages[1])?.material.map
 const tex=texture(proof)
 expect(tex&&packs.every(pack=>texture(pack)===tex),'Platte und Pakete müssen dasselbe Blatt verwenden')
 const windowPages=scene.children.filter(o=>o.material?.map===tex&&o.rotation.y===Math.PI/2)
 expect(windowPages.length===15,'Unvollständige Schauauslage')
 const out={}
 const save=(key,c)=>{if(shots)out[key]=c.toDataURL('image/jpeg',.96).split(',')[1]}
 const title=['MARTIN LEBT. DIE RENTEN AUCH.','DIE NACHTSCHICHT HOLT IHR GELD.',
  'DAS FOTO HAT EINE ZEUGIN.','ACHTZIGTAUSEND ZEUGEN.']
 const compare=(canvas,other)=>canvas.toDataURL()===other.toDataURL()
 const kiosk=state=>expect(windowPages.every(o=>o.material.map.image===pages[state.flags.started?1:0]),
  'Falsche Ausgabe am Kiosk')
 const render=(key,eye,target)=>{
  camera.position.set(...eye);camera.lookAt(...target);camera.updateMatrixWorld()
  renderer.render(scene,camera)
  save(key,renderer.domElement)
 }
 const original=pages[1].toDataURL(),fake=pages[0].toDataURL()
 papers(s);kiosk(s)
 Object.assign(s.stats,{shots:77,kills:21,ko:1,alarms:2,seconds:[54,63,150,78,103]})
 Object.assign(s.flags,{call:true,shot:true,proof:true,plate:true,swap:true,started:true,intro:true,debt:true})
 s.t=66;s.tableAt=35;s.proofAt=40;s.printAt=60;s.startAt=60;s.swapAt=55;s.vanAt=1
 const known=new Set(),covers=[]
 for(const [n,ted] of [[0,false],[1,true],[2,false],[3,true],[1,false],[3,false],[0,false]]){
  const key=n+(ted?'-ted':''),ver=tex.version
  Object.assign(s.flags,{tour:!!(n&1),foto:!!(n&2),postTed:ted})
  world.update(s,0);papers(s);kiosk(s)
  if(known.size)expect(tex.version===ver+1,'Nach dem Wechsel fehlt das neue Motiv '+key)
  const version=tex.version
  for(let j=0;j<25;j++)papers(s)
  expect(tex.version===version,'Textur mehrfach hochgeladen '+key)
  expect(texture(proof)===tex&&packs.every(pack=>texture(pack)===tex),'Textur ersetzt '+key)
  const cover=front(images,photo,true,s)
  for(const page of [cover,pages[1]]){
   expect(page.width===800&&page.height===1024,'Papierformat '+key)
   expect(page.getAttribute('aria-label')==='Morgenrot · '+title[n],'Titelseite '+key)
  }
  expect(compare(pages[1],front(images,photo,true,{flags:s.flags})),'Falsche Druckausgabe '+key)
  expect(!compare(cover,pages[1]),'Nachtstatistik fehlt '+key)
  if(n===0)expect(original===pages[1].toDataURL(),'Original beim Zurückwechseln verändert')
  else expect(!known.has(pages[1].toDataURL()),'Doppelte Ausgabe '+key)
  known.add(pages[1].toDataURL())
  if(!covers[n])covers[n]=cover
  save(key,cover);save('world-'+key,pages[1])
  if(n===3&&ted){
   expect(proof.visible&&packs[0].visible,'Maschine oder Fracht ausgeblendet')
   render('slot',[51.1,1.34,35.78],[51,1.24,34.1])
   render('kiosk',[17.21,1.68,74.7],[15.8,1.5,74.15])
   render('pack',packs[0].position.toArray().map(v=>v+1),packs[0].position.toArray())
  }
 }
 expect(known.size===6&&fake===pages[0].toDataURL(),'Unvollständige Motive oder veränderter Vorabzug')
 const ver=tex.version
 s.flags.postTed=true;papers(s)
 expect(tex.version===ver,'Ohne Tour darf Teds Pfote die Platte nicht ändern')
 const reset=newGame();world.update(reset,0);papers(reset);kiosk(reset)
 expect(!proof.visible&&packs.every(o=>!o.visible),'Druck vor Neustart bleibt sichtbar')
 // Der Schriftzug ist eine echte Textur auf der Platte zwischen den Händen.
 const names=new WeakMap(),ctx=CanvasRenderingContext2D.prototype,print=ctx.fillText
 let arms
 try{
  ctx.fillText=function(str,...rest){names.set(this.canvas,str);return print.call(this,str,...rest)}
  arms=createArms()
 }finally{ctx.fillText=print}
 const words=['MARTIN STIRBT UM FÜNF','MARTIN LEBT.','LARA  /  ORIGINAL']
 for(const [name,foto,u,word] of [['old',false,.22,0],['anon',false,.71,1],['signed',true,.71,2]]){
  const copy=structuredClone(s)
  copy.pose={id:'plate',start:copy.t-u*2.65,duration:2.65};copy.flags.foto=foto
  renderer.clear();arms.render(renderer,copy,1/120,{})
  const visible=[]
  arms.scene.traverseVisible(o=>{
   const label=names.get(o.material?.map?.image)
   if(words.includes(label))visible.push(label)
  })
  expect(visible.length===1&&visible[0]===words[word],'Falsche Platte in der Hand '+name)
  save(name,renderer.domElement)
 }
 window.sheet=()=>{
  document.body.style.cssText='display:grid;grid-template-columns:repeat('+(innerWidth>700?4:2)+',1fr);align-content:center;gap:6px;background:#26231e;padding:7px'
  for(const c of covers)c.style.cssText='height:auto;width:100%'
  document.body.replaceChildren(...covers)
  return covers.every(c=>{
   const r=c.getBoundingClientRect()
   return r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.width>160
  })
 }
 return out
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--gpu', action='store_true', help='Hardwarebeschleunigung verwenden')
    parser.add_argument('--shots', type=Path, help='Optionaler Ausgabeordner für Bildproben')
    args = parser.parse_args()
    if args.shots:
        args.shots.mkdir(exist_ok=True, parents=True)
    flags = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
    if args.gpu:
        flags = ['--enable-gpu'] + (['--use-angle=d3d11'] if sys.platform == 'win32' else [])
    handler = partial(Site, directory=str(GAME.parent))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as api:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            browser = api.chromium.launch(channel='chrome', headless=True, args=flags)
            page = browser.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda e: errors.append(e.text) if e.type == 'error' else None)
            page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
            page.goto(f'http://127.0.0.1:{server.server_port}/fehldruck/druckbilder')
            images = page.evaluate(PROBE, bool(args.shots))
            for w, h in [(1366, 768), (844, 390), (390, 844)]:
                page.set_viewport_size({'width': w, 'height': h})
                assert page.evaluate('sheet()'), (w, h)
                if args.shots:
                    page.screenshot(path=str(args.shots / f'blatt-{w}.jpg'), quality=95)
            assert not errors, errors
            if args.shots:
                for name, data in images.items():
                    (args.shots / (name + '.jpg')).write_bytes(b64decode(data))
            print('Chrome', browser.version, '· 4 Ausgaben · 2 Pfotenvarianten · 3 Plattenansichten',
                  '· Kiosk, Versand, Neustart und Texturwechsel bestanden.')
            browser.close()
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
