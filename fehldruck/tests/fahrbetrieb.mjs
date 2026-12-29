// Die Fahrtkurven werden im Welttakt geprüft. Echte Eingaberouten und
// das Laden über das Menü folgen in sondereinsaetze.mjs und einsaetze.py.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {editions,tramPose} from '../extras.js'
import {assignment,shunt} from '../assignments.js'
import {stand,obstacle,clear} from '../space.js'
import {restore} from '../save.js'
import {fahrbetrieb} from '../fahrbetrieb.js'
import {kunde,POST_ENDE,postBahnX} from '../einsatz-ereignis.js'

const dt=1/120,near=(a,b)=>assert(Math.abs(a-b)<1e-6,[a,b].join(' / '))
const events=[]
const emit=e=>events.push(e)
function init(id,x,z){
 const s=newGame(false,id);s.uiTime=0
 assert(stand(s,s.p.x,s.p.y,s.p.z))
 Object.assign(s.p,{x,y:0,z})
 assert(stand(s,x,0,z))
 events.length=0
 return s
}
function tick(s,n){
 while(n-->0){
  s.t+=dt;s.uiTime+=dt
  fahrbetrieb(s,dt,emit)
 }
}
function roundtrip(s,keys){
 const q=restore(JSON.stringify(s),s.op)
 assert(q,'Gesicherter Fahrzustand '+s.op)
 for(const k of keys)assert.deepEqual(q[k],s[k])
 return q
}
{
 const s=newGame(false,'depot')
 for(let i=0;i<8*120;i++)step(s,{},dt)
 const guard=s.enemies[23],z=tramPose(s,54).z
 assert(Math.abs(guard.x-54)<.8&&Math.abs(guard.z-z)<10)
 Object.assign(s.p,{x:54,y:0,z:z+16.65})
 const prev=guard.z
 for(let i=0;i<120;i++)shunt(s,dt)
 near(guard.z,prev-.78);near(s.p.z,tramPose(s,54).z+16.65)
 for(let d=-8;d<=21;d+=.09)assert(stand(s,54,0,tramPose(s,54).z+d))
 assert(!stand(s,55.23,0,tramPose(s,54).z+11))
 assert.equal(tramPose({...s,flags:{weiterfahrt:true}},54,1).z,18)
 assert(tramPose(s,54,1).z>18)
}
{
 const s=init('port',32,70)
 const load=editions.port.solids.find(q=>q.kind==='freight')
 const deck=editions.port.solids.find(q=>q.dynamic==='frachter')
 const x=deck.x,z=deck.z,west={x:66,y:1.35,z:72.1},east={x:74,y:1.35,z:72.1}
 assert(clear(s,west,east),'alter Ladeplatz auf dem Schiff belegt')
 tick(s,120)
 assert(events.some(e=>e.name==='shipHorn'))
 for(let i=0;i<9*120;i++){
  tick(s,1)
  const b=obstacle(s,load)
  near(b.x,48);near(b.low,9)
 }
 assert(s.frachter>1)
 near(obstacle(s,deck).x,x);near(obstacle(s,deck).z,z-s.frachter)
 roundtrip(s,['frachter','seilZeit'])
 assert(!restore(JSON.stringify({...s,frachter:5}),'port'))
 Object.assign(s.p,{x:72,y:0,z:30})
 const off=s.p.z+s.frachter
 tick(s,120);near(s.p.z+s.frachter,off)
}
{
 const s=init('tunnel',20.5,35.54)
 s.lineTime=10;s.t=s.uiTime=10
 const train=editions.tunnel.solids.find(q=>q.kind==='postzug')
 assert.equal(obstacle(s,train),null)
 tick(s,240)
 assert(events.some(e=>e.key==='tunnelWarn'))
 assert.equal(obstacle(s,train),null)
 tick(s,600)
 assert(s.flags.zugHalt&&postBahnX(s)<15)
 assert(obstacle(s,train))
 assert(stand(s,s.p.x,0,s.p.z))
 const halt=s.postFahrt
 tick(s,120);near(s.postFahrt,halt)
 roundtrip(s,['postFahrt'])
 Object.assign(s.p,{x:26,z:39.5})
 assert(stand(s,s.p.x,0,s.p.z))
 tick(s,1500)
 assert.equal(s.postFahrt,POST_ENDE)
 assert.equal(events.filter(e=>e.key==='tunnelWarn').length,1)
 assert.equal(obstacle(s,train),null)
 assert(stand(s,20.5,0,35.54))
 assert(!restore(JSON.stringify({...s,postFahrt:12}),'tunnel'))
}
for(const halten of [true,false]){
 const s=init('vault',25,58)
 tick(s,120)
 assert(events.some(e=>e.name==='gateWarn'))
 assert(events.some(e=>e.text?.includes('Nordtor')))
 assert(!events.some(e=>e.key==='vaultWarn'),'Kein vorzeitiger Auftrag zum Kundensaal')
 assert.deepEqual(s.bankTore,[0,0])
 tick(s,430)
 assert.deepEqual(s.bankTore,[0,1])
 assert(stand(s,51,0,57));assert(!stand(s,80,0,24))
 const q=kunde(s,0)
 assert(q.x>51&&q.walk)
 if(halten)Object.assign(s.p,{x:51,z:57})
 tick(s,1200)
 assert(stand(s,80,0,24))
 assert.equal(stand(s,51,0,57),halten)
 assert.equal(s.flags.besucherNord,!halten)
 assert.equal(!!events.find(e=>e.name==='gateStop'&&e.pos[0]===51),true)
 roundtrip(s,['bankTore','toreAb'])
 Object.assign(s.p,{x:48,z:56})
 Object.assign(s.flags,{eingang:true,konto:true,schliessfach:true,duplicate:true})
 tick(s,1700)
 assert.equal(s.bankTore[0],1)
 assert.equal(kunde(s,1).x>51,halten)
 assert.deepEqual(assignment(s)[1],[24,1.24,24])
 assert(!restore(JSON.stringify({...s,bankTore:[2,-1]}),'vault'))
}
console.log('Mitfahrt und Übergang, Fallhöhe und Deck, Postzug mit Halt, beide Panzertore und Fluchtwege der Kunden geprüft.')
