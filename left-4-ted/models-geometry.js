// Gemeinsam genutzte, indizierte Geometrie. Eine Farbcharge pro beweglichem Teil.
// Der Körper benutzt Meter. Die Waffenteile entstehen in Millimetern.
;(() => {
  'use strict'
  const L = globalThis.L4 ||= {}, T = THREE
  const PI = Math.PI, sides = [-1, 1]
  const clamp = x => Math.max(0, Math.min(1, x))
  const ramp = (x, a, b) => { const q = clamp((x-a)/(b-a)); return q*q*(3-2*q) }
  const pulse = (x, a, b, c, d) => ramp(x,a,b)*(1-ramp(x,c,d))
  const vector = (x,y,z) => new T.Vector3(x,y,z)
  const templates = new Map()
  function cached(key, factory) {
    if (!templates.has(key)) templates.set(key,factory())
    return templates.get(key)
  }

  // Statische und skinnbare Teile werden mit derselben lokalen Matrix gebacken.
  class Batch {
    p = []; n = []; colors = []; index = []; joints = []
    joint = -1
    origin = vector(0,0,0)
    bind(id, xyz) {
      this.joint = id
      this.origin.copy(xyz)
      return this
    }
    add(g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0) {
      const base=this.p.length/3, color=new T.Color(c)
      const {position,normal}=g.attributes
      const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz))
      m.scale(vector(sx,sy,sz)).setPosition(vector(x,y,z).add(this.origin))
      const norm=new T.Matrix3().getNormalMatrix(m), v=new T.Vector3()
      for(let i=0;i<position.count;i++){
        v.fromBufferAttribute(position,i).applyMatrix4(m)
        this.p.push(v.x,v.y,v.z)
        v.fromBufferAttribute(normal,i).applyNormalMatrix(norm)
        this.n.push(v.x,v.y,v.z)
        this.colors.push(color.r,color.g,color.b)
        if(this.joint>=0) this.joints.push(this.joint,0,0,0)
      }
      const idx=g.index?.array
      for(let i=0;i<(idx?idx.length:position.count);i++) this.index.push(base+(idx?idx[i]:i))
    }
    box(c,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
      this.add(cached('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,rx,ry,rz)
    }
    orb(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,n=8) {
      this.add(cached('o'+n,()=>new T.SphereGeometry(1,n,Math.max(5,Math.round(n*.64)))),c,x,y,z,w,h,d,rx,ry,rz)
    }
    cyl(c,x,y,z,r,h,r2=r,rx=0,ry=0,rz=0,n=10) {
      if(r===r2) this.add(cached('c'+n,()=>new T.CylinderGeometry(1,1,1,n)),c,x,y,z,r,h,r,rx,ry,rz)
      else this.add(new T.CylinderGeometry(r,r2,h,n),c,x,y,z,1,1,1,rx,ry,rz)
    }
    tube(c,x,y,z,r,d,r2=r,n=12) { this.cyl(c,x,y,z,r,d,r2,PI/2,0,0,n) }
    rivet(c,x,y,z,r,w,n=10) { this.cyl(c,x,y,z,r,w,r,0,0,PI/2,n) }
    torus(c,x,y,z,r,t,rx=0,ry=0,rz=0,n=20) {
      this.add(new T.TorusGeometry(r,t,6,n),c,x,y,z,1,1,1,rx,ry,rz)
    }
    link(c,x1,y1,z1,x2,y2,z2,r,r2=r,n=8) {
      const dir=vector(x2-x1,y2-y1,z2-z1), len=dir.length()
      const q=new T.Quaternion().setFromUnitVectors(vector(0,1,0),dir.normalize())
      const a=new T.Euler().setFromQuaternion(q)
      this.cyl(c,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,r2,len,r,a.x,a.y,a.z,n)
    }
    // Contours in horizontal planes [y, half-width, half-depth, z, x].
    // Optional angular sections for rolled steel, welded seams and angular housings.
    loft(c, rows, n=10, hard=false, axis='y') {
      const p=[],idx=[]
      for(let i=0;i<rows.length;i++) {
        const [a,w,d,z=0,x=0]=rows[i]
        for(let j=0;j<n;j++) {
          const t=(j+.5)*2*PI/n
          const u=Math.sin(t),v=Math.cos(t)
          const X=x+w*(hard?Math.sign(u)*Math.pow(Math.abs(u),.32):u)
          const Z=z+d*(hard?Math.sign(v)*Math.pow(Math.abs(v),.32):v)
          if(axis==='y') p.push(X,a,Z)
          else p.push(X,-Z,a)
          if(i>0){
            const b=(i-1)*n+j,k=(i-1)*n+(j+1)%n
            idx.push(b,k,b+n,k,k+n,b+n)
          }
        }
      }
      const e=(rows.length-1)*n
      for(let j=1;j<n-1;j++) idx.push(0,j+1,j,e,e+j,e+j+1)
      let g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setIndex(idx)
      if(hard)g=g.toNonIndexed()
      g.computeVertexNormals()
      this.add(g,c)
    }
    hull(c,rows) { this.loft(c,rows.map(([z,y,w,h,x])=>[z,w/2,h/2,-y,x]),12,true,'z') }
    bevel(c,x,y,z,w,h,d,f=.07) {
      const q=Math.min(w,h,d)*f, a=z-d/2,b=z+d/2
      this.hull(c,[[a,y,w-q*2,h-q*2,x],[a+q,y,w,h,x],[b-q,y,w,h,x],[b,y,w-q*2,h-q*2,x]])
    }
    geometry() {
      const g=new T.BufferGeometry()
      for(const [name,array] of [['position',this.p],['normal',this.n],['color',this.colors]])
        g.setAttribute(name,new T.Float32BufferAttribute(array,3))
      g.setIndex(this.index)
      if(this.joints.length) {
        const weights=new Float32Array(this.joints.length)
        for(let i=0;i<weights.length;i+=4) weights[i]=1
        g.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
        g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.joints,4))
      }
      g.computeBoundingSphere()
      return g
    }
  }

  // Lifetime belongs to a single scene. Materials are shared between actors,
  // geometry is shared per outfit. Dispose each GPU allocation exactly once.
  function resources() {
    const bank=new Map(), owned=new Set()
    const own=o=>(owned.add(o),o)
    function get(key,build) {
      if(!bank.has(key))bank.set(key,build())
      return bank.get(key)
    }
    const material=(key,build)=>get('material:'+key,()=>own(build()))
    const geometry=(key,build)=>get('geometry:'+key,()=>own(build()))
    function mesh(key,mat,build) {
      const geo=geometry(key,()=>{const b=new Batch();build(b);return b.geometry()})
      const obj=new T.Mesh(geo,mat)
      obj.name=key
      return obj
    }
    function dispose() {
      for(const o of owned) o.dispose()
      bank.clear()
      owned.clear()
    }
    return {own,get,material,geometry,mesh,dispose}
  }
  L.art={T,Batch,PI,sides,vector,clamp,ramp,pulse,resources}
})()
