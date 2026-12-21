// Die KI und der Web-Audio-Mischer verwenden denselben, speicherbaren Takt.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {noiseAt,noiseCue,floorGain,cycles,pulse,railSpeed} from '../soundscape.js'
import {soundscape} from '../audio/einsatzklang.js'
import {scores,playScore} from '../audio/fahrplan.js'
import {werk} from '../audio/werk.js'
import {vent} from '../revier.js'

const vectors=[
 ['tower','gust','roofWind',[24,15,35],'Windböe',1.13],
 ['tower','wire','liftDrive',[29,5,3],'Liftmotor',.54],
 ['port','horn','shipHorn',[73,0,32],'Schiffshorn',.56],
 ['port','chain','chainRun',[48,0,73.7],'Krankette',.55],
 ['tunnel','pressure','blowdown',[64,0,15],'Druckablass',.42],
 ['tunnel','sorting','sorter',[20,0,52],'Sortieranlage',.42],
 ['vault','count','counter',[25,0,72],'Zählwerk',.42]
]
const position=([x,y,z])=>({x,y,z})
function frame(s,history=new Map()){
 const sounds=[],beds=[]
 const at=(name,pos,level,range,rate,priority,delay,offset)=>sounds.push({name,pos,level,range,rate,priority,delay,offset})
 soundscape(s,history,at,(name,pos,level,range,rate,slew,id)=>beds.push({name,pos,level,range,rate,slew,id}))
 return {sounds,beds}
}
for(const [op,k,clip,point,cue,age] of vectors){
 const s=newGame(false,op),[,start,duration]=cycles[k]
 Object.assign(s.p,position(point))
 s.t=start-.02
 assert.equal(pulse(s,k).amount,0)
 const before=frame(s)
 s.t=start+age
 assert.equal(noiseCue(s),cue)
 assert(noiseAt(s)>.51&&noiseAt(s)<=1,cue)
 assert.equal(noiseAt(s,{x:-98,y:0,z:260}),0)
 const history=new Map(),during=frame(s,history)
 if(op==='tower'){
  const level=m=>m.beds.find(x=>x.name===clip).level
  assert(level(during)>level(before)+.32,clip)
 }else{
  assert(werk[clip][1]/32000>=duration)
  const played=during.sounds.filter(v=>v.name===clip)
  assert.equal(played.length,1)
  assert(Math.abs(played[0].offset-age)<1e-9)
  assert.equal(frame(s,history).sounds.filter(v=>v.name===clip).length,0)
 }
 s.t=start+duration+.05
 assert.equal(pulse(s,k).amount,0)
 assert(!frame(s).sounds.some(v=>v.name===clip))
 s.t=start+age;s.mode='finale';s.finalAt=s.t
 assert.equal(noiseAt(s),0)
}

const tram=newGame(false,'depot')
Object.assign(tram.p,{x:14,y:0,z:40})
tram.t=99;tram.shuntTime=3.7
assert.equal(railSpeed(tram),1)
assert.equal(noiseCue(tram),'Rangierfahrt')
assert.equal(frame(tram).beds.filter(b=>b.name==='railRun'&&b.level>.45).length,2)
tram.shuntHeld=true
assert.equal(noiseAt(tram),0)
assert(!frame(tram).beds.some(b=>b.name==='railRun'&&b.level>0))
const lift=newGame(false,'tower')
Object.assign(lift.p,{x:29,y:7.5,z:2.5})
lift.flags.riding=true;lift.t=1.8;lift.transit={kind:'lift',start:0,duration:3.6}
assert(noiseAt(lift)>.95)
lift.transit=null;lift.flags.lift=true;lift.openAt=2
lift.t=2.38
assert.equal(noiseCue(lift),'Liftmotor')
lift.t=3.33
assert.equal(noiseAt(lift),0)

const bank=newGame(false,'vault')
assert.equal(floorGain(bank,{x:23,y:0,z:72}),1.48)
assert.equal(floorGain(bank,{x:23,y:5,z:72}),1)
assert.equal(floorGain(bank,{x:23,y:0,z:31}),1)
assert.equal(floorGain(tram),1)
for(const op of Object.keys(scores)){
 const s=newGame(false,op),events=[]
 vent(s,e=>events.push(e))
 assert.equal(events[0].name,'steam')
 const source=events[0].pos
 s.t=.7
 assert.equal(noiseCue(s,source),'Dampfstoss')
 assert(frame(s).sounds.some(v=>v.name==='steam'&&Math.abs(v.offset-.7)<1e-6))
 s.t=2.51
 assert.equal(noiseAt(s,source),noiseAt({...s,clouds:[]},source))
 assert(!frame(s).sounds.some(v=>v.name==='steam'))
 s.cartTarget=1;s.cartProgress=.63
 assert(frame(s).beds.some(v=>v.id==='cartWheels'&&v.level>0))
 s.cartHeld=true
 assert(!frame(s).beds.some(v=>v.id==='cartWheels'&&v.level>0))
 const phrase=()=>{
  const events=[]
  for(let n=0;n<scores[op].meter;n++)playScore(n,s,1,(name,volume,pitch)=>events.push({name,volume,pitch}))
  return events
 }
 const regular=phrase()
 s.p.crouch=true
 assert(phrase().length<regular.length)
 s.p.crouch=false;s.p.hp=20
 assert(phrase().some(v=>v.name==='drumA'))
 s.reporting={until:4}
 assert(phrase().some(v=>v.name==='stab'))
 assert(!phrase().some(v=>v.name==='drumA'))
}
console.log('5 Einsätze · 7 periodische Fenster · Liftfahrt · blockierte Tram · Dampf · Rollwagen · Marmor · Partitur bestanden.')
