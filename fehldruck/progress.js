import {uebertrageFeld53} from './umbau53.js'
import {stand53} from './spritzer-bestand53.js'
// Getrennte Schlüssel halten Kampagne, Kapitelwiederholungen und Einsätze unabhängig.
import {applyWorkshop} from './werkstatt-profil.js'
import {gear,book,initialReserve} from './bilanz.js'
import {outcome,endings} from './story.js'
import {restore,save} from './save.js'
import {editions,spielorte} from './extras.js'
import {haupt,seite,vorschlag,grundmodelle} from './trageplan.js'
import {setConfig,config,validConfig,targetSlot} from './ausruestung.js'
import {GUNS,makeGun,applyDefault,variantFor,fitVariant} from './weapons.js'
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
// Ein Fund pro Modell über alle SWISSMAN-Läufe. Parallele Tabs können
// verschiedene Funde verbuchen, ohne eine gemeinsame Liste zu überschreiben.
const sammelbar=grundmodelle
export const waffenfunde=()=>new Set(sammelbar.filter(id=>read('fund.'+id)==='1'))
export function vermerkeFund(id){
 if(!sammelbar.includes(id)||read('fund.'+id)==='1')return null
 const gespeichert=write('fund.'+id,'1')
 return {anzahl:waffenfunde().size,gesamt:sammelbar.length,gespeichert}
}
const tier=s=>s.difficulty??'normal'
const file=(op,d)=>'mission.'+op+'.'+d
const chapter=(n,d)=>'chapter.'+n+'.'+d
const results=(op,d,used=false)=>(used?'focusRecord.':'record.')+(op||'story')+'.'+d
export const collected=()=>Object.keys(editions).filter(id=>read('find.'+id)==='1')
export function collect(op){return Object.hasOwn(editions,op)&&write('find.'+op,'1')}
export const freigegeben=id=>book.found[id]===true||collected().length>=variants[id]
export function preferred(){
 const {difficulty,variant}=record('options')
 return {difficulty:Object.hasOwn(levels,difficulty)?difficulty:'normal',variant:
  (Object.hasOwn(variants,variant)&&collected().length>=variants[variant]||Object.hasOwn(book.found,variant)&&book.found[variant])?variant:null}
}
export function prefer(difficulty,variant){
 return write('options',JSON.stringify({difficulty,variant:variant||null}))
}
export const arms=haupt
export function kit(){
 const {primary,secondary,quiet,side}=record('kit')
 const a=arms.includes(primary)?primary:'',b=arms.includes(secondary)&&a!==secondary?secondary:''
 // Ehemalige Vorgaben für kurze Waffen dürfen in neuen Partien an die Seite.
 const c=[side,primary,secondary,'pistol'].find(id=>seite.includes(id)&&id!==a&&id!==b)
 return {primary:a,secondary:b,side:c,quiet:quiet===true&&c==='pistol'}
}
export function setKit(primary,secondary,quiet,side='pistol'){
 if(!seite.includes(side)||[primary,secondary].some(id=>id&&(!arms.includes(id)||id===side))||primary&&primary===secondary)return false
 return write('kit',JSON.stringify({primary,secondary,quiet:!!quiet&&side==='pistol',side,version:2}))
}
export function outfitFor(op,choice=kit()){
 if(op==='swiss13')return spielorte[op].guns.slice()
 return vorschlag(spielorte[op].guns,choice.primary,choice.secondary,choice.side)
}
function ausgabe(s,pair,choice){
 s.startGuns=pair;s.startSide=choice.side
 s.w.slots=[choice.side,...pair].map(makeGun)
 for(const g of s.w.slots)applyDefault(s.w,g)
 if(s.op==='swiss13'){
  const g=s.w.slots[2]
  setConfig(g,{...config(g),optic:'scope'})
 }
 if(choice.quiet){
  const g=s.w.slots[0],v=variantFor(s.w,g),c={...config(g,v),muzzle:'suppressor'}
  if(validConfig(g,v,c)){setConfig(g,c);s.w.slot=0}
 }
}
export function fresh(op=null,practice=false,rules,carry=[]){
 const p=preferred(),s=newGame(practice,op,undefined,carry,p.difficulty)
 s.difficulty=p.difficulty
 s.w.load=book.load
 if(p.variant)s.w.variant=p.variant
 applyWorkshop(s.w,freigegeben)
 if(op)ausgabe(s,outfitFor(op),kit())
 else applyDefault(s.w,s.w.slots[0])
 // Die Fundwaffen der Kampagne behalten ihr örtliches Munitionsbudget.
 for(const g of Object.values(s.items))if(g&&g.id!=='dual'){
  // Das Murmeltier übernimmt beim ersten Auslegen sein Werkstattprofil.
  // Bereits geborgene Geräte behalten beim Laden ihren eigenen Zustand.
  if(s.sw&&!(g.id==='murmeltier'&&s.w.mods?.murmeltier))setConfig(g,config(g,variantFor(s.w,g)))
  else applyDefault(s.w,g)
 }
 return gear(s,s.sw?[]:rules)
}
// Immer ein frisches Exemplar aus dem Werkstattprofil. Die Startausrüstung
// und die Gegenstände des letzten Kontrollpunkts werden dabei nie angefasst.
export function schiessstand(id,probe=null,feld=null){
 const s=fresh(null,true),w=s.w
 if(!haupt.includes(id)&&!seite.includes(id))throw new RangeError('Unbekanntes Modell')
 if(probe)w.mods=structuredClone(probe)
 const platz=targetSlot(w,id),alt=w.slots[platz]
 if(alt&&alt.id!==id)w.rack[alt.id]=alt
 if(probe||alt?.id!==id)w.slots[platz]=applyDefault(w,makeGun(id))
 w.slot=platz
 if(feld)uebertrageFeld53(w.slots[platz],feld)
 w.optic=w.slots[platz].zoom
 return s
}
// Der zusätzliche Durchgang läuft in einer eigenen Spur. Weder der
// ursprüngliche Kontrollpunkt noch die Kapitelwahl werden überschrieben.
export const plusReady=()=>!!(book.totals.editions||Object.keys(levels).some(d=>best(null,d)||best(null,d,true))||
 Object.keys(endings).some(id=>clipping(id)))
