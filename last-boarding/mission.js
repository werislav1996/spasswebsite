// Operation Last Boarding · standalone airport campaign.
(() => {
'use strict';
const $=id=>document.getElementById(id), T=window.THREE, canvas=$('scene');
function unavailable(){
  $('boot').hidden=true;$('brief').classList.remove('landing');
  document.exitPointerLock?.();
  document.querySelector('.settings').hidden=true;
  for(const id of ['controls','touch','look','hud','go'])$(id).hidden=true;
  $('brief').hidden=false;$('intro').textContent='Call of Teddy: Last Boarding braucht WebGL 2. Über „Spiele“ kommst du zur Auswahl zurück.';
  $('help').textContent='';
}
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});}
catch(e){unavailable();return;}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.055,180);
const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const motionPreference=matchMedia('(prefers-reduced-motion:reduce)');
let calm=motionPreference.matches;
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
const contacts=boardingContacts(T),fittings=boardingFittings(T,paper,scene);
const fixtures=boardingFixtures(T,scene,contacts);
const geometryLevels=[],batches=new Map(),blocks=[],solid=new T.MeshLambertMaterial(),bright=new T.MeshBasicMaterial();
const temp=new T.Object3D(),navy=0x142c44,steel=0x536877,cream=0xf7f1df,teal=0x006d79,gold=0xffb62b;
function part(shape,x,y,z,w,h,d,col,rx=0,ry=0,rz=0,lit=true){
  const key=shape.id+'-'+lit;
  if(!batches.has(key))batches.set(key,{shape,mat:shape===fittings.leaf?fittings.foliage:lit?solid:bright,items:[]});
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);temp.updateMatrix();
  // Rigid scenery only. Decorative leaves, runway markings and sky are permeable.
  const rigid=(lit||col===0xfff9da)&&shape!==fittings.leaf&&Math.abs(x)<34&&z>=-36&&z<=22&&y<9&&
    (h>=.046||w>.3&&d>.3&&h>=.03)&&!(x>=-7.62&&x<=-4.38&&z< -19.11&&z> -27.91&&y>=2.55&&y<5.95);
  const form=shape===cube?'box':shape===ball?'sphere':'cylinder';
  const fixture=fixtures.capture(temp.matrix,rigid,form);
  if(rigid&&!fixture?.item.animated)contacts.add(temp.matrix,form,null,col);
  batches.get(key).items.push([temp.matrix.clone(),new T.Color(col),fixture]);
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
  for(const {mesh,index,color,bank,fixture} of tubes){
    const dark=fixture?.item.state||state===1||state===2&&bank;
    mesh.setColorAt(index,dark?darkTube:color);mesh.instanceColor.needsUpdate=true;
  }
}
const darkTube=new T.Color(0x455160);
function bake(){
  for(const {shape,mat,items} of batches.values()){
    const mesh=new T.InstancedMesh(shape,mat,items.length);
    const hinged=[];
    items.forEach(([matrix,color,part],i)=>{
      mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);
      if(part){
        fixtures.bind(part,mesh,i,color);
        if(part.solid&&part.item.animated)hinged.push(i);
      }
    });
    if(hinged.length)contacts.track(mesh,hinged,true);
    if(mat===bright&&shape===cube)items.forEach(([m,color,fixture],index)=>{
      if(m.elements[13]>6.85&&color.getHex()===0xfff9da)
        tubes.push({mesh,index,color,fixture,bank:m.elements[12]<0});
    });
    const retracting=[];
    if(shape===cube)items.forEach(([matrix],index)=>{
      const x=matrix.elements[12],y=matrix.elements[13],z=matrix.elements[14];
      if(x>=-7.62&&x<=-4.38&&z< -19.11&&z> -27.91&&y>=2.55&&y<5.95)
        {bridgeParts.push([mesh,index,matrix]);retracting.push(index);}
    });
    if(retracting.length&&mat===solid)contacts.track(mesh,retracting);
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
function lamp(x,y,z,w,d){
  const reactive=y>6.85&&Math.abs(z)<22;
  if(reactive)fixtures.begin('lamp',x,y,z,'metal');
  box(x,y,z,w,.06,d,0xfff9da,0,0,0,false);
  if(reactive)fixtures.end();
}
function plant(x,y,z){
  const base={x,z,radius:.42};
  fixtures.begin('pot',x,y,z,'wood',base);
  shadow(x,y,z,1.75,1.5);
  round(x,y+.34,z,.77,.68,.77,0x956541);
  round(x,y+.69,z,.84,.095,.84,0xd4ad7a);
  round(x,y+.731,z,.721,.03,.72,0x302c24);
  round(x,y+.044,z,.789,.064,.789,0x41312c);
  round(x,y+.59,z,.795,.052,.795,0x37494a);
  round(x,y+.554,z,.787,.015,.787,0xf0bc67);
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12;
    box(x+.384*Math.cos(a),y+.308,z+.384*Math.sin(a),.022,.44,.026,0x76492f,0,-a);
  }
  for(let i=0;i<14;i++){
    let a=i*2.4;
    const length=.81+.46*Math.sin(i*17)**2,tilt=.28+.71*(i%5)/4;
    const off=.49*length*Math.sin(tilt);
    part(fittings.leaf,x+Math.cos(a)*off,y+.73+.47*length*Math.cos(tilt),z+Math.sin(a)*off,
      .78,length,.21+.057*(i%3),[0x439464,0x9bbb75,0x64ad76,0xbfd87c][i%4],0,-a,-tilt);
  }
  fixtures.end();blocks.push(base);
}
function seats(x,y,z,n){
  shadow(x,y,z,n*1.25,2.35);
  box(x,y+.37,z,n*.86,.12,.15,steel);
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*.86;
    const seat={x:u,z,w:.43,d:.42};blocks.push(seat);
    const loose=i===0&&y===0;
    if(loose)fixtures.begin('chair',u,y,z,'metal',seat);
    box(u,y+.47,z,.78,.13,.77,navy);
    box(u,y+.87,z-.37,.78,.82,.12,0x1d5368,-.14);
    orb(u,y+.535,z,.76,.088,.73,0x233c50);
    orb(u,y+.879,z-.295,.748,.771,.106,0x286072,-.14);
    box(u+.4,y+.67,z,.055,.07,.62,steel);
    orb(u+.4,y+.716,z,.088,.052,.568,0x303d42);
    if(i%2===0)box(u,y+.2,z,.1,.4,.55,steel);
    if(loose)fixtures.end();
    if(i===n-1&&z===13){
      box(u,y+.635,z,.52,.13,.446,0x713622);
      box(u,y+.707,z,.47,.024,.393,cream);
      fixtures.begin('case',u,y+.71,z-.22,'metal');
      box(u,y+.819,z,.52,.19,.446,0xb5623e);
      for(const q of [-1,1])box(u+q*.17,y+.819,z,.053,.204,.47,0x452f27);
      box(u,y+.951,z,.195,.075,.065,navy);
      fixtures.end();
    }
  }
}
function windowWall(x,y,z,w,h,angle=0,fragile=false){
  const glass=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0x73c9ef,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}));
  fittings.glass(glass,w,h);
  glass.position.set(x,y,z);glass.rotation.y=angle;scene.add(glass);contacts.track(glass);if(fragile)fixtures.pane(glass,x,y,z);if(z===-23.6)bridgePanes.push(glass);
}
function board(){
  const g=paper(1024,550);
  g.fillStyle='#0e2331';g.fillRect(0,0,1024,550);g.fillStyle='#eeb02e';g.fillRect(0,0,1024,100);
  g.fillStyle='#0e2331';g.font='900 59px Arial';g.fillText('↗  ABFLÜGE    /    DEPARTURES',28,72);
  const entries=['06:45   CT 091   ZÜRICH         A2','06:47   ME 430   WIEN           C4','06:53   TD 771   LISSABON       A8','06:58   TED 141  MALLORCA       B7','07:10   GT 220   MARTIN CITY    C1','07:15   PA 009   LONDON         B4'];
  entries.forEach((text,i)=>{g.fillStyle=i===3?'#006e6a':i%2?'#1b3547':'#122c40';g.fillRect(0,112+i*71,1024,68);
    g.font='bold 45px monospace';g.fillStyle=i===3?'#ffdf73':'#ffffff';g.fillText(text,28,163+i*71,966);});
  const screen=picture(g,7,2.65,4.72,5.6,3);
  const departures=g.getImageData(0,0,1024,550);
  // Update the canvas only on a change of flight status or pulse.
  let last=-1;
  return (seconds,index,evacuated)=>{
    const warning=index===2&&!evacuated;
    const n=(calm?0:Math.floor(seconds)%2)+(warning?6:index>=5?4:index>=2?2:0);
    if(n===last)return;
    g.putImageData(departures,0,0);
    if(warning){
      g.fillStyle='#082a30';g.fillRect(0,0,1024,550);
      g.fillStyle='#bb3523';g.fillRect(0,0,1024,102);
      g.fillStyle='#fff8e7';g.font='900 54px Arial';g.fillText('TERMINAL B    /    EVAKUIERUNG',29,72,961);
      g.fillStyle='#007452';g.fillRect(18,124,988,244);
      g.fillStyle='#ffffff';g.font='900 126px Arial';g.fillText('← AUSGANG',55,286,905);
      g.fillStyle='#b2ebcd';g.font='bold 41px Arial';g.fillText('Bitte den grünen Leuchten folgen',38,451,935);
      g.fillStyle='#fbdf87';g.font='bold 29px monospace';g.fillText('FLUG TED 141     /     GATE B7 GESPERRT',41,516,940);
    }else{
      g.fillStyle=index>=2?'#b32825':'#006e6a';g.fillRect(0,325,1024,68);
      g.fillStyle='#ffdf73';g.font='bold 45px monospace';
      g.fillText('06:58   TED 141  MALLORCA       '+(index>=5?'GO':index>=2?'! B7':'--'),28,376,965);
      g.fillStyle=n%2?'#ffe577':'#006e6a';g.fillRect(5,325,10,68);
    }
    last=n;screen.material.map.needsUpdate=true;
  };
}
// Two connected floors. The sloped walkway and the player use the same height function.
const rise=2.7,grade=rise/9,angle=Math.atan(grade);
function floorAt(z,x=0){
  if(z< -915.72&&z>=-917.6&&Math.abs(x+3.82)<1.94)return rise+.18+.14*Math.floor((-915.72-z)/.41);
  return clamp((4-z)*grade,0,rise);
}
box(0,-.16,12,32,.32,16,0xb2c0be);
box(0,rise-.16,-12,32,.32,14,0xc1ceca);
for(const [a,b,y] of [[4,20,0],[-19,-5,rise]]){
  // The floor shader draws the two-metre joints with distance filtering.
  // Duplicate strips narrower than a pixel flickered during forward motion.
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
    // Separate lower panes at the existing mullions. Rails and upper glass stay in place.
    if(b===20){
      windowWall(x,6.6,(a+b)/2,b-a,4.2,pi/2);
      windowWall(x,.5,(a+b)/2,b-a,1,pi/2);
      for(let u=a;u<b;u+=3){
        const length=Math.min(3,b-u);
        windowWall(x,2.75,u+length/2,length,3.5,pi/2,true);
      }
    }else windowWall(x,4.35,(a+b)/2,b-a,8.7,pi/2);
    for(const y of [1,4.5,7])box(x,y,(a+b)/2,.17,.14,b-a,steel);
    for(let z=a;z<b;z+=3)box(x,4.4,z,.22,8.8,.18,steel);
  }
  for(const z of [14,5,-7,-16]){
    round(.82*x,4.3,z,.85,8.6,.85,cream);round(.82*x,4.5,z,.88,.4,.88,teal);
    blocks.push({x:.82*x,z,radius:.44});
  }
}
fixtures.begin('fixed',0,4.35,20.1,'tile');
box(0,4.35,20.1,32,8.7,.2,teal);
fixtures.end();
sign('←   ANKUNFT    /    ARRIVALS',0,3,19.97,7,.83,'#102d46','#ffd16e',pi);
for(const x of [-9.15,9.15]){
  box(x,1,-.5,13.7,2,9,0x526170);
  box(x,2.38,-.48,13.7,.64,9,0xc7bca2);
  box(x,1.43,4.04,13.7,2.86,.13,navy);
  box(x,3.26,-5,13.7,.12,.14,steel);
  windowWall(x,3,-5,13.7,.6);
  // Opaque wayfinding panels screen the two staff approaches at the landing.
  // The central opening, handrails and reversible direction arrows stay clear.
  const sx=Math.sign(x)*4.55,left=x<0,board=paper(768,336);
  box(sx,3.82,-5.04,4.55,2.24,.12,navy);
  box(sx,4.95,-5.04,4.61,.065,.18,steel);
  board.fillStyle='#0d2b42';board.fillRect(0,0,768,336);
  board.fillStyle='#ffbd35';board.fillRect(0,0,768,8);
  board.font='bold 39px Arial';board.fillText('TED   /   TERMINAL    B',38,77);
  board.fillStyle='#f7f1df';board.font='900 94px Arial';
  board.fillText(left?'←  LOUNGE':'CAFÉ  →',36,201,688);
  board.fillStyle='#09737b';board.fillRect(0,244,768,92);
  board.fillStyle='#ffffff';board.font='bold 44px Arial';
  board.fillText(left?'GATES   B1 – B7':'DUTY FREE    /    SHOPS',39,305,684);
  picture(board,sx,3.88,-4.965,4.48,1.97);
  sign(left?'↓   CHECK-IN':'↓   AUSGANG',sx,4.11,-5.113,4.24,.74,'#006d79','#ffffff',pi);
}
for(const x of [-2.24,2.24,0]){
  box(x,2,-.5,.13,1.25,Math.hypot(9,rise),steel,angle);
  box(x,2.66,-.5,.17,.11,Math.hypot(9,rise),navy,angle);
}
// Moving treads and nosings share two draw calls.
const stairs=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:0x72808a,map:fittings.tread}),30);
const edges=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:0xffb331}),30);
scene.add(stairs,edges);contacts.track(stairs);
const directionSigns=[];
function escalator(seconds,descending=false){
  for(const arrow of directionSigns)arrow.rotation.z=descending?pi:0;
  if(calm&&seconds>0)return;
  const offset=calm?0:((seconds*(descending?-1.7:1.7))%.3+.3)%.3;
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
  directionSigns.push(sign('↑',x,3.72,3.98,1,.85,'#ffbd35','#14283b'));
  box(x,6.28,3.9,.04,4.29,.04,navy);
}
sign('↑   GATES  B1 – B9    /    ABFLUG',0,4.87,3.99,8.4,1.04,'#092841','#ffca54');
for(let i=0;i<4;i++){
  let x=-11+i*2.43;
  fixtures.begin('fixed',x,0,9.2,'metal');
  block(x,9.2,2.34,1.2,1.08,teal);box(x,1.12,9.2,2.4,.1,1.29,cream);
  fixtures.end();
  const display=fixtures.begin('screen',x-.36,1.4,9.18,'screen');
  box(x-.36,1.4,9.18,.72,.48,.07,navy);
  fixtures.end();
  fittings.station(x,i);
  const failed=paper(256,144);
  failed.fillStyle='#0c1720';failed.fillRect(0,0,256,144);
  for(let j=0;j<18;j++){
    failed.fillStyle=j%3?'#203a48':'#453636';failed.fillRect(j*71%80,j*8,191,3);
  }
  failed.fillStyle='#ffbf6c';failed.font='bold 19px monospace';failed.fillText('0'+(i+1)+' / KEIN SIGNAL',27,82);
  display.mesh=picture(failed,x-.36,1.4,9.262,.66,.4);display.mesh.visible=false;
  box(x,3.02,9.18,2.35,.79,.21,navy);
  sign('0'+(i+1)+'   CHECK-IN',x,3.02,9.3,2.28,.76,'#056975','#ffffff');
  for(let k of [-.93,.93])box(x+k,5.99,9.2,.035,5.6,.035,steel);
  box(x,.34,9.81,2.34,.09,.04,gold);
}
sign('✈    TED AIRWAYS',-8.6,2.04,4.14,7.3,1.24,'#004952','#ffdc7d');
sign('GEPÄCK   /   BAGGAGE',-9,.72,4.14,5,.62);
block(7,4.34,5.7,.72,4.2,navy);const updateBoard=board();
// Only marked rails have a checked landing on both sides.
const vaultBars=[];
for(const [x,z] of [[3.1,13.33],[-2.21,16.45]]){
  fixtures.begin('fixed',x,0,z,'metal');
  block(x,z,1.56,.48,.73,steel);
  vaultBars.push(blocks.at(-1));
  box(x,.743,z,1.58,.044,.49,gold);
  for(const side of [-1,1]){
    sign('↑     ↑     ↑',x,.47,z+.245*side,1.27,.31,'#ffbd35','#14283b',side<0?pi:0);
    for(const d of [-.72,.72])box(x+d,.36,z+side*.232,.06,.71,.052,navy);
  }
  fixtures.end();
}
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
const callButton={x:-3.3,y:4,z:jetZ-.95,depth:.13};
box(callButton.x,callButton.y,callButton.z,.27,.23,callButton.depth,0xffc037,0,0,0,false);
const facilities={T,scene,contacts,box,round,orb,block,sign,picture,paper,shadow,lamp,plant,windowWall,steel,cream,navy,teal,gold,rise,jetZ};
const weather=boardingTerminalWeather(facilities,fixtures,calm);
const instruments=boardingInstruments($);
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
const character=createTerminalCast(T,scene,portrait,contacts);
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
    x=.92;z=13.5;face=-.53; // Keep Lara alongside the rail and clear of the approach.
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
    x=-11.36;z=operation.base.apron+13-k*9;face=k<1?Math.PI:.92;speed=k<1?1:0;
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
  const covering=s.laraCover&&t-s.laraCover<.76;
  ally.pose({time:t,move:speed,calm,talking:t<s.laraUntil,reach:covering?.95:reach,listen:lookAtTed&&t<tedTalking,flinchTeam:reaction.flinch,recover:reaction.recover});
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
  ...boardingAction.extras,...boardingAction.reinforcements
].map(([role,x,z,range,stage,end,maxHp,tempo,event,offset=0,cue])=>({
  cue,arrived:0,
  sector:Object.hasOwn(operation.base,event)?event:null,role,x,z,originZ:z,range,stage,end,maxHp,tempo,event,offset,start:x,mesh:character(role,roleGear[role]),
  shade:shadow(x,floorAt(z),z,1.6,.93),captain:role==='captain',goal:new T.Vector3()
}));
for(const f of foes)f.approach=boardingField.approach(f);
const captain=foes.find(f=>f.captain),commander=foes.find(f=>f.role==='commander');
const clearance={guard:.74,ted:.7,traveller:.64};
const airportAI=createAirportAI({foes,walkable,sight,visible:clearShot,reserved:(x,z)=>moves.reserved(x,z,clearance.guard)});
const passingDiana=character('captain',3,true);
function cameo(){
  if(story.liveIntro&&stage<2&&!film.name){
    film.liveTheft(clock,true,calm);return;
  }
  const shop=story.route==='shop'||story.route==='cafe';
  const speaking=clock<dianaTalk;
  if(stage===7&&story.concession&&clock-story.concession<4.65){
    const dt=clock+film.time-story.concession;
    const side=calm?1:clamp((dt-1.74)/1.4,0,1);
    passingDiana.position.set(9.82+side*.56,rise+1.02,jetZ+.04-side*.85);
    passingDiana.rotation.y=-pi/2+side*.61;
    passingDiana.visible=film.name==='surrender'||player.x<9.39;
    passingDiana.pose({time:clock,calm,talking:speaking,move:side>0&&side<1?.76:0,reach:calm?.5:Math.sin(Math.min(1,dt/3.1)*pi)});
    return;
  }
  if(stage===2&&!story.evacuated&&clock+film.time-story.alarm<3.4){
    const t=calm?0:clock+film.time-story.alarm;
    passingDiana.visible=true;
    passingDiana.position.set(2.65-t*.81,1.02,6.08-t*.35);
    passingDiana.rotation.y=Math.atan2(player.x-passingDiana.position.x,player.z-passingDiana.position.z);
    passingDiana.pose({time:clock,move:calm?0:.86,calm,talking:speaking,reach:story.liveIntro?1:0});
    if(story.liveIntro)film.liveTheft(clock,false,calm);
    return;
  }
  if(story.liveIntro&&stage===2){
    passingDiana.visible=false;film.liveTheft(clock,false,calm);
  }
  const chase=film.name==='pursuit';
  const elapsed=story.pursuitDone?clock-story.pursuitDone+2.88:chase?film.time:0;
  passingDiana.visible=stage===4&&!story.sector&&!!story.route&&elapsed<5.9&&(!story.pass||chase)&&player.z<-6.3;
  if(!passingDiana.visible)return;
  const run=clamp(elapsed/2.88,0,1),step=run*run*(3-2*run),leave=clamp((elapsed-2.88)/3,0,1);
  const x=shop?20.94+2.92*step-4.65*leave:-12.76+2.3*step-4.81*leave;
  const z=shop?-16.65-leave*1.94:-17.98-.29*leave;
  passingDiana.position.set(x,rise+1.02,z);
  passingDiana.rotation.y=(.43-1.11*step)-1.42*clamp(leave*4,0,1);
  passingDiana.pose({time:clock+elapsed,move:calm?0:Math.sin(run*pi)+Math.min(1,leave*6),
    calm,talking:speaking,reach:Math.sin(run*pi)*.58});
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
const ted=boardingTed({walkable,floorAt,foes,sight:clearShot,reserved:(x,z)=>moves.reserved(x,z,clearance.ted),
  obstacles:a=>boardingField.obstacles(a,player,story,clock,stage,foes,ally.visible?ally.position:null,environment.crowd(),calm),
  assist(f){
    if(f.captain&&story.turbulence&&!story.intercept)return;
    const partner=ally.visible&&Math.hypot(ally.position.x-f.x,ally.position.z-f.z)<9&&clearShot(ally.position.x,ally.position.z,f.x,f.z);
    f.brain.stagger=Math.max(f.brain.stagger,clock+(partner?.94:.57));
    f.brain.colleague=Math.atan2(ted.a.x-f.x,ted.a.z-f.z);f.brain.listen=clock+.42;
    f.marked=clock+2.1;f.wait=Math.max(.81,f.wait);f.locked=false;
    stats.support=(stats.support||0)+1;
    if(partner){story.laraCover=clock;stats.cover=(stats.cover||0)+1;}
    if(!f.captain&&f!==commander&&f.hp>1){f.hp--;f.reaction=clock;f.flash=.09;}
    sound(701,355,.088,.026);
  },
  stepSound(a,p){
    const x=a.x-p.x,z=a.z-p.z,d=Math.hypot(x,z);
    if(d<8)mix?.step(a.z<-28&&!story.sector?3:1,Math.sin(Math.atan2(x,-z)-p.yaw),.12,.39/(1+d*.4),!clearShot(p.x,p.z,a.x,a.z));
  }
});
function deployTed(saved){
  const start=story.sector?{tower:[.87,-296.18],hall:[-5.77,-609.57],apron:[-8.81,-886.65]}[story.sector]:
    stage>=6?[-6.57,jetZ]:stage===5||story.sorted?[-4.67,-17.52]:stage===4?[.67,-6.44]:
    stage===3?[-1.05,4.74]:stage===2?[5.46,6.12]:stage===1?[-4.52,10.88]:[-1.24,13.43];
  ted.reset(...start,stage===0?.33:pi,saved);
}
function chooseRoute(route){
  if(mode!=='play'||stage!==4||story.route||story.sector||film.name)return;
  story.route=route;story.entryShots=stats.shots;
  if(route==='shop')order('shops');
  else message('Lara · Links durch die Lounge. Ohne Schuss bleibt die Verstärkung unten.',3.6);
  $('junction').hidden=true;updateObjective();saveProgress();
}
$('goLounge').onclick=()=>chooseRoute('lounge');
$('goCafe').onclick=()=>chooseRoute('shop');
const service=boardingField.service;
function chooseReturn(path){
  if(mode!=='play'||film.name||story.returnGuide||!service.open(stage,story))return;
  story.returnGuide=path;
  $('junction').hidden=true;updateObjective();
  if(path==='hall')order('west');
}
$('goHall').onclick=()=>chooseReturn('hall');
$('goService').onclick=()=>chooseReturn('service');
// A second touch while steering may not produce a synthetic click.
$('junction').addEventListener('pointerup',e=>{
  if(e.pointerType==='touch'&&e.target.matches('button')&&document.elementFromPoint(e.clientX,e.clientY)===e.target)e.target.click();
});
function endingVariant(){
  if(story.rescued)return 'Thunfisch für zwei. Die Kleine bleibt bei mir.';
  if(story.found===63)return 'Sechs Akten. Und keine einzige Speisekarte.';
  if(assisted()===2)return 'Mia und Leo sind in Sicherheit. Zwei Plätze am Tisch, Martin.';
  if(story.route==='cafe')return 'Ein Lachsmenü. Die Crew hat sogar an die Milch gedacht.';
  if(story.stealth)return 'Lounge, lautlos. Jetzt öffnen wir die Dose sehr laut.';
  return stats.retries?'Thunfisch. Im Angebot.':'Direktflug zum Napf. Ich befördere dich, Martin.';
}
const film=boardingDirector({T,scene,camera,character,general,diana:passingDiana,caseMesh,production,convoy,airside,
  voice(who,text,duration){message(who+' · '+text,Math.max(.1,duration),false,true);},
  fx(cue){
    if(cue==='glass')mix?.soundscape?.alarm();
    else if(cue==='variant')message('General Ted · '+endingVariant(),3,false,true);
    else if(cue==='joke'||cue==='rise')mix?.sting(cue);
    else if(cue==='go')chime();
    else {const args={motor:[52,125,1.7,.064],lock:[672,138,.16],glass:[2550,434,.26],siren:[383,735,.93]}[cue];sound(...args);}
  },
  finish(id){
    story.reel='';$('skipFilm').hidden=true;$('hud').classList.remove('cinematic');
    radio.cancel();noticeUntil=tedTalking=dianaTalk=0;$('notice').replaceChildren();canvas.style.opacity='1';
    if(id==='intro'){
      story.introduced=story.skip=true;
      ted.reset(-1.96,13.75,-1.15);
      Object.assign(ted.a,{phase:21.67,walk:.77,vx:-1.82,vz:.81});
      order('desk');
    }
    if(id==='alarm'){
      story.alarm=clock-2.72;story.siren=story.glassAt=story.alarmPlayed=true;
      message('Diana · Der Kurier hat eure Frachtpapiere. Viel Spass bei der Kontrolle!',2.32);
    }
    if(id==='pursuit')story.pursuitDone=clock;
    if(id==='lift'){story.liftOpen=true;story.entered=clock-2.5;}
    if(id==='decoy'){story.opened=story.jamAt=clock-5.47;order('jam');}
    if(id==='boarding'){story.dockedAt=clock-1.46;order('detach');}
    if(id==='challenge'){story.challenged=clock;captain.wait=2;stamp('01   /   DIANA IN DECKUNG');}
    if(id==='surrender'){story.concession=clock-2.16;crewCall('surrender94');}
    if(id==='ending'){
      finishTime=performance.now();frame=0;overlay('won');return;
    }
    pointCamera();updateObjective();
  }
});
function startFilm(id){
  wipe?.cancel();$('transferShot').hidden=true;story.reel=id;clear();radio.cancel();noticeUntil=tedTalking=dianaTalk=0;$('notice').replaceChildren();
  $('skipFilm').hidden=false;film.start(id,calm||story.race||story.practice);
}
$('skipFilm').onclick=()=>film.skip();
function fieldHUD(){
  const a=ted.a,f=foes[a.mark],tag=$('tedMark');
  const choose=service.open(stage,story)&&!story.returnGuide&&player.x>18&&player.z< -14.5;
  $('junction').hidden=training||stage!==4||!!story.sector||!!film.name||!!story.route&&!choose;
  $('goHall').hidden=$('goService').hidden=!choose;
  $('goLounge').hidden=$('goCafe').hidden=choose;
  $('bearingHit').hidden=hurt<=0||!Number.isFinite(player.hitBearing);
  if(!$('bearingHit').hidden)$('bearingHit').style.transform='translate(-50%,-50%) rotate('+(player.hitBearing-player.yaw)+'rad)';
  tag.hidden=true;
  if(f?.mesh.visible&&f.hp>0&&f.marked>clock&&f.lineClear){
    target.copy(f.mesh.position);target.y+=1.22;target.project(camera);
    tag.hidden=target.z>1||Math.abs(target.x)>.97||Math.abs(target.y)>.94;
    tag.style.left=(target.x+1)*50+'%';tag.style.top=(1-target.y)*50+'%';
  }
  const boss=stage===6&&story.boarding===2;
  $('phase').hidden=!boss;
  if(boss)label('phase',shielded()?'02   /   DECKUNG · LÜCKE ABWARTEN':story.lastCall?'04   /   COCKPIT':story.turbulence&&!story.intercept?'03   /   NOTRIEGEL':story.intercept?'03   /   GANG FREI':'02   /   DIANA   '+captain.hp+' / 8');
}
let search=false,action=0,tedTalking=0,dianaTalk=0,returnStart=0,searchStart=0;
const baggage=['Gelben Koffer an Band 01 prüfen',0,0,2.33];

// Story state is copied at each checkpoint. No other game reads these values.
const environment=airportEvents(facilities,calm,(x,z)=>moves.reserved(x,z,clearance.traveller));
const scenery=createBoardingScene(facilities,calm);
const finds=scenery.finds;
bake();contacts.seal();
const ambient=scene.children.find(o=>o.isHemisphereLight);
let story,stampEnd=0,beat=-1,beatTime=0;
function newStory(){
  return {pop:2,star:2,towerDone:false,sorted:false,towerBonus:false,sortBonus:false,alarm:0,escort:0,evacuated:false,route:'',pass:false,hold:0,gate:false,boarding:0,turbulence:0,
    radio:0,deskDelay:0,assist:0,intercept:false,found:0,rescued:false,curtain:0,practice:false,level:settings.difficulty};
}
const escortTask=['Begleite Ted und die Reisenden zum Ausgang',4,7.18,6.8];
const routeTasks={
  service:['Servicetür zum Tower · bei Grün eintreten',service.x,service.z,.58],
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
  const event=boardingField.task(stage,story,player,clock,foes);
  if(event)return event;
  if(story.sector){
    const goal=operation.task(story);
    if(story.sector==='apron'&&story.beat===3&&commander.hp>0)goal[0]='Kommandantin Diana an der Treppe stoppen';
    if(story.sector==='apron'&&!story.beat){goal[0]='Bei Ted auf den Gepäckschlepper steigen';goal[2]=-894.39;goal[3]=1.16;}
    return goal;
  }
  if(search)return baggage;
  if(stage===2&&!story.evacuated){
    escortTask[1]=4.05-story.escort*.925;
    return escortTask;
  }
  if(stage===4){
    if(!story.route)return routeTasks.desk;
    // A route selection only changes guidance. Both physical exits stay usable.
    if(service.open(stage,story)&&player.x>18&&player.z< -14.5&&
       story.returnGuide==='service')return routeTasks.service;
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
  const outage=calm?0:stage===6&&story.turbulence?Math.max(0,1-(clock-story.turbulence)/2.4)*.38*(.5+.5*Math.sin(clock*17)):
    stage===2&&!story.evacuated?Math.max(0,1-Math.abs(clock+film.time-story.alarm-1.18)*2.85):0;
  const flicker=-outage*1.26;
  const age=clock+film.time-story.alarm;
  tubePower(stage===6&&outage>.18?2:stage!==2||calm||age<.93||age>2.86?0:age<1.57?1:2);
  scene.fog.density=plane?.017:stage===2?.022:stage===4?.018:.014;
  scene.fog.color.setHex(plane?0x857570:alarm?0xa5a5a1:0xd3c6bc);
  $('fx').style.setProperty('--blackout',String(outage*.78));
  ambient.intensity=(plane?1.36:alarm?1.58:1.98)+flicker;
  sun.intensity=(plane?1.12:alarm?1.64:2.19)-outage;
  weather.tick(story,stage,player,clock+film.time,decorTier(),mix?.soundscape);
  production.update(clock,stage,story,player,quality);
  setDressing(clock,stage,story,player,quality===0);cameo();
  scenery.update(clock+film.time,stage,story,player,quality);
  environment({story,foes,time:clock+film.time,p:player,stage,alarm:story.alarm,escort:story.escort,gate:story.gate,
    opening:stage===6?story.curtain:story.hold/holdLength(),boarding:story.boarding,
    interlude:story.turbulence?clock-story.turbulence:0,low:quality===0});
}
function score(){
  const combat=foes.some(f=>f.mesh.visible&&f.hp>0&&f.lineClear);
  const chase=stage===2&&story.chase&&!story.documents||stage===3;
  mix?.scene(story.ride?.active?'drive':chase?'chase':stage===6&&story.boarding===2?'finale':combat&&
    !story.sector&&stage>2?'fight':story.sector?(story.sector==='tower'?(story.beat===1?'power':'tower'):story.sector==='hall'?'sorting':'bridge'):stage===8?'home':stage>=6?story.lastCall?'runway':'cabin':stage===5?'bridge':
    stage===4?player.x< -16?'service':'gate':stage>=2?'alarm':'checkin');
  if(clock<beatTime)return;
  const intensity=chase||combat||story.ride?.active?3:stage<2?0:stage===8?1:stage===6||stage===4&&story.gate?3:2;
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
    story.remark='find';story.found|=1<<i;book.flag(i);chime();stride.grab();
    stamp('GEHEIMAKTE   /   '+countFinds(story.found)+' VON 6');
  }
  if(stage===2&&!story.evacuated&&!story.rescued&&Math.hypot(player.x+5.35,player.z-10.73)<1.9){
    story.rescued=true;story.remark='kitten';stride.grab('lift');chime();stamp('KATZE GEBORGEN');
    player.hp=Math.min(125,player.hp+25);
    message('General Ted · Ganz ruhig, Kleine. Du fliegst bei mir mit.',3.64);
  }
}
function countFinds(mask){let n=0;for(let v=mask&63;v;v&=v-1)n++;return n;}
function holdLength(){return (story.route==='cafe'?10:13)-(story.sortBonus?3:0);}
let wipe;
function transit(text){
  if(calm||story.race||film.name)return;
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

  if(name==='hall'){
    story.towerDone=true;story.towerBonus=clock-story.towerStart<=60;
    if(book.unlock(2,3))selector.refresh();
    order('belt');
  }
  if(name==='apron'){story.sortBonus=clock-story.hallStart<=60;order('outside');}
  if(!name){
    story.sorted=true;story.gate=true;story.called=false;story.unlatched=true;standDown();
    story.hold=0;message('General Ted · Brücke entriegelt. Mach rechts die letzte Durchsage!',4.28);
  }
  if(name==='tower'){story.towerStart=clock;story.liftOpen=false;}
  if(name==='apron')story.rideDone=false;
  if(name==='hall')story.hallStart=clock;
  Object.assign(player,{x,z:z+(operation.base[name]||0),yaw,pitch:0,vx:0,vz:0,lean:0,moving:0,sprint:0});
  clearEffects();drops.reset();stride.reset();gait.reset();presence.reset();focus(false);
  action=aimMix=0;airportAI.reset();
  deployTed();
  if(name==='tower')startFilm('lift');
  for(const f of foes)f.mesh.visible=f.shade.visible=false;
  const where={tower:'09   /   TOWER',hall:'02   /   FRACHTHALLE',apron:'04   /   VORFELD'};
  transit(where[name]||'B7   /   LETZTER AUFRUF');
  pointCamera();updateObjective();chapterCue();saveProgress(true);
}
function operationTick(dt,near){
  const k=story.sector,task=currentTask();
  if(story.ride?.active)return;
  if(k==='tower'&&story.beat===2&&clock<story.defendUntil){
    if($('objective').lastElementChild.textContent!==task[0])updateObjective();
    return;
  }
  if(k==='tower'&&story.beat===2&&!story.radarReady){
    story.radarReady=true;story.remark='radar';chime();updateObjective();
  }
  if(k==='hall'&&story.beat===0&&clock-story.entered<6.7)return;
  if(k==='apron'&&!story.beat&&near){
    if(Math.hypot(ted.a.x+7.9,ted.a.z+894.61)>1.04){
      if(clock>stampEnd)stamp('TED ÜBERNIMMT DAS STEUER',1.3);
      return;
    }
    story.beat=1;story.opened=clock;
    story.ride=boardingField.ridePose({start:clock,elapsed:0,motor:clock,active:true,tedX:ted.a.x,tedZ:ted.a.z,fromX:player.x,fromZ:player.z});
    player.yaw=pi/2;player.pitch=0;stride.reset();clear();chime();
    message('General Ted · Ich fahre. Du hältst uns die Flanken frei!',3);
    updateObjective();saveProgress();return;
  }
  if(k==='apron'&&story.beat===3&&commander.hp>0){
    if(near&&clock>stampEnd)stamp('KOMMANDANTIN DIANA   /   VORFELD SICHERN');
    return;
  }
  const duration=k==='hall'&&story.beat===3&&story.tedBelt?.26:task[4];
  if(duration?!approach(dt,near,duration):!near)return;
  if(task[4])stride.grab();
  if(story.beat+1===operation.beats[k].length){
    enterSet(k==='tower'?'hall':k==='hall'?'apron':null);return;
  }
  story.beat++;story.opened=clock;
  if(k==='tower'&&story.beat===1)story.blackAt=clock;
  if(k==='tower'&&story.beat===2){
    story.defendUntil=clock+(story.stealth?4.5:7)+(story.tedRadar?0:1.5);story.remark='tower';
    stamp('RADAR ONLINE   /   POSITION HALTEN',2);
  }
  if(k==='hall'&&story.beat===2){story.jamAt=clock;startFilm('decoy');}
  if(k==='hall'&&story.beat===4){
    story.restartAt=clock;story.dianaTag=true;
  }
  if(k==='apron'&&story.beat===2)story.chiefAt=clock;
  if(k==='apron'&&story.beat===3){
    story.commandAt=clock;
    stamp('KOMMANDANTIN DIANA   /   B7',2.5);
    sound(94,35,.68,.083);
  }
  if(task[5]==='ramp'){
    crewCall('chief');story.said_chief=clock;
    commander.spoken=true;commander.voiceUntil=noticeUntil;
  }else if(k==='hall'&&story.beat===4)crewCall('jam');
  else if(task[5]&&!film.name&&!(k==='hall'&&(story.beat===2||story.beat===3)))order(task[5]);
  if(k==='tower'&&story.beat===1){mix?.thunder();presence.impact(.7);sound(329,51,.55);}
  if(k==='hall'&&story.beat===4)stamp(story.tedBelt?'TED HÄLT DIE WEICHE   /   DIANA → B7':'GEPÄCKANHÄNGER   /   DIANA · TED 141 → B7',3.6);
  if(k==='hall'&&story.beat===2)sound(150,40,.55);
  if(k==='apron'&&story.beat===2){mix?.thunder();presence.impact(.58);}
  updateObjective();
  if(k==='tower'&&story.beat===2||k==='hall'&&story.beat===2||k==='apron'&&story.beat===2)saveProgress();
}
// Commit only once the hand reaches the object. Stepping away cancels it.
let handTarget=null;
function contactAt(near,dt,x,y,z){
  if(!near){handTarget=null;action=0;return false;}
  handTarget={x,y,z,until:clock+.28};
  action=Math.min(1,action+dt/.24);
  if(action<1)return false;
  action=0;return true;
}
function missionTick(dt,near){
  if(story.sector){operationTick(dt,near);return true;}
  discover();
  if(stage===2&&!story.evacuated){
    if(story.chase&&!story.bypass){
      if(!story.documents){
        const runner=foes.find(f=>f.cue==='runner');
        if(near){story.documents=true;story.caught=runner.hp>0;runner.hp=0;runner.fall=1;
          stamp('FRACHTPAPIERE GESICHERT');chime();stride.grab('ticket');updateObjective();}
      }else if(contactAt(near,dt,1.73,1.27,5.2)){
        story.bypass=clock;story.remark='safe';stride.grab();sound(230,760,.39);updateObjective();saveProgress();
      }
      return true;
    }
    if(clock-story.alarm>2.75){
      for(const guest of boardingTravellers){
        if(story[guest.key]||Math.hypot(player.x-guest.x,player.z-guest.z)>1.66)continue;
        story[guest.key]=clock;story.remark='aid';stride.grab();chime();
        story.thanks=guest.key;story.thanksUntil=clock+3.8;
        stamp(guest.name+' LÄUFT ZUM AUSGANG',2.8);
      }
      environment.evacuate(story,dt,near,foes);
    }
    if(environment.safe(story)===6){
      story.evacuated=true;story.evacuatedAt=clock;standDown();updateObjective();saveProgress();stamp('HALLE GERÄUMT   /   KONTROLLPUNKT');
      message('General Ted · Alle draussen. Nimm die Rolltreppe nach oben!',3);
    }
    return true;
  }
  if(stage===5){
    if($('objective').lastElementChild.textContent!==currentTask()[0])updateObjective();
    if(player.z<-29.53&&ted.a.z> -28.5){
      if(clock>stampEnd)stamp('TED KOMMT ÜBER DIE BRÜCKE',1);
      return true;
    }
    return player.z>-18.94;
  }
  if(stage===4){
    const task=currentTask();
    if($('objective').lastElementChild.textContent!==task[0])updateObjective();
    if(!story.route){
      if(player.x< -2.25||player.x>2.25)chooseRoute(player.x<0?'lounge':'shop');
      return true;
    }
    if(story.gate){
      if(!story.called){
        if(near){story.called=true;story.callAt=clock;stride.grab();chime();updateObjective();
          message('Durchsage · Letzter Aufruf für Flug TED 141 nach Mallorca, Gate B7.',4.5);}
        return true;
      }
      story.hold=Math.min(holdLength(),story.hold+dt*(story.tedGate?1.76:1.28));
      if(near&&story.hold>=holdLength()){story.gate=false;advance();}
      return true;
    }
    if(!story.pass){
      if(!near||story.route&&task!==routeTasks[story.route])return true;
      if(story.route==='shop'){story.route='cafe';story.shelfAt=clock;order('mole');}
      else if(approach(dt,near,.64)){
        story.pass=true;
        story.dianaPass=story.route;
        stamp(story.route==='cafe'?'KASSENBON   /   D. DIANA  ·  PERSONALAUFZUG':'LESEGERÄT   /   DIANA  →  PERSONALTRAKT',3.6);
        story.stealth=story.route==='lounge'&&stats.shots===story.entryShots;
        stride.grab('ticket');
        if(story.route==='cafe'){
          story.serviceAt=clock;
          message('Lara · Servicetür zum Tower! Bei Rot kommt heisser Dampf. Oder nimm die Halle.',4.8);
        }else order('west');
        chapterCue();saveProgress();
      }
      updateObjective();return true;
    }
    if(service.open(stage,story)){
      if(player.x<=18||player.z>=-14.5)story.returnGuide='hall';
      const trip=service.cross(stage,story,player,clock);
      if(trip){
        if(trip.damage){
          hurt=.43;regenDelay=5;presence.impact(.75);sound(1130,122,.43);
          stamp('HEISSDAMPF   /   −'+trip.damage+' HP',2.5);
        }
        if(trip.lost){overlay('lost');return true;}
        // Ted takes the concourse independently. His continuous route and world state stay intact.
        clearEffects();stride.reset();gait.reset();focus(false);action=aimMix=0;
        transit('SERVICE   /   PERSONALTRAKT');sound(185,57,.45);pointCamera();updateObjective();
        saveProgress(false,true);return true;
      }
      if(!story.staffEntry&&player.x< -16.65){
        story.staffEntry='hall';saveProgress(false,true);
      }
    }
    if(story.sorted){
      if(task===routeTasks.hallway)return true;
      if(near){story.gate=true;story.hold=0;story.unlatched=story.called=true;saveProgress();updateObjective();}
      return true;
    }
    if(story.beltJam){
      if(approach(dt,near,.5)){story.beltJam=false;story.beltReady=true;updateObjective();}
      return true;
    }
    if(task===routeTasks.lift||task===routeTasks.depot){
      if(near)handTarget={x:task[1],y:rise+1.18,z:task[2],until:clock+.2};
      if(approach(dt,near,.38))enterSet(task===routeTasks.lift?'tower':'hall');
    }else action=0;
    return true;
  }
  if(stage===6&&story.boarding<2){
    if(story.boarding===0&&approach(dt,near,.72)){
      story.boarding=1;clearEffects();
    }
    if(story.boarding===1){
      story.curtain=calm?1:Math.min(1,story.curtain+dt*1.2);
      if(story.curtain===1){
        story.boarding=2;updateObjective();startFilm('challenge');saveProgress();
      }
    }
    return true;
  }
  if(stage===6&&story.turbulence&&!story.intercept){
    if(!story.button&&contactAt(near,dt,callButton.x,callButton.y,callButton.z+callButton.depth/2)){story.button=clock;stride.grab();chime();updateObjective();}
    if(story.button&&(story.latched||clock-story.button>5)){
      story.intercept=true;player.yaw=pi/2;player.pitch=0;chime();updateObjective();
      message(story.latched?'General Ted · Die Kabine ist wieder frei. Diana wartet ganz vorne!':'Lara · Ich habe die Notentriegelung. Gang frei!');
    }
    return true;
  }
  return false;
}
function assisted(){return boardingTravellers.reduce((n,guest)=>n+Number(!!story[guest.key]),0);}
function timeToDeparture(){
  if(stage===5&&story.gateDeadline)return Math.ceil(story.gateDeadline-clock);
  if(!story.lastCall||stage!==6)return Infinity;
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
  const hold=stage===4&&story.gate,escort=stage===2&&!story.evacuated&&(!story.chase||story.bypass)&&clock-story.alarm>2.75;
  const remaining=timeToDeparture();
  const timed=Number.isFinite(remaining);
  const valve=currentTask()===routeTasks.service&&$('junction').hidden?service.phase(story,clock):null;
  $('timer').hidden=!(hold||escort||timed||valve);
  $('timer').classList.toggle('urgent',timed&&remaining<=15||!!valve?.hot);
  if(valve)label('timer',(valve.hot?'DAMPF −'+valve.damage+' HP':'FREI')+'   /   '+valve.left.toFixed(1)+' s');
  if(timed)label('timer',(stage===5?'BRÜCKE   /   ':'ABHEBEN   /   ')+Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'));
  if(escort){
    const far=Math.hypot(player.x-escortTask[1],player.z-escortTask[2])>=escortTask[3];
    label('timer',far?'ZURÜCK ZU TED':environment.safe(story)+' / 6 IN SICHERHEIT   ·   HILFE '+assisted()+'/2');
  }
  if(hold){
    label('timer',story.hold>=holdLength()?'B7   /   EINSTIEG FREI':'B7   /   BRÜCKE DOCKT AN');
  }
  const quiet=stage<2||!!film.name;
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
  if(stage===2&&!story.evacuated&&story.thanks&&story.thanksUntil>clock){
    const guest=boardingTravellers.find(g=>g.key===story.thanks);
    story.thanks='';
    if(guest){
      message(guest.name==='MIA'?'Mia · Danke, Martin! Ich schaffe das.':'Leo · Danke! Ich sehe den Ausgang!',2.45,true,false,boardingTravellerAt(guest,story,clock));
      return;
    }
  }
  if(stage===3&&!story.notedPair&&boardingTravellers.every(g=>boardingTravellerAt(g,story,clock).arrived)){
    story.notedPair=true;message('General Ted · Mia und Leo sind draussen. Gut gemacht, Martin.',4.1,true);return;
  }
  if(stage===4&&!story.sector&&story.pass&&!story.towerDone&&!story.readerReply&&story.stealth){
    story.readerReply=true;message('Diana · Immer noch hinter mir her, Martin? Dann bis am Gate.',4.4,true);return;
  }
  if(stage===4&&story.gate&&story.called&&!story.dianaGate&&story.hold>2.3&&story.hold<holdLength()-2){
    story.dianaGate=true;message('Diana · Die Brücke gehört mir. Du bist zu spät.',3.3,true);return;
  }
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
  }else if(stage===4&&s.gate&&s.hold>=holdLength())once('board');
  else if(stage===5&&player.z<-20)once('hurry');
  else if(stage===6&&s.turbulence&&!s.lastCall){
    if(!once('masks'))once('tin');
  }
}
function companionTalk(){
  if(story.sector||clock<noticeUntil||action)return;
  if(stage===6&&story.boarding===2&&story.intercept&&!story.lastCall&&!story.replyCall&&clock-story.turbulence>4.4){
    story.replyCall=true;line('reply');return;
  }
  if(stage===0&&story.liveIntro&&!story.firstOrder&&clock>3.95){
    story.firstOrder=true;order('desk');return;
  }
  if(stage===1&&!story.tappedRadio&&clock-objectiveSince>3.8&&Math.hypot(player.x-7,player.z-5.7)<9){
    story.tappedRadio=true;message('Sicherheit · Zugang B. Position halten. Auf mein Zeichen.',3.15);return;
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
// Only announce a live event. One-shot flags live on the mission snapshot,
// so taking a checkpoint never leaves a delayed audio callback behind.
function directions(){
  if(film.name||action||clock<noticeUntil||stage<2||stage>=6)return;
  if(stage===2&&!story.evacuated){
    if(story.liveAlarm&&!story.exposed&&clock-story.alarm>3.9&&!story.documents&&!story.bypass){
      story.exposed=true;
      message('Diana · Der Kurier hat eure Frachtpapiere. Viel Spass bei der Kontrolle!',3.85);return;
    }
    if(story.chase&&!story.bypass&&!story.exitPA&&clock-story.alarm>4.8){
      story.exitPA=true;
      message('Durchsage · Achtung. Bitte verlassen Sie die Ankunftshalle.',3.45);return;
    }
    if(story.bypass&&!story.unlockedPA&&clock-story.bypass>.46&&clock-story.bypass<6){
      story.unlockedPA=true;
      message('General Ted · Bleib bei mir, Martin! Wir bringen die Leute zum Ausgang.',3.6);return;
    }
  }
  if(stage===5&&story.bridgeAt&&!story.boardingPA&&player.z>-22){
    story.boardingPA=true;line('bridge');return;
  }
  if(story.race||story.ride?.active||clock<(story.nextWarning||0)||clock<(story.scanFlank||0))return;
  story.scanFlank=clock+.24;
  for(const f of foes){
    if(!f.hp||!f.mesh.visible||f.entry||f.brain.mode!=='flank'||!f.lineClear)continue;
    const x=f.x-player.x,z=f.z-player.z;
    if(x*x+z*z>110)continue;
    const side=x*Math.cos(player.yaw)+z*Math.sin(player.yaw);
    if(Math.abs(side)<1.7)continue;
    story.nextWarning=clock+13;
    message(side<0?'General Ted · Martin, links!':'General Ted · Martin, rechts!',1.54,true);
    stamp(side<0?'←   TED   /   GEFAHR VON LINKS':'TED   /   GEFAHR VON RECHTS   →',2.25);
    break;
  }
}
function standDown(){
  if(story.race||story.practice)return;
  story.regroupUntil=clock+3.2;
  story.regroupShots=stats.shots;
  for(const shot of shots)shot.mesh.visible=false;
}
function narrative(dt){
  score();
  directions();
  crewTalk();
  companionTalk();
  if(clock>=noticeUntil+1.08&&!action&&!film.name&&!story.lastCall){
    const aside=boardingBanter.next(story,ted.a,player,stage,clock,clock-lastProgress);
    if(aside)message('General Ted · '+aside,2.82,true);
  }
  if(stage===4&&!story.sector&&story.pass&&!story.doorGreen){
    if(!story.atReader&&Math.hypot(player.x+16,player.z+10.42)<3.1)story.atReader=clock;
    if(ted.a.task==='SCAN'&&ted.a.working>=.48||story.atReader&&clock-story.atReader>=.38){
      story.doorGreen=clock;story.remark='door';
    }
  }
  if(stage===4&&!story.sector&&story.route&&!story.pass&&!story.encounter&&
    Math.hypot(player.x-(story.route==='lounge'?-10.7:20.4),player.z+18.21)<7.4){
    story.encounter=clock;
    startFilm('pursuit');return;
  }
  if(stage===4&&!story.sector&&!story.pass&&story.encounter&&!story.replied&&clock>story.encounter+3.5&&clock>noticeUntil){
    story.replied=true;message('Martin · Diana! Das ist Teds Futter für die ganze Woche!',3.2);
  }
  if(stage===5&&!story.rolling&&player.z< -22&&clock>noticeUntil){
    story.rolling=true;line('rolling');
  }
  if(stage===0&&story.liveIntro&&!story.caseLifted&&clock>=.67){
    story.caseLifted=true;sound(672,138,.16);
  }
  if(stage===0&&!story.arrivalCall&&clock>8.2&&clock>noticeUntil&&!search){
    story.arrivalCall=true;story.arrivalAt=clock;message('Durchsage · Flug nach Mallorca. Bitte halten Sie Ihre Bordkarten bereit.',3.8);
  }
  if(stage===2&&!story.glassAt&&clock-story.alarm>1.64){
    story.glassAt=clock;
    if(!story.race&&!story.practice)mix?.soundscape?.alarm();
    if(story.liveAlarm&&!story.bypass)message('General Ted · Runter! Hinter den Schalter!',1.95);
    if(!calm)weather.impact({x:5.79,y:6.46,z:7.86},clock);
  }
  if(stage===4&&story.shelfAt&&!story.shelfHit&&clock-story.shelfAt>.8){
    story.shelfHit=true;sound(146,38,.28,.082);sound(670,130,.12,.018);
  }
  if(stage===4&&story.restartAt&&!story.cartBell&&clock-story.restartAt>.48){
    story.cartBell=true;sound(620,560,.21,.052);
  }
  if(stage===2&&!story.helpHint&&clock-story.alarm>6.3&&!story.evacuated&&assisted()<2){
    story.helpHint=true;stamp(assisted()?'NOCH EINE PERSON BRAUCHT HILFE':'ZWEI REISENDE BRAUCHEN HILFE',3.3);
  }
  if(stage===2&&!story.evacuated&&!story.clearing&&story.escort>12&&clock>noticeUntil){
    story.clearing=true;line('evacuate');
  }
  if(stage===2&&!story.siren&&clock-story.alarm>(story.liveAlarm?1.91:1.42)){
    story.siren=true;sound(390,742,.95,.066);
  }
  if(stage===2&&!story.bagImpact&&clock-story.alarm>=2.77){
    story.bagImpact=true;sound(126,39,.18,.065);sound(340,115,.07,.022);
  }
  if(stage===2&&!story.panelImpact&&clock-story.alarm>5.16){
    story.panelImpact=true;sound(194,46,.25,.06);sound(1030,240,.144,.023);
  }
  if(stage===2&&!story.evacuated&&story.bypass&&!story.safeCall&&environment.safe(story)>=2&&clock>=noticeUntil&&!action){
    story.safeCall=true;
    message(assisted()?'Reisender · Wir sind durch, Martin. Danke!':'Reisende · Der Weg ist frei. Wir schaffen das!',2.7,true,false,{x:-12.4,z:6.9});
  }
  if(stage===2&&!story.evacuated&&story.radio===0&&clock-story.alarm>4.96&&clock>=noticeUntil&&(!story.chase||story.bypass)){
    story.radio=1;order('evac');
  }
  if(stage===2&&!story.evacuated&&story.escort>4&&story.radio===1&&!story.rescued&&clock>noticeUntil){
    story.radio=4;message('General Ted · Hörst du das? Bei Schalter 03 sitzt noch eine Katze!',3.1);
  }
  if(stage===2&&!story.evacuated&&story.escort>9&&(story.radio===1||story.radio===4)&&clock>noticeUntil){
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
const chapters=['Die Reserve','Alarm im Terminal','Lounge oder Café','Stromausfall','Frachthalle','Vorfeld','Letzter Aufruf','Dianas Finale'];
function chapterFor(n,s){
  if(n<2)return 0;
  if(n<4)return 1;
  if(n===4&&s.sector)return {tower:3,hall:4,apron:5}[s.sector];
  if(n===4)return !s.pass?2:!s.towerDone?3:!s.sorted?4:5;
  return n===5?6:7;
}
const calls=[
  'General Ted · Martin, hol die Frachtliste an Schalter 03!',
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
cabinDoor.position.set(-6,4.18,-27.94);scene.add(cabinDoor);contacts.track(cabinDoor);
let training=false,trainingRoom=null;
let player,stage,mode='intro',clock=0,aim=false,noticeUntil=0,hurt=0,hit=0;
let firing=false,padTrigger=false,queued=0,shotSerial=0;
// The event is dispatched synchronously. Consumers with a longer lifetime
// copy the scalar data they need into their own fixed-size pools.
const shotEvent={id:0,time:0,age:0,weapon:0,spec:null,aim:0,side:0,power:1,empty:false,cone:0};
const shotHits=new Map();
const keys=new Set(),stick={x:0,y:0},touches=new Map(),ray=new T.Raycaster();
const target=new T.Vector3();
// A small reusable pool of luminous streaks and impact splinters.
const streakMat=new T.MeshBasicMaterial({color:0xffdea0,transparent:true,opacity:.9});
const shots=Array.from({length:14},()=>{
  const mesh=new T.Mesh(cube,streakMat);mesh.visible=false;scene.add(mesh);
  return {mesh,v:new T.Vector3(),prev:new T.Vector3(),age:0};
});
const residue=boardingResidue(T,scene,calm,contacts);
let lastClink=-1,lastImpact=-1;
function caseSound(material,strength,magazine){
  if(!context||muted||!settings.fxLevel||mode!=='play'||clock-lastClink<.045)return;
  lastClink=clock;
  const hz=material==='metal'?3240:material==='wood'?710:material==='plastic'?1050:1940;
  const pitch=magazine?hz*.29:hz;
  sound(pitch,pitch*.66,magazine?.084:.046,.014*clamp(strength,.1,1));
}
function impact(point,material='tile',normal=null){
  if(weaponFx.particles){
    if(!training&&!weaponFx.softFlash)weather.impact(point,clock);
    residue.impact(point,material,weaponFx,normal);
  }
  // A volley of pellets hitting one surface has a single acoustic leading edge.
  if(material==='metal'&&clock-lastImpact>.048){
    lastImpact=clock;
    sound(2280,535,.082,.012);
  }
}
function surfaceHit(r,distance,material,normal,moving=false){
  if(!Number.isFinite(distance)||distance<=0||distance>=64)return;
  const kind=residue.mark(r,distance,weaponFx,material,normal,moving);
  impact(r.at(distance,target),kind||material||'tile',normal||residue.normal);
}
const gear=window.boardingGear;
let displayedItem;
function slotName(i){
  const current=loadout[i],m=current.mods,other=loadout[1-i].mods;
  if(equipped[0]!==equipped[1])return current.name;
  if(m.optic!==other.optic)return current.name+' · '+({iron:'OFFEN',dot:'DOT',holo:'HOLO',acog:'ACOG'})[m.optic];
  if(m.silenced!==other.silenced)return current.name+(m.silenced?' · LEISE':' · LAUT');
  if(m.extended!==other.extended)return current.name+(m.extended?' · XL':' · STD');
  if(!!m.grip!==!!other.grip)return current.name+(m.grip?' · GRIFF':' · BASIS');
  if(m.laser!==other.laser)return current.name+(m.laser?' · LASER':' · BASIS');
  return current.name+' · '+({night:'NACHT',sand:'SAND',aurora:'AURORA',stock:'BASIS'})[m.skin||'stock'];
}
const equipped=[0,1],loadout=[gear[0],gear[1]];
const ballistics=window.boardingBallistics,supply=boardingSupply(T,scene,contacts);
// Even a shotgun can contact at most one actor per ray.
const hitRecords=Array.from({length:Math.max(...gear.map(ballistics.pellets))},()=>({}));
function ammoStock(){
  return !training&&stage===2&&!story.evacuated&&!story.practice&&!story.race?ballistics.stock(story,loadout):null;
}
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
  if(foley&&mode==='play')warmWeapons();
}
const view=createTerminalView(T,scene,camera,false,{contacts,floorAt,caseSound});
const gait=boardingStride();
const presence=boardingPresence(),feel=presence.v;
const stride=boardingMovement({$,calm,T,camera,blocks,sound,floorStep:()=>{if(!muted)mix?.step(0,1,.62);}});
function crossingOccupied(x,z,from){
  function near(person,radius){
    const dx=x-person.x,dz=z-person.z;
    if(dx*dx+dz*dz>=radius*radius)return false;
    // If a late update already put someone inside the clearance radius,
    // only allow motion away from them. The stand itself must be free.
    return !from||(x-from.x)*(from.x-person.x)+(z-from.z)*(from.z-person.z)<0;
  }
  return foes.some(f=>f.hp&&f.mesh.visible&&near(f,clearance.guard))||
    near(ted.a,clearance.ted)||environment.crowd().some(g=>near(g,clearance.traveller));
}
const moves=boardingManeuvers(T,contacts,walkable,floorAt,crossingOccupied);
function duck(){
  if(!film.name&&!moves.crossing)stride.toggle();
}
function jumpOrCross(){
  if(film.name){film.skip();return;}
  if(moves.crossing)return;
  if(!training&&!story.sector&&stage<=2&&!stride.airborne&&!stride.low&&moves.attempt(player,vaultBars)){
    focus(false);return;
  }
  stride.jump();
}
const resetPad=boardingLayout($);
const legs=boardingLegs(T,scene,floorAt,vaultBars);
const axes={x:0,y:0};
const gamepad=boardingPad({$,state:()=>mode,step:(x,y,rx,ry)=>{
  if(film.name){axes.x=axes.y=0;return;}
  axes.x=x;axes.y=y;
  if(mode==='play'&&(rx||ry)){
    const mult=(aim?settings.focusSpeed/100:1)*settings.sensitivity/100;
    player.yaw+=rx*2.64*mult;player.pitch=clamp(player.pitch-ry*2.1*mult,-1.43,1.08);
    story.skip=true;
  }
},aim:v=>{if(!film.name)focus(v);},duck,
  jump:jumpOrCross,peek:moves.pad,swap:()=>{if(!film.name)switchWeapon();},load:()=>{if(!film.name)reload();},
  extra:useExtra,inspect:inspectGear,talk:callTed,take:()=>drops.take(),trigger:v=>{
    padTrigger=v&&!film.name;
    syncTrigger();
  },pause:()=>overlay('pause')});
$('jump').onpointerdown=e=>{if(mode==='play'){e.preventDefault();story.skip=true;jumpOrCross();}};
$('duck').onpointerdown=e=>{if(mode==='play'){e.preventDefault();story.skip=true;duck();}};
let context,foley,aimMix=0;
let muted=false,voice=true,mix=null;
const radio=cabinRadio(state=>{mix?.duck(state);foley?.duck(state);},ctx=>mix?.master||ctx.destination);
function say(line,who='',at=null){
  if(!voice||muted||document.hidden||settings.dialogue<=0)return;
  const source=at||(who==='General Ted'?ted.a:null);
  const pan=source?Math.sin(Math.atan2(source.x-player.x,player.z-source.z)-player.yaw):Math.sin(player.yaw);
  radio.say(context,line,settings.dialogue/100,who,pan);
}
try{voice=localStorage.getItem('ted.boarding.funk')!=='off';}catch{}
let restoring=null,practice=false,saveUntil=0,ending='';
const book=createFlightBook({$,chapters,chapterFor,foes,onChange:optionsChanged,onStart:(saved,replay)=>{
  restoring=saved;practice=replay;mode='intro';play();
}});
const settings=book.prefs;
let weaponFx=window.boardingWeaponFX(settings,calm);
function applyWeaponFX(){
  weaponFx=window.boardingWeaponFX(settings,calm);
  view.setLocalLight(weaponFx.light&&quality>0);
  const off=!weaponFx.level;
  for(const id of ['flame','light','smoke','cases','marks','particles','weaponKick','cameraKick']){
    $(id).disabled=off||((id==='light'||id==='flame')&&weaponFx.softFlash)||
      (calm&&(id==='weaponKick'||id==='cameraKick'));
  }
  for(const id of ['weaponMotion','cameraMotion','softFlash'])$(id).disabled=calm;
  $('weaponHint').textContent=calm?'Bewegung reduziert. Nur dezente Mechanik und ruhige Trefferhinweise, ohne Lichtblitze.':
    off?'Effekte aus. Verschluss, Nachladen und Trefferanzeige bleiben sichtbar.':
    settings.softFlash?'Lichtblitze reduziert. Mündungsfeuer und Schusslicht pausieren.':
    'Gilt für Einsatz, Training und Werkstatt. Die Grafikautomatik lässt deine Auswahl unverändert.';
}
function optionsChanged(){
  applyWeaponFX();remix();
}
motionPreference.addEventListener('change',event=>{
  calm=event.matches;
  view.endFlash();applyWeaponFX();
});
resetPad();
createItinerary({$,chapters,current:()=>mode==='intro'?book.current():chapterFor(stage,story),
  replay:i=>book.repeat(i),available:i=>book.hasChapter(i)});
function remix(){
  if(muted||mode!=='play'||document.hidden)foley?.stop();
  mix?.mix(settings,muted,mode==='pause'||mode==='lost'||document.hidden);
}
function warmWeapons(){
  foley?.warm(equipped,acousticSpace(),loadout.map(s=>!!s.mods?.silenced));
}
function audioStart(){
  try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!context&&Audio){
      context=new Audio({latencyHint:'interactive'});mix=createBoardingSound(context);
      foley=boardingFoley(context,mix.fx,true);
    }
    context?.resume().catch(()=>{});
    if(mode==='play')warmWeapons();
    remix();
  }catch{}
}
// Some mobile browsers suspend audio again after a phone call or a tab change.
// Resume inside the trusted gesture, including touchend, without rebuilding the mix.
function unlockAudio(){
  if(!muted&&mode==='play'&&context?.state!=='running'){
    if(!context)audioStart();
    else context.resume().catch(()=>{});
  }
}
for(const name of ['pointerdown','touchend','keydown'])document.addEventListener(name,unlockAudio,{capture:true,passive:true});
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
  $('audio').setAttribute('aria-pressed',!muted);if(muted)radio.cancel();else unlockAudio();remix();
};
const radar=createTerminalRadar($('map'),blocks);
const headings=['N','NO','O','SO','S','SW','W','NW'];
const starting=book.kit;
let preferred=book.preferred;
// Shared animation marks for the turntable and the simulation.
const exchange=[[.24,'out'],[.65,'in'],[.83,'snap']];
const beltExchange=[[.16,'cycle'],[.24,'out'],[.65,'in'],[.73,'draw'],[.83,'snap']];
const tubeFed=g=>g.tube;
const maxShells=Math.max(...gear.filter(tubeFed).map(g=>Math.ceil(g.capacity*1.5)));
const tubeExchange=Array.from({length:maxShells},(_,j)=>{
  const n=j+1;
  return [
    [.14,'out'],...Array.from({length:n},(_,i)=>[.18+.5*(i+.83)/n,'shell']),[.83,'snap']
  ];
});
const manualCues=[[.44,'cycle'],[.82,'lock']];
function reloadSounds(id,rounds){
  if(rounds)return tubeExchange[rounds-1];
  return id===11||id===12||id===25?beltExchange:exchange;
}
let previews=[],previewFx,previewBus;
function stopDemo(){
  for(const id of previews)clearTimeout(id);
  previews=[];previewFx?.stop();
}
function previewSound(id,mods,action,duration,rounds){
  stopDemo();
  if(muted||!settings.fxLevel||document.hidden)return;
  audioStart();
  if(!context)return;
  if(!previewFx){
    previewBus=context.createGain();previewBus.connect(mix.master);
    previewFx=boardingFoley(context,previewBus,true);
  }
  previewBus.gain.value=settings.fxLevel/100;
  const demo=previews;
  context.resume().then(()=>{
    if(demo!==previews||!$('gearDialog').open||document.hidden||muted)return;
    if(action==='shot'){
      previewFx.play(id,'terminal',0,0,mods.silenced);
      if(gear[id].manual)for(const [at,key] of manualCues){
        demo.push(setTimeout(()=>previewFx.cue(id,key),gear[id].handling.cycle*at*1000));
      }
      return;
    }
    previewFx.cue(id,'cloth');
    if(action==='inspect')return;
    const ms=duration*1000;
    for(const [at,key] of reloadSounds(id,rounds)){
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
  if(mode!=='play'||film.name||stage<2||stage>=8||player.swap||player.series||equipped.some((n,j)=>n===id&&window.boardingKit.same(loadout[j].mods,mods)))return;
  stride.grab();
  ammoStock(); // Issue reserve for the starting guns before replacing a slot.
  const slot=player.weapon,old=equipped[slot],previous=loadout[slot].mods,left=player.ammo;
  equipped[slot]=id;loadout[slot]=window.boardingKit.spec(id,mods);
  player.ammo=player.clips[slot]=Number.isInteger(ammo)?clamp(ammo,0,loadout[slot].capacity):loadout[slot].capacity;
  player.afterShot=null;player.next=slot;player.swap=player.drawTime=loadout[slot].draw;player.series=player.recover=player.recoil=player.recoilSide=player.recoilShot=0;player.inspect=player.reload=player.cooldown=0;player.emptyReload=false;
  focus(false);resetTrigger();warmWeapons();
  const fresh=book.unlock(id);
  if(fresh)selector.refresh();
  chime();stamp(gear[id].name+(fresh?'   /   FREIGESCHALTET':'   /   AUSGERÜSTET'),1.5);
  return {old,clock,mods:previous,ammo:left};
}});
function label(id,value){
  const el=$(id);if(el.textContent!==value)el.textContent=value;
}
// A retriggerable, centre-open X stays legible over both scopes.
const feedback=boardingFeedback(T,true),spread=boardingSpread(),reticle=$('reticle');
const hitX=$('hitX'),hitClips=[];
const scopeGlass=$('scopeGlass'),glassMarks=scopeGlass.querySelectorAll('[data-glass]');
let hitLength=0;
function confirmHit(final,head=false){
  hitX.classList.toggle('head',head);
  hit=hitLength=head?.235:final?.196:.147;
  hitX.classList.toggle('final',final);
  if(mobile&&settings.vibrate)navigator.vibrate?.(final?32:12);
  if(muted||!settings.fxLevel||context?.state!=='running')return;
  const index=(head?2:0)+Number(final);
  if(!hitClips[index])hitClips[index]=feedback.clip(context,head,final);
  const src=context.createBufferSource();src.buffer=hitClips[index];
  src.playbackRate.value=1.05-.043*loadout[player.weapon].weight;
  // Leave a few milliseconds for the leading edge of the shot.
  src.connect(mix?.pulse||context.destination);src.start(context.currentTime+.018);
}
function acousticSpace(){
  if(training)return 'terminal';
  if(story?.sector)return story.sector;
  if(stage>=6)return 'cabin';
  if(stage===5)return 'bridge';
  if(player&&(player.x< -16||player.z<4.3&&player.z> -5.3))return 'indoor';
  return 'terminal';
}
function burst(id,distance=0,pan=0,quiet=loadout[player.weapon].mods.silenced,event){
  if(muted||!foley||!settings.fxLevel)return;
  foley.play(id,acousticSpace(),distance,pan,quiet,event);
}
function sound(hz,end,length,volume=.04){
  if(muted||!context||context.state!=='running')return;
  const t=context.currentTime,o=context.createOscillator(),g=context.createGain();
  o.type='triangle';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+length);
  g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+length);
  o.connect(g);g.connect(mix?.fx||context.destination);o.start(t);o.stop(t+length);
}
let chatter=false,filmSubtitleEnd=0;
function message(text,seconds=2.25,optional=false,scripted=false,at=null){
  if(!scripted&&(film.name||optional&&clock<noticeUntil))return;
  if(!optional&&chatter)radio.cancel();
  chatter=optional;
  const [who,...parts]=text.split(' · ');
  const line=parts.join(' · ');
  seconds=Math.max(seconds,(window.boardingTerminalClips?.[line]?.[1]||window.boardingFieldClips?.[line]?.[1]||0)*1.045+.05);
  if(scripted)filmSubtitleEnd=film.time+seconds;
  if(who!=='Lara')story.laraUntil=0;
  $('notice').classList.toggle('ted',who==='General Ted');
  $('notice').classList.toggle('lara',who==='Lara');
  $('notice').classList.toggle('diana',who.includes('Diana'));
  tedTalking=who==='General Ted'?clock+seconds:0;dianaTalk=who.includes('Diana')?clock+seconds:0;
  $('notice').replaceChildren();
  if(line){
    const speaker=document.createElement('b');speaker.textContent=who+'  /  ';
    $('notice').append(speaker,document.createTextNode(line));
    say(line,who,at);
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
// A save belongs to one simulation tick. Never pair a mid-air snapshot
// with an old position, or reset the live player to manufacture a stand.
let pendingSave=null;
function saveProgress(chapterStart=false,returnStop=false){
  if(moves.crossing){
    pendingSave={chapterStart:chapterStart||!!pendingSave?.chapterStart,returnStop};
    return;
  }
  pendingSave=null;
  checkpoint={drops:drops.snapshot(),ted:ted.snapshot(),waiting:environment.snapshot(),actors:airportAI.snapshot(),pitch:player.pitch,standby:player.clips.slice(),
    allyYaw:ally.rotation.y,gear:equipped.slice(),fieldMods:loadout.map(item=>({...item.mods})),clock,stats:{...stats},stage,story:structuredClone(story),x:player.x,z:player.z,yaw:player.yaw,weapon:player.weapon,bonus,
    health:foes.map(f=>f.hp)};
  const startsStage=!story.sector&&!story.beltJam&&!(stage===4&&story.beltReady&&!story.sorted)&&!(stage===4&&story.towerPart&&!story.towerDone)&&[2,4,5,6].includes(stage)&&!(stage===2&&story.evacuated)&&
    !(stage===4&&story.route&&!story.pass)&&!(stage===4&&story.gate)&&!(stage===6&&story.boarding);
  // The entrance checkpoint must not replace the chapter's route choice.
  if(returnStop||service.open(stage,story)){
    checkpoint.arrivalHP=player.hp;checkpoint.recovery=regenDelay;
  }
  const chapter=!returnStop&&(startsStage||chapterStart)&&!(stage===4&&story.gate&&story.entered)?chapterFor(stage,story):0;
  const stored=book.checkpoint(checkpoint,chapter);
  label('saved',stored?'✓ KONTROLLPUNKT GESPEICHERT':'✓ KONTROLLPUNKT');
  saveUntil=clock+1.7;
}
function restoreProgress(resume=false){
  pendingSave=null;moves.reset();view.reset();
  mix?.soundscape?.reset();weather.reset();instruments.reset();
  radio.cancel();$('notice').replaceChildren();
  details94.reset();spread.reset();
  stride.reset();gait.reset();presence.reset();
  const c=checkpoint;setLoadout(c.gear||[0,1],c.fieldMods);drops.reset();film.reset();clock=c.clock;
  story={...structuredClone(c.story),deskDelay:0};fixtures.restore(story);environment.restore(c.waiting,story,clock);
  stats={...c.stats,retries:resume?c.stats.retries:stats.retries};
  noticeUntil=tedTalking=dianaTalk=0;beatTime=clock;beat=-1;assignFinds();
  for(const key of ['pop','star'])if(![0,1,2].includes(story[key]))story[key]=2;stampEnd=0;
  search=false;action=0;caseMesh.visible=true;
  clearEffects();clear();aimMix=0;hurt=hit=regenDelay=0;secondAct=!!story.turbulence;bonus=c.bonus;stage=c.stage;
  const hp=Number.isFinite(c.arrivalHP)?clamp(c.arrivalHP,1,125):100;
  if(Number.isFinite(c.recovery))regenDelay=clamp(c.recovery,0,7);
  Object.assign(player,{x:c.x,z:c.z,yaw:c.yaw,pitch:Number.isFinite(c.pitch)?c.pitch:0,hp,ammo:loadout[c.weapon].capacity,weapon:c.weapon,next:c.weapon,
    clips:loadout.map(s=>s.capacity),series:0,recover:0,recoil:0,recoilSide:0,recoilShot:0,afterShot:null,cooldown:0,swap:0,reload:0,inspect:0,loadSpan:0,emptyReload:false,moving:0,sprint:0,stride:0,stepDistance:0,lean:0,vx:0,vz:0});
  foes.forEach((f,i)=>{
    f.arrived=0;f.reaction=-1;f.x=f.start;f.z=f.originZ;f.hp=c.health[i];f.wait=2;f.fall=f.hp?0:1;f.burst=f.shot=f.flash=0;f.alert=f.locked=false;
    f.mesh.visible=f.shade.visible=false;
  });
  airportAI.reset();airportAI.restore(c.actors);
  if(c.standby?.length===2&&c.standby.every(Number.isFinite)){
    player.clips=c.standby.map((n,i)=>clamp(n,0,loadout[i].capacity));player.ammo=player.clips[player.weapon];
  }
  drops.restore(c.drops);deployTed(c.ted);ally.rotation.y=c.allyYaw||0;ally.userData.lastSeen=clock;
  if(!resume)stats.retries++;updateObjective();chapterCue();message('Kontrollpunkt · '+currentTask()[0]);
  if(story.reel)startFilm(story.reel);
}
function reset(){
  mix?.soundscape?.reset();weather.reset();instruments.reset();
  radio.cancel();$('notice').replaceChildren();
  pendingSave=null;moves.reset();handTarget=null;supply.hide();details94.reset();spread.reset();
  tubePower(0);moveBridge(0);stride.reset();gait.reset();presence.reset();airportAI.reset();production.finale(-1);general.hide();
  resetTrigger();drops.reset();setLoadout(starting);
  canvas.style.opacity='1';saveUntil=0;$('saved').hidden=true;$('timer').hidden=$('stamp').hidden=true;
  player={x:0,z:17,yaw:-.11,pitch:.04,hp:100,ammo:loadout[preferred].capacity,clips:loadout.map(item=>item.capacity),weapon:preferred,series:0,actionLeft:0,recover:0,recoil:0,swap:0,next:preferred,reload:0,inspect:0,loadSpan:0,emptyReload:false,cooldown:0,moving:0,sprint:0,stride:0,stepDistance:0,lean:0,vx:0,vz:0};
  search=false;action=tedTalking=dianaTalk=returnStart=0;
  film.reset();story=newStory();fixtures.restore(story);assignFinds();beat=-1;beatTime=stampEnd=0;checkpoint=null;bonus=secondAct=false;regenDelay=chapterTime=0;
  stats={shots:0,hits:0,retries:0};caseMesh.position.set(11.51,rise,jetZ);caseMesh.rotation.y=-1.38;caseMesh.visible=true;cabinDoor.visible=false;
  view.reset();bagView.visible=false;aimMix=0;stage=0;clock=0;hurt=hit=noticeUntil=0;
  for(const f of foes){
    f.hp=f.maxHp;f.mesh.visible=f.shade.visible=false;f.wait=1.4;f.flash=f.shot=f.fall=0;f.arrived=0;f.reaction=-1;f.x=f.start;f.z=f.originZ;
    f.locked=false;f.alert=false;f.burst=0;
  }
  deployTed();clearEffects();wipe?.cancel();$('transferShot').hidden=true;
  $('skipFilm').hidden=true;$('hud').classList.remove('cinematic');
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
    clearEffects();
    sound(560,1120,.2,.058);
  }
  if(stage===7){
    stride.grab('lift');drops.reset();sound(315,132,.18,.07);returnStart=clock;caseMesh.visible=false;clearEffects();focus(false);
    player.series=player.inspect=player.reload=player.swap=player.cooldown=0;resetTrigger();
  }
  if(stage===tasks.length-1){
    if(Math.hypot(ted.a.x+4.85,ted.a.z+30.1)>.98)return;
    caseMesh.visible=false;bagView.visible=false;view.reset();chime();startFilm('ending');return;
  }
  stage++;
  if(stage===3)story.shutters=clock;
  if(stage===4)story.entryShots=stats.shots;
  if(stage===2){
    mix?.scene('alarm');
    story.chase=true;story.alarm=clock;
    story.liveAlarm=!!settings.immersive&&!story.practice&&!story.race;
    if(story.liveAlarm){
      story.alarmPlayed=true;radio.cancel();
      message('General Ted · Oben an der Rolltreppe!',1.65);
    }else{
      player.yaw=-2.12;player.pitch=0;startFilm('alarm');
    }
    stamp('TERMINAL B   /   ALARM',2.1);
    sound(98,46,.49,.071);
  }else if(stage===5){
    story.bridgeAt=clock;story.gateDeadline=clock+[42,34,29][story.level]+assisted()*3;player.yaw=Math.atan2(-6-player.x,player.z+19.3);player.pitch=0;stamp('B7   /   BOARDING',2.4);
  }else if(stage===6){
    clearEffects();story.dockedAt=clock;startFilm('boarding');player.yaw=pi/2;player.pitch=0;stamp('TED 141   /   ECONOMY');
    sound(76,32,1.54,.083);
  }else if(stage===7){
    story.remaining=Math.max(0,Math.ceil([90,65,48][story.level]+assisted()*5-(clock-story.lastCall)));story.concession=clock;startFilm('surrender');captain.mesh.visible=captain.shade.visible=false;
    focus(false);clearEffects();player.series=0;resetTrigger();
    stamp('COCKPIT   /   KOFFER FREIGEGEBEN',1.65);sound(490,205,.28,.07);
  }else if(stage===8){
    player.yaw=-pi/2;player.pitch=0;
  }
  updateObjective();
  const chapter=chapterFor(stage,story)!==chapterFor(stage-1,story);
  if(chapter){chapterCue();saveProgress();}else if(stage===1){saveProgress();stamp('FRACHTLISTE GESICHERT');}else sound(440,880,.22);
  if(stage===1)order('cargo');
  else if(stage===2){if(!film.name&&!story.alarmPlayed)order('alarm');}
  else if(stage===4)order('run');
  else if(stage===5)order('go');
  else if(stage===6||stage===7)return;
  else if(stage===8)crewCall('rescue94');
  else message(calls[stage],stage===4||stage===2?3.65:2.7);
}
function walkable(x,z,stepping=false,exclude=null){
  if(training)return Math.abs(x)<7.5&&z>(stepping?13.48:10.4)&&z<20.1;
  if(story?.sector){
    const k=story.sector;
    if(k==='apron'&&!story.beat&&!story.ride&&Math.abs(x+7.9)<1.46&&Math.abs(z+895.99)<1.2)return false;
    if(k==='apron'&&story.rideDone&&Math.abs(x-3.25)<1.22&&Math.abs(z+908)<1.45)return false;
    if(k==='tower'&&story.liftOpen===false&&story.beat===0&&z<operation.base.tower+3.45)return false;
    return operation.open(k,x,z);
  }
  if(z>19.62||x< -28.18||x>27.6)return false;
  if(x< -15.58){
    if(!story.pass||stage!==4||x> -16.52&&(!story.doorGreen||clock-story.doorGreen<.16))return false;
    if(x> -16.52?(z< -11.93||z> -8.95):(z< -17.52||z> -6.44))return false;
  }
  if(x>15.6&&(z< -18.64||z> -5.35))return false;
  if(z< -17.91&&Math.abs(x-service.x)<.93&&(!service.open(stage,story)||Math.abs(x-service.x)>=.71))return false;
  if(z<4.31&&z>-5.32&&(Math.abs(x)>1.86||Math.abs(x)<.31))return false;
  if((stage<2||stage===2&&!story.evacuated)&&z<4.31)return false;
  if(stage===5&&z< -28.3&&Math.abs(x+6)>1.21)return false;
  if(stage===6&&story.boarding<2&&z<-28.3&&x>2.4)return false;
  if(stage===6&&z<-28.3&&x>8.6&&!story.lastCall)return false;
  if(stage<5&&z< -18.57)return false;
  if(stage===2&&story.chase&&!story.bypass&&Math.abs(x)<2.16&&z<5.02)return false;
  if(stage>=6&&z>-28.3&&z<-27.6)return false;
  if(z<-18.64){
    const bridge=Math.abs(x+6)<1.21&&z>=jetZ-.45;
    const cabin=Math.abs(z-jetZ)<.56&&x>=-11.5&&x<=12.08;
    if(!bridge&&!cabin)return false;
  }
  for(let i=0;i<blocks.length;i++){
    const b=blocks[i];
    if(b===exclude||stepping&&b.low)continue;
    if(contacts.overlaps(b,x,z,.29))return false;
  }
  return true;
}
function sight(x,z,u,v){
  const n=Math.ceil(Math.hypot(u-x,v-z)*5);
  for(let i=1;i<n;i++)if(!walkable(x+(u-x)*i/n,z+(v-z)*i/n))return false;
  return true;
}
const visionRay=new T.Ray();
function clearShot(x,z,u,v,height=1.39){
  const ray=visionRay;
  ray.origin.set(x,floorAt(z,x)+1.57+(x===player.x&&z===player.z?stride.y:0),z);
  if(x===player.x&&z===player.z)moves.shoulder(player,ray.origin);
  ray.direction.set(u,floorAt(v,u)+height,v).sub(ray.origin);
  const distance=ray.direction.length();
  ray.direction.normalize();
  return contacts.trace(ray,distance)===distance;
}
function pointCamera(){
  const p=player;
  const motion=(1-aimMix)*weaponFx.cameraMotion;
  const recoil=weaponFx.cameraKick?weaponFx.cameraMotion:0;
  const weight=stride.airborne?0:p.moving*motion;
  const bob=(Math.sin(p.stride*2)-.21*Math.sin(p.stride*4))*weight*(.016+.014*p.sprint);
  const sway=Math.sin(p.stride)*weight*(.013+.016*p.sprint);
  camera.position.set(p.x+sway*Math.cos(p.yaw),1.57+floorAt(p.z,p.x)+(story.ride?.active?.27*(1-(story.ride.exit||0)):0)+bob+stride.y-.127*stride.impact*motion+.025*feel.shock,p.z+sway*Math.sin(p.yaw));
  moves.shoulder(p,camera.position);
  camera.rotation.set(p.pitch+p.recoil*recoil+motion*(gait.pitch-.031*stride.impact)+.019*feel.shock,-p.yaw-(p.recoilSide||0)*recoil,feel.roll-.21*moves.amount*motion+.026*feel.shock+motion*gait.roll+weight*(p.lean*.012+Math.sin(p.stride)*.003),'YXZ');camera.updateMatrixWorld();
}
function look(dx,dy){
  if(film.name)return;
  const k=(mobile?.0046:.00245)*(aim?settings.focusSpeed/100:1)*settings.sensitivity/100;
  player.yaw+=dx*k;player.pitch=clamp(player.pitch-dy*k,-1.43,1.08);
}
function move(dt){
  const p=player;

  p.yaw+=((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*dt*2.12;
  const forward=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))-stick.y-axes.y;
  const dir=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),lean=keys.has('KeyV');
  const side=(lean?0:dir)+stick.x+axes.x;
  const amount=Math.hypot(forward,side);
  const pace=stride.tick(dt,p);
  if(moves.crossing){
    const x=p.x,z=p.z,lifted=moves.height>0;
    moves.cross(p,dt);
    p.moving=0;
    stats.meters=(stats.meters||0)+Math.hypot(p.x-x,p.z-z);
    if(!moves.crossing){
      p.stepDistance=0;
      if(lifted)stride.landVault();
      if(pendingSave)saveProgress(pendingSave.chapterStart,pendingSave.returnStop);
    }
    gait.track(p,dt,0,false);
    presence.tick(dt,p,equipped[p.weapon],weaponFx.cameraMotion,aimMix,stride.impact);
    pointCamera();return;
  }
  const sprint=!stride.low&&!aim&&forward>.6&&(keys.has('ShiftLeft')||stick.y<-.94||axes.y<-.94)&&!firing&&!queued&&!p.series&&!p.actionLeft&&!p.reload&&!p.swap&&!p.inspect;
  const startX=p.x,startZ=p.z;
  const mass=loadout[p.weapon].mass;
  const speed=4.65-(1.02+.73*mass)*aimMix+2.25*p.sprint;
  if(sprint&&p.sprint>.48)p.recover=.024+.047*mass*loadout[p.weapon].handling.inertia;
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
  moves.peek(p,lean?dir:0,dt,1.57+floorAt(p.z,p.x)+stride.y,!sprint&&!stride.airborne,training);
  const distance=Math.hypot(p.x-startX,p.z-startZ);
  stats.meters=(stats.meters||0)+distance;
  gait.track(p,dt,distance,sprint);
  presence.tick(dt,p,equipped[p.weapon],weaponFx.cameraMotion,aimMix,stride.impact);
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
  // Keep a valid tap that arrived between frames, even during sprint recovery.
  // Commit it with the current weapon before starting the requested switch.
  if(p.series||p.actionLeft>0||queued&&p.ammo&&!p.reload){p.afterShot=index;return;}
  p.afterShot=null;p.inspect=p.reload=0;p.emptyReload=false;p.next=index;p.series=0;queued=0;p.stopLoading=false;
  p.recoil=p.recoilSide=p.recoilShot=0;
  p.drawTime=loadout[index].draw;p.swap=p.drawTime+loadout[p.weapon].draw;p.clips[p.weapon]=p.ammo;
  p.cooldown=0;accent('cloth');
}
function accent(kind){
  if(!muted&&settings.fxLevel&&mode==='play')foley?.cue(equipped[player.weapon],kind);
}
function inspectGear(){
  if(mode!=='play'||film.name||stage<2||stage>=8||player.swap||player.reload||firing||player.series||player.actionLeft>0||arcade.pose(clock)>0)return;
  focus(false);player.inspect=player.inspect?0:1.9;accent('cloth');
}
function reload(){
  const p=player,spec=loadout[p.weapon];
  if(stage<2||stage>=8||p.reload||p.swap||p.ammo>=spec.capacity||arcade.pose(clock)>0)return;
  if(p.series||p.actionLeft>0){p.afterShot='reload';return;}
  const cache=ammoStock();
  if(!ballistics.left(cache,spec)){
    if(clock>=stampEnd)stamp('MUNITION   /   SCHALTER 01 ODER 04',1.8);
    return;
  }
  p.afterShot=null;p.inspect=0;p.emptyReload=!p.ammo;queued=0;p.stopLoading=false;
  p.reloadShells=tubeFed(spec)?Math.min(spec.capacity-p.ammo,ballistics.left(cache,spec)):0;
  p.reload=p.loadSpan=window.boardingKit.reloadSpan(spec,p.emptyReload,p.reloadShells);
  accent('cloth');
}
const details94=boardingScenery({T,scene,camera,calm,floorAt});
const arcade=boardingArcade({T,scene,camera,foes,calm,sight:clearShot,walkable,floorAt,damage,accent,animated:true,
  practiceHit:(point,kind)=>{if(training)trainingRoom.pulse(point,kind,clock);}});
function useExtra(kind){
  if(mode!=='play'||film.name||stage<2||stage>=8||$('extras').hidden||player.swap||player.reload||player.series||player.actionLeft>0||(!player.ammo&&player.cooldown))return;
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
function shielded(){
  return stage===6&&story.challenged&&!story.turbulence&&(clock-story.challenged)%4.4<1.32;
}
function damage(victim,power,head=false,zone,report=true){
  if(victim.captain&&shielded()&&!head){sound(350,79,.12);return;}
  if(victim.captain&&story.lastCall&&clock-story.lastCall<1.18)return;
  victim.hitZone=zone||(head?'head':'torso');
  victim.reaction=clock;victim.reactSide=stats.hits%2?1:-1;victim.flash=.13;
  const floor=victim.captain?(!secondAct?4:!story.lastCall?2:0):0;
  victim.hp=Math.max(floor,Math.round((victim.hp-power)*1e6)/1e6);
  if(report)confirmHit(victim.hp===0,head);
  airportAI.react(victim,clock);
  if(!victim.hp){
    if(!victim.captain&&victim.cue!=='runner')witnessFall(victim);
    if(victim.cue==='runner'){story.fileX=victim.x;story.fileY=.19;updateObjective();}
    if(victim===commander)updateObjective();
    victim.fall=.001;sound(600,200,.16);
    if(!victim.captain)drops.put(roleGear[victim.role],victim.x,victim.z,clock,victim.mods);
  }
}
// Only a nearby colleague who could see the fall can react to it.
// The glance uses the same pose and cooldowns as a hand signal, so
// the weapon cannot fire while the guard turns to check on a colleague.
function witnessFall(victim){
  if(clock<(story.nextWitness||0))return;
  let witness=null,best=7.5;
  for(const f of foes){
    if(f===victim||!f.mesh.visible||!f.hp||f.entry||f.captain||f.cue==='runner'||f.sector!==victim.sector)continue;
    const d=Math.hypot(f.x-victim.x,f.z-victim.z);
    if(d>=best||!clearShot(f.x,f.z,victim.x,victim.z,1.18))continue;
    witness=f;best=d;
  }
  if(!witness)return;
  const b=witness.brain;
  story.nextWitness=clock+5.5;
  b.colleague=Math.atan2(victim.x-witness.x,victim.z-witness.z);
  b.signal=Math.max(b.signal||0,clock+.53);
  b.pressure=Math.max(b.pressure||0,clock+1.17);
  witness.wait=Math.max(.8,witness.wait);witness.alert=witness.locked=false;
  witness.burst=0;
  guardCall(witness,'Einer ist unten! Deckung!');
}
function guardCall(f,text){
  if(action||film.name||clock<noticeUntil+.25||clock<(story.nextCallout||0)||
     Math.hypot(f.x-player.x,f.z-player.z)>11||story.ride?.active)return false;
  story.nextCallout=clock+6.7;story.lastQuip=clock;
  message((speaker[f.role]||'Sicherheit')+' · '+text,1.4,true,false,f);
  f.voiceUntil=noticeUntil;return true;
}
function countHit(head){
  stats.hits++;stats.chain=(stats.chain||0)+1;
  stats.longest=Math.max(stats.longest||0,stats.chain);
  if(head)stats.heads=(stats.heads||0)+1;
}
// Separate held sources from discrete presses. Mouse chords and a second
// finger on the trigger cannot manufacture another rising edge.
function resetTrigger(){
  firing=padTrigger=false;queued=0;
  if(player){
    player.actionLeft=0;player.afterShot=null;player.stopLoading=false;
  }
}
function syncTrigger(){
  let held=padTrigger;
  for(const t of touches.values())if(t.shot){held=true;break;}
  if(held===firing)return;
  firing=held;
  if(held)pressTrigger();
}
function pressTrigger(){
  const p=player,spec=loadout[p.weapon];
  if(mode!=='play'||film.name||stage<2||stage>=8||arcade.pose(clock)>0||p.afterShot!=null)return;
  if(p.reloadShells&&p.reload){
    // Finish the current feed and bring the hand back before firing.
    p.stopLoading=true;
  }else if(p.reload>.13||p.swap>.13)return;
  if(spec.mode==='auto'){
    // A ready tap commits on pointerdown. A press during lockout is a
    // level only, so releasing it can never schedule a late second shot.
    if(!p.cooldown&&!p.reload&&!p.swap)p.recover=0;
  }else{
    // Buffer the next usable press, not a long backlog of clicks. A second
    // burst may be requested while the first is still cycling.
    if(spec.manual&&p.cooldown>.18&&!p.reload)return;
    const limit=spec.mode==='burst'||spec.manual||p.reload?1:2;
    queued=Math.min(limit,queued+1);
  }
  // A look event may have arrived since the last rendered frame.
  if(!p.recover&&!p.cooldown&&!p.swap&&!p.reload)pointCamera();
  triggerStep();
}
function triggerStep(overrun=0){
  const p=player,spec=loadout[p.weapon];
  if(!p.series&&p.actionLeft<=0&&p.afterShot!=null&&!queued){
    const next=p.afterShot;p.afterShot=null;
    if(next==='reload')reload();else switchWeapon(next);
    return;
  }
  if(moves.crossing||p.recover||p.swap||p.reload||p.cooldown||arcade.pose(clock)>0)return;
  if(!p.series){
    if(queued)queued--;
    else if(!firing||spec.mode!=='auto'||p.afterShot!=null)return;
  }
  fire(overrun);
}
function hitScenery(ray,distance){
  const material=fixtures.hit(ray,distance,clock,story,weaponFx.marks);
  if(!material)return false;
  if(material==='pipe'){
    weather.burst(story,ray.at(distance,target).x,clock);
    sound(730,220,.29,.037);
  }
  if(material==='screen'||material==='glass')sound(material==='glass'?1370:550,135,.21,.038);
  surfaceHit(ray,distance,material==='screen'||material==='pipe'?'metal':material,null,true);
  return true;
}
const sightOffset=new T.Vector2(),barrelRay=new T.Ray();
function fire(overrun=0){
  const p=player;
  if(mode!=='play'||film.name||stage<2||stage>=8||p.cooldown>0||p.reload||p.swap||arcade.pose(clock)>0)return;
  if(!p.ammo){queued=0;accent('dry');reload();if(!p.reload)p.cooldown=.38;return;}
  const spec=loadout[p.weapon],event=shotEvent;
  event.id=++shotSerial;event.weapon=spec.id;event.spec=spec;event.aim=aimMix;
  event.age=overrun;event.time=clock-overrun;event.empty=p.ammo===1;
  const phase=event.id*2.399963+spec.id*.84;
  event.side=.74*Math.sin(phase)+.26*Math.sin(phase*.43);
  event.power=1+.063*Math.cos(phase*1.79);
  event.cone=ballistics.dispersion(spec,aimMix,p,stride,spread.pulse);
  commitShot(event);
}
function commitShot(event){
  const p=player,{spec,aim,cone,age}=event;
  if(spec.mode==='burst'&&!p.series)p.series=Math.min(3,p.ammo);
  p.inspect=0;stats.shots++;p.ammo--;p.clips[p.weapon]=p.ammo;
  p.cooldown=spec.delay-age;
  if(p.series){
    p.series--;
    if(!p.series)p.cooldown+=spec.pause;
  }
  if(event.empty)queued=0;
  // Let the action eject before starting another hand animation.
  p.actionLeft=(spec.manual?spec.handling.cycle*.87:.065)-age;
  spread.shot(spec);view.shot(event);
  burst(spec.id,0,0,spec.mods.silenced,event);
  if(!training){
    if(!spec.mods.silenced){story.noiseUntil=clock+1.38;story.noiseX=p.x;story.noiseZ=p.z;}
    airportAI.noise(p,clock,spec.mods.silenced?3.6:12);
  }
  // One angular response on the camera. The hands have their own local spring.
  ballistics.recoil(p,spec,aim,event);
  const hits=shotHits;
  hits.clear();
  event.zoom=1/Math.tan(camera.fov*pi/360);
  event.alert=event.shield=false;
  // At a corner the sight can clear cover before the barrel. Test the
  // segment from the leaning shoulder to the actual, animated muzzle first.
  event.obstruction=Infinity;
  if(!training&&moves.amount&&view.muzzle(barrelRay.direction)){
    barrelRay.origin.copy(camera.position);
    barrelRay.direction.sub(barrelRay.origin);
    const length=barrelRay.direction.length();
    if(length>.01){
      barrelRay.direction.normalize();
      const stop=contacts.trace(barrelRay,length);
      if(stop<length)event.obstruction=stop;
    }
  }
  if(training)trainingRoom.startShot(spec);
  ballistics.pattern(spec,aim,cone,tracePellet);
  if(training){
    const result=trainingRoom.lastShot;
    if(result.hits){countHit(result.star);confirmHit(false,result.star);}else stats.chain=0;
    return;
  }
  if(!hits.size){
    if(event.shield){
      sound(350,79,.12);
      if(clock>stampEnd)stamp('SERVIERWAGEN   /   AUF DIE LÜCKE WARTEN',1.1);
    }
    stats.chain=0;return;
  }
  let critical=false,final=false;
  for(const result of hits.values())critical||=result.head;
  countHit(critical);
  for(const [victim,result] of hits){
    damage(victim,result.total,result.head,result.zone,false);
    final||=victim.hp===0;
  }
  confirmHit(final,critical);
}
// pattern() visits all pellets synchronously against one camera pose. Keep
// the callback and the hit records between shots, including on the range.
function tracePellet(x,y){
  const {zoom,spec,obstruction}=shotEvent;
  sightOffset.set(x*zoom/camera.aspect,y*zoom);
  ray.setFromCamera(sightOffset,camera);
  if(training){
    const surface=trainingRoom.score(ray.ray,clock,spec,weaponFx);
    if(surface)surfaceHit(ray.ray,surface.distance,surface.kind,surface.normal,surface.moving);
    return;
  }
  if(Number.isFinite(obstruction)){
    if(!shotEvent.alert){
      if(!hitScenery(barrelRay,obstruction))surfaceHit(barrelRay,obstruction);
      airportAI.impact(barrelRay.at(obstruction,target),clock);
      shotEvent.alert=true;
    }
    return;
  }
  const cover=contacts.trace(ray.ray,64);
  let best=cover,victim=null,zone='';
  for(const f of foes){
    if(!f.mesh.visible||f.hp<=0||(f.captain&&story.lastCall&&clock-story.lastCall<1.18))continue;
    const hit=f.mesh.userData.hitAt(ray.ray,best);
    if(hit){best=hit.distance;victim=f;zone=hit.zone||(hit.head?'head':'torso');}
  }
  if(victim){
    if(victim.captain&&shielded()&&zone!=='head'){
      if(!shotEvent.shield)impact(ray.ray.at(Math.max(.3,best-.53),target),'metal');
      shotEvent.shield=true;
    }else ballistics.record(shotHits,victim,spec,best,zone,hitRecords);
    return;
  }
  if(!shotEvent.alert&&cover<64){
    airportAI.impact(ray.ray.at(cover,target),clock);
    shotEvent.alert=true;
  }
  if(hitScenery(ray.ray,cover))return;
  const surface=details94.impact(ray.ray,Math.min(cover,22),weaponFx);
  if(surface){
    sound(surface==='glass'?1350:525,240,.19,.048);
    surfaceHit(ray.ray,details94.distance,surface==='screen'?'plastic':surface,details94.normal,true);
  }else if(cover<64)surfaceHit(ray.ray,cover);
}
function clearEffects(){
  view.clearFX();arcade.reset();
  for(const a of shots)a.mesh.visible=false;
  residue.reset();lastClink=lastImpact=-1;
}
function emit(f,dist){
  const a=shots.find(s=>!s.mesh.visible);
  if(!a)return;
  const m=a.mesh;m.visible=true;a.age=0;f.shot=.105;
  f.mesh.userData.plumeAt(m.position);
  if(weaponFx.smoke)residue.smoke(m.position,weaponFx);
  a.v.subVectors(f.goal,m.position).normalize();
  m.lookAt(f.goal);m.scale.set(.014,.014,calm?.18:.91);
  a.v.multiplyScalar(20);
  const bearing=Math.atan2(f.x-player.x,player.z-f.z)-player.yaw;
  burst(roleGear[f.role],dist,Math.sin(bearing)*.77,f.mods.silenced);
}
const segment=new T.Line3(),closest=new T.Vector3(),projectile=new T.Ray();
function enemies(dt){
  const p=player;
  let nearby=0;
  for(const f of foes){
    if(f.hp<=0){
      if(f.mesh.visible&&f.fall<.03){
        const yaw=f.mesh.rotation.y;
        const canFall=dir=>sight(f.x,f.z,f.x+Math.sin(yaw)*dir,f.z+Math.cos(yaw)*dir);
        f.compactFall=Math.abs(f.z+.5)<4.82||!canFall(-1.18)||!canFall(.96);
      }
      f.fall=Math.min(1,f.fall+dt*1.45);
      if(f.fall>=1)f.mesh.visible=f.shade.visible=false;
      continue;
    }
    let active=!(f.cue==='convoy'&&story.rideDone)&&!(f.sector==='tower'&&story.beat===0)&&(f.sector||null)===(story.sector||null)&&stage>=f.stage&&stage<=f.end&&
      (f.role!=='commander'||story.beat>=3)&&
      (!f.captain||story.boarding===2&&(!story.turbulence||story.intercept))&&
      (f.event!=='cabin'||story.boarding<2)&&
      (f.event!=='evac'||story.escort>=(f.role==='ground'?8.3:7))&&
      (f.event!=='gate'||story.gate&&story.hold>=f.offset*holdLength())&&
      (stage!==2||clock-story.alarm>(f.approach&&f.start>0?3.96:2.75))&&
      (!f.cue||f.cue==='runner'&&!story.documents&&story.chase||f.cue==='climb'&&!!story.shutters||
        !story.gate&&boardingAction.allow(f,story,p,clock,nearby));
    if(active&&!f.encountered&&!f.captain&&f!==commander&&f.cue!=='runner'&&f.cue!=='climb'){
      const from=f.approach?.[0],x=from?from[0]:f.x,z=from?from[1]:f.z;
      const halfView=Math.atan(Math.tan(camera.fov*pi/360)*camera.aspect);
      if(!boardingAction.concealed(x,z,p,halfView,clearShot)||
         foes.some(o=>o!==f&&o.hp&&o.mesh.visible&&Math.hypot(o.x-x,o.z-z)<1.1)){
        active=false;f.arrived=0;
      }
    }
    if(active&&!f.encountered){
      f.encountered=true;f.arrived=clock;
      if(f.approach){
        [f.x,f.z]=f.approach[0];f.entry=1;
        const [x,z]=f.approach[1];f.mesh.rotation.y=Math.atan2(x-f.x,z-f.z);
      }
      const id='met_'+f.brain.id;
      if(!story[id]){story[id]=true;stats.contacts=(stats.contacts||0)+1;}
      f.wait=Math.max(f.wait,1.48);f.brain.stagger=clock+.54;
    }
    if(active&&Math.hypot(f.x-p.x,f.z-p.z)<12)nearby++;
    f.mesh.visible=f.shade.visible=active;
  }
  airportAI.update(dt,clock,story.level,p,story,stage===2?environment.crowd():null);
  for(const f of foes){
    if(!f.mesh.visible||f.hp<=0)continue;
    f.shade.position.set(f.x,floorAt(f.z,f.x)+.034,f.z);
    if(f.captain){story.guardX=f.x;story.guardZ=f.z;story.cover=!!shielded();}
    if(f.cue==='runner'){story.fileX=f.x;story.fileY=1.19;}
    const mesh=f.mesh;
    mesh.position.set(f.x,floorAt(f.z,f.x)+1.02,f.z);
    f.flash=Math.max(0,f.flash-dt);f.shot=Math.max(0,f.shot-dt);
    const dist=Math.hypot(f.x-p.x,f.z-p.z),b=f.brain;
    b.step+=dt*f.motion*(f.entry?3.31:f.role==='heavy'?1.63:2.33);
    if(b.step>=1){
      b.step%=1;
      if(dist<13)mix?.step(f.entry&&f.stage===2?1:0,Math.sin(Math.atan2(f.x-p.x,p.z-f.z)-p.yaw),.18,.62/(1+dist*.36),!f.lineClear);
    }
    if(clock<story.regroupUntil&&story.regroupShots===stats.shots&&
       (stage===2&&story.evacuated||stage===4&&story.gate&&!story.called)){
      f.wait=Math.max(f.wait,.68);f.alert=f.locked=false;f.burst=0;continue;
    }
    if(f.captain&&story.cover){f.wait=Math.max(.67,f.wait);f.alert=f.locked=false;continue;}
    if(f.cue==='runner'||f.cue==='climb'&&clock-story.shutters<4.85)continue;
    if(!f.captain&&dist<10&&!f.entry&&b.reloadUntil>clock&&clock>=b.reloadStart&&clock-b.reloadStart<.18){
      guardCall(f,'Ich lade nach! Gib mir Deckung!');
    }else if(!f.captain&&dist<11&&b.signal>clock&&b.signal-clock>.24&&b.gesture>.16){
      guardCall(f,b.mode==='flank'?'Ich gehe aussen rum!':'Vorsicht! Da drüben bewegt sich was.');
    }
    if(!f.lineClear){
      f.wait=Math.max(.72,f.wait);f.locked=f.alert=false;f.burst=0;continue;
    }
    if(b.signal>clock||b.listen>clock||b.stagger>clock||b.reloadUntil>clock||b.duck>.26){
      f.wait=Math.max(.56,f.wait);f.alert=f.locked=false;f.burst=0;continue;
    }
    f.wait-=dt;f.alert=f.wait<.51;
    if(f.alert&&!f.locked){
      const distracted=f.marked>clock&&!f.captain&&clearShot(ted.a.x,ted.a.z,f.x,f.z);
      if(distracted)f.goal.set(ted.a.x,ted.a.y+1.12,ted.a.z);
      else f.goal.copy(camera.position);
      f.locked=true;
    }
    if(!f.spoken&&clock>noticeUntil+1.1&&dist<10&&!action&&clock-(story.lastQuip||0)>8){
      story.lastQuip=clock;
      const adlib=f.captain?'cabin94':f.sector==='apron'?(f.role==='commander'?'runway94':'parked94'):
        f.role==='crew'?'fly94':f.role==='police'?'night94':f.role==='undercover'?'delay94':'';
      if(adlib&&!story['said_'+adlib]){story['said_'+adlib]=clock;crewCall(adlib);}
      else if(f.cue&&boardingCrew[f.role])crewCall(f.role);
      else message((speaker[f.role]||'Diana')+' · '+(quips[f.role]||'Einmal das Ticket, bitte!'),1.8);
      f.spoken=true;f.voiceUntil=noticeUntil;
    }
    if(f.wait<=0){
      // A camera can see over a counter while the animated muzzle is still
      // below it. Test both the barrel itself and the complete shot segment.
      mesh.userData.plumeAt(closest);
      projectile.origin.set(f.x,floorAt(f.z,f.x)+1.36-b.duck*.51,f.z);
      projectile.direction.subVectors(closest,projectile.origin);
      const barrel=projectile.direction.length();
      projectile.direction.normalize();
      const free=contacts.trace(projectile,barrel)===barrel;
      projectile.origin.copy(closest);projectile.direction.subVectors(f.goal,closest);
      const reach=projectile.direction.length();
      projectile.direction.normalize();
      if(!free||!clearShot(p.x,p.z,f.x,f.z)||contacts.trace(projectile,reach)<reach){
        f.wait=.34;f.locked=f.alert=false;f.burst=0;
        if(b.lowCover){b.side*=-1;b.think=clock;}
        continue;
      }
      emit(f,dist);
      if(f.shot!==.105){f.wait=.12;continue;}
      airportAI.fired(f,clock);
      if(!b.rounds)continue;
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
    projectile.origin.copy(a.prev);projectile.direction.copy(a.v).normalize();
    const length=a.v.length()*dt,stop=contacts.trace(projectile,length);
    if(stop<length)projectile.at(stop,v);
    segment.set(a.prev,v).closestPointToPoint(camera.position,true,closest);
    const contact=closest.distanceToSquared(camera.position)<.114&&
      (stop===length||projectile.direction.dot(closest.copy(camera.position).sub(v))<=0);
    if(!contact&&stop===length)mix?.soundscape?.pass(a,closest,camera.position,player.yaw);
    if(contact||a.age>1.25||stop<length){
      a.mesh.visible=false;
      if(contact){p.hitBearing=Math.atan2(-a.v.x,a.v.z);p.hp=Math.max(0,p.hp-[5,9,14][story.level]);regenDelay=[3,5,7][story.level];hurt=.35;presence.impact(.67);sound(83,46,.24);}
      else if(a.age<=1.25&&stop<length)surfaceHit(projectile,stop);
    }
  }
}
function animateActors(dt){
  for(const f of foes)if(f.mesh.visible){
    const b=f.brain,reload=b.reloadUntil>clock&&clock>b.reloadStart?(clock-b.reloadStart)/(b.reloadUntil-b.reloadStart):0;
    f.mesh.pose({time:clock*f.tempo,move:f.motion||0,brain:b,reload,zone:f.hitZone,groundAt:floorAt,compact:f.compactFall,reaction:f.reaction>=0?clock-f.reaction:10,reactSide:f.reactSide,health:f.hp/f.maxHp,entrance:f.arrived?clock-f.arrived:10,
      alert:f.alert,hit:f.flash/.13,shot:f.shot/.105,fall:f.fall,calm,softFlash:weaponFx.softFlash,showFlame:weaponFx.flame,talking:clock<f.voiceUntil||f.captain&&clock<dianaTalk});
  }
  residue.tick(dt,weaponFx);
}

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
  const immersive=settings.immersive&&!training;
  const guide=settings.keepTask||recalled||clock-objectiveSince<(immersive?2.35:4.6)||clock-lastProgress>(immersive?12:7.5);
  instruments.update(immersive,recalled||settings.keepTask,p,clock,loadout[p.weapon],stage===2&&!story.evacuated&&d<escortTask[3]);
  $('hud').classList.toggle('guided',guide);
  $('hud').classList.toggle('recalled',recalled||settings.keepTask);
  marker.hidden=(!guide&&(immersive||d>2.75))||action>0||(showdown&&Math.abs(delta)<.61)||(stage===6&&story.boarding===2&&(!story.turbulence||story.intercept)&&Math.abs(delta)<.53)||(aimMix>.2&&Math.abs(u)<.36&&Math.abs(target.y)<.45);
  const bearing=(Math.round(p.yaw*180/pi)%360+360)%360;
  label('bearing',headings[Math.round(bearing/45)%8]+' '+String(bearing).padStart(3,'0')+'°');
  $('ticks').style.backgroundPosition=(-bearing*1.11)+'px 0';
  if(recalled||settings.keepTask)radar(p,foes,currentTask(),clock,quality===0,general,story.sector);
  const progress=$('action');
  progress.hidden=action<=0;
  if(action>0){
    const caption=stage===0&&!search?'FRACHTLISTE NEHMEN':stage===2?'GITTER ÖFFNEN':stage===6&&story.turbulence?'RUFKNOPF DRÜCKEN':story.sector?currentTask()[0].toUpperCase():story.beltJam?'BAND NEU STARTEN':story.gate?(!story.unlatched?'ENTRIEGELN':!story.called?'DURCHSAGE':'EINSTIEG FREIGEBEN'):search?'BORDPASS SUCHEN':stage===4?(story.pass?(story.towerDone?'BAND STARTEN':'LIFT RUFEN'):'PAKET ABHOLEN'):stage===6?'VORHANG ÖFFNEN':stage===7?'KOFFER SICHERN':'KOFFER ÜBERGEBEN';
    if(progress.firstElementChild.textContent!==caption)progress.firstElementChild.textContent=caption;
    progress.lastElementChild.style.transform='scaleX('+action+')';
  }
  label('hp',Math.ceil(p.hp)+' HP');
  $('health').style.transform='scaleX('+Math.min(1,p.hp/100)+')';
  $('status').classList.toggle('low',p.hp<35);$('status').classList.toggle('bonus',p.hp>100);
  if(displayedItem!==loadout[p.weapon]){
    displayedItem=loadout[p.weapon];
    for(const mark of glassMarks)mark.style.display=+mark.dataset.glass===displayedItem.id?'':'none';
    $('weapon').title=window.boardingKit.describe(equipped[p.weapon],displayedItem.mods);
    label('weapon',slotName(p.weapon));$('silhouette').setAttribute('d',loadout[p.weapon].shape);
    const other=loadout[1-p.weapon].name;
    label('switch',({'DESERT EAGLE · GOLD':'EAGLE',DONNERPFOTE:'DONNER','TED-VENTION':'VENTION','GOLDEN TED':'GOLD'})[other]||other);
    $('switch').setAttribute('aria-label','Wechsel zu '+slotName(1-p.weapon));
  }
  const cache=ammoStock(),capacity=loadout[p.weapon].capacity;
  label('count',p.reload&&!p.reloadShells?'…':String(p.ammo));
  label('capacity',p.reload?' LADEN':' / '+capacity+(cache?'  +'+ballistics.left(cache,loadout[p.weapon]):''));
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
  $('intel').hidden=true;
  $('slate').hidden=film.name!=='intro'||film.time<14.05;
  fieldHUD();
  $('hud').classList.toggle('minimal',!guide);
  $('hud').classList.toggle('near',d<3);
  $('hud').classList.toggle('quiet',!guide&&d>4.5&&p.moving>.24);
  $('hud').classList.toggle('speaking',clock<noticeUntil);

  $('hud').classList.toggle('aim',aimMix>.92);
  if(hit>0){
    const age=hitLength-hit,progress=age/hitLength;
    hitX.style.opacity=String(Math.min(1,hit/.073));
    const impact=.92+.44*Math.exp(-age*74)+.105*Math.sin(progress*pi)*Math.exp(-age*9);
    hitX.style.transform=weaponFx.softFlash?'none':'scale('+impact+')';
  }else if(hitX.style.opacity!=='0')hitX.style.opacity='0';
  const mods=loadout[p.weapon].mods,h=$('hud');
  if(h.dataset.optic!==mods.optic)h.dataset.optic=mods.optic;
  h.classList.toggle('laser',mods.laser&&!p.reload&&!p.swap&&!p.inspect&&hit<=0);
  const projection=innerHeight/(2*Math.tan(camera.fov*pi/360));
  const gap=spread.gap(loadout[p.weapon],aimMix,calm,p,stride,projection)+'px';
  if(reticle.style.getPropertyValue('--gap')!==gap)reticle.style.setProperty('--gap',gap);
  const scope=displayedItem.kind==='sniper'&&mods.optic==='acog'&&!film.name&&stage>=2&&stage<8;
  const cover=scope?view.scopeBlend:0;
  scopeGlass.hidden=!cover;
  if(cover){
    scopeGlass.style.opacity=String(Math.min(1,cover*1.75));
    scopeGlass.style.setProperty('--eyepiece',100*view.scopeSize+'vmin');
  }
  reticle.hidden=!!(cover||p.inspect||p.reload||p.swap||arcade.pose(clock));
  campaignHUD();
  if(film.name||story.ride?.active)drops.hide();
  else drops.update(clock,p,mode==='play'&&stage>=2&&stage<8&&action===0,equipped,loadout);
  if((film.name?film.time>filmSubtitleEnd:clock>noticeUntil)&&$('notice').firstChild)$('notice').replaceChildren();
}

function step(dt){
  if(!training&&film.name){film.tick(dt);return;}
  clock+=dt;if(!training)narrative(dt);hurt-=dt;hit-=dt;
  if(!training&&film.name)return;
  const active=loadout[player.weapon];
  player.recover=Math.max(0,player.recover-dt);
  ballistics.settle(player,active,dt);
  const refill=supply.update(ammoStock(),player,loadout);
  if(refill){stamp(refill+'   /   RESERVE AUFGEFÜLLT',1.3);accent('in');if(!player.ammo)reload();}
  const remaining=player.cooldown;
  if(active.manual&&remaining>0&&remaining<=active.delay){
    const elapsed=active.delay-remaining;
    for(const [at,key] of manualCues){
      const mark=active.handling.cycle*at;
      if(elapsed<mark&&elapsed+dt>=mark)accent(key);
    }
  }
  // Preserve only the fraction of this tick beyond the deadline. The
  // simulation steps at most 20 ms and draw caps a stalled frame at 65 ms,
  // less than the shortest 77 ms interval. No idle time becomes fire credit.
  const overrun=remaining>0?Math.min(.02,Math.max(0,dt-remaining)):0;
  player.cooldown=remaining>dt+1e-9?remaining-dt:0;
  player.actionLeft=Math.max(0,(player.actionLeft||0)-dt);
  if(remaining&&!player.cooldown&&!player.ammo&&!player.reload&&player.afterShot==null&&ballistics.left(ammoStock(),active)){
    reload();
  }
  if(player.swap){
    player.swap=player.swap>dt+1e-9?player.swap-dt:0;
    if(player.swap<=player.drawTime&&player.weapon!==player.next){
      player.weapon=player.next;player.ammo=player.clips[player.weapon];accent('draw');
    }
  }
  player.inspect=Math.max(0,player.inspect-dt);
  const spec=loadout[player.weapon];
  const targetAim=aim&&!player.reload&&!player.swap&&!player.inspect&&!player.recover?1:0;
  const start=aimMix===0||aimMix===1?aimMix:player.aimPhase??aimMix;
  const u=player.aimPhase=calm?targetAim:start+clamp(targetAim-start,-dt*1.22/spec.ads,dt/spec.ads);
  aimMix=u*u*(3-2*u);
  if(player.reload>0){
    const before=1-player.reload/player.loadSpan;
    // Match the cooldown tolerance when the last tick lands on the latch.
    player.reload=player.reload>dt+1e-9?player.reload-dt:0;
    const after=1-player.reload/player.loadSpan;
    const sounds=reloadSounds(spec.id,player.reloadShells);
    for(const [at,key] of sounds){
      if(before>=at||after<at||key==='snap'&&!player.emptyReload)continue;
      accent(key);
      if(key==='shell'||key==='in'){
        player.ammo=player.clips[player.weapon]=ballistics.load(ammoStock(),spec,player.ammo,key==='shell'?1:Infinity);
        if(key==='shell'&&player.stopLoading&&player.ammo){
          player.reload=Math.min(player.reload,player.loadSpan*.32);
          break;
        }
      }
    }
    if(!player.reload){
      stats.loads=(stats.loads||0)+1;
      player.emptyReload=player.stopLoading=false;
    }
  }
  regenDelay=Math.max(0,regenDelay-dt);
  if(!regenDelay&&player.hp>0&&player.hp<100)player.hp=Math.min(100,player.hp+dt*7);
  if(story.ride?.active&&!training){
    if(boardingField.drive(story,player,dt,clock,sound,stamp)){
      ted.tick(dt,clock,stage,story,player,null);
      story.ride.active=false;story.rideDone=true;story.beat=2;story.opened=story.chiefAt=clock;
      stats.ride=true;stamp('AUSSTEIGEN   /   ZUR SERVICETREPPE');sound(112,37,.66);
      updateObjective();saveProgress();
    }
    pointCamera();
  }else move(dt);
  spread.tick(dt,spec,player,stride);
  if(training){
    trainingRoom.tick(clock,weaponFx);arcade.tick(clock);
    triggerStep(overrun);
    if(story.pop<2&&clock>=story.restockPop)story.pop=2;
    if(story.star<2&&clock>=story.restockStar)story.star=2;
    return;
  }
  enemies(dt);arcade.tick(clock);
  ted.tick(dt,clock,stage,story,player,ally.visible?ally.position:null);
  if(story.ride?.active&&player.hp>0){
    triggerStep(overrun);
    mix?.vitals(player.hp);return;
  }
  if(player.hp>0&&!bonus&&player.x>22.5&&Math.abs(player.z+12)<1.85){
    bonus=true;player.hp=Math.min(125,player.hp+25);chime();stamp('RATION GEFUNDEN');stride.grab();line('burger');story.snackCue=clock+2.7;
    if(service.open(stage,story))saveProgress(false,true);
  }
  if(stage===6&&story.boarding===2&&captain.hp<=4&&captain.hp>0&&!secondAct){
    secondAct=true;captain.wait=Math.max(captain.wait,1.1);
    sound(140,37,.72,.14);story.turbulence=clock;presence.impact(1);player.yaw=-pi/2;player.pitch=0;captain.mesh.visible=captain.shade.visible=false;clearEffects();updateObjective();
    saveProgress();mix?.thunder();stamp('TURBULENZEN   /   REIHE 03');message('General Ted · Zurück zum gelben Rufknopf in Reihe drei!',3.6);chime();
  }
  if(stage===6&&captain.hp===2&&story.intercept&&!story.lastCall){
    story.lastCall=clock;captain.wait=1.35;clearEffects();
    updateObjective();stamp('LETZTER AUFRUF   /   COCKPIT',2);
    order('final');saveProgress();
    sound(211,96,1.1,.15);
  }
  if(timeToDeparture()<=0){
    overlay('lost');label('title','ABFLUG VERPASST');
    label('intro',stage===5?'Die Brücke ist abgedockt. Weiter ab Gate B7.':'Diana ist mit dem Futterkoffer abgehoben. Weiter ab der Kabine.');return;
  }
  if(!player.hp){overlay('lost');return;}
  mix?.vitals(player.hp);
  triggerStep(overrun);
  if(search){
    const bag=lobby.bagAt(calm?0:clock);
    baggage[1]=bag.x;baggage[2]=bag.z;
  }
  const [,x,z,r]=currentTask();
  const near=Math.hypot(player.x-x,player.z-z)<r;
  const onLift=(stage===2&&player.z<4.25)||(stage===3&&player.z<=-5.26);
  const inAisle=stage===5&&Math.abs(player.z-jetZ)<.54&&Math.abs(player.x+6)<1.4;
  if(missionTick(dt,near))return;
  if(stage===0&&!search){
    if(contactAt(near,dt,-6.14,1.53,9.91))advance();
    return;
  }
  if(stage===7&&near)handTarget={x:caseMesh.position.x,y:caseMesh.position.y+.36,z:caseMesh.position.z,until:clock+.28};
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
  if(!moves.crossing){
    gait.reset();presence.reset();handTarget=null;
    if(player)player.recover=player.recoil=player.recoilSide=player.recoilShot=player.vx=player.vz=player.sprint=player.moving=0;
  }
  if(player)player.series=0;
  for(const [id,t] of touches){
    const owner=$(t.floating?'look':t.id);
    if(owner.hasPointerCapture(id))owner.releasePointerCapture(id);
  }
  keys.clear();touches.clear();resetTrigger();gamepad.release();moves.release();
  axes.x=axes.y=stick.x=stick.y=0;$('nub').style.transform='';focus(false);
}
function startTraining(){
  if(mode!=='intro')return;
  clearTimeout(menuPulse);menuPulse=0;radio.cancel();camera.clearViewOffset();
  reset();clear();training=true;mode='play';stage=4;story.skip=true;story.practice=true;
  trainingRoom??=boardingTraining(T,calm);trainingRoom.reset();trainingRoom.scene.add(camera);arcade.host(trainingRoom.scene);residue.host(trainingRoom.scene);
  Object.assign(player,{x:0,z:trainingRoom.line,yaw:0,pitch:0});production.update(clock,stage,story,player,quality);pointCamera();
  document.body.classList.add('training');
  for(const id of ['look','controls','hud','trainStatus'])$(id).hidden=false;
  $('brief').hidden=true;$('touch').hidden=!mobile;$('ribbon').hidden=true;
  $('hud').classList.remove('cinematic');$('pause').textContent='×';
  $('pause').setAttribute('aria-label','Zurück zur Werkstatt');
  if(!$('trainResult')){
    const result=document.createElement('span');result.id='trainResult';$('trainStatus').append(result);
  }
  label('trainHint','Ab der gelben Linie gelten 3, 6 und 12 m. Sterne zählen extra. Mit × zurück.');
  $('trainHint').hidden=false;
  last=performance.now();audioStart();mix?.scene('menu');hud();if(!mobile)lock();
}
function leaveTraining(){
  mode='intro';training=false;clear();document.exitPointerLock?.();arcade.reset();
  scene.add(camera);arcade.host(scene);residue.host(scene);view.reset();stride.reset();reset();remix();
  document.body.classList.remove('training');
  for(const id of ['look','controls','hud','touch','trainStatus','trainHint'])$(id).hidden=true;
  $('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','Pause');
  $('brief').hidden=false;frame=0;resize();requestAnimationFrame(()=>{if(mode==='intro'&&!document.querySelector('dialog[open]'))$('editGear').click();});
}
function drawTraining(dt){
  for(let rest=dt;rest>0;){const delta=Math.min(rest,.02);step(delta);rest-=delta;}
  camera.fov=(camera.aspect<.8?85:67)*(1-loadout[player.weapon].zoom*aimMix);
  camera.updateProjectionMatrix();
  residue.tick(dt,weaponFx);
  poseView(dt,false);hud();
  label('trainScore',stats.hits+' / '+stats.shots+'    ·    ★ '+(stats.heads||0));
  label('trainResult',trainingRoom.readout());
  $('trainHint').hidden=clock>6||stats.shots>2;
  renderer.render(trainingRoom.scene,camera);
}
function overlay(next){
  mix?.soundscape?.reset();instruments.reset();
  if(training){leaveTraining();return;}
  if(next==='pause')view.endFlash();
  if(next!=='pause'){
    pendingSave=null;moves.reset();stride.reset();view.reset();
    legs(player,{},false,calm);
  }
  canvas.classList.remove('turning');mix?.vitals(100);
  lockAcknowledged=false;
  $('intel').hidden=true;$('fx').style.setProperty('--blackout','0');drops.hide();mode=next;remix();clear();document.exitPointerLock?.();if(voice)radio.cancel();
  for(const id of ['controls','touch','look','hud'])$(id).hidden=true;
  $('brief').hidden=false;
  const paused=next==='pause',won=next==='won';
  const prior=book.record(story.level,story.race);
  if(won){ending=book.finish(story,clock,stats,bonus);
    if(story.race&&!story.practice)ending=(clock<=360?'ZEITRENNEN GESCHAFFT':'ZEIT ÜBERSCHRITTEN')+'  /  '+ending;
    selector.refresh();mix?.scene('home');mix?.victory();}
  $('resumeRun').hidden=true;
  $('chapter').textContent=paused?'CALL OF TEDDY: LAST BOARDING':won?ending:'EINSATZBERICHT   /   TED 141';
  const report=$('report');report.hidden=paused;report.replaceChildren();
  if(!paused){
    const details=[['Zeit',Math.floor(clock/60)+':'+String(Math.floor(clock%60)).padStart(2,'0')],
      ['Treffer',stats.hits+' / '+stats.shots],['Quote',stats.shots?Math.round(100*stats.hits/stats.shots)+' %':'–'],
      ['Akten',countFinds(story.found)+' / 6'],['Neustarts',stats.retries],['Route',story.route==='cafe'||story.route==='shop'?'Café':story.route?'Lounge':'–']];
    details.push(['Kontakte',stats.contacts||0],['Ted hilft',stats.support||0],['Lara deckt',stats.cover||0],
      ['Kurier',story.caught?'Eingeholt':story.documents?'Gestoppt':'–'],['Schlepper',stats.ride?'Im Ziel':'–']);
    details.push(['Kopf',stats.heads||0],['Körper',Math.max(0,stats.hits-(stats.heads||0))],
      ['Ted-Funk',(story.tedVisits||0).toString(2).replaceAll('0','').length],['Beste Serie',stats.longest||0],['Strecke',Math.round(stats.meters||0)+' m'],['Nachgeladen',stats.loads||0],['Extras',stats.specials||0]);
    if(won&&!story.practice){
      details.push(['Reisende begleitet',assisted()+' / 2']);
      if(Number.isFinite(story.remaining))details.push(['Zeit bis Abflug',story.remaining+' s']);
      details.push(['Katze',story.rescued?'Gerettet':'Verpasst'],['Boni',(+story.sortBonus + +story.towerBonus)+' / 2'],
        ['Vergleich',prior?(clock<prior?'−':'+')+Math.abs(clock-prior).toFixed(1)+' s':'Erster Lauf']);
    }
    for(const [name,value] of details){
      const box=document.createElement('div'),number=document.createElement('b');
      box.textContent=name;number.textContent=value;box.append(number);report.append(box);
    }
  }
  $('title').textContent=paused?'PAUSE':won?'KOFFER GESICHERT':'EINSATZ BEENDET';
  $('intro').textContent=paused?currentTask()[0]:won?'General Ted: „'+(story.rescued?'Beförderung für zwei. Wer öffnet die Dose?':story.found===63?'Sechs Akten. Und keine einzige Speisekarte.':story.towerBonus&&story.sortBonus?'Zeit gespart. Die investiere ich in ein Nickerchen.':'Mission erfolgreich. Und jetzt mach die verdammte Dose auf.')+'“':'Diana hat den Koffer noch. Versuch es noch einmal.';
  $('go').textContent=paused?'Fortsetzen  →':next==='lost'&&checkpoint?'Ab Kontrollpunkt  →':'Erneut spielen  →';
  $('brief').classList.toggle('victory',won);
  $('brief').classList.remove('closing');$('skipEnding').hidden=true;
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
    chapterCue();
    if(settings.immersive&&!story.race&&!story.practice){
      story.introduced=story.skip=story.arrivalCall=true;story.arrivalAt=clock;
      story.liveIntro=true;updateObjective();
      message('Durchsage · Flug TED 141 nach Mallorca. Bitte halten Sie Ihre Bordkarten bereit.',5.3);
    }else startFilm('intro');
  }
  for(const id of ['look','controls','hud'])$(id).hidden=false;
  $('touch').hidden=!mobile;pointCamera();hud();
  last=performance.now();if(!mobile)lock();
}
let lockAcknowledged=false;
function lock(){
  try{$('look').requestPointerLock?.()?.catch(()=>{});}catch(e){/* drag also works */}
}
$('restart').onclick=()=>{racing=!!story.race;practice=!!story.practice;mode='intro';play();};
$('go').onclick=play;
// A second finger on Pause need not generate a click while the stick is held.
$('pause').onpointerdown=e=>{
  if(e.pointerType==='touch'&&mode==='play'){e.preventDefault();overlay('pause');}
};
$('pause').onclick=()=>{if(mode==='play')overlay('pause');};
$('exit').onclick=()=>document.exitPointerLock?.();
window.addEventListener('keydown',e=>{
  if(e.repeat||mode==='error'||document.querySelector('dialog[open]'))return;
  if(mode!=='play'){if(e.code==='Enter'&&!e.target.closest('button,a,select')){e.preventDefault();play();}return;}
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();overlay('pause');return;}
  if(film.name){
    if(['Space','Enter','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();film.skip();}
    return;
  }
  if(!$('junction').hidden&&(e.code==='Digit1'||e.code==='Digit2')){
    if(story.pass)chooseReturn(e.code==='Digit1'?'hall':'service');
    else chooseRoute(e.code==='Digit1'?'lounge':'shop');
    return;
  }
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
  if(e.code==='Space'){e.preventDefault();jumpOrCross();}
  if(e.code==='KeyX'||e.code==='ControlLeft'){e.preventDefault();duck();}
  keys.add(e.code);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{if(mode==='play')overlay('pause');});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')overlay('pause');remix();});
document.addEventListener('pointerlockchange',()=>{
  const held=document.pointerLockElement===$('look');
  if(!held&&lockAcknowledged&&mode==='play'&&!mobile)overlay('pause');
  lockAcknowledged=held;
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
    if(film.name){film.skip();return;}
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
    const shot=id==='fire'||(id==='look'&&e.pointerType==='mouse'&&e.button===0);
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY,start:e.clientX,id,shot});
    if(id==='pad')joystick(e);
    if(shot&&stage>=2&&stage<8)syncTrigger();
  };
}
window.addEventListener('pointermove',e=>{
  const t=touches.get(e.pointerId);
  if(!t||document.pointerLockElement)return;
  if(t.id==='pad')joystick(e);
  else if(t.id==='aim'&&e.pointerType==='touch'){
    const dx=e.clientX-t.start;
    moves.touch(Math.abs(dx)<15?0:clamp(dx/44,-1,1));
    if(Math.abs(dx)>=15)focus(true);
  }else look(e.clientX-t.x,e.clientY-t.y);
  t.x=e.clientX;t.y=e.clientY;
});
function release(e){
  const t=touches.get(e.pointerId);if(!t)return;
  if(t.id==='pad'){stick.x=stick.y=0;$('nub').style.transform='';}
  if(t.id==='aim')moves.touch(0);
  if(t.floating)resetPad();
  touches.delete(e.pointerId);syncTrigger();
  if(t.shot&&e.type==='pointercancel'&&!firing)queued=0;
}
for(const name of ['pointerup','pointercancel'])window.addEventListener(name,release);
window.addEventListener('lostpointercapture',e=>{
  if(e.pointerType!=='mouse'||!document.pointerLockElement)release(e);
});
// Pointer Events emit no second pointerdown for a mouse chord. Its button
// transition arrives as pointermove, even when the cursor does not move.
window.addEventListener('pointermove',e=>{
  if(mode!=='play'||film.name||e.pointerType!=='mouse'||e.button<0)return;
  if(e.target!==$('look')&&!document.pointerLockElement&&!touches.has(e.pointerId))return;
  if(e.button===2&&(e.buttons&2))focus(!aim);
  if(e.button!==0)return;
  if(!(e.buttons&1)){release(e);return;}
  if(!touches.has(e.pointerId)){
    touches.set(e.pointerId,{id:'look',x:e.clientX,y:e.clientY,shot:true});
    syncTrigger();
  }
});
let last=0,frame=0,live=true,scale5=1;
const qualityMenu=$('quality');
// During the first slow sample window, trim distant atmospheric work and
// reflections. Weapon feedback has its own pool and never reads this tier.
function decorTier(){return scale5<1?Math.max(0,quality-1):quality;}
function setScale(next){
  scale5=next;headroom=0;
  for(const patch of reflections)patch.visible=decorTier()>0;
  resize();
}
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
  applyWeaponFX();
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
    setScale(Math.max(.68,scale5-.16));return;
  }
  if(quality===0&&headroom>=4&&fps>46&&scale5<1){
    setScale(Math.min(1,scale5+.16));return;
  }
  // Avoid switching the geometry tier for a short dip. Only change one
  // resolution step per window and require sustained headroom to restore it.
  if(quality>0&&fps<42){
    if(scale5>.83){setScale(.82);return;}
    applyQuality(quality-1);return;
  }
  if(quality>0&&scale5<1&&fps>54&&headroom>=2){
    setScale(1);return;
  }
  // Test the low tier uncapped for one sample window before increasing detail.
  const target=quality===0&&headroom<4?29:55;
  headroom=fps>target?headroom+1:0;
  if(headroom>=5&&quality<2)applyQuality(quality+1);
}
applyQuality(preference==='auto'?(mobile?1:2):Number(preference));
function resize(){
  const aspect=innerWidth/innerHeight;
  camera.aspect=aspect;
  const zoom=aimMix?loadout[player.weapon].zoom*aimMix:0;
  camera.fov=(aspect<.8?85:67)*(1-zoom);
  camera.updateProjectionMatrix();
  const budget=preference==='3'?3750000:(mobile?[320000,740000,1300000]:[620000,1200000,2050000])[quality];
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
  general.update({x:-6.89,y:0,z:-39.7,yaw:.08,film:true,wave:.55},t,{},index===2);
  production.finale(index===0?5.19+.56*Math.sin(t*4):7);
  apron(t,player,false,quality===0);renderer.render(scene,reelCam);
}
$('roll').addEventListener('close',()=>{passingDiana.visible=false;frame=0;});
function poseView(dt,cinematic){
  const p=player,spec=loadout[p.weapon];
  const draw=!p.swap?0:p.swap<=p.drawTime?p.swap/p.drawTime:1-(p.swap-p.drawTime)/spec.draw;
  const kick=(p.cooldown-(p.series?0:spec.pause))/spec.delay;
  if(cinematic||stage<2||stage===8)view.reset();
  else if(p.pitch< -1.21&&!aim)view.lower(dt,quality,calm,weaponFx);
  else view.update({dt,quality,fx:weaponFx,training,crossing:moves.vault,bracing:stride.bracing,vault:moves.height,time:clock,weapon:equipped[p.weapon],aim:aimMix,kick:Math.max(0,kick),recoil:spec.kick,locked:!p.ammo,rounds:p.reloadShells||3,
      toss:arcade.pose(clock),crouch:stride.crouching,airborne:Number(stride.airborne),
      lightLevel:training?.86:clamp((ambient.intensity+sun.intensity)*.27,0,1),
      reload:p.reload?1-p.reload/p.loadSpan:0,empty:p.emptyReload,inspect:p.inspect?1-p.inspect/1.9:0,mods:spec.mods,swap:Math.sin(pi*.5*draw),moving:feel.stride,sprint:p.sprint,calm,stridePhase:p.stride,lean:p.lean,interaction:Math.max(action,stride.reaching),landing:stride.impact,feel,motion:weaponFx.weaponMotion});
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
  const paceMobile=mobile&&preference!=='3';
  const limit=mode==='intro'?(paceMobile?.049:.032):(quality===0&&!probe)?.031:paceMobile?.014:.0075;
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
    const docking=stage===4&&story.gate&&!calm?.82*(1-clamp(story.hold/holdLength(),0,1)):0;
    const separation=stage<6?Math.max(docking,preRoll):calm||!story.dockedAt?1:.075+.925*clamp((clock-story.dockedAt+film.time)/1.36,0,1);
    moveBridge(separation*separation*(3-2*separation));
    if(cabinDoor.visible)cabinDoor.position.x=-6+3.23*(1-clamp((separation-.51)*2.05,0,1));
    updateBoard(clock,stage,story.evacuated);escalator(clock,stage===2&&!story.evacuated);
    staffWing(story.pass&&stage===4,player,calm,dt,ted.a,story,sound,clock);
    lobby(clock,player,calm,quality===0,search,stage>=5,ted.a);shops(clock,player,calm,quality===0,stage,story);apron(clock+film.time,player,calm,quality===0,film.name==='intro'?Math.min(1,film.time/2.3):-1);
    fixtures.tick(clock,calm);contacts.beginFrame();
    let rest=dt;while(rest>0&&mode==='play'){const tick=Math.min(rest,.02);step(tick);rest-=tick;}
    if(mode!=='play'){requestAnimationFrame(draw);return;}
    mix?.soundscape?.tick(player,story,stage,clock,clearShot,film.name);
    effect();animateActors(dt);flightDeck(stage,story,clock,calm,dt);
    general.update(film.name?{...ted.a,film:true,walk:0}:ted.a,clock+film.time,story,clock<tedTalking,teamReaction(story,clock+film.time),player);
    const p=player,spec=loadout[p.weapon],motion=weaponFx.cameraMotion;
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
    const cinematic=!!film.name;
    $('hud').classList.toggle('cinematic',cinematic);
    const magnification=spec.zoom;
    const fov=(camera.aspect<.8?85:67)*(1-magnification*aimMix)+(motion*5.8*gait.stretch*(1-aimMix));
    if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
    carryCase();if(cinematic)bagView.visible=false;
    canvas.classList.toggle('turning',!cinematic&&!calm&&quality>=2&&feel.blur>.28&&aimMix<.1);
    const hand=handTarget&&handTarget.until>clock?moves.hand(camera,handTarget.x,handTarget.y,handTarget.z):null;
    stride.pose(dt,action,cinematic||stage===8&&clock-returnStart>.4,hand,moves.vault,!!(p.reload||p.inspect||arcade.pose(clock)));
    legs(p,{top:camera.position.y,crouching:stride.crouching,crossing:moves.vault,vault:moves.height,airborne:stride.airborne,lean:moves.amount},!cinematic&&!story.ride?.active,calm);
    poseView(dt,cinematic);
    hud();
  }else if(mode==='won'){
    production.finale(7);production.update(clock,stage,story,player,quality,true);
    scenery.update(clock,stage,story,player,quality,true,true);
    general.update({x:-6.89,y:0,z:-39.7,yaw:-.39,film:true,wave:.55},clock,{},false);
    camera.fov=54;camera.updateProjectionMatrix();
    camera.position.set(-7,1.48,-35.68);camera.lookAt(camera.aspect<.9?-7.3:-8.62,.84,-39.7);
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
    const sceneClock=mode==='intro'?ms*.001:mode==='won'?clock+(ms-finishTime)*.001:clock+film.time;
    life(sceneClock,stage,story,quality,film.name==='ending'?'won':mode,film.name==='ending'?film.time-2.73:mode==='won'?7:0);
    sequence(sceneClock,stage,story,player,quality,general,foes,mode);
    terminalFX(sceneClock,stage,story,quality,mode,mode==='play'?currentTask():null,action);
    team(sceneClock);
    setpieces(sceneClock,mode==='play'?stage:-1,story,quality,player);
    const missionScene=mode==='play'?story:{};
    towerSet(missionScene,sceneClock);hallSet(missionScene,sceneClock);
    airside(missionScene,sceneClock,quality,-1);
    if(mode==='play'&&film.name)film.frame(ted.a,story,quality);
    light(sceneClock,player,quality,stage,preference==='3',story);
    if(missionScene.sector){
      const dark=story.sector==='tower'&&story.beat===1;
      ambient.intensity=dark?.52+(calm?0:Math.max(0,1-(clock-story.blackAt)*4)*2.9):1.74;sun.intensity=dark?.28:1.65;
      scene.fog.density=story.sector==='apron'?.018:.011;
      scene.fog.color.setHex(dark?0x182432:0x808e98);
    }
    if(film.name==='ending'&&film.time>=5.33){
      production.update(sceneClock,stage,story,player,quality,true);
      scenery.update(sceneClock,stage,story,player,quality,true,true);
    }
    if(mode==='play'||mode==='intro')details94.tick(dt,sceneClock,mode==='intro'?-1:stage,story,decorTier());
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
