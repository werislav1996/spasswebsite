import {angle,clamp} from './space.js'
import {trefferImpuls} from './trefferklang.js'

// Die Figur bekommt ihre Richtung von der KI. Nur der Schultergürtel
// folgt verzögert. Weder diese Bewegung noch der Blick lenken die KI.
const turns=new WeakMap()
export function nachlauf(delta,dt){
 return clamp(delta*Math.exp(-dt/.092),-.38,.38)
}
export function followTurn(e,t){
 let q=turns.get(e)
 if(!q||t<q.time||t-q.time>.25||Math.abs(angle(e.yaw-q.yaw))>1.32){
  turns.set(e,{time:t,yaw:e.yaw})
  return 0
 }
 const dt=t-q.time
 if(dt<=0)return clamp(angle(e.yaw-q.yaw),-.38,.38)
 const lag=nachlauf(angle(e.yaw-q.yaw),dt)
 q.yaw=e.yaw-lag;q.time=t
 return lag
}

export function stance(e,t,turn){
 const seed=(e.id+1)*2.39996323
 const weight=Math.cos(seed),phase=e.phase+seed
 const breath=Math.sin(t*(2.38+.22*weight)+seed)
 const scan=Math.sin(t*(1.17+.19*weight)+seed)*.16+.054*Math.sin(t*2.14-seed)
 const alert=e.state==='combat'||e.wind
 const look=clamp((alert?.09:1)*scan-1.54*turn,-.62,.62)
 // Die Seriennummer fasst auch über mehrere Weltschritte verteilte
 // Schrotkörner zusammen. Beim Laden gilt die gespeicherte Trefferzeit.
 const event=trefferImpuls(e)
 const current=event&&event.time===e.hit
 const age=t-(current?event.start:e.hit??-8)
 const force=(e.impactWeight||0)*(current&&event.thermal ? .32 : 1)
 const hit=age<0?0:clamp(1-age/.29)*Math.sqrt(force)
 return {weight,phase,breath,look,age,force,hit}
}
