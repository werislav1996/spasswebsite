// Alle Zeitmarken aus echten Spielereignissen, ohne Audiogerät.
import assert from 'node:assert/strict'
import {modelleAb64,arsenal100} from '../arsenal100-profile.js'
import {ladeKlang100,griff100} from '../audio/arsenal100.js'
import {fallklang} from '../audio/handgriffe.js'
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
for(const id of modelleAb64){
 ladeKlang100(ctx,clips,id)
 assert(clips.has('frame_'+id))
 const frame=clips.get('frame_'+id)
 ladeKlang100(ctx,clips,id)
 assert.equal(frame,clips.get('frame_'+id),'Cache '+id)
 for(let j=0;j<4;j++){
  const x=lesen(id+j)
  assert(x.some(v=>Math.abs(v)>.35),id)
  stimmen.add(x.slice(0,96).join())
  if(arsenal100[id].mund.includes('suppressor')){
   const leise=lesen(id+'Quiet'+j)
   assert(energie(leise)<.46*energie(x),id+' Dämpfer')
  }
 }
 const s=newGame(false,'tower'),w=s.w,g=makeGun(id),events=[]
 w.slot=fitsSlot(id,1)?1:0;w.slots[w.slot]=g
 s.t=3
 function tick(i={},dt=1/120){
  s.t+=dt;updateWeapons(s,i,dt,e=>events.push(e))
 }
 tick({inspect:true});tick({},4)
 assert(events.some(e=>e.inspection),id)
 g.mag=id==='tkb059'?3:1
 tick({pressed:true});tick({},2)
 assert(events.some(e=>e.type==='shot'&&e.last),id+' letzter Schuss')
 tick({reload:true});tick({},9)
 assert(g.mag>0&&events.some(e=>e.empty),id+' Nachladen')
 const actions=events.filter(e=>e.type==='mechanic'&&e.action!=='ready')
 assert.equal(actions.filter(e=>e.action==='ping').length,+(id==='garand'))
 for(const action of ['dry','mode','senken','anlegen','switch'])actions.push({id,action})
 for(const e of actions){
  const klang=griff100(ctx,clips,e)
  assert(klang&&clips.has(klang.clip)&&klang.pegel>0,id+' '+e.action)
  marken++
 }
}
assert.equal(stimmen.size,4*49)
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
 assert(x.subarray(0,64).some(v=>Math.abs(v)>.04),name)
 assert(Math.abs(x.at(-1))<.001,name)
}
console.log(stimmen.size+' Schussvarianten und '+marken+' Zeitmarken einschliesslich M1-Clip, Hub und Rücklauf geprüft.')
