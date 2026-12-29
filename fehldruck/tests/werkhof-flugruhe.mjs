// Die Peilung ist beim senkrechten Überflug mehrdeutig. Entscheidend ist
// die tatsächlich gerenderte Orientierung, einschliesslich der Rollachse.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,hofEingabe} from '../werkhof.js'
import {blick,startLuft} from '../werkhof-luft.js'
import {oberkante88} from '../werkhof-flug88.js'
import {kameraabstand88} from '../werkhof-luftbahn.js'
import {len,vec} from '../space.js'
globalThis.window=globalThis
await import('../../assets/cast/three.min.js')

const grad=180/Math.PI
function probe(id,hp=1000){
 const s=werkhofStart(newGame(),31),h=s.hof
 h.hp=h.maxHp=hp
 Object.assign(s.p,{x:5.33,z:4})
 assert(startLuft(s,id))
 const schuesse=[]
 const emit=e=>{if(e.type==='shot')schuesse.push(e)}
 return {s,h,a:h.luft,schuesse,tick:(i,dt)=>hofEingabe(s,i,dt,emit)}
}
const ansicht=b=>new THREE.Quaternion().setFromEuler(new THREE.Euler(b.pitch,-b.yaw,b.roll,'YXZ'))
const achse=q=>new THREE.Vector3(0,0,-1).applyQuaternion(q)
for(const hz of [15,30,60,120,144]){
 const {h,a,tick,schuesse}=probe('a10'),dt=1/hz
 let alt=ansicht(blick(h)),maximum=0,naechster=Infinity,feuer=false
 for(let j=0;j<3*hz;j++){
  const schuss=!feuer&&h.zeit>=1.64
  tick(schuss?{fire:true,pressed:true}:{},dt)
  const b=blick(h),q=ansicht(b),v=achse(q)
  naechster=Math.min(naechster,Math.hypot(b.x-a.x,b.z-a.z))
  maximum=Math.max(maximum,alt.angleTo(q)*grad)
  const zumZiel=new THREE.Vector3(a.x-b.x,a.y-b.y,a.z-b.z).normalize()
  assert(v.distanceTo(zumZiel)<1e-7)
  if(schuss){
   // Den Schuss auch bei Gegenrotation genau in die Bildmitte legen.
   assert(Math.abs(b.roll)>.05)
   assert.equal(schuesse.length,1)
   assert(len(v,vec(schuesse[0].yaw,schuesse[0].pitch))<1e-7)
   feuer=true
  }
  alt=q
 }
 assert(naechster<3&&feuer)
 assert(maximum*hz<210,hz+' Hz · '+maximum+'°')
 console.log('A-10 · '+hz+' Hz · grösste Bilddrehung '+maximum.toFixed(2)+'°')
}
for(const id of ['littlebird','a10']){
 const {s,a,tick}=probe(id,180000)
 let hub=0,tief=Infinity
 for(let j=0;j<1200;j++){
  const vorher={...a.optik},i=j-600
  tick(i<0?{}:{x:Math.sin(i/37),z:Math.cos(i/81),dx:Math.cos(i/55)*.009,dy:Math.sin(i/180)*.006},1/60)
  const b=a.optik
  hub=Math.max(hub,Math.abs(b.y-vorher.y))
  tief=Math.min(tief,b.y-oberkante88(s,b.x,b.z))
 }
 assert(hub<=(id==='a10'?21:17)/60+1e-6,id+' · '+hub+' m')
 assert(tief>1,id+' · '+tief+' m')
 console.log(id+' · HQ 18 · grösster Höhenschritt '+hub.toFixed(2)+' m bei 60 Hz')
}
{
 const {s,h,a}=probe('littlebird'),dt=1/60
 Object.assign(a,{aussen88:true,schau88:0,neigung88:.15})
 Object.assign(a.optik,{x:0,z:-21,y:18})
 h.deckung83=[{left:-4,right:4,low:0,high:35,back:-15,front:-14}]
 kameraabstand88(s,dt)
 let b=blick(h)
 assert(b.z< -15&&len(b,a.optik)<6)
 h.deckung83=[]
 for(let j=0;j<120;j++){
  kameraabstand88(s,dt)
  const q=blick(h)
  assert(len(b,q)<.6&&q.z>b.z&&Math.abs(q.pitch-b.pitch)<1e-7)
  b=q
 }
 assert(len(b,a.optik)>11.9)
}
console.log('Überflug, Zielachse und Aussenkamera OK')
