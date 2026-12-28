// Die Fernoptik besitzt keine zweite Spielwelt. Wagen, Aussteiger und
// Zufahrten benutzen dieselben Koordinaten wie der Fussweg in Schattenried.
import {angle,clamp,clear,dist,face,sound,stand} from './space.js'
import {achse,sitz,vorOrt} from './swiss-fuhrpark.js'
import {platzfunk} from './audio/platzfunk.js'
import {platzposten} from './swiss-dienstplan.js'
import {gegenangriff,ausP2} from './swiss-luftdienst.js'
import {orbit,zeitleiste,flugsekunden} from './swiss-orbit.js'
import {truppStart,truppSchritt,truppOrt,truppZiel,truppMarker,pruefeTrupp,gerettet as rettungen,bedroht} from './swiss-bodentrupp.js'

export const umlaufzeit=orbit.dauer
const p=(x,z,y=0)=>({x,y,z})
const marke=(id,text,art,o,h)=>({id,text,art,x:o.x,y:o.y+h,z:o.z})
const dienst='swiss10/dienst'
const von=s=>s.sw.flugplatz
const wagen=(s,id)=>s.sw.konvoi.find(v=>v.id==='swiss10/'+id)
const lebt=e=>e?.hp>0&&!e.resigned&&!e.escaped
const fahrbereit=(s,w)=>w?.hp>0&&!w.escaped&&!w.defekt&&lebt(s.enemies[w.sitze[0]])&&s.enemies[w.sitze[0]].board===w.id&&
 ['bereit','anfahren','unterwegs'].includes(w.zustand)
const offen=s=>['escort','R3'].filter(k=>fahrbereit(s,wagen(s,k)))
const rollen=new Map(['hofbus','hofbus','wache','wache','tank','tank','ausladen','ausladen','ausladen']
 .map((rolle,i)=>['swiss10/'+(i<6?'D/'+(16+i):'E/'+(19+i)),rolle]))
