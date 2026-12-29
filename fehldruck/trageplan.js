import {handVorrat} from './arsenal112-mechanik.js'
import {neu63,arsenal63} from './arsenal63-profile.js'
// Die Ziffern sind Bedienung. Intern bleibt die bisherige Reihenfolge
// [Seite, Hauptwaffe A, Hauptwaffe B] über alle Generationen hinweg erhalten.
import {neu47} from './werkstatt-teile.js'
import {fitsSlot,slotIndex,slotNumber,groups,config,muendungsText} from './ausruestung.js'
import {GUNS,hauptSpec as weaponSpec,variantFor,reserveOf} from './weapons.js'

export const reihe=[1,2,3,4].map(slotIndex)
export const platznamen=['Seitenwaffe','Hauptwaffe A','Hauptwaffe B','Taktisches Gerät']
export const grundmodelle=Object.keys(GUNS).filter(id=>id!=='dual')
export const haupt=grundmodelle.filter(id=>fitsSlot(id,1))
export const seite=grundmodelle.filter(id=>fitsSlot(id,0))
export const klassen=[
 ['Kurzwaffen',['pistol','compact','revolver','dual','eagle','taser','g18','b93']],
 ['Maschinenpistolen',['mp','mp5','uzi','p90','vector','mp7','bizon']],
 ['Gewehre',['carbine','sg550','akm','lever','lmg','gatling','scar','aug','famas','g36c','m60','mg42']],
 ['Präzision',['rifle','fern','m82','bow','vss']],
 ['Flinten und Werfer',['pump','double','gl','rocket','flare','sechser','rotation','quad','spas','aa12']],
 ['Werkzeuge',['nail','rivet','flamer','bar','shield','harpoon']]
]
for(const [name,ids] of klassen)ids.push(...neu63.filter(id=>arsenal63[id].klasse===name))
// Tastenfolge der früheren Ausgaben. Die Reihenfolge der Klassen und
// spätere Ergänzungen im Verzeichnis ändern keine Übungstaste.
export const uebungstasten=['pistol','mp','bow','revolver','rifle','pump','carbine','dual',
 'double','lmg','lever','compact','fern','nail','bar','flare','rivet','shield','flamer',null,
 'mp5','uzi','sg550','akm','m82','gl','rocket','taser','eagle','sechser','rotation']
export const uebung=[...uebungstasten.filter(Boolean),'quad','gatling',...neu47,...neu63]
export function vorschlag(guns,a='',b='',side='pistol'){
 const kandidaten=[...guns,'mp','pump','carbine','lever']
 const frei=(id,belegt)=>haupt.includes(id)&&id!==side&&id!==belegt
 const eins=frei(a,b)?a:kandidaten.find(id=>frei(id,b))
 return [eins,frei(b,eins)?b:kandidaten.find(id=>frei(id,eins))]
}
export function ausstattung(w,g){
 const v=variantFor(w,g),c=config(g,v)
 return [muendungsText(g.id,v),...groups(g,v).map(row=>{
  const o=row.options.find(q=>q.value===c[row.key])
  if(['links','rechts'].includes(row.key)||row.key.startsWith('kammer')){
   return c[row.key]==='standard'||!o?'':row.label+' · '+o.label
  }
  if(row.key==='geklappt'&&!c.geklappt||row.key==='schaft'&&c.schaft===row.options[0]?.value)return ''
  if(['support','grip','magazine','extra','barrel','slide','carrier','muzzle','zubehoer','beschlag'].includes(row.key)&&['standard','none','factory'].includes(c[row.key]))return ''
  if(row.key==='laser'&&c.laser==='on')return 'Laser an'
  if(!o||row.key==='laser'&&c.laser==='none'||row.key==='akimbo'||
     row.key==='optic'&&c.optic==='iron')return ''
  return o.label
 })].filter(Boolean).join(' · ')
}
// Gleiche Reihenfolge in der Platzkarte, am Waffenrad und bei der Inspektion.
export function ladestand(g,schrot=false){
 const links=handVorrat(g,'L',schrot),rechts=handVorrat(g,'R',schrot)
 return (g.akimbo?links+' | ':'')+rechts
}
export function magazinstand(g,schrot=false){
 const zweit=g.zweitMag!=null?' | '+g.zweitMag:''
 return ladestand(g,schrot)+zweit+' + '+(schrot?g.schrotReserve:reserveOf(g,g.selected??'normal'))
}
export function karte(w,j){
 const g=w.slots[j]
 if(!g)return {nummer:slotNumber(j),art:platznamen[j],name:'Leer',stand:'',info:''}
 const name=weaponSpec(w,g).name
 const stand=g.id==='bar'?'':magazinstand(g)+(g.id==='lemat'?' · Schrot '+magazinstand(g,true):'')
 return {nummer:slotNumber(j),art:platznamen[j],name,stand,info:ausstattung(w,g)}
}

export function uebersicht(w,wahl){
 return reihe.map(j=>{
  const k=karte(w,j)
  const offen=wahl&&((j===1&&!wahl.primary)||(j===2&&!wahl.secondary))
  return (w.slot===j?'▸ ':'')+k.nummer+' '+(offen?'Nach Einsatz':
   k.name+(k.stand?' '+k.stand:'')+(k.info?' · '+k.info:''))
 }).join('  /  ')
}
