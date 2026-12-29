// Echte Bewegungen, Richtungswechsel, Deckung und Flanken der Dachwege.
import assert from 'node:assert/strict'
import {newGame,locomotion} from '../mission.js'
import {werkhofStart,hofAuftrag,starten,hofSchritt} from '../werkhof.js'
import {werkhof,punkt,tore,dachrouten,dachflanken,randX,randZ} from '../werkhof-plan.js'
import {fahrzeug,fahrdienst} from '../werkhof-fahrzeuge.js'
import {plan,platz} from '../werkhof-wellen.js'
import {move,path,dist,face,clear,stand} from '../space.js'

const neu=()=>werkhofStart(newGame(),31),dt=1/60,still=()=>{}
assert.deepEqual([2*randX,2*randZ],[320,260])
const welle=plan(31,10)
assert.deepEqual(new Set(Array.from({length:welle.menge},(_,i)=>platz(welle,i).front)),new Set(Object.keys(tore)))
const probe=neu()
for(const [l,r,a,b,achse,von,bis] of werkhof.ramps){
 const x=achse==='x'
 const fuss=punkt([x?l-1:(l+r)/2,x?(a+b)/2:a-1,von])
 const ende=punkt([x?r+1:(l+r)/2,x?(a+b)/2:b+1,bis])
 for(const [start,ziel] of [[fuss,ende],[ende,fuss]]){
  const p=Object.assign(probe.p,start,{ground:true,vy:0,yaw:face(start,ziel)})
  for(let i=0;i<360&&dist(p,ziel)>.12;i++){
   probe.t+=dt;locomotion(probe,{z:1,sprint:true},dt,still)
  }
  assert(dist(p,ziel)<.13&&p.ground&&Math.abs(p.y-ziel.y)<.01,JSON.stringify([start,ziel,p.x,p.y,p.z]))
  for(const r of [.34,.46]){
   const route=path(probe,start,ziel,1250,r)
   assert(route.length&&dist(route.at(-1),ziel)<.8,JSON.stringify({start,ziel,r,ende:route.at(-1)}))
   const e={...start},n=Math.round(dist(start,ziel)*10)
   for(let i=0;i<n;i++)move(probe,e,(ziel.x-start.x)/n,(ziel.z-start.z)/n,r)
   assert(dist(e,ziel)<.001&&Math.abs(e.y-ziel.y)<.01,JSON.stringify([e,ziel]))
  }
 }
}
// Dächer und Aussenposten schützen einen zweiten, unabhängigen Laufweg.
for(const [x,z,y] of [[1,9,4.26],[-32,1,6.28],[29,3,8.08],[41,40,6.26],[-99,-37,5.26],[96,36,4.26],[42,60,6.26]]){
 assert(stand(probe,x,0,z));assert(stand(probe,x,y,z))
 assert(!clear(probe,{x,z,y:y+1},{x,z,y:1.6}))
}
for(const x of [-15,16]){
 assert(stand(probe,x,0,7))
 assert(!clear(probe,{x,y:12,z:7},{x,y:1.6,z:7}))
}
assert(clear(probe,{x:-40,y:1.5,z:40},{x:-7,y:1.5,z:40}))
assert(!clear(probe,{x:-21,y:11,z:40},{x:-21,y:1.5,z:40}))
// Ein Fernschütze muss über die Treppe aufsteigen und die Stellung ohne
// Sichtkontakt wieder räumen. Die Spielfigur bleibt im geschützten HQ.
for(const wege of [dachrouten,dachflanken])for(const [front,weg] of Object.entries(wege)){
 const s=neu()
 starten(s);hofSchritt(s,dt,still)
 const e=s.enemies[0]
 Object.assign(e,punkt(tore[front][0]),{front,dach:true,flankendach:wege===dachflanken,auftrag:false,typ:'sniper'})
 // Der Spieler bleibt am Treppenpodest im Erdgeschoss in Deckung.
 Object.assign(s.p,punkt(front==='Nord'?[-3,12]:[-7,3]))
 let oben=false
 for(let j=0;j<78/dt&&e.dach;j++){
  s.t+=dt;hofAuftrag(s,e,dt,still)
  if(e.etappe===weg.length&&e.y>=4)oben=true
 }
 assert(oben&&!e.dach&&e.y<=.05&&!e.escaped,JSON.stringify([front,e.etappe,e.x,e.y,e.z]))
}
for(const id of ['bus','tank','truck'])for(const tor of ['Nord','Süd']){
 const v=fahrzeug(id,1,tor)
 Object.assign(probe.p,{x:-14,z:7,y:5.24})
 v.waffenausfall=true
 for(let j=0;j<40/dt&&!v.halt;j++){
  fahrdienst(probe,v,dt,still,still,still)
  const q=v.box
  // Unterirdische Leitungen und Decken mittig unter der Strasse
  // berühren die Kolonne nur, wenn sie über die Fahrbahn hinausragen.
  const block=werkhof.solids.find(b=>b.y+b.h/2>q.low&&b.y-b.h/2<q.high&&Math.abs(b.x-q.x)<(b.w+q.w)/2&&Math.abs(b.z-q.z)<(b.d+q.d)/2)
  assert(!block,JSON.stringify([id,tor,v.x,v.z,block?.art,block?.x,block?.z]))
 }
 assert(v.halt)
}
console.log('Werkhof · 320 × 260 m, Treppen und Stege beidseitig, sechs Dachrouten, Deckung und beide Kolonnen geprüft')
