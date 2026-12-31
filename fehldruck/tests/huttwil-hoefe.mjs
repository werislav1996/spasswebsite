// node fehldruck/tests/huttwil-hoefe.mjs
// Echte Karten und dieselbe Reihenfolge der Kollisionsgeometrie wie im Spiel.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadBuildings} from '../huttwil/buildings.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {ground} from '../huttwil/ground.js'
import {waterways} from '../huttwil/water.js'
import {drawHouses} from '../huttwil/houses.js'
import {drawMarkings} from '../huttwil/markings.js'
import {landmarks} from '../huttwil/landmarks.js'
import {streetLife} from '../huttwil/streetlife.js'
import {athletics} from '../huttwil/sportsground.js'
import {addWalls,prepareGardens} from '../huttwil/gardens.js'
import {gardenSeats,hasBalcony} from '../huttwil/courts.js'
import {hofdetails} from '../huttwil/hofdetails.js'
import {roofLimit} from '../huttwil/eaves.js'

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
drawHouses(model)
drawMarkings(model)
landmarks(model)
streetLife(model)
athletics(model)
addWalls(model)
gardenSeats(model)
prepareGardens(model)

const roofs=new Map(buildings.map(b=>[b.id,b.roofs]))
const kinds={},seen=new Set(),streets=new Set()
let parts=0
kit.box=(x,y,z,w,h,d,c,mode,tilt,yaw)=>{
 assert([x,y,z,w,h,d,c,mode,tilt,yaw].every(Number.isFinite)&&Math.min(w,h,d)>.001,'Ungültiger Körper')
 parts++
}
const details=hofdetails(model)
assert.equal(hofdetails(model).length,0,'Doppelte Hofausstattung')
for(const {id,s,kind,index,u,width,w,d,level,top,cover} of details){
 const {f,p}=s
 assert(!seen.has(id)&&!f.belegt&&f.pitch>0,'Bereits bearbeitete Rückseite '+id)
 seen.add(id)
 for(const address of ways.land.addresses.get(id)??[])streets.add(address.street)
 kinds[kind]=(kinds[kind]??0)+1
 assert(Math.abs((index+.5)*f.pitch-(f.shift??0)-u)<1e-6,'Fensterachse '+id)
 assert(f.windowRows[index]>=(d?2:1),'Geschoss '+id)
 assert(top<f.clear(u,width*.5+.03),'Dachschnitt '+id)
 if(kind==='Gartentür')assert.equal(cover,'patio','Sitzplatz '+id)
 if(kind==='Tor'){
   for(const v of [.72,1.32,2.46,3.38]){
     const [x,,z]=p(u,0,v)
     assert(floor.valid(x,z),'Versperrte Zufahrt '+id)
     assert(['paved','yard','road','parking'].includes(ways.cover(x,z)),'Tor vor einer Grünfläche '+id)
   }
 }
 if(!d)continue
 if(kind==='Balkon')assert(!hasBalcony(id),'Vermessener Balkon bereits vorhanden '+id)
 for(const t of [-.5,-.25,0,.25,.5])for(const v of [.27,d*.71,d]){
   const [x,,z]=p(u+t*w,0,v)
   assert(!floor.occupied(x,z,.11),'Kollision unter Geländer '+id)
   assert(level-.2-model.height(x,z)>2.19,'Durchgangshöhe '+id)
   assert(level+1.04<roofLimit(roofs.get(id),x,z),'Geländer im Dach '+id)
 }
}
assert(seen.size>1300&&streets.size>=70&&parts<25500)
assert(kinds.Balkon>=90&&kinds.Fenstergitter>=25&&kinds.Tor>49&&kinds.Gartentür>=3)
console.log('Huttwil · Hofseiten',seen.size,'Adressstrassen',streets.size,'Körper',parts,kinds)

// Durchgehende Wege zwischen Bus, Hausperron und Bahnhofplatz.
assert(!floor.valid(-295.5,-240.02),'Buskörper durchlässig')
for(const line of [
 [[-305.6,-242.4],[-308.7,-241.76],[-314.97,-241.57],[-316.12,-240.41],[-323.82,-240.51]],
 [[-305.6,-242.4],[-300.55,-242.33],[-295.68,-242.35],[-288.62,-242.35]],
 [[-300.55,-241.82],[-300.55,-245.61]],
 [[-328,-219],[-328,-239.94]],
 [[-324.2,-219],[-324.2,-239.94]],
 [[-346.18,-224.24],[-345.76,-227.42],[-345.25,-230.85],[-343.74,-241.46],[-343.74,-246.23]]
])for(const path of [line,line.slice().reverse()]){
 const player={x:path[0][0],z:path[0][1]}
 for(const [x,z] of path.slice(1)){
   floor.walk(player,x-player.x,z-player.z)
   assert(Math.hypot(x-player.x,z-player.z)<.002,'Weg am Busplatz blockiert bei '+player.x+'/'+player.z)
 }
}
console.log('Huttwil · Busplatz und Umsteigewege beidseitig frei')
