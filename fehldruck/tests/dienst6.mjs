// Wiederholbare Begegnungen im Hof und an den echten Trennwänden des Druckhauses.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {ai,injure,shot} from '../combat.js'
import {armor,duty,emptyHanded,heldDuty,posts,rank} from '../dienst.js'
import {eyes,dist} from '../space.js'
import {take} from '../beute.js'
import {restore} from '../save.js'
import {editions} from '../extras.js'
import {impact} from '../environment.js'
import {breakables} from '../layout.js'

const dt=1/120
function fixture(id=0){
 const s=newGame(),events=[],emit=e=>events.push(e),e=s.enemies[id]
 s.t=8;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=e.group
 Object.assign(s.p,{x:17,z:63})
 for(const q of s.enemies)if(q!==e)q.stun=100
 Object.assign(e,{x:17,y:0,z:55,yaw:Math.PI,state:'combat',visible:true,goal:{x:17,y:0,z:63},lastSeen:s.t,seekAt:99})
 const run=(n=1)=>{for(let k=0;k<n;k++){s.t+=dt;ai(s,dt,emit)}}
 return {s,e,events,run,emit}
}
const chest=e=>({x:e.x,y:e.y+1.12,z:e.z})

const saved=s=>restore(JSON.stringify(s))
const hostile=events=>events.filter(q=>q.type==='hostile')
function waitFor(scene,done,limit=640){
 for(let i=0;i<limit&&!done();i++)scene.run()
 assert(done(),'Zeitlimit nach '+limit+' Schritten')
}
// Die Quelle bleibt auch beim Tragen dieselbe. Lauf, Bücken, Aufnehmen,
// Schiessen und nochmaliges Ablegen sind eigene speicherbare Zustände.
for(const id of [0,2]){
 const scene=fixture(id),{s,e,events,emit}=scene
 injure(s,e,11,chest(e),'punch',emit)
 const gun=e.drop.gun,mag=gun.mag
 assert(emptyHanded(e))
 waitFor(scene,()=>e.fetch?.grab!=null)
 assert.equal(saved(s).enemies[id].fetch.from,id)
 waitFor(scene,()=>e.rearm)
 assert(!e.drop&&!e.fetch&&!emptyHanded(e))
 assert.equal(e.rearm.gun,gun)
 assert.equal(saved(s).enemies[id].rearm.gun.mag,mag)
 assert(events.some(q=>q.name==='rearmGun')&&events.some(q=>q.key==='rearm'&&q.actor===id))
 waitFor(scene,()=>e.attacks>0)
 assert.equal(gun.mag,mag-duty(e,s).burst)
 const clone=structuredClone(s)
 clone.enemies[id].ammo++
 assert(!saved(clone))
 injure(s,e,11,chest(e),'punch',emit)
 assert.equal(e.drop.gun,gun)
 assert.equal(e.drop.gun.mag,mag-hostile(events).length)
 assert(!e.rearm&&saved(s))
 injure(s,e,320,chest(e),'pistol',emit)
 assert.equal(e.drop.gun,gun)
 assert.equal(events.filter(q=>q.name==='gunDrop').length,2)
 assert(saved(s))
}
// Eine Nachtwache sichert die MP des Nachbarn. Die eigene Pistole muss
// liegen bleiben. Das Ersatzmagazin enthält nur vier echte Patronen.
for(const stop of ['reload','ready','empty']){
 const scene=fixture(),{s,e,events,emit}=scene,q=s.enemies[2]
 Object.assign(q,{x:17.46,z:56.9,ammo:3})
 injure(s,q,200,chest(q),'pistol',emit)
 injure(s,e,12,chest(e),'punch',emit)
 const own=e.drop,gun=q.drop.gun
 waitFor(scene,()=>e.rearm)
 assert.equal(e.rearm.from,2)
 assert.equal(e.drop,own)
 assert(!q.drop)
 assert.equal(heldDuty(e,s),posts.patrol)
 const copy=saved(s)
 assert(copy)
 copy.enemies[1].rearm=structuredClone(copy.enemies[0].rearm)
 copy.enemies[1].disarmed=true;copy.enemies[1].ammo=gun.mag
 assert(!saved(copy),'Zwei Träger derselben Waffe')
 waitFor(scene,()=>e.reload>s.t)
 assert.equal(gun.mag,0);assert.equal(gun.reserve,4)
 assert(saved(s))
 if(stop!=='reload'){
  waitFor(scene,()=>!e.reload)
  assert.equal(gun.mag,4);assert.equal(gun.reserve,0)
 }
 if(stop==='empty')waitFor(scene,()=>!e.rearm)
 else injure(s,e,290,chest(e),'pistol',emit)
 assert.equal(e.drop,own)
 assert.equal(q.drop.gun,gun)
 assert(hostile(events).every(v=>v.id==='mp'))
 assert.equal(gun.mag+gun.reserve+hostile(events).length,7)
 assert(saved(s))
}
// Ein Spieler kann vor dem Griff zugreifen. Eigene Tauschwaffen,
// leere Magazine ohne Vorrat und Waffen hinter Wänden sind tabu.
for(const mode of ['player','exchange','empty','door','old']){
 const scene=fixture(2),{s,e,events,emit,run}=scene
 if(mode==='old')s.armory=4
 injure(s,e,11,chest(e),'punch',emit)
 if(mode==='player'){
  waitFor(scene,()=>e.fetch?.grab!=null)
  take(s,'loot',e.id,e.drop,emit)
  assert.equal(s.w.slots[1].id,'mp')
  assert(saved(s))
 }
 if(mode==='exchange')e.drop.exchanged=true
 if(mode==='empty')e.drop.gun.mag=e.drop.gun.reserve=0
 if(mode==='door'){
  Object.assign(e,{x:6.11,z:61})
  Object.assign(s.p,{x:11,z:61})
  Object.assign(e.drop,{x:3.21,z:61})
 }
 run(360)
 assert(!e.rearm&&!events.some(q=>q.name==='rearmGun'),mode)
}
// Feuerschutz muss tatsächlich schiessen. Ein Partner beim Nachladen
// darf den Lauf weder übernehmen noch fälschlich antworten.
for(const busy of [false,true]){
 const {s,e,events,emit,run}=fixture(),q=s.enemies[2]
 Object.assign(q,{x:18.6,z:55,stun:0,reload:busy?99:0,yaw:Math.PI,state:'combat',visible:true,goal:{x:17,y:0,z:63},lastSeen:s.t,seekAt:99})
 injure(s,e,50,chest(e),'pistol',emit)
 assert(e.cover&&e.withdrawUntil>s.t)
 assert.equal(!!q.support,!busy)
 assert.equal(events.some(x=>x.key==='crossfire'&&x.actor===e.id&&x.partner===q.id),!busy)
 assert.equal(events.some(x=>x.type==='say'&&x.text==='Ich gehe zurück!'),busy)
 assert(saved(s))
 const start=dist(e,s.p)
 run(118)
 assert(dist(e,s.p)>start+1.1)
 assert.equal(hostile(events).some(v=>v.attacker===q.id),!busy)
 if(!busy){
  assert.equal(q.x,18.6);assert.equal(q.z,55)
  run(74);assert(!q.support)
 }
}
// Alle sechs Schauplätze besitzen eigene, vorab festgelegte Posten.
// Der Veteran aktiviert einen dritten Posten bereits in der ersten Gruppe.
for(const op of [null,...Object.keys(editions)]){
 const s=newGame(false,op),leaders=()=>s.enemies.filter(q=>rank(q,s))
 const team=leaders()
 assert.equal(team.length,2)
 assert.equal(team.filter(q=>rank(q,s).leader).length,1)
 const basic=armor(rank(team[0],s),s)
 s.rules=['veteran']
 assert.equal(leaders().length,3)
 assert.equal(leaders()[0].group,1)
 assert(armor(rank(team[0],s),s)>basic)
 s.armory=4;assert(!leaders().length)
}
{
 const regular=fixture(),strict=fixture()
 strict.s.rules=['veteran']
 regular.run();strict.run()
 assert(strict.e.wind-strict.s.t<regular.e.wind-regular.s.t)
}
for(const id of [8,16]){
 const {s,e,events,emit,run}=fixture(id)
 run()
 assert(events.some(q=>q.key==='elite'&&q.actor===id))
 injure(s,e,15,chest(e),'pistol',emit)
 assert(e.hp>70&&e.vest>0)
 injure(s,e,61,chest(e),'pistol',emit)
 assert(e.hp>0&&e.vest===0&&e.rallyAt===s.t)
 assert(events.some(q=>q.key==='eliteBreak'))
 assert.equal(events.filter(q=>q.action==='phase').length,1)
 const flank=fixture(id)
 flank.e.yaw=0
 injure(flank.s,flank.e,15,chest(flank.e),'pistol',flank.emit)
 assert.equal(flank.e.hp,70)
}
// Das Blut bleibt am Trefferort. Rauch und abgelaufene Spuren verhindern
// eine Entdeckung. Die Sichtung verrät weder Martin noch den Verwundeten.
for(const mode of ['fresh','smoke','old']){
 const {s,e,emit,events,run}=fixture(),q=s.enemies[1]
 Object.assign(e,{state:'patrol',visible:false})
 s.flags.shot=false
 Object.assign(q,{x:17,z:58})
 injure(s,q,4,chest(q),'pistol',emit)
 q.x=11
 if(mode==='smoke')s.clouds.push({x:17,y:1,z:57,until:s.t+4})
 if(mode==='old')s.t+=11
 run()
 assert.equal(!!q.stain.found,mode==='fresh')
 if(mode==='fresh'){
  assert.equal(e.state,'inspect')
  assert.deepEqual([e.goal.x,e.goal.z],[17,58])
  assert(events.some(q=>q.key==='evidence'))
  assert(saved(s))
 }
}
for(const [x,z,yaw,id,key] of [[7,61,-Math.PI/2,'bogenWest','gateCheck'],[1.2,51,0,'schrankWest','damageCheck']]){
 const {s,e,emit,events,run}=fixture()
 Object.assign(e,{x,z,yaw,state:'patrol',visible:false})
 s.flags.shot=false
 const b=breakables.find(q=>q.damageId===id)
 impact(s,{at:{x:b.x,y:b.y,z:b.front},body:b},{id:'pistol'},emit)
 assert(s.damage[id])
 run()
 assert(s.flags['seen_'+id])
 assert.equal(e.state,'inspect')
 assert.equal(events.filter(q=>q.key===key).length,1)
 assert.deepEqual([e.goal.x,e.goal.z],[b.x,b.z])
}
// Wirkliche Vorbeiflüge links und rechts, keine Meldung hinter der Tür,
// bei einem Treffer oder ausserhalb des Hörabstands.
for(const [offset,door] of [[-1,false],[1,false],[0,false],[3,false],[1,true]]){
 const {s,e,run,events}=fixture()
 Object.assign(s.p,{x:door?2:17,z:door?61:63,yaw:0})
 Object.assign(e,{x:door?7:17,z:door?61:55,wind:s.t+.004,raise:s.t-.3,
   aim:{x:door?2:17+offset,y:1.65,z:door?61+offset:63},check:99})
 run()
 const sounds=events.filter(q=>q.name==='whiz')
 if(Math.abs(offset)===1&&!door){
  assert.equal(sounds.length,1)
  assert.equal(sounds[0].detail.side,offset)
  assert(sounds[0].detail.miss<1)
 }else assert(!sounds.length)
}
function through({x=3,z=46,height=1,yaw=0,tx=x,tz=43.6,id='pistol',load='hard'}={}){
 const {s,e,events,emit}=fixture()
 Object.assign(s.p,{x,z,yaw,eye:height})
 Object.assign(e,{x:tx,z:tz})
 const a={type:'shot',id,load,origin:eyes(s.p),seed:9,range:35,damage:36,pellets:1,yaw,pitch:0,spread:0}
 shot(s,a,emit)
 return {s,e,events}
}
{
 // Hinter dem Paket ragt nur der linke Ellenbogen aus der Mauernische.
 const wood=through(),paper=through({x:3,z:55,height:1.094,yaw:-Math.PI/2,tx:.24,tz:54.854})
 assert.equal(paper.e.impact?.last.zone,'armL')
 for(const [test,mat] of [[wood,'wood'],[paper,'paper']]){
  assert(test.e.hp>49&&test.e.hp<85)
  assert(test.events.some(q=>q.name===(mat==='wood'?'throughWood':'throughPaper')))
  const marks=test.s.marks.filter(m=>m.mat===mat)
  assert.equal(marks.length,2)
  assert(marks[0].nx*marks[1].nx+marks[0].nz*marks[1].nz===-1)
  assert(saved(test.s))
 }
 assert.equal(through({load:'normal'}).e.hp,85)
 assert.equal(through({load:'soft'}).e.hp,85)
 assert(through({id:'lever',load:'normal'}).e.hp<85)
 assert.equal(through({x:20,z:62,tz:57}).e.hp,85)
 const door=through({x:7,z:61,yaw:-Math.PI/2,tx:2.3,tz:61})
 assert(door.s.damage.bogenWest)
 assert.equal(door.e.hp,85,'Die aufbrechende Tür stoppt den ersten Schuss')
 assert.equal(through({z:46,tz:41.7}).e.hp,85)
 const soft=through({x:17,z:63,tz:55,load:'soft'})
 assert.equal(soft.e.markUntil,undefined)
 assert.equal(soft.e.stun,soft.s.t+2)
 assert.equal(saved(soft.s).enemies[0].stun,soft.e.stun)
}
console.log('Bergung, Munitionsbilanz, Feuerschutz, Ränge, Rückzug, Spuren, Vorbeiflüge und Durchschüsse bestanden.')

