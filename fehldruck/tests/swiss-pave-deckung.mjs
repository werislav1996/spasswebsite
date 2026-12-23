// Isolierte Geometrieprobe am westlichen Rand der Verladehalle.
// Die Kopie des Trägers wird für die Mündungsprobe direkt an die Wand
// gestellt. Sie hat keinen Einfluss auf den separaten vollständigen Flug.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {bugFeuer,bugAchse,paveUhren,raketenAchse} from '../swiss-pave-waffen.js'
import {kabinenpunkt} from '../swiss-heligeschuetz.js'
import {aufFahrzeug} from '../swiss-fuhrpark.js'
import {len,add} from '../space.js'

const s=newGame(false,'swiss06')
const v=structuredClone(s.sw.ride.flotte.find(q=>q.pave)),p=v.pave
Object.assign(v,{state:'fahrt',x:1051.45,y:0,z:253,yaw:Math.PI/2})
Object.assign(p,{station:'bug',rohrYaw:0,rohrPitch:0})
Object.assign(p.bug,{yaw:0,pitch:0})
const schuesse=[]
const schuss=(name,seite,achse)=>schuesse.push([name,seite,achse.block.body?.kind||'frei'])
for(const zoom of [0,1]){
 p.bug.zoom=zoom
 for(const seite of [-1,1])for(const rakete of [true,false]){
  const a=bugAchse(s,v,seite,rakete)
  assert.equal(a.block.body?.kind,seite<0?'sflug':undefined)
  assert(len(add(a.basis,a.richtung,len(a.basis,a.ziel)),a.ziel)<1e-7)
 }
}
// Beim ersten Versuch ist der linke Behälter verdeckt. Nach dem
// Ausweichen bleibt die nächste Seite links. Der linke MG-Lauf schlägt
// direkt in der Kante ein, der rechte bleibt bedienbar.
assert.equal(raketenAchse(s,v).seite,1)
bugFeuer(s,v,{fire:true,alt:true},schuss)
assert.deepEqual(schuesse,[['rakete',1,'frei']])
assert.deepEqual(p.raketen,[4,3]);assert.equal(p.naechste,-1)
for(let i=1;i<24;i++){paveUhren(v,1/120);bugFeuer(s,v,{fire:true},schuss)}
assert.deepEqual(schuesse.slice(1),[['bugmg',-1,'sflug'],['bugmg',1,'frei']])
// Bei vollständig verdeckten Behältern entstehen weder ein Start noch
// eine wartende Salve oder ein Abschusston.
v.z=249
assert.equal(raketenAchse(s,v),null)
const vorher=JSON.stringify([p.raketen,p.starts,p.naechste,p.raketenTakt,s.stats.shots,s.sw.ride.schuss])
const ton=[]
bugFeuer(s,v,{alt:true,altHeld:true},schuss,1/120,e=>ton.push(e.aktion))
assert.deepEqual(ton,[])
assert.equal(vorher,JSON.stringify([p.raketen,p.starts,p.naechste,p.raketenTakt,s.stats.shots,s.sw.ride.schuss]))
v.z=260
for(let i=0;i<60;i++){paveUhren(v,1/120);bugFeuer(s,v,{altHeld:true},schuss)}
assert.equal(schuesse.length,3)
bugFeuer(s,v,{alt:true},schuss)
assert.deepEqual(schuesse.at(-1),['rakete',-1,'frei'])
paveUhren(v,.14)
bugFeuer(s,v,{alt:true},schuss)
assert.equal(schuesse.length,4)
paveUhren(v,.01)
bugFeuer(s,v,{alt:true},schuss)
assert.deepEqual(schuesse.at(-1),['rakete',1,'frei']);assert.deepEqual(p.raketen,[3,2])
console.log(JSON.stringify({schuesse,vorrat:p.raketen,beideBlockiert:ton}))
// Die bekannte Lage der Seitenhaut bleibt auch im gekippten Rumpf
// reproduzierbar. Die normale Modellbreite ist 3,20 m, die Trefferhülle
// lässt an jeder Seite sechs Zentimeter Rand.
for(const winkel of [0,.17,-.19]){
 v.bank=winkel;v.lafette.nicken=-winkel*.5
 const vor=kabinenpunkt(v,5,2.7,1.32),nach=kabinenpunkt(v,4,2.7,1.32)
 const d={x:nach.x-vor.x,y:nach.y-vor.y,z:nach.z-vor.z}
 const treffer=aufFahrzeug(v,vor,d,10)
 assert(Math.abs(treffer-3.46)<1e-7,'Rumpfabweichung bei '+winkel+' rad '+treffer)
}
