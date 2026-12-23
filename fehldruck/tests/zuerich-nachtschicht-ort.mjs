// Einzelne Orts- und Sichtproben mit definiertem Ausgangspunkt.
// Die durchgehenden Spielläufe stehen separat in zuerich-nachtschicht.mjs.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {dachraum} from '../swiss-bau.js'
import {patrouille} from '../swiss-dienst.js'
import {order} from '../combat.js'
import {gang,tueren} from '../swiss-wege.js'
import {angle,clear,eyes,face,len,stand,wall} from '../space.js'
import {anschriften,lieferzeichen} from '../swiss-zuerich-r17.js'

const s=newGame(false,'swiss01'),m=karte(s.op),N=m.nodes,dt=1/30
const p=(x,z,y=4)=>({x,y,z})
const sehen=(a,b)=>clear(s,eyes(a),eyes(b),.035,true)
const achse=wall(s,p(46,245,5.56),{x:1,y:0,z:0},114)
assert.equal(achse.body?.id,'Rampe A')
assert(!gang(s,N.Werkplatz,N.Gewerbehof))
assert(!sehen(N.Hofdurchfahrt,s.enemies[26])&&!sehen(N.Tramquerung,s.enemies[26]))
assert(sehen(N.Hallentor,s.enemies[26])&&sehen(N.Werkplatz,s.enemies[25]))
assert(dachraum(m,N.Werkstattgang)&&dachraum(m,N.Warenprüfung)&&!dachraum(m,N.Fahrgasse))
for(const [a,b] of [[p(48,215),p(51,215)],[p(279,238),p(279,241)],[p(111,240),p(111,243)],[p(85,228),p(85,231)]]){
 for(const [u,v] of [[a,b],[b,a]]){
  assert(!gang(s,u,v),'Durch Glas gehen '+JSON.stringify(u))
  const a=eyes(u),b=eyes(v)
  if(u.x===111){
   assert(!sehen(u,v),'Die Kontrollwand schützt den Personalweg.')
   a.y=b.y=6.74
  }
  assert(!clear(s,a,b)&&clear(s,a,b,.035,true),'Scheibe '+JSON.stringify(u))
 }
}
const posten=[24,25,26,27,30],takte=posten.map(id=>({id,fern:null,zurück:null}))
for(let i=0;i<135*30&&!takte.every(t=>t.zurück);i++){
 s.t+=dt;tueren(s,dt,()=>{})
 for(const t of takte){
  const e=s.enemies[t.id]
  patrouille(s,e,dt,()=>{},order)
  if(t.id===26)for(const a of [N.Tramhalt,N.Tramquerung,N.Südtrottoir])
   assert(!clear(s,eyes(a),eyes(e),.035),'Direkte Schusslinie zum Kontrollbord ab '+a.name)
  if(!t.fern&&len(e,e.sw.runde)<.5)t.fern=+s.t.toFixed(1)
  if(t.fern&&!t.zurück&&len(e,e.home)<.5)t.zurück=+s.t.toFixed(1)
 }
}
assert(takte.every(t=>t.zurück),JSON.stringify(takte))
assert(s.sw.protokoll.some(q=>JSON.stringify(q).includes('Übergabe · swiss01/E/23')))
const wagen=m.props.find(b=>b.type==='ausgabe')
assert.equal(anschriften(wagen).length,3)
for(const [x,z,erwartet] of [[292,281,true],[298,277,true],[309,293,true],[296,302,true],
 [318,301,false],[309,310,false],[278,263,false]]){
 const q=newGame(false,'swiss01')
 assert(stand(q,x,4,z,.33))
 Object.assign(q.p,p(x,z),{yaw:face(p(x,z),wagen),pitch:0})
 lieferzeichen(q,m,()=>{})
 assert.equal(q.sw.evidence,erwartet,x+'/'+z)
}
// Im Auslöser zuerst abgewandt, dann in den Himmel und schliesslich aufs
// Heck sehen. Keine Eingabe für Untersuchung oder Schluss, keine Abschüsse.
const q=newGame(false,'swiss01'),meldungen=[]
q.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
Object.assign(q.p,p(302,300),{pitch:0,yaw:face(m.exit,wagen)+Math.PI})
const takt=(dx=0,dy=0)=>step(q,{dx,dy},1/120,e=>{if(e.type==='hint')meldungen.push(e.text)})
takt()
assert(!q.sw.evidence&&!q.sw.done)
takt(angle(face(q.p,wagen)-q.p.yaw),1.13)
assert(!q.sw.evidence&&!q.sw.done)
takt(0,-q.p.pitch)
assert(q.sw.evidence&&!q.sw.done)
takt()
assert(q.sw.done&&q.mode==='report'&&!q.stats.kills)
assert.deepEqual(meldungen,['R17 · Zürich Flughafen'])

// Optional ein unverändertes fehldruck von 8b368bd für echte Altdaten.
if(process.argv[2]){
 const alt=await import(pathToFileURL(resolve(process.argv[2],'mission.js')))
 const a=alt.newGame(false,'swiss01');a.difficulty='normal'
 for(const [x,z] of [[72,245],[209,196.23],[102.52,234.42],[281,239.2],[271.5,264.7]]){
  Object.assign(a.p,p(x,z))
  const neu=lesen(JSON.stringify(a))
  assert(neu?.sw.nachtwerk===1&&stand(neu,neu.p.x,neu.p.y,neu.p.z,.33))
  assert(len(a.p,neu.p)<3)
  assert.deepEqual(neu.enemies.map(e=>[e.id,e.hp,e.state]),a.enemies.map(e=>[e.id,e.hp,e.state]))
  assert.deepEqual(lesen(JSON.stringify(neu)).enemies,neu.enemies)
 }
 console.log('Fünf alte Standorte an neuen Arbeitsplätzen geladen und erneut gespeichert.')
}
console.log('Sicht und Durchgänge beidseitig, R17 nur mit Blickkontakt, Dienstwechsel',takte)
