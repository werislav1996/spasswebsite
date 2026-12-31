import {add,clamp,clear,dist,eyes,len,stand,vec,wall} from './space.js'
import {bodenImGebiet,floorAt} from './layout.js'
export const schwebt53=r=>r?.art==='pendel'||r?.art==='fassade'
// Die Höhe gilt relativ zum Start der Bewegung. Die Kartenoberkante
// der alten Innenräume bleibt ausserhalb der Kampagne unverändert.
const decke=(s,p)=>(s.sw||s.schwer142?.huttwil)?p.y+20:20
const steighoehe=(s,p)=>(s.sw||s.schwer142?.huttwil)?p.y+15.95:15.95
const gurt=p=>({x:p.x,y:p.y+1.19,z:p.z})
const punkt=p=>({x:p.x,y:p.y,z:p.z})
export function hochanker53(s,von,richtung,weite){
 const h=wall(s,von,richtung,weite),b=h.body
 if(!b||b.dynamic||b.gate||b.sicherung&&!['swall','sbau'].includes(b.kind)||b.door!=null||
    b.protectedBy||b.fahrzeug||b.damageId||b.mat==='glass'||h.at.y<s.p.y+2.68||
    h.d<2.2||h.at.y>decke(s,s.p))return
 const ziel=add(h.at,richtung,-.05)
 return {art:s.zug53===1?'pendel':'fassade',ziel,ankerpunkt:punkt(s.p),
  radius:len(gurt(s.p),ziel),vx:0,vy:0,vz:0}
}
const eingaben=new WeakMap()
export function eingabe53(s,r,i){
 const v=vec(s.p.yaw),u=vec(s.p.yaw+Math.PI/2),x=i.x||0,z=i.z||0
 eingaben.set(r,{x:v.x*z+u.x*x,z:v.z*z+u.z*x,auf:z})
}
export function zugschritt53(s,r,dt){
 if(!dt)return true
 const {p}=s,z=r.ziel,b=gurt(p),i=eingaben.get(r)||{x:0,z:0,auf:0}
 if(!clear(s,b,z,.075))return false
 const q=punkt(p)
 if(r.art==='fassade'){
  // Annähern und danach parallel zur Fassade aufsteigen. Am Haltepunkt
  // bleibt die Pistole frei. Rückwärts löst die Bremse zum Abseilen.
  const d=dist(p,z),weg=Math.min(Math.max(0,d-.54),dt*r.tempo*.66)
  const hoch=Math.min(steighoehe(s,r.ankerpunkt)-.1,z.y-1.9,r.ankerpunkt.y+8)
  const y=i.auf<-.25?r.ankerpunkt.y:hoch
  q.y+=clamp(y-p.y,-4*dt,4*dt)
  if(weg>0){q.x+=(z.x-p.x)*weg/d;q.z+=(z.z-p.z)*weg/d}
  if(!stand(s,q.x,q.y,q.z,.32,1.76)){q.x=p.x;q.z=p.z}
 }else{
  // Projektion auf eine gespannte Leine. Der radiale Anteil der
  // Geschwindigkeit verschwindet bei Zug, tangential bleibt er erhalten.
  r.vx+=(i.x*8-r.vx*.48)*dt;r.vz+=(i.z*8-r.vz*.48)*dt;r.vy-=14*dt
  const rest=len(gurt(r.ankerpunkt),z)
  r.radius=Math.max(Math.min(rest,Math.max(1.18,z.y-r.ankerpunkt.y-2)),r.radius-dt*4)
  q.x+=r.vx*dt;q.y+=r.vy*dt;q.z+=r.vz*dt
  const u=add(gurt(q),z,-1),d=Math.hypot(u.x,u.y,u.z)
  if(d>r.radius){
   const radial=Math.max(0,(r.vx*u.x+r.vy*u.y+r.vz*u.z)/(d*d))
   for(const k of ['x','y','z']){
    q[k]-=u[k]*(d-r.radius)/d
    r['v'+k]-=u[k]*radial
   }
  }
  if(!stand(s,q.x,q.y,q.z,.32,1.76)){
   q.x=p.x;q.z=p.z;r.vx*=-.29;r.vz*=-.29
  }
 }
 const boden=floorAt(q.x,q.z,q.y,s)
 if(q.y<boden){q.y=boden;r.vy=0}
 if(q.y>steighoehe(s,r.ankerpunkt)||!bodenImGebiet(s,q.x,q.z,q.y)||!stand(s,q.x,q.y,q.z,.32,1.76)||len(q,p)>.41||!clear(s,gurt(q),z,.075))return false
 Object.assign(p,q,{ground:false,vy:0,speed:0,sprinting:false,lean:0})
 return true
}
export function gueltigerZug53(s,r){
 return schwebt53(r)&&r.ankerpunkt&&['x','y','z'].every(k=>Number.isFinite(r.ankerpunkt[k])&&
   Number.isFinite(r['v'+k])&&Math.abs(r['v'+k])<45)&&len(r.ankerpunkt,r.ziel)<=47&&len(s.p,r.ziel)<=47&&
   r.radius>0&&r.radius<=47&&r.ziel.y<=decke(s,r.ankerpunkt)&&r.ziel.y>r.ankerpunkt.y+2.4
}
