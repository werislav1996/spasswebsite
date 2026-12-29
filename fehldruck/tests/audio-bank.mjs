import {arsenal63,ersatzklang} from '../arsenal63-profile.js'
import {arsenal42} from '../audio/arsenal42.js'
import {modelleAb64} from '../arsenal100-profile.js'
import {mischeEigenklang} from '../audio/nahklang.js'
import {ladeC96} from '../audio/werkstatt29a.js'
import {ladeLeise29bc} from '../audio/werkstatt29bc.js'
import {ladeKlang100} from '../audio/arsenal100.js'
import {neu16,alt47} from './arsenal63-liste.mjs'
// PCM-Inventar, Einsätze, Hüllkurven und eine optionale Blindprobe im WAV-Format.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
// Gleiche Reihenfolge wie beim Spielstart. Erst die Welt, dann die Audioauswertung.
import {newGame} from '../mission.js'
import {werk} from '../audio/werk.js'
import {stimmen} from '../audio/stimmen.js'
import {rufe53} from '../audio/rufe53.js'
import {rufe52} from '../audio/rufe52.js'
import {modelle} from '../werkstatt-suche.js'
import {lines} from '../dialogue.js'
import {orchestrate, measure} from '../audio/partitur.js'
import {scores,playScore,scoreStep} from '../audio/fahrplan.js'
import {contacts,operate,soundscape} from '../audio/einsatzklang.js'
import {editions} from '../extras.js'
import {GUNS} from '../weapons.js'
import {endings,desks} from '../story.js'

function read(file,rate,index){
  const wav=readFileSync(new URL('../audio/'+file+'.wav',import.meta.url))
  assert.equal(wav.readUInt32LE(24),rate)
  assert.equal(wav.readUInt16LE(22),1)
  const bank={}
  let cursor=0
  for(const [name,[position,length]] of Object.entries(index)){
    assert.equal(position,cursor)
    cursor+=length
    const samples=new Int16Array(wav.buffer,wav.byteOffset+44+position*2,length)
    let peak=0,square=0
    for(const value of samples){peak=Math.max(peak,Math.abs(value));square+=value*value}
    assert(peak<32767&&peak>900&&square/length>2500,name)
    bank[name]=samples
  }
  assert.equal(cursor*2+44,wav.byteLength)
  return bank
}
const sr=32000,fx=read('werk',sr,werk),spoken=read('satz',16000,stimmen)
// Wiederverwendete Sätze dürfen in mehreren Verläufen auftreten. Jede
// Kombination aus Rolle und Text braucht genau eine Aufnahme im Index.
const texts=new Set(Object.values(lines).flat().filter(([role])=>role&&role!=='Ted').map(([role,text])=>role+'/'+text))
assert.deepEqual(new Set(Object.keys(spoken)),texts)
const rufe=read('rufe52',16000,rufe52)
const ruftexte=Object.keys(rufe).filter(k=>k.startsWith('ruf52/Wache/')).map(k=>k.split('/')[2])
assert.equal(ruftexte.length,15)
assert.deepEqual(new Set(Object.keys(rufe)),new Set(['Wache','Streife','Wachleiter'].flatMap(rolle=>ruftexte.map(text=>'ruf52/'+rolle+'/'+text))))
import {rufe56} from '../audio/rufe56.js'
import {texte56} from '../audio/rufwahl56.js'
const neu56=read('rufe56',16000,rufe56)
assert.equal(Object.keys(neu56).length,150)
const segmente=Object.values(neu56)
for(const [i,pcm] of segmente.entries())for(const alt of segmente.slice(0,i))
 if(alt.length===pcm.length)assert.notDeepEqual(alt,pcm,'Doppelte Sprachaufnahme')
assert.equal(new Set(texte56).size,25)
for(const text of texte56)for(const rolle of ['Wache','Streife','Wachleiter'])
 for(const bank of ['ruf56','ruf56b'])assert(neu56[bank+'/'+rolle+'/'+text],text)
