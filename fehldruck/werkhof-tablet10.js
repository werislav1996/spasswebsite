import {tabletkarte} from './werkhof-tabletkarte10.js'
import {stellungen,bereit,fern86,startEgo83,werkzeuge,einfach} from './werkhof-ego83.js'
import {amDach,dachplatz} from './werkhof-dach.js'
import {ort87} from './werkhof-abwehr87.js'
import {angriffsseiten,vorblick,peilung} from './werkhof-karte80.js'
import {credits} from './werkhof-kasse.js'
import {bauPause,hqStufe,module82,platzLimit} from './werkhof-basis82.js'
import {hauptstufen,rang10,ab10,bezirksrang,flugFrei} from './werkhof-stufen10.js'
import {katalog10,rolle10,varianten10,empfehlung10,erweitern10,ausbau10,umrüsten10,quellen10} from './werkhof-kommando10.js'
import {ansicht} from './werkhof-vorschau90.js'
import {ausbauliste} from './werkhof-upgradekarte.js'
import {neupreis} from './werkhof-posten84.js'
import {vorrat86} from './werkhof-posten86.js'
import {reihen,wirkung,reichweite,feuerrate} from './werkhof-upgrades.js'
import {bedarfAngebote,bedarfKaufen} from './werkhof-bedarf.js'
import {bezirke84,imBesitz,ausbau86,anzahl85,kapazitaet85,nutzen86,status86,hafen87} from './werkhof-felder85.js'
import {reisen,reiseziel} from './werkhof-standorte90.js'
import {buchen,reparaturPreis} from './werkhof-handel.js'
import {rollen87,plaetze87,bezahlt87,rekrut87,befehl87,befehle87} from './werkhof-trupp87.js'
import {flugliste88} from './werkhof-flug88.js'
import {dist} from './space.js'

