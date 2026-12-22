import {vorschau} from './tastenbild.js'
// Die Position ist der Mittelpunkt relativ zur aktuellen Spielfläche.
const $=id=>document.getElementById(id)
const key='nassfutter.fehldruck.touch.v1'
const orientation=()=>innerWidth>=innerHeight?'landscape':'portrait'
const limit=(x,a,b)=>Math.min(b,Math.max(a,x))
export function touchLayout(controls,dialog){
 const buttons=[...document.querySelectorAll('#touch > button[data-key]')]
 const game=$('game'),touch=$('touch'),bar=$('layoutBar')
 const saved={portrait:{},landscape:{}}
 const auswählbar=$('touchTaste'),pflicht=['fire','swap','aim','use']
 const namen={alt:'Waffenfunktion',use:'Objektaktion',slowPress:'Fokus',melee:'Nahkampf',swap:'Waffenrad'}
 for(const b of buttons){
  const id=b.dataset.key
  auswählbar.add(new Option(namen[id]||b.getAttribute('aria-label'),id))
  vorschau(b)
 }
 try{
  const data=JSON.parse(localStorage.getItem(key))
  for(const d of Object.keys(saved)){
   const alt=data?.[d]||{}, {size,mirror,direct,profil}=alt
   // Alte Positionen gelten pro Ausrichtung als eigenes Profil. Kein Schreiben beim Laden.
   saved[d].profil=['kompakt','standard','experte'].includes(profil)?profil:Object.keys(alt).length?'experte':'kompakt'
   saved[d].details={}
   for(const b of buttons){
    const id=b.dataset.key,q=alt.details?.[id]
    if(!q)continue
    const detail={}
    if(Number.isFinite(q.size)&&q.size>=85&&q.size<=135)detail.size=q.size
    if(Number.isFinite(q.alpha)&&q.alpha>=35&&q.alpha<=100)detail.alpha=q.alpha
    if(typeof q.on==='boolean'&&!pflicht.includes(id))detail.on=q.on
    saved[d].details[id]=detail
   }
   if(Number.isFinite(size)&&size>=85&&size<=125)saved[d].size=size
   if(direct===true)saved[d].direct=true
   if(mirror===true)saved[d].mirror=true
   for(const b of buttons){
   const id=b.dataset.key,p=data?.[d]?.[id]
   if(Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1))saved[d][id]=p
   }
  }
 }catch{}
 let draft=null,drag=null,before
 const set=(b,p)=>{
  b.style.left=p[0]*100+'%';b.style.top=p[1]*100+'%'
  b.style.bottom=b.style.right='auto';b.style.translate='-50% -50%'
 }
 // Eigene Koordinaten bleiben unverändert. Nur die tatsächlich gezeichneten
 // Mittelpunkte werden bei schmaleren Bildschirmen auseinandergerückt.
 function apply(){
  const data=(draft||saved)[orientation()],mirror=!!data.mirror
  $('southpaw').checked=mirror;$('buttonSize').value=data.size||100
  touch.style.setProperty('--touch-scale',(data.size||100)*.01)
  touch.classList.toggle('mirrored',mirror)
  drag=null
  $('umbauTaste').checked=!!data.direct
  const profil=data.profil||'kompakt',experte=profil==='experte'
  $('touchProfil').value=touch.dataset.profil=profil
  $('touchDetail').hidden=!experte
  const active=[]
  for(const b of buttons){
   const id=b.dataset.key,detail=experte&&data.details?.[id]||{}
   const sichtbar=id==='umbau'?!!data.direct:detail.on??(id!=='slowPress'||profil!=='kompakt')
   b.dataset.aus=sichtbar?'0':'1'
   if(draft){b.hidden=!sichtbar;vorschau(b)}
   else if(!sichtbar)b.hidden=true
   if(sichtbar)active.push(b)
  }
  const id=auswählbar.value,b=buttons.find(k=>k.dataset.key===id)
  $('touchAktiv').checked=b.dataset.aus!=='1';$('touchAktiv').disabled=pflicht.includes(id)
  $('touchEinzel').value=data.details?.[id]?.size||100
  $('touchDeckung').value=data.details?.[id]?.alpha||100
  const hidden=[game,touch,...active].filter(b=>b.hidden)
  hidden.forEach(b=>b.hidden=false)
  for(const b of buttons){
   b.removeAttribute('style');b.classList.remove('grabbed')
   const q=experte&&data.details?.[b.dataset.key]
   if(q){b.style.setProperty('--einzel',(q.size||100)/100);b.style.opacity=(q.alpha||100)/100}
  }
  const w=touch.clientWidth,h=touch.clientHeight
  const top=draft?bar.getBoundingClientRect().bottom+3:Math.min(114,h*.32)
  const used=[],css=getComputedStyle(touch)
  const pad=Math.max(8,parseFloat(css.paddingLeft)||0,parseFloat(css.paddingRight)||0)
  const boden=Math.max(8,parseFloat(css.paddingBottom)||0)
  const defaults=Object.fromEntries(buttons.map(b=>[b.dataset.key,b.getBoundingClientRect()]))
  const places=active.map(b=>{
   const key=b.dataset.key
   // Auch am rechten Rand zeigt die linke Lehnen-Taste nach links.
   const swap=mirror&&!data.left&&!data.right&&({left:'right',right:'left'})[key]
   const a=defaults[swap||key],r=a.width/2
   const pos=experte&&data[key]||[(a.left+r)/w,(a.top+a.height/2)/h]
   return {b,r,x:w*(mirror?1-pos[0]:pos[0]),y:h*pos[1],manual:experte&&!!data[key]}
  }).sort((a,b)=>b.manual-a.manual||b.r-a.r)
  for(const {b,r,x,y} of places){
   const X=limit(x,r+pad,w-r-pad),Y=limit(y,top+r,h-r-boden)
   const fits=(u,v)=>used.every(q=>Math.abs(q.u-u)>=q.r+r+3||Math.abs(q.v-v)>=q.r+r+3)
   let u=X,v=Y
   if(!fits(u,v)){
    search:for(let d=5;d<w+h;d+=5){
     for(let j=0,n=Math.ceil(2*Math.PI*d/7);j<n;j++){
      const a=j*2*Math.PI/n,c=X+d*Math.sin(a),f=Y-d*Math.cos(a)
      if(c>=r+pad&&c<=w-r-pad&&f>=top+r&&f<=h-r-boden&&fits(c,f)){u=c;v=f;break search}
     }
    }
   }
   used.push({u,v,r});set(b,[u/w,v/h])
  }
  hidden.forEach(b=>b.hidden=true)
  $('dragHint').textContent='Ziehen · '+(orientation()==='landscape'?'Querformat':'Hochformat')
 }
 $('touchProfil').onchange=e=>{if(draft){draft[orientation()].profil=e.target.value;apply()}}
 auswählbar.onchange=()=>{if(draft)apply()}
 function detail(k,value){
  if(!draft)return
  const a=draft[orientation()],id=auswählbar.value
  if(id==='umbau'&&k==='on')a.direct=value
  else{a.details??={};a.details[id]??={};a.details[id][k]=value}
  apply()
 }
 $('touchAktiv').onchange=e=>detail('on',e.target.checked)
 $('touchEinzel').oninput=e=>detail('size',+e.target.value)
 $('touchDeckung').oninput=e=>detail('alpha',+e.target.value)
 $('umbauTaste').onchange=e=>{if(draft){draft[orientation()].direct=e.target.checked;apply()}}
 $('southpaw').onchange=e=>{if(draft){draft[orientation()].mirror=e.target.checked;apply()}}
 $('buttonSize').oninput=e=>{if(draft){draft[orientation()].size=Number(e.target.value);apply()}}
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
  buttons.forEach((b,i)=>{if(b.dataset.key!=='umbau')b.hidden=before.buttons[i]})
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
   if(other===b||other.hidden)return false
   const a=other.getBoundingClientRect()
   return Math.abs(p[0]*w-a.x-a.width/2)<r+a.width/2-1&&Math.abs(p[1]*h-a.y-a.height/2)<r+a.height/2-1
  })
  if(overlaps){$('dragHint').textContent='Mehr Abstand zur nächsten Taste';return}
  set(b,p)
  const d=draft[orientation()]
  d[b.dataset.key]=[d.mirror?1-p[0]:p[0],p[1]]
  $('dragHint').textContent=b.getAttribute('aria-label')
 }
 for(const b of buttons){
  b.addEventListener('pointerdown',e=>{
   if(!draft||drag)return
   e.preventDefault()
   auswählbar.value=b.dataset.key
   const a0=draft[orientation()]
   if(a0.profil!=='experte')a0.profil='experte'
   apply();b.setPointerCapture(e.pointerId);b.classList.add('grabbed')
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