function geleit(s){
 return Object.fromEntries(['escort','R3'].map(id=>{
  const w=wagen(s,id)
  return [id,w?.escaped?'entkommen':!fahrbereit(s,w)?'ausgefallen':w.zustand==='bereit'?'bereit':'unterwegs']
 }))
}
export const ausfahrtOffen=s=>von(s)?.version===3&&offen(s).length>0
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
 if(f.trupp)return truppOrt(f,i)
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
export function platzBereit(s,v,version=s.sw.dienstVersion===3?3:1){
 v.platzVersion=version
 const w={id:dienst,kind:'van',hp:194,maxHP:194,door:0,speed:0,strecke:0,bremslicht:false,
  sitze:['B1','B2','B3'],...ort(kurse.vorfeld,0)}
 return s.sw.flugplatz={...(version===3?{version,abmarsch:null}:{}),...(s.sw.schutzflug?{trupp:truppStart()}:{}),start:null,sekunden:0,ergebnis:'offen',abbruch:null,ende:null,
  kurs:'vorfeld',wagen:w,ausladen:0,fuss:[0,0,0],funk:{},befehle:{},blockiert:false,stau:0}
}
export function platzStart(s,v,emit){
 const f=von(s)||platzBereit(s,v)
 f.start=s.t
 melden(s,emit,'auftrag')
 return f.trupp?p(-69,65):p(-33,90)
}
// Entscheidend ist die reale Besetzung der Schneise, auch wenn der Bus
// bereits ausgebrannt ist. Nur eine tatsächlich ausgestiegene Wache sperrt.
export function sperrposten(s){
 const neu=von(s)?.version===3
 return s.enemies.filter(e=>{
  if(!lebt(e)||e.board||e.disarmed||e.ko||e.y>=2||e.stun>s.t||!neu&&!rollen.has(e.posten))return false
  if(!(e.x>-92&&e.x<5&&e.z>=42&&e.z<=79||Math.abs(e.x+67)<9&&e.z>21&&e.z<42))return false
  if(!neu)return true
  // Ein Posten hinter dem Betonschutz oder dem Bus hält die Crew nur
  // auf, wenn er wirklich in einen Teil der ungeschützten Spur sieht.
  const kopf={x:e.x,y:e.y+1.53-(e.duck||0),z:e.z}
  return [[-31,67],[-38,59],[-59,59],[-67,51],[-67,29]].some(([x,z])=>{
   const ziel=p(x,z,1.64)
   return dist(kopf,ziel)<32&&clear(s,kopf,ziel,.12)
  })
 })
}
// Die Kolonne bleibt bei einem vorzeitigen Aufstehen in Bewegung.
function abfahrt(f,id){
 const plan=zeitleiste(f)
 return f?.abmarsch!=null?Math.min(plan[id],f.abmarsch+plan[id]-plan.escort):plan[id]
}
export function platzAbfahrt(s,v){
 const f=von(s)
 return f?.start!=null?f.sekunden>=abfahrt(f,v?.id==='swiss10/escort'?'escort':'R3'):s.sw.belegt==='ac'
}
export function platzEnde(s,emit,orbit=false){
 const f=von(s)
 if(!f||f.ende!=null)return
 const abgebrochen=!orbit&&!f.alt&&!flugauftrag(s).fertig
 f.ende=orbit?flugsekunden(f,zeitleiste(f).dauer):f.sekunden
 if(abgebrochen){
  f.abbruch=f.sekunden
  if(f.version===3&&f.sekunden<zeitleiste(f).escort&&(f.abmarsch==null||f.trupp))f.abmarsch=Math.min(f.abmarsch??Infinity,f.sekunden)
  if(f.ergebnis==='offen'){
   f.ergebnis='abbruch';melden(s,emit,'abbruch')
  }else if(offen(s).length)melden(s,emit,'abzug')
  else melden(s,emit,'abbruch')
 }
 if(orbit&&f.ergebnis==='offen')f.ergebnis=f.trupp&&rettungen(f)?'teilweise':'ausfall'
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
  if(f.trupp){
   if(f.ergebnis==='offen')emit({type:'hint',text:'Dienstwagen verloren · Trupp wechselt zu Fuss',duration:3})
  }else if(f.ausladen<4.22&&f.ergebnis==='offen'){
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
 for(const e of s.enemies){
  const id=e.id,art=rollen.get(e.posten)
  if(!art)continue
  if(!lebt(e)||e.board||e.ko||e.disarmed)continue
  let ziel
  if(rueckzug&&t>=46){
   abwehr++
   ziel=e.x< -41?['Rollweg','Stopplinie',...platzposten.rueckweg]:platzposten.rueckweg
  }else if(art!=='wache'&&t>=(art==='tank'?12:0)){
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
   if(besetzt&&f.sekunden<zeitleiste(f).schutz){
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
 const plan=zeitleiste(f)
 f.sekunden=Math.min(plan.dauer,s.t-f.start)
 if(f.alt)return
 const t=f.sekunden
 if(f.trupp){
  if(t>=29&&!f.trupp.aufgebot&&f.ende==null){
   f.trupp.aufgebot=true
   for(const e of s.enemies)if(e.sw.herkunft==='Nordhalle'&&!e.board&&e.sw.los!=null&&lebt(e))
    erteile(s,e,['Vorfeldtreppe','Süddeckung','Stopplinie'])
  }
  truppSchritt(s,dt,emit,melden,sperrposten)
 }else{
 if(t>=plan.fahrt&&f.wagen.hp)melden(s,emit,'fahrt')
 if(!f.wagen.hp&&f.ergebnis==='ausfall'&&t>=4)melden(s,emit,'schaden')
 if(t>=plan.fahrt&&!angekommen(f))fahren(s,f,dt,emit)
 // Der letzte Verband kann den Rückzug schon vor dem regulären
 // Fahrbefehl auslösen. Ein späterer Treffer verschiebt ihn nicht zurück.
 if(f.version===3&&f.abmarsch==null&&t<plan.funk&&f.ergebnis!=='offen'){
  const lage=gegenangriff(s)
  if(!lage.offen&&!lage.angekommen)f.abmarsch=t+plan.escort-plan.funk
 }
 }
 if(t>=abfahrt(f,'escort')-(plan.escort-plan.funk)&&!f.ansage){
  const autos=offen(s)
  f.ansage=true
  if(autos.length&&f.abbruch==null)melden(s,emit,autos.length===2?'geleit':autos[0]==='R3'?'auto':'van')
 }
 aufbieten(s,f,erteile,emit)
}
// Auftragstext, Zielraute und die H-Taste teilen dieselbe Entscheidung.
// Die Schutzaufgabe endet auch bei einem Teilerfolg oder einem Ausfall.
export function flugauftrag(s){
 const info=fluglage(s),f=von(s)
 if(f?.alt||info.ergebnis==='offen')return info
 const bilanz=f.trupp?info.gerettet+' von 3 im Westhangar':info.ergebnis==='sicher'?'Crew in Sicherheit':'Crew ausgefallen'
 const weiter=(abschnitt,text,ziel)=>({...info,abschnitt,text,ziel,
  auftrag:bilanz+' · '+text})
 if(info.fertig)return weiter('aufstehen','Fernstation verlassen',null)
 const geleit=info.marker.find(m=>m.art==='geleit')
 if(geleit)return weiter('geleit','Geleit nach Thun stoppen',geleit)
 const gruppe=info.gegenangriff?.gruppen||[]
 const feind=s.sw.konvoi.find(v=>gruppe.includes(v.id)&&vorOrt(v))
 if(feind){
  const heli=feind.kind==='heli'
  const punkt=marke(feind.id,heli?'HELI':'ANGRIFF','angriff',feind,heli?3.8:3.1)
  if(!info.marker.some(m=>m.id===punkt.id))info.marker.push(punkt)
  return weiter('abwehr',heli?'Anflug abfangen':'Gegenangriff abwehren',punkt)
 }
 return weiter('talstrasse','Talstrasse überwachen',p(151,118,1))
}
function fluglage(s){
 const f=von(s),marker=[]
 const plan=zeitleiste(f),umlaufzeit=plan.dauer,neu=f?.version===3
 const sekunden=f?.sekunden||0,rest=Math.max(0,umlaufzeit-sekunden)
 const ergebnis=f?.ergebnis||'offen',offene=offen(s),gerettet=f&&angekommen(f)
 if(f?.alt)return {auftrag:'Geleit Richtung Thun',sekunden,rest,marker,fertig:sekunden>=umlaufzeit*.52,ergebnis}
 if(f?.trupp){
  const r=f.trupp,bogen=r.abfahrt==null?1:2,status=geleit(s)
  const ziel=bogen===1?p(-55,59,2):truppZiel(f)
  if(bogen===2&&ergebnis==='offen'&&r.abstieg==null)marker.push(marke('dienst','CREW','crew',f.wagen,2.68))
  truppMarker(s,marker)
  if(f.ansage)for(const id of offene)if(vorOrt(wagen(s,id)))marker.push(marke(id,id==='R3'?'R3':'GELEIT','geleit',wagen(s,id),2.52))
  const entschieden=ergebnis!=='offen'&&!offene.length
  const fertig=entschieden||f.ende!=null
  const panzer=ausP2(wagen(s,'panzer2'))?'Panzer am Rollweg':'Panzer am Rollweg und Südhof'
  const gerettet=rettungen(f),auftrag=bogen===1?(bedroht(s)?panzer:'Rollweg räumen'):
   ergebnis==='abbruch'?'Luftschutz beendet':ergebnis!=='offen'?gerettet+' von 3 im Westhangar':
   r.halt>sekunden?'Crew unter Beschuss':f.blockiert?'Crew wartet in Deckung':
   f.kurs==='schutz'?'Crew auf der Schutzspur':r.abstieg!=null?'Crew zu Fuss · Werkbucht':'Dienstwagen unterwegs'
  return {auftrag:auftrag+(fertig?' · Aufstehen':f.ansage&&offene.length?' · Geleit '+offene.length:''),
   marker,sekunden,rest:Math.max(0,flugsekunden(f,umlaufzeit)-sekunden),bogen,ziel,gerettet,ergebnis,fertig,
   abbruchtext:ergebnis==='offen'?'Crew noch unterwegs':'Geleit noch unterwegs',dauer:flugsekunden(f,umlaufzeit),
   gegenangriff:gegenangriff(s),geleit:status}
 }
 const angriff=neu?gegenangriff(s):{offen:false,gruppen:[],angekommen:0}
 const status=geleit(s),bogen=sekunden>=plan.wechsel?2:1
 const fertig=!!f&&(gerettet||ergebnis==='ausfall')&&!offene.length&&!angriff.offen||sekunden>=umlaufzeit
 const abbruchtext=ergebnis==='offen'?'Crew noch unterwegs':
  offene.some(id=>status[id]==='unterwegs')?'Geleit noch unterwegs':
  offene.length?'Geleit in Bereitschaft':'Gegenangriff läuft'
 let auftrag='Rollweg freihalten'
 if(f){
  const letzter=f.fuss.findLastIndex((d,i)=>d>0&&d<fuss[i].at(-1).m)
  const crew=letzter<0?f.wagen:bodencrew(f,letzter)
  if(!gerettet&&(f.wagen.hp||letzter>=0))marker.push(marke('dienst','CREW','crew',crew,crew===f.wagen?2.58:1.64))
  if(!gerettet)marker.push(marke('west','WESTHANGAR','hangar',p(-135,-27),13.18))
  if(f.ansage&&sekunden<=plan.marker)for(const id of offene)if(vorOrt(wagen(s,id)))marker.push(marke(id,id==='R3'?'R3':'GELEIT','geleit',wagen(s,id),2.52))
  auftrag=gerettet?'Crew in Sicherheit':!f.wagen.hp&&f.ausladen<4.22?'Dienstwagen ausgefallen':f.blockiert?'Rollweg blockiert':
   f.ausladen?'Crew am Hangartor':f.kurs==='schutz'?'Crew auf der Schutzspur':f.kurs==='rollweg'?'Werkbucht sichern':auftrag
  if(neu){
   const aktiv=angriff.gruppen.map(id=>s.sw.konvoi.find(w=>w.id===id)).filter(w=>w&&w.zustand!=='bereit')
   const heli=aktiv.find(w=>w.kind==='heli'&&w.y>1)
   const panzer=aktiv.find(w=>w.kind==='tank')
   for(const w of [heli,panzer])if(w&&!f.ansage)
    marker.push(marke(w.id,w===heli?'HELI':'PANZER','angriff',w,w===heli?3.8:3.25))
   if(gerettet||ergebnis==='ausfall'){
    auftrag=f.kurs==='schutz'?'Crew auf der Schutzspur':auftrag
    if(angriff.offen)auftrag=heli?'Anflug abfangen':panzer?'Panzer vor der Hallengasse stoppen':
     bogen===2?'Zugang zur Hallengasse freihalten':'Rückweg zum Vorfeld sichern'
   }
  }
 }
 if(f?.ansage&&offene.length)auftrag=neu?'Geleit ins Tal stoppen · '+offene.length:auftrag+' · Geleit '+offene.length
 if(fertig)auftrag+=' · Aufstehen'
 return {auftrag,sekunden,rest,marker,fertig,ergebnis,abbruchtext,bogen,dauer:umlaufzeit,gegenangriff:angriff,geleit:status}
}
export function flugbericht(s,geleit){
 const f=von(s)
 const anzahl=Array.isArray(geleit)?geleit.length:geleit
 const kennungen=f?.trupp?.sicher.flatMap((t,i)=>t==null?[]:['B'+(i+1)])??[]
 const text=f?.trupp&&f.ergebnis!=='abbruch'?
  rettungen(f)+' von 3 Mitgliedern der Bodencrew im Westhangar geschützt.'+(f.kurs==='schutz'?' Der Trupp nahm die Schutzspur.':''):
  f?.alt?'':f?.ergebnis==='sicher'?'Die Bodencrew hat den Westhangar über den Rollweg erreicht.':
  f?.ergebnis==='abbruch'?'Martin hat den Luftschutz vorzeitig beendet.':
  !f?.wagen.hp&&f.ausladen<4.22?'Der Dienstwagen fiel vor der Ankunft aus.':
  f?.kurs==='schutz'?'Der Rollweg blieb besetzt. Die Bodencrew musste auf die Schutzspur ausweichen.':
  'Beim Ende des Orbits war der Zugang zum Westhangar noch nicht gesichert.'
 const abzug=f?.abbruch!=null&&f.ergebnis!=='abbruch'?' Martin hat den Luftschutz vorzeitig beendet.':''
 const personen=kennungen.length?' In H1 '+(kennungen.length===1?'ist ':'sind ')+kennungen.join(', ')+'.':''
 const folge=['Kein Begleitwagen erreicht Thun einsatzbereit.','Ein Begleitwagen erreicht Thun einsatzbereit.','Beide Begleitwagen erreichen Thun einsatzbereit.'][anzahl]
 const wagen=Array.isArray(geleit)?geleit.map(v=>(v.kind==='van'?'Transporter':'Personenwagen R3')+
  ' ('+v.sitze.length+' '+(v.sitze.length===1?'Person':'Personen')+')').join(' und '):''
 return (text+personen+abzug+' '+folge+(wagen?' Weiterfahrt mit '+wagen+'.':'')).trim()
}
const zahl=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max
export function pruefeFlugplatz(s,v,laenge){
 let f=von(s)
 const neu=s.sw.dienstVersion===3,plan=zeitleiste(f),umlaufzeit=plan.dauer
 const zeit=flugsekunden(f,v.meter/laenge*umlaufzeit),vor=['bereit','ein'].includes(v.state),fertig=['halt','aus','abgestellt'].includes(v.state)
 if(v.platzVersion===undefined&&f===undefined){
  // Einen bereits begonnenen alten Orbit mit seinen realen Fahrzeugen
  // fortführen. Nachträglich weder einen Wagen noch eine Rettung einbauen.
  if(s.sw.passed.ac&&zeit<umlaufzeit*.52)return false
  if(neu)return false
  f=platzBereit(s,v,1)
  if(!vor){
   f.alt=true;f.start=Math.max(0,s.t-zeit);f.sekunden=zeit
   if(fertig){f.ende=zeit;f.ergebnis='ausfall'}
  }
 }
 if(!!f?.trupp!==!!s.sw.schutzflug)return false
 if(v.platzVersion!==(neu?3:1)||!f||!!s.sw.passed.ac!==fertig||f.alt!==undefined&&f.alt!==true||
  vor!==(f.start===null)||!vor&&!zahl(f.start,s.t)||!zahl(f.sekunden,umlaufzeit+.01)||
  vor&&(f.sekunden!==0||v.meter!==0)||!vor&&!f.alt&&Math.abs(f.sekunden-Math.min(umlaufzeit,s.t-f.start))>.05||
  !['offen','sicher','ausfall','abbruch',...(f.trupp?['teilweise']:[])].includes(f.ergebnis)||!Object.hasOwn(kurse,f.kurs)||
  typeof f.blockiert!=='boolean'||!zahl(f.ausladen,f.trupp?170:60)||!zahl(f.stau,1e7)||f.ansage!==undefined&&f.ansage!==true||
  !f.funk||typeof f.funk!=='object'||!f.befehle||typeof f.befehle!=='object'||Array.isArray(f.funk)||Array.isArray(f.befehle)||
  f.alt&&(vor||Object.keys(f.funk).length||Object.keys(f.befehle).length||f.ansage||f.blockiert||f.kurs!=='vorfeld')||
  !f.alt&&(vor?Object.keys(f.funk).length>0:f.funk.auftrag!==0)||
  Object.entries(f.funk).some(([k,n])=>!Object.hasOwn(platzfunk,k)||!zahl(n,f.sekunden+.01))||
  Object.entries(f.befehle).some(([i,k])=>!rollen.has(s.enemies[i]?.posten)||!Object.values(platzposten).some(q=>Array.isArray(q)&&q.includes(k)))||
  !Array.isArray(f.fuss)||f.fuss.length!==3||!f.trupp&&f.fuss.some((m,i)=>!zahl(m,fuss[i].at(-1).m+.001)||
    m>Math.max(0,f.ausladen-1.92-i*1.15+.04)*3.42+(f.wagen?.hp===0&&f.ausladen>=1.92+i*1.15?(s.t-f.wagen.hit)*3.42:0)))return false
 if(f.trupp){
  const w=f.wagen,r=f.trupp
  if(f.version!==3||f.alt||!w||!pruefeTrupp(f)||f.ansage&&f.abbruch===null&&f.sekunden<abfahrt(f,'escort')-3.02||
   r.aufgebot!==undefined&&r.aufgebot!==true||f.abmarsch!==null&&!zahl(f.abmarsch,plan.escort)||
   f.abbruch===null&&f.abmarsch!==(r.abfahrt==null?null:Math.min(185,r.abfahrt+75))||
   f.abbruch!==null&&(f.abbruch!==f.ende||f.abbruch<plan.abbruch-.02)||
   f.ergebnis==='abbruch'&&(f.abbruch===null||f.funk.abbruch!==f.abbruch)||
   fertig!==(f.ende!==null)||fertig&&(!zahl(f.ende,umlaufzeit+.01)||Math.abs(f.ende-zeit)>.04||f.ergebnis==='offen')||
   !fertig&&Math.abs(zeit-f.sekunden)>.04||v.state==='halt'&&Math.abs(zeit-flugsekunden(f,umlaufzeit))>.03||
   w.id!==dienst||w.kind!=='van'||w.maxHP!==194||!zahl(w.hp,194)||!zahl(w.door,1)||!Number.isFinite(w.yaw)||
   typeof w.bremslicht!=='boolean'||JSON.stringify(w.sitze)!=='["B1","B2","B3"]'||
   (w.hit!==undefined||w.hp<w.maxHP)&&!zahl(w.hit,s.t))return false
  return true
 }
 if(neu){
  if(f.version!==3||f.alt||f.abmarsch!==null&&(!zahl(f.abmarsch,plan.escort)||
     f.abmarsch>f.sekunden+plan.escort-plan.funk+.02||vor||
     // Die Nachhut tritt erst auf die vorgezogene Ansage hin an.
     f.abmarsch!==f.abbruch&&gegenangriff(s).gruppen.some(id=>s.sw.konvoi.some(w=>w.id===id))))return false
  const ansage=abfahrt(f,'escort')-(plan.escort-plan.funk)
  if(f.ansage&&f.sekunden<ansage-.02||!f.ansage&&f.sekunden>ansage+.02&&f.abbruch==null||
    f.funk.sicher!==undefined&&f.ergebnis!=='sicher'||f.funk.umweg!==undefined&&f.kurs!=='schutz'||
    f.funk.weiter!==undefined&&f.kurs!=='rollweg'||f.funk.sperre!==undefined&&f.funk.sperre<plan.fahrt||
    f.funk.fahrt!==undefined&&f.funk.fahrt<plan.fahrt||
    ['geleit','auto','van'].filter(k=>f.funk[k]!==undefined).length>1||
    ['geleit','auto','van'].some(k=>f.funk[k]!==undefined&&(!f.ansage||Math.abs(f.funk[k]-ansage)>.025)))return false
 }else if(f.version!==undefined||f.abmarsch!==undefined)return false
 if(fertig!==(f.ende!==null)||fertig&&(!zahl(f.ende,umlaufzeit+.01)||Math.abs(f.ende-zeit)>.04||f.ende<plan.abbruch-.02&&f.ergebnis!=='ausfall')||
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
  w.strecke>Math.max(0,f.sekunden-plan.fahrt+.04)*5.55||f.kurs!=='vorfeld'&&w.strecke<kurse.vorfeld.at(-1).m-.01||
  f.blockiert&&(f.kurs!=='vorfeld'||w.speed!==0||f.funk.sperre===undefined||Math.abs(w.strecke-k.at(-1).m)>.01)||
  f.kurs==='schutz'&&(f.sekunden<plan.schutz||f.funk.umweg===undefined)||f.kurs==='rollweg'&&f.funk.weiter===undefined||
  f.ausladen>0&&w.strecke<k.at(-1).m-.01||Math.abs(w.door-clamp(f.ausladen/.74))>.001)return false
 return true
}
