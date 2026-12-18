import {V,clamp,mix} from './fur.js';

// Sample the actual skinned coat in torso space. The rib cage, shoulders
// and pelvis all change orientation during a roll. A fixed ellipsoid in
// the rest pose would slide across the fur at every step.
export function coatSurface(mesh,bones,meshCols,meshRows){
  const stride=3,cols=meshCols/stride,rows=meshRows/stride;
  const a=mesh.geometry.attributes;
  const transforms=bones.map(()=>new THREE.Matrix4());
  const samples=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<cols;i++){
    const k=(j*(meshCols+1)+i)*stride;
    samples.push({i,j,point:V(),normal:V(),position:V().fromBufferAttribute(a.position,k),
      source:V().fromBufferAttribute(a.normal,k),shade:a.color.getX(k),
      bone:a.skinIndex.getX(k),weight:a.skinWeight.getY(k)});
  }
  for(const s of samples){
    const k=s.j*cols+s.i;
    s.left=samples[k+(s.i===0?cols-1:-1)];
    s.right=samples[k+(s.i===cols-1?1-cols:1)];
    s.prev=samples[k-cols]||s;
    s.next=samples[k+cols]||s;
  }
  const tmp=V(),along=V(),across=V(),d=V(),normal=V();
  function update(){
    for(let i=0;i<bones.length;i++){
      bones[i].updateMatrix();
      transforms[i].multiplyMatrices(bones[i].matrix,mesh.skeleton.boneInverses[i]);
    }
    for(const s of samples){
      const m=transforms[s.bone],n=transforms[s.bone+1];
      s.point.copy(s.position).applyMatrix4(m).lerp(tmp.copy(s.position).applyMatrix4(n),s.weight);
      s.normal.copy(s.source).transformDirection(m).lerp(tmp.copy(s.source).transformDirection(n),s.weight).normalize();
    }
  }
  // Each ring starts near its shoulder or hip. Neighbouring vertices
  // usually project to the same patch. Interpolate within it to avoid
  // visible jumps when crossing the boundary between samples.
  const hit={normal,depth:0,u:0,v:0,shade:1};
  function project(p,seed){
    let c=seed,best=p.distanceToSquared(c.point);
    for(let k=0;k<22;k++){
      const prev=c;
      for(const s of prev.neighbours){
        const dist=p.distanceToSquared(s.point);
        if(dist<best){best=dist;c=s;}
      }
      if(c===prev)break;
    }
    hit.sample=c;
    const {left,right,prev,next}=c;
    d.subVectors(p,c.point);
    along.subVectors(next.point,prev.point);
    across.subVectors(right.point,left.point);
    const aa=along.lengthSq(),bb=across.lengthSq(),ab=along.dot(across);
    const l=d.dot(along),w=d.dot(across),det=Math.max(1e-10,aa*bb-ab*ab);
    const y=clamp((bb*l-ab*w)/det,-.35,.35);
    const x=clamp((aa*w-ab*l)/det,-.35,.35);
    normal.copy(c.normal)
      .addScaledVector(tmp.subVectors(next.normal,prev.normal),y)
      .addScaledVector(tmp.subVectors(right.normal,left.normal),x).normalize();
    d.addScaledVector(along,-y).addScaledVector(across,-x);
    hit.depth=d.dot(normal);
    hit.u=(c.i+2*x)/cols;
    hit.v=(c.j+2*y)/rows;
    hit.shade=c.shade+y*(next.shade-prev.shade)+x*(right.shade-left.shade);
    return hit;
  }
  for(const s of samples)s.neighbours=[s.left,s.right,s.prev,s.next];
  function start(front,side){return samples[Math.round(rows*(front?.625:.25))*cols+Math.round(cols*(side>0?.25:.75))]}
  return {update,project,start};
}

// Merge the upper sleeve into the rib cage or haunch. At the junction the
// two meshes use the same normal, coat colour and UVs. The lower leg keeps
// its own texture space so that the moving paw cannot twist the shoulder.
export function coatJoin(geo,front,side,colsPerRing,shaft){
  const a=geo.attributes,base=a.color.clone(),pos=a.position,norm=a.normal;
  const patch=new THREE.BufferAttribute(new Float32Array(pos.count*3),3);
  patch.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('coatJoin',patch);
  const p=V(),n=V();
  const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
  const limit=Math.ceil(shaft*.78)*colsPerRing;
  const normals=new Float32Array(limit*3);
  function shape(coat){
    let seed=coat.start(front,side);
    for(let j=0;j<limit;j+=colsPerRing){
      const envelope=1-smooth((j/colsPerRing/shaft-.56)/.22);
      let near=seed;
      for(let i=j;i<j+colsPerRing;i++){
        const hit=coat.project(p.fromBufferAttribute(pos,i),near);
        near=hit.sample;
        if(i===j)seed=near;
        const h=hit.depth;
        const blend=envelope*(1-smooth((h-.008)/(front?.054:.073)));
        patch.setXYZ(i,hit.u,hit.v,blend);
        const shade=mix(base.getX(i),hit.shade,blend);
        a.color.setXYZ(i,shade,shade,shade);
        hit.normal.toArray(normals,3*i);
        // Round the fold on the outer side without pulling an internal
        // cap out through the surface or displacing the elbow or paw.
        const width=front?.033:.043;
        if(h>-.04&&h<width){
          const relief=.25*width*envelope*smooth((h+.04)/.04)*(1-Math.max(0,h)/width)**2;
          p.addScaledVector(hit.normal,relief);
          pos.setXYZ(i,p.x,p.y,p.z);
        }
      }
    }
    a.color.needsUpdate=true;patch.needsUpdate=true;
  }
  function shade(){
    for(let i=0;i<limit;i++){
      const t=patch.getZ(i);
      if(t===0)continue;
      n.fromBufferAttribute(norm,i).lerp(p.fromArray(normals,3*i),t).normalize();
      norm.setXYZ(i,n.x,n.y,n.z);
    }
  }
  return {shape,shade};
}
