// Volle Eingabeläufe mit dem Kampagnenbestand. Die Speicherprobe wiederholt
// die letzten Sekunden mit derselben Eingabefolge und einem frischen Leser.
import assert from 'node:assert/strict'
import {lauf} from '../swiss-lauf.js'
import {step,focus} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {dist,eyes,clear} from '../space.js'
import {spielen} from './swiss-weg.mjs'
import {aufgabe} from '../swiss-einsatz.js'

const dt=1/120,prefix='nassfutter.fehldruck.swissman.v1.'
function speicher(){
 const db=new Map([[prefix+'kapitel','2']])
 const storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 return {spiel:lauf(storage),laden:()=>lauf(storage).weiter()}
}
function laden(s){
 const {spiel,laden}=speicher()
 assert(spiel.schreibe(s),spiel.hinweis()+' '+s.t)
 const neu=laden()
 assert(neu)
 assert.deepEqual(neu.sw.vorrat,s.sw.vorrat)
 assert.deepEqual(neu.sw.doors,s.sw.doors)
 assert.equal(neu.sw.abfahrt,s.sw.abfahrt)
 assert.equal(neu.sw.fluchtweg,s.sw.fluchtweg)
 return neu
}
function weiter(s,eingaben){
 const schon=s.sw.abfahrt
 let flucht=0,uebernahmen=0
 for(const i of eingaben){
  const vorher=s.sw.connected
  step(s,i,dt,e=>{if(e.type==='hint'&&e.text.includes('schwarze Wagen'))flucht++})
  if(s.sw.connected&&!vorher)uebernahmen++
 }
 assert.equal(s.mode,'report')
 assert.equal(flucht,schon==null?1:0)
 if(schon!=null)assert.equal(s.sw.abfahrt,schon)
 assert.equal(uebernahmen,1)
 assert(s.sw.connected&&s.sw.done&&s.sw.fluchtweg>0)
}
function durchgang(stufe,modus){
 const {spiel,laden:fortsetzen}=speicher(),s=spiel.start(2,false,stufe)
 const m=karte(s.op),N=m.nodes,abflug=modus!==1,werkstatt=modus!==0
 const route=m.guides[+!abflug].map(p=>p.name)
 if(modus===2){
  // Am Abgang zur Ankunftsseite wechseln und den südlichen Abschluss benutzen.
  const quer=m.guides[1].map(p=>p.name)
  route.splice(route.indexOf('Abgang')+1,route.length,...quer.slice(quer.indexOf('Zwischenlager')))
 }
 const punkte=[],phasen=new Set([1]),eingaben=[],besucht=new Set()
 let vor,nach,ab,flucht=0,griff=0,fracht
 assert.deepEqual(s.w.slots.map(g=>g.id),['pistol','mp5','sg550'])
 assert.equal(s.w.grenades,2)
 const daten=spielen(s,+!abflug,e=>{
  if(e.type==='swissSave'){
   assert(spiel.schreibe(s),spiel.hinweis())
   punkte.push(fortsetzen().stage)
  }
  if(e.type==='hint'&&e.text.includes('schwarze Wagen'))flucht++
 },{
  leitweg:route,
  zuFuss(q,i){
   if(vor)eingaben.push({...i})
   if(i.use&&focus(q)?.key==='sendung')griff++
  },
  nachTakt(q,i,t){
   const {sw,p}=q
   phasen.add(q.stage)
   if(t%8===0)for(const k of route)if(dist(p,N[k])<.75&&Math.abs(p.y-N[k].y)<.2)besucht.add(k)
   if(!fracht&&sw.fracht)fracht=dist(p,N.Motorenprüfung)<24?'Motorenprüfung':'Frachtannahme'
   if(!vor&&dist(p,N.Fahrzeughalle)<19.5){
    assert.equal(sw.abfahrt,undefined)
    vor=laden(q)
   }
   if(!ab&&sw.abfahrt!=null){
    assert(dist(p,N.Fahrzeughalle)<17.75&&clear(q,eyes(p),{x:206,y:1.57,z:260.18},.2,true))
    ab=[p.x,p.z].map(x=>+x.toFixed(2))
   }
   if(!nach&&sw.fluchtweg>.105)nach={s:laden(q),index:eingaben.length}
   if(modus===2&&besucht.has('Zwischenlager')&&t%30===0){
    const hinweis=aufgabe(q)[2]
    assert(!['Abgang','Fluggastbrücke','Sortierband','Fahrspur','Ankunftshalle'].includes(hinweis),hinweis)
   }
  }
 })
 assert.deepEqual([...phasen],[1,2,3,4,5,6])
 assert.deepEqual(punkte,[2,3,4,5])
 for(const name of route.slice(0,-1))assert(besucht.has(name),'Ausgelassen '+name)
 assert.equal(fracht,werkstatt?'Motorenprüfung':'Frachtannahme')
 assert.equal(flucht,1)
 assert.equal(griff,1)
 assert.equal(s.sw.meldungen.length,daten.alarm)
 for(const r of s.sw.meldungen)assert(s.enemies.some(e=>e.posten===r.quelle),r.quelle)
 console.log('Funkmeldungen',s.sw.meldungen.map(r=>[r.quelle,+r.t.toFixed(2)]))
 assert(ab&&vor&&nach&&s.sw.connected&&s.sw.done)
 assert.equal(s.mode,'report')
 weiter(vor,eingaben)
 weiter(nach.s,eingaben.slice(nach.index))
 const q=spiel.ziel(s),jetzt=spiel.naechste(q)
 assert.equal(jetzt.op,'swiss03')
 assert.equal(fortsetzen().op,'swiss03')
 assert.equal(jetzt.stage,1)
 assert.equal(jetzt.difficulty,stufe)
 assert(!jetzt.sw.connected&&jetzt.sw.abfahrt==null)
 const probe=spiel.start(2,true,stufe)
 assert.equal(probe.stage,1)
 assert(probe.sw.probe&&spiel.schreibe(probe))
 assert.equal(fortsetzen().op,'swiss03')
 console.log(stufe,modus,daten.sekunden,'s',daten.meter,'m',daten.hp,'HP',daten.abschuesse,'Abschüsse',fracht,ab,'→',jetzt.op)
}
function fehlversuch(){
 const {spiel,laden}=speicher(),s=spiel.start(2,false,'normal')
 assert(spiel.schreibe(s))
 // Ohne Deckung im Sichtfeld der Parkwache bleiben.
 for(let t=0;t<120*90&&s.mode==='play';t++)step(s,{fire:t<90,pressed:t===1},dt)
 assert.equal(s.mode,'dead')
 const q=laden()
 assert(q.mode==='play'&&q.stage===1&&q.p.hp===100&&!q.stats.shots&&q.t===0)
 step(q,{z:1},dt)
 assert(q.t>0)
 console.log('Tod nach',s.t.toFixed(2),'s, Fortsetzen auf P3')
}
for(const stufe of process.argv.slice(2).length?process.argv.slice(2):['normal','easy','hard']){
 if(stufe==='normal')fehlversuch()
 for(const modus of stufe==='normal'?[0,1,2]:[0,1])durchgang(stufe,modus)
}
