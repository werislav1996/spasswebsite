// Optische Ausbreitung und Schwärzung folgen demselben Stoffstück.
// Es gibt weiterhin genau einen Schadenstakt je Wache.
const stoff={
 jacke:{breite:1,zug:1,rauch:1,russ:0,seite:.14},
 aermel:{breite:.73,zug:1.23,rauch:.84,russ:-.13,seite:.21},
 hose:{breite:.86,zug:.83,rauch:1.16,russ:.12,seite:.24},
 kragen:{breite:.67,zug:1.14,rauch:.9,russ:-.09,seite:.12},
 schutz:{breite:.82,zug:.7,rauch:1.32,russ:.22,seite:.19}
}
export function brandstoff55(e,z){
 if(z==='head')return e.helmetOff?stoff.kragen:stoff.schutz
 if(z==='chest'&&e.vest>0)return stoff.schutz
 if(z.startsWith('arm'))return stoff.aermel
 if(z.startsWith('leg'))return stoff.hose
 return stoff.jacke
}
const nachbarn={
 head:['chest','arm','abdomen'],chest:['abdomen','arm','leg'],abdomen:['chest','leg','arm'],
 armR:['chest','abdomen','armL'],armL:['chest','abdomen','armR'],
 legR:['abdomen','legL','chest'],legL:['abdomen','legR','chest']
}
export function brandzone55(e,z,i){
 if(!i)return z
 const k=nachbarn[z]?.[i-1]||'chest'
 return k==='arm'||k==='leg'?k+(e.direction<0?'L':'R'):k
}
// Sichtbarer Fortschritt der Löschbewegung. Die Pose und das Abbrechen
// bei einer neuen Gefahrenquelle entscheiden weiter über den Erfolg.
export function daempfung55(s,e){
 if(!e.burn||e.burn.strahlBis>s.t)return 1
 const w=e.impact
 if(w?.posture==='roll')return .24+.76*Math.min(1,Math.max(0,(w.rollUntil-s.t)/.68))
 for(const a of s.enemies)if(a.hilftBrand===e.id&&a.loeschenSeit!=null)
  return 1-.76*Math.min(1,Math.max(0,(s.t-a.loeschenSeit)/.41))
 return 1
}
