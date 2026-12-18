{
// Injected by last-boarding-browser.py into the private mission closure.
// Drive the same input axes, collision checks, weapons, timers and objectives as a player.
const check=(ok,why)=>{if(!ok)throw Error(why);};
const realRender=renderer.render.bind(renderer);
let paintFrame=false,seen=[],visited=[],navGoal='',route=[],previous='',since=0,prevPoint=null;
const navigatorTest=boardingNavigation((x,z)=>walkable(x,z));
renderer.render=(...args)=>{if(paintFrame)realRender(...args);};
function frames(n,paint=false){
  for(let i=0;i<n;i++){
    paintFrame=paint&&i===n-1;draw(last+50);
    if(film.name)prevPoint=null;
    if(mode==='play'&&!film.name){
      const a=ted.a;
      check([a.x,a.z,a.y,a.yaw,a.phase,player.x,player.z,clock].every(Number.isFinite),'non-finite pose');
      if(prevPoint&&prevPoint.sector===story.sector&&!story.ride?.active){
        check(Math.hypot(a.x-prevPoint.x,a.z-prevPoint.z)<.51,'Ted jumped: '+JSON.stringify([prevPoint,a]));
      }
      prevPoint={x:a.x,z:a.z,sector:story.sector};
      if(!story.ride?.active)check(walkable(a.x,a.z),'Ted off floor '+JSON.stringify([stage,a.x,a.z,a.task,story.sector]));
      if(!story.ride?.active)check(Math.abs(a.y-floorAt(a.z,a.x))<.001,'Ted height');
    }
  }
}
function snapshot(){
  return {stage,mode,clock,yaw:player.yaw,pitch:player.pitch,hp:player.hp,x:player.x,z:player.z,film:film.name,time:film.time,task:currentTask(),
    actor:ted.snapshot(),story,stats,seen,visited,route,quality,mobile,calm,muted,bonus,
    active:foes.filter(f=>f.mesh.visible&&f.hp>0).map(f=>[f.role,f.x,f.z,f.hp,f.lineClear])};
}
function detour(){
  // Sprint past the general into the centre aisle, then peel away to the east.
  const a=ted.a,p=player;let passed=false;
  check(p.z>a.z,'starting order');
  keys.add('ShiftLeft');
  for(const [x,z] of [[-1.17,10.82],[10.38,14.74]]){
    for(let i=0;i<105&&Math.hypot(p.x-x,p.z-z)>.45;i++){
      navigate(['detour',x,z,1],false);frames(1);
      if(x<0&&p.z<a.z-.15)passed=true;
    }
    check(Math.hypot(p.x-x,p.z-z)<.7,'detour blocked');
  }
  clear();frames(40,true);
  const gap=Math.hypot(p.x-a.x,p.z-a.z);
  check(passed&&gap>12&&story.checkedDesk,'pass, detour or independent desk task failed');
  return {gap,passed,at:[a.x,a.y,a.z]};
}
function idle(){
  frames(600);
  const before=ted.snapshot();
  check(story.checkedDesk,'Ted failed desk assignment');
  for(let i=0;i<120;i++){look(.2/(mobile?.0046:.00245),i%30<15?96:-96);frames(1);}
  check(Math.hypot(before.x-ted.a.x,before.z-ted.a.z)<.001,'camera moved Ted');
  keys.add('KeyS');frames(8);keys.clear();frames(6);
  check(Math.hypot(before.x-ted.a.x,before.z-ted.a.z)<.05,'Ted reversed');
  return snapshot();
}
function navigate(goal,attack){
  const p=player,[,x,z,r]=goal;
  const id=[stage,story.sector,story.beat,x.toFixed(1),z.toFixed(1)].join('/');
  if(navGoal!==id||!route.length||steps%11===0||!navigatorTest.clear(p.x,p.z,...route[0])){
    navGoal=id;route=navigatorTest.route(p.x,p.z,x,z);
  }
  while(route.length>1&&Math.hypot(route[0][0]-p.x,route[0][1]-p.z)<.24)route.shift();
  const [u,v]=route[0]||[p.x,p.z],dx=u-p.x,dz=v-p.z;
  const walk=Math.atan2(dx,-dz);
  const d=Math.hypot(dx,dz);
  const reach=Math.hypot(x-p.x,z-p.z)<Math.min(r*.39,.32);
  let pace=reach||story.ride?.active||d<.055?0:Math.min(.87,d*1.9);
  const candidates=foes.filter(f=>f.mesh.visible&&f.hp>0&&sight(p.x,p.z,f.x,f.z));
  const dist=f=>Math.hypot(f.x-p.x,f.z-p.z);
  candidates.sort((a,b)=>dist(a)-dist(b));
  const enemy=attack&&candidates.find(f=>dist(f)<15);
  firing=!!enemy;
  if(enemy){
    p.yaw=Math.atan2(enemy.x-p.x,p.z-enemy.z);
    p.pitch=Math.atan2(floorAt(enemy.z)+1.46-floorAt(p.z)-1.57,dist(enemy));
  }else if(!story.ride?.active){p.yaw=walk;p.pitch=0;}
  stick.x=Math.sin(walk-p.yaw)*pace;stick.y=-Math.cos(walk-p.yaw)*pace;
}
let staffCheck=false,passCheck=false,restored=false,steps=0,stairs=false,cabin=false,tower=false,ride=false,shotOnTug=false;
const filmChecks=new Map();
function checkCast(){
  const valid=v=>[v.x,v.y,v.z].every(Number.isFinite);
  check(valid(camera.position)&&valid(general.position)&&Number.isFinite(camera.fov),'camera or Ted pose');
  for(const body of [ally,passingDiana,caseMesh,...foes.map(f=>f.mesh)]){
    if(body.visible)check(valid(body.position)&&Number.isFinite(body.rotation.y),'invalid cast position');
  }
  if(!film.name)return;
  const key=film.name,prior=filmChecks.get(key);
  const actors=JSON.stringify([ted.a.x,ted.a.z,player.x,player.z,clock,foes.map(f=>[f.x,f.z,f.hp])]);
  if(prior)check(prior===actors,'simulation drift during '+key);
  else filmChecks.set(key,actors);
}
function run(which,skip,restoreRide,photos){
  const rescues=which!=='lounge'||skip;
  for(let i=0;i<700;i++){
    check(steps++<7800,'mission took too long');
    if(mode!=='play')break;
    if(film.name){
      const id=film.name;
      if(seen.at(-1)!==id){
        seen.push(id);
        const time=film.time,prior=JSON.stringify([ted.a.x,ted.a.z,player.x,player.z,clock]);
        overlay('pause');frames(2);
        check(time===film.time&&prior===JSON.stringify([ted.a.x,ted.a.z,player.x,player.z,clock]),'pause drift '+id);
        play();
      }
      if(skip)film.skip();
      else{
        const times={intro:[1,3,5,6,8,10.6,14.9],ending:[1.2,3.7,6.7,8.8,10.5,13.2],challenge:[1.1,4],decoy:[.9,2,3.1],alarm:[1.8],lift:[1.7],boarding:[.5],pursuit:[.22,1,2.52],surrender:[1.6]};
        const mark=times[id]?.find(n=>film.time<n&&film.time+.05001>=n);
        frames(1,!!mark);checkCast();
        if(mark&&photos)return {photo:(which==='lounge'?'lounge-':'')+id+mark};
      }
      continue;
    }
    if(stage===4&&!story.route){
      check(!$('junction').hidden,'route controls hidden');
      $(which==='cafe'?'goCafe':'goLounge').click();
    }
    const s=story,p=player,a=ted.a;
    if(stage===4&&s.route==='cafe'&&!s.sector&&!s.towerDone){
      if(!s.pass)check(!walkable(service.x,service.z),'locked service door');
      else if(!passCheck){
        check(bonus&&checkpoint.bonus&&walkable(service.x,service.z),'snack or unlocked service door');
        check(!$('junction').hidden&&!$('goService').hidden&&!$('goHall').hidden,'return choices');
        passCheck=true;
        return {choose:skip?'service':'hall',checkpoint:localStorage.getItem('ted.boarding.profile.2')};
      }else if(s.staffEntry&&!staffCheck){
        check(checkpoint.story.staffEntry===(skip?'service':'hall')&&checkpoint.bonus,'arrival checkpoint');
        check(holdLength()===10&&!s.stealth,'café bonus changed');
        if(skip)check(!walkable(service.x,service.z)&&s.serviceUsed,'service lift reused');
        check(walkable(p.x,p.z),'blocked staff exit');
        staffCheck=true;
        return {arrived:s.staffEntry,checkpoint:localStorage.getItem('ted.boarding.profile.2')};
      }
    }
    if(a.z<4&&a.z>-5)stairs=true;
    if(a.x>-.1&&stage===6)cabin=true;
    if(s.tedRadar)tower=true;
    if(s.ride?.active){
      if(stats.shots>(checkpoint.stats.shots||0))shotOnTug=true;
      if(photos&&s.ride.elapsed>1.1&&!ride){ride=true;frames(1,true);return {photo:'riding'};}
      if(!photos||s.ride.elapsed>1.1)ride=true;
      if(restoreRide&&!restored&&s.ride.elapsed>3){
        const prior=JSON.stringify(checkpoint.ted);
        window.savedVehicle=localStorage.getItem('ted.boarding.profile.2');
        check(JSON.parse(window.savedVehicle).run.story.ride.active,'no vehicle in persistent storage');
        overlay('lost');play();restored=true;prevPoint=null;
        check(story.ride.active&&story.ride.elapsed===0,'ride did not rewind');
        check(JSON.stringify(checkpoint.ted)===prior&&ted.a.x===checkpoint.ted.x,'Ted restore');
        continue;
      }
    }
    let goal=currentTask();
    if(stage===4&&s.route==='cafe'&&!s.pass&&!bonus)goal=['Snack',24.02,-12,1];
    if(rescues&&stage===0&&!s.found)goal=['Akten',4.2,14.5,1];
    if(rescues&&stage===2&&s.bypass&&!s.evacuated){
      if(!s.helpedMia)goal=['Mia',2.95,9.62,1.3];
      else if(!s.helpedLeo)goal=['Leo',-2.42,11.43,1.3];
      else if(!s.rescued)goal=['Katze',-5.35,10.73,1.3];
    }
    if(stage===6&&s.boarding===2&&(!s.turbulence||s.intercept)&&captain.hp>0)
      goal=['Diana',Math.max(1.4,captain.x-3.3),-30.1,1];
    const key=[stage,s.sector,s.beat,goal[0].split(' · ')[0]].join('/');
    if(previous!==key){
      visited.push(key);previous=key;since=clock;
      if(photos){frames(1,true);return {photo:'game'+visited.length};}
    }
    check(clock-since<32,'blocked on '+key);
    navigate(goal,!(which==='lounge'&&stage===4&&!s.pass));
    frames(1,steps%90===0);
    if(!film.name&&mode==='play'){
      const d=camera.position.distanceTo(new T.Vector3(player.x,1.57+floorAt(player.z,player.x),player.z));
      check(d<1.12,'camera failed to return to first person');
    }
  }
  if(mode==='play')return {more:true};
  check(mode==='won','Mission ended in '+mode);
  check(stairs&&tower&&cabin&&ride,'Missing route '+JSON.stringify({stairs,tower,cabin,ride}));
  if(rescues)check(story.found&&story.rescued&&assisted()===2,'optional rescues');
  else check(!story.rescued&&assisted()<2&&endingVariant().includes('Lounge'),'alternate ending');
  check(story.route===which&&story.towerDone&&story.sorted&&story.rideDone,'missing events');
  check(story.dianaTag&&story.dianaPass===which,'missing Diana clues');
  check(story.evacGroup?.length===6&&environment.safe({...story,evacuated:false})===6,'evacuation missing arrivals');
  check(!film.name&&!$('brief').classList.contains('closing')&&!$('report').hidden,'report locked');
  check(new Set(seen).size===seen.length,'duplicate films');
  check(!/Infinity|NaN|undefined/.test($('report').textContent),'invalid report value');
  check(shotOnTug,'no playable shooting on tug');
  check(story.latched,'Ted did not release the cabin latch');
  check(stats.contacts<=foes.length,'double wave');
  if(which==='cafe'){
    check(staffCheck&&bonus&&story.staffEntry===(skip?'service':'hall'),'missing café return path');
    const medals=JSON.parse(localStorage.getItem('ted.boarding.profile.2')).medals;
    for(const name of ['Stammgast','Crewmitglied'])check(medals.filter(m=>m===name).length===1,name+' missing or doubled');
  }
  if(which==='lounge')check(story.stealth&&!story['met_'+foes.find(f=>f.cue==='relay').brain.id],'stealth failed');
  if(!calm){
    const opening=settings.immersive?'':(skip?'':'intro,')+'alarm,';
    check(seen.join(',')===opening+'pursuit,lift,decoy,boarding,challenge,surrender,ending','missing reel '+seen);
    if(settings.immersive)check(story.liveAlarm&&story.liveIntro,'missing uninterrupted opening');
  }
  return {won:true,seen,visited,stats,restored,clock,route:story.route,stealth:story.stealth,latched:story.latched,rescues:assisted(),kitten:!!story.rescued,variant:endingVariant()};
}
function cameraTrace(spin){
  const points=[];
  for(let i=0;i<100;i++){
    if(spin)look(84,Math.sin(i*.25)*51);
    frames(1);
    points.push([ted.a.x,ted.a.z,ted.a.phase]);
  }
  return points;
}
// Reuse the campaign navigator to compare the same path and two distinct
// weapon classes across builds. No teleportation or health overrides here.
function evacuate(id,help,trial){
  mode='intro';starting[0]=id;starting[1]=1;preferred=0;
  practice=false;restoring=null;muted=true;
  if(trial)$('raceGo').click();else play();
  film.skip();prevPoint=null;navGoal='';route=[];steps=0;
  const visited=[],base=stats.shots;let resumed=false;
  for(let i=0;i<1700&&stage<3&&mode==='play';i++){
    if(film.name){film.skip();continue;}
    if(!resumed&&story.bypass&&story.escort>.45){
      const key=trial?'trial':'run',slot=JSON.parse(localStorage.getItem('ted.boarding.profile.2'))[key];
      check(!!slot.story.bypass&&slot.gear[0]===id,'evacuation slot');
      overlay('lost');play();prevPoint=null;resumed=true;continue;
    }
    let goal=currentTask();steps++;
    if(help&&stage===2&&story.bypass&&!story.evacuated){
      if(!story.helpedMia)goal=['Mia',2.95,9.62,1.3];
      else if(!story.helpedLeo)goal=['Leo',-2.42,11.43,1.3];
      else if(!story.rescued)goal=['Katze',-5.35,10.73,1.3];
    }
    if(visited.at(-1)!==goal[0])visited.push(goal[0]);
    navigate(goal,true);
    if(firing&&stage===2&&!player.reload&&player.cooldown<=0)queued=true;
    frames(1,!(steps%100));
  }
  check(mode==='play'&&stage===3&&story.evacuated&&resumed,'check-in ended '+JSON.stringify([id,stage,mode,visited,player.hp]));
  check(stats.shots>base&&!!story.race===trial,'weapon and game mode');
  if(help)check(assisted()===2&&story.rescued,'three rescues');
  if(trial)check(!story.ammoStock,'race must have no restricted reserve');
  return {id,trial,visited,rescued:assisted(),cat:!!story.rescued,seconds:clock,shots:stats.shots,hits:stats.hits,hp:player.hp};
}
function repeatAlarm(){
  check(book.hasChapter(1),'alarm chapter unlocked');
  const before=localStorage.getItem('ted.boarding.profile.2');
  book.repeat(1);prevPoint=null;frames(2,true);
  check(story.practice&&!story.race&&mode==='play'&&stage===2,'chapter practice');
  check(localStorage.getItem('ted.boarding.profile.2')===before,'practice mutated profile');
  return true;
}
window.boardingTest={snapshot,frames,evacuate,repeatAlarm,idle,detour,run,cameraTrace,skip:()=>film.skip(),start:()=>play(),pause:()=>overlay('pause'),
 restart:()=>{prevPoint=null;$('restart').click();},clear:()=>{prevPoint=null;},walkable};

}
