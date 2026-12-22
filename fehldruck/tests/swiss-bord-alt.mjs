// Mit den unveränderten Spielmodulen von caef2ae Beispieldaten zur Migration erzeugen.
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const [basis,ziel]=process.argv.slice(2)
assert(basis&&ziel,'node tests/swiss-bord-alt.mjs <vorher/fehldruck> <Ausgabe>')
const modul=name=>import(pathToFileURL(resolve(basis,name)))
const {newGame,step}=await modul('mission.js'),{karte}=await modul('swiss-karte.js')
const {fahren,fahrtZiel}=await modul('swiss-fahrt.js'),{lesen}=await modul('swiss-lauf.js')
const {spielen}=await modul('tests/swiss-weg.mjs')
const s=newGame(false,'swiss10'),m=karte(s.op),dt=1/120,stop=Symbol()
s.difficulty='normal'
try{
 spielen(s,0,()=>{},{zuFuss(q,i){
  if(!i.use)return
  const ziel=fahrtZiel(q,m)
  if(ziel?.aktion==='ein'&&!ziel.bedroht)throw stop
 }})
 throw Error('Fernstation verfehlt')
}catch(e){if(e!==stop)throw e}
const v=s.sw.ride.flotte[0]
assert(!v.bord,'Ausgangsstand vor dem Waffenumbau erforderlich')
mkdirSync(ziel,{recursive:true})
function ablegen(name){
 const raw=JSON.stringify(s)
 assert(lesen(raw),'Ausgangsstand ungültig '+name)
 writeFileSync(resolve(ziel,name+'.json'),raw)
}
ablegen('fuss')
step(s,{use:true},dt)
for(let j=0;j<76;++j)step(s,{},dt)
step(s,{fire:true},dt)
assert.equal(s.sw.ride.flug.at(-1).sek,false)
ablegen('m82')
step(s,{alt:true},dt)
for(let j=0;j<27;++j)step(s,{},dt)
step(s,{fire:true},dt)
assert.equal(s.sw.ride.flug.at(-1).sek,true)
ablegen('rocket')
// Isolierter Grenzfall. Die frühere Endstellung erlaubte einen Schuss nach oben.
s.t+=112
fahren(s,m,{},112,112)
assert.equal(v.state,'halt')
s.p.pitch=.25
fahren(s,m,{fire:true},dt,dt)
assert(s.sw.ride.flug.at(-1).richtung.y>0)
ablegen('halt')
console.log('Fussweg, M82, Rakete und alte Endstellung abgelegt')
