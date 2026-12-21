// Die Prüfung arbeitet in Geräteeinheiten und Ereigniszeit vor Empfindlichkeit und Zoom.
// Keine angenommene Bildrate, keine geglätteten oder nachgeholten Restwege.
const zeit=e=>e.timeStamp>1e12?e.timeStamp-performance.timeOrigin:e.timeStamp
const finite=Number.isFinite
function achse(key){
 let last=-Infinity,previous=0,stamp=-Infinity,sum=0,chain=0,blocked=false
 const gruppe=[]
 return (v,t,first,point)=>{
  if(!finite(v)||!v)return
  const gap=t-last
  const follow=gap>=0&&gap<=16&&v*previous>0
  if(!follow)chain=0
  else if(gap>=1)chain++
  const limit=first?112:chain>=2?Math.min(480,Math.max(192,Math.abs(previous)*2.8)):192
  if(t-stamp>=2){sum=0;stamp=t;gruppe.length=0;blocked=false}
  if(blocked||Math.abs(v)>limit)return
  if(Math.abs(sum+v)>Math.max(220,limit)){
   // Mehrere Teile eines Zentrumssprungs im gleichen Zeitfenster.
   // Nur die noch nicht gelesene Achse entfällt, der übrige Blick bleibt erhalten.
   for(const q of gruppe)q[key]=0
   blocked=true;previous=0;chain=0;return
  }
  point[key]=v;gruppe.push(point)
  last=t;previous=v;sum+=v
 }
}
export function maus(canvas,state,mobile,buffer,options,wheel,pause){
 const dragButton=document.getElementById('dragMouse')
 const log=new URLSearchParams(location.search).get('mausdiagnose')==='1'?[]:null
 let mode='frei',request=null,owner=null,drag=false,point=null,cut=0,latest=-Infinity
 let xAxis=achse('x'),yAxis=achse('y'),timer,frames=[]
 if(log)window.mausbericht=()=>structuredClone(log)
 function record(row){
  if(!log)return
  if(log.length===192)log.shift()
  log.push(row)
 }
 function reset(){
  cut=performance.now();latest=-Infinity;point=null
  xAxis=achse('x');yAxis=achse('y');buffer.clearLook()
  frames=[]
 }
 function change(next){
  if(log)record({time:performance.now(),source:'Sperre',from:mode,to:next})
  mode=next;reset()
  clearTimeout(timer);request=null;owner=null;dragButton.hidden=true
 }
 function denied(token){
  if(!token||request!==token)return
  change('frei')
  if(!mobile()&&state()===token.s&&token.s.mode==='play')dragButton.hidden=false
 }
 function unlock(){
  change('frei')
  if(document.pointerLockElement===canvas)document.exitPointerLock()
 }
 function lock(){
  const s=state()
  if(mobile()||s?.mode!=='play')return
  if(drag){change('ziehen');owner=s;return}
  if(owner===s&&mode==='gesperrt'&&document.pointerLockElement===canvas)return
  if(request?.s===s)return
  change('angefordert')
  const token=request={s}
  if(!canvas.requestPointerLock){denied(token);return}
  timer=setTimeout(()=>denied(token),1800)
  try{canvas.requestPointerLock()?.catch(()=>denied(token))}catch{denied(token)}
 }
 document.addEventListener('pointerlockerror',()=>denied(request))
 document.addEventListener('pointerlockchange',()=>{
  const s=state()
  if(document.pointerLockElement===canvas){
   if(mode==='gesperrt'&&owner===s)return
   if(request?.s!==s||s?.mode!=='play'||mobile()||document.hidden||drag){
    document.exitPointerLock();return
   }
   change('gesperrt');owner=s
  }else if(mode==='gesperrt'){
   const lost=owner===s&&s?.mode==='play'&&!mobile()
   change('frei')
   if(lost)pause()
  }
 })
 dragButton.onclick=()=>{
  if(state()?.mode!=='play'||mobile())return
  drag=true;unlock();lock()
 }
 const pref=document.getElementById('dragPref')
 function showMode(){
  pref.setAttribute('aria-pressed',String(drag))
  pref.textContent=drag?'Zur Maussperre wechseln':'Mit der Maus ziehen'
 }
 pref.onclick=()=>{drag=!drag;showMode()}
 dragButton.addEventListener('click',showMode);showMode()
 function ready(){
  return owner===state()&&owner?.mode==='play'&&!mobile()&&!wheel.open()&&
   (mode==='ziehen'||mode==='gesperrt'&&document.pointerLockElement===canvas)
 }
 function down(e){
  if(!ready()){lock();return false}
  if(zeit(e)<cut)return false
  if(mode==='ziehen'){
   if(!point||e.button===1)point={x:e.clientX,y:e.clientY,button:e.button}
   if(e.button===1)e.preventDefault()
  }
  return true
 }
 function up(e){if(point?.button===e.button)point=null}
 function packet(e){
  const now=performance.now(),time=zeit(e),rawX=e.movementX,rawY=e.movementY
  let all=[],fallback=false
  try{all=e.getCoalescedEvents?.()||[]}catch{fallback=true}
  const count=all.length
  const valid=t=>finite(t)&&t>=cut&&t>=now-320&&t<=now+8
  let stamp=latest,sx=0,sy=0
  for(const item of all){
   const t=zeit(item)
   if(!finite(item.movementX)||!finite(item.movementY)||!valid(t)||t<stamp||t>time+1)fallback=true
   sx+=item.movementX;sy+=item.movementY;stamp=t
  }
  const row=log?{time,source:mode==='ziehen'?'drag':'mouse',mode,locked:document.pointerLockElement===canvas,
   rawX,rawY,count,sx,sy,fallback,x:0,y:0,pitchBefore:state().p.pitch}:null
  if(row)record(row)
  if(!ready()||!valid(time)||time<latest||mode==='ziehen'&&!point){
   if(row)Object.assign(row,{ignored:true,dx:0,dy:0,pitchAfter:state().p.pitch})
   return
  }
  if(mode==='ziehen'&&e.isTrusted&&!e.buttons){point=null;return}
  const events=count&&!fallback&&mode!=='ziehen'?all:[e]
  for(const item of events){
   const t=zeit(item),first=latest===-Infinity||t-latest>80
   let x=item.movementX,y=item.movementY
   if(mode==='ziehen'){
    if(!finite(item.clientX)||!finite(item.clientY))continue
    x=item.clientX-point.x;y=item.clientY-point.y;point.x=item.clientX;point.y=item.clientY
   }
   latest=t
   const part={x:0,y:0,row,invert:options().invert}
   xAxis(x,t,first,part);yAxis(y,t,first,part)
   if(row||part.x||part.y)buffer.put(t,'mouseLook',part)
  }
 }
 function applied(s,i){
  if(!log)return
  if(i.lookSources||i.padX||i.padY){
   const q={time:performance.now(),source:i.lookSources||'pad',mode,pitchBefore:i.pitchBefore??s.p.pitch-(i.dy||0),
    pitchAfter:s.p.pitch,dx:i.dx||0,dy:i.dy||0,padX:i.padX||0,padY:i.padY||0}
   record(q);frames.push(q)
  }
  if(i.lookReport)for(const {row,x,y} of i.lookReport){
   row.x+=x;row.y+=y;row.zoom=i.lookZoom;row.sensitivity=i.lookSensitivity
   const factor=.0021*row.sensitivity/Math.sqrt(row.zoom)
   row.dx=(row.dx||0)+x*factor;row.dy=(row.dy||0)+y*factor*(options().invert?1:-1)
   if(row.pitchAfter==null)row.pitchBefore=i.pitchBefore
   row.pitchAfter=s.p.pitch;row.stepX=i.dx||0;row.stepY=i.dy||0
   if(frames.at(-1)!==row)frames.push(row)
  }
 }
 function frame(kick,drift,pitch){
  if(!log)return
  for(const row of frames){row.kick=kick;row.breath=drift.pitch;row.camera=pitch}
  frames.length=0
 }
 return {lock,unlock,down,up,packet,reset,applied,frame,diagnose:!!log}
}
