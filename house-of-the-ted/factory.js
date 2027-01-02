'use strict';
House.factory = function(canvas, options) {
  const T=THREE, V=T.Vector3, pi=Math.PI;
  const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.045,76);
  scene.add(camera);scene.fog=new T.FogExp2(0x122228,.053);scene.background=new T.Color(0x0a141e);
  const hemi=new T.HemisphereLight(0xc5e8ff,0x786667,1.24),key=new T.DirectionalLight(0xffecd2,1.65);
  // Cast only articulated actors into the playable part of a room. Architecture
  // receives the moving silhouettes but never shadows the whole interior.
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  key.castShadow=true;key.shadow.mapSize.set(768,768);
  Object.assign(key.shadow.camera,{left:-8,right:8,bottom:-8,top:8,near:.25,far:27});
  key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.0007;key.shadow.normalBias=.022;
  key.position.set(-5,7.7,3);key.target.position.set(0,0,-2.3);scene.add(key.target);
  const lamp=new T.PointLight(0x8effef,60,17,1.7),red=new T.PointLight(0xff2011,36,11,1.6);
  const flash=new T.PointLight(0xffb559,0,12,1.4);
  const fill=new T.PointLight(0xffeed4,19,12,1.43);
  camera.add(fill);fill.position.set(.35,.39,-.64);
  const spark=new T.PointLight(0xff9e45,0,3,1.8);
  scene.add(hemi,key,lamp,red,flash,spark);lamp.position.set(-1.4,4,-2.3);red.position.set(3.2,2.8,-5.6);
  const geo={box:new T.BoxGeometry(),ball:new T.SphereGeometry(.5,10,7),
    rock:new T.IcosahedronGeometry(.5,0),tube:new T.CylinderGeometry(.5,.5,1,12),
    cone:new T.ConeGeometry(.5,1,8),ring:new T.TorusGeometry(.42,.08,6,20),plane:new T.PlaneGeometry()};
  const paints=new Map(),pose=new T.Object3D(),white=0xfff2d3,yellow=0xfbb441,
    black=0x10171d,steel=0x596568,rust=0x853826,bright=0xff3526;
  function paper(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');}
  function texture(g,x=1,y=1){
    const t=new T.CanvasTexture(g.canvas);t.colorSpace=T.SRGBColorSpace;
    t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(x,y);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;
  }
  const tiles=new Map(),surfaces=House.surfaces.map(src=>{
    const tex=new T.TextureLoader().load(src,loaded=>{
      for(const tile of tiles.values())if(tile.source===loaded.source)tile.needsUpdate=true;
    });
    tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex;
  });
  function surface(index,x=1,y=1){
    if(x===1&&y===1)return surfaces[index];
    const id=[index,x,y].join('/');
    if(!tiles.has(id)){
      const source=surfaces[index],tile=source.clone();
      tile.repeat.set(x,y);tiles.set(id,tile);
      if(source.image)tile.needsUpdate=true;
    }
    return tiles.get(id);
  }
  function ripples(){
    const g=paper(512,512);
    g.fillStyle='#386967';g.fillRect(0,0,512,512);
    for(let i=0;i<13000;i++){
      g.fillStyle=Math.random()<.6?'rgba(16,20,21,'+Math.random()*.28+')':'#f8f4dd36';
      g.fillRect(Math.random()*512,Math.random()*512,Math.random()*65,Math.random()*3);
    }
    for(let i=0;i<95;i++){
      g.fillStyle='#3216071a';g.fillRect(Math.random()*512,Math.random()*512,Math.random()*23,1);
    }
    return texture(g,4,6);
  }
  const water=ripples();
  const residue=boardingResidue(T,scene,options.calm);
  function soft(){
    const g=paper(128,128),a=g.createRadialGradient(64,64,0,64,64,64);
    for(const [at,v] of [[0,1],[.16,.63],[.44,.22],[1,0]])a.addColorStop(at,'rgba(255,255,255,'+v+')');
    g.fillStyle=a;g.fillRect(0,0,128,128);return texture(g);
  }
  const halo=soft();
  function mat(color,lit=false){
    const id=color+':'+lit;
    if(!paints.has(id))paints.set(id,lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,flatShading:true}));
    return paints.get(id);
  }
  function group(parent,x=0,y=0,z=0){const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o;}
  function mesh(parent,shape,color,x,y,z,w,h,d,lit=false){
    const m=new T.Mesh(geo[shape]||shape,color.isMaterial?color:mat(color,lit));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  }
  const shadowMaterial=new T.MeshBasicMaterial({map:halo,color:0x000000,transparent:true,opacity:.94,depthWrite:false});
  function shadow(parent,x,y,z,w,d){
    const m=mesh(parent,'plane',shadowMaterial,x,y+.019,z,w,d,1);m.rotation.x=-pi/2;return m;
  }
  let current,next,specimen;
  // Position all lights in the coordinate system in which the two halls are
  // currently drawn. Moving the origin at the handover must not relight them.
  const tint=new T.Color(),offset=new V();
  function lightPass(f){
    const a=current.lighting,b=next?.lighting||a;
    offset.set(0,0,0);
    if(next)offset.copy(next.hall.position).multiplyScalar(f);
    key.position.copy(a.key).lerp(b.key,f).add(offset);
    key.target.position.copy(offset);key.target.position.z-=2.3;
    lamp.position.copy(a.lamp).lerp(b.lamp,f).add(offset);
    red.position.copy(a.red).lerp(b.red,f).add(offset);
    lamp.color.setHex(a.lampColor).lerp(tint.setHex(b.lampColor),f);
    red.color.setHex(a.redColor);fill.color.setHex(a.fill);
    scene.background.setHex(a.sky).lerp(tint.setHex(b.sky),f);
    scene.fog.color.setHex(a.fog);
    scene.fog.density=T.MathUtils.lerp(a.density,b.density,f);
  }
  // Each connected room owns its disposable materials, listeners and local coordinates.
  function construct(c,room,index,branch){
  const hall=group(scene),anim=[],panels=[],trash=[],obstacles=[],gate=[],marks=[];
  let boat,crisis;
  function own(o){trash.push(o);return o;}
  function glow(x,y,z,w,h,color,opacity=.45){
    const m=own(new T.SpriteMaterial({map:halo,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));
    const o=new T.Sprite(m);o.position.set(x,y,z);o.scale.set(w,h,1);hall.add(o);return o;
  }
  function sign(label,x,y,z,w,h,ink='#f7e8bd',bg='#142123',angle=0){
    const g=paper(768,144);
    g.fillStyle=bg;g.fillRect(0,0,768,144);
    g.fillStyle=ink;g.strokeStyle=ink;g.lineWidth=3;g.strokeRect(6,6,756,132);
    g.font='bold 98px Block, Arial';g.textAlign='center';g.fillText(label.toUpperCase(),384,107,707);
    for(let j=0;j<1000;j++){g.fillStyle='#09060035';g.fillRect(Math.random()*768,Math.random()*144,Math.random()*13,Math.random()*4);}
    const plane=mesh(hall,'plane',own(new T.MeshBasicMaterial({map:own(texture(g))})),x,y,z,w,h,1);
    plane.rotation.y=angle;return plane;
  }
    const cfg=House.chapters[c],k=room.kit,wet=c===3,roof=k==='roof',open=k==='yard'||roof,ice=c===2;
    const boatRide=wet&&index!==1;
    const panel=surface(wet?10:open?12:ice?13:c===0?11:c===1?12:c===4?14:9,wet?5:3,wet?3:2);
    const tile=surface(open?8:ice?13:c===0?11:c===4?14:c===1?15:9,open?5:4,open?7:6);
    const chipped=surface(c===0?9:wet?7:c===4?14:6);
    const coldLamp=k==='freezer'||k==='frost';
    const side=branch?1:-1;
    const lighting={
      key:new V(side*(index%2?3.65:5.41),7.7,ice?-.9:wet?1:3),
      lamp:new V(side*(index%2?2.2:1.16),4.2,-2.64),
      lampColor:k==='cargo'?0xffad58:k==='glacier'?0x79ffe5:coldLamp?0x63a9ff:k==='diner'||k==='drive'?0xffc697:cfg.tint,
      red:new V(index%2?-3.3:3.3,2.94,-5.23),
      redColor:k==='cargo'?0xff6925:k==='glacier'?0x33cedc:ice?0x567cfc:wet?0xaa512c:c===4?0x4b99b1:0xff3219,
      fill:ice?0xd7eaff:c===5?0xffd5b0:0xfff0dd,
      sky:roof?0x281c32:0x0a141e,
      fog:[0x142628,0x2d211d,0x223c58,0x0c2927,0x102d32,0x371919][c],
      density:ice?.061:open?.035:.048,alarm:index===5||c===5,
      failing:['grill','kitchen','storage','decon'].includes(k)
    };
    const batch=new Map(),paint=own(new T.MeshPhongMaterial({map:chipped,flatShading:true,shininess:17,specular:0x222324})),
      light=own(new T.MeshBasicMaterial()),color=new T.Color();
    function block(x,y,z,w,h,d,col,shape='box',rx=0,ry=0,rz=0,lit=false){
      const id=shape+(lit?'!':'');
      if(!batch.has(id))batch.set(id,{shape,lit,parts:[]});
      pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz);pose.updateMatrix();
      batch.get(id).parts.push([pose.matrix.clone(),col]);
      // A torus has a traversable centre. Its frame is bounded by the doorway posts.
      if(shape!=='ring'&&y+h/2>.55&&y-h/2<2.65)obstacles.push(new T.Box3().setFromCenterAndSize(new V(),new V(1,1,1)).applyMatrix4(pose.matrix));
    }
    const bar=(x,y,z,w,h,d,col)=>block(x,y,z,w,h,d,col,'box',0,0,0,true);
    const pipe=(x,y,z,r,len,col,dir=0)=>block(x,y,z,r,len,r,col,'tube',dir===1?pi/2:0,0,dir===2?pi/2:0);
    function wall(x,y,z,w,h,d,tint,map){
      const material=own(new T.MeshPhongMaterial({map,color:tint,shininess:wet||open?49:22,specular:wet||open||ice?0x657584:0x353c3d}));
      const m=mesh(hall,'box',material,x,y,z,w,h,d);panels.push(m);m.receiveShadow=true;
      obstacles.push(new T.Box3().setFromObject(m));return m;
    }
    if(room.low){
      // At low tide the striped inspection deck is exposed.
      block(0,-.15,1.22,8,.3,20.5,0x494941);
      for(const side of [-1,1]){
        bar(side*3.7,.015,1.22,.12,.025,20.5,0xc6a537);
        for(let z=-8;z<11;z+=2)block(side*4,-.48,z,.23,1.32,.22,steel);
      }
      sign('PUMPE 04   /   WARTUNG',0,3.28,-7.9,4,.61,'#ffc745','#29352a');
    }
    wall(0,room.low?-1.14:-.14,1.22,15,.28,20.5,wet?0x58747a:ice?0xb8d9fd:open?0x888e99:c===1?0x9d8d7b:0x939795,wet?water:tile);
    if(!open){
      wall(0,5.95,1.22,15,.25,20.5,0x45494e,panel);
      for(const side of [-1,1]){
        wall(side*7.32,2.9,1.22,.24,5.8,20.5,new T.Color(cfg.wall).multiplyScalar(1.64),panel);
        block(side*7.13,1.22,0,.09,.29,25,c===0?rust:cfg.tint);
        for(let j=0;j<4;j++)pipe(side*(4.35+j*.41),5.24,-.3,.17+j*.08,24,j===1?rust:steel,1);
      }
    }
    // The outer shutter and the inner seal have separate tracks. The service
    // recess stays in place, even when the next hall is already visible.
    if(!roof){
    for(const x of [-6.55,-2.18,2.18,6.55])wall(x,2.9,-8.86,1.04,5.8,.46,new T.Color(cfg.wall).multiplyScalar(1.64),panel);
    wall(0,4.74,-8.86,14,2.3,.52,new T.Color(cfg.wall).multiplyScalar(1.64),panel);
    for(const x of [-4.36,0,4.36]){
      if(x&&index!==1&&index!==3&&k!=='sewer'){
        wall(x,1.79,-8.86,3.42,3.61,.42,0x8d9897,panel);continue;
      }
      const door=group(hall,x,0,-8.72);gate.push(door);
      door.slats=[];door.leaves=[];door.progress=0;door.travel=0;
      const choice=x&&(index===1||index===3||k==='sewer');
      if(choice){
        const dest=k==='sewer'?(x>0?cfg.route[1]:cfg.lowWater.room):cfg.route[index+1][x>0?1:0];
        const plate=sign((x<0?'‹  ':'')+dest.name+(x>0?'  ›':''),x,3.27,-8.26,2.98,.5,'#ffdb85','#37231b');
        const light=mesh(hall,'box',bright,x,2.93,-8.2,2.83,.073,.078,true);
        anim.push(t=>{
          const selected=fx.route===Math.sign(x);
          plate.material.color.setHex(!fx.route||selected?0xffffff:0x847979);
          light.material=mat(selected?0x53ffb9:0xde4125,true);
          light.scale.y=selected?.084+.014*Math.sin(t*7):.073;
        });
      }
      // Rigid slats telescope into the hood above the lintel. Damage marks
      // travel with the slat or leaf they actually struck.
      for(let i=0;i<12;i++){
        const slat=group(door,0,.15+i*.3,0);door.slats.push(slat);
        mesh(slat,'box',paint,0,0,0,3.35,.302,.14);
        mesh(slat,'box',i===3?yellow:0x313b41,0,-.112,.08,3.36,.042,.06);
      }
      const accent=[0xffb46b,0xff762e,0xa1dfff,0x77cdc2,0x91ffd9,0xff3422][c];
      const backing=own(new T.MeshPhongMaterial({map:surface([11,7,13,10,14,9][c]),color:0x89908d}));
      const grate=wet||c===1||c===5;
      const trim=group(door,0,0,-.6);
      mesh(trim,'box',paint,0,3.64,0,3.4,.29,1.47);
      mesh(trim,'box',black,0,3.4,0,2.65,.18,.34);
      door.indicator=mesh(trim,'box',accent,0,3.4,.18,2.34,.064,.05,true);
      for(const s of [-1,1]){
        mesh(trim,'box',paint,s*1.68,1.78,0,.14,3.58,1.26);
        mesh(trim,'tube',steel,s*1.56,1.73,.27,.118,3.46,.118);
        for(const y of [.48,2.89])mesh(trim,'tube',black,s*1.56,y,.27,.164,.104,.164);
        const leaf=group(door,0,0,-1.24);door.leaves.push(leaf);
        mesh(leaf,'box',backing,s*.84,1.8,0,1.685,3.6,.128).receiveShadow=true;
        mesh(leaf,'box',black,s*.034,1.78,.073,.061,3.56,.08);
        mesh(leaf,'box',steel,s*1.54,1.8,.07,.14,3.6,.15);
        if(grate){
          for(const dx of [.286,.692,1.108,1.41])mesh(leaf,'box',black,s*dx,1.72,.112,.079,3.41,.16);
          mesh(leaf,'box',paint,s*.74,1.67,.214,.189,3.29,.115).rotation.z=s*.404;
          mesh(leaf,'box',accent,s*.139,1.83,.16,.058,1.38,.08,true);
          mesh(leaf,'box',steel,s*.79,1.58,.297,1.56,.12,.08);
        }else{
          mesh(leaf,'box',paint,s*.801,1.45,.08,1.39,2.8,.15);
          mesh(leaf,'box',black,s*.84,1.91,.19,1.01,.87,.06);
          mesh(leaf,'box',c===0?0x6a3a2d:ice?0x507289:0x24514f,s*.84,1.91,.228,.9,.76,.028,true);
          for(const j of [-1,1])mesh(leaf,'box',steel,s*.84+j*.166,1.91,.25,.032,.78,.04);
          mesh(leaf,'box',steel,s*.191,1.2,.24,.073,.52,.124);
          mesh(leaf,'box',c===0?0xa6352a:accent,s*.8,.684,.175,1.39,.129,.04);
        }
      }
      if(grate){
        // The pressure lock turns and lifts clear before the leaves part.
        door.wheel=group(door,0,1.67,-.77);
        const r=wet?1.97:1.5;
        mesh(door.wheel,'ring',paint,0,0,0,r,r,.56);
        for(let i=0;i<3;i++)mesh(door.wheel,'box',steel,0,0,0,.11,r*.84,.11).rotation.z=i*pi/3;
        mesh(door.wheel,'tube',paint,0,0,.09,.42,.31,.42).rotation.x=pi/2;
      }
      if(index===5||wet){
        block(x,1.73,-8.35,4.08,4.05,.43,wet?0x43635b:rust,'ring');
        block(x,1.73,-8.16,3.76,3.73,.41,black,'ring');
      }
      for(const s of [-1,1]){
        block(x+s*1.75,1.81,-8.39,.22,3.65,.52,black);
        for(let i=0;i<6;i++)block(x+s*1.75,.22+i*.31,-8.108,.209,.14,.045,yellow,'box',0,0,-.34);
      }
      bar(x,3.64,-8.38,2.69,.075,.18,x===0?bright:cfg.tint);
      glow(x,3.6,-8.1,4,1,x===0?bright:cfg.tint);
    }
    if(!wet&&index!==5)sign(k==='yard'?'MARTINS   •   24 H':room.name,0,4.38,-8.47,5.08,.87,'#ffecb1','#2c2018');
    else sign(index===5?'EXPERIMENT  '+cfg.boss.number:'SIEL   0'+(index+1),0,4.46,-8.47,4.15,.63,'#f9ce6c','#251916');
    if(index===1||index===3)sign('0'+(c+1)+'  /  '+(index+1),-4.43,4.33,-8.46,2.12,.72);
    if(!open)sign(wet?'FLUTGEFAHR':ice?'−38 °C':c===5?'EVAKUIEREN':'MARTINS',4.43,4.33,-8.46,2.28,.68,'#ffffff','#922117');
    }
    if(k==='yard'){
      for(let i=0;i<9;i++){
        const x=-12+i*3;block(x,7.4,-12.5,3,7.2,2,0x263039);
        for(let j=0;j<4;j++)bar(x-1+j*.62,7.2,-11.45,.52,1.5,.13,(i+j)%3===0?0xabc4ac:0x163338);
        if(i%2===0){pipe(x,10.7,-14,1.7,12.6,0x6d4d4b);bar(x,17.1,-14,.2,.2,.2,bright);}
      }
      sign('MARTINS  BURGERFABRIK',0,9,-11.32,13,1.5,'#ff4233','#240a08');glow(0,9,-11,19,4,bright);
    }
    for(const s of [-1,1]){
      if(!wet&&c!==0&&index!==5){
        block(s*3.11,.006,0,.076,.009,24,yellow);
        for(let i=0;i<20;i++)block(s*3.33,.008,-9+i*1.2,.16,.01,.5,white);
      }
      for(let j=0;j<5;j++){
        const z=-7.5+j*4.55;
        if(!open){
          block(s*6.71,2.89,z,.62,5.77,.42,black);block(s*6.66,1,z,.81,1.9,.61,rust);
          block(s*5.94,4.96,z,.38,2.4,.47,steel,'box',0,0,-s*.81);
          block(s*3.39,5.5,z,6.81,.3,.35,black);
          if(wet)block(s*4.98,4.4,z,.52,3.7,.74,cfg.wall,'box',0,0,-s*.83);
        }
        if(j%2===0&&!open&&!wet&&index!==5){
          block(s*1.69,4.91,z,2.81,.18,.48,black);
          bar(s*1.69,4.785,z,2.58,.078,.29,j===2&&s===1?bright:0xe4fffb);
          glow(s*1.69,4.62,z,5.3,1.6,j===2&&s===1?bright:cfg.tint,.63);
        }
        if(wet&&j!==0){block(s*5.87,.15,z,3.1,.48,4.5,steel);pipe(s*4.43,.86,z,.067,4.5,yellow,1);}
      }
    }
    // Surveillance camera and a dirty live monitor.
    block(-3.1,3.88,-7.34,.28,.88,.32,black);
    block(-3.08,3.52,-7.13,.51,.39,.94,white,'box',.27,.41);
    bar(-2.87,3.39,-6.64,.092,.081,.11,bright);
    if(!open&&!wet&&index!==5&&k!=='diner'&&index!==1&&index!==3){
      block(3.97,2.04,-6.9,1.72,1.18,.55,black);
      sign('CAM 0'+(index+1)+'  •  REC',3.97,2.07,-6.61,1.5,.83,'#9effc5','#153b38');
      for(let i=0;i<9;i++)block(3.97,1.7+i*.09,-6.59,1.54,.015,.01,black);
    }
    function fan(x,y,z,r){
      block(x,y,z,r*2.16,r*2.16,.38,black);
      block(x,y,z+.24,2*r,2*r,.22,steel,'ring');
      const rotor=group(hall,x,y,z+.26);
      for(let i=0;i<4;i++)mesh(rotor,'box',0x97a4a1,0,0,0,r*1.75,r*.18,.1).rotation.z=i*pi/4;
      if(k==='fans'){
        // Fixed guards sit just in front of the moving blades.
        for(let i=-3;i<=3;i++)
          block(x,y+i*r*.21,z+.38,r*2*Math.sqrt(.88-i*i*.21*.21),.033,.045,steel);
        pipe(x,y,z+.4,r*.48,.19,black,1);
        pipe(x,y,z+.51,r*.29,.052,yellow,1);
        for(const a of [-1,1])for(const b of [-1,1])
          block(x+a*r*.86,y+b*r*.89,z+.24,.32,.075,.06,yellow,'box',0,0,-a*b*pi/4);
      }
      anim.push(t=>rotor.rotation.z=t*(k==='fans'?3:1.4));
    }
    function drum(x,z,h,col){
      pipe(x,h/2,z,1.34,h,col);
      for(const y of [.14,h*.76,h-.09])pipe(x,y,z,1.42,.135,black);
      bar(x,h*.58,z+.67,.55,.15,.04,yellow);
    }
    function monitor(x,z,y=1.38){
      block(x,.57,z,1.44,1.13,1,steel);block(x,y,z,1.46,.92,.84,black);
      bar(x,y,z+.43,1.22,.71,.03,0x235044);
      for(let j=0;j<5;j++)bar(x-.23,y+.23-j*.11,z+.454,.28+.16*(j%3),.028,.018,0x9fffd3);
      for(let j=0;j<4;j++)bar(x-.52+j*.33,.78,z+.511,.19,.13,.026,j===2?bright:yellow);
    }
    function vehicle(x,z,train){
      const length=train?8:4.3;
      block(x,1.36,z,2.21,1.89,length,train?0x625449:0xcdc9b3);
      block(x,1.79,z+length*.5,2,.78,.1,0x102431);block(x,.89,z+length*.5,2.19,.58,.56,steel);
      for(const s of [-1,1]){
        bar(x+s*.78,.91,z+length*.5+.29,.47,.23,.05,s===1?0xffedb9:0x652118);
        for(const p of [-1,1]){
          const axle=z+p*length*.32;
          pipe(x+s*1,.413,axle,.851,.37,black,2);pipe(x+s*1.191,.413,axle,.517,.067,steel,2);
          pipe(x+s*1.23,.413,axle,.217,.047,black,2);
          for(let j=0;j<6;j++)pipe(x+s*1.249,.413+.171*Math.cos(j*1.047),axle+.171*Math.sin(j*1.047),.054,.048,black,2);
        }
        block(x+s*1.229,1.526,z+length*.438,.316,.077,.079,black);
        block(x+s*1.354,1.693,z+length*.432,.136,.383,.257,steel);
        for(let j=0;j<4;j++)block(x+s*1.119,.71,z-.433+j*.266,.04,.192,.152,steel);
        block(x+s*.473,1.63,z+length*.5+.087,.829,.041,.032,black,'box',0,0,-.16);
        block(x+s*1.132,1.184,z+.259,.097,.057,.266,black);
        if(!train){
          for(let j=0;j<7;j++)block(x+s*1.141,1.86+.113*Math.sin(j*.899),z+.553+.132*Math.cos(j*.899),
            .029,.013,.297,0x7a8b8a,'box',-j*.9);
        }
      }
      for(let j=0;j<length-1;j++)block(x,1.81,z-length*.5+j+.56,2.25,.63,.84,0x122633);
      block(x,1.15,z,2.28,.22,length,bright);
      block(x,.574,z+length*.5+.248,2.38,.181,.194,black);
      for(let j=0;j<5;j++)block(x,.739+j*.071,z+length*.5+.296,.89,.046,.058,black);
      block(x,1.79,z+length*.5+.084,.049,.801,.082,black);
    }
    function bench(x,z,s,kind){
      const col=kind==='diner'?0x9e2b1d:steel;
      if(kind==='diner'){
        for(const dz of [-1,1]){
          block(x,.43,z+dz,2,.75,.68,col);
          block(x,1,z+dz*1.24,2,.87,.26,col);
          block(x,1.45,z+dz*1.24,2,.09,.26,white);
        }
        pipe(x,.52,z,.24,1.04,steel);block(x,.96,z,2.15,.12,1.05,white);
        for(let j=0;j<3;j++)pipe(x+s*.28,1.17,z-.25+j*.23,.11,.31,[rust,yellow,white][j]);
      }else{
        block(x,.56,z,1.94,1.12,3.17,steel);block(x,1.19,z,2.08,.17,3.25,white);
        for(let j=0;j<5;j++){
          block(x,1.29,z-1.2+j*.59,1.64,.06,.47,black);
          if(kind==='wash')for(let p=0;p<4;p++)pipe(x,1.34+p*.058,z-1.2+j*.59,.49,.052,white);
          else{pipe(x,1.4,z-1.2+j*.59,.42,.22,rust);bar(x-s*.65,1.33,z-1.2+j*.59,.26,.065,.42,0xff6930);}
        }
        block(x,3.65,z,2.4,.43,3.49,col);pipe(x,4.67,z,1.16,1.93,steel);
      }
    }
    function storage(x,z,mode){
      const h=1.95;
      block(x,h*.5,z,1.93,h,3.42,mode==='tools'?0x9d3423:0x586165);
      for(let r=0;r<8;r++)block(x,h*.51,z-1.51+r*.42,2,.95*h,.08,steel);
      block(x,h*.72,z+1.72,1.58,.3,.04,yellow);
      if(mode==='storage'||mode==='cold'||mode==='freezer')block(x,h,z,2.16,.19,3.56,0xc7edff);
      if(mode==='vault'||mode==='archive'||mode==='genes')for(let m=0;m<5;m++)
        bar(x,h*.17+m*.27,z+1.737,1.65,.043,.045,m===3?bright:0x71c7ca);
    }
    function tank(x,z,j){
      const h=k==='heart'?4.7:3.5,fluid=c===5?0xff4826:0x56ffc1;
      for(const y of [.36,h-.23])pipe(x,y,z,1.97,.58,steel);
      for(const y of [.71,h-.6])block(x,y,z,1.88,.09,1.88,fluid,'tube',0,0,0,true);
      const glass=own(new T.MeshPhongMaterial({color:fluid,transparent:true,opacity:.24,depthWrite:false,shininess:87}));
      mesh(hall,'tube',glass,x,h/2,z,1.8,h-.85,1.8);
      const subject=specimen(hall,j+Number(x<0));
      subject.position.set(x,.85,z);subject.scale.setScalar(h>4?1.24:.903);
      for(const s of [-1,1]){
        const conduit=own(new T.TubeGeometry(new T.CatmullRomCurve3([new V(x+s*.347,h-.44,z),
          new V(x+s*.616,h*.68,z-.29),new V(x+s*.39,h*.52,z-.48),new V(x+.09*s,h*.5,z-.193)]),14,.034,6));
        mesh(hall,conduit,0x273032,0,0,0,1,1,1);
      }
      glow(x,h*.43,z,3.63,5.6,fluid,.28);
      anim.push(t=>{subject.rotation.y=-Math.sign(x)*.83+.11*Math.sin(t*.7+j);subject.position.y=.833+Math.sin(t*1.41+j)*.072;});
    }
    function machinery(x,z,s,j){
      block(x,.55,z,2.03,1,3.6,black);
      for(let m=0;m<11;m++)pipe(x,1.07,z-1.59+m*.32,.29,2.08,m%2===0?steel:0x8a9490,2);
      if(['press','roller','mill'].includes(k)){
        for(const p of [-1,1])block(x+p,2,z,.19,3.75,.37,yellow);
        const piston=mesh(hall,'box',rust,x,2.9,z,1.86,1.04,1.46);
        anim.push(t=>piston.position.y=2.36+.72*Math.cos(t*2+j));
      }else{
        for(let m=0;m<3;m++){
          const can=mesh(hall,'tube',m%2?rust:yellow,x,1.52,z,.51,.57,.51);
          anim.push(t=>can.position.z=z+((m*1.2+t*1.5)%3.6)-1.8);
        }
      }
      bar(x-s*1.03,.7,z,.04,.08,3.49,bright);
    }
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const x=(j===0&&(index===1||index===3)?6.26:5.24)*s,z=-5.05+j*4.28;
      // These two routes have their own full-depth bays in locations.js.
      if(roof||k==='cargo'||k==='glacier')continue;
      shadow(hall,x,wet?.44:0,z,4.9,7);
      if(k==='diner'&&s<0){monitor(x,z);}
      else if(k==='yard'||k==='drive'||k==='train'){
        if(j===1||j===3&&k!=='train')vehicle(x,z+(k==='yard'&&s===1?1.98:0),k==='train');
        else if(k==='drive')monitor(x,z);
        else drum(x,z,1.1,rust);
      }else if(['grill','diner','wash','kitchen','smoke'].includes(k)){
        bench(x,z,s,k);if(k==='smoke')drum(x-s*.85,z,2.18,black);
      }else if(['belt','mill','press','roller'].includes(k))machinery(x,z,s,j);
      else if(['control','dock','security','experiment','vault'].includes(k)&&s===1)monitor(x,z);
      else if(['tanks','isolation','genes','cell','heart','reactor','experiment','quarantine','decon'].includes(k)){
        if(k==='decon'||k==='quarantine'&&s<0){pipe(x,3,z,.36,5.7,steel);pipe(x,3.9,z,1.51,.24,black);glow(x,2.1,z,1.8,4,0x86ffc6);}
        else tank(x,z,j);
      }else if(wet||k==='bridge'||k==='escape'||k==='cable'){
        for(let i=0;i<(k==='cable'?8:3);i++)pipe(x+s*.36*i,1.24+i*.42,z,k==='drain'?1.08:.42,4.33,i===0?rust:steel,1);
        if(j%2===0||k==='pump'){pipe(x,2,z,.52,4.1,steel);bar(x,3.95,z,.43,.16,.42,bright);glow(x,3.8,z,2.68,2.68,bright);}
        if(!wet||k==='dock')block(x-s*1.41,.68,z,.11,1.36,.17,yellow);
        if(k==='basin'||k==='boat')drum(x-s*.59,z,1.49,yellow);
      }else if(['ice','frost'].includes(k)){
        for(let i=0;i<6;i++)block(x+s*Math.sin(i)*.87,1.27,z-1.65+i*.63,1.49,2.1+((j+i)%4),1.45,i%2?0x609cc7:0xb5ddff,'rock',0,i,s*.22);
      }else if(['debris','ruin','scrap'].includes(k)){
        for(let i=0;i<7;i++)block(x,1.3,z-1.62+i*.48,1.36,1.5+(j+i)%3,1.14,[rust,black,steel][i%3],'box',i,.34,i*.21);
        glow(x,1,z,4,5,0xff480e,.74);drum(x-s*1.05,z,1.43,rust);
      }else storage(x,z,k);
    }
    if(['fans','lock','pump','control','security','cold','cell','roller'].includes(k)){
      for(const s of [-1,1]){
        if(k==='fans')fan(s*3.86,3.55,-3.49,1.31);
        else fan(s*5.75,3.76,-6.7,1.08);
      }
    }
    if(k==='diner'||k==='grill'||k==='kitchen'||k==='drive'){
      for(const s of [-1,1]){
        sign(s>0?'SUPREME  9.90':'DOUBLE THUNFISCH',s*5.13,3.5,-5.5,3.68,.74,'#fff1af','#ab291f',-s*.46);
        for(let j=0;j<6;j++){block(s*6.35,2.1,-5+j*2.2,.17,1.5,2.04,0x426068);bar(s*6.17,2.95,-5+j*2.2,.05,.1,2.11,bright);}
      }
    }
    // Overhead landmarks also frame the different approach and escape tracks.
    if(k==='diner'||k==='drive'){
      for(const s of [-1,1])for(let j=0;j<4;j++){
        const x=s*3.69,z=-5.1+4.23*j;
        pipe(x,4.44,z,.035,2.56,black);
        block(x,3.52,z,1.15,.66,1.15,0xaa2619,'cone');
        bar(x,3.18,z,.41,.095,.41,0xffedac);glow(x,3.06,z,2.4,2.1,0xffb555);
      }
      block(0,4.43,-7.68,13.8,.65,.97,rust);
      for(let i=0;i<28;i++)block(-6.76+i*.5,4.33,-7.14,.46,.73,.1,i%2?0xaf261d:white,'box',.23);
      sign(k==='diner'?'EMPFANG   •   VERWALTUNG':'MARTINS  ★  24 H',0,4.37,-6.95,4.96,.91,'#ffe0ab','#8a1719');
      for(let j=0;j<8;j++)for(let i=0;i<4;i++)
        block((i-1.5)*1.36,.011,-6.2+j*1.36,1.35,.012,1.35,(i+j)%2?0x898474:0x20242a);
    }
    if(c===1||k==='train'||k==='escape'){
      const z=k==='train'?-3.9:-5.8;
      for(const s of [-1,1]){
        block(s*(index===1||index===3?5.69:3.42),3.66,z,.25,4.32,.38,0xe6a13a);
        block(s*3.35,4.55,z,6.7,.46,.71,0xe7ae41);
        for(let i=0;i<16;i++)block(s*(.15+i*.44),4.55,z+.37,.204,.402,.03,black,'box',0,0,-.45);
      }
      const crane=group(hall,0,4.1,z);
      for(const x of [-.29,.29])mesh(crane,'tube',black,x,-.36,0,.04,.91,.04);
      mesh(crane,'box',rust,0,-.95,0,1.12,.59,.96);
      mesh(crane,'ring',steel,0,-1.42,0,.57,.6,.22);
      anim.push(t=>crane.position.x=2.76*Math.sin(t*.7));
    }
    if(wet){
      for(const z of [-6.2,-2.1,2.2,6.5,10.8]){
        for(let j=0;j<13;j++){
          const q=(j-6)*.185;
          block(Math.sin(q)*5.42,Math.cos(q)*5.42,z,1.04,.53,.7,j%2?0x4a4d41:0x3c423e,'box',0,0,-q);
        }
        for(const s of [-1,1]){
          block(s*3.11,3.97,z,.31,.81,.35,black);
          bar(s*3.11,3.75,z+.21,.15,.29,.14,0xf9582d);
          glow(s*3.11,3.75,z+.32,2.1,2.94,bright,.56);
        }
      }
      if(k==='boat'||k==='basin'||k==='drain')for(const x of [-2.94,3.18]){
        const buoy=group(hall,x,0,-4);
        mesh(buoy,'tube',rust,0,.24,0,.62,.6,.62);
        mesh(buoy,'tube',white,0,.3,0,.64,.16,.64);
        mesh(buoy,'ball',bright,0,.64,0,.21,.22,.21,true);
        anim.push(t=>{buoy.position.y=.088*Math.sin(t*2.5+x);buoy.rotation.z=.2*Math.sin(t*2+x);});
      }
    }
    if(c===4||k==='reactor'){
      for(const z of [-4.4,1.9,8.2]){
        for(const s of [-1,1]){
          block(s*3.89,2.4,z,.63,4.8,.85,steel);
          bar(s*3.53,2.6,z+.22,.073,3.64,.16,cfg.tint);
          block(s*3.13,4.3,z,.5,2.16,.76,steel,'box',0,0,-s*.84);
        }
        block(0,4.98,z,6.15,.46,.77,steel);
        bar(0,4.72,z,4.3,.05,.55,cfg.tint);
        if(k==='security'||k==='isolation'){
          const scan=mesh(hall,'box',bright,0,2.1,z,7,.024,.027,true);
          // The next hall is already moving on the far side of the doorway.
          // Retract the sweep as the lens approaches either side of its gate.
          anim.push(t=>{
            const distance=Math.abs(camera.position.z-hall.position.z-z);
            const sweep=T.MathUtils.smoothstep(distance,3.05,4.95);
            scan.position.y=3.96+sweep*(2.15+Math.sin(t*2.5+z)*1.79-3.96);
          });
        }
      }
    }
    if(index===5&&(c===1||c===5)){
      const ring=group(hall,0,2,-7.96);
      mesh(ring,'ring',black,0,0,0,6.28,6.28,.83);
      mesh(ring,'ring',cfg.tint,0,0,.072,6.04,6.04,.63,true);
      for(let j=0;j<20;j++){
        const r=j*pi*.1;
        mesh(ring,'box',c===3?steel:rust,2.55*Math.sin(r),2.55*Math.cos(r),.32,.42,.88,.46).rotation.z=-r;
      }
      anim.push(t=>ring.rotation.z=t*(c===1?.58:.11));
      for(const s of [-1,1])glow(s*2.54,2,-7.23,4,4,cfg.tint,.36);
    }
    if(k==='heart'||k==='ruin'||k==='debris'){
      for(let j=0;j<18;j++){
        const s=j%2?-1:1,x=(3.08+Math.cos(j)*.78)*s,z=-7.4+(j*1.7%13);
        const cord=group(hall,x,5.59,z);
        for(let i=0;i<6;i++)mesh(cord,'ball',i%2?0x7e272a:0x481518,Math.sin(j+i)*.08,-i*.32,0,.28,.53,.33);
        mesh(cord,'ball',0xef2817,0,-1.96,0,.184,.22,.17,true);
        anim.push(t=>cord.rotation.z=.26*Math.sin(t*1.42+j));
      }
    }
    if(index===3){
      // An unhit control drops the damaged beam, releases vapour or floods the lock.
      crisis={outcome:null,progress:0};
      const beam=group(hall,0,4.08,-5.1);
      mesh(beam,'box',black,0,0,0,6.66,.4,.57);
      for(let j=-7;j<=7;j++)mesh(beam,'box',yellow,j*.44,0,.3,.18,.35,.06).rotation.z=-.56;
      const beacon=mesh(beam,'ball',bright,0,.33,0,.32,.42,.32,true);
      const smoke=[];
      for(let i=0;i<6;i++)smoke.push(glow(i-2.5,1,-4,4,5,wet?0x669fce:c===4?0x76fc9c:0xff5b1b,0));
      anim.push((t,dt)=>{
        const ok=crisis.outcome;
        if(ok===null){beacon.visible=Math.sin(t*9)>0;beam.rotation.z=Math.sin(t*3)*.04;return;}
        const f=crisis.progress=Math.min(1,crisis.progress+dt*1.4);
        beacon.visible=true;
        if(ok){beacon.material=mat(0x69ffc1,true);beam.position.y=4.08+f*.71;beam.rotation.z=0;}
        else{
          beam.position.y=4.08-f*f*.62;beam.rotation.z=-.18*f;
          smoke.forEach((o,i)=>{o.material.opacity=f*(.43+.14*Math.sin(t*6+i));o.position.y=1+Math.sin(i+t*2);});
        }
      });
    }
    if(ice)for(let i=0;i<50;i++)block(-6.3+i*.26,5.35,-7.16+(i%3)*.16,.31,.75+(i%7)*.24,.32,0x96c2d8,'cone',pi);
    if(k==='escape'||k==='bridge'||k==='lock')for(const s of [-1,1]){
      for(let i=0;i<6;i++)block(s*3.7,.63,-3.2+i*2.3,.11,1.25,.12,yellow);
      for(let j=0;j<2;j++)pipe(s*3.7,.58+j*.62,3.07,.064,12.54,yellow,1);
    }
    const stage={T,hall,c,index,k,wet,ice,roof,mesh,group,shadow,block,bar,sign,pipe,glow,anim,mat,own,room,cfg,surface,options,panels,obstacles,specimen};
    const fx=House.scenery(stage);House.locations(stage,fx);
    if(boatRide){
      boat=group(hall);mesh(boat,'box',paint,0,-.98,-1.54,1.76,.22,.17);
      for(const s of [-1,1])mesh(boat,'box',yellow,s*.65,-.98,-1.446,.1,.209,.024).rotation.z=s*.32;
      for(const s of [-1,1])mesh(boat,'box',rust,.86*s,-.94,-1.22,.12,.2,1.16).rotation.y=s*.15;
    }
    for(const {shape,lit,parts} of batch.values()){
      const m=own(new T.InstancedMesh(geo[shape],lit?light:paint,parts.length));
      parts.forEach(([matrix,col],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color.setHex(col));});
      hall.add(m);panels.push(m);m.receiveShadow=!lit;
    }
    // Dust, sleet, leaking steam or embers sweep the light at different speeds.
    const count=open?67:ice?272:152,coords=new Float32Array(count*3);
    for(let j=0;j<coords.length;j+=3){coords[j]=Math.random()*14-7;coords[j+1]=Math.random()*5.4;coords[j+2]=Math.random()*19-9;}
    const cloud=own(new T.BufferGeometry());cloud.setAttribute('position',new T.BufferAttribute(coords,3));
    const mist=own(new T.PointsMaterial({color:c===5?0xff8c43:0xc9edff,transparent:true,opacity:ice?.62:.36,size:open?.038:.032,depthWrite:false}));
    hall.add(new T.Points(cloud,mist));
    anim.push((t,dt)=>{
      for(let i=1;i<coords.length;i+=3)coords[i]=(coords[i]+dt*(open?-6:ice?-.52:c===5?.66:.16)+5.39)%5.4;
      cloud.attributes.position.needsUpdate=true;
    });
    if(!open)for(let j=0;j<8;j++){
      const puff=glow((j%2?1:-1)*3.61,.52,-6+(j%4)*2.8,3.8,1.9,ice?0x9ab9ea:cfg.tint,.08);
      anim.push(t=>{const a=(t*.5+j*.23)%1;puff.position.y=.22+a*2.86;
        puff.material.opacity=Math.sin(pi*a)*(c===1||k==='smoke'?.26:.097);puff.scale.x=2+a*3;});
    }
    if(branch&&index===2)sign('PERSONAL  →',0,3.25,-8.04,2.62,.53,'#afffd0','#164436');
    hall.updateMatrixWorld(true);
    fx.kit=k;
    const dynamic=[];
    hall.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!panels.includes(o)&&!o.material.transparent)dynamic.push(o);});
    return {hall,boatRide,obstacles,panels,lighting,fx,gate,arrivals:[],
      occluded(ray,limit){
        const far=ray.far;ray.far=limit-.015;
        try{
          for(const m of dynamic.concat(fx.barriers)){
            let visible=true;
            for(let o=m;o&&o!==hall;o=o.parent)if(!o.visible){visible=false;break;}
            if(visible&&ray.intersectObject(m,false).length)return true;
          }
          return false;
        }finally{ray.far=far;}
      },
      impact(ray){
        const hit=ray.intersectObjects(panels.concat(gate),true)[0];
        if(!hit)return;
        const p=hit.point;
        // Keep the mark slightly in front of the surface. A moving shutter takes
        // its marks with it. Bound the number of extra draw calls per room.
        const owner=hit.object.parent||hall;
        const pt=owner.worldToLocal(p.clone().addScaledVector(ray.ray.direction,-.018));
        const mark=mesh(owner,'rock',0x181216,pt.x,pt.y,pt.z,.095,.088,.083);
        marks.push(mark);if(marks.length>24)marks.shift().removeFromParent();
        p.surface=hit.object.isInstancedMesh?'metal':wet?'glass':ice?'ice':'dust';return p;
      },
      resolveCrisis(ok){if(crisis)crisis.outcome=ok;},
      passage(x){
        fx.exit=gate.find(door=>door.position.x===x);
        fx.leaving=true;fx.exit.indicator.material=mat(0x71ffc5,true);
      },
      animate(dt,t,open){
        for(const door of gate){
          const side=Math.sign(door.position.x),active=door===fx.exit;
          const dest=active?1:side?Number(fx.route===side):open;
          const progress=Math.min(1,dest,door.progress+1.7*dt);
          if(door.progress!==progress){
            door.progress=progress;
            const rise=T.MathUtils.smoothstep(progress,0,1)*3.61;
            door.slats.forEach((slat,i)=>{
              const y=.15+i*.3+rise;
              slat.position.y=Math.min(y,3.77+i*.053);
              slat.position.z=-Math.max(0,y-slat.position.y)*.08;
            });
          }
          if(!active)continue;
          const elapsed=door.travel+=dt;
          if(door.wheel){
            door.wheel.rotation.z=pi*T.MathUtils.smoothstep(elapsed,0,.58);
            door.wheel.position.y=1.67+3.1*T.MathUtils.smoothstep(elapsed,.23,.86);
          }
          const gap=T.MathUtils.smoothstep(elapsed,door.wheel?.52:.13,door.wheel?1.46:1.14);
          door.leaves[0].position.x=-1.81*gap;door.leaves[1].position.x=1.81*gap;
        }
        if(boat){
          // At the pump station the bow moors in front of the landing. On
          // embarkation the boat is already waiting beyond the floodgate.
          const dock=T.MathUtils.smoothstep(fx.crossing,.49,.71);
          boat.visible=hall.position.z===0||!!fx.board;
          if(hall.position.z!==0){
            boat.position.set(0,1.22,10.5);boat.rotation.set(0,0,0);
          }else{
            boat.position.copy(camera.position);boat.rotation.copy(camera.rotation);
            if(fx.moor){
              boat.position.lerp(fx.moor,dock);
              boat.rotation.set(boat.rotation.x*(1-dock),boat.rotation.y*(1-dock),0);
            }
          }
          boat.rotation.z+=options.calm?0:.021*Math.sin(t*2.62);
        }
        for(const fn of anim)fn(t,dt);
        hall.updateMatrixWorld(true);
      },
      dispose(){hall.removeFromParent();for(const m of trash)m.dispose();}
    };
  }
  function build(c,room,index,branch,connected=false){
    residue.reset();current?.dispose();
    if(!connected)next?.dispose();
    current=connected?next:construct(c,room,index,branch);next=null;
    current.hall.position.set(0,0,0);current.hall.updateMatrixWorld(true);lightPass(0);
    return current;
  }
  function connect(c,room,index,branch,x){
    next?.dispose();next=construct(c,room,index,branch);
    next.hall.position.set(x,0,-20.5);next.hall.updateMatrixWorld(true);
    if(current.boatRide&&!next.boatRide)current.fx.moor=new V(x*.88,1.22,-5.81);
    if(!current.boatRide&&next.boatRide)next.fx.board=true;
    current.passage(x);
    return next;
  }
  if(location.protocol==='file:'&&House.localFace){
    T.DefaultLoadingManager.setURLModifier(url=>url.endsWith('/ted.webp')?House.localFace:url);
  }
  const general=createGeneralTed({T,scene,paper,shadow:(...args)=>shadow(scene,...args),calm:options.calm});
  function tick(dt,t,open,alarm){
    crt.uniforms.clock.value=options.calm?0:t;
    residue.tick(dt,options.calm?0:1);
    const blend=next?T.MathUtils.smoothstep(current.fx.crossing,.22,.84):0;
    if(next)lightPass(blend);
    const power=profile=>!options.calm&&profile.failing&&t%8.9<.38?.041:1;
    const feed=next?T.MathUtils.lerp(power(current.lighting),power(next.lighting),blend):power(current.lighting);
    const alert=next?T.MathUtils.lerp(Number(alarm),Number(next.lighting.alarm),blend):Number(alarm);
    const flicker=!options.calm&&Math.sin(t*1.7)>.78&&Math.sin(t*34)>.48?.38:1;
    lamp.intensity=(59+7*Math.sin(t*1.5))*Math.min(feed,flicker);
    red.intensity=(29+28*alert)*(1+.49*Math.sin(t*4.5));flash.intensity*=Math.exp(-dt*24);
    spark.intensity*=Math.exp(-dt*29);
    flash.position.copy(camera.position);flash.position.z-=.64;
    water.offset.y=-t*.127;water.offset.x=Math.sin(t)*.065;
    current.animate(dt,t,open);next?.animate(dt,t,0);
  }
  // Barrel distortion in the final pass. Projected labels and physical shots use the
  // inverse transforms below, so the two reticles stay aligned with the rendered world.
  const screen=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const tube=new T.WebGLRenderTarget(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const crt=new T.ShaderMaterial({
    uniforms:{picture:{value:tube.texture},clock:{value:0}},
    vertexShader:'varying vec2 tex; void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 tex;
      uniform sampler2D picture;
      uniform float clock;
      void main(){
        vec2 q=2.*tex-1.;
        vec2 p=q*(1.+.021*dot(q,q));
        vec2 uv=.5+.5*p;
        float edge=1.-smoothstep(.986,1.,max(abs(p.x),abs(p.y)));
        float signal=.98+.02*sin(clock+uv.y*19.);
        vec3 c=texture2D(picture,uv).rgb;
        gl_FragColor=vec4(c*edge*signal,1.);
        #include <colorspace_fragment>
      }`
  });
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),crt));
  function curve(point,inverse=false){
    if(!options.retro)return point;
    const r=.021*(point.x**2+point.y**2);
    let factor=1+r;
    if(inverse){
      factor=1;
      for(let j=0;j<4;j++)factor=1/(1+r*factor*factor);
    }
    point.x*=factor;point.y*=factor;return point;
  }
  // Photograph the actual articulated model once per file. The shared renderer
  // returns to its normal scene before the next frame reaches the screen.
  function portrait(root,wide=false){
    const studio=new T.Scene(),old=root.parent;
    const {width,height}=canvas,aspect=width/height;
    const bg=new T.Color(0x0a1116);studio.background=bg;
    const fill=new T.HemisphereLight(0xccfcff,0xf8c097,1.86);
    const rim=new T.DirectionalLight(0xff6939,4.22),key=new T.DirectionalLight(0xddf9ff,3.32);
    rim.position.set(-4,3,-1);key.position.set(3,4,6);studio.add(fill,rim,key,root);
    root.updateMatrixWorld(true);
    const bounds=new T.Box3();
    root.traverseVisible(o=>{if(o.isMesh)bounds.expandByObject(o,true);});
    const at=bounds.getCenter(new V()),size=bounds.getSize(new V());
    const ratio=wide?2.24:1,cropW=Math.min(width,height*ratio),cropH=cropW/ratio;
    const d=Math.max(size.x+size.z*.22,(size.y+size.z*.16)*ratio)*.54;
    const half=d*height/cropW;
    const lens=new T.OrthographicCamera(-half*aspect,half*aspect,half,-half,.1,66);
    lens.position.copy(at).add(new V(7,2.7,20));lens.lookAt(at);
    const result=paper(wide?896:512,wide?400:512);
    try{
      renderer.render(studio,lens);
      result.drawImage(canvas,(width-cropW)/2,(height-cropH)/2,cropW,cropH,0,0,result.canvas.width,result.canvas.height);
    }finally{old.add(root);}
    return result.canvas;
  }
  let calls=0;
  function draw(weapons){
    if(options.retro)renderer.setRenderTarget(tube);
    renderer.render(scene,camera);calls=renderer.info.render.calls;
    if(weapons.draw(renderer))calls+=renderer.info.render.calls;
    if(options.retro){
      renderer.setRenderTarget(null);renderer.render(screen,flat);calls+=renderer.info.render.calls;
    }
  }
  function resize(){
    const aspect=innerWidth/innerHeight;
    const mobile=options.quality!=='ultra'&&matchMedia('(pointer:coarse)').matches;
    camera.aspect=aspect;
    camera.fov=2*Math.atan(Math.max(.51,.69/aspect))*180/pi;camera.updateProjectionMatrix();
    const scale=Math.min(devicePixelRatio,options.retro?640/innerWidth:mobile?.98:1.3,
      Math.sqrt((options.retro?305000:mobile?790000:2050000)/(innerWidth*innerHeight)));
    renderer.setSize(Math.round(innerWidth*scale),Math.round(innerHeight*scale),false);
    if(options.retro)tube.setSize(canvas.width,canvas.height);
  }
  return {T,V,scene,camera,surface,flash,renderer,group,mesh,shadow,mat,build,tick,resize,general,residue,
    setSpecimen(fn){specimen=fn;},connect,pulse(at,color,power){spark.color.set(color);spark.position.copy(at);spark.intensity=power;},resolveCrisis(ok){current.resolveCrisis(ok);},
    occluded(ray,limit){return current.occluded(ray,limit);},
    impact(ray){return current.impact(ray);},get fx(){return current?.fx;},get boat(){return current?.boatRide;},
    get obstacles(){return current.obstacles;},get walls(){return current.panels;},
    get calls(){return calls;},draw,curve,portrait};
};
