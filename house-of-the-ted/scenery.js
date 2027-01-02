'use strict';
// Mechanical set pieces live and die with their room. Times are simulation seconds.
House.scenery=function({T,hall,c,index,k,wet,ice,roof,mesh,group,shadow,block,bar,sign,pipe,glow,anim,mat,own,room,cfg,surface}){
  const steel=0x52606a,dark=0x131922,red=0xff3824,gold=0xf8b032,white=0xe0debf,pi=Math.PI;
  const fx={barriers:[],crossing:0,heat:0,wake:0,wakeX:0,fall:0,motor:1,lift:0,evacuate:0};
  const sides=[-1,1];
  // A broken revolving beacon, a trail to the exit and somebody on the other side.
  if(!roof){
    if(k==='cargo')sign(room.clue,-.79,3.56,-2.53,3.59,.25,'#f8dfa4','#27171a');
    else sign(room.clue,0,3.87,-8.04,4.51,.37,'#f8dfa4','#27171a');
    const watcher=group(hall,0,0,-9.5);
    mesh(watcher,'ball',dark,0,1.21,0,.72,1.39,.39);
    mesh(watcher,'ball',dark,0,2,0,.45,.55,.42);
    for(const s of sides){
      mesh(watcher,'tube',dark,.186*s,.471,0,.178,.961,.185).rotation.z=s*.116;
      mesh(watcher,'tube',dark,.413*s,1.334,.119,.166,.81,.182).rotation.z=s*.241;
    }
    anim.push((t,dt)=>{
      if(!fx.leaving)watcher.position.x=Math.sin(t*.83+index)*5.7;
      else{
        // Duck behind the nearest jamb before the inner seal opens.
        const offset=watcher.position.x-fx.exit.position.x;
        if(Math.abs(offset)<2.13)watcher.position.x+=Math.sign(offset||1)*Math.min(2.13-Math.abs(offset),dt*4.5);
      }
    });
    const siren=glow(2.29,3.56,-7.97,3,2,red);
    anim.push(t=>siren.material.opacity=.13+.65*Math.pow(Math.max(0,Math.sin(6*t)),5));
    if(!wet){
      // One transparent stain per room. A fixed seed keeps the trail in place
      // across retries without consuming the game's random numbers.
      const sheet=document.createElement('canvas');sheet.width=384;sheet.height=1024;
      const ink=sheet.getContext('2d');let seed=147+c*53+index*191;
      const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      for(let step=0;step<15;step++){
        const x=186+82*Math.sin(step*.34+c)+random()*47,y=24+step*69;
        ink.save();ink.translate(x,y);ink.rotate(random()*.51-.31);
        for(let j=0;j<75;j++){
          const drop=j>42,dx=(random()-.5)*(drop?132:27),dy=(random()-.5)*(drop?89:27);
          const r=drop?.53+random()*1.92:1.1+random()*6;
          ink.fillStyle='rgba(71,11,10,'+(.16+random()*.59)+')';
          ink.beginPath();ink.ellipse(dx,dy,r,r*(drop?1.3:1.82),0,0,2*pi);ink.fill();
          if(!drop&&j%4===0)ink.fillRect(dx,dy,random()*2,random()*69);
        }
        ink.restore();
      }
      const stain=own(new T.CanvasTexture(sheet));stain.colorSpace=T.SRGBColorSpace;
      const film=own(new T.MeshBasicMaterial({map:stain,transparent:true,opacity:.84,depthWrite:false}));
      mesh(hall,'plane',film,(index%2?-1:1)*.61,.015,.16,3.31,8.76,1).rotation.x=-pi/2;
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
  if(k==='pump'&&!room.low){
    // Foam is transparent so it can never stop a shot aimed at the emerging jaw.
    for(let i=0;i<3;i++){
      const foam=own(new T.MeshBasicMaterial({color:0xa0ffe4,transparent:true,depthWrite:false}));
      const ring=mesh(hall,'ring',foam,0,.05,0,1,1,.14);
      ring.rotation.x=-pi/2;ring.visible=false;
      anim.push(t=>{
        ring.visible=fx.wake>0;
        if(!ring.visible)return;
        const f=(t*1.48+i/3)%1;
        foam.opacity=Math.sqrt(fx.wake)*(1-f);
        ring.scale.set(.49+2.68*f,.5+2.16*f,.22);
        ring.position.set(fx.wakeX-.26*f,.057+.031*Math.sin(t*12+i),fx.wakeZ-.43*f);
      });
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
    const deck=own(new T.MeshPhongMaterial({map:surface(6,3,2),color:0x636969,shininess:34}));
    mesh(cage,'box',deck,0,0,0,4.06,.14,2.64);
    for(let j=-7;j<=7;j++)mesh(cage,'box',j%2?dark:gold,j*.25,.079,1.17,.242,.018,.198).rotation.y=-.19;
    for(let j=-3;j<=3;j++)mesh(cage,'box',dark,0,.079,j*.255,3.28,.016,.027);
    for(const s of sides){
      mesh(cage,'box',gold,s*1.83,1.22,-.94,.13,2.54,.13);
      mesh(cage,'box',gold,s*1.82,1.16,0,.09,.1,2.62);
      for(let j=0;j<4;j++)mesh(cage,'box',steel,s*1.82,.57,-1+j*.69,.09,1.17,.11);
      for(let j=0;j<5;j++)bar(s*2.01,.79+j*.94,8.82,.19,.078,.17,j===0?0x84ffc9:gold);
    }
    anim.push(()=>{cage.position.y=fx.lift;});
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
    // The escapees leave the contaminated respirator behind on the roof.
    mesh(carrier,'rock',0x5a5745,0,.13,0,.436,.266,.375);
    for(const s of sides)mesh(carrier,'tube',dark,s*.169,.121,.116,.125,.141,.125).rotation.x=pi/2;
    mesh(carrier,'tube',steel,0,.13,.222,.068,.327,.068).rotation.z=pi/2;
    const cure=[];
    for(let i=0;i<28;i++)cure.push(mesh(hall,'box',0x78ffe2,Math.sin(i*2.1)*3,4,-i%6,.023,.33,.028,true));
    anim.push(t=>{
      carrier.visible=fx.ending===0||fx.ending===1;
      carrier.position.x=fx.ending===0?-2.15:1.92;
      carrier.rotation.z=.17;carrier.rotation.y=-.367;
      cure.forEach((m,i)=>{m.visible=fx.ending===2;m.position.y=5-((i*.36+t*4)%5);});
    });
    mesh(chopper,'ball',0x958249,0,0,0,2.26,1.89,3.8);
    mesh(chopper,'ball',0x153c48,0,.15,.51,2.14,1.48,2.94);
    mesh(chopper,'box',0xab873a,0,.22,-2.8,.47,.45,3.81);
    mesh(chopper,'box',red,0,.61,-4.54,.18,1.4,.59);
    const tailFan=group(chopper,.171,.91,-4.52);
    for(let i=0;i<3;i++)mesh(tailFan,'box',steel,0,0,0,.046,.109,1.57).rotation.x=i*pi/3;
    mesh(chopper,'box',dark,0,.343,1.759,.07,1.03,.079).rotation.x=-.417;
    for(const s of sides){
      mesh(chopper,'box',steel,s*.79,.12,.951,.083,1.22,.126).rotation.x=-.337;
      mesh(chopper,'tube',dark,s*.483,.787,-.65,.484,1.95,.484).rotation.x=pi/2;
      mesh(chopper,'tube',steel,s*.483,.787,-1.63,.408,.128,.408).rotation.x=pi/2;
      mesh(chopper,'box',dark,s*1.073,.023,-.219,.072,1.21,1.014);
      mesh(chopper,'box',0x355762,s*1.119,.227,-.219,.066,.578,.882);
      mesh(chopper,'box',gold,s*1.123,-.285,-.514,.064,.077,.21);
      mesh(chopper,'ball',white,s*.356,-.36,1.63,.218,.149,.19,true);
    }
    mesh(chopper,'tube',steel,0,1.09,0,.16,.51,.16);
    for(const s of sides){
      mesh(chopper,'tube',dark,s*.91,-1.27,0,.14,3.62,.14).rotation.x=pi/2;
      mesh(chopper,'box',steel,s*.88,-.83,0,.11,.91,.11);
      mesh(chopper,'ball',s>0?red:0x66ffae,s*1.09,.02,0,.21,.21,.21,true);
    }
    const rotor=group(chopper,0,1.34,0);
    for(let j=0;j<3;j++)mesh(rotor,'box',dark,0,0,0,8.1,.046,.15).rotation.y=j*pi/3;
    anim.push(t=>{
      sky.material.opacity=.57+.16*Math.sin(t*3);rotor.rotation.y=t*24;tailFan.rotation.x=-t*36;
      chopper.rotation.y=-.83+.09*Math.sin(t);
      chopper.position.y=1.43+.19*Math.sin(t*2)+fx.evacuate*4;
    });
  }
  // Each entrance has a short physical cue. The director drives it with the actor's age.
  const stations=new Map();
  const enamel=own(new T.MeshPhongMaterial({map:surface(6),color:0x83888b,shininess:27}));
  const casing=own(new T.MeshPhongMaterial({map:surface(7),color:0x414949,shininess:16}));
  fx.appear=({kind,x,y,z,side})=>{
    if(['sky','rise','water'].includes(kind))return null;
    const key=[kind,x,z].join(':');
    if(stations.has(key))return stations.get(key);
    const arch=group(hall,x,0,z+.28),bits=[];
    const metal=(x,y,z,w,h,d,color=steel)=>mesh(arch,'box',
      color===steel?enamel:color===dark?casing:color,x,y,z,w,h,d);
    if(kind==='vent'){
      metal(0,4.91,0,1.62,.42,1.74,dark);
      for(let i=-3;i<=3;i++)bits.push(metal(i*.213,4.67,0,.139,.085,1.61));
    }else if(kind==='chain'){
      metal(0,5,0,2.24,.32,.47);metal(0,4.8,0,.39,.42,.39,gold);
    }else if(kind==='rail'){
      for(const s of sides)metal(s*.872,.54,0,.081,1.09,.078);
      for(const h of [.49,1.04])metal(0,h,0,1.81,.061,.067,gold);
    }else if(kind==='cover'){
      for(const s of sides)metal(s*.863,.721,0,.167,1.46,1.61);
      metal(0,1.29,0,1.87,.413,1.73,dark);
      for(let j=0;j<8;j++)mesh(arch,'tube',steel,0,1.53,-.728+j*.204,.189,1.82,.191).rotation.z=pi/2;
      for(let j=0;j<5;j++)bits.push(metal(0,.116+j*.213,.825,1.64,.19,.049));
    }else if(kind==='ice'||kind==='tank'){
      for(const s of sides)metal(s*.753,1.39,0,.161,2.78,1.13,dark);
      metal(0,2.713,0,1.65,.133,1.2);
      for(let j=-3;j<=3;j++)bits.push(mesh(arch,kind==='ice'?'rock':'box',kind==='ice'?0x98b7c9:0x739585,
        j*.198,1.29,.53,kind==='ice'?.57:.196,2.599,.21));
    }else{
      for(const s of sides)metal(s*.879,1.35,0,.178,2.71,.356,dark);
      metal(0,2.689,0,1.94,.191,.36);
      for(const s of sides){
        metal(s*.89,1.34,-.63,.181,2.72,1.42,steel);
        metal(s*.872,.592,.193,.071,.84,.034,gold);
        metal(s*.872,1.92,.193,.094,.86,.043,steel);
        for(let j=0;j<4;j++)metal(s*.872,1.69+j*.14,.221,.113,.055,.027,gold).rotation.z=-s*.4;
      }
      metal(0,2.706,-.623,1.94,.204,1.52,dark);
      metal(0,2.697,.195,.54,.064,.043,red);
      if(kind==='window'){
        metal(0,.34,0,1.65,.68,.176);
        metal(0,.69,0,1.83,.088,.409,dark);
        for(let i=-3;i<=3;i++)metal(i*.185,.35,.101,.103,.36,.034,dark);
      }
      for(let i=0;i<8;i++)bits.push(metal(0,(kind==='window'?.739:.151)+i*(kind==='window'?.239:.318),0,
        1.597,kind==='window'?.238:.313,.078,kind==='window'?0x6b858e:i===4?gold:0x5a3934));
    }
    arch.traverse(o=>{if(o.isMesh)fx.barriers.push(o);});
    const home=bits.map(o=>o.position.clone());
    // Frames are architecture. Only their slats and breakaway panels move.
    let last=0;
    const open=f=>{
      last=Math.max(last,f);
      const v=T.MathUtils.smoothstep(last,.14,.68);
      bits.forEach((bit,i)=>{
        bit.position.copy(home[i]);
        if(kind==='cover'||kind==='door'){
          const h=kind==='cover'?1.26:2.77;
          bit.position.y=Math.min(home[i].y+v*h,h+i*.035);
          bit.position.z-=v*.105;return;
        }
        bit.rotation.x=v*(2+i);bit.rotation.z=v*(i-3)*.67;
        bit.position.y+=Math.sin(v*pi)*.31-4.73*v*v;bit.position.z+=v*(.58+i%3);bit.visible=v<.97;
      });
    };
    stations.set(key,open);return open;
  };
  return fx;
};
