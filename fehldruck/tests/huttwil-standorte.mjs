// node fehldruck/tests/huttwil-standorte.mjs
// Echte Karten und dieselbe Reihenfolge der Kollisionsgeometrie wie im Spiel.
import {standorte,ansicht} from "../huttwil/standorte.js"
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadBuildings} from '../huttwil/buildings.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {ground} from '../huttwil/ground.js'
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
import {hausgarten} from '../huttwil/hausgarten.js'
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
strassenrand(model)
grundstuecke(model)
const homes=homeVisits(model)
vorplatzautos(model,homes)
strassenleben(model,guide,homes)
hausgarten(model,guide,homes)

// Auch auf ansteigenden Strassen beziehen sich Sockel und
// Verschmutzung auf die Höhe an der jeweiligen Gebäudeecke.
let mauern=0
for(const {name,geometry:g} of model.root.children)if(name==='Huttwil · Häuser'){
 const p=g.getAttribute('position'),pigment=g.getAttribute('pigment')
 const h=g.getAttribute('ueberBoden')
 assert.equal(p.count,h.count)
 for(let i=0;i<h.count;i++){
   assert.ok(Number.isFinite(h.getX(i)))
   if(pigment.getW(i)!==30)continue
   if(i%47===0){
     const soll=p.getY(i)-paths.height(p.getX(i),p.getZ(i))
     assert.ok(Math.abs(h.getX(i)-soll)<.0001)
   }
   mauern++
 }
}
assert.ok(mauern>30000)
const alle=new Set(),typen={}
let min=Infinity
assert.equal(guide.list.length,90)
for(const s of guide.list){
 const punkte=standorte(model,guide,s)
 assert.equal(punkte.length,5,s.name)
 for(const [i,p] of punkte.entries()){
   const name=s.name+' '+'ABCDE'[i]
   assert.equal(guide.nearest(p.x,p.z),s.name)
   assert.equal(ways.cover(p.x,p.z),p.typ)
   assert.ok(floor.valid(p.x,p.z),name)
   typen[p.typ]=(typen[p.typ]??0)+1
   alle.add([p.x.toFixed(2),p.z.toFixed(2)].join('/'))
   for(const q of punkte.slice(0,i))min=Math.min(min,Math.hypot(q.x-p.x,q.z-p.z))
   const hin=ansicht(p),retour=ansicht(p,true)
   assert.equal(hin.x,retour.x)
   assert.equal(hin.z,retour.z)
   assert.ok(Math.abs(retour.yaw-hin.yaw-Math.PI)<1e-10)
   for(const v of [hin,retour]){
     assert.ok(Math.abs(v.pitch)<.24)
     const q={...v},dx=Math.sin(q.yaw)*5,dz=-Math.cos(q.yaw)*5
     floor.walk(q,dx,dz)
     assert.ok(Math.hypot(q.x-v.x-dx,q.z-v.z-dz)<.005,name+' vorwärts')
     floor.walk(q,-dx,-dz)
     assert.ok(Math.hypot(q.x-v.x,q.z-v.z)<.005,name+' zurück')
   }
 }
}
assert.equal(alle.size,450)
assert.ok(min>8)
console.log('Mauerecken',mauern,'Standorte',alle.size,'Mindestabstand',min,'Blickrichtungen',alle.size*2,typen)
