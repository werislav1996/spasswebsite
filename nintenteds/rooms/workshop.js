import {materials} from './textiles.js'

// Statische Teile mit einheitlichem Material werden pro Möbelstück zu
// einer Geometrie zusammengefasst. Stoffe, Glas und bewegliche Teile bleiben separat.
export function workshop(){
  const T=globalThis.THREE
  const tex=materials(), shapes=new Map(), finishes=new Map()
  const solid=new T.MeshLambertMaterial({vertexColors:true})
  function shape(key,build){
    if(!shapes.has(key))shapes.set(key,build())
    return shapes.get(key)
  }
  function finish(color){
    if(color.isMaterial)return color
    if(!finishes.has(color))finishes.set(color,new T.MeshLambertMaterial({color}))
    return finishes.get(color)
  }
  function attach(g,obj,x,y,z){
    g.add(obj);obj.position.set(x,y,z);return obj
  }
  function group(g,x=0,y=0,z=0){return attach(g,new T.Group(),x,y,z)}
  function mesh(g,geometry,color,x,y,z){
    const m=attach(g,new T.Mesh(geometry,finish(color)),x,y,z)
    m.receiveShadow=!m.material.transparent&&!m.material.isMeshBasicMaterial
    return m
  }
  function cube(g,c,x,y,z,w,h,d){
    const m=mesh(g,shape('box',()=>new T.BoxGeometry()),c,x,y,z)
    m.scale.set(w,h,d)
    return m
  }
  function round(g,c,x,y,z,w,h,d,r=.045){
    r=Math.min(r,w*.49,h*.49,d*.49)
    const geometry=shape(['curve',w,h,d,r].join('/'),()=>{
      const geom=new T.BoxGeometry(w,h,d,4,4,4),p=geom.attributes.position,n=geom.attributes.normal
      const center=new T.Vector3(), normal=new T.Vector3(), extent=[w,h,d]
      for(let i=0;i<p.count;i++){
        center.fromBufferAttribute(p,i)
        for(const [axis,k] of ['x','y','z'].entries()){
          const v=center[k]
          center[k]=Math.sign(v)*(extent[axis]/2-r)
          normal[k]=Math.abs(v/extent[axis])>.38?Math.sign(v):0
        }
        normal.normalize()
        center.addScaledVector(normal,r)
        n.setXYZ(i,normal.x,normal.y,normal.z)
        p.setXYZ(i,center.x,center.y,center.z)
      }
      // Die mittleren Felder nutzen die volle Texturbreite, die Rundung nur den Rand.
      const uv=geom.attributes.uv
      const ratio=(v)=>v===.25?.05:v===.75?.95:v
      for(let i=0;i<uv.count;i++)uv.setXY(i,ratio(uv.getX(i)),ratio(uv.getY(i)))
      return geom
    })
    return mesh(g,geometry,c,x,y,z)
  }
  function porcelain(g,color,variant=-1){
    const profile=[[0,.002],[.19,.002],[.212,.014],[.218,.026],[.197,.093],[.188,.101],[.172,.102],[.159,.055],[.132,.022],[0,.022]]
    if(variant===1||variant===4)profile.splice(1,3,[.152,.002],[.174,.012],[.205,.034],[.209,.053])
    if(variant===2)profile.splice(1,3,[.223,.002],[.218,.035],[.213,.058])
    const body=shape('porcelain'+variant,()=>new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),variant===2?12:44))
    return mesh(g,body,color,0,0,0)
  }
  function mat(g,c,x,z,w,d,y=.009) {
    const m=mesh(g,shape('disk',()=>new T.CircleGeometry(1,64)),c,x,y,z)
    m.scale.set(w/2,d/2,1)
    m.rotation.x=-Math.PI/2
    return m
  }
  function oval(g,c,x,y,z,w,h,d){
    const m=mesh(g,shape('ball',()=>new T.SphereGeometry(1,12,8)),c,x,y,z)
    m.scale.set(w/2,h/2,d/2);return m
  }
  function tube(g,c,x,y,z,r,h,b=r,n=18){
    const m=mesh(g,shape('tube'+[r/b,n],()=>new T.CylinderGeometry(r/b,1,1,n)),c,x,y,z)
    m.scale.set(b,h,b);return m
  }
  function ring(g,c,x,y,z,r,width=.025){
    const m=mesh(g,shape('rim'+[r,width],()=>new T.TorusGeometry(r,width,6,28)),c,x,y,z)
    m.rotation.x=-Math.PI/2
    return m
  }
  function flat(g,c,x,y,z,w,h,floor=false){
    const m=mesh(g,shape('sheet',()=>new T.PlaneGeometry()),c,x,y,z)
    m.scale.set(w,h,1)
    if(floor)m.rotation.x=-Math.PI/2
    return m
  }
  function shadow(g,x,z,w,d,y=.009){
    return flat(g,tex.shade('shadow'),x,y,z,w*1.65,d*1.72,true)
  }
  function merge(g){
    g.updateWorldMatrix(true,true)
    const inverse=new T.Matrix4().copy(g.matrixWorld).invert()
    const pieces=[]
    g.traverse(m=>{if(m.isMesh&&!m.material.map&&!m.userData.live&&m.material.isMeshLambertMaterial)pieces.push(m)})
    if(!pieces.length)return
    let n=0,indices=0
    for(const m of pieces){n+=m.geometry.attributes.position.count;indices+=m.geometry.index.count}
    const geom=new T.BufferGeometry()
    const P=new Float32Array(n*3), N=new Float32Array(n*3), C=new Uint8Array(n*3)
    const I=n>65535?new Uint32Array(indices):new Uint16Array(indices)
    const xform=new T.Matrix4(), normal=new T.Matrix3(), v=new T.Vector3()
    let k=0,j=0
    for(const m of pieces){
      xform.multiplyMatrices(inverse,m.matrixWorld)
      normal.getNormalMatrix(xform)
      const attr=m.geometry.attributes,idx=m.geometry.index.array,col=m.material.color
      for(let i=0;i<idx.length;i++)I[j++]=k+idx[i]
      for(let i=0;i<attr.position.count;i++){
        v.fromBufferAttribute(attr.position,i).applyMatrix4(xform).toArray(P,k*3)
        v.fromBufferAttribute(attr.normal,i).applyMatrix3(normal).normalize().toArray(N,k*3)
        const ao=.87+.13*Math.max(0,v.y)
        C[k*3]=Math.round(col.r*255*ao)
        C[k*3+1]=Math.round(col.g*255*ao)
        C[k*3+2]=Math.round(col.b*255*ao)
        k++
      }
      m.removeFromParent()
    }
    geom.setAttribute('position',new T.BufferAttribute(P,3))
    geom.setAttribute('normal',new T.BufferAttribute(N,3))
    geom.setAttribute('color',new T.BufferAttribute(C,3,true))
    geom.setIndex(new T.BufferAttribute(I,1))
    geom.userData.batch=true
    return mesh(g,geom,solid,0,0,0)
  }
  function release(g){
    g.traverse(m=>{
      m.userData.fadeMaterial?.dispose()
      if(m.geometry?.userData.batch)m.geometry.dispose()
      if(m.isInstancedMesh&&m.userData.live){m.dispose();m.geometry.dispose();m.material.dispose()}
    })
    g.removeFromParent()
  }
  function dispose(){
    for(const shape of shapes.values())shape.dispose()
    for(const mat of finishes.values())mat.dispose()
    solid.dispose();tex.dispose()
  }
  return {group,cube,round,oval,tube,ring,flat,porcelain,mat,shadow,merge,tex,mesh,release,dispose}
}
