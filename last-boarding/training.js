'use strict';
// A separate scene shares the campaign camera and hands, never its checkpoints.
window.boardingTraining=function(T,calm){
  const scene=new T.Scene(),items=[],point=new T.Vector3();
  scene.background=new T.Color(0x243136);
  scene.fog=new T.FogExp2(0x455559,.026);
  scene.add(new T.HemisphereLight(0xfff2d9,0x81949b,1.83));
  const key=new T.DirectionalLight(0xffe7be,2.12);
  key.position.set(3,7,4);scene.add(key);
  // Only the solid panels belong to the range. Labels, track lines and
  // score decals must not become targets for the next shot.
  const walls=[],probe=new T.Raycaster(),crossings=[];
  const contact={distance:0,kind:'plastic',normal:new T.Vector3(),moving:false};
  const box=new T.BoxGeometry(),paint=new Map();
  function panel(x,y,z,w,h,d,color,glow=false){
    if(!paint.has(color))paint.set(color,glow?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}));
    const mesh=new T.Mesh(box,paint.get(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
    if(!glow&&color!==0x26706c&&color!==0x202728&&h>.02){
      mesh.userData.surface=color===0x15282d||color===0x192428?'metal':color===0x4b595c?'tile':'plastic';
      mesh.updateMatrixWorld(true);walls.push(mesh);
    }
    scene.add(mesh);return mesh;
  }
  function sign(text,x,y,z,w,h,fg,bg,ratio=5){
    const c=document.createElement('canvas');c.width=ratio*144;c.height=144;
    const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
    ctx.font='900 82px Arial';ctx.fillText(text,c.width/2,75,c.width-40);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
    mesh.position.set(x,y,z);scene.add(mesh);return mesh;
  }
  // UVs live on the fixtures so the stitched bag cover follows moving targets.
  function texture(cols,rows,draw){
    const c=document.createElement('canvas');c.width=c.height=256;
    const g=c.getContext('2d');g.fillStyle='#f5f6f5';g.fillRect(0,0,256,256);draw(g);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(cols,rows);return map;
  }
  const rubber=texture(7,4,g=>{
    g.fillStyle='#98a2a2';g.fillRect(0,0,256,5);g.fillRect(0,0,4,256);
    for(let y=9;y<254;y+=13){
      g.fillStyle='#a9b0b4';g.fillRect(7,y,243,5);
      g.fillStyle='#d2d7d7';g.fillRect(7,y+5,243,3);
    }
    for(const x of [13,243])for(const y of [16,240]){
      g.fillStyle='#848989';g.beginPath();g.arc(x,y,4,0,7);g.fill();
    }
  });
  const canvas=texture(1,1,g=>{
    const shade=g.createLinearGradient(0,0,256,0);
    for(const [at,color] of [[0,'#647371'],[.07,'#dfe5df'],[.5,'#ffffff'],[.94,'#dee5e3'],[1,'#677875']])
      shade.addColorStop(at,color);
    g.fillStyle=shade;g.fillRect(0,0,256,256);
    g.fillStyle='#1231392e';
    for(let y=1;y<256;y+=4)g.fillRect(0,y,256,1);
    for(const x of [19,210]){
      g.fillStyle='#667473';g.fillRect(x,0,27,256);
      g.fillStyle='#e3e3d8';
      for(let y=1;y<256;y+=6)for(const offset of [3,22])g.fillRect(x+offset,y,1.6,3);
      for(const y of [0,231]){
        g.fillStyle='#2d4141';g.fillRect(x-12,y,51,25);
        g.fillStyle='#d8d5c5';g.fillRect(x+9,y+7,8,7);
      }
    }
    g.fillStyle='#273936';g.font='bold 13px monospace';g.fillText('TED   /   141',77,229);
  });
  panel(0,-.14,10.5,21,.24,22,0x4b595c);
  panel(0,3.6,.05,21,7.2,.3,0x34474a);
  panel(0,3.6,21,21,7.2,.3,0x273031);
  panel(0,7,10.5,21,.2,22,0x202c31);
  for(const x of [-10,10])panel(x,3.6,10.5,.3,7.2,22,0x263b3e);
  for(const colour of [0x34474a,0x273031,0x263b3e])paint.get(colour).map=rubber;
  paint.get(0x4b595c).map=texture(7,6,g=>{
    g.fillStyle='#929ca1';g.fillRect(0,0,3,256);g.fillRect(0,0,256,3);
    for(let y=4;y<255;y+=10)for(let x=5;x<255;x+=10){
      g.fillStyle='#c3caca';g.fillRect(x+(y%20?2:0),y,4,3);
    }
  });
  for(let x=-9;x<=9;x+=3){
    panel(x,3.4,.35,.18,6.8,.3,0x15282d);
    panel(x,6.66,10.5,.19,.1,21,0xffedcc,true);
    panel(x,.01,10.5,.028,.012,21,0x263136);
  }
  for(let z=1;z<21;z+=2)panel(0,.01,z,20,.012,.03,0x263136);
  sign('TED AIRWAYS    /    FRACHT  07',0,5.73,.55,12,1.33,'#f6ce73','#132023',10);
  for(const x of [-6,6])sign('↗   B7',x,3.8,.55,2.25,.88,'#1b292f','#f1c060',3);
  const kit=window.boardingBallistics;
  // When standing on the yellow line, the three stationary bags are exactly
  // 3, 6 and 12 m away on their own lane axes. Moving bags fill the two gaps.
  const line=14;
  panel(0,.025,line,20,.012,.112,0xffc96a,true);
  const marks=new T.InstancedMesh(new T.CircleGeometry(.03,9),new T.MeshBasicMaterial({color:0x142226}),45);
  marks.count=0;marks.frustumCulled=false;scene.add(marks);
  const dots=Array.from({length:marks.instanceMatrix.count},()=>({})),m=new T.Matrix4();
  let cursor=0;
  for(let i=0;i<5;i++){
    const moving=i%2===1,x=(i-2)*2.65,y=1.5;
    const distance=moving?(i===1?7.5:10):kit.ranges[i/2],z=line-distance-.33;
    const bag=panel(x,y,z,1.24,1.65,.63,0x26706c);
    bag.material=bag.material.clone();bag.material.map=canvas;
    const grip=panel(x,2.38,z,.6,.17,.17,0x202728);
    const tag=sign('★',x,1.96,z+.33,.59,.54,'#ffe3a4','#b43832',1);
    const label=sign('0'+(i+1),x,1.25,z+.34,.74,.47,'#163135','#f7e8bc',2);
    panel(x,.29,z,2.49,.58,1.02,0x192428);
    panel(x,.49,z+.52,2.49,.055,.03,0xffc96a,true);
    if(!moving){
      sign(distance+' M',x,2.83,z+.3,1.14,.37,'#16282f','#ffce6f',3);
      for(const side of [-1,1])panel(x+side*.39,2.43,z,.045,.58,.045,0x263b3e);
      panel(x,.026,line,.85,.02,.23,0xffc96a,true);
    }
    items.push({bag,grip,tag,label,x,z,moving,hit:-5,bonus:false});
  }
  function tick(time,fx){
    const still=fx?.calm??calm;
    marks.visible=fx?.marks!==false;
    for(const o of items){
      const x=o.x+(still||!o.moving?0:.49*Math.sin(time*1.5+o.x));
      const flash=Math.max(0,1-(time-o.hit)/.45);
      const lift=still?0:Math.sin(flash*Math.PI)*.26;
      o.bag.position.set(x,1.5+lift,o.z);
      o.tag.position.set(x,1.96+lift,o.z+.33);o.grip.position.set(x,2.38+lift,o.z);
      o.label.position.set(x,1.25+lift,o.z+.34);
      o.bag.material.color.setHex(flash>.36&&!still&&!fx?.softFlash?(o.bonus?0xe25d4d:0xf5d78c):0x26706c);
    }
    for(let i=0;i<marks.count;i++){
      const dot=dots[i],v=dot.o.bag.position;
      marks.setMatrixAt(i,m.makeTranslation(v.x+dot.dx,v.y+dot.dy,v.z+.344));
    }
    if(marks.count)marks.instanceMatrix.needsUpdate=true;
  }
  const lastShot={hits:0,total:0,star:false,distance:0,power:0};
  function startShot(spec){
    lastShot.hits=lastShot.distance=lastShot.power=0;
    lastShot.total=kit.pellets(spec);lastShot.star=false;
  }
  function score(ray,time,spec,fx){
    let best=Infinity,bag=null;
    if(ray.direction.z<0)for(const o of items){
      const d=(o.z+.33-ray.origin.z)/ray.direction.z;
      if(d<=0||d>=best)continue;
      ray.at(d,point);
      if(Math.abs(point.x-o.bag.position.x)>.62||Math.abs(point.y-o.bag.position.y)>.825)continue;
      best=d;bag=o;
    }
    if(!bag){
      probe.ray.copy(ray);crossings.length=0;
      probe.intersectObjects(walls,false,crossings);
      const face=crossings[0];if(!face)return;
      contact.distance=face.distance;contact.kind=face.object.userData.surface;
      contact.normal.copy(face.face.normal).transformDirection(face.object.matrixWorld);
      contact.moving=false;return contact;
    }
    ray.at(best,point);
    const star=point.distanceTo(bag.tag.position)<.31;
    bag.bonus=star||bag.hit===time&&bag.bonus;bag.hit=time;
    const v=bag.bag.position;
    if(fx?.marks!==false){
      const dot=dots[cursor];dot.o=bag;dot.dx=point.x-v.x;dot.dy=point.y-v.y;
      cursor=(cursor+1)%dots.length;marks.count=Math.min(dots.length,marks.count+1);
    }
    lastShot.hits++;lastShot.star||=star;lastShot.distance+=best;
    lastShot.power+=kit.damage(spec,best,star);
    contact.distance=best;contact.kind='plastic';contact.normal.set(0,0,1);
    contact.moving=true;return contact;
  }
  function readout(){
    if(!lastShot.total)return '';
    const {hits,total,distance,power}=lastShot;
    if(!hits)return 'VORBEI';
    return ((distance/hits).toFixed(1)+' m   /   '+hits+' von '+total+'   /   '+Number(power.toFixed(2))+' TP').replaceAll('.',',');
  }
  function pulse(center,kind,time){
    for(const o of items)if(center.distanceTo(o.bag.position)<3.8){o.hit=time;o.bonus=kind==='pop';}
  }
  function reset(){cursor=marks.count=lastShot.total=0;for(const o of items)o.hit=-5;tick(0);}
  return {scene,line,tick,startShot,score,lastShot,readout,pulse,reset};
};
