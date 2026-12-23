import {koerper,ort,zonen,unten,regulaer} from './impact-pose.js'
import {zustand,unterbrechen} from './impact.js'
import {releasePair} from './dienst-hilfe.js'
// Die Weltuhr begrenzt Tank, Strahl und Nachbrand gemeinsam. Die Grafik
// liest nur die aktuelle Front. Kein Funke löst selbst einen Treffer aus.
import {impact} from './environment.js'
import {modul} from './munition.js'
import {pulver} from './ladungsprofile.js'
import {canPair} from './ausruestung.js'
import {GUNS,MODULE,VARIANTS,muzzle} from './weapons.js'
import {floorAt} from './layout.js'
import {add,angle,clamp,clear,dist,eyes,face,len,sound,stand,vec,wall} from './space.js'

const copy=({x,y,z})=>({x,y,z})
const flashRadius=8.4,gasRadius=3.15,fireRadius=1.03
const limits={gas:4,fire:10}
export const zonenRadius=z=>z.kind==='gas'?gasRadius:z.id==='werfer'?2.15:fireRadius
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
  ...(a.id==='flamme'?{version:3,carrier:a.carrier}:a.damage===GUNS.flamer.damage?{version:2}:{}),range:a.range,damage:a.damage,owner:'player',stops:Array(streams(a.alt)).fill(a.range),hit:[]})
}
// Eine Front bezahlt einen Zehntelsekundentakt. Die grafischen Zwischenposen
// verschwinden mit ihrem Schlüssel und werden nie im Kontrollpunkt abgelegt.
const plume=new WeakMap()
export const flameTrail=q=>plume.get(q)
function traceFlame(s){
 const q=s.fireWaves.at(-1),w=s.w
 if(!q||!(q.version===3?w.slots[w.slot]?.under?.active&&w.slots[w.slot].support==='flamme':w.ignite<=q.born)||s.t-q.born>=.1-1e-6)return
 let rows=plume.get(q)
 if(!rows){rows=[q];plume.set(q,rows)}
 if(rows.length>=12||s.t<=rows.at(-1).born+1e-6)return
 const row={origin:muzzle(s),yaw:s.p.yaw,pitch:s.p.pitch,born:s.t,alt:q.alt,stops:[]}
 row.stops.length=q.stops.length
 for(let j=0;j<row.stops.length;j++){
  const h=wall(s,row.origin,flameVector(row,j),q.range)
  row.stops[j]=h.body?Math.max(0,h.d-.018):q.range
 }
 rows.push(row)
 // Bei schnellen Schwenks passt ein ganzer Körper zwischen zwei Kegel.
 // Dafür pro Vierteltakt höchstens eine wirksame Richtung festhalten. Die
 // Hauptfront behält Tankkosten, Trefferliste und alle Oberflächenkontakte.
 const step=Math.round((s.t-q.born)*120),prev=q.sweep?.at(-1)||q
 if((q.version===2||q.version===3)&&step>0&&step%3===0&&(Math.abs(angle(row.yaw-prev.yaw))>flameAngle(q.alt)*.5||
    Math.abs(row.pitch-prev.pitch)>.042||len(row.origin,prev.origin)>.24)){
  const sweep=q.sweep??=[]
  sweep.push({...row,stops:Array(row.stops.length).fill(q.range)})
 }
}
function body(e){return e.impact?koerper(e).abdomen:{x:e.x,y:e.y+1-.5*(e.duck||0),z:e.z}}
function shielded(e,from){return e.shield&&Math.abs(angle(face(e,from)-e.yaw))<1.23}
const blocked=(s,src,e)=>e===s.p&&s.transit?.kind==='lift'&&(src.y<e.y-.02||src.y>e.y+3)
function exposed(s,point,e,range){
 const b=body(e)
 if(!unten(e))b.y=clamp(point.y,e.y+.24,e.y+1.55-(e.duck||0))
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
// Auch bei schnellstmöglicher Folge teilen die Granaten dieselbe Uhr.
const brandstärke=a=>a.id==='werfer'?11:pulver(a.id)?.brand??4
const brenndauer=a=>pulver(a.id)?.takte*.3||(a.load==='fire'?1.8:.9)
// Eine einzige Uhr pro Ziel. Die schwächere Quelle übernimmt erst, wenn
// die stärkere erloschen ist. Sie verlängert nie deren Intensität.
function erneuern(old,neu){
 if(!old)return neu
 const stärker=brandstärke(neu)>brandstärke(old)
 if(stärker||brandstärke(neu)===brandstärke(old)&&neu.until>old.until){
  const tail=(old.tail?.until??0)>old.until?old.tail:old
  if(tail.until>neu.until)neu.tail={...tail,tail:undefined}
  return neu
 }
 if(neu.until>old.until&&neu.until>(old.tail?.until??0))old.tail=neu
 return old
}
export function igniteTarget(s,e,a,src,emit,at){
 if(!(e.hp>0)||shielded(e,src))return
 const old=e.burn?.until>=s.t?e.burn:null
 if(!old&&emit)sound(emit,'igniteBody',copy(at??body(e)),{target:e.id})
 const anchor=at?ort(e,at):'chest'
 if(regulaer(s,e)){
  const w=zustand(s,e)
  if(!old){w.flinchUntil=s.t+.35;releasePair(s,e)}
  unterbrechen(e);interrupt(s,e)
 }
 e.burn=erneuern(old,{anchor:e.impact?.missing[anchor]?'chest':anchor,since:old?.since??s.t,id:a.id,...(a.carrier?{carrier:a.carrier}:{}),load:a.load||'normal',variant:a.variant??null,hand:a.hand||'R',serial:a.serial??0,
  owner:'player',until:s.t+brenndauer(a),next:old?.next??s.t+.3,source:copy(src)})
}
export function fireZone(s,a,src,emit){
 const gas=a.load==='gas',kind=gas?'gas':'fire',radius=zonenRadius({kind,id:a.id})
 const zones=s.fireZones??=[]
 const old=zones.find(z=>z.kind===kind&&zonenRadius(z)===radius&&len(z,src)<radius*.73&&clear(s,z,src,.001))
 const until=s.t+(gas?5.1:a.id==='werfer'?3:1.55)
 const origin={owner:'player',id:a.id,...(a.carrier?{carrier:a.carrier}:{}),load:a.load||'normal',variant:a.variant??null,
  serial:a.serial??0,hand:a.hand||'R',until}
 if(!gas&&a.id==='werfer'){
  emit({type:'brandfront',pos:copy(src),radius,serial:origin.serial})
  sound(emit,'brandfront',src)
 }
 if(old){
  if(gas)Object.assign(old,origin)
  else if(a.id==='werfer')Object.assign(old,origin,copy(src))
  else{
   const neu=erneuern(old,{...origin,...copy(old),kind,next:old.next})
   if(neu!==old)zones[zones.indexOf(old)]=neu
  }
  return
 }
 if(zones.filter(z=>z.kind===kind).length>=limits[kind])zones.splice(zones.findIndex(z=>z.kind===kind),1)
 zones.push({...copy(src),kind,...origin,next:s.t})
 emit({type:gas?'gas':'embers',pos:copy(src)})
 if(gas||a.id!=='flamer'&&a.id!=='flamme')sound(emit,'hiss',src)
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
  if(s.fireZones?.some(z=>z!==src&&z.until>s.t&&exposed(s,z,candidate,zonenRadius(z))))continue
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
function moveFront(s,q,dt,emit,active,injure,beam=q){
 const quelle=q.version===3?{id:'flamme',carrier:q.carrier,serial:q.serial}:{id:'flamer',serial:q.serial}
 const head=(s.t-beam.born)*flameSpeed,from=Math.max(0,head-dt*flameSpeed),end=Math.min(head,q.range)
 if(from<end)for(let j=0;j<beam.stops.length;j++){
  if(beam.stops[j]<q.range)continue
  const v=flameVector(beam,j),start=add(beam.origin,v,from),h=wall(s,start,v,end-from)
  if(!h.body)continue
  beam.stops[j]=Math.max(0,from+h.d-.018)
  if(beam!==q)continue
  const src=add(beam.origin,v,beam.stops[j])
  if(h.body.brand)impact(s,h,quelle,emit,false)
  if(h.body.floor||['wood','paper','concrete'].includes(h.body.mat))fireZone(s,quelle,src,emit)
  if(j===(beam.stops.length-1)/2||j%4===0)emit({type:'flameContact',pos:src,dir:v})
 }
 if(from<end)for(const e of s.enemies){
  if(!active(s,e)||q.hit.includes(e.id))continue
  const d=dist(beam.origin,e),at=unten(e)?body(e):{x:e.x,y:clamp(beam.origin.y+d*Math.tan(beam.pitch),e.y+.15,e.y+1.76-(e.duck||0)),z:e.z}
  const r=len(beam.origin,at)
  if(r>q.range+.32||r<from-.33||r>end+.33||Math.abs(at.y-beam.origin.y-r*Math.sin(beam.pitch))>.22+.028*r)continue
  const delta=angle(face(beam.origin,e)-beam.yaw),arc=flameAngle(q.alt)
  if(Math.abs(delta)>arc+Math.atan2(.33,d))continue
  const j=Math.round(clamp((delta/arc+1)*.5)*(beam.stops.length-1))
  if(r>beam.stops[j]+.32||!clear(s,beam.origin,at,.001))continue
  q.hit.push(e.id)
  if(shielded(e,beam.origin)){emit({type:'impact',pos:at,mat:'metal',force:2});continue}
  injure(s,e,q.damage,at,quelle.id,emit,{carrier:q.carrier,owner:q.owner,source:beam.origin,thermal:true,serial:q.serial})
  if(e.hp>0){
   igniteTarget(s,e,quelle,beam.origin,emit,at)
   flee(s,e,beam.origin,s.t+.94)
  }
 }
 if(beam===q&&q.sweep)for(const part of q.sweep)moveFront(s,q,dt,emit,active,injure,part)
 return head<q.range+flameSpeed*.145
}
export function advanceEffects(s,dt,emit,active,injure,hurt){
 if(s.fireWaves?.length){
  traceFlame(s)
  s.fireWaves=s.fireWaves.filter(q=>moveFront(s,q,dt,emit,active,injure))
 }
 if(s.fireZones?.length)s.fireZones=s.fireZones.filter(z=>{
  if(z.until<=s.t&&z.tail){const next=z.next;Object.assign(z,z.tail,{next});delete z.tail}
  if(z.until<=s.t)return false
  if(z.next>s.t)return true
  z.next=s.t+.1
  const gas=z.kind==='gas'
  for(const e of [s.p,...s.enemies]){
   if(e!==s.p&&!active(s,e)||!exposed(s,z,e,zonenRadius(z)))continue
   if(gas){
    e.gasUntil=s.t+.49
    if(e!==s.p)interrupt(s,e)
   }else if(e===s.p){
    if(!(e.scorchedUntil>s.t)){hurt(s,3,z,emit);e.scorchedUntil=s.t+.3}
   }else igniteTarget(s,e,z,z,emit)
   if(e!==s.p)flee(s,e,z,s.t+1.36)
  }
  return true
 })
 for(const e of s.enemies){
  const b=e.burn
  if(!b)continue
  if(active(s,e)&&b.next<=s.t+1e-7&&b.next<=b.until+1e-7){
   b.next+=.3
   injure(s,e,brandstärke(b),e.impact&&b.anchor?koerper(e,s.t)[b.anchor]:body(e),b.id,emit,{owner:b.owner,source:b.source,thermal:true,serial:b.serial,environment:true,hand:b.hand,carrier:b.carrier})
  }
  if(e.hp>0&&b.until<=s.t+1e-7&&b.tail?.until>s.t)e.burn={...b.tail,next:b.next}
  else if(e.hp<=0||b.until<=s.t+1e-7)delete e.burn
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
 const traeger=id=>['sg550','carbine','akm','scar','g36c'].includes(id)
 const source=q=>owned(q)&&(modul(q.id)?traeger(q.carrier):q.carrier===undefined)&&(q.variant==null||typeof q.variant==='string'&&VARIANTS[q.variant]?.id===q.id)&&['R','L'].includes(q.hand)&&
  (q.hand==='R'||canPair(q.id))&&validLoad(q.id,q.variant,q.load)
 const fiery=q=>q.load==='fire'||q.load==='dragon'||(q.id==='flamer'||q.id==='flamme')&&q.load==='normal'
 const validTail=(b,zone)=>{
  if(b.tail===undefined)return true
  const q=b.tail
  return !!q&&!q.tail&&source(q)&&fiery(q)&&brandstärke(q)<brandstärke(b)&&
   between(q.until,b.until,s.t+(zone?1.551:1.801))&&
   (zone?q.kind==='fire'&&point(q)&&q.x===b.x&&q.y===b.y&&q.z===b.z:point(q.source))
 }
 const beam=(q,b)=>b&&point(b.origin)&&Number.isFinite(b.yaw)&&between(b.pitch,-1.7,1.7)&&b.alt===q.alt&&
  Array.isArray(b.stops)&&b.stops.length===streams(q.alt)&&b.stops.every(d=>between(d,0,q.range))
 function validFront(q){
  if(q.version===3){
   if(q.alt||!traeger(q.carrier)||q.damage!==MODULE.flamme.damage)return false
  }else{
   if(q.carrier!==undefined)return false
   if(q.version===undefined)return q.damage===9&&q.sweep===undefined
   if(q.version!==2||q.damage!==GUNS.flamer.damage)return false
  }
  if(q.sweep===undefined)return true
  return Array.isArray(q.sweep)&&q.sweep.length<=3&&q.sweep.every((b,i)=>{
   if(!beam(q,b)||!between(b.born,q.born,s.t)||len(q.origin,b.origin)>3.5)return false
   const tick=(b.born-q.born)*40
   return between(tick,.99999,3.00001)&&Math.abs(tick-Math.round(tick))<.00001&&
    (!i||b.born>q.sweep[i-1].born+.02499)
  })
 }
 if(s.fireWaves!==undefined&&(!Array.isArray(s.fireWaves)||s.fireWaves.length>7||!s.fireWaves.every(q=>
  owned(q)&&typeof q.alt==='boolean'&&beam(q,q)&&validFront(q)&&
  q.range===(q.version===3?MODULE.flamme.range:q.alt?5.9:7.8)&&between(q.born,s.t-q.range/flameSpeed-.146,s.t)&&
  Array.isArray(q.hit)&&q.hit.length<=s.enemies.length&&new Set(q.hit).size===q.hit.length&&
  q.hit.every(id=>Number.isInteger(id)&&!!s.enemies[id]))))return false
 if(s.fireZones!==undefined){
  if(!Array.isArray(s.fireZones)||s.fireZones.length>limits.fire+limits.gas)return false
  const count={fire:0,gas:0}
  for(const z of s.fireZones){
   if(!point(z)||!source(z)||!validTail(z,true)||!Object.hasOwn(limits,z.kind)||++count[z.kind]>limits[z.kind]||
      (z.kind==='gas'?z.load!=='gas':!fiery(z))||!between(z.until,0,s.t+(z.kind==='gas'?5.101:z.id==='werfer'?3.001:1.551))||
      !between(z.next,0,s.t+.101))return false
  }
 }
 for(const e of [s.p,...s.enemies]){
  if(!e)return false
  if(e.flashUntil!=null&&!between(e.flashUntil,0,s.t+3.2)||e.gasUntil!=null&&!between(e.gasUntil,0,s.t+.5)||
     e.scorchedUntil!=null&&!between(e.scorchedUntil,0,s.t+.31)||e.hazardAt!=null&&!between(e.hazardAt,0,s.t+.44)||
     e.hazardGoal!=null&&(!point(e.hazardGoal)||!between(e.hazardUntil,0,s.t+3.2)))return false
  if(e.wellen!==undefined&&(!Array.isArray(e.wellen)||e.wellen.length>58||!e.wellen.every(q=>
   Array.isArray(q)&&q.length===3&&between(q[0],0,s.t+.001)&&Number.isInteger(q[1])&&q[1]>0&&q[1]<=q[2]&&
   [5,7,16,19,21,22,32,52,68,73].includes(q[2]))))return false
  for(const [k,d] of [['kopfBis',.32],['druckBis',.18],['entwaffnetBis',1.5]])
   if(e[k]!==undefined&&!between(e[k],0,s.t+d+.001))return false
  if(e.helmAb!=null&&!between(e.helmAb,0,s.t+.001)||e.kopfArt!=null&&!['brand','schwer','explosiv'].includes(e.kopfArt))return false
  if(e.helmetOff!==undefined&&typeof e.helmetOff!=='boolean')return false
  const b=e.burn
  if(e.glow!=null&&(!zonen.includes(e.glow.anchor)||!between(e.glow.until,0,s.t+.79)))return false
  if(b!=null&&(b.anchor!=null&&!zonen.includes(b.anchor)||b.since!=null&&!between(b.since,0,s.t+.001)||e.hp<=0))return false
  if(b!=null&&(e===s.p||!source(b)||!validTail(b,false)||!fiery(b)||!point(b.source)||!between(b.until,0,s.t+1.801)||!between(b.next,0,s.t+.301)))return false
 }
 return true
}
