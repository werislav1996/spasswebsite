import {koerper,glieder} from './impact-pose.js'
import {ort,mitte} from './impact-gelenke.js'
import {auflage,kontakt} from './impact-kontakt.js'
import {vec,len,dist,face,add,clamp,sound,wall,clear} from './space.js'

// Relative Massen und Stossdämpfung sind Darstellungswerte. Ein Fundstück
// enthält weiterhin exakt das ausgegebene Waffenobjekt samt Restmunition.
const dropId=(owner,slot)=>owner.id+'/'+(owner.generation||0)+'/'+slot
const gewicht={armL:.84,armR:.84,legL:1.14,legR:1.14,helmet:.62}
const masse=q=>q.gun?(['pistol','compact','revolver'].includes(q.gun.id)?.65:q.gun.id==='lmg'?1.24:.92):1
const drift=e=>{
 const v=vec(e.travelYaw??e.yaw),walk=clamp(e.walk||0,0,4)
 return {x:v.x*walk,y:e.vy||0,z:v.z*walk}
}
function schwung(s,v,force,mass,old={},side=1){
 const k=force/mass,q=old.vx!=null?old:{vx:old.x||0,vy:old.y||0,vz:old.z||0}
 return {vx:clamp(q.vx+v.x*k,-19,19),vy:clamp(q.vy+(v.y||0)*k*.64+Math.min(7,.48+.59*k),-17,11),
  vz:clamp(q.vz+v.z*k,-19,19),spin:side*clamp(3+k*1.26,2,17),time:s.t,bounced:false}
}
function frei(s,from,q,r){
 const d=len(from,q)
 if(d<.01)return q
 const v={x:(q.x-from.x)/d,y:(q.y-from.y)/d,z:(q.z-from.z)/d}
 const h=wall(s,from,v,d+r)
 return h.body?add(from,v,Math.max(0,h.d-r)):q
}
export function dropGun(s,e,owner,gun,slot='drop',pose=koerper(e,s.t),hand=e.impact?.hand??1){
 if(owner[slot])return owner[slot]
 const pos=frei(s,pose.chest,pose[hand<0?'handL':'handR'],.065)
 const a=e.impact?.last?.dir??vec(e.impactYaw??e.yaw),v=vec(e.yaw+hand*1.42)
 const start=drift(e)
 start.x+=v.x*.68;start.z+=v.z*.68
 const kick=clamp((e.hp?.27:.54)*(e.impactWeight||.5)+(e.impact?.last?.impulse||0)*.33,0,5.8)
 const q=owner[slot]={...ort(pos),gun,yaw:e.yaw,dropId:dropId(owner,slot)}
 q.motion=schwung(s,a,kick,masse(q),start,hand)
 owner.disarmedAt=s.t
 return q
}
function beuge(a,b,c){
 const l=len(a,b)*len(b,c)||1
 return Math.acos(clamp(((b.x-a.x)*(c.x-b.x)+(b.y-a.y)*(c.y-b.y)+(b.z-a.z)*(c.z-b.z))/l,-1,1))
}
// Der Knick liegt in der Ebene des bisherigen Gelenks. Diese Drehung
// um die Längsachse bewahrt auch bei gedrehter Figur die Ellenbogenseite.
function lage(a,b,knick,arm){
 const yaw=face(a,b),pitch=Math.atan2(b.y-a.y,dist(a,b))
 const m=mitte(a,b),x=knick.x-m.x,y=knick.y-m.y,z=knick.z-m.z
 const dx=x*Math.cos(yaw)+z*Math.sin(yaw)
 const dz=y*Math.cos(pitch)+(z*Math.cos(yaw)-x*Math.sin(yaw))*Math.sin(pitch)
 const vorzeichen=arm?-1:1
 return {yaw,pitch,roll:Math.atan2(dx*vorzeichen,dz*vorzeichen),bend:clamp(beuge(a,knick,b),0,2.42)}
}
export function abtrennen(s,e,key,dir,power,pose=koerper(e,s.t)){
 if(!Object.hasOwn(gewicht,key)||e.parts?.[key]||e.ko||e.kind==='boss')return false
 const side=key.at(-1),helm=key==='helmet',arm=key.startsWith('arm')
 const a=helm?pose.head:pose[(arm?'shoulder':'thigh')+side]
 const b=helm?add(a,{x:0,y:1,z:0},.21):pose[(arm?'hand':'foot')+side]
 const q=frei(s,pose.chest,mitte(a,b),.11)
 const impulse=typeof dir==='number'?vec(dir):dir||vec(e.yaw)
 const start=drift(e)
 const winkel=helm?{yaw:e.yaw,pitch:0,roll:0,bend:0}:lage(a,b,pose[key],arm)
 const part={...ort(q),...winkel,
  motion:schwung(s,impulse,clamp(power||0,.5,10),gewicht[key],start,side==='L'?-1:1)}
 ;(e.parts??={})[key]=part
 return part
}

