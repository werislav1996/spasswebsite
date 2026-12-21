// Alte Sicherungen dürfen weder eine Etage noch eine geschlossene Tür überqueren.
// Die Suche sieht nur durch die am Ausgangsort neu hinzugekommenen Möbel hindurch.
import {stand} from './space.js'
import {floorAt} from './layout.js'

function ausweichen(s,q,r,h){
 if(stand(s,q.x,q.y,q.z,r,h))return true
 // Bewegte Wagen liefern für jeden Kollisionsaufruf einen neuen Quader.
 const schluessel=b=>b.nachlauf&&b.ausbau||b
 const alt=new Set()
 const ursprung=stand(s,q.x,q.y,q.z,r,h,b=>{
  if(!b.mobiliar)return false
  alt.add(schluessel(b))
  return true
 })
 if(!ursprung||!alt.size)return q!==s.p
 if(q.motion?.kind==='dive'&&q===s.p)return false
 const {x,y,z}=q
 const boden=floorAt(x,z,y,s)
 const andere=[s.p,...s.enemies].filter(e=>e!==q&&e.hp>0&&Math.abs(e.y-y)<1.7)
 const frei=b=>alt.has(schluessel(b))
 // Ringsuche in 10-cm-Schritten. Rechteckige Möbel lösen sich am schnellsten
 // entlang einer Achse. Diagonalen helfen neben Pfosten und am Türrahmen.
 for(let i=1;i<=24;i++)for(let j=0;j<16;j++){
  const dx=.1*i*Math.cos(j*Math.PI/8),dz=.1*i*Math.sin(j*Math.PI/8)
  const X=x+dx,Z=z+dz
  if(!stand(s,X,y,Z,r,h)||andere.some(e=>(X-e.x)**2+(Z-e.z)**2<.48))continue
  let sicher=true
  for(let k=1;k<=i;k++){
   const u=x+dx*k/i,v=z+dz*k/i
   if(Math.abs(floorAt(u,v,y,s)-boden)>.035||!stand(s,u,y,v,r,h,frei)){
    sicher=false
    break
   }
  }
  if(!sicher)continue
  q.x=X;q.z=Z
  if(q.route){q.route=[];q.think=0}
  for(const n of q.bodyFall?.nodes||[]){n.x+=dx;n.z+=dz}
  if(q.bodyFall?.stop){q.bodyFall.stop.x+=dx;q.bodyFall.stop.z+=dz}
  return true
 }
 return false
}
export function alterGrundriss(s){
 if(s.umgestellt!=null)return s.schutzplan===1&&s.umgestellt===true
 if(s.schutzplan!==1)return true
 if(!s.transit&&!ausweichen(s,s.p,.308,s.p.crouch?1.1:1.74))return false
 for(const e of s.enemies){
  if(!ausweichen(s,e,.32,e.hp<=0?.51:1.71))return false
  if(e.drop&&!ausweichen(s,e.drop,.16,.36))return false
 }
 s.umgestellt=true
 return true
}
