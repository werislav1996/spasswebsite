'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
global.window=global;
require('../assets/cast/three.min.js');
const T=global.THREE;
require('../last-boarding/mobility.js');
require('../last-boarding/maneuvers.js');
global.document={querySelector:()=>null,createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
function setup(direction=-1,calm=false,start=.9){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.05,90);
  scene.add(camera);
  const bar={x:3.1,z:13.33,w:.78,d:.24,low:0};
  const initial=direction===1?Math.PI:0;
  const p={x:bar.x,z:bar.z-direction*start,yaw:initial,pitch:-1.41,moving:0,stride:0};
  const moves=boardingManeuvers(T,null,()=>true,()=>0,()=>false),events=[];
  const stride=boardingMovement({$:()=>({setAttribute(){}}),calm,T,camera,blocks:[bar],
    sound:()=>events.push('metal'),floorStep:()=>events.push('tile')});
  const legs=boardingLegs(T,scene,()=>0,[bar]),boots=scene.getObjectByName('Martin · Gurt und Stiefel');
  const hand=camera.getObjectByName('Martins Stützhand'),sleeve=camera.getObjectByName('Martins Stützärmel');
  assert.ok(moves.attempt(p,[bar]));
  function render(dt=1/60,turn=0,pitch=-1.41,busy=false){
    p.yaw=initial+turn*Math.PI/180;p.pitch=pitch;
    camera.rotation.set(pitch,-p.yaw,0,'YXZ');
    camera.position.set(p.x,1.57+moves.height,p.z);camera.updateMatrixWorld(true);
    stride.pose(dt,0,false,null,moves.vault,busy);
    legs(p,{top:camera.position.y,crouching:0,crossing:moves.vault,vault:moves.height},true,calm);
    const soles=[],m=new T.Matrix4();
    for(let i=0;i<boots.count;i++){
      boots.getMatrixAt(i,m);
      if(Math.abs(m.elements[5]-.038)<.00001){
        const sole=new T.Vector3(0,-.5,0).applyMatrix4(m);
        soles.push(sole);
      }
    }
    return soles;
  }
  return {p,moves,hand,sleeve,stride,render,bar,events};
}

