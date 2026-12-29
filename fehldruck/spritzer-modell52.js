// Tupfer werden einmal auf echten Dreiecken ausgewürfelt. Der Anker liegt
// lokal im Modell und folgt auch beim Nachladen dem beweglichen Teil.
import {schichten53} from './spritzer52.js'

export function spritzBild52(scene,max,mm=1){
 const T=globalThis.THREE,anker=new WeakMap()
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),normal=a.clone(),oben=new T.Vector3(0,0,1)
 const quelle=new T.Vector3(),flaeche=new T.Vector3(),normale=new T.Matrix3()
 const punkt=new T.Object3D(),matrix=new T.Matrix4(),farbe=new T.Color()
 let bild
 function anlegen(){
  const mat=new T.MeshBasicMaterial({polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  bild=new T.InstancedMesh(new T.CircleGeometry(1,8),mat,max)
  bild.name='Spritzer · '+(mm>1?'Griff und Hände':'Uniform und Gerät')
  bild.userData.max=max;bild.frustumCulled=false;bild.count=0
  bild.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(bild)
 }
 function verankern(root,q,n,yaw){
  let seed=q.seed
  const cos=Math.cos(yaw),sin=Math.sin(yaw)
  quelle.set(q.x*cos-q.z*sin,q.y,q.z*cos+q.x*sin)
  const zufall=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  const kandidaten=[]
  let summe=0
  root.traverseVisible(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.material?.transparent||!o.geometry.attributes.position)return
   const geo=o.geometry,p=geo.attributes.position,index=geo.index
   const masse=Math.abs(o.matrixWorld.determinant())
   if(masse<1e-16)return
   normale.getNormalMatrix(o.matrixWorld)
   const anzahl=Math.floor((index||p).count/3)
   // Grosse, flache Bereiche wie der Handrücken tragen mehr als Schrauben.
   const schritt=Math.max(1,Math.floor(anzahl/240))
   for(let j=Math.floor(zufall()*schritt);j<anzahl;j+=schritt){
    const i=j*3
    a.fromBufferAttribute(p,index?index.getX(i):i)
    b.fromBufferAttribute(p,index?index.getX(i+1):i+1)
    c.fromBufferAttribute(p,index?index.getX(i+2):i+2)
    normal.crossVectors(b.sub(a),c.sub(a))
    // Der projizierte Flächeninhalt gewichtet Griff, Mantel und Schaft.
    // Keine Rückseiten. Skalierten und gespiegelten Teilen ihre echte Fläche geben.
    const mass=flaeche.copy(normal).applyMatrix3(normale).dot(quelle)*masse
    if(mass<=1e-12)continue
    summe+=mass*schritt
    kandidaten.push({o,geo,bis:summe,x:a.x,y:a.y,z:a.z,u:b.clone(),v:c.clone(),normal:normal.clone().normalize()})
   }
  })
  const tupfer=[]
  for(let i=0;i<n&&summe>0;i++){
   const wert=zufall()*summe
   let l=0,r=kandidaten.length-1
   while(l<r){
    const mitte=(l+r)>>1
    if(kandidaten[mitte].bis<wert)l=mitte+1
    else r=mitte
   }
   const k=kandidaten[l],t=Math.sqrt(zufall()),u=t*zufall()
   punkt.position.copy(k).addScaledVector(k.u,u).addScaledVector(k.v,t-u)
   punkt.quaternion.setFromUnitVectors(oben,k.normal)
   punkt.rotateZ(zufall()*6.28)
   const radius=mm*(.0019+.0078*zufall()**2)
   punkt.scale.set(radius,radius*(.54+zufall()*.51),1)
   punkt.updateMatrix()
   tupfer.push({mesh:k.o,geo:k.geo,lokal:punkt.matrix.clone()})
  }
  return tupfer
 }
 // Filmzustände besitzen pro Bild neue Objektidentitäten. Den lokalen
 // Anker auch beim Zurückspulen anhand der gespeicherten Richtung und
 // des Startwerts finden. Im Spiel genügen weiterhin schwache Referenzen.
 const film=new WeakMap()
 function ankerFilm(root,q,n,yaw){
  let liste=film.get(root)
  if(!liste)film.set(root,liste=[])
  const alt=liste.find(a=>a.n===n&&a.q.seed===q.seed&&a.q.at===q.at&&a.q.x===q.x&&a.q.y===q.y&&a.q.z===q.z)
  if(alt)return alt.punkte
  const punkte=verankern(root,q,n,yaw)
  if(liste.length===32)liste.shift()
  liste.push({q,n,punkte})
  return punkte
 }
 function malen(root,spuren,n,yaw=0,aufnahme=false){
  if(!root?.visible||!spuren?.length)return
  let frueher=anker.get(root)
  if(!frueher)anker.set(root,frueher=new WeakMap())
  root.updateWorldMatrix(true,true)
  for(const spur of spuren){
   if(bild?.count>=max||spur.dichte<=0)continue
   let punkte=frueher.get(spur.q)
   if(!punkte){
    punkte=aufnahme?ankerFilm(root,spur.q,n,yaw):verankern(root,spur.q,n,yaw)
    frueher.set(spur.q,punkte)
   }
   if(!punkte.length)continue
   if(!bild)anlegen()
   const menge=Math.min(punkte.length,Math.ceil(spur.dichte*punkte.length))
   for(let j=0;j<menge&&bild.count<max;j++){
    const {mesh,geo,lokal}=punkte[j]
    if(geo!==mesh.geometry)continue
    let o=mesh
    while(o&&o!==scene&&o.visible)o=o.parent
    if(o!==scene)continue
    matrix.multiplyMatrices(mesh.matrixWorld,lokal)
    bild.setMatrixAt(bild.count,matrix)
    bild.setColorAt(bild.count++,farbe.setHex(spur.alter>11?0x531f20:spur.alter>3?0x78111a:j%3?0x9e0e1b:0xd12b26))
   }
  }
 }
 return {
  start(){if(bild){bild.count=0;bild.visible=false}},
  figur(r,e,s,o){
   const spur=schichten53(e,s.t,o)
   if(!spur)return
   malen(r.weapon,spur,o.low||o.mobile?12:30,e.yaw,s.probe53)
   malen(r.body,spur,o.low||o.mobile?32:65,e.yaw,s.probe53)
  },
  ablage(root,at,s,o){
   if(at&&root?.visible)malen(root,schichten53(at.gun,s.t,o),o.low||o.mobile?16:39,-at.yaw||0,s.probe53)
  },
  griff(r,g,s,o){
   if(!g||s.montage||s.mode!=='play'||s.probe53&&(o.gore!=='extreme'&&o.gore!=='uncut'))return
   const hand=schichten53(s.p,s.t,o),waffe=schichten53(g,s.t,o),n=o.low||o.mobile?22:54
   malen(r.R.g,hand,n)
   malen(r.L.g,hand,n)
   for(const a of r.guns[g.id]||[])malen(a.body,waffe,2*n)
  },
  ende(){
   if(!bild?.count)return
   bild.visible=true;bild.instanceMatrix.needsUpdate=bild.instanceColor.needsUpdate=true
  }
 }
}
