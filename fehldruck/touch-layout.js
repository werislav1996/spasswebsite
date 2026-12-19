// Die Position ist der Mittelpunkt relativ zur aktuellen Spielfläche.
const $=id=>document.getElementById(id)
const key='nassfutter.fehldruck.touch.v1'
const orientation=()=>innerWidth>=innerHeight?'landscape':'portrait'
const limit=(x,a,b)=>Math.min(b,Math.max(a,x))
export function touchLayout(controls,dialog){
 const buttons=[...document.querySelectorAll('#touch > button[data-key]')]
 const game=$('game'),touch=$('touch'),bar=$('layoutBar')
 const saved={portrait:{},landscape:{}}
 try{
  const data=JSON.parse(localStorage.getItem(key))
  for(const d of Object.keys(saved))for(const b of buttons){
   const id=b.dataset.key,p=data?.[d]?.[id]
   if(Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1))saved[d][id]=p
  }
 }catch{}
 let draft=null,drag=null,before
 const set=(b,p)=>{
  b.style.left='clamp(calc(var(--b) * .8), '+100*p[0]+'%, calc(100% - var(--b) * .8))'
  b.style.top='clamp(calc(var(--b) * .8), '+100*p[1]+'%, calc(100% - var(--b) * .8))'
  b.style.bottom=b.style.right='auto';b.style.translate='-50% -50%'
 }
 function apply(){
  const data=(draft||saved)[orientation()]
  for(const b of buttons){
   b.removeAttribute('style');b.classList.remove('grabbed')
   if(data[b.dataset.key])set(b,data[b.dataset.key])
  }
  drag=null
  $('dragHint').textContent='Tasten ziehen · '+(orientation()==='landscape'?'Querformat':'Hochformat')
 }
 function stop(commit){
  if(!draft)return
  if(commit){
   Object.assign(saved,draft)
   try{localStorage.setItem(key,JSON.stringify(saved));$('layoutStatus').textContent='Tastenpositionen gespeichert'}
   catch{$('layoutStatus').textContent='Tastenpositionen nur in dieser Sitzung gespeichert'}
  }
  draft=null;apply()
  bar.hidden=true;game.classList.remove('editing')
  $('menu').hidden=before.menu;game.hidden=before.game;touch.hidden=before.touch
  buttons.forEach((b,i)=>b.hidden=before.buttons[i])
  controls.flush();dialog('settings')
 }
 $('editLayout').onclick=()=>{
  controls.flush();draft=structuredClone(saved)
  before={menu:$('menu').hidden,game:game.hidden,touch:touch.hidden,buttons:buttons.map(b=>b.hidden)}
  dialog(null);$('menu').hidden=true;game.hidden=touch.hidden=bar.hidden=false
  game.classList.add('editing');buttons.forEach(b=>b.hidden=false);apply()
 }
 // Nach einer Ziehgeste und einem Formatwechsel senden mobile Browser
 // gelegentlich nur das Pointer-Paar. Touch direkt beim Loslassen auslösen.
 for(const b of bar.querySelectorAll('button')){
  b.addEventListener('pointerup',e=>{
   if(e.pointerType!=='touch'||!draft||document.elementFromPoint(e.clientX,e.clientY)!==b)return
   e.preventDefault();b.click()
  })
 }
 $('layoutCancel').onclick=()=>stop(false)
 $('layoutSave').onclick=()=>stop(true)
 $('layoutReset').onclick=()=>{if(!draft)return;draft[orientation()]={};apply()}
 function move(e){
  if(drag?.id!==e.pointerId)return
  const {b,dx,dy}=drag,r=Math.max(20,b.offsetWidth/2+3),w=innerWidth,h=innerHeight
  const p=[limit(e.clientX+dx,r,w-r)/w,limit(e.clientY+dy,bar.getBoundingClientRect().bottom+r,h-r)/h]
  const overlaps=buttons.some(other=>{
   if(other===b)return false
   const a=other.getBoundingClientRect()
   return Math.hypot(p[0]*w-a.x-a.width/2,p[1]*h-a.y-a.height/2)<r+a.width/2-5
  })
  if(overlaps){$('dragHint').textContent='Mehr Abstand zur nächsten Taste';return}
  set(b,p);draft[orientation()][b.dataset.key]=p
  $('dragHint').textContent=b.getAttribute('aria-label')
 }
 for(const b of buttons){
  b.addEventListener('pointerdown',e=>{
   if(!draft||drag)return
   e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('grabbed')
   const a=b.getBoundingClientRect()
   drag={b,id:e.pointerId,dx:a.x+a.width/2-e.clientX,dy:a.y+a.height/2-e.clientY}
  })
  b.addEventListener('pointermove',move)
  for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>{
   if(drag?.id!==e.pointerId)return
   b.classList.remove('grabbed');drag=null
  })
 }
 addEventListener('resize',apply)
 addEventListener('keydown',e=>{if(draft&&e.code==='Escape'){e.preventDefault();stop(false)}})
 apply()
}
