// 5.1a · Kleine, begrenzte Kontaktgeschichte in Knochenkoordinaten.
// Kein Renderer, keine Weltpunkte und kein zweiter Schadenspfad.
import {zonen,austritt} from './impact-pose.js'
import {profile} from './impact-profile.js'
import {druckfeld56,druckrichtung,exponiert} from './impact-druck.js'
import {russVerlust52} from './brand.js'
import {gliedkontakt,gueltigesDetail,trefferdetail,kopfkontakt52,trennen53} from './impact-zonen.js'

const diff=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z})
const punkt=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z
const kreuz=(a,b)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x})
const norm=v=>{
 const n=Math.hypot(v.x,v.y,v.z)
 return n>.00001?{x:v.x/n,y:v.y/n,z:v.z/n}:{x:0,y:0,z:1}
}
const grenze=(v,min,max)=>Math.max(min,Math.min(max,v))
// Ein Zehntelmillimeter reicht selbst für den Kontaktabzug. Die kompakte
// Darstellung begrenzt auch umfangreichere Kontaktgeschichten.
export const wundenLimit53=16
const kurz=v=>Math.round(v*1e4)/1e4||0
const laenge=(z,unten)=>z.startsWith('arm')?unten?.315:.322:unten?.37:.39
const glied=z=>z.startsWith('arm')||z.startsWith('leg')

