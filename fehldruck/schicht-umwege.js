// Die Handgriffe sitzen auf vorhandenen Möbeln. Sie sind weder
// Kontrollpunkte noch Voraussetzungen für den Abschluss des Kapitels.
import {FOKUS,focusAllowed} from './fokus.js'

const umwege={
 sturm:{
  kaiRelais:{pos:[34.6,1.06,50.03],nach:'stromkai',vor:'ketteA',tag:'DECKRUF',
   label:'Deckruf am Kran und am Steg trennen',quittung:'Deckruf getrennt · Keine Streife an Kran und Landesteg'},
  bordweste:{pos:[49.8,11.19,63],nach:'ketteA',vor:'praege',tag:'WESTE',
   label:'Schutzplatten aus der Bordweste nehmen'}
 },
 hotel:{
  espresso:{pos:[47.31,10.94,13],nach:'linse',tag:'CAFÉ',
   label:'Espresso trinken · Fokus auffüllen'}
 },
 villa:{
  korrektur:{pos:[24.58,.87,15.56],nach:'loge',vor:'satzkasten',tag:'GUT ZUM DRUCK',
   label:'Korrektur abzeichnen · Keine Wartezeit bei Alarm',quittung:'Gut zum Druck · Bei Alarm entfällt die Zusatzprüfung'}
 }
}
export function bestuecken(m){
 for(const [key,{pos,tag,label}] of Object.entries(umwege[m.id]||{})){
  m.spots[key]=pos
  m.tasks[key]={tag,title:label,label,angle:0}
 }
}
function moeglich(s,key){
 if(key==='kaiRelais')return !s.flags.deckAlarm
 if(key==='bordweste')return s.p.armor<30
 if(key==='espresso')return s.energy<FOKUS.max&&focusAllowed(s)
 return true
}
export function angebot(s){
 const {p,flags:f}=s
 if(s.mode!=='play'||!umwege[s.op])return
 for(const [key,{pos:[x,y,z],nach,vor}] of Object.entries(umwege[s.op])){
  if(f[nach]&&!f[vor]&&!f[key]&&Math.abs(p.y+1-y)<1.6&&Math.hypot(x-p.x,z-p.z)<2.7&&moeglich(s,key))return key
 }
}
export function nutzen(s,key){
 if(key==='bordweste'){
  const gewinn=Math.min(30-s.p.armor,s.rules?.includes('ueberleben')?6:s.difficulty==='hard'?12:18)
  s.p.armor+=gewinn
  return 'Bordweste · Schutz +'+gewinn
 }
 if(key==='espresso'){
  const gewinn=Math.min(FOKUS.max-s.energy,FOKUS.cost)
  s.energy+=gewinn
  return 'Espresso · Fokus +'+gewinn
 }
 return umwege[s.op]?.[key]?.quittung
}
export function umwegeGueltig(s){
 const {flags:f,actionAt:t}=s
 for(const [op,orte] of Object.entries(umwege))for(const [key,{nach,vor}] of Object.entries(orte)){
  if(!f[key]&&t?.[key]===undefined)continue
  if(op!==s.op||f[key]!==true||!f[nach]||!Number.isFinite(t?.[key])||t[key]<t[nach]||f[vor]&&t[key]>t[vor])return false
  if(key==='kaiRelais'&&f.deckAlarm||key==='espresso'&&!focusAllowed(s))return false
 }
 return true
}
