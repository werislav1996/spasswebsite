import {profilFeld} from './swiss-roehren.js'

// Die Strecke ist in Metern parametrisiert. Seitliche Abstände sind
// rechts positiv. Am Sehnenübergang treffen sich beide Randlinien auf
// der Winkelhalbierenden. Auch die äussere Markierung bleibt geschlossen.
export function achse(k,weg,von,bis){
 const start=von?weg.findIndex(p=>p.name===von):0,ende=bis?weg.findIndex(p=>p.name===bis):weg.length-1
 if(start<0||ende<=start)throw Error('Fehlendes Strassenstück '+von+' / '+bis)
 const seg=[],ortsnamen={}
 let L=0
 for(let i=start;i<ende;i++){
  const a=weg[i],b=weg[i+1],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,d=Math.hypot(x,z)
  if(a.name)ortsnamen[a.name]=L
  seg.push({a,b,x,y,z,L:d,X:x/d,Z:z/d,t:L,winkel:-Math.atan2(z,x)})
  L+=d
 }
 ortsnamen[weg[ende].name]=L
 for(let j=0;j<seg.length;j++){
  const q=seg[j]
  q.links=Math.tan((q.winkel-(seg[j-1]||q).winkel)/2)
  q.rechts=Math.tan(((seg[j+1]||q).winkel-q.winkel)/2)
 }
 function bei(t){
  let l=0,r=seg.length
  while(r>l+1){const m=(l+r)>>1;if(seg[m].t<=t)l=m;else r=m}
  return seg[l]
 }
 const ort=(t,r=0,h=0)=>{
  const q=bei(t),u=(t-q.t)/q.L,d=t-q.t+r*(u*q.rechts-(1-u)*q.links)
  return [q.a.x+q.X*d-q.Z*r,q.a.y+u*q.y+h,q.a.z+q.Z*d+q.X*r]
 }
 function platz(t,r){
  const [x,y,z]=ort(t,r),{X,Z,winkel}=bei(t)
  const position=(u,h,v)=>[x+X*u-Z*v,y+h,z+Z*u+X*v]
  const B=(u,h,v,l,H,d,c,stil=0,rot=0)=>k.box(...position(u,h,v),l,H,d,c,stil,rot,winkel)
  return {ort:position,B,winkel}
 }
 function B(t,r,h,l,w,d,c,stil=0){k.box(...ort(t,r,h),l,w,d,c,stil,0,bei(t).winkel)}
 function teile(t,l,fn){
  const start=t-l/2,ende=t+l/2
  for(const q of seg){
   const i=q===seg[0]?start:Math.max(start,q.t),j=q===seg.at(-1)?ende:Math.min(ende,q.t+q.L)
   if(j-i>.001)fn(i,j)
  }
 }
 function band(t,r,h,l,w,d,c,stil=0){
  teile(t,l,(i,j)=>{
   const [x,y,z]=ort(i,r,h),[u,v,f]=ort(j,r,h),D=Math.hypot(u-x,f-z)
   const winkel=-Math.atan2(f-z,u-x),pitch=Math.atan2(v-y,D)
   k.box((x+u)/2,(y+v)/2,(z+f)/2,Math.hypot(D,v-y)+.015,w,d,c,stil,0,winkel,pitch)
  })
 }
 // Die Funktion wird beim Kartenbau aufgerufen. Die Hülle dient als
 // tatsächlicher Körper für Fahrzeug, Personen und Geschosse.
 function sperre(m,id,t,r,h,l,H,d,mat='concrete',geneigt=false){
  const [x,y,z]=ort(t,r,h),q=bei(t)
  const b=profilFeld({...q,a:{x,y,z},y:geneigt?q.y:0},0,0,0,d,l,H,'sbau')
  Object.assign(b,{id,bau:true,modell:true,mat})
  m.solids.push(b)
  return b
 }
 function strich(t,r,T,U,breite,c=0xf8f7ed,h=.033){k.wire(...ort(t,r,h),...ort(T,U,h),breite,c,'beam')}
 const text=(wort,t,r,h,w,v,f,b)=>k.sign(wort,...ort(t,r,h),w,v,bei(t).winkel-Math.PI/2,f,b)
 return {L,seg,ort,P:ort,bei,km:name=>ortsnamen[name],platz,band,B,sperre,strich,text}
}
