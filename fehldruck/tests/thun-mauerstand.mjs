// Alte Sicherung am versetzten Mauerrand. Die übrigen Fahrzeugdaten,
// die Blickrichtung und der Fortschritt dürfen sich dabei nicht ändern.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {stand} from '../space.js'
import {achse,fahrzeugMasse} from '../swiss-fahrzeugrahmen.js'
import {durchbruch} from '../swiss-thun-sperren.js'
const m=karte('swiss11'),{w,d,h}=fahrzeugMasse('tank')
const basis=newGame(false,m.id)
basis.difficulty='normal'
function probe(x,z,yaw,alt=true,bruch=false){
 const s=structuredClone(basis),v=s.sw.ride.flotte[0]
 if(alt)delete s.kartenstand
 s.sw.seat=s.sw.belegt='tank'
 Object.assign(v,{x,z,yaw,turret:yaw+.17,state:'fahrt',speed:2.6})
 Object.assign(s.p,achse(v,0,-.48,.78),{yaw:yaw+.24})
 if(bruch)durchbruch(s,m.sperren.find(b=>b.damageId==='werk-559'),()=>{})
 const neu=lesen(JSON.stringify(s))
 assert(neu)
 const delta=neu.sw.ride.flotte[0].z-z
 const vorher=JSON.parse(JSON.stringify(v))
 vorher.z+=delta
 assert.deepEqual(neu.sw.ride.flotte[0],vorher)
 assert(Math.abs(neu.p.z-s.p.z-delta)<1e-6)
 assert.equal(neu.p.yaw,s.p.yaw)
 assert.equal(neu.sw.phase,s.sw.phase)
 assert.equal(lesen(JSON.stringify(neu)).sw.ride.flotte[0].z,z+delta)
 return {neu,delta}
}
// In Schräglage ragt bei x=563.17 nur ein Kettenende in die Mauer.
for(const [X,z,yaw] of [[559,-237.75,Math.PI/2],[559,-235.82,0],[563.17,-238.8,Math.atan2(3.44,1.565)]]){
 const {neu,delta}=probe(X,z,yaw)
 assert(delta>0&&delta<=2.01)
 const v=neu.sw.ride.flotte[0],r=w*.49,ende=d*.5-r
 for(const t of [-ende,0,ende]){
  const p=achse(v,0,t)
  assert(stand(neu,p.x,6,p.z,r,h-.12))
 }
 for(const x of [-1,1])for(const z of [-1,1]){
  const e=achse(v,x*(w/2-.21),z*(d/2-.26))
  assert(stand(neu,e.x,6,e.z,.195,h-.18))
 }
}
for(const [x,z,alt,bruch] of [[559,-236,true],[559,-239.5,true],[564,-237.75,true],
 [559,-237.75,false],[559,-237.75,true,true]]){
 assert.equal(probe(x,z,Math.PI/2,alt,bruch).delta,0)
}
console.log('Ostring · drei alte Wannenpositionen frei, fünf Gegenproben unverändert')
