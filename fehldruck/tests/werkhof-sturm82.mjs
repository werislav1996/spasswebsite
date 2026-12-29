// 8.2 · Dieselben Eingaben, Kollisionsabfragen, Fahrspuren und KI-Schritte
// wie im Spiel. Die Proben laufen ohne Browser und ohne echte Spielstände.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {gangStart,gangSchritt} from '../gang.js'
import {dist,stand} from '../space.js'
import {werkhofStart,hofAuftrag,hofSchritt,starten} from '../werkhof.js'
import {station} from '../werkhof-handel.js'
import {plan,platz,richtungen,verzeichnis} from '../werkhof-wellen.js'
import {hqEtagen,hqHoehe} from '../werkhof-plan.js'
import {routen,vorschau} from '../werkhof-wege81.js'
import {fahrzeug,fahrdienst} from '../werkhof-fahrzeuge.js'

const dt=1/30,still=()=>{}
function neu(n){
 const s=werkhofStart(newGame(),31)
 Object.assign(s.hof,{welle:n,plan:plan(31,n)})
 assert(starten(s))
 return s
}
// Der direkte Gang vom Schrank zum Pult ist ab Einsatzbeginn begehbar.
// In den drei Geschossen darunter reagiert keine der drei Dachstationen.
{
 const s=werkhofStart(newGame(),31)
 assert.equal(station(s)?.key,'schrank')
 for(const [z,key] of [[-1,'pult'],[1,'schrank']]){
  for(let i=0;i<6/dt&&station(s)?.key!==key;i++)step(s,{z},dt)
  assert.equal(station(s)?.key,key)
  assert(Math.abs(s.p.y-hqHoehe)<.001)
 }
 for(const [key,x,z] of [['schrank',-5.18,2.32],['pult',5.33,4],['reparatur',0,6.25]]){
  for(const y of hqEtagen){
   Object.assign(s.p,{x,y,z})
   assert.equal(station(s)?.key,y===hqHoehe?key:undefined)
  }
 }
}
// Unterschiedliche Reaktionsfenster, gleicher Schaden pro Sabotage.
for(const [stufe,dauer] of [['easy',3.25],['normal',2.5],['hard',2]]){
 const s=werkhofStart(newGame(),31,{stufe})
 starten(s);hofSchritt(s,dt,still)
 const e=s.enemies[0]
 Object.assign(e,{x:0,y:hqHoehe,z:10,yaw:0})
 for(let i=1;i<dauer*120;i++)hofAuftrag(s,e,1/120,still)
 assert.equal(s.hof.hp,1000)
 hofAuftrag(s,e,1/120,still)
 assert.equal(s.hof.hp,915)
}
const schwerpunkte={5:'shield',7:'ausguck',8:'melee',10:'boss',12:'tank',14:'transportheli',16:'nahschutz'}
for(let n=1;n<5;n++)assert.equal(plan(31,n).spezial,'')
for(const [nummer,typ] of Object.entries(schwerpunkte)){
 const n=Number(nummer),p=plan(31,n)
 assert(p.spezial&&p.hinweis)
 assert.equal(platz(p,0).id,typ)
 assert.equal(p.spezial,({5:'Türsturm',7:'Kreuzfeuer',8:'Stromausfall',10:'Belagerung',12:'Panzerkeil',14:'Luftlandung',16:'Gewitterfront'})[n])
 if(n===5)assert.equal(plan(31,15).spezial,p.spezial)
 assert(p.pflicht.length<=p.menge)
 if(n===7){
  assert.equal(platz(p,2).id,'sniper')
  assert.notEqual(platz(p,2).front,platz(p,0).front)
 }
}
for(let n=1;n<=60;n++)for(const id of plan(31,n).pflicht)assert(verzeichnis[id][0]<=n)

// Die vier Stege bleiben auch beim Spieler im EG echte Umgehungswege.
// Im Stromausfall führt der östliche Umweg tief unter der Strasse hindurch.
function durchlauf(n,front,weg,steg=false,sturm=false){
 const s=neu(n),h=s.hof
 Object.assign(s.p,{x:0,y:0,z:4})
 h.nach.push({id:sturm?'shield':'watch',front,weg,platz:2,sabotage:true,steg,sturm,ab:0})
 hofSchritt(s,dt,still)
 const e=s.enemies[0]
 const folge=vorschau(s,front,weg)
 if(sturm)h.versorgung.posten.Nord.halt=100
 let keller=false,haus=null
 for(let i=0;i<110/dt&&h.hp===1000;i++){
  gangStart(s)
  s.t+=dt;h.zeit=s.t
  hofAuftrag(s,e,dt,still)
  gangSchritt(s,dt,still)
  for(const fuss of e.gang.fuesse)assert(dist(e,fuss)<.82,[front,e.etappe,e.y,dist(e,fuss)])
  if(e.y< -3&&e.z> -31&&e.z<0){
   keller=true
   for(const fuss of e.gang.fuesse)assert(fuss.y< -2.6)
  }
  if(e.haus&&Math.abs(e.x)<7.5&&e.z>1&&e.z<13)haus??=e.y
  if(e.sabotage)assert(Math.abs(e.y-hqHoehe)<.001)
  assert(!e.escaped&&!(e.fest>1),[front,e.etappe,e.x,e.y,e.z])
 }
 assert.equal(h.hp,915,[front,e.etappe,e.x,e.y,e.z])
 assert(Math.abs(haus-hqEtagen[+steg])<.001,[front,haus,steg])
 if(sturm)assert(!e.flanke&&!h.versorgung.posten.Nord.halt)
 assert.equal(keller,folge!==routen[front][weg])
 return keller
}
for(const front of richtungen)durchlauf(16,front,0,true)
assert(durchlauf(18,'Ost',2))
durchlauf(5,'Nord',0,false,true)

// Der Hubschrauber hält zum Aussteigen und hinterlässt genau einen Trupp.
{
 const s=neu(14),h=s.hof
 hofSchritt(s,dt,still)
 const v=h.wagen[0]
 assert.equal(v.typ,'transportheli')
 h.lauf=h.plan.menge;v.waffenausfall=true
 for(let i=0;i<22/dt;i++){
  s.t+=dt;h.zeit=s.t;hofSchritt(s,dt,still)
  if(!s.enemies.length)continue
  const e=s.enemies[0]
  if(Math.abs(e.antritt-s.t)<.001){
   assert(v.gelandet&&v.haltezeit>0&&v.y<3&&dist(v,e)<7)
   assert(stand(s,e.x,e.y,e.z)&&e.auftrag&&e.front==='West')
  }
 }
 assert(v.y>10&&h.rufe===1&&s.enemies.length===1)
}
// Welle 15, Südkurve. Die vordere Ecke des Lastwagens darf einen
// querenden Schützen weder überfahren noch dauerhaft festsetzen.
{
 const s=neu(15),v=fahrzeug('truck',1,'Süd')
 v.waffenausfall=true;s.hof.wagen.push(v)
 const e={hp:100,x:-40.95,z:18,y:0}
 s.enemies.push(e)
 for(let i=0;i<21/dt;i++){
  fahrdienst(s,v,dt,still,still,still)
  assert(stand(s,e.x,e.y,e.z,.34))
 }
 assert(!v.halt&&v.speed===0)
 e.z=9
 for(let i=0;i<12/dt;i++)fahrdienst(s,v,dt,still,still,still)
 assert(v.halt)
}
console.log('Werkhof 8.2 · Stationen, Spezialwellen, vier Brückentrupps, Kabelkanal, Türsturm, Luftlandung und LKW-Kurve bestanden')
