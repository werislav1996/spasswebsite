'use strict';
// A shared pair of instance buffers keeps moving props inexpensive on small screens.
window.boardingLife=function({T,scene,shadow,jetZ,paper},calm){
  const mat=new T.MeshPhongMaterial({shininess:23,specular:0x222421});
  const solids=new T.InstancedMesh(new T.BoxGeometry(),mat,136);
  const soft=new T.InstancedMesh(new T.SphereGeometry(.5,9,7),mat,150);
  for(const mesh of [solids,soft]){
    mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
  }
  const dummy=new T.Object3D(),paint=new T.Color();
  function part(mesh,color,x,y,z,w,h,d,roll=0,tilt=0){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(tilt,0,roll);
    dummy.updateMatrix();mesh.setMatrixAt(mesh.count,dummy.matrix);
    mesh.setColorAt(mesh.count++,paint.setHex(color));
  }
  const floor=shadow(0,0,0,2.8,1.23),small=shadow(0,0,0,.98,.61);
  const ink=0x1c313e,steel=0x738995,gold=0xffbf34,teal=0x187a83,white=0xfaf0d9;
  function service(t,alarm){
    // The cleaner stops the machine and waves the travellers towards the exit.
    // Keep the scrubber and its operator in the aisle between the seat rows,
    // clear of the planter and of the landing behind the check-in rail.
    // Push and pull from the same handle, easing the steps at either end.
    const x=8.1+Math.cos(t*.69)*1.72,z=14.4,dir=-1;
    const step=alarm?0:Math.sin(t*7)*Math.min(1,2*Math.abs(Math.sin(t*.69)));
    const u=x-dir*.82;
    floor.visible=true;floor.position.set(x-dir*.3,.038,z);
    part(solids,teal,x,.34,z,.88,.48,.57);
    part(solids,ink,x,.17,z,1.03,.094,.62);
    part(solids,white,x,.42,z,.896,.081,.586);
    part(solids,gold,x,.632,z,.74,.11,.48);
    for(const s of [-1,1]){
      part(solids,steel,x-dir*.43,.73,z+s*.21,.038,.61,.04,.23*dir);
      for(const n of [-1,1])part(soft,ink,x+.32*n,.115,z+s*.27,.23,.23,.1);
      part(soft,ink,u+s*.106*step,.284,z+s*.11,.176,.56,.18,-s*step*.38);
      part(soft,ink,u+s*.211*step+.05*dir,.075,z+s*.11,.264,.14,.162);
      const wave=s>0&&alarm;
      part(soft,teal,u+dir*(wave?.1:.143),wave?1.36:1.02,z+s*.23,.134,.53,.16,dir*(wave?-.95:.76));
      part(soft,0xae7151,u+.31*dir,wave?1.49:.855,z+s*.21,.124,.16,.125);
    }
    part(solids,ink,x-dir*.51,1.026,z,.062,.05,.51);
    part(soft,teal,u,.93,z,.4,.78,.47);
    part(soft,0xc3c93a,u,1.01,z,.429,.52,.493);
    part(soft,white,u,.942,z,.443,.084,.504);
    part(soft,0xae7151,u,1.465,z,.31,.396,.324);
    part(soft,ink,u,1.615,z,.337,.16,.361);
    part(solids,teal,u+.13*dir,1.58,z,.24,.033,.37);
  }
  function luggage(sec){
    const t=Math.min(1,sec/3.7),x=8.2-6.48*t*(2-t),z=10.56+.44*t;
    const roll=.15*Math.sin(t*19)*(1-t);
    small.visible=true;small.position.set(x,.035,z);
    part(solids,0xd74830,x,.4,z,.47,.66,.294,roll);
    part(solids,white,x,.4,z,.08,.672,.305,roll);
    for(const s of [-1,1]){
      part(soft,ink,x+.168*s,.074,z,.133,.138,.16);
      part(solids,steel,x+.093*s-roll*.43,.841,z,.023,.24,.021,roll);
    }
    part(solids,ink,x-.55*roll,.965,z,.24,.041,.042,roll);
  }
  function masks(t,low){
    for(let i=0;i<9;i+=low?2:1)for(const side of [-1,1]){
      const elapsed=t-.17-i*.086;
      if(!calm&&elapsed<=0)continue;
      const k=Math.min(1,elapsed/.46),drop=calm?1:k*k*(3-2*k);
      const x=-4.63+i*1.42,z=jetZ+side*.99;
      const a=calm?0:Math.sin(elapsed*4.4+i*.72+side)*(.078+.45*Math.exp(-elapsed*.57));
      const length=(.54+.074*(i%3))*drop,dx=length*Math.sin(a),dy=length*Math.cos(a);
      part(solids,ink,x,5.08,z,.29,.04,.175);
      part(solids,white,x+dx*.5,5.07-dy*.5,z,.016,length,.018,a);
      part(soft,gold,x+dx,5.05-dy,z,.135,.17,.129,a);
      part(soft,white,x+dx,4.93-dy,z,.105,.16,.085,a);
    }
  }
  function kitten(t){
    const u=Math.max(0,Math.min(1,(t-4.3)*.55)),x=-6.05-.31*u,z=-39.73+.59*u;
    const y=.212+.679*(1-u*u)+.28*Math.sin(Math.PI*u);
    small.visible=true;small.position.set(x,.038,z);
    const fur=0xa5a7a2;
    part(soft,fur,x,y,z,.31,.39,.33);
    part(soft,white,x,y,z+.1,.206,.3,.153);
    part(soft,fur,x-.035,y+.257,z+.035,.39,.345,.333);
    for(const s of [-1,1]){
      part(soft,white,x+.085*s,.074,z+.1,.115,.144,.189);
      part(soft,fur,x-.035+s*.127,y+.389,z+.02,.101,.194,.145,-s*.38);
      part(soft,ink,x-.035+s*.068,y+.259,z+.186,.044,.055,.029);
      part(soft,white,x-.035+s*.035,y+.192,z+.188,.082,.069,.046);
    }
    part(soft,0xb15e58,x-.035,y+.21,z+.214,.05,.037,.034);
    for(let i=0;i<7;i++)part(soft,fur,x+.107+.044*i,.103+.009*i*i,z-.1-.014*i*Math.sin(t*3),.084,.12,.08);
  }
  // Broken reflections on the wet apron. One plane, no second scene render.
  const wet=paper(512,256);
  for(let i=0;i<2500;i++){
    const x=Math.random()*512,y=Math.random()*256;
    wet.fillStyle=i%3?'#bedde826':'#263c504d';
    wet.fillRect(x,y,Math.random()*24+1,Math.random()*2+.5);
  }
  for(const x of [52,141,234,325,412,505])for(let i=0;i<120;i++){
    const y=Math.random()*256;
    wet.fillStyle='rgba(255,194,97,'+(.48*(1-y/256))+')';
    wet.fillRect(x+(Math.random()-.5)*(.1*y+6),y,Math.random()*13+2,1.5);
  }
  const tex=new T.CanvasTexture(wet.canvas);tex.colorSpace=T.SRGBColorSpace;
  const sheen=new T.Mesh(new T.PlaneGeometry(13,8),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
  sheen.rotation.x=-Math.PI/2;sheen.position.set(-7,.026,-38.9);scene.add(sheen);
  let last=-1;
  return (time,stage,s,quality,mode,elapsed)=>{
    const t=calm?0:time,menu=mode==='intro',end=mode==='won'&&elapsed>2.6;
    const frame=Math.floor(t*(quality===0?14:30));
    const key=mode+':'+stage+':'+frame+':'+!!s.turbulence+':'+end+':'+quality;
    if(last===key)return;last=key;
    solids.count=soft.count=0;floor.visible=small.visible=false;
    sheen.visible=quality>0&&(menu||end||stage===0);
    if(sheen.visible)sheen.material.opacity=.83+.09*Math.sin(t*1.8);
    if(mode==='play'){
      if(stage<=1||stage===2&&!s.evacuated)service(stage===2&&!calm?s.alarm:t,stage===2);
      if(stage===2&&!s.evacuated)luggage(calm?4:Math.max(0,t-s.alarm));
      if(stage>=6&&s.turbulence)masks(Math.max(0,t-s.turbulence),quality===0);
    }
    if(end&&s.rescued&&(calm||elapsed>=4.25))kitten(calm?7:elapsed);
    for(const mesh of [soft,solids]){
      mesh.visible=mesh.count>0;
      if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;}
    }
  };
};
