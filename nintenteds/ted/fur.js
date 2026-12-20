// UV space runs from nape to nose around the head, ventral to dorsal along v.
const T = THREE;
export const { abs, sin, cos, sqrt, exp, max, min, PI, hypot } = Math;
export const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
export const clamp = (v,a=0,b=1) => min(b,max(a,v));
export const mix = (a,b,t) => a + (b-a)*t;
export function rng(seed) {
  return () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296);
}
export function grid(cols,rows,point,reverse=false) {
  const pos=[],uv=[],indices=[],colors=[];
  for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++) {
    const u=i/cols,v=j/rows;
    const [x,y,z,c=1] = point(u,v);
    pos.push(x,y,z); uv.push(u,v);
    if(typeof c==='number') colors.push(c,c,c); else colors.push(...c);
    const a=j*(cols+1)+i,b=a+cols+1;
    if(i<cols && j<rows) indices.push(...(reverse?[a,b,a+1,a+1,b,b+1]:[a,a+1,b,a+1,b+1,b]));
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}
export function mesh(parent,g,m,x=0,y=0,z=0,zone='') {
  const o=new T.Mesh(g,m);
  o.position.set(x,y,z);
  if(zone) o.userData.zone=zone;
  parent.add(o);
  return o;
}
export function curve(parent,points,thickness,mat) {
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),12,thickness,5,false);
  return mesh(parent,g,mat);
}
export function createFur(face=false) {
  const canvas=document.createElement('canvas'), w=canvas.width=1024,h=canvas.height=512;
  const ctx=canvas.getContext('2d'), r=rng(face?529:3303);
  ctx.fillStyle=face?'#72757c':'#6c6f77';ctx.fillRect(0,0,w,h);
  // Short guard hairs, brushed outwards over the cheekbone and back from the shoulder.
  for(let i=0;i<120000;i++){
    const x=r()*w,y=r()*h,dx=(x-w/2)/125,dy=(y-273)/116;
    const flow=Math.atan2(dy-.32,dx*(dy<0?.84:1.61))+.14*sin(x*.067+.016*y);
    const a=(face?flow:1.47+.29*sin(x*.012)+.14*sin(y*.054)) + (r()-.5)*(face?.49:.68);
    const l=(face?2.25:5)+r()*(face?5:6);
    ctx.strokeStyle=r()<.53?'rgba(227,226,220,.24)':'rgba(26,27,38,.26)';
    ctx.lineWidth=face?.33+r()*.66:.4+r()*.78;ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+l*cos(a),y+l*sin(a));ctx.stroke();
  }
  if(face){
    // The coat parts above the nose, sweeps around each eye and lies out
    // towards the cheek. Draw neighbouring guard hairs in small locks.
    for(let i=0;i<12800;i++){
      const x=275+r()*474,y=45+r()*414,dx=x-w/2,dy=y-280;
      const socket=exp(-(((abs(dx)-67)/56)**2)-((dy+39)/34)**2);
      const brow=sin((y-247)/26)*socket;
      const base=Math.atan2(dy-20,dx*(dy<0?.74:1.45))+.12*sin(.039*x+.023*y)
        +Math.sign(dx)*(.64*brow+.23*socket)+.25*(r()-.5);
      const reach=(3.4+r()*7.8)*(1-.36*socket),pale=r()<.51;
      for(let j=0;j<4;j++){
        const u=x+r()*3-1.5,v=y+r()*2.7-1.35;
        const angle=base+.22*(r()-.5),d=reach*(.61+.52*r());
        ctx.strokeStyle=(j===3?!pale:pale)?'rgba(237,235,223,.29)':'rgba(17,18,27,.33)';
        ctx.lineWidth=.34+r()*.52;ctx.beginPath();ctx.moveTo(u,v);
        ctx.lineTo(u+d*cos(angle),v+d*sin(angle));ctx.stroke();
      }
    }
  }
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.anisotropy=4;
  const coat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.97,side:T.DoubleSide});
  coat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float rim = pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight += vec3(.105,.106,.112)*rim;
      outgoingLight *= .88 + .18*normal.y + .12*normal.z;
      #include <opaque_fragment>`);
  };
  return coat;
}
// Sparse tapered tips pick up rim light. Their roots share the underlying skin coordinates.
export function hairs(parent,source,count,len,seed){
  const g=source.geometry,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color;
  const r=rng(seed),vert=[],color=[],indices=[],weights=[];
  const target=g.morphAttributes.position?.[0],posed=[];
  const shift=V(),delta=V();
  for(let k=0;k<count;k++){
    const j=3*Math.floor(r()*g.index.count/3),ids=[0,1,2].map(o=>g.index.getX(j+o));
    const a=r(),b=(1-a)*r(),w=[a,b,1-a-b],v=V(),normal=V(),col=V();
    ids.forEach((id,i)=>{
      v.addScaledVector(V().fromBufferAttribute(p,id),w[i]);
      normal.addScaledVector(V().fromBufferAttribute(n,id),w[i]);
      col.addScaledVector(V().fromBufferAttribute(c,id),w[i]);
    });
    const d=len*(.32+.68*r()),side=V(r()-.5,r()-.5,r()-.5).cross(normal).normalize().multiplyScalar(.00054);
    const end=v.clone().addScaledVector(normal,d);end.y-=d*.45;
    if(source.isSkinnedMesh)end.z-=d*.92;
    else if(target){
      // Fur follows the surface rather than pointing straight at the camera.
      const cheek=clamp((.054-v.y)*12),chin=clamp((-v.y-.08)*22);
      end.addScaledVector(normal,-.36*d);
      end.x+=d*v.x*(6.4+4*cheek);
      end.y+=d*(1.06-1.31*cheek-.12*chin);
      end.z-=d*(.42+cheek*.26);
    }else{end.x+=v.x*d*3;end.y+=v.y*d*2.2;}
    vert.push(...v.clone().sub(side).toArray(),...v.add(side).toArray(),...end.toArray());
    // Keep the hair roots on the chin while the jaws open. All three
    // vertices follow the same barycentric displacement as their follicle.
    if(target){
      shift.set(0,0,0);
      ids.forEach((id,i)=>shift.addScaledVector(delta.set(target.getX(id)-p.getX(id),
        target.getY(id)-p.getY(id),target.getZ(id)-p.getZ(id)),w[i]));
      for(let j=vert.length-9;j<vert.length;j+=3)posed.push(vert[j]+shift.x,vert[j+1]+shift.y,vert[j+2]+shift.z);
    }
    const brightness=target?.079+r()*.112:.084+r()*.12;
    for(let m=0;m<3;m++){
      const l=brightness*(m===2?1.32:1);
      color.push(col.x*l*.94,col.y*l*.97,col.z*l*1.09);
    }
    if(source.isSkinnedMesh){
        // Use the same barycentric weights as the hair root. A triangle
        // can straddle two rings and touch up to three adjacent bones.
        let first=Infinity;
        for(const id of ids)first=Math.min(first,g.attributes.skinIndex.getX(id));
        const blend=[0,0,0,0];
        for(let q=0;q<3;q++){
          const id=ids[q],slot=g.attributes.skinIndex.getX(id)-first;
          blend[slot]+=w[q]*g.attributes.skinWeight.getX(id);
          blend[slot+1]+=w[q]*g.attributes.skinWeight.getY(id);
        }
        for(let i=0;i<3;i++){
          indices.push(first,first+1,blend[2]?first+2:0,0);
          weights.push(...blend);
        }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vert,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  if(target)geo.morphAttributes.position=[new T.Float32BufferAttribute(posed,3)];
  geo.computeVertexNormals();
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  if(!source.isSkinnedMesh) return mesh(parent,geo,mat);
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const coat=new T.SkinnedMesh(geo,mat);
  parent.add(coat);coat.bind(source.skeleton,source.bindMatrix);coat.frustumCulled=false;
  return coat;
}
