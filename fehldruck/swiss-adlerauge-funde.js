// Die Fundkennung hängt nicht von Reihenfolge, Ausrüstung oder Stufe ab.
import {makeGun} from './weapons.js'
import {initialAmmo} from './munition.js'
import {leitstandId} from './swiss-adlerauge-karte.js'
export {leitstandId}

// Nur die bestätigte Startwahl bestückt den Koffer. Beim Laden oder beim
// Zurücktauschen bleiben das konkrete Exemplar und seine Restmunition liegen.
export function leitstandBestuecken(s){
 if(s.startGuns.includes('m82'))delete s.items[leitstandId]
 else if(!Object.hasOwn(s.items,leitstandId)){
  const g=makeGun('m82')
  initialAmmo(g,'normal',true)
  s.items[leitstandId]=g
 }
}

export const notOrt=Object.freeze({x:3.95,y:36.31,z:2.55})
export function adlerFunde(m){
 const liste=[]
 function fach(raum,typ,art,x,z,y,extra={}){
  const id=m.id+'/'+raum+'/'+(extra.fach||typ)
  liste.push(Object.freeze({id,raum,typ,art,x,z,y,phase:m.nodes[raum].phase,rang:0,...extra}))
 }
 for(const [raum,x,z,y] of [['Verteilervorplatz',-52,89.3,10],['Leitstand',-3.8,1.6,36]]){
  fach(raum,'hp','set',x,z-.71,y)
  fach(raum,'armor','ersatz',x,z+.71,y)
  fach(raum,'ammo','gross',x,z,y)
 }
 fach('Werkzeugausgabe','hp','verband',-70.1,89,10)
 fach('Wartungsraum','armor','platte',-29.6,38.9,26)
 fach('Pumpenraum','ammo','klein',-20,62,18)
 fach('Waschraum','hp','verband',-8.2,14.4,36)
 fach('Leitstand','ammo','mittel',-1,2.95,36,{fach:'M82 West',m82:8})
 fach('Leitstand','ammo','mittel',-1,.85,36,{fach:'M82 Mitte',m82:8})
 fach('Oststeg','ammo','mittel',16.2,1.65,36,{fach:'M82 Ost',m82:5})
 return liste
}
