import {clear,clamp} from './space.js'
// Hüllen und leere Magazine existieren nur im Bild. Gewertete Gegenstände
// bewegen sich in teileStoss. Partikelimpulse dürfen keinen Treffer erzeugen.
export function aufwirbeln55(s,p,r,listen){
 const radius=Math.min(5.2,r*2.6)
 if(!(radius>0))return
 let frei=32
 for(const teile of listen)for(const q of teile){
  if(!(q.life>0)||q.auswurf||q.schuss)continue
  const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z,d=Math.hypot(dx,dy,dz)
  if(d>=radius||d<.001||!clear(s,p,q,.015))continue
  const druck=(1-d/radius)**2*(q.kind==='magazine'?3.2:q.kind==='case'?6.4:4.2)
  q.dx=clamp(q.dx+dx*druck/d,-12,12)
  q.dz=clamp(q.dz+dz*druck/d,-12,12)
  q.dy=clamp(q.dy+druck*(.52+Math.max(-.25,dy/d)),-7,8)
  q.turn=clamp(q.turn+(dx<0?-2:2)*druck,-17,17)
  if(druck>.47)q.bounces=0
  if(!--frei)return
 }
}
