// Einzelteile in Bindepose zeichnen, dann zu einem indizierten Körper zusammenfügen.
// Ein Knochen pro starrer Rüstungsplatte hält Falten, Nähte und Konturen deckungsgleich.
const T = window.THREE
const block = new T.BoxGeometry(1,1,1)
const orb = new T.SphereGeometry(.5,10,7)
const bolt = new T.SphereGeometry(.5,6,4)
const tube = new T.CylinderGeometry(.5,.5,1,10)
const steel = new T.CylinderGeometry(.5,.5,1,8)
const normal = new T.Matrix3(), v = new T.Vector3(), local = new T.Matrix4()
const euler = new T.Euler(), q = new T.Quaternion(), s = new T.Vector3()
export const sides = [-1,1], K=7, W=255, R='red', D='darkred', G=145

export function joint(parent,name,x=0,y=0,z=0){
  const bone = new T.Bone()
  bone.name = name
  bone.position.set(x,y,z)
  parent.add(bone)
  bone.updateWorldMatrix(true,false)
  bone.rig = parent.rig
  bone.slot = bone.rig.bones.push(bone)-1
  return bone
}

export function canvas(){
  const root = new T.Group()
  root.rig={bones:[],position:[],normal:[],color:[],indices:[],skinIndex:[],skinWeight:[]}
  return root
}
function add(parent,geom,tone,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const r=parent.rig, pos=geom.attributes.position, n=geom.attributes.normal
  const base=r.position.length/3, ink=tone===R?.831:tone===D?.47:tone/255
  const grey=typeof tone==='number'?ink:0
  local.compose(v.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz)),s.set(w,h,d))
  local.premultiply(parent.matrixWorld)
  normal.getNormalMatrix(local)
  for(let j=0;j<pos.count;j++){
    v.fromBufferAttribute(pos,j).applyMatrix4(local)
    r.position.push(v.x,v.y,v.z)
    v.fromBufferAttribute(n,j).applyMatrix3(normal).normalize()
    r.normal.push(v.x,v.y,v.z)
    r.color.push(ink,grey,grey)
    if(parent.isBone){
      r.skinIndex.push(parent.slot,0,0,0)
      r.skinWeight.push(1,0,0,0)
    }
  }
  for(let i=0;i<(geom.index?.count??pos.count);i++)r.indices.push(base+(geom.index?geom.index.getX(i):i))
}

export function box(parent,tone,...rest){add(parent,block,tone,...rest)}
export function ball(parent,tone,...rest){add(parent,orb,tone,...rest)}
export function stud(parent,tone,...rest){add(parent,bolt,tone,...rest)}
export function cyl(parent,tone,...rest){add(parent,tube,tone,...rest)}
export function oct(parent,tone,...rest){add(parent,steel,tone,...rest)}

// Querschnitte von unten nach oben. Zusätzliche Spalten verschieben Tiefenachse und Mittellinie.
export function shape(parent,tone,rows,roundness=1,steps=12){
  const xyz=[], index=[]
  function pow(t){return Math.sign(t)*Math.pow(Math.abs(t),roundness)}
  rows.forEach(([y,w,d,z=0,x=0],i)=>{
    for(let k=0;k<steps;k++){
      const a=k*Math.PI*2/steps
      xyz.push(x+w*.5*pow(Math.sin(a)),y,z+d*.5*pow(Math.cos(a)))
      const p=i*steps+k, b=i*steps+(k+1)%steps
      if(i)index.push(p-steps,b-steps,p,b-steps,b,p)
    }
  })
  const end=steps*(rows.length-1)
  for(let k=1;k<steps-1;k++)index.push(0,k+1,k,end,end+k,end+k+1)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  add(parent,geo,tone,0,0,0,1,1,1)
}

