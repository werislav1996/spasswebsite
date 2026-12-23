"""Lokale Eingabewiedergabe. Nur die Browseruhr wird durch feste Schritte
ersetzt. Die Szene, Kamera, Trefferprüfung, KI und Instrumente stammen
aus main.js. Die Standbilder enthalten auch die DOM- und Touchsteuerung.
"""
import argparse
import base64
import functools
import gzip
import http.server
import json
import os
from pathlib import Path
import shutil
from subprocess import Popen, PIPE
from threading import Thread
from time import monotonic

from playwright.sync_api import sync_playwright
import browser

GAME = Path(__file__).resolve().parents[1]
BRIDGE = """
 const {lesen:standLesen}=await import('./swiss-lauf.js')
 const {eigeneFahrt:fahrzeug}=await import('./swiss-fuhrpark.js')
 const ziel=document.createElement('canvas'),ctx=ziel.getContext('2d',{alpha:false})
 ziel.width=innerWidth;ziel.height=innerHeight
 let index=0,spur=[],ereignisse=[],startzeit,feld=0,bewegung=0
 window.spurStart=raw=>{
  const spiel=standLesen(raw)
  if(!spiel)throw Error('Stand passt nicht zum Dienstplan')
  begin(spiel);options.mobile=controls.mobile();previous=null
  startzeit=s.sw.active;index=0;spur=[];ereignisse=[];render(0)
  return [s.op,options.mobile,renderer.domElement.width,renderer.domElement.height]
 }
 window.spurMehr=t=>{spur.push(...t)}
 function ereignis(e){
  if(e.type==='shot'&&e.bord||e.type==='sitzwechsel')ereignisse.push([index,e.pave||e.acWaffe||e.station,e.seite])
  emit(e)
 }
 const anzeige=()=>[...document.querySelectorAll('#game canvas')].filter(el=>!el.hidden&&el!==renderer.domElement&&
   getComputedStyle(el).display!=='none'&&el.width>0&&el.height>0)
 function bild(){
  const el=renderer.domElement
  ctx.filter=el.style.filter||'none'
  ctx.drawImage(el,0,0,ziel.width,ziel.height);ctx.filter='none'
  for(const canvas of anzeige()){
   const q=canvas.getBoundingClientRect()
   if(q.width>=innerWidth*.82&&q.height>=innerHeight*.82)ctx.drawImage(canvas,q.left,q.top,q.width,q.height)
  }
  // Die WebGL-Aufnahme enthält die echten Instrumente. Sichtbare DOM-Hinweise
  // im Film als lesbare Untertitel. Die Seiten-Screenshots bleiben unverändert.
  for(const [id,y] of [['hint',.12],['bubble',.83]]){
   const q=$(id)
   if(!q||q.hidden||!q.innerText.trim()||getComputedStyle(q).visibility==='hidden')continue
   const x=ziel.width/2,Y=ziel.height*y
   ctx.font='bold 14px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
   const w=Math.min(ziel.width*.72,ctx.measureText(q.innerText).width+24)
   ctx.fillStyle='rgba(12,20,25,.82)';ctx.fillRect(x-w/2,Y-13,w,26)
   ctx.fillStyle='#fff6da';ctx.fillText(q.innerText,x,Y,w-14)
  }
  return ziel.toDataURL('image/jpeg',.86).split(',')[1]
 }
 window.spurBild=([bis,film,probe])=>{
  const t0=performance.now()
  let vor=s.t
  while(index<bis&&index<spur.length&&s.mode==='play'){
   step(s,spur[index++],dt,ereignis)
   // Bei Einzelbildern die Szene auch vor dem Messpunkt regelmässig
   // aktualisieren. Sonst kämen die Effekte des ganzen Anflugs gleichzeitig.
   if(probe&&index<bis&&index%60===0&&s.mode==='play'){
    audio.update(s,.1);render(.1);vor=s.t
   }
  }
  if(s.mode==='report')return {index,ende:true}
  const delta=s.t-vor,zeit=performance.now()
  audio.update(s,Math.min(.1,delta));render(Math.min(delta,.1))
  const ausgabe=film?bild():null
  if(probe)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  const ende=performance.now(),v=fahrzeug(s)
  return {index,zeit:s.sw.active-startzeit,stufe:v?.pave?.station||v?.waffe||'Boden',bildwinkel:camera.fov,
   position:camera.position.toArray(),richtung:camera.quaternion.toArray(),hp:v?.hp??s.p.hp,mode:s.mode,schuss:s.sw.ride.schuss,
   geschosse:s.projectiles.length,aktiv:s.sw.konvoi.filter(v=>!v.escaped&&v.hp>0&&Math.abs(v.speed)>.2).length,
   rauch:s.sw.konvoi.filter(v=>!v.hp&&s.t-v.hit<51).length,flug:s.sw.ride.flug.length,
   ms:ende-zeit,sim:zeit-t0,draw:renderer.info.render.calls,ausgabe}
 }
 window.bildprobe=()=>{
  const zeiten=[]
  for(let i=0;i<17;i++){
   const t0=performance.now()
   render(0)
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
   if(i>=2)zeiten.push(performance.now()-t0)
  }
  zeiten.sort((a,b)=>a-b)
  return {median:zeiten[7],p90:zeiten[13],alle:zeiten}
 }
 window.spurZeit=()=>({index,ereignisse,op:s.op,mode:s.mode})
 window.halteprobe=()=>{
  const t=s.t
  pause()
  const angehalten=s.mode==='paused'
  resume()
  return angehalten&&s.mode==='play'&&t===s.t
 }
 window.eingabetest=(anzahl)=>{
  for(let j=0;j<anzahl;j++){
   const t=performance.now()+j*dt*1000
   pad.poll(t)
   const i=pad.merge(controls.sample(t),s,dt)
   step(s,i,dt,ereignis);controls.applied(s,i);index++
  }
  const v=fahrzeug(s)
  render(Math.min(.1,dt*anzahl))
  return {index,status:v?.state||'Fuss',sitz:v?.pave?.station,munition:v?.pave?.raketen,quer:v?.pave?.quer,zoom:v?.pave?.bug.zoom,
   fov:camera.fov,waffe:v?.waffe,stufe:v?.stufe,hp:v?.hp,mode:s.mode,schuss:s.sw.ride.schuss,ereignisse:ereignisse.slice(-5),
   reserve:v?.pave?.reserve,laden:v?.pave?.laden,modus:v?.pave?.modus,seite:v?.pave?.naechste,mg:v?.pave?.miniguns,
   hand:[s.w.slot,s.w.slots[s.w.slot].id,s.w.slots[s.w.slot].mag,!!s.w.reload],lage:[s.p.yaw,s.p.pitch],quelle:eingabeart}
 }
 window.geraetFilm=n=>[eingabetest(n),bild()]
 window.spurBereit=true
"""
def server():
    handler=functools.partial(browser.Handler,directory=str(GAME.parent))
    httpd=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
    Thread(target=httpd.serve_forever,daemon=True).start()
    return httpd

