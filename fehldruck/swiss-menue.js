import {startauswahl} from './startauswahl.js'
import {book,startwaffenFreigeben} from './bilanz.js'
import {lauf} from './swiss-lauf.js'
import {folge,rangVon,nachfolger,kapitel} from './swiss-reihenfolge.js'
import {atlas} from './swiss-atlas.js'
import {levels,preferred,clock} from './progress.js'
import {debugDienst} from './swiss-dienst.js'
import {flugbericht} from './swiss-flugplatz.js'
const el=id=>document.getElementById(id)
export function swissMenue({begin,menu,dialog,state}){
 let db
 try{db=localStorage}catch{}
 const l=lauf(db),box=el('alpenrot')
 if(!book.startwaffen&&(l.frei()>1||l.bericht(1)))startwaffenFreigeben()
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
  add('summary',kapitel(m)+' · '+Math.round(sw.meters)+' m · '+clock(sw.bildzeit||sw.active),feld)
  for(const [i,r] of sw.rows.entries()){
   const zeile=add('div','',feld)
   add('strong','ABCDEF'[i]+'   '+r.name,zeile)
   if(r.from===null){add('span','Umgangen',zeile);continue}
   add('span',Math.round(r.m)+' m · '+clock(r.bildzeit||r.t)+' aktiv · '+clock(r.wait)+' ohne Eingabe',zeile)
   add('span',(r.first===null?'Kein Kontakt':'Kontakt bei '+clock(r.first))+' · '+r.acts+' Aktionen',zeile)
   add('span','Bereit '+(r.ready.join(', ')||'–')+' · angekommen '+(r.arrived.join(', ')||'–')+' · '+r.end,zeile)
  }
 }
 const neuStart=s=>startauswahl(s,w=>begin(w,!w.sw.probe))
 function öffnen(){
  kopf('R17   /   36 STUNDEN   /   EINZELSPIELER','SWISSMAN')
  const alt=l.weiter(),d=preferred().difficulty
  if(alt&&l.frei()>1)startwaffenFreigeben()
  add('p','Operation Alpenrot · Zürich bis Bern. '+atlas[0].intro)
  if(l.hinweis())add('small',l.hinweis())
  if(l.fertig())add('small','Die Sendung ist angekommen. Alle dreizehn Kapitel sind verfügbar.')
  if(alt&&!l.fertig())button('Fortsetzen   /   '+kapitel(atlas[alt.sw.n-1])+' · '+alt.sw.rows[alt.stage-1].name,()=>alt.sw.auswahlOffen?neuStart(alt):begin(alt),'red')
  const neu=add('div','');neu.className='swStart'
  const auswahl=add('select','',neu);auswahl.setAttribute('aria-label','Schwierigkeit')
  for(const [value,text] of Object.entries(levels)){
   const option=add('option',text,auswahl);option.value=value;option.selected=value===d
  }
  button('Neue Kampagne',()=>{
   const start=()=>neuStart(l.start(1,false,auswahl.value))
   if(!alt||l.fertig()){start();return}
   kopf('SWISSMAN   /   ZÜRICH','Neu beginnen?')
   add('p','Der laufende Kontrollpunkt wird ersetzt. Freigespielte Kapitel bleiben offen.')
   button('In Zürich beginnen',start,'red')
   button('Abbrechen',öffnen)
  },alt&&!l.fertig()?'':'red',neu)
  add('small','KAPITEL WIEDERHOLEN    /    Der laufende Spielstand bleibt erhalten.')
  const liste=add('div','');liste.className='swListe'
  const kampagne=folge.map(n=>atlas[n-1])
  for(const m of kampagne){
   const a=button(kapitel(m),()=>neuStart(l.start(m.n,true,auswahl.value)),'',liste)
   a.disabled=rangVon(m.n)>l.frei();a.title=m.n===10?m.zone+' · '+m.intro:m.zone
  }
  const berichte=kampagne.map(m=>[m,l.bericht(m.n)]).filter(([,sw])=>sw)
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
   const q=l.ziel(s)
   if(!q)return
   const m=atlas[q.n-1],sw=s.sw
   kopf('SWISSMAN   /   '+m.time+'   ·   '+m.zone,kapitel(m))
   const freigabe=startwaffenFreigeben()
   if(freigabe)add('strong',freigabe)
   if(q.n===4&&sw.belegort){
    const quelle={Schnitt:'Vorschau im Schnitt',Regie:'Kontrollbild in der Regie',Aufnahmeraum:'Klappe vor der Kulisse'}
    add('p','Original gesichert · '+quelle[sw.belegort])
   }
   add('p',q.n===10?flugbericht(s,q.carry.length)+' '+m.result:m.result)
   add('small',Math.round(sw.meters)+' m   /   '+clock(sw.bildzeit||sw.active)+' aktiv   /   '+clock(sw.nochmals||sw.repeat)+' erneut gespielt   /   '+s.stats.kills+' Abschüsse')
   if(nachfolger(q.n)&&!q.probe){
    const next=atlas[nachfolger(q.n)-1]
    button('Weiter   /   '+kapitel(next),()=>neuStart(l.naechste(q)),'red')
    add('small',next.time+'   ·   '+next.zone)
    if(next.n===10)add('p',next.intro)
   }
   button('Wiederholen',()=>neuStart(l.start(m.n,true,s.difficulty,s.sw.carry)))
   button('Kapitelwahl',()=>{menu();öffnen()})
   messwerte(m,sw)
   box.querySelector('.red')?.focus()
  }}
}
