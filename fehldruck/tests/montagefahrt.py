"""Echte Menü-, Feuer- und Speichereingaben in Chrome. Nur die Bildfrequenz wird gesteuert.
Der Lauf zur Werkzeugbank fährt schrittweise über x/z und Blickimpulse des normalen Spiels.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from subprocess import Popen,PIPE
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME,Handler

CHECK="""
const log=[]
window.fahrt={
 lesen(){
  const w=s.w,g=w.slots[w.slot],p=s.p
  return {op:s.op,mode:s.mode,stage:s.stage,x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,hp:p.hp,aim:w.aim,t:s.t,
    focus:focusLeft(s),energy:s.energy,gun:g,slot:w.slot,install:!!w.install,shots:s.stats.shots,events:log,
    save:localStorage.getItem('nassfutter.fehldruck.archiv.v1.mission.depot.normal')?.length,
    items:s.items.uzi?.id}
 },
 tick(n=6){
  const now=performance.now()+120
  last=now-n*dt*1000-.01;lag=0;animate(now)
  return fahrt.lesen()
 },
 gehen(x,z,visier){
  const p=s.p
  for(let i=0;i<6;i++){
   const dx=x-p.x,dz=p.z-z,de=Math.hypot(dx,dz),turn=Math.atan2(dx,dz)
   const w=angle(turn-p.yaw),dy=visier?Math.atan2(visier-eyes(p).y,de):-p.pitch
   const blick=Math.max(-.056,Math.min(.056,w))
   if(!visier&&de<.045||visier&&Math.abs(w)+Math.abs(dy)<.002)break
   step(s,{dx:blick,dy:Math.max(-.042,Math.min(.042,dy)),x:visier?0:Math.sin(w-blick),z:visier?0:Math.cos(w-blick)},dt,emit)
  }
  previous=null;render(.05)
  return [Math.hypot(x-p.x,z-p.z),angle(Math.atan2(x-p.x,p.z-z)-p.yaw),p.pitch,s.stage,s.mode,focus(s)?.key]
 }
}
"""
class Site(Handler):
 def do_GET(self):
  if self.path!='/fehldruck/main.js':return super().do_GET()
  src=(GAME/'main.js').read_text('utf-8')
  src="import {focusLeft} from './fokus.js';import {angle} from './space.js';import {focus} from './mission.js';\n"+src
  src=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',CHECK+'\n resize();menu()')
  src=src.replace('function emit(e){',"function emit(e){if(e.type==='shot')log.push([e.id,e.hand,e.silencer,e.silent,e.fireMode]);")
  body=src.encode()
  self.send_response(200);self.send_header('Content-Type','text/javascript');self.send_header('Content-Length',str(len(body)))
  self.end_headers();self.wfile.write(body)

def run(b,url,film=None,shots=None):
 p=b.new_page(viewport={'width':1056,'height':594})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(10000)
 def start():
  p.goto(url)
  p.wait_for_selector('#swissman:visible',timeout=55000)
 def read():return p.evaluate('fahrt.lesen()')
 def bild():
  if film:film.stdin.write(p.screenshot(type='jpeg',quality=90))
 def snap(label):
  v=read()
  g=v['gun'];print(label,v['mode'],g['id'],g['mag'],g['left'],g['reserve'],v['stage'],v['shots'],v['hp'],flush=True)
  if shots:p.screenshot(path=shots/(label+'.jpg'),quality=92)
 def tick(n=1):
  for _ in range(n):
   v=p.evaluate('fahrt.tick()')
   bild()
  assert not errors,errors
  return v
 def press(k,n=1):
  p.keyboard.press(k)
  return tick(n)
 def click(q,n=1):
  p.locator(q).click();return tick(n)
 def openmenu():
  v=press('u')
  assert v['mode']=='montage',v
  if not film:p.wait_for_timeout(267)
  tick(8 if film else 1)
 def part(k,value):
  click('#montage [data-part='+k+']',4 if film else 1)
  click('#montage [data-value="'+value+'"]',12 if film else 1)
 def go(x,z,h=0):
  for _ in range(180):
   d,a,pitch,stage,mode,key=p.evaluate('a=>fahrt.gehen(...a)',[x,z,h]);bild()
   assert mode=='play',(mode,read())
   if (h and abs(a)<.003 and key=='uzi') or (not h and d<.046):return
  raise AssertionError((x,z,h,d,a,pitch,key,read()))
 start()
 p.click('#archiveButton')
 p.select_option('#primary','mp5')
 p.select_option('#secondary','pump')
 p.check('#quietStart');p.click('#archiveClose')
 p.click('#sonder');p.click('#special');p.click('#depot');p.click('#ausgabeplan .red')
 v=tick(18)
 assert v['gun']['id']=='pistol' and v['stage']==1,v
 snap('01-korrex')
 assert press('Digit1',23)['gun']['id']=='mp5'
 snap('02-mp5')
 # Die Vorschau darf das getragene Exemplar und die gespeicherte Vorgabe nicht ändern.
 store=lambda:p.evaluate("JSON.stringify(Object.entries(localStorage).filter(([k])=>!k.includes('laufbahn')))")
 vorher=store()
 v=press('z',2)
 assert v['focus']>0
 if not film:
  p.mouse.down(button='right');tick(6);assert read()['aim']>.2
  openmenu();a=read()
  for k,o in [('optic','dot'),('laser','on'),('muzzle','suppressor')]:part(k,o)
  assert a==read() and store()==vorher,({k:[a[k],t] for k,t in read().items() if a[k]!=t},store()==vorher)
  p.mouse.up(button='right');v=press('Escape')
  assert v['mode']=='play' and v['gun']==a['gun'] and v['shots']==0
 openmenu();a=read()
 assert a['focus']>0
 for k,o in [('optic','holo'),('barrel','long'),('muzzle','suppressor'),('laser','on'),('fireMode','single')]:part(k,o)
 assert a==read() and store()==vorher,({k:[a[k],t] for k,t in read().items() if a[k]!=t},store()==vorher)
 snap('03-holo')
 v=click('#montage [data-action=ok]',25)
 assert v['gun']['silencer'] and v['gun']['fireMode']=='single' and not v['install'] and v['shots']==0,v
 p.mouse.down(button='right');tick(9);snap('04-anschlag')
 p.mouse.down();tick(4);p.mouse.up();p.mouse.up(button='right');v=tick(8)
 assert v['shots']==1 and v['events'][0][0]=='mp5' and v['events'][0][2],v
 if v['focus']:press('z')
 tick(6)
 openmenu();part('akimbo','true')
 assert read()['gun']['left']==0
 v=press('Enter',24)
 assert v['gun']['akimbo'] and v['gun']['left']==30 and v['gun']['reserve']==60,v
 snap('05-paar')
 for j in range(3):
  p.mouse.down();tick(2);p.mouse.up();tick(5)
 v=read()
 assert v['shots']==4 and v['events'][-1][1]!=v['events'][-2][1],v
 openmenu();part('akimbo','false');v=press('u',17)
 assert not v['gun']['akimbo'] and v['gun']['optic']=='holo'
 snap('06-einzel')
 # Auf direktem Weg zur Bank. Die Querwand hat rechts neben der Loge eine Öffnung.
 for x,z in [(10.8,83.45),(10.8,80),(10,74.05)]:go(x,z)
 go(10.74,72.34,1.018)
 g=read()['gun']
 v=press('f',19)
 assert v['gun']['id']=='uzi' and v['items']=='mp5',v
 snap('07-tausch')
 v=press('f',21)
 assert v['gun']['id']=='mp5' and v['items']=='uzi',v
 for k in ['optic','laser','akimbo','silencer','barrel','muzzle','schaft','mag','left','reserve','fireMode','leftLoaded']:assert v['gun'][k]==g[k],k
 for x,z in [(12.85,74.1),(12.85,71.66)]:go(x,z)
 assert read()['stage']==2
 tick(9);snap('08-kontrollpunkt')
 assert store()!=vorher
 key='nassfutter.fehldruck.archiv.v1.mission.depot.normal'
 saved=p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)
 assert saved['stage']==2
 start();p.click('#sonder');p.click('#special');p.click('#depot')
 v=read()
 assert v['stage']==2 and v['gun']==saved['w']['slots'][1] and v['gun']['optic']=='holo' and v['gun']['silencer'],v
 assert v['shots']==4 and not p.evaluate("localStorage.getItem('nassfutter.fehldruck.werkstatt.v1')")
 tick(17);snap('09-geladen')
 assert not errors,errors
 p.close()

if __name__=='__main__':
 parser=ArgumentParser(description=__doc__)
 parser.add_argument('--ffmpeg',type=Path)
 parser.add_argument('--shots',type=Path)
 args=parser.parse_args()
 if args.shots:args.shots.mkdir(exist_ok=True,parents=True)
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as web,sync_playwright() as pw:
  Thread(target=web.serve_forever,daemon=True).start()
  b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
  film=None
  if args.ffmpeg:
   path=GAME/'previews/umbau/fahrt.webm'
   path.parent.mkdir(exist_ok=True,parents=True)
   film=Popen([str(args.ffmpeg),'-hide_banner','-loglevel','error','-f','image2pipe','-framerate','20','-c:v','mjpeg','-i','pipe:0','-c:v','libvpx','-threads','3','-b:v','1800k','-y',str(path)],stdin=PIPE)
  try:
   run(b,f'http://127.0.0.1:{web.server_port}/fehldruck/',film,args.shots)
  finally:
   if film:film.stdin.close();assert film.wait()==0
   b.close();web.shutdown()
