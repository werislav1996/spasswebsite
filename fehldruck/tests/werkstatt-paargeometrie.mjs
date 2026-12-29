// Erst überlappende Teilboxen aussuchen, dann die sichtbaren Dreiecke
// beider Partner auf echte Schnitte prüfen. Umrisse bleiben ausser Betracht.
import './swiss-three.mjs'
import {laufspitze} from '../muendungsbild.js'

export function paarpruefung(fehler){
 const {Box3,Ray,Raycaster,Vector3:V}=THREE
 const ray=new Raycaster(),richtung=new V()
 let achsen=0
 const dir=new V(),pos=new V(),strahl=new Ray(),ziel=new THREE.Triangle(),nah=new V()
 function flaechen(m,box){
  const g=m.geometry,arr=[]
  const {position,paint}=g.attributes
  for(let i=0;i<Math.min(g.index.count,g.drawRange.count);i+=3){
   if(paint.array[4*g.index.getX(i)+3]>15)continue
   const q=[0,1,2].map(j=>new V().fromBufferAttribute(position,g.index.getX(i+j)).applyMatrix4(m.matrixWorld))
   const b=new Box3().setFromPoints(q)
   if(box.intersectsBox(b))arr.push({q,b})
  }
  return arr
 }
 function seite(q,d){
  for(let j=0;j<3;j++){
   dir.subVectors(q[(j+1)%3],q[j])
   const n=dir.length()
   if(n<.001)continue
   strahl.set(q[j],dir.normalize())
   if(strahl.intersectTriangle(...d,false,pos)){
    const t=pos.distanceTo(q[j])
    // Fast parallele Flächen können den berechneten Schnittpunkt weit
    // neben das Dreieck verschieben. Nur Treffer auf der Fläche zählen.
    if(t>.001&&t<n-.001&&ziel.set(...d).closestPointToPoint(pos,nah).distanceToSquared(pos)<1e-6)return true
   }
  }
  return false
 }
 function schnitt(l,r){
  const schnittbox=l.box.clone().intersect(r.box)
  const rechts=flaechen(r.obj,schnittbox)
  for(const a of flaechen(l.obj,schnittbox))for(const b of rechts){
   if(!a.b.intersectsBox(b.b))continue
   if(seite(a.q,b.q)||seite(b.q,a.q))return true
  }
  return false
 }
 function flugbahn(a,b,name){
  const teile=[]
  b.body.traverseVisible(o=>{
   if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
  })
  ray.set(a.body.localToWorld(laufspitze(a,0)),a.body.getWorldDirection(richtung).negate())
  if(ray.intersectObjects(teile,false).length)fehler.add(name+' Schussachse')
  achsen++
  return flaeche(b.body,teile)
 }
 function abstand(links,rechts,name){
  const rand=Math.max(...links.map(a=>a.box.max.x))
  for(const r of rechts){
   if(r.box.min.x>=rand)continue
   for(const l of links)if(l.box.intersectsBox(r.box)&&schnitt(l,r)){
    fehler.add(name+' '+l.obj.parent.name+' / '+r.obj.parent.name)
    return
   }
  }
 }
 function flaeche(obj,teile){
  if(!teile){
   teile=[]
   obj.traverseVisible(o=>{
    if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
   })
  }
  return teile.map(obj=>{
   const g=obj.geometry
   if(!g.boundingBox)g.computeBoundingBox()
   return {obj,box:g.boundingBox.clone().applyMatrix4(obj.matrixWorld)}
  })
 }
 return {
  get achsen(){return achsen},
  kontakt(l,r,name){abstand(flaeche(l),flaeche(r),name)},
  inHand(r,l,name){abstand(flugbahn(r,l,name),flugbahn(l,r,name),name)},
  aufBank(q,name){
   q.updateMatrixWorld(true)
   const [r,l]=q.children
   abstand(flaeche(l),flaeche(r),name)
  }
 }
}
