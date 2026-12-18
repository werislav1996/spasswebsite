'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const folder=path.join(__dirname,'../last-boarding');
const window={};
for(const name of ['navigation','operation','field-events','ted-ai','ted-radio','field-radio','action']){
  vm.runInNewContext(fs.readFileSync(path.join(folder,name+'.js'),'utf8'),{window});
}
const {boardingOperation:op,boardingNavigation:nav,boardingTed:brain,boardingField:field}=window;
const near=(a,x,z,r=.35)=>Math.hypot(a.x-x,a.z-z)<r;
function simulate(walkable,obstacles=()=>({hard:[],people:[]})){
  return brain({foes:[],walkable,obstacles,stepSound(){},assist(){},floorAt:z=>Math.max(0,Math.min(2.7,(4-z)*.3))});
}
test('Ted owns motion, turns and stride despite rotation, reversing, passing and detours',()=>{
  function trace(move){
    const ted=simulate((x,z)=>op.open('hall',x,z)),s={sector:'hall',beat:0};
    ted.reset(-5.77,-609.57);
    const result=[];
    for(let i=0;i<560;i++){
      const p={x:-5.28,z:-610.2,hp:100};
      move?.(p,i);
      ted.tick(.02,i*.02,4,s,p);
      const {x,y,z,phase}=ted.a;
      assert.ok(op.open('hall',x,z));assert.equal(y,2.7);
      result.push([x,z,phase]);
    }
    assert.ok(near(ted.a,-1.17,-595));
    return result;
  }
  assert.deepEqual(trace(),trace((p,i)=>{p.yaw=i*.21;p.pitch=Math.cos(i);p.moving=i%2;}));
  const points=trace((p,i)=>{p.z=i<50?-610.2-i*.05:Math.min(-594.6,-612+(i-50)*.15);p.x=i<220?-5.14:4.92;});
  for(let i=1;i<points.length;i++)assert.ok(Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])<=.118);
});
test('A* respects a locked door, routes through its gap after opening and checks every shortcut',()=>{
  let unlocked=false;
  const inside=(x,z)=>Math.abs(x)<7&&Math.abs(z)<7&&
    (Math.abs(x)>.4||unlocked&&z>3&&z<4.4);
  const n=nav(inside);
  assert.ok(n.route(-5,0,5,0).every(([x])=>x<0));
  unlocked=true;
  const route=n.route(-5,0,5,0);
  let prev=[-5,0];
  for(const point of route){assert.ok(n.clear(...prev,...point));prev=point;}
  assert.deepEqual(Array.from(prev),[5,0]);assert.ok(route.length>=3);
});
test('Ted waits at a closed lift and independently locks onto the tower radar',()=>{
  const story={sector:'tower',beat:0,liftOpen:false};
  const p={x:0,z:-295.27,hp:100};
  const ted=simulate((x,z)=>op.open('tower',x,z)&&(story.liftOpen||z>-296.55));
  ted.reset(.87,-296.18);
  for(let i=0;i<100;i++)ted.tick(.02,i*.02,4,story,p);
  assert.ok(near(ted.a,.87,-296.18));assert.ok(!story.tedRadar);
  story.liftOpen=true;story.beat=1;
  for(let i=100;i<310;i++)ted.tick(.02,i*.02,4,story,p);
  assert.equal(story.tedRadar,true);
  const saved=ted.snapshot();
  ted.reset(0,-295.8,0,saved);
  assert.equal(ted.a.state,'INTERACT');assert.equal(ted.a.x,saved.x);assert.equal(ted.a.phase,saved.phase);
});
test('a cart blocking the current path forces a new route without crossing its bounds',()=>{
  const cart={x:0,z:0,w:.66,d:1.5},boxes=[];
  const ted=simulate((x,z)=>Math.abs(x)<8&&z>=4.5&&z<14,()=>({hard:boxes,people:[]}));
  ted.reset(-5,6.12);
  for(let i=0;i<400;i++){
    if(i===26){cart.z=6.12;boxes.push(cart);}
    ted.tick(.02,i*.02,1,{}, {x:-6,z:11,hp:100});
    assert.ok(Math.abs(ted.a.x)>=cart.w||Math.abs(ted.a.z-cart.z)>=cart.d);
  }
  assert.ok(near(ted.a,5.46,6.12));
});
test('both tug seats stay on the service road and the driver yields to crossing traffic',()=>{
  const s={ride:field.ridePose({elapsed:0,start:0,motor:0,fromX:-7.9,fromZ:-896})},p={yaw:Math.PI/2};
  let t=0;
  while(t<16){
    t+=.02;
    const done=field.drive(s,p,.02,t,()=>{},()=>{});
    const r=s.ride;
    assert.ok(op.open('apron',p.x,p.z));
    assert.ok(op.open('apron',r.x+.43*Math.cos(r.yaw),r.z+.43*Math.sin(r.yaw)));
    if(done)break;
  }
  assert.ok(s.ride.warned&&t>13&&t<14.4);
  assert.ok(near(p,1.75,-908));
});
test('all additional Ted lines have one local, ordered recording and a finite replay budget',()=>{
  const {next,lines}=window.boardingBanter,clips=window.boardingFieldClips;
  const phrases=Object.values(lines).flat();
  assert.ok(new Set(phrases).size>=60);
  assert.ok(phrases.every(s=>clips[s]));
  let end=0;
  for(const [start,length] of Object.values(clips)){
    assert.ok(start>=end&&length>0);end=start+length;
  }
  const bytes=fs.statSync(path.join(folder,'field-radio.mp3')).size;
  assert.ok(Math.abs(bytes/6000-end)<.4);
  const s={},p={x:0,z:0,hp:100},a={x:2,z:0};
  const calls=Array.from({length:7},(_,i)=>next(s,a,p,0,10+i*10,0)).filter(Boolean);
  assert.equal(calls.length,new Set(calls).size);assert.equal(calls.length,lines.desk.length);
});

