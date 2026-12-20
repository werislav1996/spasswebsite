'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'../assets',file),'utf8');
const library={window:{},AbortController};
vm.runInNewContext(read('cast/three.min.js'),library);
const T=library.window.THREE;
const source=read('callofteddy/terminal.js');
function section(from,to){
  const a=source.indexOf(from),b=source.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return source.slice(a,b);
}
// Keep the game's step, raycast, movement and event listeners. Only the airport,
// opponents and the browser environment are absent in this isolated scene.
function terminal(){
  const nodes={},handlers={},noop=()=>{},speech={speaking:false,getVoices:()=>[],addEventListener:noop,cancel:noop};
  const $=id=>nodes[id]??={
    style:{},pressed:false,classList:{toggle(name,value){if(name==='pressed')nodes[id].pressed=value;}},
    setPointerCapture:noop,setAttribute:noop,
    querySelector:()=>({}),getBoundingClientRect:()=>({x:0,y:0,width:100,height:100}),
    replaceChildren:noop,append:noop
  };
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,16/9,.055,180);
  const env={T,scene,camera,$,window:{speechSynthesis:speech,addEventListener:(k,f)=>handlers[k]=f},
    document:{addEventListener:noop,createElement:()=>({}),createTextNode:noop},
    blocks:[],surfaces:[],foes:[],caseMesh:new T.Group(),bagView:{},cabinDoor:{},cube:new T.BoxGeometry(),
    createTerminalView:()=>({reset:noop}),createTerminalRadar:noop,jetZ:-30.1,rise:2.7,grade:.3,
    pi:Math.PI,clamp:(x,l,h)=>Math.min(h,Math.max(l,x)),mobile:true,calm:false};
  vm.runInNewContext(read('callofteddy/weapon-audio.js'),env);
  vm.runInNewContext(section('function floorAt','box(0,-.16')+
    section('let search=','const ticket=')+section('let player,stage','let last=0')+
    `reset();mode='play';
     globalThis.game={step,switchWeapon,reload,clear,player,stats,stick,keys,reloadMarks,
       get firing(){return firing},get queued(){return queued},get aim(){return aim},
       set stage(n){stage=n},set audio(a){context=a},
       saveProgress,restoreProgress,advance,updateReload,pointCamera,fire,splinters,
       get hit(){return hit},get mix(){return aimMix}};`,env);
  const down=(id='fire',pointerId=1,pointerType='touch')=>$(id).onpointerdown({
    pointerId,pointerType,clientX:50,clientY:10,button:0,preventDefault:noop
  });
  const up=(pointerId=1,type='pointerup')=>handlers[type]({pointerId,type});
  // Match draw(): a 30 Hz frame still executes two simulation ticks.
  function frame(dt){
    while(dt>0){const tick=Math.min(dt,.02);env.game.step(tick);dt-=tick;}
  }
  return {...env,down,up,handlers,frame};
}
test('both magazines keep their own cadence and total shot times',()=>{
  for(const hz of [30,50,60,90,120,144])for(const weapon of [0,1]){
    const {game:g,down,frame}=terminal(),p=g.player,times=[];
    g.switchWeapon(weapon);
    for(let i=0;i<hz;i++)frame(1/hz);
    down();
    for(let i=0;i<hz;i++){
      const before=g.stats.shots;
      frame(1/hz);
      if(g.stats.shots>before)times.push(i/hz);
    }
    const delay=weapon?.105:.145,dt=1/hz;
    assert.equal(times.length,weapon?10:7);
    assert.equal(p.ammo,weapon?2:23);
    assert.equal(g.stats.shots,times.length);
    assert.equal(p.ammo,p.clips[weapon]);
    for(const [i,t] of times.entries()){
      assert.ok(Math.abs(t-i*delay)<dt+1e-9,weapon+' at '+hz+' Hz, round '+i);
      if(i)assert.ok(Math.abs(t-times[i-1]-delay)<dt+1e-9);
    }
  }
});

