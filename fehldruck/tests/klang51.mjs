import assert from 'node:assert/strict'
import {reaktionsbank,schmerzArt,geraeusch} from '../audio/reaktion51.js'
const clips=new Map()
reaktionsbank({createBuffer(n,length,hz){
 assert.equal(n,1);assert.equal(hz,32000)
 const pcm=new Float32Array(length)
 return {getChannelData:()=>pcm}
}},clips)
const probes=new Set()
for(const [name,b] of clips){
 const pcm=b.getChannelData(0)
 assert(pcm.every(q=>Number.isFinite(q)&&Math.abs(q)<.72),name)
 assert(pcm.reduce((sum,q)=>sum+q*q,0)/pcm.length>.0005,name)
 assert(pcm[0]===0&&pcm.at(-1)===0,name)
 probes.add(pcm.slice(680,811).join())
}
assert.equal(probes.size,31)
for(const key of ['arm','bein','kurz','bauch','atem','husten','schreck','ruf'])
 for(const i of [0,1])assert(clips.has('r51'+key+i))
for(const q of ['knee','thigh','foot','shin'])assert.equal(schmerzArt(q),'bein')
for(const q of ['shoulder','hand','forearm','upperarm'])assert.equal(schmerzArt(q),'arm')
for(const art of ['magazin','platte','tasche','splitter'])assert(clips.has('r51'+geraeusch('teilFall',{art})))
for(const surface of ['metal','glass','concrete','wood'])assert(clips.has('r51'+geraeusch('anprall51',{surface})))
console.log('31 unterschiedliche Monoquellen mit korrekter Zuordnung und Pegelreserve.')
