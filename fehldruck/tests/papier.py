"""Trefferbilder, Spielerhöhe und Bildzeiten mit der unveränderten Spielschleife.
Die Prüfbrücke ist nur eine Antwort des temporären lokalen HTTP-Servers.
"""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler, graphics

BRIDGE=r"""
let lauf=null
function beobachte(e){
 if(!lauf)return
 if(e.type==='focusStart')lauf.aktiv++
 if(e.type==='hostile'&&!e.warning){
  lauf.gegner++
  if(!lauf.beginn)lauf.beginn=s.uiTime
 }
 if(e.type==='shot'&&e.id==='rotation'){lauf.schuss++;lauf.schrot+=e.pellets}
}
function messung(input){
 if(!lauf||lauf.fertig)return input
 const slowPress=lauf.fokus&&!lauf.aktiv&&s.t>s.liftExitAt+1.02
 const fire=!!lauf.beginn
 if(fire&&s.uiTime-lauf.beginn>1.96)lauf.fertig=true
 return {slowPress,sprint:!fire,z:!fire&&s.p.z<5.82?1:0,fire,pressed:fire&&!lauf.schuss}
}
window.probe={
 state(){const w=s.w,g=w.slots[w.slot],b=s.papier
  return {id:g.id,n:g.count,zeit:s.t,bereit:s.mode==='play'&&!sperre(s),
   b:b&&[b.vorher?.serie.length||0,b.serie.length],mode:s.mode,tag:g.support,mag:g.mag,aktuell:lauf}},
 stand(id){step(s,{slot:uebung.indexOf(id)},dt,emit)},
 ort({op,id,x,z}){
  const q=newGame(false,op),p=q.p,b=ausgabeort(q,id)
  Object.assign(p,{x,z,y:0,yaw:face({...p,x,z},b)})
  p.pitch=Math.atan2(b.y-eyes(p).y,Math.hypot(x-b.x,z-b.z))
  if(focus(q)?.key!==id)throw Error('Fund nicht im Blickfeld '+id)
  begin(q);previous=null;render(0)
 },
 vorbereiten(frames){
  if(!setKit('mp','rotation',false,'pistol'))throw Error('Ausrüstung')
  begin(fresh('tower'))
  for(const i of frames)step(s,i,dt,emit)
  if(!s.flags.lift||s.stage!==3)throw Error('Kabine')
 },
 vergleich(fokus){
  lauf=null
  begin(resumeMission('tower','normal'))
  step(s,{slot:2},dt,emit)
  if(s.w.slots[s.w.slot].id!=='rotation')throw Error('Rotationsdruck')
  lauf={fokus,aktiv:0,beginn:0,schuss:0,schrot:0,gegner:0,ms:[],max:0,ohne:0,fertig:false}
 }
}
"""

class Site(Handler):
 def do_GET(self):
  if self.path!='/fehldruck/main.js':return super().do_GET()
  text=(GAME/'main.js').read_text('utf8')
  src="""import {sperre} from './montage.js'
import {uebung} from './trageplan.js'
import {resumeMission,setKit} from './progress.js'
import {focusLeft} from './fokus.js'
import {face} from './space.js'
import {ausgabeort} from './beute.js'
import {focus} from './mission.js'
"""+text
  src=src.replace('resize();menu()',BRIDGE+'\n resize();menu()').replace('function emit(e){','function emit(e){beobachte(e);')
  src=src.replace('const input=pad.merge(controls.sample(now-lag*1000+dt*1000),s,dt)','const input=messung(pad.merge(controls.sample(now-lag*1000+dt*1000),s,dt))')
  src=src.replace('const elapsedMs=now-last;last=now','''const elapsedMs=now-last;last=now
  if(lauf?.beginn&&!lauf.fertig){lauf.ms.push(elapsedMs);if(lauf.fokus&&!focusLeft(s))lauf.ohne++;lauf.max=Math.max(lauf.max,s.projectiles.length)}''')
  data=src.encode('utf8')
  self.send_response(200)
  self.send_header('Content-Type','text/javascript; charset=UTF-8')
  self.send_header('Content-Length',str(len(data)))
  self.end_headers()
  self.wfile.write(data)

