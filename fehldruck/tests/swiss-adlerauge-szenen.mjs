// Momentaufnahmen aus beiden echten Eingabeläufen für die separate Bildprüfung.
// Am Wiedereinstieg werden Spielstände mit derselben Prüfung wie im Menü gelesen.
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {lauf,lesen} from '../swiss-lauf.js'
import {spielen} from './swiss-weg.mjs'
import {step} from '../mission.js'
import {pruefeTal} from '../swiss-adlerauge-tal.js'
import {validSwissDienst} from '../swiss-dienst.js'
import {pruefeSwissBestand} from '../save.js'
import {karte} from '../swiss-karte.js'
import {pruefeAdlerauge} from '../swiss-adlerauge.js'
const dir=resolve(process.argv[2]||'tmp/adlerauge/szenen')
mkdirSync(dir,{recursive:true})
const namen=new Set()
function bild(name,s){
 if(namen.has(name))return
 namen.add(name)
 writeFileSync(resolve(dir,name+'.json'),JSON.stringify(s))
}
for(const modus of [0,1]){
 const prefix='nassfutter.fehldruck.swissman.v1.',db=new Map([[prefix+'freigabe.v2',JSON.stringify({version:2,rang:8,ende:false})]])
 const speicher={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)},l=lauf(speicher),cps=[]
 const s=l.start(13,false,'normal')
 const tasten=[],starts=[]
 const daten=spielen(s,modus,(e,s)=>{
  if(e.type==='hostile'&&e.attacker===14&&s.sw.adlerauge.warnschuss)bild('Einschlag',s)
  if(e.type!=='swissSave')return
  const ok=l.schreibe(s)
  console.log('Kontrollpunkt',modus,s.stage,ok,validSwissDienst(s,karte(s.op)),pruefeTal(s),pruefeAdlerauge(s),pruefeSwissBestand(s,()=>true))
  assert(ok)
  const weiter=lauf(speicher).weiter()
  assert.equal(weiter.stage,s.stage)
  starts.push({ab:tasten.length,stand:weiter})
  for(const k of ['adlerauge','konvoi','reserve','vorrat'])assert.deepEqual(weiter.sw[k],JSON.parse(JSON.stringify(s.sw[k])))
  assert.deepEqual(weiter.enemies.map(o=>[o.hp,o.posten,o.board,o.ausstieg]),s.enemies.map(o=>[o.hp,o.posten,o.board,o.ausstieg]))
  const murks=JSON.parse(db.get(prefix+'aktuell'))
  if(s.stage>=3){
   const leer=structuredClone(weiter)
   leer.sw.adlerauge.drohnen.bereitAb=s.t+11
   Object.assign(leer.w.slots[2],{mag:0,reserve:0,stock:{}})
   assert.equal(l.schreibe(leer),false)
   assert.deepEqual(JSON.parse(db.get(prefix+'aktuell')),murks)
  }
  murks.sw.adlerauge.zug.alarm={ort:'Abfahrtssignal',rest:-1,quellen:[]}
  assert.equal(lesen(JSON.stringify(murks)),null)
  cps.push(s.stage)
 },{zuFuss(s,i){tasten.push({...i})},nachTakt(s,i,j){
  const {zug:z,drohnen:d,warnung:w}=s.sw.adlerauge
  if(j===138)bild('Anlieferung',s)
  if(j%5!==0||s.stage<3)return
  if(w?.id===14&&s.t-w.ab>.6)bild('S1',s)
  const r=s.sw.konvoi.find(v=>v.id==='swiss13/R2'),v=s.sw.konvoi.find(v=>v.id==='swiss13/R1')
  if(v.zustand==='unterwegs'&&v.z>-97)bild('R1',s)
  if(z.x>-32&&z.x<-18)bild('Abfahrt',s)
  const e=s.enemies[17]
  if(e.y>15&&e.y<19)bild('S2-Treppe',s)
  if(e.y===21&&e.x>0&&!e.wechsel)bild('S2-Dach',s)
  if(e.umgesetzt&&e.x>6&&e.x<13)bild('S2-Wechsel',s)
  if(r.abbruch&&!r.escaped&&s.t-r.hit>.2)bild('H1-abgefangen',s)
  if(r.ausstieg&&r.ausstieg.u>.45)bild('H1-Landung',s)
  if(s.enemies[31].stellung)bild('S3',s)
  if(z.x>0&&z.x<2)bild('Viadukt',s)
  if(s.sw.konvoi[2].zustand==='unterwegs'&&s.sw.konvoi[2].x<102)bild('H2',s)
  if(z.x>77&&z.x<79)bild('Schlusslicht',s)
  if(z.gesichert&&s.p.x>84)bild('Fahrzeughalle',s)
  if(d.aktiv&&!d.angriff&&d.aktiv.ziel!=null)bild('Predator-'+d.wahl,s)
  if(d.angriff)assert(!lesen(JSON.stringify(s)))
 }})
 assert.deepEqual(cps,[2,3,4,5])
 assert.equal(l.frei(),8)
 // Jeden gesicherten Stand mit derselben folgenden Eingabesequenz bis
 // zum nächsten Speicherereignis oder bis in die Halle weiterspielen.
 for(const [k,{ab,stand}] of starts.entries()){
  const bis=starts[k+1]?.ab??tasten.length,ziel=starts[k+1]?.stand??s
  const phase=stand.stage
  for(let j=ab;j<bis;j++)step(stand,tasten[j],1/120)
  assert.equal(stand.mode,ziel.mode,'Wiederaufnahme '+phase)
  assert.equal(stand.stage,ziel.stage)
  assert.equal(stand.sw.done,ziel.sw.done)
  assert.deepEqual(stand.sw.adlerauge.drohnen.bereitAb,ziel.sw.adlerauge.drohnen.bereitAb)
  assert.deepEqual(stand.sw.adlerauge.zug.personen,ziel.sw.adlerauge.zug.personen)
  assert.equal(stand.sw.adlerauge.warnschuss,ziel.sw.adlerauge.warnschuss)
  assert.equal(stand.sw.adlerauge.zug.gesichert,ziel.sw.adlerauge.zug.gesichert)
  assert.equal(stand.stats.shots,ziel.stats.shots)
  assert.deepEqual(stand.sw.vorrat,ziel.sw.vorrat)
  console.log('Fortgesetzt',modus,phase,stand.stage,stand.mode,bis-ab)
 }
 const bericht=l.ziel(s)
 const gerettet=s.sw.adlerauge.zug.personen.filter(p=>p.status==='gerettet').length
 assert.equal(bericht.gerettet,gerettet)
 assert.equal(l.bericht(13).gerettet,gerettet)
 for(let i=0;i<3;i++){
  const neu=lauf(speicher)
  assert.equal(neu.weiter().op,'swiss08')
  assert.equal(neu.weiter().sw.gerettet,gerettet)
  assert.equal(neu.naechste(bericht).op,'swiss08')
  assert.equal(neu.frei(),9)
  assert(!neu.start(9)&&!neu.fertig())
 }
 const reserve=db.get(prefix+'zuvor')
 db.set(prefix+'aktuell','{')
 assert.equal(lauf(speicher).weiter().op,'swiss13')
 assert.equal(lesen(reserve).stage,5)
 console.log(JSON.stringify(daten))
}
console.log('Bilder',Array.from(namen))
