import {PI,K,coal,iron,steel,nickel,wood,leather,box,barrel,bevel,rod,ring,screw,group,bake} from './arms-mesh.js'
import {lauf79,laufText79} from './werkstatt-79.js'
const seiten=[-1,1],grau=0x394952,braun=0x804328

export function mantel79(a,k){
 const {id,front,height}=a,[d,tiefe,r,n]=lauf79[id][k]
 // Die vorhandene Mündungsbremse bewegt sich mit der Laufgruppe.
 const s18=id==='s18',ende=s18?109:id==='m95'?61:0
 const p=group(a.returning||a.body,0,height,-front)
 p.name=laufText79[k][0]
 const l=tiefe+d-ende,z=tiefe-l*.5
 const kern=r*(k==='flach79'?.62:.76)
 barrel(p,coal,0,z-ende*.5,kern,l+ende)
 if(k==='flach79'){
  // Der Absatz unten lässt Platz für die beiden Magazinrohre der KSG.
  const kurz=id==='ksg'
  bevel(p,grau,0,kurz?3:0,z,2*r,1.59*r,l-10,6)
  for(const s of seiten){
   for(let j=0;j<n;j++){
    const u=z+(j-(n-1)*.5)*(l-31)/n
    box(p,K,s*r,2,u,3,r*.9,7,.22)
    box(p,steel,s*(r+1),-1,u+4,2,r*.59,2,.22)
   }
   bevel(p,iron,s*(r-3),r*.57,z,10,7,l-12,2)
  }
 }else{
  const schwer=k==='bund79',farbe=id==='g11'?0x4e5344:grau
  barrel(p,grau,0,z,r*.83,l-7)
  for(let j=0;j<n;j++){
   const t=2*PI*j/n
   const punkt=(r,u)=>[Math.cos(t)*r,Math.sin(t)*r,z+u]
   if(schwer){
    rod(p,iron,punkt(r-4,l*.37),punkt(r-6,-l*.4),7)
    rod(p,steel,punkt(r+1,l*.35),punkt(r-1,-l*.39),2)
   }else{
    box(p,farbe,...punkt(r-3,0),8,9,l-18,0,0,t)
    box(p,steel,...punkt(r+1,0),2,3,l-31,0,0,t)
   }
  }
  if(schwer)for(let j=0;j<(s18?5:3);j++){
   const u=z+l*(.34-j*.18)
   barrel(p,iron,0,u,r+5,17)
   barrel(p,steel,0,u-6,r+6,3)
   for(const s of seiten)screw(p,s*(r+5),0,u,4)
  }
 }
 for(const s of seiten){
  const u=z+s*(l*.5-8)
  barrel(p,iron,0,u,r+1,14)
  barrel(p,nickel,0,u+s*4,r+2,2)
 }
 if(!ende){
  barrel(p,K,0,1-d,kern*.7,2)
  ring(p,nickel,0,0,1-d,kern*.72,1.3)
 }
 return bake(p)
}

