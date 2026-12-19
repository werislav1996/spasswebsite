// Kapitelzugänge, Archiv, Partituren und Nachschub. Die eigentlichen
// Laufwege und Gefechte prüft zweite-schicht.mjs im regulären Spieltakt.
import assert from 'node:assert/strict'
import {folge} from '../schicht-orte.js'
import {editions,allEditions} from '../extras.js'
import {fresh,checkpoint,resumeMission} from '../progress.js'
import {startKapitel,validShift,summe} from '../zweite-schicht.js'
import {nachschub} from '../assignments.js'
import {nachrichten} from '../funk-schicht.js'
import {stand} from '../space.js'
import {noiseCue,bahnfahrt,tunnelBand} from '../soundscape.js'
import {scores,playScore} from '../audio/fahrplan.js'
import {contacts,operate,rooms,soundRoom,soundscape} from '../audio/einsatzklang.js'
import {werk} from '../audio/werk.js'

assert.equal(Object.keys(editions).length,5)
assert.equal(Object.keys(allEditions).length,11)
const act=(i=0,source='bund',route='schutz')=>({
 source,rules:['spar'],difficulty:'normal',running:null,route:i>=3?route:null,decision:null,
 chapters:folge.slice(0,i).map((op,j)=>({
  op,runId:'kapitel-'+j,elapsed:75,penalty:2,retries:1,
  stats:{shots:12,hits:6,kills:4,heads:2,ko:1,detections:4,alarms:1},personal:{pistol:{hits:5,kills:3,heads:2}}
 }))
})
const valid=b=>validShift(JSON.stringify(b),'normal')
const full=act(6)
assert.ok(valid(full))
const total=summe(full)
assert.equal(total.op,'zweite');assert.equal(total.runId,'kapitel-5')
assert.deepEqual(total.personal.pistol,{hits:30,kills:18,heads:12})
assert.deepEqual([total.elapsed,total.penalty,total.retries,total.stats.shots,total.stats.alarms],[450,12,6,72,6])
for(const change of [
 b=>b.source='fremd',b=>b.chapters[3].elapsed=-1,b=>b.chapters[2].op='villa',b=>b.difficulty='hard',
 b=>b.chapters[3].runId=b.chapters[1].runId,b=>b.chapters[4].stats.shots=.5,b=>b.decision='fremd',
 b=>b.chapters[3].personal.unbekannt={hits:2,kills:1,heads:0},b=>b.rules.push('spar'),b=>b.route=null
]){
 const copy=structuredClone(full);change(copy);assert.equal(valid(copy),false)
}
for(const source of ['bund','tour','foto','original'])for(const [i,gate,offen] of [
 [0,'emilWeg',['tour','bund'].includes(source)],[1,'laraWeg',['foto','bund'].includes(source)],
 [5,'presseWeg',false],[5,'presseWeg',true]
]){
 const data=act(i,source,offen?'offen':'schutz'),s=startKapitel(data)
 assert.ok(valid(data));assert.equal(s.flags[gate],offen)
 const door=editions[s.op].solids.find(b=>b.gate===gate)
 assert.equal(stand(s,door.x,door.y-door.h/2,door.z),offen)
 checkpoint(s);const saved=resumeMission(s.op,'normal')
 assert.deepEqual(saved.rules,data.rules);assert.equal(saved.flags[gate],offen)
}
for(const id of Object.keys(allEditions))for(const rules of [['spar'],['ueberleben'],['spar','ueberleben'],['ohne'],[]]){
 const s=fresh(id,false,rules)
 s.p.hp=13;s.p.armor=0
 for(const g of s.w.slots)g.reserve=0
 nachschub(s)
 const survival=rules.includes('ueberleben')
 assert.equal(s.p.hp,survival||rules.includes('ohne')?13:60)
 assert.equal(s.p.armor,survival?0:10)
 assert.equal(s.w.slots[0].reserve===0,survival||rules.includes('spar'))
}
// Für das Ohr der Wachen zählt der gerenderte Zug im selben Abschnitt.
const platform=fresh('bahnhof',false,[])
platform.t=5
const q=bahnfahrt(platform.t,-1,platform.p)
assert.equal(noiseCue(platform,{x:1,y:0,z:q.z}),'Zugeinfahrt')
const train=fresh('zug',false,[])
train.t=2
assert.equal(noiseCue(train,{x:5,y:0,z:tunnelBand(2,0)+12}),'Tunnelfahrt')
assert.equal(noiseCue(train,{x:5,y:0,z:tunnelBand(2,0)+96}),'')
const port=fresh('sturm',false,[])
port.t=3.6
assert.equal(noiseCue(port,{x:20,y:0,z:20}),'Donner')
port.t=6
assert.equal(noiseCue(port,{x:20,y:0,z:20}),'')
const melodies=new Set()
let tasks=0
for(const id of folge){
 const m=editions[id],s=fresh(id,false,[]),events=[],history=new Map(),score=scores[id]
 assert.equal(m.steps.length,4);assert.equal(m.lamps.length,6);assert.equal(s.enemies.length,16)
 assert.equal(nachrichten[id].length,5);assert.ok(rooms[soundRoom(s)])
 const audio=(name,pos,gain,range)=>{
  assert.ok(Object.hasOwn(werk,name),id+' / '+name)
  assert.ok(gain>=0&&gain<=1&&range>0)
  return true
 }
 for(const key of Object.keys(m.tasks)){
  assert.ok(contacts[key]&&operate(s,key,m.spots[key],audio));tasks++
 }
 for(let i=0;i<600;i++){
  s.t=i/24
  soundscape(s,history,audio,audio)
 }
 s.alert=2
 for(let i=0;i<score.meter*8;i++)playScore(i,s,1,(name,gain,pitch)=>{
  assert.ok(Object.hasOwn(werk,name)&&gain>0&&Number.isFinite(pitch))
  if(name===score.lead)events.push([name,pitch])
 })
 assert.ok(events.length>=12)
 melodies.add(JSON.stringify(events))
}
assert.equal(melodies.size,6)
console.log('Archiv, drei Zugänge, Nachschub an elf Orten, sechs Partituren und '+tasks+' Bediengeräusche bestanden.')
