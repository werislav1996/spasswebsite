// Kleine, reproduzierbare Zustände knapp vor den drei Gesprächen.
// Die langen Wege zwischen den Tischen spielt tests/route.mjs mit --edition.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {spots} from '../layout.js'
import {desks,endings,offered,outcome,postscript,suggestion} from '../story.js'
import {load,restore,save} from '../save.js'
import {fresh,checkpoint,resumeChapter,fileEdition,clipping,best,score} from '../progress.js'
import {dist,eyes,face,point,stand} from '../space.js'

const memory=new Map(),store={
 getItem:key=>memory.get(key)??null,
 setItem:(key,value)=>memory.set(key,value)
}
const install=api=>Object.defineProperty(globalThis,'localStorage',{configurable:true,value:api})
install(store)
const dt=1/120,key='nassfutter.fehldruck.v2',prefix='nassfutter.fehldruck.archiv.v1.'
const parse=s=>restore(JSON.stringify(s),s.op??null)
const settings={
 list:[1,8.74,0,54.94],
 byline:[3,86.23,5,24.09],
 dispatch:[6,54.93,0,56.43]
}
function before(k){
 const s=fresh(),f=s.flags
 Object.assign(s,{stage:Math.min(k,5),checkpoint:k,t:k*20,vanAt:2})
 Object.assign(f,{intro:true,shot:true,debt:true,call:true,brake:true})
 if(k>=2){Object.assign(f,{card:true,entry:true});s.entryAt=23}
 if(k>=3){f.proof=true;s.proofAt=51;s.mask=1}
 if(k>=4){f.plate=true;s.plateAt=63}
 if(k>=5){
  Object.assign(f,{side:true,jam:true,stopped:true,swap:true})
  Object.assign(s,{sideAt:74,stopAt:82,bossAt:86})
 }
 if(k===6){
  s.victoryAt=106
  Object.assign(f,{bossDead:true,crushed:false})
  Object.assign(s.enemies.at(-1),{hp:0,state:'dead'})
 }
 return s
}
function mark(s,flag,enabled=true){
 s.flags[flag+'Decided']=true;s.flags[flag]=enabled
 if(enabled)s[flag+'At']=({list:14,foto:57,tour:112})[flag]
 return s
}
function ted(s){
 Object.assign(s.flags,{calledTed:true,tedSent:true,ted:true,postTed:true})
 return Object.assign(s,{tedAt:65,grateAt:67})
}
function nearDesk(id){
 const [k,x,y,z]=settings[id],s=before(k),target=point(desks[id].pos)
 if(id==='dispatch')mark(s,'list')
 const p=Object.assign(s.p,{x,y,z})
 p.yaw=face(p,target);p.pitch=Math.atan2(target.y-eyes(p).y,dist(p,target))
 assert(stand(s,x,y,z),id+' Standplatz')
 assert.equal(focus(s)?.key,id)
 assert(parse(s),id+' vor dem Gespräch')
 return s
}
function command(s,input){
 const events=[]
 step(s,input,dt,e=>events.push(e))
 return events
}
// Allein der Registerauszug enthält die Kostenstelle. Sonstige Fundstücke
// haben auf den Zugang zur Wartungstür keinen Einfluss.
for(const gelesen of [false,true]){
 const s=before(3),q=point(spots.plate),p=Object.assign(s.p,{x:88.8,y:5,z:27.55})
 s.flags.archiv=gelesen
 p.yaw=face(p,q);p.pitch=Math.atan2(q.y-eyes(p).y,dist(p,q))
 assert.equal(focus(s)?.key,'plate')
 command(s,{use:true})
 assert(s.flags.plate&&!s.flags.caseClosed)
 assert.equal(!!s.flags.service,gelesen)
 assert(parse(s))
}
function open(s,id){
 assert(offered(s,id))
 const events=command(s,{use:true})
 assert.equal(s.mode,'table');assert.equal(s.conversation,id);assert.equal(s.reply,0)
 assert(events.some(e=>e.type==='say'&&e.interrupt&&e.key===desks[id].prefix+'Ask'))
}
for(const [id,{flag,prefix:cue}] of Object.entries(desks))for(const choice of [0,1]){
 const s=nearDesk(id)
 assert(checkpoint(s))
 const initial=memory.get(key),chapter=memory.get(prefix+'chapter.'+s.checkpoint+'.normal')
 open(s,id)
 assert(!save(s));assert.equal(memory.get(key),initial)
 const freeze=structuredClone(s)
 for(let n=0;n<240;n++)step(s,{hold:true,fire:true,drag:1,x:1,grenade:true,choose:2},dt)
 assert(Math.abs(s.uiTime-freeze.uiTime-2)<1e-8)
 assert.deepEqual({...s,uiTime:freeze.uiTime},freeze)
 command(s,{row:-1});assert.equal(s.reply,1)
 s.mode='paused'
 const paused=structuredClone(s)
 for(let n=0;n<30;n++)step(s,{choose:0,cancel:true,use:true},dt)
 assert.deepEqual(s,paused)
 s.mode='table'
 const cancel=command(s,{cancel:true,use:true,choose:0})
 assert(cancel.some(e=>e.type==='speechEnd'));assert(!cancel.some(e=>e.type==='storySave'))
 assert.equal(s.mode,'play');assert(!('reply' in s));assert(!('conversation' in s))
 assert(!Object.hasOwn(s.flags,flag));assert(!Object.hasOwn(s.flags,flag+'Decided'))
 assert.equal(memory.get(key),initial)
 open(s,id)
 const t=s.t
 if(choice)command(s,{row:1})
 const reply=command(s,choice?{use:true}:{choose:0})
 assert.equal(s.t,t);assert.equal(s.mode,'play')
 assert.equal(reply.filter(e=>e.type==='storySave').length,1)
 assert(reply.some(e=>e.type==='say'&&e.interrupt&&e.key===cue+(choice?'No':'Yes')))
 assert.equal(s.flags[flag+'Decided'],true);assert.equal(s.flags[flag],!choice)
 assert.equal(s[flag+'At'],choice?undefined:t)
 assert(!offered(s,id));assert.notEqual(focus(s)?.key,id)
 // main.js hält nach einer Antwort die Kapitelkopie vor der Wahl für spätere Versuche frei.
 assert(checkpoint(s,{chapterStart:false}))
 assert.equal(memory.get(prefix+'chapter.'+s.checkpoint+'.normal'),chapter)
 s.retries=1
 assert(checkpoint(s,{chapterStart:false}))
 assert.equal(load().retries,1)
 assert.equal(memory.get(prefix+'chapter.'+s.checkpoint+'.normal'),chapter)
 assert(offered(resumeChapter(s.checkpoint,'normal'),id))
 const copy=load()
 assert.equal(copy.t,t);assert.equal(copy.uiTime,s.uiTime)
 assert.deepEqual(copy.flags,s.flags);assert.equal(copy[flag+'At'],s[flag+'At'])
 assert(!offered(copy,id))
 if(id==='dispatch'&&choice)assert.doesNotMatch(suggestion(copy),/abstempeln/)
}
console.log('Drei Gespräche am Bedienpunkt, sechs Antworten, Abbruch, Zeitstillstand und Kapitelkopien bestanden.')

