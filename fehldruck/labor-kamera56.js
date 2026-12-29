import {clear} from './space.js'

// Nur beim Wechsel der beobachteten Figur suchen. Freie Kamerafahrt,
// manuelle Drehung und Zoom bleiben zwischen den Bildern erhalten.
export function ausrichten56(s,e,k,y){
 const mitte={x:e.x,y,z:e.z}
 // Innerhalb jeder Neigung den kleinsten nötigen Schwenk bevorzugen.
 for(const b of [k.neigung,.44,.87,1.23]){
  const d=k.abstand*Math.cos(b),h=y+k.abstand*Math.sin(b)
  if(h<.12||h>8)continue
  for(let n=0;n<=26;n++){
   const a=k.winkel+Math.ceil(n/2)*(n%2?-.24:.24)
   const x=-Math.sin(a),z=Math.cos(a)
   const ort={x:e.x+d*x,y:h,z:e.z+d*z}
   if(ort.x<4.3||ort.x>31.7||ort.z<34.3||ort.z>77.7)continue
   if(!clear(s,mitte,ort,.001))continue
   // Auch ein nur halb verdeckter Oberkörper ist schlecht zu lesen.
   if(![-.29,.29].every(r=>clear(s,{x:e.x+r*z,y,z:e.z-r*x},ort,.001)))continue
   if(s.enemies.some(q=>{
    if(q===e||q.drillAbsent||q.escaped)return false
    const dx=q.x-e.x,dz=q.z-e.z,t=dx*x+dz*z
    return t>0&&t<d+.2&&Math.abs(dx*z-dz*x)<.43&&y+(h-y)*t/d<q.y+(q.hp?1.84:.64)
   }))continue
   k.winkel=a;k.neigung=b
   return
  }
 }
}
