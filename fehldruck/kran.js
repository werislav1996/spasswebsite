// Höhe ist die Unterkante. Geometrie, Treffer und Bild verwenden dieselbe Uhr.
export const FREI=.22, FALLHOEHE=9, GRAVITATION=9.81
export const KONTAKT=FREI+Math.sqrt(2*FALLHOEHE/GRAVITATION), ENDE=2.3
export function fracht(s,n){
 const t=Math.max(0,(s.kranZeit??0)-FREI)
 const y=s.flags?.crane||s.hoist===1?0:Math.max(0,FALLHOEHE-.5*GRAVITATION*t*t)
 return {x:s.rules?.includes('friedlich')?42:48,y,z:n?75.3:72.1,w:3.5,h:2.4,d:3}
}
