// Die Fernoptik besitzt keine zweite Spielwelt. Wagen, Aussteiger und
// Zufahrten benutzen dieselben Koordinaten wie der Fussweg in Schattenried.
import {angle,clamp,dist,face,sound,stand} from './space.js'
import {achse,sitz} from './swiss-fuhrpark.js'
import {platzfunk} from './audio/platzfunk.js'
import {platzposten} from './swiss-dienstplan.js'

export const umlaufzeit=112
const p=(x,z,y=0)=>({x,y,z})
const marke=(id,text,art,o,h)=>({id,text,art,x:o.x,y:o.y+h,z:o.z})
const dienst='swiss10/dienst'
const von=s=>s.sw.flugplatz
const wagen=(s,id)=>s.sw.konvoi.find(v=>v.id==='swiss10/'+id)
const lebt=e=>e?.hp>0&&!e.resigned&&!e.escaped
const fahrbereit=(s,w)=>w?.hp>0&&!w.escaped&&lebt(s.enemies[w.sitze[0]])&&
 ['bereit','anfahren','unterwegs'].includes(w.zustand)
const offen=s=>['escort','R3'].filter(k=>fahrbereit(s,wagen(s,k)))
const angriff=[16,17,18,19,20,21,25,26,27]
const punkt=(a,b,u)=>p(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u,a.y+(b.y-a.y)*u)
function linie(...punkte){
 const weg=punkte.map(([x,z])=>p(x,z))
 let meter=0
 for(const [i,q] of weg.entries()){
  if(i)meter+=Math.hypot(q.x-weg[i-1].x,q.z-weg[i-1].z)
  q.m=meter
 }
 return weg
}
const start=[-31,108],halt=[-31,75],tor=[-67,-10.5]
const kurse={
 vorfeld:linie(start,halt),
 rollweg:linie(start,halt,[-31,66],[-32,63],[-35,60],[-38,59],[-59,59],[-63,58],[-66,55],[-67,51],tor),
 schutz:linie(start,halt,[-31,35],[-32,31],[-35,28],[-38,27],[-59,27],[-63,26],[-66,23],[-67,19],tor)
}
function ort(weg,m){
 let i=1
 while(i+1<weg.length&&weg[i].m<m)i++
 const a=weg[i-1],b=weg[i],u=clamp((m-a.m)/(b.m-a.m))
 return {...punkt(a,b,u),yaw:face(a,b)}
}
const fuss=[-1,1,0].map((seite,i)=>linie(
 [tor[0]+(i?1.68:-1.68),tor[1]+(i===2?-.303:-1.4535)],
 [-67+seite*1.16,-15.9],[-67+seite*1.11,-23.5],[-69,-27+seite*1.08],
 [-96,-27+seite*1.08],[-106-i*1.58,-27+seite*1.6]))
