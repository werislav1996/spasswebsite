'use strict';
// One camera offset for keyboard, gamepad and touch. The feet remain at the
// pivot, while the shoulder and the eye are clipped against the real scenery.
window.boardingManeuvers=function(T,contacts,walkable,floorAt,occupied){
  const ray=new T.Ray(),project=new T.Vector3();
  let pad=0,touch=0,amount=0,vault=null,height=0;
  function release(){pad=touch=0;if(!vault)amount=0;}
  function reset(){
    vault=null;height=0;release();
  }
  function peek(p,key,dt,eye,allowed,training){
    const want=allowed&&!vault?(key||touch||pad)*.41:0;
    amount+=(want-amount)*Math.min(1,dt*17);
    if(Math.abs(amount)<.001)amount=0;
    if(!amount||training)return;
    const sign=Math.sign(amount),c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    ray.direction.set(sign*c,0,sign*s);
    let max=Math.abs(amount)+.095;
    for(const drop of [0,.21]){
      ray.origin.set(p.x,eye-drop,p.z);
      max=contacts.trace(ray,max);
    }
    amount=sign*Math.min(Math.abs(amount),Math.max(0,max-.095));
  }
  // A route is a straight segment in the hall. Test the landing with the
  // normal walking radius, and ignore only this rail between the two stands.
  function clearPath(a,p,x,z){
    if(!walkable(x,z)||occupied(x,z))return false;
    const dx=x-p.x,dz=z-p.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.045));
    for(let i=1;i<=n;i++){
      const u=p.x+dx*i/n,v=p.z+dz*i/n;
      if(!walkable(u,v,false,a.bar)||Math.abs(floorAt(v,u)-a.floor)>.1||occupied(u,v,p))return false;
    }
    return true;
  }
  function reserved(x,z,radius){
    if(!vault)return false;
    const {from,to}=vault.path,dx=to.x-from.x,dz=to.z-from.z;
    const t=Math.max(0,Math.min(1,((x-from.x)*dx+(z-from.z)*dz)/(dx*dx+dz*dz||1)));
    return Math.hypot(x-from.x-t*dx,z-from.z-t*dz)<radius;
  }
  const smooth=t=>t*t*(3-2*t);
  const travel=t=>smooth(Math.max(0,Math.min(1,(t-.19)/.62)));
  function route(a,p,to,side){
    // Keep the lift and clearance of the original arc when crossing the
    // cap in either direction. A short sidestep uses all remaining airtime.
    const over=side?a.t<=.5:a.t>.5;
    const span=Math.abs(side-a.t),distance=Math.hypot(to.x-p.x,to.z-p.z);
    const start=travel(a.t),width=over?.62*Math.abs(side-start):span;
    // Maximum slope of smoothstep is 1.5. Slow down the same clock that
    // drives height and pose if a late correction needs more horizontal time.
    const rate=a.t&&distance?Math.min(1/.64,6.9*width/(1.5*distance)):1/.64;
    a.path={from:{x:p.x,z:p.z},to,side,at:a.t,over,start,rate};
  }
  function attempt(p,bars){
    if(vault)return true;
    const facing=-Math.cos(p.yaw),direction=Math.sign(facing);
    if(Math.abs(facing)<.73)return false;
    const bar=bars.find(b=>Math.abs(p.x-b.x)<b.w-.13&&(b.z-p.z)*direction>0&&Math.abs(p.z-b.z)<b.d+.88);
    if(!bar||!walkable(p.x,p.z)||occupied(p.x,p.z))return false;
    const end=bar.z+direction*(bar.d+.55);
    const a={x:p.x,z:p.z,bar,direction,end,t:0,lean:amount,floor:floorAt(p.z,p.x),safe:{x:p.x,z:p.z}};
    if(!clearPath(a,p,a.x,end))return false;
    route(a,p,{x:a.x,z:end},1);
    vault=a;p.vx=p.vz=p.sprint=0;
    return true;
  }
  function chooseStand(a,p,side){
    const stand=side?{x:a.x,z:a.end}:a.safe;
    // Prefer the original footprint. A slightly shorter step also lets
    // Martin stop before a person approaching from behind the landing.
    for(const offset of [0,.3,-.3,.55,-.55,.8,-.8,1,-1]){
      for(const z of [stand.z,a.bar.z+(side?1:-1)*a.direction*(a.bar.d+.33)]){
        const x=stand.x+offset;
        if(!clearPath(a,p,x,z))continue;
        route(a,p,{x,z},side);
        return true;
      }
    }
    return false;
  }
  function cross(p,dt){
    if(!vault)return false;
    const a=vault;
    p.recover=Math.max(p.recover||0,.09);
    if(!a.t&&(!walkable(p.x,p.z)||occupied(p.x,p.z)))return true;
    if(!clearPath(a,p,a.path.to.x,a.path.to.z)){
      // Commit to the return once started. If both sides are sealed, keep
      // the current pose and recheck, without moving through an occupant.
      if(a.path.side&&a.t>=.5&&!a.diverted&&chooseStand(a,p,1))a.diverted=true;
      else if(!chooseStand(a,p,0))return true;
    }
    const {from,to,side,at,over,start,rate}=a.path;
    a.t=side?Math.min(1,a.t+dt*rate):Math.max(0,a.t-dt*rate);
    // Centre the shoulder during the initial lift, before the feet travel.
    // Keep an interrupted lean where it is until normal steering takes over.
    if(side&&amount)amount=a.lean*(1-smooth(Math.min(1,a.t/.19)));
    if(a.t===side){
      p.x=to.x;p.z=to.z;height=0;vault=null;
    }else{
      const u=over?(travel(a.t)-start)/(side-start):smooth((a.t-at)/(side-at));
      p.x=from.x+(to.x-from.x)*u;p.z=from.z+(to.z-from.z)*u;
      height=.85*Math.sin(Math.min(1,a.t/.54,(1-a.t)/.54)*Math.PI/2);
    }
    return true;
  }
  function shoulder(p,out){
    out.x+=amount*Math.cos(p.yaw);out.z+=amount*Math.sin(p.yaw);out.y+=height;
  }
  function hand(camera,x,y,z){
    project.set(x,y,z);camera.worldToLocal(project);
    if(project.z>-.05)return null;
    // Maintain the perspective of the interaction when standing or ducking.
    project.multiplyScalar(Math.min(1,.49/-project.z));
    project.x=Math.max(-.33,Math.min(.33,project.x));
    project.y=Math.max(-.25,Math.min(.22,project.y));return project;
  }
  return {release,reset,peek,attempt,cross,reserved,shoulder,hand,pad:v=>{pad=v;},touch:v=>{touch=v;},
    get amount(){return amount;},get crossing(){return !!vault;},get vault(){return vault;},get height(){return height;}};
};
