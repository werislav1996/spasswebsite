// node fehldruck/tests/huttwil-innen.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {loadBuildings} from '../huttwil/buildings.js'
import {ground,contains,places} from '../huttwil/ground.js'
import {innenraeume} from '../huttwil/innenraeume.js'
import {portal} from '../huttwil/innenlicht.js'
import {drawHouses} from '../huttwil/houses.js'
import {druckbogen} from '../druckbogen.js'

const before=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [buildings,terrain,ways]=await Promise.all([loadBuildings(),loadTerrain(),loadWays()])
globalThis.fetch=before
const paths=sidewalks(ways,terrain.height),floor=ground(buildings,paths.height,paths.passable)
const pen=new Proxy({measureText:t=>({width:t.length*24})},{get:(o,k)=>o[k]??(()=>pen)})
globalThis.document={createElement:()=>({getContext:()=>pen})}
const root=new THREE.Group(),kit=druckbogen(root,()=>'',[],portal(THREE))
const model={root,ways,THREE,kit,buildings,ground:floor,height:paths.height,material:()=>new THREE.MeshBasicMaterial()}
paths.draw(model)
drawHouses(model)
const vorher=places.map(p=>floor.valid(p.x,p.z,p.unten))
const {raeume,update}=innenraeume(model,root)
assert.equal(raeume.length,5)
assert.deepEqual(places.map(p=>floor.valid(p.x,p.z,p.unten)),vorher)
for(const r of raeume){
 const {name,lokal,sicht}=r
 const muster=buildings.find(g=>g.id===r.id)
 const ort=(x,d)=>sicht(x,d)
 const frei=(x,d)=>{
   const p=ort(x,d)
   return floor.valid(p.x,p.z)
 }
 const besuch=sicht(...r.start)
 assert(floor.valid(r.ziel.x,r.ziel.z),name+' Eingang')
 assert(floor.valid(besuch.x,besuch.z),name+' Innenansicht')
 assert.equal(update(besuch),name)
 assert.equal(raeume.filter(a=>a.gruppe.visible).length,1)
 assert(kit.uniforms.tuer.value.y>0)
 let teile=0
 r.gruppe.traverse(obj=>{
   if(!obj.isInstancedMesh)return
   teile+=obj.count
   assert(obj.instanceMatrix.array.every(Number.isFinite),name+' Transformation')
   const m=new THREE.Matrix4()
   for(let i=0;i<obj.count;i++){
     obj.getMatrixAt(i,m)
     assert(m.determinant()>0,name+' Volumen')
   }
 })
 assert(!frei((r.l+r.r)/2,r.t-.1),name+' Rückwand')
 assert(!frei(r.breite/2,.02),name+' Türpfosten')
 assert(!frei(-r.breite/2,.02),name+' Türpfosten')
 assert(r.moebel.length>=25)
 for(const {x,d} of r.moebel)assert(!frei(x,d),name+' Einrichtung '+x+' / '+d)

 // Die Achse der Treppe trifft beim Brocki seitlich auf das Podest.
 const route=r.key==='brocki'?[[-2.04,-4.5],[-2.04,-1.13],[0,-1.13]]:[[0,-4.5]]
 route.push([0,2.51])
 if(r.key==='woodwork')route.push([-4.25,2.51])
 const p=ort(...route[0])
 let stufe=0
 for(const [x,d] of [...route,...route.slice(0,-1).reverse()]){
   const q=ort(x,d),n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.07)
   const dx=(q.x-p.x)/n,dz=(q.z-p.z)/n
   for(let i=0;i<n;i++){
     const y=floor.stand(p)
     floor.walk(p,dx,dz)
     stufe=Math.max(stufe,Math.abs(y-floor.stand(p)))
   }
   assert(Math.hypot(q.x-p.x,q.z-p.z)<1e-5,name+' unterbrochen bei '+lokal(p.x,p.z))
 }
 assert(stufe<(r.key==='brocki'?.18:.055),name+' Stufenhöhe '+stufe)
 update(ort(0,0))
 for(const {obj,side} of r.fluegel){
   const {x,z}=obj.position
   assert(lokal(x,z)[0]*side>r.breite/2)
 }
 update(ort(0,-5))
 for(const {obj} of r.fluegel)assert(Math.abs(lokal(obj.position.x,obj.position.z)[0])<.001)
 update({...besuch,air:true})
 assert.equal(kit.uniforms.tuer.value.y,0)

 // Auch unter dem tiefen Dach über der Brocki und an den Bindern
 // bei Woodwork müssen Raumhöhe und Deckenplatte Platz haben.
 const dach=new THREE.BufferGeometry()
 dach.setAttribute('position',new THREE.BufferAttribute(muster.roofs,3))
 const decke=new THREE.Mesh(dach,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}))
 const strahl=new THREE.Raycaster()
 strahl.ray.direction.set(0,1,0)
 for(let x=r.l+.25;x<Math.max(1.5,r.r);x+=.75)for(let d=.3;d<r.t;d+=.75){
   if(r.boden(x,d)===undefined)continue
   strahl.ray.origin.set(...r.p(x,0,d))
   const hit=strahl.intersectObject(decke).at(-1)
   const h=r.key==='woodwork'&&x>r.r?3.16:r.h
   assert(hit&&hit.distance>h+.1,name+' Raumhöhe bei '+[x,d])
 }

 // Alle grösseren begehbaren Teilflächen müssen mit der Tür verbunden
 // sein. Durchgänge nur in vier Richtungen, ohne diagonale Abkürzung.
 const raster=.1,reihe=1024
 const offen=new Set(),nr=(x,d)=>Math.round(x/raster)+480+reihe*Math.round(d/raster)
 for(let j=1;j*raster<r.t;j++)for(let i=Math.round(r.l/raster);i*raster<=Math.max(r.r,1.5);i++){
   const x=i*raster,d=j*raster
   if(!Number.isFinite(r.boden(x,d)))continue
   const q=ort(x,d)
   assert(muster.rings.some(g=>contains(g,q.x,q.z)),name+' ausserhalb '+x+' / '+d)
   offen.add(nr(x,d))
 }
 const seen=new Set()
 function flaeche(start){
   const stack=[start]
   let n=0
   while(stack.length){
     const p=stack.pop()
     if(!offen.has(p)||seen.has(p))continue
     seen.add(p)
     n++
     stack.push(p-1,p+1,p-reihe,p+reihe)
   }
   return n*raster*raster
 }
 const m2=flaeche(nr(0,.6))
 assert(seen.has(nr(...r.start)),name+' Innenansicht nicht erreichbar')
 assert(m2>300,name+' Nutzfläche '+m2)
 let rest=0
 for(const i of offen)rest=Math.max(rest,flaeche(i))
 console.log(name,teile,'Teile,',r.moebel.length,'Hindernisse,',Math.round(m2),'m² verbunden, grösste Insel',rest.toFixed(2),'m², Stufe',stufe.toFixed(3))
 assert.equal(rest,0,name+' abgetrennter Bereich')
}
