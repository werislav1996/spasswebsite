import {V,PI,clamp,sin,cos,mix} from './fur.js';

// A planted paw is a point on the floor, in room coordinates. An in-place
// motion preview has no physical displacement, so it uses the local track.
export function stridePose(leg,phase,stride,weight,run){
  const duty=.615-.17*run;
  const offset=leg.front?0:mix(.31,.492,run);
  const cycle=phase/(2*PI)+(leg.s<0?.5:0)+offset;
  const f=cycle-Math.floor(cycle);
  const flight=clamp((f-duty)/(1-duty));
  // Cubic Hermite return. Z velocity matches the ground at both ends.
  const eased=flight*flight*(3-2*flight);
  const lift=weight*sin(PI*flight)**2;
  return {cycle:Math.floor(cycle),down:f<duty,lift,
    z:weight*stride*(duty*.5-f+eased)};
}
export function plant(leg,foot,track,root,active){
  const old=leg.contact;
  if(!active||!track.down){leg.contact=null;return false;}
  const pos=root.position,yaw=root.rotation.y,c=cos(yaw),s=sin(yaw);
  if(old&&old.step===track.cycle&&Math.abs(old.y-pos.y)<.01){
    const dx=old.x-pos.x,dz=old.z-pos.z;
    const x=dx*c-dz*s,z=dx*s+dz*c;
    // Release on a sharp pivot or relocation instead of overstretching.
    if(Math.hypot(x-foot.x,z-foot.z)<.074){
      foot.x=x;foot.z=z;return false;
    }
  }
  const a=leg.anchor??=V();
  a.set(pos.x+foot.x*c+foot.z*s,pos.y,pos.z-foot.x*s+foot.z*c);
  a.step=track.cycle;
  leg.contact=a;
  return true;
}

// A stationary turn still needs alternating foot placements. The phase is
// proportional to the angle covered, so slow and fast turns share the same arc.
export function turningSteps(){
  let yaw=0,phase=0,effort=0;
  return (dt,rate,allow)=>{
    const gain=1-Math.exp(-dt*12);
    yaw=mix(yaw,clamp(rate/3.8,-1,1)*allow,gain);
    effort=mix(effort,clamp(Math.abs(rate)/2.2)*allow,gain);
    phase+=dt*(1.1+3.8*Math.abs(yaw))*3.05;
    return {yaw,effort,phase};
  };
}
export function adjustTurn(leg,foot,pivot){
  const {phase,effort,yaw}=pivot;
  const p=phase+(leg.front?0:1.77)+(leg.s>0?PI:0);
  const lifted=Math.max(0,sin(p))**2;
  foot.y+=.043*effort*lifted;
  foot.x-=(leg.front?.064:-.056)*yaw*cos(p);
  foot.z+=leg.s*.038*yaw*cos(p);
}