const seiten={
 Einsatz:['Lage','Geschütze','Luft'],
 Verteidigung:['Bauen','Upgrades','Service'],
 Arsenal:['Ausrüstung'],
 Basis:['HQ','Außenposten','Truppen']
}
const aufgabe={
 tacker:'Infanterie',aktenwolf:'Panzerung',durchschlag:'Fahrzeuge',kleister:'Gruppen',rotation:'Dauerfeuer',kurzschluss:'Schwere Panzer',feierabend:'Flächenschaden',
 wache:'Eingänge',schrot:'Nahkampf',praezision:'Fernziele',granat:'Gruppen',rakete:'Fahrzeuge',jeep:'Patrouillen',
 flak:'Helikopter',abfang:'Luftziele',ciws:'Drohnenschwärme',moerser:'Deckung umgehen',l118:'Weite Ziele',m109:'Mobile Haubitze',
 sack:'Niedrige Deckung',draht:'Trupps bremsen',schiebetor:'Durchgang sperren',claymore:'Hinterhalt',
 munition:'Nachschub',sani:'Heilung',generator:'Notstrom',werkstatt:'Reparaturen',sensor:'Blenden',koeder:'Ablenkung',kommando:'Trupps stärken'
}
const zweck=['Munition','Günstiger bauen','Notstrom','Einnahmen']
function vorteil(id,n){
 return [n>=5?'3 Reservemagazine je Pause':n>=3?'2 Reservemagazine je Pause':'1 Reservemagazin je Pause',
  (n>=4?25:n===3?20:15)+' % Rabatt auf Baukosten',
  (30+15*(n-1))+' s Notstrom',credits(hafen87[n])+' je Welle'][id]
}
const farbe=['#86edd7','#9ad6ff','#ffcc7c','#ff967a']
const $=id=>document.getElementById(id)
function el(parent,tag,inhalt,klasse){
 const node=document.createElement(tag)
 if(klasse)node.className=klasse
 if(inhalt!=null)node.textContent=inhalt
 parent.append(node)
 return node
}
function taste(parent,label,fn,klasse='',gesperrt=false){
 const b=el(parent,'button',label,klasse)
 b.type='button';b.disabled=!!gesperrt;b.onclick=fn
 return b
}
function knopf(parent,label,info,fn,aktiv=false){
 const b=taste(parent,'',fn,'karte10')
 b.setAttribute('aria-pressed',aktiv)
 el(b,'b',label);el(b,'small',info)
 return b
}
const titel=(p,name)=>el(p,'h3',name)
const hinweis=(p,text)=>el(p,'p',text)
function auswahl(parent,optionen,wert,fn,label){
 const feld=el(parent,'select')
 feld.setAttribute('aria-label',label)
 for(const [id,text] of optionen)feld.add(new Option(text,id,false,id===wert))
 feld.onchange=()=>fn(feld.value)
 return feld
}
function balken(parent,h,art){
 const m=module82[art],grad=(h.versorgung.modellstufen[art]||1)-1
 const kraft=(m.schaden||einfach[art]?.[0]||({kanone:152,zwilling:53,ciws:75,nest:41,panzerabwehr:710,salve:185})[art])*wirkung(h,art)
 const takt=(m.takt||einfach[art]?.[1]||1)/(feuerrate(h,art)*(1+grad*.1))
 const reich=m.radius*reichweite(h,art),max=vorrat86({art,stufe86:grad+1})
 const werte=kraft?[['Schaden',kraft,800,''],['Feuerrate',1/takt,18,'/s'],['Reichweite',reich,180,' m'],['Verbrauch',100/(takt*max),15,' %/s']]:
  [['Vorrat',max,Math.max(m.vorrat*2,max),' '+m.einheit],['Radius',reich,40,' m']]
 const block=el(parent,'div','','werte10')
 werte.forEach(([name,n,limit,einheit],i)=>{
  const zeile=el(block,'div')
  el(zeile,'span',name);el(zeile,'b',Math.round(n*10)/10+einheit)
  const bar=el(zeile,'i')
  bar.style.setProperty('--wert',Math.min(100,n/limit*100)+'%');bar.style.setProperty('--ton',farbe[i])
 })
}
function schwäche(m,art){
 if(m.bogen||['granat','salve','moerser'].includes(art))return 'Braucht freien Raum über der Stellung.'
 if(m.luft||['flak','abfang','ciws'].includes(art))return 'Automatik sucht nur Luftziele.'
 if(art==='mg'||art==='fern')return 'Nur im Handbetrieb.'
 if(m.spreng||m.splitter||art==='rakete')return 'Abstand halten. Für kurze Distanzen ein MG ergänzen.'
 if(m.dach)return 'Nur auf einem Dachsockel. Freie Sicht und Strom nötig.'
 if(m.höhe)return 'Kann die eigene Schusslinie verdecken.'
 return m.strom?'Fällt ohne Strom aus.':'Außerhalb des Radius ohne Wirkung.'
}
export function kommando10(root,state,emit,aktionen){
 const tabs=el(root,'div','','tabs10'),unter=el(root,'div','','unter10')
 const inhalt=el(root,'div','','inhalt10'),luft=$('luftwahl')
 const schalter=el(root,'div','','schalter10')
 schalter.innerHTML='<label><input type="checkbox" id="hofAutoLaden91"> Alle Geschütze automatisch nachladen</label>'+
  '<small id="hofLadeInfo91"></small><label><input type="checkbox" id="hofHilfe90"> Zielhilfe für Dachgeschütze</label>'
 const mehr=el(luft,'details')
 el(mehr,'summary','Kamera, Wärmebild und Flugsteuerung')
 mehr.append(luft.querySelector('.optik82'),luft.querySelector(':scope > small'))
 root.append(luft)
 let seite,fach,standort='alle',modell='tacker',gruppe='Dach',grund='tacker',ziel=0,waffe,kartenpunkt,live,letztes=0,phase
 function wechseln(neu,bereich){
  seite=neu;fach=bereich||seiten[neu][0]
  zeichnen()
 }
 function starten(art){
  if(startEgo83(state(),art))aktionen.zu()
 }
 function modellwahl(id,modus='Bauen'){
  modell=id
  grund=rolle10(id)
  gruppe=grund?Object.keys(katalog10).find(k=>katalog10[k][grund]):'Fluggeräte'
  wechseln('Verteidigung',modus)
 }
 function paar(){
  return [el(inhalt,'div','','links10'),el(inhalt,'div','','rechts10')]
 }
 function ort(s,b){
  if(b.seite)return 'HQ · Eingang '+b.seite
  if(amDach(b))return 'Dach · '+dachplatz(b)?.name
  const p=ort87(b)
  return (bezirke84[b.revier85]?.name||'HQ')+' · '+peilung(s.p,p)+' '+Math.round(dist(s.p,p))+' m'
 }
 function einsatz(s,h){
  const [links,rechts]=paar(),kampf=h.phase==='welle'
  const bereich=b=>amDach(b)||h.batterie87?.includes(b)?'Dach':bezirke84[b.revier85]?.name||'HQ'
  const alle=stellungen(h)
  const orte=[...new Set(alle.map(bereich))]
  if(fach!=='Geschütze'||!orte.includes(standort))standort='alle'
  const liste=standort==='alle'?alle:alle.filter(b=>bereich(b)===standort)
  if(!liste.includes(waffe))waffe=liste.find(b=>bereit(h,b))||liste[0]
  function wählen(b){
   waffe=b
   if(fach==='Lage')wechseln('Einsatz','Geschütze')
   else zeichnen(true)
  }
  const karte=el(links,'canvas','','karteBild10')
  karte.setAttribute('aria-label','Lagekarte · Geschütz antippen')
  const bild=tabletkarte(s,karte,(nah,x,z)=>{
   const gleich=kartenpunkt&&Math.hypot(x-kartenpunkt.x,z-kartenpunkt.z)<2
   const i=gleich?nah.indexOf(kartenpunkt.waffe):-1
   const b=nah[(i+1)%nah.length]
   wählen(b)
   kartenpunkt={x,z,waffe:b}
  })
  el(links,'small','● Blau · Geschütz     ● Rot · Gegner     ● Gelb · Freies Relais')
  const alarm=el(links,'strong','','alarm10')
  const geschützname=b=>b.seite?'Steinwächter':b.bezeichnung10||module82[b.art].name
  const knöpfe=[]
  let übernehmen
  if(fach==='Lage'){
   el(rechts,'small',kampf?'ANGRIFF · '+angriffsseiten(h.plan):'NÄCHSTE WELLE')
   titel(rechts,h.plan.titel||'Welle '+h.welle)
   hinweis(rechts,kampf?'Das Spiel läuft mit 15 % Tempo. Du bist beim Lesen verwundbar.':'Welle '+vorblick(h))
   if(!kampf){
    const [id,rat]=empfehlung10(h)
    const b=knopf(rechts,'Empfohlen · '+(module82[id]?.name||id),rat,()=>{
     if(id==='HQ')wechseln('Basis')
     else if(id==='Service')wechseln('Verteidigung',id)
     else modellwahl(id,h.versorgung.bauten.some(q=>q.art===id)?'Upgrades':'Bauen')
    })
    b.classList.add('rat10')
   }
   knopf(rechts,'Geschütze · '+liste.length,'Kamera wählen und selbst feuern',()=>wechseln('Einsatz','Geschütze'))
   knopf(rechts,'Luftunterstützung','Predator, AC-130 und fünf weitere Fluggeräte',()=>wechseln('Einsatz','Luft'))
   if(!kampf)knopf(rechts,'Verteidigung bauen','Modell wählen und vor Ort platzieren',()=>wechseln('Verteidigung'))
  }else if(!liste.length){
   titel(rechts,!kampf&&h.maxHp>=30000?'HQ-Geschütze beim Wellenstart':'Noch keine Geschütze')
   hinweis(rechts,'Baue in der Pause ein M240B auf dem HQ-Dach. Im Angriff kannst du es von überall übernehmen.')
   taste(rechts,'Zum M240B',()=>modellwahl('tacker'),'aktion10')
  }else{
   übernehmen=taste(rechts,'',()=>{if(fern86(s,waffe))aktionen.zu()},'aktion10 fest10')
   if(orte.length>1)auswahl(rechts,[['alle','Alle Standorte · '+alle.length],...orte.map(k=>[k,k+' · '+alle.filter(b=>bereich(b)===k).length])],standort,id=>{
    standort=id;zeichnen()
   },'Geschütze nach Standort filtern')
   hinweis(rechts,'Q / E oder Pfeile wechseln die Stellung. F oder Zurück gibt sie frei.')
   for(const b of liste){
    const k=knopf(rechts,geschützname(b),'',()=>wählen(b),waffe===b)
    knöpfe.push([b,k])
   }
  }
  live=()=>{
   alarm.textContent=bild(liste,fach==='Geschütze'?waffe:null)||''
   if(übernehmen){
    const grund=!kampf?'Übernahme im Angriff':!waffe.rest?'Vorrat leer':!bereit(h,waffe)?'Außer Betrieb':s.w.reload||s.w.install?'Waffe beschäftigt':!s.p.ground?'Am Boden übernehmen':''
    übernehmen.disabled=!!grund
    const text=grund||'Übernehmen · '+geschützname(waffe)+' · '+ort(s,waffe)
    if(übernehmen.textContent!==text)übernehmen.textContent=text
    for(const [b,k] of knöpfe){
     const status=b.patrouille?'Bordvorrat':bereit(h,b)?b.rest+' '+module82[b.art].einheit:b.rest?'Offline':'Leer'
     const ortstext=ort(s,b)+' · '+status
     if(k.lastChild.textContent!==ortstext)k.lastChild.textContent=ortstext
    }
   }
  }
 }
 function katalog(s,h){
  const [links,rechts]=paar(),bau=fach==='Bauen',pause=bauPause(s)
  if(bau&&gruppe==='Fluggeräte'){gruppe='Dach';modell=grund='tacker'}
  const kategorien=Object.keys(katalog10)
  if(!bau)kategorien.unshift('Fluggeräte')
  const select=auswahl(links,kategorien.map(k=>[k,k+'  ·  '+(k==='Fluggeräte'?7:Object.keys(katalog10[k]).length)]),gruppe,k=>{
   modellwahl(k==='Fluggeräte'?'predator':Object.keys(katalog10[k])[0],fach)
  },'Kategorie')
  select.className='fest10'
  const ids=gruppe==='Fluggeräte'?flugliste88:Object.keys(katalog10[gruppe])
  for(const id of ids){
   const n=h.versorgung.bauten.filter(b=>b.art===id).length
   const m=module82[id],info=m?aufgabe[id]+' · '+(m.ab>hqStufe(h)?'Ab HQ '+ab10(m):credits(neupreis(h,m))+(n?' · '+n+' gebaut':'')):'Fluggerät'
   const k=knopf(links,(m||reihen[id]).name,info,()=>modellwahl(id,fach),id===(grund||modell))
   k.dataset.art=id
  }
  const m=module82[modell],varianten=varianten10(grund)
  if(varianten.length){
   auswahl(rechts,[grund,...varianten].map(k=>[k,(k===grund?'Basis · ':'Variante · ')+module82[k].name]),modell,id=>{
    modell=id;zeichnen()
   },'Modell und Varianten')
  }
  titel(rechts,(m||reihen[modell]).name)
  if(m&&bau){
   const c=ansicht(s,modell,true)
   rechts.append(c);live=()=>{if(rechts.scrollTop<c.offsetHeight+70)c.drehen()}
   const preis=neupreis(h,m),sperre=!pause?'Bauen in der Pause':m.ab>hqStufe(h)?'Ab HQ '+ab10(m):preis>h.geld?'Es fehlen '+credits(preis-h.geld):''
   taste(rechts,sperre||'Platzieren · '+credits(preis),()=>starten(modell),'aktion10',sperre).id='platzieren10'
   hinweis(rechts,m.info.split('.')[0]+'. '+schwäche(m,modell))
   balken(rechts,h,modell)
   const details=el(rechts,'details')
   el(details,'summary','Technische Details')
   hinweis(details,m.info+' · '+vorrat86({art:modell,stufe86:h.versorgung.modellstufen[modell]})+' '+m.einheit)
   for(const von of quellen10(h,modell)){
    const angebot=umrüsten10(s,von,modell)
    if(angebot)taste(rechts,angebot.n+' × '+module82[von].name+' umrüsten · '+credits(angebot.preis),()=>{
     if(umrüsten10(s,von,modell,emit))zeichnen()
    },'',angebot.preis>h.geld)
   }
   taste(rechts,'Modell verbessern',()=>wechseln('Verteidigung','Upgrades'))
  }else{
   hinweis(rechts,m?'Ein Kauf verbessert alle vorhandenen und künftigen Exemplare dieses Modells.':'Verbessert dieses Fluggerät für den gesamten Einsatz.')
   ausbauliste(rechts,s,modell,emit,()=>zeichnen(true))
   if(m)taste(rechts,'Zur Bauansicht',()=>wechseln('Verteidigung','Bauen'))
   else taste(rechts,'Zur Flugauswahl',()=>wechseln('Einsatz','Luft'))
  }
 }
 function service(s,h){
  const [links,rechts]=paar()
  titel(links,'Nachschub')
  const alle=taste(links,'',()=>{
   if(bedarfKaufen(s,'abwehr','alle')){emit({type:'sound',name:'hofDepot85'});zeichnen()}
  },'aktion10')
  live=()=>{
   const q=bedarfAngebote(s,'abwehr').liste.find(q=>q.key==='alle')
   alle.disabled=!!q.sperre
   alle.textContent=q.sperre||'Alle Stellungen und Tore auffüllen · '+credits(q.preis)
  }
  links.append(schalter);schalter.hidden=false
  $('hofHilfe90').checked=!!h.zielhilfe90
  $('hofAutoLaden91').checked=!!h.autoLaden91
  $('hofLadeInfo91').textContent='Bei Leerstand und nach jeder Welle · normale Preise · '+(h.budget85?credits(h.budget85)+' je Welle':'Kein Limit')+' · Reserve '+credits(h.baureserve88||0)+(h.plan?.blockade88?' · Blockiert':'')
  titel(rechts,'Werkzeuge')
  for(const [id,q] of Object.entries(werkzeuge))knopf(rechts,q.name,q.info,()=>starten(id)).disabled=!bauPause(s)
  knopf(rechts,'Eingänge sichern','Torsperren und Steinwächter versorgen',()=>aktionen.bank('abwehr'))
 }
 function arsenal(s,h){
  const [links,rechts]=paar()
  titel(links,'Waffenschrank')
  for(const [id,name,text] of [
   ['waffen','Waffen','Kaufen, umbauen oder verkaufen'],['munition','Munition','Magazine und Unterläufe auffüllen'],
   ['schutz','Körperschutz','Weste und Helm'],['medizin','Sanität','Heilen und Vorräte kaufen'],['sprengmittel','Sprengmittel','Granaten und Ladungen']
  ])knopf(links,name,text,()=>aktionen.bank(id)).dataset.fach=id
  titel(rechts,'Für den Einsatz')
  knopf(rechts,'Luftunterstützung verbessern','Feuerrate, Schaden und Wirkungsradius',()=>modellwahl('predator','Upgrades'))
  knopf(rechts,'Flugausrüstung','Flares, Kühlung und Datenlink',()=>aktionen.bank('luft'))
  knopf(rechts,'Geschütze verbessern','Ein Kauf pro Modell für alle Standorte',()=>modellwahl('tacker','Upgrades'))
  if(h.phase!=='welle'){
   const [,rat]=empfehlung10(h)
   knopf(rechts,'Tipp für Welle '+h.welle,rat,()=>wechseln('Einsatz')).classList.add('rat10')
  }
  hinweis(rechts,'Tab · Einsatzkarte   /   B · Arsenal   /   O · Bauen   /   L · Detailkarte')
 }
 function basis(s,h){
  const [links,rechts]=paar(),pause=bauPause(s)
  function ausbau(id,name){
   const angebot=ausbau10(h,id)
   if(!angebot)return
   const preis=angebot.preis
   taste(rechts,!pause?'Ausbau in der Pause':name+' · '+credits(preis),()=>{
    if(erweitern10(s,id,emit))zeichnen()
   },'aktion10',!pause||preis>h.geld)
  }
  function reise(id){
   const grund=reiseziel(s,id).grund
   taste(rechts,'Schnellreise'+(grund?' · '+grund:''),()=>{
    if(reisen(s,id))aktionen.zu()
   },'',grund).dataset.aktion='reisen'
  }
  if(fach==='HQ'){
   const rang=rang10(h),stufe=hauptstufen[rang-1]
   for(const [i,q] of hauptstufen.entries()){
    const block=el(links,'div','','stufe10')
    block.classList.toggle('aktiv10',i===rang-1)
    el(block,'b',(i+1)+' · '+q.name+(i<rang?'  ✓':''));el(block,'small',q.info)
   }
   titel(rechts,stufe.name)
   hinweis(rechts,'HQ '+rang+' / 6 · '+h.hp+' / '+h.maxHp+' Halt · '+anzahl85(h.versorgung)+' / '+platzLimit(h)+' Bauplätze')
   if(rang<6){
    const q=hauptstufen[rang]
    hinweis(rechts,'Nächste Stufe · '+q.hp+' Halt · '+q.info)
    ausbau(4,q.name)
   }
   const preis=reparaturPreis(h)
   taste(rechts,preis?'HQ reparieren · '+credits(preis):'HQ intakt',()=>{if(buchen(s,'reparatur'))zeichnen()},'',!pause||!preis||preis>h.geld)
   taste(rechts,'Panzerung und Reparaturautomat',()=>aktionen.bank('ausbau'))
   reise(4)
  }else if(fach==='Außenposten'){
   for(const r of bezirke84)knopf(links,r.name,zweck[r.id]+' · '+status86(h,r),()=>{ziel=r.id;zeichnen()},ziel===r.id).dataset.ziel=r.id
   const r=bezirke84[ziel],v=h.versorgung,n=ausbau86(v,ziel),rang=bezirksrang(n)
   titel(rechts,r.name+' · '+zweck[ziel])
   const meldung=hinweis(rechts,status86(h,r)+' · '+vorteil(ziel,n))
   const eigen=imBesitz(h,r)
   live=()=>{
    if(eigen!==imBesitz(h,r))return zeichnen()
    meldung.textContent=status86(h,r)+' · '+vorteil(ziel,n)
    for(const [i,b] of Array.from(links.children).entries())b.lastChild.textContent=zweck[i]+' · '+status86(h,bezirke84[i])
   }
   if(imBesitz(h,r)){
    hinweis(rechts,'Stufe '+rang+' / 3 · '+anzahl85(v,ziel)+' / '+kapazitaet85(v,ziel)+' Bauplätze')
    const q=ausbau10(h,ziel)
    if(q){
     hinweis(rechts,'Danach · '+vorteil(ziel,q.ziel)+' · '+(q.ziel===4?16:64)+' Bauplätze')
     ausbau(ziel,'Auf Stufe '+(rang+1))
    }
   }else hinweis(rechts,'Zum Relais '+r.k+' laufen und die Aktionstaste drücken und drei Sekunden in der Nähe bleiben. Erst nach der Einnahme erhältst du den Bonus.')
   reise(ziel)
   const zurück=reiseziel(s,4)
   if(zurück.grund!=='Du bist hier')taste(rechts,'Zum HQ'+(zurück.grund?' · '+zurück.grund:''),()=>{if(reisen(s,4))aktionen.zu()},'',zurück.grund)
   const details=el(rechts,'details')
   el(details,'summary','Alle Standortvorteile')
   hinweis(details,nutzen86(h,r))
  }else{
   titel(links,'Rekrutieren · '+bezahlt87(h)+' / '+plaetze87(h))
   for(const [id,r] of Object.entries(rollen87)){
    const b=knopf(links,r.name+' · '+credits(r.preis),r.info,()=>{if(rekrut87(s,id,4,emit))zeichnen(true)})
    b.disabled=!pause||r.preis>h.geld||bezahlt87(h)>=plaetze87(h)
   }
   titel(rechts,'Befehle')
   if(!h.soldaten87.length)hinweis(rechts,'In der Pause anheuern. Neue Kräfte verteidigen das HQ.')
   for(const e of h.soldaten87.filter(e=>e.hp)){
    el(rechts,'b',rollen87[e.rolle]?.name||e.rolle)
    auswahl(rechts,[...new Set([e.befehl,'hq','folgen','halten','rueckzug'])].map(k=>[k,befehle87[k]]),e.befehl,id=>befehl87(h,e,id,null,emit),'Befehl')
   }
   taste(rechts,'Einsatzplanung auf der Karte',()=>aktionen.plan('truppen'))
  }
 }
 function zeichnen(erhalten=false){
  const s=state(),h=s.hof
  phase=h.phase;live=null;kartenpunkt=null
  const scroll=[...inhalt.children].map(k=>k.scrollTop)
  schalter.hidden=true;root.append(schalter)
  tabs.replaceChildren();unter.replaceChildren();inhalt.replaceChildren()
  for(const k of Object.keys(seiten))taste(tabs,k,()=>wechseln(k)).setAttribute('aria-pressed',k===seite)
  unter.hidden=seiten[seite].length===1
  for(const k of seiten[seite])taste(unter,k,()=>wechseln(seite,k)).setAttribute('aria-pressed',fach===k)
  const pult=fach==='Luft'
  h.shop=pult?'pult':'schrank';luft.hidden=!pult;inhalt.hidden=pult
  if(pult){
   luft.scrollTop=0
   for(const art of flugliste88)$(art+'Taste').disabled=!flugFrei(h,art)
   if(!$('flugTipp10')){
    const t=el(luft,'p','','flugTipp10')
    t.id='flugTipp10';luft.prepend(t)
    taste(luft,'Fluggeräte verbessern',()=>modellwahl('predator','Upgrades'))
   }
   $('flugTipp10').textContent=h.fernflug10&&rang10(h)<5?'Fernzugriff nach HQ-Stufe. Direkt am Flugpult sind alle sieben verfügbar.':'Fluggerät zum Starten auswählen. Beim Verlassen kehrst du an deinen Standort zurück.'
  }else if(seite==='Einsatz')einsatz(s,h)
  else if(seite==='Arsenal')arsenal(s,h)
  else if(seite==='Basis')basis(s,h)
  else if(fach==='Service')service(s,h)
  else katalog(s,h)
  if(erhalten)Array.from(inhalt.children).forEach((k,i)=>k.scrollTop=scroll[i]||0)
  else for(const k of inhalt.querySelectorAll('.links10 [aria-pressed=true]'))k.scrollIntoView({block:'nearest'})
  live?.()
 }
 return {
  öffnen(neu,bereich){waffe=null;standort='alle';wechseln(neu,bereich)},
  zurück(){wechseln(seite,fach)},
  schliessen(){
   live=null;waffe=null
   schalter.hidden=true;root.append(schalter)
   inhalt.replaceChildren();luft.hidden=true;mehr.open=false
  },
  aktualisieren(){
   const h=state().hof,jetzt=performance.now()
   if(phase!==h.phase)return zeichnen()
   if(jetzt-letztes<90)return
   letztes=jetzt;live?.()
  }
 }
}
