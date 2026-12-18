import {V,PI,sin,cos,clamp,mix} from './fur.js';
import {ease} from './sequences.js';

// Angles are measured in the pelvis frame with the roll removed. The tail
// stays on the blanket when the back turns towards the ground.
const links=16,length=.625,segment=length/links;
export function tailMotion(){
  const line=Array.from({length:links+1},()=>V());
  const pitch=new Float64Array(links),yaw=new Float64Array(links);
  const base=line[0],flat=V();
  let first=true,turn=0,attention=0,flick=0,curl=0,carry=0;
  return function pose({dt,t,bones,roll,rest,sit,lie,sleep,walk,step,run,hunt,excite,
    turnRate,greet,touch,tipTouch,wrap,tailWash,dream,air,land,portraitFit}){
    const sr=sin(roll),cr=cos(roll);
    const resting=clamp(sit+lie);
    base.lerpVectors(bones[1].position,bones[0].position,.43);
    // The sacrum is above the hip joint. Bury the first link under the
    // coat, especially when Ted raises the base to greet someone.
    carry=first?1-resting:mix(carry,1-resting,1-Math.exp(-dt*11));
    if(!portraitFit){
      base.y+=.068*carry;
      base.z+=.018*carry;
    }
    flat.set(base.x*cr-(base.y-.181)*sr,rest.pivot+base.x*sr+(base.y-.181)*cr,base.z);
    // Follow a turn with a short delay, then release the tip last.
    const follow=(x,y,rate)=>first?y:mix(x,y,1-Math.exp(-rate*dt));
    turn=follow(turn,clamp(turnRate/4,-1,1),8);
    attention=follow(attention,clamp(.86*greet+.39*touch+.38*excite),6);
    flick=follow(flick,tipTouch,tipTouch>flick?24:5);
    const loose=1-.89*sleep,cast=resting*(1-rest.amount);
    // The tail travels behind the rump when changing sides. Blending tip
    // positions here would pull the whole curve through the abdomen.
    const target=cast*(1-2*tailWash);
    curl=first?target:curl+clamp(follow(curl,target,6)-curl,-1.66*dt,1.66*dt);
    const rhythm=t*1.77+.48*sin(t*.92);
    const pulse=Math.max(0,cos(1.64*t+.44*sin(.84*t)))**6;
    // Tuck the root into the line of the back, sweep up through the middle
    // and let gravity turn the free third down. A stalk or sprint carries
    // the plume low, with the bend reversed at the tip.
    const low=clamp(hunt+run+.67*air);
    const carriage=.50*walk+.44*attention+.11*land;
    const arch=.57+carriage+.15*sin(2.04*t+.34*sin(t*.74))+.059*walk*cos(step-.82);
    const tipPhase=rhythm*.86+.29*sin(t*1.67);
    const fall=.47+.31*sin(tipPhase)+.28*walk-.14*attention;
    const hook=.55+.081*sin(tipPhase-.84);
    for(let i=0;i<links;i++){
      const u=(i+.5)/links,end=ease(u,.51,1),tip=ease(u,.68,1);
      const wave=(.19+.17*u)*sin(rhythm-3.71*u)+.1*sin(t*.91-1.2*u);
      const balance=walk*(.23+.18*u)*sin(step-3.85*u+.64);
      const lash=(.56*hunt+.22*excite)*sin(7*t-4.4*u)*(.24+.76*end);
      const twitch=pulse*sin(7.4*t-4*u);
      // Each vertebra leads its neighbour. The loose hook at the end
      // swings across the gait, while the base counterbalances a turn.
      let az=wave+balance+lash+turn*(.41+.48*u)+.24*touch*sin(4.2*t-2*u);
      const rise=ease(u,-.085,.39),drape=ease(u,hook-.15,hook+.43);
      const high=mix(.14+.17*carriage,arch,rise)-(arch+fall)*drape;
      const lowArc=-.19-.46*sin(PI*1.91*u)+.45*end-.24*air+.13*sin(4*t-4*u);
      let el=mix(high,lowArc,low)+.086*sin(2.52*t-3.7*u)
        +.057*walk*cos(step*2-4*u)+tip*(.15*sin(t*2.83-4.6*u)-.12);
      az+=.18*sin(PI*2*u-.42)+.43*end*sin(tipPhase-1.12);
      // Leave space for the hock before bringing the last third inwards.
      const around=.30+Math.min(2.64,4.18*u)+(.36*wrap+.04*sleep)*end;
      const draped=.44*u+rest.amount*(.75*sin(1.86*PI*u-.51)+.47*end);
      az=mix(az,draped+.25*wave,resting)+curl*(around-.44*u)+.067*resting*loose*sin(rhythm-u*3);
      // Lay the last links along the blanket. Follow the remaining
      // clearance as the pelvis rolls, easing out before ground contact.
      const drop=clamp((flat.y-.05)/.103);
      el=mix(el,-.96*drop*(1-ease(u,.36,.62))+.89*tailWash*end,resting);
      az+=end*(loose*(.32*sin(3.53*t-u*3.1)+.49*twitch)+flick*1.19+dream*.43);
      el+=tip*(.25*loose*(resting+twitch)+.72*flick+.53*dream);
      const gain=19-9*u;
      // A visitor can interrupt a roll or wake Ted without a transition.
      // Limit angular speed as well as damping, even at a low frame rate.
      yaw[i]+=first?az:clamp(follow(yaw[i],az,gain)-yaw[i],-6.1*dt,6.1*dt);
      pitch[i]+=first?el:clamp(follow(pitch[i],el,gain)-pitch[i],-3.65*dt,3.65*dt);
      // Reduce the vertical component at contact and send the remaining
      // length along the floor. No clipping or compression of the links.
      const dy=Math.max(segment*sin(pitch[i]),Math.min(segment,.050-flat.y));
      const horizontal=Math.sqrt(Math.max(0,segment*segment-dy*dy));
      flat.x+=horizontal*sin(yaw[i]);flat.y+=dy;flat.z-=horizontal*cos(yaw[i]);
      line[i+1].set(flat.x*cr+(flat.y-rest.pivot)*sr,
        .181+(flat.y-rest.pivot)*cr-flat.x*sr,flat.z);
    }
    // The photo studio owns the traced camera silhouette. During a visit,
    // even a recalled sleeping pose keeps the articulated, live tail.
    portraitFit?.tail(line);
    first=false;
    return line;
  };
}
