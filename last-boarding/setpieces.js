'use strict';
// Two reusable batches for the current room. Clock values come from the checkpoint.
window.boardingSetpieces=function({T,scene,rise,jetZ,navy,cream,teal,gold},calm){
  const cube=new T.BoxGeometry(),m=new T.Object3D(),paint=new T.Color();
  const solid=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),310);
  const lit=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),110);
  for(const batch of [solid,lit]){
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batch.frustumCulled=false;batch.visible=false;scene.add(batch);
  }
  const clamp=t=>Math.max(0,Math.min(1,t)),sin=Math.sin,cos=Math.cos,pi=Math.PI;
  const red=0xff522d,black=0x19242c,white=0xe9fcff,yellow=0xffc72d;
  let y0=0,z0=0,light=false;
  function part(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,glow=false){
    const batch=glow?lit:solid;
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
  function shop(s,t,low){
    const f=s.shelfAt?(calm?3:t-s.shelfAt):0;
    const a=clamp(f*1.17)**2*1.54,cs=cos(a),sn=sin(a);
    const shelf=(y,w,h,c)=>part(20.89-y*sn,.04+y*cs,-10.07,w,h,1.28,c,0,0,a);
    shelf(.86,.11,1.7,0x52243b);
    for(let i=0;i<4;i++)shelf(.13+i*.46,.47,.082,cream);
    for(let i=0;i<(low?6:12);i++){
      const h=.31+Math.floor(i/4)*.46,k=clamp((f-.19-(i%4)*.05)/.95);
      part(20.73-k*(1.14+.76*sin(i*1.42)),.11+h*(1-k*k)+k*(1-k)*1.48,-10.5+i%4*.29+k*cos(i)*.58,
        .2,.24,.17,[red,gold,teal][i%3],k*i,k*2.5,k*5.4);
    }
  }
  function tower(s,t,low){
    const off=s.beat===1;
    for(let i=0;i<4;i++)beacon(i*2.66-3.99,2.16,-1.38,off&&light);
    if(!off)return;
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
  return function(t,stage,s,quality,p){
    solid.count=lit.count=0;
    light=calm||sin(t*5.6)>0;
    y0=rise;z0=boardingOperation.base[s.sector]||0;
    const low=quality===0;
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