export function newPlus(){
 if(!plusReady())return null
 const s=fresh(),choice=kit(),last=record('carry')
 const pair=vorschlag([last[0],last[1],'lever','pump'],choice.primary,choice.secondary,choice.side)
 s.plus=true
 s.rules=Array.from(new Set([...(s.rules||[]),'veteran']))
 ausgabe(s,pair,choice)
 for(const g of s.w.slots)g.reserve=initialReserve(s,g)
 return s
}
export function resumePlus(d=preferred().difficulty){
 const s=restore(read('plus.'+d))
 return s?.plus&&tier(s)===d?s:null
}
const previous=s=>'previous.'+(s.op||'story')+'.'+tier(s)
export function priorWatch(s){
 if(!s.remapped)return null
 const old=restore(read(previous(s)),s.op)
 return old?.armory===4&&tier(old)===tier(s)?old:null
}
export function remapWatch(original){
 if(original.armory!==4||original.practice||original.replay||original.plus)return null
 const s=structuredClone(original),defaults=newGame(false,s.op)
 for(const [key,g] of Object.entries(defaults.items))if(!Object.hasOwn(s.items,key))s.items[key]=g
 for(const e of s.enemies){
  if(e.disarmed)e.legacyDrop=true
  else if(e.hp>0){delete e.ammo;e.burstLeft=e.volley=e.wind=0;e.aim=null;e.reload=0}
 }
 if(!s.op&&s.flags.call)s.legacyVan=true
 s.armory=5;s.remapped=true
 return restore(JSON.stringify(s),s.op)
}
export function swapWatch(original){
 if(original.practice||original.replay||original.plus)return null
 const old=original.armory===4
 const next=old?remapWatch(original):priorWatch(original)
 if(!next||old&&!write(previous(original),stand53(original)))return null
 if(!checkpoint(next,{chapterStart:false})){
  checkpoint(original,{chapterStart:false})
  return null
 }
 return next
}
export function checkpoint(s,{chapterStart=true}={}){
 if(s.hof||s.practice||s.replay)return true
 const raw=stand53(s)
 if(s.plus)return !!restore(raw)&&write('plus.'+tier(s),raw)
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
 const vorher={...s.w}
 s.w.variant=preferred().variant
 applyWorkshop(s.w,freigegeben)
 if(variantFor(s.w,{id:'rifle'})==='prisma'&&!fitVariant(s.w,'prisma',s)){
  // Volle Reserve im früheren Kapitel. Die alte Ladung hat Vorrang.
  if(s.w.variant==='prisma')s.w.variant=null
  if(s.w.mods?.rifle?.variant==='prisma')delete s.w.mods.rifle.variant
 }
 // In der Kapitelwahl gilt die gewählte Variante auch für frühere Fundstücke.
 // Alle passenden Einzelteile und der Ladestand bleiben erhalten.
 for(const g of [...s.w.slots,s.w.outgoing?.gun,...Object.values(s.items),...s.enemies.flatMap(e=>[e.drop?.gun,e.sideDrop?.gun,e.rearm?.gun])]){
  if(!g)continue
  const alt=variantFor(vorher,g),neu=variantFor(s.w,g)
  const weg=alt!==neu&&['match','sturm','kurier'].includes(alt)
  setConfig(g,config(weg?{...g,muzzle:'standard'}:g,neu))
 }
 return s
}
// Das Ausgabenarchiv speichert nur die Angaben, die der Satzspiegel und der
// Nachtrag benötigen. Ein späterer Kapiteldurchgang lässt die erste Ausgabe stehen.
const traces=['list','postTed','caseClosed','crushed','bossDead','abzug','nachtrag','archiv','foto','tour']
export function clipping(id){
 if(!Object.hasOwn(endings,id))return null
 return editionRecord(id,record('cover.'+id))
}
export function editionRecord(id,{flags,stats,difficulty}){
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
export function best(op,d,used=false){
 const v=record(results(op,d,used))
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
 const extra=!!s.plus||!!s.rules?.length
 const prev=extra?null:best(s.op,tier(s),s.focusUsed),valid=!s.practice&&!s.replay
 if(valid&&!s.op&&s.mode==='ending')write('carry',JSON.stringify(s.w.slots.slice(1,3).map(q=>q?.id||'')))
 const result={time:Math.min(time,prev?.time??Infinity),stamps:Math.max(stamps,prev?.stamps??0)}
 const ok=!valid||extra||write(results(s.op,tier(s),s.focusUsed),JSON.stringify(result))
 const note=s.replay?' · Kapitelwiederholung':!ok?' · Nur Sitzung':extra?s.plus?' · Neue Ausgabe+':' · Sonderregeln':!prev||prev.time>time?' · Neue Bestzeit':''
 return levels[tier(s)]+' · '+clock(time)+' · '+stamps+'/3 Stempel'+(s.focusUsed?' · mit Fokus':'')+note+
  '\n'+[count(s.stats.kills,'Abschuss','Abschüsse'),count(s.stats.ko,'Griff','Griffe'),
   count(seen,'Entdeckung','Entdeckungen'),count(s.stats.alarms,'Alarm','Alarme'),count(s.retries||0,'Neustart','Neustarts')].join(' · ')
}
