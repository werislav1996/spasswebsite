'use strict';
// One airport timeline shared by the exterior, the concourse and the aircraft.
window.airportSequence=function({T,scene,box,sign,paper,shadow,jetZ,steel,navy,teal,gold,cream},calm){
  const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{const u=clamp(v);return u*u*(3-2*u);};
  const pi=Math.PI;
  // Rooftop infrastructure, tower and airfield markings are baked with the terminal.
  box(-25,7,-12,4.25,14,4.3,0x8c9696);
  for(let j=0;j<5;j++)box(-25,2+j*2.42,-12,4.31,.25,4.39,steel);
  box(-25,14.35,-12,7.6,.82,6.8,cream);
  box(-25,15.96,-12,6.95,2.4,6.27,0x194457);
  for(let i=-3;i<=3;i++)box(-25+i,15.96,-15.16,.09,2.42,.12,steel);
  box(-25,17.25,-12,7.65,.28,6.89,navy);
  box(-25,18.83,-12,.12,3.2,.12,steel);
  box(-25,20.45,-12,.19,.22,.19,0xff7049,0,0,0,false);
  for(let i=0;i<8;i++){
    const x=-12+i*5;
    box(x,9.24,-11,3.6,.42,4.5,steel);
    for(let j=0;j<5;j++)box(x,9.48,-12.6+.77*j,3.44,.045,.5,navy);
  }
  box(2,9.28,-18.74,23,1.32,.22,navy);
  sign('MARTIN CITY   /   INTERNATIONAL',2,9.3,-18.87,22.7,1.21,'#0e2a34','#fff0b2',pi);
  for(let i=-5;i<=5;i++){
    box(i*7,.037,-47,3.9,.012,.18,cream);
    box(i*7,.035,-57,6.73,.02,.08,gold);
  }
  const unit=new T.Object3D(),square=new T.PlaneGeometry(),cube=new T.BoxGeometry();
  function instances(geometry,material,n){
    const m=new T.InstancedMesh(geometry,material,n);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.visible=false;scene.add(m);return m;
  }
  function put(m,i,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    unit.position.set(x,y,z);unit.scale.set(w,h,d);unit.rotation.set(rx,ry,rz);
    unit.updateMatrix();m.setMatrixAt(i,unit.matrix);
  }
  const forms=paper(128,82);
  forms.fillStyle='#e8e1c9';forms.fillRect(0,0,128,82);
  forms.fillStyle='#167b83';forms.fillRect(0,0,128,13);forms.fillStyle='#293b42';forms.font='bold 17px monospace';forms.fillText('TED 141',7,37);
  for(let i=0;i<24;i++)forms.fillRect(6+i*4.5,47,1+i%3,26);
  const slips=instances(square,new T.MeshLambertMaterial({map:new T.CanvasTexture(forms.canvas),side:T.DoubleSide}),42);
  const strips=instances(cube,new T.MeshBasicMaterial({color:0x78ffd4}),26);
  const rollers=instances(cube,new T.MeshPhongMaterial({color:0x84919a,shininess:40}),36);
  const wagon=instances(cube,new T.MeshLambertMaterial(),15),paint=new T.Color();
  const wheels=instances(new T.CylinderGeometry(.5,.5,1,10),new T.MeshLambertMaterial({color:navy}),4);
  const luggageShadow=shadow(0,0,0,2.72,1.28);luggageShadow.visible=false;
  const vapor=paper(128,128),fog=vapor.createRadialGradient(64,64,0,64,64,64);
  fog.addColorStop(0,'rgba(221,224,214,.44)');fog.addColorStop(.5,'rgba(220,225,226,.24)');fog.addColorStop(1,'rgba(210,219,221,0)');
  vapor.fillStyle=fog;vapor.fillRect(0,0,128,128);
  const mist=instances(square,new T.MeshBasicMaterial({map:new T.CanvasTexture(vapor.canvas),transparent:true,depthWrite:false,side:T.DoubleSide}),14);
  const night=paper(256,128);
  night.fillStyle='#273945';night.fillRect(0,0,256,128);
  night.fillStyle='#debe86';night.fillRect(0,54,256,7);
  for(let i=0;i<16;i++){
    night.fillStyle=i%4===0?'#ffe3a2':'#91b5c4';
    night.fillRect(i*16,71+(i%3)*8,5,4);
  }
  const runway=new T.CanvasTexture(night.canvas);runway.wrapS=T.RepeatWrapping;runway.colorSpace=T.SRGBColorSpace;
  const cabin=instances(square,new T.MeshBasicMaterial({map:runway,side:T.DoubleSide}),46);
  let windows=0;
  for(let i=-12;i<=10;i++)for(let n=0;n<2;n++){
    if(n&&i>=-7&&i<=-5)continue;
    put(cabin,windows++,i,4.19,jetZ+(n?1:-1)*2.304,.275,.375,1,0,0);
  }
  cabin.count=windows;cabin.instanceMatrix.needsUpdate=true;
  // Soft, offset shadows follow actors. Skip the extra passes on the economy tier.
  const shade=paper(96,96),fade=shade.createRadialGradient(48,48,0,48,48,48);
  fade.addColorStop(0,'#0817279e');fade.addColorStop(.62,'#10233654');fade.addColorStop(1,'#0c192000');
  shade.fillStyle=fade;shade.fillRect(0,0,96,96);
  const silhouettes=instances(square,new T.MeshBasicMaterial({map:new T.CanvasTexture(shade.canvas),transparent:true,depthWrite:false}),20);
  function trolley(t){
    const k=smooth((t-1.3)/6.3),x=10.37-k*12.34,z=11.43+.32*Math.sin(k*pi);
    let n=0;
    function part(c,u,y,v,w,h,d){
      put(wagon,n,x+u,y,z+v,w,h,d);wagon.setColorAt(n++,paint.setHex(c));
    }
    part(steel,0,.24,0,1.83,.1,.79);
    for(const side of [-1,1]){
      part(steel,.81,.71,side*.36,.054,.96,.054);
      part(steel,0,.55,side*.36,1.74,.05,.047);
      for(const s of [-1,1])put(wheels,(side+1)+(s+1)/2,x+s*.67,.14,z+side*.31,.27,.11,.27,pi/2,0,0);
    }
    part(teal,.81,1.18,0,.073,.085,.83);
    for(let i=0;i<3;i++){
      const u=-.54+i*.52,h=.52+(i%2)*.3;
      part([0x994235,0xe2a832,0x287680][i],u,.29+h/2,0,.46,h,.57);
      part(navy,u,.3+h/2,0,.066,h+.014,.586);
      part(steel,u,.32+h,0,.16,.056,.117);
    }
    wagon.instanceColor.needsUpdate=wagon.instanceMatrix.needsUpdate=wheels.instanceMatrix.needsUpdate=true;
    luggageShadow.position.set(x,.038,z);
  }
  let last=-1,lastStage=-1;
  function update(time,stage,s,p,quality,general,foes,mode){
    const active=mode==='play',alarm=active&&stage>=2&&stage<=4;
    const age=calm?60:Math.max(0,time-s.alarm);
    const frame=Math.floor(time*(quality===0?12:24));
    if(frame===last&&stage===lastStage&&active)return;
    last=active?frame:-1;lastStage=stage;
    wagon.visible=wheels.visible=luggageShadow.visible=alarm&&stage===2;
    if(wagon.visible)trolley(age);
    slips.visible=alarm&&stage===2&&quality!==0;
    if(slips.visible){
      for(let i=0;i<slips.count;i++){
        const f=clamp((age-1.15-(i%7)*.19)/(3.5+(i%5)*.63)),a=i*4.27;
        const fall=1-f;
        put(slips,i,5.1-11*f+4.4*Math.cos(a)+fall*Math.sin(f*9+i),.042+fall*(2.6+1.54*Math.sin(a+3*f)),6.2+(i%11)*.54+1.19*f*Math.cos(a),.244,.15,1,-pi/2+fall*3.1*Math.cos(f*15+i),a,fall*4);
      }
      slips.instanceMatrix.needsUpdate=true;
    }
    strips.visible=alarm&&age>1&&stage===2;
    if(strips.visible){
      for(let i=0;i<26;i++){
        const k=calm?1:.53+.47*Math.sin(i*.55-age*5);
        put(strips,i,5.2-i*.74,.047,7.88,.36*k,.024,.094);
      }
      strips.instanceMatrix.needsUpdate=true;
    }
    rollers.visible=alarm&&stage>=3;
    if(rollers.visible){
      const closure=calm?1:smooth((time-(s.shutters??(time-3)))/2.2);
      for(let i=0;i<36;i++){
        const bay=Math.floor(i/12),row=i%12;
        const down=closure*(bay===1?.76:1);
        put(rollers,i,20.23,5.74-(row+.5)*.117*down,-7.23-bay*4.73,.112,.109*down+.001,4.32);
      }
      rollers.instanceMatrix.needsUpdate=true;
    }
    mist.visible=alarm&&age>1.3&&quality>0;
    if(mist.visible){
      for(let i=0;i<14;i++){
        const f=((calm?0:age*.16)+i*.397)%1;
        put(mist,i,(stage===2?-10:10)+Math.sin(i*5+f)*2.1,(stage===2?.1:2.8)+f*4,stage===2?6.03:-16.79,1+f*3.7,1.1+f*4,1,0,.28,i+f);
      }
      mist.instanceMatrix.needsUpdate=true;
      mist.material.opacity=.28*smooth((age-1.3)*.75);
    }
    cabin.visible=active&&stage>=6&&quality>0;
    if(cabin.visible&&!calm)runway.offset.x=time*.19+(s.lastCall?Math.pow(Math.min(9,time-s.lastCall),2)*.103:0);
    silhouettes.visible=active&&quality>0&&stage<6;
    if(silhouettes.visible){
      let n=0;
      const angle=.7+.19*Math.sin(calm?0:time*.23);
      const add=(point,y)=>put(silhouettes,n++,point.x+.39,y+.045,point.z+.39,1.16,2.24,1,-pi/2,0,angle);
      if(general.visible)add(general.position,general.position.y);
      for(const f of foes)if(f.mesh.visible&&f.hp>0)add(f.mesh.position,f.mesh.position.y-1.02);
      silhouettes.count=n;silhouettes.instanceMatrix.needsUpdate=true;
    }
  }
  return update;
};
