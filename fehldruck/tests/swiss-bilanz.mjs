// Bilanz der wirklich gelaufenen Route. Keine Direktentnahme, keine Ersatzpatronen.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {newGame,focus} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {fundorte,menge} from '../swiss-versorgung.js'
import {greifbar,patronen} from '../beute.js'
import {spielen} from './swiss-weg.mjs'
const spaet=process.argv.includes('--spaet')
const N=+process.argv[2],modus=+process.argv[3],stufe=process.argv[4],ziel=process.argv[5]
assert(['easy','normal','hard'].includes(stufe)&&[0,1].includes(modus))
const s=newGame(false,'swiss'+String(N).padStart(2,'0'))
s.difficulty=stufe
const funde=fundorte(s),v=s.sw.vorrat,leise=N===4&&modus===1
assert.equal(v.profil,stufe)
const plan=funde.map(f=>({id:f.id,ort:f.raum,typ:f.typ,angebot:menge(s,f)}))
const rest=()=>[s.p.hp,s.p.armor,...s.w.slots.map(g=>g?patronen(g):0)]
const vor=[],punkte=[],nutzen={ammo:0,hp:0,armor:0}
let beute=0,slot=s.w.slot,wechsel=0,tief=s.p.hp,eng=0,schaden=0,alt=s.p.hp+s.p.armor
let naechsteWahl=0,letzterKontakt=-120,reaktion=0
const gesehen=new Set(),angebot=new Map(),erreichbar=new Map()
const lauf=spielen(s,modus,(e,z)=>{
 if(e.type==='salvage'||e.type==='beutewaffe'){
  beute+=e.amount
  if(e.herkunft)erreichbar.set(e.herkunft,angebot.get(e.herkunft)??e.amount)
 }
 if(e.type==='versorgung')nutzen[e.typ]+=e.amount
 if(e.type==='swissSave'){
  const neu=lesen(JSON.stringify(z))
  if(!neu&&ziel)writeFileSync(ziel+'.fehler',JSON.stringify(z))
  assert(neu,'Kontrollpunkt '+N+' / '+stufe+' / '+z.stage)
  assert.equal(neu.difficulty,stufe)
  assert.deepEqual(neu.sw.vorrat,z.sw.vorrat)
  punkte.push([z.stage,...rest()])
 }
},{
 zuFuss(z,i,k){
  if(leise)return
  // Regelmässig die zweite Hauptwaffe führen. Nach einem leeren
  // Magazin bleibt die normale Nachlade- und Ausweichlogik zuständig.
  if(z.t%30>=18&&z.t%30<27&&!z.w.reload&&z.w.slots[1]?.mag){
   if(z.w.slot!==1)i.slot=1
   else delete i.slot
  }
  if(i.fire&&!i.use){
   if(!gesehen.has(z.stage)){
    gesehen.add(z.stage);vor.push([z.stage,...rest()])
   }
   // Nach einer Gefechtspause dauert der erste Abzug 270–500 ms.
   if(k-letzterKontakt>48)reaktion=k+(spaet?90+k%60:32+k%29)
   letzterKontakt=k
   if(k<reaktion)i.fire=i.pressed=false
   else if(spaet?k%119<39:k%457<24)i.dy+=.086
  }
  if(k>=naechsteWahl&&!i.use&&!i.fire&&!i.hold&&!z.pose&&!z.sw.griff){
   naechsteWahl=k+18
   const f=focus(z)
   if(f?.key==='vorrat'&&f.text.includes('+'))i.use=true
  }
 },
 nachTakt(z,i,k){
  const p=z.p
  if(z.w.slot!==slot){wechsel++;slot=z.w.slot}
  if(p.hp+p.armor<alt)schaden+=alt-p.hp-p.armor
  alt=p.hp+p.armor
  tief=Math.min(tief,p.hp)
  if(i.fire&&!z.sw.seat&&!z.w.slots.slice(1).some(g=>g&&(g.mag||g.reserve)))eng++
  if(k%8)return
  for(const e of z.enemies)for(const q of [e.drop,e.sideDrop]){
   const id=q?.gun?.herkunft
   if(!id||q.exchanged)continue
   if(!angebot.has(id))angebot.set(id,patronen(q.gun))
   if(!erreichbar.has(id)&&greifbar(z,q))erreichbar.set(id,angebot.get(id))
  }
 }
})
assert.equal(stufe,s.difficulty)
if(leise)assert.equal(schaden,0)
for(const r of plan){
 Object.assign(r,v.funde[r.id])
 // Geöffnete Packungen in der tatsächlichen Sorte bilanzieren. Bei
 // ungeöffneten zählt die erste Vorschau, abseits des Wegs die Startwaffe.
 if(r.packungen)r.erreicht=r.genommen+r.packungen.reduce((sum,p)=>sum+p.rest,0)
 if(r.erreicht!=null)r.angebot=r.erreicht
}
const sum=q=>[...q.values()].reduce((a,b)=>a+b,0)
const ress={}
for(const typ of ['ammo','hp','armor']){
 const f=plan.filter(o=>o.typ===typ)
 ress[typ]=['angebot','erreicht','genommen'].map(k=>f.reduce((z,o)=>z+(o[k]??0),0))
 assert.equal(ress[typ][2],nutzen[typ])
 assert(f.length)
}
const ergebnis={...lauf,spaet,schaden,tief,wechsel,eng:+(eng/120).toFixed(2),treffer:s.stats.hits,ress,vor,punkte,
  funde:plan,gegner:[sum(angebot),sum(erreichbar),beute],hilfe:v.kontrollpunkte,notreserve:v.notreserve,schluss:rest()}
if(ziel)writeFileSync(ziel,JSON.stringify(ergebnis,null,1)+'\n')
console.log(N,modus,stufe,lauf.sekunden,wechsel,schaden,ress,ergebnis.gegner)
