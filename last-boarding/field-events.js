'use strict';
// Shared transforms for the vehicle, moving cover, couriers, markers and navigation.
window.boardingField=(()=>{
  const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>clamp(v)**2*(3-2*clamp(v));
  const clampTurn=(v,a,b)=>a+(b-a)*ease(v);
  // The service lift has one pressure valve. Its lamp, HUD and damage share the mission clock.
  const service={
    x:19.63,z:-18.19,exitX:-26.17,exitZ:-15.63,
    open(stage,s){
      return stage===4&&!s.sector&&s.route==='cafe'&&!!s.pass&&!s.towerDone&&!s.gate&&!s.sorted&&!s.serviceUsed;
    },
    phase(s,t){
      const elapsed=Math.max(0,t-(s.serviceAt||0))%4.6;
      const hot=elapsed<2;
      return {hot,left:Math.ceil(((hot?2:4.6)-elapsed)*10)/10,damage:hot?[18,32,46][s.level]:0};
    },
    atDoor(p){return Math.abs(p.x-this.x)<.71&&p.z< -17.91&&p.z>=-18.57;},
    cross(stage,s,p,t){
      if(!this.open(stage,s)||!this.atDoor(p)||p.hp<=0)return null;
      const {damage}=this.phase(s,t);
      p.hp=Math.max(0,p.hp-damage);
      if(!p.hp)return {damage,lost:true};
      s.serviceUsed=true;s.staffEntry='service';s.doorGreen=s.doorGreen||t;
      Object.assign(p,{x:this.exitX,z:this.exitZ,yaw:-Math.PI+.2,pitch:0,vx:0,vz:0,lean:0,moving:0,sprint:0});
      return {damage,lost:false};
    }
  };
  function trolley(s,t,stage,calm){
    if(stage===2){
      const k=calm?1:ease((t-s.alarm-1.3)/6.3);
      return {x:10.37-k*12.34,z:11.43+.32*Math.sin(k*Math.PI),w:1.24,d:.72};
    }
    if(stage===4&&s.sector==='apron'&&!calm){
      const age=t-s.entered,pass=t-s.chiefAt;
      if(age<5.8)return {x:-18+age*6.3,z:-893.82,w:1.73,d:1};
      if(pass<5.5)return {x:20-pass*3.7,z:-914.22,w:1.73,d:1};
    }
    if(stage===4&&s.sector==='hall'&&s.restartAt&&!calm&&t-s.restartAt<3.6)
      return {x:-10+(t-s.restartAt)*6,z:-616.77,w:1.74,d:1};
    if(stage===4&&!s.sector&&s.route==='cafe'&&s.shelfAt){
      return {x:20.88,z:-15.21-1.88*ease((t-s.shelfAt-1.6)/4),w:.67,d:.82};
    }
    if(stage===6&&s.turbulence){
      return {x:5.92-11.71*ease((t-s.turbulence)/3.8),z:-29.71,w:.73,d:.49};
    }
  }
  function obstacles(a,p,s,t,stage,foes,partner,crowd,calm){
    const hard=[],people=[];
    const cart=trolley(s,t,stage,calm);
    if(cart)hard.push(cart);
    if(!s.sector&&stage<4)for(const x of [-12,-9.5,-3.7])hard.push({x,z:12.45,w:.48,d:1.12});
    if(!s.sector&&stage===4)hard.push({x:-11,z:-16.81,w:2.5,d:.77});
    const add=(o,r=.59)=>{
      if(o&&Math.hypot(o.x-a.x,o.z-a.z)<5)people.push({x:o.x,z:o.z,w:r,d:r});
    };
    add(p,.67);add(partner);
    for(const f of foes)if(f.mesh.visible&&f.hp>0)add(f);
    if(!s.sector&&stage<=2)for(const o of crowd)add(o);
    return {hard,people};
  }
  function ridePose(r){
    // Traverse the east-west service road, arc between the pallets and turn north.
    const t=r.elapsed;
    if(t<4.3)Object.assign(r,{x:-7.9+9.25*ease(t/4.3),z:-895.99,yaw:Math.PI/2});
    else if(t<5.65){
      const u=ease((t-4.3)/1.35)*Math.PI/2;
      Object.assign(r,{x:1.35+1.9*Math.sin(u),z:-897.89+1.9*Math.cos(u),yaw:Math.PI/2-u});
    }else Object.assign(r,{x:3.25,z:-897.89-10.11*ease((t-5.65)/4.5),yaw:0});
    return r;
  }
  function drive(s,p,dt,t,sound,stamp){
    const r=s.ride,age=t-r.start;
    const stop=r.elapsed>=6.61&&age<9.38;
    if(stop&&!r.warned){r.warned=true;stamp('QUERVERKEHR   /   FLANKE DECKEN');sound(414,302,.47,.073);}
    if(!stop)r.elapsed=Math.min(10.91,r.elapsed+dt);
    r.exit=ease((r.elapsed-10.15)/.76);
    const yaw=r.yaw;
    ridePose(r);
    p.yaw+=r.yaw-yaw;
    const blend=ease(age/.73);
    p.x=r.fromX*(1-blend)+(r.x-.43*Math.cos(r.yaw)-r.exit*1.07)*blend;
    p.z=r.fromZ*(1-blend)+(r.z-.43*Math.sin(r.yaw))*blend;
    p.moving=p.sprint=p.vx=p.vz=0;
    if(t>=r.motor){sound(stop?64:91,stop?62:125,.33,.033);r.motor=t+.29;}
    return r.elapsed>=10.91;
  }
  function bagZ(s,t){return -613.25+17.12*ease((t-s.entered)/6.7);}
  function task(stage,s,p,t,foes){
    if(stage===2&&!s.evacuated&&s.chase){
      if(!s.documents){
        const f=foes.find(f=>f.cue==='runner');
        return [f.hp>0?'Kurier stoppen oder einholen':'Die Frachtpapiere aufnehmen',f.x,f.z,1.65];
      }
      if(!s.bypass)return ['Notausgang am grünen Taster öffnen',1.67,5.56,1.26];
    }
    if(stage===4&&s.sector==='tower'&&s.beat===2&&t<s.defendUntil)
      return ['Radar verteidigen · '+Math.ceil(s.defendUntil-t)+' s',1,-300.67,1.5];
    if(stage===4&&s.sector==='hall'&&s.beat===0)return ['Goldenen Koffer am linken Band verfolgen',-5.29,bagZ(s,t)+1.43,1.42];
    if(s.ride?.active)return ['Auf dem Schlepper die Flanken sichern',3.25,-908,1];
    if(stage===4&&!s.sector&&!s.route)return ['Wähle links die Lounge oder rechts das Café',0,-7.46,1];
    if(stage===4&&s.gate&&!s.called)return ['Rechts den letzten Aufruf auslösen',-2.43,-17.75,1.36];
    if(stage===6&&s.turbulence&&!s.intercept&&s.button)return ['Ted sichert den Vorhang · Deckung geben',2,-30.13,1];
    if(stage===8)return ['Ted den goldenen Koffer übergeben',-5.94,-30.1,1.38];
  }
  // Entry routes have their own lanes while the evacuation keeps the player
  // downstairs. The destination remains the patrol origin in the flight book.
  function approach(f){
    if(f.stage===2&&f.cue!=='runner'){
      const side=f.event==='evac'?(f.role==='ground'?1:-1):f.cue==='exit'?-1:Math.sign(f.start);
      const lane=side*(side<0?1.12:.88);
      return [[side*3.43,-6.54],[lane,-5.54],[lane,3.67],[lane,5.6],[side*2.08,6.05]];
    }
    if(f.event==='gate'){
      if(f.role==='crew')return [[4.4,-6.8],[2.27,-7.55],[.26,-10.35]];
      return [[-18.62,-10.42],[-15.12,-10.42],[-12.2,-10.26]];
    }
    // The first leg starts in a side aisle, never at the patrol position.
    // Keep routes deterministic so a saved entry index addresses the same point.
    const arrivals={
      shelf:[[24.14,-17.89],[24.1,-15.04],[19.58,-15.04]],
      return:[[-18.8,-10.42],[-15.12,-10.42]],
      lounge:[[-15.22,-17.96],[-14.39,-15.45]],
      black:[[-4.56,-297.59],[-3.72,-297.86]],
      relay:[[-.99,-294.79],[-.99,-296.65]],
      belt:[[-5.27,-593.96],[-3.8,-594.29]],
      jam:[[5.24,-618.14],[5.24,-611.82]],
      truck:[[-13.31,-896.61],[-13.3,-898.45]],
      taxi:[[10.28,-894.95],[7.62,-894.95]],
      chief:[[12.94,-915.57],[3.75,-915.57]],
      convoy:[[12.39,-907.78],[6.11,-907.78]],
      bridge:[[-7.01,-29.94],[-6.07,-29.94],[-6.05,-28.13]]
    };
    const route=arrivals[f.cue];
    if(route){route.push([f.start,f.originZ]);return route;}
    return null;
  }
  function enter(f,dt,t,s,p,foes=[],walkable=()=>true){
    if(!f.entry)return false;
    if(dt<=0)return true;
    const route=f.approach,point=route[f.entry],b=f.brain;
    const dx=point[0]-f.x,dz=point[1]-f.z,d=Math.hypot(dx,dz);
    const waiting=f.stage===2&&f.entry===3&&s.chase&&(!s.bypass||t-s.bypass<.46);
    const ahead=o=>Math.hypot(f.x-o.x,f.z-o.z)<.95&&(o.x-f.x)*dx+(o.z-f.z)*dz>0;
    const occupied=ahead(p);
    const queue=foes.some(o=>o!==f&&o.mesh.visible&&o.hp>0&&ahead(o));
    // The player cannot use the escalator until the evacuation ends. Only
    // this leg is exempt from the player's walking grid. All other doors apply.
    const step=Math.min(1,.08/Math.max(.001,d));
    const locked=f.stage!==2&&!walkable(f.x+dx*step,f.z+dz*step);
    b.blockedByPlayer=!waiting&&!locked&&occupied;
    const pace=waiting||occupied||locked||queue||b.stagger>t?0:Math.min(f.stage===2?2.78:2.42,d/dt);
    const fraction=pace*dt/Math.max(.00001,d);
    f.x+=dx*fraction;f.z+=dz*fraction;
    const yaw=(occupied?Math.atan2(p.x-f.x,p.z-f.z):Math.atan2(dx,dz))-f.mesh.rotation.y;
    f.mesh.rotation.y+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*Math.min(1,dt*10);
    f.motion+=(Number(pace>0)-f.motion)*Math.min(1,dt*11);
    if(!b.blockedByPlayer){f.wait=1.04;f.alert=f.locked=f.lineClear=false;}
    else b.gaze=0;
    if(d-pace*dt<.001&&++f.entry===route.length){
      f.entry=0;b.destX=f.x;b.destZ=f.z;b.think=f.nextSight=0;
      b.mode='return';b.stop=t+.12;
      if(f.stage===2&&!f.event&&!f.cue)b.postUntil=t+9;
    }
    return true;
  }
  function courier(f,t,s){
    if(f.cue==='runner'&&!s.documents){
      const u=clamp((t-s.alarm-2.7)/5.55);
      f.x=clampTurn(u,2.5,-11.41);f.z=6.05;f.mesh.rotation.y=-Math.PI/2;
      f.motion=u<1?1:0;f.wait=1.12;return true;
    }
    if(f.cue==='climb'&&t-s.shutters<4.85){
      const u=clamp((t-s.shutters)/4.85);
      f.x=1.1;f.z=2.1-8.37*u;f.mesh.rotation.y=Math.PI;f.motion=.91;f.wait=1.4;return true;
    }
    return false;
  }
  return {task,approach,enter,courier,obstacles,ridePose,drive,trolley,bagZ,service};
})();
