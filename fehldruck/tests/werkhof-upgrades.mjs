import assert from 'node:assert/strict'
import {bau,still} from './werkhof-abwehr-hilfen.mjs'
import {werkhofStart,hofEingabe,hofSchritt,starten} from '../werkhof.js'
import {newGame} from '../mission.js'
import {buche} from '../werkhof-kasse.js'
import {bauen} from '../werkhof-basis82.js'
import {sockel,dachtypen} from '../werkhof-dach.js'
import {dachstand,dachSchritt,dachHand} from '../werkhof-dachfeuer.js'
import {fern86} from '../werkhof-ego83.js'
import {reihen,verbessern,ausbaupreis,technikGueltig} from '../werkhof-upgrades.js'
import {startLuft,hofLadung} from '../werkhof-luft.js'
import {bordDaten} from '../swiss-bord.js'
import {sichern,fortsetzen,werten,rekorde} from '../werkhof-stand.js'

const nah=(x,y)=>assert(Math.abs(x-y)<1e-7,x+' / '+y)
const dt=1/120
function ausbau(s,id){
 for(let n=0;n<3;n++){
  for(let j=1;j<=3;j++){
   const preis=ausbaupreis(s.hof,id,n),geld=s.hof.geld
   assert.equal(preis,j*reihen[id].preis)
   assert(verbessern(s,id,n))
   assert.equal(s.hof.geld,geld-preis)
  }
  const vorher=s.hof.geld
  assert(!verbessern(s,id,n))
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
 for(const daten of [{ac:[1,4,0]},{tacker:[-1,0,0]},{ac:[0,1]},[],null,{andere:[0,0,0]}]){
  assert(!technikGueltig(daten))
  h.technik=daten
  assert(!sichern(s))
  assert.deepEqual(fortsetzen().hof.technik,kopie.hof.technik)
 }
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
for(const [art,d] of [['kurzschluss',6],['kleister',5],['feierabend',5.5]]){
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
  assert(e.hp<100000,art)
  assert.equal(rand.hp<90000,erweitert,art)
  if(art==='kleister')assert.equal(rand.kleisterBis>h.zeit,erweitert)
 }
}
console.log('81 Ausbaustufen, drei AC-Kaliber, Predator, sieben Dachgeschütze, Bonus und Pausenstand OK')
