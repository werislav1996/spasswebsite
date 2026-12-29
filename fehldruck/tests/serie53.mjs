// Jeder Versuch beginnt im echten Labor mit einer frischen Waffe und
// der gewählten Ladung. Auch Spannen, Anlaufen und Loslassen durchlaufen
// die Eingabe- und Waffenlogik. Ein Hilfsgerät muss niemanden verletzen.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {modelle} from '../werkstatt-suche.js'
import {MODULE} from '../weapons.js'
import {loadTypes} from '../munition.js'
import {aufstellung53,aufnahme53,standbild53} from '../trefferhof53.js'
const basis=newGame('combat'),dt=1/120
const fehlend=[]
let erfasst=0,n=0,spaet=0,erfolge=0
const lang=process.argv.includes('--lang')
for(const id of [...modelle,...Object.keys(MODULE)])for(const ladung of loadTypes(id)){
 const plan={id,ladung,distanz:6,haltung:'stand',schutz:false,anzahl:1,tempo:1}
 const s=aufstellung53(structuredClone(basis),plan),band=aufnahme53()
 let schuss,erster,aufgezeichnet=false
 const emit=a=>{
  if(a.type==='shot'&&!schuss)schuss={id:a.id,ladung:a.load||'normal',t:s.t}
  band.event(s,a)
  if(!erster&&band.text)erster=s.t
 }
 for(let i=0;i<(lang?1440:250);i++){
  const fire=i>=12&&i<158&&schuss===undefined
  step(s,{fire,pressed:i===12,released:i===158},dt,emit)
  band.bild(s)
  if(!aufgezeichnet&&schuss&&s.t-schuss.t>.05)
   aufgezeichnet=band.serie.some(q=>q.ereignisse.some(e=>e.type==='shot'&&e.id===id))
  // Auch langsame Wurfgeschosse, Folgeimpulse und Nachbrand beobachten.
  if(schuss&&s.t-schuss.t>(lang?8:1.25))break
 }
 n++
 if(!schuss||schuss.id!==id||schuss.ladung!==ladung){
  fehlend.push([id,ladung,schuss])
  continue
 }
 const letztes=standbild53(band.serie.at(-1))
 assert(Number.isFinite(letztes.enemies[0].hp))
 assert.equal(letztes.probe53.id,id)
 assert(aufgezeichnet,id)
 assert(band.serie.length<=450)
 assert(s.enemies.every(e=>[e.x,e.y,e.z,e.hp].every(Number.isFinite)&&e.hp>=0))
 if(erster){
  erfolge++
  if(erster-schuss.t>.155)spaet++
  const bild=band.serie.at(-1)
  assert(bild.text.endsWith(Math.ceil(letztes.enemies[bild.fokus].hp)+' LP'),id+' '+ladung+' '+bild.text)
  assert(band.text.endsWith(Math.ceil(s.enemies[bild.fokus].hp)+' LP'),id+' '+ladung)
 }else{
  // Rauch, Kontaktgeräte und ein Schlag ausser Reichweite können ohne
  // Schaden bleiben. Ein gewerteter Treffer darf nie im Film fehlen.
  assert.equal(s.stats.hits,0,id+' '+ladung+' ohne Meldung')
  assert.equal(s.enemies[0].hp,s.enemies[0].startLp54,id+' '+ladung+' verlorene LP')
 }
 erfasst++
}
console.log({n,erfasst,fehlend,mitMeldung:erfolge,spaeterErstkontakt:spaet,sekunden:lang?8:1.25})
assert.deepEqual(fehlend,[])
assert.equal(erfasst,620)
