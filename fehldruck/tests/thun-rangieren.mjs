// node fehldruck/tests/thun-rangieren.mjs <Ordner der Altstände>
// --hall misst separat die vier Spuren und verlangt lückenlosen Motorhall.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {newGame,step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {achse} from '../swiss-fuhrpark.js'
import {fahrwerk,panzerBlick,panzerSchuss} from '../swiss-strassenantrieb.js'
import {abfahrt,konvoiSchritt} from '../swiss-konvoi.js'
import {swissRoom,swissSound} from '../swiss-kulisse-ton.js'
import {werkStrassen} from '../swiss-thun-werk.js'
import {angle,clamp,dist,face,vec,wall} from '../space.js'

const m=karte('swiss11'),N=m.nodes,dt=1/120,ruhe=()=>{},rund=n=>+n.toFixed(3)
const ort=v=>[rund(v.x),rund(v.z)]
const lenkung=(v,a)=>clamp(2.1*angle(a-v.yaw),-1,1)

// Der gespeicherte Stand kommt aus thun-bestand.mjs vorher. Ab dem Laden
// wird auch für Turm, Bremsung und Wende ausschliesslich step aufgerufen.
function langsam(dir){
 const s=lesen(readFileSync(join(dir,'tor.json'),'utf8'))
 assert(s&&s.sw.seat==='tank'&&s.op===m.id)
 const v=s.sw.ride.flotte[0],history=new Map(),wechsel=[]
 let kies,tor
 function tick(i){
  step(s,i,dt,ruhe)
  assert.equal(s.mode,'play')
  assert.equal(s.sw.ride.schuss,0)
  assert.equal(v.hp,v.maxHP)
  let pegel
  swissSound(s,history,ruhe,ruhe,(...a)=>{if(a[6]==='thunKies')pegel=a[1]},false)
  assert(Number.isFinite(pegel))
  if(v.x>=72&&!tor)tor=[...ort(v),rund(v.yaw),rund(v.turret)]
  if(v.z<14&&v.z>8){
   if(kies===undefined||kies!==(pegel>0))wechsel.push([...ort(v),rund(v.speed),pegel])
   kies=pegel>0
   assert(Math.abs(v.speed-3.216)<.001,'Bremsschwelle am Belagwechsel')
  }
 }
 function bis(fertig,eingabe){
  for(let j=0;!fertig();j++){
   assert(j<2100,'Rangieren stockt bei '+ort(v))
   tick(eingabe())
  }
 }
 const halt=()=>bis(()=>v.speed===0,()=>({jump:true}))
 const blick=a=>bis(()=>Math.abs(angle(a-v.turret))<=.004,()=>({dx:clamp(angle(a-s.p.yaw),-.03,.03),dy:-s.p.pitch}))
 function rollen(q){
  bis(()=>dist(v,q)<v.speed**2/17.6+.09,()=>({x:lenkung(v,face(v,q)),z:.24}))
  halt()
  assert(dist(v,q)<.15)
 }
 halt()
 blick(2.06)
 rollen({x:96,z:20})
 assert(tor&&Math.abs(tor[2]-tor[3])>.5,'Schräger Turm am Tor')
 bis(()=>Math.abs(angle(v.yaw))<=.005&&Math.abs(v.steer)<=.01,()=>({x:clamp(2.15*angle(-v.yaw),-1,1)}))
 blick(face(v,N.Hallentor))
 const b=panzerBlick(v),a=vec(v.turret,0)
 assert(!wall(s,b,a,30).body,'Blick zurück zum Tor')
 assert(!panzerSchuss(s,v,b,a).block.body,'Rohr beim Rückblick')
 const haltort=ort(v)
 rollen({x:96,z:-18})
 assert.equal(wechsel.length,2)
 assert(wechsel[0][3]===0&&wechsel[1][3]>0,'Beton → Schotter')
 console.log('Langsamfahrt',{tor,haltort,wechsel,ende:ort(v),hp:v.hp,schuss:s.sw.ride.schuss})
}

// Die übrigen Proben setzen pro Versuch die Ausgangslage einmalig.
// Nur das Fahrwerk bewegt die Wanne, der Konvoi steuert den Hub.
function aufstellung({x,z},yaw){
 const s=newGame(false,m.id),v=s.sw.ride.flotte[0]
 Object.assign(v,{x,z,yaw,turret:yaw,state:'fahrt'})
 s.sw.seat=v.id;s.p.yaw=yaw;s.p.pitch=0
 function tick(i){
  s.t+=dt
  fahrwerk(s,m,v,i,dt,ruhe)
  Object.assign(s.p,achse(v,0,-.48,.78),{yaw:s.p.yaw})
  assert.equal(v.hp,v.maxHP)
  assert.equal(v.y,6)
 }
 return {s,v,tick}
}
function zurueck(a,b,weg=[a,b]){
 const {v,tick}=aufstellung(a,face(weg[1],a))
 let n=1
 let j=0
 for(;dist(v,b)>=4;j++){
  assert(j<120/dt,'Rückfahrt stockt bei '+ort(v))
  if(n<weg.length-1&&dist(v,weg[n])<4)n++
  tick({x:lenkung(v,face(weg[n],v)),z:-.9})
  assert(v.speed<0)
 }
 console.log(a.name+' → '+b.name,{sekunden:rund(j*dt),meter:rund(v.km),hp:v.hp})
}