test('pointer ownership, completed taps, cancellation and the 95 ms buffer',()=>{
  const {game:g,down,up,handlers,$}=terminal();
  down('pad',3);down('look',4);down('fire',1);down('fire',2);
  up(4,'pointercancel');up(1,'lostpointercapture');up(1);
  assert.ok(g.firing&&g.stick.y<-.9&&$('fire').pressed);
  g.step(.01);up(2);
  assert.ok(!g.firing&&!g.queued&&!$('fire').pressed);
  assert.equal(g.stats.shots,1);
  down();up();g.step(.01); // too early to buffer
  assert.ok(!g.queued);
  for(let i=0;i<6;i++)g.step(.01);
  down();g.step(.01);up(1,'pointercancel');up();
  assert.ok(!g.queued);
  down();up();up(1,'lostpointercapture');
  for(let i=0;i<20;i++)g.step(.01);
  assert.equal(g.stats.shots,2);
  down();up(1,'pointercancel');g.step(.01);
  assert.equal(g.stats.shots,2);
  down();up();g.step(.01);
  assert.equal(g.stats.shots,3);
  down('look',6,'mouse');up(87,'pointercancel');
  assert.ok(g.firing&&g.stick.y<-.9);
  handlers.blur();
  assert.ok(!g.firing&&!g.queued&&!g.stick.y&&!g.aim);
});
test('idle, a new press, a blocked swap and checkpoint restoration have no shot debt',()=>{
  const {game:g,down,up}=terminal(),p=g.player;
  for(let i=0;i<120;i++)g.step(.02);
  down();g.step(.02);up();
  assert.equal(p.cooldown,.145);
  for(let i=0;i<7;i++)g.step(.02);
  down();g.step(.02);
  assert.equal(p.cooldown,.145);
  assert.equal(p.shotAge,0);
  g.switchWeapon(1);g.switchWeapon(0);
  for(let i=0;i<22;i++)g.step(.02);
  assert.equal(g.stats.shots,2);
  assert.ok(!Number.isFinite(p.shotAge));
  g.step(.02);
  assert.equal(g.stats.shots,3);
  assert.equal(p.shotAge,0);assert.equal(p.cooldown,.105);
  g.saveProgress();g.restoreProgress();g.step(.02);
  assert.equal(g.stats.shots,3);
  assert.ok(!g.firing&&!g.queued&&!Number.isFinite(p.shotAge));
});
test('the suitcase cancels an active reload and prevents all firing, aiming and switching',()=>{
  const {game:g,down,handlers}=terminal(),p=g.player;
  g.stage=7;down();g.step(.02);g.reload();g.advance();
  assert.equal(p.reload,0);
  down('fire',2);down('aim',3);g.switchWeapon();g.reload();
  handlers.keydown({code:'Space',preventDefault(){}});
  for(let i=0;i<40;i++)g.step(.02);
  assert.ok(!g.firing&&!g.aim&&!g.queued&&!p.swap&&!p.reload);
  assert.equal(g.stats.shots,1);assert.equal(p.ammo,29);
});
function audio(){
  const cues=[],sources=[],levels=[];
  const noop=()=>{},param={setValueAtTime:noop,exponentialRampToValueAtTime:noop};
  return {state:'running',currentTime:0,sampleRate:44100,cues,sources,levels,
    createGain:()=>({gain:{...param,setTargetAtTime:noop},connect:noop}),
    createBuffer(channels,n){
      assert.equal(channels,1);
      const data=new Float32Array(n);
      return {getChannelData:()=>data};
    },
    createBufferSource:()=>({connect(node){levels.push(node.gain.value);},start(){sources.push(this.buffer.getChannelData(0));}}),
    createOscillator:()=>({frequency:{...param,setValueAtTime:hz=>cues.push(hz)},start:noop,stop:noop,connect:noop})
  };
}
test('each round plays one mono report, reload contacts follow simulation time, abort discards them',()=>{
  for(const w of [0,1]){
    const {game:g,down,up,$,window}=terminal(),p=g.player,ctx=audio();
    g.switchWeapon(w);
    for(let i=0;i<30;i++)g.step(.02);
    g.audio=ctx;down();
    for(let i=0;i<50;i++)g.step(.02);
    up();
    assert.equal(ctx.sources.length,g.stats.shots);
    const sample=ctx.sources[0];
    assert.ok(sample.every(v=>Number.isFinite(v)&&Math.abs(v)<1));
    assert.ok(sample.some(v=>Math.abs(v)>.1));
    const start=p.ammo;
    g.reload();assert.equal(p.reload,w?1.04:1.35);
    g.updateReload(p.reload*.93);
    assert.equal(ctx.sources.length,g.stats.shots+3); // Start, release and seat.
    assert.equal(p.ammo,start);
    g.updateReload(p.reload);
    assert.equal(ctx.sources.length,g.stats.shots+4); // No bolt on a tactical reload.
    const beforeMute=ctx.sources.length;
    assert.equal(p.ammo,w?12:30);
    for(let i=0;i<10;i++)g.step(.02);
    $('audio').onclick();down();g.step(.02);up();$('audio').onclick();
    assert.equal(ctx.sources.length,beforeMute);
    $('voice').onclick();window.speechSynthesis.speaking=true;
    for(let i=0;i<10;i++)g.step(.02);
    down();g.step(.02);up();
    assert.ok(ctx.levels.at(-1)<ctx.levels[0]);
    g.reload();g.updateReload(.3);g.switchWeapon();
    const previous=ctx.cues.length,aborted=ctx.sources.length;
    for(let i=0;i<80;i++)g.step(.02);
    assert.equal(ctx.sources.length,aborted);
    assert.equal(ctx.cues.length,previous+1); // Only the switch contact.
  }
});
test('stride stops at a wall and the actual 3D parts move independently of wall-clock time',()=>{
  const {game:g,scene,camera}=terminal(),p=g.player;
  g.keys.add('KeyW');g.keys.add('ShiftLeft');p.yaw=0;p.x=2.8;p.z=4.32;
  for(let i=0;i<20;i++)g.step(.02);
  assert.equal(p.stride,0);assert.equal(p.gait,0);
  p.x=1;
  for(let i=0;i<20;i++)g.step(.02);
  assert.ok(p.stride>0&&p.gait>.9);
  const env={window:{}};
  vm.runInNewContext(read('callofteddy/terminal-view.js'),env);
  const view=env.window.createTerminalView(T,scene,camera,g.reloadMarks);
  for(const weapon of [0,1]){
    const group=camera.children[0].children[weapon];
    const mag=group.getObjectByName('magazine'),action=group.getObjectByName(weapon?'slide':'bolt');
    const show=values=>view.update({weapon,...values});
    show({});const rest=group.position.clone(),seated=mag.position.y;
    show({time:30,swap:.3});assert.equal(action.position.z,0);
    show({shotAge:.01});assert.ok(action.position.z>.04);
    show({reload:.42});assert.ok(mag.position.y<seated-.25);
    show({reload:.76});assert.equal(mag.position.y,seated);assert.equal(action.position.z,0);
    show({reload:.76,empty:true});assert.equal(mag.position.y,seated);assert.ok(action.position.z>.04);
    show({stride:1,moving:1,sprint:1,calm:true,shotAge:.01});assert.ok(group.position.equals(rest));
    show({stride:1,moving:1});const walking=group.position.clone();
    assert.ok(!walking.equals(rest));
    show({stride:1,moving:1,time:3});assert.ok(group.position.equals(walking));
    show({aim:1,stride:1,moving:1,shotAge:.02});assert.equal(group.position.x,0);assert.equal(group.position.y,0);
  }
});

