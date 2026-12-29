// Bis zu acht örtliche Quellen teilen sich weiterhin eine Schadensuhr.
// Die grafische Stufe entscheidet nie über Verlust oder Versorgung.
import {gueltigesDetail,endstueck52} from './impact-zonen.js'

const gelenke=new Set(['head','abdomen','chest',...['arm','hand','shoulder','thigh','leg','foot'].flatMap(z=>[z+'L',z+'R'])])
const runden=x=>Math.round(Math.max(-.27,Math.min(.27,x))*1000)/1000||0
const zonen=new Set(['head','abdomen','chest','armL','armR','legL','legR'])
function zoneVon(ort){
 if(zonen.has(ort))return ort
 return (ort.startsWith('hand')||ort.startsWith('shoulder')?'arm':'leg')+ort.at(-1)
}
export function hinzufuegen54(e,p,t,info,stark){
 const b=e.blut51,k=info.bodyZone||e.impact.last.zone,seite=k.slice(-1)
 const typ=({hand:'hand',shoulder:'shoulder',foot:'foot',thigh:'thigh'})[info.detail]
 const ort=typ?typ+seite:k
 if(!gelenke.has(ort)||!p[ort])return
 const q=p[ort],a=info.at||e.impact.last.point||q
 const c=Math.cos(e.yaw),s=Math.sin(e.yaw),dx=a.x-q.x,dz=a.z-q.z
 const x=runden(dx*c+dz*s),z=runden(dz*c-dx*s),y=runden(a.y-q.y)
 const liste=b.stellen54??=[]
 const detail=info.detail
 const dauer=stark?9:info.pellets>1?4:endstueck52(detail)?2.7:k.startsWith('arm')||k.startsWith('leg')?3.45:4
 const alt=liste.find(v=>v.ort===ort&&Math.hypot(x-v.x,y-v.y,z-v.z)<.107)
 if(alt){
  alt.bis=Math.max(alt.bis,t+dauer);alt.stark||=stark
  alt.ab=t;alt.detail=detail
  delete alt.naechste
 }else{
  if(liste.length===8)liste.splice(liste.reduce((j,v,i)=>v.bis<liste[j].bis?i:j,0),1)
  liste.push({ort,detail,x,y,z,ab:t,bis:t+dauer,stark})
 }
 b.bis=Math.max(...liste.map(v=>v.bis))
 b.stark=liste.some(v=>v.stark)
}
export function quelle54(p,e,q){
 const zone=zoneVon(q.ort),k=zone.at(-1),arm=zone.startsWith('arm')
 if(e.impact?.missing?.[zone]){
  const teil=e.impact.schnitt52?.[zone]
  const nah=(arm?'shoulder':'thigh')+k,fern=(arm?'hand':'foot')+k
  // Das Ende des noch getragenen Segments folgt der tatsächlichen Pose.
  // Eine zweite Wunde oberhalb der Trennstelle bleibt an ihrer Position.
  if(!teil)return p[nah]||p.chest
  if(q.ort!==nah){
   if(endstueck52(teil)){
    if(q.ort===fern)return p[fern]
   }else if(q.ort===fern||!q.detail||['forearm','shin','knee'].includes(q.detail))return p[zone]
  }
 }
 const anker=p[q.ort],c=Math.cos(e.yaw),s=Math.sin(e.yaw)
 return {x:anker.x+q.x*c-q.z*s,y:anker.y+q.y,z:anker.z+q.z*c+q.x*s}
}

// Zielwahl und Abschluss benutzen dieselbe Reihenfolge, auch beim Laden
// während des Verbindens. Schwere Stellen haben Vorrang vor frischen.
function naechste(e,t){
 let ziel
 for(const q of e.blut51?.stellen54||[]){
  if(q.bis<t||q.ab>t)continue
  if(!ziel||q.stark&&!ziel.stark||q.stark===ziel.stark&&q.ab>=ziel.ab)ziel=q
 }
 return ziel
}
export function versorgungsziel55(e,t){
 const q=naechste(e,t)
 if(q)return {zone:zoneVon(q.ort),detail:q.detail}
}
export function abbinden55(e,t){
 const b=e.blut51,q=naechste(e,t)
 if(!q){
  delete e.blut51
  return
 }
 b.stellen54=b.stellen54.filter(v=>v!==q&&v.bis>=t)
 if(b.stellen54.length){
  b.bis=Math.max(...b.stellen54.map(v=>v.bis))
  b.stark=b.stellen54.some(v=>v.stark)
  b.versorgt55=t
 }else delete e.blut51
 return {zone:zoneVon(q.ort),detail:q.detail}
}
export function bindenGueltig55(e){
 const a=e.binden55
 if(a===undefined)return true
 return Array.isArray(a)&&a.length<=7&&a.every(q=>q&&zonen.has(q.zone)&&gueltigesDetail(q)&&
  Number.isFinite(q.zeit)&&q.zeit>=0&&q.zeit<=e.verbandAt)
}
export function quellenGueltig54(b,t){
 if(b.stellen54===undefined)return b.versorgt55===undefined
 return (b.versorgt55===undefined||Number.isFinite(b.versorgt55)&&b.versorgt55>=b.seit&&b.versorgt55<=t+.001)&&
  Array.isArray(b.stellen54)&&b.stellen54.length<=8&&b.stellen54.every(q=>
  q&&gelenke.has(q.ort)&&gueltigesDetail({zone:zoneVon(q.ort),detail:q.detail})&&
  (q.naechste===undefined||Number.isFinite(q.naechste)&&q.naechste>=q.ab&&q.naechste<=t+.5)&&[q.x,q.y,q.z].every(n=>Number.isFinite(n)&&Math.abs(n)<=.27)&&
  typeof q.stark==='boolean'&&Number.isFinite(q.ab)&&q.ab>=b.seit&&q.ab<=t+.001&&
  Number.isFinite(q.bis)&&q.bis>=q.ab&&q.bis<=b.bis+.001)
}
