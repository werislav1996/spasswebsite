// Isolierte Szenarien mit definiertem Aufstellpunkt. Keine Laufzeitmessung.
// Dieselbe Eingabeuhr und feste 120-Hz-Integration wie in main.animate.
import assert from 'node:assert/strict'
import {vorEinstieg} from './swiss-fernstation.mjs'
import {optikFaktor} from '../swiss-bord.js'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {len,dist,face,clear,eyes,vec,add,angle} from '../space.js'
import {eigeneFahrt,achse,fahrzeugMasse,fahrzeugSchaden,aufFahrzeug,fahrklang} from '../swiss-fuhrpark.js'
import {panzerSchuss} from '../swiss-strassenantrieb.js'
import {fahrtZiel,fahrtBlick,einsteigen,pruefeFahrt} from '../swiss-fahrt.js'
import {abfahrt,konvoiSchritt,einschlagWagen} from '../swiss-konvoi.js'
import {lesen} from '../swiss-lauf.js'
import {bordEingabe,steuern,sichtfenster} from './swiss-fahrer.mjs'

const dt=1/120,still=()=>{}
const neu=n=>newGame(false,'swiss'+String(n).padStart(2,'0'))
function start(n){
 const s=n===10?vorEinstieg():neu(n),m=karte(s.op)
 s.difficulty='normal'
 const v=s.sw.ride.flotte.find(q=>q.id===({3:'car1',6:'heli',8:'lift',9:'heli',10:'ac',11:'tank',12:'lift'})[n])
 if(n!==3){
  const p=achse(v,-(fahrzeugMasse(v.kind).w/2+.94),.25)
  if(n!==10)Object.assign(s.p,p,{yaw:face(p,v),pitch:-.154})
  assert.equal(fahrtZiel(s,m)?.id,v.id)
  step(s,{use:true},dt)
  for(let j=0;j<160;j++)step(s,{},dt)
 }
 assert.equal(eigeneFahrt(s),v)
 assert.equal(v.state,'fahrt')
 return {s,v,m}
}
const r=x=>+x.toFixed(4)
function takte(n,hz){
 // Auf dem aktuellen Orbit erscheint der Transporter erst nach zehn Sekunden.
 const {s,v,m}=start(n),dauer=({3:6,6:10,9:12,10:14,11:7})[n],anzahl=120/hz
 const anfang=s.t,ziele=({6:['R1'],9:['leitung'],10:['ausladen']})[n]||[]
 let sichtbar=0,fenster
 for(let bild=0;bild<dauer*hz;bild++){
  const i=ziele.length?bordEingabe(s,m,{ziele}):{x:bild>=hz&&bild<hz*2?.078:0,z:.75,dx:(n===11?.187:.076)/hz}
  if(!sichtbar&&s.sw.konvoi.some(q=>ziele.includes(q.id.split('/')[1])&&sichtfenster(s,m,q))){
   sichtbar=1;fenster=r(s.t-anfang)
  }
  for(let t=0;t<anzahl;t++)step(s,{...i,dx:(i.dx||0)/anzahl,dy:(i.dy||0)/anzahl,alt:i.alt&&!t},dt)
 }
 const b=fahrtBlick(s,m)
 assert(pruefeFahrt(s,m))
 assert(Number.isFinite(b.pitch)&&Number.isFinite(b.yaw))
 return {n,hz,m:r(v.km||v.meter),v:r(v.speed),yaw:r(b.yaw),pitch:r(b.pitch),fov:b.fov,hp:r(v.hp),schuss:s.sw.ride.schuss,fenster,
  hpZiel:ziele.length?s.sw.konvoi.find(q=>q.id.endsWith('/'+ziele[0])).hp:undefined}
}
for(const n of [3,6,9,10,11]){
 const daten=[30,60,120].map(hz=>takte(n,hz))
 console.log(JSON.stringify(daten))
 for(const a of daten){
  const b=daten[2]
  assert.equal(a.m,b.m)
  assert.equal(a.v,b.v)
  if(a.hpZiel!==undefined){
   assert(Math.abs(a.fenster-b.fenster)<.04&&a.schuss>0)
   assert.equal(a.hpZiel,0)
  }else{
   assert(Math.abs(angle(a.yaw-b.yaw))<.002)
   assert.equal(a.fov,b.fov)
  }
 }
}
// Richtungswechsel, Auslauf, Drehen am Stand und Kontrollpunkt mitten
// im Bogen. Die Abfragen liefern jeweils den Winkelzuwachs eines Bilds.
function rangieren(hz){
 const {s,v,m}=start(11),n=120/hz,a=v.antrieb
 function eingabe(g,dauer,i){
  for(let k=0;k<Math.round(dauer*hz);k++)for(let j=0;j<n;j++)
   step(g,{...i,dx:(i.dx||0)/n,dy:(i.dy||0)/n,jump:i.jump&&!k&&!j},dt)
 }
 eingabe(s,2,{z:.72})
 eingabe(s,.4,{z:.72,x:.35,dx:.52/hz,dy:.15/hz,aim:true})
 assert(a.links>a.rechts&&a.rechts>0&&a.schwenk>0)
 const stand=JSON.stringify(s),neu=lesen(stand)
 assert.deepEqual(neu?.sw.konvoi,JSON.parse(stand).sw.konvoi)
 assert(neu);assert.deepEqual(eigeneFahrt(neu).antrieb,JSON.parse(stand).sw.ride.flotte[0].antrieb)
 for(const k of ['links','wechsel','lastL','glas','schwenk','nicken','rollen']){
  const f=JSON.parse(stand)
  eigeneFahrt(f).antrieb[k]=1e10
  assert.equal(lesen(JSON.stringify(f)),null,k)
 }
 const alt=JSON.parse(stand);delete eigeneFahrt(alt).antrieb
 const migriert=lesen(JSON.stringify(alt))
 assert(migriert&&!eigeneFahrt(migriert).antrieb)
 fahrtBlick(migriert,m)
 assert.equal(eigeneFahrt(migriert).antrieb.links,v.km)
 for(const g of [s,neu])eingabe(g,.6,{z:.72,x:-.35,dx:.33/hz,aim:true})
 const kopie=eigeneFahrt(neu)
 assert.deepEqual(kopie.antrieb,a)
 for(const k of ['yaw','turret','pitch','x','z','km','speed'])assert.equal(v[k],kopie[k])
 const vorher=v.km,bremsen=v.speed
 eingabe(s,1.5,{jump:true})
 assert.equal(v.speed,0)
 const bremsweg=v.km-vorher
 assert(Math.abs(bremsweg-bremsen**2/(2*8.8))<.002)
 eingabe(s,1.5,{})
 const l=a.links,re=a.rechts,yaw=v.yaw,km=v.km
 eingabe(s,.8,{x:1})
 assert(a.lastL>0&&a.lastR<0&&a.links>l&&a.rechts<re)
 assert(Math.abs(a.links-l+a.rechts-re)<1e-8&&km===v.km)
 const ton={}
 fahrklang(s,(name,pegel,pan,zeit,filter,rate,id)=>{ton[id]=pegel})
 assert(ton.fahrKetteLinks>0&&ton.fahrKetteRechts>0)
 eingabe(s,1.5,{})
 assert(!a.lastL&&!a.lastR)
 const winkel=angle(v.yaw-yaw),links=a.links,rechts=a.rechts
 eingabe(s,1.3,{z:-.67})
 assert(a.links<links&&a.rechts<rechts&&v.speed<0)
 let standzeit=0
 for(let i=0;i<210&&v.speed<=0;i++){step(s,{z:1},dt);if(!v.speed)standzeit+=dt}
 assert(standzeit>.14&&v.speed>0)
 assert(pruefeFahrt(s,m))
 return {fahrweg:r(v.km),bremsweg:r(bremsweg),links:r(a.links),rechts:r(a.rechts),winkel:r(winkel),
  turm:r(v.turret),hoehe:r(v.pitch),standzeit:r(standzeit)}
}
const manöver=[30,60,120].map(rangieren)
for(const q of manöver)assert.deepEqual(q,manöver[2])
console.log('11 Rangieren und Speichern bei 30, 60, 120 Hz',JSON.stringify(manöver[0]))
{
 const {s,v,m}=start(11),p=m.strassenraum.find(b=>b.type==='stuetze'&&b.x<820)
 // Die Kamera blickt knapp an der Aussenkante vorbei. Das seitliche
 // Maschinengewehr kommt jedoch nicht am massiven Betonfuss vorbei.
 Object.assign(v,{x:p.x+p.w/2+.17-.23,y:6,z:p.z-p.d/2-2.1,yaw:Math.PI/2,turret:Math.PI,pitch:0,secondary:true})
 Object.assign(s.p,{yaw:Math.PI,pitch:0})
 const b=fahrtBlick(s,m),dir=vec(b.yaw,b.pitch)
 assert(clear(s,b,add(b,dir,8)))
 assert.equal(panzerSchuss(s,v,b,dir).block.body?.id,p.id)
 let getroffen,ursprung
 step(s,{fire:true},dt,e=>{
  if(e.type==='impact')getroffen=e.pos
  if(e.type==='shot')ursprung=e.origin
 })
 assert(getroffen&&Math.abs(getroffen.z-(p.z-p.d/2))<.01)
 assert(ursprung&&len(ursprung,getroffen)<.001)
 assert.equal(s.sw.ride.flug.length,0)
 const wrack=s.sw.konvoi.find(q=>q.kind==='van')
 abfahrt(s,wrack,still)
 Object.assign(wrack,achse(v,-3.2,0))
 assert(einschlagWagen(s,wrack.id,999,still,'rocket'))
 step(s,{},dt)
 assert(einsteigen(s,m)&&v.state==='aus'&&v.ausgang.z>v.z)
 console.log('11 Pfeiler schützt vor dem MG trotz freier Optik, Ausstieg gegenüber dem Wrack')
}
// Eine Wand, der Kabinenboden und die mitfahrende Decke schützen an
// geschlossenen Halten ebenso wie auf der Strecke. Seitlich ist erst
// nach dem Öffnen sowohl die Sicht als auch der Ausstieg frei.
for(const n of [8,12]){
 const {s,v,m}=start(n)
 for(let j=0;j<227;j++)step(s,{},dt)
 assert(v.y>1&&v.y<11&&v.door===0)
 const p=eyes(s.p)
 for(const a of [-1,1]){
  assert(!clear(s,p,achse(v,5*a,0,1.52)))
  assert(!clear(s,p,achse(v,0,5*a,1.52)))
  assert(!clear(s,p,achse(v,0,0,a*4)))
 }
 assert(!fahrtZiel(s,m))
 assert(lesen(JSON.stringify(s)))
 for(let j=0;j<570;j++)step(s,{},dt)
 assert(v.door===1&&v.state==='halt')
 assert(clear(s,eyes(s.p),achse(v,3,0,1.56)))
 assert.equal(fahrtZiel(s,m)?.aktion,'aus')
 console.log(n,'Schacht zu, Boden, Decke und Austritt geprüft')
}
function dienst(s,t){
 for(let i=0;i<120*t;i++){s.t+=dt;konvoiSchritt(s,dt,still,still,still)}
}
// Bei vollständig blockierter Startposition bleibt die echte Reserve dort.
// Nach der Freigabe bewegt sich dieselbe Einheit auf ihrem realen Kurs.
for(const n of [9,11]){
 const s=neu(n),v=s.sw.konvoi.find(q=>q.id.endsWith('/R3')),frei={...s.p},ids=v.sitze.slice()
 Object.assign(s.p,{x:v.x,y:v.hub??v.y,z:v.z})
 abfahrt(s,v,still);dienst(s,n===9?38:4)
 assert(v.stau&&v.strecke===0&&v.fahrt===0)
 Object.assign(s.p,frei);dienst(s,6)
 assert(v.strecke>5)
 assert.deepEqual(v.sitze,ids)
 assert(ids.every(k=>s.enemies[k].board===v.id))
 console.log(n,'Blockierter Start, anschliessend',r(v.strecke),'m')
}
{
 const {s,v,m}=start(11),{w,d}=fahrzeugMasse(v.kind),checkpoint=JSON.stringify(s)
 for(const [j,z] of [.24,0,d*.24,-d*.25].entries()){
  const e=s.enemies.filter(q=>!q.board)[j]
  Object.assign(e,achse(v,-w/2-.64,z))
 }
 assert(einsteigen(s,m)&&v.state==='aus')
 const richtung=achse(v,w/2+.64,.24)
 assert(len(v.ausgang,richtung)<.05,'Gegenseite der Wanne')
 const t=lesen(checkpoint)
 assert(t)
 const wagen=eigeneFahrt(t)
 fahrzeugSchaden(t,wagen,wagen.hp)
 assert.equal(t.mode,'dead')
 const fort=lesen(checkpoint)
 assert(fort.mode==='play'&&eigeneFahrt(fort).hp===630)
 const nah=achse(wagen,0,-8,1.37),vorbei=achse(wagen,w,0,1.37)
 assert(aufFahrzeug(wagen,nah,vec(wagen.yaw+Math.PI),20)<6)
 assert.equal(aufFahrzeug(wagen,vorbei,vec(wagen.yaw),20),Infinity)
 console.log('11 Ausstieg rechts, Schaden, Wiederaufnahme und vorbeifliegendes Projektil')
}
{
 const {s,m,v}=start(10),erst=fahrtBlick(s,m),richtung=vec(erst.yaw,erst.pitch)
 const rollweg=add(erst,richtung,(m.nodes.Rollweg.y-erst.y)/richtung.y)
 const a=s.sw.konvoi.find(q=>q.id.endsWith('escort'))
 assert(!sichtfenster(s,m,a),'Gedeckter Wagen verraten')
 for(let j=0;j<4*120;j++){
  step(s,{aim:j%120<60},dt)
  const b=fahrtBlick(s,m),dir=vec(b.yaw,b.pitch),ziel=add(b,dir,(rollweg.y-b.y)/dir.y)
  assert(len(ziel,rollweg)<.02,'Bezugspunkt beim optischen Wechsel verschoben')
 }
 assert.equal(v.maxHP,450)
 assert.equal(v.hp,v.maxHP)
 const blick=fahrtBlick(s,m),dx=angle(face(blick,a)-s.p.yaw)
 const dy=Math.atan2(a.y-blick.y,dist(blick,a))-s.p.pitch
 step(s,{dx:dx/optikFaktor(s),dy:dy/optikFaktor(s),alt:true,aim:true},dt)
 step(s,{fire:true,aim:true},dt)
 assert.equal(s.sw.ride.flug.length,1)
 for(let j=0;j<200;j++)step(s,{},dt)
 assert.equal(s.sw.ride.flug.length,0)
 assert.equal(a.hp,a.maxHP,'Dach schützt auch vor der Druckwelle')
 console.log('10 Stellung unter Dach, stabiler Bezugspunkt bei acht Zoomwechseln')
}
{
 const {s,v,m}=start(3),vor=fahrtBlick(s,m)
 fahrzeugSchaden(s,v,.8*v.hp)
 step(s,{alt:true},dt)
 const blick=fahrtBlick(s,m)
 assert(v.look&&Math.abs(Math.abs(angle(blick.yaw-vor.yaw))-Math.PI)<1e-6)
 assert(eigeneFahrt(lesen(JSON.stringify(s))).look)
 step(s,{alt:true},dt)
 for(let j=0;j<480;j++)step(s,{z:1},dt)
 assert(!v.look&&v.speed===35*.62&&v.km>40&&fahrtZiel(s,m)===null)
 for(let j=0;j<200;j++)step(s,{jump:true},dt)
 assert(!v.speed&&fahrtZiel(s,m).aktion==='aus')
 console.log('03 Rückblick, Notbetrieb und Anhalten geprüft')
}
{
 const {s,m,v}=start(3),autobahn=s.sw.konvoi.find(q=>q.id.endsWith('/kolonne'))
 let zurueck=0,halt=0,checkpoint,strecke,vorher
 function tick(i){
  // Einmal nach der verpassten Abzweigung im Tunnel zum Stillstand
  // kommen. Dieselbe Fahrspur per Rückwärtsgang korrigieren.
  if(!halt&&v.antrieb.hall&&dist(v,m.nodes['Notnische West'])<12){
   halt=1
   const t=s.t
   do{step(s,{jump:true},dt)}while(v.speed>.03&&s.t-t<5)
   assert.equal(v.speed,0)
   checkpoint=JSON.stringify(s);strecke=autobahn.strecke
   assert(lesen(checkpoint))
   for(let j=0;j<210;j++)step(s,{z:-1},dt)
   assert(v.speed<0)
   zurueck=v.speed
   assert(autobahn.strecke>strecke+20,'Kolonne blieb mit Martin stehen')
   for(let j=0;j<98;j++)step(s,{jump:true},dt)
  }
  step(s,i,dt)
 }
 steuern(s,m,tick)
 assert(zurueck<0&&s.sw.passed.car1)
 // Ab dem gespeicherten Kontrollpunkt werden zwei gegensätzliche
 // Fahrzeugzustände geprüft, ohne die vorige Eingabefahrt zu verändern.
 const q=lesen(checkpoint),auto=q.sw.konvoi.find(w=>w.id===autobahn.id)
 vorher=auto.strecke
 einschlagWagen(q,auto.id,auto.hp,still)
 dienst(q,60)
 assert(!auto.hp&&auto.strecke-vorher<60)
 assert.equal(q.sw.konvoi.filter(w=>w.id===auto.id).length,1)
 assert.equal(lesen(checkpoint).sw.konvoi.find(w=>w.id===auto.id).hp,137)
 console.log('03 Tunnelhalt, zurück',r(zurueck),'m/s, Kolonne',r(autobahn.strecke),'m, nach Abfangen',r(auto.strecke),'m')
}
console.log('Isolierte Fahrzeugprüfungen bestanden')
