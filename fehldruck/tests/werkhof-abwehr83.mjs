// Werkhof 8.3c/d · Modulwirkung, Kartenbau, Ego-Steuerung und Migration.
import assert from 'node:assert/strict'
import {posten87} from '../werkhof-posten87.js'
import {posten86} from '../werkhof-posten86.js'
import {posten85} from '../werkhof-posten85.js'
import {posten84} from '../werkhof-posten84.js'
import {newGame,step} from '../mission.js'
import {werkhofStart,starten,hofSchritt,hofAuftrag} from '../werkhof.js'
import {hqStufe,stufen83,platzLimit,module82,bauen,bauplan,gueltigeBasis,preisAlle,verschiebeAlt} from '../werkhof-basis82.js'
import {bauFokus83,bauHinweis83,startEgo83} from '../werkhof-ego83.js'
import {gültigeVersorgung} from '../werkhof-schutz.js'
import {bedarfKaufen} from '../werkhof-bedarf.js'
import {sichern,fortsetzen,auspacken} from '../werkhof-stand.js'
import {buche} from '../werkhof-kasse.js'
import {wetterlage} from '../werkhof-wetter82.js'
import {fahrzeug} from '../werkhof-fahrzeuge.js'
import {reserveOf} from '../munition.js'
import {current} from '../weapons.js'
import {clear,move} from '../space.js'

const still=()=>{}
const nord={x:0,y:0,z:-5}
const dt=1/120
const speicher=new Map()
globalThis.localStorage={getItem:k=>speicher.get(k)??null,setItem:(k,v)=>speicher.set(k,v)}
function neu(){
 const s=werkhofStart(newGame(),31)
 buche(s.hof,50000,'Prüfgeld','welle')
 return s
}
function stufe(s,n){
 const h=s.hof
 h.shop='schrank'
 while(hqStufe(h)<n){
  h.zeit++
  assert(bedarfKaufen(s,'ausbau','stufe'))
  assert.equal(h.hp,h.maxHp)
  assert.equal(h.maxHp,stufen83[hqStufe(h)-1].hp)
  assert.equal(platzLimit(h),10+2*hqStufe(h))
 }
 h.shop=null
}
function abwehr(art,ausfall=false,position=nord){
 const s=neu(),h=s.hof
 s.mode='paused'
 assert(bauen(s,art,position),art+' · '+bauplan(s,art,position).sperre)
 s.mode='play'
 if(ausfall)h.plan.spezial='Blackout'
 assert(starten(s));hofSchritt(s,dt,still)
 const e=s.enemies[0],b=h.versorgung.bauten[0]
 Object.assign(e,{x:0,y:0,z:-13,walk:1})
 h.naechste=Infinity
 return {s,h,b,e}
}
function tick(s,n=1){
 const events=[],emit=e=>events.push(e)
 for(let i=0;i<n;i++){
  s.hof.zeit+=dt;s.t+=dt
  hofSchritt(s,dt,emit)
  if(i%24===0)assert(gültigeVersorgung(s.hof.versorgung,s.hof.maxHp))
 }
 return events
}
function ton(events,name){assert(events.some(e=>e.type==='sound'&&e.name===name),'Sound '+name)}

