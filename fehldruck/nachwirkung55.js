// Pro Körperzone bleibt eine abklingende Reaktion erhalten. Folgekörner
// verstärken dieselbe Bewegung nur bis zur Sättigung, ohne neue Uhr.
import {gueltigesDetail} from './impact-zonen.js'
const grenze=3
const einheit=x=>Math.max(0,Math.min(1,x))
const weich=x=>x*x*(3-2*x)
const puls=(zeit,hoch,ende)=>weich(einheit(Math.min(zeit/hoch,(ende-zeit)/(ende-hoch))))

export function vormerken55(e,h,druck=0,korn){
 const w=e.impact
 if(!e.hp){delete w.folgen55;return}
 if(h.material==='shield'||h.load==='soft'||h.material==='visor'||h.damage<5&&druck<12)return
 const q=w.folgen55??=[]
 const kraft=einheit(Math.max(h.damage/32,h.stress/63,(druck||0)/52))
 const alt=q.find(a=>a.zone===h.zone)
 if(korn&&alt&&h.at-alt.at<.12){
  alt.druck=Math.max(alt.druck,einheit(druck/48))
  alt.kraft=einheit(alt.kraft+kraft*.45)
  return
 }
 w.folgen55=q.filter(a=>a!==alt&&h.at-a.at<grenze)
 // Kraftrichtung in Weltkoordinaten behalten, wenn sich das Ziel dreht.
 const neu={zone:h.zone,detail:h.detail,at:h.at,kraft,druck:einheit(druck/48),yaw:e.impactYaw??e.yaw}
 // Ein zweiter Kontakt an derselben Stelle stellt das Gehör weder
 // schlagartig wieder her noch verlängert er die vorige Druckwelle.
 if(!neu.druck&&alt?.druck&&h.at-(alt.druckAt??alt.at)<2.3){
  neu.druck=alt.druck
  neu.druckAt=alt.druckAt??alt.at
 }
 w.folgen55.push(neu)
}

export function gueltigeFolgen55(s,w){
 const q=w?.folgen55
 if(q===undefined)return true
 if(!Array.isArray(q)||!q.length||q.length>7)return false
 const schon=new Set()
 let letzter=0
 for(const h of q){
  if(!h||typeof h.zone!=='string'||typeof h.detail!=='string'||!gueltigesDetail(h)||schon.has(h.zone)||
     !Number.isFinite(h.at)||h.at<letzter||h.at>s.t+.001||h.at-q[0].at>=grenze||!Number.isFinite(h.yaw)||
     h.druckAt!==undefined&&(!h.druck||!Number.isFinite(h.druckAt)||h.druckAt<0||h.druckAt>h.at||h.at-h.druckAt>=2.3)||
     ![h.kraft,h.druck].every(n=>Number.isFinite(n)&&n>=0&&n<=1))return false
  letzter=h.at
  schon.add(h.zone)
 }
 return true
}

// Überlagerung mit dem jüngsten Schuss. Die kurze Spitze, Trefferspur
// und Schadensberechnung bleiben ausschliesslich bei der Trefferlogik.
export function ueberlagern55(e,t){
 const w=e.impact,q=w?.folgen55
 if(!q?.length||!e.hp||w.posture!=='stand'||t-q.at(-1).at>grenze||e.hilftBrand!=null)return
 let x=0,z=0,knick=0,atem=0,ohren=0,bauch=0,neigung=0
 const last={armL:0,armR:0,legL:0,legR:0}
 for(const h of q){
  const dt=t-h.at
  if(dt<0||dt>=grenze||e.verbandAt>=h.at&&e.verbandZone===h.zone)continue
  const k=h.kraft,seite=h.zone.endsWith('L')?-1:1
  ohren=Math.max(ohren,h.druck*puls(t-(h.druckAt??h.at),.22,1.35))
  if(h.detail==='vest')atem=Math.max(atem,k*puls(dt,.325,1.92))
  if(h.detail==='abdomen')bauch=Math.max(bauch,k*puls(dt,.63,2.89))
  if(h.detail==='shoulder')neigung+=seite*k*puls(dt,.34,1.91)
  // Aktueller Primärimpuls wird bereits in ausgleich53 ausgewertet.
  if(h.zone===w.last?.zone)continue
  const stoss=k*puls(dt,.122,.64)
  x+=.065*stoss*Math.sin(h.yaw-e.yaw)
  z+=.062*stoss*Math.cos(h.yaw-e.yaw)
  const gewicht=k*puls(dt,.31,grenze)
  if(h.zone.startsWith('arm'))last[h.zone]=gewicht
  if(h.zone.startsWith('leg')){
   last[h.zone]=gewicht
   knick=Math.max(knick,(h.detail==='knee'?.19:.083)*gewicht)
   x-=seite*.086*gewicht
  }
 }
 return {x:Math.max(-.157,Math.min(.157,x)),z:Math.max(-.119,Math.min(.119,z)),knick,atem,ohren,bauch,neigung,last}
}

// Nach einer Druckwelle werden Schritte und gedämpfte Schüsse zuerst
// überhört. Die Druckwelle selbst bleibt für alle im selben Tick hörbar.
export function hoerfaktor55(e,t,leise){
 const q=e.impact?.folgen55
 if(!q?.length||t-q.at(-1).at>2.3)return 1
 let druck=0
 for(const h of q){
  const dt=t-(h.druckAt??h.at)
  if(h.druck&&dt>0&&dt<2.3)druck=Math.max(druck,h.druck*puls(dt,.08,2.3))
 }
 return 1-druck*(leise?.76:.37)
}

// Verbleibende Belastung beeinflusst die nächste Handlung. Eine Hand an
// der Reservepistole wird unabhängig vom verlorenen Langwaffengriff bewertet.
export function belastung55(e,t){
 const w=e.impact
 if(!w?.folgen55||!e.hp||e.ko||e.resigned)return 0
 const seite=w.hand===-1?'L':'R'
 let last=0
 for(const k of ['L','R']){
  if(w.pistol&&seite!==k)continue
  const schaden=w.damage?.['arm'+k]
  if(schaden>0)last+=einheit(schaden/106)*(k===seite?.57:.34)
 }
 for(const h of w.folgen55){
  const dt=t-h.at
  if(dt<0||dt>=grenze||e.verbandAt>=h.at&&e.verbandZone===h.zone)continue
  const wirkung=h.detail==='shoulder'?.42:h.zone.startsWith('arm')?.27:h.detail==='vest'?.18:h.detail==='abdomen'?.24:.11
  last+=Math.max(h.druck*.71*weich(einheit(1-(t-(h.druckAt??h.at))/grenze)),h.kraft*wirkung*weich(1-dt/grenze))
 }
 return einheit(last)
}
