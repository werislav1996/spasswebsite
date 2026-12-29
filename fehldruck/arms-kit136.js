import {PI,K,coal,iron,steel,bevel,box,ring,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {details136} from './werkstatt-136.js'

// Gehäusebreite am Aufnahmepunkt, Höhe, Tiefe und Teilung der Anzeige.
const lager={
 chronos:[21,10,-59,5],gaemse:[34,11,-54,6],javelin:[114,66,-92,8],
 intervention:[32,6,-153,7],tomahawk:[19,-8,-53,1],billard:[34,19,-95,5],
 hornisse:[128,-1,-39,5],m2:[56,8,-239,8]
}
export const anker136=Object.fromEntries(Object.entries(lager).map(([id,[x,y,z]])=>[id,[-x-9,y,z]]))
export function kit136(f,{riegel}){
 const {a,q,t}=f,{id}=a,[x,y,z,n]=lager[id],l=Math.max(48,n*8+10)
 const c=f.c=t?0x263842:0x816c47,ak=f.akzent=t?0x67f4df:0xffc055
 for(const s of [-1,1]){
  const rand=s>0?(id==='hornisse'?41:id==='javelin'?67:x):x
  bevel(q,c,s*rand,y-5,z,12,32,l+18,6)
  for(const d of [-1,1])screw(q,s*(rand+6),y,z+d*(l/2+3),3.1)
  for(let i=0;i<(t?6:3);i++)box(q,t?iron:steel,s*(rand+6),y-12,z+(i-(t?2.5:1))*7,3,9,4,.33)
 }
 riegel(f,x+7,y-13,z)
 if(!t)return
 f.detailBau=(_,neu)=>{
  const p=neu(q,details136[id].options[1].label,-x-8,y+1,z)
  const rund=id==='javelin'||id==='intervention'
  if(rund){
   bevel(p,K,0,0,0,9,34,35,6)
   ring(p,iron,-5,0,0,14,2,0,PI/2)
  }else bevel(p,coal,0,0,0,9,15,l,3)
  const felder=Array.from({length:n},(_,i)=>{
   const winkel=2*PI*i/n
   const u=teil(p,'Skalenstrich '+(i+1),-5,rund?11*Math.cos(winkel):0,rund?11*Math.sin(winkel):(i-(n-1)/2)*8)
   if(rund)u.rotation.x=winkel
   box(u,ak,0,0,0,3,rund?5:9,n===1?32:rund?4:5)
   return u
  })
  return (g,v)=>{
   const w=v.waffe
   for(let j=0;j<n;j++){
    const o=felder[j]
    switch(id){
    case 'chronos':o.visible=j<(w.marken136?.length||Math.ceil(n*g.mag/v.cap));break
    case 'gaemse':o.visible=!w.seil136||j<=Math.floor((v.t-w.seil136.start)*9)%n;break
    case 'javelin':o.visible=w.sucher136?j<n*w.sucher136.fortschritt:g.mag>0;break
    case 'tomahawk':o.visible=g.beil136!==false;break
    case 'intervention':o.scale.x=1+Number(j===Math.round((w.null136||0)*.03));break
    case 'billard':o.visible=w.direkt136?j===2:true;break
    case 'hornisse':o.visible=v.drohne136?j<n*Math.max(0,1-v.drohne136.zeit/(v.drohne136.limit||18)):!!g.mag;break
    default:o.visible=j<n*g.mag/v.cap
    }
   }
  }
 }
}
