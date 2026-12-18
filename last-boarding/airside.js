'use strict';
// Concrete service lane, rain, a taxiing jet and a moving departure shot.
window.boardingAirside=function({T,scene,paper,rise,contacts,navy,gold,teal,cream},calm){
  const group=new T.Group(),plane=new T.Group(),origin=boardingOperation.base.apron;
  group.position.set(0,rise,origin);scene.add(group);group.add(plane);group.visible=false;group.updateMatrix();
  const iron=0x4c6066,rubber=0x151f26,box=new T.BoxGeometry(),m=new T.Object3D(),color=new T.Color();
  function build(parent,capacity){
    const mesh=new T.InstancedMesh(box,new T.MeshLambertMaterial(),capacity);
    mesh.receiveShadow=true;mesh.count=0;parent.add(mesh);
    return (x,y,z,w,h,d,c,ax=0,ay=0,az=0)=>{
      m.position.set(x,y,z);m.rotation.set(ax,ay,az);m.scale.set(w,h,d);m.updateMatrix();
      if(parent===group&&Math.abs(x)<16&&Math.abs(z)<23&&h>.04)contacts.add(m.matrix,'box',group.matrix);
      mesh.setMatrixAt(mesh.count,m.matrix);mesh.setColorAt(mesh.count++,color.setHex(c));
    };
  }
  const bar=build(group,970),jet=build(plane,140);
  function label(parent,x,y,z,w,h,text,bg='#0a3741',fg='#ffc055'){
    const ctx=paper(768,124);ctx.fillStyle=bg;ctx.fillRect(0,0,768,124);
    ctx.fillStyle=fg;ctx.textAlign='center';ctx.font='900 82px Arial';ctx.fillText(text,384,92,733);
    const map=new T.CanvasTexture(ctx.canvas);map.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    mesh.position.set(x,y,z);parent.add(mesh);
  }
  bar(0,-.19,-17,205,.36,166,0x47535e);
  bar(0,.005,-38,180,.034,16,0x283039);
  for(let n=-18;n<=18;n++){
    bar(n*4,.034,-38,2,.016,.22,cream);
    for(const side of [-1,1]){
      bar(n*4,.12,-38+side*7,.22,.19,.18,gold);
      bar(14.53*side,.4,n*2,1,.84,1.97,n%2?0xab5e38:cream);
    }
    const h=4+Math.sin(n*173)**2*10;
    bar(n*4,h/2,-70,4.04,h,8,iron);
    for(let j=1;j<4;j++)bar(n*4,h-j*.95,-65.94,3.4,.26,.08,j===2?gold:navy);
  }
  for(const x of [-14,14])for(let i=0;i<4;i++){
    const z=14-i*10;
    bar(x,5,z,.25,10,.23,iron);
    bar(x,9.3,z,2.7,1.02,.31,navy);
    for(let j=0;j<5;j++)bar(x-1+j*.5,9.3,z+.17,.4,.78,.075,cream);
  }
  for(const x of [-8,3])for(let j=-7;j<8;j++)bar(x,.016,j*2,.1,.018,1.37,gold);
  for(const z of [-8,4])bar(-2.5,.013,z,11,.018,.085,gold);
  // The green chevrons follow the actual three legs of the tug route. Vehicle
  // movement and all road constraints stay under the mission's control.
  function arrow(x,z,across=false){
    for(const s of [-1,1])bar(x+(across?0:s*.223),.035,z+(across?s*.223:0),
      across?.743:.115,.016,across?.115:.743,0x89dfcb,0,s*.66);
  }
  for(const z of [12,8,5])arrow(-7.9,z);
  for(const x of [-5,-2,1])arrow(x,4.12,true);
  for(const z of [2,-2,-6])arrow(3.1,z);
  for(const [x,z,w,d] of boardingOperation.cargo){
    bar(x,.14,z,w,.24,d,iron);
    bar(x,1.32,z,w-.08,2.23,d-.1,0x7b7260);
    for(const side of [-1,1]){
      for(let i=0;i<5;i++)bar(x+(i/4-.5)*(w-.2),1.34,z+side*d/2,.106,2.39,.105,navy);
      for(let i=0;i<3;i++)bar(x+side*w/2,1.34,z+(i-1)*(d/2-.09),.11,2.4,.1,iron);
      bar(x,1.54,z+side*d/2,w,.16,.113,gold);
      for(let j=-1;j<=1;j++)bar(x+side*w*.501,1.378+j*.497,z,.037,.102,d-.109,0x5d5041);
      for(let j=-1;j<=1;j+=2){
        bar(x+w*.332*j,2.479,z,.143,.039,d,0x445456);
        bar(x+w*.332*j,1.53,z+side*d*.503,.149,.263,.14,iron);
      }
    }
    label(group,x,.96,z+d/2+.067,2.45,.47,'MCB   /   141');
  }
  bar(-7,3,16.75,25,6,1,iron);
  bar(-7.94,1.6,16.16,4.5,3.2,.21,navy);
  bar(-3.82,3.42,-19.5,8,7,3,0x29434e);
  bar(-3.82,2,-17.89,3.47,4,.18,navy);
  for(let i=0;i<5;i++)bar(-3.82,.09+i*.14,-15.93-i*.41,3.86,.18+i*.28,.44,iron);
  label(group,-3.82,4.69,-17.89,5.77,1.06,'↑  B7   /   ABFLUG');
  for(let i=0;i<4;i++){
    const x=-12+i*6;
    bar(x,.07,-18.65,.12,.13,.6,cream);
    bar(20,4.5,10-i*8,8,9,8,iron);bar(15.89,4.2,10-i*8,.18,2.58,7.9,navy);
  }
  for(const [x,z] of [[-17,3.25],[-22,-11],[25,-16]]){
    bar(x,1.36,z,6.2,2.23,2.95,cream);bar(x+4.6,1.44,z,2.9,2.43,2.76,gold);
    bar(x+4.7,1.86,z,2.68,.85,2.83,navy);
    for(const n of [-2,2,5])for(const s of [-1,1])bar(x+n,.5,z+1.43*s,.97,.99,.31,rubber);
  }
  const hull=new T.Mesh(new T.SphereGeometry(1,32,18),new T.MeshLambertMaterial({color:cream}));
  hull.scale.set(14.8,1.98,2.07);plane.add(hull);
  jet(-11.7,2.31,0,2.95,5.52,.29,teal,0,0,.47);jet(-12,4.1,0,2.74,.43,.34,gold,0,0,.47);
  jet(-11.11,1.03,0,2,.24,10,cream);
  for(const s of [-1,1]){
    jet(-1.67,0,s*7.22,4.45,.29,13.1,cream,0,-s*.38);
    jet(-4.16,.42,s*13.21,1.75,1.02,.19,teal);
    jet(11.96,.56,s*.97,1.72,.53,.32,navy,0,s*.38);
    for(let i=-9;i<11;i++){
      const r=Math.sqrt(1-(i/14.8)**2);
      jet(i,.31,s*(2.06*r-.018),.49,.45,.13,navy);
    }
    const engine=new T.Mesh(new T.CylinderGeometry(1,1.08,3.52,16),new T.MeshLambertMaterial({color:teal}));
    engine.rotation.z=Math.PI/2;engine.position.set(.4,-.92,s*5.44);plane.add(engine);
    jet(2.19,-.94,s*5.44,.051,1.43,1.43,navy);
    for(const x of [-2,10]){
      jet(x,-2.1,s,.16,2,.16,iron);jet(x,-2.92,s,.77,.72,.37,rubber);
    }
  }
  label(plane,1,-.51,2.07,9.88,.87,'TED   AIRWAYS','#065768','#fff8d1');
  const geo=new T.BufferGeometry(),lines=[];
  for(let i=0;i<910;i++){
    const x=Math.sin(i*23.3)*17,y=i*7.073%17,z=Math.cos(i*43.4)*20;
    lines.push(x,y,z,x+.038,y+.32,z+.024);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(lines,3));
  const shower=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc9e5ed,opacity:.31,transparent:true,depthWrite:false}));
  group.add(shower);
  function rainBudget(quality,beat){
    geo.setDrawRange(0,quality===0?470:beat>=1?1820:1260);
    shower.material.opacity=beat>=1?.45:.29;
  }
  return function(s,t,quality,departure=-1){
    group.visible=s.sector==='apron'||departure>=0;
    if(!group.visible)return;
    shower.visible=!calm&&departure<0;
    rainBudget(quality,s.beat);
    shower.position.y=-(t*9%8);
    const f=departure<0?0:departure;
    plane.position.set(departure<0?calm?0:-12+Math.min(29,(t-s.entered)*1.4):-18+f*10+f*f*1.32,
      3.24+Math.max(0,f-1.04)**2*2.06,-38);
    plane.rotation.z=Math.min(.24,f*.155);
  };
};
