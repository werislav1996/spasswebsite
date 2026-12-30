import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadTerrain,terrainStep} from '../huttwil/terrain.js'
import {decodeBuildings,loadBuildings} from '../huttwil/buildings.js'
import {loadWays} from '../huttwil/ways.js'
import {contains,places,ground} from '../huttwil/ground.js'
import {drawMarkings} from '../huttwil/markings.js'
const {druckbogen}=await import('../druckbogen.js')
const {landmarks}=await import('../huttwil/landmarks.js')
const {drawHouses}=await import('../huttwil/houses.js')

// Dieselben komprimierten Karten wie im Browser, ohne Netz und ohne GPU.
const fetchBefore=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [{height},buildings,ways]=await Promise.all([loadTerrain(),loadBuildings(),loadWays()])
globalThis.fetch=fetchBefore
assert.throws(()=>decodeBuildings(new ArrayBuffer(8)),/beschädigt/)
assert.equal(buildings.length,2973)
assert.equal(buildings.filter(b=>!b.rings.length).length,54)
assert.equal(ways.areas.length,2321)
assert.equal(ways.tracks.length,68)
const labels=JSON.parse(await readFile(new URL('../huttwil/data/labels.json',import.meta.url)))
assert.equal(new Set(labels.map(l=>l[0])).size,90)
for(const street of ['Bahnhofstrasse','Marktgasse'])assert(labels.some(l=>l[0]===street))
assert.equal(terrainStep(-343,-215,-400,-400),1)
assert.equal(terrainStep(-3000,2300,-3000,2200),4)
for(const x of [-800,800])for(let z=-600;z<=600;z+=4)
 assert(Math.abs(height(x-.001,z)-height(x+.001,z))<.01,'Naht am Geländerand')
for(const z of [-600,600])for(let x=-800;x<=800;x+=4)
 assert(Math.abs(height(x,z-.001)-height(x,z+.001))<.01,'Naht am Geländerand')

// Die realen Fassaden, Stützen, Bänke, Autos und der Brunnen werden mitgebaut.
const pen=new Proxy({measureText:t=>({width:t.length*24})},{get:(o,k)=>o[k]??(()=>pen)})
globalThis.document={createElement:()=>({getContext:()=>pen})}
const root=new THREE.Group(),kit=druckbogen(root,()=>'')
const floor=ground(buildings,height)
const model={root,kit,ground:floor,material:()=>new THREE.MeshBasicMaterial(),height,buildings,THREE}
drawHouses(model)
drawMarkings(model)
landmarks(model)
kit.finish()
for(const o of root.children){
 assert(o.geometry.attributes.position.array.every(Number.isFinite))
 if(o.instanceMatrix)assert(o.instanceMatrix.array.every(Number.isFinite))
}
for(const [id,x,z] of [[191613311,-360,-238],[191069470,213,-164]]){
 const house=buildings.find(b=>b.id===id)
 assert(house.rings.some(r=>contains(r,x,z)),String(id))
 assert(!floor.valid(x,z))
}
assert(!floor.valid(203.96,-140.56),'Brunnen')
assert(!floor.valid(2801,0))
assert(!floor.valid(0,-2401))
for(const p of places)assert(floor.valid(p.x,p.z),p.name)

// Zusammenhängender Weg durch die begehbare Welt mit derselben Kollisionsprüfung
// wie bei WASD. Ein Fehler an einer Kurve darf nicht am nächsten Punkt verschwinden.
const route = [[-343.5,-214.9],[-330.3,-215.9],[-302.4,-209],[-231.8,-195.2],
 [-194.4,-188.6],[-172.5,-185.3],[-158.5,-183.9],[-126.8,-182.5],[-81.1,-184.4],
 [54.4,-195],[65.8,-195.2],[85.9,-193.4],[100.9,-190.9],[110,-187.8],[131.3,-179.2],
 [199.1,-154.8],[196,-143],[193,-132],[199.1,-126.2]]

const player={...places[0]}
let distance=0
for(const [x,z] of route){
 const dx=x-player.x,dz=z-player.z
 distance+=Math.hypot(dx,dz)
 floor.walk(player,dx,dz)
 assert(Math.hypot(x-player.x,z-player.z)<.01,'Weg versperrt vor '+x+'/'+z)
}
assert.equal(places[3].name,'Brunnenplatz')
assert(Math.hypot(player.x-places[3].x,player.z-places[3].z)<.01)
assert(distance>550&&distance<600)
console.log('Huttwil · '+buildings.length+' Bauobjekte · Bahnhof bis Brunnenplatz '+distance.toFixed(1)+' m frei')
