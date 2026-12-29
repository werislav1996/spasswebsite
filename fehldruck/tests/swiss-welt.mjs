// Die reine Simulation und die Audioplanung werden ohne Browser geprüft.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {bewegteBauten,verkehr} from '../swiss-requisiten.js'
import {teilbild} from '../swiss-requisiten-bild.js'
import {auftaktTon,swissSound,swissRoom} from '../swiss-kulisse-ton.js'
import {aufnahme} from '../audio/swiss-aufnahme.js'
import {platzfunk} from '../audio/platzfunk.js'
import {installUmwelt} from '../audio/umwelt.js'
import {installNight} from '../audio/nachtsatz.js'
import {werk} from '../audio/werk.js'
import {scoreStep,playScore} from '../audio/fahrplan.js'

const wav=readFileSync(new URL('../audio/swiss-aufnahme.wav',import.meta.url))
assert.equal(wav.toString('ascii',0,4),'RIFF')
assert.equal(wav.toString('ascii',36,40),'data')
assert.equal(wav.readUInt16LE(22),1)
assert.equal(wav.readUInt32LE(24),16000)
assert.equal(wav.readUInt16LE(34),16)
let ende=0
for(const [key,[start,n]] of Object.entries(aufnahme)){
 assert.equal(start,ende,key);assert.ok(n>3200)
 let sum=0
 for(let i=start;i<start+n;i++)sum+=Math.abs(wav.readInt16LE(44+i*2))
 assert.ok(sum/n>100,key)
 ende=start+n
}
assert.equal(wav.length,44+ende*2)

const gebraucht=new Set(),szenen=[],tempi=new Set()
const nacht=new Map()
const ctx={createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)})}
installNight(ctx,nacht)
installUmwelt(ctx,nacht)
const vorhanden=k=>assert.ok(Object.hasOwn(werk,k)||Object.hasOwn(aufnahme,k)||nacht.has(k),'Klang fehlt '+k)
const ueberschneidung=(p,b,abstand)=>Math.abs(p.x-b.x)<(p.w+b.w)/2+abstand&&
 Math.abs(p.z-b.z)<(p.d+b.d)/2+abstand&&Math.abs(p.y-b.y)<(p.h+b.h)/2-.015
