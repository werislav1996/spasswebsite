import {anlegen,bordDaten,bordUhren,bordAbzug} from './swiss-bord.js'
import {clamp,face,dist,len,clear,sound,add,vec,eyes} from './space.js'
import {active,injure,aimHit} from './combat.js'
import {wagenTreffer} from './werkhof-fahrzeuge.js'
import {station} from './werkhof-handel.js'
import {resetTrigger} from './weapons.js'
import {resetFocus} from './fokus.js'

export function startLuft(s,art){
 const h=s.hof
 if(!h||s.mode!=='play'||h.phase!=='welle'||h.luft||h.hp<=0||s.p.hp<=0||s.pose||s.w.reload||
    !Object.hasOwn(h.bereit,art)||h.zeit+1e-8<h.bereit[art]||station(s)?.key!=='pult')return false
 const a=h.luft={art,kind:art,ab:h.zeit,bis:h.zeit+30,x:0,z:-10,schuss:0,vorrat:3,state:'fahrt'}
 if(art==='ac')anlegen(a)
 h.shop=null;s.p.sprinting=false;s.p.speed=s.w.aim=s.w.sprint=0
 resetFocus(s);resetTrigger(s.w)
 return true
}
export function endeLuft(s,zeit=s.hof.zeit){
 const h=s.hof,a=h.luft
 if(!a)return false
 h.bereit[a.art]=zeit+30
 h.luft=null;h.sperre=true;resetTrigger(s.w)
 return true
}
function richtung(a,b){
 const d=len(a,b)||1
 return {x:(b.x-a.x)/d,y:(b.y-a.y)/d,z:(b.z-a.z)/d}
}
export function blick(h){
 const a=h.luft
 if(!a)return null
 const ac=a.art==='ac',u=ac?(h.zeit-a.ab)*.215:0
 const pos=ac?{x:Math.sin(u)*32,y:49,z:Math.cos(u)*34}:{x:a.x,y:55,z:a.z+12}
 // Feste Nordrichtung auch beim Lenken über die Senkrechte hinaus.
 if(a.flug)return {...a.flug.pos,yaw:0,pitch:-1.36,fov:69}
 const b={x:a.x,y:0,z:a.z},p=pos
 return {...p,yaw:face(p,b),pitch:Math.atan2(b.y-p.y,dist(p,b)),fov:ac?a.bildwinkel:67}
}
export function prognose(s){
 const q=s.hof.luft?.flug
 return q&&aimHit(s,q.pos,q.v,160).at
}
function einschlag(s,hit,q,emit){
 const {at,body,victim}=hit,h=s.hof
 const src=add(at,q.v,-.13)
 if(q.radius){
  sound(emit,'explode',at);emit({type:'boom',pos:at,klasse:3,ball:Math.min(4,q.radius*.46),id:q.id})
 }else emit({type:'impact',pos:at,mat:body?.mat||'metal',force:2})
 let getroffen=false
 for(const e of s.enemies){
  if(!active(s,e))continue
  const direkt=e===victim,b=eyes(e),d=len(src,b)
  if(!direkt&&(d>=q.radius||!clear(s,src,b)))continue
  const wert=direkt?q.kraft:q.kraft*(1-d/q.radius)
  injure(s,e,wert,direkt?at:b,q.id,emit,{owner:'player',source:src,environment:true,explosive:!!q.radius,druck:wert,velocity:q.v})
  getroffen=true
 }
 for(const v of h.wagen){
  if(!v.hp)continue
  const direkt=body?.fahrzeug===v.id,b={x:v.x,y:v.box.y,z:v.z},d=len(src,b)
  if(!direkt&&(d>=q.radius||!clear(s,src,b,.02,false,v.id)))continue
  wagenTreffer(s,v.id,direkt?q.kraft:q.kraft*(1-d/q.radius),q.id,at,emit,null,true)
  getroffen=true
 }
 h.quittung={text:getroffen?'Treffer':'Einschlag',bis:h.zeit+.65}
}
// Flug, Steuerung und Uhren verwenden aktive Sekunden. Die Kamera besitzt
// nur einen Verweis, die Ladung selbst fliegt nach der Rückkehr weiter.
export function luftSchritt(s,i,dt,emit){
 const h=s.hof,a=h.luft
 if(a){
  const ac=a.art==='ac',q=a.flug
  if(i.cancel||i.use||h.zeit>=a.bis-1e-8)endeLuft(s,Math.min(a.bis,h.zeit))
  else if(q){
   const dx=(i.dx||0)*1.55,dz=-(i.dy||0)*1.55,f=-1/q.v.y
   const breite=Math.min(.68,(h.format||1)*.51)
   q.v=richtung({x:0,y:0,z:0},{x:clamp(q.v.x*f+dx,-breite,breite),y:-1,z:clamp(q.v.z*f+dz,-.79,.32)})
  }else{
   const b=blick(h),k=ac?Math.tan(b.fov*Math.PI/360)*102:56
   const rechts=vec(b.yaw+Math.PI/2),vor=vec(b.yaw),dx=(i.dx||0)*k,dz=(i.dy||0)*k
   a.x=clamp(a.x+rechts.x*dx+vor.x*dz,-44,44);a.z=clamp(a.z+rechts.z*dx+vor.z*dz,-38,49)
   if(ac)bordUhren(a,dt)
   const feuern=ac?bordAbzug(a,{...i,zoomCycle:i.optik||i.zoomCycle},dt,emit):
    i.pressed&&a.vorrat>0&&h.zeit+1e-8>=a.schuss
   if(feuern){
    const [id,,speed,kraft,radius]=ac?bordDaten[a.waffe]:['rocket',6,21,550,9]
    const pos=blick(h),v=richtung(pos,{x:a.x,y:0,z:a.z})
    const flug={pos,v,id,speed,kraft,radius}
    h.ladungen.push(flug)
    if(!ac){a.flug=flug;a.schuss=h.zeit+6;a.vorrat--}
    emit({type:'shot',id,time:s.t,origin:pos,air:true})
   }
  }
 }
 for(let j=h.ladungen.length-1;j>=0;j--){
  const q=h.ladungen[j],hit=aimHit(s,q.pos,q.v,q.speed*dt)
  q.pos=hit.at
  if(!hit.body&&!hit.victim&&q.pos.y>0)continue
  einschlag(s,hit,q,emit);h.ladungen.splice(j,1)
  if(a?.flug===q)delete a.flug
 }
}
