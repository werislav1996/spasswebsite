import {restore} from './save.js'
import {flushBook,validRun,jobs} from './bilanz.js'
import {arms,levels,editionRecord,variants} from './progress.js'
import {seite} from './trageplan.js'
import {decodeProfiles} from './werkstatt-profil.js'
import {validShift} from './zweite-schicht.js'
import {allEditions} from './extras.js'
import {retired} from './munition.js'
import {GUNS,VARIANTS} from './weapons.js'
import {endings} from './story.js'

const base='nassfutter.fehldruck.',maxSize=12*1024*1024
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const number=v=>Number.isFinite(v)&&v>=0&&v<=1e10
const known=(list,k)=>typeof k==='string'&&Object.hasOwn(list,k)
function harmless(value,depth=0){
 if(depth>32)return false
 if(!value||typeof value!=='object')return typeof value!=='number'||Number.isFinite(value)
 return Object.entries(value).every(([k,v])=>!['constructor','prototype','__proto__'].includes(k)&&harmless(v,depth+1))
}
function valid(key,raw){
 if(typeof raw!=='string'||raw.length>maxSize)return false
 const v=JSON.parse(raw)
 if(!harmless(v))return false
 if(key==='v2')return !!restore(raw)
 if(key==='archiv.v1.carry')return Array.isArray(v)&&v.length<=2&&v.every(g=>g===''||retired.includes(g)||arms.includes(g)||['compact','revolver'].includes(g))
 if(key.startsWith('archiv.v1.fund.')){
  const id=key.slice('archiv.v1.fund.'.length)
  return raw==='1'&&id!=='dual'&&known(GUNS,id)
 }
 if(key.startsWith('archiv.v1.find.'))return raw==='1'&&known(allEditions,key.slice(15))
 if(!object(v))return false
 switch(key){
 case 'werkstatt.v1':return !!decodeProfiles(v)
 case 'laufbahn.v1':return (v.startwaffen===undefined||typeof v.startwaffen==='boolean')&&
  object(v.totals)&&Object.values(v.totals).every(number)&&object(v.guns)&&
  Object.entries(v.guns).every(([id,g])=>(known(GUNS,id)||retired.includes(id))&&object(g)&&Object.values(g).every(number))&&
  (v.found===undefined||object(v.found)&&Object.entries(v.found).every(([k,b])=>['kurier','prisma'].includes(k)&&typeof b==='boolean'))&&
  Array.isArray(v.chosen)&&v.chosen.every(k=>known(jobs,k))&&(!v.completed||Array.isArray(v.completed)&&v.completed.every(validRun))
 case 'touch.v1':return Object.values(v).every(row=>object(row)&&Object.entries(row).every(([k,p])=>['mirror','direct'].includes(k)?typeof p==='boolean':k==='size'?number(p)&&p>=85&&p<=125:Array.isArray(p)&&p.length===2&&p.every(n=>number(n)&&n<=1)))
 case 'options.v1':return Object.entries(v).every(([k,n])=>k==='dive'?['sprint','taste','off'].includes(n):k==='fov'?Number.isInteger(n)&&n>=54&&n<=88:typeof n==='boolean'||number(n)&&n<=10||['compact','full','low','reduced','off','auto','ultra','short','soft','less','mild','clean'].includes(n))
 case 'archiv.v1.options':return known(levels,v.difficulty)&&(!v.variant||known(VARIANTS,v.variant))
 case 'archiv.v1.kit':return [v.primary,v.secondary].every(g=>g===''||retired.includes(g)||arms.includes(g)||v.version===undefined&&['compact','revolver'].includes(g))&&typeof v.quiet==='boolean'&&
   (v.version===undefined?v.side===undefined:v.version===2&&seite.includes(v.side)&&(!v.quiet||v.side==='pistol')&&
   new Set([v.primary,v.secondary,v.side].filter(Boolean)).size===1+Number(!!v.primary)+Number(!!v.secondary))
 }
 const parts=key.split('.')
 if(parts[0]!=='archiv'||parts[1]!=='v1')return false
 const [, ,type,id,d]=parts
 if(parts.length===4){
  if(type==='cover')return known(endings,id)&&!!editionRecord(id,v)
  if(!known(levels,id))return false
  if(type==='zweite')return validShift(raw,id)
  return type==='plus'&&v.plus&&v.difficulty===id&&!!restore(raw)
 }
 if(parts.length!==5||!known(levels,d))return false
 if(type==='chapter')return /^[1-6]$/.test(id)&&v.checkpoint===Number(id)&&(v.difficulty||'normal')===d&&!!restore(raw)
 if(id!=='story'&&!known(allEditions,id))return false
 if(type==='record'||type==='focusRecord')return Number.isInteger(v.stamps)&&v.stamps>=1&&v.stamps<=3&&number(v.time)&&v.time>0
 return (type==='previous'||type==='mission'&&id!=='story')&&(v.difficulty||'normal')===d&&!!restore(raw,id==='story'?null:id)
}
const pattern=/^(v2|laufbahn\.v1|werkstatt\.v1|options\.v1|touch\.v1|archiv\.v1\..+)$/
function original(storage){
 const files={}
 for(let i=0;i<storage.length;i++){
  const k=storage.key(i)
  if(k?.startsWith(base)&&pattern.test(k.slice(base.length)))files[k.slice(base.length)]=storage.getItem(k)
 }
 return files
}
export function checkBackup(text){
 if(typeof text!=='string'||text.length>maxSize)throw Error('Datei zu gross')
 const data=JSON.parse(text)
 if(data?.game!=='FEHLDRUCK'||data.version!==1||!object(data.files)||!Object.keys(data.files).length)throw Error('Unbekanntes Dateiformat')
 for(const [key,value] of Object.entries(data.files)){
  let ok=false
  try{ok=pattern.test(key)&&valid(key,value)}catch{}
  if(!ok)throw Error('Ungültiger Eintrag · '+key.slice(0,64))
 }
 // Freischaltungen aus genau dieser Datei verwenden, auch beim Wechsel auf einen neuen Browser.
 const files=data.files,werk=JSON.parse(files['werkstatt.v1']||'null')
 if(werk){
  const found=JSON.parse(files['laufbahn.v1']||'{}').found||{}
  const n=Object.keys(files).filter(k=>k.startsWith('archiv.v1.find.')).length
  for(const {variant:id} of Object.values(decodeProfiles(werk))){
   if(id&&found[id]!==true&&!(n>=variants[id]))throw Error('Gesperrte Variante · '+id)
  }
 }
 return files
}
export function snapshot(storage){
 const text=JSON.stringify({game:'FEHLDRUCK',version:1,created:new Date().toISOString(),files:original(storage)})
 checkBackup(text);return text
}
export function replaceBackup(storage,text){
 const next=checkBackup(text),before=original(storage)
 function write(files){
  for(const key of Object.keys(original(storage)))if(!Object.hasOwn(files,key))storage.removeItem(base+key)
  for(const [key,raw] of Object.entries(files)){
   storage.setItem(base+key,raw)
   if(storage.getItem(base+key)!==raw)throw Error('Schreibfehler')
  }
 }
 try{write(next)}catch(err){write(before);throw err}
}
export function backupPanel(parent){
 const box=document.createElement('div'),msg=document.createElement('p'),file=document.createElement('input')
 box.className='backup7';msg.role='status'
 function add(id,label,run){
  const b=document.createElement('button');b.id=id;b.textContent=label;b.onclick=run;box.append(b);return b
 }
 function download(){
  if(!flushBook(true))throw Error('Kein dauerhafter Speicher verfügbar')
  const a=document.createElement('a'),data=snapshot(localStorage)
  a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='FEHLDRUCK-'+new Date().toISOString().slice(0,10)+'.json'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
 }
 add('export7','Sicherung herunterladen ↓',()=>{try{download();msg.textContent='Speicherdatei erstellt'}catch(e){msg.textContent=e.message}})
 file.type='file';file.accept='.json,application/json';file.hidden=true;file.id='file7'
 add('import7','Sicherung öffnen ↑',()=>{file.value='';file.click()})
 const confirm=add('replace7','Lokale Daten ersetzen und neu laden',()=>{})
 confirm.hidden=true;confirm.className='red'
 file.onchange=async()=>{
  const f=file.files[0];confirm.hidden=true
  if(!f)return
  try{
   if(f.size>maxSize)throw Error('Datei zu gross')
   const text=await f.text(),files=checkBackup(text)
   msg.textContent=Object.keys(files).length+' geprüfte Einträge. Deine bisherigen Spielstände, Einstellungen und Rekorde werden ersetzt. Lade zur Sicherheit zuerst eine Kopie herunter.'
   confirm.hidden=false
   confirm.onclick=()=>{
    try{replaceBackup(localStorage,text);location.reload()}
    catch{msg.textContent='Der Speicher konnte nicht vollständig geschrieben werden. Bitte freien Speicher prüfen.'}
   }
  }catch(e){msg.textContent='Sicherung abgelehnt · '+e.message}
 }
 box.append(file,msg);parent.append(box)
}
