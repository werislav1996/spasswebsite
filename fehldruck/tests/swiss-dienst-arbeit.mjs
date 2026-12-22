// Beobachtungen an der normalen Weltsimulation und isolierte Reize.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {len,add,vec,eyes} from '../space.js'
import {notice,injure} from '../combat.js'
import {lesen} from '../swiss-lauf.js'
import {haendeHoch} from '../swiss-dienst.js'
const dt=1/120,leer=()=>{}
function start(n){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'))
 s.difficulty='normal'
 return s
}
function zeit(s,dauer){
 for(let i=0;i<Math.round(dauer/dt);i++)step(s,{},dt,leer)
}
const uebergabe=s=>s.sw.protokoll.filter(q=>q.aktion.startsWith('Übergabe'))
for(const [n,id,partner] of [[2,13,12],[4,6,5]]){
 const s=start(n)
 zeit(s,1.5)
 assert.equal(uebergabe(s).length,1)
 const neu=lesen(JSON.stringify(s));assert(neu)
 zeit(neu,.8)
 assert.deepEqual(uebergabe(neu),uebergabe(s))
 for(const aenderung of [e=>e.sw.dienst.index=987,e=>e.sw.dienst.richtung=0,e=>e.sw.dienst.beleg=123,e=>e.sw.dienst.geste=-1,e=>e.sw.wache++,e=>e.sw.gerät='Falsch']){
  const falsch=structuredClone(s)
  aenderung(falsch.enemies[id])
  assert(!lesen(JSON.stringify(falsch)))
 }
 const allein=start(n),q=allein.enemies[partner]
 injure(allein,q,999,eyes(q),'m82',leer,{owner:'player',direct:true})
 zeit(allein,1.5)
 assert(!uebergabe(allein).length&&!q.hp)
 console.log(s.op,'· Übergabe, Laden, ungültige Abläufe und Ausfall des Partners')
}
{
 const s=start(4),e=s.enemies[5]
 zeit(s,9.6)
 notice(s,add(e,vec(e.yaw),2.1),13)
 zeit(s,.3)
 assert(e.evidence==='sound'&&e.sw.dienst.anlass==='Einsatz'&&!e.sw.dienst.geste)
 const neu=lesen(JSON.stringify(s));assert(neu)
 zeit(neu,21)
 const wache=neu.enemies[e.id]
 assert(wache.state==='patrol'&&wache.sw.dienst.anlass==='Schicht')
 assert(len(wache,wache.home)<.47&&wache.sw.dienst.geste>s.t)
 console.log(s.op,'· Geräusch, Nachsehen, Laden und Rückkehr zur Tätigkeit')
}
for(const [n,id] of [[2,0],[8,1]]){
 const s=start(n)
 zeit(s,3.5)
 assert(s.sw.freigabe>=2&&s.sw.freigabe<2.2)
 const neu=lesen(JSON.stringify(s));assert(neu)
 zeit(neu,1)
 assert.equal(neu.sw.freigabe,s.sw.freigabe)
 assert.equal(neu.sw.protokoll.filter(q=>q.aktion==='Durchfahrt freigegeben').length,1)
 const alarm=start(n),e=alarm.enemies[id]
 e.stun=4
 zeit(alarm,3)
 assert(alarm.sw.freigabe==null)
}
for(let n=1;n<=12;n++)if(n!==4){
 const s=start(n),e=s.enemies.find(q=>!q.board&&!q.shield)
 e.visible=true;e.suspicion=.98;s.w.aim=1
 assert(!haendeHoch(s,e,leer,()=>assert.fail('Aufgabe in '+s.op)))
}
for(const [n,key] of [[1,'swiss01/C/13'],[9,'swiss09/A/5']]){
 const s=start(n),e=s.enemies.find(q=>q.posten===key),ziel={...e.sw.runde}
 let minimum=len(e,ziel),alarm
 for(let i=0;i<280*120&&s.mode==='play';i++){
  step(s,{dx:0,dy:0,x:0,z:0},dt,leer)
  minimum=Math.min(minimum,len(e,ziel))
  if(e.sw.dienst.anlass==='Einsatz')alarm??=s.t
 }
 assert(minimum<.47)
 assert(s.mode==='play'||alarm&&s.stats.detections>0)
 console.log(key,s.mode,+s.t.toFixed(1),'s · Zielabstand',+minimum.toFixed(2),'m · Alarm',alarm?.toFixed(2)||'–')
}
