import {floorAt} from './layout.js'
import {clamp,dist,face,len,vec,add,wall,sound} from './space.js'

// Drei Kontaktkörper für Schuhe, Becken und Schultergürtel. Die zusätzliche
// Diagonale begrenzt das Einknicken, auch wenn ein Ende über der Treppe hängt.
const sizes=[.147,.217,.203]
export const fallBudget=6
const point=(p,h,vx,vy,vz)=>({x:p.x,y:p.y+h,z:p.z,vx,vy,vz})
function fallStart(s,e){
 const a=vec(e.fall),step=vec(e.travelYaw??e.yaw),walk=Math.min(3.3,e.walk)*.64
 const push=clamp(e.push||0,0,8.6),limp=e.zone==='leg'
 const out=e.bodyFall={arc:0,yaw:e.fall,roll:0,fold:0,still:0,time:e.dead}
 // Ein schwacher Stoss an einer Brüstung gleitet an den Holmen ab.
 // Erst ein kräftiger Impuls hebt den Schwerpunkt über die obere Stange.
 const rim=wall(s,{x:e.x,y:e.y+.98,z:e.z},a,1.51)
 if(push<4.4&&rim.body&&rim.body.high-e.y<1.15&&rim.body.mat==='metal'&&!rim.body.kind){
  out.stop={x:rim.at.x-a.x*.23,z:rim.at.z-a.z*.23,dx:a.x,dz:a.z}
 }
 const speed=limp?[1.24,.66,.34]:[.21,.73,1]
 out.nodes=sizes.map((r,i)=>{
  const v=push*speed[i]+(i===2?e.electricAt===e.dead?.44:e.ko?1.5:1.02:0)
  return point(e,[r,.87,1.608][i],a.x*v+step.x*walk,(e.vy||0)+(push>6?i*.69:0),a.z*v+step.z*walk)
 })
 e.push=e.vy=0
 return out
}
function constrain(a,b,lo,hi=lo){
 const d=len(a,b)||.0001,f=.5*(1-clamp(d,lo,hi)/d)
 for(const k of ['x','y','z']){
  const delta=(a[k]-b[k])*f
  a[k]-=delta;b[k]+=delta
 }
}
// Kurze Achsenstrahlen halten den Normalanteil zurück. Parallel zur
// Wand bleiben Rutschen und der Auslauf über die Tischkante möglich.
function collide(s,a,b,r){
 let grounded=false
 for(const k of ['x','z','y']){
  const delta=b[k]-a[k],dir=Math.sign(delta)
  if(!dir)continue
  const v={x:0,y:0,z:0};v[k]=dir
  const h=wall(s,a,v,Math.abs(delta)+r)
  if(h.body){
   b[k]=a[k]+dir*Math.min(Math.abs(delta),Math.max(0,h.d-r))
   if(k==='y'&&dir<0)grounded=true
  }
  if(k!=='y'&&floorAt(b.x,b.z,a.y,s)<-1)b[k]=a[k]
  a[k]=b[k]
 }
 const floor=floorAt(b.x,b.z,b.y-r,s)
 if(floor>=0&&b.y-r<floor+.003&&floor<b.y+.34){b.y=floor+r;grounded=true}
 return grounded
}
function rollDown(s,p,h,dt){
 // Nur eine durchgehende Rampe, keine beliebige benachbarte Etage.
 for(const k of ['x','z']){
  const q={x:p.x,z:p.z};q[k]+=.21
  const diff=floorAt(q.x,q.z,h,s)-h
  if(Math.abs(diff)>.036&&Math.abs(diff)<.22)p['v'+k]-=diff*71*dt
 }
}
export function bodyStep(s,e,dt,emit,allow){
 let b=e.bodyFall
 if(!b){
  if(!allow||e.dead<0||s.t-e.dead>.08||e.kind==='boss'||s.practice||!e.fallStyle)return false
  b=fallStart(s,e)
 }
 if(!b.nodes)return true
 // Die Kartusche spannt den Körper kurz an, dann knicken die Knie ein.
 if(e.electricAt===e.dead&&s.t-e.dead<.115){
  b.time=s.t;b.air=false;b.arc=.026*Math.abs(Math.sin((s.t-e.dead)*108));return true
 }
 const [feet,hip,top]=b.nodes,was=b.nodes.map(q=>({x:q.x,y:q.y,z:q.z}))
 for(const p of b.nodes){
  p.vy=Math.max(-17,p.vy-17.6*dt)
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
 }
 const age=s.t-e.dead
 for(let pass=0;pass<3;pass++){
  constrain(feet,hip,.72);constrain(hip,top,.74)
  constrain(feet,top,e.zone==='leg'?1.06:1.24,1.46)
 }
 let speed=0,contacts=0
 for(let i=0;i<3;i++){
  if(b.stop){
   const q=b.nodes[i],w=b.stop,k=(q.x-w.x)*w.dx+(q.z-w.z)*w.dz
   if(k>0){q.x-=k*w.dx;q.z-=k*w.dz}
  }
  const p=b.nodes[i],old=was[i],a={...old},r=sizes[i],land=collide(s,a,p,r)
  if(land){
   if(p.vy<-5.3&&!b.landed){sound(emit,'punch',{x:p.x,y:p.y,z:p.z});b.landed=true}
   contacts++
  }
  const damping=Math.exp(-dt*(land?8.4:.87))
  for(const k of ['x','y','z'])p['v'+k]=clamp((p[k]-old[k])/dt,-17,17)*damping
  if(land)rollDown(s,p,p.y-r,dt)
  speed=Math.max(speed,Math.hypot(p.vx,p.vy,p.vz))
 }
 // Das obere Gelenk darf zur Seite ausweichen, wenn die Wand das
 // anfängliche Kippen abfängt. Auch auf ebenem Boden fällt es sicher um.
 if(contacts&&dist(feet,top)<.86&&top.y-feet.y>.74){
  const a=vec(e.fall+(age>.37?e.direction*1.34:0))
  top.vx+=a.x*13*dt;top.vz+=a.z*13*dt
 }
 const arc=Math.atan2(dist(feet,top),top.y-feet.y)
 b.arc=clamp(arc,0,2.5);b.fold=clamp((1.46-len(feet,top))*2.65)
 if(dist(feet,top)>.045)b.yaw=face(feet,top)
 const descent=Math.max(0,e.y-(feet.y-sizes[0]))
 if(descent&&contacts&&age>.31)b.roll+=e.direction*descent*2.56
 e.x=feet.x;e.y=feet.y-sizes[0];e.z=feet.z
 b.time=s.t;b.still=contacts>=2&&speed<.23&&b.arc>.92?b.still+dt:0
 b.air=!contacts
 if(b.still>.14||age>2.65&&contacts>=2||age>4.3){
  delete b.nodes;delete b.stop;b.air=false
 }
 return true
}

