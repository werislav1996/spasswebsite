import {clamp, mix, sin, cos, PI} from './fur.js';

// A resting cat turns its rib cage first, lets the pelvis follow, then
// settles on one shoulder. The same local coordinates drive skin and paws.
export function restMotion(){
  let angle=0,velocity=0,first=true;
  return (dt,t,target,roll,lie,kick,breath,poseAngle)=>{
    const rate=target>angle?5.8:7.3;
    if(first){angle=target;first=false;}
    const error=angle-target,decay=Math.exp(-rate*dt),a=velocity+rate*error;
    angle=target+(error+a*dt)*decay;
    velocity=(velocity-rate*a*dt)*decay;
    const rotation=poseAngle??(angle+roll);
    // Keep the paws folded until the rib cage has turned back over. A new
    // action may already be blending out the original sleeping posture.
    if(poseAngle==null)lie=Math.max(lie,clamp((1-cos(rotation))*1.7));
    const back=clamp((-cos(rotation)-.12)/.78)*lie;
    const side=clamp(Math.abs(sin(rotation))*1.13)*(1-back)*lie;
    // A long, asymmetrical stretch and a much shorter paw twitch.
    const reach=(.5+.5*sin(t*.77+.41*sin(.43*t)))**3;
    const twitch=sin(t*13)*Math.max(0,cos(t*1.31))**14;
    const turn=clamp(velocity*.08,-.32,.32)+.29*sin(roll);
    const twist=turn+back*(.33+.095*sin(t*.94))+.14*side;
    const bend=back*(.056+.019*sin(.74*t))+.045*side;
    const amount=back+side;
    // A planted lower paw has to pass beneath the flank while the upper
    // legs turn over. Let the supporting shoulder and hip take the load
    // during the short transfer, then settle the side onto the cushion.
    const angleFromFloor=Math.acos(clamp(cos(rotation),-1,1));
    const transfer=poseAngle==null?sin(PI*clamp(angleFromFloor/1.35))**2:0;
    return {t,angle:rotation,back,side,kick,breath,reach,twitch,twist,bend,amount,
      length:back*(.122+.034*reach)+.072*side,
      pivot:.181+.018*side+.01*back+.059*transfer*(1.96-.96*transfer)};
  };
}

export function restingLeg(l,top,foot,p){
  const {s,front}=l,{back,side,t,reach,kick,breath,twitch}=p;
  const active=side+back;
  const flex=.52*sin(t*1.43+s*1.43+(front?.7:0))+.31*breath+.38*twitch;
  if(active>.00001){
    const upper=clamp(.5+1.8*s*sin(p.angle));
    // Offset the upper hip in the same direction as its vertebra.
    const pivot=front?-.55:.66;
    top.y+=s*(front?.073:.093)*sin(pivot*p.twist)*clamp(active*4);
    top.x+=s*(front?.019:.038)*active;
    const long=front?s>0?.18+.28*reach:.67+.32*reach:s>0?.77+.21*reach:.13+.23*reach;
    const cycle=sin(t*10.2+s*PI/2);
    const dx=s*(front?.014+.028*long:.063+.017*long);
    const dy=front?-.176-.062*long-.013*flex:-.201-.071*long-.014*flex;
    const dz=front?.023+.154*long+.017*flex:.118-.265*long+.017*flex;
    const under=mix(.61,1,upper);
    const sideX=front?.011:.025;
    const sideY=front?-.153-.094*long:-.151-.062*long;
    const sideZ=front?.054+.132*long:.149-.237*long;
    foot.x=foot.x*(1-active)+back*(top.x+dx)+side*(top.x+s*sideX*under);
    foot.y=foot.y*(1-active)+back*(top.y+dy)+side*(top.y+sideY*under);
    foot.z=foot.z*(1-active)+back*(top.z+dz)+side*(top.z+sideZ);
    if(!front){
      foot.y+=kick*.065*cycle;
      foot.z+=kick*.134*cos(t*10.2+s*PI/2);
    }
  }
  return {back,side,flex,t,angle:p.angle,pivot:p.pivot,
    extend:front?0:(s>0?.057:.024)*back+.28*side,
    free:front?(s>0?.41:.18)*back+.21*side:0};
}
