// Test-only access in a Playwright response. No hooks ship in the game.
const advanceTime=seconds=>{
  while(seconds>.00001){const dt=Math.min(.02,seconds);step(dt);seconds-=dt;}
};
function loadWeapon(id,mods){
  clear();view.reset();spread.reset();stride.reset();
  setLoadout([id,id===1?0:1],[mods||window.boardingKit.defaults(id),window.boardingKit.defaults(id===1?0:1)]);
  Object.assign(player,{x:0,z:17,yaw:0,pitch:0,weapon:0,next:0,swap:0,reload:0,emptyReload:false,inspect:0,cooldown:0,
    ammo:loadout[0].capacity,clips:loadout.map(item=>item.capacity)});
  aimMix=0;clock=8;stats.shots=stats.loads=stats.hits=0;
  pointCamera();for(let j=0;j<9;j++){advanceTime(.05);poseView(.05,false,.7);}drawTraining(.02);
}
draw(last+50);draw(last+50);
window.armTest={
  start(){muted=true;startTraining();},
  load:loadWeapon,advance(dt){advanceTime(dt);hud();},
  pose(name,fraction=0){
    if(name==='aim')focus(true);
    if(name==='reload'){focus(false);player.ammo=0;reload();advanceTime(player.loadSpan*fraction);}
    if(name==='inspect')inspectGear();
    if(name!=='reload')advanceTime(.44);
    drawTraining(0);
  },
  menu(){muted=true;$('editGear').click();},
  state(){return {stage,mode,training,aimMix,ammo:player.ammo,swap:player.swap,reload:player.reload,inspect:player.inspect,
    sprint:player.sprint,id:equipped[player.weapon],shots:stats.shots,hits:stats.hits,mods:loadout[player.weapon].mods};}
};

