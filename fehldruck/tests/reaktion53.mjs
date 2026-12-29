// 5.3d/g · Bewegungswechsel, Schutzreflexe und Klangquellen.
import assert from 'node:assert/strict'
import {alle142} from './arsenal142-liste.mjs'
import {loadTypes} from '../munition.js'
import {profil53} from '../reaktionsprofil53.js'
import {klasseVon} from '../werkstatt-klassen.js'
import {newGame} from '../mission.js'
import {ai,injure,shot} from '../combat.js'
import {MODULE,loadedSpec} from '../weapons.js'
import {restore} from '../save.js'
import {koerper} from '../impact-pose.js'
import {eyes,vec,len} from '../space.js'
import {vorbeiflug53} from '../dienst-reflex53.js'
import {reflex53} from '../reaktion53.js'
import {bank53,kontakt53,ruf53,fall53} from '../audio/reaktion53.js'
import {rufe53} from '../audio/rufe53.js'
import {rufe52} from '../audio/rufe52.js'

const vorlage=newGame(),laden=s=>restore(JSON.stringify(s),s.op)
function szene(){
 const s=structuredClone(vorlage),e=s.enemies[0],log=[],emit=q=>log.push(q)
 s.t=s.uiTime=10;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=e.group
 Object.assign(s.p,{x:17,z:63,yaw:0})
 Object.assign(e,{x:17.65,z:55,yaw:Math.PI,state:'combat',visible:true,shot:23,lastSeen:s.t,goal:{x:17,y:0,z:63}})
 for(const q of s.enemies)if(q!==e)q.stun=100
 const treffen=(zone,detail,serial=1,id='pistol')=>injure(s,e,18,koerper(e,s.t)[zone],id,emit,
   {direct:true,owner:'player',source:eyes(s.p),serial,contact:{zone,detail,grade:1},velocity:vec(0)})
 const tick=(n,hz=120)=>{for(let j=0;j<n;j++){s.t+=1/hz;s.uiTime=s.t;ai(s,1/hz,emit)}}
 return {s,e,log,emit,treffen,tick}
}

// Die Garbe ist eine Reaktion, zwei schnelle Schüsse aus derselben
// Waffe hingegen übernehmen beim zweiten Kontakt den laufenden Übergang.
{
 const {s,e,treffen}=szene()
 treffen('armL','shoulder')
 s.t+=.096;s.uiTime=s.t
 const vorher=koerper(e,s.t)
 treffen('abdomen','abdomen',2)
 assert(e.nachlauf53)
 const jetzt=koerper(e,s.t)
 for(const k of ['head','chest','handL','handR','eye','footL','muzzle'])
  assert(len(jetzt[k],vorher[k])<1e-6,k)
 const q=laden(s);assert(q)
 assert.deepEqual(koerper(q.enemies[0],s.t+.073),koerper(e,s.t+.073))
 assert(koerper(e,s.t+.19).head.y<vorher.head.y)
 e.nachlauf53.werte[4]=12;assert(!laden(s))
}
{
 const {s,e,treffen}=szene()
 treffen('chest','chest',7,'pump')
 s.t+=.016
 treffen('abdomen','abdomen',7,'pump')
 assert(!e.nachlauf53)
}
for(const hz of [30,60,120]){
 const {s,e,emit,log,tick}=szene()
 shot(s,{...loadedSpec('pistol',null,'normal'),id:'pistol',load:'normal',hand:'R',serial:1,
  owner:'player',type:'shot',origin:eyes(s.p),yaw:0,pitch:0,spread:0,seed:135,alt:false,zug:1},emit)
 assert.equal(e.vorbei53?.aktiv,false)
 assert(laden(s))
 tick(hz/6,hz)
 assert(reflex53(e,s.t)>.9)
 const p=koerper(e,s.t)
 assert(p.head.y<1.55&&p.handL.y>1.3)
 assert(laden(s))
 tick(hz,hz)
 assert.equal(reflex53(e,s.t),0)
 assert.equal(s.stats.hits,0)
 assert.equal(log.filter(q=>q.detail?.action==='duck').length,1)
 e.vorbei53.seite=0;assert(!laden(s))
}
{
 const {s,e,treffen,tick,log}=szene(),probe=d=>vorbeiflug53(s,eyes(s.p),vec(0),{d},{id:'mp'},q=>q===e)
 probe(4)
 assert.equal(e.vorbei53,undefined,'Hindernis vor dem Ziel')
 probe(12)
 treffen('chest','chest')
 tick(18)
 assert(!e.vorbei53&&!log.some(q=>q.detail?.action==='duck'),'Spätere Körner haben Vorrang')
}
{
 const {s,e,treffen,log}=szene()
 e.reload=s.t+1.43
 const ammo=e.ammo
 treffen('armL','forearm')
 assert(e.reload>s.t+2.1&&e.impact.last.lader53)
 assert(log.some(q=>q.text==='Magazin verloren!'))
 assert(laden(s))
 s.t+=.024
 treffen('chest','chest',2)
 assert.equal(e.zeug51.filter(t=>t.art==='magazin').length,1)
 assert.equal(e.ammo,ammo)
}
{
 const {s,e,treffen,log}=szene()
 e.walk=3.5
 treffen('legR','knee')
 const a=koerper(e,s.t+.1675),b=koerper(e,s.t+.5025)
 assert(a.footR.y>a.footL.y&&b.footL.y>b.footR.y)
 assert(log.some(q=>q.detail?.action==='taumeln'))
}
{
 const {s,e,emit,log,tick}=szene(),q=s.enemies[2]
 Object.assign(q,{x:e.x,z:e.z+1.5,y:e.y,group:e.group,stun:0})
 injure(s,q,200,koerper(q,s.t).chest,'pistol',emit,{owner:'player',direct:true,contact:{zone:'chest'}})
 assert(e.panik53&&laden(s))
 assert(!log.some(q=>q.text==='Mann getroffen!'))
 tick(32)
 assert(log.some(q=>q.text==='Mann getroffen!'))
 assert(!e.panik53)
}