// Ältere v2-Stände kennen weder die Wahlmarken noch die rote Kopie.
memory.set(key,JSON.stringify(newGame()))
assert.equal(load().checkpoint,1)
for(let k=1;k<=6;k++){
 const s=before(k)
 delete s.difficulty
 if(k>=4){
  Object.assign(s.flags,{calledTed:true,ted:true})
  Object.assign(s,{tedAt:65,grateAt:67})
 }
 const copy=parse(s)
 assert(copy,'Alter Spielstand bei Kontrollpunkt '+k)
 assert.deepEqual(copy.flags,s.flags)
 assert.equal(outcome(copy),'original');assert(!offered(copy,'dispatch'))
}
for(const id of Object.keys(desks)){
 const s=nearDesk(id)
 for(const mode of [{practice:true},{op:'tower'}]){
  assert(!offered({...s,...mode},id));assert.equal(suggestion({...s,...mode}),'')
 }
}
const yard=before(1),lab=before(3),press=before(6)
yard.flags.call=false;assert(!offered(yard,'list'));assert(!offered(before(2),'list'))
lab.t=lab.proofAt+1.04;assert(!offered(lab,'byline'))
lab.t+=.02;assert(offered(lab,'byline'));assert(!offered(before(4),'byline'))
assert(!offered(press,'dispatch'));assert(!offered(mark(before(5),'list'),'dispatch'))
ted(press);assert(offered(press,'dispatch'))
press.flags.started=true;assert(!offered(press,'dispatch'))

