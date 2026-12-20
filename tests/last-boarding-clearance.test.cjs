'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ctx=vm.createContext({console,URL,TextEncoder,TextDecoder,AbortController});
ctx.window=ctx;
for(const file of ['../assets/cast/three.min','contacts','maneuvers','navigation','ted-ai','airport','airport-ai','field-events']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file+'.js'),'utf8'),ctx);
}
const {THREE:T,boardingContacts,boardingManeuvers,boardingField,boardingTed,createAirportAI,airportEvents}=ctx;
const noop=()=>{};
const bar={x:3.1,z:13.33,w:.78,d:.24},contacts=boardingContacts(T);
const walkable=(x,z,stepping,ignore)=>Math.abs(x)<15&&z>4.31&&z<19.62&&
  (ignore===bar||!contacts.overlaps(bar,x,z,.29));
function crossing(occupied){
  return boardingManeuvers(T,contacts,walkable,()=>0,occupied);
}

test('Ted replans a route already in progress around a newly reserved landing',()=>{
  const p={x:3.1,z:14.23,yaw:0,hp:100},story={};
  const moves=crossing((x,z)=>Math.hypot(x-ted.a.x,z-ted.a.z)<.7);
  const ted=boardingTed({walkable,floorAt:()=>0,sight:()=>true,foes:[],assist:noop,stepSound:noop,
    reserved:(x,z)=>moves.reserved(x,z,.7),
    obstacles:a=>boardingField.obstacles(a,p,story,0,0,[],null,[],false)});
  ted.reset(4.25,12.54);
  for(let i=0;i<360;i++){
    const {x,z}=ted.a;
    if(i===7){
      assert.ok(ted.a.path.length);
      assert.ok(moves.attempt(p,[bar]));
    }
    moves.cross(p,1/60);
    ted.tick(1/60,i/60,0,story,p);
    assert.ok(!moves.reserved(ted.a.x,ted.a.z,.7));
    assert.ok(Math.hypot(ted.a.x-x,ted.a.z-z)<.1&&walkable(ted.a.x,ted.a.z));
    assert.ok(Math.hypot(ted.a.x-p.x,ted.a.z-p.z)>=.7);
  }
  assert.ok(story.checkedDesk);
  assert.ok(Math.abs(p.z-12.54)<1e-6);
});

test('a guard on patrol cannot walk into the landing or retain it in the floor cache',()=>{
  const guard={role:'security',x:2.21,z:12.54,start:2.21,originZ:12.54,range:1.25,
    stage:2,mesh:{visible:true,rotation:{y:0}},wait:1.4,hp:3};
  const p={x:3.1,z:14.23,yaw:0};
  const moves=crossing((x,z)=>Math.hypot(x-guard.x,z-guard.z)<.74);
  const ai=createAirportAI({walkable,foes:[guard],sight:()=>true,visible:()=>false,
    reserved:(x,z)=>moves.reserved(x,z,.74)});
  assert.ok(moves.attempt(p,[bar]));
  for(let i=0;i<38;i++){
    ai.update(1/60,i/60,1,p,{});
    moves.cross(p,1/60);
    assert.ok(!moves.reserved(guard.x,guard.z,.74)&&Math.hypot(guard.x-p.x,guard.z-p.z)>=.74);
  }
  assert.ok(guard.x>2.34&&guard.x<2.38);
  moves.cross(p,1/60);
  assert.ok(!moves.crossing);
  p.z=10.5;
  for(let i=38;i<83;i++)ai.update(1/60,i/60,1,p,{});
  assert.ok(guard.x>2.6);
});

function checkpointTraffic(p,low,jammed=()=>false){
  const scene=new T.Scene(),story={alarm:0,escort:0};
  const moves=crossing((x,z)=>jammed()||airport.crowd().some(g=>Math.hypot(g.x-x,g.z-z)<.64));
  const airport=airportEvents({T,scene,contacts:{track:noop},box:noop,orb:noop,round:noop,
    sign:()=>new T.Object3D(),rise:2.7,teal:0x006d79,steel:0x536877,navy:0x142c44,
    gold:0xffb62b,cream:0xf7f1df},false,(x,z)=>moves.reserved(x,z,.64));
  const paint=time=>airport({time,stage:2,story,alarm:0,escort:0,p,gate:false,
    opening:0,boarding:0,interlude:0,low,foes:[]});
  return {scene,story,moves,airport,paint};
}

test('the baggage handler waits before the rail, including after loading and at low quality',()=>{
  for(const low of [true,false]){
    const p={x:3.735,z:12.43,yaw:Math.PI};
    const {scene,story,moves,airport,paint}=checkpointTraffic(p,low);
    paint(1.42);
    const handler=airport.crowd()[12];
    const props=scene.children.find(m=>m.isInstancedMesh&&m.instanceMatrix.count===200);
    const cart=()=>{
      // The first cart instance is its platform. The twelve suitcases precede it.
      const matrix=new T.Matrix4();props.getMatrixAt(12*4,matrix);
      return new T.Vector3().setFromMatrixPosition(matrix).toArray();
    };
    const parked=cart();
    assert.ok(!airport.snapshot());
    assert.ok(moves.attempt(p,[bar]));
    let prior=handler.z;
    for(let i=1;i<=170;i++){
      moves.cross(p,1/60);
      if(i===65)p.x=2.3;
      paint(1.42+i/60);
      assert.ok(!moves.reserved(handler.x,handler.z,.64));
      assert.ok(Math.hypot(handler.x-p.x,handler.z-p.z)>=.64);
      assert.ok(Math.abs(handler.z-prior)<=(low?.31:.061),'no catch-up jump');
      if(i===60){
        assert.ok(handler.z>14.35&&handler.z<14.56,'waits for Martin to leave');
        const saved=JSON.parse(JSON.stringify(airport.snapshot()));
        assert.deepEqual(saved,[[12,handler.x,handler.z]]);
        assert.deepEqual(cart(),parked);
        airport.restore(undefined,story,2.42);
        paint(2.42);
        assert.ok(handler.z<13,'legacy checkpoints use the original timeline');
        airport.restore(saved,story,2.42);
        paint(2.42);
        assert.deepEqual(cart(),parked);
        assert.deepEqual([handler.x,handler.z],saved[0].slice(1));
      }
      prior=handler.z;
    }
    assert.ok(Math.abs(p.z-14.12)<1e-6&&!moves.crossing);
    assert.ok(Math.abs(handler.z-10.63)<1e-6);
    assert.deepEqual(cart(),parked);
    assert.ok(!airport.snapshot());
    assert.deepEqual(story,{alarm:0,escort:0});
  }
});

test('a delayed worker still takes the corner outside the rail after a long stop',()=>{
  const p={x:3.12,z:14.44,yaw:0};
  let jammed=false;
  const {moves,airport,paint}=checkpointTraffic(p,true,()=>jammed);
  paint(0);
  assert.ok(moves.attempt(p,[bar]));
  const handler=airport.crowd()[12];
  for(let i=1;i<=178;i++){
    jammed=i>=15&&i<=94;
    const {x,z}=handler;
    moves.cross(p,1/30);
    paint(i/30);
    assert.ok(walkable(handler.x,handler.z));
    assert.ok(Math.hypot(handler.x-x,handler.z-z)<.37);
  }
  assert.ok(!moves.crossing&&Math.abs(handler.z-10.63)<1e-6);
});
