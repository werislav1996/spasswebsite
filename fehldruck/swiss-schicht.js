// Arbeitsplätze und Laufzettel. Ebene und Öffnungen kommen aus dem jeweiligen
// Kapitel. Eine Figur speichert nur den Index im Laufzettel und ihren Fortschritt.
import {karte} from './swiss-karte.js'
import {len,face,angle,clamp,clear,eyes,sound} from './space.js'
import {einsatzbereit} from './impact-pose.js'
import {protokoll} from './swiss-konvoi.js'

const ort=({x,y,z})=>({x,y,z})
// Eintrag pro Personennummer, unabhängig von der Reihenfolge sichtbarer Figuren.
// Bei einer Übergabe gibt nur der anwesende Partner das Arbeitsstück frei.
const kataster={
 1:{
  0:{pose:'sichern',gang:'Treppenkopf',blick:'Treppenkopf'},
  1:{pose:'lesen',art:'liste',blick:'Diele',partner:2},
  2:{pose:'klopfen',art:'bund',platz:[10.71,10.56],blick:[11.38,10.56],partner:1},
  3:{pose:'lesen',art:'liste'},4:{pose:'funken',art:'funk'},
  8:{pose:'lesen',art:'liste'},13:{pose:'prüfen',art:'bund',via:[[-84,128],[-79.5,128]]},
  18:{pose:'tragen',art:'tasse',gang:'Arkaden'},22:{pose:'lesen',art:'liste'},27:{pose:'funken',art:'funk',gang:'Redaktion'}
 },
 2:{
  0:{pose:'fenster',art:'karte',platz:[-255,-99.35],blick:[-255,-100.3],freigabe:true},
  1:{pose:'lesen',art:'liste',platz:[-253.45,-90.25],blick:[-252.8,-91],via:[[-251,-90.2],[-250,-95.5],[-241,-99.6]],gang:'Aufzugskern'},
  4:{pose:'prüfen',art:'bund'},6:{pose:'lesen',art:'liste',via:[[-164.1,-61.16],[-151,-61.16],[-137.75,-61.16],[-124,-61.16]],gang:'Abflughalle'},
  11:{pose:'tragen',art:'koffer',gang:'Schalter'},12:{pose:'lesen',art:'karte',partner:13},
  13:{pose:'tragen',art:'koffer',partner:12},17:{pose:'einweisen',art:'kelle'},27:{pose:'tragen',art:'koffer',gang:'Frachtannahme'}
 },
 3:{
  0:{pose:'funken',art:'funk',platz:[11.5,-4.7],blick:'Zubringer'},
  7:{pose:'lesen',art:'liste'},9:{pose:'trinken',art:'tasse'},10:{pose:'tragen',art:'tasse',gang:'Küche'},
  12:{pose:'tragen',art:'kiste'},15:{pose:'schrauben',art:'werkzeug'},19:{pose:'prüfen',art:'bund'},24:{pose:'prüfen',art:'bund',gang:[2999.5,2.66]}
 },
 4:{
  0:{pose:'funken',art:'funk'},1:{pose:'prüfen',art:'bund'},
  2:{pose:'tragen',art:'koffer'},3:{pose:'lesen',art:'liste'},
  5:{pose:'lesen',art:'karte',partner:6},6:{pose:'tragen',art:'tasse',platz:[18.33,6.33],arbeitAmZiel:[15.5,.5],partner:5},
  9:{pose:'lesen',art:'liste'},12:{pose:'funken',art:'funk'},14:{pose:'lesen',art:'liste'}
 },
 5:{
  0:{pose:'prüfen',art:'bund',platz:[-233.3,-111.1],blick:[-233,-109.5]},
  1:{pose:'lesen',art:'liste',platz:[-231.9,-112.6],blick:[-230,-111]},
  3:{pose:'prüfen',art:'bund'},5:{pose:'tragen',art:'kiste',gang:'Laubengang'},
  7:{pose:'prüfen',art:'bund'},9:{pose:'lesen',art:'liste'},
  12:{pose:'tragen',art:'kiste',gang:'Laderampe'},20:{pose:'funken',art:'funk'}
 },
 6:{
  0:{pose:'einweisen',art:'kelle',platz:[-92.9,5.81],blick:'Startfeld'},
  1:{pose:'lesen',art:'liste',platz:[-66,-42,6],blick:'Flugstand',gang:[-93.1,-6.6,0]},
  2:{pose:'funken',art:'funk'},4:{pose:'tragen',art:'koffer'},20:{pose:'schrauben',art:'werkzeug'},
  22:{pose:'tragen',art:'werkzeug'},23:{pose:'einweisen',art:'kelle'},27:{pose:'lesen',art:'liste',gang:'Hoftor'}
 },
 7:{
  0:{pose:'schrauben',art:'werkzeug',platz:[-257,-23.05],blick:[-257,-22.2]},
  1:{pose:'einweisen',art:'kelle',platz:[-252,-34],blick:'Strassengalerie'},
  3:{pose:'tragen',art:'werkzeug'},10:{pose:'schrauben',art:'werkzeug'},
  12:{pose:'trinken',art:'tasse'},14:{pose:'tragen',art:'werkzeug',platz:[13.28,17.4],via:['Felsgang']},20:{pose:'einweisen',art:'kelle'}
 },
 8:{
  0:{pose:'einweisen',art:'kelle',platz:[-276,-143.1],blick:[-276,-145]},
  1:{pose:'lesen',art:'liste',platz:[-281,-135.6],blick:[-281,-136.35],freigabe:true},
  2:{pose:'schrauben',art:'werkzeug'},8:{pose:'tragen',art:'tablett',gang:'Grossküche'},
  13:{pose:'lesen',art:'liste',gang:'Unterkunft'},22:{pose:'prüfen',art:'werkzeug'},30:{pose:'tragen',art:'koffer',gang:'Schnittplatz'}
 },
 9:{
  0:{pose:'prüfen',art:'werkzeug'},1:{pose:'lesen',art:'liste'},
  4:{pose:'prüfen',art:'ski',platz:[-154.7,55.9],blick:[-153.42,55.52]},
  5:{pose:'tragen',art:'koffer',platz:[-151.28,47.7],blick:[-151,46.5],via:[[-164,47]]},
  13:{pose:'funken',art:'funk'},18:{pose:'tragen',art:'tablett'},20:{pose:'tragen',art:'koffer'}
 },
 10:{
  0:{pose:'lesen',art:'liste'},1:{pose:'funken',art:'funk'},4:{pose:'prüfen',art:'bund',gang:'Feldrand'},
  5:{pose:'schrauben',art:'werkzeug'},7:{pose:'einweisen',art:'kelle',gang:'Westhangar'},
  12:{pose:'tragen',art:'tasse',gang:'Prüfplatz'},13:{pose:'lesen',art:'liste'},15:{pose:'tragen',art:'tasse'}
 },
 11:{
  0:{pose:'lesen',art:'liste',platz:[-113.5,56.65],blick:[-113.5,57.35]},
  1:{pose:'tragen',art:'werkzeug',platz:[-117,66],blick:[-115,66],gang:'Uferseite'},
  5:{pose:'prüfen',art:'bund'},7:{pose:'tragen',art:'werkzeug'},9:{pose:'prüfen',art:'bund'},
  10:{pose:'einweisen',art:'kelle'},11:{pose:'schrauben',art:'werkzeug'},32:{pose:'tragen',art:'kiste',gang:'Kulissenbau'}
 },
 12:{
  0:{pose:'prüfen',art:'bund'},1:{pose:'funken',art:'funk'},3:{pose:'lesen',art:'liste',gang:'Zeitungsbüro'},
  5:{pose:'tragen',art:'tasse',gang:'Café'},9:{pose:'trinken',art:'tasse'},12:{pose:'lesen',art:'liste'},
  18:{pose:'reden',art:'karte'},22:{pose:'tragen',art:'koffer',gang:'Projektorgang'},
  23:{pose:'funken',art:'funk'},25:{pose:'prüfen',art:'bund',gang:'Bildtechnik'}
 }
}
const loesen=(m,a,p)=>Array.isArray(a)?{x:a[0],y:a[2]??p.y,z:a[1]}:m.nodes[a]
const vertrag=(m,id)=>kataster[m.n][id]
export function postOrt(m,id,q){
 const a=vertrag(m,id)
 return a?.platz?loesen(m,a.platz,q):null
}
export function planeDienst(e,m,plan,alt=false){
 const a=vertrag(m,e.id)||{}
 const ziel=a.gang||plan.gang&&e.sw.wache===plan.rollen.length-1&&plan.gang
 if(a.blick)e.sw.blick=ort(loesen(m,a.blick,e.home))
 if(ziel&&!e.angekommen)e.sw.runde=ort(loesen(m,ziel,e.home))
 if(a.art)e.sw.gerät=a.art
 if(!alt)e.yaw=face(e,e.sw.blick)
 const pose=a.pose||({liste:'lesen',bund:'prüfen',funk:'funken',tasse:'trinken'})[e.sw.gerät]||'sichern'
 e.sw.dienst={pose,index:0,richtung:1,umlauf:0,halt:0,abbruch:0,anlass:'Schicht'}
 if(alt&&e.unterwegs&&e.sw.runde)e.sw.dienst.index=(a.via?.length||0)+1
}
export function dienstPunkte(s,e){
 const m=karte(s.op),a=vertrag(m,e.id)
 return [e.home,...(a?.via||[]).map(q=>loesen(m,q,e.home)),...(e.sw.runde?[e.sw.runde]:[])]
}
function ziel(e,m,a,d){
 if(!d.index)return e.home
 const q=a?.via?.[d.index-1]
 return q?loesen(m,q,e.home):e.sw.runde
}
const tauglich=(e,t)=>e&&e.hp>0&&!e.board&&!e.resigned&&!e.escaped&&e.stun<=t&&e.state==='patrol'&&
 !e.schlaf&&!e.wecken&&!e.burn&&!e.einsatz&&!e.klinke&&e.assisting==null&&e.rescuedBy==null&&einsatzbereit(e)&&!e.impact?.pistol
