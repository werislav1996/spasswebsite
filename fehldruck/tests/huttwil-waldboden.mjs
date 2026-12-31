// node fehldruck/tests/huttwil-waldboden.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadBuildings} from '../huttwil/buildings.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {ground} from '../huttwil/ground.js'
import {prepareGardens,keepClear} from '../huttwil/gardens.js'
import {byGarage} from '../huttwil/eichenweg.js'
import {naturboden} from '../huttwil/waldboden.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [buildings,{height},ways,trees]=await Promise.all([
 loadBuildings(),loadTerrain(),loadWays(),readFile(new URL('../huttwil/data/trees.json',import.meta.url)).then(JSON.parse)
]).finally(()=>{globalThis.fetch=original})
const walk=sidewalks(ways,height)
const model={ways,trees,height:walk.height,ground:ground(buildings,walk.height,walk.passable)}
prepareGardens(model)
const malen=naturboden(model,32,(x,z,r)=>!keepClear(x,z,r)&&!byGarage(x,z,r))
const blueten=new Set([0xfff7e3,0xf5c62d,0x8278cc,0xcd4932,0xd493b3])
const halme=new Set([0x617f35,0x738833,0x8c9745,0x9da545,0xa6ae56,0xb2ab63])
const hoch=new Set(),farben=new Set()
const offset=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3()
let stock=0,totholz=0,unterholz=0,spitzen=0,zahl=0,max=0,triebe=0
// In Wald, Obstwiese und Hanglagen auch die äusseren Spitzen gegen
// Wege, befestigte Flächen und Wasser prüfen. Die letzte Gruppe liegt
// im Städtli und muss ohne Waldboden und Wiesenblumen bleiben.
for(const [X,Z] of [[1409,362],[-91,141],[-1766,-712],[318,2306],[-1820,-1104],[10,-202]]){
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   let anzahl=0
   malen((p,q,r,c)=>{
     offset.set(...p)
     a.set(...q).sub(offset);b.set(...r).sub(offset)
     assert(a.cross(b).lengthSq()>1e-20,'Ungültiges Dreieck in der Krautschicht')
     if(blueten.has(c))farben.add(c)
     if(c===0xa48252)stock++
     if(c===0xab9061)totholz++
     if(c===0x63472f)unterholz++
     if(c===0x536331)triebe++
     for(const [x,y,z] of [p,q,r]){
       const h=y-walk.height(x,z)
       if(h<=.035)continue
       const art=ways.cover(x,z)
       assert(art==='field'||art==='forest','Bewuchs auf '+art+' bei '+x+' / '+z)
       if(halme.has(c)&&h>.07)hoch.add(Math.floor(h*10))
       spitzen++
     }
     anzahl++
   },Math.floor(X/32)+i,Math.floor(Z/32)+j)
   if(X===10)assert.equal(anzahl,0)
   max=Math.max(max,anzahl)
   zahl++
 }
}
assert.equal(farben.size,5)
assert(hoch.size>=5&&stock>0&&totholz>0&&unterholz>0)
assert(triebe>50)
console.log('Junge Ruten an Lichtungen und Waldrändern',triebe)
assert(max<20000&&spitzen>150000)
console.log('Wald und Wiesen ·',zahl,'Kacheln,',spitzen,'Eckpunkte über Boden,',farben.size,'Blütenfarben,',hoch.size,'Höhenklassen, max.',max,'Dreiecke je Kachel')
