import {folge} from './schicht-orte.js'
import {editions} from './extras.js'
import {clipping,fresh,levels,preferred,resumeMission,score} from './progress.js'
import {endings} from './story.js'
import {book,startwaffenFreigeben,jobs,fileRun,format,grade,limitFor,timeUsed,validRun} from './bilanz.js'

const key='nassfutter.fehldruck.archiv.v1.zweite.',memory=new Map()
const counters=['shots','hits','kills','heads','ko','detections','alarms']
const starts={
 original:'Emils Koffer rollt zum Nachtzug. Die öffentliche Halle ist offen.',
 tour:'Emil erinnert sich an die Auslieferung und öffnet den kurzen Dienstweg in der Gepäckhalle.',
 foto:'Laras Bildserie hat den Hotelportier überzeugt. Er entriegelt für dich den Westbalkon.',
 bund:'Emil öffnet den Dienstweg im HB. Lara hält im Hotel die Tür zum Westbalkon frei.'
}
const valid=n=>Number.isFinite(n)&&n>=0&&n<1e9
const counterTable=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.values(o).every(n=>valid(n)&&Number.isInteger(n))
function validChapter(c,i){
 return c&&(c.focusUsed===undefined||typeof c.focusUsed==='boolean')&&c.op===folge[i]&&validRun(c.runId)&&[c.elapsed,c.penalty,c.retries].every(valid)&&Number.isInteger(c.retries)&&counterTable(c.stats)&&
  counters.every(k=>valid(c.stats[k]))&&Object.keys(c.stats).length===counters.length&&
  c.personal&&typeof c.personal==='object'&&!Array.isArray(c.personal)&&Object.entries(c.personal).every(([id,v])=>
   Object.hasOwn(book.guns,id)&&counterTable(v)&&Object.keys(v).length===3&&['hits','kills','heads'].every(k=>valid(v[k])))
}
function keep(data){
 const id=key+data.difficulty,raw=JSON.stringify(data)
 try{
  localStorage.setItem(id,raw)
  if(localStorage.getItem(id)===raw){memory.delete(id);return true}
 }catch{}
 memory.set(id,raw);return false
}
export function validShift(raw,difficulty){
 try{
  const b=JSON.parse(raw)
  if(!Object.hasOwn(levels,difficulty)||!Array.isArray(b?.chapters))return false
  const n=b.chapters.length
  if((n<3&&b.route!==null)||(n>3&&!b.route)||(n<6&&b.decision!==null)||n===6&&b.running)return false
  if(![null,undefined].includes(b.running)&&!validRun(b.running))return false
  if(new Set(b.chapters.map(c=>c.runId)).size!==n||b.chapters.some(c=>c.runId===b.running))return false
  if(b?.difficulty===difficulty&&Object.hasOwn(starts,b.source)&&Array.isArray(b.chapters)&&b.chapters.length<=6&&
    b.chapters.every(validChapter)&&(!b.running||validRun(b.running))&&
    [null,'schutz','offen'].includes(b.route)&&[null,'eigen','gemeinschaft'].includes(b.decision)&&
    Array.isArray(b.rules)&&new Set(b.rules).size===b.rules.length&&b.rules.every(k=>Object.hasOwn(jobs,k)))return true
 }catch{}
 return false
}
function read(difficulty){
 try{
  const id=key+difficulty,raw=memory.get(id)??localStorage.getItem(id)
  if(validShift(raw,difficulty))return JSON.parse(raw)
 }catch{}
 return null
}
function chapter(s){
 const stats=Object.fromEntries(counters.map(k=>[k,s.stats[k]||0]))
 const personal=Object.fromEntries(Object.entries(s.personal||{}).map(([k,v])=>[k,{kills:v.kills||0,hits:v.hits||0,heads:v.heads||0}]))
 return {op:s.op,runId:s.runId,focusUsed:!!s.focusUsed,elapsed:s.elapsed??s.uiTime??s.t,retries:s.retries||0,penalty:s.penalty||0,stats,personal}
}
function add(to,from){for(const [key,n] of Object.entries(from))to[key]=(to[key]||0)+n}
export function summe(b){
 const s={op:'zweite',focusUsed:b.chapters.some(c=>c.focusUsed),difficulty:b.difficulty,rules:b.rules,elapsed:0,retries:0,penalty:0,stats:{},personal:{},runId:b.chapters.at(-1)?.runId}
 for(const c of b.chapters){
  s.elapsed+=c.elapsed;s.retries+=c.retries;s.penalty+=c.penalty;add(s.stats,c.stats)
  for(const [gun,values] of Object.entries(c.personal))if(Object.hasOwn(book.guns,gun))add(s.personal[gun]??={},values)
 }
 return s
}
function anfang(difficulty,source){
 return {difficulty,source,rules:[...book.chosen],route:null,decision:null,chapters:[],running:null}
}
import {startauswahl} from './startauswahl.js'
export function startKapitel(b,schreiben=true){
 const s=fresh(folge[b.chapters.length],false,b.rules)
 if(s.op==='bahnhof')s.flags.emilWeg=['tour','bund'].includes(b.source)
 if(s.op==='hotel')s.flags.laraWeg=['foto','bund'].includes(b.source)
 if(s.op==='villa')s.flags.presseWeg=b.route==='offen'
 if(schreiben){b.running=s.runId;keep(b)}
 return s
}

