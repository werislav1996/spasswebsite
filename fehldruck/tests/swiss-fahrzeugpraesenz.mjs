// Ein Kapitel pro Dienstplan. Die Freigabe selbst erfolgt über denselben
// Befehl wie im Spiel. Die realen Auslöser prüft swiss-dienst-wege.mjs.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {spezialKontakt} from '../arsenal-wirkung.js'
import {abfahrt,einschlagWagen,transportTreffer,bereitstellung} from '../swiss-konvoi.js'
import {fuhrparkSperre,vorOrt,wrackKontur} from '../swiss-fuhrpark.js'
import {inDeckung} from '../swiss-fahrzeugrahmen.js'
import {talAbfangen,talKoerper,talSchritt} from '../swiss-adlerauge-tal.js'
import {lesen} from '../swiss-lauf.js'
const still=()=>{}
const start=n=>{
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'))
 s.difficulty='normal'
 return s
}
const koerper=(s,v)=>fuhrparkSperre(s,false).some(b=>b.fahrzeug===v.id&&b.kind==='fahrzeug')
const ort=(s,v,da)=>{
 assert.equal(vorOrt(v),da,v.id+' · Anwesenheit')
 assert.equal(koerper(s,v),da,v.id+' · Hülle')
 if(!da)for(const id of v.sitze)if(s.enemies[id].board)assert(inDeckung(s,s.enemies[id]),v.id+' · Sitz '+id)
}
const geparkt={
 3:['verfolger','kolonne','vorhut','R1','R2'],5:['bildwagen'],10:['panzer1'],11:['gegenpanzer'],12:['R3']
}
let geplant=0,parkend=0
for(let n=1;n<=13;n++){
 const s=start(n),neu=lesen(JSON.stringify(s))
 assert(neu,s.op+' · Laden')
 const vorab=geparkt[n]||[]
 assert.deepEqual(neu.sw.konvoi.filter(vorOrt).map(v=>v.id.slice(8)).sort(),[...vorab].sort(),s.op)
 const spaeter=[]
 for(const v of s.sw.konvoi){
  const da=vorab.includes(v.id.slice(8))
  ort(s,v,da)
  if(da){parkend++;continue}
  geplant++;spaeter.push(v.id.slice(8))
  const hp=v.hp
  assert(!einschlagWagen(s,v.id,900,still,'m82'))
  assert(!transportTreffer(s,v,900,still))
  spezialKontakt(s,{at:v,body:{fahrzeug:v.id}},{load:'emp'},still)
  assert.equal(v.empBis,undefined)
  if(n===13)assert(!talAbfangen(s,v.id))
  assert.equal(v.hp,hp)
  s.t=11
  abfahrt(s,v,still)
  if(v.wartetAufEinsatz){
   ort(s,v,false)
   s.t+=40;bereitstellung(s,v)
  }
  ort(s,v,true)
  const startzeit=v.start
  s.t++
  abfahrt(s,v,still);ort(s,v,true)
  assert.equal(v.start,startzeit)
  assert.equal(s.sw.protokoll.filter(p=>p.id===v.id&&p.aktion==='Abfahrt').length,1)
  v.escaped=true;wrackKontur(s);ort(s,v,false)
 }
 console.log(s.op,'· vor Ort',vorab.join(',')||'–','· später',spaeter.join(',')||'–')
}
assert(geplant>30&&parkend>=8)
{
 const s=start(13),q=s.sw.adlerauge.zug
 assert.deepEqual(talKoerper(s).map(o=>o.id),['wagen1','wagen2'])
 s.sw.phase=s.sw.reached=s.stage=3
 for(const e of s.enemies)e.disarmed=true
 const helis=s.sw.konvoi.filter(v=>v.kind==='heli'),flug=new Map()
 while(s.t<270&&!q.gesichert){
  s.t+=.05;talSchritt(s,.05,still)
  s.sw.phase=s.stage=s.sw.reached
  for(const v of s.sw.konvoi){
   const da=!v.escaped&&v.zustand!=='bereit'
   ort(s,v,da)
   const teile=talKoerper(s).filter(o=>o.id===v.id)
   assert.equal(teile.length,Number(da))
   if(!da)continue
   if(v.kind==='apc'&&!v.abbruch&&v.strecke>24){
    assert(talAbfangen(s,v.id));assert.equal(v.zustand,'Wrack');ort(s,v,true)
   }
   if(v.kind!=='heli')continue
   if(!flug.has(v.id)){
    assert(v.x>130&&v.y>35&&teile[0].aktiv,v.id)
    flug.set(v.id,{von:s.t,x:q.x})
   }
   if(v.strecke>54&&!v.abbruch){
    assert(talAbfangen(s,v.id));ort(s,v,true)
    assert.equal(v.zustand,'abdrehen')
    assert(!talKoerper(s).find(o=>o.id===v.id).aktiv)
    assert(!talAbfangen(s,v.id))
    flug.get(v.id).ab=s.t
   }
  }
 }
 assert(q.gesichert)
 for(const v of helis){
  assert(v.escaped&&flug.get(v.id).ab>flug.get(v.id).von+2)
  ort(s,v,false)
 }
 assert(flug.get('swiss13/R2').x<0&&flug.get('swiss13/heliAngriff').x>=21)
 assert.equal(s.sw.protokoll.filter(p=>p.aktion==='Abfahrt').length,5)
 assert.deepEqual(talKoerper(start(13)).map(o=>o.id),['wagen1','wagen2'])
 console.log('Helikopter bei Anflug und Abzug',Object.fromEntries(flug))
}
console.log(geplant,'geplante und',parkend,'geparkte Fahrzeuge in allen 13 Kapiteln')