const takte={klopfen:'latch',lesen:'paper',funken:'radio',schrauben:'metal',prüfen:'latch',tragen:'paper',trinken:'metal',fenster:'paper',einweisen:'radio',reden:'paper'}
export function unterbreche(e){
 const d=e.sw?.dienst
 if(!d||d.anlass==='Einsatz')return
 d.anlass='Einsatz';d.halt=0
 delete d.geste;delete d.kontakt;delete e.wartet
}
// Erst bei derselben Position und gegenseitiger Sicht gibt es einen Austausch.
// Die laufende Nummer verhindert eine zweite Übergabe nach dem Laden.
function uebergeben(s,e,d,a,emit){
 const q=s.enemies[a.partner]
 if(!tauglich(q,s.t)||q.wartet==null||len(e,q)>3.85||!clear(s,eyes(e),eyes(q)))return
 if(!e.sw.runde||d.beleg===d.umlauf)return
 d.kontakt??=s.t
 if(s.t-d.kontakt<.58)return
 d.beleg=d.umlauf;d.geste=q.sw.dienst.geste=s.t
 if(len(e,s.p)<14)sound(emit,'paper',e)
 protokoll(s,e.posten,'Übergabe · '+q.posten,e,e.id)
}
export function schicht(s,e,dt,emit,order){
 const {t}=s,d=e.sw.dienst,m=karte(s.op),a=vertrag(m,e.id)
 if(!tauglich(e,t)&&!e.klinke){unterbreche(e);return}
 if(e.pause>t){e.walk=0;return}
 if(d.anlass==='Einsatz'){
  d.anlass='Rückkehr';d.index=0;d.richtung=1;d.halt=0
  e.route=[];e.think=0
 }
 const q=ziel(e,m,a,d),max=(a?.via?.length||0)+1
 if(len(e,q)>.46){
  delete e.wartet;delete d.kontakt;d.halt=0
  order(s,e,q,1.05+.09*(e.slot%4),dt,emit)
  if(e.stall>1.4){
   d.abbruch++;e.pause=t+Math.min(4,.64+.48*d.abbruch)
   e.stall=0;e.think=0;e.route=[]
   if(d.abbruch>2&&d.index){
    d.anlass='Sperre';d.richtung=-1;d.index--;d.abbruch=0
    protokoll(s,e.posten,'Gesperrt · Rückweg',e,e.id)
   }
  }
  return
 }
 e.walk=0
 if(!d.halt){
  d.abbruch=0;e.wartet=t
  if(!d.index&&d.anlass==='Rückkehr')d.anlass='Schicht'
  const versatz=(e.id*1.73+m.n*.61)%3.9
  d.halt=t+(d.index&&d.index<max?.36:2.32+versatz)
  if(!d.index&&d.richtung===-1){
   if(d.anlass!=='Sperre'){d.umlauf++;d.anlass='Schicht'}
   d.richtung=1
  }
  else if(d.index===max)d.richtung=-1
 }
 const u=t-e.wartet
 if(a?.freigabe&&s.sw.freigabe==null&&!d.index&&u>=2.06&&e.hp>0&&!e.disarmed){
  s.sw.freigabe=t;d.geste=t
  protokoll(s,e.posten,'Durchfahrt freigegeben',e,e.id)
  if(len(s.p,e)<27)sound(emit,'radio',e)
 }
 if(a?.partner!=null&&!d.index)uebergeben(s,e,d,a,emit)
 if(e.sw.runde&&t>=d.halt&&(d.anlass!=='Sperre'||d.index)){
  d.index+=d.richtung;d.halt=0
  delete e.wartet;delete d.kontakt;delete e.klinke;e.think=0;e.route=[]
  return
 }
 const partner=a?.partner!=null?s.enemies[a.partner]:null
 const spricht=tauglich(partner,t)&&len(e,partner)<3.85&&clear(s,eyes(e),eyes(partner))&&u<1.79
 const punkt=spricht?partner:d.index?(a?.arbeitAmZiel?loesen(m,a.arbeitAmZiel,e):e.home):e.sw.blick
 e.yaw+=clamp(angle(face(e,punkt)+Math.sin((t+e.slot*1.43)*.59)*.143-e.yaw),-dt*2.12,dt*2.12)
 if(d.pose==='schrauben'&&!d.index){
  e.duck=clamp((e.duck||0)+dt*3.7,0,.46);e.eye=1.56-e.duck
 }
 if(d.pose==='sichern'||e.klinke)return
 if(u>.27&&t>=(d.naechste??0)){
  d.geste=t;d.naechste=t+3.51+(e.id%5)*.43
  if(len(s.p,e)<11)sound(emit,takte[d.pose],ort(e))
 }
}
export function pruefeSchicht(e,m,t,plan){
 const d=e.sw.dienst
 if(plan.fahrzeug||e.sw.reserve)return d==null
 const letzte=e.sw.runde?(vertrag(m,e.id)?.via?.length||0)+1:0
 if(!d||typeof d!=='object'||!Number.isInteger(d.index)||d.index<0||
   d.halt>0&&((d.index===0&&d.richtung<0)||(letzte>0&&d.index===letzte&&d.richtung>0))||
   d.index>letzte||Math.abs(d.richtung)!==1||
   !Number.isSafeInteger(d.umlauf)||d.umlauf<0||!Number.isInteger(d.abbruch)||d.abbruch<0||
   !['Schicht','Rückkehr','Einsatz','Sperre'].includes(d.anlass))return false
 const k={id:e.id,home:e.home,sw:{wache:e.sw.wache,gerät:plan.gerät||({radio:'funk',foreman:'liste',breach:'bund'})[e.sw.rolle]||null,blick:e.sw.blick}}
 planeDienst(k,m,plan,true)
 if(k.sw.gerät!==e.sw.gerät||k.sw.dienst.pose!==d.pose||
    (!e.angekommen&&(!!k.sw.runde!==!!e.sw.runde||k.sw.runde&&len(k.sw.runde,e.sw.runde)>.01)))return false
 return Number.isFinite(d.halt)&&d.halt>=0&&d.halt<t+7&&
  [d.kontakt,d.geste,d.naechste].every(q=>q==null||Number.isFinite(q)&&q>=0&&q<t+6)&&
  (d.beleg==null||Number.isInteger(d.beleg)&&d.beleg>=0&&d.beleg<=d.umlauf)
}
