// Sicht, Sprünge und Übernahme der alten Treppenlagen. Routen, Talziele
// und die einzelnen Zugzustände werden im Adlerauge-Satz geprüft.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,dist,clear} from '../space.js'
const start=op=>Object.assign(newGame(false,op),{difficulty:'normal'})
const laden=s=>lesen(JSON.stringify(s))
const m=karte('swiss13'),s=start(m.id)
const alteLage=()=>{
 const q=structuredClone(s)
 delete q.sw.adlerauge.bunker
 for(const i of [4,5])q.enemies[i].sw.herkunft='Unteres Aussenpodest'
 return q
}
const alt=alteLage()
Object.assign(alt.p,{x:-69.2,y:16,z:63.05})
const neu=laden(alt)
assert(neu)
assert(dist(neu.p,{x:-70.88,y:16,z:71.95})<.002)
assert.equal(neu.sw.adlerauge.bunker,1)
assert.deepEqual(neu.enemies.slice(4,6).map(e=>e.sw.herkunft),['Verteilerpodest','Verteilerpodest'])
assert(dist(neu.p,laden(neu).p)<.001)
const gesperrt=alteLage()
Object.assign(gesperrt.p,{x:42,y:36-5/5.3,z:10})
assert(!laden(gesperrt))
Object.assign(gesperrt.p,{x:42,y:36,z:6})
assert(!laden(gesperrt))
const falsch=structuredClone(s)
falsch.sw.adlerauge.bunker=2
assert(!laden(falsch))

const offen=structuredClone(s)
for(const d of offen.sw.doors)d.ziel=d.open=1
const blick=[[-55,11.65,103],[-52,11.65,119],[-52,11.65,92],[-68,11.65,78],
 [-17,11.65,93],[14,37.65,6],[75,108,110],[-75,108,110],[2,65,-85]]
let strahlen=0,spruenge=0
for(const {a,b} of m.sonnrainTreppen){
 const lauf=t=>({x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y),z:a.z+t*(b.z-a.z)})
 if(a.x>=42)for(const [x,y,z] of blick)for(const h of [1.06,1.65])for(const t of [.08,.28,.5,.72,.92]){
  const ziel=lauf(t)
  ziel.y+=h
  assert(!clear(offen,{x,y,z},ziel,.03,true),a.name+' vom Stand '+[x,y,z])
  strahlen++
 }
 const q=structuredClone(offen),p=q.p
 Object.assign(p,lauf(.5),{ground:true,vy:0})
 assert(stand(q,p.x,p.y,p.z,.34,1.82),a.name)
 for(let i=0;i<170;i++){
  step(q,{jump:i===0},1/120)
  if(!i)assert(!p.ground&&p.vy>0,a.name+' Absprung')
  if(p.ground)break
 }
 assert(p.ground&&stand(q,p.x,p.y,p.z,.34,1.82),a.name+' Landung')
 assert(Math.abs(p.y-untergrund(m,p.x,p.z,p.y))<.12,a.name)
 assert(dist(p,lauf(.5))<.25,a.name+' Absatz')
 spruenge++
}
assert(strahlen>600&&spruenge===21)

for(const gerettet of [undefined,1,8]){
 let q=start('swiss08')
 if(gerettet)q.sw.gerettet=gerettet
 const nachrichten=[],emit=e=>{if(e.type==='hint'&&/^(Schichtbuch|Techniker) ·/.test(e.text))nachrichten.push(e.text)}
 for(let i=0;i<6*120;i++){
  step(q,{},1/120,emit)
  if(i===120)q=laden(q)
  assert(q&&q.alert===0)
 }
 assert.equal(nachrichten.length,1)
 assert(nachrichten[0].startsWith(gerettet?'Techniker':'Schichtbuch'))
}
console.log('Sonnrain · '+strahlen+' verdeckte Sichtachsen, '+spruenge+' Sprünge, Altstand und Schichtwechsel geprüft')