import {rufe55} from '../audio/rufe55.js'
import {texte55} from '../audio/rufwahl55.js'
const neu55=read('rufe55',16000,rufe55)
assert.equal(Object.keys(neu55).length,120)
assert.equal(new Set(texte55).size,20)
for(const text of texte55)for(const rolle of ['Wache','Streife','Wachleiter'])
 for(const bank of ['ruf55','ruf55b'])assert(neu55[bank+'/'+rolle+'/'+text],text)
import {rufe54} from '../audio/rufe54.js'
const neu54=read('rufe54',16000,rufe54)
assert.equal(Object.keys(neu54).length,60)
for(const k of Object.keys(neu54))for(const rolle of ['Wache','Streife','Wachleiter'])
 for(const bank of ['ruf54','ruf54b'])assert(neu54[bank+'/'+rolle+'/'+k.split('/')[2]])
const neu53=read('rufe53',16000,rufe53)
const zusatz=Object.keys(neu53).filter(k=>k.startsWith('ruf53/Wache/')).map(k=>k.split('/')[2])
assert.equal(zusatz.length,10)
for(const rolle of ['Wache','Streife','Wachleiter']){
  for(const text of zusatz)assert(neu53['ruf53/'+rolle+'/'+text])
  for(const text of [...ruftexte,...zusatz])assert(neu53['ruf53b/'+rolle+'/'+text])
}
assert.equal(Object.keys(neu53).length,105)
for(const [key,pcm] of Object.entries({...spoken,...rufe,...neu53,...neu54,...neu55,...neu56})){
  const rate=16000
  assert(pcm.length>.18*rate&&pcm.length<14*rate,key+' · Dauer')
  assert.equal(pcm[0],0,key+' · Einschwingung')
  assert.equal(pcm.at(-1),0,key+' · Ausklang')
  const active=v=>Math.abs(v)>450
  assert(pcm.findIndex(active)<rate*.1&&pcm.findLastIndex(active)>pcm.length-rate*.2,key+' · Stille am Rand')
  const rms=Math.sqrt(pcm.reduce((sum,v)=>sum+v*v,0)/pcm.length)/32768
  assert(rms>.09&&rms<.25,key+' · Sprachpegel '+rms.toFixed(3))
}
for(const id of ['flesh','headHit','armHit','legHit','plateHit','shieldHit','beltHit','visorHit','plateCrack','igniteBody']){
  for(let i=0;i<4;i++){
    const pcm=fx[id+i]
    assert(pcm.length<=sr*(id==='igniteBody'?.63:.22),id)
    assert(pcm.findIndex(v=>Math.abs(v)>400)<sr*.002,id+' · Kontakt')
    assert.equal(pcm.at(-1),0)
    for(let j=0;j<i;j++)assert.notDeepEqual(pcm,fx[id+j])
    if(['armHit','legHit','headHit'].includes(id))assert(pcm.length<fx['flesh'+i].length)
  }
}
for(const id of ['paneBreak','lampBreak','rollTear','rollBurst','grateStep']){
  for(let i=0;i<4;i++){
    assert(fx[id+i]?.length>sr*.4,id+' zu kurz')
    for(let j=0;j<i;j++)assert.notDeepEqual(fx[id+i],fx[id+j])
  }
}
for(const [name,duration] of Object.entries({gateWarn:.54,gateClose:1.15,gateStop:.69,gateOpen:.85,stampTable:.921})){
  assert.equal(fx[name].length,Math.round(sr*duration),name)
}
console.log('Glas, Leuchten, zwei Papierlagen und Stahlrost mit je vier Takes, vier Torphasen und Tischanschlag bestanden.')

