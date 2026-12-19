// Injected by last-boarding-cadence.py. All timing below uses simulation
// seconds. Drawing to the GPU is covered separately by the capture test.
window.cadence=(()=>{
  let times=[],audio=[],recoils=0,traces=0,pulses=0,seats=0;
  const send=(target,type,id=45,kind='touch',button=0,buttons=1,x=580,y=220)=>{
    target.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:kind,button,buttons,
      bubbles:true,cancelable:true,clientX:x,clientY:y}));
  };
  const down=()=>send($('fire'),'pointerdown');
  const up=()=>send($('fire'),'pointerup',45,'touch',0,0);
  const tap=()=>{down();up();};
  function setup(){
    armTest.start();muted=false;remix();
    // Exercise actual starts, but silence accelerated playback at the very end of the graph.
    mix.master.gain.value=0;
    renderer.render=()=>{};
    const shoot=view.shot,sound=foley.play,move=ballistics.recoil,trace=trainingRoom.startShot;
    const pulse=spread.shot,cue=foley.cue;
    view.shot=e=>{
      verify(e.weapon===loadout[player.weapon].id&&e.empty===(player.ammo===0),'wrong event');
      times.push([e.id,e.time,clock]);shoot(e);
    };
    foley.play=(id,space,distance,pan,quiet,e)=>{
      verify(e&&e.id===times.at(-1)[0]&&quiet===e.spec.mods.silenced,'sound event');
      verify(sound(id,space,distance,pan,quiet,e),'missed attack');
      audio.push(e.id);
    };
    foley.cue=(id,action)=>{if(action==='shell')seats++;return cue(id,action);};
    ballistics.recoil=(...args)=>{recoils++;move(...args);};
    trainingRoom.startShot=spec=>{traces++;trace(spec);};
    spread.shot=spec=>{pulses++;pulse(spec);};
    return context.resume().then(()=>context.state);
  }
  function select(id,quiet=false,extended=false){
    foley.stop();loadWeapon(id,{...boardingKit.defaults(id),silenced:quiet,extended});
    times=[];audio=[];effects.flashes=effects.cases=recoils=pulses=traces=seats=0;
    return loadout[0];
  }
  function run(id,fps,quiet,ads){
    const s=select(id,quiet),label=s.name+' '+fps+' quiet='+quiet+' ADS='+ads,dt=1/fps;
    const tick=()=>drawTraining(dt);
    if(ads){focus(true);for(let i=0;i<fps*.5;i++)tick();verify(aimMix===1,label+' ADS');}
    if(s.mode==='auto')down();else tap();
    verify(stats.shots===1&&player.ammo===s.capacity-1,label+' direct edge');
    let n=0;
    while(!player.reload&&n++<fps*40){
      if(player.ammo&&s.mode!=='auto'&&!player.series&&!queued&&player.cooldown<=dt+.001)tap();
      tick();
      verify(player.ammo===s.capacity-stats.shots&&player.clips[0]===player.ammo,label+' debit');
    }
    up();
    const counts=[stats.shots,times.length,audio.length,recoils,traces,pulses,effects.flashes,effects.cases];
    verify(player.reload>0&&counts.every(c=>c===s.capacity),label+' counts '+counts);
    let error=0,displayLag=0;
    for(let i=1;i<times.length;i++){
      verify(times[i][0]===times[i-1][0]+1,label+' missing id');
      const ideal=i*s.delay+Math.floor(i/3)*s.pause;
      const actual=times[i][2]-times[0][2];
      verify(actual>=ideal-1e-8&&actual<=ideal+dt+1e-8,label+' early or late shot '+i);
      displayLag=Math.max(displayLag,actual-ideal);
      error=Math.max(error,Math.abs(times[i][1]-times[0][1]-ideal));
    }
    verify(error<1e-7,label+' drift '+error);
    let old=0;
    while(player.reload){
      tick();
      if(tubeFed(s)){
        verify(player.ammo-old<=1&&player.ammo===seats,label+' shell timing');
        old=player.ammo;
      }
    }
    verify(stats.loads===1&&player.ammo===s.capacity&&stats.shots===s.capacity,label+' full');
    switchWeapon();advanceTime(.76);verify(player.weapon===1,label+' switch');
    switchWeapon();advanceTime(.76);verify(player.weapon===0&&player.ammo===s.capacity,label+' return');
    return {count:stats.shots,error,displayLag,duration:times.at(-1)[1]-times[0][1]};
  }
  function edges(){
    for(const g of gear){
      const s=select(g.id);
      tap();tap();
      if(s.mode==='semi')tap();
      advanceTime(2);
      const expected=s.mode==='burst'?6:s.mode==='semi'?3:1;
      verify(stats.shots===expected,s.name+' quick edges '+stats.shots);
      select(g.id);player.ammo=player.clips[0]=0;tap();
      verify(!stats.shots&&!audio.length&&!times.length&&player.reload>0,s.name+' dry');
      drawTraining(.02);verify(!effects.flashes&&!effects.cases,s.name+' ghost effect');
      select(g.id);
      const pad=$('pad'),r=pad.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      send(pad,'pointerdown',4,'touch',0,1,x,y);
      send(pad,'pointermove',4,'touch',-1,1,x,y-r.width*.4);
      advanceTime(.39);verify(player.sprint>.5,g.name+' sprint');
      send($('aim'),'pointerdown',5);down();
      send($('fire'),'pointerdown',6);up();advanceTime(.21);
      verify(firing&&aim&&player.moving>0&&stats.shots>=1,g.name+' independent fingers');
      send($('fire'),'pointercancel',6);send(pad,'pointerup',4);send($('aim'),'pointerup',5);
      const n=stats.shots;advanceTime(.82);
      verify(!firing&&!stick.y&&(s.mode==='burst'?stats.shots===3:stats.shots===n),g.name+' release');
    }
    for(const id of [16,17]){
      select(id);tap();switchWeapon();advanceTime(1.2);
      verify(stats.shots===3&&player.weapon===1&&player.clips[0]===gear[id].capacity-3,'burst before swap');
      select(id);player.ammo=player.clips[0]=2;tap();advanceTime(.5);
      verify(stats.shots===2&&player.reload>0,'short last burst');
    }
    for(const id of [9,26,27]){
      const s=select(id,false,true);
      player.ammo=player.clips[0]=0;reload();
      advanceTime(player.loadSpan*(.18+.5*.84/s.capacity));
      verify(player.ammo===1&&seats===1,'first cartridge '+id);
      switchWeapon();advanceTime(.8);switchWeapon();advanceTime(.8);
      verify(player.ammo===1,'partial inventory '+id);
      reload();tap();advanceTime(5);
      verify(seats===2&&stats.shots===1&&player.ammo===1,'stop feed to fire '+id);
    }
    select(21);down();draw(last+2500);up();advanceTime(1);
    verify(stats.shots===1,'stall catch-up');
    select(0);
    const look=$('look');
    send(look,'pointerdown',1,'mouse',2,2);
    send(look,'pointermove',1,'mouse',0,3);
    send(look,'pointermove',1,'mouse',0,2);
    send(look,'pointerup',1,'mouse',2,0);
    advanceTime(.5);verify(stats.shots===1&&aim&&!firing,'mouse chord');
    return '29 rapid, dry and multitouch sequences, burst/swap, short burst, 3 XL tubes, stall and mouse chord passed';
  }
  return {setup,run,edges};
})();
