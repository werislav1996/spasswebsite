// Hohlenstrasse 12–24. Das ältere Stadtmodell enthält einfache Quader.
// Die sieben Grundrisse bleiben für Wegfindung und Kollision unverändert.
// Die oberen vier Häuser zeigen in swissSURFACE3D 2023 drei Rücksprünge
// bei +24.1, +27.1 und +30.1 m und eine Dachhöhe von +33.25 m (Basis 640).
// Die südliche Reihe war noch im Bau. Stufen nach SWISSIMAGE 2024,
// Geschosshöhen analog zur oberen Reihe, am bergseitigen Zugang verankert.
// Quelle ©swisstopo. Fenster, Brüstungen und Möblierung sind angenähert.
import {wohnglas} from './windowstyles.js'

const plaster=0xe1dace,frame=0x393e40,sill=0xc2bbae,oak=0x846749
const fabric=[0x925741,0xb08b49,0x506965,0xc4aa8b,0x555d67]
const rail=0x52585b

function skylights(box,w,d,top){
 // Die zweimal versetzten Oberlichter unterbrechen den Modulverband.
 const dx=(w-.72)/8,dz=(d-.72)/8
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const x=.36+dx*(i+.5),z=.36+dz*(j+.5)
   if((i===3&&j===3)||(i===4&&j===2)){
     box(x,top+.08,z,1.56,.23,1.47,plaster)
     box(x,top+.208,z,1.25,.12,1.21,0x62727b)
     continue
   }
   if(i===3&&j===2||i===4&&j===3)continue
   box(x,top+.086,z,dx-.112,.125,dz-.079,0x252e3d)
   box(x,top+.15,z,.028,.022,dz-.078,0x69737f)
 }
}

function seating(box,x,y,z,colour){
 box(x,y+.706,z,.807,.066,.773,oak,19)
 box(x,y+.35,z,.09,.7,.09,frame)
 box(x,y+.047,z,.416,.084,.429,frame)
 for(const k of [-1,1]){
   box(x+k*.71,y+.413,z,.427,.094,.447,colour)
   box(x+k*.91,y+.646,z,.06,.42,.458,colour)
   for(const s of [-1,1])box(x+k*.71,y+.205,z+s*.178,.36,.42,.053,frame)
 }
}

