import {wachbetrieb} from './trainingsart.js'
import {clamp,vec,stand,ground,sound,sicherung} from './space.js'
import {floorAt} from './layout.js'
import {impact} from './environment.js'
import {active,notice,sprintContact} from './combat.js'
import {anschlag} from './weapons.js'

const radius=.32
function frei(s,q,h,glass){
 return stand(s,q.x,q.y,q.z,radius,h,glass)&&!s.enemies.some(e=>
  Math.abs(e.x-q.x)<.66&&Math.abs(e.z-q.z)<.66&&e.y<q.y+h&&e.y+1.68>q.y&&
  (e.x-q.x)**2+(e.z-q.z)**2<.38&&active(s,e))
}
function bogen(m,u){
 const {x,y,z,dx,dz}=m
 return {x:x+dx*u,y:y+.66*4*u*(1-u),z:z+dz*u}
}
const scheibe=b=>b.dive===true&&b.mat==='glass'&&b.damageId
function durchgang(s,m,u,glass){
 const q=bogen(m,u),f=floorAt(q.x,q.z,m.y,s)
 if(Math.abs(f-m.y)>.14||!frei(s,q,1.12+.64*Math.max(0,1-u*4),glass))return null
 return q
}
// Erst die ganze Strecke mit derselben Körperform wie beim Durchtritt prüfen.
// Die Bewegung bleibt beim kurzen Antippen zwischen zwei Fokustakten erhalten.
export function sprungEingabe(s,i){
 if(i.dive===false||!i.diveTap&&(!i.jump||!i.sprint)||Math.abs(i.x||0)<.72||Math.abs(i.z||0)>.48)return i
 const {p}=s,side=Math.sign(i.x),d=vec(p.yaw+side*Math.PI/2)
 const m={kind:'dive',x:p.x,y:p.y,z:p.z,dx:d.x*4,dz:d.z*4,side,duration:.68}
 let ok=p.ground&&!p.motion&&!s.pose&&!s.transit&&!(p.recover>s.t)&&!i.inputLocked
 for(let n=1;ok&&n<=50;n++)ok=!!durchgang(s,m,n/50,scheibe)
 return {...i,jump:false,divePlan:ok?m:null,blockedDive:!ok}
}
function krach(s,emit,loud){
 sound(emit,'step',s.p,{surface:ground(s.p,s),quiet:false,sprint:loud>=8,own:true})
 if(s.schwer142?.fuss)s.schwer142.fuss.noise(loud)
 else if(wachbetrieb(s))notice(s,s.p,loud,true)
}
function fertig(s,emit){
 const p=s.p
 p.motion=null;p.recover=s.t+.34;p.crouch=true;p.speed=Math.min(p.speed,1.72);p.step=0
 const f=floorAt(p.x,p.z,p.y,s)
 p.ground=Math.abs(f-p.y)<.04;p.vy=0
 if(p.ground)p.y=f
 krach(s,emit,6)
}
export function sonderbewegung(s,i,dt,emit){
 const {p,t,w}=s,x=i.x||0,z=i.z||0,n=Math.hypot(x,z)
 if(!p.motion&&p.ground&&!s.pose&&!(p.recover>t)){
  if(i.divePlan&&Math.hypot(i.divePlan.x-p.x,i.divePlan.z-p.z)<.05){
   p.motion={...i.divePlan,start:t};p.ground=false;p.vy=0
  }else if(i.crouch&&i.sprint&&p.sprinting&&p.speed>=4.6&&n>.6){
   const a=p.yaw+Math.atan2(x,z)
   p.motion={kind:'slide',start:t,duration:.6,a,initial:Math.min(5.82,p.speed)}
  }
  if(p.motion){p.crouch=true;krach(s,emit,9)}
 }
 const m=p.motion
 const run=!!(i.sprint&&n>.15&&!m&&!p.crouch&&!i.crouch&&!i.fire&&!i.pressed&&!i.aim&&!w.burst&&
  !(w.buffer>=t)&&!(w.lowerUntil>=t)&&!(p.recover>t)&&!(p.bumpUntil>t))
 if(p.sprinting&&!run&&p.speed>3.6)w.lowerUntil=t+anschlag(w)
 p.sprinting=i.sprint=run
 if(!m){
  if(p.recover>t)i.crouch=i.jump=false
  if(run&&p.speed>4.6&&p.ground){
   const d=vec(p.yaw+Math.atan2(x,z))
   for(const e of s.enemies)if((e.x-p.x)**2+(e.z-p.z)**2<.69&&
    (e.x-p.x)*d.x+(e.z-p.z)*d.z>.4&&(s.schwer142?.fuss?s.schwer142.fuss.bump(e):sprintContact(s,e,emit))){
    p.bumpUntil=t+.37;p.sprinting=i.sprint=false;p.speed=2;w.lowerUntil=t+anschlag(w);break
   }
  }
  return false
 }
 // In einem Welttakt können mehrere Bewegungsschritte liegen.
 m.age=(m.age??Math.max(0,t-m.start))+dt
 const u=clamp(m.age/m.duration)
 p.lean*=Math.exp(-dt*26)
 p.eye=1.01+.64*Math.max(0,1-u*4)
 if(m.kind==='dive'){
  const panes=[],q=durchgang(s,m,u,b=>{if(!scheibe(b))return false;panes.push(b);return true})
  if(!q){fertig(s,emit);return true}
  for(const body of panes){
   const at={x:clamp(q.x,body.left,body.right),y:q.y+p.eye,z:clamp(q.z,body.back,body.front)}
   impact(s,{body,at},{id:'dive'},emit)
   if(!s.damage[body.damageId]?.level){fertig(s,emit);return true}
   notice(s,at,21,true)
  }
  Object.assign(p,q);p.speed=4/m.duration
 }else{
  const a=Math.atan2(x,z)+p.yaw-m.a
  m.a+=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-.62,.62)*dt*1.38*Math.min(1,n)
  const d=vec(m.a),speed=1.54+(m.initial-1.54)*(1-u)**1.28
  const q={x:p.x+d.x*speed*dt,z:p.z+d.z*speed*dt,y:p.y},f=floorAt(q.x,q.z,p.y,s)
  if(Math.abs(f-p.y)>.18||!frei(s,q,p.eye+.11)){fertig(s,emit);return true}
  Object.assign(p,q);p.y=f;p.speed=speed
 }
 if(u>=1-1e-8)fertig(s,emit)
 return true
}
export function vaultPoint(m,u){
 const {from,to}=m,v=clamp((u-.19)/.62),a=v*v*(3-2*v)
 return {x:from.x+(to.x-from.x)*a,y:from.y+(to.y-from.y)*a+1.5*Math.sin(Math.PI*u),z:from.z+(to.z-from.z)*a}
}
export function vaultFree(s,m,u){
 const q=vaultPoint(m,u)
 // Beim Überstieg ist der Fuss bis zu 1,5 m über dem Boden. Auch am
 // Scheitel bleibt eine geschlossene Brüstung zwischen Start und Ziel gesperrt.
 return !sicherung(s,q.x,m.from.y,q.z)&&Math.abs(floorAt(q.x,q.z,m.from.y,s)-m.from.y)<.39&&frei(s,q,1.78)
}
export function landung(s,emit){krach(s,emit,s.p.crouch?3.2:7.2)}
