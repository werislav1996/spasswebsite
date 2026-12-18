'use strict';
// Local mono sources. The radio has its own speech bus. All airport effects
// below use the existing effects and dialogue-ducking path in soundtrack.js.
window.boardingSoundscape=function(ctx,output,interrupt){
  const calm=window.matchMedia?.('(prefers-reduced-motion:reduce)').matches||false;
  const rate=22050,tau=2*Math.PI;
  const durations={stairs:1.6,belt:2,wheels:1.2,turbine:2,water:2,wind:2,
    cat:.82,breath:1.18,pass:.21,alarm:1.39,grille:.89,tag:.23,radar:1.65,
    tile:.24,metal:.32,hard:.25,carpet:.22};
  const clips=new Map(),loops=new Map(),voices=new Set();
  const floor=['tile','metal','hard','carpet'];
  const clamp=x=>Math.min(1,Math.max(0,x));
  const {sin,exp}=Math;
  // Synthesis runs once per clip. Grain, motor harmonics and the time between
  // mechanical clicks vary by machine. The generators never touch gameplay RNG.
  function clip(key){
    if(clips.has(key))return clips.get(key);
    const duration=durations[key];
    const buffer=ctx.createBuffer(1,Math.ceil(rate*duration),rate),out=buffer.getChannelData(0);
    let seed=891+key.charCodeAt(1),deep=0,mid=0,phase=0;
    const material=floor.indexOf(key);
    for(let i=0;i<out.length;i++){
      seed=(1664525*seed+1013904223)>>>0;
      const t=i/rate,n=seed/2147483648-1;
      deep+=.032*(n-deep);mid+=.29*(n-mid);
      const air=n-mid,body=mid-deep;
      let v;
      if(material!==-1){
        const heel=[136,224,181,88][material],toe=Math.max(0,t-.061);
        const knock=sin(tau*heel*t*(1-.72*t))*.43+1.17*deep;
        const rub=(.38*body+.11*air)*[1,.72,.62,.48][material];
        v=knock*exp(-39*t)+rub*(exp(-24*t)+clamp(160*toe)*exp(-25*toe));
        if(key==='metal')v+=(.21*sin(tau*841*t)+.12*sin(tau*1774*t))*exp(-17*t);
        if(key==='tile')v+=air*.29*exp(-215*t);
      }else if(key==='stairs'){
        const beat=t%.2;
        v=.14*sin(tau*55*t)+.07*sin(tau*165*t)+deep*.61+
          exp(-39*beat)*(.37*body+.15*sin(tau*715*beat));
      }else if(key==='belt'){
        const slot=t%.25;
        v=.11*sin(tau*76*t)+deep+.19*body+exp(-56*slot)*(.29*sin(tau*247*slot)+.37*air);
      }else if(key==='wheels'){
        const joint=t%.3;
        v=(deep+.45*body)*(.49+.27*sin(tau*22.5*t))+.62*n*exp(-105*joint)+
          (joint>.044?.49*body*exp(-75*(joint-.044)):0);
      }else if(key==='turbine'){
        const hum=sin(tau*91*t)+.55*sin(tau*183*t)+.27*sin(tau*813*t+1.4*sin(tau*2*t));
        v=1.91*deep+.32*body+.12*hum;
      }else if(key==='water'){
        v=(.56*air+.38*body)*(.74+.18*sin(tau*t)+.08*sin(tau*4.5*t));
      }else if(key==='wind'){
        v=(1.65*deep+.41*body)*(.81+.16*sin(tau*t)+.04*sin(tau*3*t));
      }else if(key==='radar'){
        const sweep=t%1.65;
        v=.9*deep+.105*sin(tau*120*t)+.41*sin(tau*1080*t)*exp(-sweep*19);
      }else if(key==='cat'){
        // A short vowel glide closes into a nasal tail behind the desk.
        const rise=clamp(t*6),fall=clamp((t-.19)*1.65);
        phase+=tau*(477+266*rise-402*fall+10*sin(tau*9*t))/rate;
        const mouth=1-fall;
        v=(sin(phase)*.47+sin(2*phase)*(.14+.22*mouth)+sin(3*phase)*.21*mouth+
           sin(4*phase)*.093*mouth+.055*body)*clamp(t*21)*clamp((.8-t)*3.6);
      }else if(key==='breath'){
        const inhale=sin(Math.PI*clamp(t/.42)),exhale=sin(Math.PI*clamp((t-.46)/.7));
        v=(body*.63+air*.17)*inhale+(deep*1.11+body*.52)*exhale*exhale;
      }else if(key==='pass'){
        phase+=tau*(3190-2120*clamp(t/.12))/rate;
        v=(.68*body+.31*air+.16*sin(phase))*exp(-Math.abs(t-.047)*32);
      }else if(key==='alarm'){
        v=(n*.97+body*.89)*exp(-35*t)+(1.95*deep+.44*sin(tau*74*t))*exp(-11*t);
        if(t>.091)v+=air*.79*exp(-12*(t-.091));
        for(let k=0;k<15;k++){
          const age=t-.098-.0039*k*k;
          if(age>0&&age<.32)v+=(.13*sin(tau*(1195+k*303)*age)+.43*air)*
            exp(-age*(19+k))*(1-k*.048);
        }
      }else if(key==='grille'){
        v=1.37*deep+.14*sin(tau*(176-33*t)*t)+
          (.63*body+.1*sin(tau*632*t))*exp(-57*(t%.064));
        if(t>.721)v+=(2.1*deep+.47*n)*exp(-28*(t-.721));
      }else{
        v=(sin(tau*163*t)*.51+body+.33*air)*exp(-29*t);
      }
      out[i]=Math.tanh(v)*clamp(t*690)*clamp((duration-t)*120);
    }
    clips.set(key,buffer);return buffer;
  }
  let enabled=false,area='',lastTick=-1,effort=0,breathAt=0,catAt=0,whizzAt=0,rollAt=0;
  let wet=false,waterX,waterZ,lastBypass=false,lastJam=false,kitten=null;
  const strides=new Int16Array(6).fill(-1);
  const canPlay=()=>enabled&&ctx.state==='running';
  // Include looping voices and short fade-outs in the budget.
  function create(key,loop,gain,pan,cutoff,speed){
    if(!canPlay()||voices.size>=16)return;
    const source=ctx.createBufferSource(),level=ctx.createGain(),filter=ctx.createBiquadFilter();
    const stereo=ctx.createStereoPanner?.();
    source.buffer=clip(key);source.loop=loop;source.playbackRate.value=speed;
    level.gain.value=gain;filter.type='lowpass';filter.Q.value=-2;
    filter.frequency.value=Math.min(ctx.sampleRate*.46,cutoff);
    source.connect(filter);filter.connect(level);
    if(stereo){stereo.pan.value=pan;level.connect(stereo);stereo.connect(output);}
    else level.connect(output);
    const sound={key,source,level,stereo,filter,seen:0,nextSight:0,blocked:false};
    source.onended=()=>{
      voices.delete(sound);
      if(loops.get(key)===sound)loops.delete(key);
      source.disconnect();filter.disconnect();level.disconnect();stereo?.disconnect();
    };
    voices.add(sound);source.start();return sound;
  }
  function stop(v,fade){
    const at=ctx.currentTime;
    v.level.gain.cancelScheduledValues(at);
    if(fade)v.level.gain.setTargetAtTime(0,at,.025);
    else v.level.gain.setValueAtTime(0,at);
    v.source.stop(at+(fade?.12:0));
    if(!fade)voices.delete(v);
  }
  function reset(){
    for(const v of voices)stop(v,false);
    loops.clear();area='';lastTick=-1;effort=breathAt=catAt=whizzAt=rollAt=0;
    wet=lastJam=lastBypass=false;kitten=listener=visible=null;stepIndex=0;
    strides.fill(-1);interrupt(false);
  }
  function enable(on){
    if(enabled&&!on)reset();
    enabled=on;
  }
  let listener,visible,bearingX,bearingZ,serial=0;
  // +X is to the right at yaw zero. At a turn of 90 degrees +Z is right.
  function pan(dx,dz,d){return .86*(dx*bearingX+dz*bearingZ)/Math.max(1,d);}
  function locate(key,x,z,amount,range,height,speed=1,loop=true){
    const p=listener,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    if(d>=range)return;
    const at=ctx.currentTime;
    let sound=loop?loops.get(key):null;
    if(!sound){
      sound=create(key,loop,0,0,8600,speed);
      if(!sound)return;
      if(loop)loops.set(key,sound);
    }
    if(at>=sound.nextSight){
      sound.blocked=!!(height&&d>.55&&visible&&!visible(p.x,p.z,x,z,height));
      sound.nextSight=at+.18;
    }
    const facing=(-dz*bearingX+dx*bearingZ)/Math.max(1,d);
    const muffled=sound.blocked,edge=clamp(4*(1-d/range));
    const volume=amount*edge*(muffled?.34:1)/(1+6*(d/range)**2);
    const hz=muffled?930:Math.min(ctx.sampleRate*.46,11500/(1+.075*d)*(facing<0?.72:1));
    sound.seen=serial;
    sound.level.gain.setTargetAtTime(volume,at,loop?.059:.002);
    sound.filter.frequency.setTargetAtTime(hz,at,loop?.05:.001);
    sound.source.playbackRate.setTargetAtTime(speed,at,.09);
    sound.stereo?.pan.setTargetAtTime(pan(dx,dz,d),at,loop?.041:.001);
    return sound;
  }
  function spray(on,x,z){wet=!!on;waterX=x;waterZ=z;}
  function alarm(x=5.79,z=7.86){
    if(!canPlay())return;
    let side=0;
    if(listener){
      const dx=x-listener.x,dz=z-listener.z;
      side=.86*(dx*Math.cos(listener.yaw)+dz*Math.sin(listener.yaw))/Math.max(1,Math.hypot(dx,dz));
    }
    interrupt(true);create('alarm',false,.52,side,12200,1);
  }
  // Called only on an unobstructed, non-hitting projectile segment. It has
  // passed the ear precisely when its direction crosses the perpendicular.
  function pass(shot,nearest,ear,yaw){
    if(!canPlay()||ctx.currentTime<whizzAt)return;
    const a=shot.prev,b=shot.mesh.position,v=shot.v;
    const before=(a.x-ear.x)*v.x+(a.y-ear.y)*v.y+(a.z-ear.z)*v.z;
    const after=(b.x-ear.x)*v.x+(b.y-ear.y)*v.y+(b.z-ear.z)*v.z;
    if(before>=0||after<0)return;
    const x=nearest.x-ear.x,z=nearest.z-ear.z,d=Math.hypot(x,nearest.y-ear.y,z);
    if(d<.338||d>1.52)return;
    whizzAt=ctx.currentTime+.125;
    create('pass',false,.21*(1.66-d),.94*(x*Math.cos(yaw)+z*Math.sin(yaw))/d,12100,1.13-.25*d);
  }
  let stepIndex=0;
  function step(surface,side,pace,gain=1,blocked=false){
    if(!canPlay()||gain<=0)return;
    const own=gain===1,dir=side*(own?.19:.84);
    const amount=(surface===3?.088:.146)*(1+pace*.27)*gain*(blocked?.34:1);
    const pitch=1+.08*pace+.043*Math.sin(++stepIndex*2.28);
    create(floor[surface]||'tile',false,amount,dir,blocked?910:own?11700:6950,pitch);
  }
  function passengers(group){
    // Use the same stride phase as the people in airport.js. Preserve the
    // closest footfall when several soles land in a single audio update.
    let person,nearest=9;
    for(let i=0;i<strides.length;i++){
      const g=group[i];
      if(!g)continue;
      const phase=Math.floor(g.stride/Math.PI),crossed=strides[i]>=0&&phase>strides[i];
      strides[i]=phase;
      if(!crossed||g.walk<.2)continue;
      const d=Math.hypot(listener.x-g.x,listener.z-g.z);
      if(d<nearest){nearest=d;person=g;}
    }
    if(person)locate('tile',person.x,person.z,.066,9,.26,1.12+.09*sin(person.stride),false);
  }
  function tick(p,s,stage,t,clear,film){
    if(!canPlay()){
      // An OS interruption may suspend the shared context while play continues.
      // Discard the old scene once, then rebuild from current mission state.
      if(voices.size)reset();
      return;
    }
    if(t<lastTick)reset();
    const zone=s.sector||(stage>=6?'cabin':stage===5?'bridge':'terminal');
    const change=area!==zone;
    if(!change&&t-lastTick<.073)return;
    const dt=lastTick<0?0:Math.min(.24,t-lastTick);
    if(change){
      lastBypass=!!s.bypass;lastJam=s.beat===2||s.beat===3;
      catAt=t+.75;rollAt=t+.35;
    }
    area=zone;lastTick=t;serial++;listener=p;visible=clear;
    bearingX=Math.cos(p.yaw);bearingZ=Math.sin(p.yaw);
    if(kitten&&(s.rescued||s.evacuated||stage!==2)){
      if(voices.has(kitten))stop(kitten,true);
      kitten=null;
    }
    if(zone==='terminal'){
      const landing=Math.max(-4.85,Math.min(3.93,p.z));
      locate('stairs',p.x<0?-1.12:.88,landing,.133,16,.68,stage===2?1.04:1);
      if(stage<4)locate('belt',Math.min(-6.7,Math.max(-12.3,p.x)),15.6,.116,14,.99);
      if(!calm)locate('turbine',((t+11)%26)*6-78,-53,.15,76,4.5,1.06-.15*((t+11)%26)/26);
      if(stage===2&&!s.evacuated){
        if(!film&&s.evacGroup)passengers(s.evacGroup);
        if(!s.rescued&&t>catAt&&t-s.alarm>3.2&&!film&&Math.hypot(p.x+5.35,p.z-10.73)<11){
          kitten=locate('cat',-5.35,10.73,.19,11,.77,1+.065*sin(t),false);catAt=t+4.8+.48*sin(t);
        }
        if(!lastBypass&&s.bypass)locate('grille',1.73,5.2,.25,18,1.4,1,false);
      }
      lastBypass=!!s.bypass;
      const valve=window.boardingField?.service;
      if(valve?.open(stage,s)&&valve.phase(s,t).hot)locate('water',valve.x,valve.z,.23,8,1.14,1.28);
    }else if(zone==='tower'){
      if(s.beat!==1)locate('radar',0,-300.66,.085,8,1.3);
      locate('wind',-3,-302,.061,14,2.05,.88);
    }else if(zone==='hall'){
      const jam=s.beat===2||s.beat===3;
      if(!jam)locate('belt',Math.round(Math.max(-1,Math.min(1,p.x/2.8)))*2.8,
        Math.max(-619,Math.min(-596,p.z)),.146,14,1.38,.9);
      if(jam!==lastJam)locate('grille',0,-596,.31,24,1.26,jam?.69:1.08,false);
      lastJam=jam;
    }else if(zone==='apron'){
      const x=calm?0:-12+Math.min(29,(t-s.entered)*1.4);
      locate('turbine',x,-938,.25,64,3.24,1.03-.09*clamp((t-s.entered)/21));
      locate('wind',p.x+1.25,p.z-1,.118,9,0,s.ride?.active?1.25:1);
    }else if(zone==='bridge'||zone==='cabin'){
      const engine=p.z<-30.1?-36.1:-24.1;
      locate('turbine',1.3,engine,stage>=6?.159:.2,28,1.85,s.turbulence?1.24:.95);
    }
    if(wet&&zone==='terminal')locate('water',waterX??p.x,waterZ??p.z,.126,10,2.24);
    if(!calm&&window.boardingField?.trolley){
      const cart=window.boardingField.trolley(s,t,stage,false);
      const rolling=stage===2?t-s.alarm>1.3&&t-s.alarm<7.6:
        stage===6?t-s.turbulence<3.8:zone==='terminal'?t-s.shelfAt>1.6&&t-s.shelfAt<5.6:true;
      if(cart&&rolling){
        locate('wheels',cart.x,cart.z,.169,16,.97,zone==='apron'?1.33:.94);
        if(t>rollAt){locate('tag',cart.x,cart.z,.102,16,1.03,1+.12*sin(t),false);rollAt=t+.69;}
      }
    }
    const target=Math.max(p.sprint||0,clamp((62-p.hp)/46));
    effort+=(target-effort)*Math.min(1,dt*(target>effort?1.69:.59));
    if(!film&&effort>.22&&t>=breathAt){
      create('breath',false,.123*effort,0,p.hp<40?2640:4210,.79+.38*effort);
      breathAt=t+1.85-.71*effort;
    }
    for(const [key,voice] of loops){
      if(voice.seen!==serial){loops.delete(key);stop(voice,true);}
    }
  }
  return {tick,reset,enable,alarm,pass,spray,step};
};
