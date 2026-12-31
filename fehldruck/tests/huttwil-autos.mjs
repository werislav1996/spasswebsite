// node fehldruck/tests/huttwil-autos.mjs
// Echte Karten und dieselbe Reihenfolge der Kollisionsgeometrie wie im Spiel.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadBuildings} from '../huttwil/buildings.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {ground} from '../huttwil/ground.js'
import {waterways} from '../huttwil/water.js'
import {uferleben} from '../huttwil/uferleben.js'
import {bodenkontakt} from '../huttwil/bodenkontakt.js'
import {fahrzeuge,fahrzeugtypen} from '../huttwil/fuhrpark.js'
import {fahrzeuggruppe,zeichneAutos} from '../huttwil/karosserie.js'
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
const privat=vorplatzautos(model,homes)
assert(new Set(privat.map(c=>c.typ.id)).size>=18)
for(const {point,typ} of privat){
 for(const sign of [-1,1])for(const side of [-1,1]){
   const [x,,z]=point(sign*(typ.l/2+.04),0,side*(typ.w/2+.1))
   assert(['yard','paved'].includes(ways.cover(x,z)))
   assert(!model.footEdge(x,z,.28))
 }
}

const autos=fahrzeuge(floor)
assert(autos.length>=580)
const kennzeichen=new Set(),muster=new Map()
const anzahl=key=>new Set(autos.map(c=>c[key])).size
for(const [index,auto] of autos.entries()){
 const {typ,x,z,bezirk,nr,point,feder}=auto
 assert(!kennzeichen.has(bezirk+nr))
 kennzeichen.add(bezirk+nr)
 assert(!floor.valid(x,z),'Parkplatz mit Auto begehbar')
 assert(typ.l>typ.stand+2*typ.r&&typ.h>typ.g+.36)
 assert(typ.rb>typ.back&&typ.rf<typ.front&&typ.back>=-typ.l/2&&typ.front<typ.l/2)
 for(const nachbar of autos.slice(0,index))
   if(nachbar.typ.id===typ.id)assert(Math.hypot(x-nachbar.x,z-nachbar.z)>=7.5,'Doppelte Silhouette in einer Reihe')
 muster.set(typ.id,auto)
 for(let i=0;i<4;i++){
   const [x,y,z]=point((i<2?-.5:.5)*typ.stand,feder[i],(i%2?1:-1)*(typ.w/2-.095))
   assert(Math.abs(paths.height(x,z)-y)<.0001,'Radaufstand')
   assert(Math.abs(feder[i])<=.062,'Fahrzeug auf einer Geländekante')
 }
}
assert.equal(muster.size,fahrzeugtypen.length)
assert(muster.size>=36&&anzahl('farbe')>=60&&anzahl('felge')===8&&anzahl('sitz')===5)
assert.equal(anzahl('aufsatz'),8)
// Die vier Wagen gegenüber dem Bahnhof müssen mit der ganzen
// Karosserie innerhalb der gelben Markierungen stehen. Gegenrichtung
// und Winkel der schrägen Stellplätze ergeben sich aus der Feldkante.
for(const [x,z,b,h,p,q,n,slots] of [
 [-322.5,-205.9,-1.8,11.4,-4.4,-.7,5,[1,3]],
 [-317.3,-205.4,-2.3,15.1,4.8,1.1,6,[1,3]]]){
 const det=b*q-p*h
 for(const slot of slots){
   const f=(slot+.5)/n
   const platz=autos.filter(a=>Math.hypot(a.x-x-b*f-p/2,a.z-z-h*f-q/2)<.1)
   assert.equal(platz.length,1,'Parkfeld am Bahnhof '+x+' / '+slot)
   const {point,typ}=platz[0]
   for(const u of [-1,1])for(const v of [-1,1]){
     const [a,,c]=point(u*typ.l/2,0,v*typ.w/2)
     const laengs=((a-x)*q-(c-z)*p)/det*n-slot
     const quer=(b*(c-z)-h*(a-x))/det
     assert(laengs>.02&&laengs<.98&&quer>.01&&quer<.99,'Parklinie am Bahnhof '+x+' / '+slot)
   }
 }
}
// Der Kontakt orientiert sich an der realen Achse und dem Radstand.
// Der Wechsel der Abstandskarte darf keine Sprünge verursachen.
const licht=bodenkontakt(THREE,buildings,floor)
const {kontaktDruck:{value:textur},kontaktEcke:{value:ecke}}=licht.uniforms
const {data,width:n}=textur.image
const lese=(x,z)=>data[Math.floor((z-ecke.y)*n/64)*n+Math.floor((x-ecke.x)*n/64)]
for(const auto of muster.values()){
 const {x,z,point,typ}=auto
 licht.update(x,z)
 const version=textur.version
 licht.update(x,z)
 assert.equal(textur.version,version)
 const messung=()=>{
   const reifen=[]
   for(const d of [-1,1])for(const f of [-1,1]){
     const [u,,v]=point(d*typ.stand/2,0,f*(typ.w/2-.095))
     reifen.push(lese(u,v))
   }
   return reifen
 }
 const reifen=messung()
 assert(lese(x,z)>=92&&reifen.every(p=>p>114),'Reifenkontakt '+typ.name)
 licht.update(x+16,z)
 assert.deepEqual(messung(),reifen,'Gleiche Phase bei Kachelwechsel')
}
{
 const test=bodenkontakt(THREE,[{rings:[[1,1,4,1,4,4,1,4]]}],{})
 test.staemme([{ox:-16,oz:-16,items:[{x:-3,z:-3,h:12}]}],16)
 test.update(0,0)
 const pixel=(x,z)=>test.uniforms.kontaktDruck.value.image.data[(z+32)*8*n+(x+32)*8]
 assert(pixel(2,1)>50&&pixel(2,0)===0&&pixel(-3,-3)>68&&pixel(-1,-1)===0)
}
const stufen=[]
for(const level of [1,2,3]){
 const gruppe=fahrzeuggruppe(THREE,model.material,[...muster.values()],level)
 assert.equal(gruppe.children.length,level===3?2:1)
 let count=0
 for(const m of gruppe.children){
   const {position,lack,normal}=m.geometry.attributes
   assert(lack.normalized&&lack.itemSize===4&&lack.count===position.count)
   assert(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite))
   assert(m.geometry.boundingSphere.radius>0)
   if(m.name==='Autoscheiben')assert.equal(lack.array[3],55)
   count+=position.count/3
 }
 stufen.push(Math.ceil(count/muster.size))
}
console.log('Autos',autos.length,'davon auf Hausvorplätzen',privat.length,'Profile',muster.size,'Farben',anzahl('farbe'),'Felgen',anzahl('felge'),'Ø Dreiecke',stufen)
assert(stufen[0]<stufen[1]&&stufen[1]<stufen[2]&&stufen[2]<3200)
const root=new THREE.Group()
const zeichnen=zeichneAutos({...model,root})
zeichnen(autos[0].x,autos[0].z)
const zahl=root.children.length
assert(zahl>0&&root.children.some(g=>g.children.length===2))
zeichnen(10000,10000)
assert.equal(root.children.length,0)
zeichnen(autos[0].x,autos[0].z)
assert.equal(root.children.length,zahl)
