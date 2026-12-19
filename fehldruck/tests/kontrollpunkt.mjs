// Node 22+ · Kampfsituationen und die Grenze zwischen zwei Simulationstakten.
import assert from 'node:assert/strict'
import {newGame,step,focus,itemPosition} from '../mission.js'
import {save,load,restore} from '../save.js'
import {active,ai,aimHit,injure,notice,push} from '../combat.js'
import {current,pickup} from '../weapons.js'
import {clear,dist,eyes,face,len,point,stand,vec} from '../space.js'
import {spots} from '../layout.js'

const storage=new Map(),dt=1/120,silent=()=>{}
Object.defineProperty(globalThis,'localStorage',{configurable:true,
 value:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null}})
function start(){
 const s=newGame()
 s.t=10;s.vanAt=0;s.flags.call=true;s.flags.shot=true
 Object.assign(s.p,{x:17,z:63,yaw:0,pitch:0})
 return s
}
function look(s,q){
 const p=s.p
 p.yaw=face(p,q);p.pitch=Math.atan2(q.y-eyes(p).y,dist(p,q))
}
function resume(s){
 assert.equal(save(s),true,'Kontrollpunkt abgelehnt')
 const next=load()
 assert(next&&next.checkpoint===s.checkpoint)
 return next
}
function use(s,key){
 assert.equal(focus(s)?.key,key,'Fokus vor dem Benutzen')
 step(s,{use:true},dt)
}

// A1 · Kurzer Wurf aus der Kabine ins Untergeschoss. Der Zünder läuft
// zwischen den Etagen weiter, die Wache unten bleibt im Explosionsradius.
{
 const s=newGame(false,'tower'),events=[]
 Object.assign(s,{t:7,stage:2,checkpoint:2})
 Object.assign(s.flags,{pass:true,current:true,index:true,reel:true})
 Object.assign(s.p,{x:29,y:5,z:2.05,yaw:0,pitch:-1.19})
 for(const e of s.enemies)e.stun=20
 const guard=s.enemies[6]
 Object.assign(guard,{x:29,y:5,z:3.28})
 const advance=(input={})=>step(s,input,dt,e=>{
  if(e.type==='boom')events.push({time:s.t,where:e.pos,lift:s.transit?.kind,height:s.p.y})
 })
 advance({aim:true,grenade:true})
 assert.equal(s.pose.id,'throw')
 for(let n=0;n<70&&s.pose;n++)advance()
 assert.equal(s.projectiles.length,1)
 const grenade=s.projectiles[0],born=grenade.born
 look(s,{x:29,y:6.23,z:.62})
 assert.equal(focus(s)?.key,'lift');advance({use:true})
 assert.equal(s.transit?.kind,'lift')
 const protection=s.p.armor
 for(let n=0;n<480&&s.transit;n++)advance()
 assert(s.flags.lift&&s.p.y===10)
 assert.equal(events.length,1)
 const event=events[0]
 assert(event.time-born>2.12&&event.time-born<=2.12+dt+1e-8)
 assert(event.lift==='lift'&&event.height>5&&event.height<10&&event.where.y<event.height)
 assert.equal(guard.hp,0);assert.equal(s.p.armor,protection)
 assert.equal(s.projectiles.length,0)
 for(let n=0;n<42;n++)advance()
 assert.equal(events.length,1)
}

// A2 · Der Spielstand wird im echten Callback gelesen. Kein zusätzlicher
// Takt darf nötig sein, um das gezündete Projektil zu entfernen.
{
 const s=start()
 Object.assign(s,{stage:5,checkpoint:5,mask:1,entryAt:2,proofAt:3,plateAt:4,stopAt:5,bossAt:6})
 Object.assign(s.flags,{entry:true,card:true,proof:true,plate:true,side:true,jam:true,stopped:true,swap:true,broken:true})
 Object.assign(s.p,{x:17,z:63})
 const boss=s.enemies.at(-1)
 Object.assign(boss,{x:17,y:0,z:55,hp:90,shield:null,stun:12})
 s.projectiles.push({item:'grenade',x:17,y:.071,z:56,born:s.t-2.12,bounces:2,vx:0,vy:0,vz:0})
 assert(restore(JSON.stringify(s)),'Ausgangspunkt für Kontrollpunkt 6')
 let loaded,explosions=0,writes=0
 const emit=e=>{
  if(e.type==='boom')explosions++
  if(e.type==='save'){writes++;loaded=resume(s)}
 }
 step(s,{},dt,emit)
 assert.equal(writes,1);assert.equal(loaded.checkpoint,6)
 assert(loaded.flags.bossDead&&!loaded.flags.crushed)
 assert.equal(loaded.projectiles.length,0)
 for(let i=0;i<24;i++)step(loaded,{},dt,emit)
 assert.equal(explosions,1);assert.equal(writes,1)

 // A3 · Dasselbe Ende der Flucht gilt bei Griff, Treffer und Geräusch.
 const e=loaded.enemies[2]
 Object.assign(e,{x:17,z:61.8,y:0,yaw:0})
 loaded.t=loaded.victoryAt+4.999
 assert(active(loaded,e));assert.equal(focus(loaded)?.key,'grip')
 assert.equal(aimHit(loaded,eyes(loaded.p),vec(0),2).victim,e)
 loaded.t=loaded.victoryAt+5
 assert(!active(loaded,e));assert.notEqual(focus(loaded)?.key,'grip')
 assert.equal(aimHit(loaded,eyes(loaded.p),vec(0),2).victim,null)
 const hp=e.hp
 push(loaded,silent);injure(loaded,e,100,eyes(e),'rifle',silent);notice(loaded,e,18)
 assert.equal(e.hp,hp);assert.equal(e.state,'flee')
}

