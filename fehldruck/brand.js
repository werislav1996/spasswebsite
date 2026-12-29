// 5.0c · Eine Schadensuhr je Wache. Bodenfeuer und ältere Spielstände
// behalten ihre Werte. Nur ein neuer direkter Treffer verstärkt den Brand.
import {pulver} from './ladungsprofile.js'

export const brandstärke=a=>a.id==='werfer'?11:
 a.id==='flamer'&&a.direkt?5:pulver(a.id)?.brand??4

export function brenndauer(a){
 const takte=pulver(a.id)?.takte??(a.load==='fire'?6:3)
 if(!a.direkt||a.id==='werfer')return takte*.3
 if(a.id==='flamer')return 2.4
 if(a.id==='flamme')return 1.5
 const extra=a.load==='dragon'&&a.id!=='repetier'&&a.id!=='automatik'?2:1
 return (takte+extra)*.3
}

export const starkerBrand=a=>a.load==='dragon'||brandstärke(a)>=3
// Die erste Abwehrbewegung dauert auch bei Folgetreffern nur 420 ms.
// Alte Spielstände ohne Kennzeichen behalten die bisherige Reaktion.
export const brandPanik=(e,t)=>!!e.burn&&(e.burn.stark!==false||t-e.burn.since<.42)

// Die älteste Einzelspur bleibt lesbar. Eine abgetrennte Zone nimmt
// keine Schwärzung eines anderen, noch sichtbaren Körperteils mit.
export function russVerlust52(e,k){
 const r=e.russ
 if(!r)return
 if(r.zonen52)delete r.zonen52[k]
 if(r.anchor!==k)return
 let anchor,stufe=0
 for(const [z,n] of Object.entries(r.zonen52||{}))if(n>stufe){anchor=z;stufe=n}
 if(anchor){r.anchor=anchor;r.stufe=stufe}
 else delete e.russ
}

// Zwischen Abtauchen und Aufstehen dreht sich das ganze Skelett um
// seine Längsachse. Die Kapseln laufen dabei mit den Gelenken mit.
export function brandrolle53(e,p,t){
 const rest=e.impact.rollUntil-t
 if(!Number.isFinite(rest)||!Number.isFinite(e.impact.rollYaw))return
 const u=Math.max(0,Math.min(1,(.64-rest)/.43))
 const a=u*u*(3-2*u)*2*Math.PI*(Math.sin(e.impact.rollYaw-e.yaw)<0?-1:1)
 const c=Math.cos(a),s=Math.sin(a),x=Math.cos(e.yaw),z=Math.sin(e.yaw)
 const achse=e.y+.23
 let unten=e.y+.065
 for(const k in p){
  const v=p[k]
  if(!v||typeof v!=='object')continue
  const quer=(v.x-e.x)*x+(v.z-e.z)*z,h=v.y-achse
  const weg=quer*(c-1)+s*h
  v.x+=x*weg;v.z+=z*weg;v.y=achse+h*c-quer*s
  if(k!=='muzzle'&&k!=='holster')unten=Math.min(unten,v.y-(k==='head'?.072:0))
 }
 const heben=e.y+.065-unten
 if(heben>0)for(const k in p)if(p[k]&&typeof p[k]==='object')p[k].y+=heben
}
