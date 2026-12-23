// Die regulären Dienste in Schattenried sind vollständig vertreten.
// Jeweils ein sichtbarer Kontakt auf dem echten Standplatz, ohne Kollegen
// in der Schussbahn. Anschliessend Rückkehr des Modellpools in die Story.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {ai,aimHit,injure} from '../combat.js'
import {feldposten as posts} from '../dienst.js'
import {add,vec,stand,clear,face,eyes} from '../space.js'
import {floorAt} from '../layout.js'
import './anwesenheit.mjs'
const {cast,setAppearance}=await import('../actors.js')
const {schnitt,schnitte}=await import('../dienst-bekleidung.js')
const images=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
const welt=new THREE.Scene(),spiel=newGame(),crew=cast(welt,images,spiel)
const pos=({x,y,z})=>({x,y,z})
const start=n=>newGame(false,'swiss'+String(n).padStart(2,'0'))
const monturen=new Set(),profile=new Set()
const original=crew.rigs.map(r=>r.details[0][1].attributes.color.array.slice(0,9))
for(let n=1;n<=12;n++){
 const s=start(n);crew.select(s);crew.update(s,1/60,{gore:'off'})
 for(const [i,e] of s.enemies.entries()){
  const r=crew.rigs[i],art=schnitt(e,s)
  monturen.add(art);profile.add(r.profile)
  assert.equal(r.schnitt,art)
  assert.equal(r.profile,5+art*4+((e.id*3+n)&3))
  assert(r.stiche.some(t=>t.index===0),e.posten+' · Stoff')
  if(i)assert.notEqual(r.profile,crew.rigs[i-1].profile)
  for(const lod of [0,1,2]){
   setAppearance(r,r.profile,lod)
   for(const m of [r.mimic.face,r.mimic.helmet]){
    const g=m.children[0].geometry
    assert(g.attributes.position.count>0&&g.attributes.position.array.every(Number.isFinite),e.posten)
   }
  }
  if(!e.board){
   r.root.updateMatrixWorld(true)
   r.root.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),e.posten))
  }
 }
}
assert.equal(monturen.size,schnitte.length)
crew.select(spiel);crew.update(spiel,1/60,{gore:'off'})
for(const [i,r] of crew.rigs.entries()){
 assert(r.profile<=4)
 assert.deepEqual(r.details[0][1].attributes.color.array.slice(0,9),original[i])
}
console.log('Monturen',monturen.size,'Kopfvarianten',profile.size,'Gelenke und Rückwechsel bestanden')
for(const rolle of Object.keys(posts)){
 const s=start(10),e=s.enemies.find(q=>!q.board&&!q.sw.reserve&&q.sw.rolle===rolle)
 s.difficulty='normal'
 for(const q of s.enemies)if(q!==e)q.escaped=true
 let at
 for(let i=0;i<16&&!at;i++){
  const q=add(pos(e),vec(e.yaw+i*Math.PI/8),rolle==='melee'?1.35:4)
  if(stand(s,q.x,q.y,q.z,.34)&&Math.abs(floorAt(q.x,q.z,q.y,s)-e.y)<.21&&clear(s,eyes(e),eyes(q)))at=q
 }
 assert(at,e.posten+' · Sichtprobe')
 const leben=s.p.hp+s.p.armor,reaktion=[]
 Object.assign(s.p,at,{yaw:face(at,e)});s.flags.shot=true
 Object.assign(e,{yaw:face(e,at),state:'combat',spotted:true,visible:true,lastSeen:0,goal:pos(at)})
 for(let i=0;i<360;i++){
  s.t+=1/60
  ai(s,1/60,v=>{if(v.type==='watch')reaktion.push(v.action)})
 }
 assert(s.p.hp+s.p.armor<leben,e.posten+' · kein Kontakt')
 if(rolle!=='melee')assert(e.attacks>0&&e.ammo>=0,e.posten)
 if(rolle==='sniper')assert(reaktion.includes('relocate'))
 if(rolle==='shield'){
  const hp=e.hp
  // Am Anfang des Gangs ist auch das linke Scharnier frei.
  Object.assign(e,e.home);e.yaw=face(e,s.p)
  const v=vec(e.yaw),quer=vec(e.yaw+Math.PI/2),richtung={x:-v.x,y:0,z:-v.z}
  for(const d of [0,-.46,.46]){
   const ab=add(add({...pos(e),y:e.y+1.275},v,1.18),quer,d)
   const hit=aimHit(s,ab,richtung,2)
   assert.equal(hit.victim,e)
   assert.equal(hit.contact.zone,'shield')
   injure(s,e,16,hit.at,'pistol',()=>{},{direct:true,owner:'player',contact:hit.contact})
   assert.equal(e.hp,hp)
   if(!d)assert.deepEqual(e.shield,[1,1])
  }
  assert(!e.shield)
 }
 console.log(rolle,'·',e.posten,leben-s.p.hp-s.p.armor,'Trefferpunkte einschliesslich Schutz')
}
