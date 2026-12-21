import {maus} from './maus.js'
import {discardInput} from './fokus.js'
import {GUNS,current,zoom,resetTrigger} from './weapons.js'
const $=id=>document.getElementById(id)
const ids=Object.keys(GUNS),holdMs=230
function at(e){
 const t=e.timeStamp>1e12?e.timeStamp-performance.timeOrigin:e.timeStamp
 return Number.isFinite(t)&&t>=0?t:performance.now()
}
// Tastenzustände und Impulse laufen über dieselbe Uhr wie requestAnimationFrame.
// Die Reihenfolge gleicher Zeitstempel bleibt auch für zwei Finger stabil.
export function timeline(){
 const queue=[]
 let held=Object.create(null)
 function put(time,key,value=true,persistent=false){
  let i=queue.length
  while(i&&queue[i-1].time>time)i--
  queue.splice(i,0,{time,key,value,persistent})
 }
 function sample(time){
  const i={}
  let n=0
  while(n<queue.length&&queue[n].time<=time){
   const {key,value,persistent}=queue[n++]
   if(key==='mouseLook'){
    const {x,y,invert,row}=value
    i.dx=(i.dx||0)+x*.0021;i.dy=(i.dy||0)+y*.0021*(invert?1:-1)
    if(row)(i.lookReport??=[]).push(value)
   }
   else if(persistent)held[key]=value
   else if(['dx','dy','drag','wheel'].includes(key))i[key]=(i[key]||0)+value
   else i[key]=value
  }
  if(n)queue.splice(0,n)
  const key=k=>held[k]||0
  return {...i,x:key('KeyD')-key('KeyA')+key('ArrowRight')-key('ArrowLeft')+key('stickX'),
   z:key('KeyW')-key('KeyS')+key('stickZ'),
   lean:key('KeyE')-key('KeyQ')+key('right')-key('left'),
   sprint:!!(held.sprint||held.ShiftLeft||held.ShiftRight),aim:!!(held.tapAim||held.mouseAim),
   fire:!!(held.mouseDown||held.fire),hold:!!(held.hold||held.KeyF)}
 }
 function flush(){queue.length=0;held=Object.create(null)}
 function clearLook(){
  for(let n=queue.length-1;n>=0;n--)if(['dx','dy','mouseLook','lookSources'].includes(queue[n].key))queue.splice(n,1)
 }
 return {sample,put,flush,clearLook}
}
// Der Schiessstand erwartet die Katalognummer. In der Kampagne teilen sich
// beide Korrex-Varianten den ersten Platz, Langwaffen bleiben an ihrem Platz.
export function weaponChoices(s){
 if(s.practice)return ids.map((id,slot)=>({id,slot}))
 const list=[{id:'pistol',slot:'pistol'}]
 if(s.w.dual)list.push({id:'dual',slot:'dual'})
 for(const slot of [1,2])if(s.w.slots[slot])list.push({id:s.w.slots[slot].id,slot})
 return list
}
function weaponWheel(getState){
 const layer=$('weaponWheel'),disc=$('dial'),ring=$('sectors'),label=$('selection')
 const button=document.querySelector('[data-key=swap]'),inspect=$('inspect')
 const tau=2*Math.PI
 let list=[],selected=-1,bounds=null,checkBounds=null
 function close(){
  layer.hidden=true;button.setAttribute('aria-expanded','false')
  inspect.hidden=true;inspect.classList.remove('on')
  selected=-1;bounds=checkBounds=null
 }
 function show(){
  if(!layer.hidden)return
  const s=getState(),active=current(s.w).id
  list=weaponChoices(s)
  disc.classList.toggle('range',s.practice)
  const unit=tau/list.length
  const xy=(a,r)=>[50+Math.sin(a)*r,50-Math.cos(a)*r]
  const parts=list.map(({id},j)=>{
   const a=unit*j,half=unit/2-.018,start=a-half,end=a+half,big=+(half>Math.PI/2)
   const path='M'+xy(start,49)+' A49,49 0 '+big+' 1 '+xy(end,49)+' L'+xy(end,21)+
     ' A21,21 0 '+big+' 0 '+xy(start,21)+' Z'
   const [x,y]=xy(a,35),sidearm=id==='pistol'||id==='dual'
   const gun=sidearm?s.w.slots[0]:s.w.slots.find(g=>g?.id===id)
   const name=GUNS[id].name,mag=s.practice&&!sidearm&&id!==active?GUNS[id].cap:gun.mag
   const count=id==='bar'?'∞':id==='dual'?gun.left+' | '+mag:mag
   const rotate=s.practice?' transform="rotate('+(a*180/Math.PI+(a>Math.PI?90:-90))+' '+x+' '+y+')"':''
   const fit=s.practice&&name.length>9?' textLength="23" lengthAdjust="spacingAndGlyphs"':''
   const scale=s.practice&&list.length>16?' style="font-size:3.5px"':''
   const html='<g data-weapon="'+id+'" class="'+(id===active?'equipped':'')+'"><path d="'+path+'"/>'+
     '<text'+scale+rotate+fit+' x="'+x+'" y="'+(y-.35)+'">'+name+'</text><text'+rotate+' class="count" x="'+x+'" y="'+(y+4)+'">'+count+'</text></g>'
   return html
  })
  ring.innerHTML=parts.join('')
  label.textContent=list.length===1?'Nur Korrex':'Direktwahl'
  inspect.hidden=false
  inspect.querySelector('small').textContent=GUNS[active].name
  layer.hidden=false;button.setAttribute('aria-expanded','true')
  bounds=disc.getBoundingClientRect()
  checkBounds=inspect.getBoundingClientRect()
 }
 function hover(x,y){
  if(!bounds)return
  const dx=x-bounds.left-bounds.width/2,dy=y-bounds.top-bounds.height/2,r=Math.hypot(dx,dy)/bounds.width
  const check=x>=checkBounds.left&&x<=checkBounds.right&&y>=checkBounds.top&&y<=checkBounds.bottom
  const j=check?-2:r<.205||r>.515?-1:Math.round((Math.atan2(dx,-dy)/tau+1)*list.length)%list.length
  if(j===selected)return
  if(selected>=0)ring.children[selected].classList.remove('highlight')
  selected=j
  if(j>=0)ring.children[j].classList.add('highlight')
  inspect.classList.toggle('on',j===-2)
  label.textContent=j===-2?'Prüfen':j<0?'Abbrechen':GUNS[list[j].id].name
 }
 function pick(e){
  hover(e.clientX,e.clientY)
  const chosen=list[selected],slot=selected===-2?'inspect':chosen?.id===current(getState().w).id?undefined:chosen?.slot
  close()
  return slot
 }
 return {close,show,hover,pick,open:()=>!layer.hidden}
}

