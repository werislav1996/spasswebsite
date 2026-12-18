import {V,PI,sin,cos,clamp,mix} from './fur.js';
import {ease} from './sequences.js';

// Angles are measured in the pelvis frame with the roll removed. The tail
// stays on the blanket when the back turns towards the ground.
const links=16,length=.625,segment=length/links;
export function tailMotion(){
  const line=Array.from({length:links+1},()=>V());
  const pitch=new Float64Array(links),yaw=new Float64Array(links);
  const base=line[0],flat=V();
  let first=true,turn=0,attention=0,flick=0,curl=0;
  return function pose({dt,t,bones,roll,rest,sit,lie,sleep,walk,step,run,hunt,excite,
    turnRate,greet,touch,tipTouch,wrap,tailWash,dream,air,land,portraitFit}){
    const sr=sin(roll),cr=cos(roll);
    base.lerpVectors(bones[1].position,bones[0].position,.43);
    flat.set(base.x*cr-(base.y-.181)*sr,rest.pivot+base.x*sr+(base.y-.181)*cr,base.z);
    const resting=clamp(sit+lie);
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
    const lift=.35+.31*walk-.57*run+.71*attention-.53*hunt-.43*air+.13*land;
    for(let i=0;i<links;i++){
      const u=(i+.5)/links,end=ease(u,.51,1),tip=ease(u,.68,1);
      const wave=(.19+.17*u)*sin(rhythm-3.71*u)+.1*sin(t*.91-1.2*u);
      const balance=walk*(.27+.23*u)*sin(step-3.17*u+.8);
      const lash=(.71*hunt+.33*excite)*sin(8*t-3.6*u)*(.24+.76*end);
      const twitch=pulse*sin(7.4*t-4*u);
      // Each vertebra leads its neighbour. The loose hook at the end
      // swings across the gait, while the base counterbalances a turn.
      let az=wave+balance+lash+turn*(.41+.48*u)+.24*touch*sin(4.2*t-2*u);
      let el=lift+.245*sin(1.46*PI*u)-.075*u+.086*sin(2.52*t-2.5*u)
        +.089*walk*cos(step*2-3*u)+end*(.41*attention-.26+.42*sin(rhythm-2*u));
      // Leave space for the hock before bringing the last third inwards.
      const around=.30+Math.min(2.64,4.18*u)+(.36*wrap+.04*sleep)*end;
      az=mix(az,.44*u+.25*wave,resting)+curl*(around-.44*u)+.067*resting*loose*sin(rhythm-u*3);
      el=mix(el,-.95*(1-ease(u,.07,.4))+.89*tailWash*end,resting);
      az+=end*(loose*(.32*sin(3.53*t-u*3.1)+.49*twitch)+flick*1.19+dream*.43);
      el+=tip*(.25*loose*(1+twitch)+.72*flick+.53*dream);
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