// Die Bezugsachsen entsprechen ausrichten() und segment() im Modell.
// Die normierte Länge des Hosenbeins bleibt beim Beugen unverändert.
function lokal(p,zone,at,n,rest){
 let y=norm(diff(p.head,p.hip)),z=norm(kreuz(diff(p.shoulderL,p.shoulderR),y)),x=norm(kreuz(y,z))
 let ursprung=zone==='head'?p.head:p.hip,unten=false,streckung=1
 if(glied(zone)){
  const arm=zone.startsWith('arm'),k=zone.at(-1)
  const start=p[(arm?'shoulder':'thigh')+k],mitte=p[zone],ende=p[(arm?'hand':'foot')+k]
  unten=rest!=='forearm'&&rest!=='shin'&&gliedkontakt(p,zone,at).unten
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

// Bis zu vier reale Einschläge pro Garbe und Zone, einschliesslich
// Wechsel über das Gelenk. Keine weiteren Einträge in der Historie.
// Frühere Kontaktabzüge teilen sich die alten Werte, nie neue Mutationen.
function koerner(alt,a){
 const k=alt.koerner||[]
 if(alt.unten===a.unten&&Math.hypot(a.x-alt.x,a.y-alt.y,a.z-alt.z)<.045)return alt.koerner
 for(let i=0;i<k.length;i+=7)if(k[i]===+a.unten&&Math.hypot(a.x-k[i+1],a.y-k[i+2],a.z-k[i+3])<.045)return alt.koerner
 const neu=[...k,+a.unten,a.x,a.y,a.z,a.nx,a.ny,a.nz]
 if(neu.length<=21)return neu
 // Auch ein spät eintreffendes Randkorn soll sichtbar bleiben. Bei
 // voller Liste entfällt das Korn mit der dichtesten Nachbarschaft.
 let weg=0,max=-1
 for(let i=0;i<neu.length;i+=7){
  const dichte=(unten,x,y,z)=>neu[i]===+unten?1/Math.hypot(neu[i+1]-x,neu[i+2]-y,neu[i+3]-z):0
  let summe=dichte(alt.unten,alt.x,alt.y,alt.z)
  for(let j=0;j<neu.length;j+=7)if(i!==j)summe+=dichte(neu[j],neu[j+1],neu[j+2],neu[j+3])
  if(summe>max){weg=i;max=summe}
 }
 neu.splice(weg,7)
 return neu
}
// Grosse, mehrfach getroffene Stellen und sichtbare Ausrüstung behalten.
// Nur unter gleichwertigen Spuren entscheidet das Alter. Die zuletzt
// eingetroffene Spur bleibt immer sichtbar und aktualisiert den Shader.
function platz(liste){
 let index=0,min=Infinity
 for(let i=0;i<liste.length;i++){
  const a=liste[i]
  const wert=a.r+.026*((a.stufe52||1)-1)+
   (a.art==='metall'?.09:a.art==='gross'||a.art==='spreng'?.06:a.art==='aus'?.042:0)+
   (a.zone==='head'?.05:0)+(a.koerner?.length||0)*.0015
  if(wert<min){index=i;min=wert}
 }
 liste.splice(index,1)
}
const eintritt=art=>art==='gross'||art==='loch'
function merken(liste,a){
 // Eine Garbe teilt sich je Zone ein Muster. Überlappende Stellen
 // verschmelzen auch bei Einzelschüssen, Ein- und Austritt nie.
 const i=liste.findIndex(b=>a.zone===b.zone&&(a.art===b.art||eintritt(a.art)&&eintritt(b.art))&&(
  a.garbe&&a.garbe===b.garbe||a.detail===b.detail&&a.unten===b.unten&&
  a.nx*b.nx+a.ny*b.ny+a.nz*b.nz>.51&&Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)<.053))
 if(i>=0){
  const [alt]=liste.splice(i,1)
  // Ein zweiter Einschlag reisst die alte Stelle erneut auf. Körner
  // derselben Garbe teilen ihre Fläche, aber zählen als ein Treffer.
  const selbe=a.garbe&&a.garbe===alt.garbe
  const stufe52=Math.min(5,(alt.stufe52||1)+(selbe?0:1))
  const plus=selbe?.009:.009+.004*stufe52
  const k=selbe&&a.art==='garbe'&&koerner(alt,a)
  // Die neue Richtung gehört zum neuen Treffer. Ein kleineres Geschoss
  // schliesst aber keinen bereits vorhandenen grossen Ausriss.
  if(alt.art==='gross'&&a.art==='loch'){a.art='gross';a.form54='ausriss'}
  a={...(selbe?alt:a),zeit:a.zeit,stufe52,r:Math.min(.146,Math.max(alt.r,a.r)+plus)}
  if(k)a.koerner=k
  if(!selbe)a.alt56=alt.alt56??alt.zeit
 }
 a.r=kurz(a.r)
 if(liste.length>=wundenLimit53)platz(liste)
 liste.push(a)
}

// Höchstens zwei kleinere Spuren auf weiteren exponierten Stellen.
// Sie verändern weder Wundversorgung, Lebenspunkte noch Trefferzahl.
function splitter56(s,e,p,o,feld,zone,liste,dir){
 let frei=2
 const werte=o.exposure||o.kornfeld56
 const minimum=Math.max(6,werte[feld[0]]*.43)
 for(const k of feld){
  const druck=werte[k]
  if(druck<minimum)break
  // Ein gerade abgelöstes Teil trägt die Spur in seiner lokalen Pose.
  if(k===zone||e.impact.missing[k]&&!e.impact.schnitt52?.[k]&&!e.parts?.[k])continue
  const at=p[k],normal=o.source?norm(diff(o.source,at)):{x:-dir.x,y:-dir.y,z:-dir.z}
  const detail=trefferdetail(e,p,k,at,{x:-normal.x,y:-normal.y,z:-normal.z},null,s.t)
  const schutz=k==='head'&&(!e.helmetOff||e.visor>0)||k==='chest'&&e.vest>0&&detail!=='back'
  const spur={...lokal(p,k,at,normal,e.impact.schnitt52?.[k]),art:schutz?'metall':'splitter',
   detail:schutz?k==='head'?'helmet':'vest':detail,r:Math.min(.073,.037+druck*.00056),zeit:s.t,garbe:''}
  merken(liste,spur)
  if(!--frei)break
 }
}

export function wunde(s,e,h,o,p,feld){
 if(!h||!p||e.ko||o.ko||o.thermal||h.load==='soft'||h.material==='shield'||o.contact?.zone==='shield'||
   !(o.direct||o.explosive)||!zonen.includes(h.zone))return
 const {zone,point}=h
 if(!o.direct&&feld?.length===0)return
 if(e.impact.missing[zone]&&!e.impact.schnitt52?.[zone]&&!e.parts?.[zone]&&
   !(zone==='head'&&(h.headBreak||h.detail==='helmet'&&e.parts?.helmet)))return
 const {id,load}=h
 const w=e.impact,profil=profile[load==='slug'?'slug':id]
 const schrot=h.garbe52||h.serie&&w.shot?.id===h.serie
 const detail=h.detail
 const metall=h.material==='plate'&&e.vest>0||h.material==='belt'||h.material==='visor'||detail==='helmet'
 const gross=profil?.grosskaliber&&h.stress>=80||load==='slug'&&h.stress>=92
 const art=metall?'metall':o.explosive?'spreng':schrot?'garbe':gross?'gross':'loch'
 const r=metall?.058:o.explosive?.119:schrot?.063:gross?.111:grenze(.04+(h.stress||0)*.00039,.044,.112)
 const dir=norm(h.dir),ein={x:-dir.x,y:-dir.y,z:-dir.z}
 const liste=w.spuren??=[]
 if(feld?.length)splitter56(s,e,p,o,feld,zone,liste,dir)
 const rest=h.sever?null:w.schnitt52?.[zone]
 const spur={...lokal(p,zone,point,ein,rest),art,r,zeit:s.t,garbe:schrot?h.serie:''}
 // Das Gewebe behält den Einschlagstyp auch nach dem nächsten Treffer.
 if(!metall&&!schrot)spur.form54=o.explosive?'stern':gross?'ausriss':
  ['bow','compound','nail','rivet','harpoon','luchs'].includes(h.id)?'schlitz':
  load==='fire'||load==='dragon'?'brand':o.hard||load==='armor'?'hart':'rund'
 if(detail)spur.detail=detail
 if(zone==='head'&&h.kopf52)spur.kopf52=h.kopf52
 merken(liste,spur)
 // Nur ein bestätigter hinterer Schnitt bei einem kräftigen, direkten
 // Geschoss. Kein zweiter Schaden, kein Austritt aus einer Deckungsmarke.
 if(metall||o.explosive||schrot||!o.velocity||o.contact?.zone!==zone||!(o.contact.grade>=.62)||
    !(profil?.praezision&&h.stress>=105||gross||o.hard&&h.stress>=78))return
 const aus=austritt(p,zone,point,dir,h.sever?null:w)
 if(aus)merken(liste,{...lokal(p,zone,aus,dir,rest),art:'aus',r:r*1.26,zeit:s.t,garbe:''})
}

// Treffer auf ruhenden Körpern haben keinen zweiten Schadenspfad. Der
// letzte lebende Kontakt, Kill, Inventar und Fortschritt bleiben unangetastet.
export function nachwunde52(s,e,p,zone,at,v,a,grade=1){
 const load=a.load||'normal',profil=profile[load==='slug'?'slug':a.id]
 if(!p||e.hp||e.ko||e.kind==='boss'||s.duel||s.rules?.includes('friedlich')||!zonen.includes(zone)||
    a.thermal||a.explosive||load==='soft'||load==='explosive'||!profil&&a.id!=='harpoon')return
 const w=e.impact??={damage:{armL:0,armR:0,legL:0,legR:0},missing:{},hand:1,posture:'stand',
  sidearm:false,pistol:false,clock:s.t}
 if(w.missing[zone]&&!w.schnitt52?.[zone])return
 const material=zone==='head'&&e.visor>0?'visor':'body'
 const detail=trefferdetail(e,p,zone,at,v,material,s.t)
 const stress=(profil?.stress||68)*(a.through?.52:1)*(grade<.48?.26+grade:1)
 const h={id:a.id,load,detail,stress,zone,point:at,dir:v,material,garbe52:!!profil?.schrot,
  serie:'nach/'+a.id+'/'+(a.serial??s.t)}
 const antwort={detail,abtrennen:false,headBreak:false}
 if(zone==='head')antwort.kopf52=h.kopf52=w.kopf52=kopfkontakt52(p,at,v,material)
 wunde(s,e,h,{direct:true,velocity:v,hard:a.hard,contact:{zone,grade}},p)
 if(grade<.48||a.through)return antwort
 const kraeftig=profil?.praezision||load==='slug'
 if(zone==='head'&&!e.visor&&(kraeftig||profil?.grosskaliber)){
  if(!e.helmetOff){
   e.helmetOff=true;e.helmAb=s.t;antwort.helmAb=true
  }
  w.missing.head=true;w.bruch53=profil?.grosskaliber?'gross':'punkt';antwort.headBreak=true
  antwort.kopfStufe=profil?.grosskaliber?3:2
  russVerlust52(e,zone)
 }else if(glied(zone)&&kraeftig&&stress>=100&&trennen53(e,zone,detail)){
  russVerlust52(e,zone)
  antwort.abtrennen=true
 }
 return antwort
}

// Für liegende Körper ersetzt der Hüftknoten die Bauchkapsel.
// Die Kontakthistorie des lebenden Ziels und die Wertung bleiben erhalten.
export function druckwunde53(s,e,p,source,reach,power){
 if(!p||!e.impact||e.hp||e.ko||e.kind==='boss'||s.duel||s.rules?.includes('friedlich'))return
 const pose={...p,abdomen:p.hip}
 const {exposure}=exponiert(s,e,source,reach,power*10,null,pose)
 const o={explosive:true,source,exposure},feld=druckfeld56(e,o),zone=feld[0]
 if(!zone||exposure[zone]<=20)return
 const point=pose[zone],dir=druckrichtung(source,point,e.yaw)
 const material=zone==='head'&&e.visor>0?'visor':'body'
 const detail=trefferdetail(e,pose,zone,point,dir,material,s.t)
 const h={id:'druck',zone,detail,point,dir,stress:exposure[zone],material}
 if(zone==='head')h.kopf52=kopfkontakt52(pose,point,dir,material)
 wunde(s,e,h,o,pose,feld)
}

function gueltigeKoerner(a){
 const k=a.koerner
 if(k===undefined)return true
 if(a.art!=='garbe'||!a.garbe||!Array.isArray(k)||!k.length||k.length>21||k.length%7)return false
 for(let i=0;i<k.length;i+=7){
  if(k[i]!==0&&!(k[i]===1&&glied(a.zone)))return false
  for(let j=1;j<=6;j++)if(!Number.isFinite(k[i+j])||Math.abs(k[i+j])>(j>3?1:j===2?.52:.224))return false
  if(Math.abs(Math.hypot(k[i+4],k[i+5],k[i+6])-1)>.001)return false
 }
 return true
}
export function gueltigeWunden(s,e){
 const spuren=e.impact?.spuren
 if(spuren===undefined)return true
 const ok=(k,v)=>Number.isFinite(k)&&Math.abs(k)<=v
 return Array.isArray(spuren)&&spuren.length<=wundenLimit53&&spuren.every(a=>a&&zonen.includes(a.zone)&&
  typeof a.unten==='boolean'&&(!a.unten||glied(a.zone))&&
  ok(a.x,.224)&&ok(a.y,.52)&&ok(a.z,.224)&&ok(a.nx,1)&&ok(a.ny,1)&&ok(a.nz,1)&&Math.abs(Math.hypot(a.nx,a.ny,a.nz)-1)<.001&&
  (a.stufe52===undefined||Number.isInteger(a.stufe52)&&a.stufe52>=1&&a.stufe52<=5)&&
  (a.alt56===undefined||a.stufe52>=2&&Number.isFinite(a.alt56)&&a.alt56>=0&&a.alt56<=a.zeit)&&
  (a.form54===undefined||['stern','ausriss','schlitz','brand','hart','rund'].includes(a.form54))&&
  gueltigesDetail(a)&&gueltigeKoerner(a)&&['loch','metall','spreng','garbe','aus','gross','splitter'].includes(a.art)&&ok(a.r,.146)&&a.r>=.04&&
  ok(a.zeit,s.t+.001)&&a.zeit>=0&&typeof a.garbe==='string'&&a.garbe.length<=96)
}