// A4 · Aufnehmen am ersten Standort, wegtragen, ablegen, den Zustand
// laden und ausschliesslich am zweiten Standort wieder aufnehmen.
for(const key of ['chair','bottle','bottle2','ashtray']){
 let s=start()
 const level=key==='bottle'?0:5,target=point(spots[key])
 if(level){
  Object.assign(s,{stage:3,checkpoint:3,entryAt:2})
  Object.assign(s.flags,{entry:true,card:true})
 }
 for(const e of s.enemies)e.stun=20
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16,x=target.x+1.56*Math.sin(a),z=target.z+1.56*Math.cos(a)
  if(!stand(s,x,level,z))continue
  Object.assign(s.p,{x,y:level,z});look(s,target)
  if(focus(s)?.key===key)break
 }
 const first={...s.p}
 use(s,key);assert.equal(s.heldKey,key)
 for(let i=0;i<45;i++)step(s,{},dt)
 if(key==='chair')s.durability=2
 Object.assign(s.p,{x:17,y:0,z:63,yaw:0,pitch:0})
 assert(!focus(s));step(s,{use:true},dt)
 assert(!s.held&&s.placements[key])
 const at=itemPosition(s,key,spots[key])
 assert(len(target,at)>4&&stand(s,at.x,0,at.z))
 s=resume(s)
 const here={...s.p}
 Object.assign(s.p,first);assert.notEqual(focus(s)?.key,key)
 Object.assign(s.p,here);look(s,at);use(s,key)
 assert.equal(s.heldKey,key);assert(!s.placements[key])
 assert.equal(s.durability,key==='chair'?2:4)
}

// Der Papierstapel im Hof verbirgt die abgelegte Wache vor einem Zeugen.
// Niemand darf durch das Hindernis oder einen Boden hindurch versetzt werden.
{
 const s=start(),e=s.enemies[0],witness=s.enemies[1]
 Object.assign(e,{x:18,z:60.65,yaw:0})
 Object.assign(s.p,{x:18,z:61.94})
 Object.assign(witness,{x:22,z:61.44,stun:12})
 const before={x:e.x,y:.29,z:e.z}
 assert(clear(s,eyes(witness),before))
 use(s,'grip')
 assert(e.ko&&e.dragFrom&&e.push===0&&dist(e,before)>.3)
 assert(stand(s,e.x,e.y,e.z,.35,.6)&&clear(s,before,{...e,y:.29},0))
 assert(!clear(s,eyes(witness),{...e,y:.29}),'Wache bleibt offen einsehbar')
 assert.equal(resume(s).enemies[0].x,e.x)
}

