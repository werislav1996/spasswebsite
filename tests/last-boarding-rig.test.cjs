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

function projection(camera,sight,z,width=1366,height=768){
  const p=sight.localToWorld(new T.Vector3(0,0,z)).project(camera);
  return Math.hypot(p.x*width/2,p.y*height/2);
}

test('all fitted rear openings stay on the ray while the front rises and returns',()=>{
  const {frame,view,camera,part}=range();
  for(const gun of gear)for(const optic of ['iron','dot','holo','acog']){
    const opts={aim:1,mods:{optic,silenced:true},moving:1,lean:.9,airborne:1,
      feel:{weight:gun.weight,x:.04,y:-.03,roll:.08,shock:.2}};
    view.reset();frame(gun.id,.5,0,opts);
    const sight=part('Visierung'),{rear,front}=sight.userData;
    const tip=part('Festes Korn')||sight;
    const name=gun.name+' '+optic;
    assert.ok(rear>front&&projection(camera,sight,rear)<1e-6,name);
    assert.ok(projection(camera,tip,front)<1e-6,name);
    view.shot({weapon:gun.id,time:0,side:.87,power:1});
    frame(gun.id,0,0,opts);
    let previous=0;
    for(const t of [.02,gun.handling.cycle*.5,1]){
      const pose=frame(gun.id,t-previous,t,opts);previous=t;
      assert.ok(projection(camera,sight,rear)<1e-6,name);
      const shift=projection(camera,tip,front);
      if(t===1||gun.kind==='sniper'&&optic==='acog')assert.ok(shift<1e-6,name);
      else {
        assert.ok(shift<5,name+' '+shift);
        if(t===.02)assert.ok(shift>.01&&Math.abs(pose.rotation.z)>.0001,name);
      }
    }
  }
});

test('the actual blade top sits between two equal daylight gaps on every open sight',()=>{
  const {frame,camera,part}=range();
  for(const gun of gear){
    frame(gun.id,.5,0,{aim:1,mods:{optic:'iron'}});
    const sight=part('Visierung'),tip=part('Festes Korn')||sight;
    // Sample the top faces of the machined geometry, independently of
    // the stations used to position the rig. X is in 844 x 390 CSS pixels.
    camera.aspect=844/390;camera.updateProjectionMatrix();
    function edges(mesh,front){
      const verts=mesh.geometry.attributes.position,xs=[];
      for(let i=0;i<verts.count;i++){
        const v=new T.Vector3().fromBufferAttribute(verts,i);
        if(Math.abs(v.y)>1e-7||(v.z<0)!==front)continue;
        const p=mesh.localToWorld(v).project(camera);
        assert.ok(Math.abs(p.y)*195<.01,gun.name);
        xs.push(p.x*422);
      }
      assert.ok(xs.length,gun.name);
      return xs;
    }
    const notch=edges(sight,false),blade=edges(tip,true);
    const left=Math.min(...blade)-Math.max(...notch.filter(x=>x<0));
    const right=Math.min(...notch.filter(x=>x>0))-Math.max(...blade);
    assert.ok(left>2&&Math.abs(left-right)<.01,[gun.name,left,right]);
    assert.ok(Math.abs(Math.min(...blade)+Math.max(...blade))<.01,gun.name);
  }
});

