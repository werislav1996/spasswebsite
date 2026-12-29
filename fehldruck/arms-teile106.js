import {K,PI,coal,iron,steel,nickel,wood,leather,box,bevel,barrel,ring,rod,screw,group,bake} from './arms-mesh.js'
import {lauf106,laufText106} from './werkstatt-106.js'
const seiten=[-1,1],grau=0x4a5e66
export function mantel106(a,k){
 const [d,b,r]=lauf106[a.id][k],l=d+b
 const q=group(a.returning||a.body,0,a.height,-a.front)
 q.name=laufText106[k][0]
 for(const x of a.id==='tkb059'?[-25,0,25]:[0]){
  barrel(q,iron,0,(b-d)/2,r*.63,l,x)
  if(k==='fenster106'){
   for(const z of [b-9,-d+9]){
    barrel(q,grau,0,z,r,18,x)
    ring(q,steel,x,0,z,r,2)
   }
   for(let i=0;i<6;i++){
    const t=i*PI/3,u=t+PI/6,h=r*.88
    rod(q,i%2?steel:grau,[x+Math.sin(t)*h,Math.cos(t)*h,b-10],
     [x+Math.sin(u)*h,Math.cos(u)*h,10-d],3.7)
   }
  }else{
   for(let i=0;i<3;i++){
    const z=b-l*(i+.5)/3,h=r*(1-.13*i)
    barrel(q,i===1?iron:grau,0,z,h,l/3,x)
    ring(q,nickel,x,0,z-l/6+3,h-1,1.3)
   }
   for(let j=0;j<4;j++)ring(q,coal,x,0,-d+5+4*j,r*.76,1.6)
  }
  barrel(q,K,0,-d+.2,r*.49,2,x)
 }
 return bake(q)
}
export function schulter106(p,k,l){
 bevel(p,grau,0,-9,1,43,48,26,6)
 if(k==='puffer106'){
  bevel(p,iron,0,-16,l/2,39,48,l,9)
  for(let j=0;j<4;j++)bevel(p,j%2?coal:grau,0,-12-2*j,16+j*15,48,54+j*6,9,4)
  bevel(p,coal,0,-20,l,55,91,21,9)
  for(const s of seiten)screw(p,s*24,-11,16,5)
  return
 }
 const draht=k==='schlaufe106'
 for(const s of seiten){
  const x=s*(draht?15:19)
  const pfad=draht?[[0,-6],[32,8],[l-25,8],[l,-8],[l,-43],[l-25,-54],[38,-28],[0,-6]]:
   [[0,-11],[l*.48,15],[l,-7],[l*.55,-52],[0,-11]]
  for(let j=1;j<pfad.length;j++){
   const [z,y]=pfad[j-1],[v,h]=pfad[j]
   rod(p,draht?steel:grau,[x,y,z],[x,h,v],draht?4:8)
  }
  screw(p,x,-6,0,5)
  if(!draht){
   bevel(p,coal,x,17,l*.5,14,14,l*.46,5)
   screw(p,x+s*7,-52,l*.55,5)
  }
 }
 bevel(p,iron,0,-22,l,43,90,15,5)
 for(const s of seiten)bevel(p,coal,0,-22+s*23,l+8,47,42,12,5)
}
export function vorn106(p,k,w,h,l){
 const holz=k==='kehle106',gitter=k==='raster106'
 bevel(p,holz?wood:coal,0,-h-1,0,2*w,12,l,5)
 for(const s of seiten){
  const x=s*(w+2)
  if(holz){
   bevel(p,wood,x,-2,0,9,2*h,l-12,4)
   for(const y of [-.6,-.31,.31,.6])box(p,leather,x+4*s,h*y,0,3,3,l-28)
  }else if(gitter){
   bevel(p,iron,x,h-4,0,10,9,l,3)
   for(let j=0;j<6;j++){
    const z=-l/2+l*j/6
    rod(p,steel,[x,-h,z],[x,h-4,z+l/6],4)
   }
  }else for(let j=0;j<5;j++){
   const z=(j-2)*(l-18)/4
   bevel(p,grau,x,-6,z,12,2*h+8,13,5)
   bevel(p,iron,s*w/2,-h-6,z,w+6,13,13,5)
   screw(p,x+s*6,0,z,3)
  }
 }
}
