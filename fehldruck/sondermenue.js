import {load} from './save.js'
import {preferred,prefer,levels,resumeMission,best,resumeChapter} from './progress.js'
import {editions} from './extras.js'
import {names} from './mission.js'
import {kapitelwahl} from './archive.js'
import {schichtStand} from './zweite-schicht.js'
import {bestwelle} from './werkhof.js'
const $=id=>document.getElementById(id)
export function sondermenue(dialog,begin,swiss){
 const stufe=$('sonderStufe')
 for(const [id,name] of Object.entries(levels))stufe.add(new Option(name,id))
 function stand(){
  const alt=load(),d=preferred().difficulty,orte=Object.keys(editions)
  const weiter=orte.filter(id=>resumeMission(id,d))
  const zahl=orte.filter(id=>best(id,d)||best(id,d,true)).length
  const schicht=schichtStand(d)
  const stufen=Object.keys(levels).filter(k=>k!==d)
  const anders=stufen.filter(k=>schichtStand(k).weiter)
  const altEinzel=stufen.filter(k=>orte.some(id=>resumeMission(id,k)))
  const hinweis=liste=>liste.length?' · Spielstand auf '+liste.map(k=>levels[k]).join(', '):''
  const wo=[alt&&'Erstausgabe',(schicht.weiter||anders.length)&&'Zweite Schicht',...weiter.map(id=>editions[id].name),
   !weiter.length&&altEinzel.length&&'Einzeleinsätze'].filter(Boolean)
  $('sonderStand').textContent=wo.length?'Weiter · '+wo.join(' · '):'Erstausgabe · Zweite Schicht · Einzeleinsätze'
  $('erstStand').textContent=alt?'Fortsetzen · '+names[alt.checkpoint]+' · '+levels[alt.difficulty||'normal']:
   names.slice(1).filter((_,i)=>i===0||resumeChapter(i+1,d)).length+'/'+(names.length-1)+' Kapitel offen'
  $('einzelStand').textContent=zahl+'/'+orte.length+' abgeschlossen'+(weiter.length?' · Weiter · '+weiter.map(id=>editions[id].name).join(', '):'')+hinweis(altEinzel)
  $('schichtStand').textContent=schicht.text+hinweis(anders)
  stufe.value=d;$('modeLabel').textContent=levels[d]
 }
 function gruppen(fokus='erst'){
  stand();dialog('gruppen');$(fokus).focus()
 }
 function erste(fokus){
  const alt=load(),d=preferred().difficulty
  $('continue').hidden=!alt
  $('continue').textContent=alt?'Fortsetzen · '+names[alt.checkpoint]+' · '+levels[alt.difficulty||'normal']:''
  $('new').textContent=(alt?'Neu starten':'Neue Ausgabe')+' · '+levels[d]
  $('new').classList.toggle('red',!alt)
  $('stufenTitel').textContent='Kapitel · '+levels[d]
  kapitelwahl($('erstKapitel'),begin,d)
  dialog('erstausgabe');$(fokus||(alt?'continue':'new')).focus()
 }
 $('sonder').onclick=()=>gruppen()
 $('erst').onclick=()=>erste()
 stufe.onchange=()=>{prefer(stufe.value,preferred().variant);stand()}
 $('gruppenZurueck').onclick=()=>{dialog(null);$('sonder').focus()}
 $('erstZurueck').onclick=()=>gruppen()
 $('return').onclick=()=>gruppen('special')
 return {erste,gruppen,aktuell(){
  stand();$('alpenStand').textContent=swiss.status()
  $('bestwelle').textContent='Persönliche Bestwelle · '+bestwelle()
 }}
}
