import {PI,K,coal,iron,steel,brass,nickel,wood,box,bevel,screw,rod,ring,barrel,cyl,group,bake} from './arms-mesh.js'
import {teil,klarsichtMagazin} from './arms-serie.js'
import {lauf101,laufText101} from './werkstatt-101.js'
const seiten=[-1,1],blau=0x364d5a
export function mantel101(a,k){
 const [d,b,r]=lauf101[a.id][k],l=d+b,z=(b-d)/2
 const p=teil(a.returning||a.body,laufText101[k][0],0,a.height,-a.front)
 barrel(p,steel,0,z,r*.74,l)
 for(const v of [-d+9,b-9]){
  barrel(p,coal,0,v,r+1,18)
  for(const s of seiten)ring(p,nickel,0,0,v+s*6,r,1.7)
 }
 if(k==='steg101'){
  for(const x of seiten)for(const y of seiten){
   const v=r*.58
   bevel(p,blau,x*v,y*v,z,10,11,l-22,3)
   box(p,iron,x*(v+5),y*v,z,3,5,l-35)
  }
  ring(p,iron,0,0,z,r*.82,4)
 }else for(let j=0;j<5;j++){
  const u=z+(j-2)*(l-33)/5
  const rand=r-4+j
  barrel(p,blau,0,u,rand,(l-28)/5)
  barrel(p,iron,0,u,rand+2,7)
  for(const s of seiten)screw(p,s*(rand+2),0,u,2.8)
 }
 barrel(p,K,0,-d+.5,r*.52,2)
 return bake(p)
}
export function vorn101(p,k,w,h,l){
 bevel(p,coal,0,-h,0,2*w-4,12,l-4,4)
 for(const s of seiten){
  const x=s*(w+1)
  if(k==='bruecke101'){
   for(const t of seiten){
    rod(p,blau,[x,-h,t*l*.13],[x,h*.6,t*(l*.5-6)],6)
    screw(p,x+s*6,-h,t*l*.13,3)
   }
   bevel(p,iron,x,-h-1,0,11,11,l*.38,3)
   bevel(p,steel,x,h*.65,0,8,8,l-12,2)
  }else for(let j=0;j<6;j++){
   const z=(j-2.5)*(l-18)/6
   bevel(p,iron,x,-3,z,9,h*1.7,(l-19)/6-2,3)
   box(p,blau,x+s*5,-4,z,4,h*1.35,6,.24)
   bevel(p,iron,x,-h,z,10,12,(l-18)/6-1,2)
  }
 }
 bevel(p,iron,0,-h-9,-l*.36,2*w,17,19,4)
}
export function schulter101(p,k,l){
 const draht=k==='draht101',kurz=k==='stummel101'
 bevel(p,iron,0,-9,3,45,49,32,6)
 cyl(p,steel,0,-7,8,11,54)
 for(const s of seiten){
  const x=s*17
  if(kurz){
   bevel(p,wood,x*.5,-19,l*.49,24,57,l-4,7)
   bevel(p,coal,x,-10,l*.46,9,29,l*.79,6)
  }else if(draht){
   for(const y of [-33,12]){
    rod(p,steel,[x,-6,8],[x,y,48],4)
    rod(p,iron,[x,y,46],[x,y,l-6],4)
   }
   rod(p,steel,[x,12,l-7],[x,-33,l-7],4)
  }else{
   rod(p,blau,[x,5,5],[x,14,l-4],7)
   rod(p,iron,[x,-18,9],[x,-54,l-4],7)
   rod(p,blau,[x,10,l*.42],[x,-47,l*.84],6)
   bevel(p,coal,x,19,l*.59,14,14,l*.59,5)
  }
  for(const z of [7,l-6])screw(p,23*s,-8,z,4)
 }
 bevel(p,iron,0,-21,l-5,48,99,19,6)
 bevel(p,coal,0,-22,l+4,49,96,14,6)
 for(let j=0;j<8;j++)box(p,iron,0,12-j*10,l+11,43,5,4)
}
const glas={xm25:[167,93,30],g28:[96,75,21],svd:[143,75,21]}
export function magazin101(p,a,k,n){
 const {id,side}=a
 if(k==='glas101'){
  const [h,d,w]=glas[id],griff=klarsichtMagazin(p,a,n,h,d,w)
  for(const s of seiten)for(const j of seiten){
   bevel(p,blau,s*(w+1),-h*.49,j*d*.38,6,h*.83,8,2)
   screw(p,s*(w+4),-h*.78,j*d*.38,3)
  }
  return griff
 }
 const y=id==='fern'?-98:-112,r=id==='fern'?49:58,t=id==='sg550'?31:38
 bevel(p,iron,0,(y+r+9)/2,0,33,15-y-r,2*t-8,5)
 const lippe=teil(p,'Zubringerpatrone',0,3,0)
 barrel(lippe,brass,0,0,5.8,t*2-9)
 barrel(p,coal,y,0,17,t*2+9)
 barrel(p,blau,y,t-3,r,9)
 for(const z of [-t,t])ring(p,steel,0,y,z,r,4)
 for(let i=0;i<12;i++){
  const u=i*PI/6
  box(p,blau,Math.sin(u)*r,y+Math.cos(u)*r,0,10,7,2*t,0,0,-u)
 }
 for(const z of [-t-1,t+1])ring(p,nickel,0,y,z,17,3)
 const reihe=teil(p,'Sichtpatronen',0,y,0)
 const reihen=n===10?1:2
 for(let i=0;i<n;i++){
  const u=(i+.5)*2*PI/(n/reihen),radius=n===10?33:i<n/2?45:30
  const x=radius*Math.sin(u),h=radius*Math.cos(u),d=n===10?6.6:4.1
  barrel(reihe,brass,h,0,d,2*t-12,x)
  barrel(reihe,nickel,h,-t+4,d+0.3,5,x)
  if(!i)reihe.userData.indices=reihe.userData.build.i.length
 }
 // Der Nabenzeiger hängt an derselben Sichtgruppe wie die Patronen.
 const achse=teil(p,'Mitnehmer 101',0,y,-t-5)
 bevel(achse,steel,0,5,0,8,22,6,2)
 barrel(achse,brass,0,1,5,9)
 // Munitionszeichen an der geschlossenen Rückwand. Der übliche
 // Sitz für ein Kastenmagazin läge hinter der Trommel in der Luft.
 p.userData.plakette=[0,y,t+4.5,0]
 p.userData.unten=[0,y-r-5,0]
 return [-side*(r*.65),y,0]
}
