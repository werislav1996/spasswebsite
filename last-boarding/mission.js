// Operation Last Boarding · standalone airport campaign.
(() => {
'use strict';
const $=id=>document.getElementById(id), T=window.THREE, canvas=$('scene');
function unavailable(){
  $('boot').hidden=true;$('brief').classList.remove('landing');
  document.exitPointerLock?.();
  document.querySelector('.settings').hidden=true;
  for(const id of ['controls','touch','look','hud','go'])$(id).hidden=true;
  $('brief').hidden=false;$('intro').textContent='Operation Last Boarding braucht WebGL 2. Über „Spiele“ kommst du zur Auswahl zurück.';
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
sun.position.set(-10,14,-9);scene.add(sun,sun.target);
renderer.shadowMap.type=T.PCFShadowMap;
sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-14,right:14,bottom:-14,top:14,near:.2,far:52});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.021;sun.shadow.bias=-.0003;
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
  blocks.push({x,z,w:w/2,d:d/2,low:h<=.48?h:0});
}
const tubes=[],bridgeParts=[],bridgePanes=[];
let retract=0;
function moveBridge(k){
  if(k===retract)return;
  retract=k;
  for(const [mesh,i,matrix] of bridgeParts){
    temp.matrix.copy(matrix);temp.matrix.elements[14]+=k*3.14;
    mesh.setMatrixAt(i,temp.matrix);mesh.instanceMatrix.needsUpdate=true;
  }
  for(const pane of bridgePanes)pane.position.z=-23.6+k*3.14;
}
let powered=0;
function tubePower(state){
  if(state===powered)return;
  powered=state;
  for(const {mesh,index,color,bank} of tubes){
    const dark=state===1||state===2&&bank;
    mesh.setColorAt(index,dark?darkTube:color);mesh.instanceColor.needsUpdate=true;
  }
}
const darkTube=new T.Color(0x455160);
function bake(){
  for(const {shape,mat,items} of batches.values()){
    const mesh=new T.InstancedMesh(shape,mat,items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    if(mat===bright&&shape===cube)items.forEach(([m,color],index)=>{
      if(m.elements[13]>6.85&&color.getHex()===0xfff9da)
        tubes.push({mesh,index,color,bank:m.elements[12]<0});
    });
    if(shape===cube)items.forEach(([matrix],index)=>{
      const x=matrix.elements[12],y=matrix.elements[13],z=matrix.elements[14];
      if(x>=-7.62&&x<=-4.38&&z< -19.11&&z> -27.91&&y>=2.55&&y<5.95)
        bridgeParts.push([mesh,index,matrix]);
    });
    mesh.receiveShadow=mat===solid;scene.add(mesh);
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
  round(x,y+.711,z,.721,.045,.72,0x302c24);
  for(let i=0;i<14;i++){
    let a=i*2.4;
    const length=.81+.46*Math.sin(i*17)**2,tilt=.28+.71*(i%5)/4;
    const off=.49*length*Math.sin(tilt);
    orb(x+Math.cos(a)*off,y+.72+.46*length*Math.cos(tilt),z+Math.sin(a)*off,
      .053,length,.18+.053*(i%3),[0x25513b,0x78995d,0x3d7d53,0x90ad58][i%4],0,-a,-tilt);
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
    orb(u,y+.535,z,.76,.088,.73,0x233c50);
    orb(u,y+.879,z-.295,.748,.771,.106,0x286072,-.14);
    box(u+.4,y+.67,z,.055,.07,.62,steel);
    orb(u+.4,y+.716,z,.088,.052,.568,0x303d42);
    if(i%2===0)box(u,y+.2,z,.1,.4,.55,steel);
    if(i===n-1&&z===13){
      box(u,y+.74,z,.52,.35,.446,0xb5623e);
      for(const q of [-1,1])box(u+q*.17,y+.74,z,.053,.37,.47,0x452f27);
      box(u,y+.951,z,.195,.075,.065,navy);
    }
  }
}
function windowWall(x,y,z,w,h,angle=0){
  const glass=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0x73c9ef,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}));
  glass.position.set(x,y,z);glass.rotation.y=angle;scene.add(glass);if(z===-23.6)bridgePanes.push(glass);
}
function board(){
  const g=paper(1024,550);
  g.fillStyle='#0e2331';g.fillRect(0,0,1024,550);g.fillStyle='#eeb02e';g.fillRect(0,0,1024,100);
  g.fillStyle='#0e2331';g.font='900 59px Arial';g.fillText('↗  ABFLÜGE    /    DEPARTURES',28,72);
  const entries=['06:45   CT 091   ZÜRICH         A2','06:47   ME 430   WIEN           C4','06:53   TD 771   LISSABON       A8','06:58   TED 141  MALLORCA       B7','07:10   GT 220   MARTIN CITY    C1','07:15   PA 009   LONDON         B4'];
  entries.forEach((text,i)=>{g.fillStyle=i===3?'#006e6a':i%2?'#1b3547':'#122c40';g.fillRect(0,112+i*71,1024,68);
    g.font='bold 45px monospace';g.fillStyle=i===3?'#ffdf73':'#ffffff';g.fillText(text,28,163+i*71,966);});
  const screen=picture(g,7,2.65,4.72,5.6,3);
  // The departures board only uploads a new texture when the gate blinks.
  let last=-1;
  return (seconds,index)=>{
    const n=(calm?0:Math.floor(seconds)%2)+(index>=2?2:0)+(index>=5?2:0);
    if(n!==last){
      g.fillStyle=index>=2?'#b32825':'#006e6a';g.fillRect(0,325,1024,68);
      g.fillStyle='#ffdf73';g.font='bold 45px monospace';
      g.fillText('06:58   TED 141  MALLORCA       '+(index>=5?'GO':index>=2?'! B7':'--'),28,376,965);
    }
    if(n===last)return;
    last=n;g.fillStyle=n%2?'#ffe577':'#006e6a';g.fillRect(5,325,10,68);
    screen.material.map.needsUpdate=true;
  };
}
// Two connected floors. The sloped walkway and the player use the same height function.
const rise=2.7,grade=rise/9,angle=Math.atan(grade);
function floorAt(z){return clamp((4-z)*grade,0,rise);}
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
  for(const [a,b] of x>0?[[-5,20]]:[[-19,-12.3],[-8.5,20]]){
    windowWall(x,4.35,(a+b)/2,b-a,8.7,pi/2);
    for(const y of [1,4.5,7])box(x,y,(a+b)/2,.17,.14,b-a,steel);
    for(let z=a;z<b;z+=3)box(x,4.4,z,.22,8.8,.18,steel);
  }
  for(const z of [14,5,-7,-16]){
    round(.82*x,4.3,z,.85,8.6,.85,cream);round(.82*x,4.5,z,.88,.4,.88,teal);
    blocks.push({x:.82*x,z,w:.42,d:.42});
  }
}
box(0,4.35,20.1,32,8.7,.2,teal);
sign('←   ANKUNFT    /    ARRIVALS',0,3,19.97,7,.83,'#102d46','#ffd16e',pi);
for(const x of [-9.15,9.15]){
  box(x,1,-.5,13.7,2,9,0x526170);
  box(x,2.38,-.48,13.7,.64,9,0xc7bca2);
  box(x,1.43,4.04,13.7,2.86,.13,navy);
  box(x,3.26,-5,13.7,.12,.14,steel);
  windowWall(x,3,-5,13.7,.6);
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
seats(9,0,10,6);seats(9,0,13,6);seats(9,0,16,6);
for(const [x,z] of [[-13,11.8],[-3,7],[11,6],[5,15],[-10,-8],[3,-15],[11,-16]])plant(x,floorAt(z),z);
// Gate level and glazed boarding bridge.
for(let z of [-9,-12,-15])seats(6,rise,z,6);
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
box(12.91,4.05,jetZ,.13,3.65,4.86,navy);
box(12.5,2.61,jetZ,2,.18,3.9,0x364958);
const flightDeck=buildFlightDeck({T,scene,box,round,lamp,sign,navy,cream,steel,teal,gold,rise,jetZ});
for(const z of [jetZ-1.22,jetZ+1.22]){
  box(12.77,4.35,z,.12,1.28,1.25,0x88c7dd);
  box(12.55,3.48,z,.62,.44,1.2,steel);
}
sign('TED 141',12.79,4.46,jetZ,1.15,.42,'#09283b','#ffc547',-pi/2);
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
  orb(Math.cos(a)*73,-2,Math.sin(a)*73-8,39,7+(i*73)%8,38,0x788c9d);
  orb(60*Math.cos(a),18+(i%6)*3,60*Math.sin(a),24,2.2,13,0xf2f6fa);
}
sign('03   /   RUF',-3.3,4.44,jetZ-.99,1.2,.36,'#ffc037','#14253a',.68);
box(-3.3,4,jetZ-.95,.27,.23,.13,0xffc037,0,0,0,false);
const facilities={T,scene,box,round,orb,block,sign,picture,paper,shadow,lamp,plant,windowWall,steel,cream,navy,teal,gold,rise,jetZ};
const production=boardingProduction(facilities,camera,calm);
const life=boardingLife(facilities,calm);
const sequence=airportSequence(facilities,calm);
const operation=boardingOperation;
const towerSet=boardingRoom({...facilities,calm},true),hallSet=boardingRoom({...facilities,calm},false);
const airside=boardingAirside(facilities,calm);
const convoy=boardingConvoy(facilities);
const setpieces=boardingSetpieces(facilities,calm);
const terminalFX=boardingEffects(facilities,calm);
const staffWing=buildStaffWing(facilities);
const setDressing=airportDetails(facilities,calm);
const lobby=buildLobby(facilities),apron=buildApron(facilities),shops=buildConcourse(facilities);
bake();
let quality=mobile?1:2;
const light=lightTerminal({T,scene,renderer,camera,sun,calm,mobile,rise,jetZ,paper});

// Actors and mission state belong to this campaign.
const portrait=new Image();portrait.src='../assets/cast/diana.webp';
const character=createTerminalCast(T,scene,portrait);
const allyImage=new Image();allyImage.src='../assets/cast/lara.webp';
const ally=createTerminalCast(T,scene,allyImage)('security',0,true);
const allyName=sign('LARA   /   ECHO 2',0,0,0,1.45,.226,'#182d28','#c3edb2');
const allyShade=shadow(0,0,0,.97,.78);
function teamReaction(s,t){
  const since=t-Math.max(s.alarm||-20,s.blackAt||-20,s.jamAt||-20,s.commandAt||-20,s.turbulence||-20);
  if(calm||since<0||since>2.4)return {flinch:0,recover:0};
  return {flinch:Math.sin(Math.min(1,since/.63)*pi),recover:Math.sin(clamp((since-.35)/2,0,1)*pi)};
}
function team(t){
  const p=player;
  let x,z,speed=0,face=0;
  const s=story;
  if(mode==='play'&&!s.sector&&stage<2){
    x=2.68;z=13.25;face=-.53;
  }else if(mode==='play'&&stage===2&&!s.evacuated){
    x=3.29-s.escort*.91;z=6.05;face=-Math.PI/2;speed=.57;
  }else if(mode==='play'&&stage===4&&!s.sector&&s.gate){
    const k=calm?1:clamp(s.hold/3.8,0,1);
    x=-9.43+1.6*k;z=-16.24-1.35*k;face=k<1?2.27:2.62;speed=k<1?.73:0;
  }else if(mode==='play'&&stage===4&&!s.sector&&s.pass&&!s.towerDone){
    const approach=s.atReader?(calm?1:clamp((t-s.atReader)/.83,0,1)):0;
    x=-14.67-.42*approach;z=-9.17-1.03*approach;face=-2.47;
    speed=approach>0&&approach<1?.51:0;
  }else if(mode==='play'&&s.sector==='tower'){
    const k=calm?1:clamp((t-s.entered-2.3)/1.72,0,1);
    x=1.08+k*1.31;z=-297.91-k*2.62;speed=k>0&&k<1?.74:0;
    face=s.beat===1?-1.45:2.94;
  }else if(mode==='play'&&s.sector==='hall'&&s.beat>=3){
    const k=s.beat===4&&!calm?clamp((t-s.opened)/1.37,0,1):s.beat===4?1:0;
    x=5.87;z=-615.8-2*k;face=k>0?2.96:-.63;speed=k>0&&k<1?.74:0;
  }else if(mode==='play'&&s.sector==='apron'){
    const k=calm?1:clamp((t-s.entered)/3.15,0,1);
    x=-11.36;z=13-k*9;face=k<1?Math.PI:.92;speed=k<1?1:0;
  }
  const distance=x===undefined?Infinity:Math.hypot(p.x-x,p.z-z);
  ally.visible=allyShade.visible=distance<23&&distance>1.15;
  allyName.visible=ally.visible&&distance<10&&distance>2.45;
  if(!ally.visible)return;
  const y=floorAt(z);
  ally.position.set(x,y+1.02,z);allyShade.position.set(x,y+.039,z);
  const lookAtTed=(t<tedTalking||t<s.laraUntil)&&general.visible&&
    Math.hypot(general.position.x-x,general.position.z-z)<7.3;
  const reader=!s.sector&&s.pass&&!s.towerDone&&s.atReader&&!s.doorGreen;
  if(!speed&&!reader&&!s.gate){
    if(lookAtTed)face=Math.atan2(general.position.x-x,general.position.z-z);
    else if(t<s.laraUntil||t-lastProgress>6)face=Math.atan2(p.x-x,p.z-z);
  }
  const age=t-(ally.userData.lastSeen??-20);
  ally.userData.lastSeen=t;
  const delta=face-ally.rotation.y;
  ally.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(calm||age<0||age>.3?1:1-Math.exp(-age*9));
  allyName.position.set(x,y+2.14,z);allyName.rotation.y=Math.atan2(p.x-x,p.z-z);
  const reach=s.gate?clamp((s.hold-2.85)/1.31,0,1):
    s.sector==='tower'?Number(s.beat===1):s.sector==='hall'?Number(s.beat===4):
    reader?clamp((t-s.atReader-.44)*3,0,1):s.doorGreen?clamp(1-(t-s.doorGreen)*2.54,0,1):0;
  const reaction=teamReaction(s,t);
  ally.pose({time:t,move:speed,calm,talking:t<s.laraUntil,reach,listen:lookAtTed&&t<tedTalking,flinchTeam:reaction.flinch,recover:reaction.recover});
}
// Role, position, walk radius, activation stages, hit points and animation tempo.
const roleGear={customs:6,vip:4,mechanic:5,rescue:4,attendant:6,pilot:3,security:6,police:4,ground:5,crew:6,elite:5,heavy:4,captain:3,undercover:4,commander:5};
const foes=[
  ['security',-7,6,1.6,2,2,2,1.03],
  ['police',-10.4,7.1,1.4,2,2,3,1.2,'evac'],
  ['ground',-1.16,10.65,.75,2,2,2,1.62,'evac'],
  ['ground',8.4,7.8,2.4,2,2,2,1.57],
  ['police',6,-7,2.3,3,4,3,1.18],
  ['crew',-6.3,-10.4,2.3,3,4,2,1.4],
  ['heavy',-9.7,-16.7,1.4,4,4,4,.72],
  ['undercover',16.9,-7.3,1.1,4,4,2,1.18],
  ['ground',19,-14.2,.93,4,4,3,1.3],
  ['police',-4.3,-12.2,1.78,4,4,3,1.6,'gate',0],
  ['elite',-8.6,-9.2,1.7,4,4,3,1.44,'gate',.35],
  ['crew',-.4,-14.6,1.48,4,4,3,1.22,'gate',.63],
  ['crew',.9,jetZ,.16,6,6,3,1.6,'cabin'],
  ['elite',-6,-25,.68,5,5,3,1.68],
  ['captain',8,jetZ,.44,6,6,8,1.65],
  ['crew',2.72,-300.3,.68,4,4,2,.98,'tower'],
  ['ground',-5.24,-600.8,.42,4,4,2,1.22,'hall'],
  ['elite',4.9,-594.6,.75,4,4,3,1.12,'hall'],
  ['security',5.49,-614.6,.45,4,4,2,1.06,'hall'],
  ['heavy',-8.8,-896.8,.84,4,4,4,.88,'apron'],
  ['police',5.4,-894.3,1.1,4,4,2,1.1,'apron'],
  ['commander',-3.72,-915.53,1.6,4,4,5,1.03,'apron'],
  ...boardingAction.extras
].map(([role,x,z,range,stage,end,maxHp,tempo,event,offset=0,cue])=>({
  cue,arrived:0,
  sector:Object.hasOwn(operation.base,event)?event:null,role,x,z,originZ:z,range,stage,end,maxHp,tempo,event,offset,start:x,mesh:character(role,roleGear[role]),
  shade:shadow(x,floorAt(z),z,1.6,.93),captain:role==='captain',goal:new T.Vector3()
}));
const captain=foes.find(f=>f.captain),commander=foes.find(f=>f.role==='commander');
const airportAI=createAirportAI({foes,walkable,sight});
const passingDiana=character('captain',3,true);
function cameo(){
  const shop=story.route==='shop'||story.route==='cafe';
    const speaking=clock<dianaTalk;
  if(stage===7&&story.concession&&clock-story.concession<4.65){
    const dt=clock-story.concession;
    const side=calm?1:clamp((dt-1.74)/1.4,0,1);
    passingDiana.position.set(9.82+side*.56,rise+1.02,jetZ+.04-side*.85);
    passingDiana.rotation.y=-pi/2+side*.61;
    passingDiana.visible=player.x<9.39;
    passingDiana.pose({time:clock,calm,talking:speaking,move:side>0&&side<1?.76:0,reach:calm?.5:Math.sin(Math.min(1,dt/3.1)*pi)});
    return;
  }
  if(stage===2&&!story.evacuated&&clock-story.alarm<3.4){
    const t=calm?0:clock-story.alarm;
    passingDiana.visible=true;
    passingDiana.position.set(2.65-t*.81,1.02,6.08-t*.35);
    passingDiana.rotation.y=Math.atan2(player.x-passingDiana.position.x,player.z-passingDiana.position.z);
    passingDiana.pose({time:clock,move:calm?0:.86,calm,talking:speaking});return;
  }
  const show=stage===4&&!!story.route&&(!story.pass||speaking)&&player.z<-6.3;
  passingDiana.visible=show;
  if(!show)return;
  const t=calm?0:clock*.94;
  passingDiana.position.set((shop?20.4:-10.7)+Math.sin(t)*2.19,rise+1.02,-18.21);
  passingDiana.rotation.y=speaking?Math.atan2(player.x-passingDiana.position.x,player.z+18.21):Math.atan2(Math.cos(t)*2.1,1);
  passingDiana.pose({time:clock,move:calm?0:Math.abs(Math.cos(t)),calm,talking:speaking});
}
const caseMesh=new T.Group();scene.add(caseMesh);
function casePart(x,y,w,h,c){
  const m=new T.Mesh(new T.BoxGeometry(w,h,.5),new T.MeshLambertMaterial({color:c}));
  m.position.set(x,y,0);caseMesh.add(m);return m;
}
casePart(0,.45,1.2,.8,gold);casePart(0,.94,.41,.16,navy);
for(const x of [-.4,.4])casePart(x,.46,.09,.83,navy).scale.z=1.035;
casePart(0,.58,.29,.23,navy).scale.z=1.05;
casePart(0,.59,.19,.092,cream).scale.z=1.07;
caseMesh.position.set(11.51,rise,jetZ);
const bagView=caseMesh.clone();camera.add(bagView);bagView.visible=false;
bagView.traverse(m=>{
  if(!m.isMesh)return;
  m.material=m.material.clone();m.material.depthTest=false;m.material.depthWrite=false;m.renderOrder=920;
});
function carryCase(){
  bagView.visible=stage===8&&mode==='play';
  if(!bagView.visible)return;
  const t=Math.min(1,(clock-returnStart)*3.4),k=Math.tan(camera.fov*pi/360)*.51;
  const swing=calm?0:Math.sin(player.stride)*player.moving;
  bagView.scale.setScalar(k*.57*Math.min(1,camera.aspect*1.65));
  bagView.position.set(k*(Math.min(.62,camera.aspect*.45)+swing*.022),k*(-1.18-(1-t)*.65+Math.abs(swing)*.035),-.51);
  bagView.rotation.set(.18,-.41,.07+swing*.055);
}
const general=createGeneralTed({T,scene,shadow,paper,calm});
let search=false,action=0,gateTime=0,tedTalking=0,dianaTalk=0,returnStart=0,searchStart=0;
const baggage=['Gelben Koffer an Band 01 prüfen',0,0,2.33];

