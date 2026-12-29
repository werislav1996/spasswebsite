import {schild53} from './platte53.js'
import {shieldWindow} from './arms-punkte.js'
import {rank} from './dienst.js'
import {eyes,vec,add,face,angle,len,dist,clear,sound} from './space.js'

function covered(s){
 const w=s.w,g=schild53(w)||w.slots[w.slot]
 return g?.id==='shield'&&!g.abgestellt138&&(g.alt||schild53(w))&&w.slots[w.slot].fireAt<=s.t+(g.extra==='guard'?.09:0)&&
   !w.reload&&!w.inspect&&!w.outgoing&&!w.mode&&!w.install&&!s.held
}
export function shieldImpact(s,pos,emit){
 s.w.guardHit=s.t
 const g=schild53(s.w)||s.w.slots[s.w.slot],a=eyes(s.p),r=shieldWindow(g,s.w.aim)
 const rechts=(pos.x-a.x)*Math.cos(s.p.yaw)+(pos.z-a.z)*Math.sin(s.p.yaw)
 if(Math.abs(rechts-r.right)<r.width/2+.006&&Math.abs(pos.y-a.y-.52*Math.tan(s.p.pitch)-r.up)<r.height/2+.006){
  g.glas142=Math.min(3,(g.glas142||0)+1)
  emit({type:'impact',mat:'glass',pos,force:5})
 }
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
 const g=schild53(s.w)||s.w.slots[s.w.slot],r=shieldWindow(g,s.w.aim)
 if(g.glas142>=3&&Math.abs(right-r.right)<r.width/2&&Math.abs(up-r.up)<r.height/2)return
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
// Beide Kontakte gehören zu einer Kartusche. Eine Weste blockiert den Stromstoss.
export function tase(s,e,at,origin,emit,injure,anschluss){
 const guard=e&&rank(e,s)
 const protectedGuard=s.probe53?e?.vest>0:guard&&e.vest!==0
 const shield=e?.shield&&Math.abs(angle(face(e,origin)-e.yaw))<1.23
 const blocked=!e||shield||protectedGuard||e.kind==='boss'||s.duel&&guard?.leader
 sound(emit,blocked?'metal':'shortCircuit',at)
 emit({type:'contacts',pos:at,origin,blocked:!!blocked})
 if(!e)return
 if(blocked){
  emit({type:'hint',text:shield?'Schild hält die Kontakte ab':protectedGuard?'Weste isoliert':'Kontakte ohne Wirkung'})
  return
 }
 if(anschluss)return anschluss(s,e,at,emit)
 injure(s,e,0,at,'taser',emit,{owner:'player',ko:true,source:origin})
 if(e.ko){
  e.electricAt=s.t;e.walk=e.push=0
  e.impactWeight=.13;e.fallStyle='grip'
 }
}
