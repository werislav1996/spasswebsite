// Included in last-boarding-browser.js only for the local Playwright response.
window.inputs=(()=>{
  let fps,halfFrame=false;
  function tick(n=0,paint=false){
    if(halfFrame){
      // The phone renderer accepts at most one draw per 14 ms. Supply both
      // 120 Hz callbacks with advancing timestamps, including the skipped one.
      for(let i=0;i<n;i++){
        const previous=last;
        frames(1,false,500/fps);
        check(last===previous,'unexpected mobile half-frame');
        frames(1,paint&&i===n-1,1000/fps);
      }
    }else frames(n,paint,1000/fps);
    const w=camera.getObjectByName('Waffenhaltung'),m=new T.Vector3();
    const muzzle=view.muzzle(m)?camera.worldToLocal(m).toArray():null;
    check(w&&(!muzzle||muzzle.every(Number.isFinite)),'weapon pose');
    const p=player;
    return {mode,clock,aim,aimMix,scope:!scopeGlass.hidden,inspect:p.inspect,shots:stats.shots,
      weapon:equipped[p.weapon],ammo:p.ammo,sprint:p.sprint,moving:p.moving,stick:stick.y,firing,z:p.z,muzzle,crossing:!!moves.crossing,
      held:poseSnapshot().held,brace:stride.bracing,grip:w.getObjectByName('Stützhand').visible};
  }
  function start(rate){
    muted=true;frames(2);play();film.skip();
    halfFrame=mobile&&rate===120;
    fps=halfFrame?rate/2:rate;
    return [mobile,quality,calm,fps];
  }
  function equip(id){
    prevPoint=null;reset();clear();stage=1;story.found=1;advance();film.skip();
    const mods={...boardingKit.defaults(id),silenced:true,laser:true,grip:true,extended:true};
    setLoadout([id,1],[mods,boardingKit.defaults(1)]);
    Object.assign(player,{x:0,z:17,yaw:0,pitch:0,weapon:0,next:0,
      ammo:loadout[0].capacity,clips:loadout.map(s=>s.capacity)});
    deployTed();pointCamera();
    // Finish the two unthrottled startup frames before testing the cap.
    frames(2,false,1000/fps);tick(Math.round(.45*fps));
    check(stage===2&&mode==='play','campaign fixture');
  }
  function place(where){
    clear();
    const bar=vaultBars[0];
    Object.assign(player,where==='wall'?{x:15.44,z:8.43,yaw:Math.PI/2,pitch:0}:
      {x:bar.x,z:bar.z+.9,yaw:0,pitch:-1.06});
    pointCamera();tick(Math.round(.38*fps));
  }
  function layout(){
    const fov=(camera.aspect<.8?85:67)*(1-loadout[player.weapon].zoom);
    check(Math.abs(camera.fov-fov)<=.011,'ADS changed world field of view');
    const controls=mobile?['aim','pad','jump','duck','fire','load','switch','inspectGear','pause']:['pause'];
    const radius=Math.min(innerWidth,innerHeight)*.1;
    for(const id of [...controls,'count']){
      const e=$(id),r=e.getBoundingClientRect(),x=r.left+r.width*.5,y=r.top+r.height*.5;
      check(r.width&&r.height&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,id+' cropped');
      check(Math.hypot(Math.max(0,Math.abs(x-innerWidth/2)-r.width/2),
        Math.max(0,Math.abs(y-innerHeight/2)-r.height/2))>radius,id+' covers sight');
      if(id!=='count')check(e.contains(document.elementFromPoint(x,y)),id+' blocked');
    }
    if(!scopeGlass.hidden){
      const r=scopeGlass.querySelector('svg').getBoundingClientRect();
      check(reticle.hidden&&Math.hypot(r.left+r.width/2-innerWidth/2,r.top+r.height/2-innerHeight/2)<=2,
        'misplaced or duplicate scope reticle');
    }
  }
  function beforeRelease(lock){
    const p=player,shots=stats.shots;
    check(aim&&(p[lock]||p.afterShot==='reload'),'request from ADS');
    for(let i=0;i<fps*4&&(!p[lock]||p[lock]>.11);i++)tick(1);
    check(p[lock]>0&&p[lock]<=.11,'missing '+lock+' window');
    if(lock==='reload')check(p.ammo===loadout[p.weapon].capacity,'unseated magazine');
    check(!aimMix&&scopeGlass.hidden&&reticle.hidden&&stats.shots===shots,'sight or extra shot during '+lock);
    return {ammo:p.ammo,remaining:p[lock],shots};
  }
  function firstShot(lock){
    const p=player,shots=stats.shots,t=clock,left=p[lock];
    // A sub-nanosecond residue must not cost a whole extra frame.
    const first=Math.ceil((left-1e-9)*fps);
    for(let i=1;i<=first;i++){
      check(p[lock]&&stats.shots===shots,'premature shot after '+lock);
      tick(1);
    }
    check(!p[lock]&&stats.shots===shots+1&&stats.loads===1,'missed first available shot after '+lock);
    return {...tick(),lag:clock-t-left};
  }
  return {start,equip,place,tick,layout,beforeRelease,firstShot};
})();