// Die Schrauben der Endkappen bleiben in jedem Profil an derselben Stelle.
export function griff79(p,k,w,h,l,id){
 const holz=k==='fisch79'||k==='mulde79'
 const farbe=holz?(id==='nitro'?braun:wood):id==='wa2000'?0x634437:grau
 const tief=k==='mulde79'?17:6
 const z=l/2-9
 for(const s of seiten){
  const x=(w+3)*s
  if(holz){
   const n=10
   const rand=j=>{
    const u=j/n,bogen=Math.sin(u*PI)
    return [s*(w+4+4*bogen),-h-tief*bogen+(u<.2?8:0),z*(2*u-1)]
   }
   for(let j=0;j<n;j++){
    const a=rand(j),b=rand(j+1),mitte=(a[2]+b[2])*.5,unten=(a[1]+b[1])*.5
    bevel(p,farbe,(a[0]+b[0])*.5-s*6,(unten+h-5)*.5,mitte,18,h-1-unten,2*z/n+2,4)
    rod(p,leather,a,b,4)
    if(s>0)bevel(p,farbe,0,unten,mitte,2*w+6,13,2*z/n+2,3)
    if(j>1&&j<8){
     const v=x+7*s
     if(k==='fisch79')for(const u of seiten)box(p,leather,v,-3,mitte,4,h*1.24,2,u*.56)
     else rod(p,leather,[v,2,a[2]],[v,2,b[2]],4.2)
    }
   }
   if(k==='mulde79')bevel(p,braun,x,-h+6,-z+13,12,32,22,6)
  }else if(k==='fach79'){
   const n=id==='striker'?2:3,d=2*z/n
   const oben=h-7,unten=-h-11
   for(const y of [oben,unten])bevel(p,farbe,x,y,0,12,12,l-11,4)
   for(let j=0;j<n;j++){
    const u=-z+d*j
    for(const t of seiten){
     rod(p,iron,[x,oben,u+d*.5+t*d*.44],[x,unten,u+d*.5+t*d*.22],5)
     screw(p,x+5*s,unten,u+d*.5+t*d*.22,3)
    }
   }
   if(s>0)bevel(p,coal,0,unten,0,2*w+5,10,l-31,4)
  }else{
   bevel(p,farbe,x,-5,0,10,1.45*h,l-14,5)
   if(s>0)bevel(p,coal,0,-h,0,2*w+6,13,l-15,5)
   for(const u of [-.31,0,.31]){
    const breite=l*.17,t=l*u
    bevel(p,coal,x+5*s,-2,t,10,h*1.95,breite,4)
    screw(p,x+10*s,h*.47,t,3)
    bevel(p,iron,x+9*s,-6,t,5,h*.72,breite*.7,2)
    if(s>0)bevel(p,coal,0,-h-4,t,2*w+21,11,breite,4)
   }
  }
  for(const t of seiten){
   bevel(p,iron,x,-1,t*z,13,1.6*h,11,4)
   screw(p,x+s*6,-1,t*z,3.2)
  }
 }
}

// Auflagen an den Bullpups sitzen direkt am vorhandenen Gehäuseende.
// Der Faltkäfig benutzt den Drehpunkt und die Uhr der serienmässigen Stütze.
export function anschlag79(p,id,k,l){
 const falt=k==='falt79',offen=k==='sporn79',kontur=k==='wange79'
 const breit=id==='ksg'?44:id==='m95'?39:id==='wa2000'?37:id==='g11'?41:35
 const farbe=id==='wa2000'?wood:id==='g11'?0x555944:grau
 if(falt||k==='gitter79'){
  bevel(p,iron,0,-4,4,47,48,23,6)
  for(const s of seiten){
   const x=s*19
   if(falt){
    for(const y of [-21,12])rod(p,grau,[x,y,4],[x,y-7,l],7)
    for(let j=0;j<3;j++){
     const u=11+j*(l-22)/3
     rod(p,iron,[x,-21,u],[x,3,u+(l-22)/3],4)
    }
    bevel(p,coal,x,12,l*.62,12,18,l*.54,5)
   }else{
    for(const y of [-69,-28,12])rod(p,iron,[x,-9,5],[x,y,l],6.7)
    bevel(p,grau,x,7,l*.7,15,18,l*.48,5)
    bevel(p,steel,x,-23,l*.69,10,57,11,3)
    screw(p,x+5*s,-21,l*.69,4)
   }
   screw(p,x+6*s,-5,5,6)
  }
 }else{
  bevel(p,iron,0,-9,3,2*breit,78,25,8)
  const top=kontur?31:41
  bevel(p,farbe,0,top-4,l*.5-38,2*breit-1,19,l+94,7)
  for(const s of seiten){
   const x=s*(breit-7)
   rod(p,steel,[x,0,-9],[x,top-9,-79],6)
   rod(p,iron,[x,top-10,8],[x,top-10,l],8)
   if(offen){
    rod(p,grau,[x,-4,-7],[x,-66,l],9)
    rod(p,iron,[x,-48,l-15],[x,-48,l],6)
   }else{
    bevel(p,farbe,x,-12,l*.5,15,73,l+12,6)
    for(let j=0;j<4;j++)box(p,coal,x+s*7,6-j*12,l*.48,3,6,l*.69)
   }
   screw(p,x+s*7,top-4,-51,4)
   screw(p,x+s*7,top-4,4,4)
  }
 }
 const w=falt?24:k==='gitter79'?26:breit-1
 bevel(p,iron,0,-21,l,2*w,101,18,8)
 if(kontur){
  for(const s of seiten)bevel(p,coal,0,-21+s*27,l+12,2*w+5,48,18,7)
 }else bevel(p,coal,0,-21,l+10,2*w+3,104,16,6)
 for(let j=0;j<8;j++)box(p,grau,0,-64+j*12,l+18,2*w-6,6,8)
}