// Story state is copied at each checkpoint. No other game reads these values.
const environment=airportEvents(facilities,calm);
const scenery=createBoardingScene(facilities,calm);
const finds=scenery.finds;
bake();
const ambient=scene.children.find(o=>o.isHemisphereLight);
let tedReset=true,story,stampEnd=0,beat=-1,beatTime=0;
function newStory(){
  return {pop:2,star:2,towerDone:false,sorted:false,towerBonus:false,sortBonus:false,alarm:0,escort:0,evacuated:false,route:'',pass:false,hold:0,gate:false,boarding:0,turbulence:0,
    radio:0,deskDelay:0,assist:0,intercept:false,found:0,rescued:false,curtain:0,dialogue:0,practice:false,level:settings.difficulty};
}
const escortTask=['Begleite Ted und die Reisenden zum Ausgang',4,7.18,6.8];
const routeTasks={
  westExit:['Die Ladenzeile verlassen',15.24,-16.74,1.07],
  westHall:['In die Abflughalle zurückkehren',10.2,-10.48,1.45],
  staff:['Zum Personalbereich hinter der Lounge',-16.92,-10.42,1.12],
  lift:['Mit Ted zum Tower-Lift',-27.22,-10.42,1.22],
  depot:['Gepäckband 02 in der Sortierung',-21.24,-15.67,1.26],
  hallway:['Zurück durch die Personaltür',-14.94,-10.42,1.16],
  bridge:['Durch die Tür an Gate B7',-6,-19.26,1.02],
  lounge:['Hol den Ersatzpass in der Lounge',-11,-15.6,1.68],
  shop:['Diana durch den Duty-free verfolgen',20.65,-7.45,1.68],
  cafe:['Zugangskarte am Tresen sichern',23.7,-16.7,1.92],
  desk:['Mit Ted zur Ladenzeile',1.1,-6.65,1.5],
  curtain:['Öffne den Vorhang zur Business Class',1.63,jetZ,1.24],
  final:['Folge Diana ins Cockpit',10.51,jetZ,0],
  cabin:['Turbulenzen! Zum gelben Rufknopf',-3.3,jetZ,1.1],
  breaker:['Band 02 am gelben Schalter neu starten',-26.2,-8.18,1.22],
  latch:['Links am Gate die Brücke entriegeln',-9.82,-17.75,1.36],
  call:['Rechts den letzten Aufruf auslösen',-2.43,-17.75,1.36],
  gate:['Bei Ted bleiben, bis die Brücke andockt',-6,-17.8,1.8]
};
function currentTask(){
  if(story.sector){
    const goal=operation.task(story);
    if(story.sector==='apron'&&story.beat===3&&commander.hp>0)goal[0]='Kommandantin Diana an der Treppe stoppen';
    return goal;
  }
  if(search)return baggage;
  if(stage===2&&!story.evacuated){
    escortTask[1]=4.05-story.escort*.925;
    return escortTask;
  }
  if(stage===4){
    if(!story.route)return routeTasks.desk;
    if(story.pass&&!story.towerDone&&player.x>15.6&&player.z< -12)return routeTasks.westExit;
    if(story.pass&&!story.towerDone&&player.x>14.3&&player.z< -12)return ['Zwischen den Sitzreihen nach Süden',15,-10.42,1.2];
    if(story.pass&&!story.towerDone&&player.x>12)return routeTasks.westHall;
    if(!story.pass&&story.route==='shop'&&player.x<14.55)return ['Nach rechts in die Ladenzeile',15.08,-6.17,1.38];
    if(!story.pass&&story.route==='cafe'&&player.z> -14.45)return ['Links an den Geschäften vorbei',19.61,-16.62,1.2];
    if(!story.pass)return routeTasks[story.route];
    if(!story.towerDone)return player.x> -16.46?routeTasks.staff:routeTasks.lift;
    if(story.beltJam)return routeTasks.breaker;
    if(!story.sorted)return player.x> -16.46?routeTasks.staff:routeTasks.depot;
    if(player.x< -15.66)return routeTasks.hallway;
    if(story.gate)return routeTasks.gate;
  }
  if(stage===5&&player.z>-18.94)return routeTasks.bridge;
  if(stage===6&&story.boarding<2)return routeTasks.curtain;
  if(stage===6&&story.turbulence&&!story.intercept)return routeTasks.cabin;
  if(stage===6&&story.lastCall)return routeTasks.final;
  return tasks[stage];
}
function stamp(text,seconds=2.4){
  $('stamp').textContent=text;$('stamp').hidden=false;stampEnd=clock+seconds;
}
function effect(){
  const alarm=stage>=2,plane=stage>=6;
  $('fx').classList.toggle('alert',alarm&&stage!==8);
  const tint=plane?(story.lastCall?'sunrise':'cabin'):player.x< -16?'service':stage===5?'rain':'terminal';
  if($('fx').dataset.zone!==tint)$('fx').dataset.zone=tint;
  const outage=stage===2&&!calm&&!story.evacuated?Math.max(0,1-Math.abs(clock-story.alarm-1.18)*2.85):0;
  const flicker=-outage*1.26;
  const age=clock-story.alarm;
  tubePower(stage!==2||calm||age<.93||age>2.86?0:age<1.57?1:2);
  scene.fog.density=plane?.017:stage===2?.022:stage===4?.018:.014;
  scene.fog.color.setHex(plane?0x857570:alarm?0xa5a5a1:0xd3c6bc);
  $('fx').style.setProperty('--blackout',String(outage*.78));
  ambient.intensity=(plane?1.36:alarm?1.58:1.98)+flicker;
  sun.intensity=(plane?1.12:alarm?1.64:2.19)-outage;
  production.update(clock,stage,story,player,quality);
  setDressing(clock,stage,story,player,quality===0);cameo();
  scenery.update(clock,stage,story,player,quality);
  environment({story,time:clock,p:player,stage,alarm:story.alarm,escort:story.escort,gate:story.gate,
    opening:stage===6?story.curtain:story.hold/holdLength(),boarding:story.boarding,
    interlude:story.turbulence?clock-story.turbulence:0,low:quality===0});
}
function score(){
  mix?.scene(story.sector?(story.sector==='tower'?(story.beat===1?'power':'tower'):story.sector==='hall'?'sorting':'bridge'):stage===8?'home':stage>=6?story.lastCall?'runway':'cabin':stage===5?'bridge':
    stage===4?player.x< -16?'service':'gate':stage>=2?'alarm':'checkin');
  if(clock<beatTime)return;
  const intensity=stage<2?0:stage===8?1:stage===6||stage===4&&story.gate?3:2;
  beat=(beat+1)%32;
  beatTime=clock+[.44,.365,.29,.225][intensity];
  mix?.bar(beat,intensity,stage);
}
function approach(dt,near,duration){
  action=clamp(action+(near?dt/duration:-dt*1.6),0,1);
  if(action<1)return false;
  action=0;chime();return true;
}
function discover(){
  for(const [i,item] of finds.entries()){
    if(story.found&(1<<i)||Math.hypot(player.x-item.x,player.z-item.z)>1.22)continue;
    story.found|=1<<i;book.flag(i);chime();stride.grab();
    stamp('GEHEIMAKTE   /   '+countFinds(story.found)+' VON 6');
  }
  if(stage===2&&!story.evacuated&&!story.rescued&&Math.hypot(player.x+5.35,player.z-10.73)<1.9){
    story.rescued=true;stride.grab('lift');chime();stamp('KATZE GEBORGEN');
    player.hp=Math.min(125,player.hp+25);line('kitten');
  }
}
function countFinds(mask){let n=0;for(let v=mask&63;v;v&=v-1)n++;return n;}
function holdLength(){return (story.route==='cafe'?10:13)-(story.sortBonus?3:0);}
let wipe;
function transit(text){
  if(calm||story.race)return;
  const el=$('transferShot');
  el.firstElementChild.textContent=text;el.hidden=false;
  wipe?.cancel();wipe=el.animate([{opacity:.94},{opacity:.72,offset:.27},{opacity:0}],{duration:760,easing:'ease-out'});
  wipe.onfinish=()=>{el.hidden=true;};
}
function order(key){
  const [who,text,,duration]=operationRadio[key];
  message(who+' · '+text,duration+.18);
}
function enterSet(name){
  const [x,z,yaw]=name?operation.start[name]:[-6,-15.1,0];
  story.sector=name;story.beat=0;story.entered=story.opened=clock;
  if(name==='tower'||name==='apron')story.pop=story.star=2;
  if(name==='tower')order('lift');
  if(name==='hall'){
    story.towerDone=true;story.towerBonus=clock-story.towerStart<=60;
    if(book.unlock(2,3))selector.refresh();
    order('belt');
  }
  if(name==='apron'){story.sortBonus=clock-story.hallStart<=60;order('outside');}
  if(!name){
    story.sorted=true;story.gate=true;story.called=story.unlatched=true;
    story.hold=0;gateTime=clock;order('go');
  }
  if(name==='tower')story.towerStart=clock;
  if(name==='hall')story.hallStart=clock;
  Object.assign(player,{x,z:z+(operation.base[name]||0),yaw,pitch:0,vx:0,vz:0,lean:0,moving:0,sprint:0});
  clearEffects();drops.reset();stride.reset();gait.reset();presence.reset();focus(false);
  action=aimMix=0;tedReset=true;airportAI.reset();
  for(const f of foes)f.mesh.visible=f.shade.visible=false;
  const where={tower:'09   /   TOWER',hall:'02   /   FRACHTHALLE',apron:'04   /   VORFELD'};
  transit(where[name]||'B7   /   LETZTER AUFRUF');
  pointCamera();updateObjective();chapterCue();saveProgress(true);
}
function operationTick(dt,near){
  const k=story.sector,task=currentTask();
  if(k==='tower'&&story.beat===0&&!calm&&clock-story.entered<2.44)return;
  if(k==='apron'&&story.beat===3&&commander.hp>0){
    if(near&&clock>stampEnd)stamp('KOMMANDANTIN DIANA   /   VORFELD SICHERN');
    return;
  }
  if(task[4]? !approach(dt,near,task[4]):!near)return;
  if(task[4])stride.grab();
  if(story.beat+1===operation.beats[k].length){
    enterSet(k==='tower'?'hall':k==='hall'?'apron':null);return;
  }
  story.beat++;story.opened=clock;
  if(k==='tower'&&story.beat===1)story.blackAt=clock;
  if(k==='hall'&&story.beat===2)story.jamAt=clock;
  if(k==='hall'&&story.beat===4)story.restartAt=clock;
  if(k==='apron'&&story.beat===2)story.chiefAt=clock;
  if(k==='apron'&&story.beat===3){
    story.commandAt=clock;
    stamp('KOMMANDANTIN DIANA   /   B7',2.5);
    sound(94,35,.68,.083);
  }
  if(task[5]==='ramp'){
    crewCall('chief');story.said_chief=clock;
    commander.spoken=true;commander.voiceUntil=noticeUntil;
  }else if(task[5])order(task[5]);
  if(k==='tower'&&story.beat===1){mix?.thunder();presence.impact(.7);sound(329,51,.55);}
  if(k==='hall'&&story.beat===4)crewCall('jam');
  if(k==='hall'&&story.beat===2)sound(150,40,.55);
  if(k==='apron'&&story.beat===2){mix?.thunder();presence.impact(.58);}
  updateObjective();
  if(k==='tower'&&story.beat===2||k==='hall'&&story.beat===2||k==='apron'&&story.beat===2)saveProgress();
}
function missionTick(dt,near){
  if(story.sector){operationTick(dt,near);return true;}
  discover();
  if(stage===2&&!story.evacuated){
    story.evacClock=clock;
    if(clock-story.alarm>2.75){
      for(const guest of boardingTravellers){
        if(story[guest.key]||Math.hypot(player.x-guest.x,player.z-guest.z)>1.66)continue;
        story[guest.key]=clock;stride.grab();chime();
        stamp(guest.name+' IST IN SICHERHEIT',2.8);
      }
      if(near)story.escort+=dt;
    }
    if(story.escort>=16){
      story.evacuated=true;story.evacuatedAt=clock;updateObjective();saveProgress();stamp('HALLE GERÄUMT   /   KONTROLLPUNKT');
      message('General Ted · Alle draussen. Nimm die Rolltreppe nach oben!',3);
    }
    return true;
  }
  if(stage===5){
    if($('objective').lastElementChild.textContent!==currentTask()[0])updateObjective();
    return player.z>-18.94;
  }
  if(stage===4){
    const task=currentTask();
    if($('objective').lastElementChild.textContent!==task[0])updateObjective();
    if(story.gate){
      story.hold=Math.min(holdLength(),story.hold+dt*1.6);
      if(near&&story.hold>=holdLength()){story.gate=false;advance();}
      return true;
    }
    if(!story.pass){
      if(!near||story.route&&task!==routeTasks[story.route])return true;
      if(!story.route){story.route='shop';order('shops');}
      else if(story.route==='shop'){story.route='cafe';story.shelfAt=clock;order('mole');}
      else if(approach(dt,near,.64)){
        story.pass=true;stride.grab('ticket');order('west');
        chapterCue();saveProgress();
      }
      updateObjective();return true;
    }
    if(story.sorted){
      if(task===routeTasks.hallway)return true;
      if(near){story.gate=true;story.hold=0;story.unlatched=story.called=true;gateTime=clock;order('go');saveProgress();updateObjective();}
      return true;
    }
    if(story.beltJam){
      if(approach(dt,near,.5)){story.beltJam=false;story.beltReady=true;updateObjective();}
      return true;
    }
    if(task===routeTasks.lift||task===routeTasks.depot){
      if(approach(dt,near,.38))enterSet(task===routeTasks.lift?'tower':'hall');
    }else action=0;
    return true;
  }
  if(stage===6&&story.boarding<2){
    if(story.boarding===0&&approach(dt,near,.72)){
      story.boarding=1;clearEffects();message('Kapitänin Diana · Mein Flug, meine Regeln. Gib mir den Koffer, Ted!',3);
    }
    if(story.boarding===1){
      story.curtain=calm?1:Math.min(1,story.curtain+dt*1.2);
      if(story.curtain===1){
        story.boarding=2;story.dialogue=clock;updateObjective();saveProgress();
      }
    }
    return true;
  }
  if(stage===6&&story.turbulence&&!story.intercept){
    if(near){
      story.intercept=true;player.yaw=pi/2;player.pitch=0;chime();updateObjective();
      message('General Ted · Die Kabine ist wieder frei. Diana wartet ganz vorne!');
    }
    return true;
  }
  return false;
}
function assisted(){return boardingTravellers.reduce((n,guest)=>n+Number(!!story[guest.key]),0);}
function timeToDeparture(){
  if(!story.lastCall||stage<6)return Infinity;
  return Math.ceil([90,65,48][story.level]+assisted()*5-(clock-story.lastCall));
}
function campaignHUD(){
  $('raceTimer').hidden=!story.race;
  if(story.race){
    const left=Math.ceil(360-clock);
    $('raceTimer').classList.toggle('late',left<=30);
    label('raceTimer',left>0?'ZEITRENNEN   '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'ZEIT ABGELAUFEN');
  }
  $('stamp').hidden=clock>stampEnd||stampEnd===0;
  $('saved').hidden=clock>saveUntil||!saveUntil;
  label('place',story.sector?chapters[chapterFor(stage,story)].toUpperCase():player.x< -16?'PERSONAL':player.z<-28?'KABINE':player.z<-19?'BRÜCKE':player.z<-5.3?(player.x>15?'SHOPS':player.x<-8?'LOUNGE':'GATES B'):player.z<4.3?'AUFGANG':player.x<-5?'GEPÄCK':'HALLE B');
  const hold=stage===4&&story.gate,escort=stage===2&&!story.evacuated&&clock-story.alarm>2.75;
  const remaining=timeToDeparture();
  const timed=Number.isFinite(remaining);
  $('timer').hidden=!(hold||escort||timed);
  $('timer').classList.toggle('urgent',timed&&remaining<=15);
  if(timed)label('timer','ABHEBEN   /   '+Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'));
  if(escort){
    const far=Math.hypot(player.x-escortTask[1],player.z-escortTask[2])>=escortTask[3];
    label('timer',far?'ZURÜCK ZU TED':'EVAKUIERUNG   /   '+Math.floor(100*story.escort/16)+' %   ·   HILFE '+assisted()+'/2');
  }
  if(hold){
    label('timer',story.hold>=holdLength()?'B7   /   EINSTIEG FREI':'B7   /   BRÜCKE DOCKT AN');
  }
  const quiet=stage<2||stage===2&&clock-story.alarm<2.7&&!calm&&!story.evacuated;
  $('hud').classList.toggle('still',quiet);$('touch').classList.toggle('still',quiet);
  $('tedLink').hidden=!canTalk();
  $('extras').hidden=quiet||stage>=8||$('hud').classList.contains('cinematic');
  label('popCount',String(story.pop));label('starCount',String(story.star));
  if($('pop').disabled!==!story.pop)$('pop').disabled=!story.pop;
  if($('star').disabled!==!story.star)$('star').disabled=!story.star;
  label('reserve',(mobile?'⇄ ':'Q  ⇄ ')+slotName(1-player.weapon)+' · '+player.clips[1-player.weapon]);

}
function line(key){
  const [who,text,,duration]=boardingLines[key];
  message(who+' · '+text,duration+.18);
}
function crewCall(key){
  const [who,line,,duration]=boardingDeparture[key]||boardingTeam[key]||boardingCrew[key];
  if(who==='Lara')story.laraUntil=clock+duration;
  message(who+' · '+line,duration+.22);
}
// One optional exchange with Ted in each chapter. The check-in and the
// return journey have their own lines, even if the bag is already full.
function canTalk(){
  return mode==='play'&&!training&&general.visible&&!action&&!search&&stage!==7&&
    !(story.tedVisits&(1<<chapterFor(stage,story)))&&clock>=noticeUntil&&
    !$('hud').classList.contains('cinematic')&&Math.hypot(general.position.x-player.x,general.position.z-player.z)<5.6;
}
function callTed(){
  if(!canTalk())return;
  const chapter=chapterFor(stage,story);
  story.tedVisits=(story.tedVisits||0)|(1<<chapter);story.salute=clock;
  const supply=stage>=2&&stage<7&&(story.pop<2||story.star<2);
  if(supply){story.pop=story.star=2;stamp('TED   /   RESERVE AUFGEFÜLLT',1.5);}
  crewCall(supply?'tin94':['desk94','escort94','gate94','tower94','hall94','rain94','return94','return94'][chapter]);
  recall();$('tedLink').hidden=true;
}
$('tedLink').onclick=callTed;
function crewTalk(){
  if(clock<noticeUntil||action)return;
  const s=story,age=clock-s.entered;
  const optional=boardingExchange(s,stage,player,clock,clock-lastProgress);
  if(optional){crewCall(optional);return;}
  const once=key=>{
    const id='said_'+key;
    if(s[id])return false;
    s[id]=clock;crewCall(key);return true;
  };
  if((stage===2&&s.evacuated||stage===3)&&!s.route){
    if(!once('exit'))once('reply');
  }else if(stage===4&&!s.sector&&s.pass&&!s.towerDone&&player.x<1){
    if(!once('switch')&&player.x<-13)once('lift');
  }else if(s.sector==='tower'&&s.blackAt){
    if(!once('black'))once('light');
  }else if(s.sector==='apron'&&age<6)once('truck');
  else if(s.sector==='apron'&&s.beat>=3&&!commander.hp&&!s.rampClear){
    s.rampClear=true;order('ramp');
  }else if(stage===4&&s.gate&&s.hold>2)once('board');
  else if(stage===5&&player.z<-20)once('hurry');
  else if(stage===6&&s.turbulence&&!s.lastCall){
    if(!once('masks'))once('tin');
  }
}
function companionTalk(){
  if(stage===0&&story.briefing&&!search){
    if(story.skip&&!story.introduced){story.introduced=true;order('desk');return;}
    if(!story.skip&&!story.introduced){
      if(!story.contact&&clock>=4.56){story.contact=true;order('respond');}
      if(!story.deadline&&clock>=6.72){story.deadline=true;order('deadline');}
      if(clock>=8.64){story.introduced=true;order('arrive');}
      return;
    }
  }
  if(story.sector||clock<noticeUntil||action)return;
  if(stage===6&&story.boarding===2&&story.intercept&&!story.lastCall&&!story.replyCall&&clock-story.turbulence>4.4){
    story.replyCall=true;line('reply');return;
  }
  if(stage===0&&story.arrivalAt&&!story.welcomeCall&&clock-story.arrivalAt>5.8&&!search){
    story.welcomeCall=true;line('welcome');return;
  }
  if(stage===1&&!story.lunch&&clock-chapterTime>7.8){story.lunch=clock;line('lunch');}
  else if(stage===1&&story.lunch&&!story.answer){story.answer=true;line('answer');}
  else if(stage===4&&story.snackCue&&clock>story.snackCue){story.snackCue=0;line('bite');}
  else if(stage===4&&story.pass&&!story.towerDone){
    if(!story.doorCall&&player.x< -9&&player.x> -17){story.doorCall=true;line('pass');}
    else if(player.x< -18.3&&!story.liftCall){story.liftCall=true;line('lift');}
  }else if(stage===4&&story.towerDone&&!story.sorted&&!story.beltJam&&!story.beltReady){
    if(!story.quietCall&&player.x< -17){story.quietCall=true;line('quiet');}
    else if(story.quietCall&&!story.doses){story.doses=true;line('doses');}
  }else if(stage===6&&!story.boarding&&clock-chapterTime>4&&!story.cabinCall){
    story.cabinCall=true;line('cabin');
  }else if(stage===4&&!story.pass&&!story.route&&!story.waitCall&&clock-chapterTime>14){
    story.waitCall=true;line('wait');
  }
}
function narrative(dt){
  score();
  crewTalk();
  companionTalk();
  if(stage===4&&!story.sector&&story.pass&&!story.towerDone&&!story.atReader&&player.x< -8.6)story.atReader=clock;
  if(stage===4&&!story.sector&&story.route&&!story.pass&&!story.encounter&&clock>noticeUntil&&
    Math.hypot(player.x-(story.route==='lounge'?-10.7:20.4),player.z+18.21)<7.4){
    story.encounter=clock;
    message('Diana · Dachtest du wirklich, ich fliege ohne Proviant?',3.3);
  }
  if(stage===4&&!story.sector&&!story.pass&&story.encounter&&!story.replied&&clock>story.encounter+3.5&&clock>noticeUntil){
    story.replied=true;message('Martin · Diana! Das ist Teds Futter für die ganze Woche!',3.2);
  }
  if(stage===5&&!story.rolling&&player.z< -22&&clock>noticeUntil){
    story.rolling=true;line('rolling');
  }
  if(stage===0&&!story.arrivalCall&&introClock()>8.2&&clock>noticeUntil&&!search){
    story.arrivalCall=true;story.arrivalAt=clock;message('Durchsage · Letzter Aufruf für Flug TED 141 nach Mallorca, Gate B7.',4.5);
  }
  if(stage===2&&!calm&&!story.glassAt&&clock-story.alarm>1.64){
    story.glassAt=clock;sound(2550,440,.18,.028);sound(1680,327,.34,.018);
  }
  if(stage===4&&story.shelfAt&&!story.shelfHit&&clock-story.shelfAt>.8){
    story.shelfHit=true;sound(146,38,.28,.082);sound(670,130,.12,.018);
  }
  if(stage===4&&story.restartAt&&!story.cartBell&&clock-story.restartAt>.48){
    story.cartBell=true;sound(620,560,.21,.052);
  }
  if(stage===2&&!story.helpHint&&clock-story.alarm>6.3&&!story.evacuated){
    story.helpHint=true;stamp('ZWEI REISENDE BRAUCHEN HILFE',3.3);
  }
  if(stage===2&&!story.clearing&&story.escort>12&&clock>noticeUntil){
    story.clearing=true;line('evacuate');
  }
  if(stage===2&&!story.siren&&clock-story.alarm>1.42){
    story.siren=true;sound(390,742,.95,.066);
  }
  if(stage===2&&!story.bagImpact&&clock-story.alarm>=2.77){
    story.bagImpact=true;sound(126,39,.18,.065);sound(340,115,.07,.022);
  }
  if(stage===2&&!story.panelImpact&&clock-story.alarm>5.16){
    story.panelImpact=true;sound(194,46,.25,.06);sound(1030,240,.144,.023);
  }
  if(stage===2&&story.radio===0&&clock-story.alarm>4.96){
    story.radio=1;order('evac');
  }
  if(stage===2&&story.escort>4&&story.radio===1&&!story.rescued&&clock>noticeUntil){
    story.radio=4;message('General Ted · Hörst du das? Bei Schalter 03 sitzt noch eine Katze!',3.1);
  }
  if(stage===6&&story.dialogue&&!story.turbulence&&clock-story.dialogue>2.45){
    story.dialogue=0;message('General Ted · Du hast schon die Lachsportion für Donnerstag gefressen!',3.3);
  }
  if(stage===2&&story.escort>9&&(story.radio===1||story.radio===4)&&clock>noticeUntil){
    story.radio=3;message('General Ted · Noch eine Gruppe. Da vorne ist der Ausgang!',3);
  }
  if(stage===4&&story.gate&&story.called&&clock>noticeUntil&&story.radio!==2){
    story.radio=2;line('wait');
  }
  // Ted hands over a snack once during a difficult gate sequence.
  if(stage===4&&story.gate&&!story.assist&&player.hp>0&&player.hp<45&&Math.hypot(player.x+6,player.z+17.8)<6){
    story.assist=1;player.hp+=35;chime();message('General Ted · Meine letzte Ration! +35 HP');
  }
}

const tasks=[
  ['Frachtliste an Schalter 03 sichern',-6.15,10.73,1.75],
  ['Flug TED 141 auf der Tafel suchen',7,5.7,1.95],
  ['Über die Rolltreppe zu Gate B7',1.1,4.3,1.24],
  ['Oben aussteigen',1.1,-5.65,1.44],
  ['Ted an Gate B7 treffen',-6,-17.8,1.64],
  ['Durch die Brücke ins Flugzeug',-6,jetZ,.54],
  ['Kapitänin Diana stoppen',8,jetZ,0],
  ['Im Cockpit den Futterkoffer sichern',11.51,jetZ,1.29],
  ['Koffer zu General Ted bringen',-6.89,jetZ,1.97]
];
const chapters=['Die Reserve','Alarm im Terminal','Ladenzeile','Stromausfall','Frachthalle','Vorfeld','Letzter Aufruf','Dianas Finale'];
function chapterFor(n,s){
  if(n<2)return 0;
  if(n<4)return 1;
  if(n===4&&s.sector)return {tower:3,hall:4,apron:5}[s.sector];
  if(n===4)return !s.pass?2:!s.towerDone?3:!s.sorted?4:5;
  return n===5?6:7;
}
const calls=[
  'General Ted · Martin! Hol meinen Frachtliste an Schalter 03 sichern.',
  'General Ted · Bordpass gefunden! Schau auf der Tafel nach dem Gate.',
  'Kapitänin Diana · Flug TED 141 gehört jetzt mir. Das Nassfutter bleibt an Bord!',
  'General Ted · Nimm die Rolltreppe nach oben.',
  'General Ted · Diana hat meinen Pass gesperrt. Wir brauchen einen anderen Weg.',
  'General Ted · Die Brücke ist dran. Los, ins Flugzeug!',
  'General Ted · Rechts durch die Economy. Der Vorhang trennt uns von Diana.',
  'General Ted · Nimm den goldenen Futterkoffer vorne mit!',
  'General Ted · Hier hinten, Martin! Bring mir den Koffer.'
];
const speaker={commander:'Kommandantin Diana',undercover:'Diana',security:'Sicherheit',ground:'Bodencrew',crew:'Kabinencrew',heavy:'Gate B7',police:'Flughafenpolizei',elite:'Flugleitung',captain:'Diana'};
const quips={commander:'Der Flug ist ausgebucht!',undercover:'Die Lounge ist geschlossen.',security:'Ausweis und Pfotenabdruck, bitte!',ground:'Dieser Koffer ist zu schwer!',police:'Die Lounge ist gesperrt.',crew:'Noch jemand Katzenmilch?',heavy:'Hier geht es nur mit Bordkarte weiter.',elite:'Das Boarding ist beendet.',captain:'Nächster Halt: Mallorca!'};
let checkpoint=null,stats,regenDelay=0,chapterTime=0,bonus=false,secondAct=false,finishTime=0;
const ticket=sign('TED 141    /    03',-6.14,1.53,9.91,.98,.37,'#ffc039','#122937');
const bonusLabel=sign('+ 25   /   SNACK',24.76,4.5,-12,2.33,.5,'#135e48','#bff59c',-pi/2);
const cabinDoor=new T.Mesh(new T.BoxGeometry(3.14,2.96,.11),new T.MeshLambertMaterial({color:0x205266}));
cabinDoor.position.set(-6,4.18,-27.94);scene.add(cabinDoor);
let training=false,trainingRoom=null;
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
const residue=boardingResidue(T,scene,calm),smokeOrigin=new T.Vector3();
const splinters=[],spares=Array.from({length:48},()=>({p:new T.Vector3(),v:new T.Vector3(),life:0}));
function impact(point,material){
  if(calm)return;
  const tile=material==='tile',count=quality===0?2:tile?4:material==='metal'?8:6;
  for(let i=0;i<count&&spares.length;i++){
    const part=spares.pop();part.p.copy(point);part.life=tile?.12:.2;
    part.v.set(Math.random()*3-1.5,Math.random()*(tile?1.3:2.4),Math.random()*3-1.5);
    splinters.push(part);
  }
}
function updateSparks(dt){
  for(let i=splinters.length-1;i>=0;i--){
    const a=splinters[i];a.life-=dt;
    if(a.life<=0){spares.push(a);splinters.splice(i,1);continue;}
    a.v.y-=dt*9;a.p.addScaledVector(a.v,dt);
  }
  sparks.count=splinters.length;
  splinters.forEach((a,i)=>{
    temp.position.copy(a.p);temp.scale.set(.012,a.life*.5,.012);temp.rotation.set(a.v.x,a.v.y,a.v.z);
    temp.updateMatrix();sparks.setMatrixAt(i,temp.matrix);
  });
  if(sparks.count)sparks.instanceMatrix.needsUpdate=true;
}
const gear=window.boardingGear;
let displayedItem;
function slotName(i){
  const current=loadout[i],m=current.mods,other=loadout[1-i].mods;
  if(equipped[0]!==equipped[1])return current.name;
  if(m.optic!==other.optic)return current.name+' · '+({iron:'OFFEN',dot:'DOT',acog:'ACOG'})[m.optic];
  if(m.silenced!==other.silenced)return current.name+(m.silenced?' · LEISE':' · LAUT');
  if(m.extended!==other.extended)return current.name+(m.extended?' · XL':' · STD');
  if(m.laser!==other.laser)return current.name+(m.laser?' · LASER':' · BASIS');
  return current.name+' · '+({night:'NACHT',sand:'SAND',aurora:'AURORA',stock:'BASIS'})[m.skin||'stock'];
}
const equipped=[0,1],loadout=[gear[0],gear[1]];
function configured(id){return window.boardingKit.spec(id,book.getMods(id));}
function assignFinds(){
  if(!Number.isInteger(story.findSeed))story.findSeed=Math.floor(Math.random()*4294967296);
  foes.forEach((f,i)=>{
    f.mods=window.boardingKit.find(story.findSeed,i,f.role);
    f.mesh.userData.outfit(f.mods);
  });
}
function setLoadout(ids,variants){
  for(let i=0;i<2;i++){equipped[i]=ids[i];loadout[i]=variants?.[i]?window.boardingKit.spec(ids[i],variants[i]):configured(ids[i]);}
}
const view=createTerminalView(T,scene,camera,!mobile&&!calm);
const gait=boardingStride();
const presence=boardingPresence(),feel=presence.v;
const stride=boardingMovement({$,calm,T,camera,blocks,sound});
const resetPad=boardingLayout($);
const legs=boardingLegs(T,scene);
const axes={x:0,y:0};
const gamepad=boardingPad({$,state:()=>mode,step:(x,y,rx,ry)=>{
  axes.x=x;axes.y=y;
  if(mode==='play'&&(rx||ry)){
    const mult=(aim?settings.focusSpeed/100:1)*settings.sensitivity/100;
    player.yaw+=rx*2.64*mult;player.pitch=clamp(player.pitch-ry*2.1*mult,-1.43,1.08);
    story.skip=true;
  }
},aim:focus,duck:()=>stride.toggle(),jump:stride.jump,swap:()=>switchWeapon(),load:reload,
  extra:useExtra,inspect:inspectGear,talk:callTed,take:()=>drops.take(),trigger:v=>{firing=v;if(v)queued=true;},pause:()=>overlay('pause')});
$('jump').onpointerdown=e=>{if(mode==='play'){e.preventDefault();story.skip=true;stride.jump();}};
$('duck').onpointerdown=e=>{if(mode==='play'){e.preventDefault();story.skip=true;stride.toggle();}};
let context,foley,aimMix=0;
let muted=false,voice=true,mix=null,endingLine='';
const radio=cabinRadio(state=>{mix?.duck(state);foley?.duck(state);});
function say(line,who=''){
  if(voice&&!muted&&!document.hidden&&settings.dialogue>0)radio.say(context,line,settings.dialogue/100,who,Math.sin(player.yaw));
}
function endSpeech(){
  const quote=$('intro').textContent.split('„')[1]?.split('“')[0];
  if(quote&&quote!==endingLine){endingLine=quote;say(quote,$('intro').textContent.split(':')[0]);}
}
try{voice=localStorage.getItem('ted.boarding.funk')!=='off';}catch{}
let restoring=null,practice=false,saveUntil=0,ending='';
const book=createFlightBook({$,chapters,chapterFor,foes,onChange:remix,onStart:(saved,replay)=>{
  restoring=saved;practice=replay;mode='intro';play();
}});
const settings=book.prefs;resetPad();
createItinerary({$,chapters,current:()=>mode==='intro'?book.current():chapterFor(stage,story),
  replay:i=>book.repeat(i),available:i=>book.hasChapter(i)});
function remix(){
  if(muted||mode!=='play'||document.hidden)foley?.stop();
  mix?.mix(settings,muted,mode==='pause'||mode==='lost'||document.hidden);
}
function audioStart(){
  try{
    if(!context&&window.AudioContext){
      context=new AudioContext();mix=createBoardingSound(context);
      foley=boardingFoley(context,mix.fx);foley.warm(equipped,acousticSpace());
    }
    context?.resume().catch(()=>{});remix();
  }catch{}
}
function radioSwitch(){
  $('voice').textContent=voice?'Funk an':'Funk aus';
  $('voice').setAttribute('aria-pressed',String(voice));
  if(!voice)radio.cancel();
}
radioSwitch();
$('voice').onclick=()=>{
  voice=!voice;radioSwitch();
  try{localStorage.setItem('ted.boarding.funk',voice?'on':'off');}catch{}
};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)radio.cancel();
});
$('audio').onclick=()=>{
  muted=!muted;$('audio').textContent=muted?'Ton aus':'Ton an';
  $('audio').setAttribute('aria-pressed',!muted);if(muted)radio.cancel();remix();
};
const radar=createTerminalRadar($('map'),blocks);
const headings=['N','NO','O','SO','S','SW','W','NW'];
const starting=book.kit;
let preferred=book.preferred;
const reloadSounds=[[.24,'out'],[.65,'in'],[.83,'snap']];
let previews=[],previewFx,previewBus;
function stopDemo(){
  for(const id of previews)clearTimeout(id);
  previews=[];previewFx?.stop();
}
function previewSound(id,mods,action){
  stopDemo();
  if(muted||!settings.fxLevel||document.hidden)return;
  audioStart();
  if(!context)return;
  if(!previewFx){
    previewBus=context.createGain();previewBus.connect(context.destination);
    previewFx=boardingFoley(context,previewBus);
  }
  previewBus.gain.value=settings.fxLevel/100;
  const demo=previews;
  context.resume().then(()=>{
    if(demo!==previews||!$('gearDialog').open||document.hidden||muted)return;
    if(action==='shot'){previewFx.play(id,'terminal',0,0,mods.silenced);return;}
    previewFx.cue(id,'cloth');
    if(action==='inspect')return;
    const ms=gear[id].duration*(action==='empty'?1220:1000);
    for(const [at,key] of reloadSounds){
      if(key!=='snap'||action==='empty')demo.push(setTimeout(()=>previewFx.cue(id,key),ms*at));
    }
  }).catch(()=>{});
}
const selector=createGearSelector({book,onTrain:startTraining,slots:starting,preferred,unlocked:()=>book.unlocked,
  getMods:id=>book.getMods(id),saveMods:(id,mods)=>book.saveMods(id,mods),listen:previewSound,onSelect:slot=>{
  preferred=slot;book.setKit(starting,preferred);
}});
$('gearDialog').addEventListener('close',stopDemo);
$('gearDialog').addEventListener('click',e=>{if(e.target.closest('button:not([data-demo])'))stopDemo();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDemo();});
const drops=makeBoardingDrops({T,scene,calm,gear,floorAt,canReach:sight,choose:(id,mods,ammo)=>{
  if(mode!=='play'||stage<2||stage>=8||player.swap||equipped.some((n,j)=>n===id&&window.boardingKit.same(loadout[j].mods,mods)))return;
  stride.grab();
  const slot=player.weapon,old=equipped[slot],previous=loadout[slot].mods,left=player.ammo;
  equipped[slot]=id;loadout[slot]=window.boardingKit.spec(id,mods);
  player.ammo=player.clips[slot]=ammo??loadout[slot].capacity;
  player.next=slot;player.swap=.23;player.inspect=player.reload=player.cooldown=0;player.emptyReload=false;
  focus(false);queued=firing=false;
  const fresh=book.unlock(id);
  if(fresh)selector.refresh();
  chime();stamp(gear[id].name+(fresh?'   /   FREIGESCHALTET':'   /   AUSGERÜSTET'),1.5);
  return {old,clock,mods:previous,ammo:left};
}});
function label(id,value){
  const el=$(id);if(el.textContent!==value)el.textContent=value;
}
// A retriggerable, centre-open X stays legible over both scopes.
const feedback=boardingFeedback(T),spread=boardingSpread(),reticle=$('reticle');
const hitX=$('hitX'),hitClips=[];
let hitLength=0;
function confirmHit(final,head=false){
  hitX.classList.toggle('head',head);
  hit=hitLength=head?.31:final?.27:.21;
  hitX.classList.toggle('final',final);
  if(mobile&&settings.vibrate)navigator.vibrate?.(final?32:12);
  if(muted||context?.state!=='running')return;
  const index=head?2:Number(final);
  if(!hitClips[index])hitClips[index]=feedback.clip(context,head,final);
  const src=context.createBufferSource();src.buffer=hitClips[index];
  src.connect(mix?.pulse||context.destination);src.start();
}
function acousticSpace(){
  return story.sector||(stage>=6?'cabin':stage===5?'bridge':'terminal');
}
function burst(id,distance=0,pan=0,quiet=loadout[player.weapon].mods.silenced){
  if(muted||!foley||!settings.fxLevel)return;
  foley.play(id,acousticSpace(),distance,pan,quiet);
}
function sound(hz,end,length,volume=.04){
  if(muted||!context||context.state!=='running')return;
  const t=context.currentTime,o=context.createOscillator(),g=context.createGain();
  o.type='triangle';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+length);
  g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+length);
  o.connect(g);g.connect(mix?.fx||context.destination);o.start(t);o.stop(t+length);
}
function message(text,seconds=2.25){
  const [who,...parts]=text.split(' · ');
  const line=parts.join(' · ');
  if(who!=='Lara')story.laraUntil=0;
  $('notice').classList.toggle('ted',who==='General Ted');
  $('notice').classList.toggle('lara',who==='Lara');
  $('notice').classList.toggle('diana',who.includes('Diana'));
  tedTalking=who==='General Ted'?clock+seconds:0;dianaTalk=who.includes('Diana')?clock+seconds:0;
  $('notice').replaceChildren();
  if(line){
    const speaker=document.createElement('b');speaker.textContent=who+'  /  ';
    $('notice').append(speaker,document.createTextNode(line));
    say(line,who);
  }else $('notice').textContent=who;
  noticeUntil=clock+seconds;
}
function chime(){
  sound(630,630,.25,.045);
  if(!muted&&context?.state==='running'){
    const o=context.createOscillator(),g=context.createGain(),t=context.currentTime+.16;
    o.frequency.value=840;g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+.51);
    o.connect(g);g.connect(mix?.fx||context.destination);o.start(t);o.stop(t+.51);
  }
}
function chapterCue(){
  chapterTime=clock;
  const i=chapterFor(stage,story);
  $('ribbon').textContent='0'+(i+1)+'   /   '+chapters[i];
  $('ribbon').hidden=false;chime();
  if(!calm)$('ribbon').animate([{opacity:0,letterSpacing:'.42em'},{opacity:1,letterSpacing:'.13em'}],{duration:460});
}
function saveProgress(chapterStart=false){
  checkpoint={gear:equipped.slice(),fieldMods:loadout.map(item=>({...item.mods})),clock,stats:{...stats},stage,story:{...story},x:player.x,z:player.z,yaw:player.yaw,weapon:player.weapon,bonus,
    health:foes.map(f=>f.hp)};
  const startsStage=!story.sector&&!story.beltJam&&!(stage===4&&story.beltReady&&!story.sorted)&&!(stage===4&&story.towerPart&&!story.towerDone)&&[2,4,5,6].includes(stage)&&!(stage===2&&story.evacuated)&&
    !(stage===4&&story.route&&!story.pass)&&!(stage===4&&story.gate)&&!(stage===6&&story.boarding);
  const chapter=(startsStage||chapterStart)&&!(stage===4&&story.gate&&story.entered)?chapterFor(stage,story):0;
  const stored=book.checkpoint(checkpoint,chapter);
  label('saved',stored?'✓ KONTROLLPUNKT GESPEICHERT':'✓ KONTROLLPUNKT');
  saveUntil=clock+1.7;
}
function restoreProgress(resume=false){
  details94.reset();spread.reset();
  stride.reset();gait.reset();presence.reset();
  const c=checkpoint;setLoadout(c.gear||[0,1],c.fieldMods);drops.reset();tedReset=true;story={...c.story,deskDelay:0};assignFinds();
  for(const key of ['pop','star'])if(![0,1,2].includes(story[key]))story[key]=2;stampEnd=0;
  search=false;action=0;gateTime=clock-2;caseMesh.visible=true;
  clearEffects();clear();aimMix=0;hurt=hit=regenDelay=0;secondAct=false;bonus=c.bonus;stage=c.stage;
  Object.assign(player,{x:c.x,z:c.z,yaw:c.yaw,pitch:0,hp:100,ammo:loadout[c.weapon].capacity,weapon:c.weapon,next:c.weapon,
    clips:loadout.map(s=>s.capacity),cooldown:0,swap:0,reload:0,inspect:0,loadSpan:0,emptyReload:false,moving:0,sprint:0,stride:0,stepDistance:0,lean:0,vx:0,vz:0});
  foes.forEach((f,i)=>{
    f.arrived=0;f.reaction=-1;f.x=f.start;f.z=f.originZ;f.hp=c.health[i];f.wait=2;f.fall=f.hp?0:1;f.burst=f.shot=f.flash=0;f.alert=f.locked=false;
    f.mesh.visible=f.shade.visible=false;
  });
  airportAI.reset();
  if(!resume)stats.retries++;updateObjective();chapterCue();message('Kontrollpunkt · '+currentTask()[0]);
}
function reset(){
  details94.reset();spread.reset();
  tubePower(0);moveBridge(0);stride.reset();gait.reset();presence.reset();airportAI.reset();production.finale(-1);general.hide();
  drops.reset();setLoadout(starting);
  canvas.style.opacity='1';saveUntil=0;$('saved').hidden=true;$('timer').hidden=$('stamp').hidden=true;
  player={x:0,z:17,yaw:-.11,pitch:.04,hp:100,ammo:loadout[preferred].capacity,clips:loadout.map(item=>item.capacity),weapon:preferred,swap:0,next:preferred,reload:0,inspect:0,loadSpan:0,emptyReload:false,cooldown:0,moving:0,sprint:0,stride:0,stepDistance:0,lean:0,vx:0,vz:0};
  search=false;action=gateTime=tedTalking=dianaTalk=returnStart=0;
  tedReset=true;story=newStory();assignFinds();beat=-1;beatTime=stampEnd=0;checkpoint=null;bonus=secondAct=false;regenDelay=chapterTime=0;
  stats={shots:0,hits:0,retries:0};caseMesh.position.set(11.51,rise,jetZ);caseMesh.rotation.y=-1.38;caseMesh.visible=true;cabinDoor.visible=false;
  view.reset();bagView.visible=false;aimMix=0;stage=0;clock=0;hurt=hit=noticeUntil=0;
  for(const f of foes){
    f.hp=f.maxHp;f.mesh.visible=f.shade.visible=false;f.wait=1.4;f.flash=f.shot=f.fall=0;f.arrived=0;f.reaction=-1;f.x=f.start;f.z=f.originZ;
    f.locked=false;f.alert=false;f.burst=0;
  }
  clearEffects();
  $('impact').style.opacity=0;$('notice').textContent='';
  updateObjective();
}
let objectiveSince=0,recallUntil=0,lastProgress=0,bestDistance=Infinity;
function recall(){
  if(mode==='play')recallUntil=clock+5;
}
$('recall').onclick=recall;
function updateObjective(){
  objectiveSince=lastProgress=clock;bestDistance=Infinity;recallUntil=0;
  const carrying=stage===8;
  $('hud').classList.toggle('in-field',!!story.sector);
  $('hud').classList.toggle('carry',carrying);$('touch').classList.toggle('carry',carrying);
  $('action').hidden=true;
  $('objective').querySelector('b').textContent=story.sector?chapters[chapterFor(stage,story)].toUpperCase():'TED 141   /   '+(search?'GEPÄCKBAND':stage===2&&!story.evacuated?'EVAKUIERUNG':stage===4&&story.pass&&!story.sorted?(story.towerDone?'BAND 02':'TOWER'):['CHECK-IN','ABFLUG','AUFGANG','AUFGANG','GATE B7','BOARDING','KABINE','KABINE','ÜBERGABE'][stage]);
  $('objective').querySelector('span').textContent=currentTask()[0];
}
function advance(){
  action=0;
  if(stage===0){stride.grab('ticket');chime();}
  search=false;
  if(stage===4){
    clearEffects();gateTime=clock;
    sound(560,1120,.2,.058);
  }
  if(stage===7){
    stride.grab('lift');drops.reset();sound(315,132,.18,.07);returnStart=clock;caseMesh.visible=false;clearEffects();focus(false);
    player.inspect=player.reload=player.swap=player.cooldown=0;firing=queued=false;
  }
  if(stage===tasks.length-1){
    caseMesh.visible=false;bagView.visible=false;finishTime=performance.now();view.reset();chime();overlay('won');return;
  }
  stage++;
  if(stage===3)story.shutters=clock;
  if(stage===2){
    mix?.scene('alarm');
    player.yaw=-2.12;player.pitch=0;story.alarm=clock;stamp('TERMINAL B   /   ALARM',2.1);
    sound(98,46,.49,.071);
  }else if(stage===5){
    story.bridgeAt=clock;player.yaw=Math.atan2(-6-player.x,player.z+19.3);player.pitch=0;stamp('B7   /   BOARDING',2.4);
  }else if(stage===6){
    clearEffects();story.dockedAt=clock;player.yaw=pi/2;player.pitch=0;stamp('TED 141   /   ECONOMY');
    sound(76,32,1.54,.083);
  }else if(stage===7){
    story.concession=clock;captain.mesh.visible=captain.shade.visible=false;
    focus(false);clearEffects();firing=queued=false;
    stamp('COCKPIT   /   KOFFER FREIGEGEBEN',1.65);sound(490,205,.28,.07);
  }else if(stage===8){
    player.yaw=-pi/2;player.pitch=0;
  }
  updateObjective();
  const chapter=chapterFor(stage,story)!==chapterFor(stage-1,story);
  if(chapter){chapterCue();saveProgress();}else if(stage===1){saveProgress();stamp('FRACHTLISTE GESICHERT');}else sound(440,880,.22);
  if(stage===1)order('cargo');
  else if(stage===2)order('alarm');
  else if(stage===4)order('run');
  else if(stage===5)line('bridge');
  else if(stage===6)order('detach');
  else if(stage===7)crewCall('surrender94');
  else if(stage===8)crewCall('rescue94');
  else message(calls[stage],stage===4||stage===2?3.65:2.7);
}
function walkable(x,z,stepping=false){
  if(training)return Math.abs(x)<7.5&&z>(stepping?13.48:10.4)&&z<20.1;
  if(story?.sector){
    const k=story.sector;
    if(k==='tower'&&!calm&&story.beat===0&&clock-story.entered<2.34&&z<operation.base.tower+3.45)return false;
    return operation.open(k,x,z);
  }
  if(z>19.62||x< -28.18||x>27.6)return false;
  if(x< -15.58){
    if(!story.pass||stage!==4)return false;
    if(x> -16.52?(z< -11.93||z> -8.95):(z< -17.52||z> -6.44))return false;
  }
  if(x>15.6&&(z< -18.64||z> -5.35))return false;
  if(z<4.31&&z>-5.32&&(Math.abs(x)>1.86||Math.abs(x)<.31))return false;
  if((stage<2||stage===2&&!story.evacuated)&&z<4.31)return false;
  if(stage===6&&story.boarding<2&&z<-28.3&&x>2.4)return false;
  if(stage===6&&z<-28.3&&x>8.6&&!story.lastCall)return false;
  if(stage<5&&z< -18.57)return false;
  if(stage>=6&&z>-28.3&&z<-27.6)return false;
  if(z<-18.64){
    const bridge=Math.abs(x+6)<1.21&&z>=jetZ-.45;
    const cabin=Math.abs(z-jetZ)<.56&&x>=-11.5&&x<=12.08;
    if(!bridge&&!cabin)return false;
  }
  for(let i=0;i<blocks.length;i++){
    const b=blocks[i];
    if(stepping&&b.low)continue;
    if(Math.abs(x-b.x)<b.w+.29&&Math.abs(z-b.z)<b.d+.29)return false;
  }
  return true;
}
function sight(x,z,u,v){
  const n=Math.ceil(Math.hypot(u-x,v-z)*5);
  for(let i=1;i<n;i++)if(!walkable(x+(u-x)*i/n,z+(v-z)*i/n))return false;
  return true;
}
function pointCamera(){
  const p=player;
  const motion=calm?0:(1-aimMix)*settings.cameraMotion/100;
  const weight=stride.airborne?0:p.moving*motion;
  const bob=(Math.sin(p.stride*2)-.21*Math.sin(p.stride*4))*weight*(.016+.014*p.sprint);
  const sway=Math.sin(p.stride)*weight*(.013+.016*p.sprint);
  camera.position.set(p.x+sway*Math.cos(p.yaw),1.57+floorAt(p.z)+bob+stride.y-.127*stride.impact*motion+.025*feel.shock,p.z+sway*Math.sin(p.yaw));
  camera.rotation.set(p.pitch+motion*(gait.pitch-.031*stride.impact)+.019*feel.shock,-p.yaw,feel.roll+.026*feel.shock+motion*gait.roll+weight*(p.lean*.012+Math.sin(p.stride)*.003),'YXZ');camera.updateMatrixWorld();
}
function look(dx,dy){
  if(stage===0&&(dx||dy))story.skip=true;
  const k=(mobile?.0046:.00245)*(aim?settings.focusSpeed/100:1)*settings.sensitivity/100;
  player.yaw+=dx*k;player.pitch=clamp(player.pitch-dy*k,-1.43,1.08);
}
function move(dt){
  const p=player;
  if(stage===0&&(keys.size||stick.x||stick.y||axes.x||axes.y))story.skip=true;
  p.yaw+=((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*dt*2.12;
  const forward=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))-stick.y-axes.y;
  const side=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+stick.x+axes.x;
  const amount=Math.hypot(forward,side);
  const pace=stride.tick(dt,p);
  const sprint=!stride.low&&!aim&&forward>.6&&(keys.has('ShiftLeft')||stick.y<-.94||axes.y<-.94)&&!firing&&!p.reload;
  const startX=p.x,startZ=p.z;
  const speed=4.65-1.75*aimMix+2.25*p.sprint;
  const speedScale=pace*speed/Math.max(1,amount);
  p.lean+=(clamp(-side,-1,1)-p.lean)*Math.min(1,dt*10);
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  gait.steer(p,dt,(s*forward+c*side)*speedScale,(s*side-c*forward)*speedScale,sprint);
  let x=p.x+p.vx*dt,z=p.z+p.vz*dt;
  if(Math.abs(x)<.31&&((p.z>=4.31&&z<4.31)||(p.z<=-5.32&&z>-5.32)))x=x<0?-.34:.34;
  // Let the thumb drift a little while following the narrow cabin aisle.
  if(stage>=6&&Math.abs(p.z-jetZ)<=.56&&Math.abs(side*c+s*forward)>.55){
    p.z+=(jetZ-p.z)*Math.min(1,dt*7);
    z=p.z+(z-startZ)*.5;
  }
  if(walkable(x,p.z,true))p.x=x;else p.vx=0;
  if(walkable(p.x,z,true))p.z=z;else p.vz=0;
  if(!training)stride.footing(p.x,p.z,dt);
  const distance=Math.hypot(p.x-startX,p.z-startZ);
  stats.meters=(stats.meters||0)+distance;
  gait.track(p,dt,distance,sprint);
  presence.tick(dt,p,equipped[p.weapon],calm?0:settings.cameraMotion/100,aimMix,stride.impact);
  const cadence=1.55+p.sprint*.19;
  if(!stride.airborne)p.stepDistance+=distance;p.stride+=distance*pi/cadence;
  if(p.stepDistance>=cadence){
    p.stepDistance-=cadence;
    const soft=!story.sector&&p.z<-28,metal=story.sector?story.sector!=='apron':p.z<-19||p.z<4&&p.z>-5;
    mix?.step(soft?3:metal?1:p.z<0?2:0,Math.cos(p.stride)>0?1:-1,p.sprint);
    sound(soft?98:metal?220:149,soft?44:metal?87:59,.086,soft?.02:.029);
    if(metal)sound(520,180,.042,.009);
    if(stage===8)sound(610,320,.04,.009);
  }
  if(p.z<4.31&&p.z>-5.35&&walkable(p.x,p.z-dt*1.7))p.z-=dt*1.7;
  pointCamera();
}
function switchWeapon(index=1-player.weapon){
  const p=player;
  if(stage<2||stage===8||p.swap||p.weapon===index||arcade.pose(clock)>0)return;
  p.inspect=p.reload=0;p.emptyReload=false;p.next=index;p.swap=.46;p.clips[p.weapon]=p.ammo;
  p.cooldown=0;accent('cloth');
}
function accent(kind){
  if(!muted&&settings.fxLevel&&mode==='play')foley?.cue(equipped[player.weapon],kind);
}
function inspectGear(){
  if(mode!=='play'||stage<2||stage>=8||player.swap||player.reload||firing||arcade.pose(clock)>0)return;
  focus(false);player.inspect=player.inspect?0:1.9;accent('cloth');
}
function reload(){
  const p=player,spec=loadout[p.weapon];
  if(stage<2||stage>=8||p.reload||p.swap||p.ammo>=spec.capacity||arcade.pose(clock)>0)return;
  p.inspect=0;p.emptyReload=!p.ammo;
  p.reload=p.loadSpan=spec.duration*(p.emptyReload?1.22:1);accent('cloth');
}
const details94=boardingScenery({T,scene,camera,calm,floorAt});
const arcade=boardingArcade({T,scene,camera,foes,calm,sight,walkable,floorAt,damage,accent,animated:true,
  practiceHit:(point,kind)=>{if(training)trainingRoom.pulse(point,kind,clock);}});