test('running dry starts one reload, with no extra fire after release or after a slow frame',()=>{
  for(const weapon of [0,1]){
    const {game:g,down,up}=terminal(),p=g.player;
    g.switchWeapon(weapon);
    for(let i=0;i<25;i++)g.step(.02);
    down();
    let frames=0;
    while(!p.reload&&frames++<90){
      const before=g.stats.shots;
      // draw() limits a slow frame to 65 ms and subdivides into ticks of at most 20 ms.
      for(const tick of [.02,.02,.02,.005])g.step(tick);
      assert.ok(g.stats.shots-before<=1);
    }
    assert.ok(p.reload>0);
    assert.equal(g.stats.shots,weapon?12:30);
    assert.equal(p.ammo,0);
    up();down();up();
    for(let i=0;i<90;i++)g.step(.02);
    assert.equal(g.stats.shots,weapon?12:30);
    assert.equal(p.ammo,weapon?12:30);
    down();g.step(.02);
    assert.equal(p.cooldown,weapon?.105:.145);
  }
});

test('empty reload plays each physical contact exactly once, pickup cancels every outstanding contact',()=>{
  for(const weapon of [0,1])for(const interrupt of [false,true]){
    const {game:g,down,up,window}=terminal(),p=g.player,ctx=audio();
    g.switchWeapon(weapon);
    for(let i=0;i<25;i++)g.step(.02);
    g.stage=7;
    down();
    while(p.ammo)g.step(.02);
    up();
    const events=[],original=window.teddyWeaponSound;
    window.teddyWeaponSound=(...args)=>{events.push(args[2]);return original(...args);};
    g.audio=ctx;g.reload();
    const duration=p.reload;
    g.updateReload(duration*.45);
    assert.deepEqual(events,['start','unlatch']);
    if(interrupt){
      g.advance();
      down('fire',2);down('aim',3);g.switchWeapon();g.reload();
      for(let i=0;i<100;i++)g.step(.02);
      assert.equal(p.ammo,0);
      assert.equal(p.reload,0);
      assert.deepEqual(events,['start','unlatch']);
      assert.ok(!g.aim&&!g.mix&&!g.firing&&!p.swap);
    }else{
      g.updateReload(p.reload-.001);
      assert.equal(p.ammo,0);
      assert.deepEqual(events,['start','unlatch','seat','bolt','grip']);
      g.updateReload(.001);
      assert.equal(p.ammo,weapon?12:30);
    }
    assert.equal(ctx.sources.length,events.length);
  }
});