// Die vier Schichten der Maschinenpartitur und die Körpergeräusche dürfen
// unabhängig von der Framerate und dem jeweiligen Takt funktionieren.
import {createPulse,pressureNotes,vitals,intensity} from '../audio/puls.js'
import {hallMix} from '../audio/raum.js'
import {spokenLines} from '../dialogue.js'
for(const key of ['radio','lost','found','down','flank','coverMe','covering','rearm','evidence','gateCheck','damageCheck','elite','eliteBreak','crossfire']){
  const turns=[0,1,2].map(actor=>spokenLines({key,actor}))
  assert.equal(new Set(turns.map(t=>t[0][0])).size,3)
  assert.equal(new Set(turns.map(t=>t[0][1])).size,3)
  for(const t of turns){
    assert.equal(t.length,key==='crossfire'?2:1)
    assert.equal(new Set(t.map(([role])=>role)).size,t.length)
    for(const [role,word] of t)assert(spoken[role+'/'+word]?.length,word)
  }
}
const extras=['doorKick','furnitureBreak','waterBurst','steamBurst','shortCircuit','secretOpen','waterJet','steamJet',
  'hardLoad','softLoad','throughWood','throughPaper','rearmGun','wireBass','countWheel','railDrum','brakeBow']
for(const name of extras)assert(fx[name].length>.05*sr,name)
for(const key of ['whiz','inhale','exhale','heartbeat','kurier','prisma']){
  const takes=Array.from({length:4},(_,i)=>fx[key+i])
  for(const [i,clip] of takes.entries()){
    assert(clip.length>.175*sr)
    for(let j=0;j<i;j++)assert.notDeepEqual(clip,takes[j])
    if(key==='whiz'){
      const onset=clip.findIndex(v=>Math.abs(v)>600)
      assert(onset>.012*sr&&onset<.061*sr)
    }
  }
}
for(const [room,duration] of [['booth',.23],['hall',.82]]){
  const L=fx[room+'L'],R=fx[room+'R']
  assert.equal(L.length,sr*duration)
  assert.equal(R.length,L.length)
  const energy=s=>s.reduce((n,x)=>n+x*x,0)
  const corr=L.reduce((n,x,i)=>n+x*R[i],0)/Math.sqrt(energy(L)*energy(R))
  assert(Math.abs(corr)<.16,'Gleiche Stereoantwort '+room)
  assert(energy(L.subarray(0,L.length/3))>energy(L.subarray(L.length/3*2))*60)
}
assert(hallMix('rotary',0)[1]>10*hallMix('office',0)[1])
assert(hallMix('tube',0)[1]>hallMix('roof',2)[1]*3)

function breathProfile(rate){
  const state=newGame(),pulse=createPulse(),row=[]
  for(let i=0;i<=rate*16;i++){
    const t=state.t=i/rate
    state.p.speed=t>=2&&t<7?5.82:0
    state.p.crouch=t>=7
    vitals(pulse,state,(key,gain,speed)=>row.push([key,t,gain,speed]))
  }
  assert(pulse.fatigue===0&&pulse.stress<.015)
  assert(row.every(([,t,g,r])=>t>2&&t<13&&g>0&&g<.51&&r>.65&&r<1.33))
  assert(row.some(([k])=>k==='heartbeat'))
  const turns=row.filter(([k])=>k!=='heartbeat')
  assert(turns.length>=5)
  turns.forEach(([k],i)=>assert.equal(k,i%2?'exhale':'inhale'))
  return row
}
const runs=[30,60,120].map(breathProfile)
assert(Math.abs(runs[0].length-runs[2].length)<=2)
for(const op of [null,...Object.keys(scores)]){
  const s=newGame(false,op),p=createPulse()
  for(const stage of [0,1,2,3]){
    s.t=stage*3;s.alert=Math.min(stage,2);s.p.hp=stage===3?28:100
    intensity(p,s)
    assert.equal(p.stage,stage,op+' Druckstufe '+stage)
    const melody=new Set()
    for(let i=0;i<160;i++)pressureNotes(i,s,p.stage,1,(name,velocity,pitch,side)=>{
      assert(fx[name]&&velocity>0&&Number.isFinite(pitch)&&Math.abs(side)<1)
      melody.add(name)
    })
    assert.equal(melody.size,[0,1,2,4][stage])
  }
  s.t+=.18;s.alert=0;intensity(p,s);assert.equal(p.stage,3)
  s.t+=2;intensity(p,s);assert.equal(p.stage,0)
  s.flags.stopped=true;s.alert=2;intensity(p,s);assert.equal(p.stage,0)
}
console.log('Drei Wachstimmen, sechs Spielorte, vier Eskalationsstufen, zwei Hallfelder und Puls bei 30, 60 und 120 Hz bestanden.')

