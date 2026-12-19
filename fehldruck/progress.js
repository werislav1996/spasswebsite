// Getrennte Schlüssel halten Kampagne, Kapitelwiederholungen und Einsätze unabhängig.
import {outcome,endings} from './story.js'
import {restore,save} from './save.js'
import {editions} from './extras.js'
import {makeGun} from './weapons.js'
import {newGame} from './mission.js'

export const levels={easy:'Leicht',normal:'Normal',hard:'Schwer'}
export const variants={match:1,kurz:3,sturm:4,sehne:5}
const prefix='nassfutter.fehldruck.archiv.v1.'
const cache=new Map(),localOnly=new Set()
function read(key){
 if(localOnly.has(key))return cache.get(key)
 try{return globalThis.localStorage.getItem(prefix+key)}catch{return cache.get(key)}
}
function write(key,raw){
 cache.set(key,raw)
 try{
  globalThis.localStorage.setItem(prefix+key,raw)
  if(globalThis.localStorage.getItem(prefix+key)===raw){localOnly.delete(key);return true}
 }catch{}
 localOnly.add(key);return false
}
function record(key){
 try{const r=JSON.parse(read(key));if(r&&typeof r==='object')return r}catch{}
 return {}
}
const tier=s=>s.difficulty??'normal'
const file=(op,d)=>'mission.'+op+'.'+d
const chapter=(n,d)=>'chapter.'+n+'.'+d
const results=(op,d)=>'record.'+(op||'story')+'.'+d
export const collected=()=>Object.keys(editions).filter(id=>read('find.'+id)==='1')
export function collect(op){return Object.hasOwn(editions,op)&&write('find.'+op,'1')}
export function preferred(){
 const {difficulty,variant}=record('options')
 return {difficulty:Object.hasOwn(levels,difficulty)?difficulty:'normal',variant:
  Object.hasOwn(variants,variant)&&collected().length>=variants[variant]?variant:null}
}
export function prefer(difficulty,variant){
 return write('options',JSON.stringify({difficulty,variant:variant||null}))
}
export const arms=['mp','pump','carbine','rifle','revolver','bow','double','lmg','lever','compact','paint','nail','bar']
export function kit(){
 const {primary,secondary,quiet}=record('kit')
 const a=arms.includes(primary)?primary:'',b=arms.includes(secondary)&&a!==secondary?secondary:''
 return {primary:a,secondary:b,quiet:quiet===true}
}
export const setKit=(primary,secondary,quiet)=>write('kit',JSON.stringify({primary,secondary,quiet}))
export function outfitFor(op,choice=kit()){
 const [first,second]=editions[op].guns
 const a=choice.primary||(first===choice.secondary?second:first)
 return [a,choice.secondary||(a===second?first:second)]
}
export function fresh(op=null,practice=false){
 const s=newGame(practice,op),p=preferred()
 s.difficulty=p.difficulty
 if(p.variant)s.w.variant=p.variant
 if(op){
  const choice=kit()
  if(choice.primary||choice.secondary){
   s.startGuns=outfitFor(op,choice)
   s.w.slots=[s.w.slots[0],...s.startGuns.map(makeGun)]
  }
  if(choice.quiet){
   s.w.slot=0;s.w.slots[0].alt=s.w.slots[0].silencer=true
  }
 }
 return s
}
export function checkpoint(s,{chapterStart=true}={}){
 if(s.practice||s.replay)return true
 const raw=JSON.stringify(s)
 if(s.op){
  if(!restore(raw,s.op))return false
  return write(file(s.op,tier(s)),raw)
 }
 // Antworten und erneute Versuche gehören nur in den laufenden Spielstand.
 // Die Kapitelwahl soll weiterhin vor der ersten Antwort einsetzen.
 if(!chapterStart)return save(s)
 if(!restore(raw))return false
 const ok=save(s)
 return write(chapter(s.checkpoint,tier(s)),raw)&&ok
}
export function resumeMission(op,d){
 const s=restore(read(file(op,d)),op)
 return s&&tier(s)===d&&!s.replay?s:null
}
export function resumeChapter(n,d){
 const s=restore(read(chapter(n,d)))
 if(!s||s.checkpoint!==n||tier(s)!==d)return null
 s.replay=true
 s.w.variant=preferred().variant
 return s
}
// Das Ausgabenarchiv speichert nur die Angaben, die der Satzspiegel und der
// Nachtrag benötigen. Ein späterer Kapiteldurchgang lässt die erste Ausgabe stehen.
const traces=['list','postTed','caseClosed','crushed','bossDead','abzug','nachtrag','archiv','foto','tour']
export function clipping(id){
 if(!Object.hasOwn(endings,id))return null
 return editionRecord(id,record('cover.'+id))
}
function editionRecord(id,{flags,stats,difficulty}){
 if(!flags||!stats||typeof difficulty!=='string'||!Object.hasOwn(levels,difficulty)||!traces.every(k=>typeof flags[k]==='boolean')||
    flags.caseClosed&&(!flags.abzug||!flags.nachtrag||!flags.archiv)||
    outcome({flags})!==id||!flags.bossDead||flags.tour&&!flags.list&&!flags.postTed)return null
 if(!Array.isArray(stats.seconds)||stats.seconds.length!==5||!stats.seconds.every(n=>Number.isFinite(n)&&n>=0&&n<=1e9)||
    !['kills','ko','alarms','shots'].every(k=>Number.isInteger(stats[k])&&stats[k]>=0&&stats[k]<=1e9))return null
 return {flags,stats,difficulty}
}
export function fileEdition(s){
 if(s.op||s.practice||s.mode!=='ending'||!s.flags.started||!s.flags.bossDead)return false
 const id=outcome(s),key='cover.'+id
 const flags=Object.fromEntries(traces.map(k=>[k,!!s.flags[k]]))
 const issue=editionRecord(id,{flags,stats:s.stats,difficulty:tier(s)})
 if(!issue)return false
 if(clipping(id))return !localOnly.has(key)||write(key,cache.get(key))
 return write(key,JSON.stringify(issue))
}
export function best(op,d){
 const v=record(results(op,d))
 return Number.isInteger(v.stamps)&&v.stamps>=1&&v.stamps<=3&&Number.isFinite(v.time)&&v.time>0&&v.time<=1e9?v:null
}
export const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')+'.'+Math.floor(t*10)%10
export const limits=Object.freeze({kills:8,seen:8})
export function discretion(s){
 const {alarms,kills,detections=0}=s.stats
 const pass=!alarms&&detections<=limits.seen&&kills<=limits.kills
 const status=(pass?'Diskretion möglich':'Diskretion verfehlt')+' · '+(alarms?'Funkalarm':'Kein Funkalarm')+' · Entdeckt '+detections+'/'+limits.seen+' · Abschüsse '+kills+'/'+limits.kills
 return {pass,status}
}
export function score(s){
 const time=(s.elapsed??s.uiTime??s.t)+(s.penalty||0)
 const seen=s.stats.detections||0
 const count=(n,one,many)=>n+' '+(n===1?one:many)
 const covert=discretion(s).pass
 const stamps=1+Number(!s.retries)+Number(covert)
 const prev=best(s.op,tier(s)),valid=!s.practice&&!s.replay
 const result={time:Math.min(time,prev?.time??Infinity),stamps:Math.max(stamps,prev?.stamps??0)}
 const ok=!valid||write(results(s.op,tier(s)),JSON.stringify(result))
 const note=s.replay?' · Kapitelwiederholung':!ok?' · Nur Sitzung':!prev||prev.time>time?' · Neue Bestzeit':''
 return levels[tier(s)]+' · '+clock(time)+' · '+stamps+'/3 Stempel'+note+
  '\n'+[count(s.stats.kills,'Abschuss','Abschüsse'),count(s.stats.ko,'Griff','Griffe'),
   count(seen,'Entdeckung','Entdeckungen'),count(s.stats.alarms,'Alarm','Alarme'),count(s.retries||0,'Neustart','Neustarts')].join(' · ')
}
