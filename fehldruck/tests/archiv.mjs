// Archiv und v2 nebeneinander. Die Probe ersetzt ausschliesslich den
// Speicher dieses Node-Prozesses und schreibt keine Browserprofile.
import assert from 'node:assert/strict'
import {limits,discretion,arms,setKit,outfitFor,fresh,checkpoint,resumeChapter,resumeMission,preferred,prefer,collect,collected,best,score,clock,levels} from '../progress.js'
import {newGame,step,focus} from '../mission.js'
import {editions} from '../extras.js'
import {load,restore,save} from '../save.js'
import {point,path,dist,move,eyes,face,stand} from '../space.js'
import {GUNS,VARIANTS,weaponSpec} from '../weapons.js'

const memory=new Map(),api={
 getItem:key=>memory.get(key)??null,
 setItem:(key,value)=>memory.set(key,value)
}
const install=store=>Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store})
install(api)
const prefix='nassfutter.fehldruck.archiv.v1.',v2='nassfutter.fehldruck.v2',dt=1/120
const difficulties=Object.keys(levels),ops=Object.keys(editions)
assert.deepEqual(difficulties,['easy','normal','hard'])
assert.equal(ops.length,5)
assert.deepEqual(preferred(),{difficulty:'normal',variant:null})
assert.deepEqual(collected(),[])
assert(!collect('unbekannt'))
assert.equal(resumeChapter(2,'normal'),null)
assert.equal(resumeMission('tower','normal'),null)

// Eine klassische v2-Sicherung enthält weder Schwierigkeitsgrad noch Variante.
const legacy=newGame()
delete legacy.difficulty;delete legacy.w.variant
legacy.p.hp=76
memory.set(v2,JSON.stringify(legacy))
assert.equal(load().p.hp,76)
assert.equal(restore(memory.get(v2),'tower'),null)
for(const [d,difficulty] of difficulties.entries()){
 assert(prefer(difficulty,null))
 for(const [i,op] of ops.entries()){
  const s=fresh(op)
  assert.equal(s.difficulty,difficulty)
  s.p.hp=90-10*d-i
  assert(checkpoint(s),op+' '+difficulty)
  assert.equal(save(s),false)
  assert.equal(load().p.hp,76)
 }
}
for(const [d,difficulty] of difficulties.entries())for(const [i,op] of ops.entries()){
 const state=resumeMission(op,difficulty)
 assert.equal(state.op,op)
 assert.equal(state.difficulty,difficulty)
 assert.equal(state.p.hp,90-10*d-i)
}

// Die Kapitelwahl springt zurück, ohne den laufenden Durchgang oder
// Bestzeiten zu überschreiben. Jede Stufe hat ihre eigene Kapitelkopie.
for(const [i,d] of difficulties.entries()){
 prefer(d,null)
 const s=fresh()
 s.p.hp=91-i
 assert(checkpoint(s));assert(!resumeChapter(2,d))
 Object.assign(s,{stage:2,checkpoint:2,t:9,entryAt:8,vanAt:2})
 Object.assign(s.flags,{call:true,shot:true,card:true,entry:true})
 s.p.hp=78-i
 assert(checkpoint(s))
 assert.equal(load().checkpoint,2)
}
const stored=memory.get(v2)
for(const [i,d] of difficulties.entries()){
 const earlier=resumeChapter(1,d)
 assert(earlier.replay);assert.equal(earlier.p.hp,91-i)
 assert.equal(resumeChapter(2,d).p.hp,78-i)
 earlier.p.hp=10;earlier.t=34
 assert(checkpoint(earlier));assert.match(score(earlier),/Kapitelwiederholung/)
 assert.equal(resumeChapter(1,d).p.hp,91-i)
 assert.equal(memory.get(v2),stored)
 assert.equal(best(null,d),null)
}
const practice=fresh(null,true)
practice.t=13
checkpoint(practice);score(practice)
assert.equal(memory.get(v2),stored);assert.equal(best(null,'hard'),null)

