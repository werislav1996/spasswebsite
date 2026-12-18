// Short full-frame accent. The centre stays open for incoming attacks.
const T=window.THREE;
export function impact(scene){
 const material=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,transparent:true,
  uniforms:{force:{value:0},focus:{value:new T.Vector2(.5,.5)},aspect:{value:1}},
  vertexShader:`varying vec2 st;
  void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
  varying vec2 st;
  uniform float force,aspect;
  uniform vec2 focus;
  void main(){
   vec2 v=st-focus;v.x*=aspect;
   float r=length(v);
   float theta=atan(v.y,v.x);
   float lane=(theta+3.141593)*23.3958;
   float salt=fract(sin(floor(lane)*83.17)*693.64);
   float edge=abs(fract(lane)-.48);
   float stroke=1.-smoothstep(.002,.09+max(0.,r-.5)*.19,edge);
   float mask=smoothstep(.29+.18*salt,.52+.28*salt,r);
   float shock=1.-smoothstep(.0,.024,abs(r-.13-(1.-force)*.49));
   vec3 color=vec3(step(.5,salt));
   gl_FragColor=vec4(color,force*min(.93,mask*stroke+shock*.38));
  }`
 });
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),material);
 plane.frustumCulled=false;plane.renderOrder=99;plane.visible=false;scene.add(plane);
 let amount=0;
 return {
  fire(pos,value){
   if(value<amount)return;
   amount=value;
   material.uniforms.focus.value.set(pos.behind?.5:T.MathUtils.clamp(pos.x/innerWidth,.23,.77),pos.behind?.5:T.MathUtils.clamp(1-pos.y/innerHeight,.26,.74));
  },
  tick(dt){amount=Math.max(0,amount-dt*4.2);plane.visible=amount>0;material.uniforms.force.value=amount;material.uniforms.aspect.value=innerWidth/innerHeight},
  dispose(){plane.removeFromParent();plane.geometry.dispose();material.dispose()}
 };
}

// Ghosts use the current bone palette and the two preceding body transforms.
// Never duplicate the skeleton or issue a simulation hit for a trail.
export function afterimages(root,scene){
 let skinned;
 root.traverse(m=>{if(!skinned&&m.isSkinnedMesh)skinned=m});
 if(!skinned)return null;
 const trail=[.37,.17].map(opacity=>{
  const mat=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity,depthWrite:false});
  const mesh=new T.SkinnedMesh(skinned.geometry,mat);
  mesh.bindMode=T.DetachedBindMode;mesh.bind(skinned.skeleton,skinned.bindMatrix);
  mesh.frustumCulled=false;mesh.visible=false;mesh.matrixAutoUpdate=false;
  scene.add(mesh);return mesh;
 });
 const old=Array.from({length:7},()=>new T.Matrix4());
 let count=0;
 return {
  draw(active){
   root.updateMatrixWorld(true);
   // Bone matrices are in the live mesh frame, transform them to the previous position.
   for(let i=0;i<2;i++){
    const m=trail[i],gap=i?6:3;
    m.visible=active&&count>=gap;
    if(m.visible){
     m.bindMatrixInverse.copy(skinned.matrixWorld).invert();
     m.matrix.copy(old[(count-gap)%7]);m.matrixWorldNeedsUpdate=true;
    }
   }
   old[count++%7].copy(skinned.matrixWorld);
  },
  dispose(){for(const m of trail){m.removeFromParent();m.material.dispose()}}
 };
}