// Vierdruck am Rollenhof. Echte Pfeiler, Sichtprüfung, Bedienung und
// Trefferberechnung. Nur die Bewegung der beiden Wachen ist vorgegeben.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {fly,shot,enemies} from '../combat.js'
import {nachbesetzen} from '../training.js'
import {makeGun,muzzle,muzzleBlocked,updateWeapons} from '../weapons.js'
import {eyes,vec,wall,stand} from '../space.js'
import {bestätigt} from '../schwer.js'
import {validProjectiles} from '../flugbahn.js'
import {restore} from '../save.js'
const dt=1/120
const nah=(x,y,eps=1e-7)=>assert(Math.abs(x-y)<=eps,x+' ≠ '+y)
function hof(art=false){
 const s=newGame(art),{w}=s,[a,b]=s.enemies,events=[]
 s.plus=true;s.startSide='pistol';s.startGuns=['quad','pump']
 w.slots=[s.startSide,...s.startGuns].map(makeGun);w.slot=1;w.aim=1
 const g=w.slots[1]
 s.t=10;s.flags.shot=s.flags.call=true;s.vanAt=0
 Object.assign(s.p,{x:17,y:0,z:75,yaw:0,pitch:0})
 Object.assign(a,{x:17,y:0,z:50})
 Object.assign(b,{x:11,y:0,z:54})
 const emit=a=>events.push(a)
 function tick(n=1,i={}){
  for(let j=0;j<n;j++){
   s.t+=dt
   updateWeapons(s,{aim:true,...i},dt,x=>x.type==='shot'?shot(s,x,emit):emit(x))
   fly(s,dt,emit)
   assert(validProjectiles(s))
  }
 }
 const abzug=()=>tick(1,{pressed:true,fire:true})
 function start(){
  tick(1,{alt:true});tick(72);assert(bestätigt(w));abzug()
  const q=s.projectiles[0]
  assert.deepEqual(q.target,{id:a.id,generation:0})
  return q
 }
 return {s,w,g,a,b,events,tick,abzug,start}
}
const ton=events=>events.filter(e=>e.type==='sound'&&e.name==='quadLock').length
const v=q=>[q.vx,q.vy,q.vz]
const rauch=s=>s.clouds.push({x:17,y:1.2,z:56,until:s.t+4})
// Die erste Betätigung ist zu früh. Auch ein dauerhaft gehaltener Abzug
// löst weder bei Bestätigung noch beim Kreuzen der beiden Wachen aus.
{
 const {w,g,s,a,b,tick,events,abzug}=hof()
 b.x=18.3
 tick(1,{alt:true});assert(g.seek)
 tick(1,{pressed:true,fire:true});assert.equal(w.lockOn.id,a.id)
 for(let i=1;i<=70;i++){
  a.x=17+i*.016;b.x=18.3-i*.023
  tick(1,{fire:true});assert.equal(w.lockOn.id,a.id)
 }
 assert(!bestätigt(w));assert.equal(ton(events),0)
 tick(1,{fire:true});assert(bestätigt(w))
 tick(30,{fire:true})
 assert.equal(ton(events),1);assert.equal(g.mag,4);assert.equal(s.stats.shots,0)
 tick();abzug()
 assert.equal(s.stats.shots,1);assert.equal(g.mag,3)
 assert.equal(s.projectiles[0].target.id,a.id)
 tick(1,{fire:true});assert.equal(s.stats.shots,1)
}
// Kurzer Sichtausfall blockiert den Abzug sofort. Erst eine vollständig
// abgelaufene Erfassung nach längerem Rauch bestätigt das Ziel erneut.
{
 const {w,g,s,tick,abzug,events}=hof()
 tick(1,{alt:true});tick(72);rauch(s);abzug()
 assert(w.lockOn.blind>0&&!bestätigt(w));assert.equal(g.mag,4)
 tick(7);s.clouds=[];tick()
 assert(bestätigt(w));assert.equal(ton(events),1)
 rauch(s);tick(16);assert(!w.lockOn);abzug();assert.equal(g.mag,4)
 s.clouds=[];tick(71);assert(!bestätigt(w));tick();assert(bestätigt(w))
 assert.equal(ton(events),2)
 tick(1,{alt:true});assert(!w.lockOn&&!g.seek)
 rauch(s);abzug();assert.equal(g.mag,3);assert.equal(s.projectiles[0].target,null)
}
// Weg, Geschwindigkeit und 65 Grad je Flugsekunde mit seitlich versetztem
// Ziel. Die Rakete bleibt nach Wechsel in den freien Modus selbständig.
{
 const {s,a,tick,start,events}=hof(),q=start()
 a.x=18.9
 let gelenkt=false
 for(let i=0;i<100&&s.projectiles.length;i++){
  const vorher=v(q)
  tick(1,{alt:i===35})
  const danach=v(q)
  nah(Math.hypot(...danach),43)
  const dot=danach.reduce((r,n,j)=>r+n*vorher[j],0)/(43*43)
  assert(dot>=Math.cos(65*Math.PI/180*dt)-1e-8)
  if(q.vx>1)gelenkt=true
  assert.equal(q.target.id,a.id)
  if(i===35)assert(!s.w.slots[1].seek)
 }
 assert(gelenkt&&a.hp<85&&!s.projectiles.length)
 assert.equal(events.filter(e=>e.type==='boom'&&e.tube===0).length,1)
}
// 29 Takte verdeckt, gespeichert und fortgesetzt. Der 30. Takt löst
// die Bindung. Weder ein anderes Ziel noch freie Sicht biegen die Bahn.
{
 const {s,a,b,w,tick,start}=hof(),q=start()
 rauch(s);tick(29);nah(q.lost,29*dt);assert(q.target)
 const geladen=restore(JSON.stringify(s))
 assert(geladen&&!geladen.w.lockOn);assert.deepEqual(geladen.projectiles,s.projectiles)
 const letzte=v(q)
 tick();assert.equal(q.target,null);assert.equal(q.lost,0)
 geladen.t+=dt;fly(geladen,dt,()=>{});assert.deepEqual(geladen.projectiles,s.projectiles)
 s.clouds=[];a.x=19;b.x=16.95
 tick(4);assert.equal(w.lockOn.id,b.id);assert.equal(q.target,null);assert.deepEqual(v(q),letzte)
}
for(const tod of [true,false]){
 const {a,b,tick,start}=hof(),q=start(),letzte=v(q)
 if(tod){a.hp=0;a.state='dead'}else{a.generation=1;a.x=18.35}
 b.x=17
 tick(4);assert.equal(q.target,null);assert.deepEqual(v(q),letzte)
}
// Derselbe Slot wird durch das echte Hofmodul neu besetzt. Für den
// Grenzfall läuft die Wartefrist bereits beim nächsten Flugschritt ab.
{
 const {s,a,tick,start}=hof('combat'),q=start(),letzte=v(q)
 Object.assign(s.p,{x:18,z:75})
 for(const e of s.enemies)Object.assign(e,{hp:0,state:'dead',dead:s.t-5})
 nachbesetzen(s,enemies)
 const neu=s.enemies[a.id]
 assert.notEqual(neu,a);assert.equal(neu.id,a.id);assert.equal(neu.generation,1)
 tick();assert.equal(q.target,null);assert.deepEqual(v(q),letzte)
}
{
 const {g,tick,w,events,abzug}=hof()
 Object.assign(g,{mag:0,reserve:0,tubes:Array(4).fill(false),tube:0,seek:true})
 tick(90);abzug()
 assert(!w.lockOn&&!w.reload&&!ton(events)&&!events.some(e=>e.type==='shot'))
}
// Die Wache tritt hinter die Stütze. Trotz Sichtverlust endet der Flug
// an deren tatsächlicher Vorderkante und die Druckwelle wird abgeschirmt.
{
 const {s,a,tick,start,events}=hof()
 Object.assign(s.p,{x:19,z:60});Object.assign(a,{x:19,z:41})
 const stop=wall(s,eyes(s.p),vec(0),50)
 assert.equal(stop.body.kind,'pillar')
 const q=start();a.z=37;tick();assert(q.lost>0)
 tick(85)
 const knall=events.filter(e=>e.type==='boom')
 assert.equal(knall.length,1);nah(knall[0].pos.z,stop.at.z)
 assert.equal(a.hp,85);assert(!s.projectiles.length)
}
// Links und rechts derselben 49 cm starken Stütze. Die Visierachse
// bleibt frei, jeweils zwei Rohre liegen tatsächlich hinter der Kante.
for(const x of [18.73,19.27])for(let tube=0;tube<4;tube++){
 const {s,g,abzug,events}=hof()
 Object.assign(s.p,{x,z:40.2})
 assert(stand(s,x,0,s.p.z,.308,1.74))
 g.tubes=g.tubes.map((_,j)=>j>=tube);g.tube=tube;g.mag=4-tube
 const origin=muzzle(s),blockiert=(tube%2===1)===(x<19)
 nah(origin.x-x,tube%2?.046:-.046)
 nah(origin.y,tube<2?1.632:1.54)
 assert.equal(muzzleBlocked(s,'R'),blockiert)
 const vorher=[...g.tubes]
 abzug()
 if(blockiert){
  assert.deepEqual(g.tubes,vorher);assert.equal(g.mag,4-tube)
  assert.equal(s.stats.shots,0);assert(!s.projectiles.length)
 }else{
  const a=events.find(e=>e.type==='shot')
  assert.equal(a.tube,tube);assert.deepEqual(a.origin,origin)
  assert.equal(s.stats.shots,1);assert.equal(g.mag,3-tube);assert(!g.tubes[tube])
  assert.equal(s.projectiles[0].tube,tube);assert.deepEqual(s.projectiles[0].origin,origin)
 }
}
// Vier getrennte Abzugsimpulse und vier eindeutig zugeordnete Einschläge.
{
 const {s,g,tick,events,abzug}=hof()
 for(let k=0;k<4;k++){
  abzug();tick(33,{fire:true})
  assert.equal(g.mag,3-k);assert.equal(s.stats.shots,k+1)
  tick()
 }
 const abgaben=events.filter(q=>q.type==='shot')
 assert.deepEqual(abgaben.map(q=>q.tube),[0,1,2,3])
 assert.equal(new Set(abgaben.map(q=>q.serial)).size,4)
 assert.equal(new Set(abgaben.map(q=>JSON.stringify(q.origin))).size,4)
 assert(!g.tubes.some(Boolean)&&!s.w.lockOn)
 tick(100)
 assert.deepEqual(events.filter(e=>e.type==='boom').map(e=>e.tube),[0,1,2,3])
}
console.log('Vierdruck · Zielkreuzung, 600 ms Erfassung, Rauch und Sichtverlust, Fortsetzen, Kurvenflug, Deckung und beide Kanten aller vier Rohre geprüft.')
