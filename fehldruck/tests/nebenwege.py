"""Vor Ort in Chrome alle zusätzlichen Körper und beide Wege abnehmen."""
import argparse
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer
from functools import partial
from playwright.sync_api import sync_playwright
from browser import Handler, GAME

PROBE="""
 const {workshop,tedPosition:catPose}=await import('./layout.js')
 const {bells,finds:filings}=await import('./nebenwege.js')
 const {face,dist,stand}=await import('./space.js')
 const {focus}=await import('./mission.js')
 const {impact,blastDamage}=await import('./environment.js')
 window.wing=async name=>{
  begin(newGame(),false)
  s.t=s.uiTime=18
  Object.assign(s.flags,{shot:true,call:true,card:true,debt:true,intro:true})
  s.vanAt=0
  const north=name.startsWith('oben')||name.startsWith('nord')||name==='prisma'||name==='dach'||name==='strom'||name==='dampf'
  if(north){s.stage=s.checkpoint=2;s.flags.entry=true;s.entryAt=8}
  const poses={
   west:[6.21,0,61.26,'bogenWest'],ted:[5.91,0,62.4,bells[0]],kurier:[2.85,0,51.54,filings[0]],rutsche:[1.49,0,43.55,{x:3,y:.84,z:43.55}],
   nord:[10.2,0,6.16,'bogenNord'],prisma:[7.81,0,2.84,filings[1]],dach:[14.5,0,2.17,{x:23,y:4.36,z:2.08}],
   oben:[30.87,5,1.89,'bogenOben'],obenTed:[31.57,5,2.19,bells[1]],strom:[13.42,0,5.41,'stromNord'],
   wasser:[2.76,0,60.03,'wasserWest'],dampf:[34.1,0,8.24,'dampfNord'],schrank:[2.94,0,47,'schrankWest'],
   korb:[3.19,0,54.25,'korbWest']
  }
  const [x,y,z,q]=poses[name]
  Object.assign(s.p,{x,y,z})
  if(!stand(s,x,y,z))throw Error('Standplatz '+name)
  const obj=typeof q==='string'?workshop.find(b=>b.damageId===q):q
  s.p.yaw=face(s.p,obj)
  s.p.pitch=Math.atan2(obj.y-y-1.65,dist(s.p,obj))
  const key=focus(s)?.key
  if(['west','nord','oben'].includes(name)&&key!==q)throw Error('Tür '+key)
  if(name==='ted'||name==='obenTed'){
   if(key!==q.key)throw Error('Glocke '+key)
   step(s,{use:true},dt,emit)
   s.t+=1.3
   const cat=catPose(s)
   s.p.yaw=face(s.p,cat)
   s.p.pitch=Math.atan2(cat.y+.39-y-1.65,dist(s.p,cat))
  }
  if(name==='kurier'||name==='prisma')if(key!==name)throw Error('Pult '+key)
  if(['strom','schrank','dampf','wasser','korb'].includes(name)){
   if(name==='korb')blastDamage(s,{x:2.67,y:.74,z:53.15},emit)
   else impact(s,{body:obj,at:{x:obj.x,y:obj.y,z:obj.z}},{id:'pistol'},emit)
   if(!s.damage[obj.damageId])throw Error('Schaden '+name)
   s.t+=name==='korb'?.36:name==='schrank'?.3:1.45
   for(let i=0;i<16;i++)fx.update(s,.05,options)
  }
  previous=null;lag=dt
  render(.02);await strip.ready
  return [key,s.p.y,renderer.info.render.calls]
 }
 window.filing=async name=>{
  step(s,controls.sample(Infinity),dt,emit)
  previous=null;lag=dt
  render(.02);await strip.ready
  return [s.w.variant,!!s.flags[name],document.getElementById('salvage').textContent,document.getElementById('bubble').textContent]
 }
 resize();menu()
"""

class Site(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':
            return super().do_GET()
        src=(GAME/'main.js').read_text('utf-8')
        assert src.count('resize();menu()')==1
        raw=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',PROBE).encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--gpu',action='store_true')
    parser.add_argument('--shots',type=Path)
    args=parser.parse_args()
    if args.shots:args.shots.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as host,sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        try:
            flags=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--enable-unsafe-swiftshader','--use-angle=swiftshader']
            browser=pw.chromium.launch(channel='chrome',args=flags)
            for i,(w,h) in enumerate([(1366,768),(390,844)]):
                p=browser.new_page(viewport={'width':w,'height':h},has_touch=bool(i),is_mobile=bool(i))
                errors=[]
                p.on('pageerror',lambda e:errors.append(str(e)))
                p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
                p.set_default_timeout(25000)
                p.goto(f'http://127.0.0.1:{host.server_port}/fehldruck/')
                p.wait_for_selector('#swissman:visible,#fail:visible')
                assert p.is_visible('#swissman') and not errors,(errors,p.locator('body').inner_text())
                if i:p.tap('#sonder');p.tap('#erst');p.tap('#new')
                else:p.click('#sonder');p.click('#erst');p.click('#new')
                for name in ['west','ted','kurier','rutsche','nord','prisma','dach','oben','obenTed','strom','dampf','wasser','schrank','korb']:
                    result=p.evaluate('name=>window.wing(name)',name)
                    if args.shots:p.screenshot(path=args.shots/(str(w)+'-'+name+'.jpg'),quality=92)
                    if name in ('prisma','kurier'):
                        if i:p.tap('[data-key=use]')
                        else:p.keyboard.press('f')
                        granted=p.evaluate('name=>window.filing(name)',name)
                        assert granted[0]==name and granted[1] and granted[2] and ('Papas Tasche' if name=='kurier' else 'zweiten Abzug') in granted[3],granted
                        if args.shots:p.screenshot(path=args.shots/(str(w)+'-'+name+'-fund.jpg'),quality=93)
                    assert not errors,errors
                    print(w,name,result,flush=True)
                p.close()
            browser.close()
        finally:host.shutdown()
