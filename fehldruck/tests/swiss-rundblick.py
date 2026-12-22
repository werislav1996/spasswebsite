"""Unveränderte Spielekamera, Waffen, Figuren und Fahrzeugmodelle im lokalen Prüfserver.
Ein Standbild testet die Darstellung am gewählten Platz. Für Spielbarkeit gibt es swiss-folge.
"""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import json,mimetypes
mimetypes.add_type('text/javascript','.js')
PROBE="""
window.besuch=async n=>{
 const {stand,wall,vec}=await import('./space.js'),{untergrund,karte}=await import('./swiss-karte.js')
 const start=performance.now(),id='swiss'+String(n).padStart(2,'0')
 clear()
 s=fresh(id);resetFocus(s);selectMap();resetTrigger(s.w)
 $('menu').hidden=true;$('game').hidden=false
 const m=karte(id),p=s.p
 render(0)
 const aufbau=performance.now()-start
 const speicher=()=>({...renderer.info.memory,heap:Math.round((performance.memory?.usedJSHeapSize||0)/1048576)})
 const frei=(x,y,z)=>stand(s,x,y,z,.32,1.75)&&Math.abs(untergrund(m,x,z,y)-y)<.23
 function kamera(r,j,alt){
  const gültig=a=>frei(a.x,r.y,a.z)&&Math.abs(a.x-r.x)<r.w/2&&Math.abs(a.z-r.z)<r.d/2
  const abstand=(x,z)=>Math.min(10,...s.enemies.filter(e=>!e.board&&Math.abs(e.y-r.y)<1.6).map(e=>Math.hypot(e.x-x,e.z-z)))
  const bus=['Busbucht','Aussentor','Flugfeldbus'].includes(r.name)
  if(!bus&&alt&&Math.abs(alt.y-r.y)<.01&&gültig(alt)&&abstand(alt.x,alt.z)>1.54&&wall(s,{...alt,y:r.y+1.59},vec(alt.yaw,alt.pitch),2.2).d>1.67)return alt
  const varianten=[],a=r.w/2,b=r.d/2
  for(const l of [.82,.66,.44,.21,0])for(const k of [-.58,.52,0,.8,-.76]){
   const d=j%2?-1:1,dx=d*(r.w>=r.d?l:k),dz=d*(r.w>=r.d?k:l)
   const x=r.x+Math.max(0,a-.32)*dx,z=r.z+Math.max(0,b-.32)*dz
   if(!gültig({x,z}))continue
   const yaw=Math.atan2(r.x-x,z-r.z)+(j===2?.78:0)+(bus?(j===0?1.06:-1.19):0)
   const eye={x,y:r.y+1.59,z}
   let score=l*1.35+Math.abs(k)*.18-10*Math.max(0,1.87-abstand(x,z))
   for(const g of [-.45,0,.45]){
    const hit=wall(s,eye,vec(yaw+g,-.12),Math.min(18,Math.hypot(a,b)*1.3))
    score+=Math.min(hit.dist??hit.d??18,12)*(g===0?.21:.07)
    if(hit.body&&hit.d<1.85)score-=(1.86-hit.d)*5
    if(hit.body&&Math.hypot(hit.body.x-x,hit.body.z-z)<1.18)score-=2
   }
   if(j===2)score+=Math.abs(k)*3-l*1.94
   varianten.push({x,y:r.y,z,yaw,pitch:-Math.min(.32,.09+1.05/Math.max(5,r.w,r.d)),score})
  }
  if(!varianten.length)throw Error('Kein Standplatz '+id+' '+r.name)
  return varianten.sort((a,b)=>b.score-a.score)[0]
 }
 const navi=m.rooms.map((r,i)=>({i,name:r.name,y:r.y,w:r.w,d:r.d,innen:r.inside,phase:r.phase}))
 window.probe=(i,j,alt)=>{
  const r=m.rooms[i],a=i<0?m.start:kamera(r,j,alt)
  Object.assign(p,{x:a.x,y:a.y,z:a.z,yaw:a.yaw,pitch:a.pitch??-.06,eye:1.59})
  s.stage=s.sw.phase=r?.phase??1
  previous=null
  render(0)
  const b=renderer.domElement.toDataURL('image/jpeg',.88)
  return {ort:{x:a.x,y:a.y,z:a.z,yaw:a.yaw,pitch:p.pitch},aufrufe:window.aufrufe,b}
 }
 const ms=performance.now.bind(performance)
 window.messen=async()=>{
  const tick=ms()
  for(let i=0;i<1200;i++){
   const r=m.rooms[i%m.rooms.length]
   stand(s,r.x+.45,r.y,r.z-.42)
   wall(s,{x:r.x,y:r.y+1.6,z:r.z},vec(.387*i),40)
  }
  const anfragen=ms()-tick,sim=structuredClone(s),t0=ms()
  for(let i=0;i<144;i++)step(sim,{},1/120,()=>{})
  const logik=ms()-t0
  const frames=[]
  await new Promise(requestAnimationFrame)
  for(let i=0;i<=32;i++){
   render(1/60)
   frames.push(await new Promise(requestAnimationFrame))
  }
  const werte=frames.slice(1).map((t,j)=>t-frames[j]).sort((a,b)=>a-b)
  window.gc?.()
  return {aufbau,logik,anfragen,median:werte[16],p95:werte[30],aufrufe:window.aufrufe,...speicher()}
 }
 return navi
}
window.ausraeumen=()=>{menu();render(0);window.gc?.();return {...renderer.info.memory,heap:Math.round((performance.memory?.usedJSHeapSize||0)/1048576)}}
"""
class Server(ThreadingHTTPServer):
 request_queue_size=128