test('uniform framing survives reversal and a scope is coaxial throughout both fades',()=>{
  const {frame,camera,part,view}=range();
  for(const [width,height] of [[390,844],[844,390],[1366,768]]){
    camera.aspect=width/height;
    for(const id of [0,2,3,5,6,11,22,23]){
      const mods=kit.defaults(id),spec=kit.spec(id,mods);
      const samples=new Map();
      view.reset();frame(id,.5);
      for(const aim of [0,.33,.5,.68,.71,.8,.9,.92,1,.9,.71,.5,.71,.8,1]){
        camera.fov=(camera.aspect<.8?85:67)*(1-spec.zoom*aim);camera.updateProjectionMatrix();
        const world=camera.projectionMatrix.clone(),pose=frame(id,0,0,{mods,aim});
        assert.ok(world.equals(camera.projectionMatrix));
        const root=pose.parent,sight=part('Visierung');
        assert.equal(root.scale.x,root.scale.y);
        const coords=[...pose.position.toArray(),...pose.quaternion.toArray(),view.scopeBlend,view.scopeSize];
        if(samples.has(aim))assert.deepEqual(coords,samples.get(aim));
        samples.set(aim,coords);
        if(spec.kind==='sniper'){
          if(aim>=.68)for(const z of [sight.userData.front,sight.userData.rear]){
            assert.ok(projection(camera,sight,z,width,height)<1e-6);
          }
          assert.equal(view.scopeBlend>0,aim>.68);
          assert.equal(root.visible,aim<.92);
          if(aim>=.92)assert.ok(Math.abs(view.scopeSize-.94)<1e-6);
        }else assert.equal(view.scopeBlend,0);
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
  for(const id of [11,12,25]){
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

// Check the actual fingertips against the cassette / cartridge in its own
// coordinate system. A nearby wrist alone can still leave visible daylight.
function fingerGap(hand,pack,tube=false){
  hand.updateWorldMatrix(true,true);pack.updateWorldMatrix(true,false);
  const fingers=hand.children.find(p=>p.isInstancedMesh);
  const local=pack.matrixWorld.clone().invert().multiply(fingers.matrixWorld);
  const m=new T.Matrix4(),p=new T.Vector3(),vertices=fingers.geometry.getAttribute('position');
  let gap=Infinity;
  for(let i=1;i<8;i+=2){
    fingers.getMatrixAt(i,m);m.premultiply(local);
    for(let j=0;j<vertices.count;j+=3){
      p.fromBufferAttribute(vertices,j).applyMatrix4(m);
      const d=tube?Math.max(Math.hypot(p.x,p.y)-.025,Math.abs(p.z)-.055):
        Math.max(Math.abs(p.x)-.0425,Math.abs(p.y)-.021,Math.abs(p.z)-.2055);
      gap=Math.min(gap,d);
    }
  }
  return gap;
}

test('the PAW-90 clears its bridge sideways and the glove stays on the rotating cassette',()=>{
  const {frame,part}=range();
  for(const extended of [false,true])for(const empty of [false,true]){
    const mods={...kit.defaults(5),extended};
    frame(5,.5,0,{mods});
    const origin=part('Magazin A').position.clone();
    let grip;
    for(const reload of [.20,.24,.28,.35,.54,.59,.62,.65]){
      frame(5,.016,0,{mods,empty,reload,moving:1,crouch:1});
      const pack=part(reload<.436?'Magazin A':'Magazin B'),hand=part('Stützhand');
      if(reload===.24){
        assert.ok(pack.position.x<-.02);
        assert.equal(pack.position.y,origin.y);
        assert.equal(pack.quaternion.w,1);
      }
      if(reload===.35)assert.ok(pack.position.y>origin.y+.06&&pack.position.x<-.2);
      if(reload===.65)assert.ok(pack.position.distanceTo(origin)<1e-7);
      const point=pack.worldToLocal(hand.getWorldPosition(new T.Vector3()));
      grip??=point;
      assert.ok(point.distanceTo(grip)<1e-6);
      const gap=fingerGap(hand,pack);
      assert.ok(gap<.003&&gap>-.015,[extended,reload,gap]);
    }
  }
});

test('the glove carries each visible shell, including those in extended tubes',()=>{
  const {frame,part}=range();
  for(const id of [9,26,27]){
    const mods={...kit.defaults(id),extended:true},rounds=kit.spec(id,mods).capacity;
    for(let i=0;i<rounds;i++)for(const u of [.25,.57,.8]){
      frame(id,.016,0,{mods,rounds,reload:.18+.5*(i+u)/rounds,empty:true});
      const shell=part('Ladepatrone');
      assert.equal(shell.visible,true);
      const gap=fingerGap(part('Stützhand'),shell,true);
      assert.ok(gap<.003&&gap>-.015,[id,i,u,gap]);
    }
  }
});

test('cover closes in the palm before the charging stroke, and dry manual actions stay in hand',()=>{
  const {frame,part}=range();
  for(const id of [11,12,25])for(const empty of [false,true]){
    for(const reload of [.09,.13,.159,.685,.71,.729]){
      frame(id,.016,0,{empty,reload});
      const lid=part('Gurtdeckel');
      assert.ok(lid.rotation.x<0);
      assert.ok(part('Stützhand').position.distanceTo(lid.parent.userData.lidGrip)<1e-7);
      assert.equal(part('Verschluss').position.z,0);
    }
    frame(id,.016,0,{empty,reload:.82});
    assert.equal(Math.abs(part('Gurtdeckel').rotation.x),0);
    assert.equal(part('Verschluss').position.z>0,empty);
  }
  for(const id of [2,27])for(const reload of [.73,.82,.88]){
    frame(id,.016,0,{empty:true,reload});
    const joint=part(id===2?'Kammerstängel':'Unterhebel');
    assert.ok(part('Abzugshand').position.distanceTo(joint.parent.userData.gripPoint)<1e-7);
  }
});
