import {clear,smokeFree} from './space.js'
import {gasClear} from './wirkung.js'
import {schnitt} from './impact-pose.js'
import {deployed} from './dienst.js'

// Die Rolle bestimmt Reichweite und Blickwinkel. Sichtschutz wirkt auch
// zwischen zwei Zielmessungen und unabhängig vom Standort des Schützen.
export function wolkenfrei(s,von,nach){
 return smokeFree(s,von,nach)&&gasClear(s,von,nach)
}
export function freieSicht(s,von,nach,glas=false,wagen=null,toleranz=.03){
 return wolkenfrei(s,von,nach)&&clear(s,von,nach,toleranz,glas,wagen)
}

// Dieselben Körperkapseln wie beim Spielertreffer. So bleibt auch ein
// kauernder Kamerad geschützt, ohne die ganze Gasse zu sperren.
export function freieSchussbahn(s,e,von,nach){
 const v={x:nach.x-von.x,y:nach.y-von.y,z:nach.z-von.z}
 const d=Math.hypot(v.x,v.y,v.z)
 if(d<1e-6)return false
 v.x/=d;v.y/=d;v.z/=d
 return freieRichtung(s,e,von,v,d)
}
export function freieRichtung(s,e,von,v,d){
 for(const q of s.enemies){
  if(q===e||!q.hp||q.board||q.drillAbsent||q.onCall||q.escaped||!deployed(s,q))continue
  if(schnitt(q,s.t,von,v,d))return false
 }
 return true
}
