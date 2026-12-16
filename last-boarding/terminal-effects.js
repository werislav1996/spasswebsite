'use strict';
// Airport set pieces share the existing static geometry batches. Only moving parts get their own buffers.
window.boardingEffects=function({T,scene,box,sign,picture,paper,jetZ,navy,cream,teal,steel,gold},calm){
  const pi=Math.PI,cube=new T.BoxGeometry(),temp=new T.Object3D();
  const clamp=x=>Math.min(1,Math.max(0,x));
  function batch(count,lit=true){
    const material=lit?new T.MeshLambertMaterial():new T.MeshBasicMaterial();
    const mesh=new T.InstancedMesh(cube,material,count);
    mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);return mesh;
  }
  function put(mesh,i,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(w,h,d);
    temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);
  }
  const press=[];
  // Newsstand built into the arrivals wall. Printed spines, backlit magazine covers and brass edging.
  const covers=paper(1024,256);
  const titles=['TED','MARTIN CITY','KART','MIAU','CATGPT','ALPEN','PAWS','FERIEN'];
  for(let i=0;i<8;i++){
    const x=i*128;
    covers.fillStyle=['#e95531','#125265','#ebb533','#294859'][i%4];covers.fillRect(x,0,128,256);
    covers.fillStyle='#fff6dc';covers.font='900 27px Arial';covers.fillText(titles[i],x+7,35,114);
    covers.fillRect(x+8,48,112,2);
    covers.beginPath();covers.arc(x+62,132,47,0,2*pi);covers.fill();
    covers.fillStyle='#18384d';covers.font='900 62px Arial';covers.fillText(['✈','★','⚑','☀'][i%4],x+31,154,66);
    for(let j=0;j<4;j++)covers.fillRect(x+9,201+j*9,92-(j%3)*16,4);
  }
  for(const x of [-8,8]){
    box(x,1.64,19.78,5.56,3.28,.4,navy);
    sign(x<0?'REISELEKTÜRE    /    PRESS':'SOUVENIRS    /    ZÜRICH',x,2.92,19.54,5.17,.51,'#0e4c52','#ffdb88',pi);
    for(let k=0;k<3;k++){
      const y=.75+k*.64;
      const rack=picture(covers,x,y+.219,19.48,4.97,.52,pi);
      if(press.length){rack.material.map.dispose();rack.material=press[0].material;}
      press.push(rack);
      box(x,y-.078,19.41,5.12,.07,.39,0x9a6646);
      box(x,y,19.217,5.12,.065,.022,gold);
      for(let j=0;j<8;j++)box(x+(j-3.5)*.62,y+.197,19.428,.019,.51,.056,navy);
    }
    for(const dx of [-2.62,2.62])box(x+dx,1.44,19.51,.048,2.45,.055,0xffcd79,0,0,0,false);
  }
  // A loose stack tips off the carousel when the evacuation starts. Each case settles independently.
  const bags=batch(15);bags.castShadow=true;
  for(let i=0;i<15;i++)bags.setColorAt(i,new T.Color(i%5===0?[0xb35230,0x417883,0xe2a83b][i/5]:i%5===4?cream:navy));
  const base=new T.Matrix4(),local=new T.Matrix4(),spin=new T.Euler(),quat=new T.Quaternion();
  const dims=new T.Vector3(1,1,1),center=new T.Vector3();
  function luggage(age){
    for(let j=0;j<3;j++){
      const f=clamp((age-j*.29)/1.32),bounce=Math.abs(Math.sin(f*pi*2.8))*(1-f);
      const y=.16+(.64+.3*j)*(1-f*f)+bounce*.24;
      center.set(-5.83+f*(1.42+j*.46),y,15.36+j*.32+Math.sin(j*4)*f*.83);
      quat.setFromEuler(spin.set(.03*j+bounce*.44,.12*j+f*(j-1.3),-.08*j-f*pi*.5));
      base.compose(center,quat,dims);
      for(let k=0;k<5;k++){
        const strap=k===1||k===2;
        local.makeScale(k===0?.31:strap?.327:k===3?.072:.025,k===0?.53:strap?.048:k===3?.061:.102,k===0?.72:strap?.732:k===3?.24:.16);
        local.setPosition(k===4?.168:0,strap?(k===1?.17:-.17):k===3?.294:0,0);
        bags.setMatrixAt(j*5+k,local.premultiply(base));
      }
    }
    bags.instanceMatrix.needsUpdate=true;
  }
  // Breakaway airport advertising totem. Its three printed slats separate when the trolley passes.
  const panel=batch(12);
  for(let i=0;i<12;i++)panel.setColorAt(i,new T.Color([teal,teal,gold,cream][i%4]));
  const standX=3.77,standZ=11.7;
  box(standX,.07,standZ,.86,.14,.42,steel);
  function signFall(age){
    for(let j=0;j<3;j++){
      const f=clamp((age-j*.065)/.84),a=f*f*pi/2;
      const h=.39+j*.48;
      for(let k=0;k<4;k++){
        const dy=k===0?0:(k-2)*.102,dz=k===0?0:.035;
        put(panel,j*4+k,standX+j*f*.18,.096+(h+dy)*Math.cos(a)+Math.abs(Math.sin(f*7))*(1-f)*.1-dz*Math.sin(a),
          standZ+(h+dy)*Math.sin(a)+dz*Math.cos(a)+j*f*f*.19,k===0?.76:k===2?.57:.38,k===0?.46:.038,k===0?.06:.012,a,f*(j-1)*.3);
      }
    }
    panel.instanceMatrix.needsUpdate=true;
  }
  // Seat backs, hinged trays, aisle piping and overhead luggage bins.
  const bins=batch(36);
  for(let i=0;i<36;i++)bins.setColorAt(i,new T.Color(i%2?0x647583:0xe1e1d7));
  const rowTags=paper(1024,64);
  rowTags.fillStyle='#153245';rowTags.fillRect(0,0,1024,64);
  rowTags.font='bold 26px monospace';rowTags.fillStyle='#ffeab2';
  for(let i=0;i<8;i++)rowTags.fillText(String(12-i).padStart(2,'0')+'  A B',i*128+9,42);
  for(const side of [-1,1]){
    picture(rowTags,1.6,4.99,jetZ+side*.995,10.24,.125,side===1?pi:0);
    for(let x=-11;x<8;x+=1.28){
      if(x>-8.5&&x< -4.1)continue;
      const z=jetZ+side*1.3;
      box(x-.48,3.64,z,.065,.51,.74,0x879997);
      box(x-.519,3.66,z,.028,.33,.51,navy);
      box(x-.54,3.67,z,.02,.25,.44,0x30586a);
      box(x-.56,3.7,z,.012,.013,.24,gold,0,0,0,false);
      box(x-.51,3.38,z,.043,.069,.64,cream);
      box(x-.05,3.37,z-side*.51,.64,.064,.099,0x78838a);
      box(x-.12,3.249,z,.094,.033,.8,0x364754);
      box(x-.14,3.265,z,.121,.042,.128,steel);
    }
    for(let i=0;i<9;i++){
      const x=-3.52+1.32*i;
      box(x,5.47,jetZ+side*1.021,1.314,.58,.071,0x384c56);
      box(x,5.47,jetZ+side*.976,1.12,.37,.133,i%3?0x95563c:teal);
    }
    for(let i=0;i<17;i++)box(-8+i*1.1,2.73,jetZ+side*.672,.38,.011,.027,0xf8d398,0,0,0,false);
  }
  function overhead(t){
    for(let i=0;i<18;i++){
      const side=i<9?-1:1,x=-3.52+1.32*(i%9);
      const a=side*(i%3===1?1.12*clamp((t-(i%9)*.086)*3.4)+.1*Math.sin(t*7)*Math.exp(-t*.55):0);
      for(let j=0;j<2;j++){
        const len=j?.466:.27;
        put(bins,i*2+j,x,5.75-len*Math.cos(a),jetZ+side*(j?.824:.868)-len*Math.sin(a),j?.272:1.286,j?.041:.544,j?.046:.062,a);
      }
    }
    bins.instanceMatrix.needsUpdate=true;
  }
  const screens=paper(512,256);
  screens.fillStyle='#062130';screens.fillRect(0,0,512,256);
  screens.strokeStyle='#398684';screens.lineWidth=2;
  for(let n=0;n<4;n++){screens.beginPath();screens.arc(256,215,52+n*48,pi,2*pi);screens.stroke();}
  screens.strokeStyle='#ffc254';screens.lineWidth=5;
  screens.beginPath();screens.moveTo(256,213);screens.lineTo(258,128);screens.lineTo(364,67);screens.stroke();
  screens.fillStyle='#9bffe7';screens.font='bold 25px monospace';screens.fillText('ZRH   TED141    PMI',24,33);
  screens.fillText('NAV   058°         06:58',23,242);
  for(const side of [-1,1])picture(screens,12.211,3.733,jetZ+side*1.22,.911,.45,-pi/2);
  // Two forward windows share the same runway vanishing point.
  const glass=paper(768,212),sky=glass.createLinearGradient(0,0,0,212);
  sky.addColorStop(0,'#345977');sky.addColorStop(.44,'#f4a369');sky.addColorStop(.5,'#ffe699');
  sky.addColorStop(.51,'#4a565f');sky.addColorStop(1,'#192835');
  const windows=[-1,1].map(side=>picture(glass,12.68,4.411,jetZ+side*1.22,1.24,.858,-pi/2));
  for(let i=0;i<2;i++){
    const map=windows[i].material.map;map.repeat.x=.5;map.offset.x=i*.5;
  }
  function runway(t){
    glass.fillStyle=sky;glass.fillRect(0,0,768,212);
    glass.fillStyle='#27343b';
    for(let i=0;i<46;i++)glass.fillRect(i*17,103-16*Math.sin(i*47)**2,18,21);
    glass.fillStyle='#43505b';glass.beginPath();glass.moveTo(374,108);glass.lineTo(394,108);
    glass.lineTo(770,212);glass.lineTo(-2,212);glass.fill();
    for(let i=0;i<14;i++){
      const k=((i+t)%14/14)**2;
      for(const d of [-1,1]){
        glass.fillStyle=i%3?'#e1faff':'#f8b345';
        glass.fillRect(384+d*(22+408*k),110+102*k,2+10*k,1+6*k);
      }
      glass.fillStyle='#f9e7c1';glass.fillRect(382-12*k,110+103*k,4+24*k,1+8*k);
    }
    for(const m of windows)m.material.map.needsUpdate=true;
  }
  const beacon=new T.Mesh(new T.RingGeometry(.49,.53,40),new T.MeshBasicMaterial({
    color:0xffdb83,transparent:true,opacity:.67,depthWrite:false,side:T.DoubleSide
  }));
  beacon.rotation.x=-pi/2;scene.add(beacon);
  let lastAge=-1,lastBin=-1,lastSky=-1;
  return (time,stage,story,q,mode,task,action)=>{
    const active=mode==='play';
    for(const m of press)m.visible=stage<=2;
    const rolling=story.lastCall?Math.max(0,time-story.lastCall):0;
    const frame=calm?0:Math.floor(rolling*(q?16:8));
    for(const m of windows)m.visible=stage>=6;
    if(stage>=6&&lastSky!==frame){
      lastSky=frame;runway(calm?0:rolling*(1.6+Math.min(3,rolling*.45)));
    }
    beacon.visible=active&&!!task&&task[3]>0&&stage!==2&&stage!==3&&stage!==6;
    if(beacon.visible){
      beacon.position.set(task[1],stage>=4?2.775:.052,task[2]);
      beacon.scale.setScalar(.96+action*.5+(calm?0:.064*Math.sin(time*4)));
      beacon.material.color.setHex(action?0x71efba:0xffdc8e);
    }
    const age=stage>=2?clamp((time-story.alarm-1.45)/4.4)*4.4:0;
    bags.visible=panel.visible=active&&stage<=3;
    if(bags.visible&&lastAge!==age){
      lastAge=age;luggage(calm&&age?3:age);signFall(calm&&age?2:age-2.87);
    }
    bins.visible=active&&stage>=5;
    const t=story.turbulence?Math.max(0,Math.min(7,time-story.turbulence)):0;
    if(bins.visible&&lastBin!==t){lastBin=t;overhead(calm&&t?7:t);}
  };
};
