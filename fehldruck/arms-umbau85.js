import {wood,leather,iron,steel,coal,bevel,rod,box,barrel,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {form} from './arms-form31.js'

const seiten=[-1,1],grau=0x384655,nuss=0x764128

// Die Längsprofile enden zwischen den beiden festen Abschlusskappen.
// Das Koordinatensystem ist beim Pumpgriff bereits das des Schlittens.
export function griff85(p,k,w,h,l,id){
 const a=l*.5-8
 if(k==='tulpe85'){
  const lippe=id==='w1887'?15:id==='mosin'?11:18
  form(p,id==='mosin'?nuss:wood,[[-a,-2,w,h],[-a+14,-lippe*.5,w+7,h+lippe*.5],
   [-a+25,-lippe*.42,w+6,h+lippe*.42],[-a+43,-1,w+5,h],
   [a-36,0,w+5,h+4],[a-18,0,w+1,h+1],[a,0,w,h]])
  for(const s of seiten){
   const x=s*(w+5)
   rod(p,leather,[x,-5,-a+43],[x,-8,a-30],4)
   rod(p,0xb26c38,[x,-9,-a+43],[x,-12,a-30],2)
   for(let j=0;j<3;j++)box(p,leather,s*(w+6),-7,-a+12+6*j,3,h,3,.17)
  }
 }else if(k==='laminat85'){
  form(p,nuss,[[-a,0,w,h],[-a+22,-4,w+4,h+3],[0,-3,w+1,h],[a-18,-4,w+4,h+4],[a,0,w,h]])
  for(const s of seiten)for(let j=0;j<5;j++){
   const y=(j-2)*h*.29-4,x=s*(w+3),c=[nuss,wood,0xb26c38,wood,nuss][j]
   const f=-a*.77,b=a*.77
   rod(p,c,[x,y,f],[x,y-4,0],h*.147)
   rod(p,c,[x,y-4,0],[x,y,b],h*.147)
  }
  for(const z of [-a+14,a-14]){
   bevel(p,iron,0,-3,z,w*2+9,h*2+11,8,8)
   for(const s of seiten)screw(p,(w+4)*s,-5,z,2.6)
  }
 }else if(k==='raute85'){
  const n=Math.max(2,Math.floor(l/54)),d=(l-16)/n
  for(const s of seiten){
   const x=(w+1)*s,y=h-5
   for(const u of seiten)bevel(p,grau,x,u*y,0,10,10,2*a+4,3)
   for(let j=0;j<n;j++){
    const z=-a+j*d
    for(const u of seiten){
     rod(p,iron,[x,0,z],[x,u*y,z+d*.5],4)
     rod(p,iron,[x,u*y,z+d*.5],[x,0,z+d],4)
    }
    if(j)screw(p,s*(w+5),0,z,3)
   }
  }
  bevel(p,coal,0,-h,0,w*2+4,13,2*a+5,4)
 }else if(k==='kufen85'){
  for(const s of seiten){
   const x=(w+3)*s
   bevel(p,iron,x,h-6,0,11,10,2*a+5,4)
   bevel(p,grau,x,-h-2,0,15,21,2*a+6,6)
   bevel(p,steel,x,-h-12,0,11,4,2*a-14,1)
   for(const z of [-a+9,a-9])rod(p,coal,[x,-h,z],[x,h-8,z],6)
   for(let j=-1;j<=1;j++){
    const z=j*a*.51
    rod(p,grau,[x,-h,z-9],[x,h-8,z+9],5)
    screw(p,x+7*s,-h,z-9,3)
   }
  }
  for(let j=-1;j<=1;j++)bevel(p,coal,0,-h-3,j*a*.51-9,2*w,12,18,4)
 }else{
  const n=id==='an94'?7:10
  for(const s of seiten){
   const x=(w+1)*s
   for(const u of seiten)bevel(p,grau,x,u*(h-5),0,9,11,2*a+5,3)
   for(let j=0;j<n;j++){
    const t=j/(n-1),z=(t-.5)*(2*a-34)
    box(p,iron,x,0,z,12,2*h-9,8,(t-.5)*.94)
    box(p,steel,x+s*6,0,z,2,2*h-11,3,(t-.5)*.94)
   }
  }
  bevel(p,coal,0,-h+1,0,2*w+4,12,l-14,3)
 }
}

function bogen(p){
 // Zwei seitliche Bögen lassen Hahn und Unterhebel frei. Die Stege
 // führen vom oberen Laufansatz zu den beiden Wangen über dem Griff.
 form(p,coal,[[-212,2,24,27],[-166,2,28,32],[-74,2,27,29],[-43,0,22,24],[48,0,21,23]])
 for(const s of seiten){
  const x=s*27
  for(const u of seiten){
   const y=17*u
   rod(p,iron,[x,2,-93],[x,y,-65],6)
   rod(p,iron,[x,y,-65],[x,y,12],6)
   rod(p,iron,[x,y,12],[x,2,40],6)
  }
  bevel(p,nuss,x,2,-131,10,44,68,4)
  for(const z of [-151,-109,-91,37])screw(p,x+6*s,2,z,4)
 }
 bevel(p,coal,0,-8,-210,58,67,23,8)
 form(p,wood,[[-386,-15,19,18],[-361,-16,27,24],[-248,-18,26,23],[-198,-14,25,23]])
 for(const z of [-375,-239])bevel(p,iron,0,-3,z,53,76,12,9)
}
function schlitten(p){
 // Zwei Kulissen vor der Schulter und am Lauf, dazwischen ist die
 // Rücklaufgruppe des Serienmodells samt ihrer Rollen sichtbar.
 bevel(p,grau,0,2,5,67,61,103,9)
 bevel(p,coal,0,1,-213,75,68,26,9)
 bevel(p,iron,0,14,-382,48,43,18,6)
 for(const s of seiten){
  const x=s*36
  for(const u of seiten)bevel(p,grau,x,u*25,-112,14,14,222,4)
  for(const z of [-205,-27]){
   bevel(p,coal,x,0,z,14,61,19,5)
   for(const h of [-20,20])screw(p,x+s*8,h,z,4)
  }
  rod(p,iron,[x,-19,-217],[s*21,-3,-385],8)
  rod(p,grau,[x,19,-217],[s*21,24,-385],7)
 }
 const hub=p.schieber85=teil(p,'Schwebeschlitten')
 for(const s of seiten){
  const x=40*s
  bevel(hub,iron,x,0,-141,9,24,98,4)
  bevel(hub,steel,x+4*s,0,-146,4,6,67,1)
  for(const z of [-177,-105])screw(hub,x+5*s,0,z,3)
 }
 for(const z of [-269,-354])barrel(p,coal,15,z,25,10)
}
function spange(p){
 form(p,nuss,[[-557,-1,19,16],[-521,-12,22,16],[-209,-14,23,17],
  [-162,-5,26,30],[-37,-4,25,27],[43,-1,24,24]])
 barrel(p,coal,15,-103,18,242)
 for(const z of [-531,-413,-295,-177])bevel(p,iron,0,-2,z,51,69,14,7)
 for(const s of seiten){
  const x=s*23
  bevel(p,coal,x,-31,-349,11,14,386,4)
  for(let i=0;i<3;i++){
   const z=-531+118*i
   rod(p,iron,[x,-29,z],[x,12,z+55],5)
   rod(p,iron,[x,12,z+55],[x,-29,z+118],5)
   screw(p,s*28,-28,z,3)
  }
  bevel(p,iron,x,11,-354,10,9,363,3)
  bevel(p,wood,x,-7,-90,11,37,109,4)
  for(const z of [-133,-44])screw(p,s*29,-7,z,3)
 }
}

export function rahmenModell85(p,a){
 if(a.id==='w1887')bogen(p)
 else if(a.id==='an94')schlitten(p)
 else spange(p)
}
