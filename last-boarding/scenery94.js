'use strict';
// Stationary damage belongs to the level. Moving accents use fixed-size pools,
// rebuilt only on a quality or scene change. The scene owns no timers or audio.
window.boardingScenery=function({T,scene,camera,calm,floorAt}){
  const pi=Math.PI,half=pi/2,turn=pi*2,sin=Math.sin,cos=Math.cos;
  const clamp=n=>Math.min(1,Math.max(0,n));
  let seed=29341;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const unit=new T.PlaneGeometry(1,1),dummy=new T.Object3D(),tint=new T.Color();
  const level=floorAt(-12),base=window.boardingOperation?.base||{tower:-300,hall:-600,apron:-900};
  function artwork(draw){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    draw(canvas.getContext('2d'));
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    return map;
  }
  function batch(geo,mat,n){
    const mesh=new T.InstancedMesh(geo,mat,n);
    mesh.count=0;mesh.frustumCulled=false;mesh.visible=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
    return mesh;
  }
  function place(mesh,index,x,y,z,w,h,d,rx,ry,rz){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
    dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
    mesh.setMatrixAt(index,dummy.matrix);
  }
  function show(mesh,n){
    mesh.count=n;mesh.visible=n>0;
    if(n)mesh.instanceMatrix.needsUpdate=true;
  }
  // Glass stars and failed LCD scan lines are independent of the live flight
  // information. Reset removes the overlays without touching the source canvases.
  function fracture(screen){
    return artwork(ctx=>{
      if(screen){
        ctx.fillStyle='#070f18da';ctx.fillRect(0,0,256,256);
        for(let i=0;i<55;i++){
          const x=rand()*256,y=rand()*256;
          ctx.fillStyle=['#b2e3d273','#53a3d371','#893752ae','#0f213e9e'][i%4];
          ctx.fillRect(x,y,1+rand()*3,256-y);
          if(i%3===0)ctx.fillRect(x-20,y,50*rand(),1+rand()*3);
        }
        ctx.fillStyle='#0a1017ea';ctx.fillRect(0,94,92,162);ctx.fillRect(138,0,100,84);
        ctx.fillStyle='#55bfae9e';ctx.fillRect(5,40,157,2);
      }
      ctx.translate(128,128);ctx.lineJoin='round';
      for(let i=0;i<17;i++){
        const a=i*turn/17+rand()*.16;
        ctx.save();ctx.rotate(a);
        const len=42+rand()*79;
        ctx.beginPath();ctx.moveTo(0,0);
        for(let n=1;n<=6;n++)ctx.lineTo(len*n/6,(rand()-.5)*12);
        ctx.strokeStyle='#0a1927b9';ctx.lineWidth=2.6;ctx.stroke();
        ctx.strokeStyle='#e0f8ffef';ctx.lineWidth=1.2;ctx.stroke();
        ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(18,5);ctx.lineTo(48+rand()*32,17);ctx.closePath();
        ctx.fillStyle=i%3===0?'#e4f7ff8e':'#7894a639';ctx.fill();
        ctx.beginPath();ctx.moveTo(35,0);ctx.lineTo(47,10);ctx.lineTo(76,16);ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle='#1d3045c2';ctx.beginPath();
      for(let i=0;i<16;i++){const r=6+rand()*15;ctx.lineTo(cos(i*turn/16)*r,sin(i*turn/16)*r);}
      ctx.fill();
    });
  }
  const faces=['glass','screen'].map((kind,i)=>{
    const mat=new T.MeshBasicMaterial({map:fracture(i),transparent:true,depthWrite:false,side:T.DoubleSide});
    const group=batch(unit,mat,18);group.renderOrder=4;
    return {kind,group,cursor:0};
  });
  const panels=[];
  function panel(type,x,y,z,w,h,angle=0,sector=''){
    panels.push({type,x,y,z,w,h,angle,sector,nx:sin(angle),nz:cos(angle),broken:false});
  }
  // Match the physical faces of the original desks, departure boards and tower.
  for(let i=0;i<4;i++){
    const x=-11+i*2.43;
    panel(1,x-.36,1.4,9.249,.66,.4);
    panel(1,x,3.02,9.31,2.28,.76);
  }
  panel(1,7,2.65,4.763,5.6,3);
  panel(1,-11.65,5.41,-18.53,5.9,2.54);
  panel(1,2.65,5.85,-8.785,3.7,.68);
  panel(1,-9.5,2.97,15.62,5.5,.81);
  for(const x of [-10.7,20.4])panel(0,x,level+1.27,-17.69,5.56,2.47);
  for(const x of [-15,-13,-11,-9,-3,-1,1,3,5,7,9,11,13,15])panel(0,x,5.7,-18.965,1.89,5.78);
  for(const s of [-1,1]){
    const bays=s>0?[5.5,8.5,11.5,14.5,17.5]:[5,8,11,14,17];
    for(const z of bays)panel(0,15.966*s,4.36,z,2.83,8.52,-s*half);
    panel(0,-6+1.6*s,4.25,-23.6,8.96,2.87,-s*half);
    panel(1,12.197,3.733,-30.1+s*1.22,.91,.45,-half);
    panel(0,12.668,4.411,-30.1+s*1.22,1.24,.86,-half);
  }
  for(let i=-3;i<=3;i++)panel(1,i,level+1.03,base.tower-2.518,.8,.33,0,'tower');
  for(const x of [-2.65,0,2.65])panel(0,x,level+2.03,base.tower-3.81,2.54,2.56,0,'tower');
  panel(1,0,level+4.59,base.hall-13.45,8.1,.93,0,'hall');
  const chips=batch(new T.TetrahedronGeometry(1),new T.MeshBasicMaterial({color:0xc5e1ea}),26);
  const bits=Array.from({length:26},()=>({x:rand()-.5,y:rand(),z:rand()-.5,spin:rand()*23,size:.014+rand()*.042}));
  const scar=new T.Vector3(),burst=new T.Vector3();
  let active='',stage=-1,clock=0,tier=1,lastBurst=-10,origin='',lastDamage=-10;
  let distance=0;
  const normal=new T.Vector3();
  function impact(ray,maxDistance=Infinity,fx){
    if(stage<2||stage>7)return null;
    let chosen,dist=Infinity;
    const o=ray.origin,d=ray.direction;
    for(const p of panels){
      if(p.sector!==active||p.broken||p.z===-23.6&&stage>=6)continue;
      const denom=d.x*p.nx+d.z*p.nz;
      if(Math.abs(denom)<.055||p.type&&denom>0)continue;
      const t=((p.x-o.x)*p.nx+(p.z-o.z)*p.nz)/denom;
      if(t<.06||t>=dist||t>maxDistance+.025)continue;
      // The lower facade has separate breakable panes in fixtures.js.
      // Its old decorative crack layer must not float in a cleared opening.
      if(Math.abs(p.x)===15.966&&o.y+d.y*t>1&&o.y+d.y*t<4.5)continue;
      if(Math.abs((o.x+d.x*t-p.x)*p.nz-(o.z+d.z*t-p.z)*p.nx)>p.w*.5||Math.abs(o.y+d.y*t-p.y)>p.h*.5)continue;
      chosen=p;dist=t;
    }
    if(!chosen)return null;
    const p=chosen,entry=faces[p.type],mesh=entry.group,index=entry.cursor;
    distance=dist;ray.at(dist,scar);
    const front=ray.direction.x*p.nx+ray.direction.z*p.nz<0?1:-1;
    normal.set(front*p.nx,0,front*p.nz);
    if(!p.type&&clock-lastDamage<.108&&burst.distanceToSquared(scar)<.12)return null;
    lastDamage=clock;burst.copy(scar);origin=active;
    if(p.type){p.broken=true;scar.set(p.x,p.y,p.z);}
    else{
      const side=(scar.x-p.x)*p.nz-(scar.z-p.z)*p.nx;
      const span=Math.min(p.w,p.h,1.04)*.5;
      const off=Math.max(-p.w/2+span,Math.min(p.w/2-span,side));
      scar.x=p.x+off*p.nz;scar.z=p.z-off*p.nx;
      scar.y=Math.max(p.y-p.h/2+span,Math.min(p.y+p.h/2-span,scar.y));
    }
    // Broken screens communicate persistent damage. Optional surface
    // scratches on intact panes follow the bullet-mark setting.
    if(!p.type&&fx?.marks===false)return entry.kind;
    const size=Math.min(p.w,p.h,1.04);
    place(mesh,index,scar.x+front*p.nx*.014,scar.y,scar.z+front*p.nz*.014,
      p.type?p.w:size,p.type?p.h:size,1,0,p.angle,p.type?0:rand()*turn);
    entry.cursor=(index+1)%18;show(mesh,Math.min(18,mesh.count+1));
    if(!calm&&tier>0&&fx?.particles!==false&&!fx?.softFlash)lastBurst=clock;
    return entry.kind;
  }
  function fragments(t){
    const age=t-lastBurst;
    if(age<0||age>=.72||origin!==active||tier===0){chips.visible=false;return;}
    const count=tier>1?26:12;
    for(let i=0;i<count;i++){
      const b=bits[i],s=b.size*(1-age/.72),k=age*b.spin;
      place(chips,i,burst.x+b.x*age*3,burst.y+(b.y*2.5-5.5*age)*age,burst.z+b.z*age*2,s,s*.47,s*.19,k,k*.8,k*1.6);
    }
    show(chips,count);
  }
  // Fine dust thrown up with each visible fracture. Reuse a single vertex buffer
  // and move the whole swirl; tier zero and reduced motion never draw the cloud.
  const flecks=new T.BufferGeometry(),cloud=[];
  for(let i=0;i<108;i++)cloud.push(rand()-.5,rand()*.87-.26,rand()-.5);
  flecks.setAttribute('position',new T.Float32BufferAttribute(cloud,3));
  const dust=new T.Points(flecks,new T.PointsMaterial({size:.023,color:0xffe4c9,transparent:true,depthWrite:false}));
  scene.add(dust);dust.visible=false;
  function liftDust(t){
    const k=(t-lastBurst)/1.36;
    dust.visible=tier>0&&origin===active&&k>=0&&k<1;
    if(!dust.visible)return;
    flecks.setDrawRange(0,tier>1?108:45);
    dust.material.opacity=.84*(1-k)*(1-k);
    dust.position.copy(burst);dust.position.y+=k*.52;
    dust.rotation.y=k*1.6;dust.scale.setScalar(.19+Math.sqrt(k)*2.67);
  }
  // Paper and vapour follow the same changes of air pressure, with an independent
  // per-sheet phase. Both are one instanced draw apiece, including on touch devices.
  const ticket=artwork(c=>{
    c.fillStyle='#eae6d3';c.fillRect(0,0,256,256);c.fillStyle='#15636a';c.fillRect(0,0,256,43);
    c.fillStyle='#fff';c.font='bold 29px sans-serif';c.fillText('TED AIRWAYS',13,31);
    c.fillStyle='#314c50';c.font='bold 46px monospace';c.fillText('B7',166,103);
    for(let i=0;i<6;i++)c.fillRect(14,64+i*14,82+rand()*50,5);
    for(let i=0;i<45;i++)c.fillRect(12+i*5,183,1+rand()*3,48);
  });
  const sheets=batch(unit,new T.MeshLambertMaterial({map:ticket,side:T.DoubleSide}),30);
  const mist=artwork(c=>{
    for(let i=0;i<66;i++){
      const a=i*2.4,r=rand()*69,x=128+cos(a)*r,y=128+sin(a)*r;
      const grad=c.createRadialGradient(x,y,0,x,y,24+rand()*31);
      grad.addColorStop(0,'#f9fbff4a');grad.addColorStop(1,'#ebf4ff00');
      c.fillStyle=grad;c.fillRect(x-56,y-56,112,112);
    }
  });
  const plumes=batch(unit,new T.MeshBasicMaterial({map:mist,color:0x777d82,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.28}),24);
  const air=Array.from({length:30},()=>({u:rand(),v:rand(),w:rand(),rot:rand()*turn}));
  function breeze(t,s){
    const apron=active==='apron',hall=active==='hall',cabin=stage>=6;
    const wake=cabin?s.turbulence:hall?s.jamAt:apron?s.entered:s.alarm;
    const age=t-(wake||0),gust=wake&&age>=0?clamp(1-age/6):0;
    const visible=!calm&&tier>0&&stage>=2&&active!=='tower';
    if(!visible){sheets.visible=plumes.visible=false;return;}
    const current=apron?.95:cabin?.13+gust*.95:hall?.47:.28+gust*.58;
    const count=(tier>1?24:12)*(cabin?.5:1);
    const sectorY=active||cabin||stage>=3?level:0;
    for(let i=0;i<count;i++){
      const a=air[i],phase=a.rot,d=(t*(.09+a.v*.075)+a.u)%1;
      const hop=Math.pow(sin(pi*d),2),b=t*3.1+phase,curve=sin(b)*hop;
      const x=cabin?-8+19*d:hall?(i%2?5.4:-5.4)+curve:apron?-12+24*d:-12+25*d;
      const z=cabin?-30.1+curve*.62:hall?base.hall-14+a.w*20:apron?base.apron-17+a.w*24:
        stage<3?5.8+a.w*11+curve:-17+a.w*10+curve;
      const y=sectorY+.06+hop*(.16+current*(.48+1.72*a.v)+curve*.13);
      place(sheets,i,x,y,z,.147,.239,1,-half+hop*(b%turn)*2,phase+.64*curve,.61*sin(b*.75));
    }
    show(sheets,count);
    const smokeAt=apron||hall||cabin&&s.turbulence||stage===2||!cabin&&s.gate||(origin===active&&t-lastDamage<3);
    if(!smokeAt){plumes.visible=false;return;}
    const nearDamage=origin===active&&t-lastDamage<3;
    const n=tier>1?24:12;
    plumes.material.opacity=nearDamage?.22:cabin?.16:apron?.35:.255;
    plumes.material.color.setHex(apron||hall?0x949aa0:0xacb4ba);
    for(let i=0;i<n;i++){
      const a=air[i],d=(t*.23+a.u)%1,bank=i%2;
      const local=nearDamage&&i%3===0;
      const sx=local?burst.x:apron?(bank?-9.8:6.2):hall?(bank?-1.72:2.7):cabin?(bank?4.7:9):stage===2?(bank?-12.2:10.5):bank?-8.43:-3.43;
      const sz=local?burst.z:apron?base.apron-(bank?5:16):hall?base.hall-(bank?9.5:14):cabin?-30.1+(bank?1.2:-1.2):stage===2?4.98:-18.7;
      const sy=local?burst.y:sectorY+(cabin?1.92:1.08);
      const lift=local?1:cabin?.85:apron?4:2.9;
      const size=(local?.96:cabin?1.35:apron?4.4:2.65)*(.35+.84*d)*sin(pi*d);
      const x=sx+(a.w-.5)*.61+sin(t*.8+a.rot)*.36+(apron?d*3:d*.47),z=sz+cos(t*.41+a.rot)*.42;
      place(plumes,i,x,sy+d*lift,z,size,size,1,0,Math.atan2(camera.position.x-x,camera.position.z-z),a.rot+t*.16);
    }
    show(plumes,n);
  }
  // A pair of autonomous polishers runs parallel to the window grid. Their
  // side brushes and indicators are drawn in the same batch as the chassis.
  const bot=batch(new T.BoxGeometry(),new T.MeshLambertMaterial(),46);
  function cleaner(t){
    if(active||stage<0||stage>4||tier===0){bot.visible=false;return;}
    const y=stage<3?0:level;
    let count=0;
    for(let i=0;i<2;i++){
      const a=calm?i*pi*.8:t*.37+i*2.18;
      const x=(stage<3?14.55:12.92)*(i?1:-1)+sin(a)*.48,z=(stage<3?12:-12.2)+cos(a)*(stage<3?5.4:3.72);
      const yaw=Math.atan2(.48*cos(a),-4.85*sin(a));
      function part(dx,dy,dz,w,h,d,color,spin=0){
        place(bot,count,x+dx*cos(yaw)+dz*sin(yaw),y+dy,z+dz*cos(yaw)-dx*sin(yaw),w,h,d,0,yaw+spin,0);
        bot.setColorAt(count++,tint.setHex(color));
      }
      part(0,.15,0,.65,.18,.76,0x253031);
      part(0,.297,-.02,.612,.18,.64,0xa9b8ae);
      part(0,.417,-.11,.44,.096,.31,0x146264);
      part(0,.386,.29,.53,.09,.063,0x252f33);
      part(0,.481,-.11,.122,.058,.12,0xf7b633);
      for(const side of [-1,1]){
        part(side*.169,.395,.327,.094,.034,.019,0x93f4e8);
        part(side*.31,.107,-.16,.082,.19,.25,0x202e32);
        for(let j=0;j<3;j++)part(side*.29,.035,.352,.306,.037,.065,0x66736e,j*pi/3+(calm?0:t*6.4*side));
      }
    }
    bot.instanceColor.needsUpdate=true;show(bot,count);
  }
  function tick(dt,time,index,s={},quality=1){
    active=s.sector||'';tier=quality;clock=time;stage=index;
    fragments(time);liftDust(time);breeze(time,s);cleaner(time);
    for(const f of faces)f.group.visible=stage>=2&&f.group.count>0;
  }
  function reset(){
    for(const item of faces){item.cursor=0;show(item.group,0);}
    for(const panel of panels)panel.broken=false;
    dust.visible=chips.visible=sheets.visible=plumes.visible=bot.visible=false;origin='';
    lastDamage=lastBurst=-10;
  }
  return {tick,impact,reset,normal,get distance(){return distance;}};
};
