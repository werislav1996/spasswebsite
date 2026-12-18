'use strict';
window.createBoardingScene=function({T,scene,box,round,sign,paper,picture,jetZ,rise},calm){
  // Two rows of rain outside the terminal's glazing, one shared draw call.
  const rainGeometry=new T.BufferGeometry(),vertices=[],speed=[];
  for(let i=0;i<1200;i++){
    const x=i<920?Math.random()*48-17:i%2?29+Math.random()*3:-17-Math.random()*3;
    const z=i<660?-19.35-Math.random()*7:i<920?-36-Math.random()*13:Math.random()*42-21;
    const y=Math.random()*12,rate=5+Math.random()*4;
    vertices.push(x,y,z,x+.045,y,z);
    speed.push(rate,-rate);
  }
  rainGeometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  rainGeometry.setAttribute('speed',new T.Float32BufferAttribute(speed,1));
  const storm=new T.LineSegments(rainGeometry,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{seconds:{value:0}},
    vertexShader:'uniform float seconds; attribute float speed; void main(){vec3 p=position; p.y=mod(p.y-seconds*abs(speed),12.)+(speed<0.?.27:0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:'void main(){gl_FragColor=vec4(0.72,0.87,1.,0.34);}'
  }));
  scene.add(storm);
  const screen=paper(640,280),face=new Image();
  face.src='../assets/cast/diana.webp';
  const displays=[picture(screen,7,2.65,4.75,5.61,3),picture(screen,-11.65,5.41,-18.55,5.9,2.54)];
  let last=-1;
  function broadcast(t){
    const frame=calm?1:Math.floor(t*5);
    if(frame===last)return;
    last=frame;
    const c=screen;
    c.fillStyle='#361824';c.fillRect(0,0,640,280);
    c.fillStyle='#942f36';c.fillRect(0,0,640,52);
    c.fillStyle='#fff';c.font='bold 26px monospace';c.fillText('● LIVE     KAPITÄNIN DIANA',20,35);
    c.font='900 64px Arial';c.fillText('TED 141',20,132);
    c.font='bold 32px Arial';c.fillStyle='#ffdf86';c.fillText('LETZTER AUFRUF',22,181);
    c.font='bold 25px monospace';c.fillText('MALLORCA   /   B7',22,243);
    if(face.naturalWidth)c.drawImage(face,418,55,183,244);
    c.fillStyle='#080f2438';
    for(let y=frame%5;y<280;y+=5)c.fillRect(0,y,640,1);
    for(const m of displays)m.material.map.needsUpdate=true;
  }
  const paw=paper(160,160);
  paw.fillStyle='#b39764';paw.fillRect(6,27,148,112);paw.fillRect(7,13,68,26);
  paw.fillStyle='#f5e6b6';paw.fillRect(14,35,131,92);
  paw.fillStyle='#334044';paw.font='bold 27px monospace';paw.fillText('TED 141',20,65);
  for(let i=0;i<4;i++)paw.fillRect(22,75+10*i,91-8*i,4);
  paw.fillStyle='#973731';paw.fillRect(89,87,49,28);
  const finds=[[4.2,14.5],[-2.8,-12.4],[-9.7,jetZ],[-12.05,12.48],[-18.43,-7.65],[-6,-24.23]].map(([x,z])=>{
    const m=picture(paw,x,1.16+(z<0?rise:0),z,.43,.43,0,true);
    m.visible=false;return {m,x,z,base:m.position.y};
  });
  const crate=paper(256,180);
  crate.fillStyle='#db9852';crate.fillRect(0,0,256,180);
  crate.fillStyle='#142739';crate.fillRect(9,9,238,122);
  crate.fillStyle='#ffeab5';crate.font='bold 28px monospace';crate.fillText('MIAU!',83,166);
  for(const x of [82,174]){
    crate.fillStyle='#d0db85';crate.beginPath();crate.ellipse(x,75,24,14,0,0,7);crate.fill();
    crate.fillStyle='#111';crate.fillRect(x-4,62,8,26);
  }
  const rescue=picture(crate,-5.35,.65,10.73,.88,.64);
  const mini=sign('!   MIAU',-5.35,1.48,10.73,1.12,.36,'#452822','#ffe088');
  // Low amber runway lights and reflected bands on the wet asphalt.
  const streak=paper(64,256),fade=streak.createLinearGradient(0,0,0,256);
  fade.addColorStop(0,'#ffb53699');fade.addColorStop(1,'#ff711000');
  streak.fillStyle=fade;streak.fillRect(0,0,64,256);
  for(let x=-23;x<=23;x+=3){
    box(x,.15,-44,.2,.28,.2,0x382c22);
    box(x,.33,-44,.18,.09,.17,0xffb443,0,0,0,false);
    if(x%2){
      const glow=picture(streak,x,.042,-42.3,.22,3.45,0,true);
      glow.rotation.x=-Math.PI/2;
    }
  }
  const caution=sign('B7   /   VORFELD',-2.8,1.65,-36,2.75,.58,'#172634','#ffce57');
  caution.rotation.y=Math.PI;
  for(const x of [-3.82,-1.78])round(x,.7,-36,.073,1.4,.073,0x4a535c);
  const shadows=paper(128,128),grad=shadows.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#0e1824af');grad.addColorStop(1,'#14283500');
  shadows.fillStyle=grad;shadows.fillRect(0,0,128,128);
  const grounding=picture(shadows,-7.12,.001,-39.7,3.8,2.7,0,true);
  grounding.rotation.x=-Math.PI/2;
  const carrier=new T.Group();scene.add(carrier);
  const amber=new T.MeshLambertMaterial({color:0xc28943});
  for(const [y,w,h,depth] of [[.35,.78,.57,.52],[.67,.4,.08,.1]]){
    const m=new T.Mesh(new T.BoxGeometry(w,h,depth),amber);
    m.position.set(-6.05,y,-39.75);carrier.add(m);
  }
  const crateArt=picture(crate,-6.05,.36,-39.48,.79,.58);
  function update(time,stage,story,p,quality,end=false,free=false){
    storm.visible=!story.sector&&!calm&&quality>0;
    if(storm.visible){
      storm.material.uniforms.seconds.value=time;
      rainGeometry.setDrawRange(0,quality===1?1840:vertices.length/3);
    }
    const live=!story.sector&&!end&&stage>=2&&stage<5;
    // The emergency channel takes over the public board at glass break.
    // Keep Diana on the upper screen once the chase moves upstairs.
    displays[0].visible=live&&stage===2&&!story.evacuated&&time-story.alarm<1.64;
    displays[1].visible=live&&stage>=3;
    if(displays[0].visible||displays[1].visible)broadcast(time);
    grounding.visible=end;carrier.visible=crateArt.visible=end&&story.rescued;
    crateArt.visible=carrier.visible&&!free;
    carrier.rotation.y=0;
    carrier.children[1].rotation.z=free?-.18:0;
    finds.forEach(({m,x,z,base},i)=>{
      m.visible=!end&&!(story.found&(1<<i))&&Math.hypot(p.x-x,p.z-z)<14;
      if(m.visible){
        m.rotation.y=Math.atan2(p.x-x,p.z-z);
        m.position.y=base+(calm?0:.086*Math.sin(time*3+i));
      }
    });
    mini.visible=rescue.visible=!end&&stage===2&&!story.evacuated&&!story.rescued;
    if(rescue.visible)mini.rotation.y=rescue.rotation.y=Math.atan2(p.x+5.35,p.z-10.73);
  }
  update(0,0,{found:0},{x:0,z:17},0);
  return {update,finds};
};
