// 13 neue Sonderlagen, echte Auf- und Abstiege und Übergabe der
// Angreifer an die bestehenden Treppen und den HQ-Sabotageauftrag.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofAuftrag,hofSchritt} from '../werkhof.js'
import {plan,platz,richtungen,verzeichnis} from '../werkhof-wellen.js'
import {trupp84} from '../werkhof-vorstoss84.js'
import {besetzen86,stoerimpuls86} from '../werkhof-vorstoss86.js'
import {bezirke84} from '../werkhof-felder85.js'
import {routen,umgehen} from '../werkhof-wege81.js'
import {sturmbild} from '../werkhof-sturmbild83.js'
import './anwesenheit.mjs'

const lagen=[32,38,42,48,55,60,65,70,80,90,110,125,150]
const dt=1/30,ton=[],emit=e=>{if(e.type==='sound')ton.push(e.name)}
for(const seed of [31,87,260,4832]){
 assert.equal(new Set(lagen.map(n=>plan(seed,n).spezial)).size,13)
 for(let n=1;n<=150;n++){
  const p=plan(seed,n)
  const trupp=Array.from({length:p.menge},(_,i)=>platz(p,i))
  assert(trupp.every(a=>p.fronten.includes(a.front)&&verzeichnis[a.id][0]<=n))
  assert.equal(trupp.filter(a=>a.id==='boss').length,+(n%5===0&&n>=10))
  if(n<=4)assert(trupp.every(a=>a.front===richtungen[n-1]))
  if([42,90,110,125,150].includes(n)){
   const unten=trupp.filter(a=>a.gang86)
   assert.equal(unten.length,4)
   assert.deepEqual(new Set(unten.map(a=>a.front)),new Set(richtungen))
   assert(unten.every(a=>a.sabotage&&!a.steg&&!a.leiter84))
  }
  if(n===60)assert.deepEqual(new Set(trupp.slice(0,4).filter(a=>a.id==='rueckeroberer').map(a=>a.front)),new Set(richtungen))
  if(n===80)assert(p.nacht85)
  if(n%25===0)assert.equal(trupp[Math.floor(2*p.menge/3)].id,'boss')
 }
}
{
 const s=werkhofStart(newGame(),31),h=s.hof
 h.welle=90;h.plan=plan(31,90);h.reviere84=15
 h.versorgung.bauten=[0,1,2].map(revier85=>({art:'nest',rest:5,revier85}))
 assert(starten(s))
 const a=platz(h.plan,h.plan.pflicht.indexOf('rueckeroberer'))
 assert.equal(a.front,'Süd')
}
const neu=n=>{
 const s=werkhofStart(newGame(),31),h=s.hof
 h.welle=n;h.plan=plan(h.seed,n)
 assert(starten(s));h.lauf=h.plan.menge
 return s
}
function ein(s,a){
 const h=s.hof
 h.naechste=0;h.nach.push({...a,ab:h.zeit})
 hofSchritt(s,dt,emit)
 return s.enemies.at(-1)
}
function weiter(s){
 s.t+=dt;s.hof.zeit=s.t
 hofSchritt(s,dt,emit)
 // Den Aufzug und das Erdgeschoss für nachrückende Trupps freigeben.
 for(const e of s.enemies)hofAuftrag(s,e,dt,emit)
}
const gruppe=new THREE.Group(),zeichnen=sturmbild(gruppe)
for(const n of [38,42]){
 const s=neu(n),h=s.hof
 if(n===42){
  h.maxHp=h.hp=20000
  h.quartier84={tore:{ugw:200,ugo:200}}
 }
 const trupp=Array.from({length:n===38?2:4},(_,i)=>ein(s,platz(h.plan,i)))
 assert.equal(new Set(trupp).size,trupp.length)
 const gesehen=new Set()
 for(let i=0;i<(n===38?63:117)/dt;i++){
  weiter(s)
  for(const e of trupp)if(!e.hang83&&(n===38?e.y>=3.9:e.y< -3.1))gesehen.add(e.front)
 }
 assert.equal(gesehen.size,trupp.length)
 assert(trupp.every(e=>!e.hang83&&!e.route86))
 if(n===42){
  assert.equal(h.quartier84.tore.ugw,-1)
  assert.equal(h.quartier84.tore.ugo,-1)
  assert(trupp.every(e=>e.haus&&e.y>=4))
  assert.equal(ton.filter(id=>id==='hofKanal86').length,4)
 }
}
for(const a of [-1,1]){
 const s=neu(70),front=a<0?'West':'Ost'
 const e=ein(s,{id:'pionier',front,weg:1,leiter84:true,sabotage:true,platz:0})
 Object.assign(e,{x:12*a,z:7,y:0,etappe:routen[front][1].length-2})
 let aufgebaut=false
 for(let i=0;i<15/dt&&!e.haus;i++){
  weiter(s)
  if(!aufgebaut&&e.hang83?.rampe86){
   zeichnen(s,s.p,{})
   assert(gruppe.children.some(m=>m.count>=20))
   for(const m of gruppe.children)assert(m.instanceMatrix.array.subarray(0,16*m.count).every(Number.isFinite))
   aufgebaut=true
  }
 }
 assert(aufgebaut&&e.haus&&e.y===4.26)
}
assert.equal(ton.filter(k=>k==='hofRampe86').length,2)
{
 const s=neu(48),h=s.hof
 const e=ein(s,platz(h.plan,0))
 Object.assign(e,{x:17,y:0,z:8})
 stoerimpuls86(s,emit);stoerimpuls86(s,emit)
 assert(h.stoerung>h.zeit)
 assert.equal(ton.filter(k=>k==='hofStoerrer86').length,1)
 e.hp=0;h.zeit+=12
 stoerimpuls86(s,emit)
 assert(h.stoerung<h.zeit)
}
{
 const s=neu(32),h=s.hof
 for(const r of bezirke84){besetzen86(s,r,emit);besetzen86(s,r,emit)}
 assert.equal(h.nach.length,8)
 h.quartier84={tore:{west:245,nord:215,ost:20}}
 assert.deepEqual(umgehen(s,{generation:1},routen.West[1]).at(-1),[6,7])
}
{
 const s=neu(65),h=s.hof
 const e=ein(s,{id:'patrol',front:'Nord',weg:0,sabotage:true,platz:0})
 Object.assign(e,{x:-4,y:0,z:-40})
 h.ladungen.push({pos:{x:-2,y:25,z:-40},v:{x:0,y:-1,z:0},radius:19,speed:30,rest:40})
 assert(trupp84(s,e,dt,emit))
 assert(e.sprung86&&e.x< -4)
 s.t+=2
 trupp84(s,e,dt,emit)
 assert(!e.sprung86)
}
console.log('8.6f · W1–150, 13 Sonderlagen, Dächer, beide Kellertore, Sturmrampe, Störimpuls und Verstärkung geprüft')
