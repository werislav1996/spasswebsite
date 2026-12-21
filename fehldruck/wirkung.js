// Die Weltuhr begrenzt Tank, Strahl und Nachbrand gemeinsam. Die Grafik
// liest nur die aktuelle Front. Kein Funke löst selbst einen Treffer aus.
import {floorAt} from './layout.js'
import {add,angle,clamp,clear,dist,eyes,face,len,sound,stand,vec,wall} from './space.js'

const copy=({x,y,z})=>({x,y,z})
const flashRadius=8.4,gasRadius=3.15,fireRadius=1.03
const limits={gas:4,fire:10}
export const flameSpeed=21
export const flameAngle=wide=>wide?.305:.084
const streams=wide=>wide?11:7
export function flameVector(wave,i){
 return vec(wave.yaw+flameAngle(wave.alt)*(2*i/(wave.stops.length-1)-1),wave.pitch)
}
export function flameWave(s,a){
 const waves=s.fireWaves??=[]
 if(waves.length>=7)waves.shift()
 waves.push({origin:copy(a.origin),yaw:a.yaw,pitch:a.pitch,alt:!!a.alt,born:s.t,serial:a.serial??0,
  range:a.range,damage:a.damage,owner:'player',stops:Array(streams(a.alt)).fill(a.range),hit:[]})
}
function body(e){return {x:e.x,y:e.y+1-.5*(e.duck||0),z:e.z}}
function shielded(e,from){return e.shield&&Math.abs(angle(face(e,from)-e.yaw))<1.23}
const blocked=(s,src,e)=>e===s.p&&s.transit?.kind==='lift'&&(src.y<e.y-.02||src.y>e.y+3)
function exposed(s,point,e,range){
 const b=body(e)
 b.y=clamp(point.y,e.y+.24,e.y+1.55-(e.duck||0))
 return len(point,b)<range&&!blocked(s,point,e)&&clear(s,point,b,.001)
}
function interrupt(s,e){
 e.visible=false;e.wind=e.burstLeft=e.leadX=e.leadZ=0;e.aim=null
 if(e.state==='report'){e.state='inspect';e.until=s.t+4.5}
}
export function flashRound(s,a,at,src,emit,active){
 emit({type:'flash',pos:copy(at),mark:false,load:a.load})
 sound(emit,'shortCircuit',at)
 for(const e of [s.p,...s.enemies]){
  if(e!==s.p&&!active(s,e)||blocked(s,src,e))continue
  const eye=eyes(e),d=len(src,eye)
  if(d>=flashRadius||!clear(s,src,eye,.001))continue
  const view=vec(e.yaw,e.pitch||0),look=((src.x-eye.x)*view.x+(src.y-eye.y)*view.y+(src.z-eye.z)*view.z)/(d||1)
  const duration=(e.kind==='boss'?.65:3.1)*(.3+.7*clamp(.28+.72*look))*(1-d/flashRadius)
  e.flashUntil=Math.max(e.flashUntil||0,s.t+duration)
  if(e===s.p)continue
  interrupt(s,e)
  e.stun=Math.max(e.stun,s.t+duration*.34)
  e.shot=Math.max(e.shot,e.flashUntil)
  if(duration>.32)flee(s,e,src,e.flashUntil)
 }
}
// Ein Ziel trägt nur einen Nachbrand. Eine weitere Garbe verschiebt das
// Ende, nie den nächsten Schadenstakt. Auch der Verursacher bleibt bekannt.
export function igniteTarget(s,e,a,src){
 if(!(e.hp>0)||shielded(e,src))return
 const old=e.burn,until=s.t+(a.load==='fire'?1.8:a.load==='dragon'?1.2:.9)
 if(old&&until<=old.until)return
 e.burn={id:a.id,load:a.load||'normal',variant:a.variant??null,hand:a.hand||'R',serial:a.serial??0,
  owner:'player',until,next:old?.next??s.t+.3,source:copy(src)}
}
export function fireZone(s,a,src,emit){
 const gas=a.load==='gas',kind=gas?'gas':'fire',radius=gas?gasRadius:fireRadius
 const zones=s.fireZones??=[]
 const old=zones.find(z=>z.kind===kind&&len(z,src)<radius*.73&&clear(s,z,src,.001))
 const until=s.t+(gas?5.1:1.55)
 const origin={owner:'player',id:a.id,load:a.load||'normal',variant:a.variant??null,
  serial:a.serial??0,hand:a.hand||'R',until}
 if(old){Object.assign(old,origin);return}
 if(zones.filter(z=>z.kind===kind).length>=limits[kind])zones.splice(zones.findIndex(z=>z.kind===kind),1)
 zones.push({...copy(src),kind,...origin,next:s.t})
 emit({type:gas?'gas':'embers',pos:copy(src)})
 if(gas||a.id!=='flamer')sound(emit,'hiss',src)
}
// Der Blick durch den Nebel endet nur am tatsächlich erreichbaren Teil der
// Wolke. Eine Wand auf der anderen Seite der Gasquelle schirmt auch hier ab.
export function gasClear(s,a,b){
 if(!s.fireZones?.length)return true
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
 for(const z of s.fireZones){
  if(z.kind!=='gas'||s.t>=z.until)continue
  const k=clamp(((z.x-a.x)*dx+(z.y-a.y)*dy+(z.z-a.z)*dz)/(dx*dx+dy*dy+dz*dz||1))
  const near={x:a.x+k*dx,y:a.y+k*dy,z:a.z+k*dz}
  if(len(z,near)<gasRadius&&clear(s,z,near,.001))return false
 }
 return true
}
export function sightFactor(s,e){
 return Math.min(clamp(1-(e.flashUntil-s.t||0)/1.25),clamp(1-(e.gasUntil-s.t||0)*2.5))
}
// Pro Entscheidung werden kurze, begehbare Fluchtwege abgetastet. Die KI
// erhält dabei keine Information über die Position des Schützen.
function flee(s,e,src,until){
 if(e.kind==='boss'||e.hazardAt>s.t)return
 e.hazardAt=s.t+.43
 let best=-Infinity,goal=null
 const away=face(src,e),base=body(e),gas=src.kind==='gas'
 for(let j=0;j<12;j++){
  const v=vec(away+j*Math.PI/6)
  let candidate
  for(let n=1;n<=9;n++){
   const p=add(e,v,n*.46)
   const floor=floorAt(p.x,p.z,p.y,s)
   if(Math.abs(floor-e.y)>.32||!stand(s,p.x,floor,p.z,.33)||!clear(s,base,body(p),0))break
   if(n>2)candidate={...p,y:floor}
  }
  if(!candidate)continue
  const d=dist(candidate,src)
  if(d<=dist(e,src)&&src.kind)continue
  if(s.fireZones?.some(z=>z!==src&&z.until>s.t&&exposed(s,z,candidate,z.kind==='gas'?gasRadius:fireRadius)))continue
  const score=Math.min(d,gas?4:2.45)+(!clear(s,src,body(candidate),.001)?5:0)+Math.cos(j*Math.PI/6)*.38
  if(score>best){best=score;goal=candidate}
 }
 if(goal){e.hazardGoal=goal;e.hazardUntil=until;e.think=0;e.route=[]}
}
export function avoidHazard(s,e,dt,emit,order){
 if(!e.hazardGoal)return false
 if(s.t>=e.hazardUntil||dist(e,e.hazardGoal)<.36){
  delete e.hazardGoal;delete e.hazardUntil;e.route=[];e.think=0
  return false
 }
 order(s,e,e.hazardGoal,3.55,dt,emit)
 return true
}
function moveFront(s,q,dt,emit,active,injure){
 const head=(s.t-q.born)*flameSpeed,from=Math.max(0,head-dt*flameSpeed),end=Math.min(head,q.range)
 if(from<end)for(let j=0;j<q.stops.length;j++){
  if(q.stops[j]<q.range)continue
  const v=flameVector(q,j),start=add(q.origin,v,from),h=wall(s,start,v,end-from)
  if(!h.body)continue
  q.stops[j]=Math.max(0,from+h.d-.018)
  const src=add(q.origin,v,q.stops[j])
  if(h.body.floor||['wood','paper','concrete'].includes(h.body.mat))fireZone(s,{id:'flamer',serial:q.serial},src,emit)
  else if(j%3===0)emit({type:'embers',pos:src})
 }
 if(from<end)for(const e of s.enemies){
  if(!active(s,e)||q.hit.includes(e.id))continue
  const d=dist(q.origin,e),at={x:e.x,y:clamp(q.origin.y+d*Math.tan(q.pitch),e.y+.15,e.y+1.76-(e.duck||0)),z:e.z}
  const r=len(q.origin,at)
  if(r>q.range+.32||r<from-.33||r>end+.33||Math.abs(at.y-q.origin.y-r*Math.sin(q.pitch))>.22+.028*r)continue
  const delta=angle(face(q.origin,e)-q.yaw),arc=flameAngle(q.alt)
  if(Math.abs(delta)>arc+Math.atan2(.33,d))continue
  const j=Math.round(clamp((delta/arc+1)*.5)*(q.stops.length-1))
  if(r>q.stops[j]+.32||!clear(s,q.origin,at,.001))continue
  q.hit.push(e.id)
  if(shielded(e,q.origin)){emit({type:'impact',pos:at,mat:'metal',force:2});continue}
  injure(s,e,q.damage,at,'flamer',emit,{owner:q.owner,source:q.origin,thermal:true})
  if(e.hp>0){
   igniteTarget(s,e,{id:'flamer',serial:q.serial},q.origin)
   flee(s,e,q.origin,s.t+.94)
  }
 }
 return head<q.range+flameSpeed*.145
}
export function advanceEffects(s,dt,emit,active,injure,hurt){
 if(s.fireWaves?.length)s.fireWaves=s.fireWaves.filter(q=>moveFront(s,q,dt,emit,active,injure))
 if(s.fireZones?.length)s.fireZones=s.fireZones.filter(z=>{
  if(z.until<=s.t)return false
  if(z.next>s.t)return true
  z.next=s.t+.1
  const gas=z.kind==='gas'
  for(const e of [s.p,...s.enemies]){
   if(e!==s.p&&!active(s,e)||!exposed(s,z,e,gas?gasRadius:fireRadius))continue
   if(gas){
    e.gasUntil=s.t+.49
    if(e!==s.p)interrupt(s,e)
   }else if(e===s.p){
    if(!(e.scorchedUntil>s.t)){hurt(s,3,z,emit);e.scorchedUntil=s.t+.3}
   }else igniteTarget(s,e,z,z)
   if(e!==s.p)flee(s,e,z,s.t+1.36)
  }
  return true
 })
 for(const e of s.enemies){
  const b=e.burn
  if(!b)continue
  if(active(s,e)&&b.next<=s.t+1e-7&&b.next<=b.until+1e-7){
   b.next+=.3
   injure(s,e,4,body(e),b.id,emit,{owner:b.owner,source:b.source,thermal:true,environment:true,hand:b.hand})
  }
  if(e.hp<=0||b.until<=s.t)delete e.burn
 }
}

