// Abzweig vom regulär erzeugten Kontrollpunkt. Die eigentliche Eingabefahrt
// läuft mit ihrer eigenen Besetzung und mit dem unveränderten Zufallszustand.
import assert from 'node:assert/strict'
import {hurt} from '../combat.js'
import {step,objective} from '../mission.js'
import {restore} from '../save.js'
import {stand} from '../space.js'

export function wiederantritt(standVorTod){
 const s=structuredClone(standVorTod),op=s.op||null,raw=JSON.stringify(s)
 if(s.flags.bossDead)return
 const ereignisse=[],emit=e=>ereignisse.push(e.type)
 for(let n=0;n<8&&s.mode==='play';n++)hurt(s,400,{x:s.p.x+1,y:s.p.y+1,z:s.p.z},emit)
 assert.equal(s.mode,'dead',op+' / '+s.stage)
 assert.equal(ereignisse.filter(e=>e==='dead').length,1)
 assert(!restore(JSON.stringify(s),op),'Tod überschreibt Kontrollpunkt')
 const neu=restore(raw,op)
 assert(neu&&neu.p.hp>0&&neu.mode==='play'&&neu.stage===s.stage)
 assert.deepEqual(neu.stats,standVorTod.stats)
 assert.deepEqual(neu.flags,standVorTod.flags)
 assert.deepEqual(neu.enemies.map(e=>[e.id,e.hp,e.x,e.y,e.z]),standVorTod.enemies.map(e=>[e.id,e.hp,e.x,e.y,e.z]))
 assert(stand(neu,neu.p.x,neu.p.y,neu.p.z,.305,neu.p.crouch?1.12:1.73))
 assert.deepEqual(objective(neu),objective(standVorTod))
 // Eine zweite Kopie prüft Orientierung, Ziel und Umkehr ohne Gegenfeuer.
 for(const e of neu.enemies){e.drillAbsent=true;e.stun=neu.t+1}
 const schuesse=neu.stats.shots,alt=neu.t
 for(let n=0;n<96;n++)step(neu,{dx:Math.PI/48,z:n<12||n>=84?.27:0},1/120,emit)
 assert.equal(neu.stats.shots,schuesse)
 assert(!ereignisse.includes('hostile')&&neu.t>alt&&neu.mode!=='dead',JSON.stringify([op,s.stage,neu.mode,ereignisse]))
 assert(objective(neu)[0])
}
