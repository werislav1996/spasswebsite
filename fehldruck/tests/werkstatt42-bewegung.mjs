// node tests/werkstatt42-bewegung.mjs
// Gleiche Spieluhr für Mechanik, Modell und Handschuhe, auch nach einem Sprung.
import assert from 'node:assert/strict'
import {probe,hand,lokal,nah,V} from './animationsprobe.mjs'
import {gueltig136,handgriff136,kampf136} from '../mechanik136.js'
import {stativ136} from '../arms-136-pose.js'
import {neu136} from '../arsenal136.js'
import {makeGun,select} from '../weapons.js'
const feuer={pressed:true,fire:true}
const teil=(p,name)=>p.b.getObjectByName(name)
const griff=(h,ziel,x,y,z)=>nah(lokal(hand(h),ziel).distanceTo(new V(x,y,z)),0)
const leer=()=>{}
const pruefen={
 chronos:['Fokusring','z',.67,1.57],
 gaemse:['Greifer','y',.61,-.78],
 javelin:['Rohrverriegelung','x',.67,.44],
 intervention:['Nullpunkt','x',.61,.92],
 tomahawk:['Tomahawk links','y',.61,2.06],
 billard:['Abprallhebel','x',.67,.75],
 hornisse:['Startklinke','z',.61,1.12],
 m2:['Gehäusedeckel','x',.42,-.9271]
}
for(const id of neu136){
 const p=probe(id),[name,achse,t,winkel]=pruefen[id]
 const g=structuredClone(p.g),q=teil(p,name)
 p.step({inspect:true})
 const r=p.w.inspect
 const bei=u=>{p.s.t=r.start+u*r.duration;p.draw()}
 bei(t);nah(q.rotation[achse],winkel,.002)
 const punkt=lokal(hand('L'),q)
 bei(.93)
 assert(Math.abs(q.rotation[achse]-winkel)>.3,id+' Rücklauf')
 bei(t);nah(q.rotation[achse],winkel,.002)
 nah(lokal(hand('L'),q).distanceTo(punkt),0)
 assert.deepEqual(p.g,g)
}
for(const hz of [30,120]){
 const p=probe('m2',hz,{beschlag:'schild'})
 p.step({alt:true})
 const bein=teil(p,'Faltstütze')
 p.step({},.57)
 const winkel=bein.rotation.x
 p.step({alt:true})
 assert(!p.w.m2Stand136&&p.w.m2Abbau136)
 assert(gueltig136(p.s))
 nah(winkel,bein.rotation.x)
 p.step({},.185)
 nah(stativ136(p.w,p.s.t),.5)
 assert(bein.rotation.x>winkel&&bein.rotation.x<-.2)
 griff('L',teil(p,'Lafettenlager'),-54,-21,-22)
 p.step({},.21)
 kampf136(p.s,0,leer,{})
 assert(!p.w.m2Abbau136)
 nah(bein.rotation.x,-.041)
 // Bei vorzeitigem Abbruch vom erreichten Winkel aus zurückfahren.
 p.w.m2Stand136={start:p.s.t-.122}
 p.draw()
 const halb=bein.rotation.x
 handgriff136(p.s,p.g,leer,{})
 p.draw()
 nah(bein.rotation.x,halb)
 // Auch der direkte Platzwechsel beim Aufnehmen einer Waffe löst die Füsse.
 p.w.slots[1]=makeGun('mp')
 handgriff136(p.s,p.g,leer,{})
 assert(select(p.w,1,p.s.t+.58))
 assert(!p.w.m2Stand136&&p.w.m2Abbau136.anteil===1)
}
{
 const p=probe('m2')
 p.step(feuer)
 const glied=teil(p,'Gurtglied 7'),y=glied.position.y
 p.step({},.05);assert(glied.position.y>y+13)
 p.step({},.05);nah(glied.position.y,y)
}
{
 const p=probe('tomahawk',120,{extra:'doppelbeil',support:'holm'})
 p.step({alt:true})
 const q=p.s.beil136,b=teil(p,'Tomahawk links')
 assert(b.visible)
 griff('L',b,-3,-34,0)
 assert.equal(q.extra,p.g.extra);assert.equal(q.support,p.g.support)
 assert(gueltig136(p.s))
 const falsch=structuredClone(p.s)
 falsch.beil136.extra='fremd'
 assert(!gueltig136(falsch))
 Object.assign(q,{ruht:true,x:0,y:0,z:0})
 p.s.t+=21
 kampf136(p.s,0,leer,{})
 assert(p.g.beil136&&!p.s.beil136&&p.w.bergen136===p.s.t)
 assert(gueltig136(p.s))
 p.draw();assert(!b.visible)
 p.step({},.14);assert(b.visible&&b.position.y< -390)
 griff('L',b,-3,-34,0)
 p.step({},.18);assert(b.position.y< -60&&b.position.y> -320)
 p.step({},.17);nah(b.position.y,-83)
}
{
 const p=probe('gaemse')
 p.fill(0)
 p.w.seil136={start:p.s.t-.2,slot:0,art:'fund',ziel:{x:0,y:1,z:-14},tempo:11}
 // Ein real gelöster Haken übergibt erst am Ende an die Handkamera.
 p.draw()
 const rolle=teil(p,'Seilwinde'),vorher=rolle.quaternion.clone()
 handgriff136(p.s,p.g,leer,{})
 assert(gueltig136(p.s))
 const h=teil(p,'Greifhaken')
 p.draw();assert(!h.visible)
 nah(rolle.quaternion.angleTo(vorher),0)
 p.step({},.15);assert(h.visible&&h.position.z< -500)
 p.step({},.06);nah(h.position.z,-348)
}
{
 const p=probe('javelin')
 const deckel=teil(p,'Suchkopfschutz')
 p.step(feuer)
 p.step({},.043)
 assert(deckel.rotation.y<-.42&&deckel.rotation.y> -1.74)
 p.step({},.055);nah(deckel.rotation.y,-2.14)
}
{
 const p=probe('intervention')
 p.step(feuer)
 const schuss=p.w.pulses.at(-1),q=teil(p,'Patrone am Verschluss')
 p.step({},schuss.rate*.47)
 assert(q.visible&&q.position.y>20)
 const z=q.position.z
 p.step({},schuss.rate*.12)
 assert(q.visible&&q.position.z<z-38)
 p.step({},schuss.rate*.11);assert(!q.visible)
}
{
 const p=probe('billard',120,{optic:'holo'})
 p.step(feuer);p.step({},.92)
 if(!p.w.reload)p.step({reload:true})
 const r=p.w.reload,bei=t=>p.phase(r,t/r.duration)
 const boden=teil(p,'Granatboden'),neu=teil(p,'Granate')
 bei(.068);assert(teil(p,'Laufvorschub').position.z< -38)
 nah(teil(p,'Kippachse').rotation.x,0)
 bei(.303);assert(boden.visible&&boden.position.z> -42)
 bei(.319);assert(!boden.visible)
 bei(.88);assert(neu.visible)
 griff('L',neu,-22,-21,19)
 p.phase(r,1.02)
 assert(boden.visible&&!neu.visible)
 assert.equal(p.cases().length,1)
}
{
 const p=probe('hornisse')
 for(const pitch of [-.5,0,.5]){
  p.s.drohne136={zeit:.3,yaw:-1.57,pitch}
  p.step({})
  let j=0
  p.b.traverseVisible(q=>{
   if(q.name!=='Steuerknüppel')return
   const daumen=hand(j++?'R':'L').getObjectByName('Daumenkuppe')
   const mitte=q.worldToLocal(daumen.localToWorld(new V(-2,2,-22)))
   assert(mitte.distanceTo(new V(0,0,23))<10,'Daumen verliert Knüppel')
  })
  assert.equal(j,2)
 }
 delete p.s.drohne136
 p.step(feuer)
 p.step({},.051)
 assert(Math.abs(teil(p,'Startklinke').rotation.z)>1)
 assert(teil(p,'Hornisse').position.y<65)
}
console.log('Werkstatt 4.2 · acht Inspektionen, Rücklauf, Handkontakt und Mechanik geprüft')
