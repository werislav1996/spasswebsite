// Ein gemeinsamer Weg für Tastatur, Maus und Touch. Der Dialog ändert
// die echte Waffe. Zielbefehle lesen die letzte unverschobene Blickrichtung.
import {GUNS,current} from './weapons.js'
import * as kampf from './kampf53.js'
import * as funk from './funk53.js'
import * as umwelt from './umwelt53.js'
import * as umbau from './umbau53.js'
const module53=[['Waffenfunktion',kampf],['Funk und Unterstützung',funk],['Umgebung',umwelt],['Feldumbau',umbau]]
export function auswahl53(s){
 const g=current(s.w)
 return module53.map(([name,m])=>[name,m.befehle(s,g)]).filter(([,zeilen])=>zeilen.length)
}
export function befehl53(s,key,emit=()=>{}){
 const g=current(s.w)
 if(s.mode!=='play'||s.sw?.seat||s.transit||s.pose||s.w.outgoing||s.w.install||s.w.reload||s.held||s.p.hp<=0)return false
 for(const [,m] of module53)if(m.befehle(s,g).some(([id])=>key===id)){
  m.befehl(s,g,key,emit)
  return true
 }
 return false
}
export function feldGueltig53(s){
 return module53.every(([,m])=>m.gueltig(s))
}
export function feldmenue53(state,controls,audio,emit,zurueck){
 const el=document.getElementById('feld53'),inhalt=el.querySelector('section')
 const status=el.querySelector('output'),fertig=el.querySelector('button')
 let welt
 function anzeigen(fokus){
  const s=state(),g=current(s.w)
  el.querySelector('h2').textContent=GUNS[g.id].name
  const scroll=inhalt.scrollTop
  inhalt.replaceChildren()
  for(const [name,zeilen] of auswahl53(s)){
   const titel=document.createElement('h3')
   titel.textContent=name;inhalt.append(titel)
   for(const [key,text] of zeilen){
    const knopf=document.createElement('button')
    knopf.type='button';knopf.dataset.auftrag=key;knopf.textContent=text
    knopf.onclick=()=>{
     if(welt!==state()||!el.open)return
     status.textContent='Ausgeführt · '+text
     s.mode='play'
     try{befehl53(s,key,e=>{if(e.type==='hint')status.textContent=e.text;emit(e)})}
     finally{if(s.mode==='play')s.mode='feld53'}
     if(s.w.outgoing||s.mode!=='feld53'){schliessen();return}
     anzeigen(key)
    }
    inhalt.append(knopf)
    if(fokus===key)knopf.focus({preventScroll:true})
   }
  }
  inhalt.scrollTop=scroll
 }
 function schliessen(weiter=true){
  if(!el.open)return
  el.close()
  controls.flush()
  if(welt===state()&&welt.mode==='feld53'){
   welt.mode='play'
   zurueck();audio.pause(false)
   if(weiter)controls.lock()
  }
  welt=null
 }
 fertig.onclick=()=>schliessen()
 el.oncancel=e=>{e.preventDefault();schliessen()}
 el.onkeydown=e=>{
  if(e.code==='KeyN'||e.code==='Escape'){e.preventDefault();e.stopPropagation();if(!e.repeat)schliessen()}
 }
 return {schliessen,oeffnen(){
  const s=state(),g=current(s.w)
  if(s.mode!=='play'||s.w.reload||s.w.outgoing||s.w.install||s.transit||s.pose||s.held||s.w.inspect||s.w.burst||
     s.w.marken136||s.w.laser142!=null||s.w.ladung138!=null||s.w.zug120!=null){
   emit({type:'hint',text:'Laufenden Handgriff beenden'});return false
  }
  if(!auswahl53(s).length){
   emit({type:'hint',text:({steinwaechter:'Zuerst mit T aufstellen',murmeltier:'Raupe zuerst absetzen',hornisse:'B für Aufklärung, mit Feuer starten'})[g.id]||'Keine Feldbefehle · U zum Umbauen'})
   return false
  }
  welt=s;welt.mode='feld53';controls.flush();controls.unlock();audio.pause(true)
  status.textContent='Befehle gelten direkt. Zum Zielen zurück ins Spiel.'
  anzeigen();el.showModal();inhalt.scrollTop=0;return true
 }}
}
