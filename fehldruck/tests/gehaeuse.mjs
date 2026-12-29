import {anzahlRahmen} from './werkstatt29a-liste.mjs'
// Die benutzten Waffen, die Kopie in der Werkstatt und die abgelegte
// Waffe müssen denselben Rahmen zeigen. Das Original bleibt umkehrbar.
import assert from 'node:assert/strict'
import {probe,hand,lokal,W} from './animationsprobe.mjs'
import {alle100} from './arsenal100-liste.mjs'
import {gehaeuse,laeufe,schaefte,klappbar} from '../werkstatt-teile.js'
import {laufDelta} from '../arms-punkte.js'
import {groups,config,validConfig,capacity,setConfig} from '../ausruestung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
const {benchModel}=await import('../arms.js')
const sitz26=['mp40','fal','an94','stg44','g3','sg553']
const neuerSitz=[...sitz26,'mp','mp5','scar','g36c','aa12','m14ebr','g28']
const bull=['carbine','sg550','akm','sg550sn','rotation',...neuerSitz]
let rahmen=0,wechsel=0,bilder=0,stuetzen=0
function sichtbar(b,name){
 const treffer=[]
 b.traverseVisible(o=>{if(o.name===name)treffer.push(o)})
 return treffer
}
for(const id of alle100){
 const g=W.makeGun(id),reihe=groups(g),wahl=reihe.find(o=>o.key==='gehaeuse')
 const standard=config(g),heck=neuerSitz.includes(id)?'bullpup':'langrahmen'
 assert(!validConfig(g,null,{...standard,gehaeuse:'fremd'}))
 if(id==='shield'||id==='bar'){
  assert.equal(wahl.options.length,5,id)
  for(const {value:key} of wahl.options.slice(1)){
   const b=benchModel(id,{gehaeuse:key})
   assert(b.getObjectByName('Gehäuse · '+gehaeuse[id][key][0]),id)
   rahmen++
  }
  continue
 }
 assert.equal(wahl.label,'Gehäuse')
 assert.equal(wahl.options.length,1+Object.keys(gehaeuse[id]).length)
 assert.equal(wahl.options.length,1+anzahlRahmen(id),id)
 const alt=benchModel(id),vorn='Anker · Mündungsaufsatz'
 const name=k=>k==='none'?'Seriengehäuse':'Gehäuse · '+gehaeuse[id][k][0]
 const formen=Object.keys(gehaeuse[id])
 const p=probe(id)
 for(const key of [...formen,'none']){
  const extra=reihe.find(r=>r.key==='extra')?.options.at(-1)?.value??'none'
  const c={...standard,extra,gehaeuse:key}
  assert(validConfig(g,null,c),id)
  const mods={[id]:{config:c}}
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  const b=benchModel(id,c)
  for(const k of [...formen,'none'])assert.equal(sichtbar(b,name(k)).length,+(key===k),id+' '+k)
  const gruppe=b.getObjectByName(name(key))
  assert(gruppe.children.some(o=>o.geometry?.attributes.paint),id+' '+key)
  const ende=alt.getObjectByName(vorn).position.clone()
  ende.z-=laufDelta({id,...c})
  assert(b.getObjectByName(vorn).position.equals(ende),id)
  assert(alt.getObjectByName(name('none')))
  assert(W.commitConfig(p.w,c,p.s.t),id+' Einbau')
  const r=p.w.install
  assert(r,id+' Montage')
  for(const u of [.2,.6,.8,1.01]){
   p.phase(r,u)
   if(bull.includes(id)&&(key===heck||r.before.gehaeuse===heck)){
    const m=p.b.getObjectByName('mag')
    if(u===.6)assert(m.position.x<-50&&m.position.y<-145,id+' am Griff vorbei')
    if(u>=.6)assert.equal(m.position.z>0,key===heck,id+' neuer Magazinsitz')
   }
   // Die Kit-Schale ist zum Einsetzen schon vor der Buchung sichtbar.
   // Beim Tausch zweier Kits löst die Hand zuerst den bisherigen Riegel.
   const kit=['kitmodern','kittaktik']
   const uebergabe=key==='frei32'?.38:kit.includes(key)?kit.includes(r.before.gehaeuse)?.38:.19:.69
   const erwartet=u<uebergabe?r.before.gehaeuse:key
   if(kit.includes(key)||key==='frei32')assert.equal(p.g.gehaeuse,u<.69?r.before.gehaeuse:key,id+' Buchung bei '+u)
   assert.equal(sichtbar(p.b,name(erwartet)).length,1,id+' bei '+u)
  }
  assert.deepEqual(config(p.g),c)
  wechsel++
  if(key==='none')continue
  rahmen++
  for(const barrel of laeufe(id)){
   setConfig(p.g,{...c,barrel})
   p.draw()
   const a=p.b.getObjectByName(vorn),f=p.b.getObjectByName('Mündungslicht')
   assert(Math.abs(a.position.z-f.position.z-4)<1e-6,id+' '+barrel)
   const gruppe=p.b.getObjectByName(name(key))
   gruppe.traverseVisible(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite),id)
    if(o.geometry){
     o.geometry.computeBoundingBox()
     assert(Number.isFinite(o.geometry.boundingBox.max.z),id)
    }
   })
   bilder++
  }
  setConfig(p.g,c)
 }
 if(!bull.includes(id)&&id!=='pump')continue
 for(const schaft of schaefte[id])for(const geklappt of klappbar(schaft)?[false,true]:[false]){
  const auswahl={...standard,schaft,geklappt}
  const suchen=k=>{
   const modell=benchModel(id,{...auswahl,gehaeuse:k})
   const name=schaft==='none'?'Abschlusskappe':'Schaft · '+schaft
   const teil=modell.getObjectByName(name)??(schaft==='factory'&&modell.getObjectByName(id==='mp'?'Schulterstütze':'Serienschaft'))
   assert(teil,id+' '+k+' '+schaft)
   return teil
  }
  const alt=suchen('none'),neu=suchen(heck),zurueck=suchen('none')
  assert(neu.position.z>150,id+' '+schaft+' hinter der Zuführung')
  assert(alt.position.equals(zurueck.position)&&alt.scale.equals(zurueck.scale),id+' Schaft zurück')
  stuetzen++
 }
 for(const mag of capacity({id,magazine:'drum'})?['standard','drum']:['standard']){
  const t=probe(id,60,{gehaeuse:heck,magazine:mag})
  t.fill(1);t.draw()
  const teil=t.b.getObjectByName(id==='pump'?'Anker · Munition':'mag')
  assert(teil.position.z>0,id+' Magazinsitz hinten')
  const ort=teil.position.clone(),schacht=t.b.getObjectByName('Magazinschacht')
  if(sitz26.includes(id))assert(schacht.position.z>ort.z,id+' Schacht nach hinten')
  t.step({reload:true})
  const r=t.w.reload
  assert(r,id+' Nachladen')
  let hinten=false
  for(let i=1;i<=50;i++){
   t.phase(r,i/50)
   if(lokal(hand('L'),t.b).z>0)hinten=true
  }
  assert(hinten,id+' Hand greift hinter den Griff')
  assert(ort.distanceTo(teil.position)<.001,id+' Rückkehr')
  setConfig(t.g,{...config(t.g),gehaeuse:'none'})
  t.draw()
  assert(teil.position.z<0,id+' wieder vorne')
  if(sitz26.includes(id))assert.equal(schacht.position.z,0,id+' Schacht zurück')
 }
}
assert.equal(rahmen,alle100.reduce((summe,id)=>summe+anzahlRahmen(id),0))
console.log({rahmen,wechsel,bilder,stuetzen})
