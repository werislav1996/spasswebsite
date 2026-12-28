// Modellnummern bleiben auch bei wechselnder Treffermenge stabil.
import {klassen} from './trageplan.js'
import {config,groups} from './ausruestung.js'
import {GUNS} from './weapons.js'
import {neu63} from './arsenal63-profile.js'
import {art,fundplaetze} from './swiss-planmarke.js'
import {rangVon} from './swiss-reihenfolge.js'
import {atlas} from './swiss-atlas.js'

const dmr=new Set(['svd','m14ebr','g28','sg550sn'])
const index=new Map(),teile=new Map()
const baugruppen=new Set(['grip','support','optic','magazine','gehaeuse','vorderschaft','barrel','schaft','muzzle','slide'])
const norm=text=>text.toLowerCase().replace(/ß/g,'ss').replace(/([aou])e/g,'$1')
 .normalize('NFD').replace(/[^a-z0-9]/g,'')
for(const [klasse,ids] of klassen)for(const id of ids){
 if(id==='dual')continue
 const namen=[id,GUNS[id].name,klasse]
 if(dmr.has(id))namen.push('DMRs','Designated Marksman Rifle')
 const optionen=groups({id,...config({id})}).filter(r=>baugruppen.has(r.key)).flatMap(r=>r.options)
 teile.set(id,optionen.map(o=>norm(o.label)))
 const orte=fundplaetze(id).map(ort=>{
  const {n,nr,raum,traeger}=ort,{name,zone}=atlas[n-1]
  const titel='SWISSMAN · Kapitel '+String(rangVon(n)).padStart(2,'0')+' · '+raum+' · Nr. '+nr+' · '+art[traeger]
  return {ort,titel,begriffe:[...namen,titel,name,zone].map(norm)}
 })
 index.set(id,orte)
}
export const modelle=[...index.keys()]
function suchworte(suche){
 return suche.replace(/\b(kapitel|nr\.?)\s*(\d{1,2})\b/gi,(_,k,n)=>k+n.padStart(2,'0'))
  .split(/\s+/).map(norm).filter(Boolean)
}
// Alle Begriffe müssen auf denselben Fundort passen. Auch die Karte
// übernimmt diesen Treffer, wenn ein Modell in mehreren Kapiteln liegt.
// Kurze Modellnummern wie 25 oder 550 sollen keine Magazin- oder Zoomwerte treffen.
const passend=(id,worte)=>index.get(id)?.find(q=>worte.every(w=>
 q.begriffe.some(name=>name.includes(w))||
 w.length>=3&&/[a-z]/.test(w)&&teile.get(id).some(name=>name.includes(w))))
export const fundTreffer=(id,suche='')=>passend(id,suchworte(suche))
export function treffer(suche='',filter='alle',funde=new Set(),status=filter){
 const worte=suchworte(suche)
 return modelle.filter(id=>{
  if(filter==='neu'&&!neu63.includes(id)||filter==='dmr'&&!dmr.has(id))return false
  if(status==='gefunden'&&!funde.has(id)||status==='offen'&&funde.has(id))return false
  return passend(id,worte)
 })
}

export function modellsuche(box,wechsel,stop,sammlung,ortWechsel){
 const gun=box.querySelector('#benchGun'),feld=box.querySelector('#benchSearch')
 const anzahl=box.querySelector('#benchCount'),leer=box.querySelector('#benchEmpty')
 const knoepfe=box.querySelectorAll('[data-katalog]')
 let filter='alle',status='',wahl=modelle[0]
 function zeigen(){
  const funde=sammlung(),liste=treffer(feld.value,filter,funde,status)
  const balken=box.querySelector('#benchProgress')
  balken.max=modelle.length;balken.value=funde.size
  box.querySelector('#benchSammlung').textContent='Sammlung · '+funde.size+' / '+modelle.length
  const keine=!liste.length
  leer.hidden=!keine
  box.querySelector('.benchSheet').hidden=keine
  box.querySelector('footer').hidden=keine
  box.querySelector('#benchTry').disabled=keine
  anzahl.textContent=liste.length+' von '+modelle.length
  for(const b of knoepfe)b.setAttribute('aria-pressed',b.dataset.katalog===filter||b.dataset.katalog===status)
  const gruppen=[]
  for(const [label,ids] of klassen){
   const group=document.createElement('optgroup')
   group.label=label
   for(const id of ids)if(liste.includes(id))group.append(new Option(GUNS[id].name,id))
   if(group.children.length)gruppen.push(group)
  }
  const vorher=gun.value
  gun.replaceChildren(...gruppen)
  if(keine){stop?.();return}
  if(liste.includes(wahl))gun.value=wahl
  wahl=gun.value
  if(box.open){
   if(vorher!==wahl)wechsel()
   else ortWechsel()
  }
 }
 gun.onchange=()=>{wahl=gun.value;wechsel()}
 feld.oninput=zeigen
 feld.onkeydown=e=>{
  if(e.key==='Enter'&&gun.value){e.preventDefault();gun.focus()}
  if(e.key==='Escape'&&feld.value){e.preventDefault();feld.value='';zeigen()}
 }
 for(const b of knoepfe)b.onclick=()=>{
  const k=b.dataset.katalog
  if(k==='gefunden'||k==='offen')status=k===status?'':k
  else{
   filter=k
   if(k==='alle')status=''
  }
  zeigen()
 }
 leer.querySelector('button').onclick=()=>{feld.value='';filter='alle';status='';zeigen();feld.focus()}
 zeigen()
 return ()=>{
  // Seit dem letzten Öffnen kann der letzte offene Fund hinzugekommen sein.
  zeigen()
  if(!gun.value){feld.value='';filter='alle';status='';zeigen()}
 }
}
