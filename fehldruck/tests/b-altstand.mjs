// Unveränderte Referenzmodule in einem separaten, lokalen Verzeichnis.
// node tests/b-altstand.mjs <Pfad-zur-Basis/fehldruck>
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import {cartridge,current} from '../weapons.js'
import {loadName,reserveOf} from '../munition.js'
import {konvoiSchritt} from '../swiss-konvoi.js'
import {injure,fireBack} from '../combat.js'
assert(process.argv[2],'Basisordner fehldruck/ angeben')
const alt={}
for(const name of ['mission','swiss-lauf','swiss-konvoi','save','munition','weapons']){
 Object.assign(alt,await import(pathToFileURL(resolve(process.argv[2],name+'.js'))))
}
assert.equal(alt.loadName('pistol','soft'),'Leuchtspur')
assert.equal(loadName('pistol','soft'),'Betäubung')
const s=alt.newGame()
const g=alt.current(s.w)
alt.initialAmmo(g,'soft')
s.w.load='soft'
assert(alt.restore(JSON.stringify(s)))
const v=restore(JSON.stringify(s))
assert(v)
assert.equal(cartridge(v.w),'soft')
assert.equal(reserveOf(current(v.w),'soft'),alt.reserveOf(g,'soft'))
let n=0,wracks=0,türme=0
function uebernehmen(q){
 const raw=JSON.stringify(q)
 assert(alt.lesen(raw),'Ungültige Referenz '+q.op)
 const b=lesen(raw)
 assert(b,'Übernahme '+q.op)
 assert.deepEqual(b.sw.ride,JSON.parse(raw).sw.ride)
 assert.deepEqual(b.sw.konvoi,JSON.parse(raw).sw.konvoi)
 assert(lesen(JSON.stringify(b)))
 n++
 return b
}
for(let j=1;j<=13;j++){
 const q=alt.newGame(false,'swiss'+String(j).padStart(2,'0'))
 q.difficulty='normal'
 uebernehmen(q)
 if(j===13)continue
 for(const fahrzeug of q.sw.konvoi.filter(f=>['tank','apc'].includes(f.kind))){
  for(const schaden of [110,999]){
   const stand=structuredClone(q)
   const f=stand.sw.konvoi.find(x=>x.id===fahrzeug.id)
   alt.abfahrt(stand,f,()=>{})
   alt.einschlagWagen(stand,f.id,schaden,()=>{},'rocket',true)
   const b=uebernehmen(stand),logs=[]
   b.t+=1/120
   konvoiSchritt(b,1/120,e=>logs.push(e),injure,fireBack)
   const ziel=b.sw.konvoi.find(x=>x.id===f.id)
   if(schaden===999){
    assert(!ziel.hp&&ziel.speed===0&&ziel.zustand==='Wrack')
    assert(!logs.some(q=>q.type==='boom'));wracks++
   }else if(f.waffenausfall){assert(ziel.waffenausfall);türme++}
   assert(lesen(JSON.stringify(b)),f.id+' nach einem Takt')
  }
 }
}
assert(wracks&&türme)
console.log('B06/B15 · soft, '+n+' SWISSMAN-Stände, davon '+wracks+' Wracks und '+türme+' alte Turmausfälle übernommen.')