// C1 · Der Schlag trifft einmal in der Kontaktphase. Die tatsächlich
// getragene Waffe bleibt mitsamt Magazin und Reserve über den Tausch erhalten.
for(const occupied of [false,true]){
 let s=start()
 const e=s.enemies[2]
 Object.assign(e,{x:17,z:61.7,yaw:Math.PI,stun:18,ammo:10,volley:0})
 if(occupied){
  for(const key of ['revolver','bow'])s.items[key]=pickup(s.w,s.items[key],2)
  current(s.w).reserve=3
 }
 step(s,{melee:true},dt)
 for(let i=0;i<15;i++)step(s,{},dt)
 assert.equal(e.hp,85);assert(!e.drop)
 step(s,{},dt);assert.equal(e.hp,52);assert(e.disarmed)
 const at=e.drop
 assert.equal(at.gun.id,'mp');assert.equal(at.gun.mag,10)
 for(let i=0;i<35;i++)step(s,{},dt)
 assert.equal(e.hp,52)
 look(s,at);use(s,'loot')
 const taken=current(s.w)
 assert.deepEqual([taken.id,taken.mag,taken.reserve],['mp',10,4])
 s=resume(s)
 assert.equal(current(s.w).id,'mp')
 const dropped=s.enemies[2].drop
 if(occupied){
  assert.equal(dropped.gun.id,'bow');assert.equal(dropped.gun.reserve,3)
  look(s,dropped);use(s,'loot')
  const next=resume(s)
  assert.equal(current(next.w).id,'bow');assert.equal(next.enemies[2].drop.gun.mag,10)
 }else assert.equal(dropped,null)
 injure(s,s.enemies[2],200,eyes(s.enemies[2]),'pistol',silent)
 assert.equal(s.enemies[2].drop,dropped,'Zweite Waffe nach dem Tod')
}
{
 const s=start(),e=s.enemies[0]
 Object.assign(e,{x:17,z:61.85,yaw:Math.PI})
 push(s,silent)
 const reserve=current(s.w).reserve,{gun}=e.drop,rounds=gun.mag+gun.reserve
 assert.equal(gun.id,'pistol');assert.equal(rounds,12)
 look(s,e.drop);use(s,'loot')
 assert.equal(current(resume(s).w).reserve,reserve+rounds)
 assert.equal(e.drop,null)
}

// C2 · Lokal gedrehte Trefferzonen. Nur die Waffenhand öffnet den Griff.
// Die Schulter verzögert die nächste Zielaufnahme, das Bein den Anmarsch.
for(const [zone,side,h] of [['arm',1,1],['arm',-1,1],['shoulder',1,1.36],['leg',-1,.43]]){
 const s=start(),e=s.enemies[0]
 e.yaw=1.23
 const at={x:e.x+.29*side*Math.cos(e.yaw),y:h,z:e.z+.29*side*Math.sin(e.yaw)}
 injure(s,e,22,at,'mp',silent)
 assert.equal(e.zone,zone);assert.equal(e.direction,side)
 assert.equal(!!e.disarmed,zone==='arm'&&side===1)
 if(zone==='shoulder')assert(e.shot>=s.t+.77&&e.shoulderSide===side)
 if(zone==='leg')assert(e.limpUntil>s.t+2&&e.limpSide===side)
 assert.equal(resume(s).enemies[0].zone,zone)
}

// Nach dem gleichen Schuss rückt die Schildwache vor, der Schütze
// vergrössert den Abstand, die einzelne Nachtwache sichert ihre Position.
for(const kind of ['guard','shield','sniper','radio']){
 const s=start(),e=s.enemies.find(q=>q.kind===kind)
 s.stage=e.group
 for(const q of s.enemies)if(q!==e)q.stun=20
 const radio=kind==='radio',x=radio?16:17,z=radio?53:55
 s.p.x=x
 Object.assign(e,{x,y:0,z,yaw:Math.PI,visible:true,check:radio?0:12,state:radio?'patrol':'combat',
  suspicion:.96,lastSeen:s.t,goal:{x,y:0,z:63},wind:radio?0:s.t+.005,aim:eyes(s.p)})
 const range=dist(e,s.p)
 for(let i=0;i<82;i++){s.t+=dt;ai(s,dt,silent)}
 if(kind==='guard')assert.equal(dist(e,s.p),range)
 if(kind==='shield')assert(dist(e,s.p)<range-1)
 if(kind==='sniper')assert(e.flank&&dist(e,s.p)>range+1)
 if(radio)assert(e.cover&&e.state==='report'&&dist(e,{x,z})>.5)
}

// D1 · Dieselbe Wache sieht denselben stehenden Spieler und schiesst.
// Gemessen werden die echte Zeit bis zum Treffer und der Verlust an Schutz.
const exchanges=['easy','normal','hard'].map(difficulty=>{
 const s=start(),e=s.enemies[0],shots=[]
 s.difficulty=difficulty
 Object.assign(e,{x:17,z:55,yaw:Math.PI})
 for(const other of s.enemies)if(other!==e)other.stun=20
 for(let i=0;i<400&&!shots.length;i++){
  s.t+=dt;ai(s,dt,event=>{if(event.type==='hostile')shots.push(event)})
 }
 assert.equal(shots.length,1);assert.equal(shots[0].id,'pistol')
 return {delay:s.t-10,damage:30-s.p.armor}
})
assert(exchanges[0].delay>exchanges[1].delay&&exchanges[1].delay>exchanges[2].delay)
assert(exchanges[0].damage<exchanges[1].damage&&exchanges[1].damage<exchanges[2].damage)
console.log('Lift, Sofortspeicherung, Flucht, Ablage, Deckung, Beutewaffen, Trefferzonen und drei Schwierigkeitsgrade bestanden.',exchanges)
