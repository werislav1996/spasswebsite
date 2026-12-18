import {V,PI,clamp,sin,cos,mix} from './fur.js';

const smooth=x=>x*x*(3-2*x);

// Cubic Hermite return. Velocity matches the floor at both ends of the swing.
function stepAt(cycle,duty){
  const f=cycle-Math.floor(cycle),flight=clamp((f-duty)/(1-duty));
  return {cycle:Math.floor(cycle),down:f<duty,lift:sin(PI*flight)**2,
    travel:duty*.5-f+smooth(flight)};
}
export function stridePose(leg,phase,stride,weight,run){
  const offset=leg.front?0:mix(.31,.492,run);
  const step=stepAt(phase/(2*PI)+(leg.s<0?.5:0)+offset,.615-.17*run);
  step.lift*=weight;
  step.z=weight*stride*step.travel;
  return step;
}

// Use the angle actually traversed to set the cadence. An inside forepaw
// and the opposite hind paw advance together. Their partners bear the load.
export function turningSteps(){
  let yaw=0,phase=0,effort=0,recovering=0;
  const reserve=()=>{
    if(recovering>0)return false;
    recovering=.11;
    return true;
  };
  return (dt,rate,allow,spin=0)=>{
    const gain=1-Math.exp(-dt*16);
    const speed=Math.abs(rate)*allow,cadence=1.08+.86*speed;
    yaw=mix(yaw,rate*allow/cadence,gain);
    effort=mix(effort,clamp(Math.abs(rate)/1.25)*allow,gain);
    phase+=dt*2*PI*cadence;
    recovering=Math.max(0,recovering-dt);
    return {yaw,effort,phase,dt,spin,reserve};
  };
}
export function adjustTurn(leg,foot,pivot){
  const {phase,effort,yaw}=pivot;
  if(effort<.0001)return;
  const offset=(leg.front?0:.47)+(leg.s>0?.5:0);
  const step=stepAt(phase/(2*PI)+offset,.52);
  leg.pivot=step;
  // Trace an arc about the pelvis instead of swinging both paws through
  // the centre line. Open the stance slightly to make room on the inside.
  const angle=step.travel*yaw,c=cos(angle),s=sin(angle);
  const x=foot.x+leg.s*.036*effort,z=foot.z*(1-.08*effort);
  foot.x=leg.s*Math.max(.043,leg.s*(x*c+z*s));
  foot.z=z*c-x*s;
  step.walkLift=foot.y-.0385;
  step.turnLift=.041*effort*step.lift;
  foot.y+=step.turnLift;
}

// A planted paw is a point in room coordinates. Corrections may accumulate
// during acceleration or on a bend. Carry them into the swing and fade them
// out before the paw touches down instead of snapping to the local track.
export function plant(leg,foot,track,root,active,pivot){
  const old=leg.contact,dt=pivot?.dt||0;
  const turning=!active&&pivot?.effort>.045&&leg.pivot;
  const path=turning||track;
  // The loaded pair must keep bearing weight through a handover. Adding
  // the lift from two distinct gait phases would leave all four feet up.
  if(turning)foot.y-=turning.walkLift;
  else if(active&&pivot?.effort>.0001)foot.y-=leg.pivot.turnLift;
  // Finish lowering a paw left aloft by the previous stride. This matters
  // at a sharp corner where the next support pair changes immediately.
  const mode=active?1:turning?2:0;
  if(mode!==leg.gaitMode)leg.transferHeight=leg.lastHeight||0;
  leg.gaitMode=mode;
  if(mode&&dt&&leg.transferHeight>0){
    leg.transferHeight=Math.max(0,leg.transferHeight-dt*.98);
    foot.y=Math.max(foot.y,leg.transferHeight);
  }
  leg.lastHeight=Math.min(foot.y,.128);
  const down=(active||turning)&&path.down&&foot.y<=.039;
  const pos=root.position,yaw=root.rotation.y+(pivot?.spin||0),c=cos(yaw),s=sin(yaw);
  const x=foot.x,z=foot.z;
  const correction=leg.correction??=V();
  if(old&&mode&&Math.abs(old.y-pos.y)<.01&&(old.step===path.cycle||old.turning!==!!turning)){
    const dx=old.x-pos.x,dz=old.z-pos.z;
    const px=dx*c-dz*s,pz=dx*s+dz*c;
    const error=Math.hypot(px-x,pz-z);
    if(down&&error<.074&&(!leg.s||px*leg.s>.043)){
      old.step=path.cycle;old.turning=!!turning;
      correction.set(px-x,0,pz-z);
      foot.x=px;foot.z=pz;
      return false;
    }
    // On a tight corner the old contact may reach the midline before
    // the scheduled toe-off. Take a short step, never re-pin each frame.
    if(dt&&error<.14){
      if(foot.y<.066)correction.set(px-x,0,pz-z);
      if(down&&pivot.reserve())leg.recover=.11;
    }
  }
  if(old){
    leg.contact=null;
    // Blend only local offsets. A relocation or a jump invalidates the anchor.
    correction.y=dt&&Math.abs(old.y-pos.y)<.01?1:0;
    correction.lift=!active&&!turning?clamp(Math.hypot(correction.x,correction.z)/.047):0;
  }
  if(correction.y>0){
    correction.y=clamp(correction.y-dt/.112);
    const weight=smooth(correction.y);
    foot.x+=correction.x*weight;
    foot.z+=correction.z*weight;
    if(leg.s)foot.x=leg.s*Math.max(.043,leg.s*foot.x);
    if(!active&&!turning)foot.y+=.022*correction.lift*sin(PI*correction.y)**2;
  }
  if(leg.recover>0&&dt){
    leg.recover=Math.max(0,leg.recover-dt);
    if(mode)foot.y=Math.max(foot.y,.0385+.026*sin(PI*leg.recover/.11)**2);
  }
  if(!down||foot.y>.039||leg.recover>0){leg.contact=null;return false;}
  const a=leg.anchor??=V();
  a.set(pos.x+foot.x*c+foot.z*s,pos.y,pos.z-foot.x*s+foot.z*c);
  a.step=path.cycle;a.turning=!!turning;
  leg.contact=a;
  correction.set(foot.x-x,0,foot.z-z);
  return true;
}
