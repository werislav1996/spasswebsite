// A08, A10, A11 · echte Kontrollpunkte und Weltzeitschritte.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {injure,ai,fly} from '../combat.js'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import {koerper} from '../impact-pose.js'
import {igniteTarget} from '../wirkung.js'
import {allEditions} from '../extras.js'
import {impact} from '../environment.js'
import {take} from '../beute.js'
import {face,add,vec} from '../space.js'
import {nachbesetzen} from '../training.js'
import {enemies} from '../combat.js'

const dt=1/120,nop=()=>{}
const load=s=>s.sw?lesen(JSON.stringify(s)):restore(JSON.stringify(s),s.op)
function person(op='tower'){
 const s=newGame(false,op),e=s.enemies[1]
 s.t=5
 return {s,e}
}
function hit(s,e,zone,id='eagle',n=9){
 injure(s,e,n,koerper(e,s.t)[zone],id,nop,{owner:'player',direct:true,contact:{zone,grade:1}})
}
function zeit(s,n,emit=nop){
 for(let j=0;j<n;j++){s.t+=dt;fly(s,dt,emit);ai(s,dt,emit)}
}
function brand(s,e){
 const p=koerper(e,s.t)
 igniteTarget(s,e,{id:'rifle',load:'fire',serial:0},p.chest,nop,p.chest)
}
{
 const {s,e}=person()
 Object.assign(e,{x:16,z:21,yaw:0})
 hit(s,e,'legL','pistol',11)
 const vorher=e.impact.damage.legL
 brand(s,e)
 const pause=structuredClone(e.burn)
 s.mode='paused'
 for(let n=0;n<120;n++)step(s,{},dt,nop)
 assert.deepEqual(e.burn,pause);s.mode='play'
 const shot=[]
 const emit=a=>{if(a.type==='hostile'&&a.attacker===e.id)shot.push(s.t)}
 zeit(s,55,emit)
 assert.equal(e.impact.posture,'roll');assert.equal(e.burn.anchor,'chest')
 const q=load(s);assert(q)
 zeit(s,94,emit);zeit(q,94,emit)
 for(const target of [e,q.enemies[1]]){
  assert.equal(target.impact.posture,'stand');assert.equal(target.impact.damage.legL,vorher)
  assert(!target.burn&&target.glow&&target.hp>0)
 }
 assert.equal(e.hp,q.enemies[1].hp);assert(!shot.length)
}
{
 const {s,e}=person()
 e.hp=1;brand(s,e);zeit(s,37)
 assert(!e.hp&&e.glow&&!e.burn)
 const kills=s.stats.kills
 const q=load(s);assert(q);zeit(q,230)
 assert(q.enemies[1].glow.bisFlamme>q.t)
 zeit(q,615)
 assert.equal(q.stats.kills,kills);assert(q.enemies[1].glow.until<q.t)
}
console.log('A08 · Pausierter Brand, Laden in der Löschrolle, bleibendes Hinken und einmaliges Ausglimmen bestanden.')
{
 const {s,e}=person()
 hit(s,e,'armR');hit(s,e,'legL');brand(s,e)
 const b=allEditions.tower.breakables.find(q=>q.damageId==='tisch-20')
 impact(s,{body:b,at:b},{id:'rifle'},nop)
 const q=load(s);assert(q&&q.damage['tisch-20'])
 assert.deepEqual(q.enemies[1].impact,e.impact);assert(q.enemies[1].burn)
 assert(q.enemies[1].impact.pistol&&q.enemies[1].impact.hand===-1)
 for(const mutate of [e=>e.impact.hand=3,e=>e.impact.hand=1,e=>e.impact.damage.armL=-1,
  e=>e.impact.posture='stand',e=>e.impact.missing.head=true,e=>e.impact.last.point.x=Infinity,
  e=>e.impact.mag=44,e=>e.impact.clock=null,e=>e.burn.anchor='X',
  e=>e.sideDrop=structuredClone(e.drop),e=>e.rearm={from:e.id,gun:e.drop.gun}]){
  const copy=structuredClone(q);mutate(copy.enemies[1]);assert.equal(load(copy),null,String(mutate))
 }
 // Ein Kollege kann die abgelegte MP weitertragen, obwohl der Besitzer
 // inzwischen seine Pistole führt. Die Prüfung muss die Herkunft behalten.
 const getragen=structuredClone(q),kollege=getragen.enemies[4],alt=getragen.enemies[1]
 hit(getragen,kollege,'chest','bar',8)
 assert(kollege.disarmed&&kollege.drop)
 kollege.rearm={from:alt.id,gun:alt.drop.gun};kollege.ammo=alt.drop.gun.mag;alt.drop=null
 assert(load(getragen))
 const first=e.drop
 hit(s,e,'armL')
 assert(e.sideDrop&&e.drop===first&&!e.impact.pistol)
 const clone=load(s);assert(clone)
 clone.enemies[1].sideDrop.dropId=clone.enemies[1].drop.dropId
 assert(!load(clone))
 const gun=s.w.slots[0]
 gun.reserve=0
 const before=gun.mag
 take(s,'loot',-2,e.sideDrop,nop)
 assert.equal(gun.mag+gun.reserve,before+12)
 assert(!e.sideDrop&&first===e.drop)
 const next=load(s);assert(next)
 const copy=next.enemies[1]
 assert(!copy.sideDrop&&!copy.impact.pistol&&copy.impact.spent)
 take(next,'loot',-2,copy,nop)
 assert.equal(next.w.slots[0].reserve,gun.reserve)
}
{
 for(const old of [null,false,true,{limb:'leg',side:-1},{limb:'arm',side:1}]){
  const {s,e}=person()
  Object.assign(e,{hp:0,state:'dead',dead:s.t,sever:old})
  const q=load(s);assert(q)
  const actor=q.enemies[1]
  if(old&&typeof old==='object')assert(actor.impact.missing[old.side===1?'armR':'legL'])
  else assert(!actor.impact)
  assert(!actor.parts)
  assert(load(q))
 }
 const {s,e}=person()
 e.sever={limb:'arm',side:0};assert(!load(s))
}
{
 const s=newGame('combat'),e=s.enemies[1]
 s.t=2;hit(s,e,'armR','m82',228)
 assert(e.parts&&e.drop)
 s.t=11
 for(const q of s.enemies)if(q.hp){q.state='patrol';q.wind=q.reload=0}
 nachbesetzen(s,enemies)
 const next=s.enemies[1]
 assert(next!==e&&next.generation===1&&next.hp===85&&!next.impact&&!next.parts&&!next.drop&&!next.sideDrop)
 s.projectiles.push({item:'grenade',owner:'player',born:s.t-2.2,bounces:2,
  x:next.x,y:next.y+.12,z:next.z,vx:0,vy:0,vz:0})
 fly(s,dt,nop)
 assert.equal(next.hp,85);assert(!next.impact)
}
{
 const {s}=person('depot')
 for(const e of s.enemies){
  injure(s,e,200,koerper(e,s.t).abdomen,'rocket',nop,{owner:'player',environment:true,explosive:true,druck:155,
   impuls:1,source:s.p,exposure:{head:160,legL:155,legR:147,armL:145,armR:166}})
 }
 zeit(s,5)
 const size=JSON.stringify(s).length
 assert(size<520000&&load(s));assert.equal(restore(' '.repeat(520001),'depot'),null)
 console.log('A10 · Depot mit '+s.enemies.length+' Wachen und laufender Physik, '+size+' von 520000 Zeichen.')
}
{
 const s=newGame(false,'swiss04'),e=s.enemies.find(q=>q.sw.herkunft==='Bibliothek'),events=[]
 s.difficulty='normal'
 const q=add(e,vec(e.yaw),1.55)
 Object.assign(s.p,q);s.p.yaw=face(s.p,e);s.w.aim=1
 Object.assign(e,{visible:true,suspicion:.4})
 hit(s,e,'legL','eagle',48)
 e.push=0
 zeit(s,195,q=>events.push(q))
 assert(e.resigned&&e.disarmed&&!e.impact.pistol)
 assert(!events.some(q=>q.type==='hostile'&&q.attacker===e.id))
 assert(load(s))
 const balance=[e.hp,s.energy,s.stats.kills]
 hit(s,e,'head','m82',228)
 assert.deepEqual([e.hp,s.energy,s.stats.kills],balance)
}
console.log('A10/A11 · Alte Schnitte, Depotgrenze, Mehrfachverletzung, Dropbesitz, Generation, ungültige Stände und Vorrang der Aufgabe in swiss04 bestanden.')
