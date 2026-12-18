'use strict';
// Two reusable batches for the current room. Clock values come from the checkpoint.
window.boardingSetpieces=function({T,scene,contacts,rise,jetZ,navy,cream,teal,gold},calm){
  const cube=new T.BoxGeometry(),m=new T.Object3D(),paint=new T.Color();
  const solid=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),310);
  const cover=[];contacts.track(solid,cover);
  const lit=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),110);
  for(const batch of [solid,lit]){
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batch.frustumCulled=false;batch.visible=false;scene.add(batch);
  }
  const clamp=t=>Math.max(0,Math.min(1,t)),sin=Math.sin,cos=Math.cos,pi=Math.PI;
  const red=0xff522d,black=0x19242c,white=0xe9fcff,yellow=0xffc72d;
  let y0=0,z0=0,light=false,shield=false;
  function part(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,glow=false){
    const batch=glow?lit:solid;
    if(shield&&!glow&&h>.07)cover.push(solid.count);
    m.position.set(x,y+y0,z+z0);m.rotation.set(rx,ry,rz);m.scale.set(w,h,d);m.updateMatrix();
    batch.setMatrixAt(batch.count,m.matrix);batch.setColorAt(batch.count++,paint.setHex(c));
  }
  function beacon(x,y,z,on){
    part(x,y,z,.21,.09,.21,black);
    part(x,y+.14,z,.15,.18,.15,on?red:0x7b251c,0,0,0,true);
  }
  function bag(x,y,z,c,a=0){
    part(x,y,z,.68,.47,.36,c,0,0,a);
    part(x-.03*sin(a),y+.03*cos(a),z,.105,.49,.38,cream,0,0,a);
    part(x-.29*sin(a),y+.29*cos(a),z,.23,.087,.11,black,0,0,a);
  }
  function cart(x,z,t,tractor){
    part(x,.39,z,2.75,.23,1.25,navy);
    part(x,.53,z,2.8,.12,1.31,gold);
    for(const side of [-1,1])for(const axle of [-.98,.98]){
      part(x+axle,.245,z+side*.58,.41,.42,.22,black,0,0,t);
      part(x+axle,.245,z+side*.58,.16,.16,.24,cream,0,0,t);
    }
    if(tractor){
      part(x+.77,1,z,1.24,.89,1.26,cream);
      part(x+.67,1.67,z,1.01,.7,1.18,0x274654);
      part(x+.67,2.04,z,1.29,.11,1.36,cream);
      beacon(x+.72,2.12,z,light);
      for(const side of [-1,1])part(x+1.41,.94,z+.44*side,.06,.15,.27,white,0,0,0,true);
    }
    for(let i=0;i<(tractor?1:3);i++)bag(x-.83+i*.82,.84,z, [teal,red,0x8d4285][i]);
  }
  function lobby(age,low){
    // Glass screen of the arrivals display comes apart as the alarm starts.
    const f=age-1.64;
    for(const x of [3.2,5.77]){
      part(x,1.24,5.04,.105,2.48,.105,navy);
      beacon(x,2.47,5.05,light);
    }
    part(4.48,2.49,5.04,2.66,.09,.11,navy);
    part(4.48,1.18,5.04,2.66,.09,.11,navy);
    for(let i=0;i<(low?14:28);i++){
      const a=i*5.23,u=clamp((f-i%5*.034)/1.09);
      if(u===1&&low)continue;
      const h=1.36+Math.floor(i/7)*.32;
      part(3.39+i%7*.36+u*sin(a)*1.7,.045+h*(1-u*u)+u*(1-u)*2.2,5.04+u*(1.44+.95*cos(a)),
        .33,.014,.29,i%3===0?white:0x92cbda,(1-u)*pi/2+sin(u*pi)*a*.25,u*a,u*(1-u)*14,true);
    }
  }
  const product=new T.Vector3();
  function shop(s,t,low){
    const f=s.shelfAt?(calm?3:t-s.shelfAt):0;
    const a=clamp(f*1.17)**2*1.54,cs=cos(a),sn=sin(a);
    const shelf=(y,w,h,c)=>part(20.89-y*sn,.04+y*cs,-10.07,w,h,1.28,c,0,0,a);
    shelf(.86,.11,1.7,0x52243b);
    for(let i=0;i<4;i++)shelf(.13+i*.46,.47,.082,cream);
    for(let i=0;i<(low?6:12);i++){
      const h=.31+Math.floor(i/4)*.46,k=clamp((f-.19-(i%4)*.05)/.95);
      const x=20.73-k*(1.14+.76*sin(i*1.42)),y=.143+h*(1-k*k)+k*(1-k)*1.48,z=-10.5+i%4*.29+k*cos(i)*.58;
      const rx=k*i,ry=k*2.5,rz=k*5.4;
      part(x,y,z,.2,.24,.17,[red,gold,teal][i%3],rx,ry,rz);
      // Caps and paper bands stay in the local frame while the shelf tips.
      product.set(0,.145,0).applyQuaternion(m.quaternion);
      part(x+product.x,y+product.y,z+product.z,.108,.053,.102,navy,rx,ry,rz);
      product.set(-.102,-.019,0).applyQuaternion(m.quaternion);
      part(x+product.x,y+product.y,z+product.z,.009,.083,.121,cream,rx,ry,rz);
    }
  }
  function tower(s,t,low){
    const off=s.beat===1;
    for(let i=0;i<4;i++)beacon(i*2.66-3.99,2.16,-1.38,off&&light);
    if(!off){
      if(s.beat>=2)for(let i=0;i<9;i++)part(-.8+i*.2,1.46,-2.43,.17,.13,.07,s.radarReady||t>=s.defendUntil-(8-i)*.7?0x53efb2:navy,0,0,0,true);
      return;
    }
    if(!calm&&t-s.blackAt<.31)for(let j=0;j<8;j++)part(1.73+.35*sin(j*3.7),4-j*1.1,-13,.18,1.54,.11,white,0,0,.51*cos(j*3.7),true);
    const age=t-s.opened;
    for(const side of [-1,1]){
      part(side*4.73,1.97,.62,.09,.055,3.49,light?red:0xc9341a,0,0,0,true);
      part(side*1.21,.035,3.72,.072,.04,2.64,red,0,0,0,true);
    }
    if(calm)return;
    for(let i=0;i<(low?7:19);i++){
      const u=(age*1.49+i*.213)%1,a=i*2.63;
      if(age>2.6&&i>4)continue;
      part(-4.51+u*(.78+.65*cos(a)),1.72+u*(1.38+sin(a))-3.75*u*u,1.29+u*sin(a)*1.12,
        .025,.124,.027,i%2?yellow:white,u*4,0,u*2-1,true);
    }
  }
  function hall(s,t,low){
    const jam=s.beat===2||s.beat===3;
    for(let i=0;i<3;i++)beacon(i*2.82-2.82,1.64,3.78,jam&&light);
    if(s.jamAt){
      const reveal=calm?1:clamp((t-s.jamAt-.31)*2);
      part(0,1.48+.25*reveal,3.86,.21,.55*reveal,.16,0xde5147,0,0,.17);
      part(.113,1.53+.38*reveal,3.86,.33,.17,.16,cream,0,0,.17);
      if(jam&&!calm)for(let j=0;j<(low?4:12);j++){
        const u=(t*1.4+j*.21)%1;
        part(5.93-u*.8,1.46+u*(1.27+sin(j))-2.5*u*u,-10.68+u*cos(j),.02,.12,.02,yellow,0,0,-u,true);
      }
      const age=calm?4:t-s.jamAt;
      for(let i=0;i<(low?2:4);i++){
        const f=clamp((age-i*.16)*1.37),bounce=.16*Math.abs(sin(f*2*pi))*f;
        bag(-2.9+i*1.86,1.34-1.06*f*f+bounce,3.16+f*(1.42+.18*sin(i)),i%2?red:teal,f*(i%2?3.12:-3.12));
      }
    }
    if(!calm&&s.restartAt){
      const a=t-s.restartAt;
      if(a<3.6)cart(-10+a*6,-16.77,-a*12,false);
    }
  }
  function apron(s,t,low){
    const age=t-s.entered;
    if(!calm){
      if(age<5.8)cart(-18+age*6.3,6.18,-age*13,true);
      const pass=t-(s.chiefAt||t);
      if(s.chiefAt&&pass<5.5)cart(20-pass*3.7,-14.22,pass*8,false);
    }
    if(s.commandAt){
      const a=calm?1:clamp((t-s.commandAt)*.85);
      for(const side of [-1,1]){
        part(-3.82+side*(.88+a*1.49),1.69,-17.69,1.71,3.35,.13,navy);
        part(-3.82+side*(.88+a*1.49),1.88,-17.59,1.69,.17,.08,gold);
        beacon(-3.82+side*2,3.54,-17.6,light);
      }
    }
    if(!calm){
      // A service shuttle runs beyond the perimeter fence, never through the
      // crossing reserved for the player's convoy. It carries no navigation cue.
      const x=64-((age+10)*4.76)%128,z=-25.7;
      part(x,1.28,z,8.51,1.91,2.55,0xcbd5cf);
      part(x,.745,z,8.55,.27,2.58,teal);
      part(x,1.797,z,8.506,.651,2.612,navy);
      part(x,2.31,z,8.64,.11,2.64,cream);
      if(!low)for(let i=-3;i<=3;i++)part(x+i*1.043,1.805,z+1.324,.074,.673,.069,steelColor);
      for(const side of [-1,1]){
        part(x+side*2.64,.427,z,.87,.86,2.61,black);
        part(x+side*3.95,1.04,z+1.31,.228,.21,.072,side<0?white:red,0,0,0,true);
      }
    }
    if(low||calm)return;
    // A separate departing flight passes above the terminal. TED 141 stays on the apron.
    const u=(age+2)%17;
    if(u>13)return;
    const x=-57+u*9,y=3.6+Math.max(0,u-2)**1.32,z=-28;
    part(x,y,z,14,1.41,1.55,cream,0,0,.19);
    part(x+6.57,y+1.27,z,1.92,1.07,1.41,cream,0,0,.19);
    part(x-6,y-.1,z,1.49,3,.25,teal,0,0,.46);
    part(x-.7,y,z,2.67,.29,14.8,cream);
    part(x-5,y-.53,z,1.6,.19,5.24,cream);
    for(const side of [-1,1]){
      part(x,y-.63,z+side*3.8,2,.97,1.03,teal);
      part(x-.79,y+.12,z+side*7.34,.23,.22,.22,light?red:white,0,0,0,true);
    }
  }
  function bridge(age){
    for(let i=0;i<5;i++)for(const side of [-1,1]){
      const z=-19.8-i*1.83+Math.min(.21,age*.08),x=-6+side*1.43,on=calm||(age*2.16-i*.21+2)%1>.43;
      part(x,2.26,z,.11,.18,.91,on?yellow:0x945317,0,0,0,true);
      part(x,.086,z,.092,.065,.97,on?white:teal,0,0,0,true);
    }
  }
  function cabin(age,low){
    if(age<=0)return;
    for(const side of [-1,1])for(let i=0;i<9;i++){
      const f=calm?4:Math.max(0,age-.21-i*.086),x=-4.63+i*1.42;
      // The existing hinged bins and masks share this row spacing.
      const pulse=calm||f>0&&(age>3||sin(5*f)>0);
      part(x,rise+.064,jetZ+side*.61,.74,.031,.037,pulse?yellow:0x70321c,0,0,0,true);
      if(i%3!==1||f<=0||low&&side===1)continue;
      const fall=clamp(f*1.32),bounce=.16*Math.abs(sin(Math.max(0,f-.76)*12))*Math.exp(-Math.max(0,f-.76)*5);
      bag(x,4.97-1.48*fall*fall+bounce,jetZ+side*(1.33-.27*fall),i%2?teal:red,fall*3.13);
    }
  }
  function tug(s,t){
    const r=s.ride||boardingField.ridePose({elapsed:0});
    const c=cos(r.yaw),n=sin(r.yaw),pad=r.active||s.rideDone?0:1;
    function local(x,h,z,w,d,l,color,lit=false){
      part(r.x+x*c-z*n,h,r.z-z0+x*n+z*c,w,d,l,color,0,-r.yaw,0,lit);
    }
    local(0,.29,0,1.9,.31,2.48,navy);
    local(0,.54,-.84,1.94,.57,.91,gold);
    local(0,.67,.95,1.88,.66,.61,teal);
    local(0,.84,-.77,1.79,.08,.79,black);
    for(const side of [-1,1]){
      local(side*.44,.61,.26,.63,.18,.61,black);
      local(side*.44,.87,.57,.63,.62,.17,navy);
      local(side*.72,.66,-1.31,.32,.19,.06,white,true);
      for(const w of [-.77,.78]){
        local(1.01*side,.31,w,.19,.61,.55,black);
        local(1.12*side,.31,w,.05,.27,.29,cream);
      }
    }
    local(.43,.94,-.43,.55,.071,.1,black);
    local(.43,.75,-.43,.076,.44,.08,steelColor);
    local(-.84,1.01,1.05,.09,1.41,.09,black);
    local(-.84,1.79,1.05,.21,.19,.2,light?yellow:red,true);
    if(pad)for(let j=0;j<6;j++)part(-8.97+j*.42,.04,5.71,.22,.025,.077,light?yellow:teal,0,0,0,true);
    if(r.active){
      const age=t-r.start;
      if(age>5.1&&age<11.1)cart(16.15-4.28*(age-5.1),-5.89,age*11,true);
    }
  }
  const steelColor=0x8a9998;
  function person(x,z,base,phase,coat,duck=0){
    const step=.18*sin(phase),head=base+1.53-duck*.56;
    part(x,head,z,.28,.33,.29,0xca916d);
    part(x,head+.16,z,.31,.11,.33,navy);
    part(x,head-.49,z,.49,.62,.3,coat,.32*duck);
    part(x,head-.38,z,.5,.085,.31,cream);
    for(const sign of [-1,1]){
      part(x+sign*.13,base+.38,z+step*sign,.19,.72,.21,navy,.4*sign*sin(phase)+duck*1.1);
      part(x+sign*.31,head-.46,z+.12,.136,.56,.16,coat,duck*2.24-.28+sign*step);
    }
  }
  function service(t,s,stage,low){
    const o=boardingField.trolley(s,t,stage,calm);
    if(o&&!s.sector&&stage>=4){
      const {x,z}=o;shield=true;
      part(x,.59,z,.64,.98,.54,steelColor);
      part(x,1.09,z,.71,.08,.62,cream);
      for(const sign of [-1,1]){
        part(x+sign*.22,.1,z,.12,.18,.39,black);
        part(x+sign*.15,1.19,z,.14,.18,.14,sign>0?cream:teal);
      }
      for(let j=0;j<5;j++)part(x,.24+.16*j,z+.28,.55,.026,.02,black);
    }
    shield=false;
    if(stage===6&&s.challenged&&!s.turbulence&&s.guardX!=null){
      const elapsed=(t-s.challenged)%4.4;
      const z=jetZ+.99*(calm?Number(!s.cover):clamp((elapsed-1.23)*3)*clamp((4.4-elapsed)*3));
      const x=s.guardX-.52;
      part(x,.71,z,.55,1.21,.86,steelColor);
      part(x,1.32,z,.65,.09,.95,teal);
      for(const side of [-1,1]){
        for(let j=0;j<7;j++)part(x+side*.29,.22+.15*j,z,.022,.035,.72,black);
        part(x+side*.303,1.211,z,.048,.093,.663,0xdcaa45);
      }
      part(x,1.392,z,.44,.057,.647,cream);
      for(const side of [-1,1])part(x,.11,z+.36*side,.24,.22,.12,black);
    }
    if(stage===4&&s.sector==='apron'){
      tug(s,t);
      for(let i=0;i<(low?2:4);i++)person(10+i*.91,-6.23+1.32*sin(calm?i:t*.84+i),0,calm?0:t*6+i,gold,Number(!!s.commandAt));
      shield=true;const truck=-12.5;
      part(truck,1.12,10.1,2.28,1.81,6.1,cream);
      part(truck,1.35,6.6,2.35,2.21,1.94,teal);
      part(truck,1.78,6.6,2.38,.59,1.96,navy);
      for(const sign of [-1,1]){
        part(truck+sign*1.15,1.23,10.12,.07,.29,5.92,red);
        part(truck+sign*.81,.99,5.61,.29,.18,.04,white,0,0,0,true);
        for(const near of [6.41,9.82,12.17])part(truck+sign*1.14,.44,near,.27,.82,.87,black);
      }
      beacon(truck,2.56,6.63,light);
    }else if(stage===2){
      y0=0;
      if(s.chase){
        shield=true;
        const closed=s.bypass?1-clamp((t-s.bypass)*2.2):clamp((t-s.alarm-1.14)*1.36);
        for(let i=0;i<11;i++)part(0,3.16-(i+.5)*.25*closed,4.65,4.34,.16,.081,steelColor);
        part(1.73,1.21,5.04,.56,.89,.24,navy);
        // Fix the release panel to the end post without narrowing the passage.
        part(2.117,1.21,5.029,.263,.162,.178,steelColor);
        part(2.246,1.21,4.544,.131,.19,1.108,steelColor);
        shield=false;
        part(1.73,1.27,5.166,.416,.429,.028,steelColor);
        part(1.73,1.27,5.2,.32,.33,.1,s.bypass?teal:0x91ff74,0,0,0,true);
        for(const side of [-1,1]){
          part(1.73+side*.224,1.587,5.173,.04,.04,.023,cream);
          for(let i=0;i<3;i++)part(1.73+side*(.036+i*.071),.917,5.17,.032,.091,.018,gold,0,0,-.31);
        }
        if(!s.documents&&s.fileX!=null){
          part(s.fileX,s.fileY,6.38,.48,.33,.081,yellow,0,0,.23);
          part(s.fileX,s.fileY,6.43,.27,.13,.013,cream,0,0,.23);
        }
      }
    }else if(stage===4&&!s.sector){
      for(let j=0;j<(low?2:5);j++)person(9.52-j*.78+(calm?0:2.72*sin(t*.39)),-6.28-.23*sin(j),0,calm?0:t*6+j,j%2?teal:0x985554,Number(!!s.gate));
      if(s.route==='cafe'&&s.shelfAt&&!calm)for(let j=0;j<(low?4:11);j++){
        const k=(t*.81+j*.38)%1;
        part(24.75+.21*sin(j+t),1.22+k*1.83,-16.09+.29*cos(j),.055+.18*k,.13,.09,0xe1e9db,0,t,k);
      }
    }else if(stage>=6){
      const lull=s.turbulence?clamp((t-s.turbulence)*1.6):0;
      for(let j=0;j<(low?3:7);j++){
        const x=-3.32+j*1.28,z=jetZ+(j%2?1.32:-1.32);
        person(x,z,-.15,0,j%2?teal:0x894450,.26+.59*lull);
      }
      if(s.turbulence&&s.boarding===2){
        part(2.77,1.54,jetZ-.82,.12,.57,.33,s.latched?0x8df59c:yellow,0,0,0,true);
        for(let j=0;j<5;j++)part(2.84+.06*sin(j+(calm?0:t*3)),1.85,jetZ-.85-j*.08,.07,1.58,.11,j%2?0x553957:0x796083,calm?0:.12*sin(t*3+j));
      }
    }
  }
  return function(t,stage,s,quality,p){
    cover.length=solid.count=lit.count=0;shield=false;
    light=calm||sin(t*5.6)>0;
    y0=rise;z0=boardingOperation.base[s.sector]||0;
    const low=quality===0;
    if(stage>=2)service(t,s,stage,low);
    shield=false;
    if(stage===2&&!calm){y0=0;lobby(t-s.alarm,low);}
    if(stage===4){
      if(s.sector==='tower')tower(s,t,low);
      else if(s.sector==='hall')hall(s,t,low);
      else if(s.sector==='apron')apron(s,t,low);
      else if(p.x>9)shop(s,t,low);
      else if(s.gate){
        bridge(t-s.entered);
        // Lara holds the bridge release while Ted scans the pass on the other side.
        const lever=clamp((s.hold-3.3)/1.4);
        part(-7.69,.64,-18.21,.28,1.28,.32,navy);
        part(-7.69,1.32,-18.21,.62,.54,.26,black);
        part(-7.69,1.48,-18.068,.5,.1,.04,lever===1?0x81ffc2:yellow,0,0,0,true);
        part(-7.69,1.24,-18.03,.31,.13,.15,cream,.71-1.32*lever);
      }
    }
    if(stage===5)bridge(t-(s.bridgeAt||0));
    if(stage>=6&&s.turbulence){y0=0;cabin(t-s.turbulence,low);}
    for(const batch of [solid,lit]){
      batch.visible=batch.count>0;
      if(batch.visible){batch.instanceMatrix.needsUpdate=true;batch.instanceColor.needsUpdate=true;}
    }
  };
};
