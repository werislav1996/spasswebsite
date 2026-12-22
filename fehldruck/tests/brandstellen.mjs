// node tests/brandstellen.mjs
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {fly} from '../combat.js'
import {impact,blastDamage} from '../environment.js'
import {breakables} from '../layout.js'
import {allEditions} from '../extras.js'
import {brandpunkt,branddauer} from '../brandstellen.js'
import {obstacle,wall,clear,stand} from '../space.js'
import {restore} from '../save.js'

const still=()=>{}
const laden=s=>restore(JSON.stringify(s),s.op)
const stellen=op=>(op?allEditions[op].breakables:breakables).filter(b=>b.brand)
const alle=[null,...Object.keys(allEditions)].flatMap(stellen)
assert.equal(alle.length,5)
assert(alle.every(b=>!b.dynamic&&!b.gate&&!b.key&&!b.requires))
assert.deepEqual(alle.filter(b=>b.brand==='tank').map(b=>b.damageId),['annahmePritsche','villaLaster'])
for(const op of [null,'villa']){
 const b=stellen(op).find(b=>b.brand==='tank'),id=b.damageId,p=brandpunkt(b)
 let s=newGame(false,op)
 const src={...p,x:p.x+.72},hinter={...p,x:b.x-b.w/2-.55}
 const hit=wall(s,src,{x:-1,y:0,z:0},2)
 assert.equal(hit.body?.damageId,id)
 const deckung=()=>{
  assert.equal(obstacle(s,b),b)
  assert(!clear(s,src,hinter))
  assert(!stand(s,b.x,0,b.z))
 }
 deckung()
 impact(s,hit,{id:'pistol'},still)
 assert(laden(s),'Auch ein normaler Einschuss vor der Zündung bleibt ladbar')
 for(const druck of [1,2])blastDamage(s,src,still,1,druck)
 assert(!s.damage[id])
 assert(!s.damage.annahmeBallen)
 if(op)impact(s,hit,{id:'mp',load:'fire'},still)
 else blastDamage(s,src,still,1,3)
 assert.equal(s.damage[id].level,1)
 s.t+=.4
 impact(s,hit,{id:'mp',load:'fire'},still)
 assert.equal(s.damage[id].at,0)
 s=laden(s)
 assert(s,'Warnung muss geladen werden')
 const events=[],emit=e=>events.push(e)
 const explosionen=()=>events.filter(e=>e.type==='boom'&&e.id==='wrack')
 deckung()
 s.t=branddauer(b)-.001
 fly(s,.001,emit,2)
 assert.equal(explosionen().length,0,'Spielerprojektile dürfen die Warnfrist nicht verkürzen')
 // Dieselbe Explosion einmal mit freier Sicht und einmal hinter der
 // Karosserie. Der Körper darf auch beim Wechsel ins Wrack nicht verschwinden.
 for(const punkt of [src,hinter]){
  const probe=structuredClone(s)
  Object.assign(probe.p,{x:punkt.x,y:0,z:punkt.z})
  const vorher=probe.p.hp+probe.p.armor
  probe.t+=.001
  fly(probe,.001,still)
  assert.equal(probe.p.hp+probe.p.armor<vorher,punkt===src,id+' Deckung')
 }
 s.t+=.001
 fly(s,.001,emit)
 assert.equal(explosionen().length,1)
 assert.deepEqual(explosionen()[0].pos,p)
 assert.equal(s.damage[id].level,2)
 if(!op)assert.equal(s.damage.annahmeBallen?.level,1,'Die Ladung auf der Tankseite fängt Feuer')
 deckung()
 s=laden(s)
 assert(s,'Wrack muss geladen werden')
 for(let i=0;i<5;i++){
  blastDamage(s,src,emit,1.45,3)
  s.t+=1
  fly(s,1,emit)
 }
 assert.equal(explosionen().length,1)
 if(!op)assert.equal(s.damage.annahmeBallen?.level,2)
 deckung()
 for(const fehler of [{level:3},{from:.9},{at:s.t+1}]){
  const defekt=structuredClone(s)
  Object.assign(defekt.damage[id],fehler)
  assert.equal(laden(defekt),null)
 }
}
// Einer der benachbarten Papierballen entzündet den anderen genau einmal.
for(const fps of [30,60,120]){
 const s=newGame(false,'villa'),[nord,sued]=stellen(s.op).filter(b=>b.brand==='papier')
 const hit=wall(s,{x:nord.x-1.7,y:.66,z:nord.z},{x:1,y:0,z:0},2)
 assert.equal(hit.body?.damageId,nord.damageId)
 const events=[],emit=e=>events.push(e)
 impact(s,hit,{id:'bow',load:'fire'},emit)
 assert(!s.damage[sued.damageId])
 for(let t=1;t<=fps*4;t++){
  s.t=t/fps
  fly(s,1/fps,emit)
 }
 assert.equal(Object.keys(s.damage).length,2)
 for(const [b,k] of [[nord,1],[sued,2]]){
  const h=s.damage[b.damageId]
  assert.equal(h.level,2)
  assert(Math.abs(h.at-k*branddauer(b))<=k/fps)
  assert.equal(obstacle(s,b),b)
 }
 assert(!events.some(e=>e.type==='boom'))
 assert(laden(s))
}
console.log('Beide Laster, Warnfrist, Abschirmung, Folgeschaden, Brandende und Spielstände bestanden.')
