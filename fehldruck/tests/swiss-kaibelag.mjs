// node tests/swiss-kaibelag.mjs [<Referenzverzeichnis fehldruck>]
import './swiss-three.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const dir=process.argv[2]||'.'
const {karte}=await import(pathToFileURL(resolve(dir,'swiss-karte.js')))
const {hafenbild}=await import(pathToFileURL(resolve(dir,'swiss-seehaefen.js')))
const m=karte('swiss06')
const original=m.trottoirs.filter(a=>a.phase===2&&a.stil===17&&a.x>=1050&&a.x<=2320)
const gezeichnet=[],boxen=new Set(),leer=()=>{}
let doppelt=0
const k={flat:leer,sign:leer,wire:leer,cyl:leer,begin:()=>({add(a){if(a.name==='Hafendecke')gezeichnet.push(...a.userData.felder)}}),end:leer,box(...p){
 const id=p.join(',')
 if(boxen.has(id))doppelt++
 boxen.add(id)
}}
hafenbild(k,m,{weite:1620,fog:0x657688})
const vorher=original.map(a=>[a.x-a.w/2,a.x+a.w/2,a.z-a.d/2,a.z+a.d/2])
const belag=gezeichnet.length?gezeichnet:vorher
const flaeche=([l,r,t,b])=>(r-l)*(b-t)
const schnitt=([l,r,t,b],[L,R,T,B])=>Math.max(0,Math.min(r,R)-Math.max(l,L))*Math.max(0,Math.min(b,B)-Math.max(t,T))
const gleich=belag.flatMap((a,j)=>belag.slice(j+1).map(b=>schnitt(a,b))).filter(x=>x>1e-7)
console.log({decks:original.length,felder:belag.length,ueberlappung:gleich.length,paarweiseM2:gleich.reduce((a,b)=>a+b,0),doppelteBoxen:doppelt,boxen:boxen.size})
if(!process.argv[2]){
 assert.equal(original.length,18)
 assert.equal(gleich.length,0)
 assert.equal(doppelt,0)
 // Die beiden Platten am Slip liegen ausserhalb der drei Druckbilder.
 // uferstrasse zeichnet sie separat, boden muss sie ebenfalls auslassen.
 const slip=[[2823.3,2847,12.9,56,0],[2808.3,2824,13,41.2,0]]
 assert.deepEqual([...m.hafenDecks].filter(([l])=>l>2320),slip)
 assert.equal(m.hafenDecks.size,original.length+slip.length)
 for(const a of vorher)assert(Math.abs(flaeche(a)-belag.reduce((sum,b)=>sum+schnitt(a,b),0))<.00001)
 for(const [l,r,t,b] of belag)for(const x of [l+.0001,r-.0001])for(const z of [t+.0001,b-.0001])
  assert(vorher.some(([L,R,T,B])=>x>=L&&x<=R&&z>=T&&z<=B))
}
