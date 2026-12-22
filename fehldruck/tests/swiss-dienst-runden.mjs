// Lokaler Dienstversuch ohne Spielerreize. Uhr, Auftraggeber, Körperradius,
// Türgriff, Verkehrsprüfung und die eigentliche Fortbewegung bleiben aktiv.
import assert from 'node:assert/strict'
import {schreiber} from './swiss-dienst-spur.mjs'
import {newGame} from '../mission.js'
import {patrouille,dienstPunkte} from '../swiss-dienst.js'
import {order} from '../combat.js'
import {len} from '../space.js'
import {tueren} from '../swiss-wege.js'
import {lesen} from '../swiss-lauf.js'
const leer=()=>{},dt=1/30,ids=process.argv[2]?.split(',').map(Number)||Array.from({length:12},(_,i)=>i+1)
const fehlend=[]
for(const n of ids){
 const s=newGame(false,'swiss'+String(n).padStart(2,0));s.difficulty='normal'
 const spur=schreiber(s,'runden')
 const leute=s.enemies.filter(e=>e.sw.dienst&&e.sw.runde)
 const daten=leute.map(e=>({e,ziele:dienstPunkte(s,e),fern:0,heim:0,d:Infinity,vorher:0}))
 assert(leute.length)
 const limit=n===11?1480:1120
 for(let i=0;i<limit*30;i++){
  s.t+=dt;tueren(s,dt,leer)
  for(const q of daten){
   const {e,ziele}=q
   if(q.heim>=2)continue
   patrouille(s,e,dt,leer,order)
   const distanz=len(e,ziele.at(-1));q.d=Math.min(q.d,distanz)
   if(q.fern===q.heim&&distanz<.5){q.fern++;q.hin??=s.t}
   else if(q.fern>q.heim&&len(e,e.home)<.5){q.heim++;q.zurueck??=s.t;q.ende=s.t}
  }
  spur?.takte(s)
  if(daten.every(q=>q.heim>=2))break
 }
 for(const {e,heim,fern,d,hin,zurueck,ende} of daten){
  if(heim<2||fern<2||e.sw.dienst.umlauf<1){
   fehlend.push(e.posten)
   console.error(e.posten,e.sw.herkunft,heim,fern,'Abstand',d.toFixed(1),'aktuell',[e.x,e.y,e.z].map(n=>n.toFixed(1)).join('/'),'Ziel',e.sw.runde,'Route',e.route.slice(0,2),e.sw.dienst)
  }else console.log(e.posten,+hin.toFixed(1),+zurueck.toFixed(1),+ende.toFixed(1))
 }
 spur?.schreibe(s)
 assert(lesen(JSON.stringify(s)),s.op+' · Dienst nach Umläufen')
}
assert.deepEqual(fehlend,[])
