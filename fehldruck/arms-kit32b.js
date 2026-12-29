// Anbauteile im Koordinatensystem des jeweiligen bewegten Grundmodells.
// Die Schieber lesen die Spieluhr und die tatsächliche Füllung. Keine eigene
// Zeitintegration, damit auch Einzelbild und Rücklauf dieselbe Pose ergeben.
import {K,coal,iron,steel,group,bevel,box,barrel,ring,rod,screw} from './arms-mesh.js'
import {details32b} from './werkstatt-32b.js'

const seiten=[-1,1],messing=0xe5b665,orange=0xff763f,mint=0x73eed0,hell=0xffedbf
// Abstand zur Mittelachse, Höhe, Längsposition des Riegels, Breite
// und Höhe der Wangen, Oberfläche und Kennfarbe von Kit II.
const sitz={
 cop357:[25,1,-5,58,26,0x405369,mint],martini:[28,0,-12,89,42,0x4a5241,orange],
 tkb059:[43,-9,-84,142,53,0x415952,orange],lemat:[25,3,-3,61,36,0x3e495a,messing],
 gyrojet:[21,1,-39,125,37,0x4c5362,orange],gm94:[36,-1,-26,115,45,0x545a43,mint],
 fg42:[34,-10,16,102,45,0x4e6155,messing],ash12:[36,-4,-66,144,52,0x3d4852,orange],
 piat:[46,9,-65,112,51,0x75704d,orange],calico:[28,-14,-21,100,30,0x49526a,mint],
 f2000:[35,-6,-57,127,43,0x576751,mint],neostead:[39,-12,108,135,42,0x374b5e,orange]
}
export const anker32b={
 cop357:[-22,14,-45],martini:[-33,4,-71],tkb059:[-49,20,130],lemat:[-14,34,20],
 gyrojet:[-22,24,-47],gm94:[-19,80,-63],fg42:[-47,7,-134],ash12:[-39,-32,116],
 piat:[-43,12,-314],calico:[-33,56,29],f2000:[45,13,-205],neostead:[-35,39,29]
}
export function schale32b(f,{riegel,beweglich,schiene}){
 const {a,q,t}=f,{id,neu:n}=a
 const [w,y,z,l,h,farbe,signal]=sitz[id]
 const c=f.c=t?farbe:0x817973,ak=f.akzent=t?signal:messing
 const mit=(parent,name,...ort)=>beweglich(f,parent,name,...ort)
 // Der Grundbeschlag bleibt in beiden Stufen sichtbar. Die zweite
 // Ausführung sitzt am selben Gelenk und ist separat abnehmbar.
 function plus(parent,bau){
  if(!t)return
  if(parent!==q)f.detailBezug=parent
  f.detailBau=(_,neu)=>bau(neu(parent,details32b[id].options[1].label))??(()=>{})
 }
 function wangen(p,x,y,z,d,h){
  for(const s of seiten){
   const b=x*s
   if(t){
    for(const j of seiten){
     bevel(p,c,b,y+j*(h/2-5),z,12,10,d,3)
     bevel(p,c,b,y,z+j*(d/2-7),12,h,14,4)
    }
    const n=Math.max(2,Math.floor(d/29))
    for(let i=0;i<n;i++)box(p,c,b,y,z+(i-(n-1)/2)*(d-22)/n,10,h-8,8,i%2?.37:-.37)
   }else{
    bevel(p,c,b,y,z,8,h,d,6)
    bevel(p,iron,b+s*4,y,z,3,h*.52,d-15,3)
    box(p,ak,b+s*6,y,z,2,2,d-24)
   }
   for(const j of seiten)screw(p,b+s*6,y,z+j*(d/2-7),3)
  }
 }
 wangen(q,w-1,y,z,l,h)
 riegel(f,w+4,y,z)
 switch(id){
  case 'cop357':{
   const p=mit(n.block,'Blockwangen')
   wangen(p,23,16,-77,61,31)
   plus(p,d=>{
    for(const x of [-10,10])for(const y of [4,24])
     ring(d,y===4?ak:messing,x,y,-41,8.4,1.2)
   })
   break
  }
  case 'martini':{
   wangen(q,25,-3,-195,t?117:87,46)
   const p=mit(a.slide,'Fallblockzeiger',0,23,-71)
   bevel(p,steel,-25,0,0,22,6,7,2)
   box(p,ak,-37,0,0,4,6,12)
   plus(q,d=>{
    bevel(d,c,-29,4,-86,9,56,17,3)
    for(let j=-2;j<=2;j++)box(d,hell,-34,4+j*9.5,-85,2,2,j%2?6:12)
   })
   break
  }
  case 'tkb059':{
   wangen(q,46,4,-274,182,58)
   const teile=[]
   for(let j=0;j<3;j++){
    const z=90+40*j
    bevel(q,coal,-48,23,z,9,25,39,4)
    const schub=group(q,-54,23,z)
    box(schub,ak,0,0,0,6,15,11)
    teile.push(schub)
   }
   function takt(v,i){return Math.max(0,Math.min(1,(v.age-i*.013)/.008,(.06-v.age+i*.013)/.036))}
   q.anzeige32b=(_,v)=>teile.forEach((p,i)=>p.position.z=82+40*i+16*takt(v,i))
   plus(q,d=>{
    const lampen=teile.map((_,j)=>{
     const p=group(d,-52,40,90+j*40)
     bevel(d,coal,-47,39,90+j*40,10,11,31,3)
     box(p,hell,0,0,0,5,6,22)
     return p
    })
    return (_,v)=>lampen.forEach((p,i)=>p.visible=takt(v,i)>.23)
   })
   break
  }
  case 'lemat':{
   wangen(q,15,23,-172,95,24)
   const p=mit(n.umsteller,'Umschaltfahne')
   bevel(p,ak,-10,0,-11,10,10,25,3)
   plus(p,d=>{
    bevel(d,coal,-15,0,-10,5,14,28,3)
    for(const s of seiten)box(d,s>0?orange:mint,-18,0,-10+s*6,3,10,10)
   })
   break
  }
  case 'gyrojet':{
   for(const s of seiten){
    for(const y of [3,30])bevel(q,c,s*19,y,-148,9,9,106,3)
    for(let i=0;i<(t?5:2);i++)box(q,c,s*21,16,-108-i*(t?19:76),6,30,7,-.26)
   }
   const p=mit(n.hahn,'Hahnstift')
   bevel(p,ak,0,0,-22,52,8,9,3)
   plus(q,d=>{
    for(const s of seiten){
     const x=s*23
     rod(d,steel,[x,18,-80],[x,38,-73],4)
     rod(d,steel,[x,38,-73],[x,38,-30],4)
     rod(d,steel,[x,38,-30],[x,18,-22],4)
    }
   })
   break
  }
  case 'gm94':{
   const p=mit(n.klappe,'Klappengriff',0,5,75)
   bevel(p,c,0,2,0,55,9,38,4)
   for(let j=-2;j<=2;j++)box(p,ak,0,7,6*j,40,2,3)
   wangen(mit(n.pumpe,'Pumpenbacken'),37,-3,0,126,37)
   plus(p,d=>{
    // Die Flanken stehen zum Greifen hoch, der Steg läuft unter dem Korn durch.
    for(const s of seiten){
     rod(d,iron,[s*23,0,0],[s*23,19,8],5)
     rod(d,ak,[s*23,19,8],[s*12,10,12],4)
    }
    bevel(d,ak,0,10,12,28,6,9,3)
   })
   break
  }
  case 'fg42':{
   wangen(q,31,-5,-314,153,52)
   for(const s of seiten)bevel(q,c,-41,7+s*24,-134,29,11,93,4)
   const p=mit(n.wahl,'Wahlhebel')
   bevel(p,ak,-4,0,-17,8,9,18,3)
   plus(q,d=>{
    for(const s of seiten)for(let j=-3;j<=3;j++)
     box(d,j===0?ak:iron,-56,7+s*24,-134+j*12,9,12,7,.2)
   })
   break
  }
  case 'ash12':{
   schiene(f)
   wangen(q,34,0,-253,172,58)
   wangen(q,36,-32,116,121,21)
   plus(q,d=>{
    for(const s of seiten){
     bevel(d,c,s*42,-35,116,14,27,135,5)
     bevel(d,ak,s*48,-44,116,6,6,117,2)
     for(let i=-3;i<=3;i++)box(d,coal,s*49,-31,116+i*16,4,14,8,.22)
    }
   })
   break
  }
  case 'piat':{
   for(const s of seiten)for(const y of [-15,40])
    rod(q,c,[44*s,y,-348],[44*s,y,-105],t?9:6)
   const p=mit(a.slide,'Federanschlag')
   barrel(p,ak,12,-311,38,7)
   plus(p,d=>{
    barrel(d,c,12,-323,41,15)
    barrel(d,ak,12,-324,42,5)
   })
   break
  }
  case 'calico':{
   const p=mit(a.mag,'Wendelskala',-31,7,0)
   bevel(p,c,0,0,0,12,24,204,6)
   bevel(p,K,-6,0,0,3,14,187,3)
   const zeiger=group(p,-9,0,0)
   box(zeiger,ak,0,0,0,4,16,9)
   q.anzeige32b=(g,v)=>zeiger.position.z=90-180*g.mag/v.cap
   plus(p,d=>{
    const teile=Array.from({length:10},(_,j)=>{
     const b=group(d,-9,0,81-j*18)
     box(b,j<2?orange:mint,0,0,0,4,10,13)
     return b
    })
    f.lang=zeiger
    return (g,v)=>teile.forEach((p,i)=>p.visible=i*v.cap<g.mag*10)
   })
   break
  }
  case 'f2000':{
   schiene(f)
   wangen(q,39,-16,-221,117,30)
   const p=mit(n.klappe,'Klappenrand')
   bevel(p,ak,6,-23,0,8,7,68,3)
   bevel(q,c,43,14,-193,11,34,159,6)
   plus(q,d=>{
    const felder=Array.from({length:4},(_,i)=>{
     const z=-251+i*38,b=group(d,52,14,z)
     bevel(d,coal,49,14,z,6,20,35,3)
     barrel(b,messing,0,0,6,28)
     barrel(b,hell,0,13,7,3)
     return b
    })
    return (g,v)=>felder.forEach((p,i)=>{
     p.visible=i<v.kanalStand
    })
   })
   break
  }
  case 'neostead':{
   wangen(mit(n.pumpe,'Vorwärtsgriff'),36,-3,0,112,32)
   const p=mit(n.rohrlager,'Röhrenanzeigen'),schieber=group(p)
   const regler=seiten.map(s=>{
    bevel(p,c,s*35,43,12,12,21,133,5)
    bevel(p,coal,s*39,48,12,7,14,116,3)
    const b=group(schieber,s*41,52,0)
    box(b,s<0?mint:orange,0,0,0,8,12,9)
    return b
   })
   const stand=(g,i)=>Math.floor((g.mag+1-i)/2)
   q.anzeige32b=(g,v)=>regler.forEach((p,i)=>p.position.z=62-200*stand(g,i)/v.cap)
   plus(p,d=>{
    f.lang=schieber
    const reihen=seiten.map(s=>Array.from({length:7},(_,i)=>{
     const b=group(d,s*41,52,0)
     box(b,s<0?mint:orange,0,0,0,8,11,9)
     return b
    }))
    return (g,v)=>reihen.forEach((reihe,i)=>reihe.forEach((p,j)=>{
     p.visible=j<stand(g,i)
     p.position.z=62-100*j/(v.cap/2-1)
    }))
   })
   break
  }
 }
}
