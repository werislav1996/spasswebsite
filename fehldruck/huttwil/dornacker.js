// Dornackerweg 16a. Die waagrechte Platte des swissBUILDINGS3D-Dachnetzes
// liegt vor der Tür von EGID 1441616. Ihre Oberfläche gehört auf das
// höher liegende Laufniveau. Unterbau, Treppe und Geländer sind ergänzt.
const dx=-.670633803056499,dz=-.7417885832216461
const punkt=(u,v)=>[528.71015363+dx*u-dz*v,201.200700435+dz*u+dx*v]
const y=31.558,stufen=16,antritt=1.395,ende=5.7
const tiefe=(ende-antritt)/stufen
const winkel=-Math.atan2(dz,dx)
export function dornacker(add,base){
 const ring=(l,r,s,t)=>[...punkt(l,s),...punkt(r,s),...punkt(r,t),...punkt(l,t)]
 const unten=base(...punkt(4.092,ende+.055))
 const steigung=(y-unten)/(stufen+.5)
 add(ring(-3.54,3.535,-.04,4.71),'stone',()=>y)
 add(ring(3.535,4.713,.035,antritt),'stone',()=>y)
 for(let i=0;i<stufen;i++)
   add(ring(3.535,4.713,antritt+i*tiefe,antritt+(i+1)*tiefe),'stone',()=>y-steigung*(i+1))

 return ({kit:k,ground})=>{
   const p=(u,v,h)=>{
     const [x,z]=punkt(u,v)
     return [x,h,z]
   }
   const lack=0x404947,holz=0x855640
   function zaun(l,s,h,r,t,b){
     const n=Math.ceil(Math.hypot(l-r,s-t)/1.25)
     for(let i=0;i<=n;i++){
       const u=l+(r-l)*i/n,v=s+(t-s)*i/n,hoch=h+(b-h)*i/n
       k.box(...p(u,v,hoch+.392),.059,1.282,.059,lack,6,0,winkel)
     }
     for(const a of [.25,.516,.782,1.025])
       k.wire(...p(l,s,h+a),...p(r,t,b+a),a>1?.078:.029,a>1?holz:lack,'box',a>1?19:6)
     const d=Math.hypot(r-l,t-s),u=(r-l)*.052/d,v=(t-s)*.052/d
     ground.block([...punkt(l-v,s+u),...punkt(r-v,t+u),...punkt(r+v,t-u),...punkt(l+v,s-u)])
   }
   zaun(-3.49,.09,y,-2.805,.09,y)
   zaun(-3.49,-.04,y,-3.49,4.661,y)
   zaun(-3.49,4.661,y,3.475,4.661,y)
   zaun(3.475,4.661,y,3.475,antritt,y)
   zaun(4.657,.09,y,4.657,antritt,y)
   zaun(4.657,antritt,y,4.657,ende,unten)
   zaun(2.84,.09,y,4.657,.09,y)
   for(let i=0;i<stufen;i++)
     k.box(...p(4.124,antritt+(i+.907)*tiefe,y-steigung*(i+1)+.003),1.135,.011,.042,0xd9d2c0,4,0,winkel)
   for(let i=-3;i<=3;i++)k.box(...p(i,2.334,y+.002),.015,.008,4.595,0x887e71,4,0,winkel)
   for(let i=1;i<=4;i++)k.box(...p(0,.964*i,y+.002),6.942,.008,.015,0x887e71,4,0,winkel)
 }
}

// Die Hangseite schneidet rechts durch den Plattenbelag. Die Stützpunkte
// des Geländerasters auch unmittelbar hinter der Wand abtragen, damit
// kein schräges Geländedreieck durch das Podest tritt.
export function dornackerBett(edits,terrain){
 for(let a=524;a<=536;a++)for(let b=194;b<=204;b++){
   const u=(a-528.71015363)*dx+(b-201.200700435)*dz
   const v=(b-201.200700435)*dx-(a-528.71015363)*dz
   if(u< -4.8||u>5.62||v< -1.41||v>2.8)continue
   const key=a*8192+b,old=terrain(a,b),e=edits.get(key)
   if((e?old+e.weight*(e.target-old):old)>y-.13)
     edits.set(key,{a,b,target:y-.13,weight:1})
 }
}