export function terraceHouse(model,id,rings){
 if(id<191674026||id>191674032)return false
 const {kit:k,height}=model
 const r=rings[0]
 if(r?.length!==8)return false
 // Die erste, talwärts gerichtete Wand hat bei allen dieselbe Ausrichtung.
 const [x,z,x1,z1,x2,z2]=r,w=Math.hypot(x1-x,z1-z),d=Math.hypot(x2-x1,z2-z1)
 const dx=(x1-x)/w,dz=(z1-z)/w,yaw=-Math.atan2(dz,dx)
 if(w<21||w>21.5||dx<.93||dz<.29)return false
 const point=(u,y,v)=>[x+u*dx+v*dz,y,z+u*dz-v*dx]
 const box=(u,y,v,W,H,D,c,m=0)=>k.box(...point(u,y,v),W,H,D,c,m,0,yaw)
 const level=(u,v)=>height(x+u*dx+v*dz,z+u*dz-v*dx)
 const n=id-191674026,base=n>=3?21.10:7.98
 const depth=n===0?1.64:2.02
 const top=base+12.15
 const first=Math.min(level(.4,-.2),level(w-.4,-.2),base)-.76
 box(w/2,(base+first)/2,d/2,w,base-first,d,0x979386,37)
 for(let floor=0;floor<4;floor++){
   const y=base+floor*3,v=floor*depth,end=floor===3?top:y+3
   const hinten=floor===3?d:v+depth
   model.dachformen?.platte(id,point(0,end,v),point(w,end,v),point(w,end,hinten),point(0,end,hinten))
   box(w/2,(end+y)/2,(d+v)/2,w,end-y,d-v,plaster)
   box(w/2,end-.103,v-.019,w+.06,.202,.119,sill)
   // Zwei getrennte Wohnungen, je eine breite Schiebetür zum Sitzplatz.
   for(const sign of [-1,1]){
     const key=id+floor*41+sign*17
     const centre=w/2+sign*w/4
     const outer=centre+sign*3.14,colour=fabric[key%fabric.length]
     for(const [u,b,h] of [[centre-sign*1.63,5.53,2.33],[outer,2.14,1.53]]){
       const cy=y+2.52-h/2
       box(u,cy,v-.043,b+.151,h+.16,.146,frame)
       box(u,cy,v-.129,b,h,.055,0x4a6270,wohnglas(key+Math.round(u*107),3))
       const count=b>3?3:2
       for(let j=1;j<count;j++)box(u+b*(j/count-.5),cy,v-.17,.058,h,.05,frame)
       box(u,cy-h/2-.074,v-.10,b+.22,.094,.265,sill)
       if(key%4===0)box(u,y+2.26,v-.213,b+.07,.548,.052,0xaaa594,35)
     }
     if(!floor)continue
     const edge=v-depth
     box(centre,y+.015,v-depth/2,w/2-.063,.041,depth-.043,0xc0a990,5)
     box(centre,y+.49,edge+.06,w/2,.976,.144,0xd2c8ba)
     box(centre,y+1.031,edge+.06,w/2,.091,.173,rail)
     box(centre+sign*(w/4-.075),y+.539,edge+depth/2,.132,1.046,depth,sill)
     if(key%4!==1)seating(box,centre+sign*2.235,y+.041,edge+depth*.51,colour)
     const planter=centre-sign*3.44
     box(planter,y+.356,edge+.473,1.64,.642,.453,0x746c62)
     for(let j=-1;j<=1;j++){
       const cx=planter+j*.48
       k.ell(...point(cx,y+.869,edge+.484),.691,.572,.59,0x546c44,32)
       if(key%3)k.ell(...point(cx,y+1.116,edge+.428),.207,.16,.16,key%2?0xc04f3b:0xd3b677)
     }
     if(key%5===2)k.box(...point(centre,y+2.576,v-.922),4.97,.089,1.688,colour,0,.133,yaw)
   }
   if(floor)box(w/2,y+1.067,v-.5*depth,.147,2.119,depth,plaster)
   // Das Gelände überdeckt die unteren Geschosse bergseitig.
   for(const sign of [-1,1]){
     const u=sign<0?0:w
     for(let i=0;i<5;i++){
       const t=v+2.04+3.77*i
       if(t+1.07>d||level(u+sign*.24,t)>y+.69)continue
       const b=i===2?1.125:1.903
       box(u+sign*.044,y+1.61,t,.14,1.71,b+.12,sill)
       box(u+sign*.131,y+1.61,t,.057,1.57,b,0x455966,wohnglas(id+floor*51+i*123+sign*17,3,true))
       box(u+sign*.168,y+1.61,t,.068,1.563,.062,frame)
     }
   }
 }
 const y=base+9
 // Der amtliche Punkt liegt teils weit im Gebäude. Hausnummer direkt
 // am rekonstruierten Zugang, ohne den Vermessungspunkt zu verschieben.
 const number=['12','14','16','24','22','20','18'][n]
 k.sign(number,...point(w/2-1.229,y+1.71,d+.081),.274,.194,yaw+Math.PI,
   0xf3edda,0x253748,0,0,41)
 const rise=y+.051-level(w/2,d+.75)
 const count=Math.max(1,Math.ceil(rise/.161))
 for(let j=0;j<count;j++){
   const h=Math.max(.033,rise*(1-j/count))+.139
   box(w/2,y+.051-j*Math.max(0,rise)/count-h/2,d+.165+j*.33,2.038,h,.34,sill)
 }
 for(const s of [-1,1]){
   for(const u of [w/2+s*3.12,w/2+s*7.95]){
     box(u,y+1.63,d+.023,2.56,1.59,.112,frame)
     box(u,y+1.63,d+.108,2.413,1.46,.076,0x445965,wohnglas(id+Math.round(u*41),3))
   }
 }
 box(w/2,y+1.14,d+.07,1.83,2.46,.157,frame)
 box(w/2,y+1.14,d+.17,1.56,2.18,.061,0x415664,wohnglas(id,3))
 box(w/2,y+2.495,d+.648,2.97,.177,1.393,frame)
 box(w/2,top-.015,(3*depth+d)/2,w+.13,.081,d-3*depth+.11,0x98958f)
 skylights((u,y,v,...args)=>box(u,y,v+3*depth,...args),w,d-3*depth,top)
 return true
}
