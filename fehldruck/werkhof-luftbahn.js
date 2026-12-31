// Geschlossener Orbit, Schwenk und Optik beider Fernstationen.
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
const abstand88=a=>a.art==='ac'?49:a.art==='littlebird'?12:a.art==='predator'?18:22
const achse88=(a,t)=>vec(flugkurs88(a,t)+(a.schau88??.82),-(a.neigung88??(a.art==='ac'?.83:.43)))
// Das Hindernis begrenzt den Kameraarm sofort. Wenn die Sicht wieder
// frei ist, fährt er weich aus und behält den gewählten Blickwinkel.
export function kameraabstand88(s,dt){
 const h=s.hof,a=h.luft,b=a.optik,d=abstand88(a)
 let frei=d
 if(s.luftraum||b.y<=48){
  const v=achse88(a,h.zeit),r={x:-v.x,y:-v.y,z:-v.z}
  const weite=s.luftraum?s.luftraum.strahl(b,r,d+.6):wall(s,b,r,d+.6).d
  frei=Math.max(1,weite-.6)
 }
 const alt=a.abstand88??d
 a.abstand88=Math.min(frei,alt+(d-alt)*(1-Math.exp(-4*dt)))
}
export function blick(h){
 const a=h.luft
 if(!a)return null
 if(a.aussen88){
  const b=a.optik,d=a.abstand88??abstand88(a),v=achse88(a,h.zeit)
  const p={x:b.x-v.x*d,y:b.y-v.y*d,z:b.z-v.z*d}
  return {...p,...winkel(p,b),fov:52,roll:0,far:700}
 }
 return sensorblick88(h)
}
export function flugkurs88(a,t){
 if(a.art==='ac')return face(orbit(t),orbit(t+.03))
 if(a.art==='predator')return face(sensor(a.wahl,t),sensor(a.wahl,t+.03))
 return a.kurs
}
export function sensorblick88(h){
 const a=h.luft
 if(a.fach)return blick87(a)
 if(a.art==='ac')return {...a.optik,...winkel(a.optik,a),roll:0,fov:a.bildwinkel,far:630}
 const q=a.flug,nah=q?16:(a.fernoptik?.winkel??16)
 const optik={fov:a.zoom?nah:48,far:480,roll:0}
 if(q){
  if(q.ende!=null){
   // Beim Einschlag bleibt die Kamera hinter der Spitze. Dadurch liegt
   // die Wand vor dem Sensor und die Wiederholung zeigt die Druckfront.
   const r=4+clamp((h.zeit-q.ende)*2)*12
   return {x:q.ort.x-q.v.x*r,y:q.ort.y-q.v.y*r,z:q.ort.z-q.v.z*r,
    yaw:q.yaw,pitch:q.pitch,id:'sinkflug',...optik,fov:67}
  }
  return {...q.ort,yaw:q.yaw,pitch:q.pitch,id:'sinkflug',...optik}
 }
 return {...(a.origin?a.optik:sensor(a.wahl,h.zeit)),yaw:a.yaw,pitch:a.pitch,...optik}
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
  if(s.luftraum)s.luftraum.markieren(a,v,1250)
  else{
   const p=wall(s,b,v,-b.y/v.y).at
   a.x=clamp(p.x,-randX,randX);a.y=p.y;a.z=clamp(p.z,-randZ,kanalZ+3)
  }
 }
 // Der gehaltene Punkt bleibt im Raum stehen. Ein fahrendes Ziel läuft
 // aus der Markierung, und eine neue Deckung blockiert den Schuss.
 const p=orbit(s.hof.zeit)
 if(a.origin)a.optik.copy(a.origin).add(p)
 else a.optik=p
}
export function schwenken(a,i){
 const q=a.flug
 a.zoom=!!i.aim
 if(q&&q.ende!==null)return
 // Der Beobachtungssensor und die Flugkamera haben getrennte Linsen.
 const nah=!q&&a.fernoptik ? 0.79/a.fernoptik.faktor : 0.29
 const faktor=a.zoom ? nah : 0.79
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
