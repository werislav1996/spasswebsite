// node fehldruck/tests/dienst-feuerpause.mjs
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {active} from '../combat.js'
import {duty} from '../dienst.js'
import {clearLane} from '../dienst-trupp.js'
import {focusTick} from '../fokus.js'
import {schnitt} from '../impact-pose.js'
import {eyes,len} from '../space.js'

// Posten, Waffe, Versatz des Kameraden, gefährdete Patrone und Korn (ab 1).
// Nur bei der Pistole steht er mittig. Bei der MP kreuzt er den zweiten
// Schuss, bei der Doppelflinte ausschliesslich das letzte Schrotkorn.
const proben=[[0,'pistol',0,1,1],[1,'mp',.23,2,1],[4,'pump',.36,1,3],[8,'double',.635,1,7]]
for(const [id,waffe,dx,patrone,korn] of proben)for(const fokus of [false,true]){
 const s=newGame(false,'tower'),e=s.enemies[id],q=s.enemies[5],job=duty(e,s)
 const dt=1/120,fall=waffe+(fokus?' · Fokus':' · Echtzeit'),ereignisse=[]
 const takt=(slowPress=false)=>step(s,{slowPress},dt,a=>ereignisse.push(a))
 function bis(ziel){
  for(let i=0;i<360&&!ziel();i++)takt()
  assert(ziel(),fall)
 }
 s.t=s.uiTime=5;s.flags.shot=true
 for(const a of s.enemies)if(a!==e&&a!==q)a.drillAbsent=true
 const ziel={x:20,y:0,z:36.6}
 Object.assign(s.p,ziel)
 Object.assign(e,{x:20,y:0,z:28.4,yaw:Math.PI,state:'combat',visible:true,
  lastSeen:s.t,check:99,seekAt:99,shot:0,ammo:job.ammo,goal:ziel})
 Object.assign(q,{x:21.5,y:0,z:34.4,yaw:0,state:'suspect',check:99})
 assert.equal(job.id,waffe)
 assert(active(s,e)&&active(s,q)&&clearLane(s,e),fall)
 takt()
 assert(e.wind>s.t&&e.aim,fall+' · Freigabe fehlt')
 if(patrone===2)bis(()=>e.burstLeft===2)
 assert.equal(ereignisse.filter(a=>a.type==='hostile').length,patrone-1,fall)
 const abzug=e.wind
 bis(()=>s.t+dt>=abzug)
 // Derselbe Abzug mit freier Bahn liefert die tatsächlichen Richtungen.
 // Beim späteren Wiederanlegen rücken die Schrotposten bereits vor.
 const kontrolle=fokus&&structuredClone(s)
 if(fokus){
  for(let i=0;i<5&&kontrolle.t<abzug;i++)step(kontrolle,{slowPress:i===0},dt)
  takt(true)
 }
 assert(s.t<abzug&&focusTick(s)===fokus,fall)

 // Erst unmittelbar vor dem Abzug in die Schussbahn treten.
 q.x=e.x+dx
 assert.equal(clearLane(s,e),dx!==0,fall+' · Mittellinie')
 const stand=()=>[e.ammo,e.attacks,e.volley,e.shotAt,s.p.hp,s.p.armor,q.hp]
 const vorher=stand(),reichweite=len(eyes(e),e.aim)
 ereignisse.length=0
 bis(()=>s.t>=abzug)
 assert.deepEqual(stand(),vorher,fall)
 assert.deepEqual(ereignisse,[],fall)
 assert(!e.wind&&!e.burstLeft&&!s.projectiles.length,fall)

 if(fokus){
  assert.equal(kontrolle.t,s.t,fall)
  const {origin,rays}=kontrolle.projectiles.at(-1)
  const gefahr=rays.filter(r=>schnitt(q,s.t,origin,r.direction,reichweite))
  assert.deepEqual(gefahr.map(r=>r.index+1),[korn],fall)
  assert.equal(rays.length,waffe==='double'?7:waffe==='pump'?5:1,fall)
 }
 q.x=21.5
 assert(clearLane(s,e),fall)
 bis(()=>e.attacks===1)
 const feuer=ereignisse.filter(a=>a.type==='hostile')
 assert.equal(feuer.length,job.burst,fall)
 assert(feuer.every(a=>a.attacker===id&&a.id===waffe&&!!a.flight===fokus),fall)
 assert.equal(e.ammo,vorher[0]-job.burst,fall)
}
console.log('Feuerpause vor Einzelschuss, Folgeschuss und zwei Schrotfächern in Echtzeit und im Fokus geprüft')