// Ein normaler Durchgang durch die Seitentür bringt keine Kopie. Ein echter
// Auftrag an Ted liefert erst nach dem Sprung die Ersatzliste.
for(const [sent,list,line] of [[false,false,'tedRoute'],[true,false,'tedCopy'],[true,true,'tedBoth']]){
 const s=before(4)
 if(list)mark(s,'list')
 s.flags.calledTed=true;s.tedAt=s.t-1.88
 if(sent)s.flags.tedSent=true
 assert(parse(s));command(s,{})
 assert(!s.flags.ted&&!s.flags.postTed)
 const events=command(s,{})
 assert(events.some(e=>e.key===line&&e.type==='say'))
 assert(s.flags.ted);assert.equal(!!s.flags.postTed,sent)
 assert(parse(s));assert(!command(s,{}).some(e=>e.key===line))
}
const choices=[undefined,false,true]
let paths=0
for(const hasTed of [false,true])for(const list of choices)for(const foto of choices)for(const tour of choices){
 if(!list&&!hasTed&&tour!==undefined)continue
 const s=before(6)
 if(hasTed)ted(s)
 for(const [k,v] of Object.entries({list,foto,tour}))if(v!==undefined)mark(s,k,v)
 const copy=parse(s)
 assert(copy)
 assert.deepEqual(copy.flags,s.flags)
 for(const flag of ['list','foto','tour'])assert.equal(copy[flag+'At'],s[flag+'At'])
 assert.equal(outcome(copy),tour?(foto?'bund':'tour'):(foto?'foto':'original'))
 assert.equal(offered(copy,'dispatch'),!!(list||hasTed)&&tour===undefined)
 assert.equal(/Teds|Pfotenabdruck/.test(postscript(copy)),hasTed)
 paths++
}
assert.equal(paths,42)
console.log('Sechs alte v2-Kapitel, Teds Einsatz und alle '+paths+' gültigen Kombinationen bestanden.')

let failures=0
function reject(label,valid,mutate){
 const s=structuredClone(valid),initial=memory.get(key)
 assert(parse(s),'Ungültiger Ausgangszustand für '+label)
 mutate(s)
 assert(!parse(s),'Unerlaubter Spielstand akzeptiert · '+label)
 if(!s.op){assert(!save(s),label);assert.equal(memory.get(key),initial)}
 failures++
}
const all=mark(mark(mark(before(6),'list'),'foto'),'tour')
for(const flag of ['list','foto','tour']){
 const at=flag+'At',decided=flag+'Decided'
 for(const t of [-1,all.t+1,'1',null,undefined])reject(at+' = '+t,all,s=>s[at]=t)
 reject(flag+' ohne Entscheidung',all,s=>delete s.flags[decided])
 reject(flag+' fehlt',all,s=>delete s.flags[flag])
 reject(flag+' numerisch',all,s=>s.flags[flag]=1)
 reject(at+' trotz Ablehnung',all,s=>s.flags[flag]=false)
 reject(at+' ohne Wahl',before(6),s=>s[at]=s.t)
}
reject('Liste ohne Anruf',mark(before(1),'list'),s=>s.flags.call=false)
reject('Liste vor Anruf',all,s=>s.listAt=s.vanAt-.1)
reject('Liste nach Eintritt',all,s=>s.listAt=s.entryAt+.1)
reject('Foto im Hof',before(1),s=>{mark(s,'foto');s.flags.proof=true;s.mask=1;s.proofAt=10;s.fotoAt=15})
reject('Foto ohne Beleg',mark(before(3),'foto'),s=>delete s.flags.proof)
reject('Foto trotz Maske',mark(before(3),'foto'),s=>s.mask=.9)
reject('Foto vor Ende der Prüfung',all,s=>s.fotoAt=s.proofAt+1.04)
reject('Foto nach Platte',all,s=>s.fotoAt=s.plateAt+.1)
reject('Stempel ohne Liste oder Kopie',before(6),s=>mark(s,'tour'))
reject('Versand vor Sieg',mark(before(5),'list'),s=>mark(s,'tour',false))
reject('Stempel vor Sieg',all,s=>s.tourAt=s.victoryAt-.1)
for(const flag of ['ted','tedSent','calledTed'])reject('Kopie ohne '+flag,ted(before(6)),s=>delete s.flags[flag])
reject('Kopie zu früh',ted(before(6)),s=>s.tedAt=s.t-1.88)
const boundary=structuredClone(all),jump=ted(before(4))
Object.assign(boundary,{listAt:boundary.vanAt,fotoAt:boundary.proofAt+1.05,tourAt:boundary.victoryAt})
jump.t=jump.grateAt=jump.tedAt+1.89
assert(parse(boundary)&&parse(jump),'Exakte Zeitgrenzen')
for(const state of [before(1),fresh('tower')]){
 reject('Gespräch im Spielmodus',state,s=>s.conversation='list')
 reject('Zurückgelassene Auswahl',state,s=>s.reply=0)
}
const closed=before(6)
Object.assign(closed.flags,{caseClosed:true,abzug:true,nachtrag:true,archiv:true,crushed:true})
assert.match(postscript(closed),/drei Belege.*Altpapier/)
for(const clue of ['abzug','nachtrag','archiv'])reject('Abschluss ohne '+clue,closed,s=>delete s.flags[clue])
reject('Kampagnenwahl im Einsatz',fresh('tower'),s=>mark(s,'list',false))
console.log(failures+' ungültige Spielstände abgewiesen, bestehende Sicherung unverändert.')

