// Local prop workshop. Side drawings use (forward, up), in thousandths of a
// scene unit. Each moving part is baked separately, in its own pivot space.
(function(R,T){
'use strict';
const colors={
  steel:0x636165,iron:0x454447,dark:0x2d2d30,black:0x16171a,edge:0x838181,
  ash:0x565658,grip:0x303032,olive:0x606141,brass:0xb38950,walnut:0x79391f,
  honey:0xb06631,brown:0x613722,sand:0x9b815e,earth:0x6e614d,ivory:0xf2dcc0,
  silver:0xa7a5a0,amber:0x784d2e,red:0x9f3725,blue:0x333942
};
const finish=new T.MeshPhongMaterial({vertexColors:true,shininess:38,specular:0x47434a});
// One shader for all opaque parts. The two surface channels carry polish and
// wood weight. Grain stays in model space while the player inspects the prop.
finish.onBeforeCompile=shader=>{
  const varying='varying vec3 vCast; varying vec2 vFinish;\n';
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vCast=position;vFinish=uv;
  `);
  shader.fragmentShader=varying+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float gloss=vFinish.x;
    float seed=dot(vCast,vec3(147.74,95.45,41.21));
    float streak=sin(vCast.z*30.+sin(seed*.29))+sin(vCast.z*13.+vCast.y*42.);
    float fiber=sin(1090.*(vCast.y+.37*vCast.x)+streak*3.+sin(seed)*2.);
    float fine=fract(sin(dot(floor(vCast*1100.),vec3(3.18,7.21,13.39)))*537.15);
    diffuseColor.rgb*=1.+(fine-.5)*.14+vFinish.y*(.20*fiber+.16*sin(streak+seed*.8)+.09*streak);
  `).replace('#include <specularmap_fragment>',`
    #include <specularmap_fragment>
    specularStrength*=gloss;
  `).replace('#include <opaque_fragment>',`
    vec3 eye=normalize(vViewPosition);
    float rim=pow(1.-clamp(dot(eye,normal),0.,1.),3.);
    float sky=pow(max(0.,dot(reflect(-eye,normal),normalize(vec3(-.25,.85,-.48)))),12.);
    // Cool grazing light against the warm cinema. Keep rubber dark and
    // brushed steel bright without applying a flat outline to the receiver.
    outgoingLight+=(rim*vec3(.22,.31,.43)+sky*vec3(.21,.24,.31))*gloss;
    float worn=pow(max(0.,dot(reflect(-eye,normal),normalize(vec3(.47,.74,.25)))),16.);
    outgoingLight+=vec3(.31,.24,.18)*worn*gloss;
    #include <opaque_fragment>
  `);
};
const palette={};
for(const [key,rgb] of Object.entries(colors)){
  const wood=['walnut','honey','brown'].includes(key);
  const matte=['grip','olive','sand','earth','black'].includes(key);
  palette[key]={color:new T.Color(rgb),gloss:wood?.31:matte?.16:key==='silver'?.94:.65,wood:+wood};
}
function casting(parent){
  const xyz=[],normal=[],color=[],surface=[],indices=[];
  const matrix=new T.Matrix4(),euler=new T.Euler(),p=new T.Vector3(),n=new T.Vector3();
  function add(geo,c,u,y,x=0,rx=0,ry=0,rz=0){
    const paint=palette[c];
    if(!paint)throw Error('Unknown finish '+c);
    const base=xyz.length/3,attr=geo.attributes;
    matrix.makeRotationFromEuler(euler.set(rx,ry,rz));
    for(let i=0;i<attr.position.count;i++){
      p.fromBufferAttribute(attr.position,i).applyMatrix4(matrix);
      n.fromBufferAttribute(attr.normal,i).applyMatrix4(matrix);
      xyz.push((x+p.x)*.001,(y+p.y)*.001,(p.z-u)*.001);
      normal.push(n.x,n.y,n.z);
      // A narrow brushed line follows bevels rather than the UV bounds of boxes.
      const bevel=1-Math.max(Math.abs(n.x),Math.abs(n.y),Math.abs(n.z));
      const highlight=Math.min(1,bevel*4)*paint.gloss*.056;
      color.push(paint.color.r+highlight,paint.color.g+highlight,paint.color.b+highlight);
      surface.push(paint.gloss,paint.wood);
    }
    if(geo.index)for(const i of geo.index.array)indices.push(i+base);
    else for(let i=0;i<attr.position.count;i++)indices.push(base+i);
  }
  // As in the airport workshop, holes are contours through the entire solid.
  function plate(points,w,c,r=2,x=0,holes=[]){
    const path=a=>{
      const t=[];
      for(let i=0;i<a.length;i+=2)t.push(new T.Vector2(a[i],a[i+1]));
      return t;
    };
    const shape=new T.Shape(path(points));
    for(const h of holes)shape.holes.push(new T.Path(path(h)));
    r=Math.min(r,w*.32);
    const part=new T.ExtrudeGeometry(shape,{depth:w-2*r,bevelEnabled:r>0,
      bevelSegments:r>=5?2:1,bevelSize:r,bevelThickness:r,curveSegments:4});
    add(part,c,0,0,x-w/2+r,0,Math.PI/2);
  }
  function box(u,y,l,h,w,c,x=0,angle=0){
    add(new T.BoxGeometry(w,h,l),c,u,y,x,angle);
  }
  // Chamfered cross-section, rounded with short facets along the long axis.
  function casing(a,b,y,w,h,c,r=4,x=0){
    const i=w/2,j=h/2,k=Math.min(i*.92,j*.92,r),bevel=Math.min(k*.36,(b-a)*.18);
    const shape=new T.Shape([[-i+k,-j],[i-k,-j],[i,-j+k],[i,j-k],[i-k,j],[-i+k,j],[-i,j-k],[-i,-j+k]].map(([u,v])=>new T.Vector2(u,v)));
    add(new T.ExtrudeGeometry(shape,{depth:b-a-bevel*2,bevelEnabled:true,bevelSegments:1,
      bevelThickness:bevel,bevelSize:bevel*.46}),c,b-bevel,y,x);
  }
  function tube(a,b,y,r,c,x=0,r2=r,sides=18){
    add(new T.CylinderGeometry(r,r2,b-a,sides),c,(a+b)*.5,y,x,Math.PI/2);
  }
  function stud(u,y,x,r,c,h=3,sides=12){
    add(new T.CylinderGeometry(r,r,h,sides),c,u,y,x,0,0,Math.PI/2);
  }
  function ring(u,y,r,thick,c,x=0){
    add(new T.TorusGeometry(r,thick,6,32),c,u,y,x);
  }
  function rod(u,y,v,z,h,w,c,x=0){
    box((u+v)/2,(y+z)/2,Math.hypot(v-u,z-y)+1,h,w,c,x,Math.atan2(z-y,v-u));
  }
  function seal(name){
    if(!indices.length)return;
    const geo=new T.BufferGeometry();
    for(const [key,data,size] of [['position',xyz,3],['normal',normal,3],['color',color,3],['uv',surface,2]])
      geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
    geo.setIndex(indices);geo.computeBoundingBox();geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,finish);mesh.name=name;parent.add(mesh);
  }
  return {plate,box,casing,tube,stud,ring,rod,seal};
}
R.casting=casting;
})(Rex,THREE);
