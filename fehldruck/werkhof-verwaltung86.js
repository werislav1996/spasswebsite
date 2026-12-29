import {gruppen88,grade88,rang88,truppService88} from './werkhof-gruppen88.js'
import {etagen87,dach87} from './werkhof-hqbau84.js'
import {bergen88,lager88,feldhilfe88,feldgarage88} from './werkhof-lager88.js'
import {upgradeKarte} from './werkhof-upgradekarte.js'
import {amDach,dachplatz} from './werkhof-dach.js'
import {sammel87} from './werkhof-sammel87.js'
import {sparten87} from './werkhof-sparten87.js'
import {rollen87,befehle87,bezahlt87,plaetze87,rekrut87,befehl87,name87} from './werkhof-trupp87.js'
import {hqStufe,bauPause,bauplan,bauen,module82,ziele86} from './werkhof-basis82.js'
import {bezirke84,zentrum85,imBesitz,status86} from './werkhof-felder85.js'
import {budgets85,lokal86,ortService86,vorschau87} from './werkhof-logistik85.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {nachfuehren86,vorrat86} from './werkhof-posten86.js'
import {aktiv85} from './werkhof-posten85.js'
import {fern86,startEgo83} from './werkhof-ego83.js'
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

export function installVerwaltung86(p,state,emit,antwort,schliessen,aufKarte){
 const nav=document.createElement('nav'),start=p.querySelector('.pulte85')
 const posten=document.createElement('section'),versorgung=document.createElement('section')
 const truppe=document.createElement('section')
 const upgrades=document.createElement('section')
 const technik=upgradeKarte(upgrades,state,antwort,emit)
 const tabs=[start,posten,versorgung,truppe,upgrades]
 let seite=0
 nav.className='tabs86';nav.setAttribute('aria-label','Leitstelle')
 start.before(nav);p.append(posten,versorgung,truppe,upgrades)
 function waehlen(i){
  seite=i
  tabs.forEach((t,j)=>{t.hidden=i!==j;nav.children[j].setAttribute('aria-pressed',i===j)})
  p.scrollTop=0
 }
 for(const [i,text] of ['Übersicht','Posten','Versorgung','Truppen','Upgrades'].entries()){
  const b=befehl(text,true,()=>{waehlen(i);refresh(state())})
  b.id='hofTab'+i+'86';nav.append(b)
 }
 const zone=auswahl('Gebiet',[['','Alle Gebiete'],...zonen]),typ=auswahl('Postentyp',[['','Alle Typen']])
 zone.id='hofOrt86';typ.id='hofTyp86'
 const liste=document.createElement('div'),anzahl=document.createElement('strong'),filter=document.createElement('div')
 liste.id='hofListe86';filter.className='filter86'
 const sparte=auswahl('Kategorie',[['','Alle Kategorien'],...Object.keys(sparten87).map(k=>[k,k])])
 const zustand=auswahl('Postenzustand',[['','Alle Zustände'],['fehlt','Nachschub nötig'],['leer','Leer / zerstört'],['aus','Ausgefallen'],['frei','Ausbaubar']])
 const sammel=document.createElement('div')
 sammel.className='filter86 zusammen87'
 sparte.id='hofSparte87';zustand.id='hofZustand87'
 const teams=gruppen88.map((g,i)=>[i,g])
 const gruppe=auswahl('Postengruppe',[['','Alle Gruppen'],...teams])
 gruppe.id='hofPostengruppe88';gruppe.onchange=()=>refresh(state())
 const rahmen=befehl('Auf Karte auswählen',true,()=>{
  const h=state().hof
  if(h.feldwahl88){delete h.feldwahl88;return refresh(state())}
  h.kartenwahl88={punkte:[]};h.zielwahl83=false;aufKarte()
 })
 rahmen.id='hofRahmen88'
 filter.append(zone,sparte,typ,zustand,gruppe,rahmen,anzahl);posten.append(filter,sammel,liste)
 sparte.onchange=()=>{typ.value='';refresh(state())}
 zone.onchange=typ.onchange=zustand.onchange=()=>refresh(state())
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
  const dach=amDach(b)
  titel.textContent=(dach?dachplatz(b).name:r.k)+' · '+(m.kurz||m.name)+' · '+(b.stufe86||1)
  const name=document.createElement('input')
  name.maxLength=24;name.value=b.name87||'';name.placeholder='Posten benennen'
  name.setAttribute('aria-label',name.placeholder)
  name.onchange=()=>{
   const wert=name.value.trim()
   if(!name87(wert)){name.value=b.name87||'';return}
   if(wert)b.name87=wert
   else delete b.name87
   h.bauNr=(h.bauNr||0)+1
  }
  const karte=befehl('Sichtfeld',true,()=>{h.auswahl87=b;aufKarte()})
  karte.className='sektor87'
  feld.append(titel,(grund?grund+' · ':'')+'X '+b.x+' / Z '+b.z+' · '+(b.y?'Höhe '+b.y+' m':'Boden'))
  feld.append(name,karte)
  const werte=document.createElement('div'),balken=document.createElement('meter')
  balken.max=max;balken.value=b.rest;balken.setAttribute('aria-label',m.einheit||'Bestand')
  werte.append(Math.ceil(b.rest)+' / '+max+' '+m.einheit,balken)
  if(b.treffer86||b.abschuss86||m.einheit==='Schuss'||m.einheit==='Raketen'||m.einheit==='Granaten')
   werte.append((b.treffer86||0)+' Treffer · '+(b.abschuss86||0)+' Abschüsse')
  else werte.append(Math.round(100*b.rest/max)+' % verfügbar')
  row.append(feld,werte)
  if(m.optik&&h.phase==='welle'){
   feld.append(befehl('Übernehmen',!grund||grund==='Stromausfall'&&!m.strom,()=>{
    if(fern86(s,b))schliessen()
    else antwort('Freie Hand, Strom und Munition prüfen')
   }))
  }
  if(nachfuehren86.has(b.art)){
   const ziel=auswahl('Zielvorrang · '+m.name,dach?vorrang.filter(([k])=>k!=='luft'):vorrang)
   ziel.value=b.prio86||''
   ziel.onchange=()=>{
    if(ziel.value)b.prio86=ziel.value
    else delete b.prio86
    speichern(h,m.name+' · '+ziel.selectedOptions[0].text)
   }
   row.append(ziel)
  }else if(b.art!=='fern')row.append(document.createElement('span'))
  if(b.art==='fern'||dach){
   const nutzen=befehl('Übernehmen',h.phase==='welle'&&!grund&&!h.mg83,()=>{
    if(fern86(s,b))schliessen()
    else antwort('Am Boden mit freier Hand übernehmen')
   })
   if(dach){
    werte.append(grund?'':h.mg83===b?' · HAND':' · AUTO',nutzen)
   }else row.append(nutzen)
  }
  const plan=bauplan(s,'service',b)
  const taste=befehl(plan.preis?'Auffüllen · '+credits(plan.preis):'Voll',!plan.sperre,()=>{
   if(!bauen(s,'service',b))return antwort('Vorgang nicht mehr möglich')
   sound(emit,'hofDepot85')
   antwort(plan.text+' · −'+credits(plan.preis))
  })
  taste.title=plan.sperre||plan.text
  row.append(taste)
  return row
 }
 function bestand(s){
  const alle=s.hof.versorgung.bauten||[],wahl=typ.value
  const kategorie=sparte.value?alle.filter(b=>sparten87[sparte.value].includes(b.art)):alle
  const arten=[...new Set(kategorie.map(b=>b.art))].sort((a,b)=>module82[a].name.localeCompare(module82[b].name,'de'))
  if(arten.join()!==typ.dataset.arten){
   typ.options.length=1;typ.dataset.arten=arten.join()
   for(const art of arten)typ.add(new Option(module82[art].name,art))
   typ.value=arten.includes(wahl)?wahl:''
  }
  const passt=b=>zustand.value==='fehlt'?b.rest<vorrat86(b):zustand.value==='leer'?!b.rest:
   zustand.value==='aus'?!aktiv85(s.hof,b)||b.ausBis83>s.hof.zeit||ausserBetrieb(s.hof,b):
   zustand.value==='frei'?b.stufe86!==3:true
  const feld=s.hof.feldwahl88
  rahmen.textContent=feld?'Auswahl lösen ('+feld.size+')':'Auf Karte auswählen'
  const treffer=kategorie.filter(b=>(!feld||feld.has(b))&&(gruppe.value===''||b.gruppe88===+gruppe.value)&&passt(b)&&(zone.value===''||+zone.value===(b.revier85??4))&&(!typ.value||typ.value===b.art))
  anzahl.textContent=treffer.length+' / '+alle.length
  sammel.replaceChildren()
  for(const plus of [false,true,3]){
   const q=sammel87(s,treffer,plus)
   const text=(plus===3?'Stufe 3':plus?'Aufrüsten':'Auffüllen')+' · '+q.anzahl+(plus?(q.anzahl===1?' Modell':' Modelle'):'')+' · '+credits(q.preis)
   const taste=befehl(text,q.moeglich,()=>{
    const ergebnis=sammel87(s,treffer,plus,emit)
    antwort(ergebnis.ok?text:'Buchung nicht mehr möglich')
   })
   taste.id=plus===3?'hofMax88':plus?'hofUpgrade87':'hofAuffuellen87'
   taste.title=plus?'Gilt pro Modell in allen Gebieten und für Neubauten · '+q.posten+' Posten':'Alle gefilterten Posten reparieren und auffüllen'
   sammel.append(taste)
  }
  const ziele=treffer.some(b=>nachfuehren86.has(b.art)&&!amDach(b))?vorrang:vorrang.filter(([k])=>k!=='luft')
  const prioritaet=auswahl('Gruppenziel',[['wahl','Ziel für die Auswahl …'],...ziele])
  prioritaet.disabled=!treffer.some(b=>nachfuehren86.has(b.art))
  prioritaet.onchange=()=>{
   if(prioritaet.value==='wahl')return
   let n=0
   for(const b of treffer)if(nachfuehren86.has(b.art)&&!(amDach(b)&&prioritaet.value==='luft')){
    if(prioritaet.value)b.prio86=prioritaet.value
    else delete b.prio86
    n++
   }
   speichern(s.hof,n+' Posten · '+prioritaet.selectedOptions[0].text)
  }
  const zuordnen=auswahl('Posten zuordnen',[['','Gruppe zuweisen …'],...teams,['aus','Gruppe entfernen']])
  zuordnen.id='hofZuweisen88';zuordnen.disabled=!treffer.length
  zuordnen.onchange=()=>{
   if(!zuordnen.value)return
   for(const b of treffer)if(zuordnen.value==='aus')delete b.gruppe88
   else b.gruppe88=+zuordnen.value
   speichern(s.hof,treffer.length+' Posten · '+zuordnen.selectedOptions[0].text)
  }
  sammel.append(prioritaet,zuordnen)
  const hinweis=document.createElement('p')
  hinweis.textContent='Aufrüstung gilt pro Modell in allen Gebieten, auch für Neubauten.'
  sammel.append(hinweis)
  liste.replaceChildren()
  // Sammelaufträge erfassen immer die gesamte Auswahl. Nur sichtbare
  // Detailzeilen aufbauen, auch bei 384 Posten auf kleinen Geräten.
  let start=0
  function mehr(){
   const teil=treffer.slice(start,start+32);start+=teil.length
   liste.append(...teil.map(b=>zeile(s,b)))
   if(start<treffer.length){
    const weiter=befehl('Weitere Posten · '+(treffer.length-start),true,()=>{weiter.remove();mehr()})
    weiter.className='weitere88';liste.append(weiter)
   }
  }
  mehr()
  if(!treffer.length)liste.textContent=alle.length?'Keine passenden Posten':'Öffne das Baumenü und platziere deinen ersten Posten vor Ort.'
 }
 function nachschub(s){
  const h=s.hof,v=h.versorgung,letzte=h.abschluss
  versorgung.innerHTML='<h3>Automatischer Nachschub</h3><p>Das Gesamtlimit gilt für alle Gebiete zusammen. Lokale Limits begrenzen den Anteil eines Gebiets. Die Sofortwartung wird separat abgerechnet.</p>'
  const gesamt=auswahl('Gesamtlimit',grenzen.slice(1))
  gesamt.id='hofGesamt86';gesamt.value=h.budget85||0
  gesamt.onchange=()=>{h.budget85=+gesamt.value;antwort('Gesamtlimit · '+gesamt.selectedOptions[0].text)}
  const netz=auswahl('Notstrom',[['','Kein Notstromziel'],...zonen])
  netz.disabled=!(h.umspann84&&v.fest86?.[2]>=4&&v.fest86[2]<7);netz.value=v.verteilung86??'';netz.id='hofStrom86'
  netz.onchange=()=>{
   if(netz.value==='')delete v.verteilung86
   else v.verteilung86=+netz.value
   speichern(h,'Notstrom · '+netz.selectedOptions[0].text)
  }
  const leiste=document.createElement('div')
  leiste.className='filter86'
  leiste.append('Gesamtlimit',gesamt,v.fest86?.[2]>=7?'Gesamtnetz':netz.disabled?'Notstrom ab Ost IV':'Notstromziel',netz)
  const reserve=auswahl('Baureserve',[0,1000,5000,10000,25000,50000,100000].map(n=>[n,'Baureserve '+credits(n)]))
  reserve.id='hofReserve88';reserve.value=h.baureserve88||0
  reserve.onchange=()=>{h.baureserve88=+reserve.value;antwort('Für den Bau vor automatischen Ausgaben geschützt')}
  const ersatz=befehl('Leere Posten zuerst',true,()=>{h.ersatz88=!h.ersatz88;refresh(s)})
  ersatz.setAttribute('aria-pressed',!!h.ersatz88)
  leiste.append(reserve,ersatz)
  versorgung.append(leiste)
  const regeln=lokal86(h),prognose=vorschau87(h)
  for(const r of orte){
   const i=index(r),regel=regeln[i],row=document.createElement('div')
   row.className='posten86 ort86'
   const titel=document.createElement('div'),name=document.createElement('h3')
   name.textContent=r.name
   titel.append(name,r===zentrum85?'Leitstelle':status86(h,r))
   const k=h.bilanz87?.[i]
   titel.append(document.createElement('br'),'Auto jetzt '+credits(prognose[i])+' · Saldo '+credits(k?k.ein-k.aus:0))
   const depot=lager88(h)[i],w=h.konvoi87.find(q=>q.bezirk===i)
   titel.append(document.createElement('br'),depot.munition+' Munition · '+depot.material+' Material')
   if(depot.munition||depot.material)titel.append(befehl('Lager einsetzen',i===4||imBesitz(h,r),()=>{
    antwort(feldhilfe88(h,i,emit)+' Versorgungen aus dem Lager')
   }))
   if(w&&!w.hp&&!w.gerettet88)titel.append(befehl('LKW bergen · 450 Cr',h.geld>=450,()=>antwort(bergen88(h,i,emit)?'LKW geborgen':'Bergung nicht möglich')))
   if(i!==4&&imBesitz(h,r)&&v.fest86?.[i]>=8&&bauPause(s)){
    const arten=Object.entries(module82).filter(([,q])=>q.mobil&&(!q.ab||q.ab<=hqStufe(h)))
    const wahl=auswahl('Garage · '+r.name,arten.map(([k,m])=>[k,m.name]))
    const start=befehl('Im Spiel platzieren',false,()=>{
     const q=feldgarage88(s,i,wahl.value)
     if(!q.sperre&&startEgo83(s,wahl.value))schliessen()
     else antwort(q.sperre||'Zuerst aussteigen')
    })
    wahl.onchange=()=>{
     const q=feldgarage88(s,i,wahl.value)
     start.disabled=!!q.sperre
     start.textContent=q.sperre||'Vor Ort platzieren · '+credits(q.preis)
    }
    if(arten.length){wahl.onchange();titel.append(wahl,start)}
   }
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
  if(letzte)bilanz.append(' · Reparaturen '+credits(letzte.reparatur||0)+' · Netto '+credits(letzte.verdient-letzte.ausgaben))
  versorgung.append(bilanz)
 }
 const anheuern=auswahl('Soldatenrolle',Object.entries(rollen87).map(([id,r])=>[id,r.name+' · '+credits(r.preis)]))
 anheuern.id='hofRolle87'
 const bezirk=auswahl('Stationieren',zonen),ziel=auswahl('Einsatzziel',zonen.slice(1))
 const aktion=auswahl('Truppbefehl',Object.entries(befehle87))
 bezirk.id='hofStandort87';ziel.id='hofZiel87';aktion.id='hofBefehl87'
 const team=auswahl('Soldatengruppe',[['','Alle Truppen'],...teams])
 team.id='hofGruppe88';team.onchange=()=>personal(state())
 const stock=auswahl('HQ-Etage',etagen87.map((t,i)=>[i,t.name]))
 const hoehe=auswahl('Zielhöhe',[[-3.2,'Untergrund'],[0,'Boden'],[4,'4 m · Haus'],[8,'8 m · Haus'],[12,'12 m · Dach']])
 hoehe.value=0;hoehe.id='hofHoehe88';stock.value=1
 function personal(s){
  const h=s.hof,r=rollen87[anheuern.value],id=+bezirk.value
  const bereit=bezahlt87(h)<plaetze87(h)&&h.geld>=r.preis&&bauPause(s)&&(id===4||imBesitz(h,bezirke84[id]))
  const rekrut=befehl('Rekrutieren',bereit,()=>{
   const ok=rekrut87(s,anheuern.value,+bezirk.value,emit)
   if(ok&&team.value!=='')h.soldaten87.at(-1).gruppe88=+team.value
   antwort(ok?r.name+' · −'+credits(r.preis):'Kein freier Stellplatz')
  })
  rekrut.id='hofRekrut87'
  const leiste=document.createElement('div'),info=document.createElement('p'),kopf=document.createElement('h3')
  kopf.textContent='Stammtrupp '+bezahlt87(h)+' / '+plaetze87(h)+' · '+h.soldaten87.filter(e=>e.hp>0).length+' einsatzbereit'
  leiste.className='filter86'
  const dienst=truppService88(s)
  const alleHeilen=befehl('Alle versorgen · '+credits(dienst.preis),dienst.moeglich,()=>{
   antwort(truppService88(s,emit).ok?'Truppen versorgt':'Versorgung nicht möglich')
  })
  alleHeilen.id='hofHeilen88'
  const streng=befehl('Begrenzte Magazine · '+(h.feldmodus88?'An':'Aus'),bauPause(s),()=>{
   h.feldmodus88=!h.feldmodus88;antwort(h.feldmodus88?'4 Reservemagazine. Verwundete bleiben liegen, bis Hilfe eintrifft.':'Automatischer Nachschub aktiv')
  })
  streng.id='hofFeldmodus88';streng.setAttribute('aria-pressed',!!h.feldmodus88)
  leiste.append(anheuern,bezirk,rekrut,alleHeilen,streng)
  info.textContent=r.info+' · '+r.hp+' Gesundheit · '+r.mag+' Schuss'+(id!==4&&!imBesitz(h,bezirke84[id])?' · Zuerst Bezirk sichern':'')
  const befehle=document.createElement('div'),hilfe=document.createElement('p')
  befehle.className='filter86'
  const anweisen=gruppe=>{
   if(aktion.value==='weg'){
    h.kartenwahl88={punkte:[],trupp:gruppe.filter(e=>e.hp),y:+hoehe.value};h.zielwahl83=false
    aufKarte();return
   }
   let n=0
   for(const e of gruppe)if(befehl87(h,e,aktion.value,aktion.value==='etage'?+stock.value:+ziel.value,n?()=>{}:emit)){e.signalAt=s.t;n++}
   antwort(n?befehle87[aktion.value]+' · '+n+' bestätigt':'Befehl zurzeit nicht möglich')
  }
  const ok=aktion.value!=='patrouille'||!!h.marke83
  ziel.hidden=!['erobern','eskorte'].includes(aktion.value)
  stock.hidden=aktion.value!=='etage';hoehe.hidden=aktion.value!=='weg'
  for(const [i,opt] of [...stock.options].entries())opt.disabled=etagen87[i].y>dach87(h)||i>4&&h.maxHp<40000||!i&&h.maxHp<4000
  if(stock.selectedOptions[0]?.disabled)stock.value=1
  const auswahl88=h.soldaten87.filter(e=>team.value===''||e.gruppe88===+team.value)
  const alle=befehl(aktion.value==='weg'?'Ziele auf Karte':team.value===''?'Alle beauftragen':gruppen88[team.value]+' beauftragen',ok&&auswahl88.some(e=>e.hp),()=>anweisen(auswahl88))
  alle.id='hofAlle87';befehle.append(team,aktion,ziel,stock,hoehe,alle)
  hilfe.textContent=!ok?'Setze zuerst eine Marke auf der Karte.':aktion.value==='erobern'?'Relais fünf Sekunden frei halten.':'Wähle einen Befehl und sende ihn an einzelne Soldaten oder den ganzen Trupp.'
  if(aktion.value==='weg')hilfe.textContent='Höhe wählen, bis zu acht Punkte auf der Karte setzen und übernehmen.'
  if(aktion.value==='besetzen')hilfe.textContent='Jeder Soldat wählt das nächste freie Einsatzfahrzeug. Ein neuer Auftrag lässt ihn aussteigen.'
  if(aktion.value==='eskorte')hilfe.textContent='Ab Postenstufe 5. Eskorten setzen liegengebliebene Lastwagen wieder instand.'
  truppe.replaceChildren(kopf,leiste,info,befehle,hilfe)
  for(const e of auswahl88){
   const row=document.createElement('div'),name=document.createElement('div'),daten=document.createElement('div')
   row.className='posten86 soldat87'+(e.hp?'':' alarm')
   const wo=bezirke84[e.bezirk]?.k||'HQ'
   const funktion=e.dienst==='wache'?e.slot?'Garnison':'Kommandant':e.dienst==='stamm'?'Stammtrupp':e.dienst==='reserve'?'Reserve':'Luftlandung'
   name.innerHTML='<h3>'+(e.id+1)+' · '+rollen87[e.rolle].name+'</h3>'+funktion+' · '+wo
   const zu=auswahl('Gruppe · '+(e.id+1),teams)
   zu.value=e.gruppe88;zu.onchange=()=>{e.gruppe88=+zu.value;personal(s)}
   name.append(zu)
   const status=e.hp?e.fahrzeug88?module82[e.fahrzeug88.art].name:befehle87[e.befehl]+(e.befehl==='erobern'?' · '+bezirke84[e.zielBezirk].k:''):'Verwundet'
   daten.textContent=e.hp+' / '+e.maxHp+' LP · '+e.mag+' Schuss · '+(e.abschuss86||0)+' Abschüsse'
   daten.append(document.createElement('br'),grade88[rang88(e)]+(h.feldmodus88?' · '+e.reserve88+' Magazine':''))
   row.append(name,daten,status,befehl('Auftrag senden',!!e.hp&&ok,()=>anweisen([e])))
   truppe.append(row)
  }
 }
 anheuern.onchange=bezirk.onchange=aktion.onchange=()=>personal(state())

 function refresh(s){
  p.querySelector('#hofKonto88').hidden=seite!==0&&seite!==2
  if(seite===4)technik()
  if(seite===3)personal(s)
  if(seite===1)bestand(s)
  if(seite===2)nachschub(s)
 }
 function reset(){waehlen(0);team.value=gruppe.value=zone.value=typ.value=sparte.value=zustand.value='';truppe.replaceChildren();liste.replaceChildren();versorgung.replaceChildren()}
 reset()
 return {refresh,reset,technik(id){waehlen(4);technik(id)}}
}
