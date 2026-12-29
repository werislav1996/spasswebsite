// node tests/werkstatt32-klang.mjs
// Ein identischer Eingangsimpuls isoliert die 24 Materialantworten. Die
// vollständige Bank mit Hall und Stereo prüft werkstatt29d-klang.py --32a.
import assert from 'node:assert/strict'
import {frei32,ids32a,hatDetail} from '../werkstatt-32a.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {current,commitConfig,updateWeapons} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {bewegung29d,griff29d} from '../audio/werkstatt29d.js'
import {bewegung32,griff32,schuss32} from '../audio/werkstatt32.js'

const ctx={createBuffer(ch,n,sampleRate){
 assert.equal(ch,1)
 assert.equal(sampleRate,32000)
 const x=new Float32Array(n)
 return {sampleRate,getChannelData:()=>x}
}}
const quelle=ctx.createBuffer(1,10000,32000),signal=quelle.getChannelData(0)
signal[0]=.7
signal.fill(.05,1,2100)
const clips=new Map([['basis',quelle],['leise',quelle]])
const alt={clip:'basis',pegel:.53,rate:.89,abwurf:false}
const pcm=k=>clips.get(k).getChannelData(0)
const energie=x=>x.reduce((s,v)=>s+v*v,0)
const vorher=signal.slice(),impulse=new Set(),pruefungen=new Set()
let kontakte=0
function handgriff(e,g,einbau){
 const k=griff32(ctx,clips,e,g,alt,einbau)
 assert(k?.clip.startsWith('32a_'+g.id+'_'),g.id+' '+e.action)
 assert.deepEqual(k,griff32(ctx,clips,e,g,alt,einbau))
 if(!e.phase32){
  assert.equal(k.rate,alt.rate)
  assert.equal(k.abwurf,false)
  assert.notDeepEqual(pcm(k.clip),signal)
 }
 kontakte++
 return k.clip
}
for(const id of ids32a){
 const frei=Object.hasOwn(frei32,id),p=entwurf(id,null,frei?'frei':'kittaktik')
 const g=current(schiessstand(id,{[id]:p}).w)
 const laut=schuss32(ctx,clips,'basis',g,false),leise=schuss32(ctx,clips,'leise',g,true)
 const y=pcm(laut)
 assert.equal(pcm(schuss32(ctx,clips,'basis',g,false)),y)
 assert.deepEqual(y.slice(0,288),signal.slice(0,288))
 assert(energie(y)>energie(pcm(leise))&&energie(pcm(leise))>energie(signal),id)
 impulse.add(y.slice(290,370).join())
 for(const zustand of [{...g,gehaeuse:'kitmodern'},{...g,gehaeuse:'kittaktik',detail:'standard'},
  {...g,gehaeuse:'kittaktik',detail:undefined},{...g,gehaeuse:undefined}]){
  assert.equal(schuss32(ctx,clips,'basis',zustand,false),'basis')
  assert.equal(griff32(ctx,clips,{id,action:'grip'},zustand,alt),null)
  bewegung32()({w:{},t:0},zustand,assert.fail)
 }
 for(const art of ['shot','inspect','install','reload']){
  if(art==='reload'&&id==='bar')continue
  const f=vorfuehrung(g,p,art),bewegung=bewegung32(),kit=bewegung29d()
  const bewegungen=[],aktionen=[]
  function griff(e,teil=g){
   if(e.type!=='mechanic'||e.action==='ready'||e.schnell&&!e.erster)return
   if(e.action==='ping'){assert.equal(griff32(ctx,clips,e,teil,alt),null);return}
   const k=handgriff(e,teil)
   if(e.phase32)bewegungen.push(e)
   aktionen.push(e.action)
   if(art==='inspect'&&e.action==='grip')pruefungen.add(pcm(k).slice(289,382).join())
  }
  for(let i=0;i<=Math.ceil(f.dauer*60);i++){
   const s=f.zeige(i/60,griff),muster=current(s.w)
   kit(s,muster,griff)
   bewegung(s,muster,griff)
   bewegung(s,muster,()=>assert.fail('Doppelter Kontakt im selben Bild'))
  }
  if(art==='install'){
   assert(aktionen.includes('lock'))
   assert.deepEqual(bewegungen.map(m=>m.action),frei?[]:['loesen','sitz'],id)
  }
  if(art==='inspect'){
   assert(aktionen.includes('grip'))
   const doppelt=['carbine','sg550','g28','nail'].includes(id)
   assert.deepEqual(bewegungen.map(m=>m.phase32),frei?[]:doppelt?['vor','zurueck','ruhen']:['ruhen'],id)
   assert.equal(aktionen.filter(k=>k==='riegel').length,frei?0:1)
  }
  if(art==='reload')assert(aktionen.length>1,id)
  if(id==='rivet'&&art==='shot'){
   assert.equal(bewegungen.length,1)
   assert(Math.abs(bewegungen[0].time-4.15-.095)<1e-6)
   const luft=pcm('32a_rivet_plus_druck')
   assert.equal(luft.length,.455*32000)
   assert(energie(luft.slice(0,3200))>energie(luft.slice(-3200)))
  }
  if(id==='harpoon'&&(art==='shot'||art==='reload')){
   assert.equal(bewegungen.length,8)
   const dauer=art==='shot'?.74:f.dauer-.16-1/120
   bewegungen.forEach(({time},i)=>assert(Math.abs(time-bewegungen[0].time-i*dauer/8)<1e-6))
  }
 }
 if(!hatDetail(id))continue
 // Der reale Wechsel zwischen zwei Beschlägen beginnt am alten Modell.
 const standard={...p,config:{...p.config,detail:'standard'}}
 const s=schiessstand(id,{[id]:standard}),w=s.w,bewegung=bewegung32(),montage=[]
 const emit=(e,teil=current(w))=>{
  if(e.type==='mechanic'&&e.action!=='ready')montage.push(handgriff(e,teil,w.install))
 }
 s.t=5
 assert(commitConfig(w,p.config,s.t,emit),id)
 for(let i=0;w.install&&i<250;i++){
  s.t+=1/120
  updateWeapons(s,{},1/120,emit)
  bewegung(s,current(w),emit)
 }
 assert(!w.install)
 assert.deepEqual(montage.map(k=>k.split('_')[3]),['ansetzen','loesen','sitz','rast'],id)
}
assert.equal(impulse.size,24)
assert.equal(pruefungen.size,24)
assert.deepEqual(signal,vorher)

