// node tests/werkstatt32c-klang.mjs
// Für den Stereomix mit den echten Tonbanken: werkstatt29d-klang.py --32c.
import assert from 'node:assert/strict'
import {canPair,waehleTeil} from '../ausruestung.js'
import {ids32c} from '../werkstatt-32c.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung,hz} from '../werkstatt-probe.js'
import {current,updateWeapons} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {bewegung29d} from '../audio/werkstatt29d.js'
import {bewegung32,griff32,schuss32} from '../audio/werkstatt32.js'

const ctx={createBuffer(ch,n,sampleRate){
 assert.equal(ch,1)
 assert.equal(sampleRate,32000)
 const pcm=new Float32Array(n)
 return {sampleRate,getChannelData:()=>pcm}
}}
const quelle=ctx.createBuffer(1,10000,32000),signal=quelle.getChannelData(0)
signal.set([.75,1,-1,.75])
const vorher=signal.slice(),clips=new Map([['basis',quelle],['leise',quelle]])
const alt={clip:'basis',pegel:.6,rate:.91,abwurf:false}
const pcm=key=>clips.get(key).getChannelData(0)
const energie=x=>x.reduce((s,v)=>s+v*v,0)
const schuesse=new Set(),griffe=new Set()
const anschlag={pistol:.079,eagle:.172,m92:.077,p210:.092,vector:.027,thompson:.079,mac10:.045}
let paare=0,kontakte=0
for(const id of ids32c){
 const p=entwurf(id,null,'kittaktik'),g=current(schiessstand(id,{[id]:p}).w)
 const prefix='32c_'+id+'_plus_'
 const laut=schuss32(ctx,clips,'basis',g,false),leise=schuss32(ctx,clips,'leise',g,true)
 assert.equal(laut,prefix+'basis')
 assert.equal(pcm(schuss32(ctx,clips,'basis',g,false)),pcm(laut))
 assert.deepEqual(pcm(laut).slice(0,288),signal.slice(0,288))
 assert(energie(pcm(laut))>energie(pcm(leise))&&energie(pcm(leise))>energie(signal),id)
 schuesse.add(pcm(laut).slice(288,412).join())
 const handgriff=griff32(ctx,clips,{id,action:'grip'},g,alt)
 assert.equal(handgriff.rate,alt.rate)
 assert.equal(handgriff.abwurf,alt.abwurf)
 griffe.add(pcm(handgriff.clip).slice(120,350).join())
 for(const serie of [{...g,detail:'standard'},{...g,detail:undefined},
  {...g,gehaeuse:'kitmodern'},{...g,gehaeuse:undefined}]){
  assert.equal(schuss32(ctx,clips,'basis',serie,false),'basis')
  assert.equal(griff32(ctx,clips,{id,action:'grip'},serie,alt),null)
 }
 const [probe]=sonderproben(g)
 const f=vorfuehrung(g,p,probe.art,probe.wechsel),bewegung=bewegung32(),kit=bewegung29d()
 const knall=[],bewegungen=[],aktionen=[]
 function ton(e,teil=g){
  if(e.type==='shot'){
   assert.equal(schuss32(ctx,clips,'basis',e,false),laut,id)
   knall.push(e)
  }
  if(e.type!=='mechanic'||e.action==='ready'||e.schnell&&!e.erster)return
  const k=griff32(ctx,clips,e,teil,alt)
  assert(k?.clip.startsWith(prefix)&&k.pegel>0&&energie(pcm(k.clip))>0,id+' '+e.action)
  assert.deepEqual(k,griff32(ctx,clips,e,teil,alt))
  if(e.phase32)bewegungen.push(e)
  aktionen.push(e.action)
  kontakte++
 }
 function bild(s){
  kit(s,current(s.w),ton)
  bewegung(s,current(s.w),ton)
  bewegung(s,current(s.w),()=>assert.fail(id+' doppelter Kontakt im selben Bild'))
 }
 for(let j=0;j<=Math.ceil(f.dauer*hz);j++)bild(f.zeige(j/hz,ton))
 assert(aktionen.length>0,id)
 assert.equal(knall.length,probe.art==='shot'?({g18:4,b93:3,vector:2}[id]??1):0,id)
 if(anschlag[id]){
  assert.equal(bewegungen.length,knall.length,id)
  bewegungen.forEach(({time,hand},i)=>{
   assert(Math.abs(time-knall[i].time-anschlag[id])<1e-6,id)
   assert.equal(hand,knall[i].hand)
  })
 }else{
  const extra={mp:['vor'],mp7:['vor'],fmg9:['zurueck'],mp9:['vor','zurueck'],b93:['vor','zurueck']}
  assert.deepEqual(bewegungen.map(e=>e.phase32),extra[id]||[],id)
 }
 if(id==='b93')assert.deepEqual(bewegungen.map(e=>Math.round((e.time-4)*1000)),[360,1360])
 if(id==='g18')assert.deepEqual(aktionen,['mode'])
 if(id==='mp5')assert.equal(aktionen.at(-1),'boltForward')
 if(id==='p08'||id==='vp9')assert.deepEqual(aktionen,['boltBack','boltForward'])
 if(id==='sw500'||id==='saa'||id==='c96')
  assert.equal(aktionen.filter(k=>k==='shell').length,{sw500:1,saa:g.akimbo?12:6,c96:10}[id])
 // Eine pausierte oder neu angesprungene Vorschau holt nichts nach.
 bewegung(null,null)
 const ende=f.zeige(f.dauer)
 bewegung(ende,current(ende.w),assert.fail)
 // Auch ein im Spiel montierter Beschlag wechselt beim Aufsetzen den Ton.
 const einbau=vorfuehrung(g,p,'install')
 bewegungen.length=0
 for(let j=0;j<=Math.ceil(einbau.dauer*hz);j++)bild(einbau.zeige(j/hz,ton))
 assert.deepEqual(bewegungen.map(e=>e.phase32),['loesen','sitz'],id)
 if(!canPair(id))continue
 paare++
 const profil={...p,config:waehleTeil(g,'akimbo',true)}
 const beide=current(schiessstand(id,{[id]:profil}).w)
 assert(beide.akimbo,id)
 if(probe.art==='inspect'){
  const pruefung=vorfuehrung(beide,profil,'inspect')
  bewegungen.length=0
  for(let j=0;j<=Math.ceil(pruefung.dauer*hz);j++)bild(pruefung.zeige(j/hz,ton))
  assert.deepEqual(bewegungen.map(e=>e.hand),id==='mp7'?[]:['R','L'],id)
 }
 const paar=vorfuehrung(beide,profil,'shot')
 knall.length=bewegungen.length=0
 for(let j=0;j<=paar.dauer*hz;j++)bild(paar.zeige(j/hz,ton))
 const s=paar.zeige(paar.dauer)
 for(let j=0;j<hz;j++){
  s.t+=1/hz
  updateWeapons(s,j?{}:{fire:true,pressed:true},1/hz,ton)
  bild(s)
 }
 assert.equal(knall.map(e=>e.hand).join(''),id==='b93'?'RRRLLL':id==='vector'?'RRLL':'RL',id)
 if(anschlag[id])assert.deepEqual(bewegungen.map(e=>e.hand),knall.map(e=>e.hand),id)
}
assert.equal(schuesse.size,27)
assert.equal(griffe.size,27)
assert.equal(paare,27)
assert.deepEqual(signal,vorher)
console.log('3.2c · 27 Schussklänge und 27 Griffe,',kontakte,'Kontakte,',paare,'Akimbo-Proben.')
