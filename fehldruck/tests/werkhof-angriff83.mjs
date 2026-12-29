// Spezialtrupps, Alarmziele, Bewegung beim Absetzen und konkurrierende
// Fahrspuren. Sämtliche Proben benutzen die Spieldaten ohne Browserzustand.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofAuftrag,hofSchritt} from '../werkhof.js'
import {plan,platz,verzeichnis,typen} from '../werkhof-wellen.js'
import {fahrzeug,kreuzung,wagenLimit,kurveBelegt} from '../werkhof-fahrzeuge.js'
import {stand} from '../space.js'
import {bauen,module82} from '../werkhof-basis82.js'
import {buche} from '../werkhof-kasse.js'
import {werkhof,hqHoehe} from '../werkhof-plan.js'
import {hausroute,routen} from '../werkhof-wege81.js'
import {sichtweite83} from '../werkhof-spezial83.js'
import {sturmbild} from '../werkhof-sturmbild83.js'
import './anwesenheit.mjs'

const dt=1/30
const still=()=>{}
const neu=(n,...module)=>{
 const s=werkhofStart(newGame(),31),h=s.hof
 h.welle=n;h.plan=plan(h.seed,n)
 if(module.length){
  assert(buche(h,3500,'Testbudget','welle'))
  s.mode='paused'
  for(const [art,x,z,y=0] of module)assert(bauen(s,art,{x,y,z}),art)
  s.mode='play'
 }
 assert(starten(s));h.lauf=h.plan.menge
 return s
}
const schritt=(s,emit=still,takt=dt)=>{
 s.t+=takt;s.hof.zeit=s.t;hofSchritt(s,takt,emit)
}
const eintritt=(s,id,front='Nord',weg=0,sabotage=false)=>{
 const h=s.hof
 h.naechste=0
 h.nach.push({id,front,weg,platz:0,sabotage,ab:h.zeit})
 hofSchritt(s,dt,still)
 const e=s.enemies.at(-1)
 assert.equal(e.typ,id)
 return e
}
const wurzeln=new THREE.Group(),anzeigen=sturmbild(wurzeln)
function bild(s){
 anzeigen(s,s.p,{})
 let n=0
 for(const netz of wurzeln.children){
  assert(netz.count<=netz.instanceMatrix.count)
  assert(netz.instanceMatrix.array.subarray(0,netz.count*16).every(Number.isFinite))
  n+=netz.count
 }
 return n
}

const folge=['Scharfschützen','Untergrund','Blackout','Luftbrücke','Stahlkolonne','Dachsturm','Sabotage','Nebelwand','Letzte Bastion']
assert.deepEqual(folge.map((_,i)=>plan(31,i+17).spezial),folge)
const bosse=new Set(),kombis=new Set()
for(let n=1;n<=100;n++){
 const p=plan(31,n),trupp=Array.from({length:p.menge},(_,i)=>platz(p,i))
 assert.equal(trupp.filter(t=>t.id==='boss').length,+(n>=10&&n%5===0))
 assert(trupp.every(t=>verzeichnis[t.id][0]<=n&&t.id!=='abseiler'))
 if(p.boss)bosse.add(p.boss)
 if(p.zweite)kombis.add(p.zweite)
 if(n%25===0){
  assert.equal(p.etappen,3);assert.equal(p.spezial,({50:'Operation Festungsbruch',75:'Angriff aller Spezialverbände',100:'Operation Letzter Widerstand'})[n]||'Letzte Bastion')
  assert.equal(trupp[Math.floor(p.menge*2/3)].id,'boss')
 }
 if(p.spezial==='Untergrund')for(const f of ['Ost','Süd']){
  assert(trupp.some(a=>a.front===f&&a.weg===2&&a.sabotage&&!a.steg&&!verzeichnis[a.id][6]))
 }
}
assert.equal(bosse.size,4)
assert(kombis.size>=5)
assert.equal(plan(31,20).pflicht.filter(id=>id==='transportheli').length,2)

