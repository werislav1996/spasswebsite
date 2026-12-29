// 5.0a · Kleine, begrenzte Kontaktgeschichte in Knochenkoordinaten.
// Kein Renderer, keine Weltpunkte und kein zweiter Schadenspfad.
import {zonen,austritt} from './impact-pose.js'
import {profile} from './impact-profile.js'

const diff=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z})
const punkt=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z
const kreuz=(a,b)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x})
const norm=v=>{
 const n=Math.hypot(v.x,v.y,v.z)
 return n>.00001?{x:v.x/n,y:v.y/n,z:v.z/n}:{x:0,y:0,z:1}
}
const grenze=(v,min,max)=>Math.max(min,Math.min(max,v))
// Ein Zehntelmillimeter reicht selbst für den Kontaktabzug. Die kompakte
// Darstellung hält auch acht Spuren an jeder Wache im Speicherrahmen.
const kurz=v=>Math.round(v*1e4)/1e4||0
const laenge=(z,unten)=>z.startsWith('arm')?unten?.315:.322:unten?.37:.39
const glied=z=>z.startsWith('arm')||z.startsWith('leg')

// Die Bezugsachsen entsprechen ausrichten() und segment() im Modell.
// Die normierte Länge des Hosenbeins bleibt beim Beugen unverändert.
function lokal(p,zone,at,n){
 let y=norm(diff(p.head,p.hip)),z=norm(kreuz(diff(p.shoulderL,p.shoulderR),y)),x=norm(kreuz(y,z))
 let ursprung=zone==='head'?p.head:p.hip,unten=false,streckung=1
 if(glied(zone)){
  const arm=zone.startsWith('arm'),k=zone.at(-1)
  const start=p[(arm?'shoulder':'thigh')+k],mitte=p[zone],ende=p[(arm?'hand':'foot')+k]
  const abstand=(a,b)=>{
   const v=diff(b,a),w=diff(at,a),t=grenze(punkt(v,w)/(punkt(v,v)||1),0,1)
   return Math.hypot(w.x-t*v.x,w.y-t*v.y,w.z-t*v.z)
  }
  unten=abstand(mitte,ende)<abstand(start,mitte)
  ursprung=unten?mitte:start
  const achse=diff(ursprung,unten?ende:mitte),u=norm(achse)
  // Kürzeste Drehung vom örtlichen Y-Vektor zur Segmentachse.
  const d=1+punkt(u,y)
  const drehen=v=>{
   const f=punkt(u,v)/d
   return {x:v.x-f*(u.x+y.x),y:v.y-f*(u.y+y.y),z:v.z-f*(u.z+y.z)}
  }
  if(d>.00001){x=drehen(x);z=drehen(z)}
  else z={x:-z.x,y:-z.y,z:-z.z}
  y=u
  streckung=grenze(Math.sqrt(punkt(achse,achse))/laenge(zone,unten),.61,1.33)
 }
 const v=diff(at,ursprung),kopf=zone==='head',gliedmass=glied(zone)
 const radius=gliedmass?.113:kopf?.17:.224
 const h=gliedmass?grenze(punkt(v,y)/streckung,-laenge(zone,unten)+.014,-.014):
  kopf?grenze(punkt(v,y),-.145,.181):grenze(punkt(v,y),-.07,.52)
 const richtung=norm({x:punkt(n,x),y:punkt(n,y)/streckung,z:punkt(n,z)})
 return {zone,unten,x:kurz(grenze(punkt(v,x),-radius,radius)),y:kurz(h),z:kurz(grenze(punkt(v,z),-radius,radius)),
  nx:kurz(richtung.x),ny:kurz(richtung.y),nz:kurz(richtung.z)}
}

function merken(liste,a){
 // Eine Garbe teilt sich je Zone ein Muster. Überlappende Stellen
 // verschmelzen auch bei Einzelschüssen, Ein- und Austritt nie.
 const i=liste.findIndex(b=>a.zone===b.zone&&a.art===b.art&&(
  a.garbe&&a.garbe===b.garbe||a.unten===b.unten&&
  a.nx*b.nx+a.ny*b.ny+a.nz*b.nz>.51&&Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)<.053))
 if(i>=0){
  const [alt]=liste.splice(i,1)
  a={...alt,zeit:a.zeit,garbe:a.garbe,r:Math.min(.146,Math.max(alt.r,a.r)+.009)}
 }
 a.r=kurz(a.r)
 if(liste.length===8)liste.shift()
 liste.push(a)
}

export function wunde(s,e,h,o,p){
 if(!h||!p||e.ko||o.ko||o.thermal||h.load==='soft'||h.material==='shield'||o.contact?.zone==='shield'||
   !(o.direct||o.explosive)||!zonen.includes(h.zone))return
 let {zone,point}=h
 // Bei Druck statt Direktkontakt ist der rechnerische Mittelpunkt
 // unter Umständen hinter Deckung. Nur eine erreichte Zone zeichnen.
 if(!o.direct&&o.explosive&&o.exposure){
  let staerke=0
  for(const k of zonen)if(!e.impact.missing[k]&&o.exposure[k]>staerke){
   staerke=o.exposure[k];zone=k;point=p[k]
  }
  if(!staerke)return
 }
 if(e.impact.missing[zone])return
 const {id,load}=h
 const w=e.impact,profil=profile[load==='slug'?'slug':id]
 const schrot=w.shot?.id===h.serie
 const metall=h.material==='plate'&&e.vest>0||h.material==='belt'||h.material==='visor'
 const art=metall?'metall':o.explosive?'spreng':schrot?'garbe':'loch'
 const r=metall?.058:o.explosive?.119:schrot?.063:grenze(.04+(h.stress||0)*.00039,.044,.112)
 const dir=norm(o.velocity||h.dir),ein={x:-dir.x,y:-dir.y,z:-dir.z}
 const liste=w.spuren??=[]
 merken(liste,{...lokal(p,zone,point,ein),art,r,zeit:s.t,garbe:schrot?h.serie:''})
 // Nur ein bestätigter hinterer Schnitt bei einem kräftigen, direkten
 // Geschoss. Kein zweiter Schaden, kein Austritt aus einer Deckungsmarke.
 if(metall||o.explosive||schrot||!o.velocity||o.contact?.zone!==zone||!(o.contact.grade>=.62)||
    !(profil?.praezision&&h.stress>=105||o.hard&&h.stress>=78))return
 const aus=austritt(p,zone,point,dir)
 if(aus)merken(liste,{...lokal(p,zone,aus,dir),art:'aus',r:r*1.26,zeit:s.t,garbe:''})
}

export function gueltigeWunden(s,e){
 const spuren=e.impact?.spuren
 if(spuren===undefined)return true
 const ok=(k,v)=>Number.isFinite(k)&&Math.abs(k)<=v
 return Array.isArray(spuren)&&spuren.length<=8&&spuren.every(a=>a&&zonen.includes(a.zone)&&
  typeof a.unten==='boolean'&&(!a.unten||glied(a.zone))&&
  ok(a.x,.224)&&ok(a.y,.52)&&ok(a.z,.224)&&ok(a.nx,1)&&ok(a.ny,1)&&ok(a.nz,1)&&Math.abs(Math.hypot(a.nx,a.ny,a.nz)-1)<.001&&
  ['loch','metall','spreng','garbe','aus'].includes(a.art)&&ok(a.r,.146)&&a.r>=.04&&
  ok(a.zeit,s.t+.001)&&a.zeit>=0&&typeof a.garbe==='string'&&a.garbe.length<=96)
}
