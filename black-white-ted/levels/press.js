// Kleiner Geometriesatz. Alle Teile einer starren Baugruppe werden zu einem
// Netz mit Vertexfarben, alle Druckschilder zu einem zweiten Netz gebündelt.
const T=window.THREE;
const red=[212/255,0,0], darkred=[120/255,0,0], hot=[1,.063,.063];
const colours={red,darkred,hot};
const rgb=v=>colours[v]||[v/255,v/255,v/255];
const face=new T.Vector3(),norm=new T.Vector3(),mat=new T.Matrix4(),nm=new T.Matrix3(),rot=new T.Quaternion();
const unit={
  box:new T.BoxGeometry(), cylinder:new T.CylinderGeometry(.5,.5,1,12),
  cone:new T.CylinderGeometry(.25,.5,1,12),ball:new T.SphereGeometry(.5,12,8),
  ring:new T.TorusGeometry(.46,.04,5,28), label:new T.PlaneGeometry(),
};

export function press(scene,ink){
  const root=new T.Group(),owned=new Set(), jobs=[], signs=new Map();
  scene.add(root);
  scene.userData.occluders=[];
  const canvas=document.createElement('canvas');
  canvas.width=2048;canvas.height=2048;
  const ctx=canvas.getContext('2d');
  const atlas=new T.CanvasTexture(canvas);
  atlas.anisotropy=4;
  atlas.colorSpace=T.SRGBColorSpace;
  const print=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  owned.add(atlas);owned.add(print);
  function panel(txt,invert=false) {
    const key=txt+'|'+invert;
    if(signs.has(key))return signs.get(key);
    const i=signs.size;
    if(i>=64)throw new Error('Zu viele Druckplatten im Bezirk');
    const x=i%4*512, y=Math.floor(i/4)*128;
    ctx.save();ctx.translate(x,y);
    ctx.fillStyle=invert==='red'?'#d40000':invert?'#fff':'#000';
    ctx.fillRect(0,0,512,128);
    ctx.fillStyle=invert===true?'#000':'#fff';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='900 84px Impact, "Arial Black", sans-serif';ctx.fillText(txt,256,67,473);
    ctx.restore();atlas.needsUpdate=true;
    const uv=[(x+3)/2048,1-(y+125)/2048,506/2048,122/2048];signs.set(key,uv);return uv;
  }
  function batch(parent=root,offset=[0,0,0],yaw=0) {
    const group=new T.Group();group.position.set(...offset);group.rotation.y=yaw;parent.add(group);
    const solid={p:[],n:[],c:[],idx:[]},prints={p:[],n:[],uv:[],idx:[]};
    function add(shape,t,x,y,z,w,h,d,rx=0,ry=0,rz=0,uv) {
      const src=unit[shape],{position,normal}=src.attributes;
      const a=uv?prints:solid, base=a.p.length/3, col=rgb(t);
      rot.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
      mat.compose(face.set(x,y,z),rot,norm.set(w,h,d));nm.getNormalMatrix(mat);
      for(let i=0;i<position.count;i++){
        face.fromBufferAttribute(position,i).applyMatrix4(mat);a.p.push(face.x,face.y,face.z);
        norm.fromBufferAttribute(normal,i).applyMatrix3(nm).normalize();a.n.push(norm.x,norm.y,norm.z);
        if(uv)a.uv.push(uv[0]+src.attributes.uv.getX(i)*uv[2],uv[1]+src.attributes.uv.getY(i)*uv[3]);
        else a.c.push(...col);
      }
      for(const n of src.index.array)a.idx.push(base+n);
    }
    function done(){
      for(const a of [solid,prints]){
        if(!a.idx.length)continue;
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(a.p,3));
        geo.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));
        if(a.uv)geo.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2));
        else geo.setAttribute('color',new T.Float32BufferAttribute(a.c,3));
        geo.setIndex(a.idx);geo.computeBoundingSphere();owned.add(geo);
        group.add(new T.Mesh(geo,a.uv?print:ink('vertex')));
      }
      return group;
    }
    return {group,done,box:(...v)=>add('box',...v),cyl:(...v)=>add('cylinder',...v),ball:(...v)=>add('ball',...v),
      ring:(...v)=>add('ring',...v),cone:(...v)=>add('cone',...v),
      label:(text,x,y,z,w,h,turn=0,invert=false,rx=0,rz=0)=>add('label',0,x,y,z,w,h,1,rx,turn,rz,panel(text,invert))};
  }
  let t=0;
  return {batch,root,owned,jobs,scene,ink,
    update(game,dt){t+=Number.isFinite(dt)?dt:1/60;for(const job of jobs)job(game,t);},
    dispose(){scene.remove(root);scene.userData.occluders=[];owned.forEach(r=>r.dispose());owned.clear();jobs.length=0;}};
}
