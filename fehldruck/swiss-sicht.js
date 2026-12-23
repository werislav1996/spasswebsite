import {eigeneFahrt} from './swiss-fuhrpark.js'

export const kartenweite=n=>[3,6,9,10,11].includes(n)?2400:480

// Nur die Weltkamera. Waffenansicht, Zielstrahl und Benutzer-FOV bleiben
// unabhängig. Bei jedem Ausstieg gilt sofort wieder die Weite der Karte.
export function sichtbereich(camera,s,blick){
 camera.far=blick?.far??(s.sw?kartenweite(s.sw.n):196)
 camera.near=.048
 if(!blick)return
 const v=eigeneFahrt(s)
 // Ohne Fahrzeug liefert ausschliesslich die gestartete Drohne eine Pose.
 if(!v){camera.near=.65;return}
 // Bei Ein- und Ausstieg passiert das Auge sehr nahe Türrahmen.
 if(v.state==='ein'||v.state==='aus')return
 // Die ersten Geschosse sind beim Abfeuern bereits vor einem Meter sichtbar.
 if(v.kind==='ac')camera.near=.65
 // Sitzwechsel bleiben auf dem engeren Bereich der Kabine. Der freie
 // Bugblick beginnt erst nach dem vollständig zurückgelegten Weg.
 else if(v.pave)camera.near=v.pave.station==='bug'?.3:.16
}
