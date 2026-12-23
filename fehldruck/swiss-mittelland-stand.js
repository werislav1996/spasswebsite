// Nur für die alte Mittelland-Geometrie. Vor der Umsetzung werden die
// bisherigen Besatzungen, Fahrzeuge und Sitzkoordinaten vollständig geprüft.
import {achse,fahrzeugMasse} from './swiss-fuhrpark.js'
import {geleitLaden} from './swiss-konvoi.js'
import {dachEinbau} from './swiss-dachstation.js'
import {face,dist,stand} from './space.js'

export function alteStationen(sw){
 if(sw.n!==3)return sw.strasse===undefined
 if(sw.strasse!==undefined)return sw.strasse===2
 if(sw.konvoi.some(w=>w.geleit!==undefined)||sw.ride.flug.length||sw.ride.beschuss?.length)return false
 for(const v of sw.ride.flotte){
  if(v.dach!==undefined||!Number.isFinite(v.turret)||Math.abs(v.turret)>7||
     !Number.isFinite(v.pitch)||Math.abs(v.pitch)>1.6)return false
  dachEinbau(v)
 }
 return true
}
export function neueStrasse(s,m){
 const sw=s.sw
 geleitLaden(s,m)
 // Die beiden Parkflächen und der gesamte Fussweg haben ihre Lage behalten.
 // Auf der Strasse zum nächsten freien Anschlusspunkt desselben Astes gehen.
 for(const v of sw.ride.flotte){
  if(!v.km||sw.passed[v.id]||dist(v,m.routes[v.id][0])<12)continue
  const alt=v.id==='car1'?'ufer':'obst'
  const kandidaten=[]
  for(const route of [m.routes[v.id],m.routes[alt]])for(let j=0;j+1<route.length;j++){
   const p=route[j]
   if(p.name)kandidaten.push({x:p.x,y:p.y,z:p.z,yaw:face(p,route[j+1]),d:dist(v,p)})
  }
  const {h,w,d}=fahrzeugMasse(v.kind)
  const frei=kandidaten.sort((a,b)=>a.d-b.d).find(p=>[-1,0,1].every(r=>{
   const q=achse(p,0,r*(d-w)*.5)
   return stand(s,q.x,q.y,q.z,w*.51,h,b=>b.fahrzeug===v.id)
  }))
  if(!frei)return false
  const {x,y,z,yaw}=frei,nahe=dist(s.p,v)<5
  Object.assign(v,{x,y,z,yaw,turret:yaw,speed:0,steer:0,look:false,bremse:false,door:0})
  if(v.id===sw.seat){
   sw.belegt=v.id;v.state='fahrt'
   Object.assign(s.p,achse(v,-.46,-.88),{pitch:-.055})
  }else if(nahe){
   const frei=[-1,1].map(sign=>achse(v,sign*(w/2+.84),0)).find(p=>stand(s,p.x,p.y,p.z,.33,1.76))
   if(!frei)return false
   Object.assign(s.p,frei,{yaw:face(frei,v)})
  }
 }
 sw.strasse=2
 return true
}
// Bei laufender Salve bleibt der vorige Stand gültig, bis das Gefecht
// die nächste Lücke erreicht. Dasselbe gilt für einen laufenden Sitzwechsel.
export function fahrpause(s){
 if(s.sw?.n!==3)return true
 const sw=s.sw
 return !sw.ride.beschuss?.length&&!sw.konvoi.some(w=>w.zielt||w.salven&&s.t-w.ausgeloest<.85)&&
  sw.ride.flotte.every(v=>v.state!=='ein'&&v.state!=='aus'&&(!v.dach||v.id!==sw.seat||v.hp>0))
}
