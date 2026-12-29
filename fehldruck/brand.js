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
