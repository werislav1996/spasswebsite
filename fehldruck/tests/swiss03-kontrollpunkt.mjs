// Separates Speicherprofil, ausschliesslich Eingaben am echten Verfolger.
// Zwischen Zielwarnung und dem Ende der Salve muss der alte Stand bleiben.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {steuern} from './swiss-fahrer.mjs'

const s=newGame(false,'swiss03'),m=karte(s.op),db=new Map(),stop=Symbol()
const speicher=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
s.difficulty='normal'
const auto=s.sw.ride.flotte.find(v=>v.id==='car1')
const w=s.sw.konvoi.find(v=>v.id==='swiss03/verfolger')
assert(speicher.schreibe(s))
let warnung,flug,nachher
function gesperrt(){
 const zuvor=[...db]
 assert.equal(speicher.schreibe(s),false)
 assert.deepEqual([...db],zuvor)
 assert.equal(speicher.weiter().t,0)
}
try{
 steuern(s,m,i=>{
  step(s,i,1/120)
  if(w.zielt&&!warnung){gesperrt();warnung=s.t}
  if(s.sw.ride.beschuss?.length&&!flug){
   gesperrt()
   // Die technische Validierung bleibt auch hier vollständig aktiv.
   assert(lesen(JSON.stringify(s)))
   flug=s.t
  }
  if(flug&&w.salven===3&&s.t-w.ausgeloest>.92){
   assert(speicher.schreibe(s))
   const q=speicher.weiter()
   assert(q&&q.t===s.t&&auto.hp<auto.maxHP)
   assert.equal(q.sw.ride.flotte.find(v=>v.id===auto.id).hp,auto.hp)
   assert(!q.sw.ride.beschuss?.length)
   for(let j=0;j<90;j++)step(q,{jump:true},1/120)
   assert.equal(q.mode,'play')
   assert.equal(q.sw.ride.flotte.find(v=>v.id===auto.id).hp,auto.hp)
   nachher=s.t
   throw stop
  }
 },false,{ziele:[]})
}catch(e){if(e!==stop)throw e}
assert(warnung<flug&&flug<nachher)
console.log({warnung,flug,nachher,hp:auto.hp})
