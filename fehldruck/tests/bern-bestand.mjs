// Vor dem Umbau ausführen. Nur reale Speichermeldungen und getrennt markierte Leseproben.
import {newGame} from '../mission.js'
import {spielen} from './swiss-weg.mjs'
import {lesen} from '../swiss-lauf.js'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const ziel=process.argv[2]
assert(ziel)
mkdirSync(ziel)
for(const modus of [0,1]){
 const s=newGame(false,'swiss12'),schon=new Set()
 s.difficulty='normal'
 const merke=(name,q)=>{
  if(schon.has(name))return
  const raw=JSON.stringify(q)
  if(!lesen(raw)){schon.add(name);console.log('Abgewiesen',modus,name);return}
  writeFileSync(ziel+'/'+modus+'-'+name+'.json',raw,{flag:'wx'})
  schon.add(name)
  console.log(modus,name,q.t,q.p.x,q.p.y,q.p.z)
 }
 const result=spielen(s,modus,(e,q)=>{
  if(e.type==='swissSave')merke('punkt'+q.checkpoint,q)
 },{nachTakt(q){
  if(q.mode!=='play')return
  if(q.sw.seat&&q.p.y>2)merke('fahrt',q)
  if(q.sw.signal>.25&&q.sw.signal<1)merke('sendung',q)
  if(q.sw.signal===1&&!q.sw.abzug)merke('erfolg',q)
  if(q.sw.abzug&&q.p.x>178)merke('aussicht',q)
 }})
 assert.equal(s.mode,'report')
 console.log(result.sekunden)
}
