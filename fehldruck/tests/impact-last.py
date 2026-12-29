"""Identische Last über den echten Hauptloop, keine Messschnittstelle im ausgelieferten Spiel.
python -B -X utf8 fehldruck/tests/impact-last.py [--root ARCHIVVERZEICHNIS] [--gpu]
"""
import argparse, json
from pathlib import Path
from shutil import which
from http.server import ThreadingHTTPServer
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import browser

PROBE = """
window.lastProbe=async rounds=>{
 const {injure,shot}=await import('./combat.js')
 const frames=[],snap=[],nachGC=[],peak={particles:0,voices:0,bodies:0}
 let last=0
 const frame=()=>new Promise(requestAnimationFrame)
 function sample(){
  const f=fx.statistics(),a=audio.stats()
  peak.particles=Math.max(peak.particles,f.particles)
  peak.voices=Math.max(peak.voices,a.active)
  peak.bodies=Math.max(peak.bodies,s.enemies.filter(e=>e.bodyFall?.nodes).length)
 }
 for(let k=0;k<rounds;k++){
  menu();await frame()
  if(window.gc){gc();await frame();nachGC.push(Math.round(performance.memory.usedJSHeapSize/1048576))}
  const training=k%3!==2
  begin(training?fresh(null,'combat'):newGame(false,'tower'))
  s.trainingDamage=false
  const p=s.p
  for(let i=0;i<3;i++)Object.assign(s.enemies[i],{x:p.x+(i-1)*1.36,y:p.y,z:p.z-5,yaw:Math.PI})
  p.yaw=0;p.pitch=-.06
  for(let i=0;i<12;i++)await frame()
  last=await frame()
  for(let i=0;i<108;i++){
   const e=s.enemies[i%3]
   if([1,4,15,23,35].includes(i)&&e.hp){
    const heavy=i>=15
    injure(s,e,heavy?152:34,{x:e.x-.26,y:e.y+(heavy?1.15:.45),z:e.z},heavy?'m82':'pistol',emit,
     {owner:'player',direct:true,serial:i,velocity:{x:0,y:0,z:-1}})
   }
   if(i===42||i===68){
    s.projectiles.push({item:'grenade',owner:'player',born:s.t-2.2,bounces:2,
     x:p.x+1,y:p.y+.14,z:p.z-5.5,vx:0,vy:0,vz:0})
   }
   const now=await frame()
   frames.push(now-last);last=now
   if(i%3===0)sample()
  }
  const mem=renderer.info.memory
  snap.push({map:training?'Hof':'Turm',heapMiB:Math.round(performance.memory.usedJSHeapSize/1048576),geometries:mem.geometries,textures:mem.textures})
 }
 menu();await frame()
 frames.sort((a,b)=>a-b)
 const pct=f=>+frames[Math.floor(f*frames.length)].toFixed(2)
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
  frames:frames.length,median:pct(.5),p95:pct(.95),peak,snap,nachGC}
}
"""
class Site(browser.Handler):
 def do_GET(self):
  path=self.path.split('?')[0]
  if path not in ['/fehldruck/main.js','/fehldruck/fx.js']:return super().do_GET()
  src=(browser.GAME / Path(path).name).read_text('utf8')
  if path.endswith('main.js'):
   assert src.count('resize();menu()')==1
   src=src.replace('resize();menu()',PROBE+'\nresize();menu()')
  else:
   src=src.replace('return {event,update,reset,prepare};',
    'return {event,update,reset,prepare,statistics:()=>({particles:particles.filter(q=>q.life>0).length+inkDrops.filter(q=>q.life>0).length})};')
  data=src.encode()
  self.send_response(200)
  self.send_header('Content-Type','text/javascript; charset=utf-8')
  self.send_header('Content-Length',str(len(data)))
  self.end_headers();self.wfile.write(data)

if __name__=='__main__':
 parser=argparse.ArgumentParser()
 parser.add_argument('--root',type=Path,default=browser.GAME.parent)
 parser.add_argument('--gpu',action='store_true')
 parser.add_argument('--gc',action='store_true',help='Nur Messlauf. Im Menü vor jeder Runde die Speicherbereinigung anfordern.')
 parser.add_argument('--rounds',type=int,default=9)
 args=parser.parse_args()
 browser.GAME=args.root.resolve()/'fehldruck'
 site=ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(browser.GAME.parent)))
 Thread(target=site.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  flags=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader']
  if args.gc:flags.append('--js-flags=--expose-gc')
  chrome=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),headless=True,args=flags+['--enable-precise-memory-info'])
  for w,h in [(1366,768),(740,360)]:
   p=chrome.new_page(viewport=dict(width=w,height=h),is_mobile=w<900,has_touch=w<900)
   errors=[]
   p.on('pageerror',lambda err:errors.append(str(err)))
   p.add_init_script("HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.reject(new Error('Test'))")
   p.goto(f'http://127.0.0.1:{site.server_port}/fehldruck/')
   p.wait_for_selector('#practice:visible',timeout=90000)
   p.click('#practice')
   data=p.evaluate('(rounds)=>lastProbe(rounds)',args.rounds)
   print(json.dumps(dict(data,viewport=[w,h],version=chrome.version,errors=errors[:3])),flush=True)
   assert not errors and data['peak']['particles'] and data['peak']['bodies'] and data['peak']['voices']
   p.close()
  chrome.close()
 site.shutdown()
