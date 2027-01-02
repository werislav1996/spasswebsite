// Terminal T.E.D. runs on a separate page. No Depot save data or engine globals are shared.
(() => {
'use strict';
const $=id=>document.getElementById(id), T=window.THREE, canvas=$('scene');
function unavailable(){
  document.exitPointerLock?.();
  document.querySelector('.settings').hidden=true;
  for(const id of ['controls','touch','look','hud','go'])$(id).hidden=true;
  $('brief').hidden=false;$('intro').textContent='Diese Vorschau braucht WebGL 2. Über „Zurück zu Depot 17“ kommst du zum bisherigen Spiel.';
  $('help').textContent='';
}
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});}
catch(e){unavailable();return;}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.055,180);
const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pi=Math.PI,clamp=(a,l,h)=>Math.min(h,Math.max(l,a));
scene.background=new T.Color(0xb6dafa);scene.fog=new T.FogExp2(0xc9dfec,.012);
scene.add(new T.HemisphereLight(0xfffbf4,0xd5d6dc,1.8));
const sun=new T.DirectionalLight(0xffe0ac,2.05);
sun.position.set(-10,14,-9);scene.add(sun);
const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,24),ball=new T.SphereGeometry(.5,24,16);
const geometryLevels=[],batches=new Map(),blocks=[],solid=new T.MeshLambertMaterial(),bright=new T.MeshBasicMaterial();
const temp=new T.Object3D(),navy=0x142c44,steel=0x536877,cream=0xf7f1df,teal=0x006d79,gold=0xffb62b;
function part(shape,x,y,z,w,h,d,col,rx=0,ry=0,rz=0,lit=true){
  const key=shape.id+'-'+lit;
  if(!batches.has(key))batches.set(key,{shape,mat:lit?solid:bright,items:[]});
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);temp.updateMatrix();
  batches.get(key).items.push([temp.matrix.clone(),new T.Color(col)]);
}
const box=(...args)=>part(cube,...args),round=(...args)=>part(cylinder,...args),orb=(...args)=>part(ball,...args);
function block(x,z,w,d,h,col,y=0){
  box(x,y+h/2,z,w,h,d,col);
  blocks.push({x,z,w:w/2,d:d/2});
}
function bake(){
  for(const {shape,mat,items} of batches.values()){
    const mesh=new T.InstancedMesh(shape,mat,items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    scene.add(mesh);
    if(shape===ball||shape===cylinder){
      const scaled=(s)=>shape===ball?new T.SphereGeometry(.5,s,Math.max(6,s*.625|0)):new T.CylinderGeometry(.5,.5,1,s);
      geometryLevels.push({mesh,versions:[scaled(8),scaled(14),shape]});
    }
  }
  batches.clear();
}
function paper(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');
}
function picture(g,x,y,z,w,h,angle=0,alpha=false){
  const tex=new T.CanvasTexture(g.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
  const material=new T.MeshBasicMaterial({map:tex,transparent:alpha,depthWrite:!alpha});
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),material);
  mesh.position.set(x,y,z);mesh.rotation.y=angle;scene.add(mesh);return mesh;
}
const reflections=[];
function sign(text,x,y,z,w,h,bg='#112d44',fg='#fff5d4',angle=0){
  const g=paper(Math.round(128*w/h),128),W=g.canvas.width;
  g.fillStyle=bg;g.fillRect(0,0,W,128);g.fillStyle=fg;g.fillRect(0,0,9,128);
  g.font='900 79px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2+4,68,W-40);
  const label=picture(g,x,y,z,w,h,angle);
  // Blur a copy of larger signs once for the soft colour cast on polished tiles.
  if(w>=3.5&&z>=-18&&z<19&&Math.abs(x)<15){
    const soft=paper(192,48);
    soft.filter='blur(5px)';soft.drawImage(g.canvas,8,7,176,34);
    const reflection=picture(soft,x,floorAt(z)+.044,z+.9,w*1.14,h*2.2,0,true);
    reflection.rotation.x=-pi/2;reflection.material.opacity=.135;reflections.push(reflection);
  }
  return label;
}
function lamp(x,y,z,w,d){box(x,y,z,w,.06,d,0xfff9da,0,0,0,false);}
function plant(x,y,z){
  shadow(x,y,z,1.75,1.5);
  round(x,y+.34,z,.77,.68,.77,0x956541);
  round(x,y+.69,z,.84,.095,.84,0xd4ad7a);
  for(let i=0;i<8;i++){
    let a=i*2.4;
    orb(x+Math.cos(a)*.23,y+1.05+i%3*.12,z+Math.sin(a)*.24,.23,1.08,.29,[0x29664b,0x5e903f,0x3a835c][i%3],0,-a,-.57);
  }
  blocks.push({x,z,w:.33,d:.33});
}
function seats(x,y,z,n){
  shadow(x,y,z,n*1.25,2.35);
  box(x,y+.37,z,n*.86,.12,.15,steel);
  blocks.push({x,z,w:n*.43,d:.42});
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*.86;
    box(u,y+.47,z,.78,.13,.77,navy);
    box(u,y+.87,z-.37,.78,.82,.12,0x1d5368,-.14);
    box(u+.4,y+.67,z,.055,.07,.62,steel);
    if(i%2===0)box(u,y+.2,z,.1,.4,.55,steel);
  }
}
function windowWall(x,y,z,w,h,angle=0){
  const glass=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0x73c9ef,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}));
  glass.position.set(x,y,z);glass.rotation.y=angle;scene.add(glass);
}
function board(){
  const g=paper(1024,550);
  g.fillStyle='#0e2331';g.fillRect(0,0,1024,550);g.fillStyle='#eeb02e';g.fillRect(0,0,1024,100);
  g.fillStyle='#0e2331';g.font='900 59px Arial';g.fillText('↗  ABFLÜGE    /    DEPARTURES',28,72);
  const entries=['14:20   CT 091   ZÜRICH         A2','14:25   ME 430   WIEN           C4','14:35   TD 771   LISSABON       A8','14:40   TED 141  MALLORCA       B7','14:55   GT 220   MARTIN CITY    C1','15:00   PA 009   LONDON         B4'];
  entries.forEach((text,i)=>{g.fillStyle=i===3?'#006e6a':i%2?'#1b3547':'#122c40';g.fillRect(0,112+i*71,1024,68);
    g.font='bold 45px monospace';g.fillStyle=i===3?'#ffdf73':'#ffffff';g.fillText(text,28,163+i*71,966);});
  const screen=picture(g,7,2.65,4.72,5.6,3);
  // The departures board only uploads a new texture when the gate blinks.
  let last=-1;
  return (seconds,index)=>{
    const n=(calm?0:Math.floor(seconds)%2)+(index>=2?2:0)+(index>=5?2:0);
    if(n!==last){
      g.fillStyle='#006e6a';g.fillRect(0,325,1024,68);
      g.fillStyle='#ffdf73';g.font='bold 45px monospace';
      g.fillText('14:40   TED 141  MALLORCA       '+(index>=5?'ZU':index>=2?'B7':'--'),28,376,965);
    }
    if(n===last)return;
    last=n;g.fillStyle=n%2?'#ffe577':'#006e6a';g.fillRect(5,325,10,68);
    screen.material.map.needsUpdate=true;
  };
}
// Two connected floors. The sloped walkway and the player use the same height function.
const rise=2.7,grade=rise/9,angle=Math.atan(grade);
function floorAt(z){return clamp((4-z)*grade,0,rise);}
// Public stairs and the sorting gallery share a grade. The walkway between
// the baggage rails is the eastern opening in the divider and radar.
const sorter={x:11.54,half:1.46};
box(0,-.16,12,32,.32,16,0xb2c0be);
box(0,rise-.16,-12,32,.32,14,0xc1ceca);
for(const [a,b,y] of [[4,20,0],[-19,-5,rise]]){
  for(let x=-16;x<=16;x+=2)box(x,y+.004,(a+b)/2,.018,.009,b-a,0x738289);
  for(let z=a;z<=b;z+=2)box(0,y+.004,z,32,.009,.018,0x738289);
  for(const x of [-2.45,2.45])box(x,y+.01,(a+b)/2,.095,.01,b-a,0xd69a2e);
  for(let z=a+1;z<b;z+=4){
    box(-8,y+.013,z,15,.008,1.38,0x91a8ad);
    box(8,y+.013,z,13,.008,1.38,0xd7d4c2);
  }
}
box(0,8.9,.5,32,.3,39,0x8c999c);
for(let z=-18;z<21;z+=3){
  box(0,8.53,z,32,.43,.18,cream);
  for(let x=-12;x<16;x+=6)lamp(x,8.27,z,4.5,.31);
}
// Soft contact shadows and directional bands of daylight across the tiles.
const shade=paper(128,128),fade=shade.createRadialGradient(64,64,1,64,64,64);
fade.addColorStop(0,'#11263888');fade.addColorStop(.61,'#132c3d50');fade.addColorStop(1,'#10284000');
shade.fillStyle=fade;shade.fillRect(0,0,128,128);
const matShade=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade.canvas),transparent:true,depthWrite:false});
function shadow(x,y,z,w,d){
  const patch=new T.Mesh(new T.PlaneGeometry(w,d),matShade);
  patch.position.set(x,y+.034,z);patch.rotation.x=-pi/2;scene.add(patch);return patch;
}
shadow(-7.5,0,9.4,13,4);shadow(7,0,4.8,8,2.4);
for(const x of [-16,16]){
  const length=x>0?25:39,mid=x>0?7.5:.5;
  windowWall(x,4.35,mid,length,8.7,pi/2);
  for(let z=x>0?-4:-19;z<=20;z+=3)box(x,4.4,z,.22,8.8,.18,steel);
  for(const y of [1,4.5,7])box(x,y,mid,.17,.14,length,steel);
  for(const z of [14,5,-7,-16]){
    // Free the sightline between the flight board and the sorting entrance.
    const u=x>0&&(z===5||z===-7)?15.48:.82*x;
    round(u,4.3,z,.85,8.6,.85,cream);round(u,4.5,z,.88,.4,.88,teal);
    blocks.push({x:u,z,w:.42,d:.42});
  }
}
box(0,4.35,20.1,32,8.7,.2,teal);
sign('←   ANKUNFT    /    ARRIVALS',0,3,19.97,7,.83,'#102d46','#ffd16e',pi);
for(const [start,end] of [[-16,-2.3],[2.3,sorter.x-sorter.half]]){
  const x=(start+end)/2,w=end-start;
  box(x,1,-.5,w,2,9,0x526170);
  box(x,2.38,-.48,w,.64,9,0xc7bca2);
  box(x,1.43,4.04,w,2.86,.13,navy);
  box(x,3.26,-5,w,.12,.14,steel);
  windowWall(x,3,-5,w,.6);
}
for(const x of [-2.24,2.24,0]){
  box(x,2,-.5,.13,1.25,Math.hypot(9,rise),steel,angle);
  box(x,2.66,-.5,.17,.11,Math.hypot(9,rise),navy,angle);
}
// Moving treads and nosings share two draw calls.
const stairs=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:0x52616b}),30);
const edges=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:0xffb331}),30);
scene.add(stairs,edges);
function escalator(seconds){
  const offset=calm?0:(seconds*1.7)%.3;
  for(let j=0;j<30;j++){
    const z=4-j*.3-offset,y=floorAt(z);
    temp.rotation.set(0,0,0);
    temp.position.set(0,y-.08,z);temp.scale.set(4.4,.16,.31);temp.updateMatrix();stairs.setMatrixAt(j,temp.matrix);
    temp.position.set(0,y+.009,z+.129);temp.scale.set(4.4,.022,.047);temp.updateMatrix();edges.setMatrixAt(j,temp.matrix);
  }
  stairs.instanceMatrix.needsUpdate=edges.instanceMatrix.needsUpdate=true;
}
escalator(0);
for(const x of [-1.13,1.13]){
  sign('↑',x,3.72,3.98,1,.85,'#ffbd35','#14283b');
  box(x,6.28,3.9,.04,4.29,.04,navy);
}
sign('↑   GATES  B1 – B9    /    ABFLUG',0,4.87,3.99,8.4,1.04,'#092841','#ffca54');
for(let i=0;i<4;i++){
  let x=-11+i*2.43;
  block(x,9.2,2.34,1.2,1.08,teal);box(x,1.12,9.2,2.4,.1,1.29,cream);
  box(x-.36,1.4,9.18,.72,.48,.07,navy);
  box(x,3.02,9.18,2.35,.79,.21,navy);
  sign('0'+(i+1)+'   CHECK-IN',x,3.02,9.3,2.28,.76,'#056975','#ffffff');
  for(let k of [-.93,.93])box(x+k,5.99,9.2,.035,5.6,.035,steel);
  box(x,.34,9.81,2.34,.09,.04,gold);
}
sign('✈    TED AIRWAYS',-8.6,2.04,4.14,7.3,1.24,'#004952','#ffdc7d');
sign('GEPÄCK   /   BAGGAGE',-9,.72,4.14,5,.62);
block(7,4.34,5.7,.72,4.2,navy);const updateBoard=board();
seats(5.6,0,16.6,4);
for(const [x,z] of [[-13,11.8],[-3,7],[14.6,16.5],[3.2,15.4],[-10,-8],[3,-15],[11,-16]])plant(x,floorAt(z),z);
// Gate level and glazed boarding bridge.
seats(6,rise,-16.5,5);
seats(-11,rise,-12,4);
sign('SHOPPING   →',2.65,5.85,-8.8,3.7,.68,'#18354a','#ffc453');
for(const x of [1.2,4])box(x,7.44,-8.85,.032,2.56,.032,steel);
for(const [x,w] of [[-11.8,8.4],[5.8,20.4]]){
  windowWall(x,5.7,-19,w,6);
  for(let y of [2.7,4,7.65])box(x,y,-19,w,.12,.15,steel);
}
for(let x=-16;x<=16;x+=2)if(x!==-6)box(x,5.7,-19,.18,6,.18,steel);
for(const x of [-7.6,-4.4]){
  box(x,4.4,-19,.25,3.4,.5,navy);
  box(x,2.59,-23.6,.16,.5,9.4,navy);
  windowWall(x,4.2,-23.6,9.3,3,pi/2);
  for(let z=-20;z>-28;z-=1.5)box(x,4.2,z,.12,3.2,.13,steel);
  box(x,3.71,-23.58,.09,.13,9.2,teal);
}
box(-6,2.58,-23.7,3.24,.24,9.45,0x486473);
box(-6,5.78,-23.7,3.32,.15,9.45,cream);
for(let z=-20;z>-28;z-=2)lamp(-6,5.68,z,1.2,.21);
sign('B7   ↑    TED 141',-6,5.83,-18.67,4.6,.91,'#ffbd39','#112539');
sign('MALLORCA    /    BOARDING',-6,5.11,-18.67,4.55,.48,'#004853','#eeffce');
sign('←   B7   /   TED 141',-.8,6.31,-10.5,5,.74,'#0b2538','#ffcc62');
for(let x of [-3,1.4])box(x,7.57,-10.51,.033,1.83,.033,navy);
// The cabin has an open side door, curved outer shell and a walkable aisle.
const jetZ=-30.1;
function fuselage(x,w,start,len){
  const shell=new T.CylinderGeometry(2.54,2.54,w,36,1,true,start,len);
  const mesh=new T.Mesh(shell,new T.MeshLambertMaterial({color:0xfffdf2,side:T.DoubleSide}));
  mesh.rotation.z=pi/2;mesh.position.set(x,3.9,jetZ);scene.add(mesh);
}
fuselage(-10.8,6.3,0,2*pi);fuselage(3.5,15.8,0,2*pi);fuselage(-6,3.35,1.02,2*pi-2.04);
// Only the outer half of the nose should be visible from the cabin.
const nose=new T.Mesh(new T.SphereGeometry(2.54,32,16,pi/2,pi),new T.MeshLambertMaterial({color:cream,side:T.DoubleSide}));
nose.scale.x=1.3;nose.position.set(11.35,3.9,jetZ);scene.add(nose);
orb(-14,3.95,jetZ,7.1,4.92,4.9,cream);
box(-14.8,7,jetZ,3,6,.34,teal,0,0,.32);
box(-14.8,8.7,jetZ,2.75,.42,.37,gold,0,0,.32);
box(-12,4,jetZ,.23,.9,12,teal);
box(-1.5,2.4,jetZ,4,.33,29,0xcad5d9,0,.32);
for(let side of [-1,1]){
  round(1.3,1.85,jetZ+side*6,2.1,4,2.1,teal,0,0,pi/2);
  round(3.31,1.85,jetZ+side*6,1.78,.08,1.78,navy,0,0,pi/2);
  for(let x of [-9,7]){
    round(x,1,jetZ+side,.19,2,.19,steel);round(x,.45,jetZ+side,.9,.45,.9,navy,pi/2);
  }
}
box(-1,2.61,jetZ,24.5,.18,4.35,0x364958);
box(-1,2.71,jetZ,24.5,.02,1.5,0x943d37);
box(-1,5.88,jetZ,24.5,.12,3.34,cream);
for(let side of [-1,1]){
  box(-1,5.46,jetZ+1.55*side,24.5,.63,1.02,cream);
  lamp(-1,5.09,jetZ+1.04*side,23.6,.09);
  for(let i=-12;i<=10;i++){
    if(side>0&&i>=-7&&i<=-5)continue;
    orb(i,4.19,jetZ+2.49*side,.5,.69,.19,navy);
    orb(i,4.19,jetZ+2.39*side,.39,.54,.13,0x9fcde3);
  }
  for(let i=-11;i<8;i+=1.28){
    if(i>-8.5&&i<-4.1)continue;
    const z=jetZ+side*1.3;
    box(i,3.11,z,.78,.24,1.03,navy);box(i-.37,3.62,z,.17,1.29,1.03,teal,0,0,.11);
    box(i-.43,4.15,z,.19,.32,.82,cream);box(i,2.92,z,.44,.46,.61,steel);
  }
}
sign('TED  AIRWAYS',3.8,4.96,-27.76,10,.84,'#006d79','#ffffff');
sign('→   COCKPIT',-6,4.52,-32.14,2,.5);
box(10.91,4.05,jetZ,.13,3.65,4.86,navy);
for(const z of [jetZ-1.22,jetZ+1.22]){
  box(10.77,4.35,z,.12,1.28,1.25,0x88c7dd);
  box(10.55,3.48,z,.62,.44,1.2,steel);
}
sign('TED 141',10.79,4.46,jetZ,1.15,.42,'#09283b','#ffc547',-pi/2);
// Apron, service vehicles and control tower, visible through the curtain wall.
box(0,-.54,-14,190,1,170,0x8999a3);
for(let x=-65;x<=65;x+=5)box(x,-.026,-46,3,.02,.31,cream);
for(let x of [-23,21,34])box(x,-.026,-9,.15,.02,84,gold);
for(let [x,z] of [[15,-23],[-18,-24],[21,3],[-24,7]]){
  box(x,1,z,3.6,1.7,1.8,cream);box(x+2,1,z,1.15,1.53,1.8,gold);
  box(x+2,1.39,z,1.16,.53,1.82,navy);
  for(let a of [-1,1])for(let b of [-1,1])round(x+a*1.4,.4,z+b*.86,.82,.3,.82,navy,pi/2);
}
round(22,8,-44,3.2,16,3.2,cream);round(22,16,-44,7.6,2.9,7.6,navy);
round(22,17.58,-44,8.1,.43,8.1,cream);round(22,19.5,-44,.17,4,.17,steel);
for(let i=0;i<25;i++){
  let a=i*2.4;
  orb(Math.cos(a)*73,0,Math.sin(a)*73-8,39,12+(i*73)%23,38,0x788c9d);
  orb(60*Math.cos(a),18+(i%6)*3,60*Math.sin(a),24,2.2,13,0xf2f6fa);
}
const facilities={T,scene,box,round,orb,block,sign,picture,paper,shadow,lamp,plant,windowWall,steel,cream,navy,teal,gold,rise,jetZ,sorter,floorAt};
const lobby=buildLobby(facilities),apron=buildApron(facilities),shops=buildConcourse(facilities);
bake();
// Keep aim assistance independent of cosmetic impacts. Actors, decals and
// the camera-local weapon must never intercept a scenery ray.
const surfaces=scene.children.filter(m=>m.isMesh&&!m.material.transparent);
const qualityMenu=$('quality');
let preference='auto',sampleTime=0,samples=0,headroom=0;
try{
  const saved=localStorage.getItem('ted.terminal.quality');
  if(['auto','0','1','2','ultra'].includes(saved))preference=saved;
}catch{}
const selectedTier=()=>preference==='auto'?(mobile?1:2):preference==='ultra'?2:Number(preference);
const compactLighting=()=>mobile&&preference!=='ultra';
let quality=selectedTier();
const light=lightTerminal({T,scene,renderer,camera,sun,calm,mobile,rise,jetZ,paper,compact:compactLighting()});

