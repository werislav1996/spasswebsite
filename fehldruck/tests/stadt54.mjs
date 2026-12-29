// Bodenkontakte im gemeinsamen Raumindex für die neuen Abzweigungen.
import assert from 'node:assert/strict'
const {newGame}=await import('../mission.js')
const {karte}=await import('../swiss-karte.js')
const {gang}=await import('../swiss-wege.js')
const {stand}=await import('../space.js')

for(let j=1;j<=4;j++){
 const s=newGame(false,'swiss0'+j),m=karte(s.op)
 const kartenwege=m.ways.filter(w=>w.stadt54)
 assert(kartenwege.length>=9)
 for(const {a,b} of kartenwege)for(const [von,nach] of [[a,b],[b,a]]){
  assert(m.links[von.i].some(([i])=>i===nach.i))
  assert(gang(s,von,nach),von.name+' → '+nach.name)
 }
 for(const p of m.stadt54)assert(stand(s,p.x,p.y,p.z,.35,1.84),p.name)
 console.log(m.name,m.stadt54.length,'Wegpunkte',kartenwege.length,'Verbindungen')
}
