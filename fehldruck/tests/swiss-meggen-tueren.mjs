// Isolierte Proben mit vorgegebener Startposition. Die vollständigen Eingabeläufe
// und beide Türseiten aus erspielten Ständen stehen in meggen-einsatz.mjs.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {add,vec,face,eyes,stand,clear} from '../space.js'
import {notice,ai} from '../combat.js'
import {dienstSchritt} from '../swiss-dienst.js'
import {oeffnen,tuerGriff,tueren} from '../swiss-wege.js'
import {focusLeft,worldInput} from '../fokus.js'
import {lesen} from '../swiss-lauf.js'
import {objektAktion} from '../aktionen.js'
import {schallfeld} from '../swiss-schall.js'

const m=karte('swiss04'),sturm=m.doors.filter(q=>q.storm),dt=1/120,leer=()=>{}
const start=()=>{const s=newGame(false,m.id);s.difficulty='normal';return s}
const punkt=({x,y,z})=>({x,y,z})
const laden=s=>{const q=lesen(JSON.stringify(s));assert(q,'Gültiger Villa-Spielstand');return q}
function vorTür(q,umkehr=false,abstand=1.22){
 const s=start(),p=s.p,achse=q.w>q.d?'z':'x'
 const raum=m.rooms.find(r=>r.name===(umkehr?q.to:q.from)&&Math.abs(q.y-q.h/2-r.y)<.1)
 Object.assign(p,punkt(q),{y:raum.y,pitch:0})
 p[achse]+=Math.sign(raum[achse]-q[achse])*abstand
 p.yaw=face(p,q)
 assert(stand(s,p.x,p.y,p.z,.31),raum.name)
 assert.equal(focus(s)?.extra,q.id,raum.name)
 return s
}
const griff=(s,i={use:true,sprint:true})=>tuerGriff(s,i,focus,dt,leer,notice)

const amBoden=(mag,reserve=0)=>({posture:'ground',pistol:true,mag,reserve,clock:0,
 damage:{armL:0,armR:0,legL:105,legR:0},missing:{}})
