// Nur die Figur hinter Martin erscheint im Spiegelglas des Leuchttisches.
// Die Projektion entspricht einem virtuellen Körper hinter der Ebene Z = 26.64.
// Ein zweiter Durchgang für den ganzen Raum ist dafür nicht erforderlich.
const T=globalThis.THREE
export function labGlass(scene,twin){
 const panel=new T.Mesh(new T.PlaneGeometry(2.99,1.13),
   new T.MeshBasicMaterial({color:0x6b8b8b,transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide}))
 panel.position.set(85,6.735,26.64);panel.renderOrder=2;scene.add(panel)
 const frame=new T.MeshBasicMaterial({color:0x171619})
 for(const j of [-1,1]){
  const post=new T.Mesh(new T.BoxGeometry(.033,1.42,.048),frame)
  post.position.set(85+j*1.502,6.625,26.64);scene.add(post)
 }
 const mirror=new T.ShaderMaterial({
  vertexColors:true,side:T.BackSide,
  vertexShader:`
   varying vec3 pigment;
   varying vec2 pane;
   void main(){
    vec3 world=(modelMatrix*vec4(position,1.)).xyz;
    world.z=53.28-world.z;
    vec3 ray=world-cameraPosition;
    float f=(26.64-cameraPosition.z)/max(.01,ray.z);
    pane=cameraPosition.xy+ray.xy*f-vec2(85.,6.735);
    vec3 n=mat3(modelMatrix)*normal;
    pigment=color*(.54+.5*max(0.,dot(normalize(n),vec3(.46,.64,.61))))+vec3(.022,.027,.038);
    gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+ray*(f+.003),1.);
   }`,
  fragmentShader:`
   varying vec3 pigment;
   varying vec2 pane;
   void main(){
    if(abs(pane.x)>1.49||abs(pane.y)>.56) discard;
    gl_FragColor=vec4(pigment,1.);
    #include <colorspace_fragment>
   }`
 })
 twin.root.traverse(o=>{if(o.isMesh){o.material=mirror;o.frustumCulled=false}})
}
// Die Redaktion und das Labor sind durch den Durchgang bei X = 89 verbunden.
const way=[[66.9,14.77],[68.7,17.5],[81.2,17.5],[89.17,18.07],[89.17,22.41],[87.38,24.15],[87.38,27.52],[85,27.52]]
export function laraWalk(rig,s){
 const t=s.t,age=s.flags.blind?Math.max(0,t-s.blindAt-1.65):0
 let left=age*4.58
 for(let j=1;j<way.length;j++){
  const [x,z]=way[j-1],dx=way[j][0]-x,dz=way[j][1]-z,d=Math.hypot(dx,dz)
  if(left<d&&s.tableAt===undefined){
   rig.root.position.set(x+left*dx/d,5,z+left*dz/d)
   rig.root.rotation.y=age>0?Math.atan2(dx,dz):-Math.PI/2
   return age>0
  }
  left-=d
 }
 return false
}

// Platte, Kante des Kontaktbogens und die Hände verwenden dieselben Wege.
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function labPose(s){
 // Die Lesemaske hält die Weltzeit an. Ihre Uhr läuft weiter und darf
 // beim Verlassen der Ansicht den Bogen nicht wieder zurückschieben.
 const frame=Number.isFinite(s.uiTime)&&Number.isFinite(s.tableUiAt)?s.uiTime-s.tableUiAt:-1e6
 const a=Math.max(s.t-(s.tableAt??1e6),frame),b=s.t-(s.proofAt??1e6)
 const push=s.flags.proof?1:ease((a-.13)/.77),step=ease(b/.83),pass=ease((b-.67)/.38)
 const mark=ease((a-.74)/.47)*(1-ease((a-3.14)/.51))*(1-ease(b/.22))
 const stroke=ease((a-1.21)/.84)
 return {x:85+3.55*step,z:27.52+.54*step,turn:Math.PI*(1-ease(b/.8)),mark,stroke,
   penX:84.425+.283*stroke,clock:s.t+Math.max(0,frame-(s.t-(s.tableAt??s.t))),
   labZ:26.35-.50*push,plateX:88.34+.66*pass,plateZ:28.98-.11*pass,
   push:ease(a/.15)*(1-ease((a-.9)/.27))*(1-ease(b/.23)),step,pass,
   grasp:ease((b-.51)/.22)*(1-ease((b-1.07)/.41)),walking:b>=0&&b<.83}
}
