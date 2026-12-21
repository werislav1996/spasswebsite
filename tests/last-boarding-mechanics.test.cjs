'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const window={},ctx=vm.createContext({window,console,AbortController,URL,TextDecoder,TextEncoder});
for(const file of ['../assets/cast/three.min.js','gear.js','foundry.js','view.js','effects96.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file),'utf8'),ctx,{filename:file});
}
const T=window.THREE,gear=window.boardingGear,kit=window.boardingKit;
function range(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,844/390,.055,180);
  camera.position.set(.22,1.57,-.3);
  camera.rotation.set(.13,-.41,-.05,'YXZ');
  const view=window.createTerminalView(T,scene,camera,false,{});
  const part=name=>scene.getObjectByName(name);
  const frame=(weapon,dt,time,extra={})=>{
    view.update({weapon,dt,time,training:true,feel:{x:0,y:0,roll:0,shock:0,weight:1},
      mods:kit.defaults(weapon),...extra});
    scene.updateMatrixWorld(true);
    return part('Verschluss').parent;
  };
  return {view,part,frame,camera};
}

test('the quiet pose keeps all 29 triggers under the fingertip and cycles without shaking the gun',()=>{
  const {view,part,frame}=range(),quiet={calm:true,quality:0};
  const m=new T.Matrix4();
  function tip(){
    const glove=part('Abzugsfinger und Griff');
    glove.getMatrixAt(10,m);
    return glove.localToWorld(new T.Vector3(0,.045,0).applyMatrix4(m));
  }
  const gestures=new Set();
  for(const {id,name,manual,handling} of gear){
    view.reset();
    const rig=frame(id,.5,0,quiet),pose=part('Waffenhaltung').matrix.clone();
    gestures.add(JSON.stringify(rig.userData.gesture));
    const before=tip(),touch=()=>rig.localToWorld(rig.userData.triggerPoint.clone());
    assert.ok(before.distanceTo(touch())<1e-6,name);
    assert.ok(Math.abs(part('Abzug').rotation.x)<1e-8,name);
    view.shot({weapon:id,time:0,power:1,side:.53});
    frame(id,0,0,quiet);
    assert.ok(part('Abzug').rotation.x<-.1&&tip().distanceTo(before)>.003,name);
    assert.ok(tip().distanceTo(touch())<1e-6,name);
    assert.equal(part('Feuerstrahl').visible,false,name);
    const at=handling.cycle*(manual?.44:.25);
    frame(id,at,at,quiet);
    assert.ok(rig.userData.stroke>.6&&rig.userData.stroke<.7,name);
    assert.ok(pose.equals(part('Waffenhaltung').matrix),name);
    assert.equal(part('Patronenhülsen').count,1,name);
    frame(id,1,at+1,quiet);
    assert.equal(rig.userData.stroke,0,name);
    assert.ok(tip().distanceTo(before)<1e-6,name);
  }
  assert.equal(gestures.size,29);
});

test('mobile hip-fire ports, muzzle sockets and support palms fit the frame in both orientations',()=>{
  const {view,part,frame,camera}=range();
  function inside(group,point,what){
    const p=group.localToWorld(point.clone()).project(camera);
    assert.ok(Math.abs(p.x)<.98&&Math.abs(p.y)<.98&&Math.abs(p.z)<1,what+' '+p.toArray());
  }
  for(const aspect of [844/390,390/844]){
    camera.aspect=aspect;camera.updateProjectionMatrix();
    for(const {id,name,manual,handling} of gear){
      view.reset();
      const rig=frame(id,.5,0),at=handling.cycle*(manual?.44:.25);
      view.shot({weapon:id,time:0,side:.53,power:1});
      frame(id,0,0);
      frame(id,at,at);
      inside(rig,rig.userData.port,name+' port');
      inside(rig,rig.userData.muzzle,name+' bore');
      frame(id,1,at+1);
      for(const reload of [.255,.305,.35,.52,.6]){
        frame(id,.02,2,{reload});
        inside(part('Stützhand'),new T.Vector3(-.06,-.03,.035),name+' palm '+reload);
      }
    }
  }
});

test('light and gases track the bore with the scope up, including suppressed and low-cost modes',()=>{
  const {view,part,frame,camera}=range();
  for(const silenced of [false,true])for(const quality of [0,2]){
    const shader={vertexShader:T.ShaderLib.phong.vertexShader,fragmentShader:T.ShaderLib.phong.fragmentShader,uniforms:{}};
    const opt={quality,aim:1,mods:{optic:'acog',silenced},fx:{level:2,light:true,flame:true}};
    view.reset();view.setLocalLight(quality>0);
    const rig=frame(2,.5,0,opt);
    part('Abzugsfinger und Griff').material.onBeforeCompile(shader);
    view.shot({weapon:2,time:0,id:3});frame(2,0,0,opt);
    const world=new T.Vector3();
    assert.ok(view.muzzle(world));
    assert.equal(view.scopeBlend,1);
    assert.equal(part('Waffenhaltung').parent.visible,false);
    const gas=part(silenced?'Dämpferfunken':'Feuerstrahl');
    assert.ok(gas.visible&&gas.parent.visible);
    assert.ok(gas.getWorldPosition(new T.Vector3()).distanceTo(world)<1e-6);
    assert.ok(rig.localToWorld(rig.userData.muzzle.clone()).distanceTo(world)<1e-6);
    assert.ok(shader.uniforms.muzzleHeat.value>0);
    assert.ok(camera.localToWorld(shader.uniforms.flashOrigin.value.clone()).distanceTo(world)<1e-6);
    const light=part('Mündungslicht');
    if(quality){
      assert.ok(light.intensity>0);
      assert.ok(light.getWorldPosition(new T.Vector3()).distanceTo(world)<1e-6);
    }else assert.ok(!light||!light.visible);
    opt.fx.softFlash=true;
    frame(2,.001,.001,opt);
    assert.equal(gas.visible,false);
    assert.equal(shader.uniforms.muzzleHeat.value,0);
    assert.equal(light?.intensity||0,0);
  }
});

test('belts advance with the action, clear the tray and seat before the lid closes',()=>{
  const {view,frame,part}=range();
  for(const id of [11,12,25]){
    view.reset();
    const rig=frame(id,.5,0),belt=part('Gurtzuführung'),cover=part('Gurtdeckel');
    const rest=belt.position.clone();
    rig.userData.animate({shotTime:gear[id].handling.cycle*.31});
    assert.ok(belt.visible&&belt.position.distanceTo(rest)>.01);
    rig.userData.animate({reload:.34});
    assert.ok(!belt.visible&&cover.rotation.x<-.85);
    rig.userData.animate({reload:.67});
    assert.ok(belt.visible&&belt.position.equals(rest)&&cover.rotation.x<-.85);
    rig.userData.animate({reload:.82,empty:true});
    assert.ok(belt.visible&&Math.abs(cover.rotation.x)<1e-6&&rig.userData.stroke>.9);
  }
});
