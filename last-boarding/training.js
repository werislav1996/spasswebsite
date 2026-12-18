'use strict';
// A separate scene shares the campaign camera and hands, never its checkpoints.
window.boardingTraining=function(T,calm){
  const scene=new T.Scene(),items=[],point=new T.Vector3();
  scene.background=new T.Color(0x243136);
  scene.fog=new T.FogExp2(0x455559,.026);
  scene.add(new T.HemisphereLight(0xfff2d9,0x81949b,1.83));
  const key=new T.DirectionalLight(0xffe7be,2.12);
  key.position.set(3,7,4);scene.add(key);
  const box=new T.BoxGeometry(),paint=new Map();
  function panel(x,y,z,w,h,d,color,glow=false){
    if(!paint.has(color))paint.set(color,glow?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}));
    const mesh=new T.Mesh(box,paint.get(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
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
  panel(0,-.14,13,21,.24,18,0x4b595c);
  panel(0,3.6,5,21,7.2,.3,0x34474a);
  panel(0,3.6,21,21,7.2,.3,0x273031);
  panel(0,7,13,21,.2,17,0x202c31);
  for(const x of [-10,10])panel(x,3.6,13,.3,7.2,17,0x263b3e);
  for(const colour of [0x34474a,0x273031,0x263b3e])paint.get(colour).map=rubber;
  paint.get(0x4b595c).map=texture(7,6,g=>{
    g.fillStyle='#929ca1';g.fillRect(0,0,3,256);g.fillRect(0,0,256,3);
    for(let y=4;y<255;y+=10)for(let x=5;x<255;x+=10){
      g.fillStyle='#c3caca';g.fillRect(x+(y%20?2:0),y,4,3);
    }
  });
  for(let x=-9;x<=9;x+=3){
    panel(x,3.4,5.3,.18,6.8,.3,0x15282d);
    panel(x,6.66,13,.19,.1,14,0xffedcc,true);
    panel(x,.01,13,.028,.012,16,0x263136);
  }
  for(let z=7;z<21;z+=2)panel(0,.01,z,20,.012,.03,0x263136);
  sign('TED AIRWAYS    /    FRACHT  07',0,4.53,5.6,10,1.15,'#f6ce73','#132023',10);
  for(const x of [-6,6])sign('↗   B7',x,2.25,5.62,2.25,.88,'#1b292f','#f1c060',3);
  panel(0,.25,10.5,19,.5,1.24,0x192428);
  panel(0,.39,11.13,19,.065,.03,0xffc96a,true);
  panel(0,.025,13.38,20,.012,.12,0xffc96a,true);
  for(let i=-2;i<=2;i++){
    const x=i*2.65,y=1.5;
    const bag=panel(x,y,10.5,1.24,1.65,.63,0x26706c);
    bag.material=bag.material.clone();bag.material.map=canvas;
    const grip=panel(x,2.38,10.5,.6,.17,.17,0x202728);
    const tag=sign('★',x,1.96,10.83,.59,.54,'#ffe3a4','#b43832',1);
    const label=sign('0'+(i+3),x,1.25,10.84,.74,.47,'#163135','#f7e8bc',2);
    items.push({bag,grip,tag,label,x,hit:-5,bonus:false});
  }
  function tick(time){
    for(const o of items){
      const x=o.x+(calm||!o.x?0:.49*Math.sin(time*1.5+o.x));
      const flash=Math.max(0,1-(time-o.hit)/.45);
      const lift=calm?0:Math.sin(flash*Math.PI)*.26;
      o.bag.position.set(x,1.5+lift,10.5);
      o.tag.position.set(x,1.96+lift,10.83);o.grip.position.set(x,2.38+lift,10.5);
      o.label.position.set(x,1.25+lift,10.84);
      o.bag.material.color.setHex(flash>.36?(o.bonus?0xe25d4d:0xf5d78c):0x26706c);
    }
  }
  function score(ray,time){
    if(ray.direction.z>=0)return null;
    ray.at((10.83-ray.origin.z)/ray.direction.z,point);
    for(const o of items){
      if(Math.abs(point.x-o.bag.position.x)>.62||Math.abs(point.y-o.bag.position.y)>.825)continue;
      o.hit=time;o.bonus=point.distanceTo(o.tag.position)<.31;
      return o.bonus?'star':'bag';
    }
    return null;
  }
  function pulse(center,kind,time){
    for(const o of items)if(center.distanceTo(o.bag.position)<3.8){o.hit=time;o.bonus=kind==='pop';}
  }
  function reset(){for(const o of items)o.hit=-5;tick(0);}
  return {scene,tick,score,pulse,reset};
};
