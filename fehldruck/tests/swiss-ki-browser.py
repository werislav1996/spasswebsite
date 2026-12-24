"""Lokale Chrome-Abnahme am echten Spielbild und mit den normalen Eingabebindungen."""
from argparse import ArgumentParser
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME

PROBE="""
window.pruefung=async(n,fall)=>{
 const {focus}=await import('./mission.js'),{karte}=await import('./swiss-karte.js')
 const {fundorte,menge}=await import('./swiss-versorgung.js')
 const {injure}=await import('./combat.js'),{face,stand,eyes}=await import('./space.js')
 const {zuerich}=await import('./tests/swiss-verfolgung-lauf.mjs')
 clear()
 s=fresh('swiss0'+n)
 s.difficulty='normal'
 resetFocus(s);selectMap();resetTrigger(s.w);previous=null
 $('menu').hidden=true;$('game').hidden=false;options.mobile=controls.mobile()
 options.autoAmmo=false;options.autoCare=false
 const p=s.p,m=karte(s.op)
 let fund,tuer
 const bild=()=>{
  previous=null;render(0)
  const f=focus(s)
  return {key:f?.key,q:f?.extra,text:$('prompt').innerText,mehr:!$('cyclePrompt').hidden,hp:p.hp,
   rest:fund&&menge(s,fund),best:titel('salvage'),info:titel('hint'),
   waffen:s.w.slots.map(g=>[g.id,g.mag,g.reserve]),t:s.t,mode:s.mode,
   tuer:tuer&&s.sw.doors[tuer.id],schlaf:s.enemies.filter(e=>e.schlaf).length}
 }
 function titel(id){return $(id).hidden?'':$(id).innerText}
 window.takt=()=>{
  const i=controls.sample(performance.now()+30)
  step(s,i,1/120,emit);controls.applied(s,i)
  return {...bild(),eingabe:[i.cycleFocus,i.use,i.touchZiel]}
 }
 window.laufen=anzahl=>{
  for(let k=0;k<anzahl;k++){
   const i=controls.sample(performance.now()+30)
   step(s,i,1/120,emit);controls.applied(s,i)
  }
  return bild()
 }
 if(fall==='verfolgung'){
  const z=zuerich(s)
  window.bis=t=>{
   while(s.t<t&&!z.fertig(s))step(s,z.eingabe(s),1/120,emit)
   const r=z.bericht(s)
   return {zustand:bild(),türen:r.türen,wieder:r.wieder,hoehen:r.hoehen,orte:r.räume}
  }
 }else{
  if(s.sw.auftakt)s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
  s.t=8
  if(fall.endsWith('tuer')){
   tuer=m.doors.find(q=>q.to===(n===4?'Gästezimmer':'Schichtzimmer'))
   const r=m.nodes[tuer.from]
   Object.assign(p,{x:tuer.x,y:r.y,z:tuer.z+Math.sign(r.z-tuer.z)*1.22,pitch:0})
   p.yaw=face(p,tuer)
   s.stage=s.sw.phase=r.phase
   if(!stand(s,p.x,p.y,p.z,.32))throw Error('Tür '+tuer.id)
  }else if(fall==='beute'){
   const e=s.enemies[2]
   Object.assign(p,{x:e.x,y:e.y,z:e.z})
   injure(s,e,500,eyes(e),'pistol',()=>{})
   p.yaw=face(p,e.drop);p.pitch=-.68
  }else{
   fund=fundorte(s).find(q=>q.typ==='hp'&&q.raum===(n===4?'Waldtor':'Unterkunft'))
   Object.assign(p,{x:fund.x,y:fund.y,z:fund.z+1.26,yaw:0,pitch:-.89525,hp:92})
   if(!stand(s,p.x,p.y,p.z,.32))throw Error('Standort '+fund.id)
   s.stage=s.sw.phase=m.nodes[fund.raum].phase
  }
 }
 return bild()
}
"""
class Lokal(Handler):
 def do_GET(self):
  if self.path!='/fehldruck/main.js':return super().do_GET()
  text=(GAME/'main.js').read_text('utf8')
  text=text.replace('function animate(now){','function animate(now){if(s.sw)return;')
  data=text.replace('resize();menu()',PROBE+'\nresize();menu()').encode()
  self.send_response(200)
  self.send_header('Content-Type','text/javascript; charset=utf-8')
  self.send_header('Content-Length',str(len(data)))
  self.end_headers()
  self.wfile.write(data)

