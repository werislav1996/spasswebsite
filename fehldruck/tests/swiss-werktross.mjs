// Physische Übergabe vom Maschinenkai bis vor das obere Werkstor.
// Kein Kameratrick und keine zweite Besatzung. Der Direktstart bleibt neutral.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {lesen,lauf} from '../swiss-lauf.js'
import {karte,untergrund} from '../swiss-karte.js'
import {imSee} from '../swiss-seeprofil.js'
import {abfahrt,konvoiSchritt,transportTreffer} from '../swiss-konvoi.js'
import {dienstSchritt,uebergabe,validGeleit} from '../swiss-dienst.js'
import {werkverkehr} from '../swiss-werktross.js'
import {stand,move,dist,wall} from '../space.js'

const dt=1/30,leer=()=>{},fahrzeuge=s=>s.sw.konvoi.filter(v=>werkverkehr(v.id))
const start=(op,folge=[])=>Object.assign(newGame(false,op,2,folge),{difficulty:'normal'})
const laden=s=>lesen(JSON.stringify(s))
const see=karte('swiss06'),tal=karte('swiss07')
function werft(schaden){
 const s=start('swiss06'),beide=fahrzeuge(s)
 assert.equal(beide.length,2)
 assert.deepEqual(uebergabe(s),[])
 assert(!stand(s,2444,0,257),'offener See')
 assert(!transportTreffer(s,beide[0],500))
 for(let i=0;i<320*30;i++){
  s.t+=dt
  for(const v of beide)if(v.zustand==='bereit'&&s.t>=v.los)abfahrt(s,v,leer)
  if(i===65*30)assert(transportTreffer(s,beide[0],schaden))
  konvoiSchritt(s,dt,leer,leer,leer)
 }
 assert(laden(s))
 return s
}
const s=werft(21),wagen=fahrzeuge(s)[0]
for(const {a,b,w} of see.uferachsen){
 const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
 for(let i=1;i<d;i++)for(const v of [.01,w*.5-.06,-w*.5+.06]){
  const x=a.x+(dx*i+dz*v)/d,z=a.z+(dz*i-dx*v)/d
  assert.equal(untergrund(see,x,z,0),0)
  assert(!imSee(see,{x,z}))
  assert(Math.abs(wall(s,{x,y:2,z},{x:0,y:-1,z:0},4).d-2)<.04)
 }
}
assert.equal(fahrzeuge(s).filter(v=>v.zustand==='Posten').length,2)
const abgestellt=structuredClone(s)
abgestellt.enemies[wagen.sitze[0]].hp=0
assert.deepEqual(uebergabe(abgestellt).map(v=>v.id),['swiss06/streife'])
s.enemies[wagen.sitze[1]].hp=21
const folge=uebergabe(s)
assert.deepEqual(folge,uebergabe(s))
assert.equal(folge.length,2)
assert.equal(folge[0].hp,209)
assert.equal(folge[0].sitze[1].hp,21)
assert(validGeleit(folge,7))
assert(!validGeleit([folge[1],folge[1]],7))
const doppelt=structuredClone(folge)
doppelt[0].sitze[1].sitz=0
assert(!validGeleit(doppelt,7))
const ausfall=uebergabe(werft(500))
assert.deepEqual(ausfall.map(v=>v.id),['swiss06/streife'])
assert.deepEqual(fahrzeuge(start('swiss07',ausfall)).map(v=>v.id),['swiss06/streife'])

const daten=new Map(),l=lauf({getItem:k=>daten.get(k)??null,setItem:(k,v)=>daten.set(k,v)})
s.sw.done=true;s.mode='report'
const ende=l.ziel(s),pass=l.naechste(ende)
assert.deepEqual(ende.carry,folge)
assert.equal(pass.op,'swiss07')
assert(laden(pass))
assert.equal(fahrzeuge(l.weiter()).length,2)
const falsch=structuredClone(pass)
fahrzeuge(falsch)[0].kurs[2].x+=.1
assert(!laden(falsch))

for(const hz of [30,60,120])for(const alarm of [false,true])for(const liste of [folge,[folge[0]],ausfall]){
 const fall=hz+' Hz · '+(alarm?'Alarm':'regulär')+' · '+liste.map(v=>v.kind).join(' + ')
 let q=start('swiss07',liste),tross=fahrzeuge(q),gesichert=false
 assert.deepEqual(tross.map(v=>v.id),liste.map(v=>v.id),fall)
 for(const [i,v] of tross.entries()){
  assert.equal(v.hp,liste[i].hp)
  assert.deepEqual(v.sitze.map(id=>[q.enemies[id].posten,q.enemies[id].hp]),liste[i].sitze.map(e=>[e.person,e.hp]))
  assert(!stand(q,v.x,36,v.z))
 }
 const los=tross.map(v=>(alarm?112:137)+(v.kind==='car'?2.9:0))
 if(alarm)Object.assign(q.enemies[1],{spotted:true,state:'combat',lastSeen:q.t,goal:{...q.p},ruf:0,visible:true})
 for(let i=0;i<240*hz;i++){
  q.t+=1/hz
  dienstSchritt(q,tal,1/hz,leer)
  for(const [j,v] of tross.entries()){
   if(q.t<los[j])assert.equal(v.strecke,0,fall)
   if(i===Math.round((los[j]+1)*hz))assert(v.strecke>0,fall)
   assert(!v.stau,fall)
  }
  // Beim früheren Stillstand auf der Rampe sichern. Bei Alarm wird die
  // Fahrt aus dem Speicherstand, sonst ohne Unterbrechung fortgesetzt.
  const v=tross[0]
  if(!gesichert&&v.fahrt===13&&v.x>=(v.kind==='truck'?240.7:247.3)){
   const weiter=laden(q)
   assert(weiter,fall)
   assert.deepEqual(fahrzeuge(weiter),JSON.parse(JSON.stringify(tross)),fall)
   if(alarm){q=weiter;tross=fahrzeuge(q)}
   gesichert=true
  }
 }
 assert(gesichert,fall)
 assert.equal(!!q.sw.funk.A,alarm)
 assert.equal(q.sw.protokoll.filter(e=>e.aktion==='Kontrolle am Werkstor').length,alarm?2:0)
 for(const v of tross){
  assert.equal(v.zustand,'Posten',fall)
  assert.equal(v.fahrt,v.kurs.length)
  assert.equal(v.y,65)
  assert(dist(v,v.kurs.at(-1))<.02)
 }
 assert(laden(q))
}

const direkt=start('swiss07')
assert.equal(fahrzeuge(direkt).length,0)
assert(laden(direkt))
let meter=0
for(const rueck of [false,true]){
 const punkte=[...tal.pegelweg]
 if(rueck)punkte.reverse()
 const p={...punkte[0]}
 for(let i=1;i<punkte.length;i++){
  const a=punkte[i-1],b=punkte[i],d=dist(a,b),n=Math.ceil(d/.085)
  for(let j=0;j<n;j++){
   move(direkt,p,(b.x-a.x)/n,(b.z-a.z)/n,.34)
   assert(stand(direkt,p.x,p.y,p.z,.34,1.85))
   assert.equal(p.y,20)
  }
  assert(dist(p,b)<.02,b.name)
  meter+=d
 }
}
console.log('Werft und Werkstor · Lkw, Streife und Konvoi bei 30/60/120 Hz mit und ohne Alarm, Ausfall, Direktwahl, Laden und '+Math.round(meter)+' m Pegelweg geprüft')
