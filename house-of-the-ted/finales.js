'use strict';
House.finales=function(g,cast,audio){
  const world=g.world,{V,T}=world;
  const ease=T.MathUtils.smoothstep;
  // Slide, crane, dolly, impact light, material, first and second accents.
  const shots={
    cook:[-.81,.23,1.21,0xff8c46,'metal',.21,.92],
    mill:[.96,-.37,.69,0xff6b22,'metal',.24,.79],
    ice:[-.92,.45,.84,0x85edff,'ice',.17,.73],
    rat:[1.17,.77,.97,0x75e2ff,'glass',.32,1.15],
    mech:[-1.12,-.29,.67,0x53f9ff,'metal',.18,.64],
    colony:[.54,.93,-.44,0xff3827,'flesh',.35,1.28]
  };
  function last(a,p,point){
    if(!g.active()||g.finish)return;
    const at=a.root.position.clone();
    at.y+=a.height*.57;
    g.finish={actor:a,at:g.time,who:p.i,target:at.lerp(point,.24)};
    audio.tone(115,.41,.114,'sine',.3);
    audio.clip('wood2',.36,.49,p.i?.26:-.26);
  }
  function speed(){
    if(!g.finish)return 1;
    const t=g.time-g.finish.at;
    return 1-.76*ease(t,.04,.094)*(1-ease(t,.27,.46));
  }
  function fall(a){
    const t=g.time-g.finish.at;
    // Hold the first impact, then release the weight into the fall. Input,
    // reloads, rescue deadlines and the player's time charge keep real time.
    const debt=.183*ease(t,.043,.326)*(1-ease(t,.34,.79));
    a.fall=a.fallTime-(t-debt);
  }
  function track(pos,look){
    const f=g.finish,t=g.time-f.at;
    if(g.mode==='rail'||g.event&&!g.event.done||g.actors.some(a=>a.role==='hazard'))return;
    const weight=ease(t,0,.27)*(1-ease(t,.36,.89));
    const range=pos.distanceTo(f.target);
    pos.lerp(f.target,weight*Math.min(.092,.37/Math.max(range,1)));
    look.lerp(f.target,weight*.24);
  }
  function begin(a,point){
    g.finish=null;g.defeated=a;
    g.deathCam=world.camera.position.clone();
    g.deathLook=world.camera.getWorldDirection(new V()).multiplyScalar(8).add(g.deathCam);
    a.impactPoint=point.clone();a.beat=0;
    a.focusAt=a.root.position.clone();a.focusAt.y+=a.height*.61;
  }
  function camera(pos,look){
    const a=g.defeated,t=g.t;
    pos.copy(g.deathCam);look.copy(g.deathLook);
    if(g.options.calm)return;
    const [x,y,z]=shots[a.id],slide=ease(t,.03,1.83),punch=ease(t,0,.44)*(1-ease(t,.5,1.83));
    const follow=a.focusAt.clone();
    follow.y=Math.max(.32,follow.y*(1-.78*ease(t,.41,1.86)));
    if(a.id==='rat')follow.y=Math.max(.08,follow.y-.47*slide);
    if(a.id==='mill')follow.y+=.46*slide;
    if(a.id==='colony')follow.y+=.7*slide;
    pos.x+=x*slide;pos.y+=y*slide;pos.z-=z*slide+.53*punch;
    look.lerp(a.impactPoint,punch*.55).lerp(follow,slide*.87);
    pos.y+=.041*Math.sin(t*43)*(1-ease(t,.07,.55));
  }
  function breakdown(a){
    const t=a.fallTime-a.fall,[,,,color,kind,first,second]=shots[a.id];
    const timeline=[0,first,second,1.58];
    while(a.beat<timeline.length&&t>=timeline[a.beat]){
      const i=a.beat++,side=i%2?1:-1;
      let at=i===0?a.impactPoint.clone():a.root.position.clone().add(new V(side*.53,Math.max(.27,1.87-t),.66));
      let sound='clunk';
      if(a.id==='cook'){
        if(i===1){
          at=a.tool.getWorldPosition(new V());
          cast.detach(a.tool,new V(2.63,2.48,1.71),9);sound='clink';
        }
        if(i===3)sound='wood2';
      }else if(a.id==='mill'){
        if(i===1||i===2){
          const frame=a.frames[i-1];at=frame.localToWorld(new V(0,1,.42));
          const rotor=a.rotors.find(o=>o.parent===frame);
          cast.detach(rotor,new V((i===1?-1:1)*2.4,1.8,2.35),19*side);
        }
        world.fx.motor=1-i/3;
      }else if(a.id==='ice'){
        sound='crack';
        if(i>0){
          const shards=a.zones.filter(m=>m.visible&&m.userData.surface==='ice'&&m.userData.zone!=='shield'&&m.userData.zone!=='leg');
          shards.slice(0,5).forEach((m,j)=>cast.detach(m,new V((j-2)*1.04,1.44+j*.49,1.05+j*.38),j*3-5));
        }
      }else if(a.id==='rat'){
        sound='water';at.y=.07;at.x+=.45*side;
        world.fx.wakeX=at.x;world.fx.wake=1;
        cast.burst(at,[0x9eced6,0xe5f9f6],22,'glass');
      }else if(a.id==='mech'){
        sound=i%2?'relay':'clink';
        for(const guard of a.plates)if(guard.visible&&!guard.severed&&i>=1){
          at=guard.getWorldPosition(new V());
          cast.detach(guard,new V(guard.position.x*5,2.34+i*.17,1.9),side*8);break;
        }
      }else{
        sound=i<3?'creak':'crack';
        at=a.head.getWorldPosition(new V());at.y=Math.max(.31,at.y);
        for(const s of [-1,1]){
          const vent=at.clone();vent.x+=s*(1.83-i*.49);
          world.residue.smoke(vent,3);cast.burst(vent,[0x7d1224,0xff762c],14,'flesh');
        }
      }
      cast.impact(at,kind,i===3?3:1.87);world.residue.smoke(at,2);
      world.pulse(at,color,g.options.calm?4:i===2?24:13);
      audio.clip(sound,.82,.66+i*.07,side*.42);
      audio.tone([108,73,226,65,338,49][g.c],.43,.11,'triangle',.28+i*.09);
    }
  }
  return {last,track,fall,speed,begin,camera,breakdown};
};
