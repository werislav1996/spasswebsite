// Jeder Versuch beginnt im echten Labor mit einer frischen Waffe und
// der gewählten Ladung. Auch Spannen, Anlaufen und Loslassen durchlaufen
// die Eingabe- und Waffenlogik. Ein Hilfsgerät muss niemanden verletzen.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {face,eyes} from '../space.js'
import {modelle} from '../werkstatt-suche.js'
import {MODULE} from '../weapons.js'
import {loadTypes} from '../munition.js'
import {aufstellung53,aufnahme53,standbild53} from '../trefferhof53.js'
const basis=newGame('combat'),dt=1/120
const fehlend=[]
function lp(e){
 if(e.vorKo55!=null){
  assert(e.ko&&e.hp===0&&e.vorKo55>0&&e.vorKo55<=e.startLp54)
  return e.vorKo55
 }
 return e.hp
}
let erfasst=0,n=0,spaet=0,erfolge=0
const lang=process.argv.includes('--lang')
const haltung=process.argv.includes('--lauf')?'lauf':process.argv.includes('--deckung')?'deckung':'stand'
const schutz=process.argv.includes('--schutz')
for(const id of [...modelle,...Object.keys(MODULE)])for(const ladung of loadTypes(id)){
 const plan={id,ladung,distanz:6,haltung,schutz,anzahl:1,tempo:1}
 if(haltung==='deckung'){
  plan.material=['wood','concrete','glass','metal'][n%4]
  // Die Zielkarte braucht mindestens 7 m bis zum markierten Objekt.
  if(id==='alpenblick')plan.distanz=12
 }
 const s=aufstellung53(structuredClone(basis),plan),band=aufnahme53()
 // Der Abzug erfolgt nach 0,1 s, der Lauf startet sofort. Einmal vorhalten,
 // damit die Wache bei der Schussabgabe nicht schon am Zielpunkt vorbei ist.
 // Kein Nachführen nach dem Start, auch bei verzögerter Schussabgabe.
 if(haltung==='lauf'&&!process.argv.includes('--ohne-vorhalt')){
  const e=s.enemies[0]
  s.p.yaw=face(eyes(s.p),{x:e.x+1.72*Math.sin((s.t+.114)*2.15),z:e.z})
 }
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
  assert.equal(bild.schaden,Math.round(10*(letztes.enemies[0].startLp54-lp(letztes.enemies[0])))/10,id+' · '+ladung)
  assert.equal(bild.ko,Number(!!letztes.enemies[0].ko))
  assert(bild.text.endsWith(Math.ceil(lp(letztes.enemies[bild.fokus]))+' LP'),id+' '+ladung+' '+bild.text)
  assert(band.text.endsWith(Math.ceil(lp(s.enemies[bild.fokus]))+' LP'),id+' '+ladung)
 }else{
  // Rauch, Kontaktgeräte und ein Schlag ausser Reichweite können ohne
  // Schaden bleiben. Ein gewerteter Treffer darf nie im Film fehlen.
  assert.equal(s.stats.hits,0,id+' '+ladung+' ohne Meldung')
  assert.equal(s.enemies[0].hp,s.enemies[0].startLp54,id+' '+ladung+' verlorene LP')
 }
 erfasst++
}
console.log({haltung,schutz,n,erfasst,fehlend,mitMeldung:erfolge,spaeterErstkontakt:spaet,sekunden:lang?8:1.25})
assert.deepEqual(fehlend,[])
assert.equal(erfasst,620)
