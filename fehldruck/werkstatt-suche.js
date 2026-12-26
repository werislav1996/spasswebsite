// Modellnummern bleiben auch bei wechselnder Treffermenge stabil.
import {klassen} from './trageplan.js'
import {GUNS} from './weapons.js'
import {neu63} from './arsenal63-profile.js'
import {fundstelle,fundkarte} from './swiss-reserven.js'
import {atlas} from './swiss-atlas.js'

const dmr=new Set(['svd','m14ebr','g28','sg550sn'])
const index=new Map()
const norm=text=>text.toLowerCase().replace(/ß/g,'ss').replace(/([aou])e/g,'$1')
 .normalize('NFD').replace(/[^a-z0-9]/g,'')
for(const [klasse,ids] of klassen)for(const id of ids){
 if(id==='dual')continue
 const namen=[id,GUNS[id].name,klasse]
 if(fundstelle[id]){
  const {name,zone}=atlas.find(m=>m.n===fundkarte[id])
  namen.push(fundstelle[id],name,zone)
 }
 if(dmr.has(id))namen.push('DMRs','Designated Marksman Rifle')
 index.set(id,namen.map(norm))
}
export const modelle=[...index.keys()]
export function treffer(suche='',filter='alle'){
 // "Kapitel 7" gehört zum Fundort und darf keine Modellnummer treffen.
 const worte=suche.replace(/\bkapitel\s*(\d{1,2})\b/gi,(_,n)=>'kapitel'+n.padStart(2,'0'))
  .split(/\s+/).map(norm).filter(Boolean)
 return modelle.filter(id=>{
  if(filter==='neu'&&!neu63.includes(id)||filter==='dmr'&&!dmr.has(id))return false
  return worte.every(w=>index.get(id).some(name=>name.includes(w)))
 })
}

export function modellsuche(box,wechsel,stop){
 const gun=box.querySelector('#benchGun'),feld=box.querySelector('#benchSearch')
 const anzahl=box.querySelector('#benchCount'),leer=box.querySelector('#benchEmpty')
 const knoepfe=box.querySelectorAll('[data-katalog]')
 let filter='alle',wahl=modelle[0]
 function zeigen(){
  const liste=treffer(feld.value,filter)
  const keine=!liste.length
  leer.hidden=!keine
  box.querySelector('.benchSheet').hidden=keine
  box.querySelector('footer').hidden=keine
  box.querySelector('#benchTry').disabled=keine
  anzahl.textContent=liste.length+' von '+modelle.length
  for(const b of knoepfe)b.setAttribute('aria-pressed',b.dataset.katalog===filter)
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
  if(vorher!==wahl&&box.open)wechsel()
 }
 gun.onchange=()=>{wahl=gun.value;wechsel()}
 feld.oninput=zeigen
 feld.onkeydown=e=>{
  if(e.key==='Enter'&&gun.value){e.preventDefault();gun.focus()}
  if(e.key==='Escape'&&feld.value){e.preventDefault();feld.value='';zeigen()}
 }
 for(const b of knoepfe)b.onclick=()=>{filter=b.dataset.katalog;zeigen()}
 leer.querySelector('button').onclick=()=>{feld.value='';filter='alle';zeigen();feld.focus()}
 zeigen()
 return ()=>{
  // Eine leere Trefferliste darf beim nächsten Öffnen kein Modell verbergen.
  if(!gun.value){feld.value='';filter='alle';zeigen()}
 }
}
