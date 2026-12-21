import {shieldWindow} from './arms-punkte.js'
import {rank} from './dienst.js'
import {spots,solids,floorAt} from './layout.js'
import {allEditions} from './extras.js'
import {impact} from './environment.js'
import {eyes,vec,add,face,angle,len,dist,move,point,clear,sound} from './space.js'

function covered(s){
 const w=s.w,g=w.slots[w.slot]
 return g?.id==='shield'&&g.alt&&g.fireAt<=s.t+(g.extra==='guard'?.09:0)&&
   !w.reload&&!w.inspect&&!w.outgoing&&!w.mode&&!w.install&&!s.held
}
export function shieldImpact(s,pos,emit){
 s.w.guardHit=s.t
 sound(emit,'shield',pos);emit({type:'impact',mat:'metal',pos,force:6})
}
// Das Visier liegt 52 cm vor den Augen. Die Masse der Öffnung kommen
// vom selben Bauteil wie das Modell in Martins Hand.
export function guardPlane(s,start,v,d,eye){
 if(!covered(s))return
 const p=s.p,normal=vec(p.yaw),speed=normal.x*v.x+normal.z*v.z
 if(speed>=-.28)return
 const x=start.x-eye.x,z=start.z-eye.z
 const t=(.52-x*normal.x-z*normal.z)/speed
 if(t<0||t>d)return
 const right=(x+v.x*t)*Math.cos(p.yaw)+(z+v.z*t)*Math.sin(p.yaw)
 const up=start.y+v.y*t-eye.y-.52*Math.tan(p.pitch)
 if(right<-.57||right>.31||up>.22||up< -1.38)return
 const r=shieldWindow(s.w.slots[s.w.slot],s.w.aim)
 if(Math.abs(right-r.right)<r.width/2&&Math.abs(up-r.up)<r.height/2)return
 return t
}
export function intercept(s,src,emit){
 const p=s.p
 if(!covered(s)||!Number.isInteger(src?.id)||src!==s.enemies[src.id]||
    Math.abs(angle(face(p,src)-p.yaw))>.92||src.y>p.y+dist(p,src))return false
 const pos=add(eyes(p),vec(p.yaw),.52)
 pos.y-=.21;shieldImpact(s,pos,emit)
 return true
}
export function flash(s,a,hit,emit,active){
 const at=hit.at,mark=a.alt
 let first=true
 if(mark)s.beacon={...at,until:s.t+7.25}
 for(const e of s.enemies){
  if(!active(s,e)||len(at,eyes(e))>(mark?9.4:5.8)||!clear(s,eyes(e),hit.side||at,.01))continue
  if(first){emit({type:'signalHit',id:'flare',target:e.id});first=false}
  if(mark){e.markUntil=s.t+7.25;continue}
  const turned=Math.abs(angle(face(e,at)-e.yaw))>1.59
  e.stun=Math.max(e.stun,s.t+(e.kind==='boss'?.48:!turned||e===hit.victim?2.71:1.04))
  e.wind=0;e.aim=null;e.burstLeft=0;e.visible=false;e.flashUntil=e.stun
  if(e.state==='report'){e.state='inspect';e.until=s.t+3}
 }
 emit({type:'flash',pos:at,mark});sound(emit,mark?'hiss':'shortCircuit',at)
}
export function discharge(s,e,a,at,emit,injure){
 const protectedGuard=rank(e,s)&&e.vest!==0&&!a.alt
 const ko=e.kind!=='boss'&&!protectedGuard&&!(s.duel&&rank(e,s)?.leader)
 injure(s,e,a.damage,at,a.id,emit,{owner:'player',alt:a.alt,ko})
 if(e.hp&&!e.shield&&!protectedGuard)e.stun=Math.max(e.stun,s.t+.54)
 if(e.hp&&protectedGuard)emit({type:'hint',text:'Weste · B für zwei Zellen'})
}
// Beide Kontakte gehören zu einer Kartusche. Eine Weste blockiert den
// Stromstoss. Der Nahkampf-Stab behält seine eigene Zweizellen-Funktion.
export function tase(s,e,at,origin,emit,injure){
 const guard=e&&rank(e,s)
 const protectedGuard=guard&&e.vest!==0
 const shield=e?.shield&&Math.abs(angle(face(e,origin)-e.yaw))<1.23
 const blocked=!e||shield||protectedGuard||e.kind==='boss'||s.duel&&guard?.leader
 sound(emit,blocked?'metal':'shortCircuit',at)
 emit({type:'contacts',pos:at,origin,blocked:!!blocked})
 if(!e)return
 if(blocked){
  emit({type:'hint',text:shield?'Schild hält die Kontakte ab':protectedGuard?'Weste isoliert':'Kontakte ohne Wirkung'})
  return
 }
 injure(s,e,0,at,'taser',emit,{owner:'player',ko:true,source:origin})
 if(e.ko){
  e.electricAt=s.t;e.walk=e.push=0
  e.impactWeight=.13;e.fallStyle='grip'
 }
}
export function stumble(s,e,a,at,origin,emit,injure){
 if(e.shield&&Math.abs(angle(face(e,origin)-e.yaw))<1.23){sound(emit,'metal',at);return}
 injure(s,e,Math.min(a.damage,Math.max(0,e.hp-1)),at,'air',emit,{owner:'player',source:origin})
 const scale=(a.alt?1.32:2.21)*(1-.41*dist(origin,e)/(a.alt?7.5:12))
 e.fall=face(origin,e);e.fallFrom=e.y;e.pushOwner='player'
 e.push=scale*(e.kind==='boss'?.21:e.shield?.44:1)
 if(e.hp&&!e.shield&&e.kind!=='boss')e.stun=Math.max(e.stun,s.t+(a.alt?.32:.48))
}
const bins=new Map([[null,solids],...Object.entries(allEditions).map(([id,m])=>[id,m.solids])].map(([id,b])=>[id,b.filter(x=>x.kind==='bin')]))
export function pressure(s,a,dir,emit,active,injure){
 const origin=a.origin||eyes(s.p),reach=a.range,cone=.53
 emit({type:'puff',pos:origin,dir,wide:true})
 const within=(p,r=0)=>{
  const d=len(origin,p)
  if(d>reach||d<.05)return false
  const dot=((p.x-origin.x)*dir.x+(p.y-origin.y)*dir.y+(p.z-origin.z)*dir.z)/d
  return dot>Math.cos(cone+Math.atan2(r,d))&&clear(s,origin,p,r+.02)
 }
 for(const e of s.enemies){
  if(!active(s,e)||!within(eyes(e),.28)&&!within({...e,y:e.y+.84},.34))continue
  stumble(s,e,a,{x:e.x,y:e.y+1,z:e.z},origin,emit,injure)
 }
 for(const b of bins.get(s.op??null))if(!s.damage[b.damageId]&&within(b,.41)){
  impact(s,{body:b,at:{x:b.x-dir.x*.28,y:b.y,z:b.z-dir.z*.28}},{id:'grenade'},emit,false)
 }
 if(s.op)return
 for(const k of ['chair','bottle','bottle2','ashtray']){
  if(s.flags[k])continue
  const last=s.placements?.[k],p=last?{x:last.x,y:last.y+(k==='chair'?.56:.16),z:last.z}:point(spots[k])
  if(!within(p,k==='chair'?.43:.14))continue
  const q={x:p.x,y:floorAt(p.x,p.z,p.y,s),z:p.z,durability:last?.durability??4}
  const v=vec(face(s.p,q))
  for(let i=0;i<(a.alt?11:21);i++)move(s,q,.14*v.x,.14*v.z,k==='chair'?.27:.08)
  if(dist(q,p)<.07)continue
  ;(s.placements??={})[k]=q
  sound(emit,k==='chair'?'wood':k==='ashtray'?'metal':'glass',q)
  emit({type:'impact',mat:k==='chair'?'wood':'metal',pos:q,force:2})
 }
}
