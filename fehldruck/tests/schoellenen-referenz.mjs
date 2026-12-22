// node tests/schoellenen-referenz.mjs <fehldruck des Vergleichsstands> <neuer Ausgabeordner>
// Liest Spiel und Testspieler aus demselben Checkout. Ausgaben nur im neuen
// Verzeichnis. Zwischenaufnahmen sind keine zusätzlichen Kontrollpunkte.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const [quelle,ziel]=process.argv.slice(2)
assert(quelle&&ziel,'Quellverzeichnis fehldruck und neues Ausgabeverzeichnis angeben')
const lade=name=>import(pathToFileURL(resolve(quelle,name)))
const {newGame}=await lade('mission.js'),{spielen}=await lade('tests/swiss-weg.mjs')
const {lesen}=await lade('swiss-lauf.js')
mkdirSync(ziel)
const gesammelt=new Set()
function merke(name,q){
 if(gesammelt.has(name))return
 const raw=JSON.stringify(q)
 assert.equal(lesen(raw)?.op,'swiss07')
 writeFileSync(resolve(ziel,name+'.json'),raw,{flag:'wx'})
 gesammelt.add(name)
 console.log(name,q.t.toFixed(2),q.p.x.toFixed(2),q.p.y.toFixed(2),q.p.z.toFixed(2))
}
const haupt=newGame(false,'swiss07')
haupt.difficulty='normal'
spielen(haupt,0,(e,q)=>{
 if(e.type==='swissSave')merke(String(q.checkpoint),q)
},{nachTakt(q){
 if(q.p.x>135)merke('nach-bruecke',q)
 if(q.p.x>387)merke('vor-tor',q)
}})
assert(haupt.sw.done)
const stollen=newGame(false,'swiss07')
stollen.difficulty='easy'
const wagen=stollen.sw.konvoi.find(v=>v.id==='swiss07/R2')
spielen(stollen,1,()=>{},{
 zuFuss({p},i){
  if(p.x>55&&p.x<133&&!wagen.start)i.pressed=i.fire=false
 },
 nachTakt(q){
  if(wagen.zustand==='unterwegs'&&wagen.x<=168)merke('r2',q)
 }
})
assert(stollen.sw.done)
assert.deepEqual([...gesammelt].sort(),['2','3','4','5','nach-bruecke','r2','vor-tor'])