// Ein Druck am Schalter und die Abholung am Kiosk nutzen die echte Bedienlogik.
// Zwischen den Orten überspringt die Probe den Rückweg.
function useAt(s,id,x,z){
 const target=point(spots[id]),p=Object.assign(s.p,{x,y:0,z})
 p.yaw=face(p,target);p.pitch=Math.atan2(target.y-eyes(p).y,dist(p,target))
 assert.equal(focus(s)?.key,id)
 return command(s,{use:true})
}
function finish(s,id){
 assert.equal(outcome(s),id)
 const run=useAt(s,'start',50.5,58.95)
 assert(run.some(e=>e.type==='say'&&e.interrupt&&e.key===endings[id].run))
 s.t+=24
 const events=useAt(s,'newspaper',17.5,73.9)
 assert(events.some(e=>e.type==='ending'));assert.equal(s.mode,'ending')
 const after=[]
 for(let i=0;i<840;i++)step(s,{},dt,e=>after.push(e))
 assert.deepEqual(after.filter(e=>e.type==='say').map(e=>e.key),[endings[id].last])
 return s
}
const cover=id=>prefix+'cover.'+id
// Kapitel und Bestzeiten trennen die Stufen. Ein Erstdruck behält seine Stufe.
for(const [difficulty,foto] of [['easy',false],['hard',true]]){
 const s=mark(mark(before(6),'list'),'foto',foto)
 s.difficulty=difficulty;s.elapsed=foto?240:120
 assert(checkpoint(s));score(s)
}
const launch=nearDesk('dispatch')
assert(checkpoint(launch));assert(!fileEdition(launch))
const first=finish(launch,'original')
for(const change of [{practice:true},{op:'tower'},{mode:'play'},{difficulty:['normal']},
 {flags:{...first.flags,started:false}},{flags:{...first.flags,bossDead:false}},
 {flags:{...first.flags,caseClosed:true}},{flags:{...first.flags,list:false,tour:true}},
 {stats:{...first.stats,shots:-3}}]){
 assert(!fileEdition({...first,...change}));assert(!clipping('original'))
}
assert(fileEdition(first))
score(first)
const archive=clipping('original'),record=best(null,'normal'),snapshot=new Map(memory)
assert(record);assert.equal(record.time,first.elapsed)
assert.deepEqual(Object.keys(archive).sort(),['difficulty','flags','stats'])
assert.deepEqual(archive.stats,first.stats)
assert.deepEqual(postscript(archive),postscript(first))
archive.flags.foto=true;archive.stats.seconds[0]=500
assert(!clipping('original').flags.foto);assert.equal(clipping('original').stats.seconds[0],0)
for(const id of ['original','tour']){
 const replay=resumeChapter(6,'normal')
 assert(replay.replay);assert(offered(replay,'dispatch'))
 open(replay,'dispatch')
 command(replay,{choose:id==='original'?1:0})
 replay.stats.shots=17
 assert(checkpoint(replay));assert.deepEqual(memory,snapshot)
 finish(replay,id)
 replay.elapsed=1
 assert.match(score(replay),/Kapitelwiederholung/)
 assert.deepEqual(best(null,'normal'),record);assert.deepEqual(memory,snapshot)
 assert(fileEdition(replay))
 if(id==='original')assert.deepEqual(memory,snapshot)
}
assert.equal(clipping('tour').stats.shots,17);assert.equal(clipping('original').stats.shots,0)
for(const [difficulty,foto] of [['easy',false],['hard',true]]){
 const s=resumeChapter(6,difficulty)
 assert(s.replay);assert.equal(s.flags.foto,foto)
 assert.equal(best(null,difficulty).time,foto?240:120)
}
assert(fileEdition({...first,difficulty:'hard'}));assert.equal(clipping('original').difficulty,'normal')
snapshot.set(cover('tour'),memory.get(cover('tour')))
assert.deepEqual(memory,snapshot)
assert(offered(load(),'dispatch'));assert(offered(resumeChapter(6,'normal'),'dispatch'))
console.log('Kapitelwiederholungen erschliessen neue Ausgaben und bewahren Erstdruck, Kampagne, Kapitel und Bestzeit.')

