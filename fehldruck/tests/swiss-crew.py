"""Nahverfolgung am Westhangar mit aktiver KI und normaler Zoom-Eingabe."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from subprocess import PIPE, Popen
from threading import Thread
import os
import runpy
import shutil
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

verfolgung = """
 const {vorEinstieg}=await import('./tests/swiss-fernstation.mjs')
 const {step}=await import('./mission.js'),{dist,len}=await import('./space.js')
 const {optikFaktor}=await import('./swiss-bord.js')
 const {bordEingabe}=await import('./tests/swiss-fahrer.mjs')
 const {bodencrew}=await import('./swiss-flugplatz.js')
 probe([10,'ac'])
 s=vorEinstieg()
 await personal()
 step(s,{use:true},1/120,()=>{})
 v=eigeneFahrt(s)
 serie=[1]
 const f=s.sw.flugplatz
 const gruppe=[0,1,2].map(j=>welt.root.getObjectByName('Bodencrew B'+(j+1)))
 const leute=s.enemies.filter(e=>e.board)
 const alt=new Map(),orte=new Map()
 let weit=0
 function takt(){
  let i=bordEingabe(s,map,{ziele:['crew']})
  if(f.sekunden>=42){
   const b=fahrtBlick(s,map),k=optikFaktor(s)
   const p=bodencrew(f,1)
   const ziel={x:-67,y:1,z:p.z-1}
   const dx=angle(face(b,ziel)-b.yaw),dy=Math.atan2(1-b.y,dist(b,ziel))-b.pitch
   i={dx:clamp(dx/k,-.04,.04),dy:clamp(dy/k,-.04,.04),zoomStep:v.stufe<2&&Math.abs(dx)+Math.abs(dy)<.08?1:0}
  }
  step(s,i,1/120,()=>{})
  if(s.mode!=='play'||s.t>400)throw Error('Unterbrechung '+s.mode)
  for(const e of leute){
   if(alt.has(e.id)&&e.hp>0&&!e.escaped){
    const delta=len(e,alt.get(e.id))
    if(delta>.54)throw Error('Sprung eines Insassen '+e.posten+' '+delta)
   }
   alt.set(e.id,{x:e.x,y:e.y,z:e.z})
  }
  for(let j=0;j<3;j++){
   const q=bodencrew(f,j)
   if(orte.has(j))weit=Math.max(weit,len(orte.get(j),q))
   orte.set(j,q)
  }
 }
 while(f.sekunden<46.15)takt()
 if(v.bildwinkel!==5||f.kurs!=='rollweg'||!f.ausladen)throw Error('Keine Ausstiegssicht')
 // Der Pixelvergleich blendet nur für die zweite Tiefenprobe die echte Gruppe
 // aus. Aufnahme und weiterer Simulationsverlauf verwenden das volle Bild.
 const gl=renderer.getContext()
 function pixel(){
  const d=new Uint8Array(innerWidth*innerHeight*4)
  gl.readPixels(0,0,innerWidth,innerHeight,gl.RGBA,gl.UNSIGNED_BYTE,d)
  return d
 }
 window.bildCrew=([schritte,messen])=>{
  for(let i=0;i<schritte;i++)takt()
  render()
  let hell=0
  for(let i=0;i<3;i++){
   const g=gruppe[i],q=orte.get(i)
   if(!g.visible||Math.hypot(g.position.x-q.x,g.position.z-q.z)>.001||
     Math.abs(g.position.y-q.y+q.duck)>.034)throw Error('Ausrichtung '+i)
  }
  if(messen){
   const a=pixel()
   for(const g of gruppe)g.visible=false
   renderer.render(scene,camera)
   const b=pixel()
   for(const g of gruppe)g.visible=true
   renderer.render(scene,camera)
   for(let j=0;j<a.length;j+=4)if(a[j]>b[j]+28)hell++
  }
  return {zeit:f.sekunden,hell,weit,fov:v.bildwinkel,fuss:f.fuss}
 }
}"""

if __name__=='__main__':
    p=ArgumentParser()
    p.add_argument('--shots',type=Path,required=True)
    p.add_argument('--touch',action='store_true')
    p.add_argument('--film',action='store_true')
    o=p.parse_args()
    o.shots.mkdir(parents=True,exist_ok=True)
    basis=runpy.run_path(str(GAME/'tests/swiss-fahrt.py'))
    w,h=(844,390) if o.touch else (1366,768)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as web,sync_playwright() as pw:
        Thread(target=web.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        page=browser.new_page(viewport={'width':w,'height':h},has_touch=o.touch,is_mobile=o.touch)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.route('**/fehldruck/steuerstand',lambda r:r.fulfill(content_type='text/html',body=basis['seite']))
        def quelle(route):
            text=(GAME/'tests'/Path(route.request.url).name).read_text('utf8')
            text=text.replace("import assert from 'node:assert/strict'", """
const process={env:{},argv:[]}
function assert(ok,msg){if(!ok)throw Error(msg)}
assert.equal=(a,b)=>assert(a===b,a+' != '+b)
""")
            route.fulfill(content_type='text/javascript; charset=utf-8',body=text)
        for m in ['swiss-weg.mjs','swiss-fahrer.mjs','swiss-fernstation.mjs','swiss-adlerauge-lauf.mjs','swiss-pave-pilot.mjs']:
            page.route('**/fehldruck/tests/'+m,quelle)
        page.goto(f'http://127.0.0.1:{web.server_port}/fehldruck/steuerstand')
        page.evaluate(basis['probe'].rstrip()[:-1]+verfolgung)
        frames=[]
        zahlen=[]
        for j in range(90):
            if not o.film and j%15:continue
            daten=page.evaluate('bildCrew',[0 if j==0 else 8 if o.film else 120,j%15==0])
            assert not errors and daten['weit']<.15 and daten['fov']==5,(daten,errors)
            data=page.screenshot(type='jpeg',quality=94)
            if o.film:frames.append(data)
            if j%15==0:
                (o.shots/f'crew-{w}-{j:03}.jpg').write_bytes(data)
                zahlen.append(daten['hell'])
                print(daten,flush=True)
        dach=page.evaluate('bildCrew',[round((54.4-daten['zeit'])*120),True])
        page.screenshot(path=o.shots/f'crew-{w}-dach.jpg',quality=93)
        print('Unter Dach',dach,flush=True)
        assert max(zahlen)>60 and dach['hell']==0
        page.evaluate('halt()')
        browser.close()
        web.shutdown()
    if o.film:
        ffmpeg=shutil.which('ffmpeg') or next((Path(os.environ['LOCALAPPDATA'])/'ms-playwright').glob('ffmpeg-*/ffmpeg-win64.exe'))
        name='crew-touch.webm' if o.touch else 'crew.webm'
        with Popen([str(ffmpeg),'-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','15',
                    '-vcodec','mjpeg','-i','pipe:0','-c:v','libvpx','-deadline','realtime','-cpu-used','5',
                    '-b:v','2300k','-pix_fmt','yuv420p',str(o.shots/name)],stdin=PIPE) as encoder:
            encoder.communicate(b''.join(frames))
            assert encoder.returncode==0
