// 5.1 · Die sieben Trefferkapsel-Gruppen bleiben für Schaden, Deckung und
// alte Spielstände massgeblich. Erst der Kontakt auf dem bewegten Glied
// bestimmt die feinere Reaktion und die Zeichnung auf diesem Knochen.
const kopf=['helmet','face','head'],arm=['shoulder','upperarm','forearm','hand'],bein=['thigh','knee','shin','foot']
const lage={head:kopf,chest:['chest','vest','back'],abdomen:['abdomen','vest','back'],armL:arm,armR:arm,legL:bein,legR:bein}
export function gueltigesDetail(h){
 return (h.kopf52===undefined||h.zone==='head'&&kopfstellen52.includes(h.kopf52))&&
  (h.detail===undefined||Object.hasOwn(lage,h.zone)&&lage[h.zone].includes(h.detail))&&
  (h.aktion===undefined||['run','cover','kneel','reload','aim'].includes(h.aktion))
}
export function aktion(e,t){
 if(e.reload>t||e.impact?.reloadUntil>t)return 'reload'
 if(e.edge||e.suppressing||e.cover&&Math.hypot(e.cover.x-e.x,e.cover.z-e.z)<.86)return 'cover'
 if(e.duck>.1)return 'kneel'
 if(e.walk>2)return 'run'
 if(e.wind>0||e.aim||e.burstLeft||e.raise>0&&t-e.raise<.41)return 'aim'
}
function projektion(a,b,q){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z
 const u=q.x-a.x,v=q.y-a.y,w=q.z-a.z
 const t=Math.max(0,Math.min(1,(x*u+y*v+z*w)/(x*x+y*y+z*z||1)))
 return {t,d:(u-t*x)**2+(v-t*y)**2+(w-t*z)**2}
}
export function gliedkontakt(p,z,q){
 const k=z.at(-1),hand=z.startsWith('arm')
 const a=projektion(p[(hand?'shoulder':'thigh')+k],p[z],q)
 const b=projektion(p[z],p[(hand?'hand':'foot')+k],q)
 const unten=a.d>b.d
 const detail=hand?
  (unten?b.t>=.76?'hand':'forearm':a.t<=.37?'shoulder':'upperarm'):
  (unten?b.t>=.76?'foot':b.t<.26?'knee':'shin':a.t>=.74?'knee':'thigh')
 return {unten,detail}
}
export function trefferdetail(e,p,z,q,v,material,t){
 if(z.startsWith('arm')||z.startsWith('leg')){
  const detail=gliedkontakt(p,z,q).detail,rest=e.impact?.schnitt52?.[z]
  if(!rest)return detail
  if(rest==='forearm'&&teilstueck52(z,detail))return 'upperarm'
  if(rest==='shin'&&teilstueck52(z,detail))return 'knee'
  return endstueck52(detail)?z.startsWith('arm')?'forearm':'shin':detail
 }
 if(z!=='head'&&(material==='plate'||material==='belt'))return 'vest'
 if(z==='head'&&material==='visor')return 'helmet'
 // Die Normale der Brust zeigt auch im Knien und Liegen vom Rücken weg.
 const a=p.shoulderL,b=p.shoulderR,h=p.head,m=p.hip
 const x=a.x-b.x,y=a.y-b.y,l=a.z-b.z,u=h.x-m.x,w=h.y-m.y,d=h.z-m.z
 const X=y*d-l*w,Y=l*u-x*d,Z=x*w-y*u,n=Math.hypot(X,Y,Z)||1
 const ort=p[z]??m,qx=q.x-ort.x,qy=q.y-ort.y,qz=q.z-ort.z
 const vorn=(qx*X+qy*Y+qz*Z)/n
 // Bei Kontakten im Inneren der Kapsel entscheidet die Flugrichtung.
 const seite=Math.abs(vorn)>.025||!v?vorn:
  -.14*(v.x*X+v.y*Y+v.z*Z)/(n*(Math.hypot(v.x,v.y,v.z)||1))
 if(z!=='head')return seite<-.065?'back':z
 const hoehe=(qx*u+qy*w+qz*d)/(Math.hypot(u,w,d)||1)
 if(hoehe>.052&&(!e.helmetOff||e.helmAb===t))return 'helmet'
 return seite>.078?'face':'head'
}

