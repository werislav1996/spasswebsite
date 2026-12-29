import {PI,K,coal,iron,steel,nickel,brass,wood,red,box,rod,ring,bevel,barrel,screw} from './arms-mesh.js'
import {teil,klarsicht,klarsichtRohr} from './arms-serie.js'

const seiten=[-1,1],graphit=0x384655
// Die Patronenböden gehören zum Serienmodell. Bei der offenen Walze
// sind zusätzlich die Körper hinter den umlaufenden Fenstern sichtbar.
export function fenstertrommel75(f){
 const p=f.offen75=teil(f.walze,'Fenstertrommel')
 barrel(p,coal,0,0,21,101)
 klarsichtRohr(p,0,0,0,64,82)
 for(const s of seiten){
  const z=s*42
  ring(p,iron,0,0,z,62,5)
  ring(p,nickel,0,0,z,65,1.5)
  barrel(p,steel,0,47*s,25,7)
 }
 f.huelsen75=[]
 for(let i=0;i<12;i++){
  const u=i*PI/6,a=u+PI/12,x=Math.sin(u),y=Math.cos(u)
  for(const s of seiten){
   const z=s*45
   ring(p,graphit,47*x,47*y,z,13,3)
   rod(p,iron,[19*x,19*y,z],[36*x,36*y,z],3.6)
  }
  box(p,graphit,62*Math.sin(a),62*Math.cos(a),0,8,7,85,0,0,-a)
  for(const z of [-28,28])box(p,iron,62*x,62*y,z,9,7,31,0,0,-u)
  const h=teil(p,'Schrothülse '+(i+1),47*x,47*y,0)
  barrel(h,red,0,4,10,78)
  barrel(h,brass,0,41,11,16)
  barrel(h,coal,0,-36,10,3)
  f.huelsen75.push(h)
 }
 p.visible=false
}
export function schaft75(p,k,id,l){
 const kurz=id==='mp40'||id==='ppsh',x=kurz?14:20
 const y=kurz?-53:-73,kappe=l-6
 bevel(p,iron,0,-5,-1,2*x+16,47,38,7)
 bevel(p,coal,0,-8,9,2*x+7,39,28,5)
 for(const s of seiten){
  const dx=s*x
  screw(p,dx+8*s,-4,1,5)
  if(k==='bogen75'){
   // Zwei versetzte Bögen. Das Gelenk des Bullpup-Schafts
   // verkürzt beide Holme mit derselben relativen Länge.
   const spur=[[0,12],[2,.31*l],[y*.17,.64*l],[y*.58,.87*l],[y,kappe]]
   for(let i=1;i<spur.length;i++)rod(p,steel,[dx,...spur[i-1]],[dx,...spur[i]],6)
   rod(p,iron,[dx,-18,4],[dx,y*.77,kappe],5)
   rod(p,iron,[dx,y*.58,l*.87],[dx,4,kappe],6)
   bevel(p,graphit,dx,8,l*.39,10,19,l*.36,4)
  }else{
   rod(p,iron,[dx,-18,1],[dx,y,l*.82],7)
   rod(p,steel,[dx,y,l*.82],[dx,y,kappe],7)
   rod(p,coal,[dx,y,l*.82],[dx,-5,l*.61],6)
   bevel(p,wood,dx,0,l*.51,14,25,l*.96,5)
   for(const z of [.13,.54,.89])screw(p,s*(x+7),1,z*l,3.6)
  }
 }
 if(k==='bogen75')bevel(p,coal,0,14,l*.39,2*x+9,12,l*.36,4)
 else bevel(p,wood,0,16,l*.59,2*x+13,12,l*.64,5)
 bevel(p,k==='bogen75'?iron:wood,0,y*.44,kappe,2*x+13,42-y,23,8)
 bevel(p,K,0,y*.44,l+8,2*x+11,40-y,12,5)
 for(let i=0;i<7;i++)box(p,coal,0,10+i*(y-15)/6,l+15,2*x+6,4,4)
}

export function magazin75(p,id,n){
 const f=teil(p,'Magazinkörper'),top=teil(f,'Zubringerpatrone')
 if(id==='six12')return stern(f,top,n)
 if(id==='chauchat')return halbmond(f,top,n)
 if(id==='ppsh')return sichttrommel(f,top,n)
 return gurtfenster(f,top,n,id==='m1919')
}

// Die Reihe wird wie ein einzelnes Teil gezeichnet. Für das entnommene
// Exemplar friert die bestehende Abwurfroutine den Zeichenbereich ein.
function reihe(f,n,bauen){
 const q=teil(f,'Sichtpatronen')
 for(let i=0;i<n;i++){
  bauen(q,i)
  if(!i)q.userData.indices=q.userData.build.i.length
 }
 return q
}

