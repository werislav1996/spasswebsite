'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const window={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../last-boarding/mobility.js'),'utf8'),{window});
function drive(dt){
  const gait=window.boardingStride(),p={vx:0,vz:0,sprint:0,moving:0,yaw:0};
  let distance=0;
  const tick=(x,z,running)=>{
    gait.steer(p,dt,x,z,running);
    const d=Math.hypot(p.vx,p.vz)*dt;
    distance+=d;gait.track(p,dt,d,running);
  };
  for(let n=0;n<Math.round(1/dt);n++)tick(0,-6,true);
  return {gait,p,tick,distance};
}
test('sprinting has nearly the same travel and field of view across simulation step sizes',()=>{
  const slow=drive(1/50),fast=drive(1/120);
  assert.ok(Math.abs(slow.distance-fast.distance)<.05);
  assert.ok(slow.distance>5.4&&slow.distance<6);
  assert.ok(slow.gait.stretch>.97);
  assert.ok(Math.abs(slow.gait.stretch-fast.gait.stretch)<.01);
});
test('braking, bumping into a wall and resetting leave no ongoing stride',()=>{
  const {p,tick,gait}=drive(.02);
  tick(0,0,false);
  assert.ok(p.vz<0&&p.vz> -4);
  assert.ok(gait.pitch<0);
  for(let n=0;n<30;n++)gait.track(p,.02,0,true);
  assert.ok(p.moving<.001&&p.sprint<.001);
  p.yaw=1;tick(0,0,false);
  assert.ok(gait.roll<0);
  gait.reset();
  assert.equal(Math.abs(gait.roll)+Math.abs(gait.pitch)+gait.stretch,0);
});
test('reversing direction responds faster than building sprint speed',()=>{
  const {p,tick}=drive(.02);
  tick(0,6,true);tick(0,6,true);
  assert.ok(p.vz>0&&p.vz<6);
});