// Schusslinien und Seile: zwei Helis gleichzeitig über zwei der längsten
// Fahrzeuge. Die abgesetzten Gegner müssen den Boden lebend erreichen.
{
 const s=neu(20),h=s.hof,seile=new Set(),ereignisse=[]
 for(const [id,tor] of [['transportheli','Luft'],['transportheli','Ostflug'],['bus','Nord'],['bus','Süd']]){
  const v=fahrzeug(id,h.wagen.length,tor,true);v.waffenausfall=true
  h.wagen.push(v)
 }
 for(let j=0;j<48/dt;j++){
  schritt(s,e=>ereignisse.push(e))
  for(const e of s.enemies)if(e.hang83){
   assert(e.hang83.seil&&e.y>0&&e.y<8)
   if(!seile.has(e.front))assert(bild(s)>3)
   seile.add(e.front)
  }
  for(const v of h.wagen){
   const q=v.box
   assert(!h.wagen.some(b=>b!==v&&kreuzung(q,b.box,0)))
   if(j%4===0)assert(!werkhof.solids.some(b=>b.y-b.h/2<q.high&&b.y+b.h/2>q.low&&
    Math.abs(b.x-v.x)<(b.w+q.w)/2&&Math.abs(b.z-v.z)<(b.d+q.d)/2))
  }
 }
 assert.deepEqual([...seile].sort(),['Ost','West'])
 assert.deepEqual(h.wagen.filter(v=>v.halt).map(v=>v.front).sort(),['Nord','Süd'])
 assert.equal(ereignisse.filter(e=>e.type==='sound'&&e.name==='hofSeil').length,2)
 assert.equal(ereignisse.filter(e=>e.type==='werkhofEintritt'&&e.id==='abseiler').length,2)
 assert(s.enemies.every(e=>!e.hang83&&!e.y&&stand(s,e.x,e.y,e.z)))
}
for(const front of ['Nord','Süd','West','Ost']){
 const s=neu(22),h=s.hof,e=eintritt(s,'fallschirm',front,0,true)
 assert(e.hang83&&e.y===30);assert(bild(s)>15)
 let vorher=e.y
 for(let i=0;i<5.6/dt;i++){
  schritt(s)
  assert(e.y<=vorher&&e.y>=0)
  vorher=e.y
 }
 assert(!e.hang83&&e.y===0&&stand(s,e.x,e.y,e.z))
 for(let i=0;i<75/dt&&h.hp===1000;i++){
  schritt(s);hofAuftrag(s,e,dt,still)
 }
 assert.equal(h.hp,915,[front,e.x,e.z,e.y,e.etappe])
}
{
 const s=neu(23),e=eintritt(s,'techniker')
 const b={art:'sensor',x:1,y:0,z:-16,rest:5,zeit:0}
 s.hof.versorgung.bauten.push(b)
 Object.assign(e,{x:0,y:0,z:-17})
 for(let i=0;i<38;i++){s.t=s.hof.zeit=i*dt;hofAuftrag(s,e,dt,still)}
 assert(b.ausBis83>s.hof.zeit+7)
}
{
 const s=neu(7),e=eintritt(s,'sanitaeter'),p=eintritt(s,'pionier')
 Object.assign(e,{x:0,y:0,z:-16});Object.assign(p,{x:0,y:0,z:-14,hp:52})
 for(let i=0;i<38;i++){s.t=s.hof.zeit=i*dt;hofAuftrag(s,e,dt,still)}
 assert.equal(p.hp,84)
}
{
 const s=neu(19),e=eintritt(s,'stoersender')
 assert(sichtweite83(s.hof,e,35)<35)
 assert.equal(sichtweite83(s.hof,{typ:'nachtsicht'},35),35)
 Object.assign(e,{x:0,y:0,z:-17})
 s.hof.luft={stoerung:0}
 hofAuftrag(s,e,dt,still)
 assert(s.hof.stoerung>0&&s.hof.stoerung===s.hof.luft.stoerung)
}
// Aufstellen und Vorwarnung dürfen auch bei niedriger Bildrate nicht
// entfallen. Pro Salve muss dieselbe Zahl von Schüssen fallen.
for(const hz of [30,60,120])for(const [typ,anzahl,vorlauf] of [['drohne',2,1.65],['mgtrupp',9,1.3],['flammen',5,.86]]){
 const s=neu(24),e=eintritt(s,typ),ereignisse=[]
 const emit=e=>ereignisse.push(e),takt=1/hz
 Object.assign(e,{x:0,y:0,z:-15,yaw:0})
 Object.assign(s.p,{x:0,y:0,z:-21})
 for(let i=0;i<2.5*hz;i++){
  schritt(s,emit,takt);hofAuftrag(s,e,takt,emit)
  if(e.salven83&&i%8===0)assert(bild(s)>1)
 }
 const schuesse=ereignisse.filter(q=>q.type==='hostile')
 assert.equal(schuesse.length,anzahl,typ+' · '+hz)
 const vorwarnung=schuesse[0].time-takt
 assert(vorwarnung>=vorlauf-1e-8&&vorwarnung<=vorlauf+takt+1e-8,typ+' · '+hz+' Hz · '+vorwarnung)
 assert(s.p.armor<30)
 if(typ==='flammen')assert(s.hof.gluht83)
}
{
 const s=neu(23,['wache',-3,11,hqHoehe]),h=s.hof
 const e=eintritt(s,'watch','West',1,true)
 const weg=routen.West[1]
 assert.equal(hausroute(e,weg).aufgang,'Westtreppe')
 assert.equal(hausroute(e,weg,h).aufgang,'Osttreppe')
 for(let i=0;i<100/dt&&h.hp===1000;i++){
  s.t=h.zeit=i*dt
  hofAuftrag(s,e,dt,still)
 }
 assert.equal(h.hp,915)
 assert.equal(h.drohung,'Osttreppe')
}
// Welle 30: Wird die erste Gassenmarke der Infanterie durch einen
// einschwenkenden Panzer belegt, wartet die Reserve hinter der Kurve.
for(const front of ['Nord','Süd']){
 const s=neu(30),h=s.hof,v=fahrzeug('tank',42,front)
 v.waffenausfall=true;h.wagen.push(v)
 h.nach.push({id:'riegel',weg:0,platz:1,front,sabotage:true,ab:0})
 assert(kurveBelegt(h,front))
 for(let i=0;i<8/dt&&!s.enemies.length;i++){
  schritt(s)
  if(kurveBelegt(h,front))assert(!s.enemies.length)
 }
 assert.equal(s.enemies.length,1)
 assert.equal(s.enemies[0].front,front)
 assert(!h.nach.length)
}
// Die Flugabwehr kann die letzte Luftlandung bereits vor dem Aufsetzen
// beenden. Der Körper darf auch nach dem Phasenwechsel nicht schweben.
{
 const s=neu(22,['flak',-10,-2,hqHoehe]),h=s.hof
 const e=eintritt(s,'fallschirm','Nord',0,true)
 for(let i=0;i<1/dt;i++)schritt(s)
 assert.equal(e.hp,0)
 assert.equal(h.phase,'pause')
 assert(h.versorgung.bauten[0].rest<module82.flak.vorrat)
 for(let i=0;i<3/dt;i++)schritt(s)
 assert.equal(e.y,0)
}
// Ein Techniker unterbricht den laufenden Generatorbetrieb, aber der
// Restvorrat bleibt erhalten. Danach läuft die Anlage wieder an.
{
 const s=neu(19,['generator',0,-9]),h=s.hof,b=h.versorgung.bauten[0]
 const e=eintritt(s,'techniker')
 assert(h.strom83&&!h.dunkel83)
 Object.assign(e,{x:0,y:0,z:-11})
 for(let i=0;i<36;i++){schritt(s);hofAuftrag(s,e,dt,still)}
 assert(h.dunkel83&&!h.strom83)
 const vorher=b.rest
 for(let i=0;i<7/dt;i++)schritt(s)
 assert.equal(b.rest,vorher)
 for(let i=0;i<2/dt;i++)schritt(s)
 assert(h.strom83&&b.rest<vorher)
}
// Barrieren halten die Karosserie am vorderen Rand. Nach dem Räumen
// setzt der Wagen seine Fahrt fort. Pioniere beseitigen Sandsäcke zuerst.
{
 const s=neu(21,['stahl',-4,-17]),h=s.hof,b=h.versorgung.bauten[0],v=fahrzeug('tank',1)
 v.waffenausfall=true;h.wagen.push(v)
 let kontakt=false
 for(let j=0;j<40/dt&&!v.halt;j++){
  schritt(s)
  if(!b.rest)continue
  assert(!kreuzung(v.box,h.deckung83[0],0))
  if(b.rest<module82.stahl.vorrat){kontakt=true;assert.equal(v.speed,0)}
 }
 assert(kontakt&&!b.rest&&v.halt&&!h.deckung83.length)
}
for(const id of ['watch','pionier']){
 const s=neu(23,['sack',0,-5]),h=s.hof,e=eintritt(s,id)
 Object.assign(e,{x:0,z:-5.75,y:0})
 for(let i=0;i<39;i++){schritt(s);hofAuftrag(s,e,dt,still)}
 assert.equal(h.deckung83.length,id==='pionier'?0:1)
}
// Hundert Wellen desselben Einsatzes. Abgekürzte Gefechte prüfen
// Zustandswechsel, Warteschlangen, Wiederverwendung der Plätze und
// Leistungsgrenzen. Echte 30-Hz-Gefechte siehe werkhof-gefecht --lang.
{
 const s=werkhofStart(newGame(),31),h=s.hof
 let anzahl=0,maximum=0
 for(let n=1;n<=100;n++){
  const p=h.plan
  assert.equal(h.welle,n)
  assert(starten(s))
  let eingetreten=0
  for(let i=0;h.phase==='welle'&&i<p.menge*4;i++){
   h.zeit=s.t=Math.max(h.naechste,h.zeit+.31)
   hofSchritt(s,dt,e=>{if(e.type==='werkhofEintritt'){assert(typen.includes(e.id));eingetreten++}})
   maximum=Math.max(maximum,s.enemies.length)
   assert(h.wagen.length<=wagenLimit(n)&&h.nach.length<30)
   for(const e of [...s.enemies,...h.wagen])e.hp=0
  }
  assert.equal(h.phase,'pause',[n,h.lauf,h.nach])
  assert.equal(h.etappe83,p.etappen)
  assert.equal(eingetreten,p.menge)
  assert.equal(h.fertig,n)
  assert.equal(h.geld,1000+h.verdient)
  anzahl+=eingetreten
 }
 assert.equal(anzahl,10500)
 assert(maximum<=23)
 console.log('100 Wellen in Folge ·',anzahl,'Eintritte ·',maximum,'Figurenplätze maximal')
}
console.log('Spezielles Verhalten, Doppelabsetzen, vier Flug- und Fahrspuren, 4 Bossvarianten und HQ-Umgehung bestanden')
