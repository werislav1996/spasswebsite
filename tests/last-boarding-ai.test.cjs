'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const window={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../last-boarding/airport-ai.js'),'utf8'),{window});

const actor=(role,x,z)=>({role,x,z,start:x,originZ:z,range:1.25,stage:role==='captain'?6:2,
  captain:role==='captain',mesh:{visible:true,rotation:{y:0}},wait:1.4,hp:3});
function scene(foes,walkable=()=>true,level=1){
  let time=0;
  const sight=(x,z,u,v)=>{
    for(let i=1;i<=80;i++)if(!walkable(x+(u-x)*i/80,z+(v-z)*i/80))return false;
    return true;
  };
  const ai=window.createAirportAI({foes,walkable,sight});
  function run(seconds,x,z,story={}){
    for(let i=0;i<Math.round(seconds*50);i++){
      time+=.02;ai.update(.02,time,level,{x,z},story);
      for(const f of foes){
        assert.ok(Number.isFinite(f.x+f.z+f.mesh.rotation.y));
        assert.ok(walkable(f.x,f.z),'left the walkable floor');
      }
    }
  }
  return {run,ai,now:()=>time};
}
test('a colleague answers a call and walks around a check-in counter',()=>{
  const caller=actor('security',3,8),helper=actor('ground',-2,8);
  const {run}=scene([caller,helper],(x,z)=>Math.abs(x)>.7||z>9.4||z<6.6,2);
  run(.5,5,8);
  assert.equal(helper.brain.mode,'respond');
  assert.ok(caller.brain.gesture>.45);
  assert.ok(helper.brain.route.length>0);
  run(3.5,5,8);
  assert.ok(helper.x>.7);
});
test('search uses remembered position and expires, without tracking a hidden player',()=>{
  const f=actor('police',0,9);
  const {run}=scene([f],(x,z)=>x<4||x>5||z>13);
  run(.6,3,9);run(.4,7,11);
  assert.equal(f.brain.mode,'search');
  assert.equal(f.brain.lastX,3);
  run(1.1,9,10);
  assert.equal(f.brain.lastX,3);
  run(6,9,10);
  assert.ok(['return','patrol'].includes(f.brain.mode));
});
test('roles respond differently and inactive characters do not move',()=>{
  const guard=actor('security',0,9),worker=actor('ground',0,15);
  const {run,ai,now}=scene([guard,worker]);
  run(.7,0,12);
  assert.equal(guard.brain.mode,'hold');
  assert.equal(worker.brain.mode,'cross');
  ai.react(worker,now());assert.ok(worker.brain.stagger>now());
  worker.mesh.visible=false;
  const before=worker.x;run(2,0,12);
  assert.equal(worker.x,before);
  ai.reset();
  assert.equal(worker.brain.route.length,0);
  assert.equal(worker.brain.remember,0);
  assert.equal(worker.brain.gesture,0);
  assert.equal(worker.lineClear,false);
});
test('Diana follows the three story beats and stays inside the cabin',()=>{
  const f=actor('captain',8,-30.1);
  const {run}=scene([f],(x,z)=>Math.abs(z+30.1)<.55);
  run(1,1,-30.1);assert.equal(f.brain.mode,'curtain');
  run(2,1,-30.1,{intercept:true});assert.equal(f.brain.mode,'aisle');
  assert.ok(f.x<6);
  run(2,5,-30.1,{intercept:true,lastCall:4});assert.equal(f.brain.mode,'cockpit');
  assert.ok(f.x>10&&f.x<=10.54);
});
test('difficulty changes the group tempo without changing the cast or their health',()=>{
  for(let level=0;level<3;level++){
    const foes=[actor('police',0,10),actor('ground',1,10),actor('crew',-1,11),actor('elite',0,12)];
    const {run}=scene(foes,()=>true,level);
    run(.15,9,10);
    assert.equal(foes.filter(f=>f.brain.mode==='follow').length,level+1);
    assert.ok(foes.every(f=>f.hp===3));
  }
});
test('two characters separate when their paths meet',()=>{
  const first=actor('security',0,7),second=actor('security',.12,7);
  const {run}=scene([first,second]);
  run(1,.05,11);
  assert.ok(Math.hypot(first.x-second.x,first.z-second.z)>.95);
});
