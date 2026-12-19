'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const window={},context=vm.createContext({window,console,AbortController,URL,TextDecoder,TextEncoder});
for(const file of ['../assets/cast/three.min.js','gear.js','foundry.js','view.js','effects96.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file),'utf8'),context,{filename:file});
}
const T=window.THREE,gear=window.boardingGear,kit=window.boardingKit;
const still={weight:1,x:0,y:0,roll:0,shock:0};
function range(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,16/9,.055,180);
  const view=window.createTerminalView(T,scene,camera,false,{});
  camera.position.y=1.57;
  const part=name=>scene.getObjectByName(name);
  function frame(weapon,dt=0,time=0,extra={}){
    view.update({weapon,mods:kit.defaults(weapon),dt,time,feel:still,training:true,...extra});
    return part('Waffenhaltung');
  }
  return {view,camera,frame,part};
}

test('the full sight axis stays on the camera ray for every optic during recoil and cycling',()=>{
  const {frame,view,camera,part}=range();
  for(const gun of gear)for(const optic of ['iron','dot','holo','acog']){
    const opts={aim:1,mods:{optic,silenced:true},moving:1,lean:.9,airborne:1,
      feel:{weight:gun.weight,x:.04,y:-.03,roll:.08,shock:.2}};
    frame(gun.id,.5,0,opts);
    view.shot({weapon:gun.id,time:0,side:.87,power:1});
    frame(gun.id,0,0,opts);
    let previous=0;
    for(const t of [.02,gun.handling.cycle*.5]){
      frame(gun.id,t-previous,t,opts);previous=t;
      const sight=part('Visierung');
      const y=gun.kind==='pistol'&&optic==='iron'?-.0485:0;
      for(const z of [-.25,.08]){
        const p=sight.localToWorld(new T.Vector3(0,y,z)).project(camera);
        assert.ok(Math.abs(p.x)+Math.abs(p.y)<1e-6,gun.name+' '+optic);
      }
    }
  }
});

test('successive shots copy pooled event values and eject once each, even before the next render',()=>{
  const {frame,view,part}=range(),event={weapon:21,age:0,side:1,power:1,time:0};
  frame(21,.5);
  view.shot(event);
  event.side=-1;event.time=.077;view.shot(event);
  event.weapon=0;event.power=NaN;
  const pose=frame(21,0,.1);
  assert.ok(Number.isFinite(pose.position.z));
  assert.equal(part('Patronenhülsen').count,2);
  assert.equal(part('Rauch').count,2);
  frame(21,.05,.15);
  assert.equal(part('Patronenhülsen').count,2);
  view.reset();frame(21,.01,.16);
  assert.equal(part('Patronenhülsen').count,0);
  assert.equal(part('Rauch').count,0);
});

test('each case starts at its modelled port when the action opens',()=>{
  const {frame,view,part}=range(),matrix=new T.Matrix4();
  for(const gun of gear){
    view.reset();frame(gun.id,.5);
    const at=gun.handling.cycle*(gun.manual?.44:.25);
    view.shot({weapon:gun.id,time:0,side:.5,power:1});
    frame(gun.id,0,at-.001);
    const brass=part('Patronenhülsen');
    assert.equal(brass.count,0,gun.name);
    frame(gun.id,.002,at+.001);
    assert.equal(brass.count,1,gun.name);
    const rig=part('Verschluss').parent;
    const origin=rig.localToWorld(rig.userData.port.clone());
    brass.getMatrixAt(0,matrix);
    const distance=new T.Vector3().setFromMatrixPosition(matrix).distanceTo(origin);
    assert.ok(distance<.009,gun.name+' '+distance);
    frame(gun.id,.2,at+.201);assert.equal(brass.count,1);
  }
});

test('a short action can start stowing in the shot frame without dropping the flash or brass',()=>{
  const {frame,view,part}=range();
  frame(21,.5);view.shot({weapon:21,time:0,side:.5,power:1});
  frame(21,.033,.033,{swap:.05});
  assert.equal(part('Patronenhülsen').count,1);
  assert.equal(part('Feuerstrahl').visible,true);
  frame(0,.12,.153,{swap:1});
  assert.equal(part('Feuerstrahl').visible,false);
  assert.equal(part('Patronenhülsen').count,1);
});

test('the support hand lifts the belt cover before removing the box',()=>{
  const {frame,part}=range();
  for(const id of [11,25]){
    frame(id,.45,0,{reload:.13,empty:true});
    const lid=part('Gurtdeckel');
    assert.ok(lid.rotation.x<-.1);
    assert.ok(part('Stützhand').position.distanceTo(lid.parent.userData.lidGrip)<1e-7);
    frame(id,.1,.1,{reload:.28,empty:true});
    assert.ok(part('Stützhand').position.distanceTo(part('Magazin A').position)<.16);
  }
});

test('the physical impulse has matching poses at 30, 60 and 120 Hz, then settles',()=>{
  function sample(hz){
    const {frame,view}=range(),id=4,result=[];
    const rest=frame(id,.5).position.z;
    view.shot({weapon:id,time:0,power:1,side:.8});frame(id);
    for(let i=1;i<=hz;i++){
      const pose=frame(id,1/hz,i/hz);
      if(i%(hz/30)===0)result.push([pose.position.z-rest,pose.rotation.x,pose.rotation.y]);
    }
    return result;
  }
  const low=sample(30);
  assert.ok(low[0][0]>.04&&low[3][0]<0);
  assert.equal(low.at(-1)[0],0);
  for(const hz of [60,120]){
    const other=sample(hz);
    low.forEach((sample,i)=>sample.forEach((a,j)=>assert.ok(Math.abs(a-other[i][j])<1e-8,
      [hz,i,j,a,other[i][j]].join(' '))));
  }
});

test('the bolt handle and lever pivot independently and carry the firing hand',()=>{
  const {frame,view,part}=range();
  for(const id of [2,27]){
    const t=.5*gear[id].handling.cycle;
    frame(id,.5);
    view.shot({weapon:id,time:0});frame(id);frame(id,t,t);
    const bolt=part('Verschluss'),joint=part(id===2?'Kammerstängel':'Unterhebel');
    assert.ok(bolt.position.z>.09&&Math.abs(bolt.rotation.x)+Math.abs(bolt.rotation.z)<1e-8);
    assert.ok(Math.abs(joint.rotation.x)+Math.abs(joint.rotation.z)>.7);
    assert.ok(part('Abzugshand').position.distanceTo(bolt.parent.userData.gripPoint)<1e-6);
    frame(id,t,t*2);
    assert.ok(Math.abs(joint.rotation.x)+Math.abs(joint.rotation.z)<1e-6);
  }
});

test('extended tubes present every round and an interrupted exchange stays in the glove when stowed',()=>{
  for(const id of [9,26,27]){
    const prop=window.createGearProp(T,id,{extended:true});
    const rounds=kit.spec(id,{extended:true}).capacity;
    let shown=0,last=false;
    for(let i=0;i<=1000;i++){
      prop.userData.animate({reload:i/1000,rounds});
      const now=prop.getObjectByName('Ladepatrone').visible;
      if(now&&!last)shown++;
      last=now;
    }
    assert.equal(shown,rounds);
  }
  const {frame,part}=range();
  frame(0,.5,0,{reload:.323});
  const old=part('Magazin A').position.clone();
  frame(0,.01,.01,{swap:.1});
  assert.ok(old.distanceTo(part('Magazin A').position)<1e-7);
  assert.ok(old.distanceTo(part('Stützhand').position)<.15);
  frame(1,.02,.03,{swap:1});
  assert.equal(part('Magazin B').visible,false);
});
