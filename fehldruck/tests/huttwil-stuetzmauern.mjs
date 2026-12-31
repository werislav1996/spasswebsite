import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {ground} from '../huttwil/ground.js'
import {drawMarkings} from '../huttwil/markings.js'
import {addWalls} from '../huttwil/gardens.js'
import {mauerzug} from '../huttwil/stuetzmauern.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [ways,{height}]=await Promise.all([loadWays(),loadTerrain()])
 .finally(()=>{globalThis.fetch=original})
const walk=sidewalks(ways,height),floor=ground([],walk.height,walk.passable)
const root=new THREE.Group(),kit={box(){},cyl(){},wire(){},stamp:name=>name,poster(){},ell(){}}
const model={root,THREE,material:(color,art)=>Object.assign(new THREE.MeshBasicMaterial({
 color,side:THREE.DoubleSide}),{art})}
const update=walk.draw(model)
const world={...model,kit,ways,height:walk.height,ground:floor}
drawMarkings(world)
addWalls(world)
update(302,-386)
const koerper=root.children.filter(m=>m.name==='Stützmauer Fuss')
assert(koerper.length>50)
for(const m of koerper){
 const a=m.geometry.attributes.position.array
 assert(a.every(Number.isFinite))
 assert(a.length%9===0)
}
const [ring]=ways.land.walls.find(([a])=>a[0]===316.4&&a[1]===-379.6)
for(const r of mauerzug(ring,walk.height,()=>true)){
 assert(r.kopf>=Math.max(r.h1,r.h2)+.11)
 assert(r.sohle<=Math.min(r.h1,r.h2)-.23)
}
const dx=-33.8/Math.hypot(33.8,16.2),dz=-16.2/Math.hypot(33.8,16.2)
const p=(s,t)=>[311.4+dx*s-dz*t,-384.2+dz*s+dx*t]
const lot=(x,z)=>{
 const ray=new THREE.Raycaster(new THREE.Vector3(x,walk.height(x,z)+4,z),new THREE.Vector3(0,-1,0))
 return ray.intersectObjects(root.children,true)[0]
}
let proben=0
for(let s=4;s<32;s+=.29){
 const strasse=p(s,-1.4),mauer=p(s,-.16),wiese=p(s,.21)
 assert(floor.valid(...strasse))
 assert.equal(ways.cover(...strasse),'road')
 assert.equal(walk.height(...strasse),walk.base(...strasse))
 assert(floor.occupied(...mauer))
 const k=lot(...mauer),h=lot(...wiese)
 assert.equal(k.object.name,'Stützmauer Stein')
 assert(k.point.y>walk.height(...strasse)+1.67)
 assert.equal(h.object.name,'Trottoir Hangstufen top')
 assert(Math.abs(h.point.y-walk.height(...wiese))<.001)
 proben++
}
const roste=model.strasseneinlaeufe
const hoch=roste.filter(e=>e.hoch).length
assert(hoch>200&&roste.length-hoch>400)
const probe=new Set()
for(const e of roste){
 const {x,z,dx,dz}=e
 for(const s of [-.29,0,.29])for(const t of [-.14,0,.14]){
   const u=x+dx*s-dz*t,v=z+dz*s+dx*t
   assert.equal(ways.cover(u,v),'road')
   assert.equal(walk.height(u,v),walk.base(u,v))
 }
 if(probe.has(e.hoch))continue
 probe.add(e.hoch)
 update(x,z)
 const u=x+dx*.025-dz*.066,v=z+dz*.025+dx*.066
 const rost=lot(u,v)
 assert.equal(rost.object.name,'Trottoir Rinne drain')
 assert.equal(rost.object.material.art,78)
 assert(Math.abs(rost.point.y-walk.base(u,v)-.016)<.001)
}
console.log('Mauerzüge',koerper.length,'Querprofile am Höhenweg',proben,'Strasseneinläufe',roste.length,'am Trottoir',hoch)
