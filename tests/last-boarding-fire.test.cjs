'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const win={},sandbox=vm.createContext({window:win,console,AbortController,URL,TextDecoder,TextEncoder});
for(const file of ['../assets/cast/three.min.js','contacts.js','gear.js','foundry.js','view.js','effects96.js','feedback.js']){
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
test('attachment changes and resets clear stale effects, reduced motion retains a modest puff',()=>{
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
  assert.ok(visible('Rauch')&&!visible('Dämpferfahne')&&!visible('Dämpferfunken'));
  assert.ok(!visible('Feuerstrahl')&&!visible('Lichtschein')&&!visible('Pulverfunken'));
  for(let i=0;i<40;i++)frame(0,{mods,calm:true});
  assert.ok(!visible('Rauch'));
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
test('a late ignition produces a first sample on every tier and preserves independent light and flame settings',()=>{
  const parent=new T.Group(),plume=win.boardingPlume(T,parent);
  const model={...win.boardingGear[21],muzzle:new T.Vector3(.02,-.15,-.9)};
  const jet=parent.getObjectByName('Feuerstrahl'),cloud=parent.getObjectByName('Rauch');
  const frame=(dt,quality,fx)=>plume.update(dt,model,{},.75,16/9,quality,false,fx);
  for(const hz of [20,30,60,120])for(const quality of [0,1,2,3]){
    plume.clear();plume.shot(1/hz,54);
    assert.ok(frame(1/hz,quality,{level:2})>0);
    assert.ok(jet.visible&&jet.position.equals(model.muzzle));
    assert.equal(frame(model.delay,quality,{level:2}),0);
    assert.ok(!jet.visible&&cloud.visible);
  }
  plume.shot();assert.ok(frame(.01,0,{level:2,flame:false,light:true})>0);
  assert.ok(!jet.visible);
  plume.shot();assert.equal(frame(.01,0,{level:2,flame:true,light:false,smoke:false}),0);
  assert.ok(jet.visible&&!cloud.visible);
  plume.shot();assert.equal(frame(.01,3,{level:3,flame:true,light:true,softFlash:true}),0);
  assert.ok(!jet.visible&&cloud.visible);
  plume.shot();assert.equal(frame(.01,3,{level:0}),0);
  assert.ok(parent.children.every(node=>!node.visible));
});
test('smoke leaves the muzzle in world space and keeps its own budget through quality changes',()=>{
  const parent=new T.Group(),plume=win.boardingPlume(T,parent),cloud=parent.getObjectByName('Rauch');
  const model={...win.boardingGear[0],muzzle:new T.Vector3(.02,-.15,-.9)};
  const frame=(dt,quality,level)=>plume.update(dt,model,{},0,1,quality,false,{level});
  for(const [level,cap] of [[1,2],[2,5],[3,8]]){
    plume.clear();
    for(let i=0;i<16;i++){plume.shot(0,i);frame(.01,i%4,level);}
    assert.equal(cloud.count,cap);
  }
  const m=new T.Matrix4(),at=()=>{
    cloud.getMatrixAt(0,m);
    return new T.Vector3().setFromMatrixPosition(m).applyMatrix4(parent.matrixWorld);
  };
  plume.clear();plume.shot();frame(0,0,2);
  assert.ok(at().distanceTo(model.muzzle)<1e-6);
  frame(.17,0,2);
  const start=at();
  parent.position.x+=.51;parent.rotation.y=.24;frame(.02,3,2);
  assert.ok(at().distanceTo(start)<.05&&at().y>start.y);
});
test('scuffs align with tilted collision faces, skip moving panes and reset on changing scene',()=>{
  const world=win.boardingContacts(T),scene=new T.Scene(),other=new T.Scene();
  const panel=new T.Matrix4().makeRotationY(.4).scale(new T.Vector3(2,2,.35)).setPosition(0,0,-3);
  world.add(panel,'box',null,'wood');world.seal();
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1)),max=world.trace(ray,10);
  const at=ray.at(max,new T.Vector3()),n=new T.Vector3(Math.sin(.4),0,Math.cos(.4));
  const residue=win.boardingResidue(T,scene,false,world),fx={level:2};
  assert.equal(residue.mark(ray,max,fx),'wood');
  assert.ok(residue.normal.distanceTo(n)<1e-6);
  residue.impact(at,'wood',fx,residue.normal);residue.tick(.01,fx);
  const marks=scene.getObjectByName('Einschussmarken'),m=new T.Matrix4();
  marks.getMatrixAt(0,m);
  assert.ok(new T.Vector3(0,0,1).transformDirection(m).distanceTo(n)<1e-6);
  assert.ok(new T.Vector3().setFromMatrixPosition(m).distanceTo(at)<.004);
  assert.ok(scene.getObjectByName('Einschlagstaub').count&&scene.getObjectByName('Trefferpartikel').count);
  assert.equal(residue.mark(ray,max-.4,fx),undefined);assert.equal(residue.normal,null);
  const pane=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true}));
  pane.position.z=-1;scene.add(pane);world.track(pane);
  assert.equal(residue.mark(ray,world.trace(ray,10),fx),'glass');
  residue.tick(.01,fx);assert.equal(marks.count,1);
  residue.host(other);assert.equal(marks.parent,other);
  assert.ok(other.children.every(mesh=>!mesh.visible&&!mesh.count));
});
test('impact recipes and case clinks follow the surface, independent of the marks switch',()=>{
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(),gun=new T.Group(),contacts=win.boardingContacts(T);
  scene.add(camera);camera.add(gun);camera.position.y=1.6;gun.position.z=-.6;
  contacts.add(new T.Matrix4().makeScale(.05,3,3).setPosition(.47,1.5,-.6),'box',null,'metal');contacts.seal();
  const events=[],spent=win.boardingSpent(T,scene,camera,{contacts,floorAt:()=>0,caseSound:(...args)=>events.push(args)});
  const port=new T.Vector3(.083,-.15,.03),m=new T.Matrix4(),cases=scene.getObjectByName('Patronenhülsen');
  spent.eject({kind:'shotgun',port},gun,1);spent.tick(0,1,false);cases.getMatrixAt(0,m);
  assert.ok(new T.Vector3().setFromMatrixPosition(m).distanceTo(gun.localToWorld(port.clone()))<1e-6);
  for(let i=0;i<90;i++)spent.tick(1/60,1,false);
  assert.equal(events[0][0],'metal');assert.ok(events.some(([material])=>material==='tile'));
  assert.ok(events.every(([,power,magazine])=>power>0&&power<=1&&!magazine));
  for(let i=0;i<24;i++)spent.eject({kind:'ar',port},gun,2);
  spent.tick(0,2,false);assert.equal(cases.count,20);
  spent.tick(0,1,false);assert.equal(cases.count,9);
  spent.tick(.01,0,false);assert.equal(cases.count,0);
  const residue=win.boardingResidue(T,scene,false,contacts),chips=scene.getObjectByName('Trefferpartikel');
  const fx={level:2,marks:false},colours=new Set();
  for(const material of ['metal','wood','tile','glass','plastic']){
    residue.reset();residue.impact(port,material,fx);residue.tick(.01,fx);
    assert.ok(chips.count>0);const rgb=new T.Color();chips.getColorAt(0,rgb);colours.add(rgb.getHex());
  }
  assert.equal(colours.size,5);
  residue.tick(.01,{...fx,particles:false});assert.equal(chips.count,0);
  residue.impact(port,'metal',fx);residue.tick(0,fx);
  const hot=new T.Color(),cool=new T.Color();chips.getColorAt(0,hot);
  residue.tick(0,{...fx,softFlash:true});chips.getColorAt(0,cool);
  assert.ok(cool.r<hot.r*.4);
  residue.tick(.01,{...fx,calm:true});assert.equal(chips.count,0);
  residue.impact(port,'metal',fx);residue.tick(.01,{...fx,calm:false});assert.ok(chips.count);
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
