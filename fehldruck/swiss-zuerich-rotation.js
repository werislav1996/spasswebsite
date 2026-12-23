import {ausgabe} from './swiss-zuerich-ausgabe.js'
import {charcoal,steel,black,paper,light,slate} from './world-ink.js'
const R=Math.PI/2,tanne=0x255853,gelb=0xf6bc44
// Die Bahn verläuft ganz im Sichtkörper des Vierfarbwerks. Der massive
// Antrieb schliesst den Blick auf den gegenüberliegenden Wartungsweg.
export function rotation(k,b){
 const {x,z,w,d,h}=b,y=b.y-h/2
 const B=(u,v,t,L,H,D,c,m=0,rz=0)=>k.box(x+u,y+v,z+t,L,H,D,c,m,0,0,rz)
 const walze=(u,v,t,D,L,c)=>k.cyl(x+u,y+v,z+t,D,L,D,c,0,R)
 const blatt=(x1,y1,x2,y2,breite=d-.32)=>B((x1+x2)/2,(y1+y2)/2,0,Math.hypot(x2-x1,y2-y1)+.01,
  .048,breite,paper,14,Math.atan2(y2-y1,x2-x1))
 B(0,.25,0,w,.5,d,slate,6)
 B(0,h/2,0,w,h,.44,tanne,6)
 B(0,h-.093,0,w,.186,d-.05,tanne,6)
 // Abrollbock, Wickelkern und Umlenkrolle. Die Papierkante tritt aus dem
 // oberen Tangentenpunkt in den ersten Walzenspalt ein.
 const u=-w/2+.69
 walze(u,1.29,0,1.31,d-.41,0xe4d9bc)
 walze(u,1.29,0,.323,d-.22,0x99613b)
 walze(u,1.29,0,.182,d-.025,black)
 for(const s of [-1,1]){
  B(u,.79,s*(d/2-.14),.26,.87,.16,tanne,6)
  walze(u,1.29,s*(d/2-.115),.426,.117,steel)
  B(-2.416,1.49,s*(d/2-.068),.116,2.06,.13,tanne,6)
 }
 blatt(u,1.956,-2.52,1.956)
 walze(-2.52,1.82,0,.23,d-.35,steel)
 blatt(-2.52,1.956,-1.866,1.52)
 const farben=[0x24b5cd,0xc43e74,0xeebb31,0x18242a]
 for(const [i,c] of farben.entries()){
  const a=(i-1.5)*1.244
  walze(a,1.225,0,.53,d-.45,steel)
  walze(a,1.815,0,.53,d-.45,c)
  walze(a,2.277,0,.365,d-.43,slate)
  B(a,.714,0,1.22,.438,d-.07,tanne,6)
  for(const s of [-1,1]){
   const t=s*(d/2-.06)
   B(a,2.59,t,1.21,.304,.118,c)
   k.sign('CMYK'[i],x+a,y+2.59,z+s*(d/2+.006),.24,.225,s>0?0:Math.PI,paper,charcoal,0,0,32)
   B(a+.615,1.698,t,.094,1.544,.104,tanne,6)
   B(a,.729,t,.98,.196,.126,slate,7)
   for(const v of [1.225,1.815,2.277])walze(a,v,s*(d/2-.177),.132,.164,light)
  }
 }
 blatt(-1.866,1.52,2.51,1.52)
 // Falzmesser zwischen zwei Rollen und das tiefer liegende Auslagebrett.
 const aus=3.18
 walze(2.51,1.358,0,.27,d-.34,charcoal)
 // Die Bahn wird am Trichter schmaler. Das Messer endet hinter den
 // beiden seitlichen Auslagen, oberhalb der letzten Führungswalze.
 blatt(2.51,1.52,aus,1.075,2.22)
 walze(aus,1.209,0,.224,2.28,steel)
 walze(aus,.947,0,.201,2.28,steel)
 B(aus,.723,0,1.224,.436,d-.12,tanne,6)
 B(aus,1.52,0,.063,.378,2.21,light)
 for(const s of [-1,1]){
  B(aus,.998,s*1.504,.998,.1,.694,steel)
  ausgabe(k,x+aus,y+1.048,z+s*1.465,.763,.571,s>0?0:Math.PI,.153)
  B(aus,2.181,s*1.533,.81,.356,.29,slate)
  B(aus,2.191,s*1.691,.658,.239,.043,0x75d3a2,12)
  B(aus,2.39,s*1.463,.081,.446,.085,steel)
  B(aus,2.544,s*(d/2-.11),1.146,.246,.18,gelb,11)
  // Beidseitige Pilztaster auf gelben Sockeln an der Auslage.
  walze(2.65,.786,s*1.854,.28,.063,gelb)
  walze(2.65,.786,s*1.908,.149,.105,0xc52b27)
 }
}
export function antrieb(k,b,bewegt){
 const {x,z,w,h}=b,y=b.y-h/2,X=x-w/2+.69,Y=y+1.29
 const g=k.begin(X,Y,z)
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const a=i*Math.PI*2/3
  k.box(X+.431*Math.cos(a),Y+.431*Math.sin(a),z+s*1.682,.31,.033,.019,0x9a8355,0,0,0,a)
 }
 k.end()
 bewegt.push((s,o)=>{
  if(Math.abs(s.p.x-x)+Math.abs(s.p.z-z)<59)g.rotation.z=o.motion?0:-s.t*1.84
 })
 // Aufhängung und Kraftversorgung enden am oberen Schaltschrank. Die
 // Auftragsschienen verlaufen über der Maschine, nie über dem Tordurchlass.
 for(const u of [-2.88,2.88]){
  for(const dz of [-.8,.8])k.wire(x+u,8.42,z+dz,x+u,11.964,z+dz,.045,steel)
  k.box(x+u,8.38,z,.35,.113,2.8,charcoal)
  k.box(x+u,8.307,z,.288,.041,2.66,0xffecc1,12)
 }
 k.box(x,10.72,z+.31,7.31,.157,.327,slate,7)
 for(const i of [-1,1]){
  k.wire(x+i*3.47,10.7,z+.31,x+i*3.47,11.99,z+.31,.064,steel,'box')
  k.wire(x+2.08,10.72,z+.31+i*.074,x+2.08,6.78,z+.31+i*.074,.054,i<0?charcoal:gelb)
 }
 for(const s of [-1,1]){
  const Z=z+s*2.44
  k.flat(x,4.019,Z,7.98,.822,0x484644,16)
  k.flat(x,4.021,Z+s*.48,8.43,.066,gelb)
  k.flat(x+3.12,4.027,Z,.913,.784,0x395755,7)
 }
}
