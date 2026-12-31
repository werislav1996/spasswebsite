// node fehldruck/tests/huttwil-nachtlicht.mjs
// Echte Karten und dieselbe Reihenfolge der Kollisionsgeometrie wie im Spiel.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {lichtnetz} from '../huttwil/nachtlicht.js'
import {loadBuildings} from '../huttwil/buildings.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {ground,places} from '../huttwil/ground.js'
import {waterways} from '../huttwil/water.js'
import {uferleben} from '../huttwil/uferleben.js'
import {drawHouses} from '../huttwil/houses.js'
import {drawMarkings} from '../huttwil/markings.js'
import {landmarks} from '../huttwil/landmarks.js'
import {streetLife} from '../huttwil/streetlife.js'

import {athletics} from '../huttwil/sportsground.js'
import {addWalls,prepareGardens} from '../huttwil/gardens.js'
import {gardenSeats} from '../huttwil/courts.js'
import {hofdetails} from '../huttwil/hofdetails.js'
import {strassenrand} from '../huttwil/strassenrand.js'
import {grundstuecke} from '../huttwil/grundstuecke.js'
import {streets,streetSigns,homeVisits} from '../huttwil/streets.js'
import {vorplatzautos} from '../huttwil/vorplatzautos.js'
import {strassenleben} from '../huttwil/strassenleben.js'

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
const licht=lichtnetz(THREE)
licht.erfasse(kit)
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
hofdetails(model)
const guide=streets(ways,floor,paths.height)
streetSigns(model,guide.list)
strassenrand(model)
grundstuecke(model)
const homes=homeVisits(model)
vorplatzautos(model,homes)

const {laternen}=strassenleben(model,guide,homes)
const {quellen,uniforms,update}=licht
const {lichtZellen:{value:karte},lichtUrsprung:{value:ecke},lichtUhr:{value:uhr}}=uniforms
const gruppen=Array.from({length:5},(_,i)=>quellen.filter(p=>p.gruppe===i))
console.log('Lichtquellen',quellen.length,'Strassen und Plätze, Läden, Häuser, Bahnhof und Vordächer, Gärten',gruppen.map(s=>s.length))
for(const {x,y,z,r,code} of quellen){
 assert(Number.isFinite(x+y+z+code))
 assert(1<r&&r<14)
}
assert(gruppen[0].length>=laternen.length)
assert(gruppen[1].length>=140)
assert(gruppen[2].length>=200)
assert(gruppen[3].length>=85)
assert(gruppen[4].length>=180)
for(const mast of laternen){
 const belag=paths.height(mast.x,mast.z)
 const treffer=gruppen[0].filter(q=>Math.hypot(mast.x-q.x,mast.z-q.z)<1.64&&q.y-belag>4.38)
 assert.equal(treffer.length,1,'Lampe an '+mast.strasse)
}
const ziel=places.find(p=>p.name==='Laterne')
update(ziel.x,ziel.z,12,0)
assert.equal(uhr.x,0)
assert.equal(karte.version,0,'Kein Licht-Upload bei Tageslicht')
update(ziel.x,ziel.z,20,1)
const vor=karte.version,belegt=uhr.y
const an=(x,z)=>{
 const {width,height,data}=karte.image
 const i=Math.floor((x-ecke.x)/2),j=Math.floor((z-ecke.y)/2)
 assert(i>=0&&i<height&&j>=0&&j<height)
 const k=4*(j*width+i),n=data[k+2]
 const start=4*(Math.floor(data[k+1]*height)*width+Math.floor(data[k]*width))
 assert(start+4*n<=data.length)
 return Array.from(data.slice(start,start+4*n))
}
// Beim Wechsel des 16-m-Feldes muss dasselbe Leuchtmittel zuständig bleiben.
for(const [x,z] of [[-326,-258.9],[-382,-234],[749.8,-156.5],[194.7,-117.1],[34.7,-179.5]]){
 update(x,z,20,1)
 const ort=an(x,z)
 assert(ort.some((v,i)=>i%4===0&&Math.hypot(v-x,ort[i+2]-z)<2.6))
 update(x+17,z-16,20,1)
 assert.deepEqual(ort,an(x,z))
}
assert(karte.version>vor)
const fest=karte.version
update(34.7+17,-179.5-16,2,1)
assert.equal(karte.version,fest)
assert(uhr.y<.36*belegt)
assert(uhr.z<1&&uhr.w<1)
update(34.7+17,-179.5-16,24,1)
const ende=uhr.clone()
update(34.7+17,-179.5-16,0,1)
assert(ende.sub(uhr).lengthSq()<1e-10)
karte.dispose()
