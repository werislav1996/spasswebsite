import {fahrzeug,fahrdienst} from '../werkhof-fahrzeuge.js'
// Werkhof West 8.1f · Geometrie, Geschosse, Druckwelle und Pausenstand.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {werkhofStart,starten,hofSchritt,hofEingabe} from '../werkhof.js'
import {startLuft} from '../werkhof-luft.js'
import {werkhof} from '../werkhof-plan.js'
import {sichern,auspacken} from '../werkhof-stand.js'
import {clear,stand,wall,move,dist} from '../space.js'
import {impact,blastDamage} from '../environment.js'
import {schussbahn} from '../combat.js'

const neu=()=>werkhofStart(newGame(),31),still=()=>{}
const {bruch}=werkhof,glas=bruch.filter(b=>b.kind==='sglass'),holz=bruch.filter(b=>b.hofHolz)
assert.equal(new Set(bruch.map(b=>b.damageId)).size,bruch.length)
assert.equal(glas.length,10)
assert.deepEqual(new Set(holz.map(b=>b.art)),new Set(['holztuer','kiste','zaun']))
const lager=bruch.find(b=>b.damageId==='hof-lager')
// Auch wenn die erste Aktion der Runde eine Explosion ist.
{
 const s=neu()
 blastDamage(s,{x:40,y:1,z:5.5},still,5,3)
 assert.equal(s.damage[lager.damageId]?.level,1)
 assert(stand(s,38,0,5.5))
}
// Jede Scheibe einzeln aus der Raummitte heraus prüfen. Der Sims bleibt.
for(const b of glas){
 const s=neu(),ereignisse=[],emit=e=>ereignisse.push(e)
 const v=b.w>b.d?{x:0,y:0,z:Math.sign(b.z-7)}:{x:Math.sign(b.x),y:0,z:0}
 const ort=(d,y=1.56)=>({x:b.x+d*v.x,y,z:b.z+d*v.z})
 const a=ort(-1),p=ort(1)
 assert(clear(s,a,p,.03,true),b.damageId)
 assert(!clear(s,a,p),b.damageId)
 assert.equal(wall(s,a,v,2).body,b)
 assert.deepEqual(s.damage,{})
 const q={},hit=schussbahn(s,a,v,2,emit,q)
 assert(!hit.body);assert.equal(q.glasFaktor,.88)
 assert.equal(ereignisse.filter(e=>e.name==='glass').length,1)
 assert(clear(s,a,p));assert(!clear(s,ort(-1,.54),ort(1,.54)))
 assert(!stand(s,b.x,0,b.z));assert.deepEqual(Object.keys(s.damage),[b.damageId])
 assert(!clear(neu(),a,p))
}
// Ein echter Dienstpistolenschuss vom HQ durch das südliche Fenster.
{
 const s=neu(),events=[],emit=e=>events.push(e)
 Object.assign(s.p,{x:2,y:0,z:11.5,yaw:Math.PI,pitch:0})
 for(let i=0;i<45;i++)step(s,{pressed:!i,fire:!i},1/120,emit)
 assert.equal(events.filter(e=>e.name==='glass').length,1)
 assert(s.damage['hof-glas-2_13']?.level)
}
for(const b of holz){
 const s=neu(),events=[],emit=e=>events.push(e)
 const v=b.w>b.d?{x:0,y:0,z:1}:{x:1,y:0,z:0}
 const a={x:b.x-v.x*1.1,y:1,z:b.z-v.z*1.1}
 const hit=wall(s,a,v,2.2)
 assert.equal(hit.body?.damageId,b.damageId)
 assert(!stand(s,b.x,0,b.z))
 impact(s,hit,{id:'pistol',damage:28},emit)
 assert.equal(s.damage[b.damageId].level,0);assert(!stand(s,b.x,0,b.z))
 impact(s,hit,{id:'rifle',damage:100},emit)
 assert(stand(s,b.x,0,b.z),b.damageId)
 assert(!wall(s,a,v,2.2).body,b.damageId)
 assert.equal(events.filter(e=>e.type==='damage').length,1)
 assert(events.some(e=>e.name===(b.art==='holztuer'?'doorKick':'furnitureBreak')))
 const p={...a,y:0}
 for(let j=0;j<22;j++)move(s,p,.1*v.x,.1*v.z,.32,true)
 assert(dist(p,{x:b.x+1.1*v.x,z:b.z+1.1*v.z})<.001,b.damageId)
}
// Ein Fahrzeug kann durch ein Fenster zielen. Der Warnhinweis allein
// darf weder die Scheibe brechen noch dem Spieler schaden.
{
 const s=neu(),v=fahrzeug('car',1),ereignisse=[],emit=e=>ereignisse.push(e)
 s.hof.wagen.push(v)
 Object.assign(v,{x:2,z:20})
 Object.assign(s.p,{x:2,y:0,z:11.5})
 const tick=()=>fahrdienst(s,v,.001,emit,still,still)
 tick()
 assert(v.zielt);assert.deepEqual(s.damage,{})
 s.t=v.bis;tick()
 assert(s.damage['hof-glas-2_13']?.level)
 assert.equal(ereignisse.filter(e=>e.name==='glass').length,1)
}
// Ein Abwurf gegen die Laderampe bricht das Lagertor. Die feste Lagerwand
// daneben schirmt dieselbe Ladung auf der Innenseite weiterhin ab.
{
 const s=neu(),h=s.hof
 Object.assign(s.p,{x:5.33,z:4})
 assert(startLuft(s,'ac'))
 hofEingabe(s,{alt:true},1/60,still)
 hofEingabe(s,{alt:true},1/60,still)
 Object.assign(h.luft,{x:41,y:0,z:5.5})
 hofEingabe(s,{fire:true,pressed:true},1/60,still)
 for(let j=0;j<120&&h.ladungen.length;j++)hofEingabe(s,{},1/60,still)
 assert(s.damage[lager.damageId]?.level)
 assert(!clear(s,{x:39,z:8,y:1},{x:37,z:8,y:1}))
}
{
 const s=neu(),events=[],emit=e=>events.push(e)
 const ziel={x:38,y:1,z:5.5}
 impact(s,wall(s,{...ziel,x:40},{x:-1,y:0,z:0},4),{id:'pistol',damage:31},emit)
 blastDamage(s,{x:2,y:1.6,z:15},emit,5,3)
 assert(s.damage['hof-glas-2_13']?.level)
 assert.equal(s.damage[lager.damageId].verschleiss,31)
 let json
 globalThis.localStorage={setItem(k,v){json=v},getItem(){return null}}
 assert(starten(s));s.hof.lauf=s.hof.plan.menge;hofSchritt(s,1/60,still)
 assert.equal(sichern(s),'gespeichert')
 const q=auspacken(json)
 assert(q.damage['hof-glas-2_13']?.level)
 assert.equal(q.damage[lager.damageId].verschleiss,31)
 assert(!stand(q,38,0,5.5))
 const alt=JSON.parse(json)
 delete alt.hof.bauschaden
 assert.deepEqual(auspacken(JSON.stringify(alt)).damage,{})
 for(const bad of [[],null,{'hof-lager':120},{unbekannt:1},{'hof-glas-2_13':1}]){
  alt.hof.bauschaden=bad
  assert.equal(auspacken(JSON.stringify(alt)),null)
 }
}
console.log('OK · 10 Scheiben, Türen, Zäune, Kisten, P226, AC-130, neue und alte Pausenstände')
