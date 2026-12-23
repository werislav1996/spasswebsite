"""Reale WebGL-Bilder aus schweizerischen Kampagnenspuren.

Jede Sekunde enthält genau 30 Bilder aus vier festen 120-Hz-Schritten.
Die Prüfbrücke wird nur im lokalen Browser in main.js eingesetzt.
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
from time import monotonic, sleep

from playwright.sync_api import sync_playwright
import browser

BRIDGE = """
const {eigeneFahrt:fahrt}=await import('./swiss-fuhrpark.js')
const {optiken}=await import('./swiss-bord.js')
const {ladePave}=await import('./swiss-pave-waffen.js')
const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
const video=document.createElement('canvas'),ctx=video.getContext('2d',{alpha:false})
video.width=W;video.height=H
const hardware=gl.getExtension('WEBGL_debug_renderer_info')
window.geraet={w:W,h:H,bits:gl.getParameter(gl.DEPTH_BITS),gl:gl.getParameter(gl.VERSION),
 name:hardware&&gl.getParameter(hardware.UNMASKED_RENDERER_WEBGL)}
let aktionen,vergleich,frame,vorher
const fahrtbild=()=>{
 const v=fahrt(s)
 return {t:s.sw.active,mode:s.mode,weg:v?.state||'-',platz:v?.pave?.station||s.sw.seat,
   nah:camera.near,fern:camera.far,pos:camera.position.toArray(),lage:camera.quaternion.toArray(),
   ziel:renderer.getRenderTarget()?.texture?.name||'Bildschirm',fov:camera.fov,warm:edition.kit.uniforms.infrarot?.value,pr:camera.projectionMatrix.elements.slice(10,15)}
}
window.lesen=({info,stand,aktionen:spur,low})=>{
 clear();s=JSON.parse(stand)
 if(s.sw.ride?.paveVersion===3)ladePave?.(s)
 $('game').hidden=false;$('menu').hidden=true;selectMap()
 options.mobile=controls.mobile();options.low=low;previous=null
 aktionen=spur;vergleich=info.vergleich;frame=0;vorher=null
 if(vergleich){const v=fahrt(s);v.stufe=optiken.indexOf(vergleich);v.bildwinkel=vergleich}
}
const pixel=()=>{
 const a=new Uint8Array(4*W*H)
 gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a)
 return a
}
const statik=()=>edition.root.children.filter(o=>o.isInstancedMesh&&o.boundingSphere)
const erneut=()=>{renderer.render(scene,camera);return pixel()}
function differenz(a,b){
 let sichtbar=0,alle=0
 for(let j=0;j<a.length;j+=4){
  const d=Math.max(Math.abs(a[j]-b[j]),Math.abs(a[j+1]-b[j+1]),Math.abs(a[j+2]-b[j+2]))
  if(d>12)sichtbar++
  if(d)alle++
 }
 return [sichtbar,alle]
}
const tiefenbild=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`
 varying float tiefe;
 void main(){
  vec4 p=vec4(position,1.);
  #ifdef USE_INSTANCING
   p=instanceMatrix*p;
  #endif
  p=modelViewMatrix*p;
  tiefe=-p.z;
  gl_Position=projectionMatrix*p;
 }`,fragmentShader:`
 varying float tiefe;
 void main(){
  float z=min(1.,tiefe/4.);
  gl_FragColor=vec4(floor(z*255.)/255.,fract(z*255.),1.,1.);
 }`})
