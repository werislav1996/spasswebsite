// Evaluated in the real cabinet by house-of-the-ted.browser.py with its fixed-step pilot.
() => {
  const check=(ok,message)=>{if(!ok)throw Error(g.room.name+' / '+message);};
  const until=(done,seconds,dt=.025)=>{
    for(let i=0;i<Math.ceil(seconds/dt)&&!done();i++)frame(dt,false);
    check(done(),'timeout '+done);
  };
  const enemies=()=>g.actors.filter(a=>a.role==='enemy'&&!a.dead);
  const roster=()=>enemies().map(a=>a.id).join(' ');
  const approaches=[];
  function arrive(low,duo){
    action('home');fresh();resetRng();g.options.calm=duo;g.start(3,duo);g.skip();
    const water=low?'low':'high';
    pilot('middle',s=>s.n===1&&s.active(),water);
    check(g.mode==='rail'&&g.flags.water===water&&JSON.parse(g.checkpoint).flags.water===water,'sluice');
    check(roster()===(low?'rat crawl':'armor rat')&&g.event.person.id===(low?'repair':'security'),'first group');
  }
  function finish(low){
    pilot('middle',s=>s.n===2);
    check(g.room.kit==='boat'&&g.rescues===1&&g.pumpWorker===(low?'repair':'security'),'rescue route');
  }

  for(const low of [true,false])for(const duo of [false,true]){
    arrive(low,duo);
    const p=g.players[0],hits=g.players.map(p=>p.hits);
    if(low){
      const lock=g.actors.find(a=>a.id==='lock'),point=aimAt(lock,'core');
      check(point&&Math.hypot(point.x-.5,point.y-.5)<.06,'first shot centred on lock');
      step(.4,false);
      check(enemies().every(a=>!a.root.visible&&!aimAt(a))&&aimAt(lock),'lock before threats');
      check(fireAt(lock)&&!g.event.lock&&!g.event.person.rail.visible,'gate opened');
      step(1.7,false);
      for(const a of enemies()){
        check(a.entry==='cover'&&a.root.position.z>a.origin.z+1&&Math.abs(cast.floor(a))<.035&&aimAt(a),'deck '+a.id);
      }
    }else{
      const [guard]=enemies();
      until(()=>!guard.entryLocked,1);
      check(aimAt(guard,'core'),'first clear shot beside watchman');
    }
    pilot('middle',s=>s.wave===1&&s.gap>0);
    check(!g.event.done&&!enemies().length&&g.players.every((p,i)=>p.hits>hits[i]),'first group cleared');
    const start=g.time-g.gap;
    if(low){
      g.reload(p);check(p.load>0,'reload started');
      step(1.25,false);
      check(g.wave===1&&p.ammo===g.weapon(p).cap&&!p.load,'reload before second group');
    }
    until(()=>g.wave===2,2);
    const gap=g.time-start;
    check(roster()===(low?'armor leap':'leap'),'second group');
    if(low)check(gap>=1.59&&gap<=1.64,'deck pause '+gap);
    else{
      const [leap]=enemies(),fx=world.fx;
      g.reload(p);step(.2,false);
      const startX=fx.wakeX,startZ=fx.wakeZ;
      check(fx.wake>0&&!leap.root.visible&&!aimAt(leap)&&startZ<g.event.person.root.position.z,'submerged cue');
      step(.4,false);
      check(!leap.root.visible&&fx.wakeX>startX+.4&&fx.wakeZ>startZ+.6,'wake movement');
      const foam=world.walls[0].parent.children.filter(m=>m.visible&&m.geometry?.type==='TorusGeometry'&&m.material.transparent);
      check(foam.some(m=>m.material.opacity>.35&&Math.abs(m.position.x-fx.wakeX)<.3),'visible foam');
      until(()=>!leap.entryLocked,1);
      const aim=aimAt(leap),person=aimAt(g.event.person);
      check(aim&&person&&aim.x>person.x+.05&&!fx.wake,'clear line past watchman');
      const hp=leap.hp;
      check(fireAt(leap)&&leap.hp<hp&&!g.event.done,'first aimed hit on surfacing');
    }
    finish(low);
    approaches.push([low?'low':'high',duo?2:1,+gap.toFixed(3)]);

    // Actual attacks consume the last life. Continue keeps the half-finished rescue.
    arrive(low,duo);
    const event=g.event;
    if(low)check(fireAt(g.actors.find(a=>a.id==='lock')),'unlock before continue');
    for(const q of g.players)q.lives=1;
    until(()=>g.mode==='continue',7);
    const left=event.left;
    step(.55,false);action('continue');
    check(g.event===event&&!event.lock&&!event.done&&event.left===left&&g.used===1,'resume in place');
    finish(low);
  }

  // If the first group falls before the lock is opened, still allow time to reload.
  g.inspectRoom(3,1,true);until(()=>g.active(),3);
  for(let i=0;i<125&&enemies().length;i++){
    if(!g.players[0].delay)enemies().some(a=>fireAt(a));
    frame(.05,false);
  }
  step(1.8,false);
  check(!enemies().length&&g.wave===1&&g.event.lock,'wait for gate');
  check(fireAt(g.actors.find(a=>a.id==='lock')),'late gate');
  step(1.48,false);check(g.wave===1,'late reload beat');
  step(.2,false);check(g.wave===2,'release after late unlock');

  g.inspectRoom(3,0);until(()=>g.active(),4);
  check(g.event.type==='water'&&g.event.left>8.95&&g.event.left<=9,'nine-second choice');
  step(8.94,false);check(!g.event.done&&!g.flags.water,'no early default');
  step(.08,false);check(g.event.done&&g.flags.water==='high','default to watchman');

  // Force an otherwise due strike on the last leg of the approach.
  g.inspectRoom(3,1,true);until(()=>g.active(),3);
  const rat=enemies()[0];
  rat.age=rat.duration-.02;rat.exposure=1;rat.inSight=true;
  frame(.03,false);
  check(g.mode==='rail'&&rat.retreat>0&&!rat.exposure&&g.players[0].lives===5,'safe on the rail');

  // Block the actual hit ray for one sample near the deadline. Visibility on
  // either side must not add up, even when the threat is back in frame at impact.
  for(const missile of [false,true]){
    for(const blocked of [true,false]){
      g.inspectRoom(3,0);g.queue=[[missile?'squid':'rat']];
      until(()=>g.mode==='live',5);
      if(missile)until(()=>g.actors.some(a=>a.role==='hazard'),6);
      const a=g.actors.find(a=>a.role===(missile?'hazard':'enemy')),limit=missile?.85:.76;
      until(()=>a.duration-a.age<limit,6,.01);
      check(a.exposure>.2,'initial visibility '+a.id);
      if(blocked){
        const at=world.camera.position.clone();at.z-=.47;
        world.obstacles.push(new THREE.Box3().setFromCenterAndSize(at,new THREE.Vector3(12,12,.3)));
        frame(.01,false);world.obstacles.pop();
        check(!a.exposure,'occlusion resets sight '+a.id);
      }
      const over=()=>missile?!g.actors.includes(a):a.retreat>0;
      until(over,1,.01);
      check(g.players[0].lives===(blocked?5:4),'damage threshold '+a.id);
    }
  }
  return approaches;
}
