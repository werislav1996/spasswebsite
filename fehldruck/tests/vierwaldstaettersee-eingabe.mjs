// Wie swiss-fahrt-bedienung.py, begrenzt auf den rechten Sitz von 06.
// Steuerung ab der Kabinentür und nach dem Halt über echte Browserereignisse.
// Die lange Strecke zwischen beiden Proben läuft ohne Rendering mit step.
import {spawnSync} from 'node:child_process'
const test=String.raw`
import sys,runpy
from pathlib import Path
sys.path.insert(0,str(Path.cwd()/'tests'))
from playwright.sync_api import sync_playwright
from bedienung7 import PAD
probe=runpy.run_path('tests/swiss-fahrt-bedienung.py')['PROBE'].replace('begin(q)',"q.difficulty='normal';begin(q)")
probe+="""
// Zeit vom Druck bis zum abgeschickten Renderaufruf des ersten Schusses.
window.druck06=()=>{if(window.messe06&&!window.start06)window.start06=performance.now()}
// Beim Feuern mit bereits gedrückter Zoomtaste kommt nur mousedown.
addEventListener('mousedown',druck06,true)
addEventListener('pointerdown',druck06,true)
if(window.samplePad){
 const abtasten=window.samplePad
 window.samplePad=o=>{if(o.buttons.includes(7))druck06();return abtasten(o)}
}
window.aufsetzen06=()=>{
 const v=s.sw.ride.flotte.find(v=>v.id==='heli')
 for(let n=0;n<18000&&v.state==='fahrt';n++)step(s,{},1/120)
 if(v.state!=='halt')throw Error('Landung fehlt')
 previous=null;render(0)
}
"""
js=Path('main.js').read_text('utf8').replace('resize();menu()',probe+'\nresize();menu()')
marke='audio.update(s,delta);render(Math.max(0,s.t-worldBefore))'
assert js.count(marke)==1
js=js.replace(marke,marke+';if(window.start06&&!window.dauer06&&s.sw?.ride.schuss)window.dauer06=performance.now()-start06')
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
 for art in ['Maus','Touch','Pad']:
  mobil=art=='Touch'
  page=b.new_page(viewport=dict(width=844 if mobil else 1280,height=390 if mobil else 720),has_touch=mobil,is_mobile=mobil)
  page.set_default_timeout(45000)
  if art=='Pad':page.add_init_script(PAD)
  page.route('**/fehldruck/main.js',lambda r:r.fulfill(content_type='text/javascript; charset=utf-8',body=js))
  fehler=[]
  page.on('pageerror',lambda e:fehler.append(str(e)))
  page.goto('http://127.0.0.1:8222/fehldruck/')
  page.wait_for_selector('#new:visible',timeout=65000)
  page.evaluate('fahrzeugStart',[6,'heli',None])
  def stand():return page.evaluate('sitzstand()')
  def warte(test):
   try:page.wait_for_function('()=>{const v=sitzstand();return '+test+'}')
   except Exception:
    print(art,test,stand(),page.evaluate('()=>[window.start06,window.dauer06]'),fehler,flush=True)
    raise
  def pad(buttons=[],axes=[0,0,0,0],frames=3):
   page.evaluate('o=>samplePad(o)',dict(buttons=buttons,axes=axes,frames=frames))
  def aktion(key):
   if art=='Maus':page.keyboard.press(dict(use='f',alt='b')[key])
   elif mobil:page.locator('#touch button[data-key="'+key+'"]').tap()
   else:
    pad([dict(use=0,alt=5)[key]])
    pad()
  warte("v.mode==='play'&&v.t>.25")
  if art=='Pad':pad()
  aktion('use')
  warte("v.state==='fahrt'")
  aktion('alt')
  warte('v.alt')
  start=stand()
  if art=='Pad':pad([6],[0,0,.58,-.39],9)
  elif art=='Touch':
   aktion('aim')
   cdp=page.context.new_cdp_session(page)
   for typ,punkte in [('touchStart',[dict(x=465,y=154,id=1)]),('touchMove',[dict(x=500,y=139,id=1)]),('touchEnd',[])]:
    cdp.send('Input.dispatchTouchEvent',dict(type=typ,touchPoints=punkte))
  else:
   page.mouse.move(649,373)
   page.mouse.down(button='right')
   page.mouse.move(722,340,steps=8)
  warte('v.zoom&&Math.abs(v.pitch-('+str(start['pitch'])+'))>.003')
  page.evaluate('window.messe06=true')
  if art=='Pad':pad([6,7])
  elif mobil:aktion('fire')
  else:page.mouse.click(722,340)
  warte('v.schuss>=1&&window.dauer06>0')
  print(art,'Druck bis Renderaufruf beendet',round(page.evaluate('dauer06'),1),'ms',flush=True)
  if art=='Pad':pad()
  elif mobil:aktion('aim')
  else:page.mouse.up(button='right')
  warte('!v.zoom')
  aktion('alt')
  warte('!v.alt')
  if mobil:assert page.locator('#touch button[data-key="use"]').is_hidden()
  else:aktion('use')
  warte("v.state==='fahrt'&&v.seat==='heli'")
  page.evaluate('neuladen()')
  warte("v.state==='fahrt'&&v.schuss>=1")
  page.evaluate('aufsetzen06()')
  warte("v.state==='halt'&&v.seat==='heli'")
  aktion('use')
  warte('!v.seat&&v.health&&v.ammo')
  assert not fehler,fehler
  print(art,stand(),flush=True)
  page.close()
 b.close()
`
const p=spawnSync('python',['-B','-X','utf8','-c',test],{stdio:'inherit'})
if(p.error)throw p.error
process.exitCode=p.status??1