def pruefen(b,url,mobil,ziel):
 modus='Touch' if mobil else 'Desktop'
 p=b.new_page(viewport={'width':844 if mobil else 1366,'height':390 if mobil else 768},is_mobile=mobil,has_touch=mobil)
 fehler=[]
 p.on('pageerror',lambda e:fehler.append(str(e)))
 p.on('response',lambda r:fehler.append((r.status,r.url)) if r.status>=400 else None)
 p.goto(url,wait_until='domcontentloaded')
 p.wait_for_selector('#swissman:visible',timeout=90000)
 def bild(name):
  if ziel:p.screenshot(path=str(ziel/f'{modus}-{name}.jpg'),quality=88)
 def druck(wechsel=False):
  if mobil:p.tap('#cyclePrompt' if wechsel else '[data-key="use"]')
  else:p.keyboard.press('x' if wechsel else 'f')
  return p.evaluate('takt()')
 assert p.locator('#autoCare').count()==1 and p.locator('#autoAmmo').count()==1
 for n,fall in [(4,'Villa'),(8,'Bunker'),(4,'Gaestetuer'),(8,'Schichttuer'),(1,'beute'),(1,'verfolgung')]:
  vor=p.evaluate('a=>pruefung(...a)',[n,fall])
  print(modus,fall,vor,flush=True)
  bild(fall)
  if fall=='verfolgung':
   for t in [1,4,8,13,38]:
    r=p.evaluate('t=>bis(t)',t)
    bild('Verfolgung-'+str(t))
   print(modus,r,flush=True)
   assert [a[0] for a in r['türen']]==[7,8] and 4 in r['hoehen'] and r['wieder'],r
  elif fall.endswith('tuer'):
   assert vor['key']=='tuer' and vor['q']==(20 if n==4 else 6)
   if n==4:
    if mobil:
     cdp=p.context.new_cdp_session(p)
     taste=p.locator('[data-key="use"]').bounding_box()
     punkt={k:taste[k]+taste[w]/2 for k,w in [('x','width'),('y','height')]}
     cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[punkt]})
    else:p.keyboard.down('f')
    p.evaluate('laufen(48)')
    if mobil:cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    else:p.keyboard.up('f')
   else:druck()
   nach=p.evaluate('laufen(110)')
   print('Tür nach Eingabe',nach,flush=True)
   assert nach['tuer']['open']==1 and nach['tuer']['art']==('leise' if n==4 else 'normal')
   if n==4:assert nach['schlaf']==vor['schlaf']==2
   bild(fall+'-offen')
  elif fall=='beute':
   assert vor['key']=='tuer' and vor['mehr'] and vor['q']==9
   tausch=druck(True)
   print('Tausch',tausch,flush=True)
   assert tausch['key']=='loot' and '30 + 30' in tausch['text'] and 'PLATZ 1' in tausch['text'].upper()
   bild('Auswahl')
   nach=druck()
   print('Nach Tausch',nach,flush=True)
   assert ['mp',30,30] in nach['waffen'] and nach['waffen']!=vor['waffen']
   bild('Aufnahme')
  else:
   assert vor['key']=='vorrat' and '+8' in vor['text'] and vor['rest']==40
   nach=druck()
   print('Nach Entnahme',nach,flush=True)
   assert nach['hp']==100 and nach['rest']==32 and '+8' in nach['best']
   bild(fall+'-Quittung')
  assert not fehler,fehler
 p.close()
if __name__=='__main__':
 a=ArgumentParser()
 a.add_argument('--shots',type=Path)
 z=a.parse_args().shots
 if z:z.mkdir(parents=True,exist_ok=True)
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Lokal,directory=GAME.parent)) as server,sync_playwright() as pw:
  Thread(target=server.serve_forever,daemon=True).start()
  b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--mute-audio'])
  try:
   for m in [False,True]:pruefen(b,f'http://127.0.0.1:{server.server_port}/fehldruck/',m,z)
  finally:b.close();server.shutdown()