// Modellierte Linien für Mimik, Haare, Griffe und Metallbügel.
export function line(parent,tone,radius,points,smooth=false){
  const path=points.map(p=>new T.Vector3(...p))
  const curve=smooth?new T.CatmullRomCurve3(path):new T.CurvePath()
  if(!smooth)for(let j=1;j<path.length;j++)curve.add(new T.LineCurve3(path[j-1],path[j]))
  const geo=new T.TubeGeometry(curve,smooth?points.length*2:Math.max(2,path.length-1),radius,5,false)
  add(parent,geo,tone,0,0,0,1,1,1)
}
export function hoop(parent,tone,x,y,z,radius,width,rx=0,ry=0,rz=0){
  add(parent,new T.TorusGeometry(radius,width,5,16),tone,x,y,z,1,1,1,rx,ry,rz)
}
// Parametrisches Netz für Wangen, Augenlider, Stoffbahnen und Spitzen.
export function surface(parent,tone,columns,rows,sample,paint){
  const xyz=[],index=[],base=parent.rig.color.length
  for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++){
    const u=col/columns,v=row/rows
    const vertex=sample(u,v)
    xyz.push(...vertex)
    if(row&&col){
      const i=row*(columns+1)+col
      index.push(i-columns-2,i-columns-1,i-1,i-columns-1,i,i-1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  add(parent,geo,tone,0,0,0,1,1,1)
  if(paint)for(let i=0;i<xyz.length;i+=3){
    const shade=paint(xyz[i],xyz[i+1],xyz[i+2])/255
    const colors=parent.rig.color
    colors[base+i]=colors[base+i+1]=colors[base+i+2]=shade
  }
}

// Auslaufende Pinselzüge liegen als echte, konisch verjüngte Geometrie auf der Haut.
export function stroke(parent,tone,radius,points,ends=[.07,.07],steps=10){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const geo=new T.TubeGeometry(curve,steps,radius,5,false)
  const attr=geo.attributes.position,center=new T.Vector3()
  for(let j=0;j<=steps;j++){
    const t=j/steps
    curve.getPointAt(t,center)
    const k=ends[0]*(1-t)+ends[1]*t
    const scale=k+(1-k)*Math.pow(Math.sin(Math.PI*t),.63)
    for(let i=0;i<6;i++){
      const n=j*6+i
      v.fromBufferAttribute(attr,n).sub(center).multiplyScalar(scale).add(center)
      attr.setXYZ(n,v.x,v.y,v.z)
    }
  }
  geo.computeVertexNormals()
  add(parent,geo,tone,0,0,0,1,1,1)
}

// Nur der weiche Stoff in der Gelenkfalte folgt zwei Knochen.
export function sleeve(parent,child,tone,rows){
  const start=parent.rig.skinWeight.length
  shape(parent,tone,rows,.93,12)
  const {skinWeight,skinIndex,position}=parent.rig
  for(let n=start;n<skinWeight.length;n+=4){
    const d=position[3*n/4+1]-child.matrixWorld.elements[13]
    const blend=Math.min(.94,Math.max(.015,.48-d*5.2))
    skinWeight[n]=1-blend;skinWeight[n+1]=blend
    skinIndex[n+1]=child.slot
  }
}

export function finish(root,ink){
  const r=root.rig, geo=new T.BufferGeometry()
  for(const attr of ['position','normal','color'])geo.setAttribute(attr,new T.Float32BufferAttribute(r[attr],3))
  geo.setIndex(r.indices)
  let mesh
  if(r.bones.length){
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(r.skinIndex,4))
    geo.setAttribute('skinWeight',new T.Float32BufferAttribute(r.skinWeight,4))
    mesh=new T.SkinnedMesh(geo,ink('vertex',true))
    mesh.add(...root.children.slice())
    mesh.bind(new T.Skeleton(r.bones))
    // Statische Hülle statt erneuter Hautberechnung für jeden Animationsframe.
    mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2)
    for(const bone of r.bones)delete bone.rig
  } else mesh=new T.Mesh(geo,ink('vertex',true))
  delete root.rig
  root.add(mesh)
  return mesh
}