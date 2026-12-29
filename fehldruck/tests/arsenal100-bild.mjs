// Dieselbe THREE-Szene wie im Spiel. Prüft beide Hände, Teile und
// Ereigniszeitpunkte unabhängig von GPU und Bildwiederholrate.
import assert from 'node:assert/strict'
import {probe,hand,lokal,nah,rig} from './animationsprobe.mjs'
import {arsenal100,neu100,modelleAb64} from '../arsenal100-profile.js'
import {neu37} from './arsenal100-liste.mjs'
import {alle142} from './arsenal142-liste.mjs'
import {canPair,config,groups,validConfig} from '../ausruestung.js'
import {laufDelta,aufsatzLaenge} from '../arms-punkte.js'
import {modell100} from '../arms-100-daten.js'
const {benchModel}=await import('../arms.js')
const ort=(p,name)=>lokal(p.b.getObjectByName(name),p.b)
const sichtbar=(p,name)=>{
 let gefunden
 p.traverseVisible(q=>{if(q.name===name)gefunden=q})
 return gefunden
}
let bilder=0,teile=0,paare=0
function bild(p){
 const vorher=JSON.stringify(p.g)
 p.draw()
 assert.equal(JSON.stringify(p.g),vorher,p.id+' Rendern hat die Simulation geändert')
 p.b.updateWorldMatrix(true,true)
 p.b.traverseVisible(o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite),p.id+' · '+o.name)
 })
 bilder++
}
function laden(p){
 p.step({reload:true})
 const r=p.w.reload,zahl=p.count()
 assert(r,p.id+' Laden fehlt')
 const zeiten=new Set(r.marks.flatMap(([t])=>[t-.017,t]))
 for(let j=1;j<=16;j++)zeiten.add(r.duration*j/16)
 for(const t of [...zeiten].sort((a,b)=>a-b)){
  if(t<=0)continue
  p.phase(r,t/r.duration)
  bild(p)
  assert.equal(p.count(),zahl,p.id+' Munitionsbilanz')
 }
 assert(!p.w.reload,p.id+' nicht fertig')
 assert(!sichtbar(p.b,'Ersatzmagazin'))
 assert(!sichtbar(p.b,'Ladepatrone'))
}
// Generationen werden in den Masstabellen und Profilen in unterschiedlicher
// Reihenfolge ergänzt. Jeder Schlüssel und die Prüfreihe selbst müssen stimmen.
assert.deepEqual(Object.keys(modell100).sort(),[...modelleAb64].sort())
assert.deepEqual([...modelleAb64].sort(),alle142.slice(63).sort())
assert.deepEqual([...neu100].sort(),[...neu37].sort())
for(const id of neu100){
 const p=probe(id)
 bild(p)
 const start=ort(p,'Mündungslicht')
 nah(start.z,-modell100[id].front-4)
 for(const row of groups(p.g))for(const o of row.options){
  if(!['barrel','muzzle','gehaeuse','magazine','optic','schaft','support'].includes(row.key))continue
  if(o.disabled){
   // Kitgebundene Dämpfer an beiden zugelassenen Gehäusen anbringen.
   assert.equal(row.key,'muzzle',id)
   assert.equal(o.value,'suppressor',id)
   assert(!validConfig(p.g,null,{...config(p.g),muzzle:o.value}),id)
   for(const gehaeuse of ['kitmodern','kittaktik']){
    const q=probe(id,60,{gehaeuse,muzzle:o.value})
    bild(q)
    nah(ort(q,'Mündungslicht').z,start.z-laufDelta(q.g)-aufsatzLaenge(q.g))
    teile++
   }
   continue
  }
  const q=probe(id,60,{[row.key]:o.value})
  bild(q)
  const g=q.g
  nah(ort(q,'Mündungslicht').z,start.z-laufDelta(g)-aufsatzLaenge(g))
  if(row.key==='gehaeuse'&&o.value!=='none'){
   assert(!sichtbar(q.b,'Seriengehäuse'))
   assert(sichtbar(q.b,'Gehäuse · '+o.label),id+' '+o.label)
  }
  if(row.key==='optic'){
   const k=sichtbar(q.b,'Offene Visierung')
   assert.equal(!!k,o.value==='iron',id+' '+o.value)
   q.w.aim=1;bild(q)
  }
  teile++
 }
 const ablage=benchModel(id)
 assert(sichtbar(ablage,'Seriengehäuse'))
 if(!['cylinder','cassette'].includes(arsenal100[id].art))assert(sichtbar(ablage,'Auswurffenster'))
 p.step({pressed:true})
 assert.equal(p.shots().length,1,id)
 const alter=p.shots()[0].time
 for(const t of [.016,.045,.11,.24,.46,.71,.9,1.2,1.58]){
  p.step({},alter+t-p.s.t);bild(p)
 }
 const still=lokal(hand('L'),p.b)
 p.step({inspect:true})
 assert(p.w.inspect,id+' Inspektion')
 for(let j=0;j<20;j++){p.step({},.16);bild(p)}
 assert(!p.w.inspect)
 laden(p)
 assert(lokal(hand('L'),p.b).distanceTo(still)<.1,id+' Hand nach Laden')
 p.fill(0);laden(p)
 if(canPair(id)){
  const q=probe(id,60,{akimbo:true})
  q.step({pressed:true});q.step({},1.2);q.step({pressed:true});q.step({},1.2)
  assert.deepEqual(q.shots().map(m=>m.hand),['R','L'])
  laden(q)
  assert.equal(q.mag(),2*q.cap)
  paare++
 }
}
for(const hz of [30,60,120]){
 const q=probe('w1887',hz,{akimbo:true})
 const links=rig.scene.getObjectByName('w1887-L')
 q.step({pressed:true});q.step({},q.w.pulses[0].rate*.47)
 assert(Math.abs(q.b.rotation.x)>2.2)
 assert(Math.abs(links.rotation.x)<.2)
 assert(q.b.getObjectByName('Unterhebel').rotation.x>.8)
 const p=probe('p08',hz)
 p.step({pressed:true});p.step({},.017)
 assert(p.b.getObjectByName('Kniegelenk').rotation.x>.7)
 const g=probe('garand',hz)
 g.fill(1);g.step({pressed:true});g.step({},.086)
 assert(sichtbar(g.b,'Leerer Garand-Clip'))
 g.step({},.76)
 assert(!sichtbar(g.b,'Leerer Garand-Clip'))
}
console.log(neu100.length,'Modelle,',paare,'Paare,',teile,'Ausstattungen und',bilder,'Posen geprüft.')
