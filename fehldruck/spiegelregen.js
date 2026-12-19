import {solids} from './layout.js'
import {clear} from './space.js'

const T=globalThis.THREE
const surface=.036
const vertex=`
 varying vec2 st;
 varying vec3 world;
 void main(){
  st=uv;
  vec4 p=modelMatrix*vec4(position,1.);
  world=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`
const shared=`
 varying vec2 st;
 varying vec3 world;
 uniform float clock;
 float rand(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
`
// Der Umriss setzt sich aus ineinanderlaufenden Mulden und einer rauen
// Asphaltkante zusammen. Glanz und Wellen bleiben im Weltmassstab.
const puddle=shared+`
 uniform mat4 reflected;
 uniform sampler2D reflection;
 uniform bool realImage;
 float ring(vec2 p){
  vec2 tile=floor(p),local=fract(p)-.5;
  float seed=rand(tile);
  local+=vec2(seed-.5,rand(tile+7.)-.5)*.46;
  float t=fract(clock*(.48+seed*.28)+seed*13.);
  float r=length(local)-t*.27;
  return (1.-smoothstep(.004,.019,abs(r)))*(1.-t)*smoothstep(0.,.12,t);
 }
 void main(){
  vec2 p=2.*st-1.;
  float radius=min(length((p+vec2(.18,.045))*vec2(1.23,1.42)),
      min(length((p-vec2(.36,.24))*vec2(1.89,1.42)),length((p-vec2(.55,-.29))*vec2(2.8,2.31))));
  vec2 uv=world.xz;
  radius+=.061*sin(uv.x*9.3+sin(uv.y*11.))+.043*sin(uv.x*5.2+uv.y*13.)+.014*sin(uv.y*38.);
  radius+=.023*(rand(floor(uv*21.))-.5);
  float mask=1.-smoothstep(.95,1.,radius);
  if(mask<.01)discard;
  float rim=smoothstep(.903,.972,radius);
  float wave=ring(uv*1.74)+.69*ring(uv*2.65+3.12);
  vec2 ripple=vec2(sin(uv.y*53.+clock*3.4),sin(uv.x*23.+uv.y*59.-clock*2.7));
  vec3 view=normalize(cameraPosition-world);
  float edge=pow(1.-max(view.y,0.),2.);
  vec3 reflectedColor=mix(vec3(.116,.164,.201),vec3(.68,.71,.697),edge);
  if(realImage){
   vec4 c=reflected*vec4(world,1.);
   vec2 tc=c.xy/max(c.w,.001)*.5+.5;
   float front=step(.01,c.w);
   float inside=smoothstep(0.,.033,min(min(tc.x,tc.y),1.-max(tc.x,tc.y)))*front;
   vec3 raw=texture2D(reflection,clamp(tc+ripple*(.0018+.008*wave),.002,.998)).rgb;
   reflectedColor=mix(reflectedColor,raw,inside);
  }
  vec3 cold=mix(vec3(.038,.075,.099),reflectedColor,.65+.28*edge);
  cold+=vec3(.063,.075,.088)*ripple.y*.26+vec3(.29,.32,.335)*wave;
  cold=mix(cold,vec3(.68,.704,.692),rim*.64);
  gl_FragColor=vec4(cold,.84*mask);
 }`
// Ein wandernder Tropfen pro Bahn. Die Spur bleibt hinter der Spitze,
// perlt aus und löst sich oberhalb der nächsten Bahn wieder auf.
const glass=shared+`
 uniform vec2 extent;
 uniform float seed;
 vec2 film(vec2 uv,float scale,float speed){
  vec2 p=uv*scale;
  float column=floor(p.x);
  float f=rand(vec2(column,seed));
  p.y+=clock*(.32+f*.75)*speed+f*8.;
  float index=floor(p.y);
  float h=rand(vec2(column+seed,index));
  float y=fract(p.y)-.18;
  float x=fract(p.x)-.5+(h-.5)*.51+.058*sin(y*16.+seed+f*30.);
  float fade=smoothstep(-.18,-.09,y)*(1.-smoothstep(.44,.79,y));
  vec2 q=vec2(x,y*3.48);
  float size=.069+.114*h;
  float d=length(q),aa=min(.081,fwidth(d)*.86);
  float lens=1.-smoothstep(size-aa,size+aa,d);
  float light=1.-smoothstep(.02,.08+aa,length(q-vec2(-.035,.043)));
  float stroke=1.-smoothstep(.021,.043+min(.044,fwidth(x)),abs(x));
  float trail=stroke*step(.0,y)*(.3+.27*sin(y*51.)+.29*h);
  return vec2(max(lens,trail)*fade,clamp(light+.37*trail+.33*lens*step(.0,-q.y),0.,1.));
 }
 void main(){
  vec2 uv=st*extent;
  vec2 bead=film(uv*vec2(1.,.21),5.27,.72);
  vec2 mist=film(uv*vec2(1.,.28)+1.7,12.4,.19);
  vec2 marks=bead.x>mist.x*.72?bead:vec2(mist.x*.72,mist.y);
  float nearView=1.-smoothstep(8.5,19.,length(cameraPosition-world));
  if(marks.x<.025||nearView<.02)discard;
  gl_FragColor=vec4(mix(vec3(.061,.156,.181),vec3(.93,.981,.977),marks.y),marks.x*.67*nearView);
 }`

