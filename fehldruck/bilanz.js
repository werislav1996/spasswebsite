// Getrennt vom Kontrollpunkt zählen die tatsächlich gespielten Versuche.
// Lesezeit, Tod und erneutes Laden setzen Laufbahnwerte nie zurück.
import {GUNS,makeGun,capacity} from './weapons.js'

const historisch={paint:15,air:7,baton:6}
const key='nassfutter.fehldruck.laufbahn.v1'
export const jobs={
 still:['Funkstille','Kein Funkalarm bis zum Ziel.',0],
 tempo:['Eilsache','Vor der gesetzten Druckzeit abschliessen.',0],
 spar:['Letzte Reserve','Ein Drittel der Startreserve. Einmal drei Notpatronen pro Abschnitt.',0],
 visier:['Nach Augenmass','Ohne Fadenkreuz schiessen.',1],
 ohne:['Ohne Sanität','Keine Verbandskästen verwenden.',2],
 veteran:['Gegenschicht','Elite am ersten Posten und kürzere Reaktionszeit.',3],
 geist:['Geist','Keine bestätigte Sichtung und kein Funkalarm.',0],
 friedlich:['Ohne Todesopfer','Überwältigen statt töten. Keine Toten bis zum Ziel.',0],
 wechsel:['Diensttausch','Neue Verteilung der Dienstwaffen bei jedem Start.',0],
 ueberleben:['Überleben','Halbe Gesundheit, keine Weste, halbe Reserve. Keine Gratisvorräte oder Notpatronen.',0]
}
export const drills={
 blitz:['Blitzlicht',20,6,'Sechs Ziele mit einer beliebigen Waffe ausschalten.','mp'],
 kopf:['Punktlandung',30,5,'Fünf Kopftreffer zum Abschluss. Körpertreffer zählen nicht.','rifle'],
 folge:['Setzkasten',35,7,'Sieben markierte Ziele in der angezeigten Reihenfolge treffen.','carbine']
}
export const tests={
 steinwaechter:['hits',18],gletscher:['hits',15],metalstorm:['hits',18],alpenblick:['hits',3],
 murmeltier:['hits',12],gotthard:['hits',8],
 chronos:['hits',16],gaemse:['hits',3],javelin:['kills',5],intervention:['heads',6],
 tomahawk:['kills',8],billard:['hits',9],hornisse:['kills',4],m2:['hits',35],
 luchs:['hits',12],nitro:['kills',7],rsh12:['hits',12],judge:['kills',8],
 alien:['heads',8],axe:['kills',9],af2011:['hits',24],snake:['hits',32],
 corner:['hits',18],compound:['hits',10],tvrocket:['kills',4],sticky:['kills',6],throwing:['hits',8],blade:['hits',8],saw:['kills',10],mortar:['kills',5],
 cop357:['hits',12],martini:['heads',4],tkb059:['hits',24],lemat:['kills',8],gyrojet:['hits',9],gm94:['kills',5],
 fg42:['heads',6],ash12:['kills',12],piat:['kills',4],calico:['hits',32],f2000:['hits',30],neostead:['kills',9],
 s18:['hits',6],xm25:['hits',8],fmg9:['hits',24],svd:['heads',5],m14ebr:['hits',16],g28:['heads',5],
 sg550sn:['heads',5],sks:['hits',12],k31:['heads',4],stgw57:['hits',18],mp9:['hits',22],ksg:['hits',12],
 g11:['hits',30],sw500:['hits',8],pkm:['hits',42],c96:['hits',16],
 g18:['hits',28],b93:['hits',27],p90:['kills',12],vector:['hits',24],mp7:['kills',10],bizon:['hits',32],
 scar:['kills',12],aug:['heads',5],famas:['hits',30],g36c:['kills',12],vss:['heads',5],
 spas:['kills',8],aa12:['hits',18],m60:['kills',14],mg42:['hits',45],harpoon:['hits',6],
 pistol:['heads',5],mp:['kills',12],bow:['kills',5],revolver:['heads',4],
 rifle:['heads',5],pump:['kills',8],carbine:['kills',12],dual:['kills',8],
 double:['kills',6],lmg:['kills',15],lever:['heads',4],compact:['kills',8],
 fern:['heads',5],nail:['kills',7],bar:['kills',4],
 flare:['hits',5],rivet:['hits',10],shield:['hits',12],flamer:['kills',6],
 mp5:['hits',30],uzi:['kills',10],sg550:['heads',6],akm:['kills',12],
 m82:['heads',4],gl:['kills',4],rocket:['kills',4],taser:['hits',6],
 eagle:['ruhig',6],sechser:['kills',5],rotation:['kills',10],quad:['kills',6],gatling:['kills',16],
 w1887:['paar',3],hs10:['paar',4],benelli:['kills',9],w1897:['kills',7],striker:['hits',48],
 shockwave:['kills',6],six12:['hits',36],
 p08:['paar',3],saa:['paar',2],m1911:['paar',4],vp9:['heads',3],m92:['paar',5],rhino:['kills',7],p210:['heads',5],
 ppsh:['hits',41],thompson:['kills',12],mp40:['hits',26],mac10:['paar',6],vz61:['paar',4],
 garand:['heads',4],fal:['kills',10],an94:['hits',24],stg44:['kills',11],wa2000:['heads',6],
 mosin:['heads',4],g3:['hits',20],sg553:['kills',12],
 mg34:['hits',42],m1919:['hits',50],lewis:['hits',32],chauchat:['kills',9],m95:['heads',4],
 bren:['kills',12],dp27:['hits',36],m1918:['hits',24],mag58:['kills',15],rpd:['hits',40]
}
export const terms={paar:'Akimbo · Abschüsse je Hand',ruhig:'Kontrollierte Einzeltreffer',heads:'Kopftreffer mit Abschluss',kills:'Abschüsse',hits:'Treffer'}
export const limits={story:330,tower:245,depot:240,port:285,tunnel:240,vault:225,bahnhof:180,hotel:180,server:180,zug:180,sturm:180,villa:180,zweite:1080}
export const timeUsed=s=>(s.elapsed??s.uiTime??s.t)+(s.penalty||0)
export const limitFor=s=>limits[s.op||'story']
export const format=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')
const bounded=n=>Number.isSafeInteger(n)&&n>0?n:0
const empty=()=>({shots:0,hits:0,kills:0,heads:0})
const fields=['ticks','deaths','alarms','ko','salvage','clears','editions','trials','plus']
function restoreBook(){
 let data
 try{data=JSON.parse(globalThis.localStorage.getItem(key))}catch{}
 const b={guns:{},best:{},medals:{},found:{},tours:{},totals:{},chosen:[],load:'normal'}
 for(const k of fields)b.totals[k]=bounded(data?.totals?.[k])
 for(const id of Object.keys(GUNS)){
  const g=b.guns[id]=empty()
  if(id==='eagle')g.ruhig=0
  if(tests[id][0]==='paar')g.links=g.rechts=0
  for(const k of Object.keys(g))g[k]=bounded(data?.guns?.[id]?.[k])
 }
 b.history={}
 for(const id of Object.keys(historisch)){
  const alt=data?.history?.[id]??data?.guns?.[id]
  if(alt)b.history[id]=Object.fromEntries(Object.keys(empty()).map(k=>[k,bounded(alt[k])]))
 }
 for(const id of Object.keys(drills)){
  const rec=data?.best?.[id]
  if(rec&&bounded(rec.hits)&&bounded(rec.ms)&&rec.ms<=drills[id][1]*1000+1)b.best[id]={hits:rec.hits,ms:rec.ms}
 }
 for(const id of ['prisma','kurier'])b.found[id]=data?.found?.[id]===true
 for(const id of Object.keys(limits).concat('plus')){
  const r=data?.tours?.[id]
  if(['S','A','B','C','D'].includes(r))b.tours[id]=r
 }
 for(const id of Object.keys(jobs)){
  b.medals[id]=bounded(data?.medals?.[id])
  if(Array.isArray(data?.chosen)&&data.chosen.includes(id)&&jobs[id][2]<=unlock(b))b.chosen.push(id)
 }
 if(['hard','soft'].includes(data?.load))b.load=data.load
 b.completed=Array.isArray(data?.completed)?data.completed.filter(validRun).slice(-4096):[]
 b.startwaffen=data?.startwaffen===true||b.totals.clears>0||Object.keys(b.tours).length>0
 b.records={};b.duels={};b.paper={}
 for(const id of [...Object.keys(b.guns),...Object.keys(b.history)])for(const level of ['easy','normal','hard']){
  const key=id+'.'+level,v=data?.records?.[key]
  if(v)b.records[key]={kills:bounded(v.kills),hits:bounded(v.hits),heads:bounded(v.heads)}
 }
 for(const id of Object.keys(limits))for(const level of ['easy','normal','hard']){
  const key=id+'.'+level
  if(bounded(data?.duels?.[key]))b.duels[key]=data.duels[key]
 }
 for(const key of Object.keys(data?.paper||{}))if(/^[a-z][a-z0-9]{0,25}$/.test(key)&&data.paper[key]===true)b.paper[key]=true
 return b
}
export function validRun(id){return typeof id==='string'&&/^[a-zA-Z0-9_-]{5,96}$/.test(id)}
export function issueId(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
// Die schwächere Seite bestimmt den Fortschritt. Im Speicher stehen nur
// die beiden echten Zähler, so kann kein veralteter Summenwert mitreisen.
export function fortschritt(b,id){
 const g=b.guns[id],feld=tests[id][0]
 return feld==='paar'?Math.min(g.links,g.rechts):g[feld]
}
export const mastered=(b,id)=>fortschritt(b,id)>=tests[id][1]
export const masters=b=>Object.keys(tests).filter(id=>b.guns[id]&&mastered(b,id))
export function unlock(b){return b.totals.clears+masters(b).length+Object.keys(historisch).filter(id=>b.history?.[id]?.hits>=historisch[id]).length+Object.keys(b.best).filter(id=>b.best[id].hits>=drills[id][2]).length}
export const book=restoreBook()
let dirty=false,volatile=false
export function flushBook(force=false){
 if(!force&&!dirty&&!volatile)return true
 const raw=JSON.stringify(book)
 try{
  globalThis.localStorage.setItem(key,raw)
  volatile=globalThis.localStorage.getItem(key)!==raw
 }catch{volatile=true}
 dirty=false;return !volatile
}
// Der Erfolg gilt über die einzelnen Spielstände hinweg. Schicht- und
// SWISSMAN-Kapitel vergeben dafür keinen zusätzlichen Laufbahnpunkt.
export function startwaffenFreigeben(){
 if(book.startwaffen)return ''
 book.startwaffen=true
 return 'Alle Startwaffen freigeschaltet.'+(flushBook(true)?'':' Nur in diesem Tab.')
}
export function gear(s,chosen=book.chosen){
 if(!s.practice)s.runId=issueId()
 if(book.load!=='normal')s.w.load=book.load
 if(!s.practice&&chosen.length)s.rules=[...chosen]
 if(s.rules?.includes('wechsel'))s.rosterSeed=1+Math.floor(Math.random()*2147483646)
 if(s.rules?.includes('ueberleben')){s.p.hp=50;s.p.armor=0}
 for(const g of s.w.slots)if(g)g.reserve=initialReserve(s,g)
 return s
}
export function initialReserve(s,g){
 // Nur der Vorrat wird gekürzt. Ausgelagerte Patronen eines kürzeren
 // Startmagazins bleiben auch bei «Letzte Reserve» vollständig erhalten.
 const rest=Math.max(0,GUNS[g.id].cap-capacity(g))
 const n=g.reserve-rest
 const divisor=(s.rules?.includes('spar')?3:1)*(s.rules?.includes('ueberleben')?2:1)
 return rest+Math.floor(n/divisor)
}
export function requirements(s){
 const stats=s.stats,time=timeUsed(s)
 return (s.rules||[]).map(id=>{
  const pass=id==='geist'?!stats.alarms&&!stats.detections:id==='friedlich'?!stats.kills:id==='still'?!stats.alarms:id==='tempo'?time<=limitFor(s):true
  const text=jobs[id][0]+(id==='tempo'?' '+format(time)+' / '+format(limitFor(s)):'')
  return {id,pass,text}
 })
}
export function grade(s){
 const {alarms,detections=0}=s.stats
 const jobs=requirements(s),miss=jobs.filter(q=>!q.pass).length
 const overdue=Math.max(0,Math.ceil((timeUsed(s)-limitFor(s))/30))
 const chapters=s.op==='zweite'?6:1
 const parts=[['Alarm',Math.ceil(alarms*7/chapters)],['Neustart',Math.ceil((s.retries||0)*12/chapters)],['Sichtung',Math.max(0,Math.ceil(detections/chapters)-6)],['Zeit',overdue*2],['Auftrag',miss*12]]
 const points=Math.max(0,100-parts.reduce((n,[,cost])=>n+cost,0))
 const rank=points>=95?'S':points>=83?'A':points>=70?'B':points>=55?'C':'D'
 const detail=parts.filter(([,n])=>n).map(([k,n])=>k+' −'+n).join(' · ')
 return {rank,points,detail,jobs}
}
export function fileRun(s){
 if(s.hof)return ''
 const {rank,points,detail,jobs:rows}=grade(s)
 let freigabe=''
 const known=book.completed.includes(s.runId)
 if(!s.practice&&!s.replay&&!s.duel&&!known){
  s.runId??=issueId()
  book.completed.push(s.runId)
  if(book.completed.length>4096)book.completed.shift()
  const level=s.difficulty||'normal'
  for(const [name,counts] of Object.entries(s.personal||{})){
   if(!Object.hasOwn(book.guns,name))continue
   const record=book.records[name+'.'+level]??={hits:0,kills:0,heads:0}
   for(const field of Object.keys(record))record[field]=Math.max(record[field],bounded(counts[field]))
  }
  const id=s.op||(s.plus?'plus':'story'),before=book.tours[id]
  if(!before||'SABCD'.indexOf(rank)<'SABCD'.indexOf(before))book.tours[id]=rank
  book.totals.clears++
  if(!s.op)book.totals.editions++
  if(s.plus)book.totals.plus++
  for(const q of rows)if(q.pass)book.medals[q.id]++
  dirty=true
  freigabe=startwaffenFreigeben()
 }
 return 'Rang '+rank+'   /   '+points+' P.'+(detail?' · '+detail:' · ohne Abzug')+
   (rows.length?'\n'+rows.map(q=>q.text+(q.pass?' ✓':' ×')).join(' · '):'')+(known?' · Bereits gewertet':'')+(freigabe?'\n'+freigabe:flushBook()?'':' · Nur Sitzung')
}
export function countTime(s){
 if(s.hof||s.practice&&!s.drill)return
 if(!['play','lock','table','crane'].includes(s.mode))return
 dirty=true
 if(++book.totals.ticks%2400===0)flushBook()
}
export function recordEvent(s,e){
 if(s.hof||s.practice||s.duel)return
 // Die frühere Doppel-Korrex hat eine eigene, bereits verbuchte Laufbahn.
 // Kein Treffer wird zusätzlich unter dem Grundmodell gezählt.
 const id=e.id==='pistol'&&e.akimbo?'dual':e.carrier??e.id
 const treffer=e.type==='signalHit'||e.type==='blood'&&!e.folge&&(!e.ko||id==='taser')
 const t=book.totals,g=book.guns[id]
 if(e.type==='salvage')t.salvage+=e.amount
 else if(e.type==='dead')t.deaths++
 else if(e.type==='sound'&&e.name==='alarm')t.alarms++
 else if(e.type==='kill'&&e.ko){t.ko++;dirty=true;return}
 else if(g&&Object.hasOwn(tests,id)){
  if(!s.replay&&(e.type==='kill'&&!e.ko||treffer)){
   const per=(s.personal??={})[id]??={hits:0,kills:0,heads:0}
   if(treffer)per.hits+=e.pellets??1
   else {per.kills++;if(e.head)per.heads++}
  }
  const before=mastered(book,id)
  if(e.type==='shot')g.shots++
  else if(treffer){
   g.hits+=e.pellets??1
   if(id==='eagle'&&e.ruhig&&!e.akimbo)g.ruhig++
  }
  else if(e.type==='kill'&&!e.ko){
   g.kills++
   if(e.head)g.heads++
   if(tests[id][0]==='paar'&&e.akimbo&&(e.hand==='L'||e.hand==='R'))g[e.hand==='L'?'links':'rechts']++
  }
  else return
  dirty=true
  if(!before&&mastered(book,id)){
   flushBook();return 'Meisterstück · '+GUNS[id].name+' · Goldprägung frei'
  }
 }else return
 dirty=true
}

// Die drei Scheiben sind die regulären Standfiguren. Gewertet wird derselbe
// Treffer wie im Spiel. Eine Pause friert auch den Startvorlauf ein.
export function prepareTrial(s,id){
 s.training='drill'
 const [,seconds,,,gun]=drills[id]
 s.drill={id,start:s.t+2,until:s.t+2+seconds,hits:0,miss:0,target:0}
 s.w.slot=1;s.w.slots[1]=makeGun(gun)
 return s
}
export function trialHit(s,e){
 const d=s.drill
 if(!d||d.done||e.type!=='kill'||e.target>2||s.t<d.start||s.t>d.until||e.ko||!Object.hasOwn(GUNS,e.id))return
 if(d.id==='kopf'&&!e.head||d.id==='folge'&&d.target!==e.target){d.miss++;return}
 d.hits++
 d.target=[0,2,1,0,1,2,0][d.hits%7]
}
export function finishTrial(s){
 const d=s.drill
 if(!d||d.done||d.hits<drills[d.id][2]&&s.t<d.until)return false
 d.done=true;d.ms=Math.max(1,Math.round((Math.min(s.t,d.until)-d.start)*1000))
 const last=book.best[d.id]
 if(d.hits&&(!last||d.hits>last.hits||d.hits===last.hits&&d.ms<last.ms)){
  book.best[d.id]={ms:d.ms,hits:d.hits};d.record=true
 }
 book.totals.trials++;dirty=true
 return true
}
export function trialText(s){
 const d=s.drill,[name,,goal]=drills[d.id]
 return name+' · '+(s.t<d.start?'Start in '+Math.ceil(d.start-s.t):
  d.hits+'/'+goal+' · '+Math.max(0,d.until-s.t).toFixed(1)+' s'+(d.id==='folge'?' · Ziel '+(d.target+1):''))
}
