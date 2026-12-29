import {usasTrommel,istTrommel} from './ausruestung.js'
// Die Handkamera arbeitet in Millimetern. Der Schwerpunkt wird vor der
// Projektion bestimmt, damit das lose Magazin um seinen eigenen Körper dreht.
const T=globalThis.THREE
const v=()=>new T.Vector3()
// Erst bei der ersten 3D-Ausgabe belegen. Die Ton- und Zeittests laufen ohne WebGL.
let rot,winkel,oben,achse,einheit

export function magazinpose(a,e){
 const teil=a.mag??(a.id==='taser'?a.payload:a.leerhuelse)
 if(!teil||a.id!==e.id)return null
 teil.updateWorldMatrix(true,true)
 const modell=new T.Group(),eigen=new Map()
 const invers=teil.matrixWorld.clone().invert(),box=new T.Box3(),rand=new T.Box3()
 modell.name='Abwurf · '+a.id
 modell.userData={rest:e.remaining,hand:e.hand,magazin:e.magazine}
 // Das alte Magazin ist am Übergabetakt schon ausgeblendet. Nur die
 // sichtbare Bestückung darunter übernehmen, ohne die Hand umzuhängen.
 for(const kind of teil.children)kind.traverseVisible(k=>{
  if(!k.isMesh)return
  const mesh=k.clone(false),geo=k.geometry
  if(Number.isFinite(geo.drawRange.count)){
   // Der Zubringer des nächsten Magazins verändert die Zeichenspanne.
   // Kontur und Farbpass benutzen dieselbe eingefrorene Kopie.
   if(!eigen.has(geo))eigen.set(geo,geo.clone())
   mesh.geometry=eigen.get(geo)
  }
  mesh.name=k.parent.name
  mesh.matrixAutoUpdate=false
  mesh.matrix.multiplyMatrices(invers,k.matrixWorld)
  if(!geo.boundingBox)geo.computeBoundingBox()
  box.union(rand.copy(geo.boundingBox).applyMatrix4(mesh.matrix))
  modell.add(mesh)
 })
 if(box.isEmpty())return null
 const mitte=box.getCenter(v()),mass=box.getSize(v())
 for(const mesh of modell.children){
  const m=mesh.matrix.elements
  m[12]-=mitte.x;m[13]-=mitte.y;m[14]-=mitte.z
 }
 const p=mitte.applyMatrix4(teil.matrixWorld),lage=teil.getWorldQuaternion(new T.Quaternion())
 const seite=a.side,quer=a.id==='s18'||a.id==='six12',hoch=['p90','g11','dp27','lewis','bren'].includes(a.id)
 const trommel=istTrommel(e.magazine)||a.id==='rotation'&&usasTrommel(e.magazine)
 const schwer=trommel||['m82','xm25','s18','rocket','dp27','lewis','six12','mg34','mag58','rpd','m1919'].includes(a.id)
 const tempo=schwer?.76:1
 const geschwindigkeit=v().set(-seite*(quer?1.42:hoch?1.08:.55),hoch?-.04:quer?-.36:-1.03,.28)
  .applyQuaternion(a.body.getWorldQuaternion(new T.Quaternion())).multiplyScalar(tempo)
 const duenn=Math.min(mass.x,mass.y,mass.z)
 const normal=duenn===mass.x?v().set(1,0,0):duenn===mass.y?v().set(0,1,0):v().set(0,0,1)
 const breite=Math.max(mass.x,mass.y,mass.z)
 const freigeben=()=>{
  modell.removeFromParent()
  for(const geo of eigen.values())geo.dispose()
  eigen.clear()
 }
 return {p,lage,v:geschwindigkeit,drall:seite*tempo*(e.remaining?6.8:9.3),modell,normal,breite,duenn,freigeben}
}

// Die Werkstatt berechnet jeden Zeitpunkt direkt. Auch beim Rückwärtsspulen
// darf die Drehung des vorherigen Bilds keinen Einfluss haben.
export function magazinbild(teil,p,alter,skala=1,auflage=0){
 const {modell,lage,drall,normal}=teil
 rot??=new T.Quaternion();winkel??=new T.Euler()
 oben??=v().set(0,1,0);achse??=v();einheit??=new T.Quaternion()
 const d=alter*drall
 modell.position.copy(p)
 modell.scale.setScalar(skala)
 modell.quaternion.copy(lage).multiply(rot.setFromEuler(winkel.set(.38*d,.19*d,d)))
 if(auflage){
  achse.copy(normal).applyQuaternion(modell.quaternion)
  if(achse.y<0)achse.negate()
  rot.setFromUnitVectors(achse,oben)
  if(auflage<1)rot.slerp(einheit,1-auflage)
  modell.quaternion.premultiply(rot)
 }
}
