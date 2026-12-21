import {rank} from './dienst.js'
import {spots,solids,floorAt} from './layout.js'
import {allEditions} from './extras.js'
import {impact} from './environment.js'
import {eyes,vec,add,face,angle,len,dist,move,point,clear,sound} from './space.js'

export function intercept(s,src,emit){
 const g=s.w.slots[s.w.slot],p=s.p
 if(g?.id!=='shield'||!g.alt||g.fireAt>s.t||s.w.reload||s.w.inspect||s.w.outgoing||s.w.mode||s.held||
   !Number.isInteger(src?.id)||src!==s.enemies[src.id]||Math.abs(angle(face(p,src)-p.yaw))>.92||src.y>p.y+dist(p,src))return false
 const pos=add(eyes(p),vec(p.yaw),.52)
 pos.y-=.21
 s.w.guardHit=s.t
 sound(emit,'shield',pos);emit({type:'impact',mat:'metal',pos,force:6})
 return true
}
export function flash(s,a,hit,emit,active){
 const at=hit.at,mark=a.alt
 if(mark)s.beacon={...at,until:s.t+7.25}
 for(const e of s.enemies){
  if(!active(s,e)||len(at,eyes(e))>(mark?9.4:5.8)||!clear(s,eyes(e),at,.12))continue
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
const bins=new Map([[null,solids],...Object.entries(allEditions).map(([id,m])=>[id,m.solids])].map(([id,b])=>[id,b.filter(x=>x.kind==='bin')]))
export function pressure(s,a,dir,emit,active,injure){
 const origin=eyes(s.p),reach=a.range,cone=a.alt?.53:.119
 const within=(p,r=0)=>{
  const d=len(origin,p)
  if(d>reach||d<.05)return false
  const dot=((p.x-origin.x)*dir.x+(p.y-origin.y)*dir.y+(p.z-origin.z)*dir.z)/d
  return dot>Math.cos(cone+Math.atan2(r,d))&&clear(s,origin,p,r+.02)
 }
 for(const e of s.enemies){
  if(!active(s,e)||!within(eyes(e),.28)&&!within({...e,y:e.y+.84},.34))continue
  injure(s,e,a.damage,{x:e.x,y:e.y+1,z:e.z},a.id,emit,{owner:'player'})
  const scale=(a.alt?7.6:13)*(1-.41*dist(s.p,e)/reach)
  e.fall=face(s.p,e);e.fallFrom=e.y;e.pushOwner='player'
  e.push=scale*(e.kind==='boss'?.21:e.shield?.44:1)
  if(e.hp&&!e.shield&&e.kind!=='boss')e.stun=Math.max(e.stun,s.t+.45)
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