// Nur wirksame Fronten, Gefahren und Uhren sind Teil des Kontrollpunkts.
// Bei einer gespeicherten Front bleiben bereits getroffene Wachen gesperrt.
export function validEffects(s,inMap,validLoad){
 const between=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi
 const point=p=>!!p&&[p.x,p.y,p.z].every(Number.isFinite)&&inMap(s,p)
 const owned=q=>q&&q.owner==='player'&&Number.isSafeInteger(q.serial)&&q.serial>=0
 const flash=s.muzzleFlash
 if(flash!==undefined&&(!point(flash)||!between(flash.until,0,s.t+.11)||!between(flash.radius,0,22)))return false
 const source=q=>owned(q)&&(q.variant==null||q.variant==='sehne'&&q.id==='bow')&&['R','L'].includes(q.hand)&&
  (q.hand==='R'||['eagle','revolver'].includes(q.id))&&validLoad(q.id,q.variant,q.load)
 const fiery=q=>q.load==='fire'||q.load==='dragon'||q.id==='flamer'&&q.load==='normal'
 if(s.fireWaves!==undefined&&(!Array.isArray(s.fireWaves)||s.fireWaves.length>7||!s.fireWaves.every(q=>
  owned(q)&&point(q.origin)&&Number.isFinite(q.yaw)&&between(q.pitch,-1.7,1.7)&&typeof q.alt==='boolean'&&
  q.range===(q.alt?5.9:7.8)&&q.damage===9&&between(s.t-q.born,0,q.range/flameSpeed+.146)&&
  Array.isArray(q.stops)&&q.stops.length===streams(q.alt)&&q.stops.every(d=>between(d,0,q.range))&&
  Array.isArray(q.hit)&&q.hit.length<=s.enemies.length&&new Set(q.hit).size===q.hit.length&&
  q.hit.every(id=>Number.isInteger(id)&&!!s.enemies[id]))))return false
 if(s.fireZones!==undefined){
  if(!Array.isArray(s.fireZones)||s.fireZones.length>limits.fire+limits.gas)return false
  const count={fire:0,gas:0}
  for(const z of s.fireZones){
   if(!point(z)||!source(z)||!Object.hasOwn(limits,z.kind)||++count[z.kind]>limits[z.kind]||
      (z.kind==='gas'?z.load!=='gas':!fiery(z))||!between(z.until,0,s.t+(z.kind==='gas'?5.101:1.551))||
      !between(z.next,0,s.t+.101))return false
  }
 }
 for(const e of [s.p,...s.enemies]){
  if(!e)return false
  if(e.flashUntil!=null&&!between(e.flashUntil,0,s.t+3.2)||e.gasUntil!=null&&!between(e.gasUntil,0,s.t+.5)||
     e.scorchedUntil!=null&&!between(e.scorchedUntil,0,s.t+.31)||e.hazardAt!=null&&!between(e.hazardAt,0,s.t+.44)||
     e.hazardGoal!=null&&(!point(e.hazardGoal)||!between(e.hazardUntil,0,s.t+3.2)))return false
  const b=e.burn
  if(b!=null&&(e===s.p||!source(b)||!fiery(b)||!point(b.source)||!between(b.until,0,s.t+1.801)||!between(b.next,0,s.t+.301)))return false
 }
 return true
}
