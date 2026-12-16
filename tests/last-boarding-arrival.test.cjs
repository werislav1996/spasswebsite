'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const api={};
for(const name of ['general','feedback','gear','airport']){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../last-boarding/'+name+'.js'),'utf8'),{window:api});
}
test('Ted follows a one-way route clear of the check-in queue, baggage and belt posts',()=>{
  const update=api.boardingArrival(),p={x:0,z:17};
  const position=()=>[step.x,step.z];
  let step=update(0,p,0,true);
  const start=position();
  for(let i=1;i<=480;i++){
    const prev=position();
    if(i===30)Object.assign(p,{x:-2,z:14});
    if(i===38)Object.assign(p,{x:5,z:19});
    if(i>220)Object.assign(p,{x:Math.sin(i)*7,z:6+Math.cos(i)*2});
    step=update(i<180?0:1,p,i/60,false);
    if(i<30)assert.deepEqual(position(),start);
    if(i>=170&&i<180)assert.deepEqual(position(),[-4.42,11.47]);
    assert.ok(Math.hypot(step.x-prev[0],step.z-prev[1])<=4.351/60);
    for(const guest of api.boardingTravellers)assert.ok(Math.hypot(step.x-guest.x,step.z-guest.z)>.84);
    for(let j=0;j<6;j++){
      const z=9+j%3*1.43+(j%4<2?0:.83*Math.sin(i/60*.87+j));
      assert.ok(Math.hypot(step.x-(-.65+j*1.1),step.z-z)>.84);
    }
    const beltZ=Math.max(11.8,Math.min(13.1,step.z));
    assert.ok(Math.hypot(step.x+3.7,step.z-beltZ)>.64);
  }
  assert.deepEqual(position(),[5.47,6.13]);
  assert.ok(step.done);
  update(0,p,0,true);
  assert.deepEqual(position(),start);
  update(1,p,99,true);
  assert.deepEqual(position(),[5.47,6.13]);
});
test('HUD opening responds to model, stance, movement, bursts and recovery in game time',()=>{
  const hud=api.boardingSpread(),models=api.boardingGear;
  const base=id=>hud.gap(models[id],0,false);
  assert.ok(base(9)>base(6));
  assert.ok(base(14)>base(6));
  const p={moving:0,sprint:0},stance={airborne:false,crouching:0};
  const advance=()=>{for(let i=0;i<60;i++)hud.tick(1/60,models[0],p,stance);};
  const idle=base(0);
  hud.shot(models[0]);const pulse=base(0);assert.ok(pulse>idle);
  hud.shot(models[0]);assert.ok(base(0)>pulse);
  assert.ok(hud.gap(models[0],0,true)<base(0));
  advance();assert.equal(base(0),idle);
  p.moving=1;advance();const jog=base(0);assert.ok(jog>idle);
  p.sprint=1;advance();assert.ok(base(0)>jog);
  p.moving=p.sprint=0;stance.airborne=true;advance();assert.ok(base(0)>idle);
  stance.airborne=false;stance.crouching=1;advance();assert.ok(base(0)<idle);
  assert.ok(hud.gap(models[0],1,false)<base(0));
  hud.reset();assert.equal(base(0),idle);
});
