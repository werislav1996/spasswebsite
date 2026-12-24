"""Vergleich derselben vier Spielszenen. --root zeigt auf ein ausgechecktes Repository."""
from functools import partial
from pathlib import Path
from http.server import ThreadingHTTPServer
from threading import Thread
import argparse,json,statistics,math
from playwright.sync_api import sync_playwright
from browser import GAME
from http.server import SimpleHTTPRequestHandler as Handler
import mimetypes
mimetypes.add_type('text/javascript','.js')

cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('--root',type=Path,default=GAME.parent)
cli.add_argument('--bilder',type=int,default=32)
cli.add_argument('--gpu',action='store_true')
cli.add_argument('--aufnahmen',type=Path)
args=cli.parse_args()
CHECK="""
window.messen=async({name,frames,small,slow})=>{
 const {impact}=await import('./environment.js')
 const q=newGame(false,'tower')
 q.t=q.uiTime=32;q.stage=q.checkpoint=name==='Dach'?4:3
 Object.assign(q.flags,{lift:true,riding:true,post:true,shieldSet:true,fake:true,briefed:true})
 q.openAt=name==='Lift'?(slow?31.98:32.32):26;q.liftExitAt=q.openAt+.55
 const glass=editions.tower.breakables.find(b=>b.damageId==='tower-x0f10-0')
 const [x,y,z,yaw]=({Lift:[29,10,2.25,Math.PI],Glas:[3,10,4,-Math.PI/2],Dach:[29,15,36,0],MP:[29,10,20,0]})[name]
 Object.assign(q.p,{x,y,z,yaw,pitch:0})
 begin(q,false);options.mobile=small;options.low=small;scale=small?.65:1;resize()
 const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve))
 for(let k=0;k<5;k++){render(0);await raf()}
 const times=[],before=renderer.info.memory.geometries
 let last=performance.now()
 for(let j=0;j<frames;j++){
  if(name==='Glas'&&j===2)impact(s,{body:glass,at:{x:.0275,y:11.65,z:4}},{id:'mp'},emit)
  const old=s.t
  for(let k=0;k<(name==='MP'?12:8);k++)step(s,{fire:name==='MP'||name==='Dach',slowPress:slow&&j===0&&k===0},dt,emit)
  audio.update(s,8*dt);render(s.t-old);await raf()
  const now=performance.now();times.push(now-last);last=now
 }
 return {name,small,slow,times,shots:s.stats.shots,broken:!!s.damage[glass.damageId],before,after:renderer.info.memory.geometries,textures:renderer.info.memory.textures,
  size:[renderer.domElement.width,renderer.domElement.height],state:s.mode}
}
"""
class Site(Handler):
 def log_message(self,*args):pass
 def do_GET(self):
  if self.path!='/fehldruck/main.js':return super().do_GET()
  src=(args.root/'fehldruck/main.js').read_text(encoding='utf8')
  data=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',CHECK+'\n resize();menu()').encode()
  self.send_response(200)
  self.send_header('Content-Type','text/javascript')
  self.send_header('Content-Length',str(len(data)))
  self.end_headers()
  self.wfile.write(data)

with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(args.root))) as srv,sync_playwright() as pw:
 Thread(target=srv.serve_forever,daemon=True).start()
 browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 try:
  for width,height,small in [(1366,768,False),(844,390,True)]:
   ctx=browser.new_context(viewport=dict(width=width,height=height),is_mobile=small,has_touch=small)
   p=ctx.new_page()
   errors=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto('http://127.0.0.1:'+str(srv.server_port)+'/fehldruck/')
   p.locator('#sonder').click();p.locator('#erst').click();p.locator('#new').click()
   gpu=p.evaluate("()=>{const gl=document.querySelector('#view').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}")
   print(browser.version,gpu,width,height,flush=True)
   for name in ['Lift','Glas','Dach','MP']:
    out=p.evaluate('data=>messen(data)',dict(name=name,frames=args.bilder,small=small,slow=False))
    a=sorted(out.pop('times'))
    out.update(median=round(statistics.median(a),2),p95=round(a[math.ceil(len(a)*.95)-1],2),max=round(a[-1],2),over50=sum(v>50 for v in a))
    print(json.dumps(out),flush=True)
    assert not errors and (name!='Glas' or out['broken']) and (name!='MP' or out['shots']>5),errors
   if args.aufnahmen:
    args.aufnahmen.mkdir(parents=True,exist_ok=True)
    for name in ['Lift','Glas']:
     for slow in [False,True]:
      p.evaluate('data=>messen(data)',dict(name=name,frames=10 if name=='Lift' else 4,small=small,slow=slow))
      p.screenshot(path=args.aufnahmen/f'{width}-{name}-{int(slow)}.jpg',quality=88)
   ctx.close()
 finally:
  browser.close()
  srv.shutdown()