function tiefen(){
 const alt=scene.background,material=scene.overrideMaterial,nah=camera.near
 scene.background=new T.Color(0);scene.overrideMaterial=tiefenbild
 camera.near=.048;camera.updateProjectionMatrix()
 const px=erneut(),grenzen=[.075,.10,.12,.15,.18,.20,.24,.3,.4,.6,1,2,3,4]
 const hist=Array(grenzen.length).fill(0)
 let min=4
 for(let j=0;j<px.length;j+=4){
  if(px[j+2]!==255||px[j]===255)continue
  const z=4*(px[j]+px[j+1]/255)/255
  min=Math.min(min,z)
  for(let k=grenzen.length-1;k>=0&&z<grenzen[k];k--)hist[k]++
 }
 scene.background=alt;scene.overrideMaterial=material;camera.near=nah;camera.updateProjectionMatrix()
 return {min,hist,grenzen}
}
function abschalten(a,normal){
 for(const o of a)o.visible=false
 const d=a.length?differenz(normal,erneut()):[0,0]
 for(const o of a)o.visible=true
 return {anzahl:a.length,delta:d}
}
function pruefen(){
 const normal=erneut(),wiederholung=differenz(normal,erneut())
 const aus=statik().filter(o=>!o.visible)
 for(const o of aus)o.visible=true
 const distanz=differenz(normal,erneut())
 for(const o of aus)o.visible=false
 const alpha=[],scheibe=[],sonstige=[]
 scene.traverseVisible(o=>{
  if(!o.material?.transparent)return
  alpha.push(o)
  if(o.isInstancedMesh&&o.geometry.attributes.pigment)scheibe.push(o)
  else sonstige.push(o)
 })
 const durchsichtig=abschalten(alpha,normal),glas=abschalten(scheibe,normal),effekt=abschalten(sonstige,normal)
 const nah=camera.near,vergleich={}
 for(const n of new Set([.048,nah,...(s.sw.seat==='ac'?[1,3]:[.12,.2,.36])])){
  camera.near=n;camera.updateProjectionMatrix()
  const a=n===nah?normal:erneut()
  camera.near=n*1.0052;camera.updateProjectionMatrix()
  vergleich[n]={abweichung:differenz(normal,a),empfindlich:differenz(a,erneut())}
 }
 camera.near=nah;camera.updateProjectionMatrix()
 const tief=tiefen()
 return {aus:aus.length,distanz,wiederholung,durchsichtig,glas,effekt,vergleich,tief}
}
window.weiter=([probe,aufnehmen,tief])=>{
 const zeit=s.t
 if(frame)for(let j=0;j<4&&s.mode==='play';j++){
  const i=aktionen[(frame-1)*4+j]
  if(vergleich){delete i.zoomStep;delete i.zoom;i.aim=fahrt(s).zielen}
  step(s,i,dt,emit)
 }
 render(Math.min(.1,s.t-zeit))
 const kamera=fahrtbild(),statisch=statik(),jetzt=statisch.map(o=>o.visible)
 const wechsel=vorher?jetzt.reduce((n,a,i)=>n+(a!==vorher[i]),0):0
 vorher=jetzt
 let foto
 if(aufnehmen){
  ctx.filter=renderer.domElement.style.filter||'none'
  ctx.drawImage(renderer.domElement,0,0,W,H);ctx.filter='none'
  for(const el of document.querySelectorAll('#game canvas')){
   if(el.hidden||el===renderer.domElement||!el.width||getComputedStyle(el).display==='none')continue
   const q=el.getBoundingClientRect()
   if(q.width>=W*.82&&q.height>=H*.82)ctx.drawImage(el,q.left,q.top,q.width,q.height)
  }
  foto=video.toDataURL('image/jpeg',.91).split(',')[1]
 }
 const messung=probe?pruefen():null
 const nahe=messung?.tief||(tief?tiefen():null)
 let distanz
 if(wechsel){
  const a=erneut(),aus=statisch.filter(o=>!o.visible)
  for(const o of aus)o.visible=true
  distanz=differenz(a,erneut())
  for(const o of aus)o.visible=false
 }
 return {frame:frame++,kamera,wechsel,distanz,foto,messung,min:nahe?.min}
}
window.neustart=()=>{
 const op=s.op
 menu();render(0)
 const start=[camera.near,camera.far]
 clear();s=newGame(false,op);selectMap();render(0)
 return {start,neu:fahrtbild()}
}
window.schichten=()=>{
 // Die Farben der drei Rauchkörper kommen aus swiss-cockpit-modelle.
 const normal=erneut(),typen={scheiben:[],rauch:[],niederschlag:[],licht:[],see:[]}
 scene.traverseVisible(o=>{
  if(!o.material)return
  if(o.name==='Vierwaldstättersee')typen.see.push(o)
  if(o.isLineSegments&&o.material.uniforms?.wind)typen.niederschlag.push(o)
  if(o.name==='Pave · Abgas')typen.rauch.push(o)
  const p=o.geometry?.attributes.pigment
  if(!p||!o.material.transparent)return
  const mod=new Set()
  for(let j=0;j<p.count;j++)mod.add(Math.round(p.getW(j)))
  const rgb=(Math.round(p.getX(0)*255)<<16)+(Math.round(p.getY(0)*255)<<8)+Math.round(p.getZ(0)*255)
  if(p.count===1&&mod.has(8)&&[0x3a4347,0x544e49].includes(rgb))typen.rauch.push(o)
  else if([...mod].every(a=>a===8||a===9))typen.scheiben.push(o)
  else if([...mod].every(a=>a===13||a===15||a===16))typen.licht.push(o)
 })
 return Object.fromEntries(Object.entries(typen).map(([k,v])=>[k,abschalten(v,normal)]))
}
window.anschlag=async()=>{
 const {schwenk}=await import('./swiss-heligeschuetz.js')
 const {bugWinkel}=await import('./swiss-pave-waffen.js')
 const v=fahrt(s),a=v?.pave
 if(v?.kind!=='heli'||v.state!=='fahrt')return []
 const bug=a?.station==='bug',g=bug?bugWinkel:schwenk,out=[]
 let klein=5
 for(const zoom of [0,1])for(const x of [g[0],0,g[1]])for(const y of [g[2],0,g[3]]){
  if(bug)Object.assign(a.bug,{zoom,yaw:x,pitch:y})
  else {v.turret=v.yaw+Math.PI/2+x;v.pitch=y;v.lafette.zoom=zoom}
  render(0)
  const foto=renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]
  const {min,hist}=tiefen()
  const b={x,y,zoom,min,hist,nah:camera.near}
  if(min<klein){klein=min;b.foto=foto}
  out.push(b)
 }
 return out
}
window.fertig=true
"""

def encoder(ziel):
    ffmpeg=shutil.which('ffmpeg') or next((Path(os.environ['LOCALAPPDATA'])/'ms-playwright').glob('ffmpeg-*/ffmpeg-win64.exe'))
    return Popen([str(ffmpeg),'-hide_banner','-loglevel','error','-y','-f','image2pipe',
                  '-framerate','30','-vcodec','mjpeg','-i','pipe:0','-c:v','libvpx',
                  '-deadline','realtime','-cpu-used','6','-b:v','3200k','-pix_fmt','yuv420p',str(ziel)],stdin=PIPE)

def lauf(pg,web,a):
    src=(a.basis/'main.js').read_text('utf8')
    marker='last=performance.now();requestAnimationFrame(animate)'
    assert src.count(marker)==1
    pg.route('**/main.js',lambda r:r.fulfill(content_type='text/javascript',body=src.replace(marker,BRIDGE)))
    fehler=[]
    def log(msg):
        print(str(msg)[:400],flush=True)
        fehler.append(str(msg)[:800])
    pg.on('pageerror',log)
    pg.on('console',lambda m:log(m.text) if m.type=='error' else None)
    pg.goto(f'http://127.0.0.1:{web.server_port}/fehldruck/',wait_until='domcontentloaded')
    pg.wait_for_function('window.fertig',timeout=90000)
    geraet=pg.evaluate('window.geraet')
    print(geraet,flush=True)
    for n in a.n:
        datei=a.spuren/f'swiss{n:02}-staende.json.gz'
        frist=monotonic()+a.wartezeit
        while not datei.exists() and monotonic()<frist:
            sleep(2)
        if not datei.exists():
            raise FileNotFoundError(datei)
        ziel=a.ziel/f'swiss{n:02}'
        ziel.mkdir(parents=True,exist_ok=True)
        with gzip.open(datei,'rt',encoding='utf-8') as f:
            spuren=json.load(f)
        out={'geraet':geraet,'n':n,'low':a.low,'touch':a.touch,'spuren':[]}
        for j,spur in enumerate(spuren):
            info=spur['info']
            titel=info['titel']
            if a.titel and titel not in a.titel:
                continue
            haupt=titel in ('Anfang','Mitte','Ende','Drohne','Optik-5','heli-fahrt','Höhenwechsel','Lift')
            lang=haupt or info.get('wechsel') or a.alle
            if a.kurz and not haupt and not info.get('wechsel'):
                continue
            if a.einzel:
                lang=False
            anz=30 if lang else 1
            film=encoder(ziel/f'{j:02}.webm') if lang else None
            pg.evaluate('q=>lesen(q)',dict(spur,low=a.low))
            bilder=[]
            try:
                for i in range(anz):
                    b=pg.evaluate('q=>weiter(q)',[i==0 or (info.get('wechsel') and i==16),True,
                                                  bool(info.get('wechsel')) or i in (14,29)])
                    data=base64.b64decode(b.pop('foto'))
                    if i in (0,14,29):
                        (ziel/f'{j:02}-{i:02}.jpg').write_bytes(data)
                    if film:
                        film.stdin.write(data)
                    bilder.append(b)
            finally:
                if film:
                    film.stdin.close()
                    assert film.wait()==0
            if fehler:
                raise RuntimeError(fehler)
            aufnahme={'id':j,'info':info,'bilder':bilder}
            if a.schichten:
                aufnahme['schichten']=pg.evaluate('schichten()')
            if a.anschlag and titel in ('heli-tuer','heli-bug','heli-fahrt'):
                winkel=pg.evaluate('anschlag()')
                for k,b in enumerate(winkel):
                    if 'foto' in b:
                        (ziel/f'{j:02}-Rand-{k:02}.jpg').write_bytes(base64.b64decode(b.pop('foto')))
                aufnahme['anschlag']=winkel
            out['spuren'].append(aufnahme)
            print(n,j,titel,anz,'min',round(min((b['min'] for b in bilder if b.get('min') is not None),default=4),3),
                  'Weite',bilder[0]['kamera']['fern'],'Delta',bilder[0]['messung']['distanz'],
                  'Sprünge',sum(b['wechsel'] for b in bilder),flush=True)
            (ziel/'daten.json').write_text(json.dumps(out,ensure_ascii=False),encoding='utf8')
        out['wechsel']=pg.evaluate('neustart()')
        (ziel/'daten.json').write_text(json.dumps(out,ensure_ascii=False),encoding='utf8')

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('spuren',type=Path)
    ap.add_argument('ziel',type=Path)
    ap.add_argument('n',nargs='+',type=int)
    ap.add_argument('--basis',type=Path,default=Path(__file__).resolve().parents[1])
    ap.add_argument('--low',action='store_true')
    ap.add_argument('--touch',action='store_true')
    ap.add_argument('--alle',action='store_true')
    ap.add_argument('--schichten',action='store_true')
    ap.add_argument('--anschlag',action='store_true')
    ap.add_argument('--einzel',action='store_true',help='Nur die erste Pose jedes Ausschnitts')
    ap.add_argument('--kurz',action='store_true')
    ap.add_argument('--titel',nargs='+')
    ap.add_argument('--wartezeit',type=int,default=0)
    a=ap.parse_args()
    browser.GAME=a.basis.resolve()
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(browser.Handler,directory=str(browser.GAME.parent))) as web,sync_playwright() as pw:
        Thread(target=web.serve_forever,daemon=True).start()
        br=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--mute-audio'])
        try:
            pg=br.new_page(viewport=dict(width=844,height=390) if a.touch else dict(width=960,height=540),is_mobile=a.touch,has_touch=a.touch)
            lauf(pg,web,a)
        finally:
            br.close()
            web.shutdown()

if __name__=='__main__':
    main()