export function spiegelregen(scene,story,renderer,camera){
 const root=new T.Group()
 root.name='Regen auf Glas und Asphalt'
 story.add(root)
 const clock={value:0},reflected={value:new T.Matrix4()},reflection={value:null},realImage={value:false}
 const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:puddle,uniforms:{clock,reflected,reflection,realImage},transparent:true,depthWrite:false})
 const plane=new T.PlaneGeometry(1,1)
 const water=[[19.56,75.66,3.14,1.91,.19],[23.18,54.64,4.19,2.17,-.24]].map(([x,z,w,d,a])=>{
  const m=new T.Mesh(plane,material)
  m.name='Regenlache';m.rotation.set(-Math.PI/2,0,a);m.scale.set(w,d,1);m.position.set(x,surface,z)
  m.renderOrder=2;root.add(m)
  return {m,box:new T.Box3().setFromObject(m),edge:{x:x-.31*w,y:surface,z},side:{x:x+.31*w,y:surface,z}}
 })
 const panes=solids.filter(o=>o.kind==='pane').map((o,i)=>{
  const wide=o.w>o.d,width=Math.max(o.w,o.d)-.046
  const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:glass,side:T.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{clock,seed:{value:17.81+i*.849},extent:{value:new T.Vector2(width,o.h)}}})
  mat.forceSinglePass=true
  const m=new T.Mesh(plane,mat)
  m.name='Tropfen-'+o.damageId
  m.scale.set(width,o.h-.035,1);if(!wide)m.rotation.y=-Math.PI/2
  m.position.set(o.x,o.y,o.z);m.renderOrder=4;root.add(m)
  return {o,m,wide}
 })
 const mirror=new T.PerspectiveCamera(),clip=new T.Plane(),q=new T.Vector4(),normal=new T.Vector3(0,1,0)
 const c=new T.Vector4(),frustum=new T.Frustum(),vp=new T.Matrix4(),target=new T.Vector3()
 const mobile=globalThis.matchMedia?.('(pointer: coarse)')?.matches||false
 let buffer,last=-10,pending=false,rendering=false
 function capture(){
  // Gespiegeltes Auge und gespiegelte Blickbasis. Mit der schrägen
  // Nahgrenze werden Boden und Keller auch bei eigenen Shadern abgeschnitten.
  mirror.copy(camera,false)
  const pos=camera.position
  mirror.position.y=2*surface-pos.y
  camera.getWorldDirection(target);target.y=-target.y
  mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);mirror.up.y=-mirror.up.y
  mirror.lookAt(target.add(mirror.position));mirror.updateMatrixWorld()
  clip.set(normal,-surface-.002).applyMatrix4(mirror.matrixWorldInverse)
  c.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant)
  q.set(c.x>=0?1:-1,c.y>=0?1:-1,1,1).applyMatrix4(mirror.projectionMatrixInverse)
  const dot=c.dot(q)
  if(Math.abs(dot)<1e-5)return false
  c.multiplyScalar(2/dot)
  const a=mirror.projectionMatrix.elements
  a[2]=c.x;a[6]=c.y;a[10]=c.z+1;a[14]=c.w
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
  reflected.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  if(!buffer){
   buffer=new T.WebGLRenderTarget(384,240,{depthBuffer:true,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
   buffer.texture.name='Nasser Vorplatz';reflection.value=buffer.texture
  }
  const old=renderer.getRenderTarget()
  root.visible=false;rendering=true
  try{
   renderer.setRenderTarget(buffer)
   renderer.render(scene,mirror)
  }finally{
   renderer.setRenderTarget(old);rendering=false;root.visible=true
  }
  return true
 }
 function update(s,options={}){
  if(rendering)return
  root.visible=!s.op&&story.visible
  if(!root.visible){pending=false;return}
  const p=camera.position
  clock.value=s.t*(options.motion?.33:1)
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(vp)
  for(const {o,m,wide} of panes){
   m.visible=!s.damage?.[o.damageId]?.level&&p.distanceToSquared(m.position)<400
   if(!m.visible)continue
   if(wide)m.position.z=o.z+(p.z<o.z?-.024:.024)
   else m.position.x=o.x+(p.x<o.x?-.024:.024)
  }
  let visible=false
  for(const {m,box,edge,side} of water){
   m.visible=p.y>surface+.05&&p.distanceToSquared(m.position)<625&&frustum.intersectsBox(box)
   if(m.visible&&!visible)visible=clear(s,p,m.position,.07)||clear(s,p,edge,.07)||clear(s,p,side,.07)
  }
  if(!visible||mobile||options.low||options.mobile){
   pending=false;realImage.value=false;return
  }
  if(!pending||s.t<last||s.t-last>=.12){
   realImage.value=capture();last=s.t;pending=realImage.value
  }
 }
 update.dispose=()=>{
  root.removeFromParent()
  for(const {m} of panes)m.material.dispose()
  material.dispose();plane.dispose();buffer?.dispose()
 }
 return update
}
