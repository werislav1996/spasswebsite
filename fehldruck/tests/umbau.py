"""Bedienung des Schnellumbaus bei laufender Bildschleife, mit echten DOM-Eingaben.
Chrome, synthetisches Standard-Gamepad, emulierter Touch und Drehgeschwindigkeit.
Der Test liest den Spielzustand. Die Laufzeit bekommt keine Testbefehle.
"""
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME,Handler
from bedienung7 import PAD

INIT="""
const listen=EventTarget.prototype.addEventListener
window.listens=0
EventTarget.prototype.addEventListener=function(...args){
 if(this===document||this===window||this.id==='montage')listens++
 return listen.apply(this,args)
}
window.framesTest=async()=>{
 const measures=[]
 for(let i=0;i<48;i++)measures.push(await new Promise(requestAnimationFrame))
 const gaps=measures.slice(1).map((n,i)=>n-measures[i]).sort((a,b)=>a-b)
 return [gaps[23],gaps[44]].map(v=>Math.round(v*10)/10)
}
"""
PROBE="""
window.readTest=()=>{
 const w=s.w,g=w.slots[w.slot],p=s.p
 let meshes=0
 arms.scene.traverse(o=>{if(o.isMesh)meshes++})
 return {mode:s.mode,t:s.t,ready:s.t>=w.ready&&!w.install&&!w.inspect&&!w.reload&&!w.mode,
   x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,shots:w.serial,aim:w.aim,gun:g,inspect:!!w.inspect,reload:!!w.reload,
   stable:[s.t,p.x,p.z,p.yaw,p.pitch,s.energy,s.enemies.map(e=>[e.x,e.z,e.yaw,e.hp]),g,w.ready],
   resources:[listens,meshes,renderer.info.memory.geometries,renderer.info.memory.textures,renderer.info.programs.length],
   heap:performance.memory?.usedJSHeapSize}
}
"""
class Site(Handler):
 def do_GET(self):
  if self.path!='/fehldruck/main.js':return super().do_GET()
  src=(GAME/'main.js').read_text('utf8')
  assert src.count('resize();menu()')==1
  data=src.replace('resize();menu()',PROBE+'\nresize();menu()').encode()
  self.send_response(200)
  self.send_header('Content-Type','text/javascript; charset=utf-8')
  self.send_header('Content-Length',str(len(data)))
  self.end_headers();self.wfile.write(data)

