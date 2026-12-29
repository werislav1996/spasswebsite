// node fehldruck/tests/werkhof-aufstieg.mjs
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {dist,stand} from '../space.js'
import {werkhofStart,starten,hofSchritt,hofAuftrag} from '../werkhof.js'
import {plan,richtungen} from '../werkhof-wellen.js'
import {wellenziel} from '../werkhof-erfolg.js'
import {routen} from '../werkhof-wege81.js'
import {aggregat,hqEtagen,hqHoehe} from '../werkhof-plan.js'
import {wagenTreffer} from '../werkhof-fahrzeuge.js'

const takte=[30,60,120],still=()=>{}
function start(n,stufe='normal'){
 const s=werkhofStart(newGame(),31,{stufe}),h=s.hof
 h.welle=n;h.plan=plan(h.seed,n);wellenziel(h)
 return s
}

// Einzelne Sicherung über den regulären Einstieg schicken. Der Spieler
// bleibt ausser Sicht, sodass die Wache am letzten Podest übernehmen muss.
function aufstieg(front,weg,hz){
 const s=start(10),h=s.hof,dt=1/hz,fall=front+' / '+weg+' · '+hz+' Hz'
 Object.assign(s.p,{x:110,y:0,z:90})
 assert(starten(s))
 h.nach.push({id:'watch',front,weg,platz:0,sabotage:false,ab:0})
 hofSchritt(s,dt,still)
 const [e]=s.enemies,etagen=new Set()
 assert.deepEqual([e.typ,e.front,e.weg,e.auftrag,e.dach],['watch',front,weg,false,false],fall)
 let uebernommen=false
 for(let i=0;i<94*hz&&h.hp===1000;i++){
  s.t+=dt;h.zeit=s.t
  hofAuftrag(s,e,dt,still)
  assert(!e.fest&&!e.escaped&&!e.ersetzt&&!e.dach&&e.weg===weg,fall+' · Umleitung oder Stillstand')
  if(e.haus)for(const y of hqEtagen)if(Math.abs(y-e.y)<1e-6)etagen.add(y)
  if(e.auftrag&&!uebernommen){
   assert(e.haus&&e.etappe===e.haus.route.length,fall+' · zu frühe Übergabe')
   assert.deepEqual([...etagen],hqEtagen,fall)
   assert(Math.abs(e.y-hqHoehe)<1e-6&&dist(e,aggregat)<2.5,fall)
   uebernommen=true
  }
 }
 assert(uebernommen,fall+' · Sicherung übernimmt nicht')
 assert.equal(h.hp,915,fall+' · keine Sabotage')
 assert.equal(h.drohung,e.z>8?'Westtreppe':'Osttreppe',fall)
 return h.drohung
}
for(const hz of takte){
 const treppen=richtungen.flatMap(front=>routen[front].map((_,weg)=>aufstieg(front,weg,hz)))
 assert.equal(treppen.length,16)
 assert.deepEqual(new Set(treppen),new Set(['Westtreppe','Osttreppe']))
}

// Abzweig aus der laufenden Welle. Ein zerstörter Transportheli gibt das
// Seil frei. Der Sturz aus voller Höhe muss weiterhin Schaden verursachen.
function heliverlust(s,id,dt){
 const e=s.enemies[id],v=s.hof.wagen.find(q=>q.id===e.hang83.heli)
 const oben=e.y,stuerze=[]
 assert(v?.hp>0&&oben>7)
 wagenTreffer(s,v.id,9000,'rocket',v,still)
 assert.equal(v.hp,0)
 let hitze=false
 const emit=q=>{
  if(q.target!==id)return
  if(q.type==='blood'&&q.id==='flamer'&&e.y>0)hitze=true
  if(q.type==='kill')stuerze.push(q)
 }
 step(s,{},dt,emit)
 assert(!e.hang83&&e.hp>0)
 step(s,{},dt,emit)
 assert(e.vy<0&&e.y<oben&&e.y>0)
 // Das brennende Wrack trifft den Abseiler kurz vor dem Aufprall.
 // Dieser Treffer darf die Höhe des freien Falls nicht zurücksetzen.
 for(let i=0;i<2/dt&&e.hp;i++){
  step(s,{},dt,emit)
  assert(Number.isFinite(e.push??0),'Ungültiger Impuls beim Sturz')
  assert.equal(e.fallFrom,oben)
 }
 assert(hitze,'Nachbrand vor dem Aufprall fehlt')
 assert.equal(e.hp,0)
 assert.equal(e.y,0)
 assert.deepEqual(stuerze.map(q=>q.id),['fall'])
}

// Mitten im Anflug prüft step() erst die KI, dann Seil und Fallschirm.
// Bis zum ersten Weitermarsch nach der letzten Landung laufen lassen.
function luftlandung(n,stufe,hz){
 const s=start(n,stufe),h=s.hof,dt=1/hz,fall=n+' · '+stufe+' · '+hz+' Hz'
 const erwartet=n===20?['fallschirm Ost','abseiler West']:['fallschirm West','fallschirm Süd']
 const gruppe=new Map()
 const emit=q=>{assert.notEqual(q.type,'kill',fall+' · Abschuss ohne Gegenwehr')}
 for(let i=0;i<18*hz;i++){
  step(s,{guide:i===0},dt,emit)
  assert(s.mode==='play'&&h.phase==='welle',fall)
  for(const e of s.enemies){
   if(e.typ!=='fallschirm'&&e.typ!=='abseiler')continue
   let a=gruppe.get(e)
   if(!a){
    const seil=e.typ==='abseiler'
    assert(e.hang83&&e.hang83.seil===seil,fall)
    assert(seil?e.y>7&&e.y<8:e.y===30,fall)
    a={x:e.x,z:e.z,y:e.y,hp:e.hp}
    gruppe.set(e,a)
    if(seil&&hz===60&&stufe==='normal')heliverlust(structuredClone(s),e.id,dt)
   }
   assert(e.hp===a.hp&&e.hp>0&&!e.abgerechnet&&!e.escaped&&!e.ersetzt,fall+' · '+e.typ)
   if(a.gelandet)continue
   assert(e.y>=0&&e.y<=a.y&&!e.vy,fall+' · unkontrollierter Fall')
   a.y=e.y
   if(!e.hang83){
    assert(e.y===0&&dist(e,a)<.001&&stand(s,e.x,e.y,e.z),fall+' · Landepunkt')
    a.gelandet=s.t
   }
  }
  if(gruppe.size===erwartet.length&&[...gruppe.values()].every(a=>s.t-a.gelandet>.6))break
 }
 assert.deepEqual([...gruppe.keys()].map(e=>e.typ+' '+e.front),erwartet,fall)
 for(const [e,a] of gruppe){
  assert(a.gelandet&&!e.hang83&&dist(e,a)>.25,fall+' · Weitermarsch '+e.typ)
 }
 assert.deepEqual([s.stats.kills,s.stats.ko,h.geld,h.verdient,h.aufgabe.wert],[0,0,1000,0,0],fall)
 assert.deepEqual(h.konto.summen,{},fall)
 assert.deepEqual(h.statistik.waffen,{},fall)
}
for(const n of [20,22])for(const stufe of ['easy','normal','hard'])for(const hz of takte)luftlandung(n,stufe,hz)
console.log('Werkhof · 16 HQ-Wege, Übernahme der Sabotage, Wellen 20 und 22 auf allen Stufen bei 30/60/120 Hz und Heliverlust geprüft')
