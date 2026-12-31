import {getrennt} from './handwahl.js'
import {uebung,uebungstasten,reihe,klassen,karte,magazinstand} from './trageplan.js'
import {zentral} from './arsenal112-mechanik.js'
import {stufe53} from './umbau53.js'
import {slotIndex,slotNumber} from './ausruestung.js'
import {amBug,haltMs,radAktionen,waffenAktion,laufAktion} from './aktionen.js'
import {benutzt,zielId} from './eingabeart.js'
import {zeichen} from './aktionszeichen.js'
import {focus} from './mission.js'
import {amPult,drohneZurueck} from './swiss-adlerauge-drohnen.js'
import {maus} from './maus.js'
import {bugTasten} from './swiss-buginstrumente.js'
import {eigeneFahrt} from './swiss-fuhrpark.js'
import {discardInput} from './fokus.js'
import {GUNS,current,zoom,resetTrigger,applyDefault,makeGun,capacity} from './weapons.js'
const $=id=>document.getElementById(id)
const ids=uebung,holdMs=230
function at(e){
 const t=e.timeStamp>1e12?e.timeStamp-performance.timeOrigin:e.timeStamp
 return Number.isFinite(t)&&t>=0?t:performance.now()
}
// Tastenzustände und Impulse laufen über dieselbe Uhr wie requestAnimationFrame.
// Die Reihenfolge gleicher Zeitstempel bleibt auch für zwei Finger stabil.
export function timeline(){
 const queue=[]
 let held=Object.create(null),getrennteTasten=false
 function put(time,key,value=true,persistent=false){
  let i=queue.length
  while(i&&queue[i-1].time>time)i--
  queue.splice(i,0,{time,key,value,persistent})
 }
 function sample(time,manuell=false,offen=false){
  // Eine vor der Umstellung gehaltene Zieltaste ist kein neuer Abzug.
  // Später gemeldete Flanken beider Seiten bleiben unabhängig benutzbar.
  if(manuell!==getrennteTasten){
   getrennteTasten=manuell
   for(const k of ['mouseDown','mouseAim','touchLeft','fire','tapAim'])delete held[k]
  }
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
   else if(['dx','dy','drag','wheel','optikRad53'].includes(key))i[key]=(i[key]||0)+value
   else i[key]=value
  }
  if(n)queue.splice(0,n)
  if(manuell){
   i.links=!!(held.mouseDown||held.touchLeft)
   i.rechts=!!(held.mouseAim||held.fire)
   if(i.linksDruck||i.rechtsDruck)i.pressed=true
  }
  const key=k=>held[k]||0
  if(offen&&(held.pressjump||held.Space))i.steigen=true
  if(offen&&(held.presscrouch||held.ControlLeft||held.ControlRight||held.KeyC))i.sinken=true
  return {...i,x:key('KeyD')-key('KeyA')+key('ArrowRight')-key('ArrowLeft')+key('stickX'),
   z:key('KeyW')-key('KeyS')+key('stickZ'),
   lean:key('KeyE')-key('KeyQ')+key('right')-key('left'),
   sprint:!!(held.sprint||held.ShiftLeft||held.ShiftRight),aim:!manuell&&!!(held.tapAim||held.mouseAim),
   fire:manuell?i.links||i.rechts:!!(held.mouseDown||held.fire),...(held.KeyB||held.touchAlt?{altHeld:true}:{}),hold:!!(held.hold||held.KeyF||held.touchHold)}
 }
 function flush(){queue.length=0;held=Object.create(null)}
 function clearLook(){
  for(let n=queue.length-1;n>=0;n--)if(['dx','dy','mouseLook','lookSources'].includes(queue[n].key))queue.splice(n,1)
 }
 return {sample,put,flush,clearLook}
}
// Nummern aus der Tastatur und aus dem Rad treffen denselben internen Platz.
export function weaponChoices(s){
 if(s.practice)return ids.map((id,slot)=>({id,slot}))
 return reihe.map(slot=>({id:s.w.slots[slot]?.id??null,slot}))
}
export function nextWeapon(s,direction){
 const list=weaponChoices(s).filter(q=>q.id&&q.id!=='dual'),n=list.length
 const g=current(s.w),i=list.findIndex(q=>s.practice?q.id===g.id:q.slot===s.w.slot)
 return list[((i+Math.sign(direction))%n+n)%n]?.slot
}
// Das Kürzel 8 bleibt der zweiten Haltung der P226 vorbehalten. Im Rad
// erscheint jedes Modell einmal, auch beim Weiterblättern mit dem Mausrad.
export const radSeiten=klassen.flatMap(([titel,gruppe])=>{
 const ids=gruppe.filter(id=>id!=='dual'),seiten=Math.ceil(ids.length/8)
 // Gleichmässig verteilen, damit die letzte Seite keine Einzelwaffe enthält.
 const ab=i=>Math.ceil(ids.length*i/seiten)
 return Array.from({length:seiten},(_,i)=>[seiten>1?titel+' '+(i+1):titel,ids.slice(ab(i),ab(i+1))])
})
function weaponWheel(getState){
 const layer=$('weaponWheel'),disc=$('dial'),ring=$('sectors'),label=$('selection')
 const button=document.querySelector('[data-key=swap]'),inspect=$('inspect')
 const parts=$('waffengruppen'),edit=$('umbauen'),tau=2*Math.PI
 const leiste=$('radleiste')
 const seiten=radSeiten
 let page=0
 let list=[],selected=-1,bounds=null,checkBounds=null
 function close(){
  layer.hidden=true;button.setAttribute('aria-expanded','false')
  edit.classList.remove('on');inspect.hidden=true;inspect.classList.remove('on')
  selected=-1;bounds=checkBounds=null
 }
 function show(openPage){
  if(!layer.hidden&&openPage==null)return
  const s=getState(),g=current(s.w),active=g.id
  list=weaponChoices(s)
  parts.hidden=!s.practice
  if(s.practice){
   page=openPage??Math.max(0,seiten.findIndex(k=>k[1].includes(active)))
   const [title,set]=seiten[page]
   list=set.map(id=>list.find(q=>q.id===id))
   parts.innerHTML='<button data-page="-1" aria-label="Vorherige Klasse">‹</button><div>'+title+'<small>'+(page+1)+' / '+seiten.length+'</small></div><button data-page="1" aria-label="Nächste Klasse">›</button>'
  }
  selected=-1
  disc.classList.toggle('range',s.practice)
  const unit=tau/list.length
  const xy=(a,r)=>[50+Math.sin(a)*r,50-Math.cos(a)*r]
  const sectors=list.map(({id,slot},j)=>{
   const a=unit*j,half=unit/2-.018,start=a-half,end=a+half,big=+(half>Math.PI/2)
   const path='M'+xy(start,49)+' A49,49 0 '+big+' 1 '+xy(end,49)+' L'+xy(end,21)+
     ' A21,21 0 '+big+' 0 '+xy(start,21)+' Z'
   const [x,y]=xy(a,35),gun=s.practice?(active===id?g:null):s.w.slots[slot]
   const name=id?(s.practice?GUNS[id].name:slotNumber(slot)+' · '+karte(s.w,slot).name):slotNumber(slot)+' · Leer'
   // Bei einem Übungskürzel gilt das tatsächlich vorhandene Exemplar,
   // andernfalls die Werkstattvorgabe.
   const key=id
   const muster=gun||id&&(s.w.slots.find(q=>q?.id===key)||s.w.rack?.[key]||applyDefault(s.w,makeGun(key)))
   const count=!id?'—':id==='bar'?'∞':gun?(zentral(gun)?'Schrot ':'')+magazinstand(gun,zentral(gun)):
    (id!=='pistol'&&muster.akimbo?'2 × ':'')+capacity(muster)
   const rotate='',scale='',fit=name.length>9?' textLength="24" lengthAdjust="spacingAndGlyphs"':''
   const html='<g data-weapon="'+id+'" class="'+(id===active?'equipped':'')+'"><path d="'+path+'"/>'+
     '<text'+scale+rotate+fit+' x="'+x+'" y="'+(y-.35)+'">'+name+'</text><text'+rotate+' class="count" x="'+x+'" y="'+(y+4)+'">'+count+'</text></g>'
   return html
  })
  ring.innerHTML=sectors.join('')
  label.textContent=s.practice?'Üben':'Trageplätze'
  inspect.hidden=false
  inspect.querySelector('small').textContent=GUNS[active].name
  leiste.replaceChildren()
  const aktionen=radAktionen(s)
  for(const b of document.querySelectorAll('#touch > button[data-aus="1"]')){
   const key=b.dataset.key
   if(['reload','grenade','jump','crouch'].includes(key))
    aktionen.push({key,icon:key,text:{reload:g.id==='murmeltier'&&s.boden138?(s.boden138.heim?'Manuell':'Rückruf'):s.drohne136?.spion?'Rückruf':s.drohne136?'Abbruch':'Nachladen',grenade:'Granate',jump:'Springen',crouch:'Ducken'}[key]})
  }
  for(const a of aktionen){
   const b=document.createElement('button')
   b.type='button';b.dataset.rad=a.key;b.disabled=a.locked
   b.innerHTML=zeichen(a.icon)+'<span>'+a.text+'</span>'
   leiste.append(b)
  }
  layer.hidden=false;button.setAttribute('aria-expanded','true')
  bounds=disc.getBoundingClientRect()
  checkBounds=inspect.getBoundingClientRect()
 }
 function hover(x,y){
  if(!bounds)return
  const dx=x-bounds.left-bounds.width/2,dy=y-bounds.top-bounds.height/2,r=Math.hypot(dx,dy)/bounds.width
  const check=x>=checkBounds.left&&x<=checkBounds.right&&y>=checkBounds.top&&y<=checkBounds.bottom
  const at=document.elementFromPoint(x,y)
  const j=at?.closest('[data-rad]')?-1:at?.closest('#umbauen')?-3:check?-2:r<.205||r>.515?-1:Math.round((Math.atan2(dx,-dy)/tau+1)*list.length)%list.length
  if(j===selected)return
  if(selected>=0)ring.children[selected].classList.remove('highlight')
  selected=j
  if(j>=0)ring.children[j].classList.add('highlight')
  inspect.classList.toggle('on',j===-2)
  edit.classList.toggle('on',j===-3)
  label.textContent=j===-3?'Umbauen':j===-2?'Prüfen':j<0?'Abbrechen':list[j].id?(getState().practice?GUNS[list[j].id].name:karte(getState().w,list[j].slot).info||GUNS[list[j].id].name):'Leer'
 }
 function pick(e){
  hover(e.clientX,e.clientY)
  const btn=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-page]')
  if(btn){show((page+Number(btn.dataset.page)+seiten.length)%seiten.length);return}
  const aktion=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-rad]')
  if(aktion){
   if(aktion.disabled)return
   close();return {aktion:aktion.dataset.rad}
  }
  const chosen=list[selected],slot=selected===-3?'umbau':selected===-2?'inspect':chosen?.id?chosen.slot:undefined
  close()
  return slot
 }
 return {close,show,hover,pick,open:()=>!layer.hidden}
}