const ersatz={from:2,gun:{id:'mp',mag:4}}
for(let n=1;n<=13;n++){
 const karteN=karte('swiss'+String(n).padStart(2,'0'))
 assert.equal(karteN.doors.filter(q=>q.storm).length,n===4?2:0)
}
for(const q of sturm){
 const rueck=vorTür(q,true)
 griff(rueck)
 assert.equal(rueck.sw.breach,0)
 assert(rueck.sw.doors[q.id].used&&rueck.sw.doors[q.id].ziel)
 for(const [zustand,gefahr] of [
  [{wecken:true},false],[punkt(m.nodes[q.from]),false],
  [{hp:0},false],[{resigned:true,disarmed:true},false],
  [{disarmed:true,impact:amBoden(0)},false],
  [{disarmed:true,impact:amBoden(1)},true],
  [{disarmed:true,impact:amBoden(0,6)},true],
  [{disarmed:true,rearm:ersatz},true]
 ]){
  const s=vorTür(q)
  for(const e of s.enemies.filter(e=>e.sw.herkunft===q.to))Object.assign(e,zustand)
  griff(s)
  assert.equal(s.sw.breach,gefahr?1.5:0,JSON.stringify(zustand))
 }
 for(const ticks of [1,38,39,54]){
  const s=vorTür(q),d=s.sw.doors[q.id]
  // Auch bei nachträglich gedrücktem Sprint bleibt der begonnene Griff erhalten.
  for(let j=0;j<ticks;j++)griff(s,{use:!j,hold:true,sprint:j>0})
  griff(s,{})
  assert.equal(d.art,ticks<39?'normal':'leise')
  assert(d.used&&d.ziel&&!s.sw.breach)
  tueren(s,1,leer)
  assert(objektAktion(s,focus(s)).leise)
  const laerm=[]
  tuerGriff(s,{use:true,sprint:true},focus,dt,leer,(_s,_wo,r)=>laerm.push(r))
  assert.equal(d.art,'normal')
  assert.deepEqual(laerm,[4.6])
  tueren(s,1,leer)
  const neu=laden(s)
  assert.equal(neu.sw.doors[q.id].open,0)
  griff(neu)
  assert.equal(neu.sw.breach,0,'Erste Öffnung ist verbraucht')
 }
 for(const abbruch of ['cancel','inputLocked','zurück']){
  const s=vorTür(q,false,2.25)
  step(s,{use:true,hold:true},dt)
  if(abbruch==='zurück')for(let t=0;t<21;t++)step(s,{z:-1,hold:true},dt)
  else step(s,{[abbruch]:true},dt)
  assert(!s.sw.griff&&!s.sw.doors[q.id].ziel)
 }
 // Haben beide dieselbe Klinke erreicht, darf die inzwischen vom Dienst
 // geöffnete Tür beim Loslassen nicht hinter der Wache zufallen.
 const dienst=vorTür(q)
 for(let j=0;j<40;j++){
  if(j===10)assert(oeffnen(dienst,q.id))
  griff(dienst,{use:!j,hold:true})
  tueren(dienst,dt,leer)
 }
 const blatt=dienst.sw.doors[q.id]
 assert(blatt.ziel&&!blatt.used&&blatt.art==='dienst'&&!dienst.sw.griff)
 const manuell=vorTür(q)
 griff(manuell)
 worldInput(manuell,{slowPress:true},dt,leer)
 assert.equal(manuell.sw.breach,0)
 assert(focusLeft(manuell)>0&&manuell.energy===100)
 // Die echte Spielschleife bündelt je nach Bildrate mehrere 120-Hz-Takte.
 for(const hz of [30,60,120]){
  const s=vorTür(q),a=s.p.yaw,energie=s.energy
  const ziel={x:2*q.x-s.p.x,y:q.y,z:2*q.z-s.p.z}
  step(s,{sprint:true,use:true},dt)
  const start=s.t
  let spalt=0,frei=0
  assert.equal(s.sw.breach,1.5)
  for(let bild=0;bild<1.5*hz;bild++)for(let i=0;i<120/hz;i++){
   const k=bild*(120/hz)+i+1
   step(s,{},dt)
   if(!spalt&&s.sw.doors[q.id].open>0)spalt=k
   if(!frei&&clear(s,eyes(s.p),ziel,0))frei=k
  }
  const welt=Math.round((s.t-start)/dt)
  assert.equal(welt,63)
  assert.equal(s.sw.breach,0)
  assert.equal(s.energy,energie)
  assert(Math.abs(s.p.yaw-a)<1e-7&&spalt>0&&spalt<frei&&frei<50)
  step(s,{},dt)
  assert.equal(Math.round((s.t-start)/dt),64,'Takt 181 in Normalzeit')
  console.log('Tür',q.id,{hz,welt,spalt,frei,blick:a})
 }
}

