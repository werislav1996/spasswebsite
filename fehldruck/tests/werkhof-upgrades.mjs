import assert from 'node:assert/strict'
import {bau,still} from './werkhof-abwehr-hilfen.mjs'
import {werkhofStart,hofEingabe,hofSchritt,starten} from '../werkhof.js'
import {newGame} from '../mission.js'
import {buche} from '../werkhof-kasse.js'
import {bauen} from '../werkhof-basis82.js'
import {sockel,dachtypen} from '../werkhof-dach.js'
import {dachstand,dachSchritt,dachHand,lenkflug} from '../werkhof-dachfeuer.js'
import {fern86} from '../werkhof-ego83.js'
import {reihen,verbessern,ausbaupreis,technikGueltig} from '../werkhof-upgrades.js'
import {startLuft,hofLadung} from '../werkhof-luft.js'
import {flotte87} from '../werkhof-flotte87.js'
import {magazin87} from '../werkhof-flug87.js'
import {flugliste88} from '../werkhof-flug88.js'
import {bordDaten} from '../swiss-bord.js'
import {sichern,fortsetzen,werten,rekorde} from '../werkhof-stand.js'

const nah=(x,y)=>assert(Math.abs(x-y)<1e-7,x+' / '+y)
const dt=1/120
function ausbau(s,id,max=3){
 for(let n=0;n<(dachtypen[id]?4:3);n++){
  for(let j=1;j<=max;j++){
   const preis=ausbaupreis(s.hof,id,n),geld=s.hof.geld
   assert.equal(preis,j*reihen[id].preis)
   assert(verbessern(s,id,n))
   assert.equal(s.hof.geld,geld-preis)
  }
  const vorher=s.hof.geld
  if(max===5)assert(!verbessern(s,id,n))
  assert.equal(s.hof.geld,vorher)
 }
}
{
 const s=werkhofStart(newGame(),31),h=s.hof
 s.mode='paused'
 assert(!verbessern(s,'ac',2))
 for(const [id,n] of [['flug',0],['ac',3],['ac',-.5],['constructor',1]])assert(!verbessern(s,id,n))
 assert.equal(h.geld,1000)
 assert(!h.technik)
 assert(buche(h,100000,'Bonus-Credits','bonus'))
 assert(verbessern(s,'ac',0))
 assert(verbessern(s,'predator',2))
 assert(verbessern(s,'rotation',1))
 s.mode='play'
 assert(starten(s));h.lauf=h.plan.menge
 s.mode='paused';assert(!verbessern(s,'ac',1));s.mode='play'
 hofSchritt(s,dt,still)
 assert.equal(sichern(s),'gespeichert')
 const kopie=fortsetzen()
 assert.deepEqual(kopie.hof.technik,h.technik)
 assert.equal(kopie.hof.geld,h.geld)
 assert.equal(kopie.hof.konto.summen.technik,1200+850+reihen.rotation.preis)
 assert.equal(kopie.hof.konto.summen.bonus,100000)
 werten(s)
 assert.equal(rekorde().normal.verdient,h.verdient-100000)
 for(const daten of [{ac:[1,6,0]},{tacker:[-1,0,0]},{ac:[0,1]},[],null,{andere:[0,0,0]}]){
  assert(!technikGueltig(daten))
  h.technik=daten
  assert(!sichern(s))
  assert.deepEqual(fortsetzen().hof.technik,kopie.hof.technik)
 }
}
{
 const s=bau(),h=s.hof
 assert.deepEqual(Object.keys(reihen).sort(),[...flugliste88,...Object.keys(dachtypen)].sort())
 buche(h,1000000,'Test','bonus')
 for(const id of Object.keys(reihen))ausbau(s,id,5)
 s.mode='play'
 assert(starten(s));h.lauf=h.plan.menge
 hofSchritt(s,dt,still)
 assert.equal(sichern(s),'gespeichert')
 const kopie=fortsetzen().hof
 assert.deepEqual(kopie.technik,h.technik)
 assert.equal(kopie.geld,h.geld)
}
function flug(id,wahl,stark=true){
 const s=bau(),h=s.hof
 if(stark)ausbau(s,id)
 s.mode='play'
 Object.assign(s.p,{x:5.33,z:4})
 assert(startLuft(s,id))
 const a=h.luft,tick=(i={},sek=dt)=>hofEingabe(s,i,sek,still)
 for(let j=0;j<wahl;j++)tick({alt:true})
 return {s,h,a,tick}
}
const feuer={pressed:true,fire:true}
for(const [art,f] of Object.entries(flotte87))for(const [wahl,m] of f.modi.entries()){
 if(m.dienst)continue
 const {h,a,tick}=flug(art,wahl),mag=magazin87(a)
 tick(feuer)
 const q=h.ladungen[0]
 assert.equal(q.art87,art)
 nah(q.kraft,m.kraft*1.75)
 nah(q.radius,m.radius*1.45)
 nah(mag.bis-h.zeit,m.takt/1.6)
 assert.equal(mag.mag,m.mag-1)
 // Die letzte Patrone löst den verkürzten Nachladevorgang aus.
 tick({},m.takt)
 mag.mag=1
 tick(feuer)
 assert.equal(mag.mag,0)
 nah(mag.bis-h.zeit,m.laden/1.6)
 tick({},m.laden/1.6-.001)
 assert.equal(mag.mag,0)
 tick({},.001)
 assert.equal(mag.mag,m.mag)
 if(m.auto)for(const hz of [15,30,60,144]){
  const {s,tick}=flug(art,wahl)
  tick(feuer,0)
  for(let j=0;j<hz;j++)tick({fire:true},1/hz)
  assert.equal(s.stats.shots,1+Math.floor(1.6/m.takt),art+' · '+hz+' Hz')
 }
}
{
 const {h,a,tick}=flug('littlebird',2)
 tick(feuer)
 assert.equal(h.soldaten87.length,3)
 nah(a.schuss-h.zeit,3.8/1.6)
}
for(const stark of [false,true]){
 const {h,a,tick}=flug('blackhawk',0,stark)
 tick(feuer)
 const zeit=6/(stark?1.6:1)
 nah(a.schuss-h.zeit,zeit)
 const [e,b]=h.soldaten87
 const ort={x:a.last.x+26,y:a.last.y,z:a.last.z}
 Object.assign(e,ort,{hp:0});Object.assign(b,ort,{mag:0})
 tick({alt:true})
 tick(feuer)
 assert.equal(e.hp,0)
 tick({},zeit)
 tick(feuer)
 assert.equal(e.hp>0,stark)
 tick({alt:true},zeit)
 tick(feuer)
 assert.equal(b.mag===b.magMax,stark)
 assert.equal(magazin87(a).mag,stark?0:1)
 tick({alt:true})
 assert.equal(magazin87(a).mag,100)
}
for(const waffe of ['minigun','spreng','schwer','predator']){
 const art=waffe==='predator'?'predator':'ac',s=bau(3000),h=s.hof
 ausbau(s,art)
 s.mode='play'
 Object.assign(s.p,{x:5.33,z:4})
 assert(startLuft(s,art))
 const a=h.luft
 if(art==='ac')a.waffe=waffe
 for(let i=0;i<20&&!h.ladungen.length;i++)hofEingabe(s,{fire:true,pressed:i===0},dt,still)
 const q=h.ladungen[0]
 assert(q,waffe)
 nah(q.kraft,hofLadung[waffe].kraft*1.75)
 nah(q.radius,hofLadung[waffe].radius*1.45)
 if(art==='ac'){
  const intervall=waffe==='minigun'?.03:bordDaten[waffe][1]
  nah(a.bord[waffe].takt,intervall/1.6)
  if(waffe==='schwer')nah(a.bord.schwer.reload,4/1.6)
 }else{
  nah(a.schuss-h.zeit,2/1.6)
  nah(q.speed,a.entfernung/3.5*1.6)
  hofEingabe(s,{},dt,still)
  hofEingabe(s,{fire:true,pressed:true},dt,still)
  nah(q.speed,1.8*q.tempo)
 }
}
for(const [art,m] of Object.entries(dachtypen)){
 const schuss=verbessert=>{
  const s=bau(3000),h=s.hof
  assert(bauen(s,art,sockel[1]))
  if(verbessert)ausbau(s,art)
  s.mode='play';assert(starten(s));hofSchritt(s,dt,still)
  const b=h.versorgung.bauten[0],e=s.enemies[0]
  Object.assign(e,{x:0,y:0,z:-4,hp:100000,vest:0})
  for(let i=0;i<100&&b.rest===m.vorrat;i++){h.zeit+=dt;dachSchritt(s,b,dt,false,still)}
  assert.equal(b.rest,m.vorrat-1,art)
  nah(b.zeit,m.takt/(verbessert?1.6:1))
  for(let i=0;i<25;i++)lenkflug(s,dt,still)
  return 100000-e.hp
 }
 const basis=schuss(false),stark=schuss(true)
 assert(basis>0&&Math.abs(stark/basis-1.75)<.04,art+' · '+basis+' / '+stark)
}
{
 const s=bau(3000),h=s.hof
 ausbau(s,'tacker')
 assert(bauen(s,'tacker',sockel[1]))
 s.mode='play';assert(starten(s));hofSchritt(s,dt,still)
 const b=h.versorgung.bauten[0],e=s.enemies[0]
 Object.assign(e,{x:0,y:0,z:-28,hp:50000,vest:0})
 dachstand(h,b).suche=0
 for(let i=0;i<30;i++){h.zeit+=dt;dachSchritt(s,b,dt,false,still)}
 assert.equal(b.rest,119)
 assert(fern86(s,b))
 b.zeit=0
 dachHand(h,b,{pressed:true});dachSchritt(s,b,dt,false,still)
 nah(b.zeit,.12/1.6)
}
// Die zweite Figur steht ausserhalb des Grundradius, aber innerhalb von +45 %.
for(const [art,d] of [['kurzschluss',4.8],['kleister',6.5],['feierabend',4.2]]){
 for(const erweitert of [false,true]){
  const s=bau(3000),h=s.hof
  if(erweitert)for(let i=0;i<3;i++)assert(verbessern(s,art,2))
  assert(bauen(s,art,sockel[1]))
  s.mode='play';assert(starten(s));hofSchritt(s,dt,still)
  const b=h.versorgung.bauten[0],e=s.enemies[0]
  Object.assign(e,{x:0,y:0,z:-4,hp:100000,vest:0})
  const rand={...e,x:d,hp:90000,id:'rand'}
  s.enemies.push(rand)
  b.prio86='stark'
  for(let i=0;i<100&&b.rest===dachtypen[art].vorrat;i++){h.zeit+=dt;dachSchritt(s,b,dt,false,still)}
  for(let i=0;i<25;i++)lenkflug(s,dt,still)
  assert(e.hp<100000,art)
  assert.equal(rand.hp<90000,erweitert,art)
 }
}
console.log('245 Technikstufen, sieben Fluggeräte, Winden, sieben Dachgeschütze, Bonus und Pausenstand OK')