class Ort(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
 def do_GET(self):
  if self.path!='/fehldruck/main.js':return super().do_GET()
  src=(Path(self.directory)/'fehldruck/main.js').read_text('utf8')
  assert src.count('resize();menu()')==1
  src=src.replace('function animate(now){','function animate(now){if(window.besuch)return;')
  src=src.replace('renderer.render(scene,camera)','renderer.render(scene,camera);window.aufrufe=renderer.info.render.calls')
  src=src.replace('resize();menu()',PROBE+'\nresize();menu()')
  data=src.encode('utf8')
  self.send_response(200)
  self.send_header('Content-Type','text/javascript; charset=utf-8')
  self.send_header('Content-Length',str(len(data)))
  self.end_headers();self.wfile.write(data)
def run(page,url,args):
 errors=[]
 def fehler(e):
  errors.append(str(e.stack)[:700])
  print(errors[-1],flush=True)
 page.on('pageerror',fehler)
 page.on('console',lambda msg:errors.append(msg.text[:500]) if msg.type=='error' else None)
 page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
 page.goto(url,wait_until='domcontentloaded')
 if errors:raise RuntimeError(errors)
 page.wait_for_function("typeof window.besuch==='function'&&document.getElementById('loading').hidden || !document.getElementById('fail').hidden",timeout=90000)
 assert not page.locator('#fail').is_visible(),errors
 assert not errors,errors
 for n in args.n or range(1,13):
  target=args.shots/f'{n:02}';target.mkdir(exist_ok=True,parents=True)
  ref=args.vorher and args.vorher/f'{n:02}'/'liste.json'
  alt=json.loads(ref.read_text('utf8'))['bilder'] if ref and ref.exists() else {}
  rooms=page.evaluate('n=>besuch(n)',n)
  data={'n':n,'raeume':rooms,'bilder':{},'leistung':page.evaluate('messen()')}
  if args.messen:
   data['messungen']=[data['leistung'],page.evaluate('messen()'),page.evaluate('messen()')]
  for r in [] if args.messen else [{'i':-1,'name':'Start'},*rooms]:
   i=r['i']
   if args.raum and r['name'] not in args.raum:continue
   # Der grösste Werkhof wechselte beim Umbau. Beide Vergleichsorte behalten.
   vergleichshof=n==11 and r['name'] in ('Glasdach','Innenhof')
   if args.touch and i>=0 and not vergleichshof and i not in (0,len(rooms)-1) and r['name']!=max(rooms,key=lambda a:a['w']*a['d'])['name']:continue
   count=1 if i<0 else 3 if max(r['w'],r['d'])>=30 else 2
   for j in range(count):
    key=f'{i+1:03}-{j}'
    a=alt.get(key,{})
    pos=a.get('ort') if a.get('name')==r['name'] else None
    q=page.evaluate('a=>probe(...a)',[i,j,pos])
    assert not errors,errors
    payload=b64decode(q.pop('b').split(',')[1])
    assert len(payload)>3000,(n,r['name'],len(payload))
    (target/(key+'.jpg')).write_bytes(payload)
    data['bilder'][key]=dict(q,name=r['name'],vergleich=pos==q['ort'])
  data['danach']=page.evaluate('ausraeumen()')
  (target/'liste.json').write_text(json.dumps(data,ensure_ascii=False,indent=1),encoding='utf8')
  print(n,len(rooms),len(data['bilder']),data['leistung'],data['danach'],flush=True)
 assert not errors,errors
if __name__=='__main__':
 ap=ArgumentParser()
 ap.add_argument('n',nargs='*',type=int)
 ap.add_argument('--basis',type=Path,default=Path(__file__).resolve().parents[2])
 ap.add_argument('--shots',required=True,type=Path)
 ap.add_argument('--vorher',type=Path)
 ap.add_argument('--touch',action='store_true')
 ap.add_argument('--messen',action='store_true',help='Drei Messreihen am Start ohne Kameraversetzung')
 ap.add_argument('--raum',action='append')
 a=ap.parse_args()
 with Server(('127.0.0.1',0),partial(Ort,directory=a.basis.resolve())) as web,sync_playwright() as pw:
  Thread(target=web.serve_forever,daemon=True).start()
  browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--mute-audio','--js-flags=--expose-gc','--enable-precise-memory-info'])
  page=browser.new_page(viewport=dict(width=844,height=390) if a.touch else dict(width=960,height=540),is_mobile=a.touch,has_touch=a.touch)
  try:run(page,f'http://127.0.0.1:{web.server_port}/fehldruck/',a)
  finally:browser.close();web.shutdown()
