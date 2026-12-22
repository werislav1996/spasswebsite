// Nur über den ausdrücklich gewählten Spieltest-Link. Die Beobachtungen
// leben im Tab und werden erst beim Klick als lokale Textdatei ausgegeben.
import {GUNS,MODULE} from './weapons.js'
import {spielorte as editions} from './extras.js'
import {pending} from './assignments.js'
import {documents} from './spuren.js'

const seconds=n=>(n/120).toFixed(1).replace('.',',')+' s'
const room=p=>{
 if(p.z>66)return p.x<34?'Kiosk':'Strasse'
 if(p.z<32){
  if(p.x<64)return p.y>4?'Steg':p.z<11?'Nordtreppe':'Rotation'
  if(p.z<11)return p.x<80?'Küche':'Archiv'
  return p.z>21&&p.x>79?'Fotolabor':'Redaktion'
 }
 if(p.x<34)return p.x<13&&p.z>=46&&p.z<59?'Loge':'Hof'
 if(p.x>=64)return p.y>4?'Plattenkammer':p.x>90?'Osttreppe':'Versand'
 return p.y>4?'Galerie':p.y>.35?'Westtreppe':p.z<39?'Turm 02':p.z>57?'Ausgabe':'Falzwerk'
}

export function sessionReport(names){
 let rows,seen,op=null,lastRow,elapsed,combatUntil,previous,activity
 function mark(value){
  if(!['orient','explore','route'].includes(value))return
  activity=value===activity?'route':value
  return activity
 }
 function route(s){
  const p=s.p
  if(!op)return room(p)
  if(s.sw)return editions[op].sections[s.stage-1]
  const jobs=pending(s).map(k=>editions[op].tasks[k]?.tag).filter(Boolean).join(' + ')||'Abschluss'
  if(op==='tower'){
   if(s.transit?.kind==='lift')return 'Glaslift'
   if(p.y<.3)return p.x<22?'Loge':p.x>36?'Technik':'Teppich'
   if(p.y<4.9||p.y>10.2&&p.y<14.9)return p.x<29?'Westtreppe':'Osttreppe'
   if(p.y<9.9)return p.z<17?'Archiv':'Galerie'
   if(p.y>14.9)return Math.abs(p.x-29)>9?'Dachrand':'Dachmitte'
   if(p.z<8)return p.x<23.6?'Glasbüro':p.x<27?'Westkopierer':p.x>31?'Ostkopierer':'Liftmitte'
   return p.x<29?'Direktion West':'Direktion Ost'
  }
  const map=editions[op],side=p.x<(map.width||map.w||64)/2?'West':'Ost'
  return jobs+' ('+side+' · '+(p.y>.8?'oben':'unten')+')'
 }
 function reset(id=null){
  op=id;elapsed=combatUntil=0;previous=null;activity='route'
  rows=(op?editions[op].sections:names.slice(1,6)).map(name=>({name,active:0,read:0,deaths:0,arrival:null,combat:0,orient:0,explore:0,idle:0,focus:0,
   alarms:0,retries:0,warning:0,hostile:0,hits:0,armor:0,hp:0,shots:{},path:[],ammo:0,frames:0,ms:0,slow:0,formats:0,peak:0,mix:0,plus:false}))
  seen=new Set()
  lastRow=null
 }
 reset()
 // Nur Summen pro Abschnitt. Keine Gerätekennung, Eingabepositionen oder Bildinhalte.
 function frame(s,ms,portrait,fingers,phoneMix){
  if(s.practice||s.mode!=='play'||!(ms>0)){lastRow=null;return}
  if((s.op??null)!==op)reset(s.op)
  const r=rows[s.stage-1]
  if(!r){lastRow=null;return}
  r.formats|=portrait?1:2
  r.mix|=phoneMix?1:2
  r.peak=Math.max(r.peak,fingers)
  r.plus=!!s.plus
  if(lastRow===r){
   r.frames++;r.ms+=ms
   if(ms>50)r.slow++
  }
  lastRow=r
 }
 function sample(s){
  if(s.practice)return
  if((s.op??null)!==op)reset(s.op)
  const row=rows[s.stage-1]
  if(!row)return
  if(s.mode==='lock'||s.mode==='table'||s.mode==='crane'){
   elapsed++
   row.read++
   if(s.reading)seen.add(s.reading)
  }else if(s.mode==='play'){
   if(row.arrival===null)row.arrival=elapsed
   const p=s.p,retries=s.retries||0
   if(previous){
    const before=previous.row
    if(previous.run===s){
     before.alarms+=Math.max(0,s.stats.alarms-previous.alarms)
     before.armor+=Math.max(0,previous.armor-p.armor);before.hp+=Math.max(0,previous.hp-p.hp)
    }else{
     row.retries+=Math.max(0,retries-previous.retries);combatUntil=0;activity='route'
    }
   }
   previous={run:s,armor:p.armor,hp:p.hp,alarms:s.stats.alarms,retries,row}
   if(p.speed<.12&&!s.transit)row.idle++
   if(elapsed<combatUntil)row.combat++
   else if(activity!=='route')row[activity]++
   elapsed++
   if(row.active++%60)return
   const place=route(s)
   if(row.path.at(-1)!==place&&row.path.length<240)row.path.push(place)
  }
 }
 function event(s,e){
  if(s.practice)return
  if((s.op??null)!==op)reset(s.op)
  const row=rows[s.stage-1]
  if(!row)return
  if(e.type==='shot'||e.type==='hostile'&&!e.warning||e.type==='boom'||e.type==='sound'&&e.name==='hurt')combatUntil=elapsed+150
  if(e.type==='hostile')row[e.warning?'warning':'hostile']++
  if(e.type==='sound'&&e.name==='hurt')row.hits++
  if(e.type==='focusStart')row.focus++
  if(e.type==='dead'&&previous?.run===s){
   row.armor+=Math.max(0,previous.armor-s.p.armor);row.hp+=Math.max(0,previous.hp-Math.max(0,s.p.hp))
  }
  if(e.type==='salvage')row.ammo+=e.amount
  if(e.type==='dead'){row.deaths++;row.path.push('†')}
  const weapon=e.type==='shot'?(GUNS[e.id]||MODULE[e.id]).name:e.type==='boom'?'Satzfehler':null
  if(weapon)row.shots[weapon]=(row.shots[weapon]||0)+1
 }
 function report(){
  const out=['FEHLDRUCK  /  Spieltest  /  '+(op?editions[op].name:'Druckhaus'),'Aktive Spielzeit inkl. neuer Versuche, Lesen und Rätsel separat.',
   op?'Nur dieser Tab. Die Folge zeigt Standort oder Auftrag und Wegseite.':'Nur dieser Tab seit Beginn der Aufzeichnung. Bereiche sind aus der Position geschätzt.', '']
  out.push('Kampf ab Schuss oder Treffer bis 1,25 s danach. Orientierung und Erkundung nur bei Markierung ausserhalb eines Gefechts. Stillstand kann sich mit allen Zeiten überschneiden.','')
  for(const r of rows){
   out.push(r.name+(r.plus?' · Ausgabe+':''),'Spiel '+seconds(r.active)+'  ·  Lesen und Rätsel '+seconds(r.read)+'  ·  Tode '+r.deaths,
    'Ankunft '+(r.arrival===null?'–':seconds(r.arrival))+' · Neustarts '+r.retries+' · Alarme '+r.alarms+' · Fokus '+r.focus,
    'Kampf '+seconds(r.combat)+' · Orientierung '+seconds(r.orient)+' · freiwillig erkundet '+seconds(r.explore)+' · Stillstand '+seconds(r.idle),
    'Warnschüsse '+r.warning+' · Gegenfeuer '+r.hostile+' · Treffer '+r.hits+' · Rüstung verloren '+r.armor+' · Leben verloren '+r.hp,
    'Weg '+(r.path.join(' → ')||'–'),
    'Schüsse und Granaten '+(Object.entries(r.shots).map(([id,n])=>id+' × '+n).join(', ')||'–'),
    'Patronen geborgen '+r.ammo)
   if(r.frames)out.push('Bildtakt '+(r.frames*1000/r.ms).toFixed(1).replace('.',',')+' Bilder/s · '+r.slow+' von '+r.frames+' Abständen über 50 ms',
    'Ansicht '+['–','Hoch','Quer','Hoch und Quer'][r.formats]+' · Finger gleichzeitig bis '+r.peak+' · Telefonklang '+['–','an','aus','gewechselt'][r.mix])
   out.push('')
  }
  const missed=Object.entries(documents).filter(([id])=>!seen.has(id)).map(([,q])=>q.title)
  if(!op)out.push('In dieser Sitzung ungeöffnete Indizien',missed.join(', ')||'Alle gelesen.','')
  out.push('Was war unklar oder schwer zu finden?','Wo hättest du gerne länger gespielt?',
    'Welche Warnung oder Stimme ging im Geräusch der Maschinen unter?')
  return out.join('\n')
 }
 return {sample,event,frame,reset,report,mark}
}

