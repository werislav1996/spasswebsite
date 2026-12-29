// node tests/zonen51.mjs · Eintritt auf dem bewegten Körper und 5.1-Reaktionen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {koerper,schnitt,zwischen} from '../impact-pose.js'
import {trefferdetail,gueltigesDetail} from '../impact-zonen.js'
import {validImpact} from '../impact-bestand.js'
import {injure} from '../combat.js'
import {verletzt} from '../impact-dienst.js'
import {restore} from '../save.js'
import {vec,add,len} from '../space.js'

const stumm=()=>{}
function szene(){
 const s=newGame('combat'),e=s.enemies[1]
 s.t=2
 Object.assign(e,{x:18,y:0,z:52,yaw:Math.PI,state:'combat',hp:400})
 Object.assign(s.p,{x:18,z:55})
 return {s,e}
}
function treffe({s,e},zone,ort,id='pistol',optionen={},schaden=20){
 const p=koerper(e,s.t),punkt=typeof ort==='string'?p[ort]:ort||p[zone]
 injure(s,e,schaden,punkt,id,stumm,{direct:true,owner:'player',contact:{zone,grade:1},
  velocity:vec(e.yaw+Math.PI),...optionen})
 return e.impact.last
}
const gesehen=new Set()
for(const yaw of [0,.52,-1.227,Math.PI])for(const duck of [0,.19]){
 const {s,e}=szene()
 Object.assign(e,{yaw,duck})
 const p=koerper(e,s.t)
 function pruefen(zone,punkt,detail,winkel=0){
  const v=vec(yaw+winkel)
  const h=schnitt(e,s.t,add(punkt,v,1),vec(yaw+winkel+Math.PI),2)
  assert.equal(h?.zone,zone,detail)
  assert.equal(h.detail,detail,JSON.stringify([yaw,duck,detail,h]))
  assert(gueltigesDetail(h))
  gesehen.add(detail)
 }
 for(const k of ['L','R']){
  const winkel=k==='L'?-Math.PI/2:Math.PI/2
  const mitte=(a,b,u=.5)=>zwischen(p[a+k],p[b+k],u)
  pruefen('arm'+k,p['shoulder'+k],'shoulder',winkel)
  pruefen('arm'+k,mitte('shoulder','arm',.62),'upperarm',winkel)
  pruefen('arm'+k,mitte('arm','hand',.56),'forearm',winkel)
  pruefen('arm'+k,p['hand'+k],'hand')
  pruefen('leg'+k,mitte('thigh','leg',.36),'thigh',winkel)
  pruefen('leg'+k,p['leg'+k],'knee',winkel)
  pruefen('leg'+k,mitte('leg','foot'),'shin',winkel)
  pruefen('leg'+k,p['foot'+k],'foot',winkel)
 }
 pruefen('head',p.head,'face')
 pruefen('head',p.head,'head',Math.PI)
 pruefen('head',{...p.head,y:p.head.y+.126},'helmet')
 pruefen('chest',p.chest,'back',Math.PI)
 pruefen('chest',p.chest,'chest')
 pruefen('abdomen',p.abdomen,'abdomen')
 const vest=trefferdetail(e,p,'chest',p.chest,vec(yaw),'plate',s.t)
 assert.equal(vest,'vest')
 gesehen.add(vest)
}
assert.equal(gesehen.size,15)
for(const [z,teil,detail] of [['armR','handR','hand'],['armR','shoulderR','shoulder'],['legL','footL','foot'],['legL','legL','knee']]){
 const a=szene(),{s,e}=a,p=koerper(e,s.t)
 e.walk=2.9
 const h=treffe(a,z,teil)
 assert.equal(h.detail,detail)
 assert.equal(h.aktion,'run')
 assert.equal(e.hp,380)
 assert.equal(e.walk,0)
 assert(validImpact(s,e))
 const q=koerper(e,s.t+.17)
 if(detail==='hand'){
  assert.equal(e.impact.hand,-1)
  assert(e.drop&&e.impact.pistol&&!e.impact.missing.armR)
 }else{
  assert(!e.drop)
  if(detail==='shoulder')assert(q.shoulderR.y<p.shoulderR.y-.08&&e.shoulderUntil>s.t)
  if(detail==='knee')assert(q.hip.y<p.hip.y-.08)
  if(detail==='foot')assert(q.footL.y>p.footL.y+.06)
 }
}
for(const optionen of [{through:true,initial:40},{load:'soft'},{contact:{zone:'armR',grade:.22}},{contact:{zone:'shield',grade:1}}]){
 const a=szene()
 treffe(a,'armR','handR','pistol',optionen)
 assert(!a.e.drop&&a.e.impact.hand===1&&a.e.impact.damage.armR<100)
}
{
 const a=szene()
 treffe(a,'armL','handL')
 assert.equal(a.e.impact.damage.armL,55)
 assert(!a.e.drop)
}
for(const [aktion,werte] of [['cover',{cover:{x:18,y:0,z:52}}],['kneel',{duck:.19}],['aim',{wind:.3}],['reload',{reload:3}]]){
 const a=szene(),{s,e}=a
 Object.assign(e,werte)
 const p=koerper(e,s.t)
 const h=treffe(a,'chest')
 assert.equal(h.aktion,aktion)
 const q=koerper(e,s.t+.17)
 if(aktion==='aim')assert(e.shot>s.t+.45)
 if(aktion==='reload')assert(e.reload>3&&len(q.handL,p.handL)>.12)
 if(aktion==='cover'||aktion==='kneel')assert(q.hip.y<p.hip.y-.05)
 assert(validImpact(s,e))
}
{
 const a=szene(),{s,e}=a,p=koerper(e,s.t)
 treffe(a,'abdomen')
 const q=koerper(e,s.t+.17)
 assert(q.head.y<p.head.y-.08&&len(q.handL,q.abdomen)<len(p.handL,p.abdomen))
}
{
 const a=szene(),{s,e}=a,p=koerper(e,s.t)
 const h=treffe(a,'chest',p.chest,'pistol',{velocity:vec(e.yaw)})
 assert.equal(h.detail,'back')
 assert(koerper(e,s.t+.17).head.z>p.head.z+.05)
}
{
 const a=szene(),{s,e}=a,p=koerper(e,s.t)
 treffe(a,'armR',zwischen(p.armR,p.handR,.52))
 assert.equal(e.impact.last.detail,'forearm')
 const q=koerper(e,s.t+.17)
 assert(len(q.handR,q.chest)<len(p.handR,p.chest))
}
{
 const a=szene(),{e,s}=a
 treffe(a,'legL')
 treffe(a,'legL')
 assert.equal(e.impact.posture,'fall')
 e.impact.posture='ground'
 e.rescuedBy=2;e.wasDragged=s.t
 const p=koerper(e,s.t),q=koerper(e,s.t+.23)
 assert(p.hip.y>.15&&p.head.y>q.head.y&&p.handR.y>q.handR.y)
}
{
 const a=szene(),{s,e}=a,p=koerper(e,s.t)
 const h=treffe(a,'legR',zwischen(p.legR,p.footR,.53),'eagle')
 assert.equal(h.detail,'shin')
 assert.equal(e.impact.posture,'fall')
 s.t+=.95
 verletzt(s,e,1/120,stumm,stumm,()=>false)
 assert.equal(e.impact.posture,'crawl')
 assert(e.impact.crawlUntil>s.t)
}
{
 const {e,s}=szene()
 e.burn={anchor:'chest',id:'flamer',stark:true,since:s.t}
 const griff=koerper(e,s.t+.25),wurf=koerper(e,s.t+.355)
 assert(len(griff.hip,griff.handL)<.16)
 assert(len(wurf.hip,wurf.handL)>.55)
 assert(Math.abs(len(wurf.handL,wurf.armL)-.315)<.001)
}
console.log('15 Kontaktzonen, Körperseiten, Schusshand, Schutz, Haltungen und gezogene Bodenpose bestanden.')
{
 const s=newGame(false,'tower'),e=s.enemies[1]
 s.t=2
 const p=koerper(e,s.t)
 for(let i=0;i<5;i++)treffe({s,e},'legL',zwischen(p.legL,p.footL,.12+.17*i),'pump',{serial:6},1)
 const [a]=e.impact.spuren
 assert.equal(a.art,'garbe')
 assert.equal(a.koerner.length,21)
 assert.deepEqual(restore(JSON.stringify(s),s.op).enemies[1].impact,e.impact)
 for(const fehler of [{koerner:[0]},{koerner:[1,0,0,0,0,0,0]},{koerner:[0,0,0,0,0,0,2]},{koerner:a.koerner.concat(a.koerner)},{detail:'hand'}]){
  e.impact.spuren[0]={...a,...fehler}
  assert(!validImpact(s,e))
 }
 e.impact.spuren[0]=a
 e.impact.last.detail='helmet'
 assert(!restore(JSON.stringify(s),s.op))
 delete e.impact.last.detail
 e.impact.last.aktion='aktion'
 assert(!validImpact(s,e))
 delete e.impact.last.aktion;delete a.detail;delete a.koerner
 assert(restore(JSON.stringify(s),s.op))
}
console.log('Kompakte Garbe, prüfbare Detailkennungen und Altstand bestanden.')

