// Kapitelzugänge, Archiv, Partituren und Nachschub. Die eigentlichen
// Laufwege und Gefechte prüft zweite-schicht.mjs im regulären Spieltakt.
import assert from 'node:assert/strict'
import {folge,gepaeckZ} from '../schicht-orte.js'
import {schichtZiel,schichtEvents,schichtPending,schichtAktion} from '../schicht-weg.js'
import {restore} from '../save.js'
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
assert.equal(total.focusUsed,false)
full.chapters[1].focusUsed=true
assert(valid(full)&&summe(full).focusUsed);delete full.chapters[1].focusUsed
assert.equal(total.op,'zweite');assert.equal(total.runId,'kapitel-5')
assert.deepEqual(total.personal.pistol,{hits:30,kills:18,heads:12})
assert.deepEqual([total.elapsed,total.penalty,total.retries,total.stats.shots,total.stats.alarms],[450,12,6,72,6])
for(const change of [
 b=>b.chapters[3].focusUsed=1,b=>b.source='fremd',b=>b.chapters[3].elapsed=-1,b=>b.chapters[2].op='villa',b=>b.difficulty='hard',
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
// Ein offenes Archiv lässt die Bücherwand weiter bedienbar. Über die
// Seitentür kann der Lauf direkt von der Loge in den Drucksaal wechseln.
{
 const s=startKapitel(act(5,'bund','offen')),events=[],emit=e=>events.push(e)
 assert.deepEqual(schichtPending(s),['loge'])
 schichtAktion(s,'loge',emit)
 assert.deepEqual(schichtPending(s),['satzkasten','buchwand'])
 Object.assign(s.p,{x:47,z:46,hp:13,armor:0})
 s.energy=75
 schichtEvents(s,emit)
 assert.equal(s.stage,4);assert.equal(s.p.hp,60)
 assert.equal(events.filter(e=>e.type==='extraSave').length,1)
 assert.match(schichtZiel(s)[0],/Satzkasten/)
 schichtAktion(s,'ausgabe',emit)
 assert(!s.flags.druckLaeuft)
 checkpoint(s)
 const copy=resumeMission(s.op,'normal')
 assert(copy&&!copy.flags.buchwand&&copy.flags.presseWeg)
 assert.equal(copy.energy,75)
 copy.p.hp=11;copy.p.z=50;schichtEvents(copy,emit)
 copy.p.z=46;schichtEvents(copy,emit)
 assert.equal(copy.p.hp,11);assert.equal(copy.energy,75)
 assert.equal(events.filter(e=>e.type==='extraSave').length,1)
}
// Auch ein früh abgefangener Wagen braucht den Gepäckschein. Beim Warten
// stehen Räder, Kollision und Zielmarke an derselben Position.
{
 const s=fresh('bahnhof',false,[]),emit=()=>{}
 s.t=12;s.rollerAt=12;s.gepaeckZeit=12
 const z=gepaeckZ(s)
 Object.assign(s.p,{x:9.65,z:z-1.08})
 s.t+=1/120;schichtEvents(s,emit)
 assert(s.gepaeckHalt);assert.equal(gepaeckZ(s),z)
 s.p.x=11;s.t+=1/120;schichtEvents(s,emit)
 assert(!s.gepaeckHalt&&gepaeckZ(s)<z)
 assert.equal(s.stage,2)
 const vorSprung=gepaeckZ(s)
 s.transit={kind:'vault'};s.t+=1/120;schichtEvents(s,emit)
 assert(gepaeckZ(s)<vorSprung)
 delete s.transit
 schichtAktion(s,'gepaeck',emit)
 assert(!s.flags.gepaeck)
 schichtAktion(s,'billet',emit)
 assert.equal(schichtZiel(s)[1][2],gepaeckZ(s))
 assert(!stand(s,9.65,0,gepaeckZ(s)))
 assert(restore(JSON.stringify(s),s.op))
 assert(!restore(JSON.stringify({...s,gepaeckZeit:s.t+10}),s.op))
 schichtAktion(s,'gepaeck',emit)
 assert.equal(s.mode,'play');assert.deepEqual(schichtPending(s),['fach'])
 schichtAktion(s,'perron',emit);assert.equal(s.mode,'play')
 schichtAktion(s,'fach',emit);schichtAktion(s,'perron',emit)
 assert.equal(s.mode,'finale');assert.deepEqual(schichtPending(s),[])
}
// In einem früheren Abschnitt 4 war das Band bereits ausgeworfen.
// Beim zweiten Laden bleibt es draussen, auch mit leerer Fokusreserve.
{
 const s=fresh('server',false,[])
 s.stage=s.checkpoint=4;s.t=90;s.energy=0
 delete s.schichtWeg
 Object.assign(s.flags,{strom:true,kaltA:true,kaltB:true,bankrot:true})
 s.actionAt={strom:5,kaltA:20,kaltB:50,bankrot:90}
 const copy=restore(JSON.stringify(s),s.op)
 assert(copy&&copy.flags.bandBereit&&!copy.flags.bankrot)
 assert.match(schichtZiel(copy)[0],/Ausgeworfenes Band/)
 const back=restore(JSON.stringify(copy),s.op)
 assert(back&&back.flags.bandBereit&&back.energy===0)
}
// Selbst ein erreichter letzter Abschnitt ersetzt keine der Pflichtaktionen.
for(const id of folge){
 const s=fresh(id,false,[]),m=editions[id],ziel=m.steps.at(-1).at(-1)[0]
 s.stage=s.checkpoint=4
 schichtAktion(s,ziel,()=>{})
 assert.equal(s.mode,'play',id)
 assert(!s.flags[ziel],id+' · Abschluss gesperrt')
 assert.deepEqual(schichtPending(s),m.steps[0][0],id+' · Erstes Ziel bleibt aktiv')
}
// Der alte Stand liegt hinter der Kupplung. Bei der Migration muss der
// Frachtschein mitkommen, aber kein einziger neuer Endauftrag.
{
 const s=fresh('zug',false,[])
 s.schichtWeg=1;s.t=12;s.stage=s.checkpoint=2;s.p.z=150
 const alt=restore(JSON.stringify(s),s.op)
 assert(alt?.flags.post&&alt.flags.luke)
 assert.deepEqual(schichtPending(alt),['bremse'])
 assert.deepEqual(restore(JSON.stringify(alt),s.op)?.flags,alt.flags)
 delete alt.flags.luke
 delete alt.actionAt.luke
 alt.flags.bremse=true;alt.actionAt.bremse=6
 assert(!restore(JSON.stringify(alt),s.op),'Reihenfolge auch beim Laden prüfen')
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
 const stufe=['easy','normal','hard'].indexOf(s.difficulty)
 assert.equal(m.steps.length,4);assert.equal(m.lamps.length,6)
 assert.equal(s.enemies.length,({bahnhof:12,hotel:13,server:12,zug:12+stufe,sturm:13+stufe,villa:14})[id])
 assert.equal(new Set(s.enemies.map(e=>e.posten)).size,s.enemies.length)
 const slots=m.patrols.flat()
 for(const [i,e] of s.enemies.entries()){
  assert.equal(e.id,i);assert(e.posten.startsWith(id+'/'))
  assert.deepEqual([e.home.x,e.home.y,e.home.z,e.kind],slots[e.slot])
  assert(stand(s,e.x,e.y,e.z))
 }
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