const wahl=entwurf('garand',null,'frei'),m1=current(schiessstand('garand',{garand:wahl}).w)
for(const wechsel of ['teil','leer','letzte']){
 const f=vorfuehrung(m1,wahl,wechsel==='letzte'?'shot':'reload',wechsel),toene=[]
 f.zeige(f.dauer,e=>{
  if(e.type!=='mechanic'||e.action==='ready')return
  const ton=griff32(ctx,clips,e,m1,alt)
  if(e.action==='ping')assert.equal(ton,null)
  toene.push(ton?.clip??e.action)
 })
 assert.equal(toene.includes('32a_garand_frei_clip_basis'),wechsel==='teil')
 assert.equal(toene.filter(k=>k==='ping').length,wechsel==='letzte'?1:0)
}

const g={id:'bar',gehaeuse:'kittaktik'},kappen=new Set()
for(const detail of ['kappe','band','plus']){
 const teil={...g,detail},e={id:g.id,action:'riegel',inspection:true}
 assert.equal(griff29d(ctx,clips,e,teil).clip.endsWith('_band'),detail!=='kappe')
 kappen.add(pcm(handgriff({id:g.id,action:'sitz',phase32:'sitz'},teil)).join())
}
assert.equal(kappen.size,3)
const rolle=bewegung32(),harpune={id:'harpoon',gehaeuse:'kittaktik',detail:'plus'}
const seil=[],w={pulses:[],einholZeit:1}
for(let i=0;i<1400;i++)rolle({w,t:i/960},harpune,e=>seil.push(e.time))
assert.deepEqual(seil,Array.from({length:8},(_,i)=>1+i*.35/8))
rolle(null,null)
rolle({w,t:1.29},harpune,()=>assert.fail('Kontakt nach dem Springen'))
const abbrechen=bewegung32(),g28={id:'g28',gehaeuse:'kittaktik',detail:'plus'}
for(let i=0;i<=200;i++){
 const t=i/100,inspect=t<.3?{start:0,duration:2}:null
 abbrechen({t,w:{inspect}},g28,()=>assert.fail('Kontakt nach dem Abbruch'))
}
for(const [key,b] of clips)if(key.startsWith('32a_')){
 const x=b.getChannelData(0)
 assert(x.every(v=>Number.isFinite(v)&&Math.abs(v)<=1)&&energie(x)>.01,key)
 assert.equal(Math.abs(x.at(-1)),0)
}
console.log(impulse.size,'Materialantworten,',kontakte,'Kontakte, drei Griffschutzvarianten und Seilrollen in Zeitlupe geprüft.')
