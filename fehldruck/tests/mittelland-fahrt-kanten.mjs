// Aus einer regulären Anfahrt am Kontrollpunkt bremsen, hinten
// um den Wagen gehen und rechts wieder einsteigen. Keine Aufstell-Szene.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {fahrtZiel} from '../swiss-fahrt.js'
import {lesen} from '../swiss-lauf.js'
import {achse,lokal} from '../swiss-fuhrpark.js'
import {achse as trasse} from '../swiss-mittelland-achse.js'
import {angle,clamp,dist,face,point} from '../space.js'
import {steuern} from './swiss-fahrer.mjs'
import {vorEinstieg} from './swiss-fernstation.mjs'

const m=karte('swiss03'),dt=1/120
const ort=q=>[q.x,q.y,q.z].map(n=>+n.toFixed(2))
const laengs=(q,v)=>(v.x-q.a.x)*q.X+(v.z-q.a.z)*q.Z
const quer=(q,v)=>(v.z-q.a.z)*q.X-(v.x-q.a.x)*q.Z
const rund=n=>+n.toFixed(2)

function parken(){
 const s=newGame(false,'swiss03')
 const letzte=trasse(null,m.mittellandWege.abfahrt,'Leuchttafel','Halten').seg.at(-1)
 s.difficulty='normal'
 let raw
 steuern(s,m,i=>step(s,i,dt,e=>{
  if(e.type==='swissSave'&&s.stage===3&&!e.landung)raw=JSON.stringify(s)
 }))
 for(const winkel of [-.21,0,.21]){
  const g=lesen(raw),v=g.sw.ride.flotte[0]
  for(let j=0;j<360&&g.sw.seat;j++){
   const rest=letzte.L-laengs(letzte,v)
   const x=clamp(2.6*angle(face(letzte.a,letzte.b)+winkel-v.yaw),-1,1)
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

// Auch das Anhalten und Zurücksetzen verwenden nur die normalen Eingaben.
// Die Spielwelt läuft einschliesslich Gegnern mit jedem Takt weiter.
function halten(s,a,t,tempo,spur,ufer=false){
 const v=s.sw.ride.flotte[0],ziel=point(a.ort(t,spur)),stopp=Symbol()
 try{
  steuern(s,m,i=>{
   if(dist(v,ziel)<v.speed*v.speed/(2*15.8)+2)i.jump=true
   step(s,i,dt)
   assert.equal(v.antrieb.stoss,0,'Stoss vor dem Halt bei '+ort(v))
   if(v.speed===0&&dist(v,ziel)<5)throw stopp
  },ufer,{tempo,spur:d=>d>t-95?spur:1.4})
  assert.fail('Haltepunkt verpasst '+ort(ziel))
 }catch(e){if(e!==stopp)throw e}
 assert(s.sw.seat===v.id&&s.mode==='play')
}
function zuruecksetzen(s,a,von,bis,spur){
 const v=s.sw.ride.flotte[0],ziel=point(a.ort(bis,spur))
 let t=von
 for(let j=0;j<40*120;j++){
  const q=a.bei(t)
  t=q.t+laengs(q,v)
  const rueck=point(a.ort(t-8,spur)),winkel=angle(face(v,rueck)+Math.PI-v.yaw)
  step(s,{z:-.7,x:clamp(-2.42*winkel,-1,1),jump:t<=bis+1.3},dt)
  assert.equal(v.antrieb.stoss,0,'Stoss beim Zurücksetzen bei '+ort(v))
  if(v.speed===0&&t<=bis+1.3)break
 }
 assert.equal(v.speed,0)
 assert(dist(ziel,v)<2,'Rückfahrziel verfehlt '+ort(v))
 assert(s.sw.seat===v.id&&s.mode==='play')
}
// Nach dem Halt in der rechten Tunnelspur müssen beide Fahrtrichtungen
// frei bleiben. Ein blosses Drehen der Räder genügt nicht.
function blockade(){
 const s=newGame(false,'swiss03'),v=s.sw.ride.flotte[0],q=s.sw.konvoi.find(w=>w.id==='swiss03/kolonne')
 s.difficulty='normal'
 const a=trasse(null,m.routes.car1),t=a.km('Notnische West')+45,spur=3.85
 halten(s,a,t,35,spur)
 assert.equal(v.antrieb.hall,1)
 const halt=ort(v)
 for(let j=0;j<240;j++)step(s,{},dt)
 assert.deepEqual(ort(v),halt)
 const kolonne=ort(q),abstand=rund(dist(v,q))
 zuruecksetzen(s,a,t,t-14,spur)
 const zurueck=ort(v)
 let roehre=false
 steuern(s,m,i=>{
  step(s,i,dt)
  assert.equal(v.antrieb.stoss,0,'Stoss nach dem Halt bei '+ort(v))
  if(dist(v,m.nodes.Röhre)<6&&v.antrieb.hall)roehre=true
 })
 assert(roehre&&s.stage===3&&s.sw.passed.car1&&!s.sw.seat)
 console.log(JSON.stringify({halt,kolonne,abstand,zurueck,roehre,ausstieg:ort(s.p)}))
}
// Die Sollspur des Testfahrers gilt bis vor die Einfahrt zum Halteplatz.
// Den tatsächlichen Abstand an jeder Sehne quer zur Fahrtrichtung messen.
function seiten(){
 for(const zweite of [false,true])for(const alt of [false,true])for(const seite of [-2.4,2.4]){
  const s=zweite?vorEinstieg(3):newGame(false,'swiss03')
  s.difficulty='normal'
  const v=s.sw.ride.flotte[+zweite]
  if(zweite)step(s,{use:true},dt)
  const route=alt?zweite?'obst':'ufer':v.id
  const a=trasse(null,m.routes[route]),abstand=[],orte={}
  function spur(t){
   // Vor der Insel rechts passieren und die linke Spur freigeben, wenn
   // der Verfolger im Rückspiegel mit geringem Seitenabstand aufschliesst.
   if(route==='car2'&&Math.abs(t-a.km('Dorfeingang')+20)<40)return 1.4
   if(seite<0&&s.sw.konvoi.some(w=>{
    if(!w.speed||w.escaped||w.gone||dist(v,w)>31)return false
    const p=lokal(v,w)
    return p.z>0&&p.x<1.2
   }))return 1.4
   return seite
  }
  steuern(s,m,i=>{
   step(s,i,dt)
   assert.equal(v.antrieb.stoss,0,'Stoss auf '+route+' bei '+ort(v))
   const q=a.seg[abstand.length]
   if(q!==a.seg.at(-1)&&laengs(q,v)>=q.L){
    abstand.push(quer(q,v))
    if(q.b.name)orte[q.b.name]=rund(quer(q,v))
   }
  },alt,{tempo:21,spur})
  assert.equal(abstand.length,a.seg.length-1)
  const gefahren=abstand.filter(x=>Math.abs(x-seite)<1).length
  assert(gefahren>abstand.length*.75,'Sollspur verfehlt '+route+' '+seite+' '+gefahren+'/'+abstand.length)
  assert(s.sw.passed[v.id]&&!s.sw.seat)
  console.log(JSON.stringify({route,seite,gefahren,proben:abstand.length,orte,weg:rund(v.km)}))
 }
}

function umkehr(){
 const s=newGame(false,'swiss03'),v=s.sw.ride.flotte[0]
 s.difficulty='normal'
 const a=trasse(null,m.routes.ufer),gabel=a.km('Zubringer'),ufer=a.km('Talblick')
 halten(s,a,ufer,22,1.4,true)
 assert(dist(v,m.nodes.Talblick)<5&&dist(v,m.nodes.Zubringer)>100)
 const abzweig=ort(v),stand=s.stage
 assert.equal(stand,2)
 zuruecksetzen(s,a,ufer,gabel-35,1.4)
 assert.equal(s.stage,stand,'Zurücksetzen hat den Kontrollpunkt zurückgedreht')
 const zurueck=ort(v)
 let spur=false,roehre=false
 steuern(s,m,i=>{
  step(s,i,dt)
  assert.equal(v.antrieb.stoss,0,'Stoss nach der Korrektur bei '+ort(v))
  if(dist(v,m.nodes.Tunnelspur)<6)spur=true
  if(spur&&v.antrieb.hall&&dist(v,m.nodes.Röhre)<6)roehre=true
 },false,{tempo:22})
 assert(roehre&&s.stage===3&&s.sw.passed.car1&&!s.sw.seat)
 console.log(JSON.stringify({abzweig,zurueck,spur,roehre,ausstieg:ort(s.p),weg:rund(v.km)}))
}

const [art='parken']=process.argv.slice(2)
const proben={parken,blockade,seiten,umkehr}
assert(Object.hasOwn(proben,art))
proben[art]()
