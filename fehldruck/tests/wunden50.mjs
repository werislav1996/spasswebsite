// node tests/wunden50.mjs · Physischer Kontakt, Bestand und sichtbares Modell.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure,aimHit} from '../combat.js'
import {koerper,zonen} from '../impact-pose.js'
import {gueltigeWunden} from '../impact-wunden.js'
import {restore} from '../save.js'
import {rank} from '../dienst.js'

const stumm=()=>{},v={x:0,y:0,z:-1}
function szene(){
 const s=newGame('combat'),e=s.enemies[1]
 s.t=1
 Object.assign(e,{x:18,y:0,z:52,yaw:Math.PI,state:'combat'})
 Object.assign(s.p,{x:18,z:55})
 return {s,e}
}
function treffen(s,e,zone,id='pistol',punkt,optionen={}){
 injure(s,e,4,punkt||koerper(e,s.t)[zone],id,stumm,{direct:true,owner:'player',
  contact:{zone,grade:1},velocity:v,...optionen})
}
for(const yaw of [0,Math.PI,.56,-2.38]){
 const {s,e}=szene()
 e.yaw=yaw
 for(const zone of zonen)treffen(s,e,zone)
 assert.deepEqual(e.impact.spuren.map(a=>a.zone),zonen)
 assert(gueltigeWunden(s,e))
}
{
 const {s,e}=szene(),p=koerper(e,s.t).chest
 for(let i=0;i<10;i++)treffen(s,e,'chest','pump',{...p,x:p.x-.151+.031*i},{serial:8})
 assert.equal(e.impact.spuren.length,1)
 const [garbe]=e.impact.spuren
 assert.equal(garbe.art,'garbe')
 assert(garbe.r>.1)
}
{
 const {s,e}=szene(),p=koerper(e,s.t).chest
 for(let i=0;i<12;i++)treffen(s,e,'chest','mp',{...p,x:p.x-.12+i%4*.077,y:p.y+Math.floor(i/4)*.068},{serial:i})
 assert.equal(e.impact.spuren.length,12)
 assert(gueltigeWunden(s,e))
 const neu=structuredClone(e)
 for(const patch of [{garbe:null},{zone:'nase'},{art:'stahl'},{zeit:s.t+1},{nx:20},{r:0},{x:Infinity},{y:-2},{unten:true}]){
  neu.impact.spuren[0]={...e.impact.spuren[0],...patch}
  assert(!gueltigeWunden(s,neu))
 }
 neu.impact.spuren=e.impact.spuren.concat(e.impact.spuren)
 assert(!gueltigeWunden(s,neu))
 delete neu.impact.spuren
 assert(gueltigeWunden(s,neu))
}
{
 const {s,e}=szene(),p=koerper(e,s.t).chest
 const h=aimHit(s,{...p,z:p.z+1.4},v,2)
 assert.equal(h.victim,e)
 assert.equal(h.contact.zone,'chest')
 treffen(s,e,'chest','m82',h.at,{contact:h.contact})
 const [ein,aus]=e.impact.spuren
 assert.equal(aus.art,'aus')
 assert(ein.z>0&&aus.z<0&&ein.nz>.9&&aus.nz<-.9)
 assert(aus.r>ein.r)
 // Das Loch in der Kiste vor dem Treffer ist kein Nachweis am Körper.
 const q=szene()
 treffen(q.s,q.e,'chest','m82',h.at,{through:true,initial:244,contact:h.contact})
 assert.equal(q.e.impact.spuren.length,1)
}
{
 const {s,e}=szene()
 treffen(s,e,'chest','pistol',null,{load:'soft'})
 assert.equal(e.impact.spuren,undefined)
 treffen(s,e,'armR','pistol',null,{contact:{zone:'shield',grade:1}})
 assert.equal(e.impact.spuren,undefined)
 treffen(s,e,'chest','pistol',null,{explosive:true})
 assert.equal(e.impact.spuren[0].art,'spreng')
 treffen(s,e,'abdomen','grenade',null,{direct:false,explosive:true,druck:9,exposure:{armL:16}})
 assert.equal(e.impact.spuren.at(-1).zone,'armL')
}
{
 const s=newGame(false,'tower')
 s.t=2
 const e=s.enemies.find(q=>rank(q,s)&&!q.shield)
 assert(e)
 e.yaw=Math.atan2(s.p.x-e.x,e.z-s.p.z)
 treffen(s,e,'chest')
 assert(e.vest>0)
 assert.equal(e.impact.spuren[0].art,'metall')
}
{
 const s=newGame(false,'tower'),e=s.enemies[1]
 s.t=5
 treffen(s,e,'legL')
 treffen(s,e,'armR')
 treffen(s,e,'abdomen')
 const lesen=()=>restore(JSON.stringify(s),s.op)
 assert.deepEqual(lesen().enemies[1].impact.spuren,e.impact.spuren)
 e.impact.spuren[0].nx=25
 assert.equal(lesen(),null)
 delete e.impact.spuren
 assert(lesen())
}
console.log('7 Zonen, Ausrichtung, zwölf separate Kontakte, Schrot, Schutz, Eintritt/Austritt und Spielstand bestanden.')

globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
await import('../../assets/cast/three.min.js')
const {cast}=await import('../actors.js')
const {trefferStoff}=await import('../impact-stoff.js')
const bilder=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const {s,e}=szene(),crew=cast(new THREE.Scene(),bilder,s),r=crew.rigs[e.id]
const camera=new THREE.PerspectiveCamera(58,1,.05,86)
function zeigen(gore='full',d=3){
 const vor=JSON.stringify(e)
 camera.position.set(e.x,1.42,e.z+d)
 camera.lookAt(e.x,1.42,e.z);camera.updateMatrixWorld()
 crew.update(s,0,{gore,camera,viewHeight:640})
 r.root.updateMatrixWorld(true)
 assert.equal(JSON.stringify(e),vor)
 for(const {mesh,daten} of r.aufdruck||[]){
  assert(mesh.isMesh&&mesh.material.name==='Treffer · Uniform')
  assert(mesh.matrixWorld.elements.every(Number.isFinite))
  assert(daten.anzahlSpuren.value<=16)
 }
}
zeigen()
const uniform=r.details.map(([m])=>m.material)
const p=koerper(e,s.t)
const mitte=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2})
treffen(s,e,'legL','pistol',mitte(p.legL,p.footL))
treffen(s,e,'armR','pistol',mitte(p.armR,p.handR))
treffen(s,e,'abdomen')
const vorher=structuredClone(e.impact.spuren)
for(const [art,wert] of [['full',1],['reduced',.46],['off',0],['full',1]]){
 for(const d of [2,11,29]){
  zeigen(art,d)
  assert.equal(r.aufdruck.length,3)
  for(const teil of [r.limbs[1].knee,r.limbs[0].elbow,r.body]){
   const q=r.aufdruck.find(q=>q.mesh.parent===teil)
   assert.equal(q.daten.druckfarbe.value,wert)
   assert.equal(q.daten.anzahlSpuren.value,1)
  }
 }
}
s.t+=.19
e.yaw+=.6;e.x+=.38
zeigen()
assert.deepEqual(e.impact.spuren,vorher)
const gebunden=r.druckbild,frisch=r.aufdruck[0].daten.strahl.value[0].w
s.t+=.12
zeigen()
assert.equal(r.druckbild,gebunden)
assert(r.aufdruck[0].daten.strahl.value[0].w<frisch)
trefferStoff(r,e,.98,{gore:'full'})
assert.equal(r.aufdruck.length,0,'Die Rückblende vor dem Treffer zeigt intakte Kleidung')
zeigen()
e.russ={seit:s.t-.81,anchor:'chest',stufe:3}
zeigen()
assert(r.aufdruck.filter(q=>q.daten.russ.value>.8).length>=13)
zeigen('off')
assert(r.aufdruck.every(q=>q.daten.russ.value===0))
const normal=koerper(e,s.t)
e.burn={anchor:'head',stark:true,since:s.t-.25}
const panik=koerper(e,s.t)
assert(panik.handL.y>normal.handL.y)
for(const k of ['L','R']){
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
 assert(Math.abs(dist(panik['arm'+k],panik['hand'+k])-.315)<.001)
 assert(Math.abs(dist(panik['arm'+k],panik['shoulder'+k])-.322)<.001)
}
e.burn.stark=false;e.burn.since=s.t-.7
assert.deepEqual(koerper(e,s.t),normal)
s.enemies[1]=newGame('combat').enemies[1]
zeigen()
assert.equal(r.aufdruck.length,0)
assert(r.details.every(([m],i)=>m.material===uniform[i]))
console.log('Bewegte Uniform, LOD und Optionen, Rückblende, Russ, Abwehr und Wiederbelegung des Modellplatzes bestanden.')
