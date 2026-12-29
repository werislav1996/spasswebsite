import {karte,untergrund} from './swiss-karte.js'
import {dist,len,clear,eyes,face,angle,clamp,add,vec} from './space.js'
import {gang,naechster,gesperrt} from './swiss-wege.js'
import {profil} from './swiss-profil.js'
import {detach} from './dienst-wege.js'

const pos=({x,y,z})=>({x,y,z})
export function erreicht(s,e,ziel,radius){
 if(!ziel||Math.abs(ziel.y-e.y)>.34||len(e,ziel)>=radius)return false
 if(e.x===ziel.x&&e.z===ziel.z&&e.y===ziel.y)return true
 if(radius>.36){
  const m=karte(s.op),r=untergrund(m,ziel.x,ziel.z,ziel.y,true)
  if(r?.inside&&(Math.abs(e.x-r.x)>r.w/2+.02||Math.abs(e.z-r.z)>r.d/2+.02))return false
 }
 return clear(s,eyes(e),eyes(ziel))&&gang(s,e,ziel)
}
export function spur(s,e,ort,art){
 if(!s.sw||!ort)return
 const a=e.spur??={},q={...pos(ort),art,t:s.t}
 if(art==='sight'){
  if(a.marsch&&!a.marsch.sichern&&Math.abs(q.y-e.y)>.32)a.aufholen=s.t
  if(a.sicht&&s.t-a.sicht.t<.25&&dist(a.sicht,q)>.03)a.richtung=Math.atan2(q.x-a.sicht.x,a.sicht.z-q.z)
  a.sicht=q
  const tor=karte(s.op).near(q.x,q.z).find(p=>p.door!=null&&len(p,q)<.83)
  if(tor)a.durchgang={id:tor.door,t:s.t}
 }else if(art==='radio'||art==='call')a.meldung=q
 else a.geraeusch=q
 if(art==='sight'||!a.hinweis||len(a.hinweis,q)>1.35||a.hinweis.art!==art)delete a.marsch
 a.hinweis=q
 delete a.suche
}

