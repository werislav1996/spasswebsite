// Isolierte Sicht- und Schussproben. S2 und S3 erreichen ihre Stellungen
// über die tatsächliche Treppe bzw. den Flug und Ausstieg der R2-Besatzung.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {talSchritt,talAbfangen} from '../swiss-adlerauge-tal.js'
import {clear,eyes,len} from '../space.js'
import {duty,posts} from '../dienst.js'
import {ai,notice} from '../combat.js'
const dt=1/120
const stellung={14:[-14,-1.45],17:[0,-2.2],31:[14,-1.45]}
const platz=(s,[x,z])=>Object.assign(s.p,{x,y:36,z,ground:true,eye:1.65})
const alarm=s=>s.sw.adlerauge.warnung
const schutz=s=>s.p.hp+s.p.armor
function vorbereiten(id,stufe='normal'){
 const s=newGame(false,'swiss13')
 s.difficulty=stufe
 s.stage=s.sw.phase=s.sw.reached=3
 const e=s.enemies[id]
 // Die anderen Posten werden nur in der isolierten Schussprobe entwaffnet.
 for(const w of s.enemies)if(w.id!==id&&w.id!==31)w.disarmed=true
 const a=s.sw.adlerauge,stationen=[],weg=[]
 if(id===31)assert.equal(e.board,'swiss13/R2')
 while(!e.stellung){
  s.t+=.05
  const vor={x:e.x,y:e.y,z:e.z}
  talSchritt(s,.05,()=>{})
  s.stage=s.sw.phase=s.sw.reached
  if(a.zug.alarm)for(const q of a.zug.alarm.quellen)if(typeof q==='string')talAbfangen(s,q)
  if(!e.board){
   assert(len(e,vor)<.5)
   stationen.push(e.y)
   weg.push(e.talweg)
  }
  assert(s.t<120)
 }
 if(id===17)assert(stationen.some(y=>y>13&&y<19)&&weg.includes(2))
 if(id===31)assert(e.ausstieg!=null&&!e.board&&stationen.some(y=>y>11&&y<14))
 platz(s,stellung[id])
 assert(clear(s,eyes(e),eyes(s.p))&&clear(s,eyes(s.p),eyes(e)))
 return s
}
function takt(s,events){
 s.t+=dt
 ai(s,dt,e=>events.push({...e,t:s.t}))
 assert(s.enemies.filter(e=>e.kind==='sniper'&&e.wind>s.t).length<=1)
}
for(const id of [14,17,31]){
 const s=vorbereiten(id),anfang=schutz(s),e=s.enemies[id],events=[]
 assert.equal(duty(e,s),posts.sniper)
 for(let j=0;j<120*11&&schutz(s)===anfang;j++)takt(s,events)
 assert(schutz(s)<anfang&&s.p.hp>0,'Schaden S'+id)
 const warnungen=events.filter(q=>q.name==='scopeWarn'),schuss=events.filter(q=>q.type==='hostile'&&q.attacker===id)
 assert.equal(schuss.length,id===14?2:1)
 assert.equal(warnungen.length,schuss.length)
 assert(schuss.every((q,i)=>q.t-warnungen[i].t>=1.5-1e-7))
 if(id===14){
  assert(s.sw.adlerauge.warnschuss)
  assert(len(schuss[0].end,s.p)<5)
  assert(len(schuss[0].end,eyes(s.p))>.45)
 }
 if(id===17){
  assert(e.wechsel)
  let bewegung=false
  for(let k=0;k<1500;k++){
   s.t+=dt;talSchritt(s,dt,()=>{})
   if(!e.stellung)bewegung=true
   if(e.umgesetzt&&e.stellung)break
  }
  assert(bewegung&&e.stellung&&e.umgesetzt&&e.x===16)
 }
 console.log('Schütze',id,'Warnzeiten',schuss.map((q,i)=>(q.t-warnungen[i].t).toFixed(3)),'Schaden',anfang-schutz(s))
}
{
 const s=vorbereiten(14),w=s.enemies[14]
 const alt=structuredClone(w.goal)
 notice(s,{x:-13.62,y:37.55,z:-1.39},148,false,'shot',-1)
 assert.deepEqual([w.akustik.x,w.akustik.z],[-14,0])
 assert.deepEqual(w.goal,alt)
}
{
 const s=vorbereiten(14),events=[]
 for(let j=0;j<300&&!alarm(s);j++)takt(s,events)
 assert(alarm(s))
 const ziel=structuredClone(s.enemies[14].goal),links=structuredClone(s),rechts=structuredClone(s)
 for(const [q,x] of [[links,-14],[rechts,14]]){
  platz(q,[x,6])
  for(let j=0;j<300;j++)takt(q,[])
  assert(!alarm(q))
  assert.deepEqual(q.enemies[14].goal,ziel)
 }
 assert.equal(links.enemies[14].yaw,rechts.enemies[14].yaw)
 platz(s,[2.5,2.45])
 for(let j=0;j<300;j++)takt(s,events)
 assert(!alarm(s)&&events.every(e=>e.type!=='hostile'))
 platz(s,stellung[14]);takt(s,events)
 assert(alarm(s))
 const daher=eyes(s.p)
 s.clouds.push({...daher,until:s.t+3})
 takt(s,events)
 assert(!alarm(s))
 s.clouds.length=0;takt(s,events)
 assert(alarm(s).ab===s.t)
}
for(const stufe of ['easy','normal','hard']){
 const s=vorbereiten(14,stufe),v=schutz(s),ev=[]
 s.sw.adlerauge.warnschuss=true
 for(let j=0;j<120*7&&schutz(s)===v;j++){
  step(s,{slowPress:j===0,focusEnabled:true},dt,e=>ev.push({...e,t:s.t}))
 }
 assert(s.focusUsed)
 const schuss=ev.find(e=>e.type==='hostile'&&e.attacker===14),warn=ev.find(e=>e.name==='scopeWarn')
 assert(warn&&schuss&&schuss.t-warn.t>=({easy:2.1,normal:1.5,hard:1.25})[stufe]-1e-7)
 assert(schutz(s)<v)
}
const alt=newGame(false,'swiss07')
assert.equal(duty(alt.enemies.find(e=>e.kind==='sniper'),alt).range,45)
console.log('Sichtabbruch, zwei verdeckte Wege, Rauch, Pult, Fokus und Grundprofil geprüft')
