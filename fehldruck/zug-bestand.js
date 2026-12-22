// Der alte Postwagen endete bei z=90. Das neue Abteil ist zwei Meter
// länger, der Versatz der gelösten Kupplung bleibt dagegen ein Weltmass.
import {bahn} from './gueterzug.js'
import {stand} from './space.js'
import {floorAt} from './layout.js'
const dienstort=[
 [3,0,77],[9,0,72],[5,0,66],[3,0,58],[9,0,54],[10,5,36],[4,5,32],[8,5,28],
 [4,0,19],[7,0,12],[2,0,15],[10,0,13],[10,0,5],[2,0,6],[5,0,5],[8,0,7]
]
const bereich=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b
const abschnitte=[[0,0],[12,bahn.leitung],[27,bahn.bremse],[60,bahn.werkstatt],[82,bahn.kupplung],[90,bahn.ende]]
function laenge(z){
 const i=abschnitte.findIndex(([ende],i)=>i>0&&z<=ende)
 if(i<0)return bahn.ende+z-90
 const [a,b]=abschnitte[i-1],[c,d]=abschnitte[i]
 return b+(z-a)*(d-b)/(c-a)
}
const quer=x=>bahn.mitte+(x-6)*.324
export function alterZug(s,initial){
 if(Object.hasOwn(s,'wagenplan'))return s.wagenplan===1
 if(!s.flags||!s.p||!Array.isArray(s.enemies)||s.enemies.length!==initial.enemies.length)return false
 const ab=s.flags.wagenAb===true,dz=s.wagenWeg??0
 if(!bereich(dz,0,46)||!ab&&dz!==0)return false
 function gueltig(q,nachlauf=false){
  return q&&bereich(q.x,0,12)&&bereich(q.y,-.5,5.5)&&
   (bereich(q.z,0,ab?82:90)||ab&&nachlauf&&bereich(q.z,82+dz-.000001,90+dz+.000001))
 }
 function ort(q){
  const {x,y,z}=q
  if(z>82)return [quer(x),0,laenge(z-dz)+dz]
  if(y>=4.97&&z>=25&&z<=42)return [quer(x),bahn.dach,32+(z-26)*134/15]
  if(y>.03&&x>=3.9&&x<=8.1){
   const h=Math.min(1,y/5)
   if(z>=12&&z<=26)return [3.5,bahn.dach*h,24+8*h]
   if(z>=41&&z<=55)return [3.5,bahn.dach*h,174-8*h]
  }
  return [quer(x),0,laenge(z)]
 }
 const besetzt=[]
 function setzen(q,pos,beute=false){
  const [x,y,z]=pos
  for(let stufe=0;stufe<=40;stufe++)for(let i=0;i<(stufe?16:1);i++){
   const X=x+.14*stufe*Math.cos(i*Math.PI/8),Z=z+.14*stufe*Math.sin(i*Math.PI/8)
   if((Z>bahn.kupplung)!==(z>bahn.kupplung)||Math.abs(floorAt(X,Z,y,s)-y)>.036)continue
   if(!stand(s,X,y,Z,beute?.16:.333,beute?.39:q.hp<=0?.51:1.76))continue
   if(!beute&&q.hp>0&&besetzt.some(a=>Math.abs(a.y-y)<1.66&&Math.hypot(a.x-X,a.z-Z)<.69))continue
   const ax=X-q.x,ay=y-q.y,az=Z-q.z
   const teile=q.bodyFall?.nodes??q.bodyFall?.simple??[]
   if(!Array.isArray(teile))return false
   if(q.bodyFall?.stop){q.bodyFall.stop.x+=ax;q.bodyFall.stop.z+=az}
   for(const b of [...teile,q.motion?.kind==='dive'?q.motion:null]){
    if(!b)continue
    if(![b.x,b.y,b.z].every(Number.isFinite))return false
    b.x+=ax;b.y+=ay;b.z+=az
   }
   Object.assign(q,{x:X,y,z:Z})
   if(!beute&&q.hp>0)besetzt.push(q)
   return true
  }
  return false
 }
 if(!gueltig(s.p)||s.p.y<0||!setzen(s.p,ort(s.p)))return false
 for(const [i,e] of s.enemies.entries()){
  const neu=initial.enemies[i],alt=dienstort[neu.slot]
  if(!e?.home||!['x','y','z'].every((k,j)=>e.home[k]===alt[j])||!gueltig(e,e.hp===0&&!e.ko&&e.state==='dead'))return false
  if(!Array.isArray(e.route)||e.route.length>256||!e.route.every(q=>gueltig(q)))return false
  const nahe= Math.hypot(e.x-e.home.x,e.y-e.home.y,e.z-e.home.z)<.7
  const ziel=nahe?[neu.home.x,neu.home.y,neu.home.z]:ort(e)
  if(!setzen(e,ziel))return false
  for(const q of [e.drop,e.sideDrop,e.stain,...Object.values(e.parts||{})])if(q&&(!gueltig(q,true)||!setzen(q,ort(q),true)))return false
  e.home={...neu.home};e.route=[];e.think=0
  for(const k of ['goal','aim','support','cover','flank','watch','dragFrom','tableHit']){
   const q=e[k]
   if(!q||q===true||!bereich(q.x,-5,117)||!bereich(q.y,-2,24)||!bereich(q.z,-5,95))continue
   const [x,y,z]=ort(q)
   Object.assign(q,{x,y:q.y>4.97?q.y-5+bahn.dach:q.y,z})
  }
 }
 s.wagenplan=1
 return true
}
