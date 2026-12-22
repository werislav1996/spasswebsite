import {naechste} from './streuung.js'
import {rolle} from './waffenrollen.js'
import {loadTypes,loadName,effectOf,reserveOf} from './munition.js'
import {cartridge,changeReason,current,weaponSpec,variantFor,commitConfig,resetTrigger,planGun,planConfig,capacity,ladezeit} from './weapons.js'
import {config,groups,setConfig,slotNumber,validConfig} from './ausruestung.js'
import {discardInput} from './fokus.js'

const symbole={
 load:'M5 20V8L8 3L11 8V20ZM13 20V8L16 3L19 8V20ZM5 16H19',
 magazine:'M7 3H16L18 19L10 21Z M8 7L16 6M9 12L17 11M11 16H14',
 grip:'M3 4H19V8H13L15 20H9L6 8H3Z M8 12H13M9 16H14',
 support:'M2 5H22V9H2Z M8 9L4 20H8L12 9L17 20H21L16 9',
 extra:'M3 5H20V19H3Z M7 9H16 M7 12H17 M7 15H13',
 optic:'M2 12H7M17 12H22M12 2V7M12 17V22M4 12A8 8 0 1 0 20 12A8 8 0 1 0 4 12M11 12H13',
 silencer:'M1 10H6V14H1M6 8H21V16H6ZM10 8V16M14 8V16M18 8V16',
 laser:'M1 9H9V15H1ZM12 12H19M20 8V16M17 9L23 15M17 15L23 9',
 fireMode:'M2 18L8 6M9 18L15 6M16 18L22 6',
 akimbo:'M2 5H10V18H7L6 10H2ZM22 5H14V18H17L18 10H22Z',
 zoom:'M2 8L7 10H17L22 7V17L17 14H7L2 16ZM11 8V16'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbole[k]+'"/></svg>'
const text=(el,v)=>{if(el.textContent!==v)el.textContent=v}
export function sperre(s){
 const {w,t,p}=s,g=current(w)
 if(s.duel||s.drill||s.rules?.includes('tempo'))return 'Feste Ausrüstung in dieser Prüfung'
 if(s.mode!=='play'||p.hp<=0||s.pose||s.held||s.transit||s.conversation||p.motion||!p.ground)return 'Erst den Handgriff oder die Bewegung abschliessen'
 if(w.reload||w.queuedReload)return 'Nachladen abschliessen'
 if(w.inspect||w.contact||w.swing||w.mode||w.install||w.burst||w.outgoing||
    t+1e-7<Math.max(w.ready,g.fireAt,g.leftFireAt,g.nextAt))return 'Waffe noch in Bewegung'
 if(!groups(g,variantFor(w,g)).length)return 'Feste Ausrüstung · Mit I prüfen'
 return ''
}
// Vorschau und ihre Uhr bleiben ausserhalb des speicherbaren Spielzustands.
// Es gibt genau einen Satz Bedienelemente und einen Satz Ereignisbehandler.
export function materialausgabe(state,controls,emit,wechsel){
 const root=document.createElement('section')
 root.id='montage';root.hidden=true;root.setAttribute('role','dialog')
 root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Waffe umbauen')
 root.innerHTML='<header><div><small>Materialausgabe &nbsp; / &nbsp; <b></b></small><h2></h2></div><output></output></header>'+
  '<svg class="faden" aria-hidden="true"></svg><div class="teile"></div>'+
  '<section class="wahl"><div class="optionen"></div><p aria-live="polite"></p></section>'+
  '<footer><button data-action="back"><kbd>Esc</kbd> Zurück</button><span>↑ ↓ Gruppe &nbsp; / &nbsp; ← → Teil</span><button data-action="ok">Übernehmen <kbd>U</kbd></button></footer>'
 document.body.append(root)
 const q=sel=>root.querySelector(sel),teile=q('.teile'),wahl=q('.optionen'),linien=q('.faden')
 let model=null,index=0,rows=[],original,serie,seit,aktiv,layout=null,teilefolge='',freigabe
 function teileListe(g){
  const rows=groups(g,serie)
  const keys=loadTypes(g.id,serie)
  if(keys.length>1)rows.push({key:'load',label:'Munition',options:keys.map(value=>({
   value,label:loadName(g.id,value),hint:effectOf(g.id,value)
  }))})
  return rows
 }
 const selected=row=>row.options.find(o=>o.value===model.gun[row.key])
 function draw(){
  const g=model.gun,key=rows[index]?.key
  rows=teileListe(g)
  index=Math.max(0,rows.findIndex(r=>r.key===key))
  const row=rows[index],c=selected(row),folge=rows.map(r=>r.key).join('|')
  if(folge!==teilefolge){
   teilefolge=folge
   const vorne=['silencer','laser','support','extra'],oben=['optic','zoom','load']
   const dock=k=>oben.includes(k)?'oben':vorne.includes(k)?'vorn':'hinten'
   const zonen=['oben','vorn','hinten'].map(d=>rows.filter(r=>dock(r.key)===d))
   const order=[...zonen[0],...zonen[1],...zonen[2]],paar=Math.ceil(order.length/4)*2
   const focus=document.activeElement?.dataset.part
   teile.innerHTML=rows.map((r,j)=>{
    const d=dock(r.key),a=zonen.find(t=>t.includes(r)),k=a.indexOf(r)
    const n=order.indexOf(r),t=n<paar?n:n-paar
    const style='--i:'+k+';--n:'+a.length+';--reihe:'+Math.floor(t/2)+';--spalte:'+(t%2)
    return '<button data-row="'+j+'" data-part="'+r.key+'" data-dock="'+d+'" data-band="'+(n<paar?'top':'base')+'" style="'+style+'">'+icon(r.key)+
     '<span><small>'+r.label+'</small><strong></strong></span></button>'
   }).join('')
   linien.innerHTML=rows.map(()=>'<g><path/><circle r="3.5"/></g>').join('')
   if(focus)teile.children[index].focus({preventScroll:true})
  }
  for(const [j,r] of rows.entries()){
   const el=teile.children[j]
   el.setAttribute('aria-pressed',String(index===j))
   el.classList.toggle('changed',g[r.key]!==original[r.key])
   const label=selected(r).label
   text(el.querySelector('strong'),label.split(' · Kimme')[0])
   el.title=r.label+' · '+label
  }
  const plan=planConfig(state().w,config(g)),ziel=plan.gun
  const problem=plan.reason||(g.load!==original.load&&changeReason(ziel,serie,g.load))
  freigabe=!problem
  const stand=x=>(x.akimbo||x.left?'L '+x.left+' | R ':'')+x.mag+' / '+reserveOf(x,x.selected??'normal')
  const stammt=stand(aktiv),neuer=ziel?stand(ziel):stammt
  const status=q('output')
  status.innerHTML=(stammt===neuer&&g.magazine===original.magazine?'':'<small>'+stammt+' → </small>')+neuer
  status.setAttribute('aria-label','Geladen und Reserve '+stammt+(stammt===neuer?'':' nach Montage '+neuer))
  q('[data-action=ok]').disabled=!freigabe
  q('.wahl').classList.toggle('fehler',!freigabe)
  wahl.innerHTML=row.options.map((o,k)=>{
   const mounted=o.value===original[row.key],on=o.value===g[row.key]
   const info=row.key==='load'?reserveOf(aktiv,o.value)+' frei'+(on?' · Wahl':''):mounted?'✓ Montiert':on?'Vorschau':'Wählen'
   return '<button data-option="'+k+'" data-value="'+o.value+'" aria-pressed="'+on+'"'+(o.disabled?' disabled':'')+'>'+
    '<span>'+o.label+'</span><small>'+(o.disabled||info)+'</small></button>'
  }).join('')
  let hinweis=c.hint
  if(g.akimbo&&row.key==='optic')hinweis='Einzeloptik gespeichert · bei Akimbo inaktiv'
  if(g.akimbo&&!g.leftLoaded&&row.key==='akimbo')hinweis='Links aus Reserve laden · '+(ziel?.left??0)+' beim Einrasten. Beide Hände teilen einen Platz.'
  if(row.key==='magazine'&&g.magazine!==original.magazine){
   const w=state().w,a=weaponSpec(w,aktiv),b=weaponSpec(w,g)
   const ms=x=>Math.round(x*1000)
   const takt=x=>ms(ladezeit(w,x))||'–'
   hinweis=capacity(aktiv,serie)+' → '+capacity(g,serie)+' Plätze · Anschlag '+ms(a.ads)+' → '+ms(b.ads)+' ms · R '+takt(aktiv)+' → '+takt(ziel||g)+' ms'
  }
  const k=cartridge(state().w,aktiv,aktiv.akimbo?naechste(state())[0]?.hand:undefined)
  const aktuell=aktiv.mag||aktiv.akimbo&&aktiv.left?loadName(g.id,k):'leer'
  const tip=row.key==='load'?'Geladen '+aktuell+' → '+loadName(g.id,g.load)+' · '+(problem||hinweis):
   (problem||hinweis)+' · '+(serie==='prisma'?'Prisma 7 · Hartkern, Brand oder Explosiv':rolle[g.akimbo&&g.id==='pistol'?'dual':g.id])
  text(q('.wahl p'),tip)
  root.classList.toggle('munition',row.key==='load')
  layout=null
 }
 function open(){
  const s=state(),reason=sperre(s)
  if(reason){emit({type:'hint',text:reason,duration:1.8});return false}
  aktiv=current(s.w);serie=variantFor(s.w,aktiv)
  original={...config(aktiv),load:aktiv.selected};model={gun:{...aktiv,load:aktiv.selected},time:0,left:false,narrow:false}
  rows=teileListe(model.gun);index=0;seit=performance.now()
  s.mode='montage'
  discardInput(s);resetTrigger(s.w);controls.flush();controls.unlock()
  wechsel(true)
  text(q('header b'),s.practice?s.training==='combat'?'Freies Gefecht':'Schiessstand':'Platz '+slotNumber(s.w.slot))
  text(q('h2'),weaponSpec(s.w,{...aktiv,akimbo:false}).name)
  teilefolge=''
  root.hidden=false;document.getElementById('game').inert=true;draw()
  return true
 }
 function end(ok,blur=false){
  if(!model)return
  const s=state(),c=config(model.gun)
  if(ok&&!freigabe)return
  if(ok&&(current(s.w)!==aktiv||!validConfig(aktiv,variantFor(s.w),c)||!commitConfig(s.w,c,s.t,emit,model.gun.load))){
   text(q('.wahl p'),'Die Ausrüstung hat sich geändert. Zurück und erneut prüfen.');return
  }
  root.hidden=true;document.getElementById('game').inert=false
  model=layout=aktiv=null;s.mode='play'
  s.w.aim=0;s.w.focus=0
  discardInput(s);resetTrigger(s.w);controls.flush()
  wechsel(false,blur)
  if(!blur)controls.lock()
 }
 function option(k){
  const row=rows[index],o=row.options[k]
  if(!o||o.disabled)return
  if(row.key==='load'){model.gun.load=o.value;draw();return}
  const c={...config(model.gun),[row.key]:o.value}
  // Die linke Waffe wird sichtbar, das erste Magazin erst beim Einrasten geladen.
  const preview=planGun(aktiv,serie,c,false)
  if(!preview.gun&&!validConfig(aktiv,serie,c))return
  model.gun={...(preview.gun||setConfig({...aktiv},c)),load:model.gun.load}
  draw()
 }
 function command(which,blur=false){
  if(!model)return
  if(which==='ok'||which==='back'){end(which==='ok',blur);return}
  if(Math.abs(which)===2){index=(index+Math.sign(which)+rows.length)%rows.length;draw();return}
  const r=rows[index],count=r.options.length
  let k=r.options.indexOf(selected(r))
  for(let i=0;i<count;i++){
   k=(k+which+count)%count
   if(!r.options[k].disabled){option(k);break}
  }
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!model||!b)return
  if(b.dataset.action)command(b.dataset.action)
  else if(b.dataset.row!=null){index=Number(b.dataset.row);draw()}
  else if(b.dataset.option!=null)option(Number(b.dataset.option))
 })
 addEventListener('keydown',e=>{
  if(!model)return
  e.stopImmediatePropagation()
  if(e.key!=='Tab')e.preventDefault()
  if(e.repeat||e.isComposing)return
  const k={ArrowDown:2,ArrowUp:-2,ArrowLeft:-1,ArrowRight:1,Escape:'back',KeyU:'ok',Enter:'ok',NumpadEnter:'ok'}[e.code]
  if(k)command(k)
 },true)
 function view(left,motion){
  if(!model)return null
  model.time=motion?.26:Math.max(0,(performance.now()-seit)/1000)
  model.left=left;model.narrow=innerWidth/innerHeight<.91
  root.classList.toggle('links',left);root.classList.toggle('hoch',model.narrow);root.classList.toggle('paar',model.gun.akimbo)
  root.classList.toggle('bereit',model.time>.15)
  return model
 }
 function lines(points){
  if(!model||!points)return
  const w=innerWidth,h=innerHeight
  // Die Hand kann sich weiter bewegen. Nur eine Grössenänderung erfordert
  // ein neues Auslesen der festen Papierfähnchen am Bildschirmrand.
  if(!layout||layout.w!==w||layout.h!==h||layout.left!==model.left)
   layout={w,h,left:model.left,rects:[...teile.children].map(el=>el.getBoundingClientRect())}
  rows.forEach(({key},j)=>{
   const side=model.gun.akimbo&&model.left&&points.L?points.L:points
   const pt=side[key]??(key==='load'?side.magazine:null)
   const el=linien.children[j],dot=el.lastElementChild
   el.style.display=pt?'':'none'
   if(!pt)return
   const x=pt.x*w,y=pt.y*h,b=layout.rects[j],cx=b.left+b.width/2,cy=b.top+b.height/2
   const vertical=model.narrow||key==='optic'||key==='zoom'
   const bx=vertical?cx:cx<w/2?b.right:b.left,by=vertical?(cy<h/2?b.bottom:b.top):cy
   const elbow=vertical?[bx,by+(y-by)*.46]:[bx+(x-bx)*.34,by]
   el.firstElementChild.setAttribute('d','M'+bx+' '+by+'L'+elbow.join(' ')+'L'+x+' '+y)
   dot.setAttribute('cx',x);dot.setAttribute('cy',y)
   el.classList.toggle('aktiv',index===j)
  })
 }
 return {open,command,view,lines}
}
