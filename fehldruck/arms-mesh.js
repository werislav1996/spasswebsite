// Kleine Druckerei für die Vordergrundmodelle. Alle Masse sind in Millimetern.
// Eine Geometrie pro beweglichem Teil, ein gemeinsamer Farbpass plus Tuschekante.
const T=globalThis.THREE;
export const PI=Math.PI, K=0x111318, coal=0x28282a, iron=0x505257, steel=0x92948f,
 nickel=0xcecec4, white=0xfff7db, red=0xe52629, rust=0x882222, brass=0xe1af5c,
 skin=0xe5bb91, shade=0x9e6751, leather=0x602d20, wood=0x995334, orange=0xf76722;

const vertexShader=`
attribute vec3 paint;
attribute vec3 hull;
uniform vec2 viewport;
varying vec3 n, pigment, local, eye;
void main(){
 vec4 v=modelViewMatrix*vec4(position,1.);
 eye=-v.xyz;
 n=normalize(normalMatrix*normal);
 pigment=paint;
 local=position;
 gl_Position=projectionMatrix*v;
 #ifdef INK
 vec2 dir=(normalMatrix*hull).xy;
 gl_Position.xy+=dir*inversesqrt(max(.05,dot(dir,dir)))*2.65*gl_Position.w/viewport;
 gl_Position.z+=.00016*gl_Position.w;
 #endif
}`;
const fragmentShader=`
varying vec3 n,pigment,local,eye;
uniform float glint;
uniform vec3 traces;
float scatter(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
void main(){
 #ifdef INK
 gl_FragColor=vec4(.027,.023,.032,1.);
 #else
 vec3 N=normalize(n),V=normalize(eye);
 float key=dot(N,normalize(vec3(-.48,.85,.36)));
 float brushed=sin(dot(local,vec3(.8,.34,.029)))+sin(dot(local,vec3(.04,.64,.096)));
 float light=key<-.42?.36:key<-.035?.57:key<.42?.82:1.05;
 float metallic=(1.-smoothstep(.03,.12,abs(pigment.r-pigment.b)))*smoothstep(.09,.28,pigment.r);
 float rim=1.-smoothstep(.02,.25,abs(dot(N,V)));
 float spec=dot(reflect(-V,N),normalize(vec3(-.49,.84,-.36)));
 float polish=.27*smoothstep(.8,.94,spec)+.34*rim;
 float band=dot(local,vec3(.24,.42,.126));
 float width=fwidth(band);
 float ink=(1.-smoothstep(.026,.065+width*.28,abs(fract(band)-.5)))*(1.-smoothstep(.25,.53,width));
 float hatch=ink*(1.-smoothstep(.04,.37,key));
 vec3 rgb=pigment*(light+.024*brushed)*(1.-.47*hatch);
 rgb+=vec3(1.,.97,.87)*(metallic*polish+glint*(.16+.38*max(0.,-N.z)));
 // Flecken und Tropfen bleiben beim Schwenken am jeweiligen Teil haften.
 if(max(traces.x,max(traces.y,traces.z))>.002){
   vec2 uv=vec2(local.z+local.x*.74,local.y+local.x*.31);
   float grit=scatter(floor(uv*.83));
   float speck=step(.64,grit)*(.25+.75*scatter(floor(uv*.112)));
   rgb=mix(rgb,vec3(.76,.618,.46),traces.x*speck*.49);
   if(traces.y>.002){
     vec2 p=uv/vec2(12.,17.);float r=scatter(floor(p));
     vec2 d=fract(p)-vec2(.22+.49*r,.28+.44*fract(r*47.));
     float bead=(1.-smoothstep(.097,.134,length(d)))*step(.22,r);
     float shine=1.-smoothstep(.018,.069,length(d+vec2(.044,-.046)));
     rgb=rgb*(1.-traces.y*(.097+.31*bead))+vec3(.61,.78,.84)*traces.y*(.77*shine+.12*bead);
   }
   if(traces.z>.002){
     vec2 p=uv/vec2(43.,32.);float r=scatter(floor(p));
     float blip=length(fract(p)-vec2(.28+.47*r,.33+.38*fract(r*28.)));
     float spill=(1.-smoothstep(.16,.22,blip+.076*grit))*step(.53,r);
     rgb=mix(rgb,vec3(.11,.24,.41)*light,traces.z*min(1.,spill+.6*step(.962,grit)));
   }
 }
 gl_FragColor=vec4(rgb,1.);
 #endif
}`;
const viewport={value:new T.Vector2(1280,720)},glint={value:0},traces={value:new T.Vector3()};
export function plateLight(w,h,flash,state){
  traces.value.set(state?.dust||0,state?.rain||0,state?.inkStain||0);
  viewport.value.set(w,h);glint.value=flash;
}
const stock=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{viewport,glint,traces}});
const outline=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.BackSide,defines:{INK:1},uniforms:{viewport,glint,traces}});
const unitBox=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7), tube=new T.CylinderGeometry(1,1,1,12,1);
const mat=new T.Matrix4(),norm=new T.Matrix3(),P=new T.Vector3(),N=new T.Vector3(),C=new T.Color(),Q=new T.Quaternion(),E=new T.Euler();
const V=(...a)=>new T.Vector3(...a);
const axis=V(0,1,0);
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();
  parent?.add(g);g.position.set(x,y,z);return g;
}
function geometry(g,shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const buf=g.userData.build??={p:[],n:[],c:[],i:[],h:[]};
  const pos=shape.attributes.position,n=shape.attributes.normal,idx=shape.index,base=buf.p.length/3;
  mat.compose(P.set(x,y,z),rx?.isQuaternion?rx:Q.setFromEuler(E.set(rx,ry,rz)),N.set(w,h,d));
  norm.getNormalMatrix(mat);
  C.setHex(color).convertLinearToSRGB();
  for(let i=0;i<pos.count;i++){
    P.fromBufferAttribute(pos,i).applyMatrix4(mat);
    N.fromBufferAttribute(n,i).applyMatrix3(norm).normalize();
    buf.p.push(P.x,P.y,P.z);buf.n.push(N.x,N.y,N.z);buf.c.push(C.r,C.g,C.b);
    // Ein gemeinsamer Eckscheitel über die Flächengrenze hinweg schliesst die Kontur.
    N.fromBufferAttribute(pos,i).applyQuaternion(rx?.isQuaternion?rx:Q).normalize();
    buf.h.push(N.x,N.y,N.z);
  }
  if(idx)for(let i=0;i<idx.count;i++)buf.i.push(base+idx.getX(i));
  else for(let i=0;i<pos.count;i++)buf.i.push(base+i);
}
// Vier gemeinsame Eckpunkte für gefaltete Flächen. Die optionale
// Auswärtsrichtung hinter den Ortskoordinaten hält die Tuschenaussenkante
// über die einzelnen Facetten eines gekrümmten Körpers hinweg geschlossen.
export function facette(g,color,a,b,c,d){
 const buf=g.userData.build??={p:[],n:[],c:[],i:[],h:[]},base=buf.p.length/3;
 P.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
 N.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
 N.crossVectors(P,N).normalize();
 C.setHex(color).convertLinearToSRGB();
 for(const p of d?[a,b,c,d]:[a,b,c]){
  buf.p.push(p[0],p[1],p[2]);buf.n.push(N.x,N.y,N.z);buf.c.push(C.r,C.g,C.b);
  buf.h.push(p[3]??N.x,p[4]??N.y,p[5]??N.z);
 }
 buf.i.push(base,base+1,base+2);
 if(d)buf.i.push(base,base+2,base+3);
}
export function bake(g){
  const parts=[];
  g.traverse(n=>{if(n.userData.build)parts.push(n);});
  for(const part of parts){
    const b=part.userData.build,geo=new T.BufferGeometry();
    for(const [key,src] of [['position','p'],['normal','n'],['paint','c'],['hull','h']])
      geo.setAttribute(key,new T.Float32BufferAttribute(b[src],3));
    geo.setIndex(b.i);
    part.add(new T.Mesh(geo,stock),new T.Mesh(geo,outline));
    delete part.userData.build;
  }
  return g;
}
export const box=(g,c,x,y,z,w,h,d,...r)=>geometry(g,unitBox,c,x,y,z,w,h,d,...r);
export const oval=(g,c,x,y,z,w,h,d,...r)=>geometry(g,ball,c,x,y,z,w,h,d,...r);
export const cyl=(g,c,x,y,z,r,h,...rot)=>geometry(g,tube,c,x,y,z,r,h,r,...rot);
export const barrel=(g,c,y,z,r,d,x=0)=>cyl(g,c,x,y,z,r,d,PI/2);
// Abgeplatzte Brünierung sitzt auf dem jeweiligen Teil, auch wenn Schlitten,
// Magazin oder Vorderschaft wandern. Der ungleichmässige Keil wird mitgebacken.
const chip=new T.BufferGeometry();
chip.setAttribute('position',new T.Float32BufferAttribute([
  0,0,-.5, 0,.45,-.36, 0,.26,-.17, 0,.5,.06, 0,.08,.5, 0,-.4,.18, 0,-.31,-.35
],3));
chip.setIndex([0,1,2,0,2,6,2,3,5,2,5,6,3,4,5]);chip.computeVertexNormals();
export function streak(g,c,x,y,z,length,width,tilt=0){
  geometry(g,chip,c,x,y,z,1,width,length,tilt,x<0?PI:0);
}
export function wear(g,x,y,z,length,seed,base=steel,shine=nickel){
  // Gleiche Seriennummer, gleiche Schrammen – auch nach einem Kontrollpunkt.
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<9;i++){
    const p=z+(rand()-.5)*length,d=2+rand()*length*.13;
    streak(g,base,x,y+rand()*1.4,p,d,1.3+rand()*2.2,rand()*.1-.05);
    if(i%3===0)streak(g,shine,x+Math.sign(x)*.08,y-.75,p+d*.2,d*.77,1.1);
  }
  for(let j=0;j<4;j++){
    const d=3+rand()*12;
    streak(g,j===1?shine:base,x,y-3-rand()*4,z-length*.24+j*3,d,1.17,.65+rand()*.25);
  }
}
export function rod(g,c,a,b,r){
  const dir=V(...b).sub(V(...a)),length=dir.length();
  cyl(g,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,new T.Quaternion().setFromUnitVectors(axis,dir.normalize()));
}
export function join(node,a,b){
  P.copy(b).sub(a);
  node.position.copy(a).lerp(b,.5);
  node.scale.y=P.length();
  node.quaternion.setFromUnitVectors(axis,P.normalize());
}
export function ring(g,c,x,y,z,r,s,rx=0,ry=0,rz=0){
  geometry(g,new T.TorusGeometry(r,s,6,24),c,x,y,z,1,1,1,rx,ry,rz);
}
export function bevel(g,c,x,y,z,w,h,d,k=5){
  const profile=new T.Shape();
  const a=w*.5,b=h*.5;
  profile.moveTo(-a+k,b);profile.lineTo(-a,b-k);profile.lineTo(-a,-b+k);profile.lineTo(-a+k,-b);
  profile.lineTo(a-k,-b);profile.lineTo(a,-b+k);profile.lineTo(a,b-k);profile.lineTo(a-k,b);profile.closePath();
  const geo=new T.ExtrudeGeometry(profile,{depth:d,bevelEnabled:false}).translate(0,0,-d*.5);
  geometry(g,geo,c,x,y,z,1,1,1);
}
export function screw(g,x,y,z,r=3){
  cyl(g,K,x,y,z,r+1,1.8,0,0,PI/2);
  cyl(g,nickel,x+Math.sign(x),y,z,r,1.8,0,0,PI/2);
  box(g,K,x+Math.sign(x)*2,y,z,1,r*1.45,1,.56);
}
export function legend(g,label,x,y,z,w,h,ry=0,rx=0,col='#faefcf'){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=96;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=col;ctx.font='900 81px Arial';ctx.textBaseline='middle';
  ctx.fillText(label,3,53,378);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const plaque=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
  g.add(plaque);plaque.position.set(x,y,z);plaque.rotation.set(rx,ry,0);
  return plaque;
}
export function sleeve(parent,side){
  // Diese Hülse wird zwischen Ellenbogen und Manschette gespannt.
  const g=group(parent);
  geometry(g,new T.CylinderGeometry(43,65,1,13),orange,0,0,0,1,1,1);
  for(const [y,r,h,c] of [[.41,50,.16,coal],[.474,49,.046,K],[.294,50,.044,white],
    [.235,51,.055,orange],[.196,52,.028,white],[-.21,62,.07,0xc9491c],[-.26,62,.026,K]]){
    cyl(g,c,0,y,0,r,h);
  }
  for(let i=0;i<8;i++){
    const a=2*PI*i/8;
    box(g,iron,47*Math.sin(a),.412,47*Math.cos(a),6,.099,3,0,a,0);
  }
  for(let i=0;i<4;i++)oval(g,i%2?0xe7541d:orange,0,.116-.1*i,0,55+i*2,.06,55+i*2);
  if(side<0){
    for(const [x,y,z,r] of [[30,.071,40,14],[16,.012,50,9],[4,.047,52,5],[30,-.08,46,5],[-6,.129,49,5],[38,.12,35,3],[23,.124,43,3]]){
      oval(g,K,x,y,z,r,.003*r,r);
    }
  }
  return g;
}
export function glove(parent,side){
  // Die rechte Hand umfasst die Griffachse. Die zweite ist gespiegelt.
  const g=group(parent),palm=group(g);
  palm.scale.x=side;
  oval(palm,coal,23,0,8,24,40,35,.14);
  oval(palm,K,25,-21,22,23,26,25);
  oval(palm,iron,42,4,13,7,28,24);
  box(palm,K,44,5,12,8,34,29,.15);
  box(palm,nickel,49,2,12,1,5,20,.15);
  box(palm,red,49,11,11,1,4,19,.15);
  // Umnähte Schutzplatte, ausgefranste Naht und blanke Schnalle.
  for(let i=0;i<6;i++){
    box(palm,steel,46.4,-9+i*4,29,2,2.1,1,.15);
    box(palm,steel,46,-9+i*4,-3,2,1.7,1,.15);
  }
  for(const z of [0,22])cyl(palm,nickel,49,2,z,2.5,2,0,0,PI/2);
  for(let i=0;i<3;i++)streak(palm,iron,48.2,-5,9+i*3,9-i,1.1,.73);
  oval(palm,coal,10,-13,36,28,30,16);
  oval(palm,coal,24,-19,39,29,32,28);
  for(let i=0;i<3;i++){
    const y=8-i*17,tip=35-i*2;
    oval(palm,iron,29,y,-13,14,10,13);
    rod(palm,coal,[31,y,-8],[24,y,-26],10);
    oval(palm,K,23,y,-26,11,9,11);
    rod(palm,skin,[23,y,-28],[-6,y,-30+i*2],8.4);
    oval(palm,skin,-7,y,-29+i*2,9,8,9);
    rod(palm,skin,[-7,y,-29+i*2],[-19,y-1,-14+i*2],7.5);
    oval(palm,shade,-18,y-1,-13+i*2,8,7,7);
    rod(palm,shade,[5,y+6,-34+i*2],[4,y-4,-36+i*2],.9);
    box(palm,K,tip,y,-6,5,3,14,.25);
  }
  const finger=group(palm,30,25,-7);finger.name='Zeigefinger';
  rod(finger,coal,[0,0,0],[-4,5,-27],10);
  oval(finger,skin,-5,5,-27,9,9,10);
  rod(finger,skin,[-6,5,-27],[-18,6,-42],8.5);
  oval(finger,shade,-18,6,-42,8,8,9);
  rod(finger,skin,[-19,6,-42],[-34,6,-42],7);
  oval(finger,skin,-33,6,-42,8,7,7);
  const thumb=group(palm,10,9,32);
  oval(thumb,coal,-6,5,-3,18,20,16);
  rod(thumb,skin,[-5,6,-1],[-29,14,-16],11);
  rod(thumb,skin,[-29,14,-16],[-31,16,-38],9.5);
  oval(thumb,skin,-31,16,-38,9,9,10);
  oval(thumb,nickel,-38,17,-37,2.5,6,7);
  return {g,finger,thumb,side};
}
