"""Stumme Eingabevergleiche als WebM. Benötigt Playwright, Chrome und dessen ffmpeg.
Das Spiel selbst enthält keinen Rekorder. 10 Welttakte je Videobild (12 Bilder/s).
"""
import argparse, mimetypes, subprocess
from pathlib import Path
from functools import partial
from threading import Thread
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright

cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('ausgabe',type=Path)
cli.add_argument('ffmpeg',type=Path)
cli.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[2])
cli.add_argument('--vorher',action='store_true')
args=cli.parse_args()
args.ausgabe.mkdir(parents=True,exist_ok=True)
mimetypes.add_type('text/javascript','.js')
ThreadingHTTPServer.request_queue_size=128
CHECK="""
let leap,activated,turned,steps
window.film={
 start(){
  const q=newGame(false,'tower')
  q.t=q.uiTime=32;q.stage=q.checkpoint=2
  Object.assign(q.flags,{ausweis:true,negativ:true,riding:true,post:true,shieldSet:true,fake:true,briefed:true})
  Object.assign(q.p,{x:29,y:10,z:2.25,yaw:Math.PI,pitch:0})
  begin(q,false)
  options.mobile=true;options.low=true;scale=1;resize()
  leap=activated=false;turned=steps=0
  render(0)
 },
 frame(slow){
  const old=s.t
  for(let i=0;i<10;i++){
   const p=s.p,now=!!s.flags.lift&&s.t>s.openAt
   const push=slow&&now&&!activated
   activated||=push
   let input={sprint:true,z:p.z<5.88?1:0,x:p.z>5.56?1:0,slowPress:push}
   if(!leap&&p.x<=25.81){leap=true;input.jump=true}
   else if(leap){
    const dx=Math.min(.048,1.57-turned)
    input={dx,aim:turned>=1.56}
    turned+=dx
   }
   step(s,input,dt,emit)
   steps++
  }
  previous=null;lag=dt;audio.update(s,10*dt);render(s.t-old)
  return {x:s.p.x,z:s.p.z,stage:s.stage,glass:!!s.damage['sprung-20'],energy:s.energy,ground:s.p.ground,steps,leap}
 }
}
"""
class Site(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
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
    browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
    try:
        p=browser.new_page(has_touch=True,is_mobile=True,viewport=dict(width=844,height=390))
        errors=[]
        p.set_default_timeout(90000)
        p.on('console',lambda e:print(e.text,flush=True) if e.type=='error' else None)
        p.on('pageerror',lambda err:errors.append(str(err)))
        p.goto('http://127.0.0.1:'+str(srv.server_port)+'/fehldruck/')
        p.wait_for_selector('#swissman:visible,#fail:visible')
        assert not p.locator('#fail').is_visible(),errors
        p.locator('#sonder').tap();p.locator('#erst').tap();p.locator('#new').tap()
        for slow in (False,True):
            p.evaluate('film.start()')
            name=('vorher' if args.vorher else 'nachher')+('-fokus' if slow else '-normal')
            path=args.ausgabe/(name+'.webm')
            command=[str(args.ffmpeg),'-hide_banner','-loglevel','error','-f','image2pipe','-framerate','12',
                     '-c:v','mjpeg','-i','pipe:0','-c:v','libvpx','-threads','2','-b:v','2100k','-y',str(path)]
            with subprocess.Popen(command,stdin=subprocess.PIPE) as encoder:
                for j in range(63 if slow else 43):
                    state=p.evaluate('slow=>film.frame(slow)',slow)
                    encoder.stdin.write(p.screenshot(type='jpeg',quality=87))
                encoder.stdin.close()
                assert encoder.wait()==0
            print(name,state,flush=True)
            assert not errors and state['leap'],errors
            assert state['energy']==(100 if slow else 200)
            if not args.vorher:assert state['glass'] and state['ground'] and state['x']<22.1
    finally:
        browser.close()
        srv.shutdown()
