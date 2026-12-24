// Isolierte Sensortests. Der Pultzugang läuft über step, die Flugproben
// verwenden danach denselben Simulationsschritt mit variierenden Segmenten.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {adlerBediener} from '../swiss-adlerauge-karte.js'
import {drohnenBlick,drohnenSchritt,drohnenZiel,flugtempo,schwenken,zivilpunkt} from '../swiss-adlerauge-drohnen.js'
import {angle,face,dist,len,vec,add} from '../space.js'
import {bilanz} from '../swiss-adlerauge-zug.js'
const feuer={fire:true,pressed:true},dt=1/120
function szene(id=0){
 const s=newGame(false,'swiss13'),{drohnen:d,zug}=s.sw.adlerauge
 Object.assign(s.p,adlerBediener,{yaw:0,pitch:-.08})
 s.sw.phase=s.sw.reached=s.stage=s.checkpoint=3
 for(const e of s.enemies)e.escaped=true
 step(s,{use:true},dt)
 const ort=(id,x=-6,y=10,z=-91)=>Object.assign(s.enemies[id],{x,y,z,escaped:false})
 const e=ort(id),meldungen=[]
 function peilen(p=e,h=1.15){
  const b=drohnenBlick(s)
  return {dx:angle(face(b,p)-b.yaw)/.79,dy:(Math.atan2(p.y+h-b.y,dist(b,p))-b.pitch)/.79}
 }
 function tick(i={},zeit=dt){
  schwenken(s,i);s.t+=zeit
  drohnenSchritt(s,i,zeit,m=>meldungen.push(m))
 }
 function bereit(p=e){
  for(let n=0;n<50;n++)tick(peilen(p))
  assert.equal(d.aktiv.frei,1,JSON.stringify(d.aktiv))
  assert.equal(d.aktiv.ziel,p.id)
 }
 function start(){
  bereit();tick({...feuer,...peilen()})
  assert.equal(d.angriff.art,'person')
  assert.deepEqual(d.ladungen,[1,2])
  return d.angriff
 }
 function fliegen(zeit=dt){
  const q=d.angriff
  for(let i=0;i<800&&q.ende===null;i++)tick({},zeit)
  assert(q.ende!==null)
  assert.equal(s.stats.shots,0)
  return q
 }
 return {s,d,zug,e,ort,peilen,tick,bereit,start,fliegen,meldungen}
}
// ID 0, ein anderer Körperteil, Wechsel und Rauch.
{
 const {s,d,e,ort,bereit,tick,peilen}=szene()
 bereit();tick(peilen(e,1.52))
 assert.equal(d.aktiv.schluessel,'person/0')
 assert.equal(d.aktiv.frei,1)
 const zwei=ort(17,-9)
 tick(peilen(zwei))
 assert.equal(d.aktiv.frei,0)
 assert.equal(d.aktiv.ziel,17)
 bereit(zwei)
 const b=drohnenBlick(s)
 s.clouds.push({...b,until:s.t+5})
 tick(feuer)
 assert.equal(d.aktiv.frei,0)
 assert.match(d.aktiv.grund,/Rauch/)
 assert.deepEqual(d.ladungen,[2,2])
}
for(const wert of [{friendly:true},{protected:true},{faction:'allied'},{civilian:true},{resigned:true},
 {hp:0},{escaped:true},{board:'swiss13/R1'},{kind:'unbekannt'},{posten:null}]){
 const {e,d,tick,peilen}=szene()
 Object.assign(e,wert)
 for(let n=0;n<50;n++)tick(peilen())
 tick(feuer)
 assert.equal(d.angriff,null,JSON.stringify(wert))
 assert.deepEqual(d.ladungen,[2,2])
}
// Der Dienst in Adlerauge hat derzeit keine eigene Schildstaffel.
// Rollenproben an einem bestehenden Posten prüfen trotzdem denselben
// Kontaktpfad wie beim regulären Schützen, einschliesslich Schildbruch.
for(const kind of ['radio','sniper','melee','heavy','shield']){
 const {s,e,start,fliegen,meldungen}=szene(15)
 Object.assign(e,{kind,hp:kind==='heavy'?220:kind==='shield'?118:85})
 if(kind==='shield')Object.assign(e,{shield:[1,1],yaw:face(e,drohnenBlick(s))})
 start();fliegen()
 assert.equal(meldungen.filter(m=>m.type==='boom').length,1)
 if(kind==='shield')assert.equal(e.shield,null)
 assert(e.hp<(kind==='heavy'?220:kind==='shield'?118:85))
 assert.equal(s.stats.kills,e.hp===0?1:0)
}
// Zwei vollständige Magazine. Jeder neue Flug beginnt ohne den Boost
// des Vorgängers. Die leere Kamera gibt keinen fünften Angriff frei.
{
 const {s,d,ort,bereit,tick,peilen,fliegen}=szene()
 for(const [n,id] of [0,15,16,17].entries()){
  if(n===2)tick({alt:true})
  const e=n<2?ort(id):ort(id,42,10,-87)
  bereit(e)
  tick({...feuer,...peilen(e)})
  assert.equal(d.angriff.boost,false)
  tick({});tick(feuer)
  assert.equal(fliegen().ergebnis,'Treffer')
  assert.equal(e.hp,0)
  tick({},.7)
  assert.equal(d.aktiv,null)
  step(s,{use:true},dt)
 }
 tick({});tick(feuer)
 assert.deepEqual(d.ladungen,[0,0])
 assert.equal(d.angriff,null)
 assert.match(d.aktiv.grund,/Gewehr/)
}
// Der Schütze überquert die Flugbahn vollständig zwischen zwei Takten.
{
 const {e,d,start,tick}=szene(15)
 const q=start()
 Object.assign(q.ort,{x:-6,y:14,z:-91})
 q.pitch=d.aktiv.pitch=-Math.PI/2
 e.x=-8;tick({})
 e.x=-4;tick(feuer,.14)
 assert.equal(q.ergebnis,'Treffer')
 assert.equal(e.hp,0)
 assert(q.ort.y>10)
}
const zeitreihe=[]
for(const fps of [30,60,120,0])for(const boost of [false,true]){
 const {s,e,d,tick,start,fliegen,meldungen}=szene()
 const q=start()
 for(let i=0;i<12;i++)tick(feuer)
 assert.equal(q.boost,false)
 tick({})
 assert(q.losgelassen)
 if(boost){
  tick(feuer);assert(q.boost)
  tick({});tick(feuer)
  assert.equal(flugtempo(q),q.tempo*1.8)
 }
 fliegen(fps?1/fps:9)
 assert.equal(q.ergebnis,'Treffer')
 assert.equal(e.hp,0)
 assert.equal(s.stats.kills,1)
 assert.deepEqual(d.ladungen,[1,2])
 assert.equal(meldungen.filter(m=>m.type==='kill').length,1)
 assert.equal(meldungen.filter(m=>m.type==='boom').length,1)
 if(zeitreihe.length)assert(len(q.ort,zeitreihe[0].ort)<.07)
 zeitreihe.push({fps,boost,dauer:q.ende-q.ab,ort:q.ort})
 if(boost)assert(q.ende-q.ab<zeitreihe.at(-2).dauer*.63)
}
// Tatsächlicher Kontakt, keine Nachführung. Ziel weicht aus, ein anderer
// Schütze übernimmt den Platz oder die Ladung trifft nur den Boden.
for(const ersatz of [false,true]){
 const {e,s,ort,tick,start,fliegen,meldungen}=szene()
 const q=start()
 e.x-=20
 tick()
 if(ersatz)ort(15)
 fliegen()
 assert.equal(e.hp,85)
 assert.equal(s.stats.kills,ersatz?1:0)
 assert.equal(q.ergebnis,ersatz?'Treffer':'Einschlag')
 assert.equal(meldungen.filter(m=>m.type==='boom').length,1)
}
{
 const {s,ort,start,fliegen,meldungen}=szene(15)
 const nah=ort(16,-4),fern=ort(17,-1.6)
 start();fliegen()
 assert.equal(nah.hp,0)
 assert(fern.hp>0&&fern.hp<85)
 assert.equal(s.stats.kills,2)
 assert.equal(meldungen.filter(m=>m.type==='kill'&&m.target===15).length,1)
}
// Unter dem 34 cm starken Bahnsteigdach ist die Gruppe geschützt. Die
// Flugbahn geht durch dessen Mitte. Auch ein langer Boost-Schritt muss
// zuerst auf der Oberseite enden und genau eine Druckwelle auslösen.
for(const fps of [30,60,120,0]){
 const {s,d,e,ort,tick,start,fliegen,meldungen}=szene(15)
 const q=start()
 const unter=ort(16,-51,8,-84.15)
 Object.assign(q.ort,{x:-51,y:23,z:-84.15})
 q.pitch=d.aktiv.pitch=-Math.PI/2
 tick({});tick(feuer)
 fliegen(fps?1/fps:9)
 assert(Math.abs(q.ort.y-12.42)<.001,JSON.stringify([fps,q]))
 assert.equal(q.ergebnis,'Einschlag')
 assert.equal(s.stats.kills,0)
 assert.equal(unter.hp,85);assert.equal(e.hp,85)
 assert.equal(meldungen.filter(m=>m.type==='boom').length,1)
}
{
 const {d,e,zug,tick,peilen}=szene(15)
 const p=zivilpunkt(zug,0)
 Object.assign(e,{x:p.x+3,y:8,z:p.z})
 tick(peilen(e))
 assert.match(d.aktiv.grund,/Techniker/)
 tick(feuer)
 assert.deepEqual(d.ladungen,[2,2])
 for(const p of zug.personen)p.status='tot'
 assert.equal(zivilpunkt(zug,0),null)
 assert.equal(bilanz(zug).leben,0)
}
{
 const {s,d,e,tick,peilen}=szene(15)
 const v=s.sw.konvoi.find(v=>v.id==='swiss13/R1')
 Object.assign(v,{x:e.x+4,y:e.y,z:e.z,zustand:'Posten',yaw:1.17})
 for(let i=0;i<50;i++)tick(peilen())
 tick(feuer)
 assert.match(d.aktiv.grund,/Transporter/)
 assert.deepEqual(d.ladungen,[2,2])
}
for(const was of ['Techniker','Transporter','Geschützt','Rauch','Leerflug']){
 const {s,d,e,zug,ort,start,tick,fliegen,meldungen}=szene(15)
 const q=start(),punkt=add(q.ort,vec(q.yaw,q.pitch),10)
 if(was==='Techniker'){
  const p=zivilpunkt(zug,0)
  Object.assign(q.ort,{...p,y:p.y+1.5})
  q.pitch=d.aktiv.pitch=-Math.PI/2
 }else if(was==='Transporter'){
  const v=s.sw.konvoi.find(v=>v.id==='swiss13/R1')
  Object.assign(v,punkt,{y:punkt.y-1,zustand:'Posten'})
 }else if(was==='Geschützt')Object.assign(ort(16,punkt.x,punkt.y-1.3,punkt.z),{friendly:true})
 else if(was==='Rauch')s.clouds.push(punkt)
 else{
  q.pitch=d.aktiv.pitch=-.07
  tick({});tick(feuer)
 }
 fliegen()
 assert.equal(s.stats.kills,0)
 assert.equal(e.hp,85)
 assert.equal(meldungen.filter(m=>m.type==='boom').length,0)
 if(was==='Leerflug'){
  assert.equal(q.ergebnis,'Verfehlt')
  assert(Math.abs(len(q.ort,q.start)-5.4*q.tempo)<.0001)
  assert.equal(q.rest,0)
 }
}
console.log('Predator · Kontaktzeiten',zeitreihe.map(t=>[t.fps,t.boost,t.dauer.toFixed(3)]))
console.log('ID 0, Sichtverlust, Schutz, Zielwechsel, Gruppe, Dach, Leerflug und Boost geprüft')