import {installArsenal} from '../arsenalklang.js'
import {installSpecial} from '../sonderklang.js'
import {installNight} from '../audio/nachtsatz.js'
const temp=new Map(),fake={createBuffer(ch,n,sr){const a=new Float32Array(n);return {getChannelData:()=>a}}}
installSpecial(fake,temp);assert.equal(temp.size,27)
installNight(fake,temp);assert.equal(temp.size,32)
for(const [id,b] of temp){const a=b.getChannelData(0);assert(a.every(v=>Number.isFinite(v)&&Math.abs(v)<=1)&&a.some(v=>Math.abs(v)>.07),id)}
assert.equal(modelle.length,142)
assert.deepEqual(new Set(Object.keys(GUNS)),new Set([...modelle,'dual']))
for(const id of neu16)assert(alt47.includes(ersatzklang(id)),id)
const special=Object.keys(GUNS).filter(id=>temp.has('frame_'+id))
assert.equal(special.length,3)
for(const id of special){
 assert(temp.has('frame_'+id))
 const series=Array.from({length:8},(_,i)=>temp.get(id+(i<4?'':'Alt')+i%4).getChannelData(0))
 for(let i=0;i<8;i++)for(let j=0;j<i;j++)assert.notDeepEqual(series[i],series[j])
}
installArsenal(fake,temp);assert.equal(temp.size,32+35*5+34*4+6)
for(const id of modelleAb64)ladeKlang100(fake,temp,id)
const neu=read('arsenal42',sr,arsenal42)
for(const id of neu16){
 for(const k of ['frame_'+id,id+'_grip',id+'_mode',id+'_insert',id+'_lock',id+'_boltForward'])assert(neu[k],k)
 for(let i=0;i<4;i++){
  const x=neu[id+i]
  const start=x?.findIndex(v=>Math.abs(v)>2000)
  assert(start>=0&&start<sr*.002&&x.at(-1)===0,id)
  if(arsenal63[id].mund.includes('suppressor')){
   // Später ergänzte Dämpfer lädt der Spielmischer erst auf Abruf.
   if(id==='c96')ladeC96(fake,temp)
   else ladeLeise29bc(fake,temp,id)
   const leise=neu[id+'Quiet'+i]??temp.get(id+'Quiet'+i)?.getChannelData(0)
   assert(leise,id+' gedämpft')
   assert.notDeepEqual(x,leise)
   for(let j=0;j<i;j++)assert.notDeepEqual(leise,neu[id+'Quiet'+j]??temp.get(id+'Quiet'+j)?.getChannelData(0))
  }
  for(let j=0;j<i;j++)assert.notDeepEqual(x,neu[id+j])
 }
}
for(const id of Object.keys(GUNS)){
 if(werk['frame_'+id]||neu['frame_'+id])continue
 assert(temp.has('frame_'+id),id)
 for(let k=0;k<4;k++)assert(temp.has(id+k),id+k)
}
const classes=Object.keys(GUNS).filter(id=>werk['frame_'+id])
const weapons=[...classes,'quiet','both','pressure','heave']
assert.equal(classes.length,14)
assert.equal(new Set(classes.map(id=>werk['frame_'+id]?.[0])).size,classes.length)
for(const name of [...classes.map(id=>'frame_'+id),'scopeWarn','heavyWarn','enemyReload','swing',
  'feedBelt','lid','valve','newsstand','reverseGear','reversePulse','dockBrake','callSwitch',
  'lootAmmo','lootGun','lootSwap','lootFull','ammoBox']){
  assert(fx[name]?.length>sr*.08,name)
}
assert(fx.belt.length>2*sr&&fx.feedBelt.length<sr*.4)
for(const kind of ['gunDrop','barHit','nailHit']){
  for(let i=0;i<4;i++){
    assert(fx[kind+i]?.length>sr*.25)
    for(let j=0;j<i;j++)assert.notDeepEqual(fx[kind+i],fx[kind+j])
  }
}
const signatures=new Set()
for(const id of weapons){
  const group=Array.from({length:4},(_,i)=>fx[id+i])
  let onset=0,low=0,loud=0
  group.forEach((take,i)=>{
    const first=take.findIndex(v=>Math.abs(v)>2000)
    assert(first>=0&&first<sr*.002)
    onset=Math.max(onset,first/sr*1000)
    for(let j=0;j<i;j++)assert.notDeepEqual(take,group[j])
    let filtered=0
    for(const x of take){
      filtered+=.047*(x-filtered)
      low+=filtered*filtered
      loud+=x*x
    }
  })
  const duration=Math.round(group[0].length*1000/sr)
  const fraction=Math.round(100*low/loud)
  signatures.add(duration+'/'+fraction)
  console.log(id,duration+' ms · Bassanteil '+fraction+' % · spätester Beginn '+onset.toFixed(3)+' ms')
}
assert.equal(signatures.size,weapons.length)
// Gleich lange Ausschnitte, auf dieselbe Energie normiert. Nur die ersten 140 ms
// zählen. Ein unbekannter Take wird gegen die jeweils drei anderen verglichen.
function timbre(samples){
  const bands=[60,120,240,480,960,1920,3840,7680],r=[]
  let total=0
  for(let i=0;i<7;i++){
    const state=bands.map(()=>0),energy=bands.map(()=>0)
    for(let n=i*640;n<(i+1)*640;n++){
      let previous=0
      for(let j=0;j<bands.length;j++){
        state[j]+=(1-Math.exp(-2*Math.PI*bands[j]/sr))*(samples[n]-state[j])
        energy[j]+=(state[j]-previous)**2
        previous=state[j]
      }
    }
    for(const v of energy){total+=v;r.push(v)}
  }
  return r.map(e=>Math.sqrt(e/total))
}
const takes=Object.keys(GUNS).flatMap(id=>[0,1,2,3].map(index=>{
 const clip=neu[id+index]??fx[id+index]??temp.get(id+index).getChannelData(0)
 const pcm=clip instanceof Int16Array?Float32Array.from(clip,x=>x/32768):clip.slice()
 const buffer={getChannelData:()=>pcm},vorher=pcm.slice()
 mischeEigenklang(buffer,id,false)
 assert.notDeepEqual(pcm,vorher,id+' Gehäuseresonanz')
 assert(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<1),id+' Spitzenpegel')
 const nachher=pcm.slice()
 mischeEigenklang(buffer,id,false)
 assert.deepEqual(pcm,nachher,id+' erneut gemischt')
 const vector=timbre(pcm)
 assert(vector.every(Number.isFinite),id+' '+index)
 return {id,index,vector}
}))
let correct=0
for(const unknown of takes){
  const candidates=takes.filter(t=>t.index!==unknown.index)
  const distance=t=>t.vector.reduce((a,v,j)=>a+(v-unknown.vector[j])**2,0)
  candidates.sort((a,b)=>distance(a)-distance(b))
  if(neu16.includes(unknown.id)||modelleAb64.includes(unknown.id))assert.equal(candidates[0].id,unknown.id,unknown.id+unknown.index)
  if(unknown.id===candidates[0].id)correct++
  else console.log('Verwechslung',unknown.id+unknown.index,'mit',candidates[0].id+candidates[0].index)
}
console.log('Klangvergleich über 140 ms ohne Pegel und Gesamtlänge:',correct,'von',takes.length,'richtig zugeordnet')
assert(correct>=takes.length*.95,'Die Aufnahmen unterscheiden sich zu wenig')
assert.equal(measure*8,1.25)
function track(flags,alert=0){
  const notes=[],sounds=[]
  const s={flags,alert,stage:2,p:{x:35,z:20}}
  for(let i=0;i<128;i++)orchestrate(i,s,1,key=>notes.push(key),key=>sounds.push(key))
  assert([...notes,...sounds].every(k=>fx[k]))
  return {notes,sounds}
}
assert(track({}).notes.includes('bass'))
assert(track({},1).notes.includes('brass'))
assert(track({},2).notes.includes('kick'))
assert.deepEqual(track({stopped:true},2),{notes:[],sounds:[]})
assert(track({started:true}).sounds.includes('drumA'))
console.log(Object.keys(fx).length,'Geräusche und Instrumente,',texts.size,'gesprochene Zeilen. Taktwechsel und Stille bestanden.')

