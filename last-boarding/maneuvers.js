'use strict';
// One camera offset for keyboard, gamepad and touch. The feet remain at the
// pivot, while the shoulder and the eye are clipped against the real scenery.
window.boardingManeuvers=function(T,contacts,walkable,floorAt,occupied){
  const ray=new T.Ray(),project=new T.Vector3();
  let pad=0,touch=0,amount=0,vault=null,height=0;
  function reset(p){
    if(vault&&p){p.x=vault.x;p.z=vault.z;}
    pad=touch=amount=height=0;vault=null;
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
  // Only marked, free-standing barriers have a traversal path. Test the
  // entire crossing against normal mission boundaries, excluding just this bar.
  function attempt(p,bars){
    if(vault)return true;
    const facing=-Math.cos(p.yaw),direction=Math.sign(facing);
    if(Math.abs(facing)<.73)return false;
    const bar=bars.find(b=>Math.abs(p.x-b.x)<b.w-.13&&(b.z-p.z)*direction>0&&Math.abs(p.z-b.z)<b.d+.88);
    if(!bar)return false;
    const end=bar.z+direction*(bar.d+.55);
    for(let i=1;i<=12;i++){
      const z=p.z+(end-p.z)*i/12;
      if(!walkable(p.x,z,false,bar)||Math.abs(floorAt(z,p.x)-floorAt(p.z,p.x))>.1)return false;
    }
    if(occupied(p.x,end))return false;
    vault={x:p.x,z:p.z,end,t:0,bar};p.vx=p.vz=p.sprint=amount=0;
    return true;
  }
  function cross(p,dt){
    if(!vault)return false;
    const a=vault;
    if(occupied(a.x,a.end)||!walkable(a.x,a.end)){
      reset(p);return true;
    }
    a.t=Math.min(1,a.t+dt/.64);
    // Raise first, move the feet clear, then settle on the verified landing.
    const t=Math.max(0,Math.min(1,(a.t-.19)/.62));
    p.z=a.z+(a.end-a.z)*t*t*(3-2*t);
    height=.85*Math.sin(Math.min(1,a.t/.54,(1-a.t)/.54)*Math.PI/2);
    p.recover=Math.max(p.recover,.09);
    if(a.t===1){p.z=a.end;vault=null;height=0;}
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
  return {reset,peek,attempt,cross,shoulder,hand,pad:v=>{pad=v;},touch:v=>{touch=v;},
    get amount(){return amount;},get crossing(){return !!vault;},get rail(){return vault?.bar;},get height(){return height;}};
};
