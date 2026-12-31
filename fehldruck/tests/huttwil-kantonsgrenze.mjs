import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,roadSeams} from '../huttwil/ways.js'
import {contains} from '../huttwil/ground.js'
import {kantonsgrenze} from '../huttwil/kantonsgrenze.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [ways,{height}]=await Promise.all([loadWays(),loadTerrain()])
 .finally(()=>{globalThis.fetch=original})
const neue=ways.layers.filter(a=>a.kulisse)
assert.equal(neue.length,1)
assert.equal(neue[0].type,'road')
const [r]=neue[0].rings
assert.equal(ways.areas.length,2321)
assert.equal(ways.land.streets.length,90)
assert.deepEqual(kantonsgrenze([]),[])
assert.deepEqual(kantonsgrenze(ways.layers),[],'Bereits geschlossene Anschlüsse bleiben unangetastet')

// Die drei offenen Strassen haben zusammen vier übernommene Randstücke.
// Alle weiteren Nähte bleiben an der ursprünglichen AV-Position erhalten.
const vorher=roadSeams(ways.areas),nachher=roadSeams(ways.layers)
assert.equal(nachher.get(r).size,4)
let naehte=0
for(const [ring,indices] of nachher){
 if(ring===r)continue
 for(const i of indices)if(!vorher.get(ring)?.has(i)){
   assert(ring[i]>=2000&&ring[i]<2368&&ring[i+1]<-1310&&ring[i+1]>-1491)
   naehte++
 }
}
for(const [ring,indices] of vorher)for(const i of indices)assert(nachher.get(ring).has(i))
assert.equal(naehte,4)

// Die offizielle Huttwiler Achse endet unmittelbar hinter der Einmündung.
// Der letzte Punkt liegt jetzt in der sichtbaren Fahrbahn und bleibt
// ausserhalb des erfassten Laufbelags. Richtung und Länge bleiben erhalten.
const linie=ways.land.streets.find(e=>e.name==='Luzernstrasse').lines[0]
const ende=linie.slice(-2)
assert.deepEqual(ende,[2006.7,-1319.4])
assert(contains(r,...ende))
assert.equal(ways.cover(...ende),undefined)

// Alle 50 cm den ganzen Querschnitt auf fremde Flächen und die Mitte auf
// abrupte Höhenwechsel prüfen. Im Osten ist das Terrain ein 4-m-Raster.
let quer=0,laengs=0,letzte,proben=0
for(let x=2005;x<2800;x+=.5){
 const schnitte=[]
 for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
   if((r[i]>x)===(r[j]>x))continue
   const t=(x-r[i])/(r[j]-r[i])
   schnitte.push(r[i+1]+t*(r[j+1]-r[i+1]))
 }
 assert.equal(schnitte.length,2)
 const a=Math.min(...schnitte),b=Math.max(...schnitte),z=(a+b)/2
 assert(b-a>9.1&&b-a<11.4)
 for(let v=a+.08;v<b;v+=.21)assert.equal(ways.cover(x,v),undefined)
 const h=height(x,z)
 if(letzte!==undefined)laengs=Math.max(laengs,Math.abs(h-letzte))
 letzte=h
 quer=Math.max(quer,Math.abs(height(x,z-.42)-height(x,z+.42)))
 proben++
}
assert(quer<.13&&laengs<.079)
console.log('Luzernstrasse',naehte,'Kanten',proben,'Querprofile',quer,laengs)
