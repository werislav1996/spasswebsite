import {skelett84,karabinerlager84} from './arms-umbau84.js'
import {coal,iron,steel,wood,box,barrel,rod,bevel,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {huelse,keil,bruecke,rippen} from './arms-rahmen.js'
import {heck80} from './werkstatt-80.js'

const seiten=[-1,1],graphit=0x3d4d5e,nuss=0x82462b

// Die fertige Schachtgruppe wechselt mit der Schale den Sitz. Hier werden
// nur die Wangen um ihre Aufnahme und die darüberliegende Brücke gebaut.
function hinten(p,a){
 const lang=a.id==='m1918',w=lang?67:55,v=lang?-403:-277
 const z=heck80[a.id],c=lang?graphit:nuss
 huelse(p,coal,-149,45,3,w,62)
 huelse(p,iron,25,213,12,w,39)
 huelse(p,c,46,211,31,w+5,15)
 huelse(p,iron,z-50,z+50,-14,w,34)
 huelse(p,coal,193,213,-4,w+4,78)
 for(const s of seiten){
  const x=s*w/2
  rod(p,c,[x,-20,11],[x,-47,57],7)
  rod(p,steel,[x,-47,57],[x,-19,z-39],6)
  for(const d of [14,57,z-38,z+37])screw(p,x+s*6,d===57?-47:-18,d,4)
  if(lang){
   for(let j=0;j<4;j++){
    const l=43+40*j
    rod(p,steel,[x,-13,l],[x,27,l+27],4)
    rod(p,c,[x,-13,l+38],[x,27,l+27],4)
   }
  }else{
   bevel(p,nuss,x,-3,146,9,50,103,4)
   for(const d of [106,185])screw(p,x+s*5,8,d,4)
  }
 }
 // Die Vorderauflage kann unabhängig vom Heck ersetzt werden.
 barrel(p,iron,a.height,(v-98)/2,17,-v-94)
 huelse(p,lang?wood:coal,v,-106,-15,w-5,39)
 if(lang){
  huelse(p,iron,v-3,-124,30,32,9)
  bruecke(p,graphit,v+12,-133,-19,27,w,5)
  barrel(p,iron,-17,-362,12,487)
 }else{
  for(const s of seiten)rod(p,nuss,[s*22,-22,-93],[s*22,26,v+17],8)
  for(let j=0;j<9;j++)barrel(p,iron,a.height,-287-8*j,18,4)
 }
 huelse(p,iron,v-6,v+12,0,w+3,71)
}

function kompakt(p,a){
 const falt=a.id==='fmg9',rund=a.id==='vz61'
 const v=falt?-158:rund?-139:-128,h=falt?54:48,w=falt?55:rund?43:49
 const c=falt?graphit:rund?iron:coal
 huelse(p,c,v,h,1,w,rund?49:55)
 huelse(p,coal,v+6,-53,-23,w+3,16)
 if(falt){
  huelse(p,iron,-137,47,29,w-5,16)
  for(const s of seiten){
   bevel(p,coal,28*s,1,-52,7,32,172,3)
   bevel(p,steel,32*s,-8,-56,4,5,153,2)
   for(const d of [-130,24])screw(p,36*s,-7,d,7)
   for(let j=0;j<5;j++)box(p,graphit,s*33,7,-120+j*13,7,16,6,.31)
  }
 }else if(rund){
  barrel(p,graphit,a.height,-100,20,92)
  for(let j=0;j<3;j++)barrel(p,j===1?steel:coal,a.height,v-5-j*6,22,5)
  for(const s of seiten){
   rod(p,nuss,[s*19,-18,-50],[s*19,-7,31],6)
   screw(p,s*25,-10,28,4)
  }
 }else{
  huelse(p,iron,v+6,-85,7,56,55)
  huelse(p,steel,-86,26,24,40,9)
  rippen(p,-118,-90,55,4,26,4)
  for(const s of seiten)for(const z of [23,v+14])screw(p,s*26,-13,z,4)
 }
}

function gitter(p,a){
 const gross=a.id==='m95',c=gross?graphit:nuss
 const w=gross?81:70,v=gross?-450:-359,ende=gross?256:228
 huelse(p,iron,-95,ende,6,w,60)
 huelse(p,coal,34,ende-30,-28,w,28)
 huelse(p,c,31,ende,30,w+1,23)
 huelse(p,iron,v,-72,43,w-17,13)
 huelse(p,c,v,-66,-32,w-12,17)
 for(const z of [v+6,gross?-372:-333,-83]){
  huelse(p,coal,z-9,z+9,6,w,84)
  for(const s of seiten)for(const y of [-24,38])screw(p,s*(w/2+1),y,z,5)
 }
 for(const s of seiten){
  const x=s*(w/2-4),n=gross?4:3
  for(let j=0;j<n;j++){
   const z=v+8+(-v-92)*j/n,bis=z+(-v-92)/n
   rod(p,c,[x,-31,z],[x,42,bis],gross?6:7)
   if(gross)rod(p,steel,[x,42,z],[x,-31,bis],4)
   else rod(p,steel,[x,42,z],[x,42,bis],5)
   screw(p,x+s*5,-29,z,4)
  }
  rod(p,c,[x,36,11],[x,-24,67],7)
  rod(p,iron,[x,36,117],[x,-21,196],6)
 }
 skelett84(p,gross,w,v,ende)
}

function wiege(p,a){
 const keilgriff=a.id==='m1911',bogen=a.id==='p210',c=bogen?steel:keilgriff?nuss:graphit
 const v=bogen?-124:keilgriff?-132:-145,w=bogen?58:keilgriff?68:62
 huelse(p,coal,v,46,-18,w,26)
 huelse(p,iron,11,44,-20,w+6,30)
 huelse(p,c,v,v+22,-19,w+6,26)
 karabinerlager84(p,a)
 for(const s of seiten){
  const x=s*w/2
  // Die beiden Wangen stehen neben der Schlittenbahn.
  if(bogen){
   bevel(p,c,x,0,v+10,10,51,20,4)
   rod(p,steel,[x,-11,v+6],[x,20,v+42],7)
   rod(p,steel,[x,20,v+42],[x,21,-12],6)
   rod(p,steel,[x,21,-12],[x,-11,32],7)
   rod(p,iron,[x,-21,v+3],[x,-42,-62],5)
   rod(p,iron,[x,-42,-62],[x,-19,-32],5)
  }else{
   bevel(p,iron,x,20,(v+34)/2,10,11,34-v,4)
   for(const z of [v+9,27])bevel(p,c,x,1,z,12,48,22,5)
   if(keilgriff)rod(p,nuss,[x,-16,-98],[x,19,3],9)
   else for(const z of [-103,-46])rod(p,graphit,[x,-12,z],[x,20,z+9],7)
  }
  for(const z of [v+6,25])screw(p,x+6*s,-6,z,4)
 }
 const q=p.griff80=teil(p,'Rahmengriff',0,-37,v+22)
 bevel(q,iron,0,0,0,43,18,49,5)
 if(keilgriff)keil(q,wood,-19,26,34,-24,-34,53,74)
 else bevel(q,coal,0,-29,0,35,62,34,7)
 for(let j=0;j<5;j++)bevel(q,bogen?iron:keilgriff?nuss:graphit,0,-11-j*11,2,38,5,36,2)
}

export function bau80(p,a){
 if(heck80[a.id])hinten(p,a)
 else if(a.id==='m95'||a.id==='wa2000')gitter(p,a)
 else if(['m92','m1911','p210'].includes(a.id))wiege(p,a)
 else kompakt(p,a)
}