// Nur Figuren mit derselben Meldung konkurrieren um die Verfolgung.
// Die anderen beobachten ihren nächsten Zugang, besonders Pflichtposten.
function sichern(s,e,h){
 if(e.sw.rang||e.kind==='sniper'||e.sw.reserve&&s.sw.reserve[e.group-7]?.status==='bereit')return true
 if(h.art==='sight'||e.spur.sicht?.t>s.t-5)return false
 const grenze=s.difficulty==='easy'?1:2
 let vor=0
 const rang=q=>len(q,h)+(['patrol','hunter','breach'].includes(q.sw.rolle)?0:5)
 const mein=rang(e)
 for(const o of s.enemies){
  if(e===o||!o.hp||o.board||o.resigned||o.escaped||o.stun>s.t||o.schlaf||o.sw.rang||o.kind==='sniper'||
     !o.spur?.hinweis||s.t-o.spur.hinweis.t>3||len(o.spur.hinweis,h)>5||len(o,e)>39)continue
  const r=rang(o)
  if((r<mein||r===mein&&o.id<e.id)&&++vor>=grenze)return true
 }
 return false
}
function zurueck(s,e){
 e.state='return';e.suspicion=0;e.walk=0;e.stall=0;e.think=0;e.route=[]
 e.heardUntil=s.t+2.3
 delete e.evidence;delete e.klinke;delete e.zugang;delete e.wegGesperrt
}
// Im Réduit und am Flugplatz durchsucht eine Wache den letzten
// Sichtort. Nachrücker besetzen verschiedene zugängliche Abzweige.
function gemeinsam(s){return s.sw.n===8||s.sw.n===10}
function belegt(s,e,p){
 return gemeinsam(s)&&s.enemies.some(o=>o!==e&&o.hp&&!o.drillAbsent&&!o.escaped&&!o.resigned&&
  o.spur?.suche?.ende>s.t&&len(o.spur.suche.ziel||o,p)<1.32)
}
function zugang(s,e,h){
 const m=karte(s.op),k=naechster(m,e,s)
 if(!k)return
 let ziel,best=Infinity
 for(const [j] of m.links[k.i]){
  const p=m.points[j],tor=p.door!=null,treppe=Math.abs(k.y-p.y)>.34
  if(tor&&gesperrt(s,p.door))continue
  // Die nächste Wegmarke kann am anderen Ende einer Halle liegen.
  // Nur den Ansatz des Weges belegen, neben der Tür bzw. am Treppenfuss.
  const a=face(k,p),abstand=treppe?-.65:Math.min(3.6,dist(k,p)-(tor?1.2:0))
  for(const seite of [1,-1]){
   const ort=add(add(pos(k),vec(a),abstand),vec(a+Math.PI/2),seite*(treppe?2.1:1.16))
   const d=len(ort,e),wert=d-(treppe&&s.sw.n===8?7:tor?5:0)
   if(d>5.2||wert>=best||len(ort,h)<1.95||belegt(s,e,ort)||!gang(s,e,ort))continue
   best=wert;ziel=ort
  }
 }
 return ziel
}
function umsehen(s,e,a){
 const m=karte(s.op),q=a.suche,v=a.richtung??face(e,a.hinweis),k=naechster(m,e,s)
 // Zuerst den letzten Laufsinn und einen angrenzenden realen Durchgang
 // prüfen. Bei längerem Suchen kommen die seitlichen Wege dazu.
 const kandidaten=[]
 if(k)for(const [j] of m.links[k.i]){
  const p=m.points[j]
  if(len(e,p)>5.2||len(e,p)<.61||p.door!=null&&gesperrt(s,p.door)||!gang(s,e,p,p.door))continue
  if(!belegt(s,e,p))kandidaten.push(p)
 }
 kandidaten.sort((b,c)=>Math.abs(angle(face(e,b)-v))-Math.abs(angle(face(e,c)-v)))
 if(q.runde===0&&kandidaten.length)return pos(kandidaten[0])
 const seite=(e.id+q.runde)%2?-1:1
 for(const turn of [1.23*seite,-1.23*seite,2.4*seite,0]){
  const p=add(pos(q.ort),vec(v+turn),2.91)
  if(gang(s,e,p)&&len(p,e)>.84&&!belegt(s,e,p))return p
 }
}
function untersuchen(s,e,a,dt,emit,order){
 const q=a.suche,t=s.t
 if(t>=q.ende){zurueck(s,e);return}
 if(!q.sichern&&q.naechste<=t){
  q.ziel=umsehen(s,e,a)
  q.runde++;q.naechste=t+3.75;e.think=0;e.route=[]
 }
 if(q.ziel&&!erreicht(s,e,q.ziel,.49)&&!e.wegGesperrt)order(s,e,q.ziel,1.58,dt,emit)
 else{
  const blick=q.sichern?face(e,a.hinweis):a.richtung??face(e,q.ort)
  e.yaw+=clamp(angle(blick+Math.sin((t-q.beginn)*1.76)*1.47-e.yaw),-dt*3.2,dt*3.2)
 }
}
function ankunft(s,e,a,sichern){
 const ende=s.t+profil(s).suche
 a.suche={beginn:s.t,ende,ort:pos(e),naechste:s.t+.54,runde:0,sichern}
 delete a.marsch
 e.state='search';e.until=ende;e.heardUntil=ende;e.think=0;e.walk=0;e.route=[]
 delete e.klinke
}
// Diese Funktion erhält keine Live-Position von Martin. Nur ein neues
// Ereignis aus sense, Gehör oder Meldedienst ändert den Ort des Anmarschs.
export function verfolgen(s,e,dt,emit,order){
 const t=s.t
 if(e.visible||e.wind||e.withdrawUntil>t||e.reload>t||!['inspect','search','combat'].includes(e.state)||
    e.state==='combat'&&t-e.lastSeen<.5||e.examining!=null&&e.examUntil>t)return false
 if(e.einsatz&&e.dispatch&&(!e.spur?.sicht||t-e.spur.sicht.t>3)&&!e.spur?.marsch&&
    !(gemeinsam(s)&&e.spur?.suche?.sichern&&e.spur.suche.ende>t)){
  e.state='patrol';e.think=0;e.route=[]
  return false
 }
 if(!e.spur?.hinweis){
  if(!e.goal){zurueck(s,e);return true}
  spur(s,e,e.goal,e.evidence==='sight'?'sight':'sound')
 }
 const a=e.spur,h=a.hinweis
 if(a.suche){untersuchen(s,e,a,dt,emit,order);return true}
 if(!a.marsch){
  detach(s,e)
  e.cover=e.flank=null;e.think=0;e.route=[];e.stall=0
  delete e.zugang;delete e.wegGesperrt;delete e.tactic
  a.marsch={beginn:t,fortschritt:t,von:pos(e),sichern:sichern(s,e,h)}
 }
 const r=a.marsch
 if(e.state==='combat'&&t-e.lastSeen>1.23)e.state='inspect'
 if(erreicht(s,e,h,.67)&&!(e.state==='combat'&&t-e.lastSeen<1.21)){
  ankunft(s,e,a,false);return true
 }
 if(r.sichern||e.zugang&&erreicht(s,e,e.zugang,.56)||t>r.frist||t-r.fortschritt>5.4){
  ankunft(s,e,a,true);return true
 }
 if(gemeinsam(s)&&h.art==='sight'&&len(e,h)>2&&len(e,h)<7&&s.enemies.some(o=>
    o!==e&&o.hp&&!o.board&&!o.drillAbsent&&!o.resigned&&!o.escaped&&o.stun<=t&&
    o.spur?.hinweis?.art==='sight'&&Math.abs(o.spur.hinweis.t-h.t)<2&&len(o.spur.hinweis,h)<2&&
    (o.spur.marsch&&!o.spur.marsch.sichern||o.spur.suche?.ende>t&&!o.spur.suche.sichern)&&len(o,h)<1.95)){
  ankunft(s,e,a,true)
  a.suche.ziel=zugang(s,e,h)
  return true
 }
 order(s,e,h,e.shield?2.18:e.sw.rolle==='heavy'?1.84:e.spotted?3.26:2.72,dt,emit,fortschritt)
 return true
}
// Die Route steht erst nach dem gemeinsamen Vorrücken fest.
function fortschritt(s,e,h){
 const r=e.spur?.marsch,t=s.t
 if(!r)return
 if(r.frist==null||len(e,r.von)>.65){
  let dauer=0,vor=e
  for(const p of e.route){
   dauer+=len(vor,p)/1.1
   if(p.door!=null&&!s.sw.doors[p.door].ziel)dauer+=.65
   vor=p
  }
  // Auch rückwärts zum selben Graphpunkt zu pendeln ist Stillstand.
  // Nur ein kürzer werdender Restweg verlängert die Fortschrittsfrist.
  dauer+=len(vor,e.zugang||h)/1.1
  r.von=pos(e)
  if(r.rest==null||dauer<r.rest-.28){r.fortschritt=t;r.rest=dauer}
  r.frist??=t+Math.min(240,Math.max(dauer,len(e,h)/1.1)+8)
  e.until=r.frist
 }
}