// Die Werkstatt ist die einzige Quelle für die Familienzuordnung.
// Dieselbe Stärke macht die Kurve unabhängig vom HP-Schaden vergleichbar.
const familien=new Set(),bahnen=new Set(),toene=new Set()
let anzahl=0
for(const id of [...alle142,...Object.keys(MODULE)]){
 if(alle142.includes(id))familien.add(klasseVon.get(id).key)
 for(const load of loadTypes(id)){
  const p=profil53(id,load)
  assert(p.ton>0&&p.pegel>=0&&p.dauer>p.spitze)
  const e={x:0,y:0,z:0,yaw:0,impactYaw:0,hp:85,impactWeight:.65,
   impact:{posture:'stand',damage:{},missing:{},last:{id,load,at:1,zone:'chest',detail:'chest'},flinchUntil:1.35}}
  const weg=[.041,.082,.133,.23,.41].map(dt=>koerper(e,1+dt).chest.z)
  assert(weg.every(Number.isFinite))
  bahnen.add(weg.join())
  toene.add(p.ton)
  anzahl++
 }
}
assert.equal(anzahl,620);assert.equal(familien.size,12)
// Eine Rückkehr zur reinen Klassenabstimmung muss trotz gültiger IDs auffallen.
assert(bahnen.size>=500&&toene.size>=400)
console.log(alle142.length,'Modelle,',anzahl,'Ladungen,',bahnen.size,'Kurven und',toene.size,'Klangabstimmungen.')
const clips=new Map(),proben=new Set()
bank53({createBuffer(n,length,hz){
 assert.equal(n,1);assert.equal(hz,32000)
 const pcm=new Float32Array(length)
 return {getChannelData:()=>pcm}
}},clips)
for(const [name,b] of clips){
 const pcm=b.getChannelData(0)
 assert(pcm.every(q=>Number.isFinite(q)&&Math.abs(q)<.69),name)
 assert(pcm.reduce((sum,q)=>sum+q*q,0)/pcm.length>.0005,name)
 assert(pcm[0]===0&&pcm.at(-1)===0,name)
 proben.add(pcm.slice(680,811).join())
}
assert.equal(proben.size,38)
for(const m of ['wet','metal','glass','wood','filz','earth','snow','concrete'])assert(clips.has('r53'+fall53(m)+'0'))
for(const d of [{id:'m82'},{id:'pistol'},{id:'mp',material:'visor'},{id:'k31',helm:true},{id:'bow'},{id:'pump'}])
 assert(clips.has('r53'+kontakt53(d)+'1'))
const alle=new Set([...Object.keys(rufe52),...Object.keys(rufe53)])
for(const rolle of ['Wache','Streife','Wachleiter'])for(const k of alle){
 const text=k.split('/')[2]
 const ab=Array.from([0,3],id=>ruf53(rolle,{id},text,alle))
 assert(ab.every(k=>alle.has(k))&&ab[0]!==ab[1])
}
console.log('Übergänge, Ladestopp, Schritte, Reaktionszeit und Vorbeiflug bei 30/60/120 Hz, 38 Geräusche und 150 besetzte Rufe bestanden.')