test('the palm and wrist stay on the cap in either direction through 89°, 91° and a downward look',()=>{
  for(const dir of [-1,1]){
    const {p,moves,render,bar,hand,sleeve,events}=setup(dir);
    for(let i=0;i<19;i++)moves.cross(p,1/60);
    let anchor,rotation;
    for(const [turn,pitch] of [[89,0],[91,0],[89,-1.42],[0,-1.42],[-91,-.07]]){
      render(1/60,turn,pitch);
      const pos=hand.getWorldPosition(new T.Vector3()),q=hand.getWorldQuaternion(new T.Quaternion());
      assert.ok(hand.visible&&sleeve.visible);
      assert.ok(Math.abs(pos.y-.802)<.002&&Math.abs(pos.z-bar.z)<bar.d);
      assert.ok((pos.x-p.x)*dir>0&&(bar.z-pos.z)*dir>0);
      anchor??=pos;rotation??=q;
      assert.ok(anchor.distanceTo(pos)<.02);
      assert.ok(rotation.angleTo(q)<.001);
      const wrist=hand.localToWorld(new T.Vector3(0,.018,.035));
      const end=sleeve.localToWorld(new T.Vector3(0,.5,0));
      assert.ok(end.distanceTo(wrist)<.001&&sleeve.scale.y<=.44001);
    }
    assert.deepEqual(events,['metal']);
  }
});
test('the support arm releases over time on an abrupt turn or reload, without a second impact',()=>{
  for(const busy of [false,true]){
    const {p,moves,render,hand,sleeve,stride,events}=setup();
    moves.cross(p,.32);render();
    const pin=hand.getWorldPosition(new T.Vector3());
    render(1/60,busy?0:170,-1.4,busy);
    assert.ok(hand.visible&&hand.getWorldPosition(new T.Vector3()).distanceTo(pin)<.15);
    for(let i=0;i<10;i++)render(1/60,0,-1.4,busy);
    assert.ok(!hand.visible&&!sleeve.visible&&!stride.bracing);
    render();assert.deepEqual(events,['metal']);assert.ok(!hand.visible);
  }
});
test('right knee leads, both soles clear the cap, landing and reset release the support arm',()=>{
  for(const dir of [-1,1])for(const start of [.531,.9,1.11])for(const hz of [30,60,120,144]){
    const {p,moves,render,bar,hand,sleeve,stride,events}=setup(dir,false,start);
    let lead=false,trail=false;
    const dt=1/hz;
    for(let frame=0;frame<hz&&moves.crossing;frame++){
      const soles=render(dt);
      assert.equal(soles.length,2);
      for(const s of soles)assert.ok(Math.abs(s.z-bar.z)>.41||s.y>=.765);
      if(soles[1].y-soles[0].y>.15)lead=true;
      if(lead&&soles[0].y-soles[1].y>.1)trail=true;
      moves.cross(p,dt);
    }
    assert.ok(!moves.crossing);stride.landVault();
    const soles=render(dt);
    assert.ok(lead&&trail&&soles.every(s=>Math.abs(s.y)<.001));
    assert.ok(!hand.visible&&!sleeve.visible&&!stride.bracing);
    assert.deepEqual(events,['metal','tile']);
    p.z=bar.z-dir*start;
    assert.ok(moves.attempt(p,[bar]));moves.cross(p,.32);render(dt);
    assert.ok(hand.visible);stride.reset();
    assert.ok(!hand.visible&&!sleeve.visible&&!stride.bracing);
    assert.deepEqual(events,['metal','tile','metal']);
  }
});
test('reduced motion and a busy off hand suppress the animated reach',()=>{
  for(const calm of [true,false]){
    const {p,moves,render,stride,hand,sleeve,events}=setup(-1,calm);
    moves.cross(p,.32);render(1/60,0,-1.4,!calm);
    assert.ok(!hand.visible&&!sleeve.visible);
    assert.deepEqual(events,calm?['metal']:[]);
    if(calm){stride.landVault();stride.tick(.03,p);assert.equal(stride.impact,0);}
  }
});
test('gamepad sticks, peek and trigger wait for release after pause, first connection is immediate',()=>{
  const pad={mapping:'standard',axes:[0,-1,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};
  const triggers=[],jumps=[];
  let mode='play',movement,peek;
  Object.defineProperty(global,'navigator',{value:{getGamepads:()=>[pad]},configurable:true});
  const poll=boardingPad({state:()=>mode,step:(...v)=>movement=v,peek:v=>peek=v,
    trigger:v=>triggers.push(v),jump:()=>jumps.push(true)});
  poll.release();
  for(const i of [0,7,11])pad.buttons[i].pressed=true;
  poll(.02);assert.equal(movement[1],-1);assert.equal(peek,1);
  mode='pause';poll.release();poll(.02);mode='play';pad.axes[2]=1;
  poll(.02);assert.deepEqual(movement,[0,0,.02,0]);assert.equal(peek,0);
  assert.deepEqual(triggers,[true,false]);assert.equal(jumps.length,1);
  pad.axes[1]=0;for(const b of pad.buttons)b.pressed=false;poll(.02);
  for(const i of [0,7,11])pad.buttons[i].pressed=true;
  pad.axes[1]=-1;poll(.02);assert.equal(movement[1],-1);assert.equal(peek,1);
  assert.deepEqual(triggers,[true,false,true]);assert.equal(jumps.length,2);
});

test('the weapon follows the vault, preserves the sight line and only yields its left hand while bracing',()=>{
  for(const f of ['gear','foundry','view','effects96'])require('../last-boarding/'+f+'.js');
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,16/9,.05,90);
  scene.add(camera);
  const view=createTerminalView(T,scene,camera,false);
  const left=camera.getObjectByName('Stützhand'),rig=camera.getObjectByName('Waffenhaltung');
  const args={dt:1/60,weapon:0,time:0,feel:{x:0,y:0,weight:1,roll:0,shock:0},mods:boardingKit.defaults(0)};
  function pose(opt={}){
    view.update({...args,...opt});
    return rig.position.clone();
  }
  for(let i=0;i<38;i++)pose();
  const ready=pose(),crossing={t:.5},down=pose({crossing,bracing:true});
  assert.ok(down.y<ready.y-.2&&!left.visible);
  assert.ok(pose({crossing:{t:1}}).distanceTo(ready)<.001&&left.visible);
  assert.ok(pose({aim:1}).distanceTo(pose({aim:1,crossing}))<.001);
  assert.ok(pose({reload:.45,crossing}).y>ready.y&&left.visible);
});