const angekommen=f=>f.fuss.every((m,i)=>m>=fuss[i].at(-1).m)
export function bodencrew(f,i){
 const w=f.wagen,m=f.fuss[i]
 if(!m){
  const von=sitz(w,i),u=clamp((f.ausladen-.8-i*1.15)/1.12)
  return {...punkt(von,fuss[i][0],u),yaw:w.yaw+(i?1:-1)*Math.PI/2*Math.sin(Math.PI*u),duck:(1-u)*.48,schritt:u*Math.PI*3}
 }
 return {...ort(fuss[i],m),duck:0,schritt:m>=fuss[i].at(-1).m?0:m*3.7}
}
function melden(s,emit,id){
 const f=von(s)
 if(Object.hasOwn(f.funk,id))return
 f.funk[id]=f.sekunden
 if(s.sw.seat==='ac'||['sicher','ende','schaden','gefahr','geleit','van','auto'].includes(id)){
  sound(emit,'radio')
  emit({type:'say',key:'platz_'+id,speaker:'Flugplatz',text:platzfunk[id],interrupt:['auftrag','abbruch','abzug'].includes(id)})
 }
}
export function platzBereit(s,v){
 v.platzVersion=1
 const w={id:dienst,kind:'van',hp:194,maxHP:194,door:0,speed:0,strecke:0,bremslicht:false,
  sitze:['B1','B2','B3'],...ort(kurse.vorfeld,0)}
 return s.sw.flugplatz={start:null,sekunden:0,ergebnis:'offen',abbruch:null,ende:null,
  kurs:'vorfeld',wagen:w,ausladen:0,fuss:[0,0,0],funk:{},befehle:{},blockiert:false,stau:0}
}
export function platzStart(s,v,emit){
 const f=von(s)||platzBereit(s,v)
 f.start=s.t
 melden(s,emit,'auftrag')
 return p(-33,90)
}
// Entscheidend ist die reale Besetzung der Schneise, auch wenn der Bus
// bereits ausgebrannt ist. Nur eine tatsächlich ausgestiegene Wache sperrt.
export function sperrposten(s){
 return angriff.map(i=>s.enemies[i]).filter(e=>lebt(e)&&!e.board&&!e.disarmed&&!e.ko&&
  e.y<2&&e.stun<=s.t&&((e.x>-92&&e.x<5&&e.z>=42&&e.z<=79)||
  (Math.abs(e.x+67)<9&&e.z>21&&e.z<42)))
}
// Die Kolonne bleibt bei einem vorzeitigen Aufstehen in Bewegung.
export function platzAbfahrt(s){
 const f=von(s)
 return f?.start!=null?f.sekunden>=56:s.sw.belegt==='ac'
}
export function platzEnde(s,emit,orbit=false){
 const f=von(s)
 if(!f||f.ende!=null)return
 f.ende=orbit?umlaufzeit:f.sekunden
 if(!orbit&&!f.alt&&!flugauftrag(s).fertig){
  f.abbruch=f.sekunden
  if(f.ergebnis==='offen'){
   f.ergebnis='abbruch';melden(s,emit,'abbruch')
  }else melden(s,emit,'abzug')
 }
 if(orbit&&f.ergebnis==='offen')f.ergebnis='ausfall'
 s.sw.passed.ac=true
}
export function platzTreffer(s,schaden,emit){
 const f=von(s)
 if(!f||f.alt||f.wagen.hp<=0||!(schaden>0)||!Number.isFinite(schaden))return false
 const w=f.wagen
 w.hp=Math.max(0,w.hp-schaden);w.hit=s.t
 if(!w.hp){
  w.speed=0
  emit({type:'boom',pos:achse(w,0,0,1),klasse:2,ball:1.55,mat:'metal'})
  if(f.ausladen<4.22&&f.ergebnis==='offen'){
   f.ergebnis='ausfall'
   if(f.start!=null)melden(s,emit,'schaden')
  }
 }
 return true
}
function aufbieten(s,f,erteile,emit){
 const t=f.sekunden
 const rueckzug=f.ergebnis==='abbruch'||f.ergebnis==='ausfall'||f.kurs==='schutz'
 let abwehr=0
 for(const id of angriff){
  const e=s.enemies[id]
  if(!lebt(e)||e.board||e.ko||e.disarmed)continue
  let ziel
  const art=id<=17?'hofbus':id>=25?'ausladen':id>=20?'tank':null
  if(rueckzug&&t>=46){
   abwehr++
   ziel=e.x< -41?['Rollweg','Stopplinie',...platzposten.rueckweg]:platzposten.rueckweg
  }else if(art&&t>=(art==='tank'?12:0)){
   const route=platzposten[art]
   // Die zweite Reihe hält an der Deckung, falls schon jemand sperrt.
   ziel=e.sw.wache===0||f.blockiert?route.slice(0,1):route
  }
  if(!ziel||f.befehle[id]===ziel.at(-1)||e.visible||e.state==='combat')continue
  f.befehle[id]=ziel.at(-1)
  erteile(s,e,ziel)
 }
 if(abwehr&&t>76)melden(s,emit,'gefahr')
}
function fahren(s,f,dt,emit){
 const w=f.wagen,weg=kurse[f.kurs],rest=weg.at(-1).m-w.strecke
 if(!w.hp&&f.ausladen<4.22){
  // Bereits ausgestiegene Mitglieder bleiben sichtbar und laufen zur Halle.
  for(let i=0;i<3;i++)if(f.fuss[i])f.fuss[i]=Math.min(fuss[i].at(-1).m,f.fuss[i]+3.42*dt)
  return
 }
 if(rest<.001){
  w.speed=0;w.bremslicht=true
  if(f.kurs==='vorfeld'){
   const besetzt=sperrposten(s).length>0
   if(besetzt&&f.sekunden<63){
    f.blockiert=true;melden(s,emit,'sperre')
    return
   }
   f.kurs=besetzt?'schutz':'rollweg';f.blockiert=false
   melden(s,emit,besetzt?'umweg':'weiter')
   return
  }
  melden(s,emit,'ausstieg')
  f.ausladen=Math.min(60,f.ausladen+dt)
  w.door=clamp(f.ausladen/.74)
  for(const i of [0,1,2]){
   if(f.ausladen<1.92+1.15*i)continue
   f.fuss[i]=Math.min(fuss[i].at(-1).m,f.fuss[i]+3.42*dt)
  }
  if(angekommen(f)&&f.ergebnis==='offen'){
   f.ergebnis=f.kurs==='schutz'?'ausfall':'sicher'
   melden(s,emit,f.ergebnis==='sicher'?'sicher':'ende')
  }
  return
 }
 const tempo=Math.min(5.55,w.speed+2.3*dt,Math.sqrt(2*3.7*rest)+.05)
 const m=w.strecke+Math.min(rest,dt*tempo),q=ort(weg,m)
 q.yaw=w.yaw+clamp(angle(q.yaw-w.yaw),-1.67*dt,1.67*dt)
 // Die gesamte Breite der Vorderachse muss auf der Betriebsstrasse frei sein.
 for(const x of [-.94,0,.94]){
  const a=achse(q,x,-2.64)
  if(!stand(s,a.x,0,a.z,.16,2.42,b=>b.fahrzeug===dienst)){
   f.stau+=dt;w.speed=0;w.bremslicht=true;return
  }
 }
 w.bremslicht=tempo<w.speed
 Object.assign(w,q,{speed:tempo,strecke:m});f.stau=0
}
export function platzSchritt(s,dt,emit,erteile){
 const f=von(s)
 if(f?.start==null||!dt)return
 f.sekunden=Math.min(umlaufzeit,s.t-f.start)
 if(f.alt)return
 const t=f.sekunden
 if(t>=15&&f.wagen.hp)melden(s,emit,'fahrt')
 if(!f.wagen.hp&&f.ergebnis==='ausfall'&&t>=4)melden(s,emit,'schaden')
 if(t>=15&&!angekommen(f))fahren(s,f,dt,emit)
 if(t>=55&&!f.ansage){
  const autos=offen(s)
  f.ansage=true
  if(autos.length)melden(s,emit,autos.length===2?'geleit':autos[0]==='R3'?'auto':'van')
 }
 aufbieten(s,f,erteile,emit)
}
export function flugauftrag(s){
 const f=von(s),marker=[]
 const sekunden=f?.sekunden||0,rest=Math.max(0,umlaufzeit-sekunden)
 const ergebnis=f?.ergebnis||'offen',offene=offen(s),gerettet=f&&angekommen(f)
 if(f?.alt)return {auftrag:'Geleit Richtung Thun',sekunden,rest,marker,fertig:sekunden>=umlaufzeit*.52,ergebnis}
 const fertig=!!f&&(gerettet||ergebnis==='ausfall')&&!offene.length||sekunden>=umlaufzeit
 let auftrag='Rollweg freihalten'
 if(f){
  const crew=f.ausladen>1.92?bodencrew(f,0):f.wagen
  if(!gerettet&&f.wagen.hp)marker.push(marke('dienst','CREW','crew',crew,crew===f.wagen?2.58:1.64))
  marker.push(marke('west','WESTHANGAR','hangar',p(-135,-27),13.18))
  if(sekunden>=55&&sekunden<=65)for(const id of offene)marker.push(marke(id,id==='R3'?'R3':'GELEIT','geleit',wagen(s,id),2.52))
  auftrag=gerettet?'Crew in Sicherheit':!f.wagen.hp&&f.ausladen<4.22?'Dienstwagen ausgefallen':f.blockiert?'Rollweg blockiert':
   f.ausladen?'Crew am Hangartor':f.kurs==='schutz'?'Crew auf der Schutzspur':f.kurs==='rollweg'?'Werkbucht sichern':auftrag
 }
 if(sekunden>=55&&offene.length)auftrag+=' · Geleit '+offene.length
 if(fertig)auftrag+=' · Aufstehen'
 return {auftrag,sekunden,rest,marker,fertig,ergebnis}
}
export function flugbericht(s,anzahl){
 const f=von(s)
 const text=f?.alt?'':f?.ergebnis==='sicher'?'Die Bodencrew hat den Westhangar über den Rollweg erreicht.':
  f?.ergebnis==='abbruch'?'Martin hat den Luftschutz vorzeitig beendet.':
  !f?.wagen.hp&&f.ausladen<4.22?'Der Dienstwagen fiel vor der Ankunft aus.':
  f?.kurs==='schutz'?'Der Rollweg blieb besetzt. Die Bodencrew musste auf die Schutzspur ausweichen.':
  'Beim Ende des Orbits war der Zugang zum Westhangar noch nicht gesichert.'
 const abzug=f?.abbruch!=null&&f.ergebnis!=='abbruch'?' Martin hat die Geleitverfolgung abgebrochen.':''
 return (text+abzug+' '+['Kein Begleitwagen erreicht Thun einsatzbereit.','Ein Begleitwagen erreicht Thun einsatzbereit.','Beide Begleitwagen erreichen Thun einsatzbereit.'][anzahl]).trim()
}
const zahl=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max
export function pruefeFlugplatz(s,v,laenge){
 let f=von(s)
 const zeit=v.meter/laenge*umlaufzeit,vor=['bereit','ein'].includes(v.state),fertig=['halt','aus','abgestellt'].includes(v.state)
 if(v.platzVersion===undefined&&f===undefined){
  // Einen bereits begonnenen alten Orbit mit seinen realen Fahrzeugen
  // fortführen. Nachträglich weder einen Wagen noch eine Rettung einbauen.
  if(s.sw.passed.ac&&zeit<umlaufzeit*.52)return false
  f=platzBereit(s,v)
  if(!vor){
   f.alt=true;f.start=Math.max(0,s.t-zeit);f.sekunden=zeit
   if(fertig){f.ende=zeit;f.ergebnis='ausfall'}
  }
 }
 if(v.platzVersion!==1||!f||!!s.sw.passed.ac!==fertig||f.alt!==undefined&&f.alt!==true||
  vor!==(f.start===null)||!vor&&!zahl(f.start,s.t)||!zahl(f.sekunden,umlaufzeit+.01)||
  vor&&(f.sekunden!==0||v.meter!==0)||!vor&&!f.alt&&Math.abs(f.sekunden-Math.min(umlaufzeit,s.t-f.start))>.05||
  !['offen','sicher','ausfall','abbruch'].includes(f.ergebnis)||!Object.hasOwn(kurse,f.kurs)||
  typeof f.blockiert!=='boolean'||!zahl(f.ausladen,60)||!zahl(f.stau,1e7)||f.ansage!==undefined&&f.ansage!==true||
  !f.funk||typeof f.funk!=='object'||!f.befehle||typeof f.befehle!=='object'||Array.isArray(f.funk)||Array.isArray(f.befehle)||
  f.alt&&(vor||Object.keys(f.funk).length||Object.keys(f.befehle).length||f.ansage||f.blockiert||f.kurs!=='vorfeld')||
  !f.alt&&(vor?Object.keys(f.funk).length>0:f.funk.auftrag!==0)||
  Object.entries(f.funk).some(([k,n])=>!Object.hasOwn(platzfunk,k)||!zahl(n,f.sekunden+.01))||
  Object.entries(f.befehle).some(([i,k])=>!angriff.includes(+i)||!Object.values(platzposten).some(q=>Array.isArray(q)&&q.includes(k)))||
  !Array.isArray(f.fuss)||f.fuss.length!==3||f.fuss.some((m,i)=>!zahl(m,fuss[i].at(-1).m+.001)||
    m>Math.max(0,f.ausladen-1.92-i*1.15+.04)*3.42+(f.wagen?.hp===0&&f.ausladen>=1.92+i*1.15?(s.t-f.wagen.hit)*3.42:0)))return false
 if(fertig!==(f.ende!==null)||fertig&&(!zahl(f.ende,umlaufzeit+.01)||Math.abs(f.ende-zeit)>.04||f.ende<42-.02&&f.ergebnis!=='ausfall')||
   !fertig&&Math.abs(zeit-f.sekunden)>.04||v.state==='halt'&&Math.abs(zeit-umlaufzeit)>.02||
   f.abbruch!==null&&(!fertig||f.abbruch!==f.ende||f.abbruch>=umlaufzeit)||
   f.ergebnis==='abbruch'&&(f.abbruch===null||f.funk.abbruch!==f.abbruch)||
   f.ergebnis==='sicher'&&(f.kurs!=='rollweg'||!angekommen(f)||f.funk.sicher===undefined)||
   !f.alt&&fertig&&f.ergebnis==='offen')return false
 const w=f.wagen,k=kurse[f.kurs]
 if(w?.id!==dienst||w.kind!=='van'||w.maxHP!==194||!zahl(w.hp,194)||!zahl(w.speed,5.56)||
  !zahl(w.door,1)||!zahl(w.strecke,k.at(-1).m+.01)||typeof w.bremslicht!=='boolean'||!Number.isFinite(w.yaw)||Math.abs(w.yaw)>4||
  JSON.stringify(w.sitze)!=='["B1","B2","B3"]'||!Number.isFinite(w.x)||!Number.isFinite(w.z)||w.y!==0||
  dist(w,ort(k,w.strecke))>.01||(w.hit!==undefined||w.hp<w.maxHP)&&!zahl(w.hit,s.t)||
  w.strecke>Math.max(0,f.sekunden-14.96)*5.55||f.kurs!=='vorfeld'&&w.strecke<kurse.vorfeld.at(-1).m-.01||
  f.blockiert&&(f.kurs!=='vorfeld'||w.speed!==0||f.funk.sperre===undefined||Math.abs(w.strecke-k.at(-1).m)>.01)||
  f.kurs==='schutz'&&(f.sekunden<63||f.funk.umweg===undefined)||f.kurs==='rollweg'&&f.funk.weiter===undefined||
  f.ausladen>0&&w.strecke<k.at(-1).m-.01||Math.abs(w.door-clamp(f.ausladen/.74))>.001)return false
 return true
}
