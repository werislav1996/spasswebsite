'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const win={},sandbox=vm.createContext({window:win,console,AbortController,URL,TextDecoder,TextEncoder});
for(const file of ['../assets/cast/three.min.js','gear.js','foundry.js','view.js','effects96.js','feedback.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file),'utf8'),sandbox,{filename:file});
}
const T=win.THREE;
function range(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,16/9,.055,180);
  const view=win.createTerminalView(T,scene,camera);
  const feel={x:0,y:0,weight:1,roll:0,shock:0};
  return {scene,camera,view,frame:(id,extra={})=>view.update({weapon:id,dt:1/60,feel,mods:win.boardingKit.defaults(id),...extra})};
}
test('all 29 actions move on a shot and seat before the next shot, independently of burst pauses',()=>{
  for(const gun of win.boardingGear){
    const {id,delay,manual}=gun;
    const model=win.createGearProp(T,id,win.boardingKit.defaults(id));
    const latch=model.getObjectByName('Verschluss'),rest=latch.position.clone();
    model.userData.animate({shotTime:manual?delay*.5:Math.min(delay*.36,.041)});
    assert.ok(model.userData.stroke>.82,gun.name);
    assert.ok(rest.distanceTo(latch.position)>.022,gun.name);
    model.userData.animate({shotTime:delay,kick:1});
    assert.ok(rest.distanceTo(latch.position)<.0001,gun.name);
    if(manual){
      model.userData.animate({shotTime:.025});
      assert.equal(model.userData.stroke,0);
    }
  }
});
test('all pistol slides lock on the empty magazine and close after the fresh one is seated',()=>{
  for(const {id} of win.boardingGear.filter(g=>g.kind==='pistol')){
    const {frame,scene,view}=range();
    frame(id);view.shot();frame(id,{locked:true});
    const moving=scene.getObjectByName('Verschluss'),open=moving.position.z;
    assert.ok(open>.05);
    frame(id,{locked:true,empty:true,reload:.6});
    assert.equal(moving.position.z,open);
    frame(id,{locked:true,empty:true,reload:.91,dt:.32});
    assert.ok(moving.position.z<.001);
    frame(id,{reload:.38});
    assert.ok(moving.position.z<.001);
  }
});
test('trigger, reset, attachment switch and reduced motion cannot leave a stale flash or smoke',()=>{
  const {scene,view,frame}=range();
  const mods={...win.boardingKit.defaults(0),silenced:true};
  const visible=name=>scene.getObjectByName(name).visible;
  frame(0);view.shot();frame(0);
  assert.ok(visible('Feuerstrahl')&&visible('Lichtschein'));
  frame(0,{mods});assert.ok(!visible('Feuerstrahl')&&!visible('Rauch'));
  view.shot();frame(0,{mods});
  assert.ok(!visible('Lichtschein')&&!visible('Feuerstrahl')&&visible('Dämpferfahne'));
  for(let i=0;i<17;i++)frame(0,{mods,aim:1,quality:0});
  assert.ok(visible('Rauch')&&visible('Dämpferfahne'));
  view.shot();frame(0,{mods});assert.ok(visible('Dämpferfunken'));
  view.clearFX();assert.ok(!visible('Rauch')&&!visible('Dämpferfahne')&&!visible('Dämpferfunken'));
  view.shot();frame(0,{mods,calm:true});
  assert.ok(!visible('Rauch')&&!visible('Dämpferfahne')&&!visible('Dämpferfunken'));
  view.shot();view.reset();frame(0);
  assert.ok(!visible('Feuerstrahl'));
});
test('suppressed sparks start with the shot, cool before the smoke and retrigger on every tier',()=>{
  const parent=new T.Group(),fx=win.boardingPlume(T,parent);
  const sparks=parent.getObjectByName('Dämpferfunken'),smoke=parent.getObjectByName('Dämpferfahne');
  const model={...win.boardingGear[21],muzzle:new T.Vector3(0,-.15,-.97)};
  assert.ok(sparks.material.depthTest&&!sparks.material.depthWrite);
  for(const tier of [0,1,2]){
    const frame=(dt,skip=false)=>fx.update(dt,model,{silenced:true},1,16/9,tier,skip);
    fx.shot();frame(.042);
    assert.ok(sparks.visible&&smoke.visible);
    frame(model.delay);
    assert.ok(sparks.visible&&sparks.material.uniforms.sparkTime.value>.8);
    fx.shot();frame(.02);
    assert.equal(sparks.material.uniforms.sparkTime.value,0);
    frame(.16);
    assert.ok(!sparks.visible&&smoke.visible);
    fx.shot();frame(.01,true);
    assert.ok(!sparks.visible&&!smoke.visible);
    frame(.01);
    assert.ok(!sparks.visible);
  }
});
test('automatic bursts have a dark interval and a capped pool, even at the fastest cyclic rate',()=>{
  const fx=win.boardingPlume(T,new T.Group()),gun=win.boardingGear[21];
  const model={...gun,muzzle:new T.Vector3(0,-.15,-.386)};
  for(let i=0;i<24;i++){
    fx.shot();assert.ok(fx.update(.01,model,{},.8,1.78,2,false)>0);
    assert.equal(fx.update(gun.delay-.01,model,{},.8,1.78,2,false),0);
  }
});
test('short original confirmation clips distinguish hits, incapacitations and critical hits',()=>{
  const ctx={sampleRate:48000,createBuffer:(_,n)=>{const wave=new Float32Array(n);return {getChannelData:()=>wave};}};
  const clips=win.boardingFeedback(T,true);
  const signals=[0,1,2,3].map(i=>clips.clip(ctx,!!(i&2),!!(i&1)).getChannelData(0));
  for(const wave of signals){
    assert.ok(wave.length<ctx.sampleRate*.14&&wave.every(v=>Math.abs(v)<.94));
    assert.ok(wave.slice(0,48).some(x=>Math.abs(x)>.55));
    assert.equal(Math.abs(wave.at(-1)),0);
  }
  assert.ok(signals[0].length<signals[1].length&&signals[1].length<signals[2].length);
  assert.notDeepEqual(signals[2],signals[3]);
});
test('tube feeds stay fitted and present the one, two or three animated rounds in sequence',()=>{
  for(const id of [9,26,27]){
    const model=win.createGearProp(T,id,win.boardingKit.defaults(id));
    const tube=model.getObjectByName('Magazin A'),shell=model.getObjectByName('Ladepatrone');
    const origin=tube.position.clone();
    for(const rounds of [1,2,3]){
      let last=false,presented=0;
      for(let i=0;i<=200;i++){
        model.userData.animate({reload:i/200,rounds});
        if(!last&&shell.visible)presented++;
        last=shell.visible;
        assert.ok(tube.visible&&tube.position.distanceTo(origin)<1e-6);
      }
      assert.equal(presented,rounds);
      assert.equal(shell.visible,false);
    }
  }
});
test('belt covers hinge before the box changes and close before the final charge',()=>{
  for(const id of [11,25]){
    const model=win.createGearProp(T,id,win.boardingKit.defaults(id));
    const lid=model.getObjectByName('Gurtdeckel'),pivot=lid.position.clone();
    for(const reload of [.2,.42,.65]){
      model.userData.animate({reload,empty:true});
      assert.ok(lid.rotation.x<-.8&&lid.position.distanceTo(pivot)<1e-6);
    }
    model.userData.animate({reload:.82,empty:true});
    assert.ok(Math.abs(lid.rotation.x)<1e-5&&model.userData.stroke>.8);
  }
});
