// Loaded by Playwright only. Exercise the real fire, training and checkpoint paths.
window.rangePicture=()=>{
  Object.assign(player,{x:0,z:trainingRoom.line,pitch:-.04,yaw:0});
  advanceTime(.35);drawTraining(0);
  fire();drawTraining(.02);advanceTime(.49);drawTraining(.13);
  verify($('trainResult').textContent.includes('von 9'),'readout for shotgun');
};
window.volleyTest=()=>{
  const values=[],field=[];
  const kit=window.boardingBallistics;
  // Isolate the weapon seed from unrelated particle and animation draws.
  const pattern=kit.pattern;
  kit.pattern=(s,aim,cone,trace)=>{
    let seed=141;
    pattern(s,aim,cone,trace,()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296));
  };
  const aimAt=(x,y,z)=>{
    camera.position.set(x,y,z);
    camera.rotation.set(0,0,0,'YXZ');camera.updateMatrixWorld();
    aimMix=1;player.cooldown=0;
  };
  const arm=(id,x,z)=>{
    setLoadout([id,id===1?0:1]);spread.reset();
    Object.assign(player,{x,z,weapon:0,next:0,swap:0,cooldown:0,ammo:loadout[0].capacity,
      clips:loadout.map(s=>s.capacity),series:0,inspect:0,reload:0,pitch:0,yaw:0,recoil:0,recoilSide:0,recoilShot:0});
  };
  const shot=()=>{
    const before=player.ammo,s=stats.shots;
    fire();
    verify(stats.shots===s+1&&player.ammo===before-1,'exactly one round spent');
  };
  for(const gun of gear){
    const id=gun.id;
    for(const [lane,range] of kit.ranges.entries()){
      const x=(lane-1)*5.3;
      arm(id,x,14);trainingRoom.reset();
      aimAt(x,1.31,14);
      const before=stats.hits;
      shot();
      const {power,total,hits,distance}=trainingRoom.lastShot;
      verify(stats.hits===before+1&&hits>0&&total===kit.pellets(gun),'single trigger score '+id);
      verify(Math.abs(distance/hits-range)<.09,'distance '+range+' for '+id);
      if(id===0||id===9)values.push([id,range,hits,total,Number(power.toFixed(2))]);
      if(range===3||gun.kind!=='shotgun')verify(Math.abs(power-kit.damage(gun,range)*total)<.01,'workshop damage '+id);
    }
  }
  const wall=grip=>{
    clear();arm(0,0,14);gait.reset();presence.reset();stride.reset();clock=8;
    setLoadout([0,1],[{grip,optic:'dot'},{}]);focus(true);aimMix=1;pointCamera();
    // Measure where the game's own rays cross the same plane at 12 m.
    const score=trainingRoom.score,points=[],at=new T.Vector3();
    trainingRoom.score=(r,t,s)=>{
      r.at((2-r.origin.z)/r.direction.z,at);
      points.push([at.x,at.y]);return score(r,t,s);
    };
    for(let n=0;n<10;n++){shot();advanceTime(.155);}
    advanceTime(1.5);
    verify(player.recoil===0&&player.recoilSide===0,'kick recovered');
    trainingRoom.score=score;
    return [1,3,10].map(count=>Number(Math.max(...points.slice(0,count).map(([x,y])=>
      Math.hypot(x-points[0][0],y-points[0][1]))).toFixed(4)));
  };
  const standard=wall(false),fitted=wall(true);
  verify(standard[2]>=standard[1]&&standard[1]>0&&fitted[2]<standard[2],
    'measured deflection '+JSON.stringify({standard,fitted}));
  // The west side of the escalator is visible straight ahead across the hall.
  training=false;scene.add(camera);arcade.host(scene);reset();stage=2;clock=8;
  story.alarm=clock;story.chase=true;muted=true;
  const guard=foes[0];
  guard.x=0;guard.z=5.63;guard.hp=100;guard.mesh.visible=true;
  guard.mesh.position.set(0,1.02,guard.z);guard.mesh.rotation.set(0,0,0);guard.mesh.pose({time:1,calm:true});
  const sheet=new T.Mesh(new T.BoxGeometry(.9,2,.07));scene.add(sheet);
  contacts.track(sheet);
  function check(id,range,cover){
    arm(id,0,guard.z+range);
    aimAt(0,1.32,guard.z+range);
    sheet.visible=!!cover;sheet.position.set(cover===1?-.45:0,1.2,guard.z+range*.45);
    contacts.beginFrame();
    const hp=guard.hp,before=stats.hits;
    shot();
    const dealt=Number((hp-guard.hp).toFixed(5));
    verify(stats.hits===before+Number(dealt>0),'single award per hit');
    return dealt;
  }
  for(const id of [0,9,10,26,27]){
    const near=check(id,3,0),far=check(id,12,0),partial=check(id,3,1),covered=check(id,3,2);
    field.push([id,near,far,partial,covered]);
    verify(near>0&&far>0&&covered===0,'coverage '+JSON.stringify(field));
    if(id!==0)verify(far<near&&partial>0&&partial<near,'individual pellets '+JSON.stringify(field));
  }
  sheet.visible=false;
  contacts.beginFrame();guard.mesh.pose({calm:true});
  for(const [x,y,zone] of [[0,1.78,'head'],[0,1.4,'torso'],[.29,1.47,'shoulder'],[.32,1.18,'arm'],[.15,.29,'leg']]){
    arm(0,x,guard.z+3);
    aimAt(x,y,guard.z+3);
    const hp=guard.hp;
    shot();
    verify(guard.hitZone===zone&&guard.hp<hp,'weapon hit '+zone+' vs '+guard.hitZone);
    const original=guard.mesh.userData.headPoint(new T.Vector3()).y;
    guard.mesh.pose({time:1,calm:false,zone:guard.hitZone,reaction:.06,hit:1,reactSide:guard.reactSide});
    const current=guard.mesh.userData.headPoint(new T.Vector3());
    verify(Number.isFinite(original)&&guard.mesh.userData.hitAt(new T.Ray(new T.Vector3(current.x,current.y,guard.z+3),new T.Vector3(0,0,-1)),5)?.head,
      'posed head during '+zone+' reaction');
    guard.mesh.pose({calm:true});
  }
  reset();stage=2;clock=8;story.alarm=clock;story.chase=true;story.practice=story.race=false;
  arm(0,0,14);contacts.beginFrame();
  player.ammo=player.clips[0]=4;
  reload();advanceTime(loadout[0].duration+.04);
  const initial=ammoStock();
  verify(player.ammo===30&&kit.left(initial,loadout[0])===4,'partial reload from real inventory');
  const mods=window.boardingKit.defaults(9);
  drops.put(9,player.x,player.z,clock-1,mods,3);
  drops.update(clock,player,true,equipped,loadout);drops.take();
  verify(equipped[0]===9&&player.ammo===3&&kit.left(initial,loadout[0])===0,'pickup has no free reserve');
  saveProgress();
  checkpoint=JSON.parse(localStorage.getItem('ted.boarding.profile.2')).run;
  restoreProgress(true);
  const cache=ammoStock();
  verify(cache.rounds[0]===4&&equipped[0]===9&&player.ammo===3&&kit.left(cache,loadout[0])===0,'reserve after checkpoint');
  for(let i=0;i<2;i++){
    player.x=i===0?-10.16:-2.87;player.z=10.66;
    verify(walkable(player.x,player.z),'supply is walkable '+i);
    player.clips[0]=player.ammo=1;cache.rounds[9]=0;
    advanceTime(.04);
    verify(cache.used===(i===0?1:3)&&cache.rounds[9]===6,'supply at counter '+i);
  }
  player.ammo=player.clips[0]=player.clips[1]=cache.rounds[9]=cache.rounds[1]=0;
  advanceTime(.04);
  verify(player.reload>0&&cache.rounds[9]===6,'empty loadout can recover');
  kit.pattern=pattern;
  return {training:values,checkIn:field,crates:cache.used,standard,fitted};
};

