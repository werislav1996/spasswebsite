import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {active,injure,fly,shot} from '../combat.js'
import {brandpunkt} from '../brandstellen.js'
import {breakables} from '../layout.js'
import {koerper} from '../impact-pose.js'
import {ruhePose,bodyStep,weaponStep,nachstoss} from '../dienst-sturz.js'
import {restore} from '../save.js'
import {GUNS} from '../weapons.js'
import {eyes,vec,add,face,dist,len} from '../space.js'
import {fireZone,igniteTarget,advanceEffects} from '../wirkung.js'
import {loeschen142} from '../feld142.js'
import {entzuendeTeil52} from '../impact-teile.js'
import {branddauer142} from '../wetter142.js'
import {karte} from '../swiss-karte.js'
const dt=1/120,stumm=()=>{}
function szene(){
 const s=newGame(false,'tower'),e=s.enemies[1]
 s.t=4
 Object.assign(e,{x:16,y:0,z:21,yaw:Math.PI,vest:0})
 Object.assign(s.p,{x:16,y:0,z:26,yaw:0})
 return {s,e}
}
function warten(s,e,n){
 for(let i=0;i<n;i++){
  s.t+=dt
  fly(s,dt,stumm)
  if(!e.hp)bodyStep(s,e,dt,stumm)
  weaponStep(s,e,dt,stumm)
 }
}
for(const art of ['strahl','brandgeschoss','boden']){
 const {s,e}=szene()
 injure(s,e,350,koerper(e,s.t).chest,'pistol',stumm,{direct:true,owner:'player',velocity:vec(0),contact:{zone:'chest',grade:1}})
 warten(s,e,445)
 assert.equal(e.hp,0)
 assert(!e.russ)
 const alt=structuredClone([e.impact.last,e.drop?.gun,s.stats.kills,s.stats.hits,s.energy])
 const p=ruhePose(e),a=p.chest,origin=eyes(s.p)
 if(art==='strahl'){
  shot(s,{id:'flamer',origin,serial:4,owner:'player',type:'shot',load:'normal',hand:'R',alt:false,
   range:GUNS.flamer.range,damage:GUNS.flamer.damage,yaw:face(origin,a),pitch:Math.atan2(a.y-origin.y,dist(origin,a)),pellets:1,seed:1},stumm)
  warten(s,e,48)
 }else if(art==='brandgeschoss'){
  const v={x:0,y:-1,z:0}
  assert(nachstoss(s,add(a,v,-.55),v,.7,{id:'m82',load:'fire'},stumm))
 }else{
  fireZone(s,{id:'flamer'},a,stumm)
  warten(s,e,14)
 }
 assert(e.glow?.bisFlamme>s.t,art)
 assert(e.russ.stufe>=1)
 assert(restore(JSON.stringify(s),s.op),art)
 warten(s,e,110)
 if(e.glow.stark)assert(Object.keys(e.russ.zonen52).length>=2,art)
 assert.deepEqual([e.impact.last,e.drop?.gun,s.stats.kills,s.stats.hits,s.energy],alt)
 loeschen142(s,a,3,stumm)
 assert(!e.glow.bisFlamme)
 assert(!e.burn)
}
{
 const s=newGame(),b=breakables.find(q=>q.brand==='tank'),p=brandpunkt(b)
 fireZone(s,{id:'flamer'},{...p,x:p.x+.33},stumm)
 s.t+=dt
 advanceEffects(s,dt,stumm,active,injure,stumm)
 assert.equal(s.damage[b.damageId]?.level,1)
}
{
 const {s,e}=szene()
 igniteTarget(s,e,{id:'flamer'},s.p,stumm)
 Object.assign(e.impact,{posture:'roll',rollUntil:s.t+.85,rollYaw:e.yaw+Math.PI*.5})
 const mitte=koerper(e,s.t+.425),links=koerper(e,s.t+.36)
 assert(mitte.shoulderL.x<mitte.shoulderR.x)
 assert(Math.abs(links.shoulderL.y-links.shoulderR.y)>.36)
 for(let i=0;i<100;i++){
  const k=koerper(e,s.t+i*dt)
  assert(k.head.y>=e.y&&k.footL.y>=e.y)
  assert(len(k.shoulderR,k.shoulderL)<.61)
 }
}
{
 const {s,e}=szene(),q={x:e.x,y:e.y,z:e.z,art:'tasche'}
 e.zeug51=[q]
 entzuendeTeil52(s,q,true)
 loeschen142(s,e,.9,stumm)
 assert(q.rauchBis53>s.t&&!q.glutBis52)
}
{
 const s=newGame(false,'swiss02'),dach=karte(s.op).solids.find(q=>q.kind==='sroof'&&q.w>3&&q.d>3)
 const e=s.enemies.find(q=>q.hp&&q.kind==='guard')
 const dauer=y=>{
  Object.assign(e,{x:dach.x,y,z:dach.z})
  delete e.burn
  igniteTarget(s,e,{id:'flamer'},s.p,stumm)
  return e.burn.until-s.t
 }
 assert.equal(dauer(dach.y-2.4),2.4)
 assert(dauer(dach.y+80)<2.4)
 assert.equal(e.burn.until-s.t,2.4*branddauer142(s,e))
}
console.log('Nachbrand durch Strahl, Brandgeschoss und Bodenfeuer, Wertung, Tank, Löschrolle, Schaum, Russ und Regen.')
