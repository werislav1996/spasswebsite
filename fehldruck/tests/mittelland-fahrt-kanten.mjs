// Aus einer regulären Anfahrt am Kontrollpunkt bremsen, hinten
// um den Wagen gehen und rechts wieder einsteigen. Keine Aufstell-Szene.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {fahrtZiel} from '../swiss-fahrt.js'
import {lesen} from '../swiss-lauf.js'
import {achse,lokal} from '../swiss-fuhrpark.js'
import {angle,clamp,dist,face} from '../space.js'
import {steuern} from './swiss-fahrer.mjs'
import {vorEinstieg} from './swiss-fernstation.mjs'

const m=karte('swiss03'),dt=1/120
const ort=q=>[q.x,q.y,q.z].map(n=>+n.toFixed(2))

function parken(){
 const s=newGame(false,'swiss03')
 s.difficulty='normal'
 let raw
 steuern(s,m,i=>step(s,i,dt,e=>{
  if(e.type==='swissSave'&&s.stage===3&&!e.landung)raw=JSON.stringify(s)
 }))
 for(const winkel of [-.21,0,.21]){
  const g=lesen(raw),v=g.sw.ride.flotte[0]
  for(let j=0;j<360&&g.sw.seat;j++){
   const rest=m.nodes.Halten.x-v.x
   const x=clamp(2.6*angle(Math.PI/2+winkel-v.yaw),-1,1)
   step(g,{x,z:rest>4?-1:0,jump:rest<=4,use:v.speed===0},dt)
  }
  assert(g.sw.passed.car1&&!g.sw.seat&&v.state==='abgestellt')
  const links=ort(g.p)
  assert(lokal(v,g.p).x<0)
  for(const [x,z] of [[-1.9,3.25],[1.9,3.25],[1.9,-.72]]){
   const q=achse(v,x,z)
   for(let j=0;j<200&&dist(q,g.p)>.08;j++)step(g,{z:1,dx:angle(face(g.p,q)-g.p.yaw)},dt)
   assert(dist(q,g.p)<=.08,'Heck nicht passierbar')
  }
  const rechts=ort(g.p)
  assert(lokal(v,g.p).x>0)
  assert.equal(fahrtZiel(g,m)?.id,'car1')
  step(g,{use:true},dt)
  for(let j=0;j<140;j++)step(g,{},dt)
  assert(g.sw.seat==='car1'&&v.state==='fahrt'&&g.mode==='play')
  console.log({winkel,halt:ort(v),links,rechts})
 }
}

// Separate Fehlerreproduktion ohne Sollwert für einen festhängenden Wagen.
// Die Kolonne prüft für ein besetztes Fahrerauto nur die Mittennähe.
// Beim Anfahren prüft das Fahrerauto aber wieder seine ganze Aussenkontur.
function blockade(){
 const s=newGame(false,'swiss03'),v=s.sw.ride.flotte[0],q=s.sw.konvoi.find(w=>w.id==='swiss03/kolonne')
 s.difficulty='normal'
 const stopp=Symbol()
 try{
  steuern(s,m,i=>{
   if(v.x>1366){
    const x=v.x+14,{Tunnelportal:a,Röhre:b}=m.nodes
    const z=a.z+(x-a.x)*(b.z-a.z)/(b.x-a.x)+3.85
    const bremsen=v.x>=1372
    i={x:clamp(2.4*angle(face(v,{x,z})-v.yaw),-1,1),z:bremsen?0:1,jump:bremsen}
   }
   step(s,i,dt)
   if(v.x>1372&&v.speed===0)throw stopp
  },false,{tempo:35})
 }catch(e){if(e!==stopp)throw e}
 assert(v.x>1372&&v.x<1410)
 for(let j=0;j<240;j++)step(s,{},dt)
 const km=v.km,halt=ort(v),abstand=dist(v,q)
 for(const z of [1,-1])for(let j=0;j<360;j++)step(s,{z},dt)
 console.log(JSON.stringify({halt,kolonne:ort(q),abstand,wegNachGasUndRueckwaerts:v.km-km,modus:s.mode}))
}
// Das Lenksignal versetzt das Ziel des Testfahrers bis kurz vor den
// Halteplatz. Die Route im Spiel, Achsen und Konvoispuren bleiben gleich.
function seiten(){
 for(const zweite of [false,true])for(const alt of [false,true])for(const seite of [-2.4,2.4]){
  const s=zweite?vorEinstieg(3):newGame(false,'swiss03')
  s.difficulty='normal'
  const v=s.sw.ride.flotte[+zweite],ende=m.routes[v.id].at(-1)
  if(zweite)step(s,{use:true},dt)
  const route=alt?zweite?'obst':'ufer':v.id
  const punkte=m.routes[route].slice(1,-1),abstand=[]
  steuern(s,m,i=>{
   const versatz=seite*clamp((ende.x-v.x-40)/40)
   if(i.x!=null)i.x=clamp(i.x+2.42*Math.atan2(versatz,10+Math.abs(v.speed)*.37),-1,1)
   step(s,i,dt)
   assert.equal(v.antrieb.stoss,0,'Stoss auf '+route+' bei '+ort(v))
   const naechster=punkte[abstand.length]
   if(naechster&&v.x>=naechster.x)abstand.push(+(v.z-naechster.z).toFixed(2))
  },alt,{tempo:21})
  assert.equal(abstand.length,punkte.length)
  assert(s.sw.passed[v.id]&&!s.sw.seat)
  console.log(JSON.stringify({route,seite,abstand,weg:+v.km.toFixed(2)}))
 }
}

function umkehr(){
 const s=newGame(false,'swiss03'),v=s.sw.ride.flotte[0]
 s.difficulty='normal'
 let zurueck
 function fahre(rueckwaerts){
  const {Vorsortierung,Zubringer,Uferkehre}=m.nodes
  for(let j=0;j<1800&&(rueckwaerts?v.x>346:v.x<404);j++){
   const x=v.x+(rueckwaerts?-8:12)
   const [a,b]=x<Zubringer.x?[Vorsortierung,Zubringer]:[Zubringer,Uferkehre]
   const z=a.z+(x-a.x)*(b.z-a.z)/(b.x-a.x)
   const winkel=angle(face(v,{x,z})-v.yaw+(rueckwaerts?Math.PI:0))
   step(s,{x:clamp((rueckwaerts?-2.42:2.42)*winkel,-1,1),z:rueckwaerts?-.7:.4},dt)
   assert.equal(v.antrieb.stoss,0)
  }
  for(let j=0;j<200&&v.speed!==0;j++)step(s,{jump:true},dt)
  assert.equal(v.speed,0)
  return ort(v)
 }
 steuern(s,m,i=>{
  if(!zurueck&&v.x>344){
   const abzweig=fahre(false)
   zurueck=fahre(true)
   assert(abzweig[0]>404&&zurueck[0]<346)
   assert.equal(s.stage,1)
   console.log({abzweig,zurueck})
  }
  step(s,i,dt)
 },false,{tempo:22})
 assert(zurueck&&s.stage===3&&s.sw.passed.car1&&!s.sw.seat)
 console.log('Tunnel nach Korrektur, Ausstieg am Rasthof',ort(s.p),v.km.toFixed(2),'m')
}

const [art='parken']=process.argv.slice(2)
const proben={parken,blockade,seiten,umkehr}
assert(Object.hasOwn(proben,art))
proben[art]()
