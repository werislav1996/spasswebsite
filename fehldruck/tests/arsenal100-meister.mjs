import {alle142} from './arsenal142-liste.mjs'
import assert from 'node:assert/strict'
import {modelleAb64} from '../arsenal100-profile.js'
import {canPair,config} from '../ausruestung.js'
import {GUNS,makeGun,commitConfig} from '../weapons.js'

const key='nassfutter.fehldruck.laufbahn.v1',alt={hits:12,kills:7,heads:5,shots:18}
const daten=new Map([[key,JSON.stringify({
 guns:{pistol:alt,dual:{...alt,kills:8}},chosen:['visier'],totals:{ticks:900}
})]])
const storage={
 get length(){return daten.size},key:i=>Array.from(daten.keys())[i],
 getItem:k=>daten.get(k),setItem:(k,v)=>daten.set(k,v)
}
Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true})
const {book,tests,mastered,masters,fortschritt,recordEvent,flushBook,unlock}=await import('../bilanz.js')
const {snapshot,replaceBackup}=await import('../sicherung.js')
assert.deepEqual(new Set(Object.keys(tests)),new Set([...alle142,'dual']))
assert.deepEqual(new Set(modelleAb64),new Set(alle142.slice(63)))
assert.deepEqual(new Set(Object.keys(tests)),new Set(Object.keys(GUNS)))
assert.equal(masters(book).length,2)
assert.deepEqual(book.guns.pistol,alt)
assert.equal(book.totals.ticks,900)
assert.deepEqual(book.chosen,['visier'])
const s={}
const einzeln={shockwave:'kills',vp9:'heads',rhino:'kills',p210:'heads',ppsh:'hits',thompson:'kills',mp40:'hits',
 cop357:'hits',lemat:'kills',gyrojet:'hits',calico:'hits',chronos:'hits',rsh12:'hits',judge:'kills',alien:'heads',axe:'kills',af2011:'hits'}
for(const id of modelleAb64){
 const [feld,ziel]=tests[id],vorher=unlock(book)
 // Neuere Paare werden nach der vorgesehenen Einzelleistung gewertet.
 if(einzeln[id]){
  assert(canPair(id),id)
  assert.equal(feld,einzeln[id],id)
 }else assert.equal(feld==='paar',canPair(id),id)
 assert.equal(fortschritt(book,id),0)
 const event={type:feld==='hits'?'blood':'kill',head:feld==='heads',id}
 for(const ort of ['hof','practice','duel'])recordEvent({[ort]:true},event)
 assert.equal(book.guns[id].kills+book.guns[id].hits,0)
 if(feld==='paar'){
  recordEvent(s,{...event,hand:'L'})
  recordEvent(s,{...event,hand:'L',akimbo:true,ko:true})
  for(let i=0;i<ziel;i++)recordEvent(s,{...event,hand:'R',akimbo:true})
  assert.equal(fortschritt(book,id),0,id)
  assert(flushBook())
  const neu=await import('../bilanz.js?seite='+id)
  assert.equal(neu.book.guns[id].rechts,ziel)
  assert.equal(neu.book.guns[id].links,0)
  Object.assign(event,{hand:'L',akimbo:true})
 }
 for(let i=1;i<ziel;i++)assert.equal(recordEvent(s,event),undefined)
 assert(!mastered(book,id))
 assert.equal(fortschritt(book,id),ziel-1)
 assert(recordEvent(s,event).includes(GUNS[id].name))
 assert(mastered(book,id))
 assert.equal(recordEvent(s,event),undefined)
 assert.equal(unlock(book),vorher+1)
}
assert.equal(masters(book).length,2+modelleAb64.length)
assert(flushBook())
const datei=snapshot(storage)
daten.clear()
replaceBackup(storage,datei)
const neu=await import('../bilanz.js?archiv')
assert.deepEqual(neu.book,book)
assert.deepEqual(neu.masters(neu.book),masters(book))
// Zwei echte Schussereignisse im Hochhaus. Erst nach dem ersten Schuss
// tritt das zweite Ziel vor, damit kein einzelner Schrotfächer beide trifft.
const {newGame,step}=await import('../mission.js')
for(const id of ['w1887','hs10']){
 const a=newGame(false,'tower'),g=makeGun(id),stat=book.guns[id],vor={...stat}
 a.t=a.uiTime=9;a.p.pitch=-.064
 a.w.slots=[makeGun('pistol'),g,makeGun('pump')];a.w.slot=1
 for(const e of a.enemies)e.stun=22
 Object.assign(a.enemies[0],{x:29,z:39,hp:15})
 Object.assign(a.enemies[1],{x:34,z:35,hp:15})
 const weiter=(n,feuer=false)=>{
  for(let k=0;k<n;k++)step(a,{aim:true,fire:feuer&&!k,pressed:feuer&&!k},1/120,e=>recordEvent(a,e))
 }
 assert(commitConfig(a.w,{...config(g),akimbo:true},a.t))
 weiter(150);weiter(71,true)
 Object.assign(a.enemies[1],{x:29,z:38,hp:15});weiter(71,true)
 for(const seite of ['links','rechts'])assert.equal(stat[seite],vor[seite]+1,id+' '+seite)
 assert.equal(a.personal[id].kills,2)
}
console.log('79 Meisterstücke, Akimbo-Zähler je Hand, Altdaten, Unterbrechung und Rücksicherung bestanden.')
