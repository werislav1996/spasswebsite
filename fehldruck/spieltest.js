// Nur über den ausdrücklich gewählten Spieltest-Link. Die Beobachtungen
// leben im Tab und werden erst beim Klick als lokale Textdatei ausgegeben.
import {GUNS} from './weapons.js'
import {editions} from './extras.js'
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
 let rows,seen,op=null
 function reset(id=null){
  op=id
  rows=(op?editions[op].sections:names.slice(1,6)).map(name=>({name,active:0,read:0,deaths:0,shots:{},path:[]}))
  seen=new Set()
 }
 reset()
 function sample(s){
  if(s.practice)return
  if((s.op??null)!==op)reset(s.op)
  const row=rows[s.stage-1]
  if(s.mode==='lock'||s.mode==='table'||s.mode==='crane'){
   row.read++
   if(s.reading)seen.add(s.reading)
  }else if(s.mode==='play'){
   if(row.active++%60)return
   const place=op?pending(s).map(k=>editions[op].tasks[k].tag).join(' + ')||'Abschluss':room(s.p)
   if(row.path.at(-1)!==place&&row.path.length<240)row.path.push(place)
  }
 }
 function event(s,e){
  if(s.practice)return
  if((s.op??null)!==op)reset(s.op)
  const row=rows[s.stage-1]
  if(e.type==='dead'){row.deaths++;row.path.push('†')}
  const weapon=e.type==='shot'?GUNS[e.id].name:e.type==='boom'?'Satzfehler':null
  if(weapon)row.shots[weapon]=(row.shots[weapon]||0)+1
 }
 function report(){
  const out=['FEHLDRUCK  /  Spieltest  /  '+(op?editions[op].name:'Druckhaus'),'Aktive Spielzeit inkl. neuer Versuche, Lesen und Rätsel separat.',
   op?'Nur dieser Tab. Die Folge zeigt die offenen Arbeitsaufträge.':'Nur dieser Tab seit Beginn der Aufzeichnung. Bereiche sind aus der Position geschätzt.', '']
  for(const r of rows){
   out.push(r.name,'Spiel '+seconds(r.active)+'  ·  Lesen und Rätsel '+seconds(r.read)+'  ·  Tode '+r.deaths,
    'Weg '+(r.path.join(' → ')||'–'),
    'Schüsse und Granaten '+(Object.entries(r.shots).map(([id,n])=>id+' × '+n).join(', ')||'–'),'')
  }
  const missed=Object.entries(documents).filter(([id])=>!seen.has(id)).map(([,q])=>q.title)
  if(!op)out.push('In dieser Sitzung ungeöffnete Indizien',missed.join(', ')||'Alle gelesen.','')
  out.push('Was war unklar oder schwer zu finden?','Wo hättest du gerne länger gespielt?',
    'Welche Warnung oder Stimme ging im Geräusch der Maschinen unter?')
  return out.join('\n')
 }
 return {sample,event,reset,report}
}

export function observe(names){
 const log=sessionReport(names)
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
 return {...log,begin(s,fresh){
  if(fresh&&!s.practice)log.reset(s.op)
  for(const b of buttons)b.hidden=!!s.practice
 }}
}