def pruefen(b,url,mobile,tape,out):
 w,h=(844,390) if mobile else (1366,768)
 p=b.new_page(viewport=dict(width=w,height=h),is_mobile=mobile,has_touch=mobile,device_scale_factor=2 if mobile else 1)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(18000)
 p.add_init_script("HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.reject(new Error('abgelehnt'))")
 p.goto(url)
 p.wait_for_selector('#swissman:visible',timeout=65000)
 def read():return p.evaluate('probe.state()')
 def wait(q):p.wait_for_function('()=>{let v=probe.state();return '+q+'}')
 def bild(name):
  if out:p.screenshot(path=out/(name+'.jpg'),quality=91)
 try:
  if tape:
   p.click('#sonder');p.click('#special');p.click('#tower');p.click('#ausgabeplan .red')
   p.evaluate('frames=>probe.vorbereiten(frames)',tape)
   for fokus in [False,True]:
    p.evaluate('f=>probe.vergleich(f)',fokus)
    wait('v.aktuell.fertig')
    v=read()['aktuell']
    m=sorted(v.pop('ms'))
    print(w,h,'Mobil emuliert' if mobile else 'Desktop',v,'Bilder',len(m),'Median / p95 ms',*[round(m[int((len(m)-1)*q)],2) for q in [.5,.95]],flush=True)
    assert not v['ohne'] and v['aktiv']==int(fokus) and v['gegner'] and v['schuss']>=4 and v['schrot']==v['schuss']*9
   return
  if mobile:p.tap('#practice')
  else:
   p.click('#practice');p.click('#dragMouse')
  wait('v.bereit')
  if mobile:
   p.tap('#goal');wait('v.b')
   p.tap('[data-key=fire]');wait('v.b[1]===1')
   p.tap('#goal');wait('v.b[0]===1')
   p.tap('#goal');wait('!v.b')
   return
  def wechseln(id):
   p.evaluate('id=>probe.stand(id)',id)
   wait('v.bereit&&v.id==="'+id+'"')
  def serie(n):
   a=read()['n']
   p.mouse.move(682,385);p.mouse.down()
   try:wait('v.n>='+str(n+a))
   finally:p.mouse.up()
  def menu(teil,wert):
   wait('v.bereit');p.keyboard.press('u');p.wait_for_selector('#montage.bereit')
   p.click('#montage [data-part='+teil+']')
   p.click('#montage [data-value="'+wert+'"]')
   p.keyboard.press('u');wait('v.bereit')
  for id,teil,wert,n in [('mp5','support','vertical',13),('mp','akimbo','true',11),('rotation','support','vertical',5)]:
   wechseln(id)
   p.keyboard.press('o');wait('v.b')
   serie(n);p.wait_for_timeout(380)
   p.keyboard.press('o');wait('v.b[0]>0')
   menu(teil,wert);p.wait_for_timeout(450)
   serie(n);p.wait_for_timeout(350)
   print(id,read(),flush=True)
   bild('papier-'+id);p.keyboard.press('o');wait('!v.b')
  for op,id,x,z in [('vault','eagle',38,81),('port','sechser',22.64,53),('sturm','rotation',16,67)]:
   p.evaluate('q=>probe.ort(q)',dict(op=op,id=id,x=x,z=z))
   p.wait_for_timeout(380)
   bild('fund-'+id)
   p.keyboard.press('f');wait('v.id==="'+id+'"')
   print('Fund',id,read()['mag'],flush=True)
 finally:
  if errors:print('Browserfehler',errors[:5],flush=True)
  print('Letzter Zustand',read()['mode'],read()['id'],flush=True)
  p.close()
  assert not errors,errors[:2]

if __name__=='__main__':
 parser=argparse.ArgumentParser()
 parser.add_argument('--gpu',action='store_true')
 parser.add_argument('--zeiten',action='store_true')
 parser.add_argument('--bilder',action='store_true')
 args=parser.parse_args()
 out=GAME/'previews/arsenal' if args.bilder else None
 if out:out.mkdir(parents=True,exist_ok=True)
 with TemporaryDirectory() as tmp,ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as host,sync_playwright() as pw:
  tape=None
  if args.zeiten:
   path=Path(tmp)/'fahrt.json'
   subprocess.run(['node',str(GAME/'tests/sondereinsaetze.mjs'),'tower','--out',str(path)],check=True)
   route=json.loads(path.read_text('utf8'))
   tape=route['frames'][:route['cuts'][route['stages'].index(3)]]
  Thread(target=host.serve_forever,daemon=True).start()
  browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  graphics(browser)
  try:
   for mobile in [False,True]:pruefen(browser,f'http://127.0.0.1:{host.server_port}/fehldruck/',mobile,tape,out)
  finally:
   browser.close();host.shutdown()
