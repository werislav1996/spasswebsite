// Gemeinsames Spielprofil für Steinadler, Hornisse und Doppelschlag.
export const tempo=27,fall=14,weg=91,flugzeit=4
export function boegen(d,dy){
 const v2=tempo*tempo,rest=v2*v2-fall*(fall*d*d+2*dy*v2)
 if(d<=0||rest<0)return null
 const wurzel=Math.sqrt(rest)
 return {hoch:Math.atan2(v2+wurzel,fall*d),flach:Math.atan2(v2-wurzel,fall*d)}
}
export function wurf(pitch,hoch,hoehe=0){
 // Am Scheitel der Reichweite auslaufen, damit höheres Zielen den
 // Flachwurf nicht wieder verkürzt. Der Hochwurf behält das Bodenziel.
 const h=Math.max(0,hoehe)
 const grenze=Math.atan2(tempo,Math.sqrt(tempo*tempo+2*fall*h))
 const flach=Math.max(-.86,Math.min(grenze,.24+Math.min(pitch,0)+.78*Math.max(0,pitch)))
 if(!hoch)return flach
 const vy=tempo*Math.sin(flach),t=(vy+Math.sqrt(vy*vy+2*fall*h))/fall
 const d=tempo*Math.cos(flach)*t
 // Keine senkrechten Rückwürfe beim Blick auf die eigenen Füsse.
 return Math.min(1.49,boegen(d,-h)?.hoch??(d>0?grenze:1.49))
}