test('service lift only opens with the café pass and cannot be used twice',()=>{
  const d=field.service,s={route:'cafe',level:1,serviceAt:10,found:3,sortBonus:true};
  const p={x:d.x,z:d.z,hp:92};
  for(const mismatch of [{pass:false},{route:'shop'},{route:'lounge'},{towerDone:true},{sector:'tower'},{gate:true}]){
    const copy={...s,pass:true,...mismatch};
    assert.equal(d.open(4,copy),false);assert.equal(d.cross(4,copy,p,12),null);
  }
  s.pass=true;
  assert.equal(d.cross(3,s,p,12),null);assert.equal(d.cross(4,s,{...p,x:23.7,z:-16.7},12),null);
  assert.equal(d.cross(4,s,p,12.1).damage,0);
  assert.equal(p.hp,92);assert.equal(p.x,d.exitX);assert.equal(p.z,d.exitZ);assert.ok(s.doorGreen);
  assert.equal(s.route,'cafe');assert.equal(s.found,3);assert.equal(s.sortBonus,true);
  assert.equal(d.cross(4,structuredClone(s),{...p,x:d.x,z:d.z},15),null);
  assert.equal(Math.abs(23.7+16.92).toFixed(2),'40.62');assert.equal(Math.abs(-11+16.92).toFixed(2),'5.92');
  assert.ok(Math.hypot(d.x-23.7,d.z+16.7)+Math.hypot(d.exitX+27.22,d.exitZ+10.42)<11);
});
test('steam damage is timed by mission time and a lethal crossing never consumes the lift',()=>{
  const d=field.service;
  for(const level of [0,1,2]){
    const s={level,route:'cafe',pass:true,serviceAt:30};
    const p={x:d.x,z:d.z,hp:1};
    assert.ok(d.phase(s,30.8).hot&&!d.phase(s,32.2).hot&&d.phase(s,35.1).hot);
    assert.ok(d.cross(4,s,p,30.8).lost);assert.equal(p.hp,0);assert.ok(!s.serviceUsed);
    p.hp=100;const after=d.cross(4,s,p,30.8);
    assert.equal(after.damage,[18,32,46][level]);assert.equal(p.hp,100-after.damage);
    assert.ok(!after.lost&&s.serviceUsed&&s.staffEntry==='service');
  }
  assert.ok(d.open(4,{level:1,route:'cafe',pass:true}),'legacy café pass');
});

test('avoiding gunfire in the lounge cancels the late tower reinforcement',()=>{
  const ready=window.boardingAction.ready;
  assert.ok(ready('relay',{beat:2,stealth:false}));
  assert.equal(ready('relay',{beat:2,stealth:true}),false);
  assert.equal(ready('relay',{beat:1,stealth:false}),false);
});
