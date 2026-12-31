import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadBuildings} from '../huttwil/buildings.js'
import {raumplaene} from '../huttwil/raumplan.js'
import {niederschlag,regenschutz} from '../huttwil/niederschlag.js'

const before=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [buildings,terrain]=await Promise.all([loadBuildings(),loadTerrain()]).finally(()=>{globalThis.fetch=before})
const schutz=regenschutz(buildings)
const haeuser=raumplaene(terrain.height)
for(const r of haeuser){
 const {x,z}=r.sicht(...r.start)
 assert(schutz(x,r.Y+1.68,z),'Dach fehlt über dem Zugang '+r.name)
 assert(!schutz(x,r.Y+90,z),'Über dem Dach '+r.name)
}
assert(schutz(-326,-4.2,-250),'PU West')
assert(schutz(-183.31,-5.01,-252),'PU Ost')
assert(!schutz(202.52,terrain.height(202.52,-124.97)+1.68,-124.97),'Brunnenplatz')
assert(schutz(469,terrain.height(469,-124)+1.68,-124),'Vordach Coop Pronto')

// Test ohne GPU. Verwendet werden die echten Kameramatrizen des Tiefenpasses.
const T=globalThis.THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(68,640/388,.07,1750)
camera.position.set(0,1.68,0)
let tiefe=0,ziel=null
const renderer={
 domElement:{height:388},
 setRenderTarget(t){ziel=t},getRenderTarget(){return ziel},
 render(s,c){
   tiefe++
   assert(s.overrideMaterial&&!s.overrideMaterial.colorWrite&&ziel.depthTexture)
   assert(c.layers.isEnabled(2)&&c.layers.isEnabled(0)&&!c.layers.isEnabled(1))
   c.updateMatrixWorld()
   const p=new T.Vector3(c.position.x+8,0,c.position.z-16).project(c)
   assert(Math.abs(p.x-.25)<1e-5&&Math.abs(p.y-.5)<1e-5)
   assert(Math.abs((p.z+1)*200-c.position.y+1)<1e-5)
 }
}
const fall=niederschlag(T,renderer,scene)
const spuren=[{x:0,z:0,dx:1,dz:0,mitte:0,b:4,len:20}]
fall.strassen({belag:{spuren}},buildings)
const schauer={regen:.83,wind:.45,zeit:2}
const winternacht={schnee:1,nacht:1,ruhig:true,zeit:23,bildzeit:12}
const feld=scene.getObjectByName('Niederschlag')
assert(feld.layers.isEnabled(1)&&!feld.layers.isEnabled(2))
fall.update(camera,{zeit:1},{})
assert(!feld.visible&&tiefe===0)
fall.update(camera,schauer,{})
assert(feld.visible&&tiefe===1&&ziel===null&&scene.overrideMaterial===null)
assert.deepEqual(fall.uniforms.fallmenge.value.toArray(),[.83,0,.83,0])
fall.update(camera,winternacht,{})
assert(feld.visible&&tiefe===1)
assert.deepEqual(fall.uniforms.fallmenge.value.toArray(),[0,1,0,1])
const zeit=fall.uniforms.fallklima.value.clone()
fall.update(camera,{...winternacht,zeit:52,wind:1},{})
assert(fall.uniforms.fallklima.value.equals(zeit))
const spur=fall.uniforms.fallspuren.value.image
const mitte=4*(spur.height/2*spur.width+spur.width/2)
assert.equal(spur.data[mitte],0)
assert(spur.data[mitte+4*spur.width*6+1]>190,'Dunkle Radspur')
assert(spur.data[mitte+4*spur.width*15]>180,'Schneerand')
camera.position.set(-326,-4.2,-250)
assert(fall.update(camera,schauer,{}))
assert.equal(tiefe,2)
fall.update(camera,schauer,{air:true})
assert(!feld.visible)
console.log('Dächer',haeuser.length,'PU West und Ost, Tankinsel, Radspuren und Tiefenkarte OK')
