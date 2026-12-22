// node tests/meggen-dienst.mjs
// Reale Aufstellung und geometrische Sicht. Beide vorhandenen dynamischen
// Dienstprüfungen separat mit „swiss-dienst-runden.mjs 4“ und „-wege.mjs 4“.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {dienstPunkte,validSwissDienst} from '../swiss-dienst.js'
import {stellen} from '../swiss-postenorte.js'
import {gang} from '../swiss-wege.js'
import {stand,len,clear,eyes,vec,add,wall} from '../space.js'

const s=newGame(false,'swiss04'),m=karte(s.op),N=m.nodes,alle=s.enemies
s.difficulty='normal'
const aktiv=alle.filter(e=>!e.sw.reserve)
assert.deepEqual([1,2,3,4,5,6].map(i=>aktiv.filter(e=>e.group===i).length),[2,3,4,3,3,2])
assert.deepEqual(s.sw.reserve.map(r=>r.ids.length),[1,2,2])
assert.equal(new Set(alle.map(e=>e.posten)).size,22)
assert(validSwissDienst(s,m))
let abstand=Infinity,minWege=24
for(const e of alle){
 const id=e.posten
 assert(stand(s,e.x,e.y,e.z,.355,1.79),id)
 assert.equal(untergrund(m,e.x,e.z,e.y),e.y,id)
 if(e.schlaf)assert(m.props.some(b=>b.type==='bett'&&Math.abs(b.x-e.x)<.1&&Math.abs(b.back-e.z-.395)<.01),id)
 else assert.deepEqual([e.x,e.z],stellen[m.n][e.id],id+' · Ausweichplatz')
 for(const q of alle)if(q!==e)abstand=Math.min(abstand,len(e,q))
 for(const p of dienstPunkte(s,e))assert(stand(s,p.x,p.y,p.z,.34),id+' · Dienstziel')
 const frei=Array.from({length:24},(_,i)=>add(e,vec(i*Math.PI/12),.67)).filter(p=>gang(s,e,p))
 assert(frei.length,id+' · kein freier Schritt')
 minWege=Math.min(minWege,frei.length)
}
assert(abstand>=1)
assert.deepEqual(alle.filter(e=>clear(s,eyes(e),eyes(s.p),.03,true)).map(e=>e.id),[1])
// Der Sehstrahl der Wache darf durch Glas gehen. Winkel und Reichweite
// entscheidet im anschliessenden neutralen Spiel die normale Wahrnehmung.
for(const [id,ziel,sicht] of [[0,'Gästeplatz',false],[0,'Windschutz',true],[1,'Pergola',true],
 [2,'Garagentor',true],[9,'Bibliothek',true],[13,'Dachflur',false],[15,'Seeweg',true],
 [16,'Poolrand',true],[16,'Badehaus Nord',true],[16,'Laubengang',true],[16,'Pergola',false]]){
 const p=N[ziel]
 assert(stand(s,p.x,p.y,p.z),ziel)
 assert.equal(clear(s,eyes(alle[id]),{...p,y:p.y+1.65},.03,true),sicht,id+' · '+ziel)
}
for(const e of alle.filter(q=>q.sw.herkunft==='Wohnküche')){
 for(const z of [6.16,7.24,8.2,9.81])for(const h of [1.01,1.65]){
  const a=eyes(e),p={x:21.8,y:4+h,z},d=len(a,p)
  assert(stand(s,p.x,4,z))
  const hit=wall(s,a,{x:(p.x-a.x)/d,y:(p.y-a.y)/d,z:(z-a.z)/d},d,undefined,true)
  assert.equal(hit.body?.x,20.54,e.posten+' · Insel')
 }
}
for(let i=0;i<12*120;i++)step(s,{},1/120)
assert.equal(s.mode,'play')
assert(s.p.hp===100&&!s.stats.detections&&!s.stats.alarms&&s.sw.reserve.every(r=>r.status==='bereit'))
assert(s.sw.protokoll.some(p=>p.aktion.startsWith('Übergabe')))
console.log({figuren:alle.length,abstand:+abstand.toFixed(2),minWege,zeit:+s.t.toFixed(2),hp:s.p.hp})
