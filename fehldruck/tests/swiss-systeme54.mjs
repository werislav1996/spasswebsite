// Simulations- und Speicherproben. Die vollständigen Spielläufe verwenden swiss-weg.mjs.
import assert from 'node:assert/strict'
import {pickup} from '../weapons.js'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {stand,vec,eyes} from '../space.js'
import {lesen} from '../swiss-lauf.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {folge54,vorlauf54,zurueckhalten54} from '../swiss-folgen54.js'
import {sperre53} from '../flug53.js'
import {hochanker53,zugschritt53,gueltigerZug53} from '../pendel53.js'
import {einspeisen,sendekontrolle} from '../swiss-bildbeweis.js'
import {etappe,aufgabe} from '../swiss-auftrag.js'
import {trennwaende142} from '../trennwand142.js'
const start=n=>Object.assign(newGame(false,kennung(n)),{difficulty:'normal'})
const laden=s=>{
 const q=lesen(JSON.stringify(s))
 assert(q,s.op+' kann nicht geladen werden, '+s.t+' s')
 return q
}
const still=()=>{}
let holz=0
for(const n of folge){
 const s=start(n),m=karte(s.op),alt=m.auslagen.filter(f=>f.ausgabe<11)
 assert(alt.length)
 const a=trennwaende142(m)
 assert(a.length>0,m.id+' Holz')
 holz+=a.length
 const fach=alt.find(f=>!s.w.slots.some(g=>g?.id===f.waffe))
 s.items[fach.id]=pickup(s.w,s.items[fach.id],s.t)
 const getauscht=s.items[fach.id]?.id
 assert.notEqual(getauscht,fach.waffe)
 s.sw.auslagen=10
 for(const f of m.auslagen)if(f.ausgabe===11)delete s.items[f.id]
 const neu=laden(s)
 assert.equal(neu.sw.auslagen,11)
 assert.equal(neu.items[fach.id]?.id,getauscht)
 for(const f of m.auslagen)if(f.id!==fach.id)assert.equal(neu.items[f.id]?.id,f.waffe)
 assert.deepEqual(laden(neu).items,neu.items)
}
// In 5.3 konnte der erste Wechsel auf Platz 4 das leere Fach beim
// Serialisieren verlieren. Nur genau diesen Bestand reparieren.
{
 const s=start(10),m=karte(s.op),f=m.auslagen.find(x=>x.waffe==='hornisse')
 s.sw.auslagen=10
 assert.equal(pickup(s.w,s.items[f.id]),null)
 delete s.items[f.id]
 assert.equal(laden(s).items[f.id],null)
 delete s.items[m.auslagen.find(x=>x!==f).id]
 assert.equal(lesen(JSON.stringify(s)),null)
}
console.log('13 Wiederaufnahmen, getauschte Fächer und',holz,'schneidbare Objekte')
{
 const s=start(3),v=s.sw.konvoi.find(v=>v.id==='swiss03/vorhut')
 assert(v&&v.sitze.length)
 v.zustand='anfahren';v.strecke=20
 assert.equal(folge54(s),'vorwarnung')
 v.defekt=true
 assert.equal(folge54(s),'')
 const villa=vorlauf54(start(4),'vorwarnung')
 const size=villa.enemies.length
 for(let i=0;i<300;i++)step(villa,{},1/120)
 const r=villa.sw.reserve[0]
 assert.equal(r.quelle,'Vorwarnung aus dem Mittelland')
 assert.equal(villa.enemies.length,size)
 assert.equal(laden(villa).sw.vorlauf54,'vorwarnung')
 assert.equal(folge54(villa),'unerkannt')
 villa.stats.detections=1
 assert.equal(folge54(villa),'')
 const t=start(11)
 for(const v of t.sw.konvoi.filter(v=>['tank','apc','van'].includes(v.kind)).slice(0,2))v.defekt=true
 assert.equal(folge54(t),'nachschub')
 for(const [n,fall] of [[5,'unerkannt'],[12,'nachschub']]){
  const q=laden(vorlauf54(start(n),fall))
  assert(zurueckhalten54(q,q.sw.reserve[0]))
  assert(!zurueckhalten54(q,q.sw.reserve[1]))
  assert(!lesen(JSON.stringify(vorlauf54(q,'vorwarnung'))))
 }
 console.log('Folgewirkungen Mittelland, Meggen und Thun')
}
{
 for(const [n,id] of [[6,'heli'],[10,'ac']]){
  const s=start(n)
  assert(sperre53(s,id))
  s.sw.passed[id]=true
  assert(!sperre53(s,id))
 }
 const s=start(13)
 assert(sperre53(s,'ac')&&!sperre53(s,'spion')&&!sperre53(s,'kiste'))
 s.sw.adlerauge.zug.gesichert=true
 assert(!sperre53(s,'ac'))
}
for(const [n,ort] of [[7,'Alte Strasse'],[9,'Empfang']]){
 const s=start(n),{x,y,z}=karte(s.op).nodes[ort]
 Object.assign(s.p,{x,y,z});s.zug53=2
 assert(stand(s,x,y,z),ort)
 let steigt=false
 for(let j=0;j<32&&!steigt;j++)for(let k=1;k<10&&!steigt;k++){
  const r=hochanker53(s,eyes(s.p),vec(j*Math.PI/16,k*.14),25)
  if(!r)continue
  assert(gueltigerZug53(s,r))
  r.tempo=9
  steigt=zugschritt53(s,r,1/120)&&s.p.y>y
 }
 assert(steigt,ort)
 console.log(ort,y,'m · Gämse')
}
{
 const s=start(8),m=karte(s.op)
 s.sw.phase=5
 for(const [x,z] of [[109,-16],[109,27],[151,-16]]){
  Object.assign(s.p,{x,z,y:0})
  etappe(s)
  assert.equal(aufgabe(s)[3],'swiss08/beleg-Schnittplatz')
 }
}
{
 const s=start(12),m=karte(s.op)
 assert(einspeisen(s,m,still))
 assert.equal(einspeisen(s,m,still),false)
 for(let i=0;i<80&&!s.sw.sendestart;i++){
  s.t++
  sendekontrolle(s,m,still,still,1)
 }
 assert.equal(s.sw.signal,1)
 assert.equal(s.sw.sendeschritt,3)
 console.log('Bern · eine Einspeisung')
}
