// Aus fehldruck bei laufendem serve.py auf 8222. Python mit Playwright,
// installierter Chrome, für die beiden WebM zusätzlich FFmpeg.
// node tests/vierwaldstaettersee-bild.mjs vor <Basisordner/fehldruck>
// node tests/vierwaldstaettersee-bild.mjs nach | extra | film
import {spawnSync} from 'node:child_process'
const bildprobe=String.raw`
// Wird ausschliesslich vom Bildtest in die lokale Browserantwort eingesetzt.
// Zustände an der Tür und am Boden dienen der Bildkontrolle, keine Spielläufe.
let v06, t06
window.bild06=async ([t,richtung,neigung])=>{
 const {face,angle}=await import('./space.js')
 if(Array.isArray(t)){
  const [x,y,z]=t
  if(x>2700){
   if(v06||!s.sw.passed.heli){
    if(!v06)await bild06([139,-1.07,-.14])
    for(let i=0;i<18000&&v06.state==='fahrt';i++)step(s,{},dt)
    if(v06.state!=='halt')throw Error('Landung fehlt')
    step(s,{use:true},dt)
    for(let i=0;i<445;i++)step(s,{},dt)
   }
   s.stage=s.sw.phase=x>3020?6:x>2899?5:4
  }else begin(newGame(false,'swiss06'))
  Object.assign(s.p,{x,y,z,yaw:richtung,pitch:neigung})
  if(x===-103.96||x===2842.17)Object.assign(s.p,{hp:74,armor:8})
  v06=null
 }else{
  if(!v06||t<t06/120){
   const q=newGame(false,'swiss06')
   v06=q.sw.ride.flotte.find(v=>v.kind==='heli')
   const p=fahrzeuge.achse(v06,-fahrzeuge.fahrzeugMasse('heli').w/2-.94,.25)
   Object.assign(q.p,p,{yaw:face(p,v06),pitch:-.154})
   begin(q)
   step(s,{use:true},dt)
   for(let i=0;i<200&&v06.state!=='fahrt';i++)step(s,{},dt)
   t06=0
  }
  for(;t06<Math.round(t*120);t06++){
   const ziel=typeof richtung==='string'&&s.sw.konvoi.find(w=>w.id==='swiss06/'+richtung)
   const dx=angle((ziel?face(v06,ziel)+.22:v06.yaw+Math.PI/2+richtung)-s.p.yaw)
   const pitch=ziel?Math.atan2(ziel.y+.8-v06.y-1.37,Math.hypot(ziel.x-v06.x,ziel.z-v06.z))-.055:neigung
   step(s,{dx:clamp(dx,-.028,.028),dy:clamp(pitch-s.p.pitch,-.021,.021)},dt)
  }
  if(v06.state!=='fahrt')throw Error('Kein aktiver Flug')
 }
 previous=null
 options.mobile=controls.mobile()
 render(1/60)
 return [...camera.position.toArray(),camera.rotation.y,camera.rotation.x,camera.fov].map(n=>+n.toFixed(5))
}
window.messen06=async()=>{
 const zeiten=[]
 let ende=await new Promise(requestAnimationFrame)
 for(let i=0;i<68;i++){
  render(1/60)
  const jetzt=await new Promise(requestAnimationFrame)
  if(i>=8)zeiten.push(jetzt-ende)
  ende=jetzt
 }
 zeiten.sort((a,b)=>a-b)
 const ext=gl.getExtension('WEBGL_debug_renderer_info')
 return {geraet:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),ms:[zeiten[29],zeiten[56],zeiten.at(-1)].map(n=>+n.toFixed(2)),puffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],...renderer.info.memory}
}

`
const aufnahme=String.raw`
from pathlib import Path
import os,sys,json,subprocess,shutil
from playwright.sync_api import sync_playwright
here=Path.cwd()
out=here/'previews'/'vierwaldstaettersee-06'
base=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else here
mode=sys.argv[1]
src=base if mode=='vor' else here
add=sys.stdin.read()
if mode=='vor':assert base!=here and (base/'main.js').is_file()
out.mkdir(exist_ok=True,parents=True)
views={'01-flughalle':[[-94,0,0],1.57,-.02],'02-flugstand':[[-63,6,-42],2.27,-.103],
'03-stadt':[5,.57,-.092],'04-kreuztrichter':[28,-.38,-.065],
'05-kap':[69,-.2,-.02],'06-becken':[92,-.53,-.065],'07-urnersee':[122,-.46,-.045],
'08-landung':[139.25,-1.13,-.18],'09-hallensteg':[[2926,3.1,3.3],2.66,-.32],
'10-transporthof':[[3065,0,84.5],-2.46,-.054]}
more={'11-boot1':[38,'boot1',0],'12-boot3':[101,'boot3',0],'13-rampe':[134,'R2',0],
'14-rigi':[[0,0,-8],1.14,.045],'15-steg':[[2920,0,-4],1.59,0],'16-werkstatt':[[2948,0,15],-1.52,.06],'17-unterfuehrung':[[2883,0,84],1.57,0],'18-kai':[[2790,0,37],-1.6,-.055],
'19-wartung':[[-103.96,0,3.96],2.72,-.195],'20-spind':[[2842.17,0,-4.5],-.16,-.395],
'21-endanflug':[138.75,-1.345,-.145],'22-segel':[[3016,0,28.2],2.57,-.197]}
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
 print(b.version,flush=True)
 for mobile in ([False,True] if mode in ['vor','nach'] else [False]):
  w,h=(844,390) if mobile else (1280,720)
  page=b.new_page(viewport=dict(width=w,height=h),has_touch=mobile,is_mobile=mobile)
  def route(r):
   fn=src/r.request.url.split('/fehldruck/')[-1].split('?')[0]
   if fn.name=='main.js':
    js=fn.read_text('utf8').replace('function animate(now){','function animate(now){return;').replace('resize();menu()',add+'\n resize();menu()')
    r.fulfill(content_type='text/javascript; charset=utf-8',body=js)
   elif fn.is_file() and fn.suffix=='.js':r.fulfill(path=fn,content_type='text/javascript; charset=utf-8')
   else:r.continue_()
  page.route('**/fehldruck/**',route)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda m:errors.append(m.text[:1500]) if m.type=='error' else None)
  try:
   page.goto('http://127.0.0.1:8222/fehldruck/')
   page.wait_for_selector('#new:visible', timeout=45000)
   values={}
   shots={'05-kap':views['05-kap'],'08-landung':views['08-landung']} if mobile else (more if mode=='extra' else views)
   if mode=='film':
    ffmpeg=shutil.which('ffmpeg') or next((Path(os.getenv('LOCALAPPDATA',''))/'ms-playwright').glob('ffmpeg-*/ffmpeg-win64.exe'))
    for name,start,yaw,pitch in [('kap',68,-.24,-.046),('anflug',136,-1.13,-.18)]:
     cmd=[str(ffmpeg),'-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','20','-vcodec','mjpeg','-i','pipe:0','-c:v','libvpx','-deadline','realtime','-cpu-used','5','-b:v','2900k','-pix_fmt','yuv420p',str(out/(name+'.webm'))]
     with subprocess.Popen(cmd,stdin=subprocess.PIPE) as clip:
      for i in range(110):
       page.evaluate('bild06',[start+i/20,yaw,pitch])
       clip.stdin.write(page.screenshot(type='jpeg',quality=91))
     assert not clip.returncode and not errors,errors
     print(name,110,flush=True)
    continue
   for k,v in shots.items():
    prefix='mobil-' if mobile else ''
    pos=page.evaluate('bild06',v)
    page.wait_for_timeout(100)
    values[k]=dict(probe=v,blick=pos)
    if k[:2] in ['03','05','06','09'] and not mobile and mode in ['vor','nach']:
     values[k].update(page.evaluate('messen06()'))
    print(mode,prefix,k,values[k],errors,flush=True)
    page.screenshot(path=out/f'{prefix}{k}-{mode}.jpg',quality=92)
    if errors: raise Exception(errors)
   if not mobile:(out/f'messung-{mode}.json').write_text(json.dumps(values,ensure_ascii=False,indent=1)+'\n','utf8')
  finally:
   print('Fehler',errors,flush=True)
   page.close()
 b.close()
`
const [modus,...args]=process.argv.slice(2)
if(!['vor','nach','extra','film'].includes(modus))throw Error('Modus vor, nach, extra oder film angeben')
const lauf=spawnSync('python',['-B','-X','utf8','-c',aufnahme,modus,...args],{
 input:bildprobe,stdio:['pipe','inherit','inherit']
})
if(lauf.error)throw lauf.error
process.exitCode=lauf.status??1
