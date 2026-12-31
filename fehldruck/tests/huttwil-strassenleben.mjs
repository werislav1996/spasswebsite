// node fehldruck/tests/huttwil-strassenleben.mjs
// Echte Karten und dieselbe Reihenfolge der Kollisionsgeometrie wie im Spiel.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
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
const verteiler=strassenrand(model).filter(p=>p.kasten)
const {gaerten}=grundstuecke(model)
const homes=homeVisits(model)
vorplatzautos(model,homes)

// Alle zuvor begehbaren Punkte im Türbereich und in der Blickachse
// zwischen Hausansicht und Eingang müssen begehbar bleiben.
const frei=[]
for(const {axis,site} of [...homes.values()].flat()){
 const a=axis.x-site.x,b=axis.z-site.z,n=Math.ceil(Math.hypot(a,b)/.28)
 for(let i=0;i<n;i++){
   const x=site.x+i*a/n,z=site.z+i*b/n
   if(floor.valid(x,z))frei.push([x,z])
 }
 for(let i=1;i<=12;i++){
   const x=axis.x-axis.dz*.22*i,z=axis.z+axis.dx*.22*i
   if(floor.valid(x,z))frei.push([x,z])
 }
}
let teile=0,glas=0
for(const typ of ['box','cyl','ell','wire'])kit[typ]=(...a)=>{
 assert(a.every(Number.isFinite))
 if(typ==='wire')assert(Math.hypot(a[0]-a[3],a[1]-a[4],a[2]-a[5])>.01&&a[6]>.005)
 else assert(Math.min(...a.slice(3,6))>.005)
 if(typ==='ell'&&a[7]===34)glas++
 teile++
}
const {laternen,spiegel,briefkaesten,container}=strassenleben(model,guide,homes)
// Die Nahansichten dürfen beim Schutz der Kamerastandorte nicht ihr
// eigenes Motiv verdrängen. Das Ziel muss vor der Kamera liegen.
for(const [name,gruppe] of [['Spiegel',spiegel],['Laterne',laternen],['Briefkasten',briefkaesten],
   ['Container',container],['Stromkasten',verteiler],['Grill',gaerten.filter(g=>g.motiv==='Smoker')],
   ['Trampolin',gaerten.filter(g=>g.kind==='Trampolin')],['Wippe',gaerten.filter(g=>g.motiv==='Wippe')]]){
 const {x,z,yaw}=places.find(p=>p.name===name)
 assert(floor.valid(x,z),name)
 assert(gruppe.some(p=>{
   const u=p.x-x,v=p.z-z,len=Math.hypot(u,v)
   return len<18&&u*Math.sin(yaw)-v*Math.cos(yaw)>len*.92
 }),name+' fehlt im Blickfeld')
}
assert(teile>8000&&teile<19000)
assert(laternen.length>320&&new Set(laternen.map(p=>p.strasse)).size>45)
assert(spiegel.length>=7&&spiegel.length<=30)
assert.equal(glas,spiegel.length)
assert(briefkaesten.length>=55&&container.length>=30)
for(const obj of [laternen,briefkaesten,container,verteiler])assert.equal(new Set(obj.map(p=>p.art)).size,3)
for(const p of [...laternen,...spiegel,...container,...briefkaesten]){
 assert(floor.occupied(p.x,p.z,.04))
 assert.equal(ways.cover(p.x,p.z),p.belag)
 assert(['garden','paved','yard'].includes(p.belag))
 for(const [u,v] of p.ring){
   assert(!model.footEdge(u,v,.22))
   assert.equal(ways.cover(u,v),p.belag)
   assert(Math.abs(p.y-paths.height(u,v))<.1)
 }
}
for(const {entry} of briefkaesten){
 assert(model.numbers.has(entry)&&!model.numbers.get(entry).wallBox)
 assert(!model.porches.some(p=>p.mail&&p.entry===entry))
}
assert.equal(briefkaesten.length,new Set(briefkaesten.map(p=>p.entry)).size)
for(const {x,z,belag} of container)assert(belag!=='garden'&&!floor.valid(x,z))
for(const [x,z] of frei)assert(floor.valid(x,z),'Zugang zugestellt bei '+x+'/'+z)
for(const g of guide.list)assert(floor.valid(g.site.x,g.site.z),g.name)
// Auch die Achsen der offengehaltenen Tore und die Einfahrt beim
// Badi-Parkplatz gehören zu den freien Durchgängen.
for(const [x,z,a] of [[567.93,65.21,.84],[599.42,98.21,.749],[726.47,-98.06,.891]]){
 for(let i=-5;i<5;i+=.12)assert(floor.valid(x+i*Math.sin(a),z-i*Math.cos(a)),'Durchgang '+x+'/'+z)
}
console.log({laternen:laternen.length,spiegel:spiegel.length,briefkaesten:briefkaesten.length,
 container:container.length,stromkaesten:verteiler.length,teile,zugangspunkte:frei.length})