// Das Modell benutzt den registrierten Trefferpunkt, auch wenn die
// betroffene Uniform inzwischen von der Wache getrennt liegt.
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
await import('../../assets/cast/three.min.js')
const {cast}=await import('../actors.js')
const bilder=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const a=szene(),{s,e}=a,crew=cast(new THREE.Scene(),bilder,s),r=crew.rigs[e.id]
const farbe=gruppe=>r.aufdruck?.find(q=>q.mesh.parent===gruppe)?.daten
function bild(gore='extreme',blutmenge=1){
 const vorher=JSON.stringify(e)
 crew.update(s,0,{gore,blutmenge})
 r.root.updateMatrixWorld(true)
 assert.equal(JSON.stringify(e),vorher)
 for(const q of r.aufdruck||[]){
  assert(q.mesh.matrixWorld.elements.every(Number.isFinite))
  assert(q.daten.anzahlSpuren.value<=16)
 }
}
bild()
const p=koerper(e,s.t)
treffe(a,'head',add(p.head,vec(e.yaw),.183))
treffe(a,'head',{...p.head,y:p.head.y+.145})
treffe(a,'armL','handL')
treffe(a,'legL','footL')
for(let i=0;i<5;i++)treffe(a,'chest',{...p.chest,x:p.chest.x-.124+.063*i},'pump',{serial:28},1)
bild()
assert.equal(farbe(r.body).anzahlSpuren.value,4)
assert.equal(farbe(r.body).extrem.value,1)
assert.equal(Math.floor(farbe(r.mimic.helmet).strahl.value[0].w),4)
assert.equal(Math.floor(farbe(r.mimic.face).strahl.value[0].w),6)
assert(farbe(r.limbs[1].wrist)&&farbe(r.limbs[1].fuss))
bild('full',.43)
assert.equal(farbe(r.body).druckfarbe.value,.43)
assert.equal(farbe(r.body).extrem.value,0)
bild('extreme',0)
assert(!farbe(r.mimic.face))
assert(farbe(r.mimic.helmet))
assert(r.aufdruck.every(q=>q.daten.druckfarbe.value===0))
treffe(a,'armL','handL','m82')
assert(e.impact.missing.armL&&e.parts.armL)
bild()
const teil=r.extras.get('Lose Teile · armL')
assert(teil.visible&&farbe(teil.ende)&&farbe(teil.bend))
assert(!farbe(r.limbs[1].wrist))
assert(e.impact.spuren.some(q=>q.zone==='armL'&&q.art==='gross'))
const saum='Stoffrand · armL'
assert.equal(r.extras.get(saum).userData.vorlage,'Saum')
bild('extreme',0)
assert.equal(r.extras.get(saum).userData.vorlage,'Trocken')
bild('reduced')
assert(!teil.visible&&!farbe(teil.ende)&&r.limbs[1].arm.visible)
bild('full')
assert(teil.visible&&farbe(teil.ende)&&!r.limbs[1].arm.visible)
assert.equal(r.extras.get(saum).userData.vorlage,'Saum')
s.enemies[e.id]=szene().e
bild()
assert(!teil.visible&&!r.aufdruck.length)
const frisch=s.enemies[e.id],oben=koerper(frisch,s.t).head
treffe({s,e:frisch},'head',{...oben,y:oben.y+.153},'m82',{},240)
assert(frisch.impact.missing.head&&frisch.parts.helmet)
bild()
const ab=r.extras.get('Lose Teile · helmet')
assert(ab.visible&&farbe(ab.shell)&&!r.head.visible)
console.log('Comic-Gesicht, Helm, Hände, Schuhe, Schrotmuster, abgelöste Uniform, trockene Nähte und Slotwechsel bestanden.')
