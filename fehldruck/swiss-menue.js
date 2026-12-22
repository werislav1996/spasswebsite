import {lauf} from './swiss-lauf.js'
import {atlas} from './swiss-atlas.js'
import {levels,preferred,clock} from './progress.js'
import {debugDienst} from './swiss-dienst.js'
import {flugbericht} from './swiss-flugplatz.js'
const el=id=>document.getElementById(id)
export function swissMenue({begin,menu,dialog,state}){
 let db
 try{db=localStorage}catch{}
 const l=lauf(db),box=el('alpenrot')
 const debug=new URLSearchParams(location.search).has('swissDebug')
 if(debug)Object.defineProperty(window,'swissDienst',{configurable:true,value:()=>{
  const s=state()
  return s.sw?{...debugDienst(s),phase:s.stage,zeiten:structuredClone(s.sw.rows)}:null
 }})
 function add(tag,text,parent=box){
  const b=document.createElement(tag);b.textContent=text;parent.append(b);return b
 }
 function button(text,fn,cls='',parent){
  const b=add('button',text,parent);b.type='button';b.className=cls;b.onclick=fn;return b
 }
 function kopf(kicker,titel){
  box.replaceChildren()
  add('small',kicker)
  const kopf=add('div','');kopf.className='row'
  add('h2',titel,kopf)
  button('Zurück',menu,'',kopf)
  dialog('alpenrot')
  box.scrollTop=0
 }
 function messwerte(m,sw){
  const feld=add('details','')
  add('summary',m.name+' · '+Math.round(sw.meters)+' m · '+clock(sw.bildzeit||sw.active),feld)
  for(const [i,r] of sw.rows.entries()){
   const zeile=add('div','',feld)
   add('strong','ABCDEF'[i]+'   '+r.name,zeile)
   if(r.from===null){add('span','Umgangen',zeile);continue}
   add('span',Math.round(r.m)+' m · '+clock(r.bildzeit||r.t)+' aktiv · '+clock(r.wait)+' ohne Eingabe',zeile)
   add('span',(r.first===null?'Kein Kontakt':'Kontakt bei '+clock(r.first))+' · '+r.acts+' Aktionen',zeile)
   add('span','Bereit '+(r.ready.join(', ')||'–')+' · angekommen '+(r.arrived.join(', ')||'–')+' · '+r.end,zeile)
  }
 }
 function öffnen(){
  kopf('R17   /   36 STUNDEN   /   EINZELSPIELER','SWISSMAN')
  const alt=l.weiter(),d=preferred().difficulty
  add('p','Operation Alpenrot · Zürich bis Bern. Martin erkennt auf dem Bildschirm einen alten Bildfehler seiner Zeitung. Im Hof liest jemand die Namen an den Klingeln.')
  if(l.hinweis())add('small',l.hinweis())
  if(l.fertig())add('small','Die Sendung ist angekommen. Alle zwölf Kapitel sind verfügbar.')
  if(alt&&!l.fertig())button('Fortsetzen   /   '+atlas[alt.sw.n-1].name+' · '+alt.sw.rows[alt.stage-1].name,()=>begin(alt),'red')
  const neu=add('div','');neu.className='swStart'
  const auswahl=add('select','',neu);auswahl.setAttribute('aria-label','Schwierigkeit')
  for(const [value,text] of Object.entries(levels)){
   const option=add('option',text,auswahl);option.value=value;option.selected=value===d
  }
  button('Neue Kampagne',()=>{
   const start=()=>begin(l.start(1,false,auswahl.value),true)
   if(!alt||l.fertig()){start();return}
   kopf('SWISSMAN   /   ZÜRICH','Neu beginnen?')
   add('p','Der laufende Kontrollpunkt wird ersetzt. Freigespielte Kapitel bleiben offen.')
   button('In Zürich beginnen',start,'red')
   button('Abbrechen',öffnen)
  },alt&&!l.fertig()?'':'red',neu)
  add('small','KAPITEL WIEDERHOLEN    /    Der laufende Spielstand bleibt erhalten.')
  const liste=add('div','');liste.className='swListe'
  for(const m of atlas){
   const a=button(String(m.n).padStart(2,'0')+'   '+m.name,()=>begin(l.start(m.n,true,auswahl.value)),'',liste)
   a.disabled=m.n>l.frei();a.title=m.n===10?m.zone+' · '+m.intro:m.zone
  }
  const berichte=atlas.map(m=>[m,l.bericht(m.n)]).filter(([,sw])=>sw)
  if(berichte.length)button('Lokale Laufzeiten',()=>{
   kopf('SWISSMAN   /   AUF DIESEM GERÄT','Laufzeiten')
   button('Zur Kapitelwahl',öffnen)
   for(const [m,sw] of berichte)messwerte(m,sw)
  })
  box.querySelector('button.red')?.focus({preventScroll:true})
 }
 el('swissman').onclick=öffnen
 return {speichern:l.schreibe,
  escape(){if(box.hidden)return false;menu();return true},
  bericht(s){
   const q=l.ziel(s),m=atlas[s.sw.n-1],sw=s.sw
   kopf('SWISSMAN   /   '+m.time+'   ·   '+m.zone,m.name)
   add('p',q.n===10?flugbericht(s,q.carry.length)+' '+m.result:m.result)
   add('small',Math.round(sw.meters)+' m   /   '+clock(sw.bildzeit||sw.active)+' aktiv   /   '+clock(sw.nochmals||sw.repeat)+' erneut gespielt   /   '+s.stats.kills+' Abschüsse')
   if(q.n<12&&!q.probe){
    const next=atlas[q.n]
    button('Weiter   /   '+next.name,()=>begin(l.naechste(q),true),'red')
    add('small',next.time+'   ·   '+next.zone)
    if(next.n===10)add('p',next.intro)
   }
   button('Wiederholen',()=>begin(l.start(m.n,true,s.difficulty,s.sw.carry)))
   button('Kapitelwahl',()=>{menu();öffnen()})
   messwerte(m,sw)
   box.querySelector('.red')?.focus()
  }}
}
