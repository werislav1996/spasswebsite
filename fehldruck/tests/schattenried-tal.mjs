// node fehldruck/tests/schattenried-tal.mjs
// Tatsächlicher Three.js-Szenengraph. Der Stempelatlas braucht hier keine Pixel.
import assert from 'node:assert/strict'
globalThis.window=globalThis
await import('../../assets/cast/three.min.js')
const {karte}=await import('../swiss-karte.js')
const {haslital}=await import('../swiss-schattenried-tal.js')
const {licht,haut}=await import('../swiss-kulisse.js')
const {pressKit}=await import('../world-ink.js')
const ctx=new Proxy({measureText:()=>({width:42})},{get:(o,p)=>o[p]||(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const m=karte('swiss10'),root=new THREE.Group(),k=pressKit(root),c=licht(m.n)
haslital(k,m,c)
k.finish()
haut(root,k,c,m)
root.updateMatrixWorld(true)
const mesh=root.getObjectByName('Schattenried · Haslital').children[0]
assert(mesh.geometry.attributes.position.array.every(Number.isFinite))
assert.equal(mesh.material.uniforms,k.uniforms)
assert.match(mesh.material.fragmentShader,/uniform float infrarot;/)
const spur=m.ways.filter(e=>['road','tunnel'].includes(e.kind)&&e.b.x>240)
assert.deepEqual(spur.filter(e=>e.kind==='tunnel').map(e=>e.b.name).sort(),['Abfahrtstunnel','Südtunnel'])
// Mittellinie und je drei Meter seitlicher Abstand im ansteigenden Gelände.
const ray=new THREE.Raycaster()
let n=0
for(const {a,b} of spur){
 const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)
 for(let t=0;t<l;t+=.5)for(const off of [-3,0,3]){
  const x=a.x+(t*dx+off*dz)/l,z=a.z+(t*dz-off*dx)/l
  ray.set(new THREE.Vector3(x,3.8,z),new THREE.Vector3(0,-1,0))
  ray.far=3.76
  assert.equal(ray.intersectObject(mesh).length,0,'Tal im Lichtraum '+[x,z])
  n++
 }
}
for(const {a,b,w} of spur.filter(e=>e.kind==='tunnel')){
 const v=new THREE.Vector3(b.x-a.x,0,b.z-a.z),L=v.length()
 v.normalize()
 for(const y of [.25,2.1,3.7])for(const t of [0,-w*.36,w*.36]){
  ray.set(new THREE.Vector3(a.x+t*v.z-3*v.x,y,a.z-t*v.x-3*v.z),v)
  ray.far=L+3
  assert.equal(ray.intersectObject(root,true).length,0,'Verkleidung in der Durchfahrt '+[b.name,t,y])
 }
}
console.log(mesh.geometry.attributes.position.count/3,'Dreiecke,',n,'Höhenproben, 18 Längsstrahlen durch beide Portale')