function gegenstand(s,q,key,dt,emit){
 const helm=key==='helmet',arm=key?.startsWith('arm')
 const r=key?(helm?.153:arm?.103:.127):(q.gun.id==='lmg'?.082:.061)
 if(!q.motion&&!auflage(s,q,r))q.motion={vx:0,vy:0,vz:0,time:s.t,bounced:true,spin:0}
 const m=q.motion
 if(!m)return
 const alt=ort(q)
 m.vy=Math.max(-24,m.vy-17.6*dt)
 q.x+=dt*m.vx;q.y+=dt*m.vy;q.z+=dt*m.vz
 const land=kontakt(s,ort(alt),q,r)
 m.time=s.t
 q.yaw=(q.yaw||0)+dt*(m.spin??6.3)
 if(key){
  q.roll+=dt*m.spin*.79
  q.pitch+=dt*m.spin*.43
 }
 if(Math.abs(q.x-alt.x)<Math.abs(dt*m.vx)*.7)m.vx*=-.27
 if(Math.abs(q.z-alt.z)<Math.abs(dt*m.vz)*.7)m.vz*=-.27
 if(!land)return
 if(!m.bounced&&m.vy<-1.9){
  m.bounced=true;m.vy*=-.21;m.vx*=.48;m.vz*=.48;m.spin=(m.spin??6.3)*.37
  if(helm||!key)sound(emit,'metal',ort(q))
  return
 }
 const fade=Math.exp(-15*dt)
 m.vx*=fade;m.vz*=fade;m.vy=0;m.spin=(m.spin??6.3)*fade
 if(key&&!helm){q.pitch*=fade;q.roll*=fade;q.bend*=fade}
 if(Math.hypot(m.vx,m.vz)>.13||key&&!helm&&Math.abs(q.pitch)>.04)return
 delete q.motion
 if(key&&!helm)q.pitch=q.roll=q.bend=0
 // Schultern und Lauf parallel zur Wand ausrichten, auch nach einem
 // erneuten Anstoss. Der Helm hat keine bevorzugte lange Achse.
 if(!helm)for(let i=0;i<8;i++){
  const yaw=q.yaw+i*Math.PI/4,d=key?(arm?.33:.39):.54
  if(!wall(s,q,vec(yaw),d).body&&!wall(s,q,vec(yaw+Math.PI),key?d:.29).body){q.yaw=yaw;break}
 }
}

export function weaponStep(s,e,dt,emit){
 if(dt<=0)return
 if(e.drop)gegenstand(s,e.drop,null,dt,emit)
 if(e.sideDrop)gegenstand(s,e.sideDrop,null,dt,emit)
 if(e.parts)for(const [k,q] of Object.entries(e.parts))gegenstand(s,q,k,dt,emit)
}
export function teileStoss(s,e,src,reach,power){
 function stosse(q,mass){
  const d=len(q,src)
  if(d>=reach||!clear(s,src,q,.001))return
  const n=d||1,v={x:(q.x-src.x)/n,y:(q.y-src.y)/n,z:(q.z-src.z)/n}
  q.motion=schwung(s,v,power*(1-d/reach),mass,q.motion)
 }
 for(const q of [e.drop,e.sideDrop])if(q)stosse(q,masse(q))
 if(e.parts)for(const [k,q] of Object.entries(e.parts))stosse(q,gewicht[k])
}

const wert=(n,limit)=>Number.isFinite(n)&&Math.abs(n)<limit
function gueltig(s,m,teil){
 return m==null||['vx','vy','vz'].every(k=>wert(m[k],32))&&wert(m.time,1e8)&&m.time>=0&&m.time<=s.t+.002&&
  typeof m.bounced==='boolean'&&(!teil&&m.spin==null||wert(m.spin,20))
}
export function pruefeTeile(s,e){
 for(const slot of ['drop','sideDrop']){
  const q=e[slot]
  if(q==null)continue
  if(!['x','y','z'].every(a=>wert(q[a],s.sw?8010:256)))return false
  if((slot==='sideDrop'||q.dropId!=null)&&q.dropId!==dropId(e,slot)||
    q.yaw!=null&&!wert(q.yaw,1e8)||!gueltig(s,q.motion,false))return false
 }
 if(e.parts==null)return true
 if(e.kind==='boss'||Array.isArray(e.parts)||typeof e.parts!=='object')return false
 for(const [k,q] of Object.entries(e.parts)){
  if(!q||!(k==='helmet'?e.helmetOff:glieder.includes(k)&&e.impact?.missing?.[k]))return false
  if(!['x','y','z'].every(a=>wert(q[a],s.sw?8010:256))||!['yaw','roll','pitch'].every(a=>wert(q[a],1e5))||
    !wert(q.bend,2.43)||q.bend<0||!gueltig(s,q.motion,true))return false
 }
 return true
}
