'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'../last-boarding'),window={};
for(const file of ['presence','squad','team-radio','soundtrack']){
  vm.runInNewContext(fs.readFileSync(path.join(root,file+'.js'),'utf8'),{window});
}
const {boardingPresence:motion,boardingExchange:line,boardingTeam:voices}=window;
const actor=()=>({vx:0,vz:3,yaw:0,pitch:0,moving:.7,hp:100,x:5,z:-6});
test('eight distinct views, with no drift under focus or reduced motion',()=>{
  const weights=new Set();
  for(let id=0;id<8;id++){
    const p=actor(),feel=motion();
    for(let i=0;i<30;i++){p.yaw+=.07;feel.tick(1/60,p,id,1,0,0);}
    weights.add(feel.v.weight);
    assert.ok(feel.v.x>0&&feel.v.blur>0);
    feel.impact(1);
    for(const [amount,aim] of [[1,1],[0,0]]){
      feel.tick(1/60,p,id,amount,aim,.8);
      for(const key of ['x','y','roll','shock'])assert.equal(Math.abs(feel.v[key]),0,key);
    }
    feel.reset();assert.equal(feel.v.blur,0);
  }
  assert.equal(weights.size,8);
});
test('a cut is not a fast pan, shocks settle and frame rate does not change the steady lean',()=>{
  const results=[30,60,120].map(rate=>{
    const p=actor(),feel=motion();
    feel.tick(1/rate,p,0,1,0,0);p.yaw=Math.PI;
    feel.tick(1/rate,p,0,1,0,0);assert.equal(feel.v.blur,0);
    feel.impact(.85);
    for(let i=0;i<rate;i++){p.yaw+=2/rate;feel.tick(1/rate,p,0,1,0,0);}
    assert.ok(Math.abs(feel.v.shock)<.0001);
    return feel.v.x;
  });
  assert.ok(Math.max(...results)-Math.min(...results)<.00001);
});
test('the team reacts to pace, injuries and rescues and never repeats a saved reply',()=>{
  const p=actor();
  const fast={route:'shop',evacuatedAt:19};
  assert.equal(line(fast,4,p,24,1),'rush');
  assert.equal(line(fast,4,p,27,2),'fast');
  assert.equal(line({...fast},4,p,28,1),undefined);
  const slow={route:'shop'};
  assert.equal(line(slow,4,p,26,8),'wait');
  assert.equal(line(slow,4,p,28,10),'guide');
  const rescue={pass:true,rescued:true};
  assert.equal(line(rescue,4,p,50,1),'twice');
  assert.equal(line(rescue,4,{...p,x:1},53,2),'kitten');
  const danger={sector:'tower'};
  assert.equal(line(danger,4,{...p,hp:24},59,0),'worry');
  assert.equal(line(danger,4,p,62,0),'breath');
  assert.equal(line(danger,7,{...p,hp:10},63,0),undefined);
});
test('team dialogue respects chapter boundaries, the door reader and the last call',()=>{
  const p={...actor(),x:-12},s={pass:true};
  assert.equal(line(s,4,p,3,0),'ready');
  assert.equal(line(s,4,p,6,0),undefined);
  s.doorGreen=7;
  assert.equal(line(s,4,p,8,0),'clear');
  const tower={sector:'tower',beat:2};
  assert.equal(line(tower,4,p,9,4),'towerHold');
  assert.equal(line(tower,4,p,21,5),undefined);
  const finish={gate:true,hold:6};
  assert.equal(line(finish,4,p,33,0),'gateHold');
  assert.equal(line(finish,5,{...p,z:-20},36,0),'farewell');
  assert.equal(line({lastCall:33},6,{...p,hp:12},34,0),undefined);
});
test('all 16 new dialogue clips have space on the team reel',()=>{
  const lines=Object.values(voices);
  assert.equal(lines.length,16);
  let end=0;
  for(const [name,text,at,len] of lines){
    assert.ok(['General Ted','Lara'].includes(name)&&text&&len>0&&at>=end);
    end=at+len;
  }
  assert.ok(fs.statSync(path.join(root,'team.mp3')).size>=end*7000);
});
