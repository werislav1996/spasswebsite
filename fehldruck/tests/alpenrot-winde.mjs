// R3 fährt den regulären Weg. Andere Wachen sind für die isolierte Probe
// betäubt. Der Spieler steht während des Seilzugs abseits der Fahrspur.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {dienstSchritt} from '../swiss-dienst.js'
import {aufgabe,bediene,handgriff,verlauf} from '../swiss-einsatz.js'
import {buchse} from '../swiss-abschleppdienst.js'
import {tueren} from '../swiss-wege.js'
import {fuhrparkSperre} from '../swiss-fuhrpark.js'
import {ai} from '../combat.js'
import {lesen} from '../swiss-lauf.js'
import {anschliessen} from './bern-schritte.mjs'
import {stand} from '../space.js'
const dt=1/30,leer=()=>{},m=karte('swiss05'),k=m.nodes.Bildwagen
let s=newGame(false,m.id)
s.difficulty='normal'
for(const e of s.enemies)if(e.sw.reserve!=='R3')e.stun=200
anschliessen(s,leer)
function takt(){
 s.t+=dt;tueren(s,dt,leer);dienstSchritt(s,m,dt,leer);ai(s,dt,leer)
 verlauf(s,s.p,{},dt,leer)
}
for(let i=0;i<1200&&!s.sw.bergung;i++)takt()
assert(s.sw.bergung?.zieht)
const rest=s.sw.signal
assert(rest>0&&rest<1)
for(let i=0;i<270&&s.sw.bergung.zieht;i++){
 takt()
 assert.equal(s.sw.signal,rest)
 if(i===10){s=lesen(JSON.stringify(s));assert(s?.sw.bergung.zieht)}
}
const v=s.sw.konvoi.find(v=>v.id==='swiss05/bildwagen'),b=buchse(s.sw,k)
console.log('Weganteil',s.sw.bergung.u,'Halt',v.x,v.z,'Buchse',b.x,b.z,'Signal',rest)
assert(!s.sw.bergung.zieht&&s.sw.bergung.offen)
assert(s.sw.bergung.u>.75)
assert(fuhrparkSperre(s,false).some(h=>h.fahrzeug===v.id&&Math.hypot(h.x-v.x,h.z-v.z)<.2))
assert.deepEqual(aufgabe(s)[1],[b.x,b.y+1.14,b.z])
assert(stand(s,b.x,b.y,b.z,.31,1.76))
Object.assign(s.p,{x:k.x,y:k.y,z:k.z})
assert.notEqual(handgriff(s)?.key,'sendung')
Object.assign(s.p,{x:b.x,z:b.z})
assert.equal(handgriff(s)?.key,'sendung')
assert(bediene(s,'sendung',leer))
assert(!s.sw.bergung.offen&&s.sw.signal===rest)
assert(lesen(JSON.stringify(s)))
for(const e of s.enemies)e.stun=200
takt()
assert.equal(s.sw.signal,1)
assert.equal(s.sw.protokoll.filter(e=>e.aktion==='Bildwagen angekuppelt').length,1)
s.sw.bergung.u=.1
assert.equal(lesen(JSON.stringify(s)),null)