function stern(f,top,n){
 barrel(f,coal,0,0,17,85)
 for(const z of [-35,35])ring(f,iron,0,0,z,50,4)
 for(let i=0;i<n;i++){
  const u=i*PI/3,x=35*Math.sin(u),y=35*Math.cos(u)
  klarsichtRohr(f,x,y,0,14,72)
  for(const z of [-37,37]){
   ring(f,iron,x,y,z,13,3)
   rod(f,steel,[x*.4,y*.4,z],[x*.7,y*.7,z],5)
  }
  const a=u+PI/6
  box(f,graphit,39*Math.sin(a),39*Math.cos(a),0,8,23,76,0,0,-a)
  box(f,iron,50*Math.sin(a),50*Math.cos(a),0,13,7,56,0,0,-a)
 }
 // Die belegten Plätze werden relativ zur aktiven Kammer gezeichnet.
 reihe(f,n,(q,i)=>{
  const u=i*PI/3,x=35*Math.sin(u),y=35*Math.cos(u)
  barrel(q,red,y,-2,10,68,x)
  barrel(q,brass,y,33,11,12,x)
  barrel(q,nickel,y,39,4,2,x)
 })
 top.position.set(0,35,38)
 barrel(top,nickel,0,0,4,3)
 return [-49,-16,8]
}

function halbmond(f,top,n){
 const r=108,winkel=2.38
 const punkt=(u,R,x=0)=>[x,-R*Math.sin(u),R*Math.cos(u)-r]
 bevel(f,iron,0,-1,0,45,21,84,4)
 for(let i=0;i<20;i++){
  const u=(i+.5)*winkel/20
  for(const radius of [73,143]){
   const h=winkel/20*radius+2
   box(f,coal,...punkt(u,radius),40,h,6,u)
   for(const s of seiten)box(f,iron,...punkt(u,radius,s*19),5,h,14,u)
  }
 }
 for(const u of [0,winkel*.48,winkel])for(const s of seiten){
  box(f,graphit,...punkt(u,r,20*s),5,9,78,u)
  for(const rad of [77,139])screw(f,23*s,...punkt(u,rad).slice(1),3)
 }
 box(f,iron,...punkt(winkel,r),44,12,82,winkel)
 barrel(top,brass,0,0,5,62)
 reihe(f,n,(q,i)=>{
  const u=(i+.5)*winkel/n
  rod(q,brass,punkt(u,78),punkt(u,136),4.5)
  rod(q,nickel,punkt(u,134),punkt(u,138),4.6)
 })
 const arm=teil(f,'Mitnehmer',0,0,-r)
 arm.userData={n,art:'halbmond',winkel}
 box(arm,steel,0,0,r,36,4,60)
 for(const s of seiten)box(arm,nickel,s*18,0,r,5,8,26)
 return [-21,-88,-47]
}

function sichttrommel(f,top,n){
 f.position.y=-87
 bevel(f,iron,0,74,0,41,48,52,4)
 barrel(f,coal,0,0,13,56)
 klarsichtRohr(f,0,0,0,72,58)
 for(const s of seiten){
  for(const r of [34,52,70])ring(f,iron,0,0,s*28,r,3)
  for(let j=0;j<5;j++){
   const u=j*2*PI/5
   rod(f,graphit,[10*Math.sin(u),10*Math.cos(u),s*30],
    [70*Math.sin(u),70*Math.cos(u),s*30],3)
   box(f,coal,70*Math.sin(u),70*Math.cos(u),0,13,7,59,0,0,-u)
  }
 }
 barrel(f,steel,0,0,8,69)
 box(f,iron,-72,-14,0,12,29,59)
 top.position.y=96
 barrel(top,brass,0,0,5,30)
 reihe(f,n,(q,i)=>{
  const [r,j,count]=i<35?[61,i,35]:i<59?[43,i-35,24]:[23,i-59,12]
  const u=2*PI*j/count,x=r*Math.sin(u),y=r*Math.cos(u)
  barrel(q,brass,y,0,4.8,47,x)
  for(const s of seiten)barrel(q,nickel,y,s*24,4.9,3,x)
 })
 return [-73,-99,12]
}

function gurtfenster(f,top,n,gross){
 const w=gross?61:53.5,h=95+Math.min(80,n*.49),lagen=n/10
 bevel(f,iron,0,-4,0,2*w+2,18,147,5)
 bevel(f,coal,0,4-h,0,2*w+6,15,149,4)
 klarsicht(f,0,-h/2,0,2*w,h-12,143)
 for(const s of seiten){
  for(const x of [-w,w]){
   bevel(f,graphit,x,-h/2,63*s,9,h-9,19,3)
   for(const y of [-12,12-h])screw(f,x+5*Math.sign(x),y,s*63,4)
  }
  box(f,iron,s*w,-h/2,0,6,h-8,10)
  box(f,iron,0,-h/2,s*71,2*w,7,6)
 }
 top.position.y=4
 barrel(top,brass,0,0,6,92)
 reihe(f,n,(q,i)=>{
  const l=Math.floor(i/10),j=l%2?9-i%10:i%10
  const x=(j-4.5)*(2*w-7)/10,y=-12-(l+.5)*(h-23)/lagen
  barrel(q,brass,y,0,4.4,109,x)
  barrel(q,nickel,y,54,4.55,4,x)
  for(const z of [-35,35])box(q,iron,x,y,z,(2*w-7)/10+1,10,6)
 })
 return [-w,-h*.57,0]
}
