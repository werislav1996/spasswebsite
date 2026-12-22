// A01–A05 · Standard-HP und Ausrüstung des Hofs, echte Schüsse über step.
// Nur die separaten Material-, Geometrie- und Besitzproben injizieren Kontakte.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {makeGun,current} from '../weapons.js'
import {setRounds} from '../munition.js'
import {koerper,haende,glieder} from '../impact-pose.js'
import {eyes,face,dist,vec,add,clear,len} from '../space.js'
import {aimHit,injure,fireBack} from '../combat.js'
import {heldDuty,emptyHanded,serviceGun} from '../dienst.js'

const dt=1/120,nop=()=>{}
function hof(id='pistol',slot=1,load){
 const s=newGame('combat'),e=s.enemies[slot],events=[],emit=a=>events.push({...a,t:s.t})
 s.t=2;s.trainingDamage=false;s.energy=0
 for(const q of s.enemies)if(q!==e)q.stun=90
 Object.assign(s.p,{x:18,y:0,z:58,yaw:0,pitch:0})
 Object.assign(e,{x:18,y:0,z:51,yaw:Math.PI,stun:s.t+.1})
 if(id!=='pistol'){s.w.slots[1]=makeGun(id);s.w.slot=1}
 const gun=current(s.w)
 if(load){setRounds(gun,Array(gun.mag).fill(load));gun.selected=load}
 function fire(k){
  const p=koerper(e,s.t)[k],before=s.stats.shots
  s.p.yaw=face(s.p,p);s.p.pitch=Math.atan2(p.y-eyes(s.p).y,dist(s.p,p))
  step(s,{fire:true,pressed:true},dt,emit)
  assert.equal(s.stats.shots,before+1,id)
 }
 function run(n){for(let i=0;i<n;i++)step(s,{},dt,emit)}
 const gegen=()=>events.filter(q=>q.type==='hostile'&&q.attacker===e.id)
 return {s,e,gun,events,emit,run,fire,gegen}
}
function zuBoden(z='legR',slot=1){
 const a=hof('pistol',slot),{s,e,fire,run,gun}=a,mag=gun.mag
 assert.equal(e.hp,85)
 fire(z);assert.equal(e.hp,48);assert.equal(e.impact.damage[z],55)
 assert(e.impact.flinchUntil>s.t&&e.limpSide===(z==='legR'?1:-1))
 run(34);fire(z);assert.equal(e.hp,11);assert.equal(mag-gun.mag,2)
 assert.equal(e.impact.damage[z],110);assert.equal(e.impact.posture,'fall');assert(!e.ko)
 assert.equal(s.stats.hits,2);assert.equal(s.stats.kills,0)
 return a
}
{
 const {e,fire,run}=hof()
 fire('legL');run(34);fire('legR')
 assert.deepEqual(e.impact.damage,{armL:0,armR:0,legL:55,legR:55});assert.equal(e.impact.posture,'stand')
}
{
 const {s,e,run,gegen,events}=zuBoden()
 const t=s.t
 assert.equal(e.drop.gun.id,'mp');assert(!emptyHanded(e));assert.equal(serviceGun(e,s),'pistol')
 assert.deepEqual([e.impact.mag,e.impact.reserve],[6,6])
 run(95);assert.equal(gegen().length,0);assert.equal(e.impact.posture,'ground')
 assert(eyes(e).y<.5)
 const gaze=add(e,vec(e.yaw),2)
 assert(!aimHit(s,{...gaze,y:1.19},vec(e.yaw+Math.PI),4).victim)
 const head=koerper(e,s.t).head
 const hit=aimHit(s,{...head,y:head.y+1},{x:0,y:-1,z:0},1)
 assert.equal(hit.victim,e);assert.equal(hit.contact.zone,'head')
 run(1850)
 assert(gegen().length>=7&&gegen().length<=12)
 assert(gegen().every(q=>q.id==='pistol'&&q.pos.y<.6));assert(gegen()[0].t-t>1)
 assert(gegen()[6].t-gegen()[5].t>1.9);assert.equal(e.impact.reserve,0)
 assert.equal(events.filter(q=>q.type==='sound'&&q.name==='enemyReload').length,1)
}
{
 const {s,e,run,gegen}=zuBoden('legL')
 run(74);Object.assign(s.p,{x:18,z:75});Object.assign(e,{x:18,z:69.56,yaw:Math.PI,push:0})
 assert(!clear(s,eyes(e),eyes(s.p),0))
 run(300);assert.equal(gegen().length,0);assert(dist(e,{x:18,z:69.56})<1.01)
}
{
 // Die Oberkante der Hofkiste liegt genau zwischen Sicht- und
 // Schusslinie. Das Ziel bleibt sichtbar, trotzdem löst sich kein Schuss.
 const {s,e,run,gegen}=zuBoden()
 run(100);Object.assign(s.p,{z:75});Object.assign(e,{x:18,z:66.19,push:0,yaw:Math.PI})
 run(205)
 const q=koerper(e,s.t)
 assert(e.visible&&clear(s,q.eye,eyes(s.p),0));assert(!clear(s,q.muzzle,eyes(s.p),0))
 assert.equal(gegen().length,0)
}
{
 const {e,run,gegen}=zuBoden('legR',0)
 assert(!e.drop&&!e.impact.sidearm&&e.impact.own)
 run(200);assert(gegen().length)
}
console.log('A01/A03 · Korrex 85 → 48 → 11, Seiten, Deckung, niedrige Sicht, Mündung, erste sechs und zweites Magazin bestanden.')

