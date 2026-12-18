// Shared by meshes, batched scenery, instancing and the joint palettes.
const T=window.THREE;
const vertexShader=`
#include <common>
#include <skinning_pars_vertex>
uniform vec3 tone;
uniform vec2 viewport;
uniform float widthPx;
varying vec3 n, pigment, sheet;
varying float depth;
void main(){
 vec3 transformed=position, objectNormal=normal;
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 pigment=tone;
 #ifdef USE_COLOR
  pigment*=color.rgb;
 #endif
 #ifdef USE_INSTANCING_COLOR
  pigment*=instanceColor;
 #endif
 vec4 p=vec4(transformed,1.);
 #ifdef USE_INSTANCING
  p=instanceMatrix*p;
  mat3 basis=mat3(instanceMatrix);
  objectNormal=basis*(objectNormal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])));
 #endif
 sheet=position;
 n=normalize(normalMatrix*objectNormal);
 vec4 v=modelViewMatrix*p;
 depth=-v.z;
 gl_Position=projectionMatrix*v;
 #ifdef HULL
  vec2 dir=n.xy;
  gl_Position.xy+=dir*inversesqrt(max(.03,dot(dir,dir)))*2.*widthPx*clamp(9./max(depth,.01),.52,1.22)*gl_Position.w/viewport;
  gl_Position.z+=.00009*gl_Position.w;
 #endif
}`;
const fragmentShader=`
varying vec3 n,pigment,sheet;
varying float depth;
uniform float detail, flash, visibility;
uniform vec3 tone;
float line(float f){
 float w=max(fwidth(f),.001);
 return (1.-smoothstep(.06,.06+w*.8,abs(fract(f)-.5)))*(1.-smoothstep(.32,.8,w));
}
void main(){
 if(visibility<1. && fract(dot(floor(gl_FragCoord.xy),vec2(.754877,.56984)))>visibility)discard;
 #ifdef HULL
 gl_FragColor=vec4(tone,1.);
 #else
 vec3 N=normalize(n);
 float light=dot(N,normalize(mat3(viewMatrix)*vec3(-.44,.84,.36)));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
 float base=pigment.r;
 float k=light+.026*grain;
 float shade=k<-.36?.18:k<-.06?.48:k<.39?.84:1.;
 float paper=clamp(base*shade*1.09,0.,1.);
 if(base<.13)paper=base*.45;
 if(detail>.1 && depth<30. && base>.13){
  vec2 a=vec2(sheet.x+.67*sheet.z,sheet.y-.47*sheet.z)*14.;
  float h=line(a.x*.62+a.y*.8+.025*sin(a.x*3.));
  float c=line(a.y*.61-a.x*.83);
  float hatch=clamp(h*step(k,.31)+c*step(k,-.08),0.,1.);
  vec2 uv=mat2(.866,.5,-.5,.866)*gl_FragCoord.xy/5.;
  float dots=1.-smoothstep(.04,.21,length(fract(uv)-.5)-clamp((1.-paper)*.32,0.,.29));
  float amount=(1.-smoothstep(12.,30.,depth))*detail;
  paper*=1.-amount*clamp(hatch*.61+dots*(1.-smoothstep(.67,1.,paper))*.46,0.,.88);
 }
 paper=clamp(paper+grain*.035,0.,1.);
 vec3 rgb=pigment.r>pigment.g+.08?(k<-.2?vec3(.471,0.,0.):pigment):vec3(paper);
 rgb=mix(rgb,vec3(.86),smoothstep(20.,70.,depth)*.72);
 gl_FragColor=vec4(mix(rgb,vec3(.83,0.,0.),flash),1.);
 #endif
}`;
export function makeInk(){
 const materials=new Map(), viewport={value:new T.Vector2(1280,720)},detail={value:1};
 const color=v=>typeof v==='number'?new T.Vector3().setScalar(v/255):new T.Vector3(...({red:[.831,0,0],darkred:[.471,0,0],hot:[1,.063,.063],vertex:[1,1,1]})[v]);
 function ink(tone=255,outline=false,width=0){
  const key=[tone,outline,width].join('/');
  if(!materials.has(key)){
   const mat=new T.ShaderMaterial({vertexShader,fragmentShader,vertexColors:tone==='vertex',
    side:width?T.BackSide:T.FrontSide, defines:width?{HULL:1}:{},
    uniforms:{tone:{value:color(tone)},widthPx:{value:width},viewport,detail,flash:{value:0},visibility:{value:1}}});
   mat.userData.outline=outline;materials.set(key,mat);
  }
  return materials.get(key);
 }
 ink.outline=(root,white=false)=>{
  const list=[];
  root.traverse(m=>{if(m.isMesh && m.material.userData?.outline&&!m.userData.outlined&&!m.isInstancedMesh)list.push(m)});
  for(const m of list){
   m.userData.outlined=true;
   for(const [tone,width] of white?[[255,2.4],[0,1.22]]:[[0,1.15]]){
    const edge=new (m.isSkinnedMesh?T.SkinnedMesh:T.Mesh)(m.geometry,ink(tone,false,width));
    if(m.isSkinnedMesh){edge.bindMode=m.bindMode;edge.bind(m.skeleton,m.bindMatrix)}
    edge.frustumCulled=m.frustumCulled;edge.renderOrder=width>2?-2:-1;m.add(edge);
   }
  }
 };
 ink.resize=(w,h,q)=>{viewport.value.set(w,h);detail.value=q};
 return ink;
}

// Actor-specific tints and camera cutaways stay local even with shared materials.
export function vary(root,uniform){
 const copies=new Map();
 root.traverse(m=>{
  const src=m.material;
  if(!src?.uniforms?.[uniform] || src.defines.HULL)return;
  if(!copies.has(src)){
   const mat=src.clone();
   if(uniform==='visibility')mat.uniforms.flash=src.uniforms.flash;
   for(const k of ['detail','viewport'])mat.uniforms[k]=src.uniforms[k];
   copies.set(src,mat);
  }
  m.material=copies.get(src);
 });
 return {set(v){for(const mat of copies.values())mat.uniforms[uniform].value=v},
  dispose(){for(const mat of copies.values())mat.dispose()}};
}