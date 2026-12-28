// Ausgangsdaten aus thun-bestand.mjs vorher. Nur die Sitzprobe ist aus der
// echten Übergabe abgeleitet. Im Fahr- und Rückkehrtest wird nur step bedient.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {newGame,step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {validGeleit} from '../swiss-dienst.js'
import {eigeneFahrt,sitz} from '../swiss-fuhrpark.js'
import {len} from '../space.js'
import {spielen} from './swiss-weg.mjs'

const dir=process.argv[2]
assert(dir,'Aufruf: node fehldruck/tests/thun-geleit.mjs <Verzeichnis aus thun-bestand.mjs vorher>')
const datei=name=>readFileSync(join(dir,name+'.json'),'utf8')
const wagen=(s,id)=>s.sw.konvoi.find(v=>v.id===id)
const gerufen=(s,id)=>s.sw.protokoll.filter(q=>q.id===id&&q.aktion.startsWith('Beorderung · '))
const abfahrten=(s,id)=>s.sw.protokoll.filter(q=>q.id===id&&q.aktion==='Abfahrt')
const funk=['Funk · Verstärkung vom Gegentor','Funk · Fahrzeuglift fährt hoch']
const runden=x=>+x.toFixed(2)
const basis=JSON.parse(datei('geleit'))
const lokalerLift='swiss11/R3',alterWagen='swiss10/R3',transporter='swiss10/escort'

function pruefeIds(s){
 const ids=s.sw.konvoi.map(v=>v.id)
 assert.equal(new Set(ids).size,ids.length)
 assert.equal(wagen(s,alterWagen).kind,'car')
 assert.equal(wagen(s,lokalerLift).kind,'van')
 assert.equal(s.sw.reserve[2].wagen,lokalerLift)
 assert.equal(new Set(s.enemies.map(e=>e.posten)).size,s.enemies.length)
}
function laden(raw){
 const s=lesen(raw)
 assert(s&&s.op==='swiss11','Ungültiger Thuner Zwischenstand')
 pruefeIds(s)
 return s
}
function pruefeSitze(s){
 for(const v of s.sw.carry){
  const q=wagen(s,v.id)
  assert.equal(q.hp,v.hp)
  assert.deepEqual(q.sitze.map(i=>{
   const e=s.enemies[i]
   assert.equal(e.board,v.id)
   assert(len(e,sitz(q,e.seat))<.09,'Sitzposition '+e.posten)
   return {person:e.posten,rolle:e.sw.rolle,sitz:e.seat,hp:e.hp,helm:!!e.helmetOff,entwaffnet:!!e.disarmed}
  }),v.sitze)
 }
}
for(const name of ['ufer','abzweig','knick','allee','ankunft']){
 const s=laden(datei(name))
 assert.deepEqual(s.sw.carry,basis.beide)
 assert.equal(s.enemies.length,s.sw.werk?72:47)
 if(name==='ufer')pruefeSitze(s)
 for(const r of s.sw.reserve){
  assert.equal(gerufen(s,r.id).length,Number(r.status!=='bereit'))
  if(r.wagen)assert.equal(abfahrten(s,r.wagen).length,Number(r.status!=='bereit'))
 }
}
assert.equal(newGame(false,'swiss11').enemies.length,67)
const carry=structuredClone(basis.beide),van=carry.find(v=>v.id===transporter)
assert.deepEqual(van.sitze.map(e=>e.sitz),[0,1,2])
van.sitze.splice(1,1)
Object.assign(van.sitze[1],{hp:37,helm:true,entwaffnet:true})
assert(validGeleit(carry))
for(const falsch of [v=>v.hp--,v=>v.sitze.shift()]){
 const kopie=structuredClone(carry)
 falsch(kopie.find(v=>v.id===transporter))
 assert(!validGeleit(kopie))
}
const anfang=newGame(false,'swiss11',2,carry)
anfang.difficulty='normal'
const s=laden(JSON.stringify(anfang))
assert.deepEqual(s.sw.carry,carry)
assert.equal(s.enemies.length,46)
pruefeSitze(s)
console.log('Übernahme nach Laden',van.sitze)

// Die beiden Reservehinweise verwenden den Funkkanal ohne Ortsquelle.
// Räumliche Rufe anderer Posten werden separat gemischt.
const istFunkton=e=>e.type==='sound'&&e.name==='radio'&&e.pos===null
const anrufe=[],zwischenstaende=[],toene=[]
let hub
const lauf=spielen(s,0,(e,g)=>{
 if(istFunkton(e))toene.push(g.t)
 if(e.type==='hint'&&funk.includes(e.text)){
  assert.equal(toene.at(-1),g.t,'Hinweis ohne Funkton')
  anrufe.push(e.text)
 }
},{nachTakt(g){
 if(zwischenstaende.length<anrufe.length)zwischenstaende.push(JSON.stringify(g))
 if(hub||!g.sw.seat)return
 const lift=wagen(g,lokalerLift)
 if(lift.y>lift.ursprung.y+1&&lift.y<lift.hub-.1)hub=JSON.stringify(g)
}})
assert.equal(s.mode,'report')
assert.deepEqual(anrufe,funk)
assert.equal(toene.length,2)
assert(hub,'Kein Hub mit übernommener Besatzung')
const waehrend=laden(hub)
assert.equal(wagen(waehrend,lokalerLift).zustand,'unterwegs')
assert.equal(wagen(waehrend,alterWagen).zustand,'unterwegs')
pruefeSitze(waehrend)
for(const id of [alterWagen,lokalerLift,transporter,'swiss11/R2']){
 const v=wagen(s,id)
 assert.equal(abfahrten(s,id).length,1,id)
 assert(v.strecke>10,id)
 console.log(id,v.zustand,runden(v.strecke),'m')
}
for(const r of s.sw.reserve)assert.equal(gerufen(s,r.id).length,1,r.id)
console.log('Bericht nach',lauf.sekunden,'s, Funk',anrufe)

// Ab jeder Meldung separat laden, auf derselben Spur zurücksetzen und
// den Auslöseort nochmals passieren. Weder Crew noch Rufe werden gesetzt.
for(const [i,raw] of zwischenstaende.entries()){
 const g=laden(raw),v=eigeneFahrt(g),r=g.sw.reserve[i+1],ruf=r.ruf
 const quelle=g.enemies[i?22:17].posten
 assert.equal(r.quelle,'Sichtmeldung · '+quelle)
 const {x,z,yaw}=v,fahrt=()=>(v.x-x)*Math.sin(yaw)-(v.z-z)*Math.cos(yaw)
 let zurueck=0
 for(let tick=0;tick<120*20&&g.mode==='play';tick++){
  if(!zurueck&&fahrt()<-16)zurueck=fahrt()
  if(zurueck&&fahrt()>3)break
  step(g,{z:zurueck ? .6 : -1},1/120,e=>{
   assert(!istFunkton(e),'Doppelter Funkton')
   if(e.type==='hint')assert(!funk.includes(e.text),'Doppelter Funkspruch '+e.text)
  })
 }
 console.log(r.id,quelle,'Rückfahrt',runden(zurueck),'m, erneute Vorbeifahrt',runden(fahrt()),'m')
 assert(g.mode==='play'&&zurueck<-16&&fahrt()>3)
 assert.equal(r.ruf,ruf)
 assert.equal(gerufen(g,r.id).length,1)
 assert.equal(abfahrten(g,r.wagen).length,1)
 const erneut=laden(JSON.stringify(g))
 assert.deepEqual(erneut.sw.reserve,g.sw.reserve)
}