// Kauf über die Teilzahlung aus 8.2 und das komplette Paket sind gleichwertig.
{
 const s=neu(),h=s.hof
 h.shop='schrank'
 assert(bedarfKaufen(s,'ausbau','ausbau'))
 assert.equal(h.maxHp,1150)
 assert.equal(hqStufe(h),1)
 const g=h.geld
 stufe(s,5)
 assert.equal(g-h.geld,500+1650+2450+3600)
 assert.equal(h.maxHp,3000)
 assert.equal(platzLimit(h),20)
 h.shop='schrank';h.zeit++
 assert(!bedarfKaufen(s,'ausbau','stufe'))
 assert(!bedarfKaufen(s,'ausbau','ausbau'))
 h.shop=null
 assert(starten(s))
 h.lauf=h.plan.menge;hofSchritt(s,dt,still)
 s.mode='paused'
 const namen=Object.keys(module82).filter(art=>!module82[art].dach&&!(module82[art].ab>=16)&&!Object.hasOwn(posten87,art)&&!Object.hasOwn(posten84,art)&&!Object.hasOwn(posten85,art)&&!Object.hasOwn(posten86,art))
 assert.equal(namen.length,14)
 const v=h.versorgung
 for(const [k,art] of [...namen,'wache','wache','wache','wache','flak','granat'].entries()){
  // Ausfall in einer Pause. Auch das Kommandozentrum darf einen
  // Ersatzgenerator kaufen, solange die Zentrale beschädigt ist.
  if(art==='generator')h.netzDefekt84=true
  const p={x:-8+k%5*4,y:0,z:-16+Math.floor(k/5)*4}
  if(bauplan(s,art,p).sperre){
   p.x=-19
   while(p.x<20&&bauplan(s,art,p).sperre)p.x++
  }
  assert(bauen(s,art,p),art+' '+JSON.stringify(p)+' '+bauplan(s,art,p).sperre)
 }
 delete h.netzDefekt84
 assert.equal(v.bauten.length,20)
 assert(!bauen(s,'melder',{...nord,x:15}))
 assert(!gueltigeBasis(v,2200))
 assert(gueltigeBasis(v,3000))
 assert.equal(sichern(s),'gespeichert')
 const q=fortsetzen()
 assert.equal(q.hof.maxHp,3000)
 assert.equal(q.hof.deckung83.length,2)
 assert.deepEqual(q.hof.versorgung,v)
 // 90 Sekunden bei voller Bestückung. Eine künstliche Störung läuft
 // während der Welle aus. Alle Zeit- und Restwerte bleiben speicherbar.
 s.mode='play'
 assert(starten(s))
 h.plan.spezial='Stromausfall'
 const kamera=v.bauten.find(b=>b.art==='kamera')
 kamera.ausBis83=h.zeit+8
 hofSchritt(s,dt,still)
 h.lauf=h.plan.menge
 const e=s.enemies[0]
 for(let i=0;i<90*30;i++){
  s.t+=1/30;h.zeit+=1/30
  if(i===90)assert(kamera.ausBis83>h.zeit)
  if(i===360)assert(kamera.ausBis83<h.zeit)
  hofSchritt(s,1/30,still)
  if(i%30===0)assert(gültigeVersorgung(JSON.parse(JSON.stringify(v)),h.maxHp))
 }
 e.hp=0
 hofSchritt(s,1/30,still)
 assert.equal(h.phase,'pause')
 assert.equal(sichern(s),'gespeichert')
 assert.deepEqual(fortsetzen().hof.versorgung,v)
 const stand=JSON.parse(speicher.get('nassfutter.fehldruck.werkhof.stand.v1'))
 const bestand=stand.hof.versorgung.bauten
 bestand[1].grundwinkel=9
 assert(!auspacken(JSON.stringify(stand)))
}
// Posten direkt an der ehemals freien Stelle eines neuen Schranks oder
// einer Treppe der Unterquerung erhalten ihre Ladung und ihre Etage.
for(const [x,y,z,art] of [[-5,4.26,5,'sensor'],[6,4.26,4,'draht'],[26,0,-18,'wache']]){
 const p={x,y,z,art,yaw:0,pitch:0,rest:4,zeit:0}
 const v={bauten:[p]}
 assert(!gueltigeBasis(v));verschiebeAlt(v)
 assert(gueltigeBasis(v))
 assert.equal(p.rest,4);assert.equal(p.y,y)
 assert(Math.hypot(p.x-x,p.z-z)<5)
}
// Umzug, Drehung und Wiederverkauf erhalten Zustand und Buchhaltung.
{
 const s=neu(),h=s.hof
 s.mode='paused'
 assert(!bauen(s,'wache',{...nord,yaw:NaN}))
 assert(bauen(s,'wache',nord))
 const b=h.versorgung.bauten[0]
 b.rest=18
 assert(bauen(s,'drehen',nord))
 assert.equal(b.grundwinkel,Math.PI/2)
 assert(!bauen(s,'versetzen',{x:0,z:1,y:0},nord))
 assert(bauen(s,'versetzen',{...nord,z:-11},nord))
 assert.equal(b.z,-11)
 assert.equal(b.rest,18)
 const vor=h.geld
 assert(bauen(s,'verkauf',{...nord,z:-11}))
 assert.equal(h.geld-vor,160)
 assert(!bauen(s,'verkauf',{...nord,z:-11}))
 assert.equal(h.konto.summen.verkauf,160)
 assert(!h.versorgung.bauten.length)
}
// Karte und Egoansicht buchen genau einmal. Nach dem Setzen muss
// der Spieler den Abzug loslassen, bevor seine eigene Waffe wieder feuert.
{
 const s=neu(),h=s.hof
 Object.assign(s.p,{x:0,y:0,z:-4,yaw:0,pitch:-.4,ground:true})
 s.mode='paused'
 assert(startEgo83(s,'mg'))
 s.mode='play'
 step(s,{reload:true},dt)
 assert.equal(h.ego83.yaw,Math.PI/2)
 assert.match(bauHinweis83(s),/Schweres MG/)
 assert(!h.ego83.sperre,h.ego83.sperre)
 const geld=h.geld
 step(s,{pressed:true,fire:true},dt)
 assert(!h.ego83&&h.sperre)
 assert.equal(geld-h.geld,1200)
 step(s,{fire:true},dt);step(s,{},dt)
 assert.equal(s.stats.shots,0)
}
{
 const {s,h,e,b}=abwehr('mg')
 Object.assign(s.p,{x:0,y:0,z:-4,ground:true})
 assert.match(bauFokus83(s).text,/M2 bedienen/)
 step(s,{use:true},dt)
 assert.equal(h.mg83,b)
 const events=[]
 step(s,{fire:true,pressed:true},dt,e=>events.push(e))
 assert.equal(b.rest,149)
 assert.equal(e.hp,0)
 assert(gültigeVersorgung(h.versorgung,h.maxHp))
 ton(events,'hofMG')
 step(s,{use:true},dt);assert(!h.mg83)
}
for(const art of ['stahl','sack']){
 const {s,e,b,h}=abwehr(art)
 assert(!clear(s,{x:0,y:.77,z:-7},{x:0,y:.77,z:-3}))
 assert.equal(clear(s,{x:0,y:1.43,z:-7},{x:0,y:1.43,z:-3}),art==='sack')
 Object.assign(s.p,{x:0,y:0,z:-3})
 move(s,s.p,0,-3)
 assert(s.p.z> -5)
 Object.assign(e,{x:0,y:0,z:-5.66,typ:'pionier'})
 for(let i=0;i<27&&b.rest;i++){
  assert(hofAuftrag(s,e,.1,still))
  assert(gültigeVersorgung(h.versorgung,h.maxHp))
 }
 assert.equal(b.rest,0)
 assert.equal(h.deckung83.length,0)
 assert(clear(s,{x:0,y:.77,z:-7},{x:0,y:.77,z:-3}))
}
{
 const {s,h,b,e}=abwehr('kamera')
 e.x=2
 tick(s,35)
 assert(e.markiert83>h.zeit)
 assert(b.yaw>0)
 e.z=0;const rest=b.rest
 tick(s,150)
 assert.equal(b.rest,rest)
}
{
 const {s,h,b,e}=abwehr('melder')
 const ev=tick(s,35)
 assert(e.markiert83>h.zeit);ton(ev,'hofRadar')
 assert.equal(b.rest,39)
}
{
 const {s,h,b,e}=abwehr('licht')
 tick(s,35);assert.equal(b.rest,75)
 h.zeit=300
 tick(s,35)
 assert.equal(b.rest,74)
 assert(e.stun>s.t&&e.markiert83>h.zeit)
}
{
 const {s,h,b}=abwehr('generator',true)
 assert(h.strom83&&!wetterlage(h).ausfall)
 tick(s,35)
 assert(b.rest<150)
 assert(gültigeVersorgung(h.versorgung,h.maxHp))
 b.ausBis83=h.zeit+8
 tick(s);assert(!h.strom83&&wetterlage(h).ausfall)
 b.ausBis83=0
 ton(tick(s),'hofGenerator')
 h.maxHp=3000;b.rest=0
 tick(s)
 assert(h.strom83&&!wetterlage(h).ausfall)
}
{
 const {s,h,b,e}=abwehr('wache',true)
 tick(s,60)
 assert.equal(b.rest,36)
 h.maxHp=3000
 tick(s,60)
 assert(b.rest<36&&e.markiert83>h.zeit)
}
for(const art of ['munition','sani']){
 const {s,b}=abwehr(art)
 Object.assign(s.p,{x:0,y:0,z:-4,hp:83})
 const alt=reserveOf(current(s.w))
 const ev=tick(s,35)
 if(art==='sani'){
  assert.equal(s.p.hp,93)
  assert.equal(b.rest,90)
  ton(ev,'hofSanitaet')
 }else{
  assert(reserveOf(current(s.w))>alt)
  assert.equal(b.rest,5)
 }
}
{
 const {s,h,b,e}=abwehr('granat')
 const ev=tick(s,35)
 ton(ev,'hofGranate')
 assert.equal(h.granaten83.length,1)
 assert.equal(b.rest,11)
 assert(e.hp>0)
 ton(tick(s,30),'explode')
 assert.equal(e.hp,0)
}
{
 const {s,b,h}=abwehr('flak',false,{x:-10,y:12.26,z:-1})
 const v=fahrzeug('heli',10)
 Object.assign(v,{x:-20,y:19,z:-16})
 h.wagen.push(v)
 const ev=tick(s,35)
 ton(ev,'hofFlak')
 assert(b.rest<40&&v.hp<v.maxHP)
}
{
 const s=neu(),h=s.hof,v=h.versorgung
 s.mode='paused'
 assert(!bauen(s,'wache',{...nord,yaw:NaN}))
 assert(bauen(s,'wache',nord))
 assert(bauen(s,'stahl',{...nord,x:5}))
 v.bauten.forEach(b=>b.rest=0)
 Object.assign(v.posten.Nord,{geschütz:true,schuss:0})
 const vor=h.geld,preis=preisAlle(v)
 s.mode='play';h.shop='schrank'
 assert(bedarfKaufen(s,'abwehr','alle'))
 assert.equal(v.posten.Nord.schuss,60)
 assert.equal(v.bauten[1].rest,180)
 assert.equal(v.bauten[0].rest,36)
 assert.equal(vor-h.geld,preis)
}
console.log('Werkhof 8.3 · 5 Stufen, 14 Postenarten, 20 Plätze, Versorgung, Notstrom, Ego-Bau und M2 bestanden')
