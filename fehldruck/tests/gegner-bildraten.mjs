// Die Referenz läuft zuerst. Auch bei mehr als 120 Bildern pro Sekunde
// verarbeitet main.js nur ganze Spielschritte aus der aufgelaufenen Zeit.
export const bildraten=[120,15,20,24,30,45,50,60,75,90,100,144,165,240]
export function bilder(hz,dt,dauer,takt){
 let lag=0,n=0,leer=0
 for(let bild=0;bild<hz*dauer;bild++){
  lag=Math.min(.1,lag+1/hz)
  if(lag<dt-1e-8)leer++
  while(lag>=dt-1e-8){
   if(takt(n++)===false)return {n,leer}
   lag-=dt
  }
 }
 return {n,leer}
}
