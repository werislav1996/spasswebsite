import {reserveOf} from './munition.js'
import {dist,len,eyes,wall,vec,face} from './space.js'
export function serie53(s){
 const q=s.w.salvenziel53
 return q&&Number.isFinite(q.x)&&Number.isFinite(q.z)&&s.w.slots[s.w.slot]?.id==='mortar'&&q.ab>=0&&q.ab<=s.t+4&&Number.isFinite(q.ziel?.x)&&Number.isFinite(q.ziel?.y)&&Number.isFinite(q.ziel?.z)&&len(q.ziel,s.p)<65
}
// Zwei Lösungen der tatsächlichen Spielparabel. Die zweite Granate geht
// wie die erste durch Magazin, Nachladevorgang und Kollision im Flug.
function winkel(von,ziel){
 const d=dist(von,ziel),h=ziel.y-von.y,v2=27**2,g=14,rest=v2**2-g*(g*d*d+2*h*v2)
 if(d<5||rest<0)return
 const hoch=Math.atan2(v2+Math.sqrt(rest),g*d),flach=Math.atan2(v2-Math.sqrt(rest),g*d)
 const dauer=a=>d/(27*Math.cos(a)),ab=dauer(hoch)-dauer(flach)
 if(ab<2.77||dauer(hoch)>3.99)return
 return {hoch,flach,ab,yaw:face(von,ziel)}
}
function zielpunkt(s,peilung){
 if(peilung?.system==='mortar')return peilung.p
 const hit=wall(s,eyes(s.p),vec(s.p.yaw,s.p.pitch),54)
 return hit.body&&hit.at
}
export function vorschau53(s,von,peilung){
 const w=s.w,g=w.slots?.[w.slot],q=w.salvenziel53
 if(!g?.paar53||!q&&(reserveOf(g)<=0||(g.selected??'normal')!=='normal'))return
 const ziel=q?.ziel??zielpunkt(s,peilung),b=ziel&&winkel(von,ziel)
 if(b)return {yaw:b.yaw,pitch:q?b.flach:b.hoch}
}
export function salve53(s,g,schuss,peilung,emit){
 const w=s.w,q=w.salvenziel53
 if(q){
  const b=winkel(schuss.origin,q.ziel)
  if(b)Object.assign(schuss,{yaw:b.yaw,pitch:b.flach})
  delete w.salvenziel53
  return
 }
 const ziel=zielpunkt(s,peilung)
 const b=ziel&&winkel(schuss.origin,ziel)
 if(!b||reserveOf(g)<=0||schuss.load!=='normal'){
  emit({type:'hint',text:'Einzelwurf · Doppelschlag braucht Standardmunition und ein nahes Bodenziel'})
  return
 }
 Object.assign(schuss,{yaw:b.yaw,pitch:b.hoch})
 w.salvenziel53={ziel:{x:ziel.x,y:ziel.y,z:ziel.z},ab:s.t+b.ab,x:s.p.x,z:s.p.z}
 w.queuedReload=true
 emit({type:'hint',text:'Doppelschlag · Nachladen · Stellung halten'})
}