function useExtra(kind){
  if(mode!=='play'||stage<2||stage>=8||$('extras').hidden||player.swap||player.reload||(!player.ammo&&player.cooldown))return;
  if(arcade.use(kind,player,story,clock)){
    if(training)story[kind==='star'?'restockStar':'restockPop']=clock+3;
    player.inspect=0;focus(false);stats.specials=(stats.specials||0)+1;campaignHUD();
  }
}
for(const id of ['pop','star','inspectGear']){
  const button=$(id);
  const activate=()=>id==='inspectGear'?inspectGear():useExtra(id);
  button.onpointerdown=e=>{e.preventDefault();activate();};
  button.onclick=e=>{if(!e.detail)activate();};
}
function damage(victim,power,head=false){
  if(victim.captain&&story.lastCall&&clock-story.lastCall<1.18)return;
  victim.reaction=clock;victim.reactSide=stats.hits%2?1:-1;victim.flash=.13;
  const floor=victim.captain?(!secondAct?4:!story.lastCall?2:0):0;
  victim.hp=Math.max(floor,victim.hp-power);confirmHit(victim.hp===0,head);airportAI.react(victim,clock);
  if(!victim.hp){
    if(victim===commander)updateObjective();
    victim.fall=.001;sound(600,200,.16);
    if(!victim.captain)drops.put(roleGear[victim.role],victim.x,victim.z,clock,victim.mods);
  }
}
function countHit(head){
  stats.hits++;stats.chain=(stats.chain||0)+1;
  stats.longest=Math.max(stats.longest||0,stats.chain);
  if(head)stats.heads=(stats.heads||0)+1;
}
function fire(){
  const p=player;
  if(stage<2||stage===8||p.cooldown>0||p.reload||p.swap||arcade.pose(clock)>0)return;
  if(!p.ammo){reload();return;}
  spread.shot(loadout[p.weapon]);view.shot();
  p.inspect=0;stats.shots++;p.ammo--;p.clips[p.weapon]=p.ammo;p.cooldown=loadout[p.weapon].delay;burst(equipped[p.weapon]);
  ray.setFromCamera({x:0,y:0},camera);
  if(training){
    const result=trainingRoom.score(ray.ray,clock);
    if(result){countHit(result==='star');confirmHit(false,result==='star');}else stats.chain=0;
    return;
  }
  let best=Infinity,victim=null,head=false;
  for(const f of foes){
    if(!f.mesh.visible||f.hp<=0||(f.captain&&story.lastCall&&clock-story.lastCall<1.18))continue;
    const center=f.mesh.position;
    const dist=camera.position.distanceTo(center);
    const along=direction.copy(center).sub(camera.position).dot(ray.ray.direction);
    if(along<=0||dist>best)continue;
    ray.ray.at(along,target);
    const margin=mobile?Math.min(.55,dist*.04):.06;
    if(Math.hypot(target.x-center.x,target.z-center.z)<.55+margin&&Math.abs(target.y-center.y)<1.02+margin&&sight(p.x,p.z,f.x,f.z)){
      best=dist;victim=f;head=feedback.head(ray.ray,f,margin);
    }
  }
  if(victim){
    countHit(head);damage(victim,loadout[p.weapon].power+(head?1:0),head);
  }else{
    stats.chain=0;
    best=22;
    // Stop the visual trace at the first opaque piece of scenery.
    for(let d=.4;d<22;d+=.12){
      ray.ray.at(d,target);
      if(target.y<floorAt(target.z)||!walkable(target.x,target.z)){
        best=d;break;
      }
    }
    const surface=details94.impact(ray.ray,best);
    if(surface)sound(surface==='glass'?1350:525,240,.19,.048);
    else if(best<22){
      const material=residue.mark(ray.ray,best,quality);
      impact(ray.ray.at(best-.12,target),material);
    }
  }
}
function clearEffects(){
  view.clearFX();arcade.reset();
  for(const a of shots)a.mesh.visible=false;
  residue.reset();spares.push(...splinters);splinters.length=sparks.count=0;
}
function emit(f,dist){
  const a=shots.find(s=>!s.mesh.visible);
  if(!a)return;
  const m=a.mesh;m.visible=true;a.age=0;f.shot=.105;
  if(!calm&&quality>0)residue.smoke(f.mesh.userData.plumeAt(smokeOrigin),quality);
  m.position.copy(f.mesh.position);m.position.y+=.32;
  a.v.subVectors(f.goal,m.position).normalize();
  m.lookAt(f.goal);m.scale.set(.014,.014,calm?.18:.91);
  a.v.multiplyScalar(20);
  const bearing=Math.atan2(f.x-player.x,player.z-f.z)-player.yaw;
  burst(roleGear[f.role],dist,Math.sin(bearing)*.77,f.mods.silenced);
}
const segment=new T.Line3(),closest=new T.Vector3();
function enemies(dt){
  const p=player;
  let nearby=0;
  for(const f of foes){
    if(f.hp<=0){
      f.fall=Math.min(1,f.fall+dt*1.45);
      if(f.fall>=1)f.mesh.visible=f.shade.visible=false;
      continue;
    }
    const active=!(f.sector==='tower'&&story.beat===0)&&(f.sector||null)===(story.sector||null)&&stage>=f.stage&&stage<=f.end&&
      (f.role!=='commander'||story.beat>=3)&&
      (!f.captain||story.boarding===2&&(!story.turbulence||story.intercept))&&
      (f.event!=='cabin'||story.boarding<2)&&
      (f.event!=='evac'||story.escort>=7)&&
      (f.event!=='gate'||story.gate&&story.hold>=f.offset*holdLength())&&
      (stage!==2||clock-story.alarm>2.75)&&
      (!f.cue||!story.gate&&boardingAction.allow(f,story,p,clock,nearby));
    if(active&&Math.hypot(f.x-p.x,f.z-p.z)<12)nearby++;
    f.mesh.visible=f.shade.visible=active;
  }
  airportAI.update(dt,clock,story.level,p,story);
  for(const f of foes){
    if(!f.mesh.visible||f.hp<=0)continue;
    f.shade.position.set(f.x,floorAt(f.z)+.034,f.z);
    const mesh=f.mesh;
    mesh.position.set(f.x,floorAt(f.z)+1.02,f.z);
    f.flash=Math.max(0,f.flash-dt);f.shot=Math.max(0,f.shot-dt);
    const dist=Math.hypot(f.x-p.x,f.z-p.z);
    if(!f.lineClear){
      f.wait=Math.max(.72,f.wait);f.locked=f.alert=false;f.burst=0;continue;
    }
    const b=f.brain;
    if(b.signal>clock||b.listen>clock||b.stagger>clock){
      f.wait=Math.max(.56,f.wait);f.alert=f.locked=false;f.burst=0;continue;
    }
    f.wait-=dt;f.alert=f.wait<.51;
    if(f.alert&&!f.locked){f.goal.copy(camera.position);f.locked=true;}
    if(!f.spoken&&clock>noticeUntil&&dist<10&&!action&&clock-(story.lastQuip||0)>8){
      story.lastQuip=clock;
      const adlib=f.captain?'cabin94':f.sector==='apron'?(f.role==='commander'?'runway94':'parked94'):
        f.role==='crew'?'fly94':f.role==='police'?'night94':f.role==='undercover'?'delay94':'';
      if(adlib&&!story['said_'+adlib]){story['said_'+adlib]=clock;crewCall(adlib);}
      else if(f.cue&&boardingCrew[f.role])crewCall(f.role);
      else message((speaker[f.role]||'Diana')+' · '+(quips[f.role]||'Einmal das Ticket, bitte!'),1.8);
      f.spoken=true;f.voiceUntil=noticeUntil;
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
      if(contact){p.hp=Math.max(0,p.hp-[5,9,14][story.level]);regenDelay=[3,5,7][story.level];hurt=.35;presence.impact(.67);sound(83,46,.24);}
      else if(a.age<=1.25)impact(a.prev);
    }
  }
}
function animateActors(dt){
  for(const f of foes)if(f.mesh.visible){
    f.mesh.pose({time:clock*f.tempo,move:f.motion||0,brain:f.brain,reaction:f.reaction>=0?clock-f.reaction:10,reactSide:f.reactSide,health:f.hp/f.maxHp,entrance:f.arrived?clock-f.arrived:10,
      alert:f.alert,hit:f.flash/.13,shot:f.shot/.105,fall:f.fall,calm,talking:clock<f.voiceUntil||f.captain&&clock<dianaTalk});
  }
  residue.tick(dt,quality);updateSparks(dt);
}
function introClock(){return clock-(story.briefing&&!story.skip?3.25:0);}
function hud(){
  const p=player,[,x,z]=currentTask(),d=Math.hypot(x-p.x,z-p.z);
  const marker=$('marker'),a=Math.atan2(x-p.x,p.z-z)-p.yaw;
  const delta=Math.atan2(Math.sin(a),Math.cos(a));
  target.set(x,floorAt(z)+1.32,z).project(camera);
  const behind=Math.abs(delta)>pi/2;
  const u=behind?Math.sign(delta):target.x;
  const edge=mobile&&innerWidth>innerHeight&&stage>=2?Math.min(innerWidth*.26,184):47;
  marker.style.left=clamp((u+1)*innerWidth*.5,edge,innerWidth-edge)+'px';
  const lift=(stage===8||search||stage===2&&!story.evacuated) ? .12 : stage===0 ? .065 : 0;
  const markerY=behind?.48:(1-target.y)*.5;
  marker.style.top=clamp(markerY-lift,.29,.68)*innerHeight+'px';
  const limit=1-2*edge/innerWidth;
  const arrow=u<-limit?'←':u>limit?'→':'◇';
  if(marker.firstElementChild.textContent!==arrow)marker.firstElementChild.textContent=arrow;
  const meters=Math.ceil(d)+' m';
  if(marker.lastElementChild.textContent!==meters)marker.lastElementChild.textContent=meters;
  const showdown=story.sector==='apron'&&story.beat===3&&commander.hp>0;
  if(d<bestDistance-.55){lastProgress=clock;bestDistance=d;}
  const recalled=clock<recallUntil||keys.has('Tab');
  const guide=settings.keepTask||recalled||clock-objectiveSince<4.6||clock-lastProgress>7.5;
  $('hud').classList.toggle('guided',guide);
  $('hud').classList.toggle('recalled',recalled||settings.keepTask);
  marker.hidden=(!guide&&d>2.75)||action>0||(showdown&&Math.abs(delta)<.61)||(stage===6&&story.boarding===2&&(!story.turbulence||story.intercept)&&Math.abs(delta)<.53)||(aimMix>.2&&Math.abs(u)<.36&&Math.abs(target.y)<.45);
  const bearing=(Math.round(p.yaw*180/pi)%360+360)%360;
  label('bearing',headings[Math.round(bearing/45)%8]+' '+String(bearing).padStart(3,'0')+'°');
  $('ticks').style.backgroundPosition=(-bearing*1.11)+'px 0';
  if(recalled||settings.keepTask)radar(p,foes,currentTask(),clock,quality===0,general,story.sector);
  const progress=$('action');
  progress.hidden=action<=0;
  if(action>0){
    const caption=story.sector?currentTask()[0].toUpperCase():story.beltJam?'BAND NEU STARTEN':story.gate?(!story.unlatched?'ENTRIEGELN':!story.called?'DURCHSAGE':'EINSTIEG FREIGEBEN'):search?'BORDPASS SUCHEN':stage===4?(story.pass?(story.towerDone?'BAND STARTEN':'LIFT RUFEN'):'PAKET ABHOLEN'):stage===6?'VORHANG ÖFFNEN':stage===7?'KOFFER SICHERN':'KOFFER ÜBERGEBEN';
    if(progress.firstElementChild.textContent!==caption)progress.firstElementChild.textContent=caption;
    progress.lastElementChild.style.transform='scaleX('+action+')';
  }
  label('hp',Math.ceil(p.hp)+' HP');
  $('health').style.transform='scaleX('+Math.min(1,p.hp/100)+')';
  $('status').classList.toggle('low',p.hp<35);$('status').classList.toggle('bonus',p.hp>100);
  if(displayedItem!==loadout[p.weapon]){
    displayedItem=loadout[p.weapon];
    $('weapon').title=window.boardingKit.describe(equipped[p.weapon],displayedItem.mods);
    label('weapon',slotName(p.weapon));$('silhouette').setAttribute('d',loadout[p.weapon].shape);
    const other=loadout[1-p.weapon].name;
    label('switch',({'DESERT EAGLE · GOLD':'EAGLE',DONNERPFOTE:'DONNER','TED-VENTION':'VENTION','GOLDEN TED':'GOLD'})[other]||other);
    $('switch').setAttribute('aria-label','Wechsel zu '+slotName(1-p.weapon));
  }
  label('count',p.reload?'…':String(p.ammo));label('capacity',p.reload?' LADEN':' / '+loadout[p.weapon].capacity);
  $('ammo').classList.toggle('pulse',p.cooldown>.04);
  $('rounds').style.transform='scaleX('+(p.reload?1-p.reload/p.loadSpan:p.ammo/loadout[p.weapon].capacity)+')';
  const danger=clamp((44-p.hp)/36,0,1);
  const beat=calm?0:Math.max(0,Math.sin(clock*8.6))**5;
  $('impact').style.opacity=String(Math.min(.93,Math.max(0,hurt)*1.94+danger*(.65+.17*beat)));
  $('hud').classList.toggle('wounded',p.hp<35);
  $('touch').classList.toggle('moving',p.sprint>.37);
  $('touch').classList.toggle('focused',aimMix>.7);
  $('touch').classList.toggle('full',p.ammo>=loadout[p.weapon].capacity||!!p.reload);
  $('touch').classList.toggle('carry',stage===8);
  $('intel').hidden=mode!=='play'||stage!==0||introClock()>=0||story.skip||search;
  $('slate').hidden=stage!==0||introClock()<0||introClock()>7.85||story.skip||search;
  $('hud').classList.toggle('minimal',!guide);
  $('hud').classList.toggle('near',d<3);
  $('hud').classList.toggle('quiet',!guide&&d>4.5&&p.moving>.24);
  $('hud').classList.toggle('speaking',clock<noticeUntil);

  $('hud').classList.toggle('aim',aimMix>.92);
  if(hit>0){
    hitX.style.opacity=String(Math.min(1,hit/.105));
    hitX.style.transform=calm?'none':'scale('+(1+.44*(hit/hitLength)**5)+')';
  }else if(hitX.style.opacity!=='0')hitX.style.opacity='0';
  const mods=loadout[p.weapon].mods,h=$('hud');
  if(h.dataset.optic!==mods.optic)h.dataset.optic=mods.optic;
  h.classList.toggle('laser',mods.laser&&!p.reload&&!p.swap&&!p.inspect&&hit<=0);
  const gap=spread.gap(loadout[p.weapon],aimMix,calm)+'px';
  if(reticle.style.getPropertyValue('--gap')!==gap)reticle.style.setProperty('--gap',gap);
  reticle.hidden=!!(p.inspect||p.reload||p.swap||arcade.pose(clock));
  campaignHUD();
  drops.update(clock,p,mode==='play'&&stage>=2&&stage<8&&action===0,equipped,loadout);
  if(clock>noticeUntil&&$('notice').firstChild)$('notice').replaceChildren();
}