export function input(getState,getOptions,pause){
 const canvas=$('view'),touch=$('touch'),stick=$('stick'),pointers=new Map(),buffer=timeline(),wheel=weaponWheel(getState)
 let mobile=matchMedia('(pointer:coarse)').matches,mouseAim=false,tapAim=false,mouseDown=false
 const playing=()=>!getState()?.hof?.shop&&['play','table','lock','crane'].includes(getState()?.mode)
 const puzzle=()=>['table','lock'].includes(getState()?.mode)
 const send=(e,key,value)=>buffer.put(at(e),key,value)
 const keep=(e,key,value)=>buffer.put(at(e),key,value,true)
 // Nur Drehgeschwindigkeit während des Zielens. Keine absolute Lage und keine Speicherung.
 const gyro=$('gyro')
 let sensorAt=0,listening=false
 function rotate(e){
  const s=getState(),v=e.rotationRate,now=at(e),seconds=(now-sensorAt)*.001
  sensorAt=now
  if(!listening||s?.mode!=='play'||getrennt(s)||!(tapAim||mouseAim||s.w.aim>.5)||!v||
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
 const gedrückt=new Set()
 const mouse=maus(canvas,getState,()=>mobile,buffer,getOptions,wheel,pause)
 function setTouch(v){
  if(v!==mobile){
   flush();mouse.unlock()
   const s=getState();if(s?.w){discardInput(s);resetTrigger(s.w)}
  }
  mobile=v;benutzt(v?'touch':'tastatur');touch.hidden=!v;$('game').classList.toggle('touch',v)}
 setTouch(mobile)
 // „Benutzen“ öffnet das Flugpult schon bei pointerdown. Der Browser darf
 // beim Loslassen keinen Klick auf die inzwischen sichtbare Auswahl senden.
 document.querySelector('#touch [data-key=use]').addEventListener('touchstart',e=>{
  if(e.cancelable&&getState()?.hof&&playing())e.preventDefault()
 },{passive:false})
 addEventListener('pointerdown',e=>{
  if(getState()?.mode!=='montage'&&!playing()&&!$('game').classList.contains('editing')&&(e.pointerType==='mouse'||e.pointerType==='touch'))setTouch(e.pointerType==='touch')
 },true)
 function clearStick(){
  stick.removeAttribute('style');stick.firstElementChild.removeAttribute('style')
 }
 function flush(){
  sensorAt=0;mouse.reset();const s=getState();if(s?.sw)delete s.sw.griff
  if(s?.sw?.n===3){
   const v=s.sw.ride.flotte.find(q=>q.id===s.sw.seat)
   if(v?.dach)v.dach.sperre=true
  }
  gedrückt.clear()
  const active=[...pointers];pointers.clear()
  for(const [id,q] of active){
   clearTimeout(q.timer)
   if(q.target?.hasPointerCapture(id))q.target.releasePointerCapture(id)
  }
  wheel.close();buffer.flush();mouseAim=tapAim=mouseDown=false
  clearStick()
  for(const b of touch.children)b.classList.remove('on','halten')
 }
 function look(e,x,y){
  if(mouse.diagnose)send(e,'lookSources',e.pointerType||'touch')
  const o=getOptions(),n=.0046
  send(e,'dx',x*n);send(e,'dy',y*n*(o.invert?1:-1))
 }
 const bindings={Backspace:'ablegen',KeyN:'einsatz53',KeyM:'optik',KeyK:'koppeln',KeyT:'under',KeyJ:'diveTap',KeyH:'guide',KeyZ:'slowPress',KeyX:'cycleFocus',KeyF:'use',KeyR:'reload',KeyI:'inspect',KeyU:'umbau',KeyG:'grenade',KeyV:'melee',KeyB:'alt',Space:'jump',KeyC:'crouch',ControlLeft:'crouch',ControlRight:'crouch'}
 addEventListener('keydown',e=>{
  if(!playing()||e.isComposing||e.code==='KeyI'&&(e.altKey||e.metaKey||e.ctrlKey))return
  benutzt('tastatur')
  if(e.repeat||gedrückt.has(e.code)){if(bindings[e.code]||e.code==='Escape')e.preventDefault();return}
  const ort=getState().huttwil
  if(ort){
   const taste={Tab:'tablet',KeyJ:getOptions().dive==='taste'&&!e.shiftKey?null:'jobs',KeyL:getState().hof?.luft?'tablet':'haken',KeyO:'luftwahl'}[e.code]
   if(taste){e.preventDefault();send(e,taste);return}
   if(ort.fahrt){
    if(e.code==='KeyQ'){e.preventDefault();send(e,'sitz');return}
    if(/^Digit[123]$/.test(e.code)){e.preventDefault();send(e,'turm',Number(e.code[5]));return}
   }
   if(ort.sprung&&e.code==='Space'){e.preventDefault();send(e,'use');return}
  }
  if(e.code==='Escape'&&getState().hof?.luft){e.preventDefault();send(e,'cancel');return}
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
  if(getState().hof?.fernblick86&&(e.code==='KeyQ'||e.code==='KeyE')){
   e.preventDefault();gedrückt.add(e.code)
   send(e,'dachWechsel',e.code==='KeyQ'?-1:1);return
  }
  gedrückt.add(e.code);keep(e,e.code,true)
  // Auf Schweizer QWERTZ meldet die mit Z bedruckte Taste den Code KeyY.
  const bug=amBug(getState())
  const action=e.code==='KeyG'&&(getState().hof?.luft?.art==='ac'||['ac','heli'].includes(getState().sw?.seat))?'flare':
   bug&&e.code==='KeyH'&&!e.shiftKey?'paveModus':bug&&e.code==='KeyR'?'paveLaden':
   getState().practice&&e.code==='KeyO'?'guide':getState().papier&&e.code==='KeyN'?'newSheet':e.key?.toLowerCase()==='z'?'slowPress':bindings[e.code]
  if(action){
   e.preventDefault()
   const a=action==='under'?laufAktion(getState()):action==='alt'?waffenAktion(getState()):null
   if(action!=='under'&&action!=='alt'||a&&!a.locked)send(e,a?.key||action)
  }
  if(/^Digit[0-9]$/.test(e.code)){
   const s=getState(),d=Number(e.code[5]),shift=s.practice&&e.shiftKey
   if(s.hof?.luft&&d>0&&d<=7){send(e,'flug88',d);return}
   const n=d>0&&d<=8?d-1+(shift?8:0):16+Number(d===0)+(shift?2:0)
   const slot=s.practice?uebung.indexOf(uebungstasten[n]):n<4?slotIndex(n+1):-1
   if(slot>=0)send(e,'slot',slot)
  }
 })
 addEventListener('keyup',e=>{gedrückt.delete(e.code);if(playing())keep(e,e.code,false)})
 addEventListener('contextmenu',e=>e.preventDefault())
 canvas.addEventListener('wheel',e=>{
  if(!playing())return
  e.preventDefault()
  const s=getState()
  if(!wheel.open()&&!s.huttwil?.fahrt&&!s.sw?.seat&&!s.hof?.luft&&!s.hof?.mg83&&s.w.aim>.7&&stufe53(current(s.w))){
   const weg=e.deltaY*(e.deltaMode===1?24:e.deltaMode===2?100:1)
   send(e,'optikRad53',Math.max(-.2,Math.min(.2,-weg*.001)))
  }else send(e,'wheel',Math.sign(e.deltaY))
 },{passive:false})
 // Die Maus meldet bei Pointer Events nur den ersten und den letzten Knopf.
 addEventListener('mousedown',e=>{
  if(!playing()||puzzle()||getState().mode==='crane'||e.sourceCapabilities?.firesTouchEvents||e.target!==canvas&&!document.pointerLockElement)return
  if(mobile)setTouch(false)
  benutzt('tastatur')
  if(!mouse.down(e))return
  if(e.button===0){mouseDown=true;keep(e,'mouseDown',true);send(e,getrennt(getState())?'linksDruck':'pressed')}
  if(e.button===2){mouseAim=true;keep(e,'mouseAim',true);if(getrennt(getState()))send(e,'rechtsDruck')}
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
  if(e.pointerType==='touch')benutzt('touch')
  if(e.target.closest('#reserve')){e.preventDefault();send(e,'slowPress');return}
  if(e.target.closest('#goal')){e.preventDefault();send(e,'guide');return}
  if(e.target.closest('#cyclePrompt')){e.preventDefault();send(e,'cycleFocus');return}
  if(e.target.closest('#pause,#radio7,#sofort,#hofWelle,#tabletTaste10,#hofKarteTaste'))return
  if(wheel.open()&&e.target.closest('#radleiste'))return
  let button=e.target.closest('[data-key]')
  if(!mobile&&e.pointerType==='touch'&&e.target===canvas&&amBug(getState())&&!wheel.open()){
   // Beim ersten Kontakt nach einer Mausbewegung ist das Touchlayout
   // noch ausgeblendet. Sofort die wirklichen Instrumentenfelder treffen.
   bugTasten(true,eigeneFahrt(getState()).pave,true)
   button=document.elementFromPoint(x,y)?.closest('#bugfelder [data-key]')
  }
  if(e.pointerType==='mouse'&&!button&&!wheel.open())return
  if(!button&&e.target!==canvas&&!wheel.open())return
  setTouch(true)
  const s=getState(),luft=s.hof?.luft
  const stickzone=(!luft||luft.fach)&&!s.hof?.fernblick86&&!amPult(s)&&(touch.classList.contains('mirrored')?innerWidth-x:x)<innerWidth*.43
  const kind=wheel.open()?'pick':button?.dataset.key||(stickzone?'walk':'look')
  if(kind!=='look'&&has(kind))return
  if(button?.hidden||button?.getAttribute('aria-disabled')==='true')return
  const g=current(s.w)
  const q={kind,x,y,button,start:at(e),target:button||e.target}
  if(kind==='swap'&&s.huttwil?.fahrt){
   e.preventDefault();send(e,'sitz');return
  }
  // In Huttwil durchläuft die obere Lupe alle drei Stufen. Kein
  // zusätzliches tapAim setzen, das beim Loslassen zurückspringen kann.
  const bordZoom=kind==='aim'&&s.huttwil&&s.hof?.luft?.art==='ac'
  if(bordZoom||kind==='swap'&&(s.sw?.seat==='ac'||s.sw?.seat==='tank'||s.hof?.luft?.art==='ac')){
   e.preventDefault()
   if(tapAim&&(s.hof?.luft??s.sw.ride.flotte.find(v=>v.kind===s.sw.seat)).stufe===2){
    tapAim=false;keep(e,'tapAim',false)
    touch.querySelector('[data-key=aim]').classList.remove('on')
   }
   send(e,'zoomCycle');return
  }
  if(kind==='alt'){
   const a=waffenAktion(s),u=laufAktion(s)
   if(!u&&!a||u?.locked||!u&&a?.locked)return
   q.gun=g;q.active=g.under?.active;q.seat=s.sw?.seat;q.action=a;q.lauf=u
  }
  e.preventDefault();q.target.setPointerCapture(id);pointers.set(id,q)
  if((kind==='jump'||kind==='crouch')&&s.huttwil){
   keep(e,'press'+kind,true)
  }
  if(kind==='walk'){
   stick.style.right='auto';stick.style.left=(x-stick.offsetWidth/2)+'px';stick.style.top=(y-stick.offsetHeight/2)+'px'
  }else if(kind==='aim'&&getrennt(s)){
   q.links=true;keep(e,'touchLeft',true);send(e,'linksDruck');button.classList.add('on')
  }else if(kind==='aim'){
   tapAim=!tapAim;keep(e,'tapAim',tapAim);button.classList.toggle('on',tapAim)
  }else if(kind==='use'){
   // Schon im ersten Simulationsschritt muss der Finger auf der Klinke liegen.
   const ziel=zielId(s,focus(s))
   if(ziel){keep(e,'touchHold',true);send(e,'touchZiel',ziel);send(e,'use')}
  }else if(kind==='alt'){
   if(s.sw?.seat==='heli'||g.id==='tomahawk')keep(e,'touchAlt',true)
   if(s.sw?.n===3&&s.sw.seat&&tapAim){
    tapAim=false;keep(e,'tapAim',false)
    touch.querySelector('[data-key=aim]').classList.remove('on')
   }
   if(q.lauf){
    q.button.classList.add('halten')
    q.timer=setTimeout(()=>langeAktion(q,id),Math.max(0,haltMs+q.start-performance.now()))
   }else send(e,q.action.key)
  }else if(kind==='pick')wheel.hover(x,y)
  else if(kind==='swap'){
   q.timer=setTimeout(()=>{if(pointers.get(id)===q)öffneRad(q)},Math.max(0,holdMs+q.start-performance.now()))
  }else if(s.hof?.fernblick86&&(kind==='left'||kind==='right')){
   send(e,'dachWechsel',kind==='left'?-1:1)
  }else if(['fire','left','right'].includes(kind)){
   keep(e,kind,true)
   if(kind==='fire')send(e,getrennt(s)?'rechtsDruck':'pressed')
  }else if(kind!=='look')send(e,kind)
  if(button&&kind!=='aim')button.classList.add('on')
 },{passive:false})
 function passt(q){
  const s=getState()
  return s.mode==='play'&&q.gun===current(s.w)&&q.seat===s.sw?.seat&&q.active===q.gun.under?.active&&!wheel.open()
 }
 function langeAktion(q,id){
  if(pointers.get(id)!==q||q.long)return
  q.long=true;q.button.classList.remove('halten')
  if(passt(q)&&q.action&&!waffenAktion(getState())?.locked)buffer.put(q.start+haltMs,q.action.key)
 }
 function öffneRad(q){
  // Das Rad übernimmt nur den auslösenden Finger. Gehaltenes Feuer,
  // Bewegung und Blick dürfen beim Schliessen nicht wieder anlaufen.
  for(const [id,a] of pointers)if(a!==q){
   pointers.delete(id);clearTimeout(a.timer);a.button?.classList.remove('on','halten')
   if(a.target?.hasPointerCapture(id))a.target.releasePointerCapture(id)
  }
  buffer.flush();discardInput(getState());clearStick()
  mouseAim=tapAim=mouseDown=false
  touch.querySelector('[data-key=aim]').classList.remove('on')
  q.opened=true;wheel.show()
 }
 // Direkte Leisten-Tipps lassen Scrollen bei vielen Expertenkürzeln zu.
 $('radleiste').addEventListener('click',e=>{
  const b=e.target.closest('[data-rad]')
  if(!b||b.disabled||!wheel.open()||!playing())return
  wheel.close();send(e,b.dataset.rad)
 })
 function move(e,q){
  if(!q)return
  const x=e.clientX-q.x,y=e.clientY-q.y
  if(q.kind==='walk'){
   const r=stick.offsetWidth*.34,d=touch.classList.contains('paveBug')?Math.abs(x):Math.hypot(x,y),k=Math.max(d,r)
   keep(e,'stickX',x/k);keep(e,'stickZ',touch.classList.contains('paveBug')?0:-y/k);keep(e,'sprint',d>r*1.22)
   stick.firstElementChild.style.transform='translate('+x/k*r+'px,'+(touch.classList.contains('paveBug')?0:y/k*r)+'px)'
   return
  }
  if(q.kind==='swap'||q.kind==='pick'){
   if(q.kind==='swap'&&Math.hypot(x,y)>18){
    clearTimeout(q.timer);q.dragged=true
    if(!q.opened)öffneRad(q)
   }
   if(q.kind==='pick'||q.dragged)wheel.hover(e.clientX,e.clientY)
   return
  }
  if(q.kind==='drag')send(e,'drag',x/Math.min(innerWidth*.42,innerHeight*.57))
  if(q.kind==='look'||q.links||q.kind==='fire'||q.kind==='alt'&&amBug(getState()))look(e,x,y)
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
  if((e.type==='pointercancel'||e.type==='lostpointercapture')&&pointers.has(e.pointerId)){
   flush();const s=getState();if(s?.w){drohneZurueck(s);discardInput(s);resetTrigger(s.w)}return
  }
  const q=pointers.get(e.pointerId);if(!q)return
  if(q.kind==='alt'&&(q.seat==='heli'||q.gun?.id==='tomahawk'))keep(e,'touchAlt',false)
  if(q.kind==='alt'&&q.lauf){
   if(at(e)-q.start>=haltMs)langeAktion(q,e.pointerId)
   else if(!q.long&&passt(q)&&!laufAktion(getState())?.locked)send(e,'under')
   q.button.classList.remove('halten')
  }
  if(q.links){keep(e,'touchLeft',false);q.button.classList.remove('on')}
  if(q.kind==='use')keep(e,'touchHold',false)
  if((q.kind==='jump'||q.kind==='crouch')&&getState().huttwil)keep(e,'press'+q.kind,false)
  pointers.delete(e.pointerId);clearTimeout(q.timer)
  if(q.kind==='walk'){
   keep(e,'stickX',0);keep(e,'stickZ',0);keep(e,'sprint',false);clearStick()
  }
  if(['hold','left','right','fire'].includes(q.kind))keep(e,q.kind,has(q.kind))
  if(q.kind==='swap'&&!q.dragged){
   // Auch wenn der Timer vor einem verspätet zugestellten pointerup lief,
   // entscheidet die tatsächliche Berührungsdauer über den kurzen Wechsel.
   if(at(e)-q.start<holdMs){wheel.close();send(e,'wheel',1)}
   else if(!q.opened)öffneRad(q)
  }
  if(wheel.open()&&(q.kind==='pick'||q.dragged)){
   const slot=wheel.pick(e)
   if(slot==='umbau')send(e,'umbau')
   else if(slot==='inspect'){
    if(tapAim){
     tapAim=false;keep(e,'tapAim',false)
     document.querySelector('[data-key=aim]').classList.remove('on')
    }
    send(e,'inspect')
   }else if(slot?.aktion)send(e,slot.aktion)
   else if(slot!==undefined)send(e,'slot',slot)
  }
  if(q.kind!=='aim'&&!has(q.kind))q.button?.classList.remove('on')
 }
 for(const k of ['pointerup','pointercancel','lostpointercapture'])addEventListener(k,release)
 function sample(time){
  const s=getState(),manuell=getrennt(s),i=buffer.sample(time,manuell,!!s.huttwil),o=getOptions()
  if(manuell&&tapAim){
   tapAim=false;buffer.put(time,'tapAim',false,true)
   touch.querySelector('[data-key=aim]').classList.remove('on')
  }
  if(s.sw?.griff&&focus(s)?.extra!==s.sw.griff.id)delete s.sw.griff
  if(puzzle())return {choose:i.choose,row:i.row,use:i.use,hold:i.hold,cancel:i.cancel,drag:i.drag,x:i.x}
  if(mouse.diagnose){i.pitchBefore=s.p.pitch;i.diagnose=true}
  if(i.dx||i.dy||i.lookReport){
   const z=s.huttwil?.fahrt||s.huttwil?.sprung||s.hof?.luft||amPult(s)||s.sw?.n===3&&s.sw.seat?1:zoom(s.w),sensitivity=i.aim?o.aimSensitivity??o.sensitivity:o.sensitivity
   const factor=Math.sqrt(z)/sensitivity
   if(i.lookReport){i.lookZoom=z;i.lookSensitivity=sensitivity;i.pitchBefore=s.p.pitch}
   i.dx=(i.dx||0)/factor;i.dy=(i.dy||0)/factor
  }
  if(i.wheel&&!s.hof?.fernblick86){
   if(s.huttwil?.fahrt||s.turm142?.fern||s.boden138?.dienst==='hand'||s.drohne136||s.sw?.seat==='ac'||s.sw?.seat==='tank'||s.hof?.luft?.art==='ac')i.zoomStep=-Math.sign(i.wheel)
   else if(!(s.sw?.n===3&&s.sw.seat))i.slot=nextWeapon(s,i.wheel)
   delete i.wheel
  }
  i.dive=o.dive!=='off'
  i.diveTap=i.diveTap&&o.dive==='taste'
  i.inputLocked=wheel.open()
  if(i.inputLocked)return {inputLocked:true,focusEnabled:o.bulletTime!==false,motion:o.motion,impulse:o.impulse}
  i.focusEnabled=o.bulletTime!==false
  i.autoAmmo=o.autoAmmo!==false
  i.autoCare=o.autoCare!==false
  i.motion=o.motion;i.impulse=o.impulse;i.assist=mobile?o.assist:0
  return i
 }
 return {sample,flush,lock:mouse.lock,unlock:mouse.unlock,applied:mouse.applied,frame:mouse.frame,mobile:()=>mobile}
}
