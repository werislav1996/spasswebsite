// Gemeinsamer Grundriss nach schliessen(), empore() und den örtlichen
// Zuschnitten. Die Navigationspunkte können weiter im Rauminnern liegen.
import {wegAchse,profilFeld} from './swiss-roehren.js'
import {holmKoerper} from './swiss-schoellenen-profil.js'

// Die durchgehenden Handläufe der Standardrampen schliessen bündig an
// das Podestgeländer an. Schon ein kleiner Überstand fängt die Figur
// nach einem schrägen Sprung am ersten Tritt.
export const holmbreite=.08

const gleich=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<.001
function rampe([l,r,t,f,achse,y,Y,n]){
 const x=achse==='x'
 return {a:{x:x?l:(l+r)/2,y,z:x?(t+f)/2:t},b:{x:x?r:(l+r)/2,y:Y,z:x?(t+f)/2:f},
  w:x?f-t:r-l,kind:'stairs',stufenzahl:n??Math.round(Math.abs(Y-y)*5.6)}
}
export function laufpunkt(q,u,v=0,h=0){
 return {x:q.a.x+q.x*u+q.Z*v,y:q.a.y+q.y*u+h,z:q.a.z+q.z*u-q.X*v}
}
// Das angrenzende Wegstück darf seine runde Endkappe nur ausserhalb
// des Treppenrechtecks behalten. Das gilt auch in einer schrägen Wende.
export function imLauf(q,x,z){
 const dx=x-q.a.x,dz=z-q.a.z,t=dx*q.X+dz*q.Z
 return t>1e-6&&t<q.L-1e-6&&Math.abs(dx*q.Z-dz*q.X)<=q.w/2
}
function seiten(m,e,q,bern){
 if(e.holme){
  const position=p=>((p.x-q.a.x)*q.x+(p.z-q.a.z)*q.z)/(q.L*q.L)
  return e.holme.map(({a,b,v})=>({v,von:position(a),bis:position(b)}))
 }
 const rand=p=>Math.min(.43*q.L,Math.max(0,...m.ways.filter(r=>r.kind==='road'&&
  (r.a.i===p.i||r.b.i===p.i)).map(r=>r.w*.53)))
 const von=(e.holmanfang??bern?.kurzA??rand(q.a))/q.L
 const bis=(e.holmende??q.L-(bern?.kurzB??rand(q.b)))/q.L
 if(von>=bis||!q.y&&q.L<=6)return []
 return [-1,1].map(i=>({v:i*(q.w/2-(bern?.02:0)),von,bis:e.holmenden?e.holmenden[i]/q.L:bis}))
}
function bauteile(m,q){
 const {y,w,d}=q
 // Eine schräg geschnittene Untersicht hindert den Kopf am Durchtritt.
 // Füssen auf der Rampe bleibt die glatte Oberseite erhalten.
 if(y){
  const platte=holmKoerper('Treppenplatte',laufpunkt(q,0,0,-.2),laufpunkt(q,1,0,-.2),w-.03,.21)
  platte.nurKoerper=true
  m.treppensperren.push(platte)
 }
 for(const {v,von,bis} of q.seiten){
  const breite=q.rampe&&!m.stiegen?holmbreite:.089
  const holm=holmKoerper('Treppenholm',laufpunkt(q,von,v,.51),laufpunkt(q,bis,v,.51),breite,1.13)
  holm.nurKoerper=holm.sicherung=true
  m.treppensperren.push(holm)
  if(!q.standard||q.rampe)continue
  // Für Kugeln bleiben die Felder zwischen Pfosten und Gurten offen.
  const lang=(bis-von)*d,mitte=(von+bis)/2
  const strebe=(u,H,W,D,h,pfosten=false)=>{
   const teil=profilFeld(pfosten?{...q,a:laufpunkt(q,u),y:0}:q,v,pfosten?0:u,H,W,D,h,'Treppenholm')
   m.treppenteile.push({...teil,mat:'metal',nurStrahl:true,sicherung:true})
  }
  for(const H of [.055,.48,1.04])strebe(mitte,H,.069,lang,.068)
  const n=Math.ceil(lang/2.8)
  for(let j=0;j<=n;j++)strebe(von+(bis-von)*j/n,.52,.089,.089,1.06,true)
 }
}
export function treppenPlan(m){
 const profile=m.treppenprofile=[],kanten=m.treppenkanten=new Map()
 m.treppensperren=[]
 m.treppenteile=[]
 const rampen=m.ramps.map(rampe)
 function eintrag(e,r){
  const q=wegAchse(e)
  if(!q)return
  const {x,y,z,L}=q,bern=m.bernWege?.find(p=>p.e===e)
  const villa=m.meggenStiegen?.find(p=>p.a===e.a&&p.b===e.b)
  const standard=!e.nurWeg&&!e.zuerich
  const stufe=m.n===13&&!standard ? .17 : m.n===7&&e.a.code ? .161 : .165
  const n=e.stufenzahl??r?.stufenzahl??villa?.n??Math.ceil(Math.abs(y)/stufe)
  Object.assign(q,{X:x/L,Z:z/L,d:Math.hypot(L,y),standard,n,rampe:!!r,
   seiten:seiten(m,e,q,bern),podeste:[m.points[e.a.i]||e.a,m.points[e.b.i]||e.b]})
  e.treppe=q
  profile.push(q)
  if(y)for(const p of [e.a,e.b]){
   if(!m.points[p.i]||!gleich(m.points[p.i],p))continue
   if(!kanten.has(p.i))kanten.set(p.i,[])
   kanten.get(p.i).push(q)
  }
  bauteile(m,q)
 }
 for(const e of m.ways){
  if(e.kind!=='stairs'&&!(e.kind==='bridge'&&!e.nurWeg))continue
  const i=rampen.findIndex(r=>gleich(e.a,r.a)&&gleich(e.b,r.b)||gleich(e.a,r.b)&&gleich(e.b,r.a))
  eintrag(e,i>=0?rampen.splice(i,1)[0]:null)
 }
 // Die Werkstattgalerie besitzt zwei Läufe ohne eigene Graphkante.
 m.galerielauefe=[]
 for(const r of rampen){
  for(const p of [r.a,r.b])Object.assign(p,{name:'Galerietreppe',phase:4,mat:'metal',klang:'rotary'})
  const e={...r,nurWeg:true,belag:'grate'}
  eintrag(e,r)
  m.galerielauefe.push(e)
 }
}
