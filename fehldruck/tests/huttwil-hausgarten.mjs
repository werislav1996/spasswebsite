// node fehldruck/tests/huttwil-hausgarten.mjs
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
const beete=hausgarten(model,guide,homes)
const strassen=new Set(beete.map(b=>b.adresse.street))
const arten=new Set(beete.map(b=>b.motiv))
assert.equal(arten.size,7)
assert.equal(new Set(beete.map(b=>b.id)).size,beete.length)
assert(beete.length>360&&strassen.size>60)
for(const [x,z] of frei)assert(floor.valid(x,z),'Zugang bei '+x+'/'+z)
for(const p of places)assert(floor.valid(p.x,p.z,p.unten),p.name)

// Auch die äussersten Blattspitzen, Steine und Randabschlüsse müssen
// auf Gartenboden liegen. Die Tessellierung ist vom Blickwinkel unabhängig.
const zellen=new Set()
let groesstes=0,dreiecke=0,hoehe=0,standorte=0
const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3()
for(const {x,z,w,d,dx,dz,laengs,quer} of beete){
 assert(Math.abs(laengs)<=.179&&Math.abs(quer)<=.151)
 for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){
   const X=x+i*w/8*dx-j*d/4*dz,Z=z+i*w/8*dz+j*d/4*dx
   assert.equal(ways.cover(X,Z),'garden')
   assert(!model.footEdge(X,Z,.326))
   assert(!floor.occupied(X,Z,.32))
 }
 zellen.add(Math.floor(x/32)*512+Math.floor(z/32))
}
const farben=new Set()
for(const k of zellen){
 const i=Math.round(k/512),j=k-512*i
 const punkte=new Set(),vorher=dreiecke
 model.hausgaerten((p,q,r,f)=>{
   a.set(...p);b.set(...q).sub(a);c.set(...r).sub(a)
   assert(b.cross(c).lengthSq()>1e-20,'Degenerierte Fläche bei '+p)
   farben.add(f)
   for(const v of [p,q,r])punkte.add(v)
   dreiecke++
 },i,j,32)
 assert(punkte.size)
 for(const [x,y,z] of punkte){
   assert.equal(ways.cover(x,z),'garden','Aussenkante bei '+x+'/'+z)
   assert(!model.footEdge(x,z,.28))
   const h=y-paths.height(x,z)
   assert(h>=-.155&&h<1.56,'Höhe bei '+x+'/'+z+': '+h)
   hoehe=Math.max(h,hoehe)
 }
 groesstes=Math.max(groesstes,dreiecke-vorher)
 standorte+=punkte.size
}
assert(farben.size>=30&&groesstes<55000)
console.log({beete:beete.length,davonAmZugang:beete.filter(b=>b.zugang).length,strassen:strassen.size,
 muster:arten.size,zugangspunkte:frei.length,standorte,dreiecke,groesstes,hoehe})
