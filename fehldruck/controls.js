import {clamp} from './space.js'
import {zoom} from './weapons.js'
const $=id=>document.getElementById(id)
export function input(getState,getOptions,pause){
 const canvas=$('view'),touch=$('touch'),stick=$('stick'),keys=new Set(),pointers=new Map()
 let mobile=matchMedia('(pointer:coarse)').matches,mouseAim=false,tapAim=false
 let stickX=0,stickZ=0,sprint=false,drag=0,mouseDown=false,queue=[],holding=false
 function setTouch(v){mobile=v;touch.hidden=!v;$('game').classList.toggle('touch',v)}
 setTouch(mobile)
 // Auf Hybridgeräten entscheidet die tatsächliche Eingabe am Menü über die Bedienoberfläche.
 addEventListener('pointerdown',e=>{
  if(!playing()&&(e.pointerType==='mouse'||e.pointerType==='touch'))setTouch(e.pointerType==='touch')
 },true)
 function flush(){
  queue=[];pointers.clear();keys.clear();mouseAim=tapAim=mouseDown=holding=sprint=false
  stickX=stickZ=drag=0;stick.removeAttribute('style');stick.firstElementChild.removeAttribute('style')
  for(const b of touch.children)b.classList.remove('on')
 }
 const playing=()=>['play','table','lock'].includes(getState()?.mode)
 const puzzle=()=>['table','lock'].includes(getState()?.mode)
 function lock(){
  if(!mobile&&document.pointerLockElement!==canvas&&canvas.requestPointerLock){
   try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
  }
 }
 function send(k,v=true){queue.push([performance.now(),k,v])}
 function look(x,y){
  const o=getOptions(),n=(mobile?.0046:.0021)*o.sensitivity/Math.sqrt(zoom(getState().w))
  send('dx',x*n);send('dy',y*n*(o.invert?1:-1))
 }
 const bindings={KeyF:'use',KeyR:'reload',KeyG:'grenade',KeyV:'melee',KeyB:'alt',Space:'jump',KeyC:'crouch',ControlLeft:'crouch',ControlRight:'crouch'}
 addEventListener('keydown',e=>{
  if(!playing())return
  if(e.code==='Escape'||e.code==='KeyP'){
   e.preventDefault();if(puzzle())send('cancel');else pause();return
  }
  if(e.ctrlKey&&e.code!=='ControlLeft'&&e.code!=='ControlRight')e.preventDefault()
  if(e.repeat)return
  keys.add(e.code)
  if(bindings[e.code]){e.preventDefault();send(bindings[e.code])}
  if(/^Digit[1-8]$/.test(e.code)){
   const n=Number(e.code[5])-1,s=getState()
   if(s.practice||n<3)send('slot',s.practice||n?n:s.w.slot===0&&s.w.slots[0].id==='pistol'&&s.w.dual?'dual':'pistol')
  }
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('contextmenu',e=>e.preventDefault())
 canvas.addEventListener('wheel',e=>{if(playing()){e.preventDefault();send('wheel',Math.sign(e.deltaY))}},{passive:false})
 // Pointer Events melden bei einer Maus nur den ersten und den letzten Knopf.
 // Ein eigener Mauspfad erlaubt Schüsse bei durchgehend gehaltener rechter Taste.
 addEventListener('mousedown',e=>{
  if(!playing()||puzzle()||e.sourceCapabilities?.firesTouchEvents||e.target!==canvas&&!document.pointerLockElement)return
  if(mobile)setTouch(false)
  lock()
  if(e.button===0){mouseDown=true;send('pressed')}
  if(e.button===2)mouseAim=true
 })
 addEventListener('mouseup',e=>{
  if(e.button===0)mouseDown=false
  if(e.button===2)mouseAim=false
 })
 addEventListener('pointerdown',e=>{
  if(!playing())return
  if(puzzle()){
   if(e.target.closest('#cancel')){send('cancel');return}
   const hold=!!e.target.closest('#hold')
   if(hold)holding=true
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,kind:hold?'hold':'drag'})
   e.target.setPointerCapture(e.pointerId);return
  }
  if(e.target.closest('#pause'))return
  const button=e.target.closest('[data-key]')
  if(e.pointerType==='mouse'&&!button)return
  if(!button&&e.target!==canvas)return
  setTouch(true)
  const x=e.clientX,y=e.clientY,kind=button?.dataset.key||(x<innerWidth*.43?'walk':'look')
  const id=e.pointerId
  if(kind==='walk'&&Array.from(pointers.values()).some(q=>q.kind==='walk'))return
  e.preventDefault();e.target.setPointerCapture(id);pointers.set(id,{kind,x,y,button})
  if(kind==='walk'){
   stick.style.left=(x-stick.offsetWidth/2)+'px';stick.style.top=(y-stick.offsetHeight/2)+'px'
  }else if(kind==='aim'){tapAim=!tapAim;button.classList.toggle('on',tapAim)}
  else if(kind==='fire')send('pressed')
  else if(kind==='swap'){
   const s=getState()
   if(s.practice)send('slot',(Object.keys(weaponOrder).indexOf(s.w.slots[s.w.slot].id)+1)%8)
   else send('wheel',1)
  }else if(!['look','left','right'].includes(kind))send(kind)
  if(button&&kind!=='aim')button.classList.add('on')
 },{passive:false})
 const weaponOrder={pistol:1,mp:1,bow:1,revolver:1,rifle:1,pump:1,carbine:1,dual:1}
 addEventListener('pointermove',e=>{
  if(!playing())return
  const q=pointers.get(e.pointerId)
  if(!q){
   if(!puzzle()&&e.pointerType==='mouse'&&(document.pointerLockElement===canvas||mouseDown||mouseAim))look(e.movementX,e.movementY)
   return
  }
  const x=e.clientX-q.x,y=e.clientY-q.y
  if(q.kind==='walk'){
   const r=stick.offsetWidth*.34,d=Math.hypot(x,y),k=Math.max(d,r)
   stickX=x/k;stickZ=-y/k;sprint=d>r*1.22
   stick.firstElementChild.style.transform='translate('+stickX*r+'px,'+(-stickZ*r)+'px)'
   return
  }
  if(q.kind==='drag')drag+=x/Math.min(innerWidth*.42,innerHeight*.57)
  if(q.kind==='look'||q.kind==='fire')look(x,y)
  q.x=e.clientX;q.y=e.clientY
 })
 function release(e){
  if(e.pointerType==='mouse'&&e.type==='pointercancel')mouseDown=mouseAim=false
  const q=pointers.get(e.pointerId);if(!q)return
  pointers.delete(e.pointerId)
  if(q.kind==='walk'){stickX=stickZ=0;sprint=false;stick.removeAttribute('style');stick.firstElementChild.removeAttribute('style')}
  if(q.kind==='hold')holding=false
  if(q.kind!=='aim')q.button?.classList.remove('on')
  if(e.type==='pointercancel'){flush()}
 }
 for(const k of ['pointerup','pointercancel','lostpointercapture'])addEventListener(k,release)
 document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&!mobile&&getState()?.mode==='play')pause()})
 function sample(time){
  const list=Array.from(pointers.values()),key=k=>keys.has(k)?1:0,has=k=>list.some(a=>a.kind===k)
  const i={x:key('KeyD')-key('KeyA')+key('ArrowRight')-key('ArrowLeft')+stickX,z:key('KeyW')-key('KeyS')+stickZ,
   lean:key('KeyE')-key('KeyQ')+has('right')-has('left'),sprint:sprint||key('ShiftLeft')||key('ShiftRight'),
   aim:tapAim||mouseAim,fire:mouseDown||has('fire'),hold:holding||key('KeyF'),drag,assist:mobile?getOptions().assist:0}
  drag=0
  while(queue.length&&queue[0][0]<=time){
   const [,k,v]=queue.shift()
   if(k==='dx'||k==='dy')i[k]=(i[k]||0)+v
   else i[k]=v
  }
  return i
 }
 return {sample,flush,lock,mobile:()=>mobile}
}
