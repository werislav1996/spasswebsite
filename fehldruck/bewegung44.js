import {clamp} from './space.js'

// Die Handkamera übergibt den Haken nach den ersten 49 cm an die Welt.
// Beim Abbrechen bleibt nur der bereits zurückgelegte Weg übrig.
export function hakenweg(zeit,ein,leer,auszug=1){
 if(ein)return auszug*(1-clamp(zeit/.14))
 if(leer&&zeit>.12)return 1-clamp((zeit-.12)/.27)
 return clamp((zeit-.02)/.065)
}

// Der letzte Strich liegt eine Rastung vor der Grundstellung.
export const teilung200=7
export const hoehenwinkel=distanz=>2*Math.PI/teilung200*Math.round(clamp((distanz||0)/188)*(teilung200-1))
export const startzeitFPV=.25
