// Getrennte Schlüssel halten Kampagne, Kapitelwiederholungen und Einsätze unabhängig.
import {restore,save} from './save.js'
import {editions} from './extras.js'
import {newGame} from './mission.js'

export const levels={easy:'Leicht',normal:'Normal',hard:'Schwer'}
export const variants={match:1,kurz:3}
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
export function fresh(op=null,practice=false){
 const s=newGame(practice,op),p=preferred()
 s.difficulty=p.difficulty
 if(p.variant)s.w.variant=p.variant
 return s
}
export function checkpoint(s){
 if(s.practice||s.replay)return true
 const raw=JSON.stringify(s)
 if(s.op){
  if(!restore(raw,s.op))return false
  return write(file(s.op,tier(s)),raw)
 }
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
export function best(op,d){
 const v=record(results(op,d))
 return Number.isInteger(v.stamps)&&v.stamps>=1&&v.stamps<=3&&Number.isFinite(v.time)&&v.time>0&&v.time<=1e9?v:null
}
export const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')+'.'+Math.floor(t*10)%10
export function score(s){
 const time=(s.elapsed??s.uiTime??s.t)+(s.penalty||0)
 const stamps=1+Number(!s.retries)+Number(!s.stats.alarms)
 const prev=best(s.op,tier(s)),valid=!s.practice&&!s.replay
 const result={time:Math.min(time,prev?.time??Infinity),stamps:Math.max(stamps,prev?.stamps??0)}
 const ok=!valid||write(results(s.op,tier(s)),JSON.stringify(result))
 const note=s.replay?' · Kapitelwiederholung':!ok?' · Nur Sitzung':!prev||prev.time>time?' · Neue Bestzeit':''
 return levels[tier(s)]+' · '+clock(time)+' · '+stamps+'/3 Stempel'+note+
  '\n'+s.stats.kills+' Abschüsse · '+s.stats.ko+' Griffe · '+s.stats.alarms+' Alarme · '+(s.retries||0)+' Neustarts'
}