let zahl=0
for(let n=1;n<=13;n++){
 const id='swiss'+String(n).padStart(2,'0'),m=karte(id),s=newGame(false,id)
 const props=m.props
 zahl+=props.length
 szenen.push(s)
 assert.ok(props.length>28,id)
 assert.ok(m.rooms.some(r=>r.inventar),id)
 for(const r of m.rooms.filter(r=>r.inventar))assert.ok(props.some(p=>p.room===r.name),r.name)
 for(const p of props){
  assert.ok(m.solids.includes(p),p.room)
  assert.equal(p.kind,'sprop')
  assert.ok(Number.isFinite(p.x+p.y+p.z+p.w+p.d+p.h+p.angle),p.type)
  // Im Stadtausbau gehören auch offene Plätze zu benannten Wegpunkten.
  const boden=p.y-p.h/2
  if(p.stadt54){
   const ort=m.nodes[p.room]
   assert.ok(ort&&m.links[ort.i].length&&Math.abs(ort.y-boden)<.001,p.room)
   for(const dx of [-.5,.5])for(const dz of [-.5,.5]){
    const y=untergrund(m,p.x+dx*p.w,p.z+dz*p.d,boden)
    assert.ok(Math.abs(y-boden)<.001,id+' '+p.type+' in '+p.room+' · Auflage')
   }
  }else assert.ok(m.rooms.some(r=>r.name===p.room&&Math.abs(boden-r.y)<.001),p.room)
  assert.ok(!m.solids.some(b=>b!==p&&ueberschneidung(p,b,b.kind==='sdoor'?.76:0)),id+' '+p.type+' in '+p.room)
 }
 for(const q of [m.start,m.exit,...m.doors]){
  const p={...q,y:q.y+.74,w:.76,d:.76,h:1.45}
  assert.ok(!props.some(b=>ueberschneidung(p,b,.01)),id+' '+q.name)
 }
 for(const p of m.rooms){
  assert.ok(Number.isFinite(untergrund(m,p.x,p.z,p.y)),p.name)
  const probe={...s,p:{...s.p,x:p.x,y:p.y,z:p.z}}
  assert.ok(swissRoom(probe))
 }
 const step=scoreStep(s);assert.ok(step>.08&&step<.23)
 tempi.add(step)
 for(let i=0;i<128;i++)playScore(i,{...s,alert:2},1,(key,amp,rate,pan)=>{
  vorhanden(key);assert.ok(amp>0&&Number.isFinite(amp+rate+pan))
 })
 const history=new Map(),gespielt=[]
 const at=(name,q,amp,range)=>{
  vorhanden(name)
  assert.ok(Number.isFinite((q?q.x+q.y+q.z:0)+amp+range) && (q||name==='ferndonner'))
  if(name in aufnahme){gebraucht.add(name);gespielt.push(name)}
  return true
 }
 const bed=(key,q,amp,range,tempo)=>{vorhanden(key);assert.ok(Number.isFinite(amp+range+tempo))}
 const tick=(q,geladen=true)=>{
  Object.assign(s.p,{x:q.x,y:q.y,z:q.z})
  swissSound(s,history,at,bed,vorhanden,geladen)
 }
 tick(m.start,false)
 assert.equal(gespielt.length,0)
 tick(m.start)
 if(n===1){
  const tv=(...args)=>{at(...args);return {start:args[6],duration:aufnahme.swissNachricht[1]/16000}}
  const antwort=[]
  for(let i=0;i<3;i++)auftaktTon(s,history,tv,(name,_,pegel,rang,t)=>antwort.push([name,t]),0)
  assert.deepEqual(antwort,[['swissNei',.18+aufnahme.swissNachricht[1]/16000]])
  assert.deepEqual(gespielt,['swissNachricht'])
  s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 }
 for(const q of m.rooms)tick(q)
 if(n===4){
  s.sw.evidence=true
  tick(m.nodes.Regie)
  assert.ok(gespielt.indexOf('swissFehler')>=0)
  assert.ok(gespielt.indexOf('swissRegie')>gespielt.indexOf('swissFehler'))
 }
 if(n===5||n===12){
  const ort=m.nodes[n===5?'Bildwagen':'Bildtechnik']
  assert.ok(!gespielt.includes('swissBeweis'))
  assert.equal(teilbild(s),0);s.sw.connected=true;s.sw.signal=1/3
  if(n===12)s.sw.sendeschritt=1
  assert.equal(teilbild(s),n===5?1:0)
  if(n===12)s.sw.sendeschritt=3
  s.sw.signal=1;tick(ort);assert.ok(gespielt.includes('swissBeweis'))
  if(n===12){
   assert.equal(teilbild(s),2);s.t+=5;assert.equal(teilbild(s),2)
   tick(m.nodes.Dachterrasse);assert.ok(gespielt.includes('swissPresse'))
  }
 }
 assert.equal(new Set(gespielt).size,gespielt.length,'Doppelte Ansage '+id)
}
assert.equal(tempi.size,13)
// Die dynamischen Flugsprüche werden vom Missionsablauf ausgelöst.
// Für jeden Untertitel muss ein eigener, hörbarer Dialogclip vorliegen.
for(const t of Object.values(platzfunk)){
 const key='Flugplatz/'+t
 assert(Object.hasOwn(aufnahme,key),key);gebraucht.add(key)
}
assert.deepEqual([...gebraucht].sort(),Object.keys(aufnahme).sort())
const [s]=szenen
const [tram,arm]=bewegteBauten(s)
assert.equal(tram.kind,'stram')
assert.ok(arm.d>6)
s.sw.rows[2].t=4;s.sw.rows[3].from=3
const alt=s.p
s.p={x:tram.x+6,y:4,z:tram.z}
verkehr(s,.05);assert.equal(s.sw.tram,0)
s.p=alt;s.enemies=[]
for(let i=0;i<116;i++)verkehr(s,.05)
const [amZiel,hoch]=bewegteBauten(s)
assert.equal(s.sw.tram,1);assert.equal(amZiel.x-tram.x,10)
assert.ok(hoch.d<.03)
assert.deepEqual(bewegteBauten(szenen[2]),[])
for(const i of [1,7]){
 const s=szenen[i],start=bewegteBauten(s)[0]
 assert.equal(start.kind,i===1?'spkw':'spruefung')
 for(let j=0;j<90;j++)verkehr(s,.05)
 assert.equal(bewegteBauten(s)[0].x,start.x)
 s.sw.freigabe=s.t
 // Isolierte Sperrprobe. Die Arbeit ist freigegeben, Martin steht im Bremsweg.
 s.p={x:start.right+.9,y:start.low,z:start.z}
 for(let j=0;j<125;j++)verkehr(s,.05)
 assert(s.sw.rollweg<.5)
 s.p={x:start.x-10,y:start.low,z:start.z}
 for(let j=0;j<125;j++)verkehr(s,.05)
 assert.equal(s.sw.rollweg,1)
 assert.deepEqual(bewegteBauten(s).map(b=>b.kind),i===1?
  ['spkw','gepaeck','gepaeck','gepaeck','r17','sleitung']:['spruefung'])
 if(i===1){
  assert.equal(bewegteBauten(s).at(-1).kind,'sleitung')
  s.sw.fluchtweg=0
  Object.assign(s.p,{x:206,y:0,z:266})
  for(let j=0;j<720;j++)verkehr(s,1/120)
  assert(s.sw.fluchtweg<.12)
  s.p.x=210
  for(let j=0;j<1350;j++)verkehr(s,1/120)
  assert.equal(s.sw.fluchtweg,1)
  const ausfahrt=bewegteBauten(s).at(-1)
  assert(Math.abs(ausfahrt.z-373)<.01&&Math.abs(ausfahrt.x-233)<.01)
  assert.equal(ausfahrt.winkel,Math.PI/2)
  const tor=bewegteBauten(s).filter(b=>b.kind==='szoll')
  assert.equal(tor.length,1)
  assert.deepEqual([tor[0].x,tor[0].z,tor[0].h],[206,362,3.96])
 }
 assert(Math.abs(bewegteBauten(s)[0].x-start.x-(i===1?8.2:6))<.001)
}
console.log('SWISSMAN · 13 Welten · '+zahl+' feste Requisiten · '+gebraucht.size+' Takes · Tram und Schranke geprüft.')
