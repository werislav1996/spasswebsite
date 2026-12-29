import {bericht54} from './swiss-folgen54.js'
import {startauswahl} from './startauswahl.js'
import {book,startwaffenFreigeben} from './bilanz.js'
import {lauf} from './swiss-lauf.js'
import {gescheitert} from './swiss-adlerauge-schutz.js'
import {folge,rangVon,nachfolger,kapitel} from './swiss-reihenfolge.js'
import {atlas} from './swiss-atlas.js'
import {levels,preferred,clock} from './progress.js'
import {debugDienst} from './swiss-dienst.js'
import {flugbericht} from './swiss-flugplatz.js'
const el=id=>document.getElementById(id)
export function swissMenue({begin,menu,dialog,state}){
 let zurück,db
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
 function kopf(kicker,titel,ziel=()=>menu('swissman')){
  zurück=ziel
  box.replaceChildren()
  add('small',kicker)
  const kopf=add('div','');kopf.className='row'
  add('h2',titel,kopf)
  button('Zurück',zurück,'',kopf)
  dialog('alpenrot')
  box.scrollTop=0
 }
 function messwerte(m,sw){
  const feld=add('details','')
  add('summary',kapitel(m)+' · '+Math.round(sw.meters)+' m · '+clock(sw.bildzeit||sw.active),feld)
  if(m.n===13&&sw.gerettet!=null)add('strong',sw.gerettet+' von 8 gerettet',feld)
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
 function öffnen(fokus){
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
  const neuTaste=button('Neue Kampagne',()=>{
   const start=()=>neuStart(l.start(1,false,auswahl.value))
   if(!alt||l.fertig()){start();return}
   kopf('SWISSMAN   /   ZÜRICH','Neu beginnen?',()=>öffnen('neu'))
   add('p','Der laufende Kontrollpunkt wird ersetzt. Freigespielte Kapitel bleiben offen.')
   button('In Zürich beginnen',start,'red')
   button('Abbrechen',zurück).focus()
  },alt&&!l.fertig()?'':'red',neu)
  add('small','KAPITEL WIEDERHOLEN    /    Der laufende Spielstand bleibt erhalten.')
  const liste=add('div','');liste.className='swListe'
  const kampagne=folge.map(n=>atlas[n-1])
  for(const m of kampagne){
   const a=button(kapitel(m),()=>neuStart(l.start(m.n,true,auswahl.value)),'',liste)
   a.disabled=rangVon(m.n)>l.frei();a.title=m.n===10?m.zone+' · '+m.intro:m.zone
  }
  const berichte=kampagne.map(m=>[m,l.bericht(m.n)]).filter(([,sw])=>sw)
  const zeiten=berichte.length&&button('Lokale Laufzeiten',()=>{
   kopf('SWISSMAN   /   AUF DIESEM GERÄT','Laufzeiten',()=>öffnen('zeiten'))
   button('Zur Kapitelwahl',zurück).focus()
   for(const [m,sw] of berichte)messwerte(m,sw)
  })
  const taste=fokus==='neu'?neuTaste:fokus==='zeiten'?zeiten:box.querySelector('button.red')
  taste?.focus()
 }
 el('swissman').onclick=öffnen
 return {speichern:l.schreibe,
  status(){
   const alt=l.weiter(),n=alt?.sw.n||folge[l.frei()-1]||folge[0]
   const fertig=l.fertig(),zahl=fertig?folge.length:l.frei()-1
   return 'Operation Alpenrot · '+zahl+'/'+folge.length+' · '+(fertig?'Abgeschlossen':(alt?'Weiter · ':'')+kapitel(atlas[n-1]))
  },
  escape(){if(box.hidden)return false;zurück();return true},
  niederlage(s,retry){
   kopf('SWISSMAN   /   08   /   ADLERAUGE',gescheitert)
   button('Letzter sicherer Kontrollpunkt',retry,'red').focus()
   button('Kapitel neu starten',()=>neuStart(l.start(13,!!s.sw.probe,s.difficulty)))
   button('Kapitelwahl',()=>{menu();öffnen()})
  },
  bericht(s){
   const q=l.ziel(s)
   if(!q)return
   const m=atlas[q.n-1],sw=s.sw
   kopf('SWISSMAN   /   '+m.time+'   ·   '+m.zone,kapitel(m),()=>{menu('swissman');öffnen()})
   const freigabe=startwaffenFreigeben()
   if(freigabe)add('strong',freigabe)
   if(q.n===13){
    add('strong',q.gerettet+' von 8 gerettet')
    if(q.gerettet===8)add('p','Alle Techniker sind durch. Sie schalten im Réduit den Wartungsweg für dich frei.')
   }
   if(q.n===4&&sw.belegort){
    const quelle={Schnitt:'Vorschau im Schnitt',Regie:'Kontrollbild in der Regie',Aufnahmeraum:'Klappe vor der Kulisse'}
    add('p','Original gesichert · '+quelle[sw.belegort])
   }
   if(q.n===6){
    add('strong','Nachschub gestoppt · '+(2-q.carry.length)+' von 2')
    add('p',q.carry.length?'Martin folgt der Spur der Werftfahrzeuge in die Schlucht. An der Steinbrücke ist mit Verstärkung zu rechnen.':
     'Die Passstrasse bleibt ohne Nachschub. Die Kennfarbe am Kai führt Martin zur Schlucht.')
   }else add('p',q.n===10?flugbericht(s,q.carry)+' '+m.result:m.result)
   add('small',Math.round(sw.meters)+' m   /   '+clock(sw.bildzeit||sw.active)+' aktiv   /   '+clock(sw.nochmals||sw.repeat)+' erneut gespielt   /   '+s.stats.kills+' Abschüsse')
   if(nachfolger(q.n)&&!q.probe){
    if(q.folge)add('strong',bericht54[q.folge])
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
