'use strict';
// Moving airport props share geometry, including the crowd and baggage train.
window.boardingTravellers=[
  {x:2.95,z:9.62,key:'helpedMia',name:'MIA'},
  {x:-2.42,z:11.43,key:'helpedLeo',name:'LEO'}
];
// The model, positional speech and Ted's acknowledgement follow the same path.
window.boardingTravellerAt=function(guest,story,time){
  const helped=story[guest.key],leo=guest.key==='helpedLeo';
  const distance=helped?Math.max(0,time-helped)*(leo?2.08:2.28):0;
  const turn=leo?-14.22:-15.12,first=guest.z-8.14;
  const approach=guest.x+(leo?.53*Math.min(1,distance/1.25):0);
  const x=Math.max(turn,approach-Math.max(0,distance-first));
  const finish=Math.min(.84,Math.max(0,distance-first-approach+turn));
  return {x,z:guest.z-Math.min(first,distance)+finish,arrived:finish>=.84,
    yaw:distance<first?Math.PI:x>turn+.001?-Math.PI/2:0};
};
// The outside lanes pass either side of the planter at (-3,7). The desk front
// starts at z=8.60. Keep half a metre for a person carrying a bag. The current
// scene is enough to rebuild the route when a checkpoint is restored.
window.boardingEvacuationLane=function(x,side,foes){
  let drift=0,weight=0;
  for(const f of foes){
    if(!f.mesh.visible||f.hp<=0||f.cue==='runner'||f.z<3.58)continue;
    const dz=7.12-f.z,dist=Math.hypot(x-f.x,dz);
    if(dist>=5.25)continue;
    const influence=1-dist/5.25;
    weight+=influence;drift+=dz/Math.max(.65,dist)*influence;
  }
  const avoid=Math.max(0,Math.min(1,(2.32-Math.abs(x+3))/1.31));
  const shift=.79*drift/Math.max(1,weight);
  const lane=7.12+side*.46+shift;
  return Math.max(5.63,Math.min(8.04,lane+((7+side*.99)-lane)*avoid*avoid*(3-2*avoid)));
};
// Three pairs meet under the green sign on the accessible side of the glass.
// The x coordinate is distance along this corridor. The z coordinate chooses
// a lane. Only the simulation moves the six people, never the render loop.
const boardingEvacuation=(()=>{
  const plans=[-.42,.22,1.28,1.59,4.18,4.45].map((start,i)=>({
    start,side:i%2?1:-1,speed:[1.29,1.36,1.46,1.27,1.37,1.37][i],
    end:-15.28+Math.floor(i/2)*.67,stand:i%2?7.52:6.51
  }));
  const bound=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  function lane(x,plan,foes){
    const blend=bound((-x-10.2)/2.8,0,1);
    let z=window.boardingEvacuationLane(x,plan.side,foes);
    // A toppled tub reaches farther into the southern lane.
    if(plan.side>0)z=Math.max(z,8.14-2.1*Math.max(0,Math.abs(x+3)-.76));
    return blend===1?plan.stand:z+(plan.stand-z)*blend;
  }
  function reached(g,plan){
    return !!g&&Math.abs(g.x-plan.end)<.001&&Math.abs(g.z-plan.stand)<.001;
  }
  function safe(story){
    if(story.evacuated)return plans.length;
    const group=story.evacGroup;
    let count=0;
    for(let i=0;i<plans.length;i++)if(reached(group?.[i],plans[i]))count++;
    return count;
  }
  function travellers(story,foes){
    const group=story.evacGroup;
    if(Array.isArray(group)&&group.length===plans.length&&group.every((g,i)=>g&&
      Number.isFinite(g.x)&&g.x>=plans[i].end&&g.x<=plans[i].start&&
      Number.isFinite(g.z)&&g.z>=5.63&&g.z<=8.15&&Number.isFinite(g.rest)&&g.rest>=0&&g.rest<=1&&
      Number.isFinite(g.stride)&&Number.isFinite(g.duck)&&Number.isFinite(g.walk)))return group;
    const k=story.evacuated?1:bound(Number.isFinite(story.escort)?story.escort/16:0,0,1);
    return plans.map(plan=>{
      const x=plan.start+(plan.end-plan.start)*k;
      return {x,z:lane(x,plan,foes),rest:0,stride:0,duck:0,walk:0,startled:false};
    });
  }
  function move(story,dt,near,foes=[]){
    const group=story.evacGroup=travellers(story,foes);
    let progress=1;
    const smooth=1-Math.exp(-dt*12);
    for(let i=0;i<plans.length;i++){
      const g=group[i],plan=plans[i],ahead=group[i-2];
      let danger=false;
      for(const f of foes){
        if(!f.mesh.visible||f.hp<=0||f.cue==='runner'||f.z<3.58)continue;
        if((f.x-g.x)**2+(f.z-g.z)**2<7.4){danger=true;break;}
      }
      const arrived=reached(g,plan);
      if(danger&&!arrived&&!g.startled){
        g.rest=.25+(i%3)*.13;g.startled=true;
      }
      g.rest=Math.max(0,g.rest-dt);
      // A first scare prompts a short duck. Someone camping the lane cannot
      // restart it indefinitely. The last two wait for one another.
      const paired=i>=4,other=paired?group[9-i]:null;
      const stop=arrived||!near||g.rest>0||(paired&&other.rest>0);
      const oldX=g.x,oldZ=g.z;
      if(!stop){
        const rate=plan.speed*(danger&&!paired?.78:1);
        let x=Math.max(plan.end,g.x-dt*rate);
        if(ahead)x=Math.max(x,ahead.x+.6);
        if(paired)x=Math.max(x,other.x-.35);
        g.x=Math.min(g.x,x);
        const dz=lane(g.x,plan,foes)-g.z;
        g.z+=bound(dz,-dt*3.1,dt*3.1);
      }
      const distance=Math.hypot(oldX-g.x,oldZ-g.z);
      g.stride+=distance*5.6;
      g.walk+=(Math.min(1,distance/Math.max(.001,dt))-g.walk)*smooth;
      g.duck+=((!arrived&&(danger||g.rest>0)?g.rest>0?1:.48:0)-g.duck)*smooth;
      if(!reached(g,plan))progress=Math.min(progress,.999,(plan.start-g.x)/(plan.start-plan.end));
    }
    // Compatibility with Ted, reinforcement triggers and pre-existing saves.
    // The slowest actual traveller defines progress, including the final turn.
    story.escort=16*progress;
  }
  return {move,safe,travellers,plans};
})();
window.airportEvents=function({T,scene,contacts,box,sign,round,orb,navy,teal,steel,gold,cream,rise},calm,reserved=()=>false){
  const cube=new T.BoxGeometry(),unit=new T.Object3D(),pi=Math.PI;
  const crowd=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),200);
  const people=new T.InstancedMesh(new T.SphereGeometry(.5,9,7),crowd.material,470);
  people.castShadow=crowd.castShadow=true;people.frustumCulled=false;scene.add(people);
  crowd.frustumCulled=false;scene.add(crowd);
  const lampMat=new T.MeshBasicMaterial({color:0xff4423});
  const strips=new T.InstancedMesh(cube,lampMat,60);
  strips.frustumCulled=false;scene.add(strips);
  let n=0;
  function put(group,i,x,y,z,w,h,d,tilt=0){
    unit.position.set(x,y,z);unit.scale.set(w,h,d);
    unit.rotation.set(tilt,0,0);unit.updateMatrix();group.setMatrixAt(i,unit.matrix);
  }
  for(const z of [4.14,-18.79])for(const x of [-12,-6,0,6,12])put(strips,n++,x,z>0?5.66:6.56,z,4.8,.19,.13);
  for(const side of [-1,1])for(let i=0;i<12;i++)put(strips,n++,-11+i*1.84,2.754,-30.1+side*.67,1.18,.043,.05);
  for(let i=0;i<8;i++)for(const side of [-1,1])put(strips,n++,-6+side*1.42,3.25,-19.6-i*1.07,.066,.13,.94);
  strips.count=n;
  const shutters=[];
  for(let i=0;i<4;i++){
    const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:0x506676}));
    m.position.set(-11+i*2.43,2.65,9.28);scene.add(m);shutters.push(m);contacts.track(m);
  }
  sign('←   AUSGANG',-13.86,2.57,6.89,3.84,.68,'#006343','#edfff3',Math.PI/2);
  const lounge=sign('B   /   CATGPT LOUNGE',-11,5.55,-16.84,6,.8,'#152d3c','#ffe598');
  for(let i=-1;i<=1;i++){
    const x=-11+i*1.5;
    box(x,3.04,-16.81,1.44,.66,.92,teal);
    box(x,3.56,-17.19,1.44,.88,.25,navy);
    // Club seats within the existing lounge footprint. The central card
    // reader and both approaches to the west service corridor remain free.
    for(const side of [-1,1]){
      box(x+side*.342,3.384,-16.77,.656,.093,.761,0x357a7e);
      box(x+side*.342,3.693,-17.007,.653,.573,.183,0x24606a,-.13);
      box(x+side*.66,3.49,-16.78,.108,.243,.81,0x90502c);
      box(x+side*.66,3.628,-16.78,.117,.029,.818,0xe1b976);
    }
    box(x,3.035,-16.341,1.394,.085,.045,0xb88253);
    if(i){
      // Brass reading lamp and a pair of small cushions.
      round(x+i*.63,4.08,-17.107,.039,1.32,.039,0xc5a667);
      round(x+i*.63,4.545,-17.107,.439,.294,.439,0x9b6b40);
      round(x+i*.63,4.404,-17.107,.448,.03,.448,0xffe4a6,0,0,0,false);
      orb(x+i*.3,3.574,-16.796,.428,.394,.239,i<0?0xc98347:0xb19a65,-.26,.41,i*.3);
    }
  }
  for(let i=0;i<23;i++)box(-13.64+i*.24,6.14,-16.97,.116,.091,1.48,0x995633);
  box(-11,6.22,-16.97,5.69,.097,1.53,navy);
  box(-11,6.067,-16.384,5.57,.037,.053,0xffd999,0,0,0,false);
  const relay=sign('B7    /    SCAN',-4.25,4.43,-18.31,1.36,.45,'#38272e','#ffc071');
  for(const [x,z] of [[-11,-16.16],[20.5,-7.44],[-4.25,-18.41]]){
    round(x,rise+.6,z,.25,1.2,.25,steel);
    box(x,rise+1.28,z,.72,.42,.16,navy);
    box(x,rise+1.28,z+.09,.62,.32,.04,gold);
    box(x,rise+1.28,z-.09,.62,.32,.04,gold);
  }
  const arch=new T.Group();scene.add(arch);
  const ring=new T.MeshLambertMaterial({color:0x243b46});
  for(let i=0;i<13;i++)for(const side of [-1,1]){
    const edge=new T.Mesh(cube,ring);edge.position.set(1.45*side,4.21,-i*.65);edge.scale.set(.16,3,.16);arch.add(edge);
  }
  const cases=[];
  for(let i=0;i<7;i++){
    const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:[0xb74936,0x288694,0xf4ac39][i%3]}));
    m.scale.set(.53,.32,.42);scene.add(m);cases.push(m);
  }
  const stop=new T.Mesh(cube,new T.MeshLambertMaterial({color:0x503958}));
  scene.add(stop);stop.scale.set(.21,2.39,3.45);
  const section=sign('BUSINESS   /   01 – 06',2.6,4.83,-30.1,2.45,.36,'#291a32','#f5ce80',-pi/2);
  const notes=sign('   B7    /    GESPERRT   ',-6,5.10,-18.62,4.45,.49,'#a32b24','#ffffff');
  const glow=new T.PointLight(0xff4c28,0,11,1.55);scene.add(glow);
  const paint=new T.Color();
  const colors=[0xce6742,0x387e9a,0x946392,0x879556,0xecac34];
  let tint=true;
  function part(x,y,z,w,h,d,c,a){
    put(crowd,n,x,y,z,w,h,d,a);
    if(tint)crowd.setColorAt(n,paint.setHex(c));
    n++;
  }
  const waiting=boardingEvacuation.travellers({escort:0},[]);
  const initialX=[-.65,.45,1.33,1.94,3.93,4.85];
  const help=window.boardingTravellers.map(({x,z,name})=>{
    const tag=sign(name+'   /   HILFE',x,2.27,z,1.97,.35,'#154757','#ffdb7f');
    tag.visible=false;return tag;
  });
  // The check-in crowd follows timed paths, sampled as slowly as 15 Hz.
  // Hold before a reserved step and catch up at walking speed afterwards.
  // This local delay never advances the six arrivals at the evacuation gate.
  const delayed=new Uint8Array(13);
  let lastStory,lastClock;
  function crowdAt(time,alarm,escort,p,story,foes,clock){
    const dt=story===lastStory&&clock>=lastClock?Math.min(.15,clock-lastClock):null;
    if(dt===null)delayed.fill(0);
    lastStory=story;lastClock=clock;
    n=0;
    let index=0;
    const group=alarm>=0&&(story.evacGroup||escort>0?
      boardingEvacuation.travellers(story.escort==null?{escort}:story,foes):waiting);
    for(let i=0;i<13;i++){
      const worker=i===12,guest=window.boardingTravellers[i-6];
      const line=alarm>=0&&i<6,base=i<6||worker||guest?0:rise,dir=i%2?1:-1;
      const person=line&&group[i],plan=line&&boardingEvacuation.plans[i];
      const phone=!worker&&alarm<0&&i%4===0,chat=alarm<0&&i%4===1;
      const speed=phone||chat?0:alarm<0?.83:1.43;
      const wave=Math.sin(time*.87+i);
      const shock=story.liveAlarm?.68+i*.116:.14+i*.087;
      const join=calm?1:Math.min(1,Math.max(0,(alarm-shock-.17)/(2.54-shock)));
      const blend=join*join*(3-2*join);
      const onset=calm?0:time-alarm;
      const startZ=9+i%3*1.43+(i%4<2?0:.83*Math.sin(onset*.87+i));
      const startYaw=i%4===0?.6:i%4===1?-1.9:pi*(.5-.5*Math.tanh(Math.cos(onset*.87+i)*7));
      const muster=worker&&alarm>=0?Math.min(1,alarm/3.24):0;
      const post=worker?Math.sin((alarm<0?time:time-alarm)*.33)*2.1+2.1:0;
      let x=worker?post+(4.33-post)*Math.min(1,muster*2.5):line?initialX[i]+(person.x-initialX[i])*blend:i<6?initialX[i]:-9.4+(i-6)*2.14;
      let z=worker?14.94-4.31*Math.max(0,(muster-.4)/.6):line?startZ+(person.z-startZ)*blend:
        (i<6?9:-13)+i%3*1.43+(alarm<0?wave*speed:Math.min(14,alarm*2.8)*(base?-1:1));
      const sheltered=base>0&&z<=-17.82;
      if(sheltered)z=-17.82;
      let held=false;
      if(!base&&!guest&&dt!==null){
        const prev=positions[i];
        // A long wait may outlast the turn. Keep the original elbow of
        // the service aisle instead of cutting diagonally through the rail.
        const corner=worker&&delayed[i]&&prev.x<4.33&&z<14.94;
        if(corner)z=14.94;
        const dx=x-prev.x,dz=z-prev.z;
        const distance=Math.hypot(dx,dz);
        const k=delayed[i]&&distance>0?Math.min(1,dt*3.6/distance):1;
        const steps=Math.max(1,Math.ceil(distance*k/.08));
        for(let j=1;j<=steps;j++){
          const u=prev.x+dx*k*j/steps,v=prev.z+dz*k*j/steps;
          if(reserved(u,v)||delayed[i]&&Math.hypot(u-p.x,v-p.z)<.64){held=true;break;}
        }
        delayed[i]=corner||held||k<1;
        if(held){x=prev.x;z=prev.z;}
        else if(k<1){x=prev.x+dx*k;z=prev.z+dz*k;}
      }
      const signal=worker&&alarm>=3.24&&!delayed[i];
      const heading=signal?-pi/2:alarm>=0?muster<.4?pi/2:pi:pi/2*Math.tanh(Math.cos(time*.33)*9);
      let yaw=worker?heading:phone?.6:chat?-1.9:alarm>=0?pi:pi*(.5-.5*Math.tanh(Math.cos(time*.87+i)*7));
      if(line){
        const heading=Math.atan2(plan.start-initialX[i],person.z-startZ);
        const turn=Math.min(1,Math.max(0,(alarm-shock)/.37));
        const delta=heading-startYaw;
        yaw=calm?heading:startYaw+Math.atan2(Math.sin(delta),Math.cos(delta))*turn;
        yaw+=Math.atan2(Math.sin(-pi/2-yaw),Math.cos(-pi/2-yaw))*blend;
      }
      const helped=guest&&story[guest.key];
      let thanks=false;
      if(guest){
        const tag=help[i-6],leo=i===7;
        tag.visible=alarm>2.6&&!helped&&!story.evacuated;
        const at=window.boardingTravellerAt(guest,story,clock);
        x=at.x;z=at.z;thanks=at.arrived;
        yaw=!helped||thanks?Math.atan2(p.x-x,p.z-z):at.yaw;
        if(!helped&&!leo&&story.liveAlarm&&alarm>=.74&&alarm<2.5){
          const listen=Math.atan2(3.68-x,8.93-z);
          const blend=Math.min(1,(alarm-.74)*3,(2.5-alarm)*4);
          yaw+=Math.atan2(Math.sin(listen-yaw),Math.cos(listen-yaw))*blend;
        }
        tag.rotation.y=Math.atan2(p.x-x,p.z-z);
      }
      const arrived=line&&Math.abs(x-plan.end)<.001;
      if(arrived)yaw=Math.atan2(p.x-x,p.z-z);
      positions[i].x=x;positions[i].z=z;
      const c=Math.cos(yaw),s=Math.sin(yaw),scale=.91+i%5*.032;
      const gait=held||sheltered||signal?0:guest?Number(!!helped&&!thanks):line?Math.max(person.walk,Math.sin(join*pi)):Math.min(1,speed);
      const crouch=sheltered?1:line?Math.max(person.duck,calm?0:Math.max(0,1-Math.abs(alarm-shock-.22)/.36)):
        guest&&!helped&&alarm>=0?.59:0;
      const paired=line&&i>=4&&blend>.97&&!arrived&&Math.abs(group[4].x-group[5].x)<.4&&Math.abs(group[4].z-group[5].z)<1.2;
      const pace=calm?0:Math.sin((line&&blend===1?person.stride:time*(alarm<0?5:8.2+i%3*.57))+i)*gait;
      const glance=calm?0:line?.38*dir*(1-gait):chat?.14*Math.sin(time*2+i):.12*wave;
      const bob=Math.abs(pace)*.038,build=.96+i%3*.06;
      const col=worker?0xf59728:colors[i%5],skin=[0xac6f4b,0xdca57d,0xf4cda2,0x8e5843][i%4];
      const hair=[0x472b1f,0x261c1b,0xc19969,0x534944,0xede0c7][i%5];
      function limb(u,v,w,width,height,depth,color,rot=0,lean=0){
        if(v>1.48&&Math.abs(u)<.185){
          const a=Math.cos(glance),b=Math.sin(glance),side=u*a+w*b;w=w*a-u*b;u=side;
        }
        unit.position.set(x+c*u+s*w,base+v*scale-.35*crouch*Math.max(0,Math.min(1,(v-.09)/.81)),z-s*u+c*w);
        unit.rotation.set(rot,yaw,lean,'YXZ');unit.scale.set(width*build,height*scale,depth);unit.updateMatrix();
        people.setMatrixAt(index,unit.matrix);if(tint)people.setColorAt(index,paint.setHex(color));index++;
      }
      limb(0,1.05+bob,0,.47,.72,.33,col);
      limb(0,1.27+bob,0,.51,.28,.32,col);
      limb(0,.8+bob,0,.39,.28,.32,navy);
      limb(0,1.42+bob,0,.15,.22,.15,skin);
      limb(0,1.59+bob,.024,.295,.365,.3,skin);
      limb(0,1.69+bob,-.024,.32,.243,.33,hair);
      limb(0,1.6+bob,-.086,.31,.29,.21,hair);
      limb(0,1.57+bob,.167,.052,.067,.044,skin);
      if(i%3===0)limb(0,1.58+bob,-.189,.21,.23,.16,hair);
      if(worker||i%3!==1)limb(0,1.13+bob,-.18,.37,.5,.24,colors[(i+3)%5]);
      if(i%3===1){
        limb(0,1.4+bob,.012,.37,.105,.33,colors[(i+2)%5]);
        limb(.102,1.25+bob,.156,.083,.34,.055,colors[(i+2)%5],0,.14);
      }
      if(i%4===2){
        limb(0,1.727+bob,.024,.34,.174,.36,col);
        limb(0,1.67+bob,.13,.34,.036,.31,col);
      }
      if(i%5===1)limb(0,1.46+bob,-.126,.31,.46,.147,hair);
      limb(0,1.504+bob,.152,.07,.014,.012,0x673832);
      for(const side of [-1,1]){
        if(i%4===3)limb(side*.063,1.613+bob,.162,.113,.068,.028,0x254248);
        limb(side*.062,1.614+bob,.156,.027,.024,.025,0x342c26);
        const swing=side*pace*.5,raise=Math.max(0,-swing)*.2;
        limb(side*.101,.618+bob,swing*.18+.14*crouch,.21,.52,.248,navy,-swing-.9*crouch);
        limb(side*.105,.283+raise,swing*.39-.026+.105*crouch,.164,.482,.188,navy,-swing*.66+.49*crouch);
        limb(side*.105,.076+raise,swing*.53+.04,.18,.147,.315,0x252d35);
        if(paired&&side===-dir){
          // The last pair support one another by the forearm.
          const grip=Math.abs(group[4].z-group[5].z)*.5,offset=(person.x-group[9-i].x)*.5;
          limb(side*.28,1.19+bob,.026,.155,.344,.16,col,0,side*.61);
          limb(side*(.33+grip)/2,1.065+bob,.09+offset*.5,Math.abs(grip-.33)+.13,.134,.135+Math.abs(offset),col);
          limb(side*grip,1.074+bob,.09+offset,.132,.142,.121,skin);
          continue;
        }
        if(thanks&&side===1||crouch>.56&&!guest){
          const wave=calm?0:Math.sin(time*6+i)*.121;
          const hand=thanks?.54+wave:.148;
          limb(side*.318,1.32+bob,.111,.17,.368,.164,col,-.38,-side*.9);
          limb(side*(.4+hand)*.5,1.5+bob,.16,.137,.322,.145,col,.13,side*(thanks?-.38-wave*3:.85));
          limb(side*hand,1.639+bob,.173,.124,.154,.12,skin);
          continue;
        }
        if(signal&&side===1){
          const wave=calm?0:Math.sin(time*4.4)*.12;
          limb(.246,1.316,.173,.148,.162,.4,col,-.13);
          limb(.246,1.365+wave*.5,.5,.116,.12,.316,skin,-.14-wave*3);
          limb(.246,1.39+wave,.686,.107,.14,.166,skin);
          continue;
        }
        const call=phone&&side===1;
        const gesture=guest&&alarm>0&&!helped&&side===1?.91+.19*Math.sin(time*6):line&&side===dir?.5*(1-gait):worker?.73:chat&&side===-1?.42+.18*Math.sin(time*3):0;
        limb(side*.233,1.154+bob,-swing*.13,.148,.395,.172,col,swing*.8,side*.13);
        limb(side*.263,(call?1.255:.892+gesture*.23)+bob,call?.129:.045-swing*.29+gesture*.25,.116,.34,.133,col,call?-.55:.26+swing*.55+gesture);
        limb(side*.26,(call?1.455:.747+gesture*.45)+bob,call?.159:.09-swing*.4+gesture*.43,.113,.147,.115,skin);
      }
      if(i%4===0)limb(.205,phone?1.51+bob:-15,.133,.064,.21,.091,0x1d2424);
      if(worker){
        // Leave the baggage cart parked during the evacuation.
        const facing=alarm<0?s:Math.tanh(Math.cos((time-alarm)*.33)*9);
        if(alarm>=0)x=post;
        const cart=x+facing*.86;
        z=14.94;
        part(cart,.22,z,1.16,.08,.63,steel);
        part(cart,.45,z,.63,.39,.48,teal);
        part(cart,.74,z,.75,.24,.47,0xbd6446);
        for(const side of [-1,1]){
          part(x+facing*.38,.61,z+side*.27,.043,.91,.042,steel);
          for(const q of [-1,1])part(cart+q*.41,.13,z+side*.235,.139,.2,.1,navy);
        }
        part(x+facing*.38,1.02,z,.08,.05,.62,navy);
        continue;
      }
      if(line&&i%2===1){
        // Retain the case at its release point while the passenger runs.
        const t=calm?1:Math.min(1,Math.max(0,(alarm-shock)/.54));
        const angle=pi*.5*t*t-.087*Math.sin(Math.max(0,t-.76)*pi/.24);
        const sin=Math.sin(angle),cos=Math.cos(angle);
        const ux=initialX[i]+Math.cos(startYaw)*.399-Math.sin(startYaw)*.21;
        const pivot=startZ-Math.sin(startYaw)*.399-Math.cos(startYaw)*.21+.13*t;
        for(let j=0;j<4;j++){
          const h=j===0?.316:j===1?.636:.065;
          const y=.005+h*cos+.16*sin,z0=pivot+h*sin;
          if(j===0)part(ux,y,z0,.32,.502,.32,colors[(i+2)%5],angle);
          else if(j===1)part(ux,y,z0,.034,.22,.041,steel,angle);
          else part(ux+(j===2?-.11:.11),y,z0,.06,.1,.17,navy,angle);
        }
      }else{
        const ux=x+c*.399-s*.21,uz=z-s*.399-c*.21;
        part(ux,base+.316,uz,.32,.502,.32,colors[(i+2)%5]);
        part(ux,base+.636,uz,.034,.22,.041,steel);
        for(const q of [-1,1])part(ux+q*.11,base+.065,uz,.06,.1,.17,navy);
      }
    }
    people.count=index;people.instanceMatrix.needsUpdate=true;
    if(tint)people.instanceColor.needsUpdate=true;
    const x=calm?12:14-(time*1.6)%28;
    for(let k=0;k<3;k++){
      const u=x+k*1.42;
      part(u,.26,18.58,1.34,.15,.85,steel);
      part(u,.62,18.58,1.1,.6,.73,k?teal:gold);
      for(let side of [-1,1])part(u+side*.46,.17,18.58,.28,.31,.91,navy);
    }
    crowd.count=n;crowd.instanceMatrix.needsUpdate=true;
    if(tint)crowd.instanceColor.needsUpdate=true;
    tint=false;
  }
  let last=-1;
  const positions=Array.from({length:13},()=>({x:0,z:0}));
  const paintWorld=({time,stage,p,alarm,escort,gate,opening,boarding,interlude,low,story,foes=[]})=>{
    const active=stage>=2,plane=stage>=6,a=calm?0:time;
    const flash=calm?1:.75+.25*Math.sin(time*4);
    const t=active?(calm?10:time-alarm):-1;
    people.visible=crowd.visible=stage<=3;
    if(!crowd.visible)for(const tag of help)tag.visible=false;
    if(crowd.visible&&(!low||story!==lastStory||last!==Math.floor(time*15))){
      crowdAt(a,t,escort,p,story,foes,time);last=Math.floor(time*15);
    }
    shutters.forEach((m,i)=>{
      const f=active?Math.max(0,Math.min(1,(t-i*.31)*.77)):0;
      m.scale.set(2.36,1.46*f+.01,.13);m.position.y=2.63-.73*f;
    });
    strips.visible=active;notes.visible=active&&stage<5;
    lampMat.color.setHex(stage===8?0x3effc4:stage===5?0xffb633:0xff3523).multiplyScalar(flash);
    relay.visible=stage===4;lounge.visible=true;
    glow.position.set(p.x,plane?4.97:5.15,p.z);
    glow.intensity=low||!active||stage===8?0:(plane?4.5:2.1)*flash;
    arch.visible=gate||stage>=5;arch.position.set(-6,0,-19.5);
    arch.scale.z=stage>=5?1:Math.max(.05,opening);
    stop.visible=stage===6&&boarding<2;
    stop.position.set(2.76,3.94,-30.1-opening*3.7);
    section.visible=stop.visible;
    cases.forEach((m,i)=>{
      m.visible=plane;
      if(!plane)return;
      const t=calm?1:Math.min(1,Math.max(0,interlude*1.13-i*.1));
      m.position.set(-3+i*1.53+Math.sin(i)*t,5.03-2*t*t,-30.1+(i%2?1:-1)*(1.18-.43*t));
      m.rotation.set(t*1.37,i*.38,t*.41);
    });
  };
  // Ordinary paths are derived from the mission clock. Only a person who
  // yielded can be somewhere else when a landing checkpoint is written.
  paintWorld.snapshot=()=>{
    if(crowd.visible&&delayed.some(Boolean))
      return positions.flatMap(({x,z},i)=>delayed[i]?[[i,x,z]]:[]);
  };
  paintWorld.restore=(saved,story,clock)=>{
    delayed.fill(0);last=-1;lastStory=null;
    if(!Array.isArray(saved))return;
    for(const row of saved.slice(0,positions.length)){
      if(!Array.isArray(row)||row.length!==3||!row.every(Number.isFinite))continue;
      const [i,x,z]=row;
      if(!Number.isInteger(i)||i<0||i>5&&i!==12||x< -15.58||x>5||z<5.63||z>15)continue;
      positions[i].x=x;positions[i].z=z;delayed[i]=1;
      lastStory=story;lastClock=clock;
    }
  };
  paintWorld.evacuate=boardingEvacuation.move;
  paintWorld.safe=boardingEvacuation.safe;
  paintWorld.crowd=()=>crowd.visible?positions:[];
  return paintWorld;
};
