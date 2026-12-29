// node fehldruck/tests/gegner-matrix.mjs [Kennung]
// Reale Starts im festen Spieltakt. Die anschliessenden Kontaktproben
// variieren zusätzlich die Schrittweite der KI bis hinunter auf 30 Hz.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {active,ai} from '../combat.js'
import {allEditions} from '../extras.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {vec,add,eyes,stand,len} from '../space.js'
import {freieSicht} from '../dienst-sicht.js'
import {duty} from '../dienst.js'
import {clearLane} from '../dienst-trupp.js'
import {floorAt} from '../layout.js'
import {bilder,bildraten} from './gegner-bildraten.mjs'

const pos=({x,y,z})=>({x,y,z})
const orte=[null,...Object.keys(allEditions),...folge.map(kennung)]
function spiel(op,stufe){
 const s=newGame(false,op,undefined,[],stufe)
 s.difficulty=stufe
 return s
}
function start(op,stufe,hz,fall){
 const s=spiel(op,stufe)
 const {n,leer}=bilder(hz,1/120,1,i=>{step(s,{z:i<60?1:0},1/120)})
 assert.equal(n,120,fall)
 assert.equal(leer>0,hz>120,fall)
 assert(s.mode==='play'&&s.t>.98,fall+' · Spielstart')
 assert(s.enemies.some(e=>active(s,e)),fall+' · Posten fehlen')
 assert(s.enemies.every(e=>[e.x,e.y,e.z,e.yaw,e.hp].every(Number.isFinite)),fall+' · Positionen')
 return s.enemies.map(e=>[e.id,e.x,e.y,e.z,e.state,e.visible,e.walk,e.hp])
}
// Freie Gasse an einem echten Dienstort finden. Die Wache bleibt an ihrem
// Standort, die zweite Wache steht genau auf der Schusslinie zum Spieler.
function gasse(s,fall){
 const wachen=s.enemies.filter(e=>e.kind==='guard'&&active(s,e)&&!e.board&&!e.sw?.reserve&&
  !e.sw?.rang&&!e.schlaf&&duty(e,s)?.id&&duty(e,s).range>=14)
 assert(wachen.length>=2,fall+' · zwei Wachen')
 for(const e of wachen)for(let j=0;j<24;j++){
  const yaw=e.yaw+j*Math.PI/12,v=vec(yaw)
  const passt=q=>stand(s,q.x,q.y,q.z,.33)&&Math.abs(floorAt(q.x,q.z,q.y,s)-q.y)<.1&&
   freieSicht(s,eyes(e),eyes(q),!!s.sw)
  if([2,4,6,8].every(x=>passt(add(e,v,x)))){
   return {e,kollege:wachen.find(q=>q!==e),mitte:add(e,v,4),ziel:add(e,v,8),yaw}
  }
 }
 assert.fail(fall+' · keine freie Gasse')
}
function kontakt(op,stufe,hz,fall,dt=1/120){
 const s=spiel(op,stufe)
 s.t=10;s.flags.shot=true
 const {e,kollege,mitte,ziel,yaw}=gasse(s,fall)
 for(const q of s.enemies)if(q!==e&&q!==kollege)q.drillAbsent=true
 Object.assign(s.p,ziel)
 const post={yaw,state:'combat',lastSeen:s.t,visible:true,goal:pos(ziel),seekAt:20}
 const magazin=duty(e,s).ammo
 Object.assign(kollege,mitte,post,{shot:20})
 Object.assign(e,post,{ammo:magazin})
 let schuss
 function takt(){
  s.t+=dt
  ai(s,dt,x=>{if(x.type==='hostile'&&x.attacker===e.id)schuss??=s.t})
 }
 assert.equal(clearLane(s,e),false,fall+' · Kamerad in der Schussbahn')
 assert.equal(bilder(hz,dt,1,takt).n,Math.round(1/dt),fall)
 assert.equal(schuss,undefined,fall+' · Schuss auf Kameraden')
 assert.equal(e.ammo,magazin,fall+' · Munition verbraucht')
 assert(len(kollege,mitte)<.2,fall+' · Kamerad verliess die Schussbahn')
 kollege.drillAbsent=true
 assert(clearLane(s,e),fall+' · Schussbahn bleibt gesperrt')
 for(const art of ['Rauch','Gas']){
  const wolke={...eyes(mitte),until:s.t+2}
  if(art==='Rauch')s.clouds=[wolke]
  else s.fireZones=[{...wolke,kind:'gas'}]
  // Der Spieler geht nach der letzten Sichtung weiter. Auch vor der
  // nächsten planmässigen Messung muss der Vorhalt abgebrochen werden.
  const zuletzt=e.lastSeen,ort=pos(e.goal)
  Object.assign(s.p,add(ziel,vec(yaw),-.28))
  Object.assign(e,{visible:true,check:s.t+.1,shot:s.t,leadX:1,leadZ:2})
  takt()
  assert.deepEqual([e.visible,e.leadX,e.leadZ,e.lastSeen,pos(e.goal),schuss,e.ammo],
   [false,0,0,zuletzt,ort,undefined,magazin],fall+' · '+art)
  s.clouds=[];s.fireZones=[]
  Object.assign(s.p,ziel)
 }
 bilder(hz,dt,3,()=>{takt();return !schuss})
 assert(schuss&&e.visible&&e.ammo<magazin,fall+' · keine erneute Zielaufnahme')
 return schuss
}
let anzahl=0
for(const op of orte){
 const id=op||'druckhaus'
 if(process.argv[2]&&process.argv[2]!==id)continue
 for(const stufe of ['easy','normal','hard']){
  let basis,zeit
  for(const hz of [30,60])kontakt(op,stufe,hz,id+' · '+stufe+' · KI bei '+hz+' Hz',1/hz)
  for(const hz of bildraten){
   const fall=id+' · '+stufe+' · '+hz+' Bilder/s'
   const zustand=start(op,stufe,hz,fall)
   basis??=zustand
   assert.deepEqual(zustand,basis,fall+' · abweichender Spieltakt')
   const schuss=kontakt(op,stufe,hz,fall)
   zeit??=schuss
   assert.equal(schuss,zeit,fall+' · Schusszeit')
   anzahl++
  }
 }
 console.log(id+' · 3 Stufen × '+bildraten.length+' Bildraten bestanden')
}
assert(anzahl>0)
console.log(anzahl+' Starts und Kontaktproben mit Kamerad, Rauch, Gas und freier Schussbahn')
