import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure,active} from '../combat.js'
import {restore} from '../save.js'
import {koerper} from '../impact-pose.js'
import {nachbrand53,advanceEffects} from '../wirkung.js'
import {brandlauf56,brandzone55} from '../brandstoff55.js'
import {entzuendeTeil52,brandrand56} from '../impact-teile.js'
import {loeschen142} from '../feld142.js'
const s=newGame(false,'tower'),e=s.enemies[1],stumm=()=>{}
s.t=s.uiTime=4
Object.assign(e,{x:16,y:0,z:21,yaw:Math.PI,vest:0,direction:-1})
Object.assign(s.p,{x:16,y:0,z:26,yaw:0})
const strahl={id:'flamer',since:4,anchor:'chest'}
assert.equal(brandlauf56(e,strahl,'abdomen',1,4.7),0)
assert.equal(brandlauf56(e,strahl,'abdomen',1,5),1)
assert.equal(brandlauf56(e,{...strahl,id:'pistol'},'abdomen',1,5),0)
assert.equal(brandlauf56({impact:{missing:{armL:true}}},strahl,'armL',2,7),0)
for(const art of ['tasche','fetzen','magazin','platte']){
 const q={art}
 assert(entzuendeTeil52(s,q,true))
 assert.equal(brandrand56(q,s.t),0)
 const mitte=(s.t+q.glutBis52)*.5
 const stoff=art==='tasche'||art==='fetzen'
 assert(Math.abs(brandrand56(q,mitte)-(stoff?.5:0))<1e-6)
 assert.equal(brandrand56(q,8.9),Number(stoff))
}
injure(s,e,340,koerper(e,s.t).chest,'pistol',stumm,{direct:true,owner:'player',velocity:{x:0,y:0,z:-1},contact:{zone:'chest',grade:1}})
assert.equal(e.hp,0)
const kills=s.stats.kills
nachbrand53(s,e,'chest',{id:'flamer',load:'normal'},e,stumm)
assert(e.glow?.stark)
const dt=1/120
function zeit(n){
 for(let j=0;j<n;j++){
  s.t+=dt;s.uiTime=s.t
  advanceEffects(s,dt,stumm,active,injure,stumm)
 }
}
zeit(60)
assert.deepEqual(Object.keys(e.russ.zonen52),['chest'])
zeit(85)
assert.deepEqual(Object.keys(e.russ.zonen52),['chest','abdomen'])
zeit(151)
for(let i=0;i<4;i++)assert(e.russ.zonen52[brandzone55(e,'chest',i)]>0)
assert.equal(s.stats.kills,kills)
const geladen=restore(JSON.stringify(s),s.op)
assert(geladen)
assert.deepEqual(geladen.enemies[1].russ,e.russ)
loeschen142(s,e,3,stumm)
assert(!e.glow.bisFlamme)
const alt=structuredClone(e.russ)
zeit(190)
assert.deepEqual(e.russ,alt)
console.log('5.6 · Materialverzögerung, vier Brandorte, Abkühlen der Ausrüstung, Russ, Löschen und Spielstand')
