'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
global.window=global;
require('../assets/cast/three.min.js');
require('../last-boarding/contacts.js');
require('../last-boarding/maneuvers.js');

const T=global.THREE,contacts=boardingContacts(T);
const bars=[[3.1,13.33],[-2.21,16.45]].map(([x,z])=>({x,z,w:.78,d:.24,low:0}));
for(const b of bars)contacts.add(new T.Matrix4().makeScale(2*b.w,.73,2*b.d).setPosition(b.x,.365,b.z));
contacts.seal();
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' != '+expected);

function hall(bar=bars[0],dir=-1,hz=60){
  const start=bar.z-dir*.9,end=bar.z+dir*.79;
  const p={x:bar.x,z:start,yaw:dir<0?0:Math.PI,recover:0};
  const state={occupied:()=>false,floor:()=>0,blocks:[...bars]};
  const walkable=(x,z,stepping,except)=>{
    assert.ok(!stepping&&(!except||except===bar));
    return !state.blocks.some(b=>b!==except&&contacts.overlaps(b,x,z,.29));
  };
  const moves=boardingManeuvers(T,contacts,walkable,(z,x)=>state.floor(x,z),(x,z)=>state.occupied(x,z));
  const dt=1/hz,body=()=>new T.Vector3(p.x,moves.height,p.z);
  const eye=()=>{
    const out=new T.Vector3(p.x,1.57,p.z);
    moves.shoulder(p,out);
    return out;
  };
  let peak=0,count=0;
  function tick(){
    const prev=body(),camera=eye();
    assert.ok(moves.cross(p,dt));
    const step=body().distanceTo(prev),view=eye().distanceTo(camera);
    assert.ok(step<=9*dt&&view<=9*dt,JSON.stringify({step,view,hz}));
    peak=Math.max(peak,moves.height);
    assert.ok(++count<3*hz,'did not settle');
    return step;
  }
  function finish(){
    while(moves.crossing)tick();
    assert.equal(moves.height,0);
    assert.ok(!state.occupied(p.x,p.z)&&walkable(p.x,p.z)&&!moves.reserved(p.x,p.z,.7));
    assert.equal(moves.cross(p,dt),false,'normal movement regains control');
    return {time:count/hz,peak};
  }
  return {bar,start,end,p,state,moves,tick,finish,begin:()=>moves.attempt(p,bars)};
}

for(const bar of bars)for(const dir of [-1,1])for(const hz of [30,60,120,144]){
  test('rail '+bar.z+', direction '+dir+' at '+hz+' Hz',()=>{
    const run=()=>hall(bar,dir,hz);
    const f=run();
    f.state.occupied=(x,z)=>Math.abs(z-f.end)<.01;
    assert.equal(f.begin(),false);
    f.state.occupied=()=>false;
    assert.ok(f.begin());
    const {time,peak}=f.finish();
    assert.ok(time>=.64&&time<.64+1/hz&&peak>.835&&peak<=.85);
    near(f.p.x,bar.x);near(f.p.z,f.end);
    for(const phase of [.15,.50,.85]){
      const {p,start,end,moves,state,tick,finish,begin}=run();
      assert.ok(begin());
      while(moves.vault.t<phase)tick();
      state.occupied=(x,z)=>Math.abs(z-end)<.02;
      finish();
      if(phase===.15)near(p.z,start);
      else assert.ok((p.z-bar.z)*dir>.53&&Math.hypot(p.x-bar.x,p.z-end)<.4);
    }
    const late=run();
    assert.ok(late.begin());
    while(late.moves.vault.t<.59)late.tick();
    // No free stand across the rail. Also close the original footprint
    // during the return. A newly free far side must not reverse it again.
    late.state.occupied=(x,z)=>(z-bar.z)*dir>.53;
    late.tick();
    const t=late.moves.vault.t;
    late.state.occupied=(x,z)=>Math.hypot(x-bar.x,z-late.start)<.18;
    late.tick();
    assert.ok(late.moves.vault.t<t);
    late.finish();
    assert.ok((late.p.z-bar.z)*dir<-.53);
  });
}

