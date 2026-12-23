// Lokale Haltestellenproben. Nur der Startpunkt am Rufknopf und der
// Schwellenblocker sind Eingabefälle. Die Fahrten benutzen den Spieltakt.
import assert from 'node:assert/strict'
import {newGame,focus,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {aufgabe} from '../swiss-einsatz.js'
import {lesen} from '../swiss-lauf.js'
import {fahrtZiel,fahren,pruefeFahrt} from '../swiss-fahrt.js'
import {schachtOffen,fuhrparkSperre,lokal} from '../swiss-fuhrpark.js'
import {stand,move,wall} from '../space.js'
import {floorAt} from '../layout.js'
import {zielId} from '../eingabeart.js'

const m=karte('swiss08'),dt=1/60
assert.deepEqual([m.id,m.n,m.name],['swiss08',8,'Réduit'])
assert.deepEqual(m.routes.lift.map(q=>[q.name,q.x,q.z,q.y]),[['Lastenlift',160,27,0],['Lift oben',160,27,12]])
const lift=s=>s.sw.ride.flotte.find(v=>v.id==='lift')
const seite=y=>y===12?1:-1
const vorplatz=y=>({x:160+seite(y)*2.64,y,z:27})
function neu(y){
 const s=Object.assign(newGame(false,m.id),{difficulty:'normal'})
 step(s,{},dt)
 Object.assign(s.p,vorplatz(y))
 assert(stand(s,s.p.x,y,s.p.z))
 assert.deepEqual(lift(s).halte,[0,12])
 return s
}
// Die leere Station ist kein Missionsziel.
for(const y of [0,12]){
 const s=neu(y),ziel=vorplatz(y)
 s.sw.evidence=y===0
 const [text,ort]=aufgabe(s)
 const b=y===0?m.exit:m.nodes.Regie
 assert.match(text,y===0?/Bergportal/:/Aufnahmetrakt/)
 assert.deepEqual(ort,[b.x,b.y+1.14,b.z])
}
function pruefeStand(s){
 assert(pruefeFahrt(s,m),lift(s).state)
 const q=lesen(JSON.stringify(s))
 assert(q,'Laden im Zustand '+lift(s).state)
 assert.deepEqual(q.sw.ride,JSON.parse(JSON.stringify(s.sw.ride)))
 assert.deepEqual(q.sw.passed,s.sw.passed)
 assert.equal(q.p.y,s.p.y)
 assert.equal(q.sw.seat,s.sw.seat)
 return q
}
function bediene(s,aktion,touch){
 const q=focus(s)
 assert.deepEqual([q?.key,q?.id,q?.aktion],['fahrt','lift',aktion])
 step(s,{use:true,...touch?{touchZiel:zielId(s,q)}:{}},dt)
}
function gitter(s,y){
 const v=lift(s),a=seite(y),p=vorplatz(y)
 const b=fuhrparkSperre(s,false).find(o=>o.kind==='schacht'&&Math.abs(o.x-(160+a*1.802))<.001&&
  Math.abs(o.y-(y+1.223+schachtOffen(v,y)*2.54))<.001)
 assert(b,'Gitter '+y)
 // Das gemeinsame Kabinenmodell gibt die eigentliche Schwelle im
 // Übergang frei. An der leeren Station stoppt das Schachtgitter.
 if(Math.abs(y-v.y)>.012){
  assert.equal(schachtOffen(v,y),0)
  assert(!stand(s,b.x,y,27))
  const hit=wall(s,{...p,y:y+1.58},{x:-a,y:0,z:0},1.63)
  assert.equal(hit.body?.kind,'schacht')
  const probe={...p}
  for(let j=0;j<50;j++)move(s,probe,-a*.04,0,.33)
  assert((probe.x-160)*a>2.12,'Durchtritt in den leeren Schacht')
 }
 for(const dx of [-.31,0,.31])assert.equal(floorAt(b.x+dx,b.z,y,s),y)
}
function fort(s,erreicht,probe=()=>{},eingabe=()=>({})){
 for(let k=0;k<600&&!erreicht();k++){
  step(s,eingabe(k),dt)
  assert.equal(s.mode,'play')
  probe(k)
 }
 assert(erreicht(),'Zeitlimit bei '+lift(s).state)
}
function kabine(s){
 const v=lift(s),p=lokal(v,s.p)
 assert.equal(s.sw.seat,'lift')
 assert(Math.abs(p.y-.075)<1e-6,'Kabinenboden')
 assert(Math.abs(p.x-v.innenX)<1e-6&&Math.abs(p.z-v.innenZ)<1e-6)
 assert(Math.abs(p.x)<=1.061&&Math.abs(p.z)<=1.201)
 if(v.y>.012&&v.y<11.988){
  assert.equal(v.door,0)
  assert.equal(schachtOffen(v,0)+schachtOffen(v,12),0)
  assert(!fahrtZiel(s,m))
 }
}
// Unbesetzte Fahrten ab der Gegenseite. Die zweite lokale Rufprobe
// benutzt die zuvor regulär nach oben gerufene Kabine.
{
 const s=neu(12),v=lift(s)
 for(const y of [12,0]){
  Object.assign(s.p,vorplatz(y))
  const {x,z}=s.p
  gitter(s,y)
  bediene(s,'ruf',y===12)
  assert.equal(v.state,'ruf')
  fort(s,()=>v.state==='bereit'&&v.door===1,k=>{
   assert.deepEqual([s.p.x,s.p.y,s.p.z,s.sw.seat],[x,y,z,null])
   assert(!s.sw.passed.lift)
   if(k===175){pruefeStand(s);gitter(s,0);gitter(s,12)}
  })
  assert.equal(v.y,y)
  assert.equal(fahrtZiel(s,m)?.aktion,'ein')
  gitter(s,12-y)
 }
}
// Ohne Positionswechsel zwischen den beiden bemannten Fahrten.
{
 let s=neu(0)
 for(const [von,nach] of [[0,12],[12,0]]){
  let v=lift(s)
  gitter(s,von);gitter(s,nach)
  bediene(s,'ein',!von)
  assert.equal(v.state,'ein')
  fort(s,()=>v.state==='fahrt',()=>{
   assert.equal(v.door,1)
   assert.equal(v.y,von)
   if(Math.abs(Math.abs(s.p.x-160)-1.8)<.35)assert(stand(s,s.p.x,s.p.y,s.p.z))
  })
  fort(s,()=>Math.abs(v.y-von)>5,()=>kabine(s),k=>({x:k%100<50?1:-1,z:.3}))
  s=pruefeStand(s);v=lift(s)
  fort(s,()=>v.state==='halt'&&v.door===1,()=>kabine(s))
  assert.equal(v.y,nach)
  assert(s.sw.passed.lift)
  assert.equal(schachtOffen(v,von),0)
  assert.equal(schachtOffen(v,nach),1)
  bediene(s,'aus',!!von)
  fort(s,()=>!s.sw.seat,()=>{
   assert.equal(v.door,1)
   assert.equal(v.y,nach)
  })
  assert.equal(v.state,'abgestellt')
  assert((s.p.x-160)*seite(nach)>2.13,'Falscher Ausgang')
  assert.equal(s.p.y,nach)
  assert(stand(s,s.p.x,nach,s.p.z))
  console.log(von,'→',nach,'Ausstieg',s.p.x,s.p.y,s.p.z)
  s=pruefeStand(s)
 }
}
// Nur den Fahrzeugtakt laufen lassen, damit der eingesetzte Posten
// auf der Schwelle bleibt und keine KI ihn während der Probe wegführt.
for(const leer of [false,true]){
 const s=neu(leer?12:0),v=lift(s),post=s.enemies[30],ursprung={x:post.x,y:post.y,z:post.z}
 Object.assign(post,{x:158.2,y:0,z:27})
 bediene(s,leer?'ruf':'ein',false)
 const tick=()=>{
  s.t+=dt
  fahren(s,m,{x:1,z:.6},dt,dt)
 }
 if(!leer)for(let i=0;i<80&&v.state==='ein';i++)tick()
 for(let i=0;i<40;i++)tick()
 assert.equal(v.door,1)
 assert.equal(v.y,0)
 if(!leer)kabine(s)
 pruefeStand(s)
 Object.assign(post,ursprung)
 for(let i=0;i<70;i++)tick()
 assert.equal(v.door,0)
 assert(v.y>0,'Weiterfahrt nach Freigabe')
}
console.log('Réduit · beide Rufstellen, Gitter, Ein-/Ausstieg, Querbewegung, Laden und blockierte Schwelle bestanden')