export function input(getState,getOptions,pause){
 const canvas=$('view'),touch=$('touch'),stick=$('stick'),pointers=new Map(),buffer=timeline(),wheel=weaponWheel(getState)
 let mobile=matchMedia('(pointer:coarse)').matches,mouseAim=false,tapAim=false,mouseDown=false
 const playing=()=>['play','table','lock','crane'].includes(getState()?.mode)
 const puzzle=()=>['table','lock'].includes(getState()?.mode)
 const send=(e,key,value)=>buffer.put(at(e),key,value)
 const keep=(e,key,value)=>buffer.put(at(e),key,value,true)
 // Nur Drehgeschwindigkeit während des Zielens. Keine absolute Lage und keine Speicherung.
 const gyro=$('gyro')
 let sensorAt=0,listening=false
 function rotate(e){
  const s=getState(),v=e.rotationRate,now=at(e),seconds=(now-sensorAt)*.001
  sensorAt=now
  if(!listening||s?.mode!=='play'||!(tapAim||mouseAim||s.w.aim>.5)||!v||
    seconds<=0||seconds>.1||![v.beta,v.gamma].every(Number.isFinite))return
  const rad=(screen.orientation?.angle??window.orientation??0)*Math.PI/180
  const x=v.gamma*Math.cos(rad)+v.beta*Math.sin(rad),y=v.beta*Math.cos(rad)-v.gamma*Math.sin(rad)
  const amount=n=>Math.abs(n)<.55?0:Math.max(-150,Math.min(150,n))*seconds*Math.PI/180
  if(mouse.diagnose)send(e,'lookSources','gyro')
  send(e,'dx',-amount(x));send(e,'dy',amount(y)*(getOptions().invert?-1:1))
 }
 if(gyro){
  gyro.hidden=!window.DeviceMotionEvent||!isSecureContext
  gyro.onclick=async()=>{
   gyro.disabled=true
   try{
    if(listening){removeEventListener('devicemotion',rotate);listening=false}
    else{
     if(DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')throw Error()
     sensorAt=0;addEventListener('devicemotion',rotate);listening=true
    }
    gyro.textContent=listening?'Gyroskop ausschalten':'Gyroskop im Visier aktivieren'
    gyro.setAttribute('aria-pressed',String(listening))
   }catch{gyro.textContent='Keine Sensorfreigabe · erneut versuchen'}
   finally{gyro.disabled=false}
  }
 }
 const has=kind=>Array.from(pointers.values()).some(q=>q.kind===kind)
 const mouse=maus(canvas,getState,()=>mobile,buffer,getOptions,wheel,pause)
 function setTouch(v){
  if(v!==mobile){
   flush();mouse.unlock()
   const s=getState();if(s?.w){discardInput(s);resetTrigger(s.w)}
  }
  mobile=v;touch.hidden=!v;$('game').classList.toggle('touch',v)}
 setTouch(mobile)
 addEventListener('pointerdown',e=>{
  if(!playing()&&!$('game').classList.contains('editing')&&(e.pointerType==='mouse'||e.pointerType==='touch'))setTouch(e.pointerType==='touch')
 },true)
 function clearStick(){
  stick.removeAttribute('style');stick.firstElementChild.removeAttribute('style')
 }
 function flush(){
  sensorAt=0;mouse.reset()
  const active=[...pointers];pointers.clear()
  for(const [id,q] of active){
   clearTimeout(q.timer)
   if(q.target?.hasPointerCapture(id))q.target.releasePointerCapture(id)
  }
  wheel.close();buffer.flush();mouseAim=tapAim=mouseDown=false
  clearStick()
  for(const b of touch.children)b.classList.remove('on')
 }
 function look(e,x,y){
  if(mouse.diagnose)send(e,'lookSources',e.pointerType||'touch')
  const o=getOptions(),n=.0046
  send(e,'dx',x*n);send(e,'dy',y*n*(o.invert?1:-1))
 }
 const bindings={KeyJ:'diveTap',KeyH:'guide',KeyZ:'slowPress',KeyX:'cycleFocus',KeyF:'use',KeyR:'reload',KeyI:'inspect',KeyG:'grenade',KeyV:'melee',KeyB:'alt',Space:'jump',KeyC:'crouch',ControlLeft:'crouch',ControlRight:'crouch'}
 addEventListener('keydown',e=>{
  if(!playing()||e.isComposing||e.code==='KeyI'&&(e.altKey||e.metaKey||e.ctrlKey))return
  if(e.repeat){if(bindings[e.code]||e.code==='Escape')e.preventDefault();return}
  if(e.code==='Escape'||e.code==='KeyP'){
   e.preventDefault();if(wheel.open())wheel.close();else if(puzzle())send(e,'cancel');else pause();return
  }
  if(getState().mode==='crane'){
   if(e.code==='Space'){send(e,'skip');e.preventDefault()}
   return
  }
  if(e.ctrlKey&&e.code!=='ControlLeft'&&e.code!=='ControlRight')e.preventDefault()
  if(puzzle()&&getState().conversation){
   if(/^Digit[12]$/.test(e.code))send(e,'choose',Number(e.code.slice(-1))-1)
   else if(e.code==='KeyF'||e.code==='Enter')send(e,'use')
   else if(['ArrowUp','KeyW','ArrowLeft'].includes(e.code))send(e,'row',-1)
   else if(['ArrowDown','KeyS','ArrowRight'].includes(e.code))send(e,'row',1)
   e.preventDefault();return
  }
  if(puzzle()&&!['KeyF','KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code))return
  keep(e,e.code,true)
  // Auf Schweizer QWERTZ meldet die mit Z bedruckte Taste den Code KeyY.
  const action=e.key?.toLowerCase()==='z'?'slowPress':bindings[e.code]
  if(action){e.preventDefault();send(e,action)}
  if(/^Digit[0-9]$/.test(e.code)){
   const s=getState(),d=Number(e.code[5]),shift=s.practice&&e.shiftKey
   const n=d>0&&d<=8?d-1+(shift?8:0):16+Number(d===0)+(shift?2:0)
   if(s.practice||n<3)send(e,'slot',s.practice||n?n:'first')
  }
 })
 addEventListener('keyup',e=>{if(playing())keep(e,e.code,false)})
 addEventListener('contextmenu',e=>e.preventDefault())
 canvas.addEventListener('wheel',e=>{if(playing()){e.preventDefault();send(e,'wheel',Math.sign(e.deltaY))}},{passive:false})
 // Die Maus meldet bei Pointer Events nur den ersten und den letzten Knopf.
 addEventListener('mousedown',e=>{
  if(!playing()||puzzle()||getState().mode==='crane'||e.sourceCapabilities?.firesTouchEvents||e.target!==canvas&&!document.pointerLockElement)return
  if(mobile)setTouch(false)
  if(!mouse.down(e))return
  if(e.button===0){mouseDown=true;keep(e,'mouseDown',true);send(e,'pressed')}
  if(e.button===2){mouseAim=true;keep(e,'mouseAim',true)}
 })
 addEventListener('mouseup',e=>{
  mouse.up(e)
  if(e.button===0&&mouseDown){mouseDown=false;keep(e,'mouseDown',false)}
  if(e.button===2&&mouseAim){mouseAim=false;keep(e,'mouseAim',false)}
 })
 addEventListener('pointerdown',e=>{
  if(!playing()||getState().mode==='crane')return
  const x=e.clientX,y=e.clientY,id=e.pointerId
  if(puzzle()){
   e.preventDefault()
   if(e.target.closest('#cancel,#defer')){send(e,'cancel');return}
   const entry=e.target.closest('[data-reply]')
   if(entry){send(e,'choose',Number(entry.dataset.reply));return}
   const hold=!!e.target.closest('#hold')
   if(hold)keep(e,'hold',true)
   pointers.set(id,{x,y,kind:hold?'hold':'drag',target:e.target})
   e.target.setPointerCapture(id);return
  }
  if(e.target.closest('#reserve')){e.preventDefault();send(e,'slowPress');return}
  if(e.target.closest('#goal')){e.preventDefault();send(e,'guide');return}
  if(e.target.closest('#cyclePrompt')){e.preventDefault();send(e,'cycleFocus');return}
  if(e.target.closest('#pause,#radio7'))return
  const button=e.target.closest('[data-key]')
  if(e.pointerType==='mouse'&&!button&&!wheel.open())return
  if(!button&&e.target!==canvas&&!wheel.open())return
  setTouch(true)
  const kind=wheel.open()?'pick':button?.dataset.key||((touch.classList.contains('mirrored')?innerWidth-x:x)<innerWidth*.43?'walk':'look')
  if((kind==='walk'||kind==='swap')&&has(kind))return
  const q={kind,x,y,button,start:at(e),target:e.target}
  e.preventDefault();e.target.setPointerCapture(id);pointers.set(id,q)
  if(kind==='walk'){
   stick.style.right='auto';stick.style.left=(x-stick.offsetWidth/2)+'px';stick.style.top=(y-stick.offsetHeight/2)+'px'
  }else if(kind==='aim'){
   tapAim=!tapAim;keep(e,'tapAim',tapAim);button.classList.toggle('on',tapAim)
  }else if(kind==='pick')wheel.hover(x,y)
  else if(kind==='swap'){
   q.timer=setTimeout(()=>{q.opened=true;wheel.show()},Math.max(0,holdMs+q.start-performance.now()))
  }else if(['fire','left','right'].includes(kind)){
   keep(e,kind,true)
   if(kind==='fire')send(e,'pressed')
  }else if(kind!=='look')send(e,kind)
  if(button&&kind!=='aim')button.classList.add('on')
 },{passive:false})
 function move(e,q){
  if(!q)return
  const x=e.clientX-q.x,y=e.clientY-q.y
  if(q.kind==='walk'){
   const r=stick.offsetWidth*.34,d=Math.hypot(x,y),k=Math.max(d,r)
   keep(e,'stickX',x/k);keep(e,'stickZ',-y/k);keep(e,'sprint',d>r*1.22)
   stick.firstElementChild.style.transform='translate('+x/k*r+'px,'+y/k*r+'px)'
   return
  }
  if(q.kind==='swap'||q.kind==='pick'){
   if(q.kind==='swap'&&Math.hypot(x,y)>18){
    clearTimeout(q.timer);q.dragged=true
    if(!q.opened){q.opened=true;wheel.show()}
   }
   if(q.kind==='pick'||q.dragged)wheel.hover(e.clientX,e.clientY)
   return
  }
  if(q.kind==='drag')send(e,'drag',x/Math.min(innerWidth*.42,innerHeight*.57))
  if(q.kind==='look'||q.kind==='fire')look(e,x,y)
  q.x=e.clientX;q.y=e.clientY
 }
 addEventListener('pointermove',e=>{
  if(!playing())return
  const q=pointers.get(e.pointerId)
  if(!q&&e.pointerType==='mouse'&&!puzzle()){mouse.packet(e);return}
  let events
  try{events=e.getCoalescedEvents?.()}catch{}
  if(events?.some(v=>!Number.isFinite(v.clientX)||!Number.isFinite(v.clientY)))events=null
  if(events?.length)for(const point of events)move(point,q)
  else move(e,q)
 })
 function release(e){
  if(e.type==='pointercancel'||e.type==='lostpointercapture'&&pointers.has(e.pointerId)){
   flush();const s=getState();if(s?.w){discardInput(s);resetTrigger(s.w)}return
  }
  const q=pointers.get(e.pointerId);if(!q)return
  pointers.delete(e.pointerId);clearTimeout(q.timer)
  if(q.kind==='walk'){
   keep(e,'stickX',0);keep(e,'stickZ',0);keep(e,'sprint',false);clearStick()
  }
  if(['hold','left','right','fire'].includes(q.kind))keep(e,q.kind,has(q.kind))
  if(q.kind==='swap'&&!q.dragged){
   // Auch wenn der Timer vor einem verspätet zugestellten pointerup lief,
   // entscheidet die tatsächliche Berührungsdauer über den kurzen Wechsel.
   if(at(e)-q.start<holdMs){wheel.close();send(e,'wheel',1)}
   else if(!q.opened)wheel.show()
  }
  if(wheel.open()&&(q.kind==='pick'||q.dragged)){
   const slot=wheel.pick(e)
   if(slot==='inspect'){
    if(tapAim){
     tapAim=false;keep(e,'tapAim',false)
     document.querySelector('[data-key=aim]').classList.remove('on')
    }
    send(e,'inspect')
   }else if(slot!==undefined)send(e,'slot',slot)
  }
  if(q.kind!=='aim'&&!has(q.kind))q.button?.classList.remove('on')
 }
 for(const k of ['pointerup','pointercancel','lostpointercapture'])addEventListener(k,release)
 function sample(time){
  const i=buffer.sample(time),s=getState(),o=getOptions()
  if(puzzle())return {choose:i.choose,row:i.row,use:i.use,hold:i.hold,cancel:i.cancel,drag:i.drag,x:i.x}
  if(mouse.diagnose){i.pitchBefore=s.p.pitch;i.diagnose=true}
  if(i.dx||i.dy||i.lookReport){
   const z=zoom(s.w),sensitivity=i.aim?o.aimSensitivity??o.sensitivity:o.sensitivity
   const factor=Math.sqrt(z)/sensitivity
   if(i.lookReport){i.lookZoom=z;i.lookSensitivity=sensitivity;i.pitchBefore=s.p.pitch}
   i.dx=(i.dx||0)/factor;i.dy=(i.dy||0)/factor
  }
  if(i.slot==='first')i.slot=current(s.w).id==='pistol'&&s.w.dual?'dual':'pistol'
  if(i.wheel){
   const list=weaponChoices(s),n=list.length,k=list.findIndex(g=>g.id===current(s.w).id)
   i.slot=list[((k+i.wheel)%n+n)%n].slot
   delete i.wheel
  }
  i.dive=o.dive!=='off'
  i.diveTap=i.diveTap&&o.dive==='taste'
  i.inputLocked=wheel.open()
  if(i.inputLocked){i.dx=i.dy=0;delete i.lookReport;delete i.lookSources}
  i.focusEnabled=o.bulletTime!==false
  i.autoAmmo=o.autoAmmo!==false
  i.motion=o.motion;i.impulse=o.impulse;i.assist=mobile?o.assist:0
  return i
 }
 return {sample,flush,lock:mouse.lock,unlock:mouse.unlock,applied:mouse.applied,frame:mouse.frame,mobile:()=>mobile}
}
