// Separates Bedienelement für Tastatur, Maus und Touch. Die Kabine
// fährt im vorhandenen Schacht, die Tür auf der Gegenseite bleibt zu.
import {westPunkt,westKoordinaten,westSohle,westDeck} from './puwest.js'

const blick=Math.PI/2+Math.asin(.024)
const mix=(a,b,t)=>t>=1?b:a+(b-a)*t
const smooth=t=>t<1e-8?0:t>1-1e-8?1:t*t*(3-2*t)
export function amLift(p){
 if(p.air||p.x< -327||p.x> -323)return false
 const [u,d]=westKoordinaten(p.x,p.z)
 return u>.26&&u<2.93&&Math.abs(d-16.17)<1.26
}
export function liftFahrt(start,t){
 const y=start.unten?westSohle:westDeck,ziel=start.unten?westDeck:westSohle
 const [x,z]=westPunkt(4.537,16.17),[u,v]=westPunkt(1.735,16.17)
 const ein=smooth((t-.42)/1.15),aus=smooth((t-4.74)/1.24)
 const fahrt=smooth((t-2.04)/2.27)
 const offen=smooth(t/.42)-smooth((t-1.57)/.47)
 const ankunft=smooth((t-4.31)/.43)-smooth((t-5.98)/.43)
 const d=Math.atan2(Math.sin(blick-start.yaw),Math.cos(blick-start.yaw))
 return {
   x:mix(mix(start.x,x,ein),u,aus),z:mix(mix(start.z,z,ein),v,aus),
   yaw:start.yaw+d*smooth(t/.64)+Math.PI*smooth((t-1.72)/1.56),
   pitch:mix(start.pitch,-.08,smooth(t/.68)),y:mix(y,ziel,fahrt),
   low:start.unten?offen:ankunft,high:start.unten?ankunft:offen,
   unten:t>=4.31?!start.unten:!!start.unten,fertig:t>=6.41
 }
}
