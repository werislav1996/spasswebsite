// node fehldruck/tests/huttwil-wohnfenster.mjs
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
import {roofLimit} from '../huttwil/eaves.js'
import {paneMode,wohnglas} from '../huttwil/windowstyles.js'

// Genau dieselben beiden Kennbits wie in ink.js nach Float32-Transport.
// Nutzungsart und Pfosten dürfen weder den Rahmen noch den Stoff ändern.
const code=m=>Math.round((Math.fround(m)-36)*32768)
for(let profil=0;profil<4;profil++)for(let key=-1024;key<1024;key++){
 const neutral=code(paneMode(key,profil))
 assert.equal(neutral&3,0)
 assert.equal(neutral>>12,profil)
 for(const echt of [false,true]){
   const m=wohnglas(key,profil,echt)
   assert.equal(Math.round(Math.fround(m)),36)
   assert.equal(code(m),neutral+(echt?3:1))
 }
}

const before=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [buildings,terrain,ways,trees]=await Promise.all([
 loadBuildings(),loadTerrain(),loadWays(),
 readFile(new URL('../huttwil/data/trees.json',import.meta.url)).then(JSON.parse)
]).finally(()=>{globalThis.fetch=before})
const paths=sidewalks(ways,terrain.height)
const glas=[],toepfe=[],storen=[],beschlaege=[]
const noop=()=>{}
const kit=new Proxy({begin:()=>new THREE.Group(),stamp:()=>[0,0,1,1],
 box(x,y,z,w,h,d,c,m=0,tilt=0,yaw=0){
   if(Math.round(m)===36||m===8)glas.push({x,y,z,w,h,d,yaw,m})
   if(m===35&&d===.041&&w>.7)storen.push({x,y,z,w,h,d,c,yaw})
   if(c===0x343738&&h===.125&&d===.039)beschlaege.push({x,y,z})
 },
 cyl(x,y,z,w,h,d,c){
   if(w===.128&&h===.039&&d===.128)toepfe.push({x,y,z,c})
 }},{get:(obj,key)=>obj[key]??noop})
const model={buildings,trees,ways,ground:ground(buildings,paths.height,paths.passable),
 height:paths.height,kit,THREE,root:new THREE.Group(),material:()=>new THREE.MeshBasicMaterial()}
paths.draw(model)
waterways(model)
uferleben(model)
drawHouses(model)
const raeume=glas.filter(b=>Math.round(b.m)===36&&(code(b.m)&1))
const muster=new Set(raeume.map(b=>code(b.m)>>2))
assert(raeume.length>12000&&muster.size>3600)
assert(raeume.filter(b=>code(b.m)&2).length>1200)
assert(storen.length>100&&toepfe.length>150&&beschlaege.length>400)
assert(storen.every(b=>b.h>0&&b.h<2))
assert(new Set(storen.map(b=>b.c)).size>=6)
const rohre=model.regenrinnen,dach=new Map(buildings.map(b=>[b.id,b.roofs]))
const haeuser=new Set(rohre.map(r=>r.id))
assert(haeuser.size>50&&rohre.length>60)
assert(new Set(rohre.map(r=>r.farbe)).size===6)
for(const r of rohre){
 assert(r.knie>r.tief+2.14&&r.knie<r.y&&r.w>=3.49)
 assert(r.knie<roofLimit(dach.get(r.id),r.x,r.z))
 assert(r.tief<paths.height(r.x,r.z))
 for(const b of glas){
   // Engste Entfernung zum gedrehten Glasquader der Fenster und Türen.
   if(r.tief>b.y+b.h/2||b.y-b.h/2>r.knie)continue
   const x=r.x-b.x,z=r.z-b.z
   if(Math.abs(x)+Math.abs(z)>b.w+b.d+.3)continue
   const u=Math.abs(x*Math.cos(b.yaw)-z*Math.sin(b.yaw))-b.w/2
   const v=Math.abs(z*Math.cos(b.yaw)+x*Math.sin(b.yaw))-b.d/2
   assert(Math.hypot(Math.max(0,u),Math.max(0,v))>.083,'Fallrohr vor Glas an EGID '+r.id)
 }
}
console.log('Wohnfenster',raeume.length,'Ausstattungen',muster.size,'Storen',storen.length,
 'Kräutertöpfe',toepfe.length,'Bänder',beschlaege.length,'Fallrohre',rohre.length,'an Häusern',haeuser.size)