// Um alle Seiten unabhängig von einer Verdeckung durch den Rumpf zu prüfen,
// fällt jeder Prüfstrahl von der Oberfläche der zugehörigen Aussenseite ein.
for(const yaw of [0,.68,2.1,Math.PI])for(const k of ['armL','armR'])for(const winkel of [0,Math.PI,Math.PI/2]){
 const {s,e}=hof();e.yaw=yaw
 const p=koerper(e,s.t),a=yaw+winkel*(k==='armR'?1:-1)
 const start=add(p[k],vec(a),.91),hit=aimHit(s,start,vec(a+Math.PI),2)
 assert.equal(hit.contact?.zone,k,JSON.stringify([yaw,k,winkel,hit.contact]))
}
for(const k of ['armR','armL']){
 const {s,e,emit,run,gegen}=hof(),p=koerper(e,s.t)
 const strike=z=>injure(s,e,19,koerper(e,s.t)[z],'eagle',emit,{owner:'player',direct:true,contact:{zone:z,grade:1}})
 strike(k)
 const first=e.drop,w=e.impact
 assert.equal(w.damage[k],105);assert(!w.missing[k]);assert(len(p.handR,first)<.001)
 assert.equal(w.hand,k==='armR'?-1:1);assert.equal(haende(e),1);assert(!emptyHanded(e))
 assert.equal(heldDuty(e,s).id,'pistol')
 run(1750);assert.equal(gegen().length,6)
 assert.equal(w.mag,0);assert.equal(w.reserve,6)
 strike(k==='armR'?'armL':'armR')
 assert.equal(haende(e),0);assert.equal(e.drop,first);assert(e.sideDrop)
 assert.notEqual(e.sideDrop.dropId,first.dropId)
 fireBack(s,e,eyes(e),eyes(s.p),false,emit,heldDuty(e,s))
 run(360);assert.equal(gegen().length,6);assert(!e.rearm&&!e.fetch&&!e.wind)
}
console.log('A02 · Beide Arme aus drei Richtungen, Waffenhand, sechs Schüsse mit einer Hand und zwei eindeutige Drops bestanden.')

for(const k of glieder){
 const {s,e,fire,events}=hof('m82')
 fire(k)
 assert.equal(e.hp,0);assert(e.impact.missing[k]&&e.parts[k],k+' '+JSON.stringify(e.impact))
 assert.equal(e.impact.damage[k],180);assert.equal(events.filter(a=>a.type==='kill').length,1)
 assert.equal(e.impact.last.zone,k);assert.equal(e.impact.last.generation,0)
 assert.equal(s.stats.hits,1)
}
for(const [id,stress,cut] of [['rifle',135,true],['fern',135,true],['eagle',105,false],['mp',50,false]]){
 const {e,fire}=hof(id)
 fire('armR')
 assert.equal(e.impact.damage.armR,stress,id);assert.equal(!!e.impact.missing.armR,cut)
}
{
 const {s,e,fire}=hof('pump')
 s.p.z=68.5
 fire('armR')
 assert(e.impact.shot&&e.impact.last.id==='pump')
 assert(!Object.keys(e.impact.missing).length)
}
for(const [id,load,headBreak] of [['pistol','normal',false],['m82','normal',true],['rifle','normal',true],['m82','explosive',true]]){
 const {s,e,fire,events,run}=hof(id,1,load)
 fire('head');run(3)
 assert.equal(e.hp,0,id);assert.equal(!!e.impact.missing.head,headBreak)
 assert.equal(events.filter(a=>a.type==='blood'&&a.headBreak).length,Number(headBreak))
 const stats=structuredClone(s.stats),energy=s.energy
 injure(s,e,400,eyes(e),'m82',nop,{direct:true,owner:'player'})
 assert.equal(s.energy,energy);assert.deepEqual(s.stats,stats)
}
{
 const {s,e,emit}=hof()
 injure(s,e,12,koerper(e,s.t).head,'m82',emit,{owner:'player',direct:true})
 assert(e.hp>0&&!e.helmetOff&&!e.impact.missing.head)
 injure(s,e,99,koerper(e,s.t).head,'pistol',emit,{thermal:true,environment:true})
 assert(!e.impact.missing.head)
}
{
 const {s,e,emit}=hof()
 injure(s,e,5,koerper(e,s.t).armL,'m82',emit,{direct:true,contact:{zone:'armL',grade:.11}})
 assert(!e.impact.missing.armL)
 const x=koerper(e,s.t).armR
 injure(s,e,5,koerper(e,s.t).armR,'m82',emit,{direct:true,contact:{zone:'armR',grade:1}})
 assert(e.hp>0&&e.impact.missing.armR&&e.impact.hand===-1)
 assert(!aimHit(s,{...x,y:x.y+.41},{x:0,y:-1,z:0},.58).victim)
}
console.log('A04/A05 · M82 an allen vier Gliedmassen, Streifer, schwere und leichte Profile, Helm, Brand und Explosivtreffer bestanden.')
