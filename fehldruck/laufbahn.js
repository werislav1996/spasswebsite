import {book,drills,format,flushBook,masters,mastered,jobs,terms,tests,unlock,requirements,prepareTrial,limits} from './bilanz.js'
import {VARIANTS,GUNS,loads} from './weapons.js'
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
const total=field=>Object.values(book.guns).reduce((n,g)=>n+g[field],0)
const sec=ms=>(ms/1000).toFixed(2).replace('.',',')+' s'
export function career(dialog,begin,menu){
 const sheet=$('careerSheet'),note=$('careerNote')
 const start=$('startLoad')
 for(const [key,[title]] of Object.entries(loads))start.add(new Option(title,key))
 function selectLoad(){
  $('loadHelp').textContent=loads[book.load][1]+' Für Pistolen, Revolver, MP, Gewehre und MG. Prisma verwendet immer Hartkern.'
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
  cells(clock,[[format(t.ticks/120),'Spielzeit'],[t.clears,'Abschlüsse'],[masters(book).length+'/15','Meisterstücke']])
  sheet.append(clock)
  const d=preferred().difficulty,carry=resumePlus(d)
  if(plusReady()){
   if(carry){
    const resume=button('Ausgabe+ fortsetzen · '+levels[d]+' · 0'+carry.checkpoint,()=>begin(carry),'red')
    resume.id='plusResume';sheet.append(resume)
   }
   const next=newPlus()
   const desc=next.startGuns.map(id=>GUNS[id].name).join(' und ')
   const plus=button('Neue Ausgabe+  ↗',()=>{
    if(carry&&!plus.dataset.confirm){
     plus.textContent='Bisherige Ausgabe+ ersetzen? Nochmals drücken'
     plus.dataset.confirm='1';return
    }
    begin(next,true)
   },carry?'':'red')
   plus.id='plusNew'
   sheet.append(plus,node('p','Beginne mit '+desc+' gegen die verstärkte Gegenschicht. Deine normale Ausgabe bleibt erhalten. Die Werkstatt im Archiv ändert die Startwaffen.'))
  }else sheet.append(node('h3','Neue Ausgabe+  /  Gesperrt'),node('p','Hol die fertige Zeitung am Kiosk und erreiche den Abspann. Danach kehrst du mit deiner Ausrüstung und neuen Gegnern zurück.'))
  sheet.append(node('h3','Dienstbuch'))
  pair('Schüsse und Hiebe',total('shots'));pair('Treffer',total('hits'));pair('Abschüsse',total('kills'))
  pair('Lautlose Griffe',t.ko);pair('Patronen geborgen',t.salvage);pair('Funkalarme',t.alarms);pair('Tode',t.deaths)
  pair('Zeitprüfungen',t.trials);pair('Kampagnen / davon Ausgabe+',t.editions+' / '+t.plus)
  sheet.append(node('h3','Beste Ränge'))
  for(const [key,label] of [['story','Druckhaus'],['plus','Druckhaus +'],...Object.entries(editions).map(([k,v])=>[k,v.name])])pair(label,book.tours[key]||'–')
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
  for(const [id,n] of Object.entries(limits))pair(editions[id]?.name||'Druckhaus',format(n))
  sheet.append(node('h3','Rangliste'),node('p','S ab 95, A ab 83, B ab 70, C ab 55, sonst D. Von 100 Punkten kosten Alarm 7, Neustart 12 und ein verfehlter Auftrag 12 Punkte. Jede Sichtung ab der siebten kostet 1 Punkt. Jede angefangene halbe Minute nach Druckfrist kostet 2.'))
 }
 function mastery(){
  sheet.append(node('p','Erfülle die Aufgabe in der Kampagne oder einem Einsatz. Du erhältst die Goldprägung für diese Waffe und einen Freischaltpunkt. Schau mit I oder «Prüfen» nach.'))
  for(const id of ['prisma','kurier'])pair(VARIANTS[id].name,book.found[id]?'Im Archiv verfügbar':'Im Druckhaus versteckt')
  for(const [id,[field,goal]] of Object.entries(tests)){
   const data=book.guns[id],ready=mastered(book,id),card=node('article',undefined,'docket'+(ready?' done':''))
   const meter=node('progress');meter.max=goal;meter.value=Math.min(data[field],goal)
   meter.setAttribute('aria-label',GUNS[id].name+' · '+terms[field])
   card.append(node('strong',(ready?'★  ':'')+GUNS[id].name),node('p',terms[field]+' · '+data[field]+' / '+goal),meter,
    node('small',data.shots+(id==='bar'?' Hiebe':' Schüsse')+'  /  '+data.hits+' Treffer  /  '+data.kills+' Abschüsse'))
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
  sheet.append(button('Frei üben',()=>begin(fresh(null,true))))
 }
 const pages={bilanz:dashboard,auftraege:rules,meister:mastery,uhr:training}
 function open(id){
  sheet.replaceChildren()
  for(const b of $('careerNav').children)b.setAttribute('aria-pressed',String(b.dataset.page===id))
  note.textContent=flushBook()?'':'Nur für diese Sitzung'
  pages[id]();dialog('career');$('career').scrollTop=0
 }
 for(const b of $('careerNav').children)b.onclick=()=>open(b.dataset.page)
 $('careerOpen').onclick=()=>open('bilanz')
 $('careerClose').onclick=()=>dialog(null)
 $('openTrials').onclick=$('trialSelect').onclick=()=>{menu();open('uhr')}
 $('trialBack').onclick=menu
 function result(s){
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
 return {result,paused}
}
