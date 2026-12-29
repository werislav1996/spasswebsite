import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {wetterlage} from '../swiss-wetter.js'
import {wetterSicht142,wurfwind142,flugwind142} from '../wetter142.js'
import {launchBolt,validProjectiles} from '../flugbahn.js'
import {fly} from '../combat.js'
import {makeGun} from '../weapons.js'
import {fireZone} from '../wirkung.js'
import {lesen} from '../swiss-lauf.js'
const ton=()=>{}
function brandzeit(s,p,load='normal'){
 const q={...s,fireZones:[]}
 fireZone(q,{id:'flamer',boden138:true,load},p,ton)
 return q.fireZones[0].until-s.t
}
for(const n of [2,4,5,7,9,13]){
 const op='swiss'+String(n).padStart(2,'0')
 const s=newGame(false,op)
 s.difficulty='normal'
 const dach=karte(op).solids.find(b=>b.kind==='sroof'&&b.w>3&&b.d>3)
 const innen={x:dach.x,y:dach.y-2.4,z:dach.z,yaw:0}
 const frei={...innen,y:dach.y+80}
 const w=wetterlage(n,s.t)
 assert.equal(wetterSicht142(s,innen),1)
 assert(wetterSicht142(s,frei)<1)
 assert.equal(brandzeit(s,innen),4)
 assert.equal(brandzeit(s,frei),4*(1-w.menge*(w.schnee?.28:.52)))
 assert.equal(brandzeit(s,innen,'gas'),brandzeit(s,frei,'gas'))
 const richtung={x:0,y:0,z:-1}
 flugwind142(s,'bow',innen,richtung,52)
 assert.equal(richtung.x,0)
 flugwind142(s,'intervention',frei,richtung,52)
 assert.equal(richtung.x,0)
 const wurf={...innen,vx:0}
 wurfwind142(s,wurf,.1)
 assert.equal(wurf.vx,0)
 wurf.y=frei.y;wurfwind142(s,wurf,.1)
 assert.notEqual(wurf.vx,0)
 const zeit=s.t,werte=[]
 for(let i=0;i<90;i++){
  s.t=i*1.67
  werte.push(wetterSicht142(s,frei))
  assert.equal(wetterSicht142(s,innen),1)
  assert.equal(brandzeit(s,innen),s.t+4-s.t)
 }
 assert(Math.max(...werte)>Math.min(...werte)+.04)
 s.t=zeit
 const g=makeGun('bow')
 launchBolt(s,{...g,range:90,damage:140,load:'normal'},frei,{...frei,z:frei.z-35})
 assert(s.projectiles[0].vx!==0)
 for(let j=0;j<6;j++){s.t+=1/120;s.uiTime=s.t;fly(s,1/120,ton)}
 assert(s.projectiles.length&&validProjectiles(s),op)
 const geladen=lesen(JSON.stringify(s))
 assert(geladen,op+' Kontrollpunkt')
 assert.deepEqual(geladen.projectiles,s.projectiles)
}
assert.equal(wetterSicht142({p:{},op:'tower'}),1)
console.log('6 Wetterlagen, Dächer, Sicht, Wind, Feuer, Kontrollpunkte und Frontwechsel geprüft')
