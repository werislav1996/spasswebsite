import {umbauPreis} from './werkstatt-bank-preise.js'
import {credits} from './werkhof-kasse.js'
import {belegung128} from './arsenal128.js'
import {kammern128,seiten128} from './mechanik128.js'
import {handVorrat,zentral} from './arsenal112-mechanik.js'
import {naechste} from './streuung.js'
import {rolle} from './waffenrollen.js'
import {modulVorrat138} from './arsenal138.js'
import {loadTypes,loadName,effectOf,reserveOf} from './munition.js'
import {unterTypen,unterVorrat,unterName} from './unterlauf.js'
import {hauptPatrone as cartridge,changeReason,current,makeGun,hauptSpec as weaponSpec,variantFor,commitConfig,resetTrigger,planGun,planConfig,capacity,ladezeit} from './weapons.js'
import {istTrommel,config,doppeltrommel,groups,setConfig,slotNumber,validConfig,waehleTeil,muendungsText} from './ausruestung.js'
import {ansichten,sichtbareTeile} from './werkstatt-schild.js'
import {schlittenVergleich} from './werkstatt-vergleich.js'
import {discardInput} from './fokus.js'
import {eingabeart,benutzt} from './eingabeart.js'

const symbole={
 zubehoer:'M2 12H22M12 2V22M6 7H18V17H6Z',
 beschlag:'M3 6H21V18H3ZM7 10H17V14H7Z',
 underLoad:'M3 3H21V7H3ZM6 10H17L21 14V18H3V10ZM7 12V18M12 12V18',
 drum:'M9 7V2H15V7M3 14A9 8 0 1 0 21 14A9 8 0 1 0 3 14M9 14A3 3 0 1 0 15 14A3 3 0 1 0 9 14',
 twinDrum:'M9 10V3H15V10M1 15A5 6 0 1 0 11 15A5 6 0 1 0 1 15M13 15A5 6 0 1 0 23 15A5 6 0 1 0 13 15',
 fire:'M12 2Q15 10 18 8Q24 17 13 22Q2 20 5 11L8 14Q8 7 12 2ZM12 14L15 19L12 21L10 19Z',
 load:'M5 20V8L8 3L11 8V20ZM13 20V8L16 3L19 8V20ZM5 16H19',
 magazine:'M7 3H16L18 19L10 21Z M8 7L16 6M9 12L17 11M11 16H14',
 grip:'M3 4H19V8H13L15 20H9L6 8H3Z M8 12H13M9 16H14',
 support:'M2 5H22V9H2Z M8 9L4 20H8L12 9L17 20H21L16 9',
 vorderschaft:'M2 6H22V17H2ZM6 9V14M10 9V14M14 9V14M18 9V14',
 detail:'M4 5H20V19H4ZM8 9H16V15H8ZM12 2V5M12 19V22M1 12H4M20 12H23',
 gehaeuse:'M2 8H7L10 5H20L22 8V15H13L10 18H6V15H2ZM6 11H10M13 11H18',
 extra:'M3 5H20V19H3Z M7 9H16 M7 12H17 M7 15H13',
 optic:'M2 12H7M17 12H22M12 2V7M12 17V22M4 12A8 8 0 1 0 20 12A8 8 0 1 0 4 12M11 12H13',
 muzzle:'M1 10H6V14H1M6 8H21V16H6ZM10 8V16M14 8V16M18 8V16',
 barrel:'M2 9H18V15H2ZM18 8H22V16H18M6 9V15',
 slide:'M2 15V9L5 6H20L22 9V15ZM6 9L4 13M9 9L7 13M12 9L10 13',
 carrier:'M4 3H20V13L12 21L4 13ZM9 7H15V13H9Z',
 ansicht:'M2 12Q12 -3 22 12Q12 27 2 12ZM9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12',
 laser:'M1 9H9V15H1ZM12 12H19M20 8V16M17 9L23 15M17 15L23 9',
 fireMode:'M2 18L8 6M9 18L15 6M16 18L22 6',
 akimbo:'M2 5H10V18H7L6 10H2ZM22 5H14V18H17L18 10H22Z',
 schaft:'M2 5H8L18 10H22V14H12L4 19H2ZM5 7V16',
 geklappt:'M3 4V20H6V13H21V9H6V4ZM14 17L18 21L22 17M18 21V14',
 zoom:'M2 8L7 10H17L22 7V17L17 14H7L2 16ZM11 8V16'
}
const ladeSymbol=key=>belegung128.judge.includes(key)?'drum':belegung128.snake.includes(key)?'magazine':key
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbole[k]+'"/></svg>'
const text=(el,v)=>{if(el.textContent!==v)el.textContent=v}
export function sperre(s){
 const {w,t,p}=s,g=current(w)
 if(s.duel||s.drill||s.rules?.includes('tempo'))return 'Feste Ausrüstung in dieser Prüfung'
 if(s.sw?.seat||s.mode!=='play'||p.hp<=0||s.pose||s.held||s.transit||s.conversation||p.motion||!p.ground)return 'Erst den Handgriff oder die Bewegung abschliessen'
 if(g.funk142!=null)return 'Murmeltier zuerst mit R zurückrufen'
 if(w.reload||w.queuedReload)return 'Nachladen abschliessen'
 if(w.switchUnder||g.under?.pump!=null||w.inspect||w.contact||w.swing||w.mode||w.install||w.burst||w.outgoing||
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
 root.innerHTML='<header><div><small>Materialausgabe <b></b></small><h2></h2><div class="integriert"></div></div><output></output></header>'+
  '<svg class="faden" aria-hidden="true"></svg><div class="teile"></div>'+
  '<section class="wahl"><div class="optionen"></div><p aria-live="polite"></p></section>'+
  '<footer><button data-action="back"><kbd>Esc</kbd> Zurück</button><span>↑ ↓ Gruppe &nbsp; / &nbsp; ← → Teil</span><button data-action="ok">Übernehmen <kbd>U</kbd></button></footer>'
 document.body.append(root)
 const q=sel=>root.querySelector(sel),teile=q('.teile'),wahl=q('.optionen'),linien=q('.faden')
 let model=null,index=0,rows=[],original,serie,seit,aktiv,layout=null,teilefolge='',freigabe
 function befehle(){
  if(root.dataset.geraet===eingabeart)return
  root.dataset.geraet=eingabeart
  text(q('[data-action=back] kbd'),eingabeart==='pad'?'B':'Esc')
  text(q('[data-action=ok] kbd'),eingabeart==='pad'?'A':'U')
 }
 function teileListe(g){
  const rows=groups(g,serie)
  const keys=loadTypes(g.id,serie)
  if(keys.length>1)rows.push({key:'load',label:g.id==='murmeltier'?'Drohnenmodul':'Hauptmunition',options:keys.map(value=>({
   value,label:loadName(g.id,value),hint:effectOf(g.id,value)
  }))})
  if(g.under&&unterTypen(g).length>1)rows.push({key:'underLoad',label:'Unterlaufmunition',options:unterTypen(g).map(value=>({
   value,label:unterName(g,value),hint:effectOf(g.support,value)
  }))})
  if(!model.ansicht)return rows
  return [{key:'ansicht',label:'Ansicht',options:ansichten},...sichtbareTeile(rows,model.ansicht)]
 }
 const selected=row=>row.options.find(o=>o.value===(row.key==='ansicht'?model.ansicht:model.gun[row.key]))
 function platzFuerWahl(){
  if(model.narrow)root.style.setProperty('--wahlrand',Math.ceil(innerHeight-wahl.parentElement.getBoundingClientRect().top+7)+'px')
 }
 function draw(){
  befehle()
  const g=model.gun,key=rows[index]?.key
  rows=teileListe(g)
  index=Math.max(0,rows.findIndex(r=>r.key===key))
  const row=rows[index],c=selected(row),folge=rows.map(r=>r.key).join('|')
  if(folge!==teilefolge){
   teilefolge=folge
   const vorne=['barrel','vorderschaft','muzzle','laser','support','extra','underLoad','carrier'],oben=['optic','zoom','slide','gehaeuse','detail','zubehoer','ansicht']
   // Die fünf Kammern auf beide Seiten verteilen. So bleiben die
   // Schaltflächen auch im Querformat auf Touchgeräten getrennt.
   if(g.id==='judge')vorne.push(...belegung128.judge.slice(0,3))
   if(g.id==='snake')vorne.push(...belegung128.snake)
   if(model.ansicht)vorne.push('load')
   else oben.push('load')
   const dock=k=>oben.includes(k)?'oben':vorne.includes(k)?'vorn':'hinten'
   const zonen=['oben','vorn','hinten'].map(d=>rows.filter(r=>dock(r.key)===d))
   const order=[...zonen[0],...zonen[1],...zonen[2]],paar=Math.ceil(order.length/4)*2
   root.style.setProperty('--letzte',Math.ceil((order.length-paar)/2)-1)
   const focus=document.activeElement?.dataset.part
   teile.innerHTML=rows.map((r,j)=>{
    const d=dock(r.key),a=zonen.find(t=>t.includes(r)),k=a.indexOf(r)
    const n=order.indexOf(r),t=n<paar?n:n-paar
    const style='--i:'+k+';--n:'+a.length+';--reihe:'+Math.floor(t/2)+';--spalte:'+(t%2)
    return '<button data-row="'+j+'" data-part="'+r.key+'" data-dock="'+d+'" data-band="'+(n<paar?'top':'base')+'" style="'+style+'">'+icon(ladeSymbol(r.key))+
     '<span><small>'+r.label+'</small><strong></strong></span></button>'
   }).join('')
   linien.innerHTML=rows.map(()=>'<g><path/><circle r="3.5"/></g>').join('')
   if(focus)teile.children[index].focus({preventScroll:true})
  }
  for(const [j,r] of rows.entries()){
   const el=teile.children[j]
   el.setAttribute('aria-pressed',String(index===j))
   el.classList.toggle('changed',r.key!=='ansicht'&&g[r.key]!==original[r.key])
   const label=selected(r).label
   if(r.key==='magazine'){
    const sym=istTrommel(g.magazine)?(doppeltrommel(g.id,g.magazine)?'twinDrum':'drum'):'magazine'
    el.querySelector('svg path').setAttribute('d',symbole[sym])
   }
   const kurz=belegung128[g.id]?.includes(r.key)&&g[r.key]==='standard'?'Hauptladung':r.key==='muzzle'&&({linear:'Kompensator',flash:'Feuerdämpfer'})[g.muzzle]
   text(el.querySelector('strong'),kurz||label.split(' · Kimme')[0])
   el.title=r.label+' · '+label
  }
  const plan=planConfig(state().w,config(g,serie)),ziel=plan.gun
  const fach=belegung128[g.id]?.indexOf(row.key)??-1
  const unter=row.key==='underLoad',stock=plan.stock?{underStock:plan.stock}:state().w
  root.classList.toggle('schiene',row.options.length>5)
  root.classList.toggle('mehrzeilig',row.options.length>4)
  root.style.setProperty('--spalten',Math.ceil(row.options.length/4)<Math.ceil(row.options.length/3)?4:3)
  const hof=state().hof
  const preis=hof&&ziel?umbauPreis(config(aktiv),config(ziel),config(makeGun(g.id))):0
  q('[data-action=ok]').firstChild.data=preis?'Umbau · '+credits(preis)+' ':'Übernehmen '
  const problem=plan.reason||(preis&&preis>hof.geld?'Es fehlen '+credits(preis-hof.geld):'')||(g.load!==original.load&&changeReason(ziel,serie,g.load))
  freigabe=!problem
  const stand=x=>(x.akimbo||handVorrat(x,'L')?'L '+handVorrat(x,'L')+' | R ':'')+handVorrat(x,'R')+
   (x.zweitMag!=null?' + '+x.zweitMag:'')+' / '+reserveOf(x)
  const stammt=stand(aktiv),neuer=ziel?stand(ziel):stammt
  const status=q('output')
  status.innerHTML=(stammt===neuer?'<small>Geladen / Reserve</small>':'<small>'+stammt+' → </small>')+neuer
  status.setAttribute('aria-label','Geladen und Reserve '+stammt+(stammt===neuer?'':' nach Montage '+neuer))
  q('[data-action=ok]').disabled=!freigabe
  q('.wahl').classList.toggle('fehler',!freigabe)
  wahl.innerHTML=row.options.map((o,k)=>{
   const mounted=o.value===original[row.key],on=o===c
   const info=row.key==='load'&&g.id==='murmeltier'?modulVorrat138(aktiv,o.value)+' Schuss'+(on?' · Wahl':''):
    row.key==='ansicht'?on?'Aktiv':'Anzeigen':unter?unterVorrat(stock,g)+' gemeinsam'+(on?' · Wahl':''):row.key==='load'||fach>=0?reserveOf(aktiv)+' gemeinsam'+(on?' · Wahl':''):mounted?'✓ Montiert':on?'Vorschau':'Wählen'
   return '<button data-option="'+k+'" data-value="'+o.value+'" aria-pressed="'+on+'"'+(o.disabled?' disabled':'')+'>'+
    (istTrommel(o.value)?icon(doppeltrommel(g.id,o.value)?'twinDrum':'drum'):unter&&o.value==='fire'?icon('fire'):'')+'<span>'+o.label.replace(/(Automatik|Repetier)schrot/,'$1<wbr>schrot').replace(/(Granat|Flammen)werfer/,'$1<wbr>werfer').replace('Mündungsfeuerdämpfer','Mündungs<wbr>feuerdämpfer').replace('Linearkompensator','Linear<wbr>kompensator')+'</span><small>'+(o.disabled?'Gesperrt':info)+'</small></button>'
  }).join('')
  let hinweis=c.hint
  if(row.key==='barrel'&&g.barrel?.startsWith('sd')){
   if(aktiv.muzzle!=='standard')hinweis='Aufsatz entfällt. '+hinweis
   if(aktiv.slide==='extended')hinweis='Serienschlitten ersetzt Extended. '+hinweis
  }
  if(g.akimbo&&row.key==='optic')hinweis='Einzeloptik gespeichert · bei Akimbo inaktiv'
  if(g.akimbo&&!g.leftLoaded&&row.key==='akimbo')hinweis='Links aus Reserve laden · '+(ziel?handVorrat(ziel,'L'):0)+' beim Einrasten. '+(g.id==='double'||g.id==='shockwave'?c.hint:'Beide Hände teilen einen Platz.')
  if(row.key==='magazine'){
   const w=state().w,a=weaponSpec(w,aktiv),b=weaponSpec(w,g)
   const ms=x=>Math.round(x*1000)
   const takt=x=>ms(ladezeit(w,x)||weaponSpec(w,x).empty)
   hinweis=(aktiv.akimbo?'2 × ':'')+capacity(aktiv,serie)+' → '+(g.akimbo?'2 × ':'')+capacity(g,serie)+' Plätze · Anschlag '+ms(a.ads)+' → '+ms(b.ads)+' ms · Laden '+takt(aktiv)+' → '+takt(ziel||g)+' ms'
  }
  const k=cartridge(state().w,aktiv,aktiv.akimbo?naechste(state())[0]?.hand:undefined)
  const aktuell=handVorrat(aktiv,'R')||aktiv.akimbo&&handVorrat(aktiv,'L')?zentral(aktiv)?'Schrot':loadName(g.id,k):'leer'
  const details=['magazine','support','detail','zubehoer','beschlag','ansicht','slide','barrel','vorderschaft','muzzle','carrier'].includes(row.key)
  let platz
  if(fach>=0){
   const sorte=k=>k?loadName(g.id,k):'leer'
   if(g.id==='judge'){
    platz=sorte(kammern128(aktiv)[fach])
    if(aktiv.akimbo)platz='R '+platz+' / L '+sorte(kammern128(aktiv,true)[fach])
   }else{
    const m=seiten128(aktiv)[fach]
    platz=m.n?m.n+' × '+sorte(m.load):'leer'
   }
  }
  const tip=fach>=0?'Geladen '+platz+' → '+loadName(g.id,c.value==='standard'?g.load:c.value)+' · '+(problem||hinweis):
   unter?(problem||'Geladen · '+(ziel.under.rounds.length?unterName(g,ziel.under.rounds[0]):'leer')+'   /   Nächste · '+unterName(g,g.underLoad)+'   /   '+hinweis):
   row.key==='load'?'Geladen '+aktuell+' → '+loadName(g.id,g.load)+' · '+(problem||hinweis):
   (problem||hinweis)+(details?'':' · '+(serie==='prisma'?'Remington 700 Prisma · Hartkern, Brand oder Explosiv':rolle[g.akimbo&&g.id==='pistol'?'dual':g.id]))
  const gesperrt=[...new Set(row.options.map(o=>o.disabled).filter(Boolean))]
  const info=q('.wahl p'),vergleich=row.key==='slide'&&!problem?schlittenVergleich(state().w,g):''
  if(vergleich)info.innerHTML='Standard → '+c.label+' · '+vergleich
  else text(info,tip)
  if(gesperrt.length)info.append(' · '+gesperrt.join(' / '))
  root.classList.toggle('munition',unter||row.key==='load'||fach>=0)
  // Die untere Tastenreihe schon vor dem nächsten 3D-Bild freihalten.
  platzFuerWahl()
  layout=null
 }
 function open(group){
  const s=state(),reason=sperre(s)
  if(reason){emit({type:'hint',text:reason,duration:1.8});return false}
  aktiv=current(s.w);serie=variantFor(s.w,aktiv)
  original={...config(aktiv,serie),load:aktiv.selected,underLoad:aktiv.under?.selected};model={gun:{...structuredClone(aktiv),load:aktiv.selected,underLoad:original.underLoad},time:0,left:false,narrow:false}
  if(aktiv.id==='shield')model.ansicht=group==='load'?'pistol':'all'
  rows=teileListe(model.gun);index=Math.max(0,rows.findIndex(r=>r.key===group));seit=performance.now()
  s.mode='montage'
  discardInput(s);resetTrigger(s.w);controls.flush();controls.unlock()
  wechsel(true)
  text(q('header b'),s.practice?s.training==='combat'?'Freies Gefecht':'Schiessstand':'Platz '+slotNumber(s.w.slot))
  text(q('h2'),weaponSpec(s.w,{...aktiv,akimbo:false}).name)
  text(q('.integriert'),muendungsText(aktiv.id,serie))
  teilefolge=''
  root.hidden=false;document.getElementById('game').inert=true;draw()
  return true
 }
 function end(ok,blur=false){
  if(!model)return
  const s=state(),c=config(model.gun,serie)
  if(ok&&!freigabe)return
  if(ok&&(current(s.w)!==aktiv||!validConfig(aktiv,variantFor(s.w),c)||!commitConfig(s.w,c,s.t,emit,model.gun.load,model.gun.underLoad))){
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
  if(row.key==='ansicht'){model.ansicht=o.value;draw();return}
  if(row.key==='load'){model.gun.load=o.value;draw();return}
  if(row.key==='underLoad'){
   model.gun.underLoad=o.value;model.gun.under.selected=o.value
   draw();return
  }
  const c=waehleTeil(model.gun,row.key,o.value,serie)
  // Die linke Waffe wird sichtbar, das erste Magazin erst beim Einrasten geladen.
  const preview=planGun(aktiv,serie,c,false,state().w)
  if(!preview.gun&&!validConfig(aktiv,serie,c))return
  const alteWahl=model.gun.underLoad
  const probe=preview.gun||setConfig(structuredClone(aktiv),c)
  if(!preview.gun&&c.support!==aktiv.support){
   const neu=planGun(aktiv,serie,{...config(aktiv,serie),support:c.support},false,state().w).gun
   probe.under=neu?.under
  }
  if(probe.under&&unterTypen(probe).includes(alteWahl))probe.under.selected=alteWahl
  model.gun={...probe,load:model.gun.load,underLoad:probe.under?.selected}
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
  if(e.pointerType)benutzt(e.pointerType==='touch'?'touch':'tastatur')
  if(b.dataset.action)command(b.dataset.action)
  else if(b.dataset.row!=null){index=Number(b.dataset.row);draw()}
  else if(b.dataset.option!=null)option(Number(b.dataset.option))
 })
 addEventListener('keydown',e=>{
  if(!model)return
  benutzt('tastatur')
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
  if(!layout||layout.w!==w||layout.h!==h||layout.left!==model.left){
   platzFuerWahl()
   layout={w,h,left:model.left,rects:[...teile.children].map(el=>el.getBoundingClientRect())}
   if(model.ansicht){
    let x0=.04*w,x1=.96*w,y0=q('header').getBoundingClientRect().bottom,y1=wahl.parentElement.getBoundingClientRect().top
    layout.rects.forEach((b,j)=>{
     const {dock,band}=teile.children[j].dataset
     if(model.narrow&&band==='base')y1=Math.min(y1,b.top)
     else if(model.narrow||dock==='oben')y0=Math.max(y0,b.bottom)
     else if(b.left<w/2)x0=Math.max(x0,b.right)
     else x1=Math.min(x1,b.left)
    })
    model.frei={x:(x0+x1)/(2*w),y:(y0+y1)/(2*h),width:Math.max(.1,(x1-x0)/w),height:Math.max(.1,(y1-y0)/h)}
   }
  }
  rows.forEach(({key},j)=>{
   const side=model.gun.akimbo&&model.left&&points.L?points.L:points
   const pt=side[key]??(belegung128[model.gun.id]?.includes(key)?side.magazine:null)??({load:side.magazine,underLoad:side.support,geklappt:side.schaft??side.grip,schaft:side.grip})[key]
   const el=linien.children[j],dot=el.lastElementChild
   el.style.display=pt?'':'none'
   if(!pt)return
   const x=pt.x*w,y=pt.y*h,b=layout.rects[j],cx=b.left+b.width/2,cy=b.top+b.height/2
   const vertical=model.narrow||teile.children[j].dataset.dock==='oben'
   const bx=vertical?cx:cx<w/2?b.right:b.left,by=vertical?(cy<h/2?b.bottom:b.top):cy
   const elbow=vertical?[bx,by+(y-by)*.46]:[bx+(x-bx)*.34,by]
   el.firstElementChild.setAttribute('d','M'+bx+' '+by+'L'+elbow.join(' ')+'L'+x+' '+y)
   dot.setAttribute('cx',x);dot.setAttribute('cy',y)
   el.classList.toggle('aktiv',index===j)
  })
 }
 return {open,command,view,lines}
}
