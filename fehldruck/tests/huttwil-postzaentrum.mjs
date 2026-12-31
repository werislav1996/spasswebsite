// node fehldruck/tests/huttwil-postzaentrum.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadBuildings} from '../huttwil/buildings.js'
import {ground} from '../huttwil/ground.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {fronts,dress,dressShops} from '../huttwil/fronts.js'
import {shops,panes} from '../huttwil/shops.js'
import {approach} from '../huttwil/shopwalk.js'

const before=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [buildings,terrain,ways]=await Promise.all([loadBuildings(),loadTerrain(),loadWays()])
globalThis.fetch=before
const paths=sidewalks(ways,terrain.height),floor=ground(buildings,paths.height,paths.passable)
const id=1441542,gebaeude=buildings.find(g=>g.id===id)
const laden=shops.filter(s=>s.passage)
assert.equal(laden.length,4)
assert.deepEqual(laden.filter(s=>s.photo&&s.image?.startsWith('https://')).map(s=>s.name),['DIE POST','BEKB'])
const teile=[],schrift=[]
function koerper(x,y,z,w,h,d,c,m,rx=0,ry=0,rz=0){
  assert([x,y,z,w,h,d,c,rx,ry,rz].every(Number.isFinite))
  assert(Math.min(w,h,d)>.005)
  teile.push({x,y,z,h,w,d,m})
}
const kit={box:koerper,cyl:koerper,ell:koerper,sign:t=>schrift.push(t),poster(){},stamp(){},wire(){}}
const model={ways,ground:floor,kit,height:paths.height}
const posten=fronts(id)
assert.equal(posten.length,5)
const fenster=[]
for(const f of posten){
  const start=teile.length
  dress(model,f)
  for(const r of teile.slice(start))if(r.m>=36&&r.m<37)fenster.push({f,r})
}
// Glasfläche links, mittig und rechts am tatsächlich gemessenen
// Wandnetz prüfen, auch an den drei schrägen Giebeln.
const g=new THREE.BufferGeometry()
g.setAttribute('position',new THREE.BufferAttribute(gebaeude.walls,3))
const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}))
const ray=new THREE.Raycaster()
for(const {f,r} of fenster){
  const {dx,dz}=f
  for(const ort of [-.5,0,.5]){
    const u=r.w*ort
    ray.ray.origin.set(r.x+dx*u,r.y+r.h*.5+.06,r.z+dz*u)
    ray.ray.direction.set(dz,0,-dx)
    const hit=ray.intersectObject(mesh,false)[0]
    assert(hit&&hit.distance<.26,'Glas vor freiem Raum bei '+ray.ray.origin.toArray())
  }
}
assert(fenster.length>=36)
dressShops(model,id)
for(const fach of ['PostFinance','24 h','BROT','METZGEREI'])assert(schrift.includes(fach))
for(const shop of laden){
  const [x,z,X,Z]=shop.wall,L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L
  const door=panes(shop).find(p=>typeof p.type==='string')
  const a=approach(shop,floor)
  assert(floor.valid(a.x,a.z))
  for(let d=.86;d<=3.28;d+=.07)for(const v of [-.26,0,.26]){
    const u=door.u+v
    assert(floor.valid(x+dx*u-dz*d,z+dz*u+dx*d),shop.name+' Türzugang bei '+d)
  }
}
console.log('Postzäntrum ·',fenster.length,'Scheiben im Obergeschoss,',teile.length,'Körper, vier freie Zugänge')
