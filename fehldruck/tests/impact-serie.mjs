// node tests/impact-serie.mjs · A06, tatsächliche Patronen und Flugbahnen.
import assert from 'node:assert/strict'
import {koerper} from '../impact-pose.js'
import {newGame} from '../mission.js'
import {fly,shot} from '../combat.js'
import {launchSalvo} from '../flugbahn.js'
import {makeGun,updateWeapons,commitConfig,current} from '../weapons.js'
import {eyes,vec,face,dist} from '../space.js'
import {config} from '../ausruestung.js'
import {trefferImpuls} from '../trefferklang.js'
const dt=1/120
function scene(id){
 const s=newGame(),e=s.enemies[0],w=s.w,events=[]
 s.t=10;s.stage=1;s.energy=0;s.flags.shot=s.flags.call=true;s.vanAt=0
 Object.assign(s.p,{x:17,y:0,z:63,yaw:0,pitch:-.103})
 // Hohe HP nur am Messziel. So bleibt die ganze Serie derselben ID zugeordnet.
 Object.assign(e,{x:17,y:0,z:58,yaw:Math.PI,hp:10000})
 w.slots=['pistol',id==='pistol'?'mp':id,'pump'].map(makeGun);w.slot=id==='pistol'?0:1;w.aim=1
 const g=current(w)
 const emit=q=>events.push(q)
 function tick(i={}){
  s.t+=dt
  updateWeapons(s,{aim:true,...i},dt,a=>a.type==='shot'?shot(s,a,emit):emit(a))
  fly(s,dt,emit)
 }
 return {s,e,w,g,events,emit,tick}
}

const klang=events=>events.filter(q=>q.type==='sound'&&['gearHit','flesh'].includes(q.name))
const alle=(events,typ)=>events.filter(q=>q.type===typ)

{
 const {s,e,events,tick}=scene('pump')
 tick({pressed:true,fire:true})
 const [schuss]=alle(events,'shot')
 assert.equal(s.stats.hits,schuss.pellets)
 assert.equal(klang(events).length,1)
 assert.equal(klang(events)[0].detail.pellets,schuss.pellets)
 assert.equal(e.impact.shot.force,6.7)
 assert(e.push<=6.7)
 assert(Object.values(e.impact.shot.zones).every(x=>x<=130))
}
{
 const {s,e,events,emit}=scene('pump')
 // Die Laufwege zu Bauch und Stützhand sind unterschiedlich lang.
 // Der fein aufgelöste Flug trennt die Kontakte derselben Patrone.
 const a={id:'pump',damage:5,pellets:9,spread:0,range:20,seed:44,yaw:0,pitch:-.13,origin:eyes(s.p),serial:10}
 launchSalvo(s,a,[.014,.016,.021,.024,.027,.029,.031,.035,.04].map(x=>vec(x,a.pitch)))
 for(let i=0;i<650;i++){s.t+=.0001;fly(s,.0001,emit)}
 assert.equal(s.stats.hits,9)
 assert.equal(e.impact.shot.zones.abdomen,130)
 assert.equal(e.impact.shot.force,6.7)
 const impulse=trefferImpuls(e)
 assert(impulse.time>impulse.start)
 const [first]=klang(events)
 assert.equal(klang(events).length,1)
 const updates=events.filter(q=>q.name==='hitWeight')
 assert(updates.length&&updates.every(q=>q.detail.token===first.detail.token))
 assert.equal(updates.at(-1).detail.pellets,9)
}
{
 const {s,e,w,g,events,emit,tick}=scene('pistol')
 assert(commitConfig(w,{...config(g),akimbo:true},s.t,emit))
 for(let i=0;i<160;i++)tick()
 const ids=[]
 for(let i=0;i<4;i++){
  tick({fire:true,pressed:true})
  ids.push(e.impact.last.serie)
  for(let t=0;t<73;t++)tick()
 }
 const shots=alle(events,'shot')
 assert.deepEqual(shots.map(a=>a.hand),['R','L','R','L'])
 assert.deepEqual(ids,shots.map(a=>[a.id,a.serial,a.hand,0].join('/')))
 assert.equal(new Set(ids).size,4)
 assert.equal(s.stats.hits,4);assert.equal(klang(events).length,4)
}

function gatling(hz){
 const {s,e,g,events,tick}=scene('gatling')
 let peak=0,sperre=0
 const hits=new Set()
 for(let bild=0;bild<hz*10;bild++)for(let k=0;k<120/hz;k++){
  const i=bild*(120/hz)+k,fire=i<240||i>=289&&i<835||i>=900
  const hp=e.hp
  tick({fire})
  if(g.hot)sperre++
  if(hp===e.hp)continue
  const q=e.impact.last
  assert(!hits.has(q.serie))
  hits.add(q.serie)
  assert(q.impulse<=6.6&&e.push<=6.6)
  peak=Math.max(peak,e.impact.pressure)
 }
 const shots=alle(events,'shot')
 assert.equal(peak,6.6)
 assert(sperre>0&&!g.hot)
 assert.equal(hits.size,s.stats.hits)
 assert.equal(klang(events).length,hits.size)
 assert.equal(shots.length,120-g.mag)
 assert(shots.length>75&&shots.length<=120)
 for(let i=1;i<shots.length;i++)assert(shots[i].time-shots[i-1].time>=.05-1e-7)
 return {schuss:shots.length,treffer:hits.size,hitze:sperre,mag:g.mag,peak}
}
const chronik=gatling(120)
for(const hz of [60,30])assert.deepEqual(gatling(hz),chronik)
{
 const {s,e,g,events,tick}=scene('quad')
 const ids=[]
 for(let i=0;i<250;i++){
  const fire=i%35===0&&i<140
  if(fire){
   const p=koerper(e,s.t).chest
   s.p.pitch=Math.atan2(p.y-eyes(s.p).y,dist(s.p,p))
   s.p.yaw=face(s.p,p)
  }
  const hp=e.hp
  tick({pressed:fire,fire})
  if(e.hp<hp)ids.push(e.impact.last.serie)
 }
 assert.equal(g.mag,0)
 const shots=alle(events,'shot'),boom=alle(events,'boom')
 assert.deepEqual(shots.map(q=>q.tube),[0,1,2,3])
 assert.deepEqual(boom.map(q=>q.tube),[0,1,2,3])
 assert.deepEqual(boom.map(q=>q.serial),shots.map(q=>q.serial))
 assert.deepEqual(ids,shots.map(q=>[q.id,q.serial,q.hand,q.tube].join('/')))
 assert.equal(new Set(ids).size,4)
 assert.equal(s.stats.hits,4)
}
console.log('A06 · Schrot, Flugschrot, linke und rechte Hand, 10 Sekunden Gatling, vier Rohre. Gatling',chronik)