const html=`<div id="schichtKopf"><small></small><h2 id="schichtTitel"></h2><div></div></div>
<section id="schichtBlatt"></section><div id="schichtTasten"></div>`
export function schichtStand(d){
 const data=read(d),n=data?.chapters.length||0,id=folge[n]
 const alt=data?.running&&id&&resumeMission(id,d)
 const weiter=!!alt?.runId&&alt.runId===data.running
 const ziel=weiter?'Fortsetzen · '+editions[id].name:!id?data.decision?'Abgeschlossen':'Schlussentscheid':editions[id].name
 return {weiter,text:n+'/'+folge.length+' · '+ziel}
}
export function secondShift({begin,menu,dialog}){
 if(!book.startwaffen&&Object.keys(levels).some(d=>read(d)?.chapters.length))startwaffenFreigeben()
 const trigger=document.getElementById('secondShift')
 const pane=document.createElement('dialog')
 pane.id='schichtPlan';pane.className='dialog';pane.setAttribute('aria-labelledby','schichtTitel')
 pane.innerHTML=html
 const link=document.createElement('link')
 link.rel='stylesheet';link.href=new URL('./zweite-schicht.css',import.meta.url).href
 document.head.append(link);document.body.append(pane)
 const find=q=>pane.querySelector(q),sheet=find('section'),actions=find('#schichtTasten')
 let data=null,zurück
 function make(tag,text,parent=sheet){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 function page(line,title){
  zurück=close;dialog(null)
  find('small').textContent=line;find('h2').textContent=title
  const rail=find('#schichtKopf div');rail.replaceChildren()
  for(const [i,id] of folge.entries()){
   const station=make('span',i+1+' · '+editions[id].name,rail)
   if(i<(data?.chapters.length||0))station.className='erledigt'
   else if(i===(data?.chapters.length||0))station.className='amZug'
   else {station.textContent+=' · gesperrt';station.setAttribute('aria-disabled','true')}
  }
  actions.replaceChildren();sheet.replaceChildren()
  if(!pane.open)pane.showModal()
  pane.scrollTop=0
 }
 function button(id,label,fn,primary=false){
  const el=make('button',label,actions);el.id=id;el.addEventListener('click',fn)
  if(primary){el.className='red';el.focus({preventScroll:true})}
 }
 function close(){
  pane.close();menu('secondShift')
 }
 function play(s,write){
  if(!write){pane.close();begin(s);return}
  startauswahl(s,q=>{
   data.running=q.runId;keep(data)
   pane.close();begin(q,true)
  })
 }
 function home(){
  if(data&&memory.has(key+data.difficulty))make('small','Speicher gesperrt · nur für diese Sitzung verfügbar')
  button('schichtZurueck','Zurück',zurück)
 }
 function parts(b){
  for(const c of b.chapters){
   const rank=grade({...c,rules:b.rules}).rank
   make('div',rank+'   /   '+format(timeUsed(c))+'   ·   '+editions[c.op].title).className='schichtZeit'
  }
 }
 function start(source){
  data=anfang(preferred().difficulty,source)
  play(startKapitel(data,false),true)
 }
 function setup(){
  const d=preferred().difficulty,options=Object.keys(endings).filter(k=>clipping(k))
  page('Zweite Schicht   /   '+levels[d],data?'Neue Schicht beginnen?':'Sechs Orte. Eine Unterschrift.')
  if(data)make('p','Mit dem Start wird der bisherige Verlauf der zweiten Schicht auf dieser Stufe ersetzt. Die erste Ausgabe und die Laufbahn bleiben erhalten.')
  make('p',editions.bahnhof.lead)
  if(options.length)make('h3','Welcher Ausgabe folgt die zweite Schicht?')
  else make('p','Du kannst direkt einsteigen. Mit einer archivierten Erstausgabe stehen später weitere Einstiege zur Wahl.')
  const ids=options.length?options.reverse():['original']
  for(const [i,id] of ids.entries()){
   make('strong',endings[id].name);make('p',starts[id])
   button('schicht-'+id,options.length?'Start · '+endings[id].name:'Zum Hauptbahnhof',()=>start(id),!i&&!data)
  }
  if(book.chosen.length)make('small','Aktiv · '+book.chosen.map(id=>jobs[id][0]).join(' · '))
  if(data){zurück=()=>{overview();find('#schichtNeu')?.focus()};button('schichtBehalten','Bisherige Schicht behalten',zurück,true)}
  home()
 }
 function overview(){
  const d=preferred().difficulty
  data=read(d)
  if(!data){setup();return}
  const n=data.chapters.length
  if(n===6){if(data.decision)credits();else entscheiden();return}
  if(n===3&&!data.route){band();return}
  const id=folge[n],m=editions[id],s=data.running?resumeMission(id,d):null,restore=s&&s.runId===data.running
  page('Zweite Schicht   /   '+levels[d]+'   /   '+(n+1)+' von '+folge.length,m.title)
  make('h3',m.name+'   ·   '+(restore?m.sections[s.stage-1]:m.zone))
  make('p',m.lead);make('small',endings[data.source].name+'   /   '+(data.route==='offen'?'Die Redaktion kennt die Namen.':data.route==='schutz'?'Die Namen bleiben geschützt.':starts[data.source]))
  if(data.rules.length)make('p','Aktiv · '+data.rules.map(id=>jobs[id][0]).join(' · '))
  if(data.running&&!restore)make('p','Der letzte Kontrollpunkt fehlt. Dieses Kapitel beginnt wieder am Eingang.')
  parts(data)
  button('schichtWeiter',restore?'Kontrollpunkt fortsetzen':'Weiter · '+m.name,()=>play(restore?s:startKapitel(data,false),!restore),true)
  button('schichtNeu','Neue Schicht',setup);home()
 }
 function band(){
  page('Nach dem dritten Kapitel   /   Magnetband 04','Wer bekommt die Namen?')
  make('p','Lara hört nur ein Summen, dann liest eine Stimme die Liste vor. Zwölf Menschen haben für die Druckerei gebürgt. Niemand hat ihnen den Vertrag gezeigt.')
  make('p','Gib die Namen der Redaktion und ein ehemaliger Setzer öffnet den direkten Zugang zur Privatdruckerei. Oder versiegel das Band. Dann können die zwölf selbst entscheiden, ob sie sich melden.')
  for(const [id,name] of [['schutz','Band versiegeln'],['offen','Redaktion informieren']])button('band-'+id,name,()=>{data.route=id;keep(data);overview()})
  home()
 }
 function entscheiden(){
  page('Zürichberg   /   05.41 Uhr','Wem gehört die Zeitung?')
  make('p','Diana zieht den ersten Bogen aus der Presse. Auf der Rückseite des Vertrags steht, dass der Zeitungstitel an die Unterzeichnenden fällt. Der Verleger hat seinen Anteil bereits abgetreten.')
  make('p',data.route==='schutz'?'Die Liste ist noch versiegelt. Diana kann treuhänderisch unterschreiben oder die Belegschaft zur Abstimmung rufen.':'Alle zwölf stehen vor der Druckerei. Sie warten darauf, was Diana mit ihrem Anteil macht.')
  for(const [id,name] of [['eigen','Diana übernimmt die Verantwortung'],['gemeinschaft','Die Belegschaft entscheidet']])
   button('entscheid-'+id,name,()=>{data.decision=id;keep(data);credits()})
  home()
 }
 function credits(){
  const offen=data.route==='offen',gemeinsam=data.decision==='gemeinschaft',total=summe(data)
  page('Zweite Schicht   /   Ende   /   '+levels[data.difficulty],gemeinsam?'Zwölf Schlüssel':'Das erste Impressum')
  make('p',gemeinsam?(offen?'Die zwölf heben ihre Hände, einer nach dem anderen. Am Montag bekommt jede und jeder einen Schlüssel. Den dreizehnten hängt Martin an Teds Halsband.':'Martin legt die versiegelte Liste auf den Tisch. Niemand öffnet sie. Bis zum Mittag haben alle Anwesenden ihre Namen auf einen frischen Bogen gesetzt.'):
    (offen?'Diana unterschreibt für ein Jahr. Die zwölf streichen «unwiderruflich» aus dem Vertrag. Es ist die erste Korrektur, die der Verleger nicht mehr ablehnen kann.':'Diana nimmt ihren Namen ins Impressum und schliesst den Umschlag ins Fach 17. Auf dem Abholschein steht nur noch ein Wort. «Freiwillig.»'))
  const cast=make('div','');cast.className='schichtEnsemble'
  for(const [id,name,role] of [['martin','Martin','Satz'],['diana','Diana',gemeinsam?'Genossenschaft':'Verlegerin'],['lara','Lara','Recherche'],['ted','General Ted','Aufsicht']]){
   const el=make('figure','',cast),im=make('img','',el)
   im.src='../assets/cast/'+id+'.webp';im.alt='';make('figcaption',name,el);make('span',role,el)
  }
  make('h3','Schichtbilanz   /   '+format(timeUsed(total))+' von '+format(limitFor(total)))
  make('p',fileRun(total)).className='schichtText'
  parts(data);button('schichtNeu','Neue Schicht',setup);home()
 }
 trigger.addEventListener('click',overview)
 pane.addEventListener('cancel',e=>{e.preventDefault();zurück()})
 return {
  escape(){if(!pane.open)return false;zurück();return true},
  report(s){
   if(!folge.includes(s.op))return false
   const d=s.difficulty||'normal',i=folge.indexOf(s.op)
   data=read(d)
   if(!data||data.chapters.length!==i||data.running!==s.runId)return false
   const c=chapter(s)
   data.chapters.push(c);data.running=null;keep(data)
   page('Zweite Schicht   /   Kapitel '+(i+1)+'   /   '+levels[d],editions[s.op].title)
   make('p',editions[s.op].result)
   const freigabe=startwaffenFreigeben()
   if(freigabe)make('strong',freigabe)
   const rank=grade(s)
   make('h3','Rang '+rank.rank+'   /   '+rank.points+' Punkte   /   Druckfrist '+format(limitFor(s)))
   make('p',score(s)+(rank.detail?'\n'+rank.detail:'')).className='schichtText'
   if(i<5){make('strong','Danach   /   '+editions[folge[i+1]].name);make('p',editions[folge[i+1]].lead)}
   button('schichtNaechste',i===5?'Entscheidung':i===2?'Das Magnetband':'Weiter · '+editions[folge[i+1]].name,
    ()=>i===5?entscheiden():i===2?band():play(startKapitel(data,false),true),true)
   home()
   return true
  }
 }
}