// Altspeicher ohne Spur bleiben gültig. Eine neu gespeicherte Suche
// muss zur Stufe und zu genau einem früheren Ereignis passen.
export function gueltigeSpur(s,e,m,zeit,position){
 const tor=i=>Number.isInteger(i)&&i>=0&&i<m.doors.length
 const k=e.klinke,d=e.durchlass,a=e.spur
 if(k&&(!tor(k.id)||!zeit(k.beginn))||
    d&&(!tor(d.id)||!Number.isFinite(d.bis)||d.bis<0||d.bis>s.t+.47)||
    e.zugang&&!position(e.zugang)||e.wegGesperrt!=null&&typeof e.wegGesperrt!=='boolean')return false
 if(a===undefined)return true
 const info=(q,arten)=>q&&zeit(q.t)&&arten.includes(q.art)&&position(q)
 if(!a||!info(a.hinweis,['sight','sound','call','radio','shot','explosion'])||
    a.sicht&&!info(a.sicht,['sight'])||a.meldung&&!info(a.meldung,['call','radio'])||
    a.geraeusch&&!info(a.geraeusch,['sound','shot','explosion'])||
    a.richtung!=null&&(!Number.isFinite(a.richtung)||Math.abs(a.richtung)>Math.PI)||
    a.aufholen!=null&&!zeit(a.aufholen)||a.durchgang&&(!tor(a.durchgang.id)||!zeit(a.durchgang.t)))return false
 const h=a.hinweis,quelle=h.art==='sight'?a.sicht:['call','radio'].includes(h.art)?a.meldung:a.geraeusch
 if(!quelle||h.t!==quelle.t||h.art!==quelle.art||len(quelle,h)>.001)return false
 const r=a.marsch,q=a.suche
 if(r&&(q||!zeit(r.beginn)||!zeit(r.fortschritt)||r.fortschritt<r.beginn||!position(r.von)||
    typeof r.sichern!=='boolean'||!Number.isFinite(r.rest)||r.rest<0||r.rest>1e5||
    !Number.isFinite(r.frist)||r.frist<r.beginn||r.frist>r.beginn+240.01))return false
 return !q||zeit(q.beginn)&&q.beginn>=h.t&&Number.isFinite(q.ende)&&Math.abs(q.ende-q.beginn-profil(s).suche)<.001&&
  position(q.ort)&&(!q.ziel||position(q.ziel))&&typeof q.sichern==='boolean'&&Number.isInteger(q.runde)&&q.runde>=0&&q.runde<=5&&
  Number.isFinite(q.naechste)&&q.naechste>=q.beginn&&q.naechste<=q.ende+3.76
}
