// Gezielt vorbereitete Randfälle. Die vollständigen Eingabeläufe stehen in
// swiss-folge.mjs und swiss-weg.mjs und verwenden diese Fixtures nicht.
import assert from 'node:assert/strict'
import {lauf,lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {step,focus} from '../mission.js'
import {fresh} from '../progress.js'
import {restore} from '../save.js'
import {verlauf} from '../swiss-einsatz.js'
import {stand,clear,wall} from '../space.js'
const pause=()=>{},dt=1/120
const blockiert=lauf({getItem(){throw Error('gesperrt')},setItem(){throw Error('voll')}})
const start=blockiert.start()
assert(!blockiert.schreibe(start))
assert.equal(blockiert.weiter().op,'swiss01')
assert(blockiert.hinweis().includes('Tab'))
for(const op of ['swiss05','swiss12']){
 const s=fresh(op,false,[]),m=karte(op)
 const pos=m.nodes[op==='swiss05'?'Bildwagen':'Bildtechnik']
 assert(stand(s,pos.x,pos.y,pos.z))
 Object.assign(s.p,{x:pos.x,y:pos.y,z:pos.z})
 assert.equal(focus(s).key,'sendung')
 step(s,{use:true},dt)
 assert(s.sw.connected)
 for(let j=0;j<100;j++)step(s,{},dt)
 assert(s.sw.signal>0&&s.sw.signal<1)
 const raw=JSON.stringify(s),neu=lesen(raw)
 assert(neu)
 assert.equal(neu.sw.signal,s.sw.signal)
 assert.deepEqual(neu.sw.reserve,s.sw.reserve)
 assert.deepEqual(neu.sw.konvoi,s.sw.konvoi)
 const q=neu.sw,standzeit=q.active,standsignal=q.signal
 neu.mode='paused'
 for(let j=0;j<300;j++)step(neu,{use:true,fire:true},dt)
 assert.equal(q.active,standzeit);assert.equal(q.signal,standsignal)
 neu.mode='play'
 const gegner=neu.enemies.find(e=>e.hp&&!e.board)
 Object.assign(gegner,{x:pos.x+.83,z:pos.z,y:pos.y,stun:0,disarmed:false})
 verlauf(neu,neu.p,{},dt,pause)
 assert(q.unterbruch);assert.equal(q.signal,standsignal)
 gegner.stun=neu.t+2
 verlauf(neu,neu.p,{},dt,pause)
 assert(!q.unterbruch&&(q.n===12?q.signal===standsignal:q.signal>standsignal))
 for(const patch of [
  f=>f.sw.signal=1.2,f=>f.sw.active+=1,f=>f.sw.rows[0].ready=['R4'],
  f=>f.sw.n=8,f=>f.enemies.pop(),f=>f.sw.doors[0].open=-1,
  f=>f.p.x=85000,f=>f.sw.seat='heli',f=>f.sw.breach=1,f=>f.sw.reserve[0].ids.push(671),
  f=>f.sw.rows[0].m=999999,f=>f.sw.carry=[{}],f=>f.sw.nochmals=-2
 ]){
  const f=JSON.parse(raw);patch(f)
  assert.equal(lesen(JSON.stringify(f)),null,String(patch))
 }
 assert.equal(restore(raw,'villa'),null)
 console.log(op,'Übertragung, Unterbruch, Wiederaufnahme, Pause und unzulässige Speicherstände geprüft.')
}
for(const [id,name] of [['swiss06','Hallensteg'],['swiss07','Brückenansatz'],['swiss08','Wartungsbrücke'],['swiss12','Rang']]){
 const s=fresh(id,false,[]),m=karte(id),r=m.nodes[name],min=Math.min(...m.rooms.filter(q=>q.code).map(q=>q.y))
 assert(r.y>min+2)
 const unten=wall(s,{x:r.x,y:r.y+1.5,z:r.z},{x:0,y:-1,z:0},4)
 assert(unten.body?.floor&&Math.abs(unten.d-1.5)<.03,id)
 if(id==='swiss12'){
  const a={x:13,y:13.65,z:18},b={x:13,y:13.65,z:20}
  assert(clear(s,a,b,.03,true));assert(!clear(s,a,b))
 }
}
console.log('Vier erhöhte Ebenen, Durchsicht und Trefferschutz am Studiofenster geprüft.')