test('a second shot retains the first impulse, render kick never steers the ray, switching clears both',()=>{
  for(const hz of [30,60,120])for(const weapon of [0,1]){
    const {game:g,down,camera,frame}=terminal(),p=g.player;
    g.switchWeapon(weapon);
    for(let i=0;i<hz;i++)frame(1/hz);
    down();
    for(let i=0;i<hz&&g.stats.shots<2;i++)frame(1/hz);
    assert.equal(g.stats.shots,2);
    assert.ok(Math.abs(p.previousShotAge-(weapon?.105:.145))<1/hz);
    g.step(.016);
    const look=camera.quaternion.clone(),pitch=p.pitch;
    g.pointCamera(true);
    assert.ok(!camera.quaternion.equals(look));
    assert.equal(p.pitch,pitch);
    g.pointCamera();
    assert.ok(camera.quaternion.equals(look));
    g.switchWeapon();
    assert.equal(p.shotAge,Infinity);
    assert.equal(p.previousShotAge,Infinity);
  }
});

test('projected glass stays on axis with uniform scale, free muzzle and separate wrist/shoulder response',()=>{
  const env={window:{}};
  vm.runInNewContext(read('callofteddy/terminal-view.js'),env);
  const {game:g,scene,camera}=terminal();
  const view=env.window.createTerminalView(T,scene,camera,g.reloadMarks),root=camera.children[0];
  for(const [width,height] of [[390,844],[844,390],[1366,768]]){
    const spans=[];
    camera.aspect=width/height;
    for(const weapon of [0,1]){
      const gun=root.children[weapon],glass=gun.getObjectByName('lens'),flash=gun.getObjectByName('muzzle');
      for(const aim of [0,.25,.5,.75,1]){
        camera.fov=(width<height?85:67)*(1-.25*aim);
        camera.updateProjectionMatrix();
        view.update({weapon,aim,shotAge:.01});
        assert.equal(root.scale.x,root.scale.y);
        assert.equal(root.scale.x,root.scale.z);
        assert.equal(flash.visible,aim===0);
      }
      view.update({weapon,aim:1});
      camera.updateMatrixWorld(true);
      const origin=glass.getWorldPosition(new T.Vector3()).project(camera);
      assert.ok(Math.hypot(origin.x*width/2,origin.y*height/2)<=2);
      glass.geometry.computeBoundingBox();
      const edge=new T.Vector3(glass.geometry.boundingBox.max.x,0,0);
      const span=glass.localToWorld(edge).project(camera).x*width;
      assert.ok(span>width*.06&&span<Math.min(width,height)*.40);
      spans.push(span);
      view.update({weapon,shotAge:.02});
      const single=gun.quaternion.clone();
      view.update({weapon,shotAge:.02,previousShotAge:weapon?.125:.165});
      assert.ok(!gun.quaternion.equals(single));
      assert.ok(gun.quaternion.angleTo(single)<.025);
      view.update({weapon,shotAge:.02,calm:true});
      assert.ok(!flash.visible);
    }
    assert.ok(spans[0]>spans[1]);
  }
});

test('a follow-up miss clears a previous hit and splinters start on the rendered wall',()=>{
  const {game:g,foes,surfaces,camera}=terminal(),p=g.player;
  p.yaw=p.pitch=0;p.weapon=1;p.ammo=12;g.pointCamera();
  const mesh=new T.Group();
  mesh.position.copy(camera.position);mesh.position.z-=3;
  foes.push({mesh,x:mesh.position.x,z:mesh.position.z,hp:2});
  g.fire();
  assert.equal(g.stats.hits,1);assert.ok(g.hit>.105);
  assert.ok(g.splinters.length&&g.splinters.every(a=>Math.abs(a.p.z-mesh.position.z)<.4));
  foes.length=0;g.splinters.length=0;
  const wall=new T.Mesh(new T.BoxGeometry(4,4,.2),new T.MeshBasicMaterial());
  wall.position.copy(camera.position);wall.position.z-=2;wall.updateMatrixWorld();surfaces.push(wall);
  for(let i=0;i<7;i++)g.step(.015);
  assert.ok(g.hit>0);
  g.fire();
  assert.equal(g.stats.shots,2);assert.equal(g.stats.hits,1);assert.equal(g.hit,0);
  assert.ok(g.splinters.length&&g.splinters.every(a=>Math.abs(a.p.z-wall.position.z-.1)<.03));
});
