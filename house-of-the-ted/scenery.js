'use strict';
// Mechanical set pieces live and die with their room. Times are simulation seconds.
House.scenery=function({T,hall,c,index,k,wet,ice,roof,mesh,group,shadow,block,bar,sign,pipe,glow,anim,mat,own,room,cfg}){
  const steel=0x52606a,dark=0x131922,red=0xff3824,gold=0xf8b032,white=0xe0debf,pi=Math.PI;
  const fx={heat:0,wake:0,wakeX:0,fall:0,motor:1,lift:0,evacuate:0};
  const sides=[-1,1];
  // A broken revolving beacon, a trail to the exit and somebody on the other side.
  if(!roof){
    sign(room.clue,0,3.87,-8.04,4.51,.37,'#f8dfa4','#27171a');
    const watcher=group(hall,0,0,-9.5);
    mesh(watcher,'ball',dark,0,1.21,0,.72,1.39,.39);
    mesh(watcher,'ball',dark,0,2,0,.45,.55,.42);
    for(const s of sides)mesh(watcher,'ball',red,.083*s,2.07,.19,.067,.045,.05,true);
    anim.push(t=>{watcher.position.x=Math.sin(t*.83+index)*5.7;watcher.visible=fx.leaving!==true;});
    const siren=glow(2.29,3.56,-7.97,3,2,red);
    anim.push(t=>siren.material.opacity=.13+.65*Math.pow(Math.max(0,Math.sin(6*t)),5));
    for(let i=0;i<19;i++){
      const x=.86+Math.cos(i*.28+c)*.67+Math.sin(i*7)*.32,z=4.3-i*.56;
      block(x,.025,z,.15+(i%4)*.065,.012,.31+.24*Math.sin(i*7),i%3?0x731622:0x42141e,'rock',0,i*.66);
      if(i%3===0)block(x-.16,.024,z,.11,.01,.85,0x6d1e22,'box',0,.18);
    }
    for(const s of sides){
      const cable=group(hall,3.12*s,5.04,-2.25);
      mesh(cable,'tube',dark,0,-.61,0,.05,1.24,.05);
      mesh(cable,'box',steel,0,-1.24,0,1.09,.21,.4).rotation.z=s*.39;
      const spark=mesh(cable,'ball',0xd8ffff,0,-1.31,.22,.19,.11,.1,true);
      anim.push(t=>{cable.rotation.z=.19*Math.sin(t*1.9+s);spark.visible=Math.sin(t*14+s)>.7;});
    }
  }
  if(k==='diner'){
    sign('STEMPELUHR   /   WEST',-4.9,2.78,-3.31,3.16,.64,'#e5fcdb','#135151',.34);
    block(-4.1,.62,-1.4,.69,1.18,5.32,0x693e2c);
    block(-4.1,1.23,-1.4,.93,.12,5.48,white);
    for(let j=0;j<7;j++)block(-4.16,1.45,-2.96+j*.24,.43,.36,.16,[0x4c754f,0x8c3832,white][j%3]);
    block(-4.43,2.81,1.35,2.11,2.06,.24,0x594337);
    for(let i=0;i<15;i++)block(-5.16+(i%5)*.36,2.21+Math.floor(i/5)*.56,1.49,.29,.47,.05,i===9?red:white);
  }
  if(['belt','mill','roller','press'].includes(k)){
    for(const s of sides)for(let j=0;j<4;j++){
      const hook=group(hall,s*3.57,4.92,-6+j*3.72);
      mesh(hook,'tube',steel,0,-.73,0,.05,1.42,.05);
      mesh(hook,'ring',steel,0,-1.5,0,.41,.48,.31);
      if(j%2===0){
        mesh(hook,'ball',0x8a3034,0,-2.24,0,.83,1.42,.72);
        for(let i=0;i<4;i++)mesh(hook,'box',white,0,-1.93-i*.16,.32,.5,.07,.062).rotation.z=i*.09;
      }
      anim.push(t=>hook.rotation.z=.17*Math.sin(1.56*t+j));
    }
  }
  if(k==='mill'){
    block(0,.038,-2.4,5.81,.051,11.8,dark);
    for(const s of sides)block(s*2.91,.16,-2.4,.17,.29,11.9,gold);
    let belt=0;anim.push((t,dt)=>belt=(belt+dt*fx.motor*2.82)%1);
    for(let j=0;j<12;j++){
      const slat=mesh(hall,'box',steel,0,.085,-8+j,5.57,.06,.86);
      anim.push(()=>slat.position.z=-8+j+belt);
    }
    for(const side of sides){
      const ram=group(hall,side*2.3,4,-4.32);
      mesh(ram,'tube',steel,0,1,0,.37,3,.37);
      mesh(ram,'box',gold,0,0,0,1.27,.81,1.44);
      for(let j=-2;j<=2;j++)mesh(ram,'cone',steel,j*.23,-.56,.13,.25,.61,.25).rotation.x=pi;
      anim.push(t=>ram.position.y=4.6-fx.motor*3.34*Math.max(0,Math.sin(t*2.28+side*1.57)));
    }
  }
  if(k==='frost'){
    for(let j=-3;j<=3;j++){
      const sheet=group(hall,j*.91,0,-1.24);
      mesh(sheet,'rock',0x92dcff,0,.018,0,1.62,.22,7.52);
      for(let i=0;i<3;i++)mesh(sheet,'cone',0xbceaff,.24*Math.sin(i*5),0,-2+i*1.9,.53,1.13,.58);
      anim.push(t=>{sheet.scale.y=.04+(1-fx.heat)*(.67+.28*Math.cos(3*t+j));sheet.visible=fx.heat<.97;});
    }
    for(const s of sides){
      const steam=glow(s*1.88,.63,-2.18,5,4,0xff6425,0);
      anim.push(()=>steam.material.opacity=.72*fx.heat);
    }
  }
  if(k==='basin')for(let i=0;i<4;i++){
    const wave=mesh(hall,'ring',0x9fffe1,0,.085,0,1,1,.12,true);
    wave.rotation.x=-pi/2;
    anim.push(t=>{
      const r=.36+3.89*((t*.91+i*.25)%1);
      wave.visible=fx.wake>0;wave.scale.set(r,r*.71,.18);
      wave.position.set(fx.wakeX,.063+.035*Math.sin(t*9+i),-5.53+fx.wake*5.3);
    });
  }
  // The lift floor and handrails descend with the camera. Floor numbers pass the cage.
  if(index===0&&[1,4,5].includes(c)||roof){
    const cage=group(hall,0,0,10.1);fx.cage=cage;
    mesh(cage,'box',steel,0,0,0,4.06,.14,2.64);
    for(const s of sides){
      mesh(cage,'box',gold,s*1.83,1.22,-.94,.13,2.54,.13);
      mesh(cage,'box',gold,s*1.82,1.16,0,.09,.1,2.62);
      for(let j=0;j<4;j++)mesh(cage,'box',steel,s*1.82,.57,-1+j*.69,.09,1.17,.11);
      for(let j=0;j<5;j++)bar(s*2.01,.79+j*.94,8.82,.19,.078,.17,j===0?0x84ffc9:gold);
    }
    anim.push(()=>{cage.position.y=fx.lift;cage.visible=fx.lift>.01;});
  }
  if(k==='heart'||roof||k==='ruin'){
    for(let j=0;j<19;j++){
      const s=j%2?1:-1;
      const beam=group(hall,s*(2.9+.49*Math.sin(j*4)),5,-7+(j*3.13)%14);
      mesh(beam,'box',j%3?steel:0x7c382c,0,0,0,.36,.51,2.64);
      const flare=mesh(beam,'box',0xff5718,0,-.22,0,.29,.13,2.49,true);
      anim.push(t=>{
        const f=Math.min(1,Math.max(0,(fx.fall-j/26)*4));
        beam.position.y=5.33-5*f*f;beam.rotation.set(j*.24+f*2,f*1.78,s*(.18+f*2.41));
        flare.visible=f>0&&Math.sin(t*9+j)>.1;
      });
    }
  }
  if(roof){
    const sky=glow(2.8,7,-23,25,13,0xd64638,.67);
    mesh(hall,'ball',0xffce79,3.3,7.14,-23,4.42,4.42,4.42,true);
    for(let i=0;i<21;i++){
      const x=(i-10)*2.45,y=-3.5+Math.sin(i*4.1)*3;
      block(x,y,-18-i%4,2.38,10,3.2,0x17212d);
      for(let j=0;j<9;j++)bar(x-.67+j%3*.64,y+4-j*.48,-16.36-i%4,.39,.15,.11,j%2?0xff9146:0x507091);
    }
    for(const s of sides)for(let j=0;j<9;j++){
      const z=-7.2+j*2.14;
      bar(s*3.04,.04,z,.17,.074,1.57,white);bar(s*3.59,.19,z,.24,.26,.24,red);
      if(j%3===0)glow(s*3.59,.41,z,2.3,2.3,red);
    }
    block(0,.03,-5.35,5.2,5.2,.13,white,'ring',pi/2);
    for(const s of sides)block(.71*s,.05,-5.35,.37,.06,2.5,white);
    block(0,.05,-5.35,1.5,.06,.36,white);
    const chopper=group(hall,0,2,-6.8);
    const carrier=group(hall,-2.19,0,-3.81);
    mesh(carrier,'tube',0x952c1f,0,.43,0,.61,.81,.61);
    for(const s of sides)mesh(carrier,'ball',red,s*.12,.61,.28,.091,.078,.09,true);
    const cure=[];
    for(let i=0;i<28;i++)cure.push(mesh(hall,'box',0x78ffe2,Math.sin(i*2.1)*3,4,-i%6,.023,.33,.028,true));
    anim.push(t=>{
      carrier.visible=fx.ending===0||fx.ending===1;
      carrier.position.x=fx.ending===0?-2.15+fx.evacuate*1.25:1.92;
      carrier.position.y=fx.ending===0?Math.abs(Math.sin(t*6))*.55:Math.sin(t*13)*.046;
      cure.forEach((m,i)=>{m.visible=fx.ending===2;m.position.y=5-((i*.36+t*4)%5);});
    });
    mesh(chopper,'ball',0x958249,0,0,0,2.26,1.89,3.8);
    mesh(chopper,'ball',0x153c48,0,.15,.51,2.14,1.48,2.94);
    mesh(chopper,'box',0xab873a,0,.22,-2.8,.47,.45,3.81);
    mesh(chopper,'box',red,0,.61,-4.54,.18,1.4,.59);
    mesh(chopper,'tube',steel,0,1.09,0,.16,.51,.16);
    for(const s of sides){
      mesh(chopper,'tube',dark,s*.91,-1.27,0,.14,3.62,.14).rotation.x=pi/2;
      mesh(chopper,'box',steel,s*.88,-.83,0,.11,.91,.11);
      mesh(chopper,'ball',s>0?red:0x66ffae,s*1.09,.02,0,.21,.21,.21,true);
    }
    const rotor=group(chopper,0,1.34,0);
    for(let j=0;j<3;j++)mesh(rotor,'box',dark,0,0,0,8.1,.046,.15).rotation.y=j*pi/3;
    anim.push(t=>{
      sky.material.opacity=.57+.16*Math.sin(t*3);rotor.rotation.y=t*24;
      chopper.rotation.y=-.83+.09*Math.sin(t);
      chopper.position.y=1.43+.19*Math.sin(t*2)+fx.evacuate*4;
    });
  }
  // Each entrance has a short physical cue. The director drives it with the actor's age.
  fx.appear=(kind,side)=>{
    const prop=group(hall,side*3.1,0,-4.91);
    const bits=[];
    if(kind==='vent'){
      prop.position.set(side*1.85,4.59,-4.91);
      mesh(prop,'box',dark,0,.18,0,1.71,.48,1.71);
      for(let j=-3;j<=3;j++)bits.push(mesh(prop,'box',steel,j*.21,-.11,0,.12,.11,1.57));
    }else if(kind==='rail'){
      for(const i of sides)mesh(prop,'box',gold,i*.82,.64,0,.085,1.31,.09);
      for(const y of [.56,1.23])mesh(prop,'box',gold,0,y,0,1.69,.069,.09);
    }else if(kind==='cover'){
      mesh(prop,'box',steel,0,1,0,1.43,2,1.18);
      for(let j=0;j<6;j++)mesh(prop,'box',dark,0,1.74-j*.21,.6,1.28,.087,.08);
      mesh(prop,'box',gold,0,.31,.61,1.23,.11,.08,true);
    }else if(kind==='window'||kind==='door'){
      for(const s of sides)mesh(prop,'box',steel,s*.87,1.29,0,.16,2.58,.21);
      mesh(prop,'box',steel,0,2.58,0,1.91,.19,.31);
      for(let j=0;j<8;j++)bits.push(mesh(prop,'box',kind==='window'?0x7fb9cd:j===3?gold:0x853527,0,.16+.31*j,0,1.59,.298,.076));
    }
    return f=>{
      if(f>=1){prop.removeFromParent();return;}
      const v=Math.max(0,(f-.14)/.86);
      bits.forEach((bit,i)=>{
        bit.rotation.x=v*(2+i);bit.rotation.z=v*(i-3)*.67;
        bit.position.y=(kind==='vent'?-.11:.16+.31*i)+Math.sin(v*pi)*.28-4.7*v*v;
        bit.position.z=v*(1.1+i%3);bit.scale.x=(kind==='vent'?.12:1.59)*(1-v);
      });
    };
  };
  return fx;
};
