"""Echte Pointer-Handler und Kamera, kontrollierte Mauspakete und Lock-Bestätigungen."""
import argparse, mimetypes
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from bedienung7 import PAD

cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[2])
cli.add_argument('--vorher',action='store_true')
args=cli.parse_args()
mimetypes.add_type('text/javascript','.js')
ThreadingHTTPServer.request_queue_size=128
CHECK=r"""
window.mausprobe=async old=>{
 const view=$('view'),results=[],real=performance.now.bind(performance)
 let now=real()+5000,locked=null,fail=false,requests=0
 Object.defineProperty(performance,'now',{configurable:true,value:()=>now})
 Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>locked})
 view.requestPointerLock=()=>{requests++;if(fail)return Promise.reject(Error('gesperrt'))}
 document.exitPointerLock=()=>{locked=null}
 const confirm=(yes=true)=>{
  locked=yes?view:null;document.dispatchEvent(new Event('pointerlockchange'))
 }
 const assert=(x,why)=>{if(!x)throw Error(why+' '+JSON.stringify(results.slice(-2)))}
 const near=(a,b,why)=>assert(Math.abs(a-b)<1e-6,why+' '+a+' / '+b)
 const deg=r=>+(r*180/Math.PI).toFixed(4)
 const shot=(button=0,down=true,cx=321,cy=237)=>{
  const e=new MouseEvent(down?'mousedown':'mouseup',{bubbles:true,clientX:cx,clientY:cy,button,buttons:down?1:0})
  Object.defineProperty(e,'timeStamp',{value:now});view.dispatchEvent(e)
 }
 const packet=(x,y,stamp=now,items=null,cx=100,cy=100)=>{
  const ev=new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',pointerId:1,clientX:cx,clientY:cy})
  Object.defineProperties(ev,{movementX:{value:x},movementY:{value:y},timeStamp:{value:stamp},
    getCoalescedEvents:{value:items?()=>items.map(([a,b,t])=>({pointerType:'mouse',movementX:a,movementY:b,timeStamp:t??stamp})):undefined}})
  view.dispatchEvent(ev)
 }
 function start(lock=true,sens=1){
  controls.unlock();fail=false;locked=null;now+=50
  Object.assign(options,{sensitivity:sens,aimSensitivity:sens,invert:false,assist:0})
  begin(newGame(false,'tower'),false)
  Object.assign(s.p,{yaw:0,pitch:0})
  if(lock)confirm()
  now+=4
 }
 function ticks(n=1){
  for(let i=0;i<n;i++){
   now+=1000*dt;pad.poll(now)
   const q=pad.merge(controls.sample(now),s,dt)
   step(s,q,dt,emit);controls.applied?.(s,q)
  }
 }
 function read(id){
  render(0)
  results.push([id,deg(s.p.yaw),deg(s.p.pitch),deg(camera.rotation.x),s.stats.shots])
  assert(Number.isFinite(camera.rotation.x)&&Math.abs(camera.rotation.x-s.p.pitch)<.09,id+' Kamera')
 }
 const cases=[
  ['klein',[[0,-5]],1],['einzeln',[[0,-700]],1],['geteilt',[[0,-350],[0,-350]],1],
  ['empfindlich',[[0,-292]],2.4],['diagonal',[[12,700]],1],['Fokus',[[0,-700]],1],
  ['Warten RMB',[[0,-700]],1],['Warten LMB',[[0,-700]],1],['hoch',[[0,700]],1]]
 for(const [name,points,sens] of cases){
  const waiting=name.startsWith('Warten')
  start(!waiting,sens)
  if(name==='Fokus'){dispatchEvent(new KeyboardEvent('keydown',{code:'KeyZ'}));ticks();assert(s.energy===100,'Fokus')}
  ticks(3)
  if(waiting)shot(name==='Warten RMB'?2:0)
  for(const v of points)packet(...v)
  ticks(1);read(name)
  const expected=name==='klein'?.0105:old?(points[0][1]>0?-1.47:1.47):0
  near(s.p.pitch,expected,name)
  if(name==='diagonal')near(s.p.yaw,.0252,name)
  if(!old&&waiting)assert(!s.stats.shots,'Bestätigung feuert')
  ticks(9);near(s.p.pitch,expected,'Restimpuls')
 }
 if(old)return results
 start();packet(100,-120,now,[[3,-2],[5,-3]]);ticks();near(s.p.yaw,.0168,'Doppelzählung');near(s.p.pitch,.0105,'Summe')
 packet(4,-2,now,[[4,NaN]]);ticks();near(s.p.pitch,.0147,'Hauptereignis')
 packet(2,Infinity);ticks();near(s.p.yaw,.0294,'gültiges X');near(s.p.pitch,.0147,'Infinity')
 packet(1,-200,now+3000);packet(4,-100,now-1000);ticks();near(s.p.pitch,.0147,'Zeit')
 start();packet(0,-700,now,[[0,-350],[0,-350]]);ticks();near(s.p.pitch,0,'Bündel')
 start();now+=210
 for(let j=0;j<6;j++)packet(1,-98)
 ticks(5);near(s.p.pitch,0,'Summe nach Hänger');near(s.p.yaw,.0126,'Restachse')
 start();packet(0,-55);confirm(false);assert(s.mode==='paused','Sperre verloren')
 resume();confirm();ticks();near(s.p.pitch,0,'Freigabe')
 start();packet(0,-15);const stale=now;start();packet(0,-20,stale);ticks();near(s.p.pitch,0,'Alte Sitzung')
 start();packet(0,-5);s.mode='table';controls.flush();controls.unlock();packet(0,-44)
 s.mode='play';controls.flush();controls.lock();confirm();ticks();near(s.p.pitch,0,'Rätsel')
 start();packet(3,-5);dispatchEvent(new Event('resize'));ticks();near(s.p.pitch,0,'Resize')
 start();packet(9,-3);pause();confirm(false);resume();confirm();ticks();near(s.p.pitch,0,'Pause')
 packet(4,-7);dispatchEvent(new Event('blur'));assert(s.mode==='paused','Blur');resume();confirm();ticks();near(s.p.pitch,0,'Blur')
 start(false);pause();confirm();assert(!locked,'verspätete Sperre')
 start(false);confirm();shot();ticks();assert(s.stats.shots===1,'Schuss nach Bestätigung')
 start(false);document.dispatchEvent(new Event('pointerlockerror'));shot(2);packet(0,-80);ticks();near(s.p.pitch,0,'Ablehnung')
 start();packet(8,-5);Object.defineProperty(document,'hidden',{value:true,configurable:true})
 document.dispatchEvent(new Event('visibilitychange'));assert(s.mode==='paused','Tabwechsel')
 delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))
 resume();confirm();ticks();near(s.p.pitch,0,'Tabwechsel-Restimpuls')
 start();packet(1,-30);s.mode='dead';emit({type:'dead'});retry();confirm();const startPitch=s.p.pitch
 ticks();near(s.p.pitch,startPitch,'Tod')
 start();$('weaponWheel').hidden=false;packet(50,-50);ticks();$('weaponWheel').hidden=true;ticks();near(s.p.pitch,0,'Rad')
 start();shot(2);ticks(44);packet(0,-5);ticks()
 assert(s.p.pitch>0&&s.p.pitch<.0105,'Zoom')
 start();options.invert=true;packet(0,-5);ticks();near(s.p.pitch,-.0105,'Umkehr')
 for(const focus of [false,true])for(const hz of [30,60,120,144])for(const rate of [125,500,1000])for(const batch of [false,true]){
  start()
  if(focus){dispatchEvent(new KeyboardEvent('keydown',{code:'KeyZ'}));ticks()}
  const origin=now,total=rate*.16,dist=1496
  let next=1,frame=0,tick=0
  while(next<=total||tick<21){
   now=origin+(++frame)*1000/hz
   const set=[],before=s.t
   while(next<=total&&origin+next*1000/rate<=now+.00001){
    const event=[dist/total,-700/total,origin+next*1000/rate]
    if(batch)set.push(event);else packet(...event)
    next++
   }
   if(set.length)packet(999,999,now,set)
   while((tick+1)*1000/120<=(now-origin)+.0001){
    const q=pad.merge(controls.sample(origin+(++tick)*1000/120),s,dt)
    step(s,q,dt,emit);controls.applied?.(s,q)
   }
   render(s.t-before)
   near(camera.rotation.x,s.p.pitch+weaponKick(s,options.impulse,options.motion)+breath(s).pitch,'Kamera '+hz)
  }
  near(s.p.yaw,Math.atan2(Math.sin(dist*.0021),Math.cos(dist*.0021)),'180° '+hz+' '+rate+' '+batch)
  near(s.p.pitch,1.47,'Schwenk')
 }
 read('Schwenk')
 start()
 assert(s.w.slot===1,'Hauptwaffe A zum Start')
 for(const [i,[key,target]] of [[3,0],[1,1],[2,2],[6,2]].entries()){
  const code='Digit'+key
  dispatchEvent(new KeyboardEvent('keydown',{code}))
  packet(10,-5);ticks()
  dispatchEvent(new KeyboardEvent('keyup',{code}))
  assert(s.w.slot===target,'Platzwechsel '+key)
  near(s.p.yaw,.021*(i+1),'Wechsel '+key);near(s.p.pitch,.0105*(i+1),'Wechsel '+key)
 }
 read('Drei Plätze')
 start();now+=230;packet(5,-700);ticks();near(s.p.pitch,0,'Hänger');near(s.p.yaw,.0105,'X nach Hänger')
 start();virtualPad.axes=[0,0,.14,-.16];ticks(40);near(s.p.pitch,0,'Stickdrift');near(s.p.yaw,0,'Drift X')
 virtualPad.axes=[0,0,.68,0];packet(5,-5);ticks();assert(s.p.yaw>.0105,'Pad+Maus');near(s.p.pitch,.0105,'Maus+Pad')
 virtualPad.axes=[0,0,0,0]
 start(false);fail=true;document.dispatchEvent(new Event('pointerlockerror'));shot();await Promise.resolve();await Promise.resolve()
 assert(!$('dragMouse').hidden,'Ziehmodus anbieten')
 $('dragMouse').click();shot(1,true,250,250);packet(900,900,now,null,255,245);ticks()
 near(s.p.pitch,.0105,'Ziehen');shot(1,false);packet(9,-8);ticks();near(s.p.pitch,.0105,'Loslassen')
 shot(1,true,600,500);packet(0,0,now,null,605,495);ticks();near(s.p.pitch,.021,'neu aufgesetzt')
 read('Ziehen')
 const rows=window.mausbericht()
 assert(rows.length===192&&rows.some(r=>r.source==='drag'&&r.pitchAfter!==undefined&&r.camera!==undefined),'Ringpuffer')
 assert(rows.some(r=>r.source==='pad'&&r.padX>0),'Stick im Bericht')
 assert(rows.some(r=>r.source==='mouse'&&Math.abs(r.pitchAfter-.0105)<1e-6&&r.zoom===1),'Maus im Bericht')
 return results
}
"""
class Handler(SimpleHTTPRequestHandler):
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
with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=args.root)) as srv,sync_playwright() as pw:
    Thread(target=srv.serve_forever,daemon=True).start()
    b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
    try:
        p=b.new_page(viewport=dict(width=1366,height=768))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script(PAD)
        p.goto('http://127.0.0.1:'+str(srv.server_port)+'/fehldruck/?mausdiagnose=1')
        p.wait_for_selector('#menu:visible')
        for row in p.evaluate("old=>window.mausprobe(old)",args.vorher):print(*row)
        assert not errors,errors
    finally:
        b.close()
        srv.shutdown()
