// node fehldruck/tests/huttwil-grundstuecke.mjs
// Echte Karten und dieselbe Reihenfolge der Kollisionsgeometrie wie im Spiel.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadBuildings} from '../huttwil/buildings.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {ground} from '../huttwil/ground.js'
import {uferleben} from '../huttwil/uferleben.js'
import {waterways} from '../huttwil/water.js'
import {drawHouses} from '../huttwil/houses.js'
import {drawMarkings} from '../huttwil/markings.js'
import {landmarks} from '../huttwil/landmarks.js'
import {streetLife} from '../huttwil/streetlife.js'
import {athletics} from '../huttwil/sportsground.js'
import {addWalls,prepareGardens} from '../huttwil/gardens.js'
import {gardenSeats} from '../huttwil/courts.js'
import {hofdetails} from '../huttwil/hofdetails.js'
import {streets,streetSigns} from '../huttwil/streets.js'
import {strassenrand} from '../huttwil/strassenrand.js'
import {grundstuecke} from '../huttwil/grundstuecke.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [buildings,terrain,ways,trees]=await Promise.all([
 loadBuildings(),loadTerrain(),loadWays(),readFile(new URL('../huttwil/data/trees.json',import.meta.url)).then(JSON.parse)
]).finally(()=>{globalThis.fetch=original})
const paths=sidewalks(ways,terrain.height)
const floor=ground(buildings,paths.height,paths.passable)
const noop=()=>{}
const kit=new Proxy({begin:()=>new THREE.Group(),stamp:()=>[0,0,1,1]},{get:(obj,key)=>obj[key]??noop})
const model={buildings,trees,ways,ground:floor,height:paths.height,kit,
 THREE,root:new THREE.Group(),material:()=>new THREE.MeshBasicMaterial()}
paths.draw(model)
waterways(model)
uferleben(model)
drawHouses(model)
drawMarkings(model)
landmarks(model)
streetLife(model)
athletics(model)
addWalls(model)
gardenSeats(model)
prepareGardens(model)
const seiten=new Map(hofdetails(model).map(p=>[p.id,p]))
const guide=streets(ways,floor,paths.height)
streetSigns(model,guide.list)
strassenrand(model)

// Jede Stellfläche vor dem Eintrag ins Kollisionsnetz prüfen.
const block=floor.block
let teile=0,flaechen=0
floor.block=ring=>{
 for(let i=0;i<ring.length;i+=2){
   const x=ring[i],z=ring[i+1]
   assert.equal(ways.cover(x,z),'garden')
   assert(!floor.occupied(x,z,.32))
   assert(!model.footEdge(x,z,.32))
 }
 block(ring)
 flaechen++
}
for(const type of ['box','cyl','ell','halo','wire'])kit[type]=(...p)=>{
 assert(p.slice(0,8).every(Number.isFinite))
 if(type==='wire'){
   assert(Math.hypot(p[0]-p[3],p[1]-p[4],p[2]-p[5])>.002&&p[6]>.002)
 }else assert(Math.min(...p.slice(3,6))>.002)
 teile++
}
const {gaerten,waende}=grundstuecke(model)
assert(!model.hofseiten)
assert.equal(gaerten.length,flaechen)
assert(teile>18000&&teile<27000)
assert(gaerten.length>320)
assert.equal(new Set(gaerten.map(g=>g.id)).size,gaerten.length)
const formen=new Set(gaerten.map(g=>g.kind))
assert.equal(formen.size,12)
for(const art of formen){
 const motive=new Set(gaerten.filter(g=>g.kind===art).map(g=>g.motiv))
 assert.equal(motive.size,2,art)
 assert(motive.has(art))
}
const motive=new Set(gaerten.map(g=>g.motiv))
assert.equal(motive.size,24)
for(const g of gaerten){
 assert.equal(ways.cover(g.x,g.z),'garden')
 assert(floor.occupied(g.x,g.z,.1))
 assert(g.high-g.low<=.235)
 for(const h of gaerten){
   if(g===h)continue
   assert(Math.hypot(h.x-g.x,h.z-g.z)>=(h.kind===g.kind?49:12))
 }
}
const zaeune=model.edges.filter(e=>e.zaun)
assert.equal(new Set(zaeune.map(e=>e.zaun.typ)).size,7)
assert(zaeune.length>2000)
for(const e of zaeune){
 assert.equal(e.kind,2)
 assert(e.zaun.hoch>.81&&e.zaun.hoch<1.13)
}

for(const {id,kind,u,w,index,row,top,high} of waende){
 const part=seiten.get(id),{f}=part.s
 assert(!f.belegt)
 assert(top<high)
 assert(Math.abs(u-part.u)>(w+(part.w??part.width))/2)
 if(kind==='Fenster'){
   assert.notEqual(index,part.index)
   assert(f.windowRows[index]>row)
   assert(Math.abs((index+.5)*f.pitch-(f.shift??0)-u)<1e-5)
   assert(top<f.clear(u,w/2+.035))
 }
}
const fenster=waende.filter(e=>e.kind==='Fenster'),rohre=waende.filter(e=>e.kind==='Fallrohr')
assert(fenster.length>610&&rohre.length>370)
assert.equal(new Set(fenster.map(e=>e.style)).size,4)
console.log({gaerten:gaerten.length,motive:motive.size,zaunarten:new Set(zaeune.map(e=>e.zaun.typ)).size,zaunmeter:Math.round(zaeune.reduce((s,e)=>s+e.len,0)),
 fenster:fenster.length,fallrohre:rohre.length,rinnen:rohre.filter(e=>e.rinne).length,teile})