function liftprobe(){
 const {s,v,tick}=aufstellung(N.Fahrzeuglift,Math.PI/2)
 const lift=s.sw.konvoi.find(q=>q.id==='swiss11/R3'),gruppen=[],bewegt=[]
 // Nur die Zeichenobjekte sind Stellvertreter. Die sichtbaren Gruppen
 // werden von den tatsächlichen Bewegungsfunktionen der Werkansicht gesetzt.
 const k={box:ruhe,cyl:ruhe,ell:ruhe,wire:ruhe,sign:ruhe,flat:ruhe,shaft:ruhe,end:ruhe,
  begin(x,y,z){
   const q={position:{x,y,z},visible:true}
   gruppen.push(q)
   return q
  }}
 werkStrassen(k,m,{},bewegt)
 const deckel=gruppen.filter(q=>q.position.z===lift.z),lampe=gruppen.find(q=>q.position.z===231.78)
 assert(deckel.length===2&&lampe)
 let stau=0,hub=0,licht=0
 abfahrt(s,lift,ruhe)
 for(let j=0;j<19/dt;j++){
  const y=lift.y
  tick(j<3/dt?{}:v.x<792?{z:.6}:{jump:true})
  konvoiSchritt(s,dt,ruhe,ruhe,ruhe)
  for(const f of bewegt)f(s)
  if(lift.stau)stau++
  if(lift.y>y)hub++
  if(lampe.visible){
   assert(lift.y>y,'Warnlicht bei ruhendem Lift')
   licht++
  }
  if(j<3/dt)assert(lift.stau&&lift.y===lift.ursprung.y)
  if(lift.y===lift.ursprung.y)assert(deckel.every(q=>q.visible&&Math.abs(Math.abs(q.position.x-lift.x)-1.075)<.001))
  if(lift.fahrt)assert(deckel.every(q=>!q.visible))
 }
 assert(licht>0&&licht<hub,'Blinklicht fehlt oder leuchtet durchgehend')
 assert.equal(lift.y,lift.hub)
 assert(lift.strecke>40)
 abfahrt(s,lift,ruhe)
 assert.equal(s.sw.protokoll.filter(e=>e.id===lift.id&&e.aktion==='Abfahrt').length,1)
 console.log('Lift',{stau:rund(stau*dt),hub:rund(hub*dt),licht:rund(licht*dt),meter:rund(lift.strecke)})
}

// Dieselben Spuren wie in thun-werk, hier mit Messung in jedem 120-Hz-Takt.
// Der Schall unter der gemeinsamen Zwischendecke darf auch am Knick
// der beiden Tunnelachsen in keiner Fahrtrichtung abreissen.
function knick(seite,gas){
 const p=[[529,-38.7],[692,25],[786,81.66]].map(([x,z])=>({x,z:z+seite*6.7}))
 if(gas<0)p.reverse()
 const versatz=gas<0?Math.PI:0
 const {s,v,tick}=aufstellung(p[0],face(p[0],p[1])+versatz)
 let n=1,takte=0,meter=0,beginn,ende
 for(let j=0;j<120/dt;j++){
  if(dist(v,p[n])<5&&++n===p.length)break
  const km=v.km
  s.p.yaw=v.yaw+seite*Math.PI/2
  tick({x:lenkung(v,face(v,p[n])+versatz),z:gas})
  if(v.x<=550||v.x>=780||v.antrieb.hall)continue
  assert(seite<0&&dist(v,N.Unterführung)<7,'Hall fehlt ausserhalb des bekannten Knicks')
  assert.equal(swissRoom(s),'cabin')
  assert(wall(s,panzerBlick(v),vec(0,Math.PI/2),6).body,'Öffnung in der Decke')
  beginn??=ort(v);ende=ort(v)
  takte++;meter+=v.km-km
 }
 assert.equal(n,p.length,'Durchfahrt stockt bei '+ort(v))
 assert.equal(meter,0,'Hallunterbruch im Knick')
 console.log('Tunnel',{seite,gas,takte,ms:rund(takte*dt*1000),meter:rund(meter),beginn,ende})
 return takte
}

const streng=process.argv.includes('--hall')
if(!streng){
 assert(process.argv[2],'Ordner der Altstände mit tor.json angeben')
 langsam(process.argv[2])
 liftprobe()
 zurueck(N.Innenhof,N.Waschplatz)
 zurueck(N.Waschplatz,N.Messstrecke,m.werkspuren[1].toReversed())
}
let fehlt=0
for(const seite of [-1,1])for(const gas of [.88,-.92])fehlt+=knick(seite,gas)
if(streng)assert.equal(fehlt,0,'Fehlender Motorhall im überdeckten Knick')
