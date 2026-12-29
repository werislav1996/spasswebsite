import {bauPause,bauplan,bauen,module82,ziele86} from './werkhof-basis82.js'
import {bezirke84,zentrum85,imBesitz,status86} from './werkhof-felder85.js'
import {budgets85,lokal86,ortService86} from './werkhof-logistik85.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {nachfuehren86,vorrat86} from './werkhof-posten86.js'
import {aktiv85} from './werkhof-posten85.js'
import {fern86} from './werkhof-ego83.js'
import {credits} from './werkhof-kasse.js'
import {sound} from './space.js'

const orte=[zentrum85,...bezirke84]
const index=r=>r.id??4
function auswahl(name,werte){
 const feld=document.createElement('select')
 feld.setAttribute('aria-label',name)
 for(const [id,text] of werte)feld.add(new Option(text,id))
 return feld
}
function befehl(text,an,aktion){
 const b=document.createElement('button')
 b.textContent=text;b.disabled=!an;b.onclick=aktion
 return b
}
const vorrang=[['','Ziel automatisch'],...ziele86.map((id,i)=>[id,['Nächstes Ziel','Starkes Ziel','Spezialisten','Luftziele'][i]])]
const grenzen=[[-1,'Global'],...budgets85.map(v=>[v,v?credits(v):'Aus'])]
const ablauf=[['leer','Leer zuerst'],['munition','Munition'],['halt','Reparatur']]
const zonen=orte.map(r=>[index(r),r.name])

