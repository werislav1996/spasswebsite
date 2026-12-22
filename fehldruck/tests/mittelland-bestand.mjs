// Abgleich mit einem ausgepackten git archive des gemeinsamen Ausgangsstands.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

const basis=process.argv[2]
assert(basis,'Pfad zum unveränderten fehldruck-Verzeichnis fehlt')
async function inventar(alt){
 const laden=f=>import(alt?pathToFileURL(resolve(basis,f)):new URL('../'+f,import.meta.url))
 const {newGame}=await laden('mission.js'),{karte}=await laden('swiss-karte.js')
 const {fundorte,menge}=await laden('swiss-versorgung.js')
 const m=karte('swiss03'),n=m.nodes
 assert.equal(n.Rasthof,n.Windfang)
 assert.equal(n.Reisebus,n.Busbucht)
 assert.equal(n.Tankstelle,n.Parkfelder)
 const punkte=reihe=>reihe.map(p=>[p.i,p.name,p.x,p.y,p.z])
 const spuren=gruppe=>Object.entries(gruppe).map(([id,reihe])=>[id,punkte(reihe)])
 const s=newGame(false,m.id)
 const funde=['easy','normal','hard'].map(difficulty=>{
  const g=newGame(false,m.id)
  g.difficulty=difficulty
  const bestand=fundorte(g).map(f=>[f.id,f.typ,f.art,f.rang,menge(g,f)])
  if(!alt){
   const summe=typ=>bestand.filter(([,t])=>typ===t).reduce((sum,f)=>sum+f[4],0)
   console.log(difficulty,bestand.length,{hp:summe('hp'),armor:summe('armor'),ammo:summe('ammo')})
  }
  return bestand
 })
 return {punkte:punkte(m.points),tueren:m.doors,posten:m.posts,achsen:spuren(m.routes),
  konvoi:spuren(m.konvoi),waffen:m.guns,funde,
  besatzung:s.sw.konvoi.map(v=>[v.id,v.kind,v.sitze,v.hp,v.weiter]),
  gegner:s.enemies.map(e=>[e.id,e.posten,e.board,e.seat,e.hp,e.phase])}
}
assert.deepEqual(await inventar(false),await inventar(true))
console.log('Punkte, Türpaare, Routen, Besatzung und Fundbudgets gleich')
