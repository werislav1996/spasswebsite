// Je ein Schuss mit der Grundladung. Sondergeräte müssen ihren eigenen
// Weg nehmen, ohne einen erfundenen Körpertreffer zu melden.
import assert from 'node:assert/strict'
import {elektromagnet} from '../technik138.js'
import {newGame} from '../mission.js'
import {modelle} from '../werkstatt-suche.js'
import {loadedSpec,makeGun} from '../weapons.js'
import {loadTypes} from '../munition.js'
import {shot,fly} from '../combat.js'
import {eyes} from '../space.js'
import {validImpact} from '../impact-bestand.js'
import {gueltigesDetail} from '../impact-zonen.js'
import {spurTakt,gueltigeSpuren} from '../faehrte51.js'
const vorlage=newGame(),dt=1/120
assert.equal(new Set(modelle).size,142)
let direkt=0,ton=0,treffer=0,ohne=[],sonstige=[]
for(const id of modelle){
 const s=structuredClone(vorlage),e=s.enemies[0],events=[],emit=a=>events.push(a)
 const load=loadTypes(id)[0],spec=loadedSpec(id,null,load)
 s.t=s.uiTime=10;s.flags.shot=s.flags.call=true;s.vanAt=0
 s.w.slot=1;s.w.slots[1]=makeGun(id)
 if(id==='gotthard')Object.assign(spec,{energie138:.83,damage:elektromagnet(spec.damage,.83)})
 if(id==='murmeltier')s.p.ground=true
 Object.assign(s.p,{x:17,y:0,z:58+Math.min(4,.66*spec.range),eye:1.18,yaw:0,pitch:0})
 Object.assign(e,{x:17,y:0,z:58,hp:85,vest:0,yaw:0})
 s.enemies=[e]
 shot(s,{...spec,id,load,hand:'R',serial:1,owner:'player',type:'shot',origin:eyes(s.p),
  yaw:0,pitch:0,spread:0,seed:135,alt:false,zug:1},emit)
 if(id==='murmeltier'){
  const d=s.boden138
  assert(d);d.zeit=.22;d.feuer=d.bereit=true;d.pitch=.211
 }
 for(let k=0;k<280&&(s.projectiles.length||k<15);k++){
  s.t+=dt;s.uiTime=s.t;fly(s,dt,emit);spurTakt(s)
 }
 const blood=events.find(a=>a.type==='blood')
 const kontakt=events.find(a=>a.type==='sound'&&a.detail?.ort)
 assert.equal(s.stats.shots,1,id)
 assert(events.some(a=>a.type==='shot'&&a.id===id),id)
 assert(gueltigeSpuren(s)&&validImpact(s,e),id+' ungültiger Zustand')
 assert(events.filter(a=>a.type==='kill').length<=1,id)
 // Seit 5.3 verbindet der erste Druck die Kontakte. Der Puls folgt separat.
 if(id==='taser'){
  assert.equal(s.draht53?.length,1)
  assert(e.stun>s.t&&!e.ko&&!blood)
 }
 if(blood)treffer++
 else ohne.push(id)
 if(e.impact?.last){
  const q=e.impact.last
  assert(q.detail&&gueltigesDetail(q),id)
  assert(blood?.detail,id+' Bild')
  assert(kontakt?.detail?.ort,id+' Klang')
  direkt++
 }else if(blood)sonstige.push(id)
 if(kontakt)ton++
}
assert.deepEqual(sonstige,[])
assert.deepEqual(ohne,["taser","flare","flamer","sticky","gaemse","hornisse","gletscher","alpenblick"])
assert.equal(direkt,134);assert.equal(ton,134);assert.equal(treffer,134)
console.log({direkt,ton,treffer,ohne,sonstige})