export function installVerwaltung86(p,state,emit,antwort,schliessen){
 const nav=document.createElement('nav'),start=p.querySelector('.pulte85')
 const posten=document.createElement('section'),versorgung=document.createElement('section')
 const tabs=[start,posten,versorgung]
 let seite=0
 nav.className='tabs86';nav.setAttribute('aria-label','Leitstelle')
 start.before(nav);p.append(posten,versorgung)
 function waehlen(i){
  seite=i
  tabs.forEach((t,j)=>{t.hidden=i!==j;nav.children[j].setAttribute('aria-pressed',i===j)})
  p.scrollTop=0
 }
 for(const [i,text] of ['Übersicht','Posten','Versorgung'].entries()){
  const b=befehl(text,true,()=>{waehlen(i);refresh(state())})
  b.id='hofTab'+i+'86';nav.append(b)
 }
 const zone=auswahl('Gebiet',[['','Alle Gebiete'],...zonen]),typ=auswahl('Postentyp',[['','Alle Typen']])
 zone.id='hofOrt86';typ.id='hofTyp86'
 const liste=document.createElement('div'),anzahl=document.createElement('strong'),filter=document.createElement('div')
 liste.id='hofListe86';filter.className='filter86'
 filter.append(zone,typ,anzahl);posten.append(filter,liste)
 zone.onchange=typ.onchange=()=>refresh(state())
 function speichern(h,text){
  h.bauNr=(h.bauNr||0)+1
  antwort(text)
 }
 function zeile(s,b){
  const h=s.hof,m=module82[b.art],r=bezirke84[b.revier85]||zentrum85,max=vorrat86(b)
  const an=aktiv85(h,b),grund=!an?'Besetzt':b.ausBis83>h.zeit?'Gestört':ausserBetrieb(h,b)?'Stromausfall':!b.rest?'Leer':''
  const row=document.createElement('div'),feld=document.createElement('div')
  row.className='posten86'+(grund?' alarm':'')
  const titel=document.createElement('h3')
  titel.textContent=r.k+' · '+(m.kurz||m.name)+' · '+(b.stufe86||1)
  feld.append(titel,(grund?grund+' · ':'')+'X '+b.x+' / Z '+b.z+' · '+(b.y?'Höhe '+b.y+' m':'Boden'))
  const werte=document.createElement('div'),balken=document.createElement('meter')
  balken.max=max;balken.value=b.rest;balken.setAttribute('aria-label',m.einheit||'Bestand')
  werte.append(Math.ceil(b.rest)+' / '+max+' '+m.einheit,balken)
  if(b.treffer86||b.abschuss86||m.einheit==='Schuss'||m.einheit==='Raketen'||m.einheit==='Granaten')
   werte.append((b.treffer86||0)+' Treffer · '+(b.abschuss86||0)+' Abschüsse')
  else werte.append(Math.round(100*b.rest/max)+' % verfügbar')
  row.append(feld,werte)
  if(nachfuehren86.has(b.art)){
   const ziel=auswahl('Zielvorrang · '+m.name,vorrang)
   ziel.value=b.prio86||''
   ziel.onchange=()=>{
    if(ziel.value)b.prio86=ziel.value
    else delete b.prio86
    speichern(h,m.name+' · '+ziel.selectedOptions[0].text)
   }
   row.append(ziel)
  }else if(b.art==='fern'){
   row.append(befehl('Übernehmen',h.phase==='welle'&&!grund,()=>{
    if(fern86(s,b))schliessen()
    else antwort('Am Boden mit freier Hand übernehmen')
   }))
  }else row.append(document.createElement('span'))
  for(const art of ['service','upgrade']){
   const plan=bauplan(s,art,b),stufe=art==='upgrade'
   const text=stufe?(b.stufe86===3?'Maximal':'Stufe '+((b.stufe86||1)+1)):(max===b.rest?'Voll':'Auffüllen')
   const taste=befehl(text+(plan.preis?' · '+credits(plan.preis):''),!plan.sperre,()=>{
    if(!bauen(s,art,b))return antwort('Vorgang nicht mehr möglich')
    sound(emit,stufe?'hofStufe86':'hofDepot85')
    antwort(plan.text+' · −'+credits(plan.preis))
   })
   taste.title=plan.sperre||plan.text
   row.append(taste)
  }
  return row
 }
 function bestand(s){
  const alle=s.hof.versorgung.bauten||[],wahl=typ.value
  const arten=[...new Set(alle.map(b=>b.art))].sort((a,b)=>module82[a].name.localeCompare(module82[b].name,'de'))
  if(arten.join()!==typ.dataset.arten){
   typ.options.length=1;typ.dataset.arten=arten.join()
   for(const art of arten)typ.add(new Option(module82[art].name,art))
   typ.value=arten.includes(wahl)?wahl:''
  }
  const treffer=alle.filter(b=>(zone.value===''||+zone.value===(b.revier85??4))&&(!typ.value||typ.value===b.art))
  anzahl.textContent=treffer.length+' / '+alle.length
  liste.replaceChildren(...treffer.map(b=>zeile(s,b)))
  if(!treffer.length)liste.textContent=alle.length?'Keine passenden Posten':'Wähle auf der Karte ein Baufeld und platziere deinen ersten Posten.'
 }
 function nachschub(s){
  const h=s.hof,v=h.versorgung,letzte=h.abschluss
  versorgung.innerHTML='<h3>Automatischer Nachschub</h3><p>Das Gesamtlimit gilt für alle Gebiete zusammen. Lokale Limits begrenzen den Anteil eines Gebiets. Die Sofortwartung wird separat abgerechnet.</p>'
  const gesamt=auswahl('Gesamtlimit',grenzen.slice(1))
  gesamt.id='hofGesamt86';gesamt.value=h.budget85||0
  gesamt.onchange=()=>{h.budget85=+gesamt.value;antwort('Gesamtlimit · '+gesamt.selectedOptions[0].text)}
  const netz=auswahl('Notstrom',[['','Kein Notstromziel'],...zonen])
  netz.disabled=!(h.umspann84&&v.fest86?.[2]===4);netz.value=v.verteilung86??'';netz.id='hofStrom86'
  netz.onchange=()=>{
   if(netz.value==='')delete v.verteilung86
   else v.verteilung86=+netz.value
   speichern(h,'Notstrom · '+netz.selectedOptions[0].text)
  }
  const leiste=document.createElement('div')
  leiste.className='filter86'
  leiste.append('Gesamtlimit',gesamt,netz.disabled?'Notstrom ab Ost IV':'Notstromziel',netz)
  versorgung.append(leiste)
  const regeln=lokal86(h)
  for(const r of orte){
   const i=index(r),regel=regeln[i],row=document.createElement('div')
   row.className='posten86 ort86'
   const titel=document.createElement('div'),name=document.createElement('h3')
   name.textContent=r.name
   titel.append(name,r===zentrum85?'Leitstelle':status86(h,r))
   const limit=auswahl(r.name+' · Limit',grenzen),rang=auswahl(r.name+' · Vorrang',ablauf)
   limit.value=regel.limit;rang.value=regel.rang
   limit.onchange=rang.onchange=()=>{
    regel.limit=+limit.value;regel.rang=rang.value
    speichern(h,r.name+' · '+limit.selectedOptions[0].text+' · '+rang.selectedOptions[0].text)
   }
   const {preis}=ortService86(s,r.id)
   const taste=befehl(preis?'Wartung · '+credits(preis):i!==4&&!imBesitz(h,r)?'Inaktiv':'Versorgt',bauPause(s)&&preis>0&&h.geld>=preis&&(i===4||imBesitz(h,r)),()=>{
    const q=ortService86(s,r.id,emit)
    antwort(q.ok?r.name+' · Wartung −'+credits(q.preis):'Wartung nicht verfügbar')
   })
   row.append(titel,limit,rang,taste);versorgung.append(row)
  }
  const bilanz=document.createElement('p')
  bilanz.textContent=letzte?'Welle '+letzte.welle+' · Einnahmen '+credits(letzte.verdient)+' (Hafen '+credits(letzte.hafen85||0)+') · Ausgaben '+credits(letzte.ausgaben)+' (Nachschub '+credits(letzte.service86||0)+')':'Die erste Abrechnung folgt am Wellenende.'
  versorgung.append(bilanz)
 }
 function refresh(s){
  if(seite===1)bestand(s)
  if(seite===2)nachschub(s)
 }
 function reset(){waehlen(0);zone.value='';typ.value='';liste.replaceChildren();versorgung.replaceChildren()}
 reset()
 return {refresh,reset}
}
