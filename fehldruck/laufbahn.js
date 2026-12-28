import {book,drills,format,flushBook,masters,mastered,fortschritt,jobs,terms,tests,unlock,requirements,prepareTrial,limits} from './bilanz.js'
import {uebersicht} from './trageplan.js'
import {backupPanel} from './sicherung.js'
import {commands,setDuel} from './dienst-einsatz.js'
import {cuttings} from './personal.js'
import {VARIANTS,GUNS,loads,makeGun} from './weapons.js'
import {editions} from './extras.js'
import {newPlus,resumePlus,plusReady,preferred,levels,fresh,swapWatch,priorWatch} from './progress.js'

const $=id=>document.getElementById(id)
function node(tag,text,cls=''){
 const el=document.createElement(tag)
 if(text!==undefined)el.textContent=text
 if(cls)el.className=cls
 return el
}
function button(text,action,cls){
 const el=node('button',text,cls);el.onclick=action;return el
}
function cells(parent,items){
 for(const [n,label] of items){
  const el=node('span');el.append(node('b',n),label);parent.append(el)
 }
}
const total=field=>[...Object.values(book.guns),...Object.values(book.history)].reduce((n,g)=>n+g[field],0)
const sec=ms=>(ms/1000).toFixed(2).replace('.',',')+' s'
export function career(dialog,begin,menu){
 const sheet=$('careerSheet'),note=$('careerNote')
 const start=$('startLoad')
 for(const key of ['normal','hard','soft'])start.add(new Option(loads[key][0],key))
 function selectLoad(){
  $('loadHelp').textContent=loads[book.load][1]+' Nur für passende Modelle. Spezialladungen wählst du in der Werkstatt oder mit U. Remington 700 Prisma verwendet immer Hartkern.'
 }
 start.value=book.load;selectLoad()
 start.onchange=()=>{
  book.load=start.value;selectLoad()
  $('archiveWarning').textContent=flushBook(true)?'':'Munition nur für diese Sitzung gewählt'
 }
 function pair(k,v){
  const row=node('div',k,'line')
  row.append(node('b',v));sheet.append(row)
 }
 function dashboard(){
  const t=book.totals,clock=node('div',undefined,'ticker')
  cells(clock,[[format(t.ticks/120),'Spielzeit'],[t.clears,'Abschlüsse'],[masters(book).length+'/'+Object.keys(tests).length,'Meisterstücke']])
  sheet.append(clock)
  const d=preferred().difficulty,carry=resumePlus(d)
  if(plusReady()){
   if(carry){
    const resume=button('Ausgabe+ fortsetzen · '+levels[d]+' · 0'+carry.checkpoint,()=>begin(carry),'red')
    resume.id='plusResume';sheet.append(resume,node('p',uebersicht(carry.w)))
   }
   const next=newPlus()
   const desc=uebersicht(next.w)
   const plus=button('Neue Ausgabe+  ↗',()=>{
    if(carry&&!plus.dataset.confirm){
     plus.textContent='Bisherige Ausgabe+ ersetzen? Nochmals drücken'
     plus.dataset.confirm='1';return
    }
    begin(next,true)
   },carry?'':'red')
   plus.id='plusNew'
   sheet.append(plus,node('p',desc),node('p','Du spielst gegen die verstärkte Gegenschicht. Deine normale Ausgabe bleibt erhalten. Die Werkstatt im Archiv ändert die Startwaffen.'))
  }else sheet.append(node('h3','Neue Ausgabe+  /  Gesperrt'),node('p','Hol die fertige Zeitung am Kiosk und erreiche den Abspann. Danach kehrst du mit deiner Ausrüstung und neuen Gegnern zurück.'))
  sheet.append(node('h3','Dienstbuch'))
  pair('Schüsse und Hiebe',total('shots'));pair('Treffer',total('hits'));pair('Abschüsse',total('kills'))
  pair('Lautlose Griffe',t.ko);pair('Patronen geborgen',t.salvage);pair('Funkalarme',t.alarms);pair('Tode',t.deaths)
  pair('Zeitprüfungen',t.trials);pair('Kampagnen / davon Ausgabe+',t.editions+' / '+t.plus)
  sheet.append(node('h3','Beste Ränge'))
  for(const [key,label] of [['story','Druckhaus'],['plus','Druckhaus +'],['zweite','Zweite Schicht'],...Object.entries(editions).map(([k,v])=>[k,v.name])])pair(label,book.tours[key]||'–')
  sheet.append(node('p','Zeit seit Einführung der Laufbahn. Die Uhr zählt Spiel, Rätsel und Üben. Waffenwerte zählen nur ausserhalb des Schiessstands. Deine Daten bleiben in diesem Browser.','tip'))
 }
 function rules(){
  const earned=unlock(book)
  sheet.append(node('p','Deine Auswahl gilt für neue Partien und Einsätze. Gespeicherte Durchgänge behalten ihre Regeln. Sonderregeln haben keine Wirkung auf die regulären Bestzeiten.'))
  pair('Abschlüsse, Meisterstücke und bestandene Prüfungen',earned)
  for(const [id,[title,desc,cost]] of Object.entries(jobs)){
   const row=node('label',undefined,'docket'),check=node('input')
   check.type='checkbox';check.value=id;check.checked=book.chosen.includes(id);check.disabled=cost>earned
   row.append(check,node('strong',title),node('p',desc),node('small',check.disabled?'Noch '+(cost-earned)+' Freischaltpunkte':'Erfüllt · '+book.medals[id]))
   check.onchange=()=>{
    book.chosen=Array.from(sheet.querySelectorAll('input:checked'),el=>el.value)
    note.textContent=flushBook(true)?'Für neue Durchgänge gespeichert':'Nur für diese Sitzung'
   }
   sheet.append(row)
  }
  sheet.append(node('h3','Eilsache · Druckfristen'))
  for(const [id,n] of Object.entries(limits))pair(editions[id]?.name||(id==='zweite'?'Zweite Schicht':id==='story'?'Druckhaus':id),format(n))
  sheet.append(node('h3','Rangliste'),node('p','S ab 95, A ab 83, B ab 70, C ab 55, sonst D. Von 100 Punkten kosten Alarm 7, Neustart 12 und ein verfehlter Auftrag 12 Punkte. Jede Sichtung ab der siebten kostet 1 Punkt. Jede angefangene halbe Minute nach Druckfrist kostet 2. Beim Gesamtrang der Zweiten Schicht zählen Alarm, Neustart und Sichtung pro Kapitel im Durchschnitt.'))
 }
 function mastery(){
  sheet.append(node('p','Erfülle die Aufgabe in der Kampagne oder einem Einsatz. Du erhältst die Goldprägung für diese Waffe und einen Freischaltpunkt. Schau mit I oder «Prüfen» nach.'))
  for(const id of ['prisma','kurier'])pair(VARIANTS[id].name,book.found[id]?'Im Archiv verfügbar':'Im Druckhaus versteckt')
  function aufgabe(card,id,art=''){
   const [field,goal]=tests[id],data=book.guns[id]
   const meter=node('progress');meter.max=goal;meter.value=Math.min(fortschritt(book,id),goal)
   const stand=field==='paar'?'links '+data.links+' / '+goal+' · rechts '+data.rechts+' / '+goal:data[field]+' / '+goal
   meter.setAttribute('aria-label',GUNS[id].name+' · '+terms[field])
   const titel=art?(mastered(book,id)?'★  ':'')+art+' · ':''
   card.append(node('p',titel+terms[field]+' · '+stand),meter,
    node('small',data.shots+(id==='bar'?' Hiebe':' Schüsse')+'  /  '+data.hits+' Treffer  /  '+data.kills+' Abschüsse'))
   const records=Object.entries(levels).map(([k,name])=>{
    const v=book.records[id+'.'+k]
    return v?name+' '+v.hits+' T / '+v.kills+' A / '+v.heads+' K':null
   }).filter(Boolean)
   if(records.length)card.append(node('small','Rekorde pro Durchgang · Treffer / Abschüsse / Kopf · '+records.join(' · ')))
  }
  for(const id of Object.keys(tests)){
   if(id==='dual'||!book.guns[id])continue
   // Die P226 hat im alten Dienstbuch zwei Aufgaben, aber nur eine Modellkarte.
   const doppelt=id==='pistol'&&book.guns.dual
   const fertig=mastered(book,id)&&(!doppelt||mastered(book,'dual'))
   const card=node('article',undefined,'docket'+(fertig?' done':''))
   card.append(node('strong',(fertig?'★  ':'')+GUNS[id].name))
   aufgabe(card,id,doppelt?'Einzeln':'')
   if(doppelt)aufgabe(card,'dual','Akimbo')
   sheet.append(card)
  }
 }
 function training(){
  sheet.append(node('p','Zwei Sekunden bis zum Start. Wer das Soll früher erreicht, stoppt die Uhr. Pro Prüfung zählt zuerst die Zahl der gültigen Abschlüsse, dann die schnellste Zeit.'))
  for(const [id,[title,duration,goal,desc,weapon]] of Object.entries(drills)){
   const r=book.best[id],card=node('article',undefined,'docket'+(r?.hits>=goal?' done':''))
   card.append(node('strong',title+'   /   '+duration+' s'),node('p',desc+' Start mit '+GUNS[weapon].name+'.'),
    node('small',r?'Bestmarke · '+r.hits+'/'+goal+' in '+sec(r.ms):'Noch keine Wertung'),
    button('Prüfung starten  ↗',()=>begin(prepareTrial(fresh(null,true),id))))
   card.lastChild.id='start-'+id
   sheet.append(card)
  }
  sheet.append(button('Freies Gefecht',()=>begin(fresh(null,'combat'))),button('Schiessstand',()=>begin(fresh(null,true))))
 }
 const names={story:'Falzmeister',tower:'Sendeleiter',depot:'Rangiermeister',port:'Kaivorsteher',tunnel:'Streckenchef',vault:'Tresorwart'}
 function duel(id){
  const s=fresh(id==='story'?null:id,false,[])
  s.duelId=setDuel(s);s.duelName=names[id]
  if(s.duelId===null)throw Error('Keine Wachleitung für '+id)
  s.w.slots=['pistol','mp','pump'].map(makeGun);s.w.slot=1
  delete s.w.variant;delete s.w.mods;delete s.w.load;s.w.grenades=0
  begin(s)
 }
 function duels(){
  const d=preferred().difficulty
  sheet.append(node('p','90 Sekunden · '+levels[d]+' · Besiege die Wachleitung mit Pistole, MP und Pumpflinte. Die Einsatzakten und die Waffenmeisterschaft bleiben unverändert.'))
  for(const [id,name] of Object.entries(names)){
   const record=book.duels[id+'.'+d],card=node('article',undefined,'docket'+(record?' done':''))
   card.append(node('strong',name+' · '+(editions[id]?.name||'Versand')),node('p',commands[id].hint+' · '+commands[id].stop),
    node('small',record?'Bestzeit · '+sec(record):'Noch keine Bestzeit'),button('Duell starten ↗',()=>duel(id)))
   card.lastChild.id='duell-'+id;sheet.append(card)
  }
 }
 function papers(){
  sheet.append(node('h3','Daten sichern'),node('p','Enthält alle lokal gespeicherten Spielstände, Ausgaben, Laufbahndaten und Einstellungen.'))
  backupPanel(sheet)
  sheet.append(node('h3','Die Belegschaft · '+Object.keys(cuttings).filter(k=>book.paper[k]).length+' / 4'))
  for(const [id,[room,date,title,text]] of Object.entries(cuttings)){
   const clip=node('article',undefined,'clip7')
   clip.append(node('small',room+'  /  '+(book.paper[id]?date:'Personalgang beim Versand')))
   if(book.paper[id])clip.append(node('strong',title),node('p',text))
   else clip.append(node('p','Ausschnitt noch nicht gefunden'))
   sheet.append(clip)
  }
 }
 function finished(s){
  const e=s.enemies[s.duelId]
  if(!s.duelEnd&&(s.p.hp<=0||e.hp<=0||s.t>=90)){
   s.duelEnd=s.t;s.duelWon=s.p.hp>0&&e.hp<=0&&s.t<=90
  }
  return s.duelEnd!=null&&s.t-s.duelEnd>.94
 }
 function duelResult(s){
  const id=s.op||'story',key=id+'.'+s.difficulty,ms=Math.round(1000*s.duelEnd)
  const win=s.duelWon,best=win&&(!book.duels[key]||ms<book.duels[key])
  if(best)book.duels[key]=ms
  $('trialTitle').textContent=names[id]+' · '+(win?'Besiegt':s.duelEnd>=90?'Zeit um':'Gefallen')
  const panel=$('trialScore');panel.replaceChildren()
  cells(panel,[[sec(ms),'Zeit'],[s.stats.shots,'Schüsse'],[s.stats.hits,'Treffer']])
  panel.append(node('small',(!flushBook(true)?'Nur Sitzung · ':'')+(best?'Neue Bestzeit':book.duels[key]?'Bestzeit · '+sec(book.duels[key]):'Noch keine Bestzeit')))
  $('trialAgain').onclick=()=>duel(id);$('trialSelect').onclick=()=>{menu();open('duell')};dialog('rangeResult')
 }
 const pages={duell:duels,papier:papers,bilanz:dashboard,auftraege:rules,meister:mastery,uhr:training}
 function open(id){
  sheet.replaceChildren()
  for(const b of $('careerNav').children)b.setAttribute('aria-pressed',String(b.dataset.page===id))
  note.textContent=flushBook()?'':'Nur für diese Sitzung'
  pages[id]();dialog('career');$('career').scrollTop=0
 }
 for(const b of $('careerNav').children)b.onclick=()=>open(b.dataset.page)
 $('careerOpen').onclick=()=>{open('bilanz');$('careerClose').focus()}
 $('careerClose').onclick=()=>{dialog(null);$('careerOpen').focus()}
 $('openTrials').onclick=$('trialSelect').onclick=()=>{menu();open('uhr')}
 $('trialBack').onclick=menu
 function result(s){
  if(s.duel)return duelResult(s)
  $('trialSelect').onclick=()=>{menu();open('uhr')}
  const d=s.drill,[title,,goal]=drills[d.id]
  $('trialTitle').textContent=title+' · '+(d.hits>=goal?'Bestanden':'Zeit um')
  const panel=$('trialScore');panel.replaceChildren()
  cells(panel,[[d.hits+'/'+goal,'Gültig'],[sec(d.ms),'Zeit'],[s.stats.shots,'Schüsse']])
  const line=node('small',(!flushBook()?'Nur Sitzung · ':'')+(d.record?'Neue Bestmarke':'Fehlwertungen · '+d.miss))
  panel.append(line)
  $('trialAgain').onclick=()=>begin(prepareTrial(fresh(null,true),d.id));dialog('rangeResult')
 }
 function paused(s,checkpoint){
  $('openTrials').hidden=!s.practice
  const rows=requirements(s)
  $('runGoals').hidden=!rows.length
  $('runGoals').textContent=rows.map(q=>q.text+(q.pass?'':' · verfehlt')).join('\n')
  const box=$('watchOption')
  box.open=false
  box.hidden=!!(s.practice||s.replay||s.plus||!checkpoint||checkpoint.armory!==4&&!priorWatch(checkpoint))
  if(box.hidden)return
  const old=checkpoint.armory===4
  $('watchHelp').textContent=(old?'Die verbleibenden Wachen erhalten die neue Ausrüstung. Wir sichern den bisherigen Stand.':'Zum gesicherten Stand vor der Umstellung zurückkehren.')+' Die Partie startet wieder am Kontrollpunkt. Der Fortschritt seitdem entfällt.'
  $('watchSwap').textContent=old?'Umstellen und fortsetzen':'Bisherige Besetzung wiederherstellen'
  $('watchSwap').onclick=()=>{
   const next=swapWatch(checkpoint)
   if(next)begin(next)
   else $('watchHelp').textContent='Kein Wechsel möglich. Die Sicherung konnte nicht geprüft oder gespeichert werden.'
  }
 }
 return {result,paused,finished,rematch:s=>duel(s.op||'story')}
}
