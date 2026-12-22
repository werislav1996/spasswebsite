// Kontakte gehen durch die Simulation. Ein sichtbarer Helm ist kein Visier.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {fly,injure,shot} from '../combat.js'
import {tase} from '../dienst-technik.js'
import {igniteTarget} from '../wirkung.js'
import {trefferImpuls} from '../trefferklang.js'
import {eyes,vec} from '../space.js'
import {launchSalvo} from '../flugbahn.js'

function fixture(id=0,practice=false){
 const s=newGame(practice),e=s.enemies[id],events=[],emit=a=>events.push(a)
 s.t=8;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=e.group
 Object.assign(s.p,{x:17,y:0,z:63,yaw:0,pitch:0})
 Object.assign(e,{x:17,y:0,z:55,hp:200,yaw:Math.PI,visible:true,onCall:false})
 const at=(x=0,y=1.13)=>({x:e.x+x,y,z:e.z})
 const hit=(pos=at(),amount=16,o={})=>injure(s,e,amount,pos,'pistol',emit,{direct:true,serial:77,...o})
 const sounds=name=>events.filter(a=>a.type==='sound'&&a.name===name)
 return {s,e,events,emit,hit,at,sounds}
}
for(const [x,y,zone] of [[0,1,'torso'],[.26,1.31,'shoulder'],[-.27,1,'arm'],[0,.55,'leg'],[0,1.55,'head']]){
 const {s,e,hit,at,sounds}=fixture()
 e.helmet=true
 hit(at(x,y))
 const [event]=sounds('flesh'),d=event.detail
 assert.equal(d.zone,zone);assert.equal(d.serial,77);assert.equal(d.weight,e.impactWeight)
 assert.equal(d.distance,Math.hypot(x,s.p.eye-y,8));assert.equal(d.through,1)
 assert.deepEqual(event.pos,at(x,y));assert.equal(sounds('metal').length,0)
 assert.equal(trefferImpuls(e).start,s.t)
}
for(const hard of [false,true]){
 const {e,hit,sounds}=fixture(8)
 hit(undefined,16,{hard})
 const d=sounds('gearHit')[0].detail
 assert.equal(d.material,'plate');assert.equal(d.broken,false)
 assert(Math.abs(d.through-(hard?.75:.31))<1e-8)
 assert(Math.abs((200-e.hp)-16*d.through)<1e-8)
 e.vest=2
 hit();hit()
 assert.equal(sounds('gearHit').length,2)
 assert(sounds('gearHit')[1].detail.broken)
 assert.equal(sounds('gearHit')[1].detail.through,.875)
 assert.equal(sounds('flesh').length,1);assert.equal(sounds('metal').length,0)
}
{
 const {e,hit,sounds}=fixture(0,'combat')
 e.slot=8;e.vest=23
 hit()
 assert.equal(sounds('gearHit').length,0)
 assert.equal(sounds('flesh').length,1);assert.equal(e.vest,23)
}
{
 const {s,e,hit,at,sounds}=fixture()
 e.shield=[1,1];hit()
 assert.equal(e.hp,200);assert.equal(sounds('flesh').length,0)
 const d=sounds('gearHit')[0].detail
 assert.equal(d.through,0);assert.equal(d.material,'shield')
 e.shield=null;s.duel=true;e.visor=1
 hit(at(0,1.65));hit(at(0,1.65))
 const visor=sounds('gearHit')[1].detail
 assert.equal(visor.material,'visor');assert.equal(visor.through,.165)
 assert.equal(sounds('flesh').length,1);assert.equal(sounds('metal').length,0)
}
{
 const {e,hit,at,sounds}=fixture(16)
 e.vest=0;hit(at(-.27));hit(at(-.27))
 assert(e.beltBroken);assert.equal(sounds('gearHit').length,1)
 assert.equal(sounds('gearHit')[0].detail.material,'belt')
 assert.equal(sounds('metal').length,0)
}
for(const kind of ['taser','friedlich','ko']){
 const {s,e,hit,at,sounds,emit}=fixture()
 if(kind==='taser')tase(s,e,at(),eyes(s.p),emit,injure)
 else{s.rules=[kind];hit(at(),300,{ko:kind==='ko'})}
 assert(e.ko);assert.equal(sounds('shortCircuit').length,Number(kind==='taser'))
 assert.equal(sounds('punch').length,1);assert.equal(sounds('flesh').length,0)
}
{
 const {s,e,hit,at,sounds,emit}=fixture(8)
 for(let i=0;i<5;i++){
  const serial=i+1
  igniteTarget(s,e,{id:'flamer',serial},s.p,emit,at())
  hit(at(),i===4?300:5,{thermal:true,serial,environment:i>1})
  assert.equal(trefferImpuls(e).thermal,true)
  assert(Math.abs(trefferImpuls(e).start-(i<4?8:8.4))<1e-8)
  s.t+=.1
 }
 assert.equal(e.hp,0);assert.equal(sounds('igniteBody').length,1)
 for(const name of ['flesh','metal','gearHit','punch'])assert.equal(sounds(name).length,0)
}
const pump={id:'pump',damage:5,pellets:6,spread:0,range:20,seed:44,yaw:0,pitch:-.07}
{
 const {s,e,emit,sounds}=fixture()
 for(const serial of [3,4])shot(s,{...pump,origin:eyes(s.p),serial},emit)
 assert.equal(sounds('flesh').length,2);assert.equal(e.hp,140)
 assert.deepEqual(sounds('flesh').map(v=>v.detail.pellets),[6,6])
 assert.deepEqual(sounds('flesh').map(v=>v.detail.serial),[3,4])
}
// Verschiedene Sehnen durch denselben Zylinder. Das letzte Korn sitzt erst
// mehrere Teilschritte nach dem ersten. Ein zweites Ziel bleibt unabhängig.
{
 const {s,e,emit,sounds}=fixture()
 Object.assign(s.enemies[1],{x:18.2,y:0,z:55,hp:200,yaw:Math.PI})
 for(const serial of [1,2]){
  launchSalvo(s,{...pump,origin:eyes(s.p),serial},[0,.023,.034,.15].map(x=>vec(x,-.07)))
  for(let i=0;i<305;i++){fly(s,.0002,emit);s.t+=.0002}
  assert.equal(sounds('flesh').length,(serial-1)*2)
  for(let i=0;i<65;i++){fly(s,.0002,emit);s.t+=.0002}
  const hits=sounds('flesh').filter(v=>v.detail.serial===serial)
  assert.deepEqual(hits.map(v=>v.detail.target),[0,1])
  const update=sounds('hitWeight').filter(v=>v.detail.serial===serial).at(-1)
  assert.equal(update.detail.token,hits[0].detail.token)
  assert.equal(update.detail.pellets,3);assert(trefferImpuls(e).start<trefferImpuls(e).time)
 }
 assert.equal(e.hp,170);assert.equal(s.enemies[1].hp,190)
}
// Erst das zweite Korn verbraucht den Rest der Platte. Der kurze Bruch
// gehört an diesen Kontakt und darf beim dritten Korn nicht wiederkehren.
{
 const {s,e,emit,sounds}=fixture()
 e.slot=8;e.vest=5
 // Unter der vorgelagerten Stützhand drei getrennte Bahnen auf die Platte.
 launchSalvo(s,{...pump,origin:eyes(s.p),serial:8},[0,.018,.026].map(x=>vec(x,-.09)))
 for(let i=0;i<720;i++){fly(s,.0001,emit);s.t+=.0001}
 const hits=sounds('gearHit'),updates=sounds('hitWeight')
 assert.equal(hits.length,1);assert.equal(hits[0].detail.broken,false)
 assert.equal(updates.length,2);assert(updates[0].detail.broken);assert(!updates[1].detail.broken)
 assert(hits[0].pos.x<updates[0].pos.x&&updates[0].pos.x<updates[1].pos.x)
 assert.equal(updates[1].detail.through,10/15)
 assert.equal(sounds('flesh').length,0);assert.equal(e.hp,190)
}
console.log('Trefferklang · Körperzonen, Schutz, Üben, K. o., Nachbrand und Schrot im Sofort- und Fokusflug bestanden.')
