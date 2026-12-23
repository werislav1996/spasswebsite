// Gleiches Inventar wie im Dialog. Geladen wird immer über den
// produktiven Validator der jeweiligen Kampagne.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {folge,kennung,nachfolger} from '../swiss-reihenfolge.js'
import {lesen} from '../swiss-lauf.js'
import {fresh} from '../progress.js'
import {restore} from '../save.js'
import {aufgabe} from '../swiss-auftrag.js'
import {allEditions} from '../extras.js'
import {bestaetigen,ausgabeplan,sortiment,uebergang,vorschlag} from '../startauswahl.js'
import {makeGun,select,updateWeapons} from '../weapons.js'
import {canPair} from '../ausruestung.js'
import {patronen} from '../beute.js'
const alt=process.argv[2]&&await import(pathToFileURL(resolve(process.argv[2],'progress.js')))
const lesenNeu=s=>s.sw?lesen(JSON.stringify(s)):restore(JSON.stringify(s),s.op)
const ids=w=>w.slots.map(g=>g?.id)
let z=0,paare=0,wechsel=0
for(const id of [...folge.map(kennung),...Object.keys(allEditions)]){
 const s=fresh(id),vor=JSON.stringify(s),wahl=vorschlag(s)
 assert.equal(new Set(wahl).size,3)
 assert(!ausgabeplan(s,['pistol','akm','akm']))
 assert(!ausgabeplan(s,['pistol','rocket','mp5']))
 for(let j=0;j<=2;j++)for(const k of sortiment(s,j)){
  const modelle=[...wahl];modelle[j]=k
  if(new Set(modelle).size!==3)continue
  const w=ausgabeplan(s,modelle)
  assert(w,id+' '+modelle)
  assert.deepEqual(ids(w),modelle)
  assert(patronen(w.slots[j])>0,id+' '+k+' Munition')
  if(canPair(k)){
   const mit=ausgabeplan(s,modelle,{[j]:true})
   assert(mit?.slots[j].akimbo,id+' '+k+' Paar')
   assert.equal(patronen(mit.slots[j]),patronen(w.slots[j]))
   paare++
  }
  z++
 }
 assert.equal(JSON.stringify(s),vor,id+' Abbruch')
 const auswahl=id==='swiss13'?['compact','sg550','m82']:['compact','akm','pump']
 assert(bestaetigen(s,auswahl,[true]))
 const q=lesenNeu(s)
 assert(q,id+' Kontrolle nach Bestätigung')
 assert.deepEqual(q.w.slots,s.w.slots)
 assert.deepEqual(ids(q.w),auswahl)
 if(id==='swiss13')assert.equal(q.w.slots[2].optic,'scope')
 if(!s.sw)continue
 if(alt){
  const v=alt.fresh(id),m=lesenNeu(v)
  assert(m,id+' V4')
  assert.deepEqual(m.w.slots,v.w.slots)
  assert.deepEqual(aufgabe(lesenNeu(m)),aufgabe(m))
 }
 const n=nachfolger(s.sw.n)
 if(n){
  const start=uebergang(fresh(kennung(n)),q),weiter=lesenNeu(start)
  assert(weiter?.sw.auswahlOffen,id+' Übergang')
  const neu=vorschlag(weiter)
  if(n!==13&&id!=='swiss13')assert.deepEqual(neu,auswahl)
  assert(bestaetigen(weiter,neu)&&!weiter.sw.auswahlOffen)
  assert.deepEqual(ids(lesenNeu(weiter).w),neu)
  assert(lesenNeu(weiter).w.slots[0].akimbo)
  start.sw.paarwahl[2]=true
  assert(!lesenNeu(start))
  start.sw.paarwahl[2]=false
  start.sw.mitgebracht=['pistol','sg550','sg550']
  assert(!lesenNeu(start))
 }
}
const zürich=fresh('swiss01')
assert(bestaetigen(zürich,['eagle','mp5','sg550'],[false,true]))
const kloten=lesenNeu(uebergang(fresh('swiss02'),zürich))
const getauscht=['eagle','akm','mp5']
assert(ausgabeplan(kloten,getauscht).slots[2].akimbo)
assert(!ausgabeplan(kloten,getauscht,{2:false}).slots[2].akimbo)
assert(bestaetigen(kloten,getauscht)&&lesenNeu(kloten).w.slots[2].akimbo)
const quelle=fresh('swiss05')
quelle.w.slots[1]=makeGun('rocket')
const wahl=uebergang(fresh('swiss06'),quelle)
assert.equal(vorschlag(wahl)[1],'rocket')
assert(!sortiment(fresh('swiss06'),1).includes('rocket'))
assert(bestaetigen(wahl,vorschlag(wahl)))
assert.equal(lesenNeu(wahl).w.slots[1].id,'rocket')
console.log('Start',z,'davon paarfähig',paare,'24 Missionen, 12 Übergänge, V4',alt?13:0)

for(const id of ['compact','mp5','akm','m82'])for(const langsamer of [1,.35])for(const grund of ['ganz','abbruch','laden','wechsel','fahrt']){
 const s=fresh('swiss05'),w=s.w,ablauf=[]
 w.slot=0;w.slots[1]=makeGun(id)
 select(w,1,0)
 const zeiten=[w.outgoing.lower,w.draw,w.ready],dt=langsamer/120
 for(let j=1;j*dt<1.34;j++){
  s.t=j*dt
  const input={}
  if(j===4){
   if(grund==='abbruch')input.cancel=true
   if(grund==='laden')input.reload=true
   if(grund==='wechsel')select(w,2,s.t)
   if(grund==='fahrt')s.sw.seat='heli'
  }
  updateWeapons(s,input,dt,e=>{
   if(e.type==='mechanic'&&['senken','switch','anlegen'].includes(e.action)){
    assert(Math.abs(e.time-s.t)<=dt+.00001)
    ablauf.push(e)
   }
  })
 }
 if(grund==='ganz'){
  assert.deepEqual(ablauf.map(e=>e.action),['senken','switch','anlegen'])
  assert.deepEqual(ablauf.map(e=>e.time),zeiten)
  assert.deepEqual(ablauf.map(e=>e.id),['pistol',id,id])
 }else if(grund==='wechsel'){
  assert.deepEqual(ablauf.map(e=>e.id),['pistol','sg550','sg550'])
 }else assert.deepEqual(ablauf.map(e=>e.action),['senken'])
 wechsel++
}
console.log(wechsel,'Zeit- und Abbruchproben OK')
