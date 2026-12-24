// Altsicherungen lassen sich ohne Auslieferung von Spielerprofilen nachstellen.
// Optionaler erster Parameter: Verzeichnis mit alten JSON-Kontrollpunkten.
// Mit --referenz <Pfad-zum-alten-fehldruck> stattdessen via Originaleingaben erzeugen.
// --mittelland <Pfad-zum-fehldruck-von-f87d249> beschränkt dies auf 03.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {newGame,step} from '../mission.js'
import {lesen,lauf} from '../swiss-lauf.js'
import {stand} from '../space.js'
import {teilbild} from '../swiss-requisiten-bild.js'

const ja=v=>assert(v),prefix='nassfutter.fehldruck.swissman.v1.'
let maximal=0,anzahl=0,mitSitz=0
function altstand(raw){
 const vorher=JSON.parse(raw)
 assert.equal(vorher.sw.bau,undefined)
 const db=new Map([[prefix+'aktuell',raw],[prefix+'kapitel','12'],[prefix+'bericht.1','unangetastet']])
 const l=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
 const s=l.weiter()
 ja(s);assert.equal(s.sw.bau,2);assert.equal(s.sw.phase,vorher.sw.phase)
 assert.equal(s.sw.active,vorher.sw.active)
 assert.deepEqual(s.sw.carry,vorher.sw.carry)
 assert.deepEqual(s.sw.reserve,vorher.sw.reserve)
 assert.deepEqual(s.sw.meldungen,vorher.sw.meldungen)
 assert.deepEqual(s.w.slots,vorher.w.slots)
 const ids=s=>s.enemies.map(e=>[e.posten,e.hp,e.board,e.seat])
 assert.deepEqual(ids(s),ids(vorher));assert.equal(db.get(prefix+'aktuell'),raw)
 if(!s.sw.seat)ja(stand(s,s.p.x,s.p.y,s.p.z))
 else mitSitz++
 for(let i=0;i<18;i++)step(s,{},1/120,()=>{})
 assert.equal(s.mode,'play')
 ja(l.schreibe(s))
 assert.equal(db.get(prefix+'vorUmbau'),raw)
 assert.equal(db.get(prefix+'bericht.1'),'unangetastet')
 assert.equal(l.frei(),13)
 const jetzt=db.get(prefix+'aktuell')
 maximal=Math.max(maximal,jetzt.length)
 ja(jetzt.length<=1350000)
 const neu=lesen(jetzt)
 ja(neu);assert.deepEqual(ids(neu),ids(s));assert.deepEqual(neu.sw.konvoi,JSON.parse(JSON.stringify(s.sw.konvoi)))
 anzahl++
}
const mittelland=process.argv[2]==='--mittelland'
if(mittelland||process.argv[2]==='--referenz'){
 const src=path=>pathToFileURL(resolve(process.argv[3],path)).href
 const {spielen}=await import(src('tests/swiss-weg.mjs'))
 const {lauf:original}=await import(src('swiss-lauf.js'))
 const db=new Map(),l=original({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
 const {newGame:alt}=await import(src('mission.js'))
 let s=mittelland?alt(false,'swiss03'):l.start(1,false,'normal')
 if(mittelland)s.difficulty='normal'
 for(let n=1;n<=(mittelland?1:12);n++){
  altstand(JSON.stringify(s))
  spielen(s,0,(e,q)=>{if(e.type==='swissSave')altstand(JSON.stringify(q))})
  if(!mittelland)s=l.naechste(l.ziel(s))
 }
}else if(process.argv[2]){
 for(const name of readdirSync(process.argv[2]).filter(k=>/^swiss\d\d-\d-\d+\.json$/.test(k)))altstand(readFileSync(join(process.argv[2],name),'utf8'))
}
if(process.argv[2]){assert(anzahl>=(mittelland?6:60));assert(mitSitz>0)}
for(let n=1;n<=12;n++){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'))
 s.difficulty="normal"
 const raw=JSON.stringify(s);ja(lesen(raw))
 const falsch=[q=>q.sw.bau=3,q=>q.sw.bau=null,q=>delete q.sw.bau,q=>q.sw.rollweg=.4,q=>q.sw.abzug=1,
  q=>q.sw.sendestart=5,q=>q.sw.doors.pop(),q=>q.enemies[0].posten='alt']
 for(const f of falsch){const v=JSON.parse(raw);f(v);assert.equal(lesen(JSON.stringify(v)),null,String(f))}
 const db=new Map([[prefix+'aktuell','{'],[prefix+'zuvor',raw]])
 const l=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
 assert.equal(l.weiter().op,s.op);ja(l.hinweis());assert.equal(db.get(prefix+'aktuell'),'{')
}
const s=newGame(false,'swiss12')
s.difficulty='normal';s.t=38;Object.assign(s.sw,{signal:1,connected:true,sendestart:32,abzug:36})
delete s.sw.sendeschritt // Vor der dreiteiligen Ausstrahlung
const neu=lesen(JSON.stringify(s))
assert.equal(neu.sw.sendeschritt,3)
assert.equal(teilbild(neu),2);assert.equal(neu.sw.abzug,36)
console.log('12 Plausibilitätsproben, Bildwechsel und Rückfall bestanden.',{anzahl,mitSitz,maximal})