test('step 27, complete obstruction, release and an explicit restart are distinct',()=>{
  for(const mode of ['free','blocked','restart']){
    const {moves,state,p,begin,tick,finish,end}=hall();
    assert.ok(begin());
    for(let i=0;i<26;i++)tick();
    near(p.z,12.73971203765695);near(moves.height,.68608659437603);
    if(mode==='restart'){
      moves.reset();
      near(p.z,12.73971203765695); // The mission owns the new spawn.
      assert.equal(moves.height,0);assert.equal(moves.crossing,false);
      assert.equal(moves.reserved(p.x,end,.7),false);
      continue;
    }
    if(mode==='blocked'){
      state.occupied=()=>true;
      for(let i=0;i<40;i++)near(tick(),0);
      state.occupied=()=>false;
    }else near(tick(),.07746396180606613);
    finish();near(p.z,end);
  }
});

test('only the marked rail can be ignored, including on a diversion',()=>{
  const {moves,p,state,bar,begin,tick,finish,start}=hall();
  assert.equal(moves.attempt(p,[]),false);
  p.yaw=Math.PI/2;assert.equal(begin(),false);
  p.yaw=0;p.x+=.7;assert.equal(begin(),false);p.x=bar.x;
  state.occupied=(x,z)=>Math.abs(z-bar.z)<.07;
  assert.equal(begin(),false);
  state.occupied=()=>false;
  state.floor=(x,z)=>Math.abs(z-bar.z)<.08?.18:0;
  assert.equal(begin(),false);
  state.floor=()=>0;
  const post={x:bar.x,z:bar.z,w:.02,d:.03,low:.18};
  state.blocks.push(post);assert.equal(begin(),false);state.blocks.pop();
  assert.ok(begin());
  while(moves.vault.t<.58)tick();
  // Endpoints on either side look free. An intermediate step on the left
  // and a separate thin post on the right both rule out those detours.
  state.occupied=(x,z)=>z<bar.z-.51&&Math.abs(x-bar.x)<.65;
  state.floor=x=>x<bar.x-.19&&x>bar.x-.38?.22:0;
  state.blocks.push({...post,x:bar.x+.41,z:bar.z-.4});
  finish();near(p.z,start);
});

test('an interrupted approach rechecks a newly blocked origin and does not relaunch',()=>{
  const {moves,p,state,begin,start,end,tick,finish}=hall();
  assert.ok(begin());
  while(moves.vault.t<.36)tick();
  const active=moves.vault;
  p.yaw=Math.PI;
  moves.release();assert.ok(begin());assert.equal(moves.vault,active);
  state.occupied=(x,z)=>Math.abs(z-start)<.05||Math.abs(z-end)<.06;
  tick();
  const t=active.t;
  state.occupied=()=>false;
  tick();assert.ok(active.t<t);
  finish();assert.ok(p.z>active.bar.z+.53);
});

test('a second late obstruction forces a single return instead of alternating landings',()=>{
  const {moves,state,p,start,end,begin,tick,finish}=hall();
  assert.ok(begin());
  while(moves.vault.t<.58)tick();
  state.occupied=(x,z)=>Math.abs(z-end)<.02;
  tick();
  const turn=moves.vault.t;
  // The shorter landing closes, while the original footprint opens again.
  state.occupied=(x,z)=>Math.abs(z-end-.22)<.03;
  tick();
  assert.ok(moves.vault.t<turn);
  state.occupied=()=>false;
  finish();near(p.z,start);
});

test('releasing all inputs during takeoff freezes the shoulder and clears the stick',()=>{
  const {moves,p,begin,tick,finish}=hall();
  moves.pad(1);moves.peek(p,0,.1,1.57,true,false);
  near(moves.amount,.41);
  assert.ok(begin());tick();
  const lean=moves.amount,progress=moves.vault.t;
  assert.ok(lean>.3&&lean<.41);
  moves.release();near(moves.amount,lean);near(moves.vault.t,progress);
  finish();
  moves.peek(p,0,.1,1.57,true,false);near(moves.amount,0);
});
