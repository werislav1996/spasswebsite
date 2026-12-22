// Zwei vollständige Wege und voneinander unabhängige Tür-/Begegnungsproben.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {add,vec,face,eyes,stand,len} from '../space.js'
import {notice,ai,injure,shot} from '../combat.js'
import {dienstSchritt} from '../swiss-dienst.js'
import {oeffnen,tuerGriff,tueren} from '../swiss-wege.js'
import {focusLeft,worldInput} from '../fokus.js'
import {lesen} from '../swiss-lauf.js'
import {spielen} from './swiss-weg.mjs'
for(let n=1;n<=12;n++)if(n!==4)assert(!karte('swiss'+String(n).padStart(2,'0')).doors.some(q=>q.storm))
const m=karte('swiss04'),leer=()=>{},dt=1/120
const start=()=>{const s=newGame(false,m.id);s.difficulty='normal';return s}
const punkt=({x,y,z})=>({x,y,z})
const laden=s=>{const q=lesen(JSON.stringify(s));assert(q,'Villa-Spielstand');return q}
const bedienung=(s,q,art)=>{
 const fokus=()=>({key:'tuer',extra:q.id})
 const halt=art==='leise'
 for(let i=0;i<(halt?60:1);i++){
  tuerGriff(s,{use:i===0,hold:halt,sprint:art==='sturm'},fokus,dt,leer,notice)
 }
}
function zeit(s,dauer){
 for(let i=0;i<Math.round(120*dauer);i++){
  s.t+=dt;tueren(s,dt,leer);dienstSchritt(s,m,dt,leer);ai(s,dt,leer)
 }
}
function vorTür(s,q){
 const r=m.rooms.find(a=>a.name===q.from&&a.y<q.y&&a.y>q.y-3)
 const p=punkt(q)
 if(q.w>q.d)p.z+=Math.sign(r.z-q.z)*1.22
 else p.x+=Math.sign(r.x-q.x)*1.22
 Object.assign(s.p,p,{y:r.y,yaw:face(p,q)})
 assert(stand(s,s.p.x,s.p.y,s.p.z,.31),q.from)
}
const sturm=m.doors.filter(q=>q.storm)
assert.deepEqual(sturm.map(q=>[q.from,q.to]),[['Esszimmer','Wohnküche'],['Dachflur','Aufnahmeraum']])
for(const q of sturm){
 const s=start()
 vorTür(s,q)
 const yaw=s.p.yaw,guthaben=s.energy
 bedienung(s,q,'sturm')
 assert(s.sw.doors[q.id].used&&s.sw.breach===1.5)
 s.mode='paused'
 for(let i=0;i<120;i++)step(s,{},dt)
 assert.equal(s.sw.breach,1.5);assert.equal(s.t,0)
 s.mode='play'
 let welt=0
 for(let i=0;i<180;i++)if(worldInput(s,{},dt,leer))welt++
 assert.equal(welt,63,'35 Prozent Welttempo')
 assert(s.sw.breach<1e-7)
 assert.equal(s.p.yaw,yaw);assert.equal(s.energy,guthaben)
 tueren(s,.36,leer)
 const neu=laden(s)
 assert(neu.sw.doors[q.id].used)
 bedienung(neu,q,'normal');tueren(neu,1,leer)
 assert.equal(neu.sw.doors[q.id].open,0)
 bedienung(neu,q,'sturm')
 assert.equal(neu.sw.breach,0)
 const normal=start()
 vorTür(normal,q);bedienung(normal,q,'normal')
 assert.equal(normal.sw.doors[q.id].art,'normal');assert(!normal.sw.breach)
 const fokus=start()
 vorTür(fokus,q);fokus.energy=200
 worldInput(fokus,{slow:true},dt,leer)
 assert(focusLeft(fokus)>0)
 bedienung(fokus,q,'sturm')
 assert.equal(fokus.sw.breach,0);assert.equal(fokus.energy,100)
 const ohne=start()
 for(const e of ohne.enemies.filter(e=>e.sw.herkunft===q.to)){
  injure(ohne,e,999,eyes(e),'m82',leer,{owner:'player',direct:true})
 }
 vorTür(ohne,q);bedienung(ohne,q,'sturm')
 assert(!ohne.sw.breach)
 for(const zustand of [{schlaf:true},{ko:true},{disarmed:true},{stun:1},{resigned:true}]){
  const ruhe=start()
  for(const e of ruhe.enemies.filter(e=>e.sw.herkunft===q.to))Object.assign(e,zustand)
  vorTür(ruhe,q);bedienung(ruhe,q,'sturm')
  assert(!ruhe.sw.breach,JSON.stringify(zustand))
 }
 const dienst=start()
 oeffnen(dienst,q.id,leer);assert(!dienst.sw.breach)
}
{
 const s=start(),q=m.doors.find(d=>d.to==='Gästezimmer')
 const leute=s.sw.reserve[1].ids.map(i=>s.enemies[i])
 const betten=m.props.filter(p=>p.room===q.to&&p.type==='bett')
 assert(leute.length===2&&leute.every((e,i)=>e.schlaf&&Math.abs(betten[i].back-e.z)<.46))
 vorTür(s,q)
 bedienung(s,q,'leise');tueren(s,.83,leer)
 assert.equal(s.sw.doors[q.id].open,1)
 assert.equal(s.sw.doors[q.id].art,'leise')
 assert(leute.every(e=>e.schlaf))
 bedienung(s,q,'leise');tueren(s,.83,leer)
 assert.equal(s.sw.doors[q.id].open,0)
 // Die simulierte Probe steht auf der Galerieseite. Ein Schuss im Flur
 // ist die einzige neue Information für die beiden Schlafenden.
 const beobachtung=laden(s)
 notice(beobachtung,m.nodes.Galerie,30)
 const beide=beobachtung.sw.reserve[1].ids.map(i=>beobachtung.enemies[i])
 zeit(beobachtung,.52)
 assert(beide.every(e=>e.wecken&&e.duck>0))
 assert(!beobachtung.sw.doors[q.id].open)
 zeit(beobachtung,4.2)
 assert(beobachtung.sw.doors[q.id].open>.9)
 assert(beide.every(e=>!e.schlaf&&!e.wecken))
 assert(beobachtung.sw.protokoll.some(ev=>ev.aktion==='Tür '+q.id))
}
{
 const s=start(),e=s.enemies.find(e=>e.sw.herkunft==='Bibliothek')
 const q=add(e,vec(e.yaw),1.55)
 assert(stand(s,q.x,q.y,q.z,.34))
 Object.assign(s.p,q);s.p.yaw=face(s.p,e)
 s.w.aim=1
 // Sicht und Überraschung sind die Vorbedingung dieser Einzelprobe. Die
 // Entscheidung, Entwaffnung und alle Folgeschritte laufen über combat.ai.
 Object.assign(e,{visible:true,check:1,suspicion:.4})
 zeit(s,.1)
 assert(e.resigned&&e.disarmed&&e.drop)
 const neu=laden(s),wache=neu.enemies[e.id],zähler=[neu.energy,neu.stats.kills,neu.stats.points]
 const drop=wache.drop,gesund=wache.hp,alt=punkt(wache)
 injure(neu,wache,999,eyes(wache),'m82',leer,{owner:'player',direct:true})
 notice(neu,wache,40);zeit(neu,2)
 assert(wache.resigned&&wache.hp===gesund&&wache.drop===drop)
 assert(len(alt,wache)>.26)
 assert.deepEqual([neu.energy,neu.stats.kills,neu.stats.points],zähler)
 assert.equal(neu.sw.protokoll.filter(q=>q.aktion==='Aufgabe'&&q.figur===wache.id).length,1)
}
console.log('Villa · zwei Sturmtüren, Pause, Fokusschutz, leises Öffnen und Schliessen, Schlafende, Aufgabe und Laden bestanden')
// Kein Stellvertretergeräusch. Derselbe Fehlschuss gegen die Galeriedecke
// mit und ohne Dämpfer erreicht die Gästezimmer hinter der Tür unterschiedlich.
for(const silencer of [true,false]){
 const s=start(),r=s.sw.reserve[1],a=m.nodes.Galerie
 Object.assign(s.p,punkt(a))
 assert(stand(s,a.x,a.y,a.z,.31))
 shot(s,{id:'mp5',silencer,origin:eyes(s.p),type:'shot',pellets:1,yaw:0,pitch:1.2,
  spread:0,damage:18,range:55,seed:12},leer)
 assert.equal(s.stats.shots,1)
 assert.equal(s.stats.hits,0)
 zeit(s,.55)
 assert.equal(r.status,silencer?'bereit':'bestellt')
 assert(r.ids.every(i=>silencer?s.enemies[i].schlaf:s.enemies[i].wecken))
}
const leise=start(),laut=start()
assert.deepEqual(leise.enemies,laut.enemies)
for(const [s,modus] of [[leise,1],[laut,0]]){
 const ergebnis=spielen(s,modus)
 assert(s.sw.done)
 if(modus){
  assert(!s.stats.detections&&!s.stats.kills&&!s.stats.shots&&!s.stats.alarms&&s.p.hp===100)
  assert(s.enemies.every(e=>!e.spotted&&!e.resigned))
  assert(s.sw.reserve.every(r=>r.status==='bereit'))
 }else{
  assert(s.stats.detections>0&&s.stats.alarms>0&&s.stats.shots>0)
  assert(s.sw.reserve[0].ruf>0&&s.sw.reserve[1].ruf>0)
 }
 console.log(JSON.stringify({...ergebnis,sichtungen:s.stats.detections||0}))
}
