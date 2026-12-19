// PCM-Inventar, Einsätze, Hüllkurven und eine optionale Blindprobe im WAV-Format.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {werk} from '../audio/werk.js'
import {stimmen} from '../audio/stimmen.js'
import {lines} from '../dialogue.js'
import {orchestrate, measure} from '../audio/partitur.js'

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
const texts=Object.values(lines).flat().filter(([role])=>role&&role!=='Ted')
assert.equal(texts.length,Object.keys(spoken).length)
for(const [name,text] of texts)assert(spoken[name+'/'+text],text)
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

const weapons=['pistol','quiet','mp','bow','revolver','rifle','pump','carbine']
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
const classes=weapons.filter(k=>k!=='quiet')
const takes=classes.flatMap(id=>[0,1,2,3].map(index=>({id,index,vector:timbre(fx[id+index])})))
let correct=0
for(const unknown of takes){
  const candidates=takes.filter(t=>t.index!==unknown.index)
  const distance=t=>t.vector.reduce((a,v,j)=>a+(v-unknown.vector[j])**2,0)
  candidates.sort((a,b)=>distance(a)-distance(b))
  if(unknown.id===candidates[0].id)correct++
}
console.log('Klangvergleich über 140 ms ohne Pegel und Gesamtlänge:',correct,'von',takes.length,'richtig zugeordnet')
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
console.log(Object.keys(fx).length,'Geräusche und Instrumente,',texts.length,'gesprochene Zeilen. Taktwechsel und Stille bestanden.')

if(process.argv[2]==='--blind'){
  const path=process.argv[3]
  assert(path?.toLowerCase().endsWith('.wav'))
  const names=weapons.filter(x=>x!=='quiet')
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