export function observe(names){
 const log=sessionReport(names),active=new Set()
 addEventListener('pointerdown',e=>{if(e.pointerType==='touch')active.add(e.pointerId)},true)
 for(const name of ['pointerup','pointercancel'])addEventListener(name,e=>active.delete(e.pointerId),true)
 addEventListener('blur',()=>active.clear())
 document.addEventListener('visibilitychange',()=>active.clear())
 const flags=document.createElement('div')
 flags.className='testwahl'
 const marks=[]
 function select(k){
  const kind=log.mark(k)
  for(const q of marks)q.setAttribute('aria-pressed',String(q.value===kind))
 }
 for(const [k,title] of [['orient','Orientieren (O)'],['explore','Erkunden (K)'],['route','Weg fortsetzen']]){
  const b=document.createElement('button')
  b.textContent=title;b.value=k;b.onclick=()=>select(k);marks.push(b);flags.append(b)
 }
 document.getElementById('escape').append(flags)
 addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||flags.hidden||document.getElementById('game').hidden)return
  if(e.code==='KeyO'||e.code==='KeyK')select(e.code==='KeyO'?'orient':'explore')
 })
 const buttons=['escape','credits','report'].map(id=>{
  const button=document.createElement('button')
  button.textContent='Testbericht lokal speichern'
  button.onclick=()=>{
   const link=document.createElement('a')
   const url=URL.createObjectURL(new Blob([log.report()],{type:'text/plain;charset=utf-8'}))
   link.href=url;link.download='FEHLDRUCK-Spieltest.txt';link.click()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
  }
  document.querySelector(id==='credits'?'.outro':'#'+id).append(button)
  return button
 })
 return {...log,
  frame(s,ms,mix){log.frame(s,ms,innerWidth<innerHeight,active.size,mix)},
  begin(s,fresh){
  if(fresh&&!s.practice)log.reset(s.op)
  flags.hidden=!!s.practice;select('route')
  for(const b of buttons)b.hidden=!!s.practice
 }}
}