def laden(pg,url,name):
    def script(route):
        quelltext=(GAME/'main.js').read_text(encoding='utf-8')
        alt='last=performance.now();requestAnimationFrame(animate)'
        assert quelltext.count(alt)==1
        route.fulfill(content_type='text/javascript',body=quelltext.replace(alt,BRIDGE))
    pg.route('**/main.js',script)
    pg.on('pageerror',lambda ex:print('Browserfehler',str(ex)[:400],flush=True))
    pg.on('console',lambda msg:print('Konsole',msg.text[:220],flush=True) if msg.type=='error' else None)
    pg.goto(url,wait_until='domcontentloaded')
    pg.wait_for_function('window.spurBereit===true',timeout=90000)
    raw=Path(str(name)+'-start.json').read_text(encoding='utf-8')
    print('Start',pg.evaluate('s=>spurStart(s)',raw),flush=True)
    flug=0
    for suffix in ['.json.gz','-boden.json.gz']:
        p=Path(str(name)+suffix)
        if not p.exists():
            continue
        with gzip.open(p,'rt',encoding='utf-8') as f:
            spur=json.load(f)
        if suffix=='.json.gz':
            flug=len(spur)
        for i in range(0,len(spur),2000):
            pg.evaluate('t=>spurMehr(t)',spur[i:i+2000])
    return flug

