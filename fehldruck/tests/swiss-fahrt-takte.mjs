// Isolierte Szenarien mit definiertem Aufstellpunkt. Keine Laufzeitmessung.
// Dieselbe Eingabeuhr und feste 120-Hz-Integration wie in main.animate.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {len,dist,face,clear,eyes,vec,add,angle} from '../space.js'
import {eigeneFahrt,achse,fahrzeugMasse,fahrzeugSchaden,aufFahrzeug} from '../swiss-fuhrpark.js'
import {fahrtZiel,fahrtBlick,einsteigen,pruefeFahrt} from '../swiss-fahrt.js'
import {abfahrt,konvoiSchritt,einschlagWagen} from '../swiss-konvoi.js'
import {lesen} from '../swiss-lauf.js'
import {bordEingabe,steuern,sichtfenster} from './swiss-fahrer.mjs'

const dt=1/120,still=()=>{}
const neu=n=>newGame(false,'swiss'+String(n).padStart(2,'0'))
function start(n){
 const s=neu(n),m=karte(s.op)
 s.difficulty='normal'
 const v=s.sw.ride.flotte.find(q=>q.id===({3:'car1',6:'heli',8:'lift',9:'heli',10:'ac',11:'tank',12:'lift'})[n])
 if(n!==3){
  const p=achse(v,-(fahrzeugMasse(v.kind).w/2+.94),.25)
  Object.assign(s.p,p,{yaw:face(p,v),pitch:-.154})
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
 const {s,v,m}=start(n),dauer=({3:6,6:10,9:12,10:6,11:7})[n],anzahl=120/hz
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
 abfahrt(s,v,still);dienst(s,4)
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
 const {s,m,v}=start(10),rollweg=m.nodes.Rollweg
 const a=s.sw.konvoi.find(q=>q.id.endsWith('escort'))
 assert(!sichtfenster(s,m,a),'Gedeckter Wagen verraten')
 for(let j=0;j<4*120;j++){
  step(s,{aim:j%120<60},dt)
  const b=fahrtBlick(s,m),dir=vec(b.yaw,b.pitch),ziel=add(b,dir,(rollweg.y-b.y)/dir.y)
  assert(len(ziel,rollweg)<.02,'Bezugspunkt beim optischen Wechsel verschoben')
 }
 assert.equal(v.hp,1)
 const blick=fahrtBlick(s,m),dx=angle(face(blick,a)-s.p.yaw)
 const dy=Math.atan2(a.y-blick.y,dist(blick,a))-s.p.pitch
 step(s,{dx,dy,alt:true,aim:true},dt)
 step(s,{fire:true,aim:true},dt)
 assert.equal(s.sw.ride.flug.length,1)
 for(let j=0;j<200;j++)step(s,{},dt)
 assert.equal(s.sw.ride.flug.length,0)
 assert.equal(a.hp,a.maxHP,'Dach schützt auch vor der Druckwelle')
 console.log('10 Stellung unter Dach, stabiler Bezugspunkt bei acht Zoomwechseln')
}
{
 const {s,m,v}=start(3),autobahn=s.sw.konvoi.find(q=>q.id.endsWith('/kolonne'))
 let zurueck=0,halt=0,checkpoint,strecke,vorher
 function tick(i){
  // Einmal nach der verpassten Abzweigung im Tunnel zum Stillstand
  // kommen. Dieselbe Fahrspur per Rückwärtsgang korrigieren.
  if(!halt&&v.x>1350){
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
