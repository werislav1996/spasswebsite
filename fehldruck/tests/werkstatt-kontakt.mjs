// Sichtbare, voneinander getrennte Baugruppen im fertigen Modell finden.
// Kein Zugriff auf Baupuffer, ausgeblendete Varianten oder die Tuschekante.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const {Vector3,Box3}=THREE
const punkt=new Vector3()
const cache=new WeakMap()
export function teilboxen(mesh){
 const g=mesh.geometry,{position,paint}=g.attributes
 const end=Math.min(g.index.count,g.drawRange.count)
 const alt=cache.get(g)
 if(alt?.end===end)return alt.boxen
 // Neue, fortlaufend indizierte Flächen beginnen hinter dem letzten
 // benutzten Index. Über die Fugen treffen sich die Teilboxen wieder.
 const boxen=[]
 let letztes=-1,b
 for(let i=0;i<end;i+=3){
  const x=g.index.getX(i),y=g.index.getX(i+1),z=g.index.getX(i+2)
  if(paint.array[4*x+3]>15)continue
  if(Math.min(x,y,z)>letztes){
   b=new Box3()
   boxen.push(b)
  }
  letztes=Math.max(letztes,x,y,z)
  b.expandByPoint(punkt.fromBufferAttribute(position,x))
  b.expandByPoint(punkt.fromBufferAttribute(position,y))
  b.expandByPoint(punkt.fromBufferAttribute(position,z))
 }
 cache.set(g,{end,boxen})
 return boxen
}
export function getrennt(bild){
 const teile=[]
 bild.updateMatrixWorld(true)
 bild.traverseVisible(m=>{
  if(!m.isMesh||!m.geometry.attributes.paint||m.material.defines?.INK)return
  for(const lokal of teilboxen(m)){
   const b=lokal.clone().applyMatrix4(m.matrixWorld)
   b.expandByScalar(1)
   teile.push({b,name:m.parent.name})
  }
 })
 assert(teile.length>0)
 teile.sort((p,q)=>p.b.min.z-q.b.min.z)
 const gruppen=teile.map((_,i)=>i)
 function wurzel(i){
  while(gruppen[i]!==i)i=gruppen[i]=gruppen[gruppen[i]]
  return i
 }
 for(let i=0;i<teile.length;i++){
  const {b}=teile[i]
  for(let j=i+1;j<teile.length&&teile[j].b.min.z<=b.max.z;j++){
   if(b.intersectsBox(teile[j].b))gruppen[wurzel(j)]=wurzel(i)
  }
 }
 const inseln=new Map()
 for(const [i,{b,name}] of teile.entries()){
  const k=wurzel(i)
  if(!inseln.has(k))inseln.set(k,{box:new Box3(),name})
  inseln.get(k).box.union(b)
 }
 // Kleine Beschriftungen und Lackflächen sind keine tragenden Bauteile.
 return [...inseln.values()].filter(q=>{
  const v=q.box.getSize(punkt).addScalar(-2)
  return Math.max(v.x,v.y,v.z)>=18&&v.x*v.y*v.z>=530
 })
}

const inv=new THREE.Matrix4(),lokal=new Vector3(),rand=new Vector3()
export function griffabstand(body,h){
 const punkte=h.map(t=>t.getWorldPosition(new THREE.Vector3()))
 let d=Infinity
 body.traverseVisible(m=>{
  if(d<=18||!m.geometry?.attributes.paint||m.material.defines?.INK)return
  inv.copy(m.matrixWorld).invert()
  const boxen=teilboxen(m)
  for(const p of punkte){
   lokal.copy(p).applyMatrix4(inv)
   for(const b of boxen){
    b.clampPoint(lokal,rand).applyMatrix4(m.matrixWorld)
    d=Math.min(d,rand.distanceTo(p))
    if(d<=18)return
   }
  }
 })
 return d
}
