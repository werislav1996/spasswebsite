const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../game.js');
global.Rex=R;
global.THREE={}; // Reading the workshop's motion data does not generate meshes.
require('../armory.js');

function ready(id,level=0){
  const m=new R.Match(()=>.35);
  m.countdown=m.regen=1e4;m.give(id);
  m.item.level=level;m.restock(m.item);m.cool=0;
  return m;
}
function drain(m){
  return m.events.splice(0).filter(e=>e.type==='shot').map(shot=>({shot,match:m}));
}
test('All 192 variants discharge once, return to rest and leave simulation aim alone',()=>{
  const poses=new R.ShotMotion();
  for(const g of R.gear)for(const level of g.levels.keys()){
    const m=ready(g.id,level),before=m.item.ammo;
    m.fire();
    const pending=drain(m);
    assert.equal(pending.length,1);
    const {shot}=pending[0];
    assert.equal(shot.id,g.id);assert.equal(shot.level,level);
    assert.equal(shot.serial,1);assert.equal(shot.at,m.time);
    assert.equal(shot.interval,m.cool);
    assert.equal(shot.last,false);assert.equal(shot.left,false);
    assert.equal(before-m.item.ammo,1);
    const player={...m.player};
    poses.sample(m,0,pending,false);
    assert.ok(poses.right.press>0&&poses.pitch>0&&poses.light>0);
    assert.equal(poses.right.core,1);
    assert.equal(poses.right.bolt,0);
    poses.sample(m,Math.min(.035,.4*shot.interval)+.00001,[],false);
    assert.equal(poses.right.core,0);
    assert.ok(poses.right.brace>0&&poses.right.bolt>0,g.name);
    poses.sample(m,.7,[],false);
    for(const k of ['press','lift','bolt','brace','core','side','roll'])assert.equal(poses.right[k],0);
    assert.equal(poses.pitch,0);assert.equal(poses.history.length,0);
    assert.deepEqual(m.player,player);
  }
});
test('Several rounds per picture retain their precise times, with a bounded recovery and no replay',()=>{
  for(const hz of [8,30,60,120]){
    const m=ready(24,3),motion=new R.ShotMotion(),ammo=m.item.ammo;
    const interval=R.profile(m.item).interval;
    let n=0,max=0;
    for(let frame=0;frame<hz;frame++){
      for(let left=1/hz;left>1e-9;left-=1/60)m.tick(Math.min(left,1/60),{fire:true});
      const batch=drain(m);
      max=Math.max(max,batch.length);
      for(const {shot} of batch){
        assert.ok(Math.abs(shot.at-n*interval)<1e-7);
        assert.equal(shot.serial,++n);
      }
      motion.sample(m,m.time,batch,false);
      if(batch.length)assert.equal(motion.right.core,1);
      assert.ok(motion.history.length<=Math.ceil(.56/interval)+1);
      assert.ok(motion.pitch<=.016&&motion.right.press<=1.64);
      const back=motion.right.press;
      motion.sample(m,m.time,[],false);
      assert.equal(motion.right.press,back);assert.equal(motion.fresh,false);
    }
    assert.equal(n,m.shots);assert.equal(n,ammo-m.item.ammo);
    if(hz===8)assert.ok(max>1);
  }
});
test('Serial, empty slide and handedness are fixed at discharge, even if a later turn has already fired',()=>{
  const m=ready(0,2),motion=new R.ShotMotion();
  m.item.ammo=2;m.item.reserve=0;m.fire();
  m.time=m.cool;m.cool=0;m.fire();
  const pending=drain(m);
  assert.deepEqual(pending.map(({shot:e})=>[e.serial,e.left,e.last]),[[1,false,false],[2,true,true]]);
  motion.sample(m,m.time,pending,false);
  assert.equal(motion.right.core,1);assert.equal(motion.left.core,1);
  assert.ok(motion.left.press>motion.right.press);
  motion.sample(m,m.time+.05,[],false);
  assert.equal(motion.right.core,0);assert.equal(motion.left.core,0);
  m.change(0);motion.sample(m,m.time,[],false);
  assert.equal(motion.history.length,0);
  assert.equal(motion.light,0);assert.equal(motion.pitch,0);
  const restart=ready(0,2);
  motion.sample(restart,0,pending,false);
  assert.equal(motion.history.length,0);
  restart.fire();motion.sample(restart,0,drain(restart),true);
  assert.equal(motion.latest.serial,1);
  assert.equal(motion.right.core,0);assert.equal(motion.light,0);assert.equal(motion.pitch,0);
});
test('AK, M4 and P90 differ in lift, roll and view travel. A full queue never drops a discharge',()=>{
  const frames=[33,23,38].map(id=>{
    const m=ready(id,2),motion=new R.ShotMotion();
    for(let i=0;i<210;i++)m.event('step');
    m.fire();motion.sample(m,.031,drain(m),false);
    assert.equal(motion.latest.serial,1);
    return [motion.right.lift,Math.abs(motion.right.roll),motion.pitch];
  });
  for(let i=0;i<3;i++)assert.ok(frames[0][i]<frames[1][i]&&frames[1][i]<frames[2][i]);
});

test('A frozen rescue or closing clock cannot hold a flash open',()=>{
  for(const flag of ['recovery','outro']){
    const m=ready(38,2),motion=new R.ShotMotion();
    m.fire();motion.sample(m,m.time,drain(m),false);
    assert.equal(motion.right.core,1);
    m[flag]=.1;motion.sample(m,m.time,[],false);
    assert.equal(motion.right.core,0);assert.equal(motion.pitch,0);
    m[flag]=0;motion.sample(m,m.time,[],false);
    assert.equal(motion.light,0);
  }
});