// Echte 3D-Gelenke. Die Halterung bleibt beim Modellwechsel bestehen,
// damit ein Kontaktabzug die frühere Situation wiederherstellen kann.
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>({drawImage(){}})})}
await import('../../assets/cast/three.min.js')
const {cast}=await import('../actors.js')
const images=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
const s=newGame(),crew=cast(new THREE.Scene(),images,s),actor=s.enemies[2],rig=crew.rigs[2]
const barrel=r=>r.weapon.children.find(c=>c.isMesh).geometry
const original=barrel(rig)
assert(crew.rigs[8].grade==='elite'&&crew.rigs[16].grade==='leader')
for(const post of Object.values(posts)){
 if(!post.id)continue
 actor.disarmed=true;actor.rearmAt=.2;actor.rearm={from:0,gun:{id:post.id}}
 crew.pose(rig,actor,1,null,null,null,0,s)
 assert(rig.weapon.visible)
 assert(barrel(rig).getAttribute('position').count)
 assert(rig.mag.children.some(c=>c.isMesh&&c.geometry.getAttribute('position').count))
 const prior=barrel(rig)
 delete actor.rearm
 crew.pose(rig,actor,1,null,null,null,0,s)
 assert.equal(barrel(rig),prior)
 assert(!rig.weapon.visible)
 delete actor.disarmed
 crew.pose(rig,actor,1,null,null,null,0,s)
 assert.equal(barrel(rig),original)
}
function matrices(r){
 r.root.updateMatrixWorld(true)
 const a=[]
 r.root.traverse(q=>{if(q.isGroup&&q.visible)a.push(...q.matrixWorld.elements)})
 assert(a.every(Number.isFinite))
 return a
}
const poses=new Set()
for(const [id,style] of [['pistol','side'],['rifle','back'],['fall','slide'],['grip','grip'],['mp','knees']]){
 const {s,e,emit}=fixture(2)
 injure(s,e,300,{...chest(e),y:id==='mp'?.44:1.12},id,emit,{ko:id==='grip'})
 assert.equal(e.fallStyle,style)
 crew.pose(rig,e,e.dead+.23)
 poses.add(JSON.stringify(matrices(rig)))
 crew.pose(rig,e,e.dead+2)
 const still=matrices(rig)
 crew.pose(rig,e,e.dead+.17)
 crew.pose(rig,e,e.dead+8)
 assert.deepEqual(matrices(rig),still)
 assert(new THREE.Vector3(0,0,1).transformDirection(rig.shadow.matrixWorld).y>.99999)
}
assert.equal(poses.size,5)
console.log('Dienstabzeichen, fünf Stürze mit Ruhepose und alle geborgenen Waffenmodelle bestanden.')
