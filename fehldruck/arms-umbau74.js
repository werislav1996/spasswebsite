import {PI,K,coal,iron,steel,nickel,wood,leather,box,barrel,bevel,rod,ring,screw,group,bake} from './arms-mesh.js'
import {lauf74,laufText74} from './werkstatt-74.js'
const seiten=[-1,1],blau=0x425863,graphit=0x27323a,braun=0x864329

// Beide Formen haben einen festen Aussenring. Die kurze Innenhülse und
// ihre beiden Mitnehmer laufen auf dem Kern. Der Mündungsanker bleibt fest.
export function mantel74(a,k){
 const {id,front,height}=a
 const [d,tief,r,n]=lauf74[id][k],l=tief+d,z=(tief-d)/2
 const p=group(a.body,0,height,-front)
 p.name=laufText74[k][0]
 const kern=id==='chauchat'?15:id==='mg34'?17:18,joch=k==='joch74'
 barrel(p,coal,0,z,kern,l-2)
 for(const s of seiten){
  const ende=z+s*(l/2-16)
  barrel(p,iron,0,ende,r+1,18)
  barrel(p,steel,0,ende-s*5,r+2,3)
  for(const x of seiten)screw(p,x*(r+1),0,ende+s*3,3)
 }
 const f=p.innen=group(p,0,0,z-9)
 f.name='Innenhülse'
 barrel(f,steel,0,0,r-5,27)
 for(const o of [-10,10])barrel(f,iron,0,o,r-4,5)
 for(const s of seiten){
  bevel(f,blau,s*(r-3),0,0,10,14,22,3)
  screw(f,s*(r+2),0,0,3.2)
 }
 // Ein fester Längsspalt flankiert jeden Mitnehmer. Die Ringrippen der
 // MG 34 und die kurzen Bögen der SIX12 haben unterschiedliche Teilungen.
 for(let i=0;i<n;i++){
  const t=(i+.5)*2*PI/n
  const punkt=(radius,u)=>[radius*Math.cos(t),radius*Math.sin(t),z+u]
  if(joch){
   const b=l*.27
   for(const s of seiten)rod(p,iron,punkt(r-3,s*(l/2-14)),punkt(r+1,s*b),5)
   rod(p,blau,punkt(r+1,-b),punkt(r+1,b),5)
   if(n===4)for(const s of seiten)rod(p,steel,punkt(r-6,s*b),punkt(r+1,s*b),4)
  }else{
   box(p,graphit,...punkt(r-2,0),6,7,l-30,0,0,t)
   const zahl=id==='mg34'?4:id==='six12'?1:3
   for(const s of seiten)for(let j=0;j<zahl;j++){
    const schritt=(l/2-49)/zahl
    const u=(26+schritt*(j+.5))*s
    box(p,i%2?iron:blau,...punkt(r,u),6,r*4.8/n,schritt*.65,0,0,t)
   }
  }
 }
 if(joch)for(const s of seiten){
  barrel(p,coal,0,z+s*l*.27,r+2,10)
  barrel(p,iron,0,z+s*l*.27,r+3,4)
 }
 barrel(p,iron,0,6-d,kern+4,10)
 barrel(p,K,0,1-d,kern*.72,2)
 ring(p,nickel,0,0,1-d,kern*.77,1.35)
 return bake(p)
}
export function ruecklauf74(a,g,anim,ramp){
 const p=a.laeufe?.[g.barrel]
 if(!p?.visible)return
 const [d,tief]=lauf74[a.id][g.barrel]
 const f=p.innen,u=anim?.age??Infinity
 const stoss=ramp(u,0,.027)*(1-ramp(u,.027,a.id==='mg34'?.083:.142))
 const weg=a.id==='mg34'?10:a.id==='six12'?8:13
 f.position.z=(tief-d)/2-9+weg*stoss
}

