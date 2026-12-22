// Unter MEGGEN_ALT liegt ein unverändertes Archiv von fehldruck/ am
// Ausgangscommit. Optional bereits vor dem Umbau exportierte JSON-Läufe lesen.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {lesen} from '../swiss-lauf.js'
import {stand} from '../space.js'
import {karte} from '../swiss-karte.js'

const quelle=process.argv[2]
const alt=process.env.MEGGEN_ALT
assert(quelle||alt,'Verzeichnis mit Vergleichsständen angeben oder MEGGEN_ALT setzen')
const m=karte('swiss04')
const punkte=new Set()
function pruefen(raw,weg,phase){
 const basis=JSON.parse(raw),s=lesen(raw)
 assert(s&&s.op===m.id,'Alten Kontrollpunkt laden')
 assert.equal(s.sw.phase,phase)
 assert.equal(s.checkpoint,phase)
 assert(stand(s,s.p.x,s.p.y,s.p.z,.32),'Standfläche '+weg+' / '+phase)
 for(const k of ['doors','vorrat','evidence','reserve'])assert.deepEqual(s.sw[k],basis.sw[k],k)
 assert.deepEqual(s.w.slots.map(g=>g&&[g.id,g.mag,g.reserve]),basis.w.slots.map(g=>g&&[g.id,g.mag,g.reserve]))
 punkte.add(weg+'/'+phase)
}
if(quelle){
 for(const weg of [0,1])for(let phase=1;phase<=5;phase++)
  pruefen(readFileSync(join(quelle,'meggen-basis-'+weg+'-'+phase+'.json'),'utf8'),weg,phase)
}else{
 const original=name=>import(pathToFileURL(resolve(alt,name)).href)
 const {newGame}=await original('mission.js')
 const {vorrat}=await original('swiss-versorgung.js')
 const {spielen}=await original('tests/swiss-weg.mjs')
 const {lesen:altLesen}=await original('swiss-lauf.js')
 for(const weg of [0,1]){
  const s=newGame(false,'swiss04')
  s.difficulty='normal'
  vorrat(s)
  function pruefe(){
   const raw=JSON.stringify(s)
   assert(altLesen(raw))
   pruefen(raw,weg,s.sw.phase)
  }
  pruefe()
  spielen(s,weg,e=>{if(e.type==='swissSave')pruefe()})
 }
}
assert.equal(punkte.size,10)
console.log('10 Altstände mit Position, Reserven, Türzustand, Nachweis, Vorräten und Waffen geladen')