// 5.2 · Ein fehlendes Glied bleibt für Dienst und Inventar unbrauchbar.
// Die genauere Trennstelle steuert ausschliesslich Restkörper und Fundteil.
const distaleTeile={arm:['hand','forearm'],leg:['foot','shin']}
export const endstueck52=d=>d==='hand'||d==='foot'
export const teilstueck52=(zone,detail)=>distaleTeile[zone.slice(0,3)]?.includes(detail)===true
export function schnitt52(w,zone,detail){
 w.missing[zone]=true
 w.damage[zone]=Math.max(100,w.damage[zone])
 if(teilstueck52(zone,detail))(w.schnitt52??={})[zone]=detail
}
export const kopfstellen52=['visier','kinn','wange','schlaefe','scheitel','hinten','stirn']
// Die lokale Hochachse und die Ebene durch die Schultern bleiben auch bei
// einem auf der Seite liegenden Ziel stabil. Bei innen startenden Projektilen
// dient die Gegenrichtung als Ersatz für den Eintrittspunkt.
export function kopfkontakt52(p,q,v,material){
 if(material==='visor')return 'visier'
 const h=p.head,m=p.hip,a=p.shoulderL,b=p.shoulderR
 const x=a.x-b.x,y=a.y-b.y,z=a.z-b.z,u=h.x-m.x,w=h.y-m.y,d=h.z-m.z
 const X=y*d-z*w,Y=z*u-x*d,Z=x*w-y*u
 let dx=q.x-h.x,dy=q.y-h.y,dz=q.z-h.z
 if(v&&Math.hypot(dx,dy,dz)<.046){
  const k=-.18/(Math.hypot(v.x,v.y,v.z)||1)
  dx=k*v.x;dy=k*v.y;dz=k*v.z
 }
 const hoch=(dx*u+dy*w+dz*d)/(Math.hypot(u,w,d)||1)
 const vor=(dx*X+dy*Y+dz*Z)/(Math.hypot(X,Y,Z)||1)
 if(hoch>.062)return vor>.085&&hoch<.151?'stirn':'scheitel'
 if(vor<-.075)return 'hinten'
 if(hoch<-.066)return 'kinn'
 return vor>.085?'wange':'schlaefe'
}

// Ausser dem letzten Schnitt können höchstens zwei weiter aussen liegende
// Stücke getrennt unterwegs sein. Ihr alter Weltort und Impuls bleiben
// erhalten, während am Körper die neue Schnittstelle übernimmt.
export function trennen53(e,zone,detail){
 const w=e.impact,alt=w.schnitt52?.[zone]
 if(w.missing[zone]){
  if(!alt||!e.parts?.[zone]||endstueck52(detail)||alt===detail)return false
  e.parts[zone+':'+alt]=e.parts[zone]
  delete e.parts[zone]
  delete w.schnitt52[zone]
  if(!Object.keys(w.schnitt52).length)delete w.schnitt52
 }
 schnitt52(w,zone,detail)
 return true
}
export function stuecke53(e,key){
 const zone=key.slice(0,4),arm=zone.startsWith('arm')
 const teil=key.length>4?key.slice(5):e.impact?.schnitt52?.[zone]
 const mitte=arm?'forearm':'shin',ende=arm?'hand':'foot'
 const oben=!teil,unten=!endstueck52(teil)&&(!oben||!e.parts?.[zone+':'+mitte])
 const spitze=endstueck52(teil)||unten&&!e.parts?.[zone+':'+ende]
 return {zone,teil,oben,unten,spitze}
}
// Liefert für Farbe und Projektile den tatsächlichen Träger. Leer bedeutet
// am Körper. So bleibt ein Oberarmtreffer nach Verlust der Hand verankert.
export function traeger53(e,zone,unten,ende){
 if(!e.impact?.missing?.[zone])return
 const schnitt=e.impact.schnitt52?.[zone]
 if(schnitt&&(!unten||endstueck52(schnitt)&&!ende))return
 if(unten){
  const arm=zone.startsWith('arm'),spitze=zone+(arm?':hand':':foot')
  if(ende&&e.parts?.[spitze])return spitze
  const mitte=zone+(arm?':forearm':':shin')
  if(e.parts?.[mitte])return mitte
 }
 return zone
}
