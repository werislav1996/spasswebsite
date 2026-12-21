'use strict';
// The walking radius belongs to navigation. Projectiles use the actual 3D forms.
// Local directions deliberately keep their length so t is a distance in the world
// even after non-uniform scaling (e.g. a tilted seat or a moving forearm).
window.boardingContacts=function(T){
  const unit=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5));
  const matrix=new T.Matrix4(),inverse=new T.Matrix4(),point=new T.Vector3();
  const local=new T.Ray(),boneRay=new T.Ray();
  function transform(out,ray,m){
    const e=m.elements,{x,y,z}=ray.direction;
    out.origin.copy(ray.origin).applyMatrix4(m);
    out.direction.set(e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z);
  }
  function enter(ray,inv,form){
    transform(local,ray,inv);
    const o=local.origin,d=local.direction;
    if(form==='box'){
      if(unit.containsPoint(o))return 0;
      if(!local.intersectBox(unit,point))return Infinity;
      return point.sub(o).dot(d)/d.lengthSq();
    }
    if(form==='sphere'){
      const a=d.lengthSq(),b=o.dot(d),c=o.lengthSq()-.25;
      if(c<=0)return 0;
      const h=b*b-a*c;
      return h<0||b>=0?Infinity:(-b-Math.sqrt(h))/a;
    }
    // Finite cylinder or tapered sleeve, including both end discs.
    const slope=typeof form==='number'?form:form==='taper'?.12:0;
    const r=.5+slope*(o.y+(slope<0?.5:-.5)),s=slope*d.y;
    const a=d.x*d.x+d.z*d.z-s*s,b=o.x*d.x+o.z*d.z-r*s,c=o.x*o.x+o.z*o.z-r*r;
    if(c<=0&&Math.abs(o.y)<=.5)return 0;
    let best=Infinity;
    if(Math.abs(d.y)>1e-10){
      const t=((d.y>0?-.5:.5)-o.y)/d.y;
      if(t>=0&&(o.x+d.x*t)**2+(o.z+d.z*t)**2<=(r+s*t)**2)best=t;
    }
    const h=b*b-a*c;
    if(h<0)return best;
    if(Math.abs(a)<1e-10){
      const t=-c/(2*b);
      return t>=0&&t<best&&Math.abs(o.y+d.y*t)<=.5?t:best;
    }
    const root=Math.sqrt(h);
    for(let sign=-1;sign<=1;sign+=2){
      const t=(-b+sign*root)/a;
      if(t>=0&&t<best&&Math.abs(o.y+d.y*t)<=.5)best=t;
    }
    return best;
  }
  // Split static geometry once. A query only visits intersected branches.
  let pending=[],root;
  const moving=[];
  // Paint is supplied once, when static batches are built. Explicit fixture
  // materials take precedence. Do not inspect or raycast rendered triangles.
  function surfaceOf(paint,form){
    if(typeof paint==='string')return paint;
    switch(paint){
      case 0xb2c0be:case 0xc1ceca:case 0x8c999c:case 0xf7f1df:return 'tile';
      case 0x142c44:case 0x1d5368:case 0x233c50:case 0x286072:case 0x303d42:return 'plastic';
      case 0x713622:case 0xb5623e:case 0x452f27:return 'wood';
      case 0x536877:case 0xfff9da:return 'metal';
    }
    return form==='box'?'tile':'metal';
  }
  function add(m,form='box',parent,paint){
    if(parent)matrix.multiplyMatrices(parent,m);else matrix.copy(m);
    if(Math.abs(matrix.determinant())<1e-10)return;
    pending.push({box:unit.clone().applyMatrix4(matrix),inv:matrix.clone().invert(),form,material:surfaceOf(paint,form)});
  }
  function split(items){
    const box=new T.Box3();
    for(const item of items)box.union(item.box);
    if(items.length<=6)return {box,items};
    const span=box.getSize(point),axis=span.x>span.z?'x':'z';
    items.sort((a,b)=>a.box.min[axis]+a.box.max[axis]-b.box.min[axis]-b.box.max[axis]);
    const mid=items.length>>1;
    return {box,left:split(items.slice(0,mid)),right:split(items.slice(mid))};
  }
  function seal(){root=split(pending);pending=null;}
  function near(ray,box,limit){
    return box.containsPoint(ray.origin)||ray.intersectBox(box,point)&&point.distanceToSquared(ray.origin)<limit*limit;
  }
  // Only weapon effects request the struck surface. Visibility, movement
  // and projectile queries retain their existing distance-only contract.
  function query(ray,node,best,hit){
    if(!near(ray,node.box,best))return best;
    if(!node.items)return query(ray,node.right,query(ray,node.left,best,hit),hit);
    for(const item of node.items){
      if(!near(ray,item.box,best))continue;
      const t=enter(ray,item.inv,item.form);
      if(t<best){best=t;if(hit)hit.item=item;}
    }
    return best;
  }
  function track(mesh,indices,cacheInstances=false){
    const geo=mesh.geometry;
    if(!geo.boundingBox)geo.computeBoundingBox();
    const size=geo.boundingBox.getSize(new T.Vector3());
    if(mesh.geometry.type==='PlaneGeometry')size.z=.012;
    let form=geo.type==='SphereGeometry'?'sphere':'box';
    if(geo.type==='CylinderGeometry'||geo.type==='ConeGeometry'){
      const {radiusTop=0,radiusBottom=geo.parameters.radius}=geo.parameters;
      // The local diameter is normalised to one, even after a pot has tipped.
      form=(radiusTop-radiusBottom)/(2*Math.max(radiusTop,radiusBottom));
    }
    const material=mesh.userData.surface||(geo.type==='PlaneGeometry'&&mesh.material.transparent?'glass':'metal');
    moving.push({mesh,indices,size,form,material,parts:[],box:new T.Box3(),
      cache:cacheInstances?{matrix:new T.Matrix4(),version:-1}:null});
    dirty=true;
  }
  const world=new T.Matrix4();
  let dirty=true;
  // Share the latest rendered transforms across sight lines and projectiles,
  // even when one render advances the simulation by several small steps.
  function beginFrame(){dirty=true;}
  function refresh(){
    for(const entry of moving){
      const {mesh,indices,size,parts,box}=entry;
      if(!mesh.visible||!mesh.parent?.visible){entry.count=0;continue;}
      mesh.updateWorldMatrix(true,false);
      // Furniture only moves during its short fall. Reuse per-instance
      // bounds and inverses until the render batch or its parent changes.
      if(entry.cache){
        const cache=entry.cache;
        if(entry.count&&cache.version===mesh.instanceMatrix.version&&cache.matrix.equals(mesh.matrixWorld))continue;
        cache.matrix.copy(mesh.matrixWorld);cache.version=mesh.instanceMatrix.version;
      }
      entry.count=0;box.makeEmpty();
      const count=indices?indices.length:mesh.isInstancedMesh?mesh.count:1;
      for(let i=0;i<count;i++){
        if(mesh.isInstancedMesh){
          mesh.getMatrixAt(indices?indices[i]:i,matrix);
          world.multiplyMatrices(mesh.matrixWorld,matrix);
        }else world.copy(mesh.matrixWorld);
        world.scale(size);
        if(Math.abs(world.determinant())<1e-10)continue;
        const part=parts[entry.count]??={box:new T.Box3(),inv:new T.Matrix4(),moving:true,form:entry.form,material:entry.material};
        entry.count++;
        part.inv.copy(world).invert();
        // Exact axis-aligned extent of the transformed unit cube. Avoid
        // projecting eight corners for each moving part on every frame.
        const e=world.elements;
        const x=(Math.abs(e[0])+Math.abs(e[4])+Math.abs(e[8]))*.5;
        const y=(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))*.5;
        const z=(Math.abs(e[2])+Math.abs(e[6])+Math.abs(e[10]))*.5;
        part.box.min.set(e[12]-x,e[13]-y,e[14]-z);
        part.box.max.set(e[12]+x,e[13]+y,e[14]+z);
        box.union(part.box);
      }
    }
    dirty=false;
  }
  const surfaceMatrix=new T.Matrix4();
  function describe(ray,distance,hit){
    const {inv,form,material,moving}=hit.item,n=hit.normal;
    ray.at(distance,point).applyMatrix4(inv);
    const {x,y,z}=point;
    if(form==='sphere')n.copy(point);
    else if(form!=='box'&&Math.abs(y)<.49999){
      const slope=typeof form==='number'?form:form==='taper'?.12:0;
      n.set(x,-slope*Math.hypot(x,z),z);
    }else if(form!=='box'||Math.abs(y)>=Math.max(Math.abs(x),Math.abs(z)))n.set(0,Math.sign(y),0);
    else if(Math.abs(x)>Math.abs(z))n.set(Math.sign(x),0,0);
    else n.set(0,0,Math.sign(z));
    // Inverse transpose is required for rotated, non-uniformly scaled panels.
    n.transformDirection(surfaceMatrix.copy(inv).transpose());
    if(!n.lengthSq())n.copy(ray.direction).negate();
    else if(n.dot(ray.direction)>0)n.negate();
    hit.material=material;hit.moving=!!moving;hit.item=null;
  }
  function trace(ray,limit,hit){
    if(dirty)refresh();
    if(hit){hit.item=null;hit.material=null;hit.moving=false;}
    let best=query(ray,root,limit,hit);
    for(const entry of moving){
      if(!entry.count||!near(ray,entry.box,best))continue;
      for(let i=0;i<entry.count;i++){
        const item=entry.parts[i];
        if(!near(ray,item.box,best))continue;
        const t=enter(ray,item.inv,entry.form);
        if(t<best){best=t;if(hit)hit.item=item;}
      }
    }
    if(hit?.item)describe(ray,best,hit);
    return best;
  }
  // Cast solids are recorded in bind space while the skinned mesh is assembled.
  // Only the transform of each joint changes. Never raycast the rectangular portrait.
  function actor(){
    const groups=new Map(),result={distance:0,head:false,zone:'torso'};
    function part(joint,center,bind,form,zone){
      if(!groups.has(joint))groups.set(joint,[]);
      const inv=bind.clone();
      inv.elements[12]-=center.x;inv.elements[13]-=center.y;inv.elements[14]-=center.z;
      groups.get(joint).push({inv:inv.invert(),form,zone});
    }
    function hit(mesh,ray,limit){
      if(ray.distanceSqToPoint(mesh.position)>2.25)return null;
      mesh.updateWorldMatrix(true,true);
      let best=limit;
      for(const [bone,pieces] of groups){
        transform(boneRay,ray,inverse.copy(bone.matrixWorld).invert());
        for(const piece of pieces){
          const distance=enter(boneRay,piece.inv,piece.form);
          if(distance<best){best=distance;result.zone=piece.zone;result.head=piece.zone==='head';}
        }
      }
      if(best>=limit)return null;
      result.distance=best;return result;
    }
    return {part,hit};
  }
  // A circle against a round pot or a rectangle with rounded player clearance.
  function overlaps(b,x,z,radius){
    const u=Math.abs(x-b.x),v=Math.abs(z-b.z);
    if(b.radius)return u*u+v*v<(b.radius+radius)**2;
    if(u>=b.w+radius||v>=b.d+radius)return false;
    return Math.max(0,u-b.w)**2+Math.max(0,v-b.d)**2<radius*radius;
  }
  return {add,seal,track,beginFrame,trace,actor,overlaps};
};
