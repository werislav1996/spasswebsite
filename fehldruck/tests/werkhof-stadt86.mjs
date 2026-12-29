// Die Eingabe auf der Leiter benutzt denselben Fokus, die Sperre am
// Ausstieg und die Spieluhr wie die vier bestehenden Versorgungsschächte.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {werkhofStart} from '../werkhof.js'
import {werkhof,hofBoden} from '../werkhof-plan.js'
import {leitern86,viertel86,bahnhof86,steg86} from '../werkhof-stadt86.js'
import {impact} from '../environment.js'
import {move,stand,obstacle} from '../space.js'

const s=werkhofStart(newGame(),71),töne=[]
const emit=e=>{if(e.type==='sound')töne.push(e.name)}
const nah=(a,b)=>assert(Math.abs(a-b)<.001,a+' ≠ '+b)
function hin(x,y,z){
 assert(stand(s,x,y,z),[x,y,z].join(','))
 Object.assign(s.p,{x,y,z,ground:true,vy:0})
}
function laufen(x,y,z){
 const p=s.p,n=Math.max(1,Math.ceil(Math.hypot(x-p.x,z-p.z)*6))
 const dx=(x-p.x)/n,dz=(z-p.z)/n
 for(let i=0;i<n;i++)move(s,p,dx,dz)
 nah(p.x,x);nah(p.y,y);nah(p.z,z)
}
function klettern(x,y,z){
 assert.equal(focus(s)?.key,'schacht85')
 step(s,{use:true},1/60,emit)
 assert(s.hof.fahrt84)
 for(let i=0;i<300&&s.hof.fahrt84;i++)step(s,{},1/60,emit)
 step(s,{},1/60,emit)
 assert(!s.hof.fahrt84&&s.p.ground)
 nah(s.p.y,y);nah(s.p.x,x);nah(s.p.z,z)
}
for(const q of leitern86){
 // Mehr als 30 Sekunden Gesamtzeit, aber keine parallele Angriffswelle.
 s.hof.bis=s.hof.zeit+30
 hin(q.x,q.unten,q.z)
 klettern(q.oben,q.y,q.z)
 klettern(q.x,q.unten,q.z)
}
assert.equal(töne.filter(k=>k==='hofStiege86').length,2*leitern86.length)
for(const {x,z,etagen,art} of viertel86){
 hin(x-7.14,0,z);laufen(x+7.14,0,z)
 nah(hofBoden(x,z,4*etagen),4*etagen)
 if(art==='buero')assert.equal(etagen,3)
}
hin(-89,5.26,-49);laufen(-89,4,-57)
hin(-101,4,-76);laufen(-101,3.68,-72);laufen(-101,4,-76)
hin(-5,4,68);laufen(6,4,68);laufen(6,4,73)
hin(-92.4,0,29);laufen(-92.4,0,24)
const {x,z}=bahnhof86
hin(x,0,z);klettern(x,-3.2,z)
const route=[[-91,-80],[-91,-65],[-40,-65],[-40,-19],[-14,-19],[-14,2],[-40,2]]
for(const [x,z] of [...route,...route.reverse(),[-101,-80]])laufen(x,-3.2,z)
klettern(x,0,z)
const bruch=werkhof.bruch.filter(b=>b.damageId.startsWith('hof-stadt-'))
assert.equal(bruch.filter(b=>b.steg86).length,steg86.length)
assert.equal(bruch.filter(b=>b.saeule86).length,2)
for(const b of bruch){
 assert(obstacle(s,b),b.damageId)
 impact(s,{body:b,at:{x:b.x,y:b.y,z:b.z}},{id:'grenade',staerke:9},emit)
 assert(!obstacle(s,b),b.damageId)
 if(b.steg86)assert(hofBoden(b.x,b.z,4,s.damage,s.hof)<4,b.damageId)
}
console.log('8.6e · 9 Leitern, Bahnhofsschacht, Bunker, Dachwege, Kiosk und '+bruch.length+' zerstörbare Bauteile geprüft')
