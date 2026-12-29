// Vier örtliche Quellen teilen sich eine Schadensuhr. Der Anker folgt
// einem Gelenk, die kleine Abweichung dreht sich mit der Figur.
const gelenke=new Set(['head','abdomen','chest',...['arm','hand','shoulder','thigh','leg','foot'].flatMap(z=>[z+'L',z+'R'])])
const runden=x=>Math.round(Math.max(-.27,Math.min(.27,x))*1000)/1000||0
export function hinzufuegen54(e,p,t,info,stark){
 const b=e.blut51,k=info.bodyZone||e.impact.last.zone,seite=k.slice(-1)
 const typ=({hand:'hand',shoulder:'shoulder',foot:'foot',thigh:'thigh'})[info.detail]
 const ort=typ?typ+seite:k
 if(!gelenke.has(ort)||!p[ort])return
 const q=p[ort],a=info.at||e.impact.last.point||q
 const c=Math.cos(e.yaw),s=Math.sin(e.yaw),dx=a.x-q.x,dz=a.z-q.z
 const x=runden(dx*c+dz*s),z=runden(dz*c-dx*s),y=runden(a.y-q.y)
 const liste=b.stellen54??=[]
 const alt=liste.find(v=>v.ort===ort&&Math.hypot(x-v.x,y-v.y,z-v.z)<.107)
 if(alt){
  alt.bis=Math.max(alt.bis,t+(stark?9:4));alt.stark||=stark
  return
 }
 if(liste.length===4)liste.splice(liste.reduce((j,v,i)=>v.bis<liste[j].bis?i:j,0),1)
 liste.push({ort,x,y,z,ab:t,bis:t+(stark?9:4),stark})
}
export function quelle54(p,e,q){
 const k=q.ort.at(-1),arm=['hand','arm','shoulder'].includes(q.ort.slice(0,-1))
 const zone=k==='L'||k==='R'?(arm?'arm':'leg')+k:q.ort
 const fehlt=e.impact?.missing[zone]
 const anker=fehlt?p[(arm?'shoulder':'thigh')+k]||p.chest:p[q.ort]
 const c=Math.cos(e.yaw),s=Math.sin(e.yaw)
 return fehlt?anker:{x:anker.x+q.x*c-q.z*s,y:anker.y+q.y,z:anker.z+q.z*c+q.x*s}
}
export function quellenGueltig54(b,t){
 if(b.stellen54===undefined)return true
 return Array.isArray(b.stellen54)&&b.stellen54.length<=4&&b.stellen54.every(q=>
  q&&gelenke.has(q.ort)&&(q.naechste===undefined||Number.isFinite(q.naechste)&&q.naechste>=q.ab&&q.naechste<=t+.5)&&[q.x,q.y,q.z].every(n=>Number.isFinite(n)&&Math.abs(n)<=.27)&&
  typeof q.stark==='boolean'&&Number.isFinite(q.ab)&&q.ab>=b.seit&&q.ab<=t+.001&&
  Number.isFinite(q.bis)&&q.bis>=q.ab&&q.bis<=b.bis+.001)
}
