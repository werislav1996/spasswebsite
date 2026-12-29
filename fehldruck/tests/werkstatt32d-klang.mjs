// node tests/werkstatt32d-klang.mjs
// Gleicher Eingangsimpuls für jedes Modell, damit Unterschiede im PCM
// ausschliesslich vom Beschlag kommen. Der Stereotest nutzt die Spielbank.
import assert from 'node:assert/strict'
import {bewegung29d,griff29d} from '../audio/werkstatt29d.js'
import {bewegung32,griff32,schuss32} from '../audio/werkstatt32.js'
import {hatKlang32d} from '../audio/werkstatt32d.js'
import {ids32d} from '../werkstatt-32d.js'
import {modelle} from '../werkstatt-suche.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung,hz} from '../werkstatt-probe.js'
import {current} from '../weapons.js'
import {schiessstand} from '../progress.js'

const ctx={createBuffer(c,n,sampleRate){
 assert.equal(c,1)
 assert.equal(sampleRate,32000)
 const x=new Float32Array(n)
 return {sampleRate,getChannelData:()=>x}
}}
const basis=ctx.createBuffer(1,10000,32000),signal=basis.getChannelData(0)
signal.set([.75,1,-1,.5])
const vorher=signal.slice(),clips=new Map([['basis',basis],['leise',basis]])
const hand={clip:'basis',rate:1.07,pegel:.42,abwurf:false}
const pcm=k=>clips.get(k).getChannelData(0)
const energie=x=>x.reduce((s,v)=>s+v*v,0)
const schuesse=new Set(),griffe=new Set(),kontakte=new Set()
const nachlauf={g11:.023,akm:.089,an94:.122}
const griffeDerProbe={
 lever:'lever latch',aug:'unlatch insert',famas:'click spring',g36c:'unlatch lock',
 stgw57:'boltBack boltForward',fal:'lock slide',g3:'boltBack boltForward',sg553:'tick lock',sks:'insert boltForward',
 svd:'tick lock',m14ebr:'unlatch lock',sg550sn:'unlatch insert',wa2000:'tick lock',vss:'boltBack boltForward',
 rifle:'boltLift boltBack boltForward boltClose',fern:'boltLift boltBack boltForward boltClose',
 mosin:'boltLift boltBack boltForward boltClose',m82:'boltBack boltForward',k31:'boltBack boltForward',
 s18:'unlatch insert lock',m95:'insert lock slide'
}
let marken=0
assert.deepEqual(modelle.filter(hatKlang32d).sort(),[...ids32d].sort())
for(const id of ids32d){
 const p=entwurf(id,null,'kittaktik'),g=current(schiessstand(id,{[id]:p}).w)
 const prefix='32d_'+id+'_plus_'
 const laut=schuss32(ctx,clips,'basis',g,false),leise=schuss32(ctx,clips,'leise',g,true)
 assert.equal(laut,prefix+'basis')
 assert.equal(leise,prefix+'leise')
 assert.equal(pcm(laut),pcm(schuss32(ctx,clips,'basis',g,false)))
 assert.deepEqual(pcm(laut).subarray(0,288),signal.subarray(0,288))
 assert.deepEqual(pcm(laut).subarray(8192),signal.subarray(8192))
 assert(energie(pcm(laut))>energie(pcm(leise))&&energie(pcm(leise))>energie(signal),id)
 schuesse.add(pcm(laut).subarray(288,430).join())
 const greifen=griff32(ctx,clips,{id,action:'grip'},g,hand)
 for(const k of ['rate','pegel','abwurf'])assert.equal(greifen[k],hand[k],id+' '+k)
 griffe.add(pcm(greifen.clip).subarray(122,349).join())
 for(const alt of [{...g,detail:'standard'},{...g,detail:undefined},{...g,gehaeuse:'kitmodern'}]){
  assert.equal(schuss32(ctx,clips,'basis',alt,false),'basis')
  assert.equal(griff32(ctx,clips,{id,action:'grip'},alt,hand),null)
 }
 const [probe]=sonderproben(g)
 const film=vorfuehrung(g,p,probe.art,probe.wechsel),montage=vorfuehrung(g,p,'install')
 function abspielen(f,schritt){
  const frisch=bewegung32(),kit=bewegung29d(),events=[],extra=[],schuss=[]
  function ton(e,teil=g){
   if(e.type==='shot'){
    assert.equal(schuss32(ctx,clips,'basis',e,false),laut,id)
    schuss.push(e.time)
   }
   if(e.type!=='mechanic'||e.action==='ready')return
   const ausgang=e.phase32?null:griff29d(ctx,clips,e,teil)
   const k=griff32(ctx,clips,e,teil,ausgang)
   assert(k?.clip.startsWith(prefix)&&k.pegel>0,id+' '+e.action)
   assert.deepEqual(k,griff32(ctx,clips,e,teil,ausgang))
   if(!kontakte.has(k.clip)){
    const x=pcm(k.clip)
    assert(energie(x)>.1&&x.every(v=>Math.abs(v)<=1),k.clip)
    if(ausgang)assert.notDeepEqual(x,pcm(ausgang.clip),k.clip)
    kontakte.add(k.clip)
   }
   if(e.phase32)extra.push(e)
   events.push(e.action)
  }
  for(let j=0;j<=Math.ceil(f.dauer*hz)+schritt;j+=schritt){
   const s=f.zeige(j/hz,ton),waffe=current(s.w)
   kit(s,waffe,ton)
   frisch(s,waffe,ton)
   frisch(s,waffe,()=>assert.fail(id+' · doppelter Kontakt beim Anhalten'))
  }
  frisch(null,null)
  const ende=f.zeige(f.dauer)
  frisch(ende,current(ende.w),assert.fail)
  return {events,extra,schuss}
 }
 const {events,extra,schuss}=abspielen(film,1)
 marken+=events.length
 const zeiten=liste=>liste.map(e=>[e.action,e.time,e.hand])
 // Die Lage der Kontakte in der Simulation bleibt auch bei 30 Hz,
 // Rücksprung und erneutem Abspielen dieselbe.
 assert.deepEqual(zeiten(abspielen(film,4).extra),zeiten(extra),id)
 assert.equal(schuss.length,probe.art==='shot'?({g11:3,an94:2}[id]??1):0,id)
 if(nachlauf[id]){
  const impulse=id==='an94'?schuss.slice(-1):schuss
  assert.equal(extra.length,impulse.length,id)
  extra.forEach((e,j)=>{
   assert.equal(e.phase32,'anschlag')
   assert(Math.abs(e.time-impulse[j]-nachlauf[id])<1e-6,id)
  })
  const stumm=bewegung32(),s={t:0,w:{pulses:[{time:0,under:'werfer'}]}}
  stumm(s,g,assert.fail)
  s.t=nachlauf[id]+.001
  stumm(s,g,assert.fail)
 }else{
  assert.deepEqual(extra,[],id)
  const folge=griffeDerProbe[id].split(' ')
  assert.deepEqual(events.filter(k=>folge.includes(k)),folge,id)
 }
 if(id==='sks')assert.equal(events.filter(k=>k==='shell').length,10)
 const einbau=abspielen(montage,1)
 assert.deepEqual(einbau.extra.map(e=>e.phase32),['loesen','sitz'],id)
 assert.notDeepEqual(pcm(prefix+'loesen'),pcm(prefix+'sitz'))
}
assert.equal(schuesse.size,24)
assert.equal(griffe.size,24)
assert.deepEqual(signal,vorher)
console.log('3.2d · 24 Schussklänge, 24 Griffklänge, 24 Montagen,',marken,'Kontakte in den Sonderproben.')
