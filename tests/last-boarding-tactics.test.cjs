'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const window={},ctx=vm.createContext({window,console,AbortController,TextEncoder,TextDecoder,URL});
for(const file of ['../assets/cast/three.min.js','contacts.js','gear.js','foundry.js','view.js','effects96.js','cast.js',
  'action.js','field-events.js','airport-ai.js','operation.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file),'utf8'),ctx,{filename:file});
}
const {boardingField:field,boardingAction:actions,boardingOperation:op,THREE:T}=window;
function actor(role,x,z){
  return {role,x,z,start:x,originZ:z,stage:2,range:1.1,hp:3,maxHp:3,wait:1.4,arrived:1,
    mesh:{visible:true,rotation:{y:0},position:{y:1.02}}};
}
function stair(role='security'){
  const f=actor(role,-7,6);
  f.approach=field.approach(f);[f.x,f.z]=f.approach[0];f.entry=1;
  return f;
}
const floor=()=>true;
function play(foes,visible=floor,walkable=floor,sight=floor){
  let t=0;
  const ai=window.createAirportAI({foes,visible,walkable,sight});
  for(const f of foes)if(f.approach)f.entry=1;
  function tick(n,p,s={},level=1){
    for(let i=0;i<n;i++){t+=.02;ai.update(.02,t,level,p,s);}
  }
  return {ai,tick,now:()=>t};
}
test('two guards queue behind a player at the stair foot and resume without passing through one another',()=>{
  const lead=stair(),next=stair();next.event='evac';next.mesh.visible=false;
  const s={chase:true},p={x:-1.12,z:5.12};
  const {tick,ai,now}=play([lead,next],floor,(x,z)=>z>=4.31);
  tick(100,p,s);next.mesh.visible=true;
  tick(305,p,s);
  assert.equal(lead.entry,3);assert.ok(!lead.lineClear);
  assert.ok(next.z<lead.z-.86);
  const saved=JSON.parse(JSON.stringify(ai.snapshot()));
  ai.reset();ai.restore(saved);
  s.bypass=now();p.z=4.44;tick(80,p,s);
  assert.ok(lead.brain.blockedByPlayer&&lead.lineClear);
  assert.ok(lead.z<p.z-.62&&next.z<lead.z-.86);
  p.x=0;p.z=12;tick(155,p,s);
  assert.ok(!lead.entry&&!next.entry&&lead.z>5&&next.z>5);
});
test('immediate release directs the first pair to separate sides of check-in',()=>{
  const guard=stair(),worker=actor('ground',8.4,7.8);
  worker.approach=field.approach(worker);[worker.x,worker.z]=worker.approach[0];worker.entry=1;
  const {tick}=play([guard,worker],floor,(x,z)=>z>=4.31);
  tick(305,{x:0,z:12},{chase:true,bypass:.1});
  assert.equal(guard.brain.mode,'counter');assert.equal(worker.brain.mode,'sweep');
  assert.ok(guard.brain.destX<0&&worker.brain.destX>0);
});
test('each event reinforcement has a reproducible route and respects an unopened staff door',()=>{
  for(const [role,x,z,,stage,,,,sector,,cue] of [...actions.extras,...actions.reinforcements]){
    if(cue==='runner'||cue==='climb')continue;
    const f={role,start:x,originZ:z,stage,cue},route=field.approach(f);
    assert.ok(route.length>1,cue);
    if(!op.base[sector])continue;
    for(let i=1;i<route.length;i++){
      const [a,b]=route[i-1],[u,v]=route[i];
      for(let step=0;step<=100;step++){
        assert.ok(op.open(sector,a+(u-a)*step/100,b+(v-b)*step/100),cue+' '+step);
      }
    }
  }
  const f=actor('customs',-12.65,-10.46);
  Object.assign(f,{stage:4,cue:'return'});
  f.approach=field.approach(f);[f.x,f.z]=f.approach[0];f.entry=1;
  let open=false;
  const {tick}=play([f],floor,x=>open||x< -16.52||x> -15.58);
  tick(200,{x:-5,z:-13});assert.ok(f.x< -16.52&&f.entry);
  open=true;tick(135,{x:-5,z:-13});assert.ok(!f.entry&&f.x> -15.58);
});
test('entry checks both directions, the sight cone and a head above a low wall',()=>{
  for(const yaw of [0,Math.PI]){
    const p={x:0,z:0,yaw};
    const z=yaw?14:-14;
    assert.ok(!actions.concealed(0,z,p,1.1,floor));
    assert.ok(actions.concealed(0,-z,p,1.1,floor));
    assert.ok(!actions.concealed(0,z,p,1.1,(a,b,x,y,h)=>h>1.7));
    assert.ok(actions.concealed(0,z,p,1.1,()=>false));
    assert.ok(!actions.concealed(0,1,p,1.1,()=>false));
  }
});
test('a miss produces a short duck at low cover and cannot update a hidden player position',()=>{
  const f=actor('security',0,7),p={x:0,z:11};
  let wall=false;
  const {tick,ai,now}=play([f],(x,z,u,v,h=1.39)=>!wall&&h>1.14);
  tick(70,p);assert.ok(f.brain.lowCover);assert.ok(f.brain.duck<.12);
  ai.impact({x:f.x+.42,z:f.z,y:.76},now());
  tick(12,p);assert.ok(f.brain.duck>.79&&!f.lineClear);
  tick(58,p);assert.ok(f.lineClear&&f.brain.duck<.04);
  wall=true;const last=[f.brain.lastX,f.brain.lastZ];
  tick(8,{x:5,z:14});ai.impact({x:f.x+.42,z:f.z,y:1.09},now());
  tick(8,{x:6,z:15});assert.deepEqual([f.brain.lastX,f.brain.lastZ],last);
  assert.equal(f.brain.mode,'search');
});
test('a flanker takes the accessible side and yields to navigation when both sides close',()=>{
  for(const level of [0,1,2]){
    const anchor=actor('security',-.6,6),runner=actor('elite',.6,6),p={x:1,z:12};
    let blocked=false;
    const {tick}=play([anchor,runner],floor,(x,z)=>z>4.4&&x> -1,(x,z,u,v)=>!blocked&&u>0);
    tick(56,p,{},level);
    assert.equal(runner.brain.mode,'flank');assert.ok(runner.brain.destX>1);
    blocked=true;tick(94,p,{},level);
    assert.notEqual(runner.brain.mode,'flank');
  }
});
test('empty magazines and the reload interval survive a checkpoint and cannot be spent twice',()=>{
  const f=actor('police',2,7),{tick,ai,now}=play([f]),p={x:3,z:12};
  tick(1,p);
  for(let i=0;i<f.brain.capacity;i++)ai.fired(f,now());
  assert.equal(f.brain.rounds,0);assert.ok(f.brain.reloadUntil>now());
  tick(20,p);const end=f.brain.reloadUntil;
  const saved=JSON.parse(JSON.stringify(ai.snapshot()));
  ai.reset();ai.restore(saved);ai.fired(f,now());
  assert.equal(f.brain.reloadUntil,end);assert.equal(f.brain.rounds,0);
  tick(100,p);assert.equal(f.brain.rounds,f.brain.capacity);assert.equal(f.brain.reloadUntil,0);
});
test('animated shoulder, arm, head, leg and torso have separate contact zones',()=>{
  const contacts=window.boardingContacts(T),scene=new T.Scene();
  const mesh=window.createTerminalCast(T,scene,{naturalWidth:1},contacts)('security',6);
  mesh.visible=true;mesh.position.y=1.02;
  const hit=(x,y)=>mesh.userData.hitAt(new T.Ray(new T.Vector3(x,y,3),new T.Vector3(0,0,-1)),5)?.zone;
  mesh.pose({calm:true});
  assert.equal(hit(0,1.78),'head');assert.equal(hit(0,1.4),'torso');
  assert.equal(hit(.29,1.47),'shoulder');assert.equal(hit(.32,1.18),'arm');
  assert.equal(hit(.15,.29),'leg');assert.equal(hit(.49,1.75),undefined);
  const point=new T.Vector3(),height=mesh.userData.headPoint(point).y;
  mesh.pose({calm:true,brain:{duck:1},groundAt:()=>0});
  assert.ok(mesh.userData.headPoint(point).y<height-.46);
  assert.equal(hit(point.x,point.y),'head');
  mesh.pose({calm:true,reload:.52});
  const spare=mesh.children[0].skeleton.bones[6].children.find(o=>o.isMesh);
  assert.equal(spare.visible,true);mesh.pose({calm:true});assert.equal(spare.visible,false);
});
test('a toppled instanced cylinder retains a cylindrical full-width mouth',()=>{
  const c=window.boardingContacts(T),scene=new T.Scene();
  const mesh=new T.InstancedMesh(new T.CylinderGeometry(.5,.5,1,24),new T.MeshBasicMaterial(),2);
  scene.add(mesh);mesh.setMatrixAt(1,new T.Matrix4().makeRotationZ(Math.PI/2));c.track(mesh,[1]);c.seal();
  const r=new T.Ray(new T.Vector3(-.43,.39,2),new T.Vector3(0,0,-1));
  assert.ok(c.trace(r,5)<2);
  mesh.setMatrixAt(1,new T.Matrix4().makeTranslation(2,0,0));c.beginFrame();assert.equal(c.trace(r,5),5);
});
test('wayfinding screens hide both staff approaches before the visible descent',()=>{
  // Use the actual dimensions and placement from the scene rather than copying values.
  const src=fs.readFileSync(path.join(__dirname,'../last-boarding/mission.js'),'utf8');
  const start=src.indexOf('  const sx=Math.sign(x)*4.55');
  assert.ok(start>0);
  const screens=src.slice(start,src.indexOf('\n}',start));
  const contacts=window.boardingContacts(T);
  for(const x of [-9.15,9.15]){
    vm.runInNewContext(screens,{x,navy:0,steel:1,pi:Math.PI,sign(){},picture(){},paper:()=>({fillText(){},fillRect(){}}),
      box(a,b,c,w,h,d){contacts.add(new T.Matrix4().makeScale(w,h,d).setPosition(a,b,c));}});
  }
  contacts.seal();
  for(const [x,z] of [[0,17],[.25,8.17],[1.68,5.54]]){
    const visible=(a,b,c,d,h)=>{
      const ray=new T.Ray(new T.Vector3(a,1.57,b),new T.Vector3(c,2.7+h,d));
      ray.direction.sub(ray.origin);
      const dist=ray.direction.length();ray.direction.normalize();
      return contacts.trace(ray,dist)===dist;
    };
    for(const side of [-1,1]){
      const [origin,lane]=field.approach({stage:2,start:side*7});
      assert.ok(actions.concealed(...origin,{x,z,yaw:0},1.3,visible));
      assert.ok(visible(x,z,...lane,1.39));
    }
  }
});
test('a stationary guard gives a traveller room without crossing the wall',()=>{
  const guard=actor('security',0,7),p={x:0,z:11};
  const ai=window.createAirportAI({foes:[guard],walkable:(x,z)=>x>-.66,sight:floor});
  for(let tick=0;tick<90;tick++)ai.update(.02,tick*.02,1,p,{},[{x:.18,z:7}]);
  assert.ok(guard.x<-.43&&guard.x>-.66);
});
test('feet use the animated ground during crouch and an open-floor fall stays low',()=>{
  const contacts=window.boardingContacts(T),scene=new T.Scene();
  const mesh=window.createTerminalCast(T,scene,{naturalWidth:1},contacts)('security',6);
  mesh.visible=true;mesh.position.y=1.02;
  const sole=new T.Vector3(),flat=()=>0,ramp=z=>-.3*z;
  for(const floor of [flat,ramp])for(const duck of [0,.5,1]){
    mesh.pose({calm:true,brain:{duck},groundAt:floor});
    mesh.updateWorldMatrix(true,true);
    let min=Infinity;
    for(const bone of [4,8]){
      for(const x of [-.1,.1])for(const z of [-.12,.19]){
        sole.set(x,-.4815,z).applyMatrix4(mesh.children[0].skeleton.bones[bone].matrixWorld);
        min=Math.min(min,sole.y-floor(sole.z));
      }
    }
    assert.ok(Math.abs(min)<.0001,'closest sole to floor '+min);
  }
  mesh.pose({time:2,fall:1,groundAt:flat});
  const head=mesh.userData.headPoint(new T.Vector3());
  assert.ok(head.y>=.19&&head.y<.38,'head above floor '+head.y);
});