// Lesepausen und Fehlversuche zählen, der Abspann läuft ausserhalb
// der Zeitnahme. Schnellster Lauf und höchste Stempelzahl bleiben erhalten.
assert.equal(clock(69.98),'1:09.9')
for(const [i,op] of [null,...ops].entries())for(const [j,d] of difficulties.entries()){
 prefer(d,null)
 const s=fresh(op),time=70+11*i+j
 Object.assign(s,{t:40,uiTime:time+13,elapsed:time,penalty:3.5,retries:1})
 s.stats.alarms=2
 assert.match(score(s),/1\/3 Stempel.*Neue Bestzeit/)
 assert.deepEqual(best(op,d),{time:time+3.5,stamps:1})
 s.elapsed+=22;s.stats.alarms=0
 assert.match(score(s),/2\/3 Stempel/)
 s.retries=0;s.penalty=0
 assert.match(score(s),/3\/3 Stempel/)
 assert.deepEqual(best(op,d),{time:time+3.5,stamps:3})
 delete s.elapsed;s.uiTime=time-1
 assert.match(score(s),/Neue Bestzeit/)
}
for(const [i,op] of [null,...ops].entries())for(const [j,d] of difficulties.entries()){
 assert.deepEqual(best(op,d),{time:69+11*i+j,stamps:3})
}

// Von jedem echten Startplatz aus bis hinter die Seitenwand gehen.
// Wegsuche und kleine Kollisionsschritte prüfen die Geometrie getrennt
// vom Feuergefecht. Der letzte Griff läuft über die reguläre F-Aktion.
prefer('normal','match')
assert(!preferred().variant);assert.equal(weaponSpec(fresh().w),GUNS.pistol)
const lengths=[]
for(const [i,op] of ops.entries()){
 const s=fresh(op),p=s.p,q=point(editions[op].secret),at={...q,y:0}
 assert(stand(s,at.x,at.y,at.z))
 const route=path(s,p,at,30000)
 assert(route.length&&dist(route.at(-1),q)<.76,op+' ohne Weg zum Sonderdruck')
 lengths.push(route.length)
 for(const next of route){
  const n=Math.ceil(dist(p,next)/.09),dx=(next.x-p.x)/n,dz=(next.z-p.z)/n
  for(let k=0;k<n;k++)move(s,p,dx,dz,.32)
  assert(dist(p,next)<.012,op+' · Kollision im Seitenzugang')
  if(dist(p,q)<1.1)break
 }
 p.yaw=face(p,q);p.pitch=Math.atan2(q.y-eyes(p).y,dist(p,q))
 assert.equal(focus(s)?.key,'secret')
 let count=0
 step(s,{use:true},dt,e=>{if(e.type==='collect'){count++;assert(collect(s.op))}})
 assert.equal(count,1);assert(s.flags.secret)
 assert.notEqual(focus(s)?.key,'secret')
 assert(checkpoint(s));assert(resumeMission(op,'normal').flags.secret)
 assert(collect(op));assert.equal(collected().length,i+1)
 const last=preferred().variant
 for(const [name,n] of [['sturm',4],['sehne',5]]){
  prefer('normal',name)
  assert.equal(preferred().variant,i+1>=n?name:null)
 }
 prefer('normal',last||'kurz')
 if(i===0){
  assert.equal(preferred().variant,'match')
  assert.equal(weaponSpec(fresh().w),VARIANTS.match)
  prefer('normal','kurz')
 }
 if(i<2)assert.equal(preferred().variant,null)
 else assert.equal(preferred().variant,'kurz')
}
assert.equal(resumeChapter(1,'normal').w.variant,'kurz')
assert.equal(memory.get(v2),stored)