function holzbacken(p,w,h,l,schnabel){
 const n=10
 for(const s of seiten){
  // Auslaufende Griffwangen. Die untere Linie steigt zum hinteren Ring an.
  const a=j=>{
   const u=j/n,bauch=Math.sin(u*PI),lippe=schnabel?Math.max(0,1-4*u):0
   return [(w+1+bauch*3)*s,-h+7-bauch*7-lippe*15,(u-.5)*(l-20)]
  }
  for(let j=0;j<n;j++){
   const [x,y,z]=a(j),q=a(j+1)
   const t=(z+q[2])/2,d=q[2]-z
   bevel(p,wood,x-5*s,(y+h-6)/2,t,18,h-y-2,d+2,3)
   rod(p,braun,[x+s*3,y,z],[q[0]+s*3,q[1],q[2]],4.6)
   if(j>0&&j<9){
    rod(p,leather,[x+s*4,4,z],[q[0]+s*4,4,q[2]],3.5)
    box(p,leather,x+s*4,y+7,t,2,8,2,.35)
   }
   if(s===1)bevel(p,wood,0,y,t,2*w+2,13,d+2,3)
  }
  for(const z of [-.32,.32])screw(p,(w+8)*s,-4,z*l,3)
 }
 if(schnabel)bevel(p,braun,0,-h-7,14-l/2,w*2+6,21,22,6)
 else bevel(p,leather,0,-h-5,0,w*1.46,9,l*.46,3)
}

// Koordinaten relativ zu den beiden Stahlkappen des Vorderschafts.
// Die offenen Profile bekommen nur seitliche Stege um die vorhandene Schale.
export function griff74(p,k,w,h,l,id){
 if(k==='nuss74'||k==='schnabel74')return holzbacken(p,w,h,l,k==='schnabel74')
 const sattel=k==='sattel74',spange=k==='spange74',keil=k==='keil74'
 const backe=id==='nail'?0xc27529:id==='intervention'?0x957b58:id==='chauchat'?braun:blau
 bevel(p,coal,0,-h+1,0,w*2-2,14,l-10,5)
 for(const s of seiten){
  const x=(w+1)*s
  if(sattel){
   const tief=id==='mg34'?22:16
   bevel(p,iron,x,h-9,0,10,14,l-12,4)
   bevel(p,backe,x,-7,0,11,19,l-20,4)
   for(const u of [-1,1]){
    rod(p,iron,[x,h-5,u*(l*.5-16)],[x,-h-tief,u*l*.28],6)
    screw(p,x+s*6,-h-tief,u*l*.28,3)
   }
   bevel(p,backe,x,-h-tief,0,12,17,l*.62,4)
   if(s===1)bevel(p,coal,0,-h-tief,0,2*w,12,l*.58,5)
  }else if(spange){
   const n=id==='striker'||id==='mp40'?2:3
   bevel(p,backe,x,0,0,11,15,l-13,4)
   const d=(l-20)/n
   for(let i=0;i<n;i++){
    const z=-l*.5+10+i*d
    for(let j=0;j<5;j++){
     const punkt=t=>[x,Math.sin(PI*t/5)*(h-5)-3,z+d*t/5]
     rod(p,iron,punkt(j),punkt(j+1),4)
    }
    rod(p,steel,[x,-h,z+d*.5],[x,0,z+d*.5],4)
    screw(p,x+5*s,-4,z+d*.5,3)
   }
  }else if(keil){
   bevel(p,backe,x,-5,0,14,h*1.46,l-16,5)
   for(let i=0;i<5;i++){
    const z=(i-2)*(l-25)/5
    bevel(p,coal,x+4*s,-6-i, z,10,h*(1.47-.13*i),6,2)
   }
   if(s===1)bevel(p,backe,0,-h-6,-l/2+18,2*w,27,21,5)
  }else{
   const n=Math.max(2,Math.floor((l-12)/28)),d=(l-13)/n
   // Über der breiten Seitenwange von Kit II liegt die SIX12-Wabe
   // weiter aussen. Der Steg reicht noch bis in die Endkappen.
   const rand=x+(id==='six12'?4*s:0)
   bevel(p,iron,rand,0,0,10,12,l-8,3)
   for(const u of seiten){
    for(let j=0;j<n;j++){
     const z=d*(j+.5-n/2)
     const punkt=i=>[rand,u*(h*.44)+(h*.42)*Math.sin(i*PI/3),z+d*.5*Math.cos(i*PI/3)]
     for(let i=0;i<6;i++)rod(p,backe,punkt(i),punkt(i+1),3.8)
    }
   }
  }
  for(const u of seiten){
   bevel(p,iron,x,-5,u*(l*.5-10),12,18,9,2)
   screw(p,x+6*s,-5,u*(l*.5-10),3.4)
  }
 }
}
