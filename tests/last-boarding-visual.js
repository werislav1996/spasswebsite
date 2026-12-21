// Only appended to a local HTTP response. Both the mission and the WebGL renderer stay active.
window.weaponLab=(()=>{
  const valid=(ok,msg)=>{if(!ok)throw Error(msg)};
  const names={
    fire:['Lichtschein','Feuerstrahl','Dämpferfunken','Pulverfunken','Nachglut'],
    smoke:['Rauch','Dämpferfahne'],cases:['Patronenhülsen','Hülsenböden'],
    bolt:['Verschluss','Kammerstängel','Unterhebel'],hand:['Stützhand','Abzugshand'],
    trigger:['Abzug','Abzugsfinger und Griff'],belt:['Gurtzuführung'],
    mag:['Magazin A','Magazin B','Ladepatrone','Gurtdeckel'],
    impact:['Trefferpartikel','Einschussmarken','Einschlagstaub']
  };
  const gl=renderer.getContext();
  const image=()=>canvas.toDataURL('image/jpeg',.95).split(',')[1];
  function begin(){
    muted=true;draw(last+50);draw(last+50);startTraining();
    valid(training&&mode==='play','training not available');
    const ext=gl.getExtension('WEBGL_debug_renderer_info');
    return {gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
      weapons:gear.map(w=>w.name),mobile,calm};
  }
  function profile(v){
    qualityMenu.value=String(v);qualityMenu.onchange();
    valid(preference===String(v),'profile was not applied');
  }
  function forward(dt){
    // Skip intermediate poses only between samples. Advance the real simulation in <=20 ms steps.
    while(dt>.000001){
      const delta=Math.min(.02,dt);step(delta);
      if(typeof weaponFx!=='undefined')residue.tick(delta,weaponFx);
      poseView(delta,false);
      dt-=delta;
    }
  }
  function load({id=0,ads=false,silenced=false,optic,lastRound=false}={}){
    clear();clearEffects();view.reset();spread.reset();stride.reset();trainingRoom.reset();shotSerial=0;
    const alt=id===1?0:1,mods={...boardingKit.defaults(id),silenced};
    if(optic)mods.optic=optic;
    setLoadout([id,alt],[mods,boardingKit.defaults(alt)]);
    Object.assign(player,{x:0,z:17,yaw:0,pitch:0,weapon:0,next:0,swap:0,series:0,afterShot:null,
      reload:0,emptyReload:false,inspect:0,cooldown:0,recover:0,actionLeft:0,aimPhase:0,
      ammo:loadout[0].capacity,clips:loadout.map(s=>s.capacity)});
    if(lastRound)player.ammo=player.clips[0]=1;
    stats.shots=stats.loads=stats.hits=stats.heads=hit=aimMix=0;clock=8;
    pointCamera();focus(ads);forward(.58);drawTraining(0);
    valid(aimMix===(ads?1:0),'not settled');
  }
  function read(){
    const bytes=new Uint8Array(canvas.width*canvas.height*4);
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    return bytes;
  }
  function delta(a,b,tip){
    const w=canvas.width,h=canvas.height,r2=(.009*h)**2;
    let pixels=0,bright=0,centre=0,near=0,peak=0;
    for(let i=0;i<a.length;i+=4){
      const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
      if(d<7)continue;
      const x=(i>>2)%w,y=(i>>2)/w|0;
      pixels++;peak=Math.max(peak,d);
      if(a[i]-b[i]>45)bright++;
      if((x-w/2)**2+(y-h/2)**2<r2)centre++;
      if((x-tip[0])**2+(y-tip[1])**2<(.19*h)**2)near++;
    }
    return {pixels,bright,near,centre,peak};
  }
  function probe(parts=['fire'],before=null){
    const actual=read(),tip=new T.Vector3();
    valid(view.muzzle(tip),'missing muzzle');
    tip.project(camera);
    const muzzle=[(tip.x+1)*canvas.width/2,(tip.y+1)*canvas.height/2];
    const found={muzzle,buffer:[canvas.width,canvas.height],shots:stats.shots,ammo:player.ammo,
      scope:!scopeGlass.hidden,quality,preference,ads:aimMix};
    if(before)found.event=delta(actual,before,muzzle);
    for(const part of parts){
      // Compare this exact pose with only the named object(s) omitted, without another simulation step.
      const off=[];
      trainingRoom.scene.traverseVisible(o=>{if(names[part].includes(o.name))off.push(o)});
      if(!off.length){found[part]=null;continue;}
      for(const o of off)o.visible=false;
      renderer.render(trainingRoom.scene,camera);
      found[part]=delta(actual,read(),muzzle);
      for(const o of off)o.visible=true;
    }
    renderer.render(trainingRoom.scene,camera);
    return found;
  }
  function shot(opts){
    load(opts);
    const before=read();
    fire();
    // Keep the production frame limiter. A 120 Hz display may render every other tick.
    const previous=frame,t0=last;
    let ticks=0;
    while(frame===previous&&ticks<6)draw(t0+(++ticks)*1000/opts.hz);
    valid(frame>previous,'no rendered frame at '+opts.hz);
    valid(stats.shots===1,'missing shot');
    return {...probe(['fire'],before),ticks};
  }
  function series(id){
    load({id});
    const samples=[];
    for(let i=0;i<3;i++){
      if(i)forward(Math.max(0,player.cooldown-.011));
      if(!player.series){padTrigger=true;syncTrigger()}
      drawTraining(.017);padTrigger=false;syncTrigger();
      valid(stats.shots===i+1,'series '+id+' / '+i+' / '+stats.shots);
      samples.push(probe(['fire']).fire?.pixels||0);
    }
    return samples;
  }
  function reloadSample(id,empty){
    load({id,lastRound:empty});
    fire();drawTraining(.025);
    const spent=player.ammo,release=probe(['fire','bolt']);
    forward(Math.max(player.cooldown,player.actionLeft)+.012);
    if(player.series)forward(.52);
    if(!player.reload)reload();
    valid(player.reload&&player.emptyReload===empty,'reload '+id);
    const snapshots=[];
    for(const fraction of [.275,.58]){
      const delta=player.reload-player.loadSpan*(1-fraction);
      forward(Math.max(0,delta));drawTraining(0);
      const hand=camera.getObjectByName('Stützhand');
      const point=hand.getWorldPosition(new T.Vector3()).project(camera);
      snapshots.push({...probe(['hand','mag','belt','trigger']),handAt:[point.x,point.y]});
    }
    forward(player.reload+.01);drawTraining(0);
    valid(player.ammo===loadout[0].capacity,'reload completion '+id);
    return {spent,empty,release,views:snapshots};
  }
  function mechanics(id){
    load({id});
    const w=loadout[0],bolt=camera.getObjectByName('Verschluss');
    const base=bolt.position.z,rest=read();
    fire();drawTraining(.015);
    const ignition=probe(['fire','impact','trigger'],rest);
    const ejectAt=w.handling.cycle*(w.manual?.44:.25);
    forward(Math.max(0,ejectAt-.012));drawTraining(0);
    const moving=probe(['bolt','cases','smoke','belt','impact']);
    const current=bolt.position.z,actual=read();
    moving.stroke=Math.abs(current-base);
    // Pose and camera stay fixed. Put only the moving bolt back at rest for this second draw.
    bolt.position.z=base;renderer.render(trainingRoom.scene,camera);
    moving.travel=delta(actual,read(),moving.muzzle).pixels;
    bolt.position.z=current;
    forward(.035);drawTraining(0);
    const coast=probe(['cases','smoke','impact']);
    forward(.045);drawTraining(0);const flight=probe(['cases','smoke','impact']);
    switchWeapon();forward(1.5);drawTraining(0);
    const swapped=equipped[player.weapon];
    valid(swapped!==id,'weapon swap '+id);
    const fresh=reloadSample(id,true),tactical=reloadSample(id,false);
    load({id});inspectGear();forward(.8);drawTraining(0);
    const inspect=probe(['trigger','belt','hand']);
    return {id,name:w.name,ignition,moving,coast,flight,swapped,fresh,tactical,inspect,
      aimed:shot({id,ads:true,hz:60}),quiet:shot({id,silenced:true,hz:60}),series:series(id)};
  }
  function closeTarget({id,photos}){
    load({id});
    player.x=-5.3;player.z=trainingRoom.line;pointCamera();forward(.12);drawTraining(0);
    const frames=[],sample=ms=>{
      const frame=probe(['impact']);
      frames.push({ms,impact:frame.impact?.pixels||0,photo:photos?image():null});
    };
    fire();drawTraining(.016);sample(16);
    valid(trainingRoom.lastShot.hits>0,'missed 3 m target '+id);
    const metres=trainingRoom.lastShot.distance/trainingRoom.lastShot.hits;
    valid(Math.abs(metres-3)<.1,'incorrect distance '+metres);
    for(const ms of [100,220,620]){
      forward((ms-frames.at(-1).ms)/1000);drawTraining(0);sample(ms);
    }
    // The training bag owns its decals and moves them with the fabric. Compare at the same time.
    const actual=read();
    trainingRoom.tick(clock,{...weaponFx,marks:false});renderer.render(trainingRoom.scene,camera);
    const marks=delta(actual,read(),[0,0]).pixels;
    trainingRoom.tick(clock,weaponFx);renderer.render(trainingRoom.scene,camera);
    return {id,name:gear[id].name,metres,marks,frames};
  }
  function capturePose(opts){
    load(opts);
    if(opts.pose==='reload'){
      player.ammo=player.clips[0]=0;reload();forward(player.loadSpan*(opts.fraction||.27));
    }else if(opts.pose!=='idle'){
      fire();drawTraining(0);forward((opts.ms??16)/1000);
    }
    drawTraining(0);
    return image();
  }
  function movieStart({id,reloading}){
    load({id});
    if(reloading){player.ammo=player.clips[0]=0;reload();return player.loadSpan;}
    fire();return Math.max(.36,loadout[0].handling.cycle+.1);
  }
  function movieStep(dt){drawTraining(dt);return image();}
  function pad(trigger){
    const pad={mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===7&&trigger}))};
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
    gamepad(1/60);
  }
  function inputs(){
    drawTraining(1/60);
    return {shots:stats.shots,aimMix,mode,trigger:firing,ammo:player.ammo,fx:probe(['fire']).fire};
  }
  return {begin,profile,load,shot,mechanics,closeTarget,frame:capturePose,movieStart,movieStep,inputs,pad,
    option({key,value}){
      const el=$(key);
      if(el.type==='checkbox')el.checked=value;else el.value=String(value);
      el.dispatchEvent(new Event('input',{bubbles:true}));
      el.dispatchEvent(new Event('change',{bubbles:true}));
      valid(settings[key]===value,'not applied '+key);
      return JSON.parse(localStorage.getItem('ted.boarding.profile.2')).prefs[key];
    },
    quiet(){
      load();
      const state=[camera.rotation.x,camera.rotation.y],before=read();
      fire();drawTraining(.036);
      const first=probe(['fire','bolt','cases','hand'],before);
      first.rotation=[camera.rotation.x-state[0],camera.rotation.y-state[1]];
      drawTraining(.05);first.tail=probe(['smoke','cases']);
      return first;
    },
    lightTest(){
      // Use identical event id and simulation time. Count only the foreground below the flash.
      const light=$('light'),old=light.checked;
      function sample(on){
        light.checked=on;light.dispatchEvent(new Event('input',{bubbles:true}));
        load();fire();drawTraining(1/60);return read();
      }
      const hot=sample(true),cold=sample(false);
      light.checked=old;light.dispatchEvent(new Event('input',{bubbles:true}));
      let lit=0,delta=0;
      for(let i=0;i<canvas.width*Math.floor(canvas.height*.33)*4;i+=4){
        const d=hot[i]-cold[i];
        if(d>=10){lit++;delta+=d;}
      }
      return {lit,delta};
    },
    options:()=>({...settings}),stage:()=>({mode,training}),
    memory:()=>({...renderer.info.memory,programs:renderer.info.programs.length,js:performance.memory?.usedJSHeapSize})};
})();
