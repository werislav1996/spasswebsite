// Arbeitsplätze und Laufzettel. Ebene und Öffnungen kommen aus dem jeweiligen
// Kapitel. Eine Figur speichert nur den Index im Laufzettel und ihren Fortschritt.
import {karte} from './swiss-karte.js'
import {len,face,angle,clamp,clear,eyes,sound} from './space.js'
import {einsatzbereit} from './impact-pose.js'
import {protokoll} from './swiss-konvoi.js'

const ort=({x,y,z})=>({x,y,z})
import {kataster,klotenSchicht} from './swiss-schichtorte.js'
import {streifen,team} from './swiss-postenorte.js'
const loesen=(m,a,p)=>Array.isArray(a)?{x:a[0],y:a[2]??p.y,z:a[1]}:m.nodes[a]
const vertrag=(m,id)=>kataster[m.n][id]
export function postOrt(m,id,q){
 const a=vertrag(m,id)
 return a?.platz?loesen(m,a.platz,q):null
}
export function planeDienst(e,m,plan,alt=false,neu=true){
 // Im ersten Werkplan war nur der letzte Posten des Ostrings unterwegs.
 // Alte Schichten behalten ihre ursprüngliche Aufteilung und ihre Standorte.
 const a=(!neu&&m.n===11&&[15,16,26,27,28].includes(e.id)?null:vertrag(m,e.id))||{}
 const ziel=a.gang||neu&&streifen[m.n][e.id]||plan.gang&&e.sw.wache===plan.rollen.length-1&&plan.gang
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
 const kollege=s.sw.besetzung===2&&s.enemies[team[m.n]?.[e.id]]
 const sicht=kollege&&tauglich(kollege,t)&&len(e,kollege)<7&&clear(s,eyes(e),eyes(kollege))
 if(len(e,q)>.46){
  delete e.wartet;delete d.kontakt;d.halt=0
  let tempo=1.05+.09*(e.slot%4)
  if(sicht&&e.id>kollege.id&&Math.abs(angle(face(e,q)-face(e,kollege)))<.98)
   tempo=clamp(.59+len(e,kollege)*.18,.71,1.49)
  order(s,e,q,tempo,dt,emit)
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
 // Der Werkzeugträger erreicht seinen Kollegen am Ende des Gangs.
 // Die übrigen Teams tauschen wie bisher am Ausgangspunkt.
 if(a?.partner!=null&&d.index===(a.übergabeAmZiel?max:0))uebergeben(s,e,d,a,emit)
 if(e.sw.runde&&t>=d.halt&&(d.anlass!=='Sperre'||d.index)){
  // Die beiden Posten decken einander. Eine abgezogene, getroffene
  // oder im Kampf gebundene Wache hält die andere nicht am Platz fest.
  if(m.n===11&&tauglich(kollege,t)&&!kollege.stall&&t-d.halt<38){
   const dienst=kollege.sw.dienst
   if(!dienst.halt&&len(kollege,ziel(kollege,m,vertrag(m,kollege.id),dienst))>.5)return
  }
  d.index+=d.richtung;d.halt=0
  delete e.wartet;delete d.kontakt;delete e.klinke;e.think=0;e.route=[]
  return
 }
 const partner=a?.partner!=null?s.enemies[a.partner]:sicht?kollege:null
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
export function pruefeSchicht(e,m,t,plan,neu=true){
 const d=e.sw.dienst
 if(plan.fahrzeug||e.sw.reserve)return d==null
 const letzte=e.sw.runde?(vertrag(m,e.id)?.via?.length||0)+1:0
 if(!d||typeof d!=='object'||!Number.isInteger(d.index)||d.index<0||
   d.halt>0&&((d.index===0&&d.richtung<0)||(letzte>0&&d.index===letzte&&d.richtung>0))||
   d.index>letzte||Math.abs(d.richtung)!==1||
   !Number.isSafeInteger(d.umlauf)||d.umlauf<0||!Number.isInteger(d.abbruch)||d.abbruch<0||
   !['Schicht','Rückkehr','Einsatz','Sperre'].includes(d.anlass))return false
 const k={id:e.id,home:e.home,sw:{wache:e.sw.wache,gerät:plan.gerät||({radio:'funk',foreman:'liste',breach:'bund'})[e.sw.rolle]||null,blick:e.sw.blick}}
 planeDienst(k,m,plan,true,neu)
 if(m.n===2&&neu)klotenSchicht(e,k.sw)
 // Nur die fünf früheren Laufzettel im Werk ändern sich. Aktuelle Position,
 // Deckung und Kampfbefehl bleiben beim Laden erhalten.
 if(m.n===11&&neu){
  const alt={15:[516,-31],16:[517,-33],26:null,27:[576,-260],28:[887,-230]}[e.id]
  if(alt!==undefined&&(alt?e.sw.runde&&len(e.sw.runde,{x:alt[0],y:6,z:alt[1]})<.01:!e.sw.runde)){
   e.sw.runde=k.sw.runde
   if(e.state==='patrol'&&!e.einsatz)e.route=[]
  }
 }
 // Alte Streifenkarten führen zum früheren Steig im Pass. Nur dieses genaue
 // Ziel auf den versetzten Steig übertragen, Positionsdaten bleiben unberührt.
 if(!neu&&m.n===7&&e.id===27&&e.sw.runde&&len(e.sw.runde,{x:277,y:59,z:-75})<.01){
  e.sw.runde=k.sw.runde;e.route=[]
 }
 if(k.sw.gerät!==e.sw.gerät||k.sw.dienst.pose!==d.pose||
    (!e.angekommen&&(!!k.sw.runde!==!!e.sw.runde||k.sw.runde&&len(k.sw.runde,e.sw.runde)>.01)))return false
 return Number.isFinite(d.halt)&&d.halt>=0&&d.halt<t+7&&
  [d.kontakt,d.geste,d.naechste].every(q=>q==null||Number.isFinite(q)&&q>=0&&q<t+6)&&
  (d.beleg==null||Number.isInteger(d.beleg)&&d.beleg>=0&&d.beleg<=d.umlauf)
}
