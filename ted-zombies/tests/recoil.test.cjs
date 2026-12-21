const test=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../game.js');
const degrees=180/Math.PI;

function ready(id,level=0,aim=false){
  const m=new R.Match(()=>.32);
  m.countdown=1e6;m.give(id);m.item.level=level;m.restock(m.item);
  m.focus=aim;m.aim=Number(aim);m.cool=0;m.time=1;
  return m;
}
function pattern(m,hz=120,seconds=1){
  const trace=[],events=[];
  for(let step=1;step<=hz*seconds;step++){
    m.tick(1/hz,{fire:true,pressed:true});
    for(const q of m.events)if(q.type==='shot')events.push(q);
    m.events.length=0;
    assert.ok(m.recoil.shots.length<16);
    if(step%(hz/30)===0)trace.push([m.recoil.yaw*degrees,m.recoil.pitch*degrees]);
  }
  return {trace,events};
}

test('48 distinct recoil paths in hip fire and ADS, bounded and fully settled at every tier',()=>{
  for(const aim of [false,true])for(const level of [0,1,2,3]){
    const signatures=new Set();
    for(const g of R.gear){
      const m=ready(g.id,level,aim);
      const {trace,events}=pattern(m);
      assert.ok(events.length&&events[0].sightYaw===0&&events[0].sightPitch===0,g.name);
      assert.ok(trace.every(([x,y])=>Math.abs(x)<=1.9&&Math.abs(y)<=3.65));
      assert.ok(trace.some(([x,y])=>Math.hypot(x,y)>.04),g.name);
      signatures.add(trace.flat().map(v=>Math.round(v*10)).join(','));
      m.burstLeft=0;
      for(let i=0;i<100;i++)m.tick(1/120,{});
      assert.equal(m.recoil.pitch,0);assert.equal(m.recoil.yaw,0);
      assert.equal(m.recoil.shots.length,0);
      assert.equal(m.player.yaw,0);assert.equal(m.player.pitch,0);
    }
    assert.equal(signatures.size,48,'tier '+level+' aimed '+aim);
  }
});

test('the shot clock reproduces the same paths for all 48 weapons at 30, 60 and 120 Hz',()=>{
  for(const {id} of R.gear){
    const ref=pattern(ready(id,0,true));
    for(const hz of [30,60]){
      const other=pattern(ready(id,0,true),hz);
      assert.equal(other.events.length,ref.events.length,'count '+id);
      const error=Math.max(...other.trace.flat().map((n,i)=>Math.abs(n-ref.trace.flat()[i])));
      assert.ok(error<1e-6,'id '+id+' at '+hz+' Hz differed by '+error+' degrees');
    }
  }
});

test('a follow-up ray uses prior recoil, player correction survives the return, switches reset the pattern',()=>{
  const m=ready(38);m.random=()=>0;
  m.fire();const first=m.events.find(e=>e.type==='shot');
  assert.equal(first.sightPitch,0);
  m.tick(.14,{});m.player.pitch=-.009;m.player.yaw=.012;
  const x=m.sightYaw,y=m.sightPitch;
  assert.ok(y>m.player.pitch&&x>m.player.yaw);
  m.fire();
  const second=m.events.filter(e=>e.type==='shot')[1],hit=second.ends[0];
  assert.equal(second.sightPitch,y);assert.equal(second.sightYaw,x);
  const d=Math.hypot(hit.x-second.origin.x,hit.z-second.origin.z);
  assert.ok(Math.abs(Math.atan2(hit.y-second.origin.y,d)-y)<1e-8);
  assert.ok(Math.abs(Math.atan2(hit.x-second.origin.x,second.origin.z-hit.z)-x)<1e-8);
  m.tick(.05,{});m.change();assert.equal(m.recoil.shots.length,0);
  assert.equal(m.sightPitch,-.009);assert.equal(m.sightYaw,.012);
  m.change();m.cool=0;m.fire();
  assert.equal(m.events.filter(e=>e.type==='shot').at(-1).stroke.up,first.stroke.up);
});

test('the opening, sustained and burst beats remain recognisable within each class',()=>{
  const run=id=>pattern(ready(id));
  const peak=id=>Math.max(...run(id).trace.map(q=>q[1]));
  assert.ok(peak(38)>peak(23)*2);
  assert.ok(peak(20)>peak(31)*2);
  assert.ok(peak(34)>peak(33)*2);
  assert.ok(peak(45)>peak(47)*2);
  assert.ok(run(24).trace.some(q=>q[1]<-.09));
  for(const id of [25,37,22,27]){
    const beats=run(id).events;
    const count=R.gear[id].burst;
    assert.equal(beats[0].stroke.up,beats[count].stroke.up);
    if(id===37)assert.ok(beats[2].stroke.up>beats[0].stroke.up*3);
    if(id===22)assert.ok(beats[0].stroke.right*beats[1].stroke.right<0);
  }
  const m=ready(26),hits=pattern(m,120,2).events;
  assert.ok(hits[6].stroke.up>hits[0].stroke.up);
});

test('model-specific ADS clocks and recoil work without modifying draw locks or consuming spread randomness',()=>{
  for(const g of R.gear){
    const m=ready(g.id);m.focus=true;
    m.tick(g.feel.aimMs/1000,{});
    assert.ok(Math.abs(m.aim-.9)<1e-8,g.name);
    let calls=0;m.random=()=>{calls++;return .2};
    m.fire();
    assert.equal(calls,g.pellets===1?2:1,g.name);
    const age=m.time,now=m.recoil.shots.length;
    m.recovery=.5;m.tick(.1,{fire:true});
    assert.equal(m.time,age);assert.equal(m.recoil.shots.length,now);
    m.recovery=0;m.item.ammo=0;m.item.reserve=0;m.cool=0;
    m.fire();assert.equal(m.recoil.shots.length,now);
  }
});

test('ADS transition and angular impulses are stable across 20, 30, 60 and 120 fps',()=>{
  function sample(id,hz){
    const m=ready(id,3),path=[];
    m.focus=true;
    for(let i=0;i<hz;i++){
      // As in main.frame, a low display frequency still delivers every step.
      for(let r=1/hz;r>1e-9;r-=1/60)m.tick(Math.min(1/60,r),{fire:true,pressed:true});
      if((i+1)%(hz/10)===0)path.push(m.aim,m.sightYaw,m.sightPitch);
    }
    return [...path,...m.events.filter(e=>e.type==='shot').flatMap(e=>[e.at,e.sightYaw,e.sightPitch,e.stroke.up])];
  }
  for(const {id} of R.gear){
    const ref=sample(id,120);
    for(const hz of [20,30,60]){
      const actual=sample(id,hz);
      assert.equal(actual.length,ref.length,'count '+id);
      assert.ok(actual.every((x,i)=>Math.abs(x-ref[i])<1e-7),'transition '+id+' / '+hz);
    }
  }
});

test('switching away and back between pictures invalidates the old mechanical stroke',()=>{
  global.Rex=R;global.THREE={};require('../armory.js');
  const m=ready(18),motion=new R.ShotMotion();
  m.fire();
  const shot=m.events.find(e=>e.type==='shot');
  m.change(0);m.change(1);
  assert.notEqual(shot.drawId,m.drawId);
  motion.sample(m,m.time,[{match:m,shot}],false);
  assert.equal(motion.history.length,0);
  assert.equal(motion.right.core,0);
  assert.equal(motion.light,0);
});
