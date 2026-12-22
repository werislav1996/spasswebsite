import {zustand} from './impact.js'
import {duty} from './dienst.js'
import {makeGun} from './weapons.js'
import {initialAmmo} from './munition.js'

// Réduit hat keine freien s.items-Plätze. Zwei Posten versehen den Dienst
// mit der regulären Seitenwaffe und haben ihre Langwaffe eingeschlossen.
// Der normale Tausch schreibt das abgelegte Exemplar in dieselbe Ablage.
// Nur beim Antritt, nie bei Rückkehr, Aktivierung der Reserve oder Laden.
export function reduitDienstwaffen(s,m){
 for(const [key,platz] of Object.entries(m.reduitWaffen)){
  const {posten,x,y,z,winkel}=platz,e=s.enemies.find(q=>q.posten===posten)
  const post=duty(e,s),gun=makeGun(post.id)
  // Nur die bereits ausgegebenen Patronen im Lauf bzw. Magazin.
  // Reserve und Spezialmunition kommen aus der regulären Versorgung.
  gun.mag=Math.min(gun.mag,post.ammo)
  gun.reserve=0
  initialAmmo(gun,'normal',true)
  gun.herkunft=e.id+':drop'
  const hand=zustand(s,e)
  Object.assign(hand,{sidearm:false,pistol:true,own:false,mag:6,reserve:6})
  e.ammo=hand.mag
  e.disarmed=true
  e.disarmedAt=s.t
  // actors.floorWeapon setzt die Modellunterkante beim getauschten Stück
  // vier Zentimeter unter den Greifpunkt. Keine lose Munitionspackung.
  e.drop={x,y:y+.04,z,yaw:winkel,gun,exchanged:true,dropId:e.id+'/'+(e.generation||0)+'/drop',key}
 }
 s.sw.beutestand=1
}