export function dropGun(s,e,owner,gun){
 const v=vec(e.yaw+1.42),p={x:e.x,y:e.y+1.13-(e.duck||0),z:e.z}
 const hand=add(p,v,Math.max(0,wall(s,p,v,.22).d-.072))
 const a=vec(e.impactYaw??e.yaw),kick=e.hp?0:.42*(e.impactWeight||.5)
 owner.drop={...hand,gun,yaw:e.yaw,motion:{vx:v.x*.72+a.x*kick,vy:.5,vz:v.z*.72+a.z*kick,time:s.t,bounced:false}}
 owner.disarmedAt=s.t
}
export function weaponStep(s,e,dt,emit){
 const q=e.drop
 // Nach dem Umkippen eines Tischs muss auch die bereits ruhende Beute
 // auf den neuen Boden fallen. Alte Ablagen behalten ihre Griffhöhe.
 if(!q.motion&&q.y>floorAt(q.x,q.z,q.y,s)+.19&&
    !wall(s,q,{x:0,y:-1,z:0},.126).body)
  q.motion={vx:0,vy:0,vz:0,time:s.t,bounced:true}
 const m=q.motion
 if(!m)return
 q.yaw??=e.id*1.753
 const old={x:q.x,y:q.y,z:q.z}
 m.vy-=17.6*dt
 q.x+=dt*m.vx;q.y+=dt*m.vy;q.z+=dt*m.vz
 const r=q.gun.id==='lmg'?.082:.061,grounded=collide(s,{...old},q,r)
 m.time=s.t;q.yaw+=dt*(m.bounced?2.1:6.3)
 if(Math.abs(q.x-old.x)<Math.abs(dt*m.vx)*.7)m.vx*=-.27
 if(Math.abs(q.z-old.z)<Math.abs(dt*m.vz)*.7)m.vz*=-.27
 if(!grounded)return
 if(!m.bounced&&m.vy<-1.9){
  m.bounced=true;m.vy*=-.21;m.vx*=.48;m.vz*=.48
  sound(emit,'metal',{x:q.x,y:q.y,z:q.z})
  return
 }
 delete q.motion
 // Die Mündung wird an der Wand parallel zur Kante ausgerichtet.
 for(let i=0;i<8;i++){
  const yaw=q.yaw+i*Math.PI/4,v=vec(yaw)
  if(!wall(s,q,v,.54).body&&!wall(s,q,vec(yaw+Math.PI),.29).body){q.yaw=yaw;break}
 }
}
export function validateFalls(s,e){
 const b=e.bodyFall,m=e.drop?.motion
 const values=(o,fields,max)=>fields.every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<max)
 if(b&&(!values(b,['arc','yaw','roll','fold','time','still'],1e8)||e.hp>0||b.arc<0||b.arc>2.5||
   b.fold<0||b.fold>1||b.stop&&!values(b.stop,['x','z','dx','dz'],150)||b.time>s.t+.002||typeof b.air!=='boolean'||
   b.nodes!=null&&(!Array.isArray(b.nodes)||b.nodes.length!==3||b.nodes.some(p=>!p||
    !values(p,['x','y','z'],150)||!values(p,['vx','vy','vz'],24)||len(e,p)>4))))return false
 if(e.drop?.yaw!=null&&!Number.isFinite(e.drop.yaw))return false
 return !m||values(m,['vx','vy','vz'],32)&&Number.isFinite(m.time)&&m.time<=s.t+.002&&typeof m.bounced==='boolean'
}
