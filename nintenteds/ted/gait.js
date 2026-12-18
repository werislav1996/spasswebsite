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
