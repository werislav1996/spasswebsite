'use strict';
// Terminal characters use the same floor boundaries as the player. Navigation never
// crosses a chapter boundary. Only the two large halls need a routing grid.
window.createAirportAI=function({foes,walkable,sight,visible=sight,reserved=()=>false}){
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  const roles={
    // pace, personal space, movement radius, rhythm
    security:[1.28,4.4,5.6,1.85],police:[1.57,3.8,6.8,1.31],
    ground:[2.05,2.6,7.3,1.12],crew:[1.44,5.1,5.8,1.65],
    heavy:[.91,3.65,3.6,2.14],elite:[1.93,3.15,7.4,1.03],
    captain:[1.65,3,4,1]
  };
  const floors=new Map(),sectorNav=window.boardingNavigation?.(walkable);
  function floor(lower){
    if(floors.has(lower))return floors.get(lower);
    const x0=-15.5,z0=lower?4.5:-18.5,w=lower?63:87,h=lower?31:27,n=w*h;
    const x=i=>x0+(i%w)*.5,z=i=>z0+Math.floor(i/w)*.5;
    const open=new Uint8Array(n),prev=new Int16Array(n),queue=new Int16Array(n);
    for(let i=0;i<n;i++)open[i]=+walkable(x(i),z(i));
    const neighbors=[-1,1,-w,w];
    function nearest(px,pz){
      const u=clamp(Math.round((px-x0)*2),0,w-1),v=clamp(Math.round((pz-z0)*2),0,h-1);
      const cell=v*w+u;
      if(open[cell])return cell;
      let best=Infinity,found=-1;
      for(let i=0;i<n;i++)if(open[i]){
        const d=(px-x(i))**2+(pz-z(i))**2;
        if(d<best){best=d;found=i;}
      }
      return found;
    }
    function route(f,px,pz,path){
      path.length=0;
      const start=nearest(f.x,f.z),target=nearest(px,pz);
      if(start<0||target<0)return;
      prev.fill(-1);prev[start]=start;queue[0]=start;
      let tail=1,best=start,score=Infinity;
      for(let head=0;head<tail;head++){
        const cell=queue[head],d=(x(cell)-px)**2+(z(cell)-pz)**2;
        if(d<score){best=cell;score=d;}
        if(cell===target)break;
        for(const offset of neighbors){
          const next=cell+offset;
          if(!open[next]||prev[next]!==-1||Math.abs(x(next)-x(cell))>.51)continue;
          prev[next]=cell;queue[tail++]=next;
        }
      }
      // Retain corners, not a waypoint at every half metre.
      let last=0;
      for(let i=best;i!==start;i=prev[i]){
        const step=i-prev[i];
        if(last!==step)path.push(i);
        last=step;
      }
      if(path.length&&!sight(f.x,f.z,x(path.at(-1)),z(path.at(-1))))path.push(start);
    }
    const grid={route,x,z};floors.set(lower,grid);return grid;
  }
  let nextCall=0;
  function reset(){
    nextCall=0;floors.clear();
    foes.forEach((f,id)=>{
      const [speed,space,radius,period]=roles[f.role]||roles[f.role==='commander'?'elite':'crew'];
      f.brain={id,speed,space,radius,period,mode:'patrol',side:id%2?1:-1,
        active:false,think:0,change:0,stop:0,route:[],vx:0,vz:0,
        destX:f.start,destZ:f.originZ,lastX:f.start,lastZ:f.originZ,
        remember:0,assist:0,signal:0,listen:0,stagger:0,blocked:0,callAfter:0,cycle:0,
        gaze:0,lean:0,gesture:0,rest:0};
      f.brain.capacity=f.role==='heavy'?6:f.role==='elite'?4:3;
      Object.assign(f.brain,{rounds:f.brain.capacity,reloadStart:0,reloadUntil:0,pressure:0,duck:0,peek:0,step:0,
        postUntil:0,postSide:0,postZ:0,flank:0,holdUntil:0,blockedByPlayer:false});
      f.hitZone='torso';f.entry=0;f.encountered=false;f.marked=0;f.motion=0;f.lineClear=false;f.nextSight=0;f.spoken=false;f.voiceUntil=0;
    });
  }
  function bounds(f){
    if(f.sector)return boardingOperation.bounds(f.sector);
    if(f.captain||f.event==='cabin')return [-10.8,f.captain?10.54:2.1,-30.49,-29.71];
    if(f.stage===5)return [-6.91,-5.09,-27.45,-19.4];
    if(f.originZ>0)return [-15.5,15.5,4.5,19.5];
    if(f.start>15.6)return [14,26.9,-18.5,-5.5];
    return [-15.5,15.45,-18.5,-5.5];
  }
  function plan(f,px,pz){
    const b=f.brain,[l,r,t,d]=b.limits;
    const scale=Math.min(1,b.radius/Math.max(.001,Math.hypot(px-f.start,pz-f.originZ)));
    b.destX=clamp(f.start+(px-f.start)*scale,l,r);
    b.destZ=clamp(f.originZ+(pz-f.originZ)*scale,t,d);
    b.route.length=0;b.blocked=0;
    b.corners=null;
    if(f.sector&&sectorNav&&!sectorNav.clear(f.x,f.z,b.destX,b.destZ))
      b.corners=sectorNav.route(f.x,f.z,b.destX,b.destZ);
    if(f.stage>=5||f.sector)return;
    if(walkable(b.destX,b.destZ)&&sight(f.x,f.z,b.destX,b.destZ))return;
    b.grid=floor(f.originZ>0);
    b.grid.route(f,b.destX,b.destZ,b.route);
    if(b.route.length){
      b.destX=b.grid.x(b.route[0]);b.destZ=b.grid.z(b.route[0]);
    }else{b.destX=f.x;b.destZ=f.z;}
  }
  function remember(f,t,level,p){
    const b=f.brain;
    b.lastX=p.x;b.lastZ=p.z;b.remember=t+[1.85,3.3,4.6][level];b.assist=0;
    if(f.stage>=5||t<b.callAfter||t<nextCall||b.mode==='respond')return;
    b.callAfter=t+6;
    let friend=null,best=8.5;
    for(const mate of foes){
      if(mate===f||mate.entry||!mate.mesh.visible||mate.hp<=0||mate.lineClear||mate.brain.remember>t)continue;
      const d=Math.hypot(mate.x-f.x,mate.z-f.z);
      if(d<best&&Math.sign(mate.originZ)===Math.sign(f.originZ)){best=d;friend=mate;}
    }
    if(!friend)return;
    const m=friend.brain;
    nextCall=t+[4.5,3,2.25][level];
    // Turn toward the colleague for the hand signal, then return to the current gaze.
    b.colleague=Math.atan2(friend.x-f.x,friend.z-f.z);
    m.colleague=Math.atan2(f.x-friend.x,f.z-friend.z);
    b.signal=t+.66;m.listen=t+.49;m.assist=t+1.75;m.remember=t+[2.1,3.1,4.3][level];
    m.lastX=f.x;m.lastZ=f.z;m.think=t+.21;
  }
  // During evacuation a guard crosses behind the counter rail while the
  // ground crew uses the open side. Each post is reached through navigation.
  function checkIn(f,t){
    const b=f.brain;
    if(t>=b.postUntil||b.mode==='search')return false;
    if(b.blocked>.34){b.postUntil=0;return false;}
    if(f.role==='ground'){
      if(t>b.postUntil-6.2)return false;
      if(b.mode!=='sweep'){b.mode='sweep';plan(f,3.42,10.48);}
      return true;
    }
    if(f.role!=='security')return false;
    if(!b.postZ)b.postZ=b.lastZ>9.2?8.11:10.27;
    if(b.mode!=='counter'||b.postSide!==b.side){
      const x=b.side<0?-4.55:-3.53;
      if(!walkable(x,b.postZ))return false;
      plan(f,x,b.postZ);b.mode='counter';b.postSide=b.side;
    }
    if(t>b.postUntil-4&&!f.lineClear&&!b.lowCover){b.postUntil=0;return false;}
    return true;
  }
  // Choose a maximum of one flanker per nearby group. A blocked lateral
  // path tries the opposite side, then hands off to the normal grid search.
  function pair(f,t,dx,dz,d){
    const b=f.brain;
    if(f.stage>=5||d<3.7||d>13.5||t-b.joined<.5||t<b.holdUntil)return false;
    let anchor=null,runner=null;
    for(const other of foes){
      if(!other.brain.active||!other.lineClear||other.entry||other.captain||other.cue==='runner'||
         Math.hypot(f.x-other.x,f.z-other.z)>9)continue;
      if(['security','heavy','police'].includes(other.role))anchor??=other;
      if(other.role==='elite'||other.role==='ground'&&!runner)runner=other;
    }
    if(!anchor||!runner||f!==anchor&&f!==runner)return false;
    if(f===anchor){b.mode='hold';plan(f,f.x,f.z);return true;}
    if(b.mode==='flank'&&b.lastCycle===b.cycle&&b.blocked<.24&&sight(f.x,f.z,b.destX,b.destZ))return true;
    for(const side of [b.side,-b.side]){
      const arc=side*(f.role==='elite'?2.93:2.21),forward=Math.min(2.32,d-b.space);
      const x=f.x+(forward*dx+arc*dz)/d,z=f.z+(forward*dz-arc*dx)/d;
      if(!walkable(x,z)||!sight(f.x,f.z,x,z))continue;
      if(Math.hypot(x-anchor.x,z-anchor.z)<1.57||Math.hypot(x-f.start,z-f.originZ)>b.radius)continue;
      b.mode='flank';b.lastCycle=b.cycle;b.flank=side;plan(f,x,z);return true;
    }
    b.holdUntil=t+.92;b.flank=0;return false;
  }
  function decide(f,t,level){
    const b=f.brain;
    b.think=t+[.42,.32,.25][level]+.03*(b.id%4);
    if(b.stagger>t)return;
    if(b.coverUntil>t&&b.blocked<=.32)return;
    if(checkIn(f,t))return;
    if(b.lowCover&&b.blocked<.24&&(b.pressure>t||b.reloadUntil>t||b.peek>t&&Math.hypot(b.vx,b.vz)<.42)){
      b.mode='peek';plan(f,f.x,f.z);return;
    }
    if(f.lineClear){
      if((f.hp<=f.maxHp*.6||b.pressure>t)&&t>=(b.retreatAfter||0)&&f.stage<5){
        b.retreatAfter=t+4.2;
        for(const side of [b.side,-b.side]){
          for(let i=0;i<8;i++){
            const theta=i*Math.PI/4,px=f.x+2.7*Math.sin(theta)*side,pz=f.z+2.7*Math.cos(theta);
            if(!walkable(px,pz)||visible(b.lastX,b.lastZ,px,pz)||!sight(px,pz,f.x,f.z))continue;
            plan(f,px,pz);b.mode='cover';b.coverUntil=t+2.2;return;
          }
        }
      }
      const dx=b.lastX-f.x,dz=b.lastZ-f.z,d=Math.max(.05,Math.hypot(dx,dz));
      if(t>=b.change){
        b.side*=-1;b.change=t+b.period*(1+.1*Math.sin(++b.cycle*1.7+b.id));
      }
      const space=b.space+(.45-level*.4);
      // Let the nearest cast members take the lead. Others stay at their post
      // instead of piling up on a single spot in the narrow concourse.
      let ahead=0;
      if(f.stage<5&&d>space+1.2){
        for(const mate of foes){
          if(mate===f||!mate.brain.active||!mate.lineClear)continue;
          const distance=Math.hypot(mate.x-b.lastX,mate.z-b.lastZ);
          if(distance<d-.25||Math.abs(distance-d)<=.25&&mate.brain.id<b.id)ahead++;
        }
      }
      const limit=[1,2,3][level];
      if(pair(f,t,dx,dz,d))return;
      if(ahead>=limit){
        b.mode='watch';plan(f,f.start,f.originZ);
      }else if(d>space+1.2){
        b.mode='follow';
        const lane=b.side*(f.role==='ground'?1.7:f.role==='elite'?1.3:.64);
        plan(f,b.lastX+(-space*dx+lane*dz)/d,b.lastZ+(-space*dz-lane*dx)/d);
      }else if(d<space*.62){
        b.mode='yield';plan(f,f.x-dx/d*1.75,f.z-dz/d*1.75);
      }else if(f.role==='heavy'||f.role==='security'||(f.role==='crew'&&b.cycle%2)){
        b.mode='hold';plan(f,f.x,f.z);
      }else if(b.mode!=='cross'||b.lastCycle!==b.cycle||b.blocked>.25){
        b.mode='cross';b.lastCycle=b.cycle;
        const arc=b.side*(f.role==='elite'?2.15:1.42);
        plan(f,f.x+arc*dz/d,f.z-arc*dx/d);
      }
      return;
    }
    if(b.remember>t){
      const mode=b.assist>t?'respond':'search';
      if(b.mode!==mode||b.blocked>.24){b.mode=mode;plan(f,b.lastX,b.lastZ);}
      return;
    }
    if(b.mode!=='patrol'&&b.mode!=='return'){
      b.mode='return';plan(f,f.start,f.originZ);
    }
    const arrived=Math.hypot(f.x-b.destX,f.z-b.destZ)<.22;
    if((arrived&&t>=b.stop)||b.blocked>.28){
      b.mode='patrol';b.side*=-1;b.cycle++;
      const depth=Math.sin(b.id*1.91+b.cycle*2.3);
      plan(f,f.start+b.side*f.range,f.originZ+depth*(f.stage===5?1.52:.77));
      b.stop=t+1.65+b.period;
    }
  }
  function move(f,dt,t,level,p,travellers){
    const b=f.brain;
    let tx=b.destX,tz=b.destZ;
    if(b.corners){
      while(b.corners.length&&Math.hypot(b.corners[0][0]-f.x,b.corners[0][1]-f.z)<.14)b.corners.shift();
      if(b.corners.length)[tx,tz]=b.corners[0];
    }
    while(b.route.length){
      const i=b.route.at(-1);
      tx=b.grid.x(i);tz=b.grid.z(i);
      if(Math.hypot(tx-f.x,tz-f.z)>.085)break;
      b.route.pop();
    }
    const dx=tx-f.x,dz=tz-f.z,d=Math.hypot(dx,dz);
    const rhythm=f.role==='ground'&&b.mode==='follow'?(b.change-t<.32?.48:1.16):1;
    const pace=b.speed*rhythm*(b.mode==='patrol'?.55:b.mode==='search'?.77:1)*[.86,1,1.09][level];
    const settle=b.stagger>t||b.listen>t||b.signal>t;
    const speed=settle||d<.063?0:Math.min(pace,d*5.3);
    let vx=speed?dx*speed/d:0,vz=speed?dz*speed/d:0;
    for(const other of foes){
      if(other===f||!other.mesh.visible||other.hp<=0)continue;
      const u=f.x-other.x,v=f.z-other.z,gap=Math.hypot(u,v);
      if(gap<1.18&&gap>.001){
        const push=(1.18-gap)*1.84/gap;vx+=u*push;vz+=v*push;
      }
    }
    // The evacuation lane already bends around the guards. Give a traveller
    // who is passing in front of a moving guard the right of way as well.
    if(f.stage===2&&travellers){
      for(const guest of travellers){
        const x=f.x-guest.x,z=f.z-guest.z,d2=x*x+z*z;
        if(d2>=.94*.94||d2<.0001)continue;
        const gap=Math.sqrt(d2),weight=(.94-gap)*2.82/gap;
        vx+=x*weight;vz+=z*weight;
      }
    }
    const ux=f.x-p.x,uz=f.z-p.z,gap=Math.hypot(ux,uz);
    if(gap<1.1&&gap>.001){vx+=ux*(1.1-gap)*2/gap;vz+=uz*(1.1-gap)*2/gap;}
    const gain=1-Math.exp(-dt*(settle?16:9));
    b.vx+=(vx-b.vx)*gain;b.vz+=(vz-b.vz)*gain;
    const [l,r,top,bottom]=b.limits;
    const x=clamp(f.x+dt*b.vx,l,r),z=clamp(f.z+dt*b.vz,top,bottom),oldX=f.x,oldZ=f.z;
    // A transient crossing must not become part of the cached floor grid.
    if(!reserved(x,f.z)&&walkable(x,f.z))f.x=x;else b.vx=0;
    if(!reserved(f.x,z)&&walkable(f.x,z))f.z=z;else b.vz=0;
    const actual=Math.hypot(f.x-oldX,f.z-oldZ)/Math.max(.0001,dt);
    b.blocked=speed>.45&&actual<.16?b.blocked+dt:0;
    if(b.blocked>.44)b.think=0;
    f.motion+=(Math.min(1,actual/1.15)-f.motion)*gain;
  }
  function captain(f,t,story,p){
    const b=f.brain;
    const mode=story.lastCall?'cockpit':story.intercept?'aisle':'curtain';
    if(b.mode!==mode){
      b.mode=mode;b.change=0;b.side*=-1;
      b.signal=mode==='cockpit'?0:t+.32;
    }
    if(t<b.change)return;
    b.side*=-1;
    b.change=t+(mode==='curtain'?1.69:mode==='aisle'?1.12:.91);
    b.speed=mode==='cockpit'?4.7:mode==='aisle'?2.15:1.32;
    const x=mode==='cockpit'?10.54:mode==='aisle'?clamp(p.x+3.5,4.9,7.35):7.52+b.side*.86;
    plan(f,x,f.originZ+b.side*.35);
  }
  function update(dt,t,level,p,story,travellers){
    // Sample all active characters first, so group decisions don't depend on array order.
    for(const f of foes){
      const b=f.brain;
      if(f.hp<=0||!f.mesh.visible){
        if(b.active){
          b.active=false;b.remember=b.signal=b.listen=b.assist=0;
          f.lineClear=f.alert=f.locked=false;f.burst=0;
        }
        continue;
      }
      if(!b.active){
        b.active=true;b.joined=t;b.limits=bounds(f);b.think=f.nextSight=b.change=0;
        b.vx=b.vz=0;b.mode='patrol';b.route.length=0;
        b.destX=f.x;b.destZ=f.z;b.stop=0;
        f.wait=Math.max(f.wait,1.04+(b.id%3)*.16);
      }
      if(b.reloadUntil&&t>=b.reloadUntil){b.rounds=b.capacity;b.reloadStart=b.reloadUntil=0;}
      b.observed=(!f.entry||b.blockedByPlayer)&&t>=f.nextSight;
      if(b.observed){
        const old=f.lineClear,dist=Math.hypot(p.x-f.x,p.z-f.z);
        // The high ray tests the next peek. The current ray sees only as far
        // as the standing or crouched guard can see from that pose.
        const up=dist<=16&&visible(p.x,p.z,f.x,f.z);
        b.lowCover=up&&f.stage<5&&!f.entry&&!visible(p.x,p.z,f.x,f.z,.84);
        if(b.lowCover&&!b.peek)b.peek=t+.85;
        if(!b.lowCover)b.peek=0;
        f.lineClear=up&&(b.duck<.28||visible(p.x,p.z,f.x,f.z,1.39-b.duck*.51));
        f.nextSight=t+(dist>20?.48:.075)+(b.id%4)*.009;
        if(old!==f.lineClear)b.think=0;
      }
    }
    for(const f of foes){
      const b=f.brain;
      if(!b.active)continue;
      if(f.entry&&window.boardingField.enter(f,dt,t,story,p,foes,walkable))continue;
      if(window.boardingField?.courier(f,t,story))continue;
      if(b.observed&&f.lineClear)remember(f,t,level,p);
      // The clock continues during a crouch. Near misses restart the short
      // duck, but reloading ends before the next exposure and shot.
      const takingCover=b.lowCover&&(b.pressure>t||b.reloadUntil>t||
        (b.peek>t&&Math.hypot(b.vx,b.vz)<.42));
      b.duck+=(Number(takingCover)-b.duck)*(1-Math.exp(-dt*12));
      if(f.captain)captain(f,t,story,p);
      else if(t>=b.think)decide(f,t,level);
      move(f,dt,t,level,p,travellers);
      const looking=b.mode==='search'||b.mode==='respond';
      const angle=f.lineClear?Math.atan2(b.lastX-f.x,b.lastZ-f.z):
        f.motion>.12?Math.atan2(b.vx,b.vz):looking?Math.atan2(b.lastX-f.x,b.lastZ-f.z):f.mesh.rotation.y;
      const delta=angle-f.mesh.rotation.y;
      f.mesh.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*8);
      const smooth=Math.min(1,dt*8);
      const exchange=(b.listen>t||b.signal>t)&&Number.isFinite(b.colleague);
      const bearing=exchange?b.colleague-angle:0;
      const glance=exchange?clamp(Math.atan2(Math.sin(bearing),Math.cos(bearing)),-.67,.67):
        looking?.49*Math.sin(4*t+b.id):f.lineClear?0:.19*Math.sin(t*2+b.id);
      b.gaze+=(glance-b.gaze)*smooth;
      b.lean+=(clamp((b.vx*Math.cos(angle)-b.vz*Math.sin(angle))*.11,-.2,.2)-b.lean)*smooth;
      b.gesture+=((b.signal>t?1:b.listen>t?-.85:0)-b.gesture)*smooth;
    }
  }
  function react(f,t){
    const b=f.brain;
    if(!f.hp||f.captain||t<b.rest)return;
    b.stagger=Math.max(b.stagger,t+(f.role==='heavy'?.11:.24));b.rest=t+1.65;
    if(f.role==='elite'||f.role==='ground')b.mode='recover';
    b.side*=-1;b.change=t+b.period;b.think=b.stagger;b.lastCycle=-1;
  }
  reset();
  function noise(at,t,radius){
    for(const f of foes){
      const b=f.brain;
      if(!b.active||f.lineClear||Math.hypot(f.x-at.x,f.z-at.z)>radius)continue;
      // Hearing gives a coarse search area. A fresh sighting remains stronger.
      if(b.remember>t)continue;
      b.lastX=Math.round(at.x/2)*2;b.lastZ=Math.round(at.z/2)*2;
      b.remember=t+2.6;b.think=t+.2;b.mode='heard';
    }
  }
  // A near miss supplies the impact location only. Preserve a recent visual
  // observation rather than disclosing where the shooter has moved since.
  function impact(at,t){
    for(const f of foes){
      const b=f.brain;
      if(!b.active||!f.hp||f.captain||f.entry||f.cue==='runner'||t<b.pressure-.42)continue;
      if(Math.hypot(f.x-at.x,f.z-at.z)>1.68||Math.abs((f.mesh.position?.y??at.y)-at.y)>1.48)continue;
      b.pressure=t+.82;b.side*=-1;b.peek=t+.86;b.think=t;
      if(!f.lineClear&&b.remember<=t){
        b.lastX=at.x;b.lastZ=at.z;b.remember=t+2.06;b.mode='heard';
      }
    }
  }
  function fired(f,t){
    const b=f.brain;
    if(b.rounds<=0||b.reloadUntil>t)return;
    if(b.lowCover)b.peek=t+1.09;
    if(--b.rounds===0){
      b.reloadStart=t+.13;b.reloadUntil=b.reloadStart+(f.role==='heavy'?2.31:f.role==='elite'?1.31:1.72);
      f.locked=f.alert=false;f.burst=0;f.wait=.51;
    }
  }
  // Preserve local decisions and timers. Grid cells are regenerated against restored doors.
  const actorKeys=['x','z','entry','wait','arrived','fall','reaction','reactSide','marked','encountered','spoken','burst'];
  const brainKeys=['mode','side','cycle','change','remember','lastX','lastZ','assist','signal','listen','stagger',
    'retreatAfter','coverUntil','destX','destZ','vx','vz','colleague','callAfter','stop',
    'joined','rounds','reloadStart','reloadUntil','pressure','duck','peek','postUntil','postSide','postZ','flank','holdUntil'];
  const pick=(item,keys)=>Object.fromEntries(keys.filter(k=>item[k]!=null).map(k=>[k,item[k]]));
  function snapshot(){
    return foes.map(f=>f.encountered||f.arrived?{...pick(f,actorKeys),yaw:f.mesh.rotation.y,ai:pick(f.brain,brainKeys)}:null);
  }
  function restore(saved){
    if(!Array.isArray(saved))return;
    foes.forEach((f,i)=>{
      const c=saved[i];if(!c||!c.ai||![c.x,c.z,c.yaw].every(Number.isFinite))return;
      const b=f.brain;
      for(const k of actorKeys)if(Number.isFinite(c[k])||typeof c[k]==='boolean')f[k]=c[k];
      for(const k of brainKeys)if(Number.isFinite(c.ai[k])||k==='mode'&&typeof c.ai[k]==='string')b[k]=c.ai[k];
      if(!Number.isInteger(b.rounds)||b.rounds<0||b.rounds>b.capacity||!b.rounds&&!b.reloadUntil)b.rounds=b.capacity;
      if(!Number.isInteger(f.entry)||!f.approach||f.entry<0||f.entry>=f.approach.length)f.entry=0;
      f.mesh.rotation.y=c.yaw;b.limits=bounds(f);b.active=true;b.think=0;
      if(f.hp&&!f.entry&&walkable(f.x,f.z))plan(f,b.destX,b.destZ);
    });
  }
  return {reset,update,react,noise,impact,fired,snapshot,restore};
};
