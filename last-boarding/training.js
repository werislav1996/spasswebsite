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
  panel(0,-.14,13,21,.24,18,0x4b595c);
  panel(0,3.6,5,21,7.2,.3,0x34474a);
  panel(0,3.6,21,21,7.2,.3,0x273031);
  panel(0,7,13,21,.2,17,0x202c31);
  for(const x of [-10,10])panel(x,3.6,13,.3,7.2,17,0x263b3e);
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
    bag.material=bag.material.clone();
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
