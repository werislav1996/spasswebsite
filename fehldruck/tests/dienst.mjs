import {neu120} from '../arsenal120.js'
import {neu128} from '../arsenal128.js'
import {neu142} from '../arsenal142.js'
import {neu138} from '../arsenal138.js'
import {neu136} from '../arsenal136.js'
import {neu12} from './arsenal112-liste.mjs'
import {neu16} from './arsenal63-liste.mjs'
import {neu37} from './arsenal100-liste.mjs'
// Reale Dienstwaffen, Schussfolgen, Beute und Gelenke mit fester Spieluhr.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {active,ai,injure,pullToCover,serviceGun,shot,fly} from '../combat.js'
import {impact} from '../environment.js'
import {GUNS} from '../weapons.js'
import {editions} from '../extras.js'
import {duty,posts} from '../dienst.js'
import {clearLane} from '../dienst-trupp.js'
import {freieSicht} from '../dienst-sicht.js'
import {eyes} from '../space.js'
import {restore} from '../save.js'

const dt=1/120,silent=()=>{}
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},fillText(){}})})}
await import('../../assets/cast/three.min.js')
const {cast,droppedModel}=await import('../actors.js')
const {benchModel}=await import('../arms.js')
const {specialArms}=await import('../beute.js')
const images=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
const scene=new THREE.Scene(),crew=cast(scene,images,newGame())
const kinds=Object.keys(GUNS)
const neu=[...neu136,...neu138,...neu142,...neu128,...neu120,...neu12,...neu37,...neu16,'fern','flamer','mp5','uzi','sg550','akm','m82','gl','rocket','taser','eagle','sechser','rotation','quad','gatling',
 'g18','b93','p90','vector','mp7','bizon','scar','aug','famas','g36c','vss','spas','aa12','m60','mg42','harpoon']
assert.deepEqual(new Set(kinds),new Set(['pistol','compact','dual','mp','carbine','double','bow','revolver','rifle',
 'pump','lmg','lever','nail','bar','flare','shield','rivet',...neu]))
