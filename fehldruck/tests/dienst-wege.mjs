// node fehldruck/tests/dienst-wege.mjs
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {ai,active,injure,notice,shot,fly,aimHit} from '../combat.js'
import {floorAt} from '../layout.js'
import {stand,path,dist,eyes,face,clear} from '../space.js'
import {stations,station,reserved} from '../dienst-wege.js'
import {restore} from '../save.js'
const dt=1/120,nop=()=>{}
const next=(s,emit=nop)=>{s.t+=dt;ai(s,dt,emit)}
const position=e=>({x:e.x,y:e.y,z:e.z})
let sectors=0,guards=0
for(const [op,groups] of Object.entries(stations)){
 const s=newGame(false,op==='story'?null:op)
 for(const e of s.enemies){
  assert(station(s,e),op+' · Posten '+e.id)
  guards++
  assert(active(s,e),op+' · Posten '+e.id+' fehlt vor dem ersten Kontrollpunkt')
 }
 for(const p of groups.flat()){
  for(const q of [p.cover,p.entry,p.exit,p.back]){
   assert(stand(s,q.x,q.y,q.z,.34),op+' · '+p.name+' '+JSON.stringify(q))
   assert(Math.abs(floorAt(q.x,q.z,q.y,s)-q.y)<.29)
  }
  const route=path(s,p.entry,p.exit,96)
  assert(route.length&&route.length<=12&&dist(route.at(-1),p.exit)<.8,op+' · '+p.name)
  sectors++
 }
}
console.log(sectors+' Schutzbereiche und '+guards+' Posten in '+Object.keys(stations).length+' Karten geprüft.')

