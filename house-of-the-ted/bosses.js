'use strict';
// Phase changes and attack repetitions have different lifetimes. Broken equipment
// persists across attacks. Heat, submersion and open jaws only last for one cycle.
House.battles=function(g,cast,audio,{item,spawn,projectile,eliminate,notify}){
  const {actors,remove,pose,burst}=cast,fx=()=>g.world.fx;
  const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>x*x*(3-2*x);
  function stage(set){
    const b=g.cfg.boss,a=cast.make(b.model,'enemy',b,set);
    a.phase=0;a.strikes=0;a.intro=1;a.devices=[];a.low=0;a.locked=false;
    reveal(a,0,set.fx);
  }
  function create(a){
    const b=a.boss;g.boss=a;actors.push(a);
    const scale=g.difficulty.hp*(g.players.length===2?1.46:1);
    a.bars=b.phases.map(p=>Math.round(p.hp*scale));
    a.max=a.hp=a.bars.reduce((x,y)=>x+y,0);
    pose(a,g.time);
  }
  function reveal(a,f,sceneFx=fx()){
    const t=smooth(clamp(f));a.intro=1-t;
    const [x,y,z,yaw]=({cook:[-2.03,0,-2.14,-.88],mill:[0,-1.27,-.91,0],ice:[0,-.32,-1.1,.29],
      rat:[1.2,-2.35,-1.47,-.43],mech:[2.41,0,-1.28,1.56],colony:[0,-2.21,-.44,0]})[a.id];
    a.root.position.set(x*(1-t),y*(1-t)+(a.id==='mill'?.115:0),-4.54+z*(1-t));
    a.root.rotation.y=yaw*(1-t);a.shell&&(a.locked=f<.86);
    if(a.id==='rat'){sceneFx.wake=1-t;sceneFx.wakeX=a.root.position.x;}
    if(f>.38&&!a.revealed){a.revealed=true;audio.sting(g.c-2);cast.impact(a.root.position.clone().add(new g.world.V(0,1,.33)),
      ['metal','metal','ice','glass','metal','flesh'][g.c],2);}
    pose(a,g.time,Math.sin(Math.PI*t)*.85);
  }
  function panel(a,id,side){
    const d=item(id,side*2.19,1.24,-1.58,id==='heater'?'Heizen':'Strom');
    d.durability=id==='heater'?1:2;d.device=true;a.devices.push(d);
  }
  function setPhase(a){
    a.low=a.bars.slice(a.phase+1).reduce((x,y)=>x+y,0);
    a.intro=0;a.phaseTime=0;a.devices=[];a.armor=0;
    for(const o of actors.slice())if(o!==a)remove(o);
    const phase=a.boss.phases[a.phase];
    if(a.id==='mill'){
      if(a.phase!==1)panel(a,'breaker',-1);
      if(a.phase!==0)panel(a,'breaker',1);
      fx().motor=1;
    }
    if(a.id==='cook')a.armor=[3,2,0][a.phase];
    if(a.id==='colony')fx().fall=a.phase*.36;
    a.duration=phase.seconds*g.difficulty.time;
    bossCycle(a);
  }
  function bossCycle(a){
    a.move=a.boss.phases[a.phase].move;a.age=0;a.target=a.strikes++%g.players.length;
    a.warn=false;a.interrupted=false;a.sent=new Set();a.submerged=false;
    a.wind=0;a.charge=0;a.drawBack=a.follow=0;a.side=a.strikes%2?1:-1;
    if(a.id==='ice'){
      fx().heat=0;
      if(!a.devices.length){
        panel(a,'heater',a.side);
        if(a.phase!==0)panel(a,'heater',-a.side);
      }
    }
    a.locked=!!a.devices.length||a.move==='meltdown';
    if(a.id==='rat')a.submerged=true;
    pose(a,g.time);
  }
  function device(d,p,point){
    const a=g.boss;
    if(!a?.devices.includes(d))return;
    burst(point,0xffbf3d,14);audio.clip('clink');
    if(--d.durability>0){d.text='Noch einmal';d.hurt=.16;return;}
    a.devices.splice(a.devices.indexOf(d),1);remove(d);g.credit(p,'actions',120);
    if(a.id==='ice')fx().heat=a.devices.length?.48:1;
    if(a.id==='mill')fx().motor=a.devices.length?.44:0;
    if(!a.devices.length){
      a.locked=false;if(a.shell)cast.impact(a.root.position.clone().add(new g.world.V(0,1.84,.77)),'ice',3);audio.clip('relay');notify(a.id==='mill'?'Band blockiert!':'Eis schmilzt!',.86);
      // Even a last-second activation leaves time for a reload and a shot.
      if(a.id==='ice')a.age=Math.min(a.age,a.duration-3.15);
      pose(a,g.time,a.wind);
    }
  }
  function bossAI(a,dt){
    a.age+=dt;a.phaseTime+=dt;
    const u=clamp(a.age/a.duration),p=a.phase,m=a.move,s=a.side;
    a.drawBack=a.follow=0;
    // The very same cue that releases the projectile drives the anticipation
    // and follow-through. Keep these intervals in seconds on all difficulties.
    const at=(time,fn)=>{
      const delta=(u-time)*a.duration;
      if(!a.interrupted){
        if(delta<0)a.drawBack=Math.max(a.drawBack,smooth(clamp(1+delta/.68)));
        else a.follow=Math.max(a.follow,1-smooth(clamp(delta/.48)));
      }
      if(u<time||a.sent.has(time))return;
      a.sent.add(time);fn();
    };
    function volley(id,offsets){for(const x of offsets)projectile(a,id,x);}
    function escort(id){
      if(!actors.some(o=>o!==a&&o.role==='enemy'&&!o.dead))
        for(let i=0;i<2;i++)spawn(id,i,2,true);
    }
    let x=0,y=0,z=-4.39;
    a.wind=smooth(clamp((u-.33)/.52));
    switch(a.id){
      case 'cook':
        x=Math.sin(a.phaseTime*1.35)*.85;z+=p===2?2.26*a.wind:.5*a.wind;
        at(.18,()=>volley('pan',[s*.79]));
        if(p>0)at(.64,()=>volley(p===1?'knife':'pan',[-s*.85]));
        break;
      case 'mill':
        y=.115;x=Math.sin(a.phaseTime*1.18)*(a.locked?.31:.14);
        z+=fx().motor*1.19*Math.sin(pi*u);
        at(.35,()=>volley('blade',a.locked?[-1.46,1.46]:[s*1.2]));
        if(m==='jam')at(.76,()=>volley('blade',[-s*1.38]));
        break;
      case 'ice':
        x=.54*Math.sin(a.phaseTime*.96);z+=a.locked?.32:1.37;
        at(.46,()=>volley('hail',p===2?[-1.39,0,1.39]:[-1.15,1.15]));
        if(a.locked)at(.84,()=>volley('hail',[0]));
        break;
      case 'rat':{
        const breach=[.39,.32,.49][p];
        const v=clamp((u-breach)/.16);a.submerged=u<breach;
        x=s*(1.52-.73*v);y=-2.68*(1-smooth(v))+.26*Math.sin(pi*v);
        z=-5.53+2.36*clamp(u/breach)+1.21*v;
        fx().wakeX=x;fx().wake=u<breach+.13?Math.min(1,u/breach):0;
        if(m==='pack')at(.03,()=>escort('rat'));
        at(breach+.21,()=>volley('acid',m==='breach'?[-1.07,1.07]:[0]));
        break;
      }
      case 'mech':
        x=1.53*Math.tanh(1.71*Math.cos(a.phaseTime*1.49));
        z+=.54*Math.sin(a.phaseTime*1.7);
        at(.52,()=>{if(!a.interrupted)volley('blade',p===0?[0]:[-1.4,1.4]);});
        break;
      case 'colony':
        x=.18*Math.sin(a.phaseTime*1.66);
        if(m==='brood')at(.18,()=>escort('mimic'));
        if(m==='claw'){
          z+=.36*Math.sin(pi*u);
          at(.28,()=>volley('blade',[s*1.72]));at(.67,()=>volley('blade',[-s*1.72]));
        }
        if(m==='meltdown'){
          a.locked=u<.32||u>.94;a.wind=a.locked?0:1;
          fx().fall=.72+.19*(1-a.hp/a.bars[2]);
          at(.28,()=>volley('acid',[-1.68,1.68]));
          at(.73,()=>volley('acid',[0]));
        }
        break;
    }
    if(!a.warn&&u>({cook:.08,mill:.21,ice:.32,rat:.18,mech:.07,colony:.1}[a.id])){
      a.warn=true;audio.tone(247,.42,.097,'sawtooth',1.8);
    }
    const dist=Math.hypot(x-a.root.position.x,z-a.root.position.z);
    a.distance=(a.distance||0)+Math.min(.32,dist);a.speed=dist/Math.max(.01,dt);
    a.root.position.set(x,y,z);a.root.rotation.y=-x*.13;
    if(a.id==='rat'&&u>.5&&!a.submerged)fx().breach=true;
    pose(a,g.time,a.wind);
    if(u>=1)bossCycle(a);
  }
  const pi=Math.PI;
  function hitBoss(a,p,damage,zone,point){
    if(a.locked||a.submerged||zone==='shield'){
      audio.clip('clink');burst(point,0x83dcfa,4);return false;
    }
    const weak=zone==='weak',gear=a.phase===0?'pan':'pot';
    if(a.armor){
      if(!weak&&zone!==gear){audio.clip('clunk');return false;}
      a.armor--;audio.clip('clink');burst(point,0xffbb42,9);
      if(!a.armor){audio.clip('crack');notify('Schutz gebrochen!',.86);}
      return true;
    }
    if(a.id==='mech'){
      if(!weak){audio.clip('clink');return false;}
      if(!a.interrupted&&a.age<a.duration*.52&&(a.charge+=damage)>=4){
        a.interrupted=true;notify('Salve gestoppt!',.8);audio.clip('crack');
      }
    }
    a.hp=Math.max(a.low,a.hp-damage*(weak?1.62:a.id==='colony'?.24:.38));
    if(a.hp<=0){
      if(a.id==='colony')fx().fall=1;
      fx().wake=0;eliminate(a,p,point);
    }else if(a.hp<=a.low){
      a.phase++;setPhase(a);audio.sting(g.c+a.phase);
      notify(a.boss.phases[a.phase].label,1.15);
    }
    return true;
  }
  return {stage,create,reveal,setPhase,bossAI,hitBoss,device};
};