def encoder(ziel,fps):
    ffmpeg=shutil.which('ffmpeg') or next((Path(os.environ['LOCALAPPDATA'])/'ms-playwright').glob('ffmpeg-*/ffmpeg-win64.exe'))
    return Popen([str(ffmpeg),'-hide_banner','-loglevel','error','-y','-f','image2pipe',
                  '-framerate',str(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libvpx',
                  '-deadline','realtime','-cpu-used','5','-b:v','2800k','-pix_fmt','yuv420p',str(ziel)],stdin=PIPE)

def lauf(pg,url,opt):
    ziel=opt.ziel
    ziel.mkdir(exist_ok=True,parents=True)
    flug=laden(pg,url,opt.spur)
    nr='06' if opt.spur.name.startswith('06') else '10'
    fps=opt.fps
    assert 120%fps==0
    ende=flug+round(opt.boden*120)
    marker=[0,7,18,37,51,64,74,77,80,81.2,82,83.5,85,89,95,104,113,125,138,151,160,170,177,181,183.4,184.5,185.4,186.9,189.9,195,205,217,226,238,245,251.8] if nr=='06' else [0,10,24,36,42,58,70,82,95,110,126,136,150,163,178,187,193,207,217,227,237,243]
    pfad=Path(str(opt.spur)+'-messung.json')
    if pfad.exists():
        daten=json.loads(pfad.read_text(encoding='utf-8'))
        marker.extend(q['bild'] for q in daten['fenster'])
    marker.extend([flug/120+x for x in [.5,1.5,3,6,10,20,40,65,82,100]])
    if opt.bilder:
        marker=opt.bilder
    raster=120//fps
    shots={round(q*fps)*raster for q in marker if q*120<=ende}
    einheiten=range(0,ende,raster) if opt.film else sorted(shots)
    video=encoder(ziel/'Durchgang.webm',fps) if opt.film else None
    daten=[]
    start=monotonic()
    try:
        for j,i in enumerate(einheiten):
            q=pg.evaluate('a=>spurBild(a)',[i,bool(video),not video])
            if q.get('ende'):
                break
            bild=q.pop('ausgabe')
            if video:
                video.stdin.write(base64.b64decode(bild))
            if i in shots:
                if opt.messen:
                    q['bildprobe']=pg.evaluate('bildprobe()')
                pg.screenshot(path=ziel/('%06.1f.jpg'%(i/120)),type='jpeg',quality=93)
            if j%max(1,10*fps)==0 or not video:
                print(j,round(monotonic()-start,1),round(q['zeit'],2),q['stufe'],q['mode'],round(q['ms'],1),q['draw'],flush=True)
            daten.append(q)
            if q['mode']=='dead':
                raise RuntimeError('Wiedergabe abgewichen')
    finally:
        if video:
            video.stdin.close()
            assert video.wait()==0
        (ziel/'bilder.json').write_text(json.dumps(daten),encoding='utf-8')
    (ziel/'ereignisse.json').write_text(json.dumps(pg.evaluate('spurZeit()')),encoding='utf-8')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('spur',type=Path)
    p.add_argument('ziel',type=Path)
    p.add_argument('--touch',action='store_true')
    p.add_argument('--film',action='store_true')
    p.add_argument('--messen',action='store_true')
    p.add_argument('--fps',type=int,default=12)
    p.add_argument('--bilder',nargs='+',type=float)
    p.add_argument('--boden',type=float,default=8)
    opt=p.parse_args()
    httpd=server()
    try:
        with sync_playwright() as pw:
            chrome=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required'])
            w,h=(844,390) if opt.touch else (1024,576) if opt.film else (1280,720)
            pg=chrome.new_page(viewport={'width':w,'height':h},has_touch=opt.touch,is_mobile=opt.touch,device_scale_factor=1)
            lauf(pg,'http://127.0.0.1:%d/fehldruck/'%httpd.server_port,opt)
            chrome.close()
    finally:
        httpd.shutdown()