// Der jeweilige Abschluss muss auch bei aktiven Sprechblasen in die
// Kamerafahrt passen. Die Mindestanzeige und der Nachlauf stammen aus dem HUD.
function seconds(key){
  assert(lines[key]?.length,key)
  return lines[key].reduce((sum,[role,text])=>sum+Math.max(1.4,text.length*.043,spoken[role+'/'+text].length/16000+.295),0)
}
// Am Kiosk bleiben ab 5,95 s bis zum Abspann je vier Sekunden.
for(const key of ['kurierNote','prismaNote']){
  assert.equal(lines[key][0][0],key==='kurierNote'?'Diana':'Lara')
  assert(seconds(key)>2&&seconds(key)<6,'Fundort '+key)
}
for(const key of ['readyVan','van','vanLegacy']){
  assert.equal(lines[key][0][0],'Diana')
  assert(seconds(key)>1&&seconds(key)<4.8)
  console.log(key,seconds(key).toFixed(3),'s mit Anzeige')
}
assert(seconds('end')<5.95,'Erster Dialog am Kiosk zu lang')
assert.equal(new Set(Object.values(endings).map(e=>e.last)).size,4)
for(const {run,last} of Object.values(endings)){
  const d=seconds(last)
  assert(d<4,last+' reicht bis in den Abspann')
  console.log(run,seconds(run).toFixed(3),'s ·',last,'am Kiosk',d.toFixed(3),'s')
}
for(const {prefix} of Object.values(desks)){
  for(const suffix of ['Yes','No'])assert(seconds(prefix+suffix)>1,prefix+suffix)
  console.log(prefix+'Ask',seconds(prefix+'Ask').toFixed(3),'s')
}
for(const key of ['tedCopy','tedBoth','tape',...Object.keys(editions).map(op=>op+'Note')])assert(seconds(key)>1,key)
for(const key of ['caseProof','teamDiana','tedRoute','towerPost','towerFake'])assert(seconds(key)>1.4)
const music=new Set(),effects=new Set()
let total=0
for(const [op,map] of Object.entries(editions)){
  const s=newGame(false,op),q=scores[op],events=[],seen=new Set(),history=new Map()
  const at=(name,pos,level,range,rate=1)=>{
    assert(fx[name]&&level>=0&&level<=1&&rate>.2&&rate<2,name)
    if(pos)assert((Array.isArray(pos)?pos:[pos.x,pos.y,pos.z]).every(Number.isFinite),name)
    if(level>0){seen.add(name);effects.add(name)}
    return true
  }
  for(const key of Object.keys(map.tasks)){
    assert(contacts[key]&&operate(s,key,map.spots[key],at),op+' / '+key)
    total++
  }
  for(let stage=1;stage<=map.steps.length;stage++)assert(seconds(op+stage)>1.4)
  assert(seconds(op+'Final')<5.8)
  const note=(name,vol,key,pan)=>{
    assert(fx[name]&&vol>0&&vol<=.35&&Number.isFinite(key)&&Math.abs(pan)<1,name)
    events.push([name,key])
  }
  for(let i=0;i<q.meter*8;i++)playScore(i,s,1,note)
  const melody=events.filter(([name])=>name===q.lead)
  assert(melody.length>=12&&events.every(([name])=>name!=='kick'))
  music.add(JSON.stringify(melody))
  s.alert=2
  for(let i=0;i<q.meter*8;i++)playScore(i,s,1,note)
  assert(events.some(([name])=>name===q.reply)&&events.some(([name])=>name==='kick'))
  assert(Math.abs(15/scoreStep(s)-q.bpm)<1e-8)
  for(let i=0;i<480;i++){
    s.t=i/24
    if(op==='depot')s.shuntTime=s.t
    if(op==='depot'||map.delivery)s.lineTime=s.t
    if(op==='tower'){
      s.transit=i<88?{kind:'lift',start:0,duration:3.6}:null
      s.flags.lift=i>=88;s.openAt=3.96
    }
    soundscape(s,history,at,at)
  }
  const targets={
    tower:['liftDrive','liftCable','shutter','lever','tapeStart','roofWind'],
    depot:['railRun','contactArc','lineBell','airValve','railPoints','coupler'],
    port:['quayWater','gullCry','diesel','boatEngine','shipHorn','chainLoad','chainRun'],
    tunnel:['railRun','latch','pipeAir','inTube','capsuleSend','capsuleCatch','blowdown','sorter'],
    vault:['vaultVent','railRun','paper1','camera','register','verified','counter']
  }
  const played=[]
  s.mode='finale';s.finalAt=20
  for(let i=0;i<144;i++){
    s.t=s.finalAt+i/24
    soundscape(s,history,(name,...args)=>{played.push(name);return at(name,...args)},at)
  }
  for(const id of targets[op])assert(seen.has(id),op+' / '+id)
  const finalCue={tower:'squelch',depot:'coupler',port:'shipHorn',tunnel:'capsuleCatch',vault:'verified'}[op]
  assert.equal(played.filter(key=>key===finalCue).length,1,op+' / '+finalCue)
  events.length=0
  for(let i=0;i<6/scoreStep(s);i++)playScore(i,s,1,note)
  assert.equal(events.filter(([name])=>name===q.lead).length,4)
  console.log(q.title,q.bpm,'BPM ·',map.steps.length,'Funkszenen · Abschluss',seconds(op+'Final').toFixed(2),'s')
}
assert.equal(music.size,5)
console.log(total,'Bedienstellen geprüft,',effects.size,'verschiedene Raum- und Aktionsgeräusche.')

if(process.argv[2]==='--blind'){
  const path=process.argv[3]
  assert(path?.toLowerCase().endsWith('.wav'))
  const names=[...classes]
  for(let i=names.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[names[i],names[j]]=[names[j],names[i]]
  }
  const header=readFileSync(new URL('../audio/werk.wav',import.meta.url)).subarray(0,44)
  const mix=Buffer.alloc(names.length*2*sr*2)
  names.forEach((id,i)=>{
    const sample=fx[id+Math.floor(Math.random()*4)]
    Buffer.from(sample.buffer,sample.byteOffset,sample.byteLength).copy(mix,(i*2+.2)*sr*2)
  })
  header.writeUInt32LE(36+mix.length,4);header.writeUInt32LE(mix.length,40)
  writeFileSync(path,Buffer.concat([header,mix]),{flag:'wx'})
  writeFileSync(path+'.txt',names.join('\n')+'\n',{flag:'wx'})
}
