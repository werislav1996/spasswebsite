'use strict';
// The simulation owns Ted. No camera, Three.js objects or screen visibility enter this module.
window.boardingTed=function({walkable,floorAt,obstacles,foes,sight,assist,stepSound,reserved=()=>false}){
  const a={},angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
  const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
  let people=[],hard=[],avoid=false;
  const blocked=(x,z,items)=>items.some(o=>Math.abs(x-o.x)<o.w&&Math.abs(z-o.z)<o.d);
  const open=(x,z)=>walkable(x,z)&&!reserved(x,z)&&!blocked(x,z,hard)&&(!avoid||!blocked(x,z,people));
  const nav=window.boardingNavigation(open);
  const dist=(x,z)=>Math.hypot(a.x-x,a.z-z);
  function reset(x,z,yaw=0,saved){
    people=[];hard=[];avoid=false;
    Object.assign(a,{x,z,y:floorAt(z,x),yaw,vx:0,vz:0,speed:0,phase:0,head:0,look:0,walk:0,crouch:0,
      state:'IDLE',task:'',path:[],goal:null,think:0,stuck:0,retry:0,ready:0,mark:-1,
      attention:null,working:0,alarm:0,step:0,gesture:0,guide:0,stationary:0,coverUntil:0,coverAfter:0,coverX:0,coverZ:0});
    if(saved&&[saved.x,saved.z,saved.yaw].every(Number.isFinite)&&walkable(saved.x,saved.z)){
      for(const key of Object.keys(a))if(typeof a[key]==='number'&&Number.isFinite(saved[key]))a[key]=saved[key];
      a.state=saved.state;a.task=saved.task;a.think=0;
      a.goal=Array.isArray(saved.goal)&&saved.goal.length===2&&saved.goal.every(Number.isFinite)?saved.goal.slice():null;
      a.path=Array.isArray(saved.path)?saved.path.filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)).map(p=>p.slice()):[];
    }
  }
  function post(stage,s,p,t){
    if(s.sector==='tower'){
      if(s.liftOpen===false)return ['WAIT',.87,-296.18];
      if(s.beat<3)return ['RADAR',1.06,-301.02];
      return ['REGROUP',.87,-296.37];
    }
    if(s.sector==='hall'){
      if(s.beat<2)return ['INSPECT',-1.17,-595];
      if(s.beat===2&&t-s.jamAt<1.6)return ['SHOCK',-1.17,-595];
      if(s.beat<4)return ['BELT',5.61,-608.8];
      return ['REGROUP',5.69,-617.4];
    }
    if(s.sector==='apron'){
      if(!s.rideDone&&s.beat<2)return ['DRIVE',-7.9,-894.61];
      return s.beat<3?['PROTECT',2.42,-908.24]:['LEAD',-3.02,-915.3];
    }
    if(stage===0)return ['PAPERS',-4.52,10.88];
    if(stage===1)return ['LEAD',5.46,6.12];
    if(stage===2&&!s.evacuated){
      if(s.liveAlarm&&t>=s.alarm&&t-s.alarm<2.5){
        // The first look goes uphill. Only then move towards Mia and signal
        // from the open side of the counter, using the ordinary navigator.
        return t-s.alarm<.64?['ALERT',a.x,a.z]:['GUIDE',3.68,8.93];
      }
      if(s.chase&&!s.bypass)return ['SWITCH',1.93,5.46];
      if(!s.helpedMia&&s.escort<4)return ['RESCUE',2.25,9.15];
      return ['PROTECT',s.escort<8?-3.9:-11.32,6.3];
    }
    if(stage<4)return ['LEAD',-1.08,-6.33];
    if(stage===4){
      if(s.gate||s.sorted)return ['GATE',-4.65,-17.62];
      if(!s.pass)return s.route==='lounge'?['PROTECT',-9.37,-14.92]:
        s.route==='shop'?['LEAD',19.48,-7.91]:s.route==='cafe'?['LEAD',22.93,-16.68]:['WAIT',.1,-7.06];
      if(!s.doorGreen)return ['SCAN',-14.96,-10.42];
      if(s.beltJam)return ['SWITCH',-25.24,-8.15];
      return s.towerDone?['LEAD',-22.61,-15.6]:['LEAD',-27.23,-9.41];
    }
    if(stage===5)return ['LEAD',-6.65,-30.2];
    if(stage===6){
      if(s.turbulence&&!s.intercept)return ['LATCH',1.99,-30.54];
      if(s.lastCall)return ['PROTECT',6.72,-30.51];
      return s.boarding<2?['LEAD',.93,-30.54]:['PROTECT',3.37,-30.53];
    }
    if(stage===7)return ['REGROUP',-6.89,-30.1];
    return ['MEET',-4.85,-30.1];
  }
  function think(stage,s,p,t,partner){
    let job=post(stage,s,p,t);
    const gap=dist(p.x,p.z);
    const danger=foes.filter(f=>f.mesh.visible&&f.hp>0&&dist(f.x,f.z)<10&&sight(a.x,a.z,f.x,f.z))
      .sort((l,r)=>dist(l.x,l.z)-dist(r.x,r.z))[0];
    // Break line of sight behind a nearby obstacle, without abandoning a panel or the driver seat.
    if(danger&&['PROTECT','LEAD'].includes(job[0])&&stage<5&&t>a.coverAfter&&p.hp<65){
      a.coverAfter=t+4.5;
      for(let i=0;i<12;i++){
        const x=a.x+Math.sin(i*Math.PI/6)*2.18,z=a.z+Math.cos(i*Math.PI/6)*2.18;
        if(!nav.clear(a.x,a.z,x,z)||sight(x,z,danger.x,danger.z))continue;
        a.coverX=x;a.coverZ=z;a.coverUntil=t+1.64;break;
      }
    }
    if(t<a.coverUntil&&stage<5)job=['COVER',a.coverX,a.coverZ];
    const [task,x,z]=job;
    if(task!==a.task||!a.goal||x!==a.goal[0]||z!==a.goal[1]){
      a.task=task;a.goal=[x,z];a.path=[];a.working=a.retry=a.stuck=0;
    }
    const far=gap>12&&Math.hypot(p.x-x,p.z-z)>dist(x,z)+5;
    const ahead=gap>4&&Math.hypot(p.x-x,p.z-z)<dist(x,z)-2;
    const arrived=dist(x,z)<.31;
    a.state=arrived?'WAIT':ahead?'REGROUP':task==='RESCUE'?'RESCUE':task==='PROTECT'?'PROTECT':'LEAD';
    if(far&&task==='LEAD'&&stage===4&&!s.sector&&!s.pass&&!arrived)a.state='LOOK_BACK';
    if(arrived&&['RADAR','LATCH','BELT','GATE','SWITCH','SCAN','PAPERS'].includes(task))a.state='INTERACT';
    if(arrived&&task==='INSPECT'||task==='SHOCK')a.state='INVESTIGATE';
    if(task==='MEET'&&arrived)a.state='CELEBRATE';
    a.mark=-1;
    if(danger){
      a.mark=foes.indexOf(danger);
      if(t>=a.ready&&stage>=2&&stage<7){
        assist(danger);a.ready=t+3.65;a.alarm=t+.66;
      }
      if(a.state!=='INTERACT'&&a.state!=='INVESTIGATE'){
        if(t<a.alarm)a.state='ENGAGE';
        else if(arrived||p.hp<36)a.state='TAKE_COVER';
      }
    }
    if(task==='COVER')a.state='TAKE_COVER';
    if(!danger&&s.noiseUntil>t&&a.state==='WAIT')a.state='INVESTIGATE';
    const target=t<s.laraUntil&&partner?partner:danger||p;
    a.attention=[target.x,target.z];
    if(a.state==='INTERACT')a.attention=task==='SCAN'?[-15.6,-10.7]:task==='RADAR'?[1,-302.5]:
      task==='LATCH'?[2.64,-31]:task==='BELT'?[4,-609]:task==='PAPERS'?[-6.14,9.91]:[x,z-1];
    if(a.state==='INVESTIGATE')a.attention=task==='INSPECT'||task==='SHOCK'?[0,-596]:[s.noiseX,s.noiseZ];
    if(task==='ALERT'||task==='GUIDE'){
      a.state=task;
      a.attention=task==='ALERT'?[.6,-3.1]:[2.95,9.62];
    }
    if(s.salute&&t-s.salute<1.72)a.state='SALUTE';
    // The corridor can open across an existing path between two decisions.
    // Look one stride ahead. nav.clear still checks each steering step.
    if(!arrived&&a.path.length){
      const [u,v]=a.path[0],k=Math.min(1,.72/Math.max(.01,dist(u,v)));
      if(reserved(a.x+(u-a.x)*k,a.z+(v-a.z)*k)){a.path=[];a.retry=0;}
    }
    if(!arrived&&t>=a.retry&&(!a.path.length||a.stuck>.34)){
      avoid=a.stuck>.34;
      a.path=nav.route(a.x,a.z,x,z);avoid=false;
      a.retry=t+.56;a.stuck=0;
    }
    a.think=t+(danger?.121:gap>20?.34:.191);
  }
  function tick(dt,t,stage,s,p,partner){
    if(s.ride?.active){
      const r=s.ride;
      const k=clamp((t-r.start)/.65,0,1);
      Object.assign(a,{x:(r.tedX??a.x)*(1-k)+(r.x+Math.cos(r.yaw)*.43+(r.exit||0)*1.07)*k,
        z:(r.tedZ??a.z)*(1-k)+(r.z+Math.sin(r.yaw)*.43)*k,y:2.7+.22*k*(1-(r.exit||0)),
        yaw:Math.PI-r.yaw,walk:0,speed:0,vx:0,vz:0,state:'DRIVE',head:0,crouch:.57,think:0,path:[]});
      return;
    }
    if(t>=a.think){
      ({people,hard}=obstacles(a));
      think(stage,s,p,t,partner);
    }
    const [u,v]=a.goal||[a.x,a.z],gap=dist(u,v);
    while(a.path.length&&dist(...a.path[0])<.088)a.path.shift();
    const [x,z]=a.path[0]||[a.x,a.z],d=dist(x,z);
    const pause=a.state==='LOOK_BACK'||a.state==='SALUTE'||a.state==='TAKE_COVER'&&a.task!=='COVER'&&t<a.alarm+.28;
    const limit=a.state==='REGROUP'||stage===5?5.88:stage<2?2.52:stage===8?2.17:3.89;
    const speed=pause||d<.02?0:Math.min(limit,Math.sqrt(16*gap),a.path.length===1?d*6:limit);
    const k=1-Math.exp(-dt*10);
    a.vx+=((x-a.x)*speed/Math.max(.01,d)-a.vx)*k;
    a.vz+=((z-a.z)*speed/Math.max(.01,d)-a.vz)*k;
    let dx=a.vx*dt,dz=a.vz*dt;
    const budget=Math.hypot(dx,dz),oldX=a.x,oldZ=a.z;
    if(budget>.00001){
      // Prefer a small steering correction. A closed portal can only be passed after replanning.
      for(const turn of [0,.42,-.42,.87,-.87,1.33,-1.33]){
        const c=Math.cos(turn),sn=Math.sin(turn);
        const nx=a.x+dx*c-dz*sn,nz=a.z+dz*c+dx*sn;
        if(!nav.clear(a.x,a.z,nx,nz))continue;
        if(people.some(o=>Math.abs(nx-o.x)<o.w&&Math.abs(nz-o.z)<o.d&&
          Math.hypot(nx-o.x,nz-o.z)<dist(o.x,o.z)&&a.stuck<.32))continue;
        a.x=nx;a.z=nz;break;
      }
    }
    const delta=dist(oldX,oldZ);
    if(delta>.001&&budget>.001){
      a.vx+=( (a.x-oldX)/dt-a.vx)*k;
      a.vz+=( (a.z-oldZ)/dt-a.vz)*k;
    }
    a.stuck=speed>.3&&d-dist(x,z)<dt*.14?a.stuck+dt:0;
    a.y=floorAt(a.z,a.x);a.speed=delta/dt;
    a.phase+=delta*4.66;a.walk+=(Math.min(1,a.speed/2.45)-a.walk)*k;
    a.step+=delta;
    if(a.step>.68){a.step%=.68;stepSound(a,p);}
    if(gap<.34){
      a.working+=dt;
      if(a.working>.52){
        if(a.task==='RADAR')s.tedRadar=true;
        if(a.task==='LATCH')s.latched=true;
        if(a.task==='BELT')s.tedBelt=true;
        if(a.task==='SWITCH')s.tedSwitch=true;
        if(a.task==='GATE')s.tedGate=true;
        if(a.task==='PAPERS')s.checkedDesk=true;
      }
    }else a.working=0;
    const [tx,tz]=a.attention||[u,v],look=Math.atan2(tx-a.x,tz-a.z);
    const faceGuest=a.state==='GUIDE'&&gap<1.14;
    const bearing=a.speed>.24&&a.state!=='ALERT'&&!faceGuest?Math.atan2(a.x-oldX,a.z-oldZ):look;
    a.yaw+=angle(bearing-a.yaw)*(1-Math.exp(-dt*7));
    a.head+=(clamp(angle(look-a.yaw),-.77,.77)-a.head)*k;
    a.guide+=(Number(faceGuest&&s.liveAlarm&&t-s.alarm<2.39)-a.guide)*k;
    a.look+=((a.state==='ALERT'?-.21:.08*a.guide)-a.look)*k;
    a.crouch+=(Math.max(.57*a.guide,Number(a.state==='TAKE_COVER'||a.state==='INVESTIGATE'))-a.crouch)*k;
    a.gesture+=(Number(a.state==='ENGAGE'||a.state==='PROTECT'&&a.mark>=0)-a.gesture)*k;
    a.close=dist(p.x,p.z)<2.33;
    a.stationary=a.speed<.09?a.stationary+dt:0;
  }
  return {a,reset,tick,snapshot:()=>JSON.parse(JSON.stringify(a))};
};
