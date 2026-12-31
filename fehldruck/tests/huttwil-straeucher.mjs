// node fehldruck/tests/huttwil-straeucher.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {loadWays} from '../huttwil/ways.js'
import {ground} from '../huttwil/ground.js'
import {prepareGardens} from '../huttwil/gardens.js'
import {strauch} from '../huttwil/straeucher.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const ways=await loadWays().finally(()=>{globalThis.fetch=original})
// Alle Kammpunkte auf Rasen prüfen, auch die später wegen Hausvorbauten
// verworfenen. Zum Vergleichen der Asthöhen ist der Geländesockel eben.
const height=()=>0
const model={ways,height,ground:ground([],height)}
prepareGardens(model)
const formen=new Set(),farben=new Set()
let insgesamt=0,weg=0,nah=0,fern=0
for(const [X,Z,H] of ways.land.shrubs){
 const x=X/4,z=Z/4,h=H/10
 if(ways.cover(x,z)!=='garden')continue
 const kante=model.footEdge(x,z,1.25)
 if(kante)weg++
 insgesamt++
 const ecken=new Set()
 let oben=-Infinity,unten=Infinity
 const dreieck=(a,b,c,farbe)=>{
   const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],p=c[0]-a[0],q=c[1]-a[1],r=c[2]-a[2]
   if(!((v*r-w*q)**2+(w*p-u*r)**2+(u*q-v*p)**2>1e-24))assert.fail('Dreieck bei '+[x,z,h,a,b,c])
   ecken.add(a);ecken.add(b);ecken.add(c)
   farben.add(farbe)
 }
 const art=strauch((...a)=>{nah++;dreieck(...a)},model,x,z,h,true)
 formen.add(art)
 assert.equal(strauch((...a)=>{fern++;dreieck(...a)},model,x,z,h,false),art)
 for(const [u,y,v] of ecken){
   oben=Math.max(oben,y);unten=Math.min(unten,y)
   assert(Number.isFinite(u+y+v))
   if(kante)assert(!['path','walk'].includes(ways.cover(u,v)),'Gehweg '+[x,z,u,v])
 }
 assert.equal(oben,h)
 assert(unten<0)
}
assert.equal(formen.size,12)
assert(farben.size>380)
assert(insgesamt>12000&&weg>100)
assert(fern<insgesamt*48&&nah<insgesamt*181)
console.log({insgesamt,weg,wuchsformen:formen.size,farbtoene:farben.size,nah,fern})
