// Testfahrer über die normalen Analogachsen. Keine Positions- oder Statuskorrekturen.
// Kurven werden von der aktuellen Fahrspur aus angeschnitten. Bremsen vor dem
// Haltepunkt sowie ein blockierter Seitenwechsel gehen durch die Fahrzeugphysik.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {angle,clamp,dist,face,clear,eyes} from '../space.js'
import {eigeneFahrt} from '../swiss-fuhrpark.js'
import {fahrtZiel,pruefeFahrt} from '../swiss-fahrt.js'

function peilung(a,b,p){
 const x=b.x-a.x,z=b.z-a.z,L=Math.hypot(x,z)
 return {x:x/L,z:z/L,L,vor:((p.x-a.x)*x+(p.z-a.z)*z)/L}
}
const log=(...werte)=>{if(process.env.FAHRT)console.log(...werte)}
const ort=p=>[p.x,p.y,p.z].map(x=>+x.toFixed(2))
export function steuern(s,map,tick,alt=false){
 const v=eigeneFahrt(s),tank=v.kind==='tank',id=v.id
 const name=alt?({car1:'ufer',car2:'obst',tank:'ostring'})[id]:id
 const route=map.routes[name]||map.routes[id]
 assert(route?.length>1,'Fahrbahn '+name)
 let n=1,stop=0,stau=0,vor=v.km,sicht=null
 for(let j=0;j<420*120&&s.mode==='play'&&s.sw.seat;j++){
  if(v.state!=='fahrt'){tick({});continue}
  let q=peilung(route[n-1],route[n],v)
  if(q.vor>q.L-1.5&&n+1<route.length){
   n++;q=peilung(route[n-1],route[n],v)
   log('→',route[n].name,ort(v),v.speed.toFixed(1),v.hp)
  }
  const last=n===route.length-1,rest=q.L-q.vor
  const seitlich=tank?2.7:last&&id==='car2'?4.35:0,bremse=tank?8:12
  let voraus=Math.max(6,(tank?7:10)+Math.abs(v.speed)*.37)
  let a=route[n-1],h=q.vor+voraus
  if(h>q.L&&!last){
   a=route[n];h-=q.L;q=peilung(a,route[n+1],v)
  }
  const ziel={x:a.x+q.x*h-q.z*seitlich,z:a.z+q.z*h+q.x*seitlich}
  const winkel=angle(face(v,ziel)-v.yaw)
  const max=tank?13.4:35
  const soll=Math.min(tank?11.5:29.4,last?Math.sqrt(Math.max(0,2*bremse*(rest-1))):Infinity)
  const i={x:clamp(winkel*(tank?2.86:2.42),-1,1),z:soll/max}
  if(soll<v.speed-.5)i.z=-1
  if(soll<.72&&last){i.z=0;i.jump=true}
  if(tank){
   if(j%12===0||!sicht?.hp){
    sicht=null;let best=105
    for(const e of s.sw.konvoi){
     const d=dist(e,v)
     if(e.hp<=0||e.escaped||d>best||!clear(s,eyes(s.p),{...e,y:e.y+2.68},.5))continue
     best=d;sicht=e
    }
   }
   const punkt=sicht||ziel
   i.dx=angle(face(v,punkt)-s.p.yaw)
   i.dy=(sicht?Math.atan2(sicht.y+.88-eyes(s.p).y,dist(v,sicht)):0)-s.p.pitch
   if(sicht&&Math.abs(angle(face(v,sicht)-v.turret))<.036)i.fire=true
  }
  if(last&&rest<(tank?6:2)&&Math.abs(v.speed)<1.05&&fahrtZiel(s,map)){
   i.use=true;stop++
  }
  tick(i)
  if(v.km-vor>.32){vor=v.km;stau=0}
  if(++stau>300||stop>7){
   const um=s.sw.konvoi.filter(k=>dist(k,v)<20).map(k=>[k.id,...ort(k),k.zustand])
   throw Error('Fahrt stockt '+id+' → '+route[n].name+' '+ort(v)+' h='+v.yaw.toFixed(3)+' '+JSON.stringify(um))
  }
 }
 log('Halt',id,ort(v),ort(s.p),v.km.toFixed(2),s.t.toFixed(2),s.mode)
 assert(s.sw.passed[id]&&!s.sw.seat,'Aussteigen '+id+' '+s.mode+' '+ort(v))
 assert(pruefeFahrt(s,map),'Fahrzeugzustand am Ziel')
}
if(process.argv[1]?.endsWith('swiss-fahrer.mjs')){
 for(const alt of [false,true]){
  const s=newGame(false,'swiss03'),m=karte(s.op)
  steuern(s,m,i=>step(s,i,1/120),alt)
  console.log(alt?'Uferstrasse':'Tunnel',s.sw.ride.flotte[0].km.toFixed(1)+' m',s.t.toFixed(2)+' s',s.mode)
 }
}
