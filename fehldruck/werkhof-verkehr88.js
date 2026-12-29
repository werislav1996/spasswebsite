import {sound} from './space.js'

// Die beiden durchfahrenden Wagen (Zivilverkehr und Feldbus)
// bleiben ausserhalb der Relais und Laufkorridore. Zug und Schiffe pendeln.
export const verkehrsplan88=[
 {art:'zug',x:-89,z:-94.5,dx:69,dz:0,w:19,d:2.8,h:3.92,zeit:26,ton:'hofRangieren88'},
 {art:'auto',x:-119,z:-104,dx:0,dz:92,w:1.86,d:4.48,h:1.46,zeit:16,ton:'hofWagen88'},
 {art:'bus',x:117.6,z:-86,dx:0,dz:79,w:2.3,d:5.98,h:2.44,zeit:23,ton:'hofWagen88'},
 {art:'schiff',x:28,z:143,dx:92,dz:0,w:21,d:4.6,h:3.25,zeit:38,ton:'hofSchiff88'},
 {art:'boot',x:4,z:133.5,dx:133,dz:0,w:6.2,d:2.15,h:1.59,zeit:14,ton:'hofWagen88'}
]
export function fahrzeuge88(h,last){
 for(const q of verkehrsplan88)h.mobil84.push({...last(q.x,q.z,q.w,q.d,0,q.h),t:0,art88:q.art})
}
export function verkehr88(s,dt,emit){
 const h=s.hof
 for(const [i,q] of verkehrsplan88.entries()){
  const m=h.mobil84[i+2]
  if(!m)continue
  const a=q.zeit,t=(m.t+dt)%(a*2)
  const u=Math.max(0,Math.min(1,(t%a-1.8)/(a-3.6)))
  const v=u*u*(3-2*u),k=t<a?v:1-v,x=q.x+q.dx*k,z=q.z+q.dz*k
  if(m.x!==x||m.z!==z){
   const nahe=p=>p.y>=-.35&&p.y<m.h+.23&&Math.abs(p.x-x)<m.w/2+.85&&Math.abs(p.z-z)<m.d/2+.85
   const halt=p=>p.hp>0&&!p.escaped&&nahe(p)
   if(nahe(s.p)||s.enemies.some(halt)||h.soldaten87?.some(halt))continue
   // Die Uhr kann 1,8 s knapp überschreiten, bevor das
   // Fahrzeug nach dem Halt tatsächlich den ersten Meter anfährt.
   if(!m.faehrt88&&Math.hypot(m.x-s.p.x,m.z-s.p.z)<55)sound(emit,q.ton,m)
   m.faehrt88=true
   m.x=x;m.z=z;m.left=x-m.w/2;m.right=x+m.w/2;m.back=z-m.d/2;m.front=z+m.d/2
  }
  if(u===0||u===1)m.faehrt88=false
  m.t=t
 }
}