// Mission events and characters stay local to this preview.
const portrait=new Image();portrait.src='assets/cast/diana.webp';
const character=createTerminalCast(T,scene,portrait);
// Role, position, walk radius, activation stages, hit points and animation tempo.
const foes=[
  ['security',-7,6,1.6,1,2,2,1.03],
  ['ground',8.4,7.8,2.4,1,2,2,1.57],
  ['police',6,-7,2.3,2,4,3,1.18],
  ['crew',-6.3,-10.4,2.3,3,4,2,1.4],
  ['heavy',-9.7,-16.7,1.4,4,5,4,.72],
  ['elite',-6,-25,.68,5,5,3,1.68],
  ['captain',8,jetZ,.44,6,6,8,1.65]
].map(([role,x,z,range,stage,end,maxHp,tempo])=>({
  role,x,z,range,stage,end,maxHp,tempo,start:x,homeZ:z,mesh:character(role),
  shade:shadow(x,floorAt(z),z,1.6,.93),captain:role==='captain',goal:new T.Vector3()
}));
const captain=foes.find(f=>f.captain);
const caseMesh=new T.Group();scene.add(caseMesh);
function casePart(x,y,w,h,c){
  const m=new T.Mesh(new T.BoxGeometry(w,h,.5),new T.MeshLambertMaterial({color:c}));
  m.position.set(x,y,0);caseMesh.add(m);return m;
}
casePart(0,.45,1.2,.8,gold);casePart(0,.94,.41,.16,navy);
for(const x of [-.4,.4])casePart(x,.46,.09,.83,navy).scale.z=1.035;
casePart(0,.58,.29,.23,navy).scale.z=1.05;
casePart(0,.59,.19,.092,cream).scale.z=1.07;
caseMesh.position.set(9.6,rise,jetZ);
const bagView=caseMesh.clone();camera.add(bagView);bagView.visible=false;
bagView.traverse(m=>{
  if(!m.isMesh)return;
  m.material=m.material.clone();m.material.depthTest=false;m.material.depthWrite=false;m.renderOrder=920;
});
function carryCase(){
  bagView.visible=stage===8&&mode==='play';
  if(!bagView.visible)return;
  const t=Math.min(1,(clock-returnStart)*3.4),k=Math.tan(camera.fov*pi/360)*.51;
  const swing=calm?0:Math.sin(player.stride)*player.gait;
  bagView.scale.setScalar(k*.57*Math.min(1,camera.aspect*1.65));
  bagView.position.set(k*(Math.min(.62,camera.aspect*.45)+swing*.022),k*(-1.18-(1-t)*.65+Math.abs(swing)*.035),-.51);
  bagView.rotation.set(.18,-.41,.07+swing*.055);
}
const general=createGeneralTed({T,scene,shadow,paper,calm});
let search=false,action=0,gateTime=0,tedTalking=0,returnStart=0,searchStart=0;
const baggage=['Gelben Koffer an Band 01 prüfen',0,0,2.33];
const stairExit=[-1.1,1.1].map(x=>['Rolltreppe bis zum Ausgang',x,-6.52,1.13]);
function currentTask(){
  if(search)return baggage;
  if(stage===3&&player.x<5)return stairExit[player.x<0?0:1];
  return tasks[stage];
}
const tasks=[
  ['Gepäckschein an Schalter 03',-6.15,10.73,1.75],
  ['Flug TED 141 auf der Tafel suchen',7,5.7,1.95],
  ['Über die Gepäcksortierung zu B7',sorter.x,3.16,.94],
  ['Dem Förderband nach oben folgen',sorter.x,-6.49,1.14],
  ['Bordpass bei Ted an Gate B7 scannen',-6,-17.8,1.64],
  ['Durch die Brücke ins Flugzeug',-6,jetZ,.54],
  ['Kapitänin Diana stoppen',8,jetZ,0],
  ['Futterkoffer einsammeln',9.6,jetZ,1.3],
  ['Koffer zu General Ted bringen',-6.89,jetZ,1.97]
];
const chapters=['Teds Gepäck','Flug TED 141','Gate B7','Boarding','Captain Diana'];
const chapterAt=[0,1,2,2,2,3,4,4,4];
const calls=[
  'General Ted · Martin! Hol meinen Gepäckschein an Schalter 03.',
  'General Ted · Bordpass gefunden! Schau auf der Tafel nach dem Gate.',
  'Abflug · TED 141 nach Mallorca. Neues Gate B7.',
  'General Ted · Oben geht’s nach links zu B7.',
  'General Ted · Links zum Gate. Rechts gibt’s bei Martin Burger einen Bonus.',
  'General Ted · Gate offen. Ich folge dir an Bord.',
  'General Ted · Nach rechts! Diana hat schon zwei Dosen geöffnet.',
  'General Ted · Nimm den goldenen Futterkoffer vorne mit!',
  'General Ted · Hier hinten, Martin! Bring mir den Koffer.'
];
const quips={security:'Ausweis und Pfotenabdruck, bitte!',ground:'Dieser Koffer ist zu schwer!',police:'Die Lounge ist gesperrt.',crew:'Noch jemand Katzenmilch?',heavy:'Hier geht es nur mit Bordkarte weiter.',elite:'Das Boarding ist beendet.',captain:'Nächster Halt: Mallorca!'};
let checkpoint=null,stats,regenDelay=0,chapterTime=0,bonus=false,secondAct=false,phaseStart=0,finishTime=0;
const ticket=sign('TED 141    /    03',-6.14,1.53,9.91,.98,.37,'#ffc039','#122937');
const bonusLabel=sign('+ 25   /   SNACK',24.76,4.5,-12,2.33,.5,'#135e48','#bff59c',-pi/2);
const cabinDoor=new T.Mesh(new T.BoxGeometry(3.14,2.96,.11),new T.MeshLambertMaterial({color:0x205266}));
cabinDoor.position.set(-6,4.18,-27.94);scene.add(cabinDoor);
let player,stage,mode='intro',clock=0,aim=false,noticeUntil=0,hurt=0,hit=0,firing=false,queued=false;
const keys=new Set(),stick={x:0,y:0},touches=new Map(),ray=new T.Raycaster();
const target=new T.Vector3(),direction=new T.Vector3();
// A small reusable pool of luminous streaks and impact splinters.
const streakMat=new T.MeshBasicMaterial({color:0xffdea0,transparent:true,opacity:.9});
const sparkMat=new T.MeshBasicMaterial({color:0xffc258,transparent:true,opacity:.86});
const shots=Array.from({length:14},()=>{
  const mesh=new T.Mesh(cube,streakMat);mesh.visible=false;scene.add(mesh);
  return {mesh,v:new T.Vector3(),prev:new T.Vector3(),age:0};
});
const sparks=new T.InstancedMesh(cube,sparkMat,48);sparks.frustumCulled=false;sparks.count=0;scene.add(sparks);
const splinters=[];
function impact(point,count=6){
  if(calm)return;
  for(let i=0;i<count&&splinters.length<48;i++){
    splinters.push({p:point.clone(),v:new T.Vector3(Math.random()*3-1.5,Math.random()*2.4,Math.random()*3-1.5),life:.2});
  }
}
function updateSparks(dt){
  for(let i=splinters.length-1;i>=0;i--){
    const a=splinters[i];a.life-=dt;
    if(a.life<=0){splinters.splice(i,1);continue;}
    a.v.y-=dt*9;a.p.addScaledVector(a.v,dt);
  }
  sparks.count=splinters.length;
  splinters.forEach((a,i)=>{
    temp.position.copy(a.p);temp.scale.set(.012,a.life*.5,.012);temp.rotation.set(a.v.x,a.v.y,a.v.z);
    temp.updateMatrix();sparks.setMatrixAt(i,temp.matrix);
  });
  if(sparks.count)sparks.instanceMatrix.needsUpdate=true;
}
const loadout=[
  {name:'TED-AR',capacity:30,delay:.145,duration:1.35},
  {name:'MIAU-7',capacity:12,delay:.105,duration:1.04}
];
// One set of contacts for the hand, moving parts and their sounds.
const reloadMarks={release:.18,seat:.66,rack:.83,grip:.96};
const view=createTerminalView(T,scene,camera,reloadMarks);
let context,noise,output,aimMix=0;
let muted=false,voice=false,localVoice=null;
const speech=window.speechSynthesis;
function chooseVoice(){
  localVoice=speech?.getVoices().find(v=>v.localService&&v.lang.startsWith('de'));
  $('voice').hidden=!localVoice;
}
chooseVoice();speech?.addEventListener('voiceschanged',chooseVoice);
$('voice').onclick=()=>{
  voice=!voice;$('voice').textContent=voice?'Funk an':'Funk aus';
  $('voice').setAttribute('aria-pressed',voice);if(!voice)speech?.cancel();
};
$('audio').onclick=()=>{
  muted=!muted;$('audio').textContent=muted?'Ton aus':'Ton an';
  $('audio').setAttribute('aria-pressed',!muted);if(muted)speech?.cancel();
  if(output)output.gain.setTargetAtTime(muted?0:1,context.currentTime,.004);
};
const radar=createTerminalRadar($('map'),blocks,sorter);
const headings=['N','NO','O','SO','S','SW','W','NW'];
const shapes=['M1 9h20V6h29V3h10v3h11l5 3 21-4v12H77l-5-4H60l-2 9h-7l1-10h-8l3 10h-9l-4-10H1z','M15 9h11V5h18V2h12v3h15v4h15v4H68l-5 3-2 6H52l1-9H42v8h-6l-4-8H15z'];
function label(id,value){
  const el=$(id);if(el.textContent!==value)el.textContent=value;
}
function effects(){
  if(!output){
    output=context.createGain();output.connect(context.destination);
  }
  return output;
}
function weaponSound(kind,mark){
  if(muted||!context||context.state!=='running')return;
  const src=context.createBufferSource(),amp=context.createGain();
  const locked=kind===1&&mark==='shot'&&!player.ammo;
  src.buffer=window.teddyWeaponSound(context,kind,mark,'hall',locked);
  amp.gain.value=(mark==='shot' ? .36 : .28)*(voice&&speech?.speaking ? .53 : 1);
  src.connect(amp);amp.connect(effects());src.start(context.currentTime);
}
function burst(kind,distance=0,pan=0){
  if(kind!==2)return weaponSound(kind,'shot');
  if(muted||!context||context.state!=='running')return;
  const now=context.currentTime,src=context.createBufferSource(),amp=context.createGain();
  if(!noise){
    noise=context.createBuffer(1,Math.ceil(context.sampleRate*.28),context.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  const filter=context.createBiquadFilter(),volume=.18/(1+distance*.13);
  src.buffer=noise;filter.type='lowpass';filter.frequency.value=2200;
  amp.gain.setValueAtTime(volume,now);amp.gain.exponentialRampToValueAtTime(.0001,now+.24);
  let destination=effects();
  if(pan&&context.createStereoPanner){
    const panner=context.createStereoPanner();
    panner.pan.value=pan;panner.connect(destination);destination=panner;
  }
  src.connect(filter);filter.connect(amp);amp.connect(destination);src.start(now);
  sound(130,34,.14,volume*.55,destination);
}
function sound(hz,end,length,volume=.04,destination){
  if(muted||!context||context.state!=='running')return;
  const t=context.currentTime,o=context.createOscillator(),g=context.createGain();
  o.type='triangle';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+length);
  g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+length);
  o.connect(g);g.connect(destination||effects());o.start(t);o.stop(t+length);
}
function message(text,seconds=2.25){
  const [who,...parts]=text.split(' · ');
  const line=parts.join(' · ');
  $('notice').classList.toggle('ted',who==='General Ted');
  tedTalking=who==='General Ted'?clock+seconds:0;
  $('notice').replaceChildren();
  if(line){
    const speaker=document.createElement('b');speaker.textContent=who+'  /  ';
    $('notice').append(speaker,document.createTextNode(line));
    if(voice&&localVoice&&!muted){
      speech.cancel();
      const msg=new SpeechSynthesisUtterance(line);
      msg.voice=localVoice;msg.lang=localVoice.lang;msg.rate=1.08;msg.pitch=who==='General Ted'?.85:1.08;
      speech.speak(msg);
    }
  }else $('notice').textContent=who;
  noticeUntil=clock+seconds;
}
function chime(){
  sound(630,630,.25,.045);
  if(!muted&&context?.state==='running'){
    const o=context.createOscillator(),g=context.createGain(),t=context.currentTime+.16;
    o.frequency.value=840;g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+.51);
    o.connect(g);g.connect(effects());o.start(t);o.stop(t+.51);
  }
}
function chapterCue(){
  chapterTime=clock;
  const i=chapterAt[stage];
  $('ribbon').textContent='0'+(i+1)+'   /   '+chapters[i];
  // The departures board reveals the flight number right beneath the
  // central banner. Keep this chapter cue inside the objective instead.
  $('ribbon').hidden=i===2;chime();
}
// Chapter progress belongs to this tab. Validate the spawn against the
// checkpoint's own stage before using it, including the boarding gate.
const progressKey='ted.terminal.chapter.v1';
function readChapter(){
  try{
    const c=JSON.parse(sessionStorage.getItem(progressKey));
    if(!c||![1,2,5,6,8].includes(c.stage)||![0,1].includes(c.weapon)||
      ![c.x,c.z,c.yaw,c.clock].every(Number.isFinite)||c.clock<0||
      !Array.isArray(c.health)||c.health.length!==foes.length||
      !c.health.every((hp,i)=>Number.isInteger(hp)&&hp>=0&&hp<=foes[i].maxHp)||
      typeof c.bonus!=='boolean'||(c.stage===8&&c.health.at(-1)!==0)||
      ![c.stats?.hits,c.stats?.shots,c.stats?.retries].every(n=>Number.isSafeInteger(n)&&n>=0)||
      !walkable(c.x,c.z,c.stage))return null;
    return c;
  }catch{return null;}
}
function forgetChapter(){
  checkpoint=null;
  try{sessionStorage.removeItem(progressKey);}catch{}
}
function saveProgress(){
  checkpoint={stage,x:player.x,z:player.z,yaw:player.yaw,weapon:player.weapon,bonus,
    health:foes.map(f=>f.hp),clock,stats:{...stats}};
  try{sessionStorage.setItem(progressKey,JSON.stringify(checkpoint));}catch{}
}
function restoreProgress(){
  const c=checkpoint;
  if(mode==='intro'){clock=c.clock;stats={...c.stats};}
  search=false;action=0;gateTime=clock-2;caseMesh.visible=c.stage!==8;
  returnStart=clock-1;bagView.visible=c.stage===8;
  clearEffects();clear();aimMix=0;hurt=hit=regenDelay=0;secondAct=false;bonus=c.bonus;stage=c.stage;
  Object.assign(player,{x:c.x,z:c.z,yaw:c.yaw,pitch:0,hp:100,ammo:loadout[c.weapon].capacity,weapon:c.weapon,next:c.weapon,
    clips:loadout.map(s=>s.capacity),cooldown:0,shotAge:Infinity,previousShotAge:Infinity,cycling:false,swap:0,reload:0,moving:0,gait:0,sprint:0,stride:0,stepDistance:0,lean:0});
  foes.forEach((f,i)=>{
    resetPatrol(f);f.hp=c.health[i];f.wait=2;f.fall=f.hp?0:1;f.burst=f.shot=f.flash=0;f.alert=f.locked=false;
    f.mesh.visible=f.shade.visible=false;
  });
  stats.retries++;updateObjective();chapterCue();message('Kontrollpunkt · '+currentTask()[0]);
}
function reset(){
  player={x:0,z:17,yaw:-.11,pitch:.04,hp:100,ammo:30,clips:[30,12],weapon:0,swap:0,next:0,reload:0,cooldown:0,shotAge:Infinity,previousShotAge:Infinity,cycling:false,moving:0,gait:0,sprint:0,stride:0,stepDistance:0,lean:0};
  clear();
  search=false;action=gateTime=tedTalking=returnStart=0;
  checkpoint=null;bonus=secondAct=false;regenDelay=chapterTime=0;
  stats={shots:0,hits:0,retries:0};caseMesh.position.set(9.6,rise,jetZ);caseMesh.rotation.y=-1.38;caseMesh.visible=true;cabinDoor.visible=false;
  view.reset();bagView.visible=false;aimMix=0;stage=0;clock=0;hurt=hit=noticeUntil=0;
  for(const f of foes){
    f.hp=f.maxHp;f.mesh.visible=f.shade.visible=false;f.wait=1.4;f.flash=f.shot=f.fall=0;f.x=f.start;
    resetPatrol(f);f.spoken=false;f.locked=false;f.alert=false;f.burst=0;
  }
  clearEffects();
  $('impact').style.opacity=0;$('notice').textContent='';$('boss').hidden=true;
  updateObjective();
}
function updateObjective(){
  const carrying=stage===8;
  $('hud').classList.toggle('carry',carrying);$('touch').classList.toggle('carry',carrying);
  $('action').hidden=true;
  const area=search?'GEPÄCKBAND':['CHECK-IN','ABFLUG','GATE B7','AUFGANG','GATE B7','BOARDING','KABINE','KABINE','ÜBERGABE'][stage];
  $('objective').querySelector('b').textContent=(stage===2?'03':'TED 141')+'   /   '+area;
  $('objective').querySelector('span').textContent=currentTask()[0];
}
function advance(){
  action=0;
  if(stage===0&&!search){
    search=true;searchStart=clock;updateObjective();chime();
    message('General Ted · Mein Bordpass steckt im gelben Koffer auf Band 01.',4.1);return;
  }
  search=false;
  if(stage===4){
    gateTime=clock;
    sound(560,1120,.2,.058);
  }
  if(stage===7){
    sound(315,132,.18,.07);returnStart=clock;caseMesh.visible=false;clearEffects();focus(false);
    player.reload=player.swap=player.cooldown=0;player.previousShotAge=player.shotAge=Infinity;
    aimMix=hit=0;view.reset();
    for(const t of touches.values())t.shot=false;
    cancelBuffer();syncFire();
  }
  if(stage===tasks.length-1){
    forgetChapter();caseMesh.visible=false;bagView.visible=false;finishTime=performance.now();view.reset();chime();overlay('won');return;
  }
  stage++;updateObjective();
  const chapter=chapterAt[stage]!==chapterAt[stage-1];
  if(chapter){chapterCue();saveProgress();}else sound(440,880,.22);
  if(stage===8)saveProgress();
  message(calls[stage],stage===4?4:2.7);
}
function walkable(x,z,atStage=stage){
  if(z>19.62||x< -15.6||x>27.6)return false;
  if(x>15.6&&(z< -18.64||z> -5.35))return false;
  if(z<4.31&&z>-5.32){
    const stairs=Math.abs(x)<=1.86&&Math.abs(x)>=.31;
    if(!stairs&&Math.abs(x-sorter.x)>sorter.half-.36)return false;
  }
  if(atStage<5&&z< -18.57)return false;
  if(atStage>=6&&z>-28.3&&z<-27.6)return false;
  if(z<-18.64){
    const bridge=Math.abs(x+6)<1.21&&z>=jetZ-.45;
    const cabin=Math.abs(z-jetZ)<.56&&x>=-11.5&&x<=10.41;
    if(!bridge&&!cabin)return false;
  }
  for(let i=0;i<blocks.length;i++){
    const b=blocks[i];
    if(Math.abs(x-b.x)<b.w+.29&&Math.abs(z-b.z)<b.d+.29)return false;
  }
  return true;
}
function sight(x,z,u,v){
  const n=Math.ceil(Math.hypot(u-x,v-z)*5);
  for(let i=1;i<n;i++)if(!walkable(x+(u-x)*i/n,z+(v-z)*i/n))return false;
  return true;
}
// A short, critically limited kick with one rebound. Each simulation step
// restores the unmodified sight line before testing hits or enemy aim.
function cameraKick(p){
  const impulse=t=>t<.22?Math.exp(-22*t)*Math.sin(38*t):0;
  return clamp(impulse(p.shotAge)+impulse(p.previousShotAge),-.14,.55);
}
function pointCamera(rendering=false){
  const p=player;
  const weight=calm?0:p.gait*(1-aimMix);
  const bob=Math.sin(p.stride*2)*weight*(.014+.01*p.sprint);
  camera.position.set(p.x,1.57+floorAt(p.z)+bob,p.z);
  const kick=rendering&&!calm?cameraKick(p)*(1-.78*aimMix):0;
  const roll=weight*(p.lean*.012+Math.sin(p.stride)*.003);
  camera.rotation.set(p.pitch+kick*(p.weapon?.005:.009),-p.yaw,roll+kick*(p.weapon?.007:.004),'YXZ');
  camera.updateMatrixWorld();
}
function look(dx,dy){
  const k=(mobile?.0046:.00245)*(aim?.6:1);
  player.yaw+=dx*k;player.pitch=clamp(player.pitch-dy*k,-1.06,1.08);
}
function move(dt){
  const p=player;
  p.yaw+=((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*dt*2.12;
  const forward=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))-stick.y;
  const side=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+stick.x;
  const amount=Math.hypot(forward,side);
  const sprint=!aim&&forward>.6&&(keys.has('ShiftLeft')||stick.y<-.94)&&!firing&&!p.reload;
  p.moving+=(Math.min(1,amount)-p.moving)*Math.min(1,dt*12);
  p.sprint+=(Number(sprint)-p.sprint)*Math.min(1,dt*10);
  const startX=p.x,startZ=p.z;
  const speed=4.65-1.75*aimMix+2.25*p.sprint;
  const step=dt*speed*(.6+.4*p.moving)/Math.max(1,amount);
  p.lean+=(clamp(-side,-1,1)-p.lean)*Math.min(1,dt*10);
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  let x=p.x+(s*forward+c*side)*step;
  let z=p.z+(s*side-c*forward)*step;
  if(Math.abs(x)<.31&&((p.z>=4.31&&z<4.31)||(p.z<=-5.32&&z>-5.32)))x=x<0?-.34:.34;
  // Let the thumb drift a little while following the narrow cabin aisle.
  if(stage>=6&&Math.abs(p.z-jetZ)<=.56&&Math.abs(side*c+s*forward)>.55){
    p.z+=(jetZ-p.z)*Math.min(1,dt*7);
    z=p.z+(z-startZ)*.5;
  }
  if(walkable(x,p.z))p.x=x;
  if(walkable(p.x,z))p.z=z;
  const distance=Math.hypot(p.x-startX,p.z-startZ);
  if(distance<.001)p.moving*=Math.max(0,1-dt*16);
  // Input still controls acceleration. The view follows the distance after collision.
  const motion=distance<.001?0:Math.min(1,distance/(dt*speed));
  p.gait+=clamp(motion-p.gait,-dt*10,dt*9);
  const cadence=1.55+p.sprint*.19;
  p.stepDistance+=distance;p.stride+=distance*pi/cadence;
  if(p.stepDistance>=cadence){
    p.stepDistance-=cadence;
    if(p.sprint>.55)hearNoise(8);
    const soft=p.z<-28,metal=p.z<-19||p.z<4&&p.z>-5;
    sound(soft?98:metal?220:149,soft?44:metal?87:59,.086,soft?.027:.04);
    if(metal)sound(520,180,.042,.009);
    if(stage===8)sound(610,320,.04,.009);
  }
  if(Math.abs(p.x)<2&&p.z<4.31&&p.z>-5.35&&walkable(p.x,p.z-dt*1.7))p.z-=dt*1.7;
  pointCamera();
}
function cancelBuffer(){
  queued=false;
  for(const t of touches.values())t.pending=false;
}
function switchWeapon(index=1-player.weapon){
  const p=player;
  if(stage===8||p.swap||p.weapon===index)return;
  p.reload=0;p.next=index;p.swap=.46;p.clips[p.weapon]=p.ammo;
  cancelBuffer();p.cycling=false;p.previousShotAge=p.shotAge=Infinity;p.cooldown=0;sound(240,94,.09);
}
function reload(){
  const p=player,spec=loadout[p.weapon];
  if(stage===8||p.reload||p.swap||p.ammo>=spec.capacity)return;
  cancelBuffer();p.cycling=false;p.reload=spec.duration;weaponSound(p.weapon,'start');
}
function updateReload(dt){
  const p=player,spec=loadout[p.weapon],before=1-p.reload/spec.duration;
  p.reload=p.reload-dt>1e-9?p.reload-dt:0;
  const after=1-p.reload/spec.duration;
  const crossed=mark=>before<mark&&after>=mark;
  if(crossed(reloadMarks.release))weaponSound(p.weapon,'unlatch');
  if(crossed(reloadMarks.seat))weaponSound(p.weapon,'seat');
  if(!p.ammo&&crossed(reloadMarks.rack))weaponSound(p.weapon,'bolt');
  if(crossed(reloadMarks.grip))weaponSound(p.weapon,'grip');
  if(!p.reload)p.ammo=p.clips[p.weapon]=spec.capacity;
}
function fire(overrun=0){
  const p=player;
  if(stage===8||p.cooldown>0||p.reload||p.swap)return;
  if(!p.ammo){reload();return;}
  hearNoise(p.weapon===0?18:14);
  stats.shots++;p.ammo--;p.clips[p.weapon]=p.ammo;
  p.previousShotAge=p.shotAge;
  p.cooldown=loadout[p.weapon].delay-overrun;p.shotAge=0;p.cycling=firing&&p.ammo>0;
  burst(p.weapon);
  ray.setFromCamera({x:0,y:0},camera);
  let best=Infinity,victim=null,contact=0;
  for(const f of foes){
    if(!f.mesh.visible||f.hp<=0)continue;
    const center=f.mesh.position;
    const dist=camera.position.distanceTo(center);
    const along=direction.copy(center).sub(camera.position).dot(ray.ray.direction);
    if(along<=0||dist>best)continue;
    ray.ray.at(along,target);
    const margin=mobile?Math.min(.55,dist*.04):.06;
    if(Math.hypot(target.x-center.x,target.z-center.z)<.55+margin&&Math.abs(target.y-center.y)<1.02+margin&&sight(p.x,p.z,f.x,f.z)){
      best=dist;victim=f;contact=along;
    }
  }
  if(victim){
    impact(ray.ray.at(Math.max(.06,contact-.36),target),3);
    stats.hits++;sound(890,480,.046,.022);hit=.13;victim.flash=.13;victim.hp--;
    if(!victim.hp){victim.fall=.001;sound(600,200,.16);}
  }else{
    hit=0; // A follow-up miss can arrive before the 130 ms hit cue expires.
    if(calm)return;
    // Movement bounds include invisible gates and padded corners. Use the
    // visible surface instead, after the existing opponent test has missed.
    ray.far=22;
    const contacts=ray.intersectObjects(surfaces,false);
    if(cabinDoor.visible)ray.intersectObject(cabinDoor,false,contacts);
    if(caseMesh.visible)ray.intersectObject(caseMesh,true,contacts);
    if(contacts.length)impact(ray.ray.at(Math.max(.06,contacts[0].distance-.025),target));
  }
}
function clearEffects(){
  for(const a of shots)a.mesh.visible=false;
  splinters.length=sparks.count=0;
}
function emit(f,dist){
  const a=shots.find(s=>!s.mesh.visible);
  if(!a)return;
  const m=a.mesh;m.visible=true;a.age=0;f.shot=.105;
  m.position.copy(f.mesh.position);m.position.y+=.32;
  a.v.subVectors(f.goal,m.position).normalize();
  m.lookAt(f.goal);m.scale.set(.014,.014,calm?.18:.91);
  a.v.multiplyScalar(20);
  const across=(f.x-player.x)*Math.cos(player.yaw)+(f.z-player.z)*Math.sin(player.yaw);
  burst(2,dist,.86*clamp(across/Math.max(.01,dist),-1,1));
}
const segment=new T.Line3(),closest=new T.Vector3();
// A patrol follows a remembered point, never a hidden player's live position.
function resetPatrol(f){
  f.x=f.start;f.z=f.homeZ;f.nextSight=0;f.lineClear=false;f.memory=null;
  f.facing=0;f.pace=0;f.behaviour='patrol';
}
function hearNoise(radius){
  for(const f of foes){
    if(!f.hp||f.captain||stage<f.stage||stage>f.end||f.lineClear)continue;
    const distance=Math.hypot(player.x-f.x,player.z-f.z);
    if(distance>radius)continue;
    f.memory={x:player.x,z:player.z,until:clock+2.8};
    f.nextSight=0;
  }
}
function patrol(f,dt){
  const dx=player.x-f.x,dz=player.z-f.z,dist=Math.hypot(dx,dz);
  if(f.memory&&clock>=f.memory.until)f.memory=null;
  if(clock>=f.nextSight){
    const ahead=dx*Math.sin(f.facing)+dz*Math.cos(f.facing);
    f.lineClear=dist<=16&&(dist<3||ahead>.24*dist)&&sight(f.x,f.z,player.x,player.z);
    f.nextSight=clock+.07;
  }
  if(f.lineClear)f.memory={x:player.x,z:player.z,until:clock+3.3};
  const m=f.memory;
  f.behaviour=f.lineClear?'engage':m?'search':'patrol';
  // Patrol the existing lane, investigate a noise to either side and close
  // some distance on contact. Avoid scenery, stair rails and the cabin wall.
  const tx=m?clamp(m.x,f.start-f.range,f.start+f.range):f.start+Math.sin(clock*f.tempo+f.stage)*f.range;
  const tz=m?clamp(m.z,f.homeZ-1.6,f.homeZ+1.6):f.homeZ;
  const step=dt*(f.lineClear?1.8:m?2.55:f.tempo*f.range);
  const ox=f.x,oz=f.z;
  const x=f.x+clamp(tx-f.x,-step,step),z=f.z+clamp(tz-f.z,-step,step);
  if(walkable(x,f.z))f.x=x;
  if(walkable(f.x,z))f.z=z;
  f.pace=Math.min(1,Math.hypot(f.x-ox,f.z-oz)/Math.max(.001,dt));
  if(m)f.facing=Math.atan2(m.x-f.x,m.z-f.z);
  else f.facing=Math.cos(clock*f.tempo+f.stage)*1.1;
}
function enemies(dt){
  const p=player;
  for(const f of foes){
    if(f.hp<=0){
      f.fall=Math.min(1,f.fall+dt*1.45);
      if(f.fall>=1)f.mesh.visible=f.shade.visible=false;
      continue;
    }
    const active=stage>=f.stage&&stage<=f.end;
    f.mesh.visible=f.shade.visible=active;if(!active)continue;
    if(f.captain){
      f.z=jetZ+Math.sin(clock*f.tempo)*f.range;
      f.x=f.start-(secondAct?Math.min(2.8,Math.max(0,clock-phaseStart)*.9):0);
    }
    else patrol(f,dt);
    f.shade.position.set(f.x,floorAt(f.z)+.034,f.z);
    const mesh=f.mesh;
    mesh.position.set(f.x,floorAt(f.z)+1.02,f.z);
    mesh.rotation.y=f.captain?Math.atan2(p.x-f.x,p.z-f.z):f.facing;
    f.flash=Math.max(0,f.flash-dt);f.shot=Math.max(0,f.shot-dt);
    const dist=Math.hypot(f.x-p.x,f.z-p.z);
    if(f.captain&&clock>=f.nextSight){
      f.lineClear=dist<=16&&sight(p.x,p.z,f.x,f.z);
      f.nextSight=clock+.07;
    }
    if(!f.lineClear){
      // A sound alone draws attention but cannot authorise a shot. On
      // breaking contact cancel any burst, then telegraph a fresh attack.
      if(f.memory)f.wait=Math.min(f.wait,1.1);
      f.wait=Math.max(.72,f.wait);f.locked=f.alert=false;f.burst=0;continue;
    }
    f.wait-=dt;f.alert=f.wait<.51;
    if(f.alert&&!f.locked){f.goal.copy(camera.position);f.locked=true;}
    if(!f.spoken&&clock>noticeUntil&&dist<10&&!action){
      message('Diana · '+quips[f.role],1.8);f.spoken=true;
    }
    if(f.wait<=0){
      if(sight(p.x,p.z,f.x,f.z))emit(f,dist);
      if(!f.burst&&(f.role==='elite'||(f.captain&&f.hp<=4))){
        f.burst=1;f.wait=.19;
      }else{
        f.wait=f.captain?(f.hp<=4?1.12:1.62):f.role==='heavy'?2.9:2.35;
        f.locked=false;f.burst=0;
      }
    }
  }
  for(const a of shots){
    if(!a.mesh.visible)continue;
    const v=a.mesh.position;a.age+=dt;a.prev.copy(v);v.addScaledVector(a.v,dt);
    segment.set(a.prev,v).closestPointToPoint(camera.position,true,closest);
    const contact=closest.distanceToSquared(camera.position)<.114;
    if(contact||a.age>1.25||!walkable(v.x,v.z)){
      a.mesh.visible=false;
      if(contact){p.hp=Math.max(0,p.hp-9);regenDelay=5;hurt=.35;sound(83,46,.24);}
      else if(a.age<=1.25)impact(a.prev);
    }
  }
}
function animateActors(dt){
  for(const f of foes)if(f.mesh.visible){
    f.mesh.pose({time:clock*f.tempo,move:f.captain?Math.abs(Math.cos(clock*f.tempo+f.stage)):f.pace,
      alert:f.alert,hit:f.flash/.13,shot:f.shot/.105,fall:f.fall,calm});
  }
  updateSparks(dt);
}
function hud(){
  const p=player,[,x,z]=currentTask(),d=Math.hypot(x-p.x,z-p.z);
  const marker=$('marker'),a=Math.atan2(x-p.x,p.z-z)-p.yaw;
  const delta=Math.atan2(Math.sin(a),Math.cos(a));
  target.set(x,floorAt(z)+1.32,z).project(camera);
  const behind=Math.abs(delta)>pi/2;
  const u=behind?Math.sign(delta):target.x;
  marker.style.left=clamp((u+1)*innerWidth*.5,47,innerWidth-47)+'px';
  const lift=(stage===8||search) ? .12 : stage===0 ? .065 : 0;
  const markerY=behind?.48:(1-target.y)*.5;
  marker.style.top=clamp(markerY-lift,.29,.68)*innerHeight+'px';
  const arrow=u<-.88?'←':u>.88?'→':'◇';
  if(marker.firstElementChild.textContent!==arrow)marker.firstElementChild.textContent=arrow;
  const meters=Math.ceil(d)+' m';
  if(marker.lastElementChild.textContent!==meters)marker.lastElementChild.textContent=meters;
  marker.hidden=action>0||(stage===6&&Math.abs(delta)<.53)||(aimMix>.2&&Math.abs(u)<.36&&Math.abs(target.y)<.45);
  $('boss').hidden=stage!==6;$('boss').querySelector('progress').value=captain.hp;
  const bearing=(Math.round(p.yaw*180/pi)%360+360)%360;
  label('bearing',headings[Math.round(bearing/45)%8]+' '+String(bearing).padStart(3,'0')+'°');
  $('ticks').style.backgroundPosition=(-bearing*1.11)+'px 0';
  radar(p,foes,currentTask(),clock,quality===0,general);
  const progress=$('action');
  progress.hidden=action<=0;
  if(action>0){
    const caption=search?'BORDPASS SUCHEN':stage===4?'TED SCANNT DEN PASS':'KOFFER ÜBERGEBEN';
    if(progress.firstElementChild.textContent!==caption)progress.firstElementChild.textContent=caption;
    progress.lastElementChild.style.transform='scaleX('+action+')';
  }
  label('hp',Math.ceil(p.hp)+' HP');
  $('health').style.transform='scaleX('+Math.min(1,p.hp/100)+')';
  $('status').classList.toggle('low',p.hp<35);$('status').classList.toggle('bonus',p.hp>100);
  if($('weapon').textContent!==loadout[p.weapon].name){
    label('weapon',loadout[p.weapon].name);$('silhouette').setAttribute('d',shapes[p.weapon]);
    label('switch',loadout[1-p.weapon].name);
  }
  label('count',p.reload?'…':String(p.ammo));label('capacity',p.reload?' LADEN':' / '+loadout[p.weapon].capacity);
  $('ammo').classList.toggle('pulse',p.cooldown>.04);
  $('rounds').style.transform='scaleX('+(p.reload?1-p.reload/loadout[p.weapon].duration:p.ammo/loadout[p.weapon].capacity)+')';
  $('impact').style.opacity=hurt>0?.84:0;
  const sighted=aimMix>.68;
  $('hud').classList.toggle('aim',sighted);
  $('reticle').classList.toggle('hit',hit>0);
  label('reticle',sighted?'':'+');
  if(clock>noticeUntil&&$('notice').firstChild)$('notice').replaceChildren();
}