def check(browser,url,width,height):
 mobile=height<450 or width<500
 p=browser.new_page(viewport=dict(width=width,height=height),has_touch=mobile,is_mobile=mobile)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(27000)
 p.add_init_script(INIT+PAD)
 if mobile:
  p.add_init_script("DeviceMotionEvent.requestPermission=async()=>'granted'")
 else:
  p.add_init_script("HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.reject(new Error('abgelehnt'))")
 p.goto(url)
 p.wait_for_selector('#swissman:visible',timeout=65000)
 def read():return p.evaluate('readTest()')
 def wait(q):p.wait_for_function("()=>{const v=readTest();return "+q+"}")
 def phase(mode):wait('v.mode==="'+mode+'"')
 def ready():wait("v.mode==='play'&&v.ready")
 def sample(*buttons,**kw):p.evaluate('o=>samplePad(o)',dict(buttons=buttons,**kw))
 def longpress():
  sample(12);phase('montage');sample();assert not read()['inspect']
 def bounds():
  p.wait_for_selector('#montage.bereit')
  br=p.eval_on_selector_all('#montage button',"""buttons=>buttons.flatMap(b=>{
   const r=b.getBoundingClientRect(),a=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
   return r.left<0||r.top<0||r.right>innerWidth+.1||r.bottom>innerHeight+.1||!b.contains(a)?[b.textContent]:[]
  })""")
  assert not br,br
 def frames():
  phase('montage');bounds();a=read()
  med,p95=p.evaluate('framesTest()')
  print(width,height,'Median / p95',med,p95,'ms',flush=True)
  assert a['stable']==read()['stable']
 def openmenu():
  ready();p.keyboard.press('u');phase('montage')
 def stop():
  assert not errors,errors
  p.close()
 if mobile:
  p.tap('#options');p.click('#gyro')
  assert p.locator('#gyro').get_attribute('aria-pressed')=='true',p.inner_text('#gyro')
  p.tap('#editLayout')
  p.tap('#umbauTaste')
  if width<height:p.tap('#southpaw')
  p.tap('#layoutSave');p.tap('#close');p.tap('#practice');ready()
  p.tap('#pause');p.tap('#rangeMode');ready()
  direct='[data-key=umbau]'
  assert p.is_visible(direct)
  cdp=p.context.new_cdp_session(p)
  def touch(key,kind='Start'):
   r=p.locator('[data-key='+key+']').bounding_box()
   pts=[dict(x=r['x']+r['width']/2,y=r['y']+r['height']/2,id=1)] if kind=='Start' else []
   cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=pts))
  def gyro():
   p.evaluate("""async()=>{for(let i=0;i<5;i++){
    dispatchEvent(new DeviceMotionEvent('devicemotion',{rotationRate:{gamma:73,beta:23,alpha:0}}))
    await new Promise(r=>setTimeout(r,16))
   }}""")
  p.tap('[data-key=aim]');wait('v.aim>.75')
  a=read();gyro();wait('Math.abs(v.yaw-('+str(a['yaw'])+'))+Math.abs(v.pitch-('+str(a['pitch'])+'))>.005')
  touch('swap');p.wait_for_selector('#weaponWheel:visible');touch('swap','End')
  p.tap('#umbauen');phase('montage');a=read();gyro();frames()
  assert read()['stable']==a['stable'] and (p.locator('#montage.links').count()>0)==(width<height)
  p.tap('[data-value=dot]');p.tap('[data-action=ok]');ready()
  assert read()['gun']['optic']=='dot'
  touch('swap');p.wait_for_selector('#weaponWheel:visible');touch('swap','Cancel')
  assert p.is_hidden('#weaponWheel')
  p.keyboard.press('2');wait("v.gun.id==='mp'");ready()
  p.tap(direct);phase('montage')
  for group,value in [('optic','holo'),('laser','on'),('muzzle','suppressor'),('fireMode','burst'),('akimbo','true')]:
   p.tap('[data-part='+group+']');bounds();p.tap('[data-value="'+value+'"]')
  p.tap('[data-action=ok]');ready()
  g=read()['gun']
  assert g['optic']=='holo' and g['silencer'] and g['laser']=='on' and g['akimbo'] and g['fireMode']=='burst'
  assert read()['shots']==0
  # Erst das Glas mit zwei getrennten Ankern. Dann derselbe Dialog nach
  # dem Abnehmen und Wiedereinsetzen mit wiederhergestellter Zoomgruppe.
  p.keyboard.press('5');wait("v.gun.id==='rifle'");ready();openmenu()
  bounds()
  for optic in ['iron','scope','dot','scope']:
   p.tap('#montage [data-part=optic]')
   p.tap('#montage [data-value='+optic+']')
   bounds()
   assert p.locator('#montage [data-part=zoom]').count()==int(optic=='scope')
   assert p.locator('#montage .teile button').count()==p.locator('#montage .faden g').count()
   if optic=='scope':
    p.tap('#montage [data-part=zoom]');bounds()
    p.tap('#montage [data-value="1"]')
  p.tap('#montage [data-action=ok]');ready()
  assert read()['gun']['zoom']==1 and read()['shots']==0
  stop();return
 p.click('#practice');ready()
 p.keyboard.press('Escape');p.click('#rangeMode');ready()
 p.click('#dragMouse')
 p.mouse.move(540,354)
 p.mouse.down();wait('v.shots===1');p.wait_for_timeout(600)
 openmenu();frames();p.keyboard.press('Escape');ready()
 p.wait_for_timeout(400);assert read()['shots']==1
 p.mouse.up();p.keyboard.press('r');wait('v.reload')
 p.keyboard.press('u');ready();p.wait_for_timeout(160);phase('play')
 p.mouse.down(button='right');wait('v.aim>.6')
 p.keyboard.down('u');phase('montage');p.keyboard.down('u');p.keyboard.up('u')
 p.mouse.up(button='right');a=read();phase('montage')
 p.mouse.click(20,100);p.keyboard.press('b');p.keyboard.press('ArrowRight')
 assert read()['stable']==a['stable']
 p.keyboard.press('Enter');ready()
 assert read()['gun']['optic']=='dot' and read()['shots']==1
 p.mouse.down(button='middle');p.mouse.move(30,108,steps=4);p.mouse.up(button='middle')
 wait("Math.abs(v.yaw-("+str(a['yaw'])+"))>.001")
 p.keyboard.press('2');wait("v.gun.id==='mp'");ready()
 def toggle():
  openmenu();p.keyboard.press('ArrowRight');p.keyboard.press('Escape');ready()
 # Erst die vollständig gedrehte Vorschau mit allen gewählten Teilen rendern.
 for _ in range(3):
  openmenu();p.keyboard.press('ArrowRight');p.wait_for_timeout(455);p.keyboard.press('Escape');ready()
 for _ in range(5):toggle()
 def memory():
  p.evaluate('gc()');p.wait_for_timeout(250);return read()
 a=memory()
 for n in range(30):toggle()
 z=memory()
 print('30 Wiederholungen · Listener, Meshes, Geometrien, Texturen, Programme',a['resources'],z['resources'],'Heap',a['heap'],z['heap'],flush=True)
 assert a['resources']==z['resources'] and z['heap']<a['heap']+5_000_000
 assert a['shots']==z['shots'] and a['gun']==z['gun']
 openmenu();p.keyboard.press('b');p.keyboard.press('Escape');ready()
 assert read()['gun']['fireMode']=='auto'
 p.keyboard.press('b');wait("v.gun.fireMode==='burst'");ready()
 openmenu()
 assert 'salve' in p.locator('[data-part=fireMode] strong').text_content().lower()
 p.evaluate("dispatchEvent(new Event('blur'))");phase('paused')
 p.click('#resume');ready()
 sample(6,12);sample()
 assert not read()['inspect'] and read()['mode']=='play'
 sample(12,frames=1);sample();wait('v.inspect');ready()
 longpress();sample(15);sample();sample(1);sample();ready()
 assert read()['gun']['optic']=='iron'
 longpress();sample(15);sample();sample(0);sample();ready()
 assert read()['gun']['optic']=='dot'
 longpress();a=read()
 sample(7,axes=[.6,0,.8,.4]);sample(connected=False);phase('paused')
 sample(7,axes=[.6,0,.8,.4]);p.click('#resume');ready()
 sample(7,axes=[.6,0,.8,.4],frames=7);z=read();sample()
 assert all(a[k]==z[k] for k in ['shots','x','z','yaw','pitch']),[a,z]
 sample(7,frames=5);sample();wait('v.shots>'+str(a['shots']))
 stop()

if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as web,sync_playwright() as pw:
  Thread(target=web.serve_forever,daemon=True).start()
  browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--js-flags=--expose-gc','--enable-precise-memory-info'])
  try:
   for w,h in [(844,390),(390,844),(1366,768)]:
    check(browser,f'http://127.0.0.1:{web.server_port}/fehldruck/',w,h)
  finally:
   browser.close();web.shutdown()
 print('Umbau mit Maus, Tastatur, Touch, Gyro und Gamepad bestanden.')