// Use the real input listeners for the events. Only the simulation clock and
// standard Gamepad source are supplied by the test runner.
window.inputRun=(()=>{
  const pad={mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};
  const last=[];
  let jump=0;
  return {
    begin(){
      armTest.load(0);last.length=0;jump=0;
      verify(player.ammo===30&&player.weapon===0,'input setup');
    },
    poll({y,buttons}){
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
      pad.axes[1]=y;
      pad.buttons.forEach((b,i)=>b.pressed=buttons.includes(i));
      gamepad(.016);
    },
    joystick(on){
      const el=$('pad'),r=el.getBoundingClientRect();
      verify(r.width>0,'touch pad visible');
      const x=r.left+r.width/2,y=r.top+r.height/2;
      function send(type,dy=0){
        el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:138,
          pointerType:'touch',clientX:x,clientY:y+dy}));
      }
      if(on){send('pointerdown');send('pointermove',-r.width*.45);}else send('pointerup');
    },
    frames(n){
      for(let i=0;i<n;i++){
        step(.01);poseView(.01,false,.7);
        const model=camera.getObjectByName('Lichtschein').parent;
        const hands=model.children.filter(c=>c.userData.poseFingers);
        verify(hands.length===2,'two hand poses');
        [model,...hands].forEach((o,j)=>{
          const v=o.position.clone();
          if(j)v.applyQuaternion(model.quaternion).add(model.position);
          verify(Number.isFinite(v.length()),'finite pose');
          // Models change under the bottom of the frame. Measure visible travel only.
          if(last[j]&&v.y>-.5&&last[j].y>-.5)jump=Math.max(jump,v.distanceTo(last[j]));
          last[j]=v;
        });
      }
      return {...armTest.state(),clips:player.clips.slice(),recover:player.recover,jump};
    }
  };
})();