for(const id of kinds){
 const model=specialArms.includes(id)||neu.includes(id)?benchModel(id,{},false,true):droppedModel(id)
 const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3())
 // S18 und M2 haben schon als Grundmodelle 1919 bzw. 1555 mm
 // Nennlänge. Nur die Längsachse einschliesslich Anbauten ist länger.
 const lang=({s18:2.204,m2:1.654})[id]
 assert(size.toArray().every((x,i)=>Number.isFinite(x)&&x>.01&&
  (i===2&&lang?Math.abs(x-lang)<.01:x<(id==='m82'?1.65:1.3))),id)
}
for(const op of [null,...Object.keys(editions)]){
 const s=newGame(false,op),seen=new Set()
 assert.equal(s.armory,5)
 crew.select(s)
 for(const e of s.enemies){
  if(e.kind==='boss')continue
  const def=duty(e,s),rig=crew.rigs[e.id]
  seen.add(def.name);assert.equal(rig.job,def)
  assert.equal(def.id,serviceGun(e,s))
  assert.equal(!!rig.lamp,def===posts.watch)
  assert.equal(serviceGun(e,{armory:4}),e.kind==='guard'?'mp':e.kind==='sniper'?'carbine':e.kind==='melee'?null:'pistol')
  if(def.id)assert(GUNS[def.id].cap>=def.ammo,def.name)
 }
 assert.equal(seen.size,12,op||'Kampagne')
}
function sceneFor(def){
 const s=newGame(),e=s.enemies.find(q=>duty(q,s)===def)
 s.t=8;s.flags.shot=true;s.flags.call=true;s.vanAt=0;s.stage=e.group;s.flags.swap=true
 for(const q of s.enemies)if(q!==e)q.stun=100
 // Auf x=17 steht die betäubte Nachtwache. Einen Meter daneben
 // bleibt der Schiessweg für jede Dienstwaffe acht Meter lang.
 Object.assign(s.p,{x:18,z:63,armor:400})
 Object.assign(e,{x:18,y:0,z:55,yaw:Math.PI,visible:true,state:'combat',lastSeen:s.t,
   goal:{x:18,y:0,z:63},check:99,seekAt:99,shot:0})
 assert(active(s,e))
 assert(freieSicht(s,eyes(e),eyes(s.p))&&clearLane(s,e),(def?.name||'Korrektor')+' · freie Teststrecke')
 const events=[],emit=x=>events.push(x)
 const run=(n=1)=>{for(let i=0;i<n;i++){s.t+=dt;ai(s,dt,emit)}}
 return {s,e,events,emit,run}
}
for(const def of Object.values(posts)){
 if(!def.id)continue
 const {s,e,events,emit,run}=sceneFor(def)
 run()
 assert(Math.abs(e.wind-s.t-def.ready)<1e-7,def.name+' Vorwarnung')
 for(let i=0;i<180&&!e.attacks;i++)run()
 const first=events.filter(x=>x.type==='hostile'&&x.attacker===e.id)
 assert.equal(first.length,def.burst,def.name)
 assert(first.every(x=>x.id===def.id))
 for(let i=1;i<first.length;i++)assert(Math.abs(first[i].time-first[i-1].time-def.cadence)<dt+1e-6)
 if(def===posts.pump||def===posts.breach)assert.equal(first[0].pellets.length,def===posts.pump?5:7)
 if(def===posts.heavy||def===posts.breach)assert(events.some(x=>x.name==='heavyWarn'))
 if(def===posts.sniper)assert(events.some(x=>x.name==='scopeWarn'))
 const copy=structuredClone(s),m=copy.enemies[e.id]
 injure(copy,m,200,{...m,y:1},'grenade',emit)
 assert.equal(m.drop.gun.id,def.id)
 assert.equal(m.drop.gun.mag,def.ammo-def.burst,def.name+' Magazin')
 assert.equal(m.drop.gun.reserve,def.reserve)
 assert.equal(events.filter(x=>x.name==='gunDrop').length,1)
 for(let i=0;i<1300&&e.reload<=s.t;i++)run()
 assert(e.reload>s.t,def.name+' muss nachladen')
 assert(Math.abs(e.reload-s.t-def.reload)<1e-7)
 assert(events.some(x=>x.name==='enemyReload'&&x.detail===def.id))
 injure(s,e,200,{...e,y:1},'grenade',silent)
 assert.equal(e.drop.gun.mag,0,def.name+' während des Ladens')
}
// Der Tod des Trägers beendet eine laufende Salve. Ein Wiedereinstieg
// zwischen den Geschossen hält die vormals berechnete Flugrichtung.
{
 const {s,e,events,emit,run}=sceneFor(posts.patrol)
 delete s.flags.swap;s.p.armor=26
 for(let i=0;i<180&&!e.burstLeft;i++)run()
 assert.equal(e.burstLeft,2)
 const loaded=restore(JSON.stringify(s))
 assert(loaded);assert.equal(loaded.enemies[e.id].burstLeft,2)
 const remaining=[]
 for(let i=0;i<40;i++){loaded.t+=dt;ai(loaded,dt,x=>{if(x.type==='hostile')remaining.push(x)})}
 assert.equal(remaining.length,2)
 injure(s,e,255,{...e,y:1},'rifle',emit);run(70)
 assert.equal(events.filter(x=>x.type==='hostile').length,1)
 assert.equal(e.drop.gun.mag,11)
}
function transform(r){
 const p=[]
 r.root.updateMatrixWorld(true)
 r.root.traverse(j=>{if(j.isGroup&&j.visible)p.push(...j.matrixWorld.elements)})
 return p
}
// Nach dem Umfallen müssen die Gelenke stillstehen. Die Kontaktbilder
// dürfen zwischendurch die frühere Phase erneut auswerten.
for(const def of [posts.watch,posts.melee,posts.shield,posts.patrol,null])for(const ko of [false,true]){
 if(ko&&def===null)continue
 const {s,e,emit,run}=sceneFor(def)
 crew.select(s)
 const rig=crew.rigs[e.id]
 Object.assign(e,{walk:1.6,phase:2,reload:9.7,missedAt:7.91,slam:7.91})
 Object.assign(s.p,{x:17,z:52});e.yaw=Math.PI
 injure(s,e,450,{...e,y:1},ko?'grip':'rifle',emit,{ko})
 if(ko)pullToCover(s,e)
 run(360)
 const where=[e.x,e.y,e.z]
 crew.pose(rig,e,s.t)
 assert(!rig.eyes.visible)
 const still=transform(rig),normal=new THREE.Vector3(0,0,1).transformDirection(rig.shadow.matrixWorld)
 assert(normal.y>.99999)
 assert(Math.abs(rig.shadow.getWorldPosition(new THREE.Vector3()).y-e.y-.019)<1e-5)
 crew.pose(rig,e,e.dead+.1);assert.notDeepEqual(transform(rig),still)
 for(const age of [3.01,3.7,4.2,5.3,6.14,7]){
  crew.pose(rig,e,e.dead+age)
  const next=transform(rig)
  assert.equal(next.length,still.length)
  assert(next.every((x,i)=>Math.abs(x-still[i])<1e-8),(def?.name||'Korrektor')+' bewegt sich nach '+age+' s')
 }
 run(80);assert.deepEqual([e.x,e.y,e.z],where)
}
{
 const s=newGame(true),e=s.enemies[0]
 injure(s,e,300,e,'pistol',silent)
 for(let k=0;k<180;k++)step(s,{},dt,silent)
 assert(e.hp>0&&e.dead===-1)
}
function hit(id,alt=false){
 const s=newGame(),e=s.enemies[0],q=s.enemies[1],events=[]
 s.t=10;Object.assign(s.p,{x:17,z:63,yaw:0})
 Object.assign(e,{x:17,z:61.1,yaw:Math.PI})
 Object.assign(q,{x:18.3,z:61.3,yaw:Math.PI})
 const a={type:'shot',id,alt,origin:eyes(s.p),seed:31,range:GUNS[id].range,damage:GUNS[id].damage,pellets:1,yaw:0,pitch:-.281,spread:0,silent:true}
 shot(s,a,x=>events.push(x))
 if(id==='nail'){
  assert.equal(e.hp,85);assert.equal(s.projectiles.length,1)
  for(let k=0;k<16&&s.projectiles.length;k++){s.t+=dt;fly(s,dt,x=>events.push(x))}
 }
 assert(events.some(x=>x.name===id+'Hit'))
 return {s,e,q,events}
}
for(const id of ['paint','baton','air'])assert(!Object.hasOwn(GUNS,id))
assert(hit('nail',true).e.push>hit('nail').e.push)
assert(hit('bar').e.disarmed)
{
 const s=newGame(),at={x:17,y:1,z:61}
 const body={kind:'crate',mat:'wood',left:16,right:18,low:0,high:2,back:60,front:61}
 for(const id of ['nail']){
  impact(s,{body,at},{id},silent)
  assert.equal(s.marks.at(-1).effect,id)
 }
 for(const kind of ['inkCan','screen']){
  const list=[]
  impact(s,{body:{...body,kind,damageId:kind},at},{id:'lmg'},x=>list.push(x))
  assert(list.some(x=>x.type==='damage'&&x.kind===kind))
  assert(list.some(x=>x.type==='sound'&&x.name===(kind==='screen'?'paneBreak':'metal')))
 }
}
console.log('12 Dienstprofile in 6 Schauplätzen, '+kinds.length+' Bodenmodelle, Salven, Nachladen, Endposen, Bodenschatten, Nagel und Brechstange bestanden.')
