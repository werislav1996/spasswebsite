// Nur die Überlebenskarte nutzt diese Sensorbahnen.
import {blick87} from './werkhof-flug87.js'
import {angle,clamp,dist,face,vec,wall} from './space.js'
import {drohnenOrt} from './swiss-adlerauge-drohnen.js'
import {zeitleiste} from './swiss-orbit.js'
import {randX,randZ,kanalZ} from './werkhof-plan.js'

// Auf der grösseren Karte schneidet die östliche Achse andernfalls
// das Dach des Stegs vor dem ersten Ziel.
const versatz=[{x:-randX/2+24,y:0,z:44},{x:randX/2-66,y:20,z:56}]
export function sensor(wahl,t){
 const b=drohnenOrt(wahl,t),d=versatz[wahl]
 return {x:b.x+d.x,y:b.y+d.y,z:b.z+d.z,id:b.id}
}
const umlauf=zeitleiste({trupp:true}).dauer
// Geschlossener Kurs um den ganzen Hof, auch am Übergang zwischen zwei
// Runden. Im Süden muss der Blick über den 32 m hohen Häusern bleiben,
// auch wenn das Fadenkreuz die äussere Kante des Kanals erreicht.
export function orbit(t){
 const u=t*2*Math.PI/umlauf
 return {x:Math.sin(u)*(randX+86),y:340-20*Math.cos(u),z:Math.cos(u)*(kanalZ+40)}
}
const winkel=(b,p)=>({yaw:face(b,p),pitch:Math.atan2(p.y-b.y,dist(b,p))})
export function blick(h){
 const a=h.luft
 if(!a)return null
 if(a.fach)return blick87(a)
 if(a.art==='ac')return {...a.optik,...winkel(a.optik,a),roll:0,fov:a.bildwinkel,far:630}
 const q=a.flug,optik={fov:a.zoom?16:48,far:480,roll:0}
 if(q)return {...q.ort,yaw:q.yaw,pitch:q.pitch,id:'sinkflug',...optik}
 return {...sensor(a.wahl,h.zeit),yaw:a.yaw,pitch:a.pitch,...optik}
}
export function ausrichten(a,t){
 Object.assign(a,winkel(sensor(a.wahl,t),{x:0,y:1,z:-10}))
}
export function bordSchwenk(s,a,i){
 const b=a.optik
 if(i.dx||i.dy){
  const {yaw,pitch}=winkel(b,a)
  const k=Math.tan(a.bildwinkel*Math.PI/360)/Math.tan(53*Math.PI/360)
  const v=vec(yaw+(i.dx||0)*k,clamp(pitch+(i.dy||0)*k,-1.49,-.11))
  const p=wall(s,b,v,-b.y/v.y).at
  a.x=clamp(p.x,-randX,randX);a.y=p.y;a.z=clamp(p.z,-randZ,kanalZ+3)
 }
 // Der gehaltene Punkt bleibt im Raum stehen. Ein fahrendes Ziel läuft
 // aus der Markierung, und eine neue Deckung blockiert den Schuss.
 a.optik=orbit(s.hof.zeit)
}
export function schwenken(a,i){
 const q=a.flug
 a.zoom=!!i.aim
 if(q&&q.ende!==null)return
 const faktor=a.zoom?.29:.79
 // Die Sollrichtung im Flug ist vom Blick des Sensors getrennt. B kann
 // dadurch zur ursprünglichen Übersicht zurückkehren.
 if(q){
  q.sollYaw=angle(q.kurs+clamp(angle(q.sollYaw+(i.dx||0)*faktor-q.kurs),-1.12,1.12))
  q.sollPitch=clamp(q.sollPitch+(i.dy||0)*faktor,-1.56,-.07)
 }else{
  a.yaw=angle(a.yaw+(i.dx||0)*faktor)
  a.pitch=clamp(a.pitch+(i.dy||0)*faktor,-1.56,.17)
 }
}
export function lenken(q,dt){
 const folge=1-Math.exp(-18*dt),schritt=dt*1.32
 const drehen=winkel=>clamp(winkel*folge,-schritt,schritt)
 q.yaw=angle(q.yaw+drehen(angle(q.sollYaw-q.yaw)))
 q.pitch+=drehen(q.sollPitch-q.pitch)
 q.v=vec(q.yaw,q.pitch)
}
