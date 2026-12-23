// Ein einziger Anmarsch mit dem regulären Spieler. Die Bildtakte wiederholen
// dieselbe per Eingabe erreichte Position. Keine Korrektur des Spielzustands.
import assert from 'node:assert/strict'
import {karte} from '../swiss-karte.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {step} from '../mission.js'
import {angle,dist,face} from '../space.js'
import {spielen} from './swiss-weg.mjs'
import {anschriften,r17Bildbeginn,r17Gezeichnet,r17Lesen,r17Text} from '../swiss-zuerich-r17.js'

const m=karte('swiss01'),b=m.props.find(p=>p.type==='ausgabe')
const kalt=anschriften(b)
assert.equal(kalt.length,3)
for(const q of kalt)assert(Object.values(q).every(Number.isFinite))
assert.equal(kalt[0].z,b.z-b.d/2-.09)
assert.equal(kalt[0].y,b.y-b.h/2+1.73)
assert.deepEqual(kalt.map(q=>Math.round(Math.sin(q.a))),[0,-1,1])
assert.deepEqual(anschriften({...b,low:NaN,back:NaN}),kalt)
const db=new Map(),spiel=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
const s=spiel.start(1,false,'normal')
assert.deepEqual(anschriften(b),kalt)
let ab,zeichen=0
const dt=1/120
spielen(s,1,e=>{if(e.text===r17Text)zeichen++},{
 nachTakt(q){if(!ab&&dist(q.p,m.exit)<34)ab=JSON.stringify(q)}
})
assert.equal(zeichen,1)
assert.equal(s.mode,'report')
const weg=lesen(ab)
assert(weg&&!weg.sw.evidence)
function gehen(q,z,rueck=false){
 for(let i=0;i<1800&&dist(q.p,z)>.22;i++){
  const dx=angle(face(q.p,z)+(rueck?Math.PI:0)-q.p.yaw)
  step(q,{dx,dy:-q.p.pitch,z:rueck?-1:1,sprint:!rueck},dt)
 }
 assert(dist(q.p,z)<=.22)
}
gehen(weg,{x:302,z:300},true)
for(let i=0;i<120;i++)step(weg,{},dt)
assert(!weg.sw.evidence&&weg.mode==='play')
const start=JSON.stringify(weg)
for(const k of [4,2,1])for(let versatz=0;versatz<k;versatz++){
 let q=lesen(start),t=0,an=null,hinweise=0
 const vorzeichen=Math.sign(angle(face(q.p,kalt[1])-q.p.yaw))
 while(q.mode==='play'&&t<600){
  const n=t===0&&versatz?versatz:k
  r17Bildbeginn(q,n*dt)
  for(let j=0;j<n;j++)step(q,q.sw.evidence?{}:{dx:vorzeichen*.014},dt,e=>{if(e.text===r17Text)hinweise++})
  t+=n
  if(q.mode==='play'&&r17Lesen(q)){
   an??=t
   r17Gezeichnet(q,true)
  }
 }
 assert(an!==null&&t-an>=180&&t-an<180+k)
 assert.equal(hinweise,1)
 assert.equal(q.mode,'report')
 console.log(120/k,'Hz, Versatz',versatz,'·',t-an,'sichtbare Takte')
}
// Aktive Zeit wird erst nach Rückmeldung angerechnet. Bei Unterbrechung
// und Wiederladen darf es weder eine zweite Meldung noch ein Zeitloch geben.
let q=lesen(start)
r17Bildbeginn(q,0)
step(q,{dx:angle(face(q.p,kalt[1])-q.p.yaw)},dt)
assert(r17Lesen(q))
r17Bildbeginn(q,12)
assert(!q.sw.r17Sicht)
r17Gezeichnet(q,true)
r17Bildbeginn(q,.5)
r17Gezeichnet(q,false)
r17Bildbeginn(q,12)
assert.equal(q.sw.r17Sicht,.5)
q=lesen(JSON.stringify(q))
assert(q&&q.sw.evidence)
r17Bildbeginn(q,100)
assert.equal(q.sw.r17Sicht,.5)
gehen(q,{x:300,z:291})
assert(r17Lesen(q)&&q.mode==='play')
r17Gezeichnet(q,true)
r17Bildbeginn(q,1)
step(q,{},dt)
assert(!r17Lesen(q)&&q.sw.evidence&&q.mode==='play')
const ungueltig=JSON.parse(JSON.stringify(q))
ungueltig.sw.r17Sicht=1.501
assert.equal(lesen(JSON.stringify(ungueltig)),null)
for(let i=0;i<750&&q.mode==='play';i++)step(q,{dx:angle(face(q.p,m.exit)-q.p.yaw),z:1,sprint:true},dt)
assert.equal(q.mode,'report')
assert(dist(q.p,m.exit)<=3.25)
console.log('F5, Pause, Sichtzeit, Rückkehr und Abschluss ohne weitere Eingabe geprüft.')