// Die Streife hält die letzte Ecke, die Nachtwache nimmt den seitlichen Zugang.
// Ein nachträglich blockierter Zwischenhalt führt zur Wegsuche am Ausgang.
for(const block of [false,true]){
 const s=newGame(false,'tower'),[a,b]=s.enemies,events=[]
 s.t=2;Object.assign(s.p,{x:19,z:36})
 for(const e of s.enemies)e.stun=90
 for(const [i,e] of [a,b].entries())Object.assign(e,{x:18.5+3*i,z:31.7,stun:0,visible:true,check:20,
  yaw:Math.PI,goal:position(s.p),state:'combat',lastSeen:s.t})
 for(const e of [a,b])e.yaw=face(e,s.p)
 const hold=position(b),emit=e=>events.push(e)
 next(s,emit)
 assert(a.wing&&b.edge&&a.wing.partner===b.id&&b.edge.mover===a.id)
 assert(reserved(s,b,a.wing.exit));assert(reserved(s,b,a.flank))
 assert(b.wind-a.wind>=.184)
 const saved=restore(JSON.stringify(s),'tower')
 assert(saved&&saved.enemies[0].wing)
 delete saved.enemies[1].edge
 assert(!restore(JSON.stringify(saved),'tower'))
 if(block)a.flank={x:14,y:0,z:22}
 for(let i=0;i<342;i++){
  const old=position(a)
  next(s,emit)
  assert(dist(a,old)<.03);assert(dist(b,hold)<.02)
  assert(s.enemies.filter(q=>q.wing).length<=1)
 }
 assert(!a.wing&&!b.edge)
 assert(dist(a,{x:12,z:31})<.61)
 assert(events.some(e=>e.type==='watch'&&e.action==='flank'&&e.post==='Empfang und Loge'))
 assert(events.some(e=>e.actor===0&&e.text&&e.pos)&&events.some(e=>e.actor===1&&e.text&&e.pos))
 assert(events.some(e=>e.name==='step'))
}
// Die echte Ostreserve überwindet den Weg um das Regal. Ein unterbrochener
// Ruf erreicht sie nicht. Während der gesamten Probe bleibt der Westlauf frei.
for(const abort of [false,true]){
 const s=newGame(false,'tower'),events=[],emit=e=>events.push(e)
 Object.assign(s,{stage:3,t:10,openAt:1,liftExitAt:1.55})
 s.flags.lift=true;Object.assign(s.p,{x:16,y:10,z:38})
 const radio=s.enemies[16],reserve=s.enemies[18]
 radio.yaw=face(radio,s.p)
 for(const e of s.enemies)if(e!==radio&&e!==reserve)e.stun=99
 for(let i=0;i<75;i++)next(s,emit)
 assert.equal(radio.state,'report');assert(!reserve.dispatch)
 if(abort)injure(s,radio,500,eyes(radio),'grip',emit,{ko:true,owner:'player'})
 for(let i=0;i<1000;i++){
  const old=position(reserve)
  next(s,emit)
  assert(dist(old,reserve)<.03);assert(stand(s,reserve.x,reserve.y,reserve.z,.29))
 }
 assert.equal(s.stats.alarms,abort?0:1)
 assert.equal(events.filter(e=>e.action==='reserve').length,abort?0:1)
 if(abort)assert(!reserve.dispatch&&dist(reserve,reserve.home)<3.2)
 else assert(reserve.dispatch&&dist(reserve,{x:54,z:26.5})<.85)
 assert(stand(s,4,10,26))
}
// Lärm hinter der Logenwand verrät nur die eigene Seite. Ein ferner Ruf
// und ein Geschoss durch Deckung verfolgen keine späteren Bewegungen.
{
 const s=newGame(false,'tower'),e=s.enemies[0]
 Object.assign(s.p,{x:11,z:21})
 Object.assign(e,{x:17,z:21})
 assert(!clear(s,eyes(s.p),eyes(e)))
 notice(s,s.p,10);assert.equal(e.state,'patrol')
 notice(s,s.p,20);assert.equal(e.evidence,'sound');assert(e.goal.x>14)
 injure(s,e,1,{x:16.7,y:1.1,z:21},'mp',nop,{direct:true,owner:'player'})
 assert.equal(e.evidence,'impact');assert(e.goal.x>14)
 const goal={...e.goal};s.p.z=23
 for(let j=0;j<55;j++)next(s)
 assert.deepEqual(e.goal,goal);assert(!e.visible)
}
// Bei einem Magazinwechsel hinter Deckung gehen Kopf und Trefferfläche
// gemeinsam herunter und kehren nach dem Einsetzen wieder zurück.
{
 const s=newGame(false,'tower'),e=s.enemies[0]
 s.t=10
 for(const q of s.enemies)if(q!==e)q.stun=99
 Object.assign(s.p,{x:23,z:35})
 Object.assign(e,{state:'combat',visible:true,lastSeen:10,goal:position(s.p),check:99,
  reload:11.7,cover:position(e),shot:13,seekAt:99,yaw:Math.PI})
 const high=()=>aimHit(s,{x:23,y:1.8,z:35},{x:0,y:0,z:-1},5).victim
 assert.equal(high(),e)
 for(let i=0;i<102;i++)next(s)
 assert(e.duck>.22&&eyes(e).y<1.34);assert.equal(high(),null)
 assert(restore(JSON.stringify(s),'tower'))
 for(let i=0;i<120;i++)next(s)
 assert.equal(e.duck,0);assert.equal(high(),e)
}
// Als Treffer zählt beim Bogen erst der tatsächliche Kontakt. Die Zuordnung
// reist mit dem Geschoss, auch über einen Speicherpunkt hinweg.
for(const player of [false,true]){
 const s=newGame(false,'tower'),e=s.enemies[0],events=[],emit=e=>events.push(e)
 s.energy=0;Object.assign(e,{x:29,y:0,z:41,hp:85})
 shot(s,{type:'shot',id:'bow',origin:eyes(s.p),pellets:1,yaw:0,pitch:0,damage:140,range:13,spread:0,seed:1},emit)
 assert.equal(s.projectiles[0].owner,'player');assert.equal(e.hp,85);assert.equal(s.energy,0)
 if(!player){
  const q=s.projectiles[0]
  delete q.owner
  assert.equal(restore(JSON.stringify(s),'tower'),null,'Neuer Schuss ohne Besitzer')
  // In alten Sicherungen fehlte das ganze Paket der Flug- und Besitzdaten.
  for(const k of ['flight','setup','direction','variant','hand','load','origin','range','alt'])delete q[k]
 }
 const back=restore(JSON.stringify(s),'tower');assert(back)
 for(let n=0;n<32;n++){back.t+=dt;fly(back,dt,emit)}
 assert.equal(back.stats.kills,1);assert.equal(back.energy,player?50:0)
 assert.equal(events.filter(q=>q.type==='blood').length,1)
}
console.log('Flanke, Rückweg, Platzreservierung, Feuerstaffelung, Funkabbruch, Ostaufgang und Pfeilkontakt bestanden.')
