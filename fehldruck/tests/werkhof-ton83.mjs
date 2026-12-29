// Aus denselben PCM-Daten wie der Mixer kurze Monosignale summieren.
// Prüft die Quellnamen, die Abspielgeschwindigkeit und die Hüllkurven
// auch für Signale, die im ersten Gefecht noch nicht auftreten.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {hofruf88} from '../audio/hofruf88.js'
import {hofruf87} from '../audio/hofruf87.js'
import {hofruf86} from '../audio/hofruf86.js'
import {hofruf85} from '../audio/hofruf85.js'
import {hofruf84} from '../audio/hofruf84.js'
import {werkhofKlang} from '../audio/werkhof83.js'
import {werk} from '../audio/werk.js'
import {handgriffe} from '../audio/handgriffe.js'
import {installNight} from '../audio/nachtsatz.js'
import {installArsenal} from '../arsenalklang.js'

const clips=new Map(),hz=32000
const ctx={createBuffer(_,size,sampleRate){
 const v=new Float32Array(size)
 return {sampleRate,getChannelData:()=>v}
}}
for(const install of [handgriffe,installNight,installArsenal])install(ctx,clips)
const wav=readFileSync(new URL('../audio/werk.wav',import.meta.url))
const start=wav.indexOf('data')+8
assert(start>=44)
assert.equal(wav.readUInt32LE(24),hz)
assert.equal(wav.readUInt16LE(34),16)
const ausgabe=new Map()
for(const [name,teile] of Object.entries(werkhofKlang)){
 const mix=new Float32Array(hz*4)
 for(const [id,ab,rate,pegel,anteil=1] of teile){
  if(!clips.has(id)){
   assert(werk[id],id)
   const [pos,n]=werk[id],b=ctx.createBuffer(1,n,hz),v=b.getChannelData(0)
   for(let j=0;j<n;j++)v[j]=wav.readInt16LE(start+2*(pos+j))/32768
   clips.set(id,b)
  }
  const b=clips.get(id),v=b.getChannelData(0)
  assert(rate>0&&pegel>0&&anteil>0&&anteil<=1&&ab>=0)
  const k=b.sampleRate/hz*rate,abSample=Math.round(ab*hz)
  const n=Math.ceil(v.length*anteil/k)
  assert(Number.isFinite(n)&&abSample+n<=mix.length,name+' · '+id)
  let energie=0
  for(let j=0;j<n;j++){
   const a=v[Math.floor(j*k)]*pegel
   mix[abSample+j]+=a
   energie+=a*a
  }
  assert(energie>.001,name+' · '+id)
 }
 assert(mix.every(Number.isFinite)&&mix.some(x=>Math.abs(x)>.01),name)
 for(const [alt,spur] of ausgabe)assert(!spur.every((v,i)=>v===mix[i]),alt+' = '+name)
 ausgabe.set(name,mix)
}
assert.equal(ausgabe.size,215)
for(const [nr,clips,anzahl] of [[84,hofruf84,10],[85,hofruf85,12],[86,hofruf86,12],[87,hofruf87,12],[88,hofruf88,12]]){
const funk=readFileSync(new URL('../audio/hofruf'+nr+'.wav',import.meta.url))
assert.equal(funk.readUInt32LE(24),16000)
assert.equal(Object.keys(clips).length,anzahl)
let cursor=0
for(const [key,[offset,n]] of Object.entries(clips)){
 assert.equal(offset,cursor)
 assert(n>=8000&&n<60000,key)
 assert(funk.subarray(44+2*offset,44+2*(offset+n)).some(a=>a!==0),key)
 cursor+=n
}
assert.equal(cursor*2+44,funk.length)
}
console.log('Werkhof 8.8 · 58 Funkmeldungen und',ausgabe.size,'verschiedene Signale mit allen Tonquellen geprüft')