function step(dt){
  clock+=dt;hurt-=dt;hit-=dt;
  // Only an uninterrupted hold carries the fraction of the due tick.
  const remaining=player.cooldown-dt;
  const overrun=player.cycling&&firing&&player.cooldown>0?clamp(-remaining,0,.02):0;
  player.cooldown=remaining>1e-9?remaining:0;
  player.shotAge+=dt;player.previousShotAge+=dt;
  if(player.swap){
    player.swap=Math.max(0,player.swap-dt);
    if(player.swap<=.23&&player.weapon!==player.next){
      player.weapon=player.next;player.ammo=player.clips[player.weapon];sound(160,310,.075);
    }
  }
  const targetAim=aim&&!player.reload&&!player.swap?1:0;
  aimMix=calm?targetAim:aimMix+clamp(targetAim-aimMix,-dt*7,dt*6);
  if(player.reload>0)updateReload(dt);
  regenDelay=Math.max(0,regenDelay-dt);
  if(!regenDelay&&player.hp>0&&player.hp<100)player.hp=Math.min(100,player.hp+dt*7);
  move(dt);enemies(dt);
  if(player.hp>0&&!bonus&&player.x>22.5&&Math.abs(player.z+12)<1.85){
    bonus=true;player.hp=Math.min(125,player.hp+25);chime();message('Martin Burger · +25 HP für den Flug');
  }
  if(stage===6&&captain.hp<=4&&captain.hp>0&&!secondAct){
    secondAct=true;phaseStart=clock;captain.wait=Math.max(captain.wait,1.1);
    message('Kapitänin Diana · Anschnallen, Martin!',2);chime();
  }
  if(!player.hp){overlay('lost');return;}
  if(firing||queued){
    const buffer=stage!==8&&player.cooldown>0&&player.cooldown<.095&&!player.reload&&!player.swap;
    if(!buffer)cancelBuffer();
    fire(overrun);
  }
  if(search){
    const bag=lobby.bagAt(calm?0:clock);
    baggage[1]=bag.x;baggage[2]=bag.z;
  }
  const [,x,z,r]=currentTask();
  const near=Math.hypot(player.x-x,player.z-z)<r;
  const onLift=(stage===2&&player.z<4.25)||(stage===3&&player.z<=-5.34);
  const inAisle=stage===5&&Math.abs(player.z-jetZ)<.54&&Math.abs(player.x+6)<1.4;
  const scan=search||stage===4||stage===8;
  if(scan){
    const duration=search?.48:stage===4?.86:.55;
    action=clamp(action+(near?dt/duration:-dt*1.7),0,1);
  }
  const done=stage===6 ? !captain.hp : scan?action>=1:near||onLift||inAisle;
  if(done)advance();

}
function focus(on){
  aim=on&&stage!==8;$('aim').setAttribute('aria-pressed',String(aim));
}
function syncFire(){
  firing=stage!==8&&Array.from(touches.values()).some(t=>t.shot);
  if(!firing)player.cycling=false;
  $('fire').classList.toggle('pressed',firing);
}
function clear(){
  keys.clear();touches.clear();cancelBuffer();syncFire();
  stick.x=stick.y=0;$('nub').style.transform='';focus(false);
}
function overlay(next){
  mode=next;clear();document.exitPointerLock?.();if(voice)speech?.cancel();
  for(const id of ['controls','touch','look','hud'])$(id).hidden=true;
  $('brief').hidden=false;
  const paused=next==='pause',won=next==='won';
  $('chapter').textContent=paused?'MISSION 02   /   TERMINAL T.E.D.':'EINSATZBERICHT   /   TED 141';
  const report=$('report');report.hidden=paused;report.replaceChildren();
  if(!paused){
    const details=[['Zeit',Math.floor(clock/60)+':'+String(Math.floor(clock%60)).padStart(2,'0')],
      ['Treffer',stats.hits+' / '+stats.shots],['Quote',stats.shots?Math.round(100*stats.hits/stats.shots)+' %':'–'],
      ['Kapitel',(chapterAt[stage]+1)+' / 5'],['Neustarts',stats.retries],['Snack',bonus?'✓':'–']];
    for(const [name,value] of details){
      const box=document.createElement('div'),number=document.createElement('b');
      box.textContent=name;number.textContent=value;box.append(number);report.append(box);
    }
  }
  $('title').textContent=paused?'PAUSE':won?'KOFFER GESICHERT':'EINSATZ BEENDET';
  $('intro').textContent=paused?currentTask()[0]:won?'General Ted: „Ausgezeichnet, Martin. Die erste Dose geht auf mich.“':'Diana hat den Koffer noch. Versuch es noch einmal.';
  $('go').textContent=paused?'Fortsetzen  →':next==='lost'&&checkpoint?'Ab Kontrollpunkt  →':'Erneut spielen  →';
  $('brief').classList.toggle('victory',won);
  $('restart').hidden=!(paused||next==='lost'&&checkpoint);
  if(next==='lost'&&checkpoint)$('intro').textContent='Weiter ab Kapitel '+(chapterAt[checkpoint.stage]+1)+' · '+chapters[chapterAt[checkpoint.stage]]+'.';
}
function play(){
  if(mode==='error')return;
  const first=mode!=='pause'&&!checkpoint;
  if(first)reset();else if(mode==='lost'||mode==='intro')restoreProgress();
  try{if(!context&&window.AudioContext)context=new AudioContext();}catch(e){/* audio is optional */}
  context?.resume().catch(()=>{});
  mode='play';$('brief').hidden=true;
  if(first){chapterCue();message(calls[0],3.15);}
  for(const id of ['look','controls','hud'])$(id).hidden=false;
  $('touch').hidden=!mobile;pointCamera();hud();
  last=performance.now();if(!mobile)lock();
}
function lock(){
  try{$('look').requestPointerLock?.()?.catch(()=>{});}catch(e){/* drag also works */}
}
$('restart').onclick=()=>{forgetChapter();mode='intro';play();};
$('go').onclick=play;$('pause').onclick=()=>overlay('pause');
$('exit').onclick=()=>document.exitPointerLock?.();
window.addEventListener('keydown',e=>{
  if(e.repeat||mode==='error')return;
  if(mode!=='play'){if(e.code==='Enter'&&!e.target.closest('button,a,select')){e.preventDefault();play();}return;}
  if(e.code==='Escape'||e.code==='KeyP'){overlay('pause');return;}
  if(e.code==='KeyC')focus(!aim);
  if(e.code==='KeyR')reload();
  if(e.code==='KeyQ')switchWeapon();
  if(e.code==='Digit1'||e.code==='Digit2')switchWeapon(e.code==='Digit1'?0:1);
  if(e.code==='Space'){e.preventDefault();queued=stage!==8&&!player.reload&&!player.swap;}
  keys.add(e.code);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{if(mode==='play')overlay('pause');});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')overlay('pause');});
document.addEventListener('pointerlockchange',()=>{
  if(!document.pointerLockElement&&mode==='play'&&!mobile)overlay('pause');
});
document.addEventListener('mousemove',e=>{if(mode==='play'&&document.pointerLockElement)look(e.movementX,e.movementY);});
document.addEventListener('contextmenu',e=>e.preventDefault());
function joystick(e){
  const r=$('pad').getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2;
  const dist=Math.hypot(x,y),range=r.width*.34;
  const scale=clamp((dist-4)/(range-4),0,1)/Math.max(.01,dist);
  stick.x=x*scale;stick.y=y*scale;
  $('nub').style.transform='translate('+stick.x*30+'px,'+stick.y*30+'px)';
}
for(const id of ['look','pad','fire','aim','load','switch']){
  const el=$(id);
  el.onpointerdown=e=>{
    if(mode!=='play')return;e.preventDefault();
    if(id==='switch'){switchWeapon();return;}
    if(id==='load'){reload();return;}
    if(id==='pad'&&Array.from(touches.values()).some(t=>t.id==='pad'))return;
    if(e.button===2||id==='aim'){focus(!aim);if(e.button===2)return;}
    if(e.pointerType==='mouse'&&!document.pointerLockElement)lock();
    if(!document.pointerLockElement)try{el.setPointerCapture(e.pointerId);}catch(e){}
    const shot=stage!==8&&(id==='fire'||(id==='look'&&e.pointerType==='mouse'));
    const pending=shot&&!player.reload&&!player.swap;
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY,id,shot,pending});
    if(id==='pad')joystick(e);
    syncFire();
  };
}
window.addEventListener('pointermove',e=>{
  const t=touches.get(e.pointerId);
  if(!t||document.pointerLockElement)return;
  if(t.id==='pad')joystick(e);else look(e.clientX-t.x,e.clientY-t.y);
  t.x=e.clientX;t.y=e.clientY;
});
function release(e){
  const t=touches.get(e.pointerId);if(!t)return;
  if(t.id==='pad'){stick.x=stick.y=0;$('nub').style.transform='';}
  // Only a completed, unconsumed tap survives the pointer. A cancel never does.
  if(e.type==='pointerup'&&t.pending&&stage!==8)queued=true;
  touches.delete(e.pointerId);syncFire();
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,release);
let last=0,frame=0,live=true;
qualityMenu.value=preference;
function applyQuality(next){
  quality=next;sampleTime=samples=headroom=0;
  for(const {mesh,versions} of geometryLevels)mesh.geometry=versions[quality];
  for(const patch of reflections)patch.visible=quality>0;
  qualityMenu.options[0].textContent=preference==='auto'?'Auto · '+['Sparsam','Mittel','Hoch'][quality]:'Automatisch';
  document.body.classList.toggle('economy',quality===0);
  resize();frame=0;
}
qualityMenu.onchange=()=>{
  preference=qualityMenu.value;
  try{
    localStorage.setItem('ted.terminal.quality',preference);
    const depot=({'0':'low','1':'medium','2':'high'})[preference]??preference;
    localStorage.setItem('callofteddy.quality',JSON.stringify(depot));
  }catch{}
  applyQuality(selectedTier());
};
function measure(dt){
  // Ignore startup, app switches and rotation. Lower detail quickly and restore it slowly.
  if(preference!=='auto'||clock<1||dt<=0||dt>.25)return;
  sampleTime+=dt;samples++;
  if(sampleTime<2)return;
  const fps=samples/sampleTime;
  sampleTime=samples=0;
  if(fps<42&&quality>0){applyQuality(quality-1);return;}
  headroom=fps>56?headroom+1:0;
  if(headroom>=5&&quality<2)applyQuality(quality+1);
}
applyQuality(selectedTier());
function resize(){
  const aspect=innerWidth/innerHeight;
  camera.aspect=aspect;camera.fov=(aspect<.8?85:67)*(1-.25*aimMix);camera.updateProjectionMatrix();
  const budget=(compactLighting()?[320000,740000,1300000]:[620000,1200000,2050000])[quality];
  renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(budget/(innerWidth*innerHeight))));
  renderer.setSize(innerWidth,innerHeight,false);
}
function draw(ms){
  if(!live)return;
  if((mode==='pause'||mode==='lost'||(mode==='won'&&ms-finishTime>=5100))&&frame>=2){requestAnimationFrame(draw);return;}
  const elapsed=Math.max(0,(ms-last)*.001);
  if((mode==='intro'||preference==='0')&&elapsed<.031&&frame>1){
    requestAnimationFrame(draw);return;
  }
  if(mode==='play')measure(elapsed);
  const dt=Math.min(.065,elapsed);last=ms;
  if(mode==='play'){
    $('ribbon').hidden=chapterAt[stage]===2||clock-chapterTime>2.2;
    ticket.visible=stage===0&&!search;bonusLabel.visible=!bonus;
    if(!calm)ticket.position.y=1.56+.065*Math.sin(clock*3);
    cabinDoor.visible=stage>=6;
    if(cabinDoor.visible)cabinDoor.position.x=-6+(calm?0:3.23*clamp(1-(clock-chapterTime)*1.5,0,1));
    updateBoard(clock,stage);if(!calm)escalator(clock);
    lobby(clock,player,calm,quality===0,search,stage>=5);shops(clock,player,calm,quality===0);apron(clock,player,calm,quality===0);
    let rest=dt;while(rest>0&&mode==='play'){const tick=Math.min(rest,.02);step(tick);rest-=tick;}
    if(mode!=='play'){requestAnimationFrame(draw);return;}
    animateActors(dt);
    general.update({player,stage,search,searchStart,time:clock,gateTime,carrying:stage===8,talking:clock<tedTalking});
    const p=player,spec=loadout[p.weapon];
    const fov=(camera.aspect<.8?85:67)*(1-.25*aimMix)+(calm?0:4*p.sprint*p.gait*(1-aimMix));
    if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
    pointCamera(true);
    carryCase();
    if(stage===8)view.reset();else view.update({weapon:p.weapon,aim:aimMix,shotAge:p.shotAge,previousShotAge:p.previousShotAge,dt,shots:stats.shots,
      empty:p.ammo===0,stride:p.stride,
      reload:p.reload?1-p.reload/spec.duration:0,swap:Math.sin(pi*p.swap/.46),moving:p.gait,sprint:p.sprint*p.gait,calm});
    hud();
  }else if(mode==='won'){
    const t=calm?1:clamp((ms-finishTime)/4800,0,1);
    camera.fov=54;camera.updateProjectionMatrix();
    const eye={x:(camera.aspect<.9?-2.72:-3.82)+t*.28,z:jetZ+.19};
    general.update({player:eye,stage:8,search:false,time:clock+t*5,gateTime,carrying:true,talking:t<.74});
    caseMesh.visible=true;caseMesh.position.set(-6.45,rise,jetZ-.71);caseMesh.rotation.y=1.22;
    const portraitEnd=camera.aspect<.9;
    camera.position.set(eye.x,rise+1.27,eye.z);
    camera.lookAt(-6.89,rise+(portraitEnd?.35:.99),jetZ+(portraitEnd?0:Math.min(1.25,camera.aspect*.57)));
    apron(ms*.001,player,calm,quality===0);
  }else if(mode==='intro'){
    const narrow=innerWidth<innerHeight;
    apron(ms*.001,player,calm,quality===0);
    camera.position.set(narrow?-4:1,4.3,narrow?-12:-11);
    camera.rotation.set(narrow?-.29:.01,(narrow?.28:.39)+(calm?0:Math.sin(ms*.00022)*.105),0,'YXZ');
  }
  if(mode==='play'||(mode==='won'&&ms-finishTime<5100)||(mode==='intro'&&!calm)||frame<2){
    light(mode==='intro'?ms*.001:clock,player,quality,stage,compactLighting());
    renderer.render(scene,camera);
  }
  frame++;
  requestAnimationFrame(draw);
}
window.addEventListener('resize',()=>{sampleTime=samples=0;resize();renderer.render(scene,camera);});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();live=false;mode='error';unavailable();});
window.addEventListener('pageshow',e=>{if(e.persisted&&mode==='play')overlay('pause');});
$('go').disabled=false;$('go').textContent='Mission starten   →';
$('help').textContent=mobile?'Links laufen · rechts umsehen · Sprint und Schüsse locken Wachen an':'WASD laufen · Maus umsehen · Klick feuern · C zielen · Q wechseln · R laden · Esc Pause · Sprint und Schüsse locken Wachen an';
reset();checkpoint=readChapter();
if(checkpoint){
  $('go').textContent=checkpoint.stage===8?'Mit Koffer weiter  →':'Ab Kontrollpunkt  →';
  $('intro').textContent='Weiter bei «'+tasks[checkpoint.stage][0]+'».';
  $('restart').hidden=false;
}
resize();requestAnimationFrame(draw);
})();
