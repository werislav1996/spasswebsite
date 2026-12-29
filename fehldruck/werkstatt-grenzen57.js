// Der Drehteller dreht ein starres Modell. Für die Bildschirmgrenzen
// reichen seine Ecken im lokalen Raum. Farbpass und Tuschekante teilen
// sich Geometrie und Transformation. Animationen nutzen eigene Modelle.
export function drehgrenzen57(pivot,modell,griff){
 const {Matrix4,Vector3}=THREE
 pivot.updateMatrixWorld(true)
 const lokal=new Matrix4().copy(pivot.matrixWorld).invert(),m=new Matrix4()
 const punkt=new Vector3(),alle=[],hand=[]
 let vorher
 modell.traverseVisible(o=>{
  const geo=o.geometry
  if(!geo)return
  if(geo===vorher?.geometry&&o.parent===vorher.parent&&o.matrixWorld.equals(vorher.matrixWorld))return
  vorher=o
  if(!geo.boundingBox)geo.computeBoundingBox()
  const {min,max}=geo.boundingBox
  m.multiplyMatrices(lokal,o.matrixWorld)
  let q=o
  while(q&&q!==griff)q=q.parent
  for(let i=0;i<8;i++){
   punkt.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z).applyMatrix4(m)
   alle.push(punkt.x,punkt.y,punkt.z)
   if(q)hand.push(punkt.x,punkt.y,punkt.z)
  }
 })
 return (box,nah=false)=>{
  pivot.updateMatrix()
  const punkte=nah&&hand.length?hand:alle
  box.makeEmpty()
  for(let i=0;i<punkte.length;i+=3)box.expandByPoint(punkt.fromArray(punkte,i).applyMatrix4(pivot.matrix))
  return box
 }
}