// Alle erlaubten Startpaare, auch eine einzelne Abweichung vom Vorschlag.
for(const op of ops)for(const a of ['',...arms])for(const b of ['',...arms]){
 if(a===b&&a)continue
 setKit(a,b,true)
 const x=fresh(op),ids=x.w.slots.map(q=>q.id)
 assert.deepEqual(ids,['pistol',...outfitFor(op)])
 assert.equal(new Set(ids).size,3)
 if(a)assert.equal(ids[1],a)
 if(b)assert.equal(ids[2],b)
 assert.equal(x.w.slot,0);assert(x.w.slots[0].alt&&x.w.slots[0].silencer)
 assert.deepEqual(restore(JSON.stringify(x),op)?.w.slots.map(q=>q.id),ids)
}
setKit('bow','bow',false)
assert.equal(new Set(outfitFor('port')).size,2)
setKit('','',false)
for(const [kills,detections,alarms,total] of [[limits.kills,limits.seen,0,3],[limits.kills+1,0,0,2],[0,limits.seen+1,0,2],[0,0,1,2],[27,0,0,2]]){
 const s=fresh('tower')
 Object.assign(s.stats,{kills,detections,alarms})
 s.elapsed=240
 assert.equal(discretion(s).pass,total===3)
 assert(score(s).includes(total+'/3 Stempel'))
}
// Beschädigte oder vertauschte Schlüssel dürfen keinen fremden Stand
// freigeben. Andere Stufen und der klassische Kampagnenstand bleiben intakt.
const rawKey=prefix+'mission.tower.easy',valid=memory.get(rawKey)
for(const raw of ['{','null','[]','x'.repeat(260001),memory.get(v2),memory.get(prefix+'mission.port.easy'),
 memory.get(prefix+'mission.tower.hard')]){
 memory.set(rawKey,raw);assert.equal(resumeMission('tower','easy'),null)
}
for(const corrupt of [
 s=>s.enemies[0].drop={x:0,y:1,z:0,gun:s.w.slots[1]},
 s=>s.w.variant='falsch',s=>s.difficulty='falsch',s=>s.stage=3,s=>s.flags.lift=true,
 s=>s.damage['fremde-lampe']={level:1,at:0,from:1},
 s=>s.replay=true,s=>s.penalty=-1,s=>s.retries=1.5
]){
 const bad=JSON.parse(valid);corrupt(bad);memory.set(rawKey,JSON.stringify(bad))
 assert.equal(resumeMission('tower','easy'),null,corrupt.toString())
}
memory.set(rawKey,valid)
assert.equal(resumeMission('tower','easy').p.hp,90)
assert.equal(resumeMission('tower','hard').p.hp,70)
assert.equal(memory.get(v2),stored)
for(const raw of ['{','[]','null','{"time":0,"stamps":3}','{"time":87,"stamps":4}']){
 memory.set(prefix+'record.port.easy',raw);assert.equal(best('port','easy'),null)
}
memory.set(prefix+'options','{"difficulty":"constructor","variant":"toString"}')
assert.deepEqual(preferred(),{difficulty:'normal',variant:null})

// Schreibfehler und stumm verworfene Schreibvorgänge. Derselbe Prozess kann
// aus dem Arbeitsspeicher fortsetzen, ohne alte persistente Daten anzutasten.
for(const blocked of [
 {getItem(){throw Error('gesperrt')},setItem(){throw Error('gesperrt')}},
 {getItem:api.getItem,setItem(){}}
]){
 install(blocked)
 assert(!prefer('easy',null));assert.equal(preferred().difficulty,'easy')
 const side=fresh('tower');side.p.hp=57
 assert(!checkpoint(side));assert.equal(resumeMission('tower','easy').p.hp,57)
 assert.equal(memory.get(rawKey),valid)
 const main=fresh();main.p.hp=64
 assert(!checkpoint(main));assert.equal(load().p.hp,64)
 assert.equal(resumeChapter(1,'easy').p.hp,64)
 assert.equal(memory.get(v2),stored)
 side.elapsed=19.5
 assert.match(score(side),/Nur Sitzung/)
 assert.equal(best('tower','easy').time,19.5)
}
install(api)
assert(prefer('normal',null));assert(checkpoint(fresh()))
assert.equal(load().p.hp,100)
console.log('Archiv, alte v2, drei Stufen, Kapitel, Rekorde, Freischaltungen und Speicherfehler bestanden. Wege zu den fünf Sonderdrucken:',lengths)
