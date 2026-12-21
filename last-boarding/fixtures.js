'use strict';
// A prop owns a few indices in the existing scene batches. Keep their bind
// transforms so a saved prop can be reconstructed without serialising matrices.
window.boardingFixtures=function(T,scene,contacts){
  const props=[],moving=[],hitPoint=new T.Vector3(),local=new T.Vector3();
  const pivot=new T.Matrix4(),m=new T.Matrix4(),up=new T.Vector3(0,0,1);
  const off=new T.Color(0x293643);
  let current=null;
  const dents=new T.InstancedMesh(new T.CircleGeometry(1,8),new T.MeshBasicMaterial({
    side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
  }),48);
  dents.count=0;dents.frustumCulled=false;scene.add(dents);
  const dent=new T.Object3D(),tint=new T.Color(),normal=new T.Vector3();
  let cursor=0;
  function begin(kind,x,y,z,material,block=null){
    const id=[kind,x.toFixed(2),y.toFixed(2),z.toFixed(2)].join('/');
    const item={id,kind,x,y,z,material,block,parts:[],marks:[],pose:new T.Matrix4(),
      state:0,start:0,progress:0,animated:['pot','chair','case'].includes(kind)};
    if(block)item.rest={...block};
    props.push(item);current=item;
    if(item.animated)moving.push(item);
    return item;
  }
  function end(){current=null;}
  function capture(matrix,solid,form){
    if(!current)return null;
    const part={item:current,solid,form,bind:matrix.clone(),inv:matrix.clone().invert()};
    current.parts.push(part);
    return part;
  }
  function bind(part,mesh,index,color){
    Object.assign(part,{mesh,index,color});
  }
  // The whole pane is bounded by physical mullions. Its crack lives on the
  // pane material itself, so removing the pane also removes the crack.
  function pane(mesh,x,y,z){
    const item=begin('glass',x,y,z,'glass');
    item.mesh=mesh;item.clean=mesh.material;
    mesh.updateMatrix();
    capture(m.makeScale(mesh.geometry.parameters.width,mesh.geometry.parameters.height,.012).premultiply(mesh.matrix),true,'box');
    end();
  }
  function broken(item){
    if(item.crack)return item.crack;
    const c=document.createElement('canvas');c.width=c.height=256;
    const g=c.getContext('2d');g.fillStyle='rgba(185,215,230,.18)';g.fillRect(0,0,256,256);
    g.strokeStyle='#e6faff';g.lineWidth=1.4;
    for(let i=0;i<13;i++){
      const a=i*2.4,r=55+55*Math.sin(7.8*i)**2;
      g.beginPath();g.moveTo(128,128);
      for(let j=1;j<=5;j++){
        const b=a+Math.sin(i*3+j*4)*.123;
        g.lineTo(128+Math.sin(b)*r*j/5,128+Math.cos(b)*r*j/5);
      }
      g.stroke();
    }
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    const scale=item.mesh.geometry.parameters;
    tex.repeat.set(3/scale.width,3/scale.height);
    item.crack=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.88,side:T.DoubleSide,depthWrite:false});
    return item.crack;
  }
  function update(item,q){
    item.progress=q;
    const {kind,x,y,z,block,state,pose}=item;
    if(kind==='glass'){
      item.mesh.visible=state<2;
      item.mesh.material=state===1?broken(item):item.clean;
    }else if(kind==='screen'){
      item.mesh.visible=!!state;
    }else if(kind==='lamp'){
      for(const part of item.parts){
        const {mesh,index,color}=part;
        mesh.setColorAt(index,state?off:color);mesh.instanceColor.needsUpdate=true;
      }
    }else if(item.animated){
      const angle=q*(kind==='case'?1.82:Math.PI*.5),sin=Math.sin(angle);
      pose.makeTranslation(-x,-y,-z);
      pose.premultiply(m.makeRotationX(kind==='case'?-angle:angle));
      pose.premultiply(m.makeTranslation(x,y+(kind==='pot'?.40:kind==='chair'?.42:0)*sin,z));
      for(const part of item.parts){
        const {mesh,index,bind,inv}=part;
        m.multiplyMatrices(pose,bind);
        mesh.setMatrixAt(index,m);mesh.instanceMatrix.needsUpdate=true;
        if(part.solid)inv.copy(m).invert();
      }
      if(block){
        Object.assign(block,item.rest);
        if(q>.5){
          block.z=z+.37;block.w=kind==='pot'?.39:.43;block.d=kind==='pot'?.39:.66;
          block.radius=0;
        }
      }
      for(const mark of item.marks)dents.setMatrixAt(mark.index,m.multiplyMatrices(pose,mark.matrix));
      if(item.marks.length)dents.instanceMatrix.needsUpdate=true;
    }
  }
  function restore(story){
    dents.count=cursor=0;
    for(const item of props){
      item.marks.length=0;
      const saved=story.damageState?.[item.id];
      item.state=(saved===1||saved===2&&item.kind==='glass')?saved:0;
      update(item,item.state?1:0);
    }
    contacts.beginFrame();
  }
  function tick(time,calm){
    for(const item of moving){
      if(!item.state||item.progress===1)continue;
      const t=calm?1:Math.min(1,Math.max(0,(time-item.start)/.48));
      update(item,t*t*(3-2*t));
      contacts.beginFrame();
    }
  }
  function scar(item,part){
    const index=cursor++%dents.instanceMatrix.count;
    for(const prop of moving){
      const old=prop.marks.findIndex(mark=>mark.index===index);
      if(old!==-1)prop.marks.splice(old,1);
    }
    const x=Math.abs(local.x),y=Math.abs(local.y),z=Math.abs(local.z);
    if(part.form==='cylinder'&&y<.498)normal.set(local.x,0,local.z);
    else if(part.form==='sphere')normal.copy(local);
    else if(y>x&&y>z)normal.set(0,Math.sign(local.y),0);
    else if(x>z)normal.set(Math.sign(local.x),0,0);
    else normal.set(0,0,Math.sign(local.z));
    normal.transformDirection(m.copy(part.inv).transpose());
    dent.position.copy(hitPoint).addScaledVector(normal,.004);
    dent.quaternion.setFromUnitVectors(up,normal);
    dent.scale.setScalar(item.material==='wood'?.041:.026);
    dent.updateMatrix();
    dents.setMatrixAt(index,dent.matrix);
    dents.setColorAt(index,tint.setHex(item.material==='wood'?0x4a2517:0x202933));
    dents.count=Math.min(dents.instanceMatrix.count,dents.count+1);
    dents.instanceColor.needsUpdate=dents.instanceMatrix.needsUpdate=true;
    if(item.animated)item.marks.push({index,matrix:dent.matrix.clone().premultiply(m.copy(item.pose).invert())});
  }
  // The nearest solid has already been found by the main shot trace. Match
  // only a surface at that point, never an object farther down the same ray.
  function hit(ray,distance,time,story,marks=true){
    if(!Number.isFinite(distance)||distance<=0||distance>=64)return;
    ray.at(distance,hitPoint);
    for(const item of props){
      if(item.kind==='glass'&&item.state===2)continue;
      if(item.animated&&Math.abs(hitPoint.x-item.x)>1.1)continue;
      for(const part of item.parts){
        if(!part.solid)continue;
        local.copy(hitPoint).applyMatrix4(part.inv);
        // The LCD, its chassis and the glass front are separate flush layers.
        if(item.kind==='screen'&&local.z>.5&&local.z<=1.04)local.z=.5;
        if(Math.max(Math.abs(local.x),Math.abs(local.y),Math.abs(local.z))>.502)continue;
        if(part.form==='cylinder'&&local.x**2+local.z**2>.252)continue;
        if(marks&&item.kind!=='glass'&&item.kind!=='lamp'&&item.kind!=='screen')scar(item,part);
        if(!item.state||item.kind==='glass'&&item.state===1){
          if(item.kind!=='fixed'){
            item.state++;item.start=time;
            (story.damageState??={})[item.id]=item.state;
            if(!item.animated)update(item,1);
            contacts.beginFrame();
          }
        }
        return item.material;
      }
    }
  }
  return {begin,end,capture,bind,pane,hit,tick,restore};
};
