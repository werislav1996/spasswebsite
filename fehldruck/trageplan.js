// Die Ziffern sind Bedienung. Intern bleibt die bisherige Reihenfolge
// [Seite, Hauptwaffe A, Hauptwaffe B] über alle Generationen hinweg erhalten.
import {fitsSlot,slotIndex,slotNumber,groups,config} from './ausruestung.js'
import {GUNS,weaponSpec,variantFor} from './weapons.js'

export const reihe=[1,2,3].map(slotIndex)
export const platznamen=['Seitenwaffe','Hauptwaffe A','Hauptwaffe B']
export const haupt=Object.keys(GUNS).filter(id=>id!=='dual'&&fitsSlot(id,1))
export const seite=Object.keys(GUNS).filter(id=>id!=='dual'&&fitsSlot(id,0))
export const klassen=[
 ['Kurzwaffen',['pistol','compact','revolver','dual','taser']],
 ['Maschinenpistolen',['mp','mp5','uzi']],
 ['Gewehre',['carbine','sg550','akm','lever','lmg']],
 ['Präzision',['rifle','m82','bow']],
 ['Flinten und Werfer',['pump','double','gl','rocket','flare']],
 ['Werkzeuge',['nail','rivet','air','paint','baton','bar','shield']]
]
// Tastenfolge der früheren Ausgaben. Die Reihenfolge der Klassen und
// spätere Ergänzungen im Verzeichnis ändern keine Übungstaste.
export const uebung=['pistol','mp','bow','revolver','rifle','pump','carbine','dual',
 'double','lmg','lever','compact','paint','nail','bar','flare','rivet','shield','air','baton',
 'mp5','uzi','sg550','akm','m82','gl','rocket','taser']
export function vorschlag(guns,a='',b='',side='pistol'){
 const kandidaten=[...guns,'mp','pump','carbine','lever']
 const frei=(id,belegt)=>haupt.includes(id)&&id!==side&&id!==belegt
 const eins=frei(a,b)?a:kandidaten.find(id=>frei(id,b))
 return [eins,frei(b,eins)?b:kandidaten.find(id=>frei(id,eins))]
}
export function ausstattung(w,g){
 const v=variantFor(w,g),c=config(g)
 return groups(g,v).map(row=>{
  const o=row.options.find(q=>q.value===c[row.key])
  if(!o||row.key==='laser'&&c.laser==='none'||row.key==='akimbo'||
     row.key==='silencer'&&!c.silencer||row.key==='optic'&&c.optic==='iron')return ''
  return o.label
 }).filter(Boolean).join(' · ')
}
export function karte(w,j){
 const g=w.slots[j]
 if(!g)return {nummer:slotNumber(j),art:platznamen[j],name:'Leer',stand:'',info:''}
 const name=weaponSpec(w,g).name
 return {nummer:slotNumber(j),art:platznamen[j],name,stand:g.id==='bar'?'':g.mag+(g.akimbo?' | '+g.left:'')+' + '+g.reserve,info:ausstattung(w,g)}
}

export function uebersicht(w,wahl){
 return reihe.map(j=>{
  const k=karte(w,j)
  const offen=wahl&&((j===1&&!wahl.primary)||(j===2&&!wahl.secondary))
  return (w.slot===j?'▸ ':'')+k.nummer+' '+(offen?'Nach Einsatz':
   k.name+(k.stand?' '+k.stand:'')+(k.info?' · '+k.info:''))
 }).join('  /  ')
}