function zeit(s,n){
 for(let i=0;i<n;i++){
  s.t+=dt;tueren(s,dt,leer);dienstSchritt(s,m,dt,leer);ai(s,dt,leer)
 }
}
for(const art of ['allein','Streife','Ersatzwaffe','entwaffnet','am Boden']){
 const s=start(),e=s.enemies.find(e=>e.sw.herkunft==='Bibliothek')
 const q=add(e,vec(e.yaw),1.55)
 worldInput(s,{slowPress:true},dt,leer)
 assert.equal(s.energy,100,'Freier Platz für eine unerlaubte Fokusgutschrift')
 Object.assign(s.p,q);s.p.yaw=face(s.p,e);s.w.aim=1
 Object.assign(e,{visible:true,check:1,suspicion:.4})
 if(art!=='allein'){
  const h=s.enemies[10]
  Object.assign(h,{x:10.5,y:8,z:13.4})
  assert(stand(s,h.x,h.y,h.z,.34)&&clear(s,eyes(h),eyes(e)))
  if(art!=='Streife')h.disarmed=true
  if(art==='Ersatzwaffe')h.rearm=structuredClone(ersatz)
  if(art==='am Boden')h.impact=amBoden(3)
 }
 zeit(s,1)
 assert.equal(!!e.resigned,['allein','entwaffnet'].includes(art),art)
 if(art==='allein'){
  const neu=laden(s),beute=[]
  assert(neu.enemies[e.id].drop)
  for(let j=0;j<240;j++)step(neu,{autoAmmo:true},dt,a=>{if(a.type==='salvage')beute.push(a)})
  assert.equal(beute.length,1)
  const wieder=laden(neu),wache=wieder.enemies[e.id]
  for(let j=0;j<240;j++)step(wieder,{autoAmmo:true},dt,a=>{if(a.type==='salvage')beute.push(a)})
  assert(wache.resigned&&wache.disarmed&&!wache.rearm&&!wache.drop)
  assert.equal(beute.length,1)
  assert.equal(wieder.w.slots[0].reserve,neu.w.slots[0].reserve)
  assert.equal(wieder.energy,s.energy)
 }
}
for(const q of sturm)for(const offen of [false,true]){
 const s=vorTür(q),e=s.enemies.find(e=>e.sw.herkunft===q.to)
 if(offen){oeffnen(s,q.id);tueren(s,.6,leer)}
 const kosten=schallfeld(s,s.p,50,'step').kosten(e)
 const schall=[]
 for(const [tempo,i] of [['schleichen',{crouch:true}],['gehen',{}],['sprint',{sprint:true}]]){
  // Der nächste Schritt fällt in beiden Türzuständen unmittelbar ins Messfenster.
  const k=structuredClone(s),emit=[]
  k.p.step=1.939
  step(k,{z:1,...i},dt,e=>emit.push(e))
  const hoerer=k.enemies.filter(e=>e.akustik?.art==='step')
  assert.equal(emit.filter(e=>e.type==='sound'&&e.name==='step').length,1)
  schall.push([tempo,hoerer.map(e=>[e.id,e.akustik.staerke])])
 }
 assert.equal(schall[0][1].length,0)
 if(!offen)assert(schall.every(([,hoerer])=>!hoerer.length))
 else{
  assert(schall[2][1].length)
  if(q.to==='Aufnahmeraum'){
   assert(schall[1][1].length)
   assert(schall[2][1][0][1]>schall[1][1][0][1])
  }
 }
 console.log('Schritte',q.id,offen,kosten,JSON.stringify(schall))
}
// Der Sichtstrahl der Wachen darf durch Fensterglas, aber nicht durch
// den westlichen Laden am Bootshaus oder die Holzschirme der Villa.
{
 const s=start()
 for(const [id,x,y,z,sicht] of [
  [0,49.33,0,-19.5,false],[0,48,0,-15.5,true],[0,63.4,0,-19.3,false],
  [5,21.8,4,9.81,false],[5,21.8,4,6.16,false],[5,19.5,8,6.3,false],
  [12,10.27,12,10.58,false],[20,20.4,0,57,false],[20,24.5,0,57,true]
 ]){
  assert(stand(s,x,y,z,.31))
  for(const h of [1.01,1.65]){
   const a=eyes(s.enemies[id]),b={x,y:y+h,z}
   assert.equal(clear(s,a,b,.03,true),sicht,JSON.stringify([id,b]))
   if(id===20)assert(!clear(s,a,b,.03,false),'Scheibe bleibt ein Körper')
  }
 }
}
{
 const s=start(),d=m.doors.find(q=>q.to==='Gästezimmer'),r=s.sw.reserve[1]
 assert.equal(r.ids.length,2)
 const spuren=r.ids.map(id=>({id}))
 notice(s,m.nodes.Galerie,30)
 for(let n=0;n<900;n++){
  zeit(s,1)
  for(const q of spuren){
   const e=s.enemies[q.id]
   if(e.wecken)q.wecken??=s.t
   if(!e.wecken&&!e.schlaf)q.steht??=s.t
   if(e.klinke)q.klinke??=s.t
   if(e.z<d.z&&!q.durch){
    assert(s.sw.doors[d.id].open>.9&&Math.abs(e.x-d.x)<d.w/2)
    q.durch=s.t
   }
  }
 }
 assert(spuren.some(q=>q.klinke))
 for(const q of spuren){
  assert(q.wecken<q.steht&&q.steht<q.durch)
  assert(s.sw.protokoll.some(a=>a.figur===q.id&&a.aktion==='Erreicht · Galerie'))
 }
 console.log('Gästezimmer',JSON.stringify(spuren))
}