const verify=(condition,message)=>{if(!condition)throw Error(message);};
armTest.range=id=>{
  const spec=loadout[0],p=player;
  verify(equipped[0]===id&&p.ammo===spec.capacity,'equip');
  keys.add('KeyW');keys.add('ShiftLeft');advanceTime(.32);poseView(.04,false,1);
  verify(p.sprint>.5&&p.recover>0,'sprint');keys.clear();
  queued=true;advanceTime(.02);verify(!stats.shots,'sprint exit');
  advanceTime(.36);
  const count=spec.mode==='burst'?3:1;
  verify(stats.shots===count&&p.ammo===spec.capacity-count,'trigger '+spec.mode);
  reload();verify(p.reload===spec.duration&&!p.emptyReload,'partial reload');
  advanceTime(spec.duration+.05);verify(p.ammo===spec.capacity,'top up');
  inspectGear();advanceTime(.34);verify(p.inspect>0,'inspect');poseView(.04,false,1);
  focus(true);advanceTime(.5);drawTraining(0);
  verify(!p.inspect&&aimMix===1&&scopeGlass.hidden===(spec.kind!=='sniper'),'aim');
  const before=stats.hits;
  firing=queued=true;advanceTime(spec.delay*2.3+.06);firing=false;
  advanceTime(.65);
  verify(stats.hits>before,'aimed hit');
  const held=stats.shots-count;
  verify(spec.mode==='auto'?held>=2:held===count,'held '+spec.mode+' '+held);
  focus(false);
  // Drain the whole remaining magazine through the same press/release queue.
  for(let n=0;p.ammo&&!p.reload&&n<spec.capacity+2;n++){
    queued=true;advanceTime((spec.mode==='burst'?spec.delay*3+spec.pause:spec.delay)+.09);
  }
  verify(p.ammo===0&&p.reload>0&&p.emptyReload&&p.loadSpan>spec.duration,'empty reload');
  advanceTime(p.loadSpan);verify(p.ammo===spec.capacity&&!p.reload,'empty complete');
  switchWeapon();advanceTime(.76);verify(p.weapon===1&&!p.swap,'stow');
  switchWeapon();advanceTime(.76);verify(p.weapon===0&&p.ammo===spec.capacity,'draw');
  return [spec.name,spec.mode,stats.shots,stats.loads];
};
armTest.field=id=>{
  const other=(id+1)%gear.length,reserve=(id+2)%gear.length;
  if(training){training=false;scene.add(camera);arcade.host(scene);document.body.classList.remove('training');}
  story.practice=false;starting[0]=id;starting[1]=reserve;preferred=0;
  $('restart').click();
  verify(stage===0&&film.name==='intro'&&equipped[0]===id&&player.ammo===gear[id].capacity,'mission restart '+[stage,film.name,id,equipped[0],player.ammo]);
  film.skip();stage=2;clock=8;story.practice=false;
  setLoadout([other,reserve]);player.ammo=player.clips[0]=2;
  const mods=boardingKit.normalize(id,{optic:'holo',silenced:true,laser:true,extended:true,grip:true,skin:'night'});
  drops.put(id,player.x,player.z,clock-1,mods,3);
  drops.update(clock,player,true,equipped,loadout);
  verify(!$('pickup').hidden,'floor prompt');drops.take();
  verify(equipped[0]===id&&player.ammo===3&&boardingKit.same(loadout[0].mods,mods),'pickup');
  saveProgress();
  const record=JSON.parse(localStorage.getItem('ted.boarding.profile.2')).run;
  verify(record.gear[0]===id&&record.standby[0]===3,'stored checkpoint');
  setLoadout([other,reserve]);checkpoint=record;restoreProgress(true);
  verify(equipped[0]===id&&player.ammo===3&&boardingKit.same(loadout[0].mods,mods),'restore');
  verify(drops.snapshot().some(m=>m.id===other&&m.ammo===2),'restored drop');
  return gear[id].name;
};
armTest.reloadFrame=f=>{
  if(!player.reload){focus(false);player.ammo=player.clips[0]=0;reload();}
  const remaining=player.loadSpan*(1-f);
  advanceTime(player.reload-remaining);
  drawTraining(0);
};
armTest.side=(()=>{
  const c=document.createElement('canvas'),stage=new T.Scene();
  const renderer=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true});
  renderer.setSize(1100,420);
  const camera=new T.OrthographicCamera(-1,1,1,-1,.01,20);
  camera.position.set(-4,.19,.04);camera.lookAt(0,0,0);
  const key=new T.DirectionalLight(0xffead0,2.66);key.position.set(-2,3,-1);
  const edge=new T.DirectionalLight(0xd3e6f2,3.6);edge.position.set(3,2,2);
  stage.add(new T.HemisphereLight(0xf6f3ea,0x757a78,1.72),key,edge);
  return id=>{
    const prop=createGearProp(T,id,boardingKit.defaults(id)),size=prop.userData.size;
    stage.add(prop);
    const h=Math.max(size.z*420/1100,size.y)*.56;
    camera.left=-(camera.right=h*1100/420);camera.bottom=-(camera.top=h);camera.updateProjectionMatrix();
    renderer.render(stage,camera);stage.remove(prop);return c.toDataURL();
  };
})();

armTest.sound=async()=>{
  audioStart();
  await context.resume();
  const original=AudioBufferSourceNode.prototype.start;
  let count=0;
  AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer&&this.buffer.duration<1)count++;
    return original.apply(this,args);
  };
  const old=settings.fxLevel;
  try{
    muted=false;remix();
    for(const weapon of gear){
      foley.stop();
      const before=count;
      burst(weapon.id,0,0,false);
      burst(weapon.id,0,0,true);
      verify(count===before+4,'shot and room '+weapon.name);
    }
    foley.stop();const before=count;
    muted=true;remix();burst(1);accent('dry');confirmHit(false);
    muted=false;settings.fxLevel=0;remix();burst(2);accent('in');confirmHit(true);
    verify(count===before,'muted source');
    return count;
  }finally{
    AudioBufferSourceNode.prototype.start=original;
    settings.fxLevel=old;muted=true;remix();
  }
};
