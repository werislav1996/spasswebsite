import {posten88} from './werkhof-posten88.js'
import {dachtypen} from './werkhof-dach.js'
import {GUNS} from './weapons.js'
import {posten87} from './werkhof-posten87.js'
import {flotte87} from './werkhof-flotte87.js'
import {posten86} from './werkhof-posten86.js'
import {posten85} from './werkhof-posten85.js'
import {posten84} from './werkhof-posten84.js'
import {buche} from './werkhof-kasse.js'

const extras={drohne88:'Luftwache',soldat87:'Eigener Trupp',panzerzug87:'Panzerzug',zug86:'Versorgungszug',boot86:'Patrouillenboot',predator:'Predator',ac_minigun:'AC-130 · 25 mm',ac_spreng:'AC-130 · 40 mm',ac_schwer:'AC-130 · 105 mm',grenade:'Sprengmittel',sonstige:'Sonstige',aufgabe:'Ergeben',ko:'K. o.',trupp:'Gegner ausgeschaltet'}
for(const art of ['turm','flamme','rakete','claymore'])extras['posten_'+art]=posten84[art].name
for(const art of ['schrot','praezision','minigun','moerser','abfang','bunker'])extras['posten_'+art]=posten85[art].name
for(const art of ['nest','zwilling','kanone','salve','panzerabwehr','ciws','fern'])extras['posten_'+art]=posten86[art].name
for(const [art,m] of Object.entries({...posten87,...posten88,...dachtypen}))if(m.schaden)extras['posten_'+art]=m.name
for(const [art,m] of Object.entries(flotte87))extras[art]=m.name
export const waffenname=id=>Object.hasOwn(extras,id)?extras[id]:Object.hasOwn(GUNS,id)?GUNS[id].name:extras.sonstige
export const stufen={easy:'Leicht',normal:'Normal',hard:'Schwer'}
export const statistik=()=>({waffen:{},fahrzeuge:0,aufgaben:0,bosse:0})
export function wellenziel(h){
 const n=h.welle
 const [art,text,ziel]=[
  ['wechsel','Verschiedene Waffen einsetzen',2],
  ['boden','Abschüsse am Boden',Math.min(n+2,10)],
  ['serie','Abschüsse ohne erlittenen Schaden',Math.min(n+2,8)],
  ['luft','Abschüsse aus der Luft',Math.min(n+1,8)],
  ['schutz','Saboteure stoppen',Math.min(1+Math.floor(n/5),5)]
 ][n%5]
 h.aufgabe={art,text,ziel,wert:0,bonus:75+25*Math.min(n,10),fertig:false,ids:[]}
 h.beginn={verdient:h.verdient,ausgaben:h.konto.ausgaben,reparatur:h.konto.summen.reparatur||0,abschuss:h.konto.summen.abschuss||0,
  aufgabe:h.konto.summen.aufgabe||0,verkauf:h.konto.summen.verkauf||0,schaden:0}
}
export function abrechnen(h,e,betrag){
 const kill=!e.resigned&&!e.ko&&!e.hp
 const id=e.resigned?'aufgabe':e.ko?'ko':e.hofWaffe||'trupp'
 const b=h.statistik
 const quelle=waffenname(id)===extras.sonstige?'sonstige':id
 buche(h,betrag,waffenname(quelle),'abschuss',quelle,e.ort87)
 if(!kill)return
 if(e.box)b.fahrzeuge++
 if(e.typ==='boss')b.bosse++
 b.waffen[quelle]=(b.waffen[quelle]||0)+1
 const a=h.aufgabe
 if(!a||a.fertig||!e.hofWaffe)return
 const luft=quelle==='drohne88'||Object.hasOwn(flotte87,quelle)||quelle==='predator'||quelle.startsWith('ac_')
 if(a.art==='wechsel'){
  if(a.ids.includes(quelle))return
  a.ids.push(quelle)
 }else if(a.art==='luft'&&!luft||a.art==='boden'&&luft||a.art==='schutz'&&!e.auftrag)return
 if(++a.wert===a.ziel){
  a.fertig=true;b.aufgaben++
  buche(h,a.bonus,'Aufgabe erfüllt','aufgabe')
 }
}
export function ergebnis(h){
 const bonus=200+25*h.welle
 buche(h,bonus,'Welle '+h.welle,'welle')
 const anteil=art=>(h.konto.summen[art]||0)-(h.beginn[art]||0)
 h.abschluss={t:h.zeit,welle:h.welle,verdient:h.verdient-h.beginn.verdient,
  reparatur:anteil('reparatur'),abschuss:anteil('abschuss'),extras:anteil('aufgabe'),verkauf:anteil('verkauf'),schaden:h.beginn.schaden||0,
  ausgaben:h.konto.ausgaben-h.beginn.ausgaben,bonus,aufgabe:h.aufgabe.fertig?h.aufgabe.bonus:0}
}
