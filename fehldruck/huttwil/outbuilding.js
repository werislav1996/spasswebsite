import {ruettiFarm} from './ruettihof.js'

// Ergänzte Nebengebäude der amtlichen Vermessung. Eingänge am nächsten
// erreichbaren Wandstück zum Adresspunkt, ohne Wohnfenster am Schopf.
export function outbuilding(model,id,faces){
 const {kit,ways,height,ground}=model
 for(const f of faces)f.pitch=0
 if(ruettiFarm(model,id,faces))return
 const point=ways.land.addresses.get(id)?.[0]
 let face,cost=Infinity
 for(const f of faces){
   if(f.len<1.55)continue
   const x=f.midX-f.dz*.67,z=f.midZ+f.dx*.67
   if(ground.occupied(x,z,.23))continue
   const distance=point?Math.hypot(x-point.x,z-point.z):0
   const weight=distance+(ways.cover(x,z)==='yard'?0:1.72)-Math.min(f.len,6)*.19
   if(weight<cost){cost=weight;face=f}
 }
 if(!face)return
 const {midX:x,midZ:z,dx,dz,len}=face,yaw=-Math.atan2(dz,dx)
 const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 const box=(u,y,v,w,h,d,c)=>kit.box(x+dx*u-dz*v,y,z+dz*u+dx*v,w,h,d,c,0,0,yaw)
 const w=Math.min(len-.42,len>3.07?2.62:1.12)
 const y=Math.max(...[-w/2,0,w/2].map(u=>height(...at(u,.18))))
 const h=Math.min(2.28,face.clear(len/2,w/2+.08)-y-.09)
 if(h<1.68)return
 box(0,y+h/2-.124,.025,w+.134,h+.37,.089,0x494841)
 const tone=[0x657379,0xa49a87,0x836950][id%3]
 const n=Math.round(h/.297)
 for(let i=0;i<n;i++)box(0,y+h*(i+.5)/n,.081,w,h/n-.014,.048,tone)
 box(0,y+.81,.13,.266,.04,.052,0x30383a)
 box(0,y+.749,.116,.048,.113,.038,0xb7b7ab)
 box(0,y-.047,.148,w+.128,.129,.337,0xa39884)
}
