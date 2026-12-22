import {pass} from './swiss-schoellenen.js'
import {felsen} from './swiss-kulisse-fels.js'
const stein=[0x938472,0x81715f,0x9f907c,0x897b67,0x877767],beton=0xb6b4a8

// Radial gefügte Keilsteine über die ganze Breite. Der Gewölberücken
// schliesst auf beiden Stirnen lückenlos an die gemauerten Zwickel an.
function steinbogen(k,F,{x,xx,y,z,w,ende}){
 const B=k.box,M=(x+xx)/2,r=(xx-x)/2-5,H=y-10.7
 function profil(i,s){
  const t=Math.PI*i/46,dx=Math.cos(t),dy=Math.sin(t),Z=z+w*s/2
  return [[M+r*dx,6.5+H*dy,Z],[M+(r+1.85)*dx,6.5+(H+1.85)*dy,Z],[M+(r+1.85)*dx,y-1.03,Z]]
 }
 for(let i=0;i<46;i++){
  const a=profil(i,-1),b=profil(i+1,-1),c=profil(i,1),d=profil(i+1,1)
  for(const [q,t] of [[a,b],[c,d]]){
   F(q[0],q[1],t[1],t[0],i===22||i===23?0xc4b092:stein[i%5],3)
   F(q[1],q[2],t[2],t[1],0x968474,1)
   k.wire(...q[0],...q[1],.063,0x5c5144,'beam')
   k.wire(...q[1],...t[1],.12,0x695949,'beam')
  }
  F(a[0],b[0],d[0],c[0],stein[(i+1)%5],3)
  if(i%2===0)k.wire(...a[0],...c[0],.062,0x51473f,'beam')
 }
 for(const s of [-1,1]){
  const u=M+s*(r+4.55)
  // Die Weststirn beginnt erst bei x. Davor steigt die Treppe noch an.
  const laenge=s<0?5.04:9.16
  B(s<0?x+laenge/2:u,(y+3.68)/2,z,laenge,y-4.32,w+.06,0x847563,2)
  B(u,6.6,z,10.13,.87,w+.66,0xb0a18c,17)
  B(u,1.45,z,11,9.65,w+1.12,0x5c5952,2)
  for(const t of [-1,1]){
   // Strebepfeiler unter den Widerlagern, auf gebanktem Granit.
   B(u,18.12,z+t*(w/2+.38),3.16,32.1,1.19,0x786954,2)
   B(u,33.88,z+t*(w/2+.45),3.4,.55,1.31,0xac9980,2)
  }
 }
 // Das Ostufer gehört ab der Kante des bestehenden Brückenkopfs zum Hof.
 B(M,y-.776,z,xx-x,1.04,w,0x786d5b,2)
 const belag=x+w/2
 B((belag+ende)/2,y-.173,z,ende-belag,.346,w,0x998775,22)
 // Lichtinseln zwischen den Felskanten, mit der Fahrbahn ausgerichtet.
 for(const [u,d] of [[.24,3.5],[.62,6.25],[.78,1.18]])k.flat(x+(ende-x)*u,y+.014,z,d,7.21,0xffc265,13,.19)
 for(const s of [-1,1]){
  B(M,y-.54,z+s*(w/2+.065),xx-x,.43,.32,0xb2a38f,2)
  B((x+ende)/2,y+.025,z+s*(w/2-.62),ende-x,.065,.48,0xb7a98f,17)
  for(let j=0;j<18;j++){
   const xx=x+j*3+1.5
   B(xx,y+.064,z+s*(w/2-.62),.034,.017,.47,0x645846)
   if((j+s)%4===1)B(xx,y+.008,z+s*3.41,.74,.022,.31,0x6a6559,17,0,.07)
  }
 }
}
function passbruecke(k,F){
 const {x,xx,z,zz,y,w}=pass,dx=xx-x,dz=zz-z,L=Math.hypot(dx,dz),X=dx/L,Z=dz/L,A=Math.atan2(dx,dz)
 const punkt=(u,v,h)=>[x+u*X+v*Z,y+h,z+u*Z-v*X]
 const B=(u,v,h,l,b,d,f,stil=17)=>k.box(...punkt(u,v,h),b,d,l,f,stil,0,A)
 const links=17,rechts=L-17,spanne=rechts-links
 B(L/2,0,-.74,L,w,1.48,0x989992)
 B(L/2,0,-2,L,w-2.15,1.21,0x80847f)
 for(const s of [-1,1]){
  const v=s*(w/2-.28)
  B(L/2,v,-.06,L,.69,.63,beton)
  for(const h of [.6,1.08])B(L/2,v,h,L,.133,.148,0x7a8a8e,6)
  for(let i=0;i<35;i++){
   const u=.5+i*(L-1)/34
   B(u,v,.62,.15,.16,1.08,0x5d686a,6)
   if(i%3===0){
    B(u,s*w/2,-.77,.044,.046,1.42,0x505852)
    B(u,s*(w/2-.62),-1.83,.19,.24,1.07,0x4c5c5b,6)
   }
  }
  B(L/2,v*.84,.009,L,.127,.017,0xebead7,0)
 }
 for(let u=5;u<L;u+=9)B(u,0,.012,4,.155,.018,0xe8e3cf,0)
 // Zwei schlanke Betonrippen, offenes Ständerwerk, eigene Widerlager.
 const h=t=>-5-25*(2*t-1)**2
 for(const s of [-1,1]){
  const V=s*3.55
  for(let j=0;j<34;j++){
   const schnitt=i=>{
    const t=i/34,u=links+t*spanne,H=h(t),d=2.05+1.86*(2*t-1)**2
    return [[-.96,H],[.96,H],[.96,H-d],[-.96,H-d]].map(([v,z])=>punkt(u,V+v,z))
   }
   const a=schnitt(j),b=schnitt(j+1)
   for(let i=0;i<4;i++)F(a[i],b[i],b[(i+1)%4],a[(i+1)%4],j%6===0?0xabadab:0xc1bfb3,3)
  }
  for(let i=1;i<12;i++){
   const t=i/12,H=h(t),u=links+t*spanne
   B(u,V,(H-2)/2,1.21,1.24,-H-1.74,beton)
   if(i%2===0&&s===1)B(u,0,H-.77,1.71,8.71,1.08,0xa3a399)
  }
 }
 for(const [u,s] of [[0,1],[L,-1]]){
  B(u+s*12.3,0,-19.2,10.7,w-1.29,35.5,0x89897f)
  B(u+s*9.31,0,-33.8,17.8,w+1.1,6.9,0x79786c,2)
  // Die Fundamentsohle greift in einen trapezförmigen Felssporn.
  const bank=(i,H,r)=>{
   const a=2*Math.PI*i/13
   return punkt(u+s*(8.2+r*1.15*Math.cos(a)),r*Math.sin(a),H)
  }
  for(let i=0;i<13;i++){
   const ober=j=>bank(j,-33.1+Math.sin(j*2.2),12.6)
   F(ober(i),ober(i+1),bank(i+1,-63,20),bank(i,-63,20),0x706c62)
   F(ober(i),ober(i+1),punkt(u+s*8.2,0,-31),ober(i),0x776f63)
  }
  B(u+s*2.5,0,-2,15,w,1.64,0x787f7d)
  // Der Strassenschnitt verschwindet als Durchbruch im Massiv.
  B(u,0,3.34,1.04,w,6.67,0x222a2c,0)
  for(const t of [-1,1])B(u+s*2.53,t*w/2,2.81,6.29,1.12,7.83,0x979684)
  B(u+s*2.53,0,6.56,6.29,w+1.15,1.75,beton)
  B(u+s*4.87,0,5.65,.54,4.67,.127,0xffedc7,12)
 }
 felsen(k,30,-26,-41,45,106,31,true)
 felsen(k,39,-25,-39,32,87,27,true)
 felsen(k,144,-27,-62,35,122,42,true)
 felsen(k,148,-26,-53,21,102,24,true)
 // Seitliche Einschnitte. Der talseitige Vorsprung im Westen endet
 // unter der Sichtachse von der Fensternische zum Betonscheitel.
 for(const [u,v,h] of [[1,10,74],[2,-8,33],[L-2,9,74],[L-1,-10,68]]){
  const [X,Y,Z]=punkt(u,v,-62)
  felsen(k,X,Y,Z,16,h,15,true)
 }
}
export function bruecken(k,m,F){
 steinbogen(k,F,m.steinbogen)
 passbruecke(k,F)
 for(const {a,b,w,h,stein} of m.passmauern){
  const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,L=Math.hypot(dx,dz),D=Math.hypot(L,dy)
  const block=(u,y,breite,hoehe,lang,f,stil)=>k.box(a.x+u*dx,a.y+u*dy+y,a.z+u*dz,breite,hoehe*L/D,lang,f,stil,-Math.atan2(dy,L),Math.atan2(dx,dz))
  block(.5,h*.5-.11,w,h+.1,D+.07,stein?0x8b7b69:0x85857c,stein?2:17)
  const n=Math.ceil(L/(stein?1.48:3.24))
  for(let i=0;i<n;i++)block((i+.5)/n,h-.06,w+.053,.12,D/n-.012,i%5?0xb5a68e:0xc1b29d,17)
 }
}
