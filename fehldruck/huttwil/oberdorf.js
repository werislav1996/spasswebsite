// Schule und Parkplatz Oberdorf. Kanten und Baumreihe aus SWISSIMAGE
// ©swisstopo und amtlicher Vermessung © Kanton Bern. Bei verdeckten
// Elementen sind Höhen und Lücken nach örtlicher Beschreibung ergänzt.
const concrete=[0xb9b4a4,0xb5ae9e,0xa9a799,0xb3afa3]
const blue=0x20446a,paper=0xf8f1dd,steel=0x6c7272
export function oberdorf(model){
 const {kit:k,ground,height}=model,blocks=[]
 function block(x,z,dx,dz,w,d,h,seat){
   const a=-Math.atan2(dz,dx),at=(u,v)=>[x+u*dx-v*dz,z+u*dz+v*dx]
   const corners=[at(-w/2,-d/2),at(w/2,-d/2),at(w/2,d/2),at(-w/2,d/2)]
   const b=Math.min(...corners.map(p=>height(...p)))-.21
   const y=height(x,z),top=y+h
   const face=concrete[blocks.length%4]
   k.box(x,(top+b)/2-.021,z,w,top-b-.042,d,face,32,0,a)
   k.box(x,top-.018,z,w-.036,.055,d-.034,0xcfc9b6,5,0,a)
   if(seat){
     // Zwei bündige Schalungsanker je Stirnseite.
     for(const v of [-1,1])for(const u of [-.31,.31]){
       const [X,Z]=at(w*u,v*d*.5)
       k.cyl(X,top-.18,Z,.039,.012,.039,0x787369,0,Math.PI/2,a)
     }
   }
   const r=corners.flat()
   ground.block(r)
   blocks.push({x,z,w,d,h,seat,r})
 }
 // Rechteckige Steine am westlichen Rand des Pausenplatzes. Aussparungen
 // bei den Bäumen und vor dem Zugang zur alten Turnhalle.
 for(const [z,w,h,d] of [[-10.53,1.22,.46,.71],[-9.23,.73,.64,.83],[-8.36,.78,.39,.81],
   [-6.21,1.23,.73,.84],[-4.75,1.46,.49,.78],[-.52,1.44,.41,.72],[1.23,1.56,.63,.72],
   [3.01,1.33,.58,.67],[9.18,1.42,.46,.78],[10.78,1.57,.74,.78],[12.35,1.28,.53,.78],
   [16.89,1.48,.39,.74]]){
   const x=251.31+.0757*(z+8.5)
   block(x,z,.0755,.99715,w,d,h,true)
 }
 // Kurze horizontale Mauerstücke entlang des ansteigenden Grünstreifens
 // zwischen der Parkfläche und dem tiefer gelegenen Dornackerweg.
 function edging(x,z,X,Z,n){
   const l=Math.hypot(X-x,Z-z),dx=(X-x)/l,dz=(Z-z)/l,w=l/n
   for(let i=0;i<n;i++){
     const t=(i+.5)*w
     block(x+dx*t-dz*.19,z+dz*t+dx*.19,dx,dz,w-.027,.354,[.31,.405,.495,.41,.36][i%5],false)
   }
 }
 edging(225.4,70.35,244.19,64.1,12)
 edging(245.57,66.10,250.68,64.38,4)
 // Die Tafel schaut auf die Zufahrt, die zwei Namensschilder folgen
 // jeweils der Strassenachse und sind aus beiden Richtungen lesbar.
 function post(x,z,h){
   const y=height(x,z)
   k.cyl(x,y+h/2,z,.077,h+.12,.077,steel)
   k.cyl(x,y+.147,z,.188,.37,.188,0x9f9a8b,37)
   ground.post(x,z,.097)
   return y
 }
 const x=215.41,z=70.26,y=post(x,z,2.32),a=-.46
 function plate(x,z,h,w,b,a,name,ink){
   k.box(x,h,z,w+.043,b+.043,.072,paper,0,0,a)
   for(const s of [-1,1])k.sign(name,x+s*.042*Math.sin(a),h,z+s*.042*Math.cos(a),w,b,
     a+(s<0?Math.PI:0),paper,ink)
 }
 plate(x,z,y+2.324,.646,.732,a,'P',0x1a5490)
 plate(x,z,y+1.753,1.14,.259,a,'Oberdorf',blue)
 const H=post(212.87,70.66,2.76)
 plate(212.87,70.66,H+2.698,1.806,.291,.152,'Dornackerweg',blue)
 plate(212.87,70.66,H+2.326,2.05,.291,1.713,'Oberdorfstrasse',blue)
 return blocks
}
