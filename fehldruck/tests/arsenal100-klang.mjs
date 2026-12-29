// Alle Zeitmarken aus echten Spielereignissen, ohne Audiogerät.
import assert from 'node:assert/strict'
import {modelleAb64,arsenal100} from '../arsenal100-profile.js'
import {ladeKlang100,griff100} from '../audio/arsenal100.js'
import {fallklang} from '../audio/handgriffe.js'
import {alle142} from './arsenal142-liste.mjs'
import {aufnahme} from './klangvergleich.mjs'
import {setRounds} from '../munition.js'
import {makeGun,updateWeapons} from '../weapons.js'
import {newGame} from '../mission.js'
import {fitsSlot} from '../ausruestung.js'

const clips=new Map(),ctx={createBuffer(c,n,hz){
 assert.equal(c,1)
 assert.equal(hz,32000)
 const pcm=new Float32Array(n)
 return {getChannelData:()=>pcm}
}}
const energie=x=>x.reduce((r,v)=>r+v*v,0)
const lesen=name=>clips.get(name).getChannelData(0)
const stimmen=new Set()
let marken=0
assert.deepEqual([...modelleAb64].sort(),alle142.slice(63).sort())
for(const id of modelleAb64){
 ladeKlang100(ctx,clips,id)
 assert(clips.has('frame_'+id))
 const frame=clips.get('frame_'+id)
 ladeKlang100(ctx,clips,id)
 assert.equal(frame,clips.get('frame_'+id),'Cache '+id)
 for(let j=0;j<4;j++){
  const x=lesen(id+j)
  assert(x.some(v=>Math.abs(v)>.35),id)
  const klang=aufnahme(x)
  assert(!stimmen.has(klang),id+' · doppelte Aufnahme '+j)
  stimmen.add(klang)
  if(arsenal100[id].mund.includes('suppressor')){
   const leise=lesen(id+'Quiet'+j)
   assert(energie(leise)<.46*energie(x),id+' Dämpfer')
  }
 }
 // Auf der schweren Trainingsbahn steht das Ziel für die Markierung
 // unter freiem Himmel. In der Halle verweigert Alpenblick die Freigabe.
 const s=id==='alpenblick'?newGame('schwer'):newGame(false,'tower')
 const w=s.w,g=makeGun(id),events=[],dt=1/120
 w.slot=fitsSlot(id,1)?1:0;w.slots[w.slot]=g
 s.t=3
 function tick(i={}){
  s.t+=dt
  updateWeapons(s,i,dt,e=>events.push(e))
 }
 function bis(f,phase){
  for(let i=0;i<12/dt&&!f();i++)tick()
  assert(f(),id+' · Zeitlimit '+phase)
 }
 tick({inspect:true})
 assert(w.inspect,id+' Inspektion')
 bis(()=>!w.inspect,'Inspektion')
 assert(events.some(e=>e.inspection),id)
 // Kammern, Laufwahl und Magazinstand müssen zusammenpassen.
 const n=id==='tkb059'?3:id==='af2011'?2:1
 setRounds(g,Array(n).fill('normal'))
 const halten=({compound:62,saw:38,gotthard:70,alpenblick:158})[id]??1
 for(let j=0;j<halten;j++)tick({pressed:j===0,fire:true})
 tick()
 bis(()=>!g.mag,'letzter Schuss')
 const schuesse=events.filter(e=>e.type==='shot')
 assert.equal(schuesse.length,id==='af2011'?2:1,id)
 assert(schuesse.every(e=>e.last),id+' letzter Schuss')
 // Einige Modelle beginnen den Wechsel beim Loslassen selbst.
 if(!w.reload)tick({reload:true})
 bis(()=>!w.reload&&g.mag>0,'Nachladen')
 const ende=events.findIndex(e=>e.action==='ready'&&e.empty)
 assert(ende>events.lastIndexOf(schuesse.at(-1)),id+' Ende des leeren Wechsels')
 const actions=events.filter(e=>e.type==='mechanic'&&e.action!=='ready')
 assert.equal(actions.filter(e=>e.action==='ping').length,+(id==='garand'))
 for(const action of ['dry','mode','senken','anlegen','switch'])actions.push({id,action})
 for(const e of actions){
  const klang=griff100(ctx,clips,e)
  assert(klang&&clips.has(klang.clip)&&klang.pegel>0,id+' '+e.action)
  marken++
 }
}
assert.equal(stimmen.size,4*modelleAb64.length)
for(let i=0;i<4;i++)assert.notDeepEqual(lesen('lemat'+i),lesen('lematSchrot'+i))
for(const [id,art] of Object.entries({p08:'kompakt',m95:'schwer',lewis:'trommel',dp27:'trommel',sg553:'kunststoff',mp40:'blech'})){
 assert.equal(fallklang({id}),art)
}
assert.equal(fallklang({id:'thompson',drum:true}),'trommel')
assert.equal(fallklang({id:'thompson',drum:false}),'blech')
assert.equal(griff100(ctx,clips,{id:'hs10',action:'ping'}),null)
assert.equal(griff100(ctx,clips,{id:'pump',action:'pumpBack'}),null)
assert(energie(lesen('garand_ping').subarray(6400))>1)
for(const [name,clip] of clips){
 const x=clip.getChannelData(0)
 assert(x.every(v=>Number.isFinite(v)&&Math.abs(v)<1),name)
 assert(x.some(v=>Math.abs(v)>.04),name+' stumm')
 assert(Math.abs(x.at(-1))<.001,name)
}
console.log(stimmen.size+' Schussvarianten und '+marken+' Zeitmarken einschliesslich M1-Clip, Hub und Rücklauf geprüft.')