let invalid=0
for(const bad of [
 v=>v.difficulty=['normal'],v=>v.difficulty='expert',v=>delete v.flags,v=>delete v.stats,
 v=>delete v.flags.list,v=>v.flags.caseClosed=true,v=>v.flags.bossDead=false,
 v=>v.flags.foto=true,v=>v.flags.crushed=1,v=>v.flags.list=false,
 v=>v.stats.seconds.pop(),v=>v.stats.seconds[0]=-1,v=>v.stats.seconds[1]='10',
 v=>v.stats.kills=.5,v=>v.stats.alarms=-1,v=>v.stats.shots=1e10
]){
 const q=JSON.parse(snapshot.get(cover('tour')))
 bad(q);memory.set(cover('tour'),JSON.stringify(q))
 assert(!clipping('tour'),'Ungültiger Ausschnitt · '+String(bad))
 invalid++
}
memory.set(cover('tour'),'{')
assert(!clipping('tour'));assert(!clipping('constructor'));assert(!clipping('unbekannt'))
memory.set(cover('tour'),snapshot.get(cover('tour')))
assert(clipping('tour'))
console.log(invalid+' manipulierte Archivdaten, unlesbares JSON und fremde Schlüssel abgewiesen.')

// Zwei Speicherfehler wie in privaten Browserfenstern und bei Speichermangel.
// Bereits gespeicherte Ausgaben und Kapitel müssen auf dem Gerät erhalten bleiben.
function blocked(){throw new Error('Speicher gesperrt')}
for(const [id,api] of [['foto',{getItem:blocked,setItem:blocked}],['bund',{getItem:store.getItem,setItem(){}}]]){
 const s=mark(before(6),'foto')
 if(id==='bund'){ted(s);mark(s,'tour')}
 install(api)
 assert(!checkpoint(s));assert.deepEqual(load().flags,s.flags)
 assert.deepEqual(resumeChapter(6,'normal').flags,s.flags)
 finish(s,id)
 assert(!fileEdition(s))
 const pending=clipping(id)
 assert.equal(outcome(pending),id)
 const later={...s,difficulty:'hard',stats:{...s.stats,shots:73}}
 assert(!fileEdition(later));assert.deepEqual(clipping(id),pending)
 install(store)
 assert.deepEqual(memory,snapshot);assert(!memory.has(cover(id)))
 assert.equal(load().flags.foto,true)
 assert.equal(outcome(clipping(id)),id)
 assert.equal(outcome(clipping('original')),'original')
 // Erst die spätere Auflage kann auf die Platte schreiben. Der erste Satz bleibt erhalten.
 assert(fileEdition(later));assert.deepEqual(clipping(id),pending)
 assert.deepEqual(JSON.parse(memory.get(cover(id))),pending)
 snapshot.set(cover(id),memory.get(cover(id)))
 assert.deepEqual(memory,snapshot)
}
assert(checkpoint(before(1)));assert.equal(load().checkpoint,1)
assert.deepEqual(Object.keys(endings).filter(clipping).sort(),['bund','foto','original','tour'])
console.log('Vier Schlussvarianten, blockierter und still verworfener Schreibzugriff sowie spätere Sicherung des Erstdrucks bestanden.')
