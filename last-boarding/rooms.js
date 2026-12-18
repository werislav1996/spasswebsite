'use strict';
// Tower and cargo hall are part of the main first-person scene.
// Static fittings are one instanced draw per material, moving parts update in place.
window.boardingRoom=function({T,scene:world,calm,rise,contacts},tower){
  const scene=new T.Group(),origin=boardingOperation.base[tower?'tower':'hall'];
  scene.position.set(0,rise,origin);scene.visible=false;world.add(scene);scene.updateMatrix();
  const amber=0xffbe46,iron=0x415257,light=0xf9f9da,ink=0x13252a,blue=0x377b84;
  const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,14,10);
  const batch=new T.InstancedMesh(box,new T.MeshLambertMaterial(),1200);batch.receiveShadow=true;
  const glow=new T.InstancedMesh(box,new T.MeshBasicMaterial(),220);
  const work=new T.Object3D(),paint=new T.Color();
  for(const mesh of [batch,glow]){mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);}
  function bar(x,y,z,w,h,d,c,angle=0,lit=false){
    const mesh=lit?glow:batch,i=mesh.count++;
    work.position.set(x,y,z);work.rotation.set(0,0,angle);work.scale.set(w,h,d);work.updateMatrix();
    if(!lit&&h>.025&&Math.abs(z)<24)contacts.add(work.matrix,'box',scene.matrix);
    mesh.setMatrixAt(i,work.matrix);mesh.setColorAt(i,paint.setHex(c));
  }
  function piece(x,y,z,w,h,d,c,geo=box){
    const obj=new T.Mesh(geo,new T.MeshPhongMaterial({color:c,shininess:45}));
    obj.position.set(x,y,z);obj.scale.set(w,h,d);scene.add(obj);if(geo===box&&h>.12)contacts.track(obj);return obj;
  }
  function plate(text,x,y,z,width,height,bg='#162b30',fg='#ffce68'){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144;
    const g=canvas.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,768,144);
    g.fillStyle=fg;g.font='bold 89px monospace';g.textAlign='center';g.fillText(text,384,102,722);
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex}));
    mesh.position.set(x,y,z);scene.add(mesh);return mesh;
  }
  function activate(s){
    scene.visible=s.sector===(tower?'tower':'hall');
    return scene.visible;
  }
  if(tower){
    // Glass cab high above the apron. The view down the runway stays continuous during the lift ride.
    bar(0,-19,-48,210,1,157,0x526568);
    bar(0,-18.45,-60,14,.06,125,0x273338);
    for(let i=0;i<34;i++){
      const z=-2-3.4*i;
      bar(0,-18.37,z,.22,.06,1.66,light);
      for(const side of [-1,1]){
        bar(side*6.6,-18.35,z,.12,.1,.22,i<7?amber:light,0,true);
        const x=side*(10+i*2.65),height=5+8*Math.sin(i*38)**2;
        bar(x,height/2-18,-76+(i%4)*3,2.8,height,6,0x526072);
        for(let j=0;j<3;j++)bar(x,height-19-j*1.5,-72.91+(i%4)*3,2,.28,.1,j===1?amber:iron);
        bar(x,-14,-102,19,15+5*Math.sin(i),9,0x6e7585,i*.64);
      }
    }
    for(const s of [-1,1]){
      bar(s*26,-15,-32,32,6,20,iron);
      bar(s*26,-11.8,-32,33,.45,21,light);
      bar(s*26,-13.5,-21.9,31,1.62,.1,blue);
      for(let j=0;j<16;j++)bar(s*(11+j*2),-13.45,-21.7,.14,1.8,.22,ink);
      plate(s<0?'TED AIRWAYS':'MARTIN CITY',s*23,-12,-21.5,11,1.4);
      bar(s*5.3,1.65,1,.22,4.1,12,ink);
      bar(s*5.3,.52,1,.34,1.05,12,iron);
      bar(s*5.3,2.95,1,.35,.08,12,light,0,true);
      for(const z of [-3,-.6,1.8,4,6])bar(s*5.2,1.9,z,.14,4,.14,ink);
      bar(s*3.68,2,-3.9,.14,4,.16,ink,-s*.16);
    }
    bar(0,-.12,1,10.6,.24,11,0x344448);bar(0,3.92,1,11,.3,11,ink);
    for(let i=-4;i<=4;i++)bar(i,.005,1,.018,.01,11,0x798887);
    for(let i=0;i<5;i++)bar(0,.005,2*i-3,10.4,.01,.018,0x798887);
    bar(0,.31,-3.86,10.6,.63,.22,ink);bar(0,3.48,-3.86,10.6,.16,.22,ink);
    bar(0,.39,-2.27,8,.81,1.21,0x1b2b31);bar(0,.82,-2.25,8.22,.1,1.48,iron);
    for(let i=-3;i<=3;i++){
      bar(i,1.03,-2.65,.89,.43,.16,ink);bar(i,1.03,-2.56,.8,.33,.02,0x11474e,0,true);
      for(let j=0;j<8;j++){
        bar(i-.33+j*.09,1.03,-2.54,.04,.23*Math.abs(Math.sin(i*6+j)),.025,0x77dba8,0,true);
        bar(i-.33+j*.09,.9,-1.87,.06,.05,.09,j%3?0x8aa4ac:amber);
      }
    }
    plate('09    /    TOWER',0,.54,-1.64,2.3,.41);
    // Service lift and the emergency panel flank the radar desk.
    bar(0,1.8,6.27,10.5,3.7,.17,iron);
    for(const side of [-1,1]){
      bar(2.71*side,1.84,4.72,.16,3.69,3.27,ink);
      bar(2.61*side,1.14,4.72,.08,.1,3.22,amber);
      bar(2.6*side,3.25,4.72,.07,.14,3.17,light,0,true);
    }
    // Raised bezels, console ventilation and floor service grilles. None of
    // the lines project into the aisle or over the clickable power switches.
    for(let i=-3;i<=3;i++){
      bar(i,1.232,-2.536,.836,.027,.038,0xb0bdbc);
      bar(i,.734,-1.633,.833,.054,.024,0x466775);
      if(Math.abs(i)>1)for(let k=0;k<5;k++)bar(i,.651-k*.087,-1.64,.774,.028,.023,ink);
      for(const side of [-1,1])bar(i+side*.422,1.029,-2.538,.021,.367,.027,0x829da1);
    }
    for(const side of [-1,1]){
      bar(side*4.88,.011,1.04,.326,.015,5.877,0x253137);
      for(let j=0;j<34;j++)bar(side*4.88,.021,-1.756+j*.168,.279,.01,.053,iron);
      for(let j=0;j<7;j++)bar(side*4.53,3.71,-3.28+j*1.28,1.24,.046,.183,0xd8f5ec,0,true);
    }
    const levels=Array.from({length:8},(_,i)=>plate('↑  0'+(i+2)+'  /  TOWER',0,1.73,3.31,1.28,.243));
    bar(-5,1.2,1.28,.41,2.29,1.79,ink);
    const label=plate('NOTSTROM  /  09',-4.756,2,1.28,1.63,.31,'#633220','#ffde83');
    label.rotation.y=Math.PI/2;
    for(let i=0;i<3;i++){
      bar(-4.74,1.34,.75+i*.53,.17,.66,.4,iron);
      bar(-4.62,1.38,.75+i*.53,.14,.21,.3,amber,0,true);
    }
    const floorIndicator=piece(0,2.85,3.15,2.88,.09,.04,amber);
    const doors=[-1,1].map(s=>piece(s*1.8,1.78,3,3.62,3.9,.15,iron));
    const cab=document.createElement('canvas');cab.width=cab.height=512;
    const g=cab.getContext('2d'),alloy=g.createLinearGradient(0,0,512,0);
    for(const [f,c] of [[0,'#2a3942'],[.12,'#5b7079'],[.44,'#96afb1'],[.77,'#56666b'],[1,'#344249']])alloy.addColorStop(f,c);
    g.fillStyle=alloy;g.fillRect(0,0,512,512);
    for(let i=0;i<512;i++){
      g.fillStyle=i%3?'#4c687227':'#d9ecf82b';
      g.fillRect(0,i,512,1);
    }
    for(const x of [11,494]){
      g.fillStyle='#253941';g.fillRect(x,0,7,512);
      g.fillStyle='#bec4bb';g.fillRect(x+1,0,1,512);
    }
    g.fillStyle='#21353d';g.fillRect(0,307,512,24);g.fillRect(0,440,512,72);
    g.fillStyle='#fcb956';g.fillRect(0,310,512,4);
    for(let i=0;i<20;i++)g.fillRect(i*27,319,17,7);
    for(let i=0;i<6;i++){
      g.fillStyle='#112b32';g.fillRect(24,444+i*8,464,3);
      g.fillStyle='#587177';g.fillRect(24,447+i*8,464,1);
    }
    const steel=new T.CanvasTexture(cab);steel.colorSpace=T.SRGBColorSpace;
    for(const door of doors){door.material.map=steel;door.material.color.setHex(0xffffff);}
    for(const s of [-1,1])bar(s*2.85,1.8,3,2,4,.26,ink);
    const plane=piece(0,0,0,9,1.4,1.5,light,sphere);
    const rainGeo=new T.BufferGeometry(),rain=[];
    for(let i=0;i<340;i++){
      const x=Math.random()*23-11.5,y=Math.random()*14,z=-6-Math.random()*4;
      rain.push(x,y,z,x+.043,y+.22,z);
    }
    rainGeo.setAttribute('position',new T.Float32BufferAttribute(rain,3));
    const shower=new T.LineSegments(rainGeo,new T.LineBasicMaterial({transparent:true,color:0xe3f4ff,opacity:.26,depthWrite:false}));
    shower.frustumCulled=false;scene.add(shower);
    const power=piece(-4.61,1.76,1.29,.04,.063,1.47,amber);
    const band=piece(0,1.58,3.13,.055,3.1,.035,ink);
    const wing=piece(0,0,0,1.47,.15,12,light);
    const tail=piece(0,0,0,1.8,1.6,.27,blue);
    return (s,clock)=>{
      if(!activate(s))return;
      const off=s.beat===1,t=clock-s.entered;
      const open=calm||s.beat>0?1:Math.min(1,Math.max(0,(t-1.75)*1.4));
      const deck=calm?7:Math.min(7,Math.floor(t*4.4));
      levels.forEach((mesh,i)=>mesh.visible=open<.22&&i===deck);
      floorIndicator.visible=band.visible=open<.4;
      floorIndicator.position.y=1.47;floorIndicator.scale.x=.12+deck*.154;
      for(let i=0;i<2;i++)doors[i].position.x=(i?1:-1)*(1.8+2*open);
      power.material.emissive.setHex(off?0xff7116:0x32fabb);
      glow.material.color.setHex(off?0x56271a:0xd7f9fa);
      shower.visible=!calm;shower.position.y=-(t*6.7%7);
      const x=calm?8:(t*4.8+28)%90-45,y=-4+Math.sin(calm?0:t*.3)*2;
      plane.position.set(x,y,-54);wing.position.set(x,y,-54);tail.position.set(x-3.24,y+.85,-54);
    };
  }
  // The walkways wrap around the conveyors.
  const cases=[];
  bar(0,2.6,6.96,14,6,.22,iron);
  bar(0,5.97,-7,14,.16,29,ink);
  for(const side of [-1,1]){
    for(let i=0;i<17;i++){
      bar(side*5.37,.003,-12+i,.087,.025,.63,amber,0,true);
      bar(side*4.34,.002,-12+i,.1,.02,.95,0x151d23);
    }
    for(let i=1;i<6;i++)bar(side*i,.003,5.45,.59,.025,.089,amber,0,true);
    const entry=plate('BAND 02   /   ZUM PULT   ↑',side*5.29,2.79,3.94,2.33,.44);
    entry.rotation.y=Math.PI;
    bar(side*5.29,3.96,3.95,.09,2.09,.16,iron);
  }
  const back=plate('02    /    SORTIERUNG',0,2.71,6.78,5.3,.92);
  back.rotation.y=Math.PI;
  bar(0,.58,4.03,2.34,1.16,.43,iron);
  bar(0,1.16,4.03,2.47,.13,.55,amber);
  for(let i=-1;i<=1;i++)bar(i*.67,1.27,4.05,.48,.11,.28,0x63ddbf,0,true);
  bar(0,-.18,-12,32,.3,38,0x465355);
  bar(0,2.7,-20,32,8,.32,iron);
  for(const side of [-1,1]){
    bar(side*6.8,2.9,-9,.32,7,28,0x4e5f61);
    for(let i=0;i<9;i++){
      bar(side*6.53,2.9,2-i*2.6,.32,7,.38,ink);
      bar(side*6.32,2.6,2-i*2.6,.11,1.26,.14,amber,0,true);
    }
  }
  for(let i=0;i<8;i++){
    bar(0,5.5,2-i*3,14,.35,.34,ink);
    for(const s of [-1,1]){
      bar(s*2.96,5.28,2-i*3,4,.08,.23,light,0,true);
      bar(s*5.69,4.83,2-i*3,.112,2.26,.173,iron,s*.59);
      bar(s*6.33,1.37,2-i*3,.08,.41,1.97,0x7a847b);
      for(let j=-2;j<=2;j++)bar(s*6.269,1.372+j*.062,2-i*3,.032,.028,1.63,ink);
    }
  }
  for(let i=-1;i<=1;i++){
    const x=i*2.8;
    bar(x,.5,-8,2.56,1,24,ink);
    bar(x,1.01,-8,2.33,.04,24,0x364548);
    bar(x,1.65,-15,2.67,3.3,1,0x0a151e);
    for(const s of [-1,1]){
      bar(x+1.24*s,1,-8,.14,.32,24,0x819293);
      bar(x+1.24*s,1.17,-8,.1,.04,24,amber);
      bar(x+1.25*s,1.93,-14,.25,3.86,1,iron);
    }
    bar(x,3.68,-14,2.7,.62,.8,iron);
    plate('BAND   0'+(i+2),x,3.7,-13.57,2.48,.49);
    for(let b=0;b<2;b++)cases.push(piece(x,1.7,0,2,1.36,.78,amber));
  }
  plate('B7    /    MALLORCA',0,4.59,-13.47,8.1,.93);
  // Service-side exit and a physical emergency panel beside conveyor three.
  bar(6.12,1.29,-10.7,.21,1.65,1.36,ink);
  const restart=piece(5.94,1.39,-10.71,.18,.36,.55,amber);
  plate('VORFELD    /    04',5.13,3.41,-19.65,2.64,.47);
  const shutter=piece(5.21,1.45,-19.63,2.71,2.96,.27,blue);
  for(let i=0;i<3;i++)for(let j=0;j<42;j++)bar((i-1)*2.8,1.048,3.42-j*.43,2.27,.043,.088,0x677479);
  // Six silhouettes share one moving batch for straps, handles and labels.
  // The free edges of the belt and the golden TED 141 case stay unobstructed.
  const trims=new T.InstancedMesh(box,new T.MeshLambertMaterial(),128);
  trims.count=0;trims.frustumCulled=false;trims.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(trims);
  const pieces=[];
  for(const [i,bag] of cases.entries()){
    const [w,h,d]=[[1.34,.78,.72],[1.62,.58,.8],[.94,1.17,.58],[1.41,.83,.71],[1.15,.72,.86],[1.57,.52,.64]][i];
    bag.material.color.setHex([0xa04b3c,0x497985,0x43546f,0x386759,0x625179,0x6e3d3c][i]);
    bag.scale.set(w,h,d);
    function trim(x,y,z,w,h,d,c){
      const index=trims.count++;
      trims.setColorAt(index,paint.setHex(c));pieces.push({bag,x,y,z,w,h,d});
    }
    for(const side of [-1,1]){
      if(i%2)trim(w*.31*side,0,0,.083,h+.018,d+.02,i===1?0xa2bfc3:ink);
      else for(let j=-2;j<=2;j++)trim(j*w*.153,0,side*d*.501,.046,h*.84,.024,iron);
      trim(side*.151,h/2+.045,0,.039,.082,.092,ink);
      trim(side*w*.502,h*.17,0,.014,h*.245,d*.41,0xdfebdb);
      trim(side*w*.503,h*.141,0,.02,h*.058,d*.26,ink);
      trim(side*w*.46,-h*.434,0,.112,h*.124,d+.026,ink);
    }
    trim(0,h/2+.095,0,.346,.065,.105,ink);
  }
  const parcel=piece(0,1.31,3.87,1.46,.36,.87,0xc1852c);
  const lid=piece(0,1.55,3.87,1.48,.14,.91,amber);
  const tag=plate('TED   141',0,1.32,4.317,.91,.213);
  const sortLabel=tag.clone(),sideLabel=tag.clone();
  sortLabel.rotation.y=Math.PI;sideLabel.rotation.y=-Math.PI/2;sideLabel.scale.x=.81;
  scene.add(sortLabel,sideLabel);
  for(let i=0;i<13;i++)bar(5.34,.008,-17.8+i, .08,.022,.68,amber,0,true);
  return (s,clock)=>{
    if(!activate(s))return;
    const jam=s.beat===2||s.beat===3;
    const beltTime=(jam?s.jamAt:clock)-(s.restartAt?s.restartAt-s.jamAt:0);
    const travel=calm?0:boardingField.bagZ(s,beltTime)-origin+13.25+Math.max(0,beltTime-s.entered-6.7)*2.28;
    // Follow the same labelled case all the way onto the inspection table.
    const tracked=s.beat===0&&!calm;
    const kx=tracked?Math.max(0,Math.min(1,(clock-s.entered-5.18)/1.52)):1;
    const x=-2.8*(1-kx*kx*(3-2*kx)),z=tracked?boardingField.bagZ(s,clock)-origin:3.87;
    parcel.position.set(x,1.31,z);tag.position.set(x,1.32,z+.447);
    sortLabel.position.set(x,1.32,z-.447);sideLabel.position.set(x-.738,1.32,z);
    // Leave a dedicated gap on the left belt for the labelled case as it travels.
    cases.forEach((bag,i)=>{
      const lane=i>>1;
      const along=(travel+(i%2)*7.8+(lane===0?3.71:lane===1?2.91:5.67))%15.6;
      bag.position.set((lane-1)*2.8,1.073+bag.scale.y*.5,-13.25+along);
    });
    for(let i=0;i<pieces.length;i++){
      const p=pieces[i],v=p.bag.position;
      work.position.set(v.x+p.x,v.y+p.y,v.z+p.z);work.rotation.set(0,0,0);
      work.scale.set(p.w,p.h,p.d);work.updateMatrix();trims.setMatrixAt(i,work.matrix);
    }
    trims.instanceMatrix.needsUpdate=true;
    const k=s.beat<2?0:calm?1:Math.min(1,(clock-(s.jamAt||s.opened))*2.6);
    lid.rotation.x=-k*1.32;lid.position.set(x,1.55+.45*Math.sin(k*1.32),z-.45+.45*Math.cos(k*1.32));
    shutter.position.y=s.beat<4?1.45:1.45+3.3*(calm?1:Math.min(1,(clock-s.opened)*1.31));
    restart.material.emissive.setHex(jam?0xff4013:0x23dda9);
    glow.material.color.setHex(jam?0xff7754:0xfff5da);
  };
};