function step(dt){
  clock+=dt;if(!training)narrative(dt);hurt-=dt;hit-=dt;
  const cooling=player.cooldown>0;
  player.cooldown=Math.max(0,player.cooldown-dt);
  if(cooling&&!player.cooldown&&!player.ammo)reload();
  if(player.swap){
    player.swap=Math.max(0,player.swap-dt);
    if(player.swap<=.23&&player.weapon!==player.next){
      player.weapon=player.next;player.ammo=player.clips[player.weapon];accent('in');
    }
  }
  player.inspect=Math.max(0,player.inspect-dt);
  const spec=loadout[player.weapon],ease=1/Math.sqrt(spec.weight);
  const targetAim=aim&&!player.reload&&!player.swap&&!player.inspect?1:0;
  aimMix=calm?targetAim:aimMix+clamp(targetAim-aimMix,-dt*7*ease,dt*6*ease);
  if(player.reload>0){
    const before=1-player.reload/player.loadSpan;
    player.reload=Math.max(0,player.reload-dt);
    const after=1-player.reload/player.loadSpan;
    for(const [at,key] of reloadSounds){
      if(before<at&&after>=at&&(key!=='snap'||player.emptyReload))accent(key);
    }
    if(!player.reload){stats.loads=(stats.loads||0)+1;player.ammo=player.clips[player.weapon]=spec.capacity;player.emptyReload=false;}
  }
  regenDelay=Math.max(0,regenDelay-dt);
  if(!regenDelay&&player.hp>0&&player.hp<100)player.hp=Math.min(100,player.hp+dt*7);
  if(stage===2&&clock-story.alarm<2.7&&!calm&&!story.evacuated){
    queued=false;return;
  }
  move(dt);spread.tick(dt,spec,player,stride);
  if(training){
    trainingRoom.tick(clock);arcade.tick(clock);
    if(firing||queued){fire();queued=false;}
    if(story.pop<2&&clock>=story.restockPop)story.pop=2;
    if(story.star<2&&clock>=story.restockStar)story.star=2;
    return;
  }
  enemies(dt);arcade.tick(clock);
  if(player.hp>0&&!bonus&&player.x>22.5&&Math.abs(player.z+12)<1.85){
    bonus=true;player.hp=Math.min(125,player.hp+25);chime();stamp('RATION GEFUNDEN');stride.grab();line('burger');story.snackCue=clock+2.7;
  }
  if(stage===6&&story.boarding===2&&captain.hp<=4&&captain.hp>0&&!secondAct){
    secondAct=true;captain.wait=Math.max(captain.wait,1.1);
    sound(140,37,.72,.14);story.turbulence=clock;presence.impact(1);player.yaw=-pi/2;player.pitch=0;captain.mesh.visible=captain.shade.visible=false;clearEffects();updateObjective();
    mix?.thunder();stamp('TURBULENZEN   /   REIHE 03');message('General Ted · Zurück zum gelben Rufknopf in Reihe drei!',3.6);chime();
  }
  if(stage===6&&captain.hp===2&&story.intercept&&!story.lastCall){
    story.lastCall=clock;captain.wait=1.35;clearEffects();
    updateObjective();stamp('LETZTER AUFRUF   /   COCKPIT',2);
    order('final');
    sound(211,96,1.1,.15);
  }
  if(timeToDeparture()<=0){
    overlay('lost');label('title','ABFLUG VERPASST');
    label('intro','Diana ist mit dem Futterkoffer abgehoben. Du kannst ab der Kabine weiterspielen.');return;
  }
  if(!player.hp){overlay('lost');return;}
  mix?.vitals(player.hp);
  if(firing||queued){
    const buffered=queued&&player.cooldown>0&&player.cooldown<.095&&!player.reload&&!player.swap;
    fire();queued=buffered;
  }
  if(search){
    const bag=lobby.bagAt(calm?0:clock);
    baggage[1]=bag.x;baggage[2]=bag.z;
  }
  const [,x,z,r]=currentTask();
  const near=Math.hypot(player.x-x,player.z-z)<r;
  const onLift=(stage===2&&player.z<4.25)||(stage===3&&player.z<=-5.26);
  const inAisle=stage===5&&Math.abs(player.z-jetZ)<.54&&Math.abs(player.x+6)<1.4;
  if(missionTick(dt,near))return;
  const scan=search||stage===7||stage===8;
  if(scan){
    const duration=search?.48:stage===7?.68:.55;
    action=clamp(action+(near?dt/duration:-dt*1.7),0,1);
  }
  const done=stage===6 ? !captain.hp : scan?action>=1:near||onLift||inAisle;
  if(done)advance();

}
function focus(on){
  if(on)player.inspect=0;
  aim=on&&stage>=2&&stage!==8&&arcade.pose(clock)===0;$('aim').setAttribute('aria-pressed',String(aim));
}
function clear(){
  if(Array.from(touches.values()).some(t=>t.floating))resetPad();
  gait.reset();presence.reset();
  if(player)player.vx=player.vz=player.sprint=player.moving=0;
  keys.clear();touches.clear();firing=queued=false;stick.x=stick.y=0;$('nub').style.transform='';focus(false);
}
function showReport(){
  $('brief').classList.remove('closing');$('skipEnding').hidden=true;
}
$('skipEnding').onclick=()=>{showReport();finishTime=performance.now()-11000;radio.cancel();frame=0;};
function startTraining(){
  if(mode!=='intro')return;
  clearTimeout(menuPulse);menuPulse=0;radio.cancel();camera.clearViewOffset();
  reset();clear();training=true;mode='play';stage=4;story.skip=true;story.practice=true;
  trainingRoom??=boardingTraining(T,calm);trainingRoom.reset();trainingRoom.scene.add(camera);arcade.host(trainingRoom.scene);
  Object.assign(player,{x:0,z:17,yaw:0,pitch:0});pointCamera();
  document.body.classList.add('training');
  for(const id of ['look','controls','hud','trainStatus'])$(id).hidden=false;
  $('brief').hidden=true;$('touch').hidden=!mobile;$('ribbon').hidden=true;
  $('hud').classList.remove('cinematic');$('pause').textContent='×';
  $('pause').setAttribute('aria-label','Zurück zur Werkstatt');
  $('trainHint').hidden=false;
  last=performance.now();audioStart();mix?.scene('menu');hud();if(!mobile)lock();
}
function leaveTraining(){
  mode='intro';training=false;clear();document.exitPointerLock?.();arcade.reset();
  scene.add(camera);arcade.host(scene);view.reset();stride.reset();reset();remix();
  document.body.classList.remove('training');
  for(const id of ['look','controls','hud','touch','trainStatus','trainHint'])$(id).hidden=true;
  $('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','Pause');
  $('brief').hidden=false;frame=0;resize();requestAnimationFrame(()=>{if(mode==='intro'&&!document.querySelector('dialog[open]'))$('editGear').click();});
}
function drawTraining(dt){
  for(let rest=dt;rest>0;){const delta=Math.min(rest,.02);step(delta);rest-=delta;}
  const motion=calm?0:settings.cameraMotion/100;
  camera.fov=(camera.aspect<.8?85:67)*(1-loadout[player.weapon].zoom*aimMix);
  camera.updateProjectionMatrix();
  poseView(dt,false,motion);hud();
  label('trainScore',stats.hits+' / '+stats.shots+'    ·    ★ '+(stats.heads||0));
  $('trainHint').hidden=clock>6||stats.shots>2;
  renderer.render(trainingRoom.scene,camera);
}
function overlay(next){
  if(training){leaveTraining();return;}
  legs(player,{},false,calm);canvas.classList.remove('turning');mix?.vitals(100);
  $('intel').hidden=true;$('fx').style.setProperty('--blackout','0');drops.hide();mode=next;remix();clear();document.exitPointerLock?.();if(voice)radio.cancel();
  for(const id of ['controls','touch','look','hud'])$(id).hidden=true;
  $('brief').hidden=false;
  const paused=next==='pause',won=next==='won';
  const prior=book.record(story.level,story.race);
  if(won){endingLine='';ending=book.finish(story,clock,stats,bonus);
    if(story.race&&!story.practice)ending=(clock<=360?'ZEITRENNEN GESCHAFFT':'ZEIT ÜBERSCHRITTEN')+'  /  '+ending;
    selector.refresh();mix?.scene('home');mix?.victory();}
  $('resumeRun').hidden=true;
  $('chapter').textContent=paused?'OPERATION LAST BOARDING':won?ending:'EINSATZBERICHT   /   TED 141';
  const report=$('report');report.hidden=paused;report.replaceChildren();
  if(!paused){
    const details=[['Zeit',Math.floor(clock/60)+':'+String(Math.floor(clock%60)).padStart(2,'0')],
      ['Treffer',stats.hits+' / '+stats.shots],['Quote',stats.shots?Math.round(100*stats.hits/stats.shots)+' %':'–'],
      ['Akten',countFinds(story.found)+' / 6'],['Neustarts',stats.retries],['Route',story.route==='cafe'||story.route==='shop'?'Shop':story.route?'Lounge':'–']];
    details.push(['Kopf',stats.heads||0],['Körper',Math.max(0,stats.hits-(stats.heads||0))],
      ['Ted-Funk',(story.tedVisits||0).toString(2).replaceAll('0','').length],['Beste Serie',stats.longest||0],['Strecke',Math.round(stats.meters||0)+' m'],['Nachgeladen',stats.loads||0],['Extras',stats.specials||0]);
    if(won&&!story.practice){
      details.push(['Reisende begleitet',assisted()+' / 2']);
      if(story.lastCall)details.push(['Zeit bis Abflug',Math.max(0,timeToDeparture())+' s']);
      details.push(['Katze',story.rescued?'Gerettet':'Verpasst'],['Boni',(+story.sortBonus + +story.towerBonus)+' / 2'],
        ['Vergleich',prior?(clock<prior?'−':'+')+Math.abs(clock-prior).toFixed(1)+' s':'Erster Lauf']);
    }
    for(const [name,value] of details){
      const box=document.createElement('div'),number=document.createElement('b');
      box.textContent=name;number.textContent=value;box.append(number);report.append(box);
    }
  }
  $('title').textContent=paused?'PAUSE':won?'KOFFER GESICHERT':'EINSATZ BEENDET';
  $('intro').textContent=paused?currentTask()[0]:won?'General Ted: „Mission erfolgreich. Und jetzt mach die verdammte Dose auf.“':'Diana hat den Koffer noch. Versuch es noch einmal.';
  $('go').textContent=paused?'Fortsetzen  →':next==='lost'&&checkpoint?'Ab Kontrollpunkt  →':'Erneut spielen  →';
  $('brief').classList.toggle('victory',won);
  $('brief').classList.toggle('closing',won&&!calm);$('skipEnding').hidden=!won||calm;
  $('brief').scrollTop=0;
  $('restart').hidden=!(paused||next==='lost'&&checkpoint);
  if(next==='lost'&&checkpoint)$('intro').textContent='Weiter ab Kapitel '+(chapterFor(checkpoint.stage,checkpoint.story)+1)+' · '+chapters[chapterFor(checkpoint.stage,checkpoint.story)]+'.';
}
let menuPulse=0;
function menuMusic(){
  if(mode!=='intro'||menuPulse||muted||document.hidden)return;
  audioStart();
  if(!mix)return;
  let i=0;
  const tick=()=>{
    menuPulse=0;
    if(mode!=='intro'||muted||document.hidden)return;
    mix.scene('menu');mix.bar(i++%32,0,0);menuPulse=setTimeout(tick,482);
  };
  tick();
}
$('brief').addEventListener('click',e=>{if(!e.target.closest('#go,#resumeRun'))menuMusic();});
function play(){
  clearTimeout(menuPulse);menuPulse=0;radio.cancel();camera.clearViewOffset();
  general.uniform(book.profile().finish);production.finale(-1);
  if(mode==='error')return;
  showReport();
  const first=mode!=='pause'&&!(mode==='lost'&&checkpoint);
  const loading=restoring;
  if(first){
    if(!loading&&mode!=='intro'){racing=!!story.race;practice=!!story.practice;}
    reset();
    if(loading){
      checkpoint={...loading,...(practice?{gear:starting.slice(),fieldMods:null,weapon:preferred}:{}),story:{...loading.story,practice}};clock=loading.clock;stats={...loading.stats};restoreProgress(true);
      story.practice=practice;if(practice)story.race=false;story.skip=true;
    }else if(practice)story.practice=true;else {story.race=racing;book.clearRun(racing);}
    racing=false;
    restoring=null;practice=false;
  }else if(mode==='lost')restoreProgress();
  mode='play';audioStart();$('brief').hidden=true;$('brief').classList.remove('landing');
  if(first&&!loading){
    story.briefing=!story.race&&!story.practice&&!calm;
    story.skip=!!story.race||!!story.practice;
    chapterCue();if(story.briefing)order('brief');else order('desk');
  }
  for(const id of ['look','controls','hud'])$(id).hidden=false;
  $('touch').hidden=!mobile;pointCamera();hud();
  last=performance.now();if(!mobile)lock();
}
function lock(){
  try{$('look').requestPointerLock?.()?.catch(()=>{});}catch(e){/* drag also works */}
}
$('restart').onclick=()=>{racing=!!story.race;practice=!!story.practice;mode='intro';play();};
$('go').onclick=play;$('pause').onclick=()=>overlay('pause');
$('exit').onclick=()=>document.exitPointerLock?.();
window.addEventListener('keydown',e=>{
  if(mode==='won'&&!$('skipEnding').hidden&&['Enter','Escape','Space'].includes(e.code)){
    e.preventDefault();$('skipEnding').click();return;
  }
  if(e.repeat||mode==='error'||document.querySelector('dialog[open]'))return;
  if(mode!=='play'){if(e.code==='Enter'&&!e.target.closest('button,a,select')){e.preventDefault();play();}return;}
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();overlay('pause');return;}
  if(e.code==='Tab'){e.preventDefault();recall();return;}
  if(e.code==='KeyC')focus(!aim);
  if(e.code==='KeyR')reload();
  if(e.code==='KeyG')useExtra('pop');
  if(e.code==='KeyB')useExtra('star');
  if(e.code==='KeyI')inspectGear();
  if(e.code==='KeyT')callTed();
  if(e.code==='KeyF')drops.take();
  if(e.code==='KeyQ')switchWeapon();
  if(e.code==='Digit1'||e.code==='Digit2')switchWeapon(e.code==='Digit1'?0:1);
  if(e.code==='Space'){e.preventDefault();stride.jump();}
  if(e.code==='KeyX'||e.code==='ControlLeft'){e.preventDefault();stride.toggle();}
  keys.add(e.code);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{if(mode==='play')overlay('pause');});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')overlay('pause');remix();});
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
    if(e.pointerType==='touch'&&settings.dynamicStick&&id==='look'&&(settings.leftHanded?e.clientX>innerWidth*.56:e.clientX<innerWidth*.44)&&
      !Array.from(touches.values()).some(t=>t.id==='pad')){
      const pad=$('pad'),r=pad.getBoundingClientRect();
      Object.assign(pad.style,{left:clamp(e.clientX-r.width/2,0,innerWidth-r.width)+'px',top:clamp(e.clientY-r.height/2,0,innerHeight-r.height)+'px',bottom:'auto',right:'auto'});
      el.setPointerCapture(e.pointerId);
      touches.set(e.pointerId,{id:'pad',floating:true,x:e.clientX,y:e.clientY,shot:false});
      joystick(e);return;
    }
    if(id==='switch'){switchWeapon();return;}
    if(id==='load'){reload();return;}
    if(e.button===2||id==='aim'){focus(!aim);if(e.button===2)return;}
    if(e.pointerType==='mouse'&&!document.pointerLockElement)lock();
    if(!document.pointerLockElement)try{el.setPointerCapture(e.pointerId);}catch(e){}
    const shot=id==='fire'||(id==='look'&&e.pointerType==='mouse');
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY,id,shot});
    if(id==='pad')joystick(e);
    if(shot&&stage>=2&&stage!==8)firing=queued=true;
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
  if(t.floating)resetPad();
  touches.delete(e.pointerId);firing=Array.from(touches.values()).some(v=>v.shot);
}
for(const name of ['pointerup','pointercancel'])window.addEventListener(name,release);
let last=0,frame=0,live=true,scale5=1;
const qualityMenu=$('quality');
let preference='auto',sampleTime=0,samples=0,headroom=0;
try{
  const saved=localStorage.getItem('ted.boarding.quality');
  if(['auto','0','1','2','3'].includes(saved))preference=saved;
}catch{}
qualityMenu.value=preference;
function applyQuality(next){
  quality=Math.min(2,next);scale5=1;sampleTime=samples=headroom=0;
  for(const {mesh,versions} of geometryLevels)mesh.geometry=versions[quality];
  for(const patch of reflections)patch.visible=quality>0;
  qualityMenu.options[0].textContent=preference==='auto'?'Auto · '+['Sparsam','Mittel','Hoch'][quality]:'Automatisch';
  document.body.classList.toggle('economy',quality===0);
  renderer.shadowMap.enabled=next===3;
  sun.castShadow=next===3;
  resize();frame=0;
}
qualityMenu.onchange=()=>{
  preference=qualityMenu.value;
  try{localStorage.setItem('ted.boarding.quality',preference);}catch{}
  applyQuality(preference==='auto'?(mobile?1:2):Number(preference));
};
let frameSeconds=0,frameCount=0;
function measure(dt){
  if(settings.showFPS&&dt>0&&dt<.5){
    frameSeconds+=dt;frameCount++;
    if(frameSeconds>=.65){
      label('fpsMeter',Math.round(frameCount/frameSeconds)+' FPS · '+renderer.domElement.height+'p');
      $('fpsMeter').hidden=false;frameSeconds=frameCount=0;
    }
  }else if(!settings.showFPS)$('fpsMeter').hidden=true;
  // Ignore startup, app switches and rotation. Lower detail quickly and restore it slowly.
  if(preference!=='auto'||clock<1||dt<=0||dt>.25)return;
  sampleTime+=dt;samples++;
  if(sampleTime<2)return;
  const fps=samples/sampleTime;
  sampleTime=samples=0;
  // Stay responsive on phones that cannot hold the low tier at native scale.
  if(quality===0&&fps<24&&scale5>.68){
    scale5=Math.max(.68,scale5-.16);headroom=0;resize();return;
  }
  if(quality===0&&headroom>=4&&fps>46&&scale5<1){
    scale5=Math.min(1,scale5+.16);headroom=0;resize();return;
  }
  // Avoid switching the geometry tier for a short dip. Only change one
  // resolution step per window and require sustained headroom to restore it.
  if(quality>0&&fps<42){
    if(fps>=30&&scale5>.83){scale5=.82;headroom=0;resize();return;}
    applyQuality(quality-1);return;
  }
  if(quality>0&&scale5<1&&fps>54&&headroom>=2){
    scale5=1;headroom=0;resize();return;
  }
  // Test the low tier uncapped for one sample window before increasing detail.
  const target=quality===0&&headroom<4?29:55;
  headroom=fps>target?headroom+1:0;
  if(headroom>=5&&quality<2)applyQuality(quality+1);
}
applyQuality(preference==='auto'?(mobile?1:2):Number(preference));
function resize(){
  const aspect=innerWidth/innerHeight;
  camera.aspect=aspect;camera.fov=(aspect<.8?85:67)*(1-.25*aimMix);camera.updateProjectionMatrix();
  const budget=preference==='3'?(mobile?1850000:3750000):(mobile?[320000,740000,1300000]:[620000,1200000,2050000])[quality];
  renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(budget/(innerWidth*innerHeight)))*scale5);
  renderer.setSize(innerWidth,innerHeight,false);
}
let lastPad=0;
// Reuse the apron and the cast for the four blooper shots. The main camera stays untouched.
const reelCam=new T.PerspectiveCamera(43,1,.055,180);
function outtake(t,index){
  const tall=innerHeight>innerWidth;
  reelCam.aspect=innerWidth/innerHeight;
  reelCam.setViewOffset(innerWidth,innerHeight,tall?0:-innerWidth*.21,tall?innerHeight*.19:0,innerWidth,innerHeight);
  const focusX=index===1?-5.47:index===0?-7.75:-6.89;
  const distance=index===3?6.4:index===0?2.33:tall?4.32:3.67;
  reelCam.position.set(focusX+Math.sin(t*.87)*.31,index===0?1.65:1.17,-39.7+distance);
  reelCam.lookAt(focusX,index===0?.37:index===1?1.36:1.08,-39.7);
  passingDiana.visible=index===1;
  if(passingDiana.visible){
    passingDiana.position.set(-5.47,1.02,-39.78);passingDiana.rotation.y=.12*Math.sin(t*4);
    passingDiana.pose({time:t,talking:true,move:0});
  }
  general.update({player:reelCam.position,stage:8,time:t,carrying:true,outside:true,talking:index===2,reset:true});
  production.finale(index===0?5.19+.56*Math.sin(t*4):7);
  apron(t,player,false,quality===0);renderer.render(scene,reelCam);
}
$('roll').addEventListener('close',()=>{passingDiana.visible=false;frame=0;});
function poseView(dt,cinematic,motion){
  const p=player,spec=loadout[p.weapon];
  if(cinematic||stage<2||stage===8||p.pitch< -1.21&&!aim)view.reset();
  else view.update({dt,quality,time:clock,weapon:equipped[p.weapon],aim:aimMix,kick:p.cooldown/spec.delay,
      toss:arcade.pose(clock),crouch:stride.crouching,airborne:Number(stride.airborne),
      lightLevel:training?.86:clamp((ambient.intensity+sun.intensity)*.27,0,1),
      reload:p.reload?1-p.reload/p.loadSpan:0,empty:p.emptyReload,inspect:p.inspect?1-p.inspect/1.9:0,mods:spec.mods,swap:Math.sin(pi*p.swap/.46),moving:feel.stride,sprint:p.sprint,calm,stridePhase:p.stride,lean:p.lean,interaction:Math.max(action,stride.reaching),landing:stride.impact*motion,feel,motion});
}
function draw(ms){
  if(!live)return;
  gamepad(Math.min(.06,(ms-lastPad)/1000));lastPad=ms;
  if(mode==='intro'&&$('gearDialog').open){last=ms;requestAnimationFrame(draw);return;}
  if(mode==='won'&&$('roll').open&&!calm){
    if(ms-last>48){outtake(ms*.001,Number($('roll').dataset.take));last=ms;}
    requestAnimationFrame(draw);return;
  }
  if(((mode==='intro'&&(calm||document.hidden))||mode==='pause'||mode==='lost'||(mode==='won'&&ms-finishTime>=11300))&&frame>=2){requestAnimationFrame(draw);return;}
  const elapsed=Math.max(0,(ms-last)*.001);
  const probe=preference==='auto'&&headroom>=4;
  const limit=mode==='intro'?(mobile?.049:.032):(quality===0&&!probe)?.031:.014;
  if(elapsed<limit&&frame>1){
    requestAnimationFrame(draw);return;
  }
  if(mode==='play')measure(elapsed);
  const dt=Math.min(.065,elapsed);last=ms;
  if(training){
    drawTraining(dt);frame++;requestAnimationFrame(draw);return;
  }
  if(mode==='play'){
    $('ribbon').hidden=clock-chapterTime>2.2;
    ticket.visible=stage===0&&!search;bonusLabel.visible=!bonus;
    if(!calm)ticket.position.y=1.56+.065*Math.sin(clock*3);
    cabinDoor.visible=stage>=6;
    const preRoll=stage===5&&!calm&&story.bridgeAt ? .075*clamp((clock-story.bridgeAt)/3.4,0,1) : 0;
    const separation=stage<6?preRoll:calm||!story.dockedAt?1:.075+.925*clamp((clock-story.dockedAt)/1.36,0,1);
    moveBridge(separation*separation*(3-2*separation));
    if(cabinDoor.visible)cabinDoor.position.x=-6+3.23*(1-clamp((separation-.51)*2.05,0,1));
    updateBoard(clock,stage);if(!calm)escalator(clock);
    staffWing(story.pass&&stage===4,player,calm,dt,general.visible?general.position:null,story,sound,clock);
    lobby(clock,player,calm,quality===0,search,stage>=5);shops(clock,player,calm,quality===0);apron(clock,player,calm,quality===0,
      stage===0&&!story.skip&&!calm&&!search&&introClock()<5.2?Math.max(0,introClock()-2.4)/2.8:-1);
    let rest=dt;while(rest>0&&mode==='play'){const tick=Math.min(rest,.02);step(tick);rest-=tick;}
    if(mode!=='play'){requestAnimationFrame(draw);return;}
    effect();animateActors(dt);flightDeck(stage,story,clock,calm,dt);
    general.update({player,stage,sector:story.sector,task:currentTask(),
      salute:story.salute?clock-story.salute:99,reaction:teamReaction(story,clock),listening:clock<story.laraUntil,waiting:clock-lastProgress>6.1,
      partner:ally.visible?ally.position:null,rescued:story.rescued,beltJam:story.beltJam,towerDone:story.towerDone,sorted:story.sorted,gate:story.gate,walkable,reset:tedReset,escort:story.escort,evacuated:story.evacuated,route:story.route,pass:story.pass,search,searchStart,time:clock,gateTime,carrying:stage===8,talking:clock<tedTalking});
    tedReset=false;
    const p=player,spec=loadout[p.weapon],motion=calm?0:settings.cameraMotion/100;
    if(stage>=6&&story.lastCall&&!calm){
      camera.rotation.z+=motion*.008*Math.sin(clock*5.1);
      camera.position.y+=motion*.011*Math.sin(clock*23);
    }
    if(stage===6&&story.turbulence&&!calm){
      const k=motion*Math.max(0,1-(clock-story.turbulence)/1.28);
      camera.rotation.z+=Math.sin(clock*12)*.027*k;
      camera.position.y+=Math.sin(clock*17)*.044*k;
    }
    const roll=stage===6&&story.lastCall?motion*Math.min(1,(clock-story.lastCall)/2.4):0;
    if(!calm&&roll){camera.rotation.z+=roll*.019;camera.position.y+=roll*.016*Math.sin(clock*33);}
    const shotTime=clock-story.alarm;
    const opening=Math.max(0,introClock());
    const arrival=stage===0&&opening<7.9&&!calm&&!story.skip&&!search;
    const alarmShot=stage===2&&shotTime<2.7&&!calm&&!story.evacuated;
    const encounter=stage===4&&!calm&&story.encounter&&clock-story.encounter<1.65&&
      !story.pass&&player.moving<.1&&passingDiana.visible;
    const departing=stage===6&&separation>0&&separation<1&&!p.moving&&!aimMix&&!firing&&motion>0;
    // Keep the closing beat skippable as soon as the player moves.
    const endAge=clock-story.concession;
    if(stage===7&&(p.moving>.19||aim||firing))story.skipClose=true;
    const closeUp=stage===7&&endAge<1.94&&!story.skipClose&&motion>0&&passingDiana.visible;
    const cinematic=alarmShot||arrival||encounter||departing||closeUp;
    if(closeUp){
      const blend=Math.min(1,endAge*6,(1.94-endAge)*3.4);
      const v=blend*blend*(3-2*blend);
      camera.position.lerp(target.set(8.05+endAge*.16,rise+1.6,jetZ+.17),v);
      camera.rotation.y+=Math.atan2(Math.sin(-pi/2-camera.rotation.y),Math.cos(-pi/2-camera.rotation.y))*v;
      camera.rotation.x+=(.008-camera.rotation.x)*v;
    }
    if(departing){
      const u=clamp((separation-.48)/.52,0,1);
      camera.rotation.y=-pi/2-(1-u*u*(3-2*u))*pi/2*motion;
      camera.rotation.x=-.08*(1-u);
    }
    if(arrival){
      const t=1-clamp((opening-5.2)/2.7,0,1),k=t*t*(3-2*t);
      camera.position.set(1.9*k,1.57+k*1.7,17+1.7*k);
      camera.lookAt(-.45-.7*k,1.72-.43*k,13.28);
      if(opening<2.4){
        const u=opening/2.4;
        camera.position.set(-31+u*15,29-u*8,-54+u*8);
        camera.lookAt(-6+u*3,3.2,-21);
      }else if(opening<5.2){
        const approach=(opening-2.4)/2.8;
        camera.position.set(-5+approach*5.6,2.35,-40);
        camera.lookAt(-21+approach*30,2+3.7*(1-approach)**2,-53);
      }
      canvas.style.opacity=String(clamp(Math.min(Math.abs(opening-2.4),Math.abs(opening-5.2))*6,0,1));
    }else if(alarmShot){
      canvas.style.opacity='1';
      if(shotTime<1.18){
        camera.position.set(6.68+shotTime*.27,2.22,4.85+Math.max(3.75,3.61/camera.aspect)-shotTime*.46);
        camera.lookAt(7,2.61,4.75);
      }else{
        const u=(shotTime-1.18)/1.52;
        camera.position.set(4.54-u*2.36,2.41+u*.26,10.83);
        camera.lookAt(2.65-shotTime*.85,1.48,6.08-shotTime*.35);
      }
      camera.updateMatrixWorld();
    }
    if(encounter){
      const k=Math.sin(Math.PI*(clock-story.encounter)/1.65);
      const v=passingDiana.position;
      camera.position.x+=(v.x-camera.position.x)*.17*k;
      camera.lookAt(v.x,v.y+.39,v.z);
      camera.updateMatrixWorld();
    }
    if(stage===4&&!story.sector&&story.pass&&!story.sorted&&action>0&&!story.beltJam&&!calm){
      const target=story.towerDone?routeTasks.depot:routeTasks.lift;
      if(currentTask()===target){
        const k=motion*action*action*(3-2*action);
        const turn=(story.towerDone?0:-Math.PI/2)-player.yaw;
        camera.rotation.y-=Math.atan2(Math.sin(turn),Math.cos(turn))*k;
        camera.position[story.towerDone?'z':'x']-=k*.27;
        camera.rotation.x+=((story.towerDone?-.38:.06)-player.pitch)*k;
      }
    }
    if(!arrival&&canvas.style.opacity!=='1')canvas.style.opacity='1';
    $('hud').classList.toggle('cinematic',cinematic);
    const magnification=spec.zoom;
    const fov=(camera.aspect<.8?85:67)*(1-magnification*aimMix)+(motion*5.8*gait.stretch*(1-aimMix))-(encounter?12:closeUp?10:0);
    if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
    carryCase();
    canvas.classList.toggle('turning',!cinematic&&!calm&&quality>=2&&feel.blur>.28&&aimMix<.1);
    stride.pose(dt,action,cinematic||stage===8&&clock-returnStart>.4);
    legs(p,{top:camera.position.y,crouching:stride.crouching},!cinematic,calm);
    poseView(dt,cinematic,motion);
    hud();
  }else if(mode==='won'){
    const elapsed=(ms-finishTime)/1000;
    production.finale(elapsed>2.6||calm?elapsed:-1);
    const outside=elapsed>2.6||calm;
    if(elapsed>10.6)showReport();
    if(elapsed>7.8)label('chapter',ending+'   /   ENDE');
    if(elapsed>8.55)label('intro',story.towerBonus&&story.sortBonus?'Durchsage: „Flug TED 141 nach Mallorca verspätet sich. Der Kapitän schläft im Koffer.“':'Diana per Funk: „Martin? Ich habe noch den Rückflug gebucht.“');
    const t=calm?1:clamp((elapsed-(outside?2.6:0))/5,0,1);
    const portraitEnd=camera.aspect<.9;
    camera.fov=54;camera.updateProjectionMatrix();
    const eye=outside?{x:-6.94+t*.64,z:-39.7+(portraitEnd?4.68:3.72)-.4*t}:
      {x:(portraitEnd?-2.72:-3.82)+t*.28,z:jetZ+.19};
    general.update({player:eye,stage:8,search:false,time:clock+elapsed,gateTime,carrying:true,talking:t<.74,outside});
    caseMesh.visible=!outside;
    if(outside){
      production.update(clock+elapsed,stage,story,eye,quality,true);
      scenery.update(clock+elapsed,stage,story,eye,quality,true,calm||elapsed>4.25);
      caseMesh.position.set(-7.64,0,-39.5);caseMesh.rotation.y=.19;
      camera.position.set(eye.x,1.33,eye.z);
      const reveal=calm?1:clamp((elapsed-4.3)*.76,0,1);
      camera.position.y+=.54*reveal;
      const screen=$('brief').classList.contains('closing')?0:1;
      camera.lookAt(-6.94-screen*(portraitEnd?.23:Math.min(1.24,camera.aspect*.57))-(story.rescued?.01:.3)*reveal,
        portraitEnd&&screen?.27:.8-.21*reveal,-39.7);
      if(elapsed<=8.55)label('intro',elapsed<5.3?'Martin: „Und was ist jetzt eigentlich in dem Koffer?“':
        story.rescued?'General Ted: „Thunfisch für zwei. Die Kleine bleibt bei mir.“':
        story.found===63?'General Ted: „Sechs Akten. Und keine einzige Speisekarte.“':
        story.route==='cafe'?'General Ted: „Ein Lachsmenü. Die Crew hat sogar an die Milch gedacht.“':
        'General Ted: „Thunfisch. Im Angebot.“');
    }else{
      caseMesh.position.set(-6.45,rise,jetZ-.71);caseMesh.rotation.y=1.22;
      camera.position.set(eye.x,rise+1.27,eye.z);
      camera.lookAt(-6.89,rise+(portraitEnd?.35:.99),jetZ+(portraitEnd?0:Math.min(1.25,camera.aspect*.57)));
    }
    endSpeech();
    canvas.style.opacity=calm?'1':String(clamp(Math.abs(elapsed-2.6)*4,0,1));
    apron(ms*.001,player,calm,quality===0);
  }else if(mode==='intro'){
    const narrow=innerWidth<innerHeight,t=calm?0:ms*.001;
    camera.fov=narrow?54:42;
    camera.setViewOffset(innerWidth,innerHeight,narrow?0:-innerWidth*.22,narrow?innerHeight*.205:0,innerWidth,innerHeight);
    const sweep=calm?0:Math.pow(Math.max(0,Math.sin(t*.43)),8);
    ambient.intensity=1.72+sweep*.21;sun.intensity=1.55+sweep*.6;general.portrait(t);apron(t,player,calm,quality===0);
    scenery.update(t,0,story,player,quality,true);
    production.update(t,0,story,player,quality,true);
    camera.position.set(-6.87+.15*Math.sin(t*.33),narrow?1.19:1.09,-39.7-(narrow?2.68:2.75)-Math.sin(t*.24)*.061);
    camera.position.x+=.088*Math.sin(t*.23);camera.position.y+=.039*Math.sin(t*.39);
    camera.lookAt(-6.89,narrow?1.24:1.02,-39.7);
    dispatch(t);
  }
  if(mode==='play'||(mode==='won'&&ms-finishTime<11300)||(mode==='intro'&&!calm)||frame<2){
    const sceneClock=mode==='intro'?ms*.001:mode==='won'?clock+(ms-finishTime)*.001:clock;
    life(sceneClock,stage,story,quality,mode,(ms-finishTime)*.001);
    sequence(sceneClock,stage,story,player,quality,general,foes,mode);
    terminalFX(sceneClock,stage,story,quality,mode,mode==='play'?currentTask():null,action);
    team(sceneClock);
    setpieces(sceneClock,mode==='play'?stage:-1,story,quality,player);
    const drive=mode==='play'&&stage===0&&!calm&&story.briefing&&!story.skip?(introClock()-2.4)/2.8:-1;
    convoy(camera,drive);
    const missionScene=mode==='play'?story:{};
    towerSet(missionScene,sceneClock);hallSet(missionScene,sceneClock);
    const departure=mode==='won'&&!calm?(ms-finishTime)*.001:-1;
    const takingOff=departure>=0&&departure<=2.6;
    airside(missionScene,sceneClock,quality,takingOff?departure*1.42:-1);
    if(takingOff){
      const t=departure*1.42,x=-18+t*10+t*t*1.32,y=rise+3.24+Math.max(0,t-1.04)**2*2.06;
      camera.fov=camera.aspect<.9?78:54;camera.updateProjectionMatrix();
      camera.position.set(x*.57+7,(camera.aspect<.9?19:7)+t*.59,operation.base.apron-38+(camera.aspect<.9?39:24));
      camera.lookAt(x,y,operation.base.apron-38);
      scene.fog.color.setHex(0xf0be8b);scene.fog.density=.009;
    }
    light(sceneClock,player,quality,stage,preference==='3',story);
    if(missionScene.sector){
      const dark=story.sector==='tower'&&story.beat===1;
      ambient.intensity=dark?.52:1.74;sun.intensity=dark?.28:1.65;
      scene.fog.density=story.sector==='apron'?.018:.011;
      scene.fog.color.setHex(dark?0x182432:0x808e98);
    }
    if(mode==='play'||mode==='intro')details94.tick(dt,sceneClock,mode==='intro'?-1:stage,story,quality);
    renderer.render(scene,camera);
    if(!$('boot').hidden)$('boot').hidden=true;
  }
  frame++;
  requestAnimationFrame(draw);
}
window.addEventListener('resize',()=>{sampleTime=samples=0;resize();renderer.render(training?trainingRoom.scene:scene,camera);});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();live=false;mode='error';unavailable();});
window.addEventListener('pageshow',e=>{if(e.persisted&&mode==='play')overlay('pause');});
$('go').disabled=false;$('go').textContent='Mission starten   →';
$('help').textContent=mobile?'Links laufen · rechts umsehen · ◇ Ziel und Karte · ⇄ wechseln':'WASD laufen · Shift sprinten · Leertaste springen · X ducken · Q wechseln · F aufnehmen · C zielen · R laden · G Dosenknall · B Blitzpfote · I ansehen · T Ted · Tab Ziel und Karte · Esc Pause';
let racing=false;
const dispatch=boardingDispatch({$,book,chapters,calm,say,stopVoice:()=>radio.cancel(),click:()=>{if(context)sound(690,480,.045,.022);},
  startRace:()=>{restoring=null;practice=false;racing=true;mode='intro';play();}});
general.uniform(book.profile().finish);
$('uniforms').addEventListener('click',()=>{general.uniform(book.profile().finish);frame=0;});
reset();resize();requestAnimationFrame(draw);
})();
