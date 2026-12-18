// node tools/compare.js vorher.json nachher.json
// Eingabe sind die ungekürzten JSON-Ausgaben von simulate.js.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const [oldRun,newRun]=process.argv.slice(2).map(read)
assert.ok(oldRun?.rows?.length&&newRun?.rows?.length,'Zwei Simulationen mit Einzelwerten angeben')
for(const key of ['base','n','limit','diff'])assert.equal(oldRun[key],newRun[key],key)
const index=new Map(oldRun.rows.map(r=>[r.seed,r]))
assert.equal(index.size,oldRun.n)
const outcome={bothWon:0,nowWon:0,nowLost:0,bothLost:0}
const pairs=newRun.rows.map(r=>{
  const old=index.get(r.seed)
  assert.ok(old,'Fehlender oder doppelter Startwert '+r.seed)
  for(const key of ['char','map','diff','strategy'])assert.equal(old[key],r[key],key+' für '+r.seed)
  index.delete(r.seed)
  outcome[old.won?r.won?'bothWon':'nowLost':r.won?'nowWon':'bothLost']++
  return [r.seed,r.char,r.map,r.strategy,old.wave,+old.won,r.wave,+r.won]
})
assert.equal(index.size,0)
const columns=['seed','char','map','strategy','waveBefore','wonBefore','waveAfter','wonAfter']
const {base,limit,diff}=newRun
console.log(JSON.stringify({base,limit,diff,columns,outcome,pairs}))
