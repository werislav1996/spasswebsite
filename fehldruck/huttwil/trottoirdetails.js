// Die AV liefert die Kante, nicht das Fugenbild oder die Leitungsdeckel.
// Alle Einlagen liegen im bestehenden Belag und folgen dessen Dreiecken.
import {onBay} from './bays.js'

// Mehrere Trottoirpolygone biegen weit in die Seitenstrassen ein. Die
// Platten der Ladenzeilen enden an den Abzweigungen. Die Schnitte liegen
// genau auf den Meterrasterlinien, an denen tile() den Belag unterteilt.
export function ladenzeile(poly){
 const x=poly.reduce((s,p)=>s+p[0],0)/poly.length
 const z=poly.reduce((s,p)=>s+p[1],0)/poly.length
 if(x< -242)return x> -390&&z> -226&&z< -189
 if(x<118)return z>(x< -213?-204:-200)&&z< -172
 return x<274&&z> -200&&z< -121
}

const green=new Set(['garden','grove','field','forest','crop'])

// Schmale Stellplatten an den Beeten. An der Strassenseite bekommen
// abgesenkte Zugänge zwei versetzte Reihen heller Pflastersteine.
export function details(out,part,base,cover,tile,a,b,front){
 if(!cover)return
 const len=a.distanceTo(b)
 if(len<.44)return
 const {level,lots}=part,dx=(b.x-a.x)/len,dz=(b.y-a.y)/len
 const pos=(s,d)=>[a.x+dx*s+dz*d,a.y+dz*s-dx*d]
 const panel=(target,l,r,near,far,dy)=>{
   tile([pos(l,near),pos(r,near),pos(r,far),pos(l,far)],target,(x,z)=>level(x,z)+dy)
 }
 const free=(s,d)=>{
   const [x,z]=pos(s,d)
   return cover(x,z)==='walk'&&!onBay(lots,x,z)
 }
 const n=Math.ceil(len),w=len/n
 for(let i=0;i<n;i++){
   const l=i*w,r=l+w,m=l+w*.5
   const [x,z]=pos(m,.08),rise=level(x,z)-base(x,z)
   if(!front){
     if(rise<.065||!green.has(cover(...pos(m,-.19)))||!free(m,.12))continue
     // An der ersten und letzten Platte kann der nächste Rand bereits
     // nach innen laufen. Bis zur ersten freien Fuge zurückspringen.
     if(i===0&&!free(l+.008,.105)||i===n-1&&!free(r-.008,.105))continue
     panel(out.gutter,l+.008,r-.008,.002,.105,.005)
   }else if(rise<.027&&cover(...pos(m,-.28))==='road'&&free(l,.39)&&free(r,.39)&&free(m,.39)){
     const count=Math.round(w/.229),width=w/count
     for(let j=0;j<=count;j++){
       const s=l+j*width
       if(j<count)panel(out.gutter,s+.007,s+width-.007,.115,.23,.005)
       panel(out.gutter,Math.max(l,s-width/2)+.007,Math.min(r,s+width/2)-.007,.244,.359,.005)
     }
   }
 }
 if(!front||len<13)return

 // Schacht und Schieber seitlich der Gehlinie, nicht in Einfahrten,
 // Parkbuchten oder auf abgesenkten Randsteinen. Lage und Typ bleiben
 // auch beim erneuten Laden eines Trottoirabschnitts unverändert.
 const count=Math.ceil((len-12)/46)
 for(let i=0;i<count;i++){
   const seed=Math.abs(Math.round(a.x*137+b.y*233)+i*31)
   const s=len*(i+.34+.02*(seed%17))/count,d=.63+.02*(seed%11)
   let ok=true
   for(const u of [-.4,0,.4])for(const v of [-.36,0,.36]){
     const [x,z]=pos(s+u,d+v)
     if(!free(s+u,d+v)||level(x,z)-base(x,z)<.078)ok=false
   }
   if(!ok)continue
   if(seed%3===0){
     panel(out.drain,s-.354,s+.354,d-.233,d+.233,.004)
     panel(out.side,s-.32,s+.32,d-.201,d+.201,.007)
     for(let j=-4;j<=4;j++){
       const t=s+j*.065
       panel(out.drain,t-.01,t+.01,d-.165,d+.165,.01)
     }
     panel(out.side,s-.31,s+.31,d-.014,d+.014,.013)
   }else{
     const radius=seed%4===1?.157:.282
     const disc=(target,r,dy)=>{
       const ring=[]
       for(let j=0;j<18;j++){
         const t=j*Math.PI/9
         ring.push(pos(s+Math.cos(t)*r,d+Math.sin(t)*r))
       }
       tile(ring,target,(x,z)=>level(x,z)+dy)
     }
     disc(out.drain,radius,.004)
     disc(out.side,radius*.84,.007)
     for(let j=-2;j<=2;j++){
       const u=j*radius*.28,v=radius*Math.sqrt(.44-(u/radius)**2)
       panel(out.drain,s-v,s+v,d+u-.009,d+u+.009,.01)
     }
   }
 }
}
