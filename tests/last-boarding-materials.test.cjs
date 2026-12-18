'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const noop=()=>{};
function paper(width,height){
  const g={fillRect:noop,fillText:noop,beginPath:noop,moveTo:noop,lineTo:noop,
    arc:noop,stroke:noop,quadraticCurveTo:noop,fill:noop,createLinearGradient:()=>({addColorStop:noop})};
  g.canvas={width,height,getContext:()=>g};return g;
}
const ctx=vm.createContext({console,AbortController,URL,TextEncoder,TextDecoder,document:{createElement:()=>paper(1,1).canvas}});
ctx.window=ctx;
for(const file of ['../assets/cast/three.min.js','operation.js','field-events.js','rooms.js','airside.js','surfaces.js','airport.js','setpieces.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file),'utf8'),ctx,{filename:file});
}
const T=ctx.THREE,close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' ≠ '+b);
function build(){
  return {T,scene:new T.Scene(),contacts:{track:noop,add:noop},paper,box:noop,orb:noop,round:noop,
    sign:()=>new T.Object3D(),rise:2.7,jetZ:-30.1,navy:0x142c44,teal:0x006d79,steel:0x536877,gold:0xffb62b,cream:0xf7f1df};
}
function checkBatches(scene){
  let total=0;
  scene.traverse(m=>{
    if(!m.isInstancedMesh)return;
    assert.ok(m.count>=0&&m.count<=m.instanceMatrix.count,m.count+' / '+m.instanceMatrix.count);
    const matrix=new T.Matrix4();
    for(let i=0;i<m.count;i++){
      m.getMatrixAt(i,matrix);
      assert.ok(matrix.elements.every(Number.isFinite));
    }
    total+=m.count;
  });
  assert.ok(total>0);
}
test('the same glass motif spans three metres on the bridge and the curtain wall',()=>{
  const fittings=ctx.boardingFittings(T,paper,new T.Scene());
  for(const [w,h] of [[3,3],[9.3,3],[13.7,.6],[28.5,8.7]]){
    const pane=new T.Mesh(new T.PlaneGeometry(w,h));
    fittings.glass(pane,w,h);
    const uv=pane.geometry.attributes.uv;
    close(uv.getX(1)-uv.getX(0),w/3);
    close(uv.getY(0)-uv.getY(2),h/3);
    assert.ok(pane.userData.curtainWall);
  }
});
test('evacuation lanes respond to active threats and clear the planter and desks',()=>{
  const lane=ctx.boardingEvacuationLane;
  const guard={mesh:{visible:true},x:0,z:5.5,hp:2};
  assert.ok(lane(0,1,[guard])>lane(0,1,[]));
  guard.z=9;
  assert.ok(lane(0,-1,[guard])<lane(0,-1,[]));
  guard.hp=0;close(lane(0,-1,[guard]),lane(0,-1,[]));guard.hp=2;
  for(const z of [4,5.5,7,9,11])for(let i=0;i<=360;i++){
    const x=-11+i*.05;guard.z=z;guard.x=x;
    const a=lane(x,-1,[guard]),b=lane(x,1,[guard]);
    assert.ok(a>=5.63&&b<=8.04&&b-a>.55);
    for(const v of [a,b])assert.ok(Math.hypot(x+3,v-7)>.86);
  }
});
test('the crowd and staff keep both rescues reachable and restart at the saved escort position',()=>{
  const f=build(),tick=ctx.airportEvents(f,false);
  const step=(time,escort,low)=>tick({time,stage:2,p:{x:1,z:9},alarm:0,escort,low,gate:false,
    opening:0,boarding:0,interlude:0,story:{evacClock:time},foes:[]});
  step(8,3,false);
  const pos=Array.from(tick.crowd(),p=>[p.x,p.z]);
  for(const [i,guest] of ctx.boardingTravellers.entries())assert.deepEqual(pos[i+6],[guest.x,guest.z]);
  assert.ok(pos[12][1]<11);
  step(18,12,true);checkBatches(f.scene);
  step(8,3,false);
  assert.deepEqual(Array.from(tick.crowd(),p=>[p.x,p.z]),pos);
});
test('all six moving bags have distinct sizes, clear TED 141 and stop together during the jam',()=>{
  const f=build(),move=ctx.boardingRoom(f,false);
  const s={sector:'hall',entered:3,beat:0};
  const group=f.scene.children[0];
  const moving=group.children.filter(m=>m.material?.isMeshPhongMaterial);
  const bags=moving.filter(m=>m.position.y===1.7);
  assert.equal(bags.length,6);
  assert.equal(new Set(bags.map(m=>m.scale.toArray().join(','))).size,6);
  const parcel=moving.find(m=>m.position.y===1.31);
  for(let n=0;n<=200;n++){
    move(s,s.entered+n*.05);
    for(const b of bags){
      const freeX=Math.abs(parcel.position.x-b.position.x)>(b.scale.x+parcel.scale.x)/2;
      const freeZ=Math.abs(parcel.position.z-b.position.z)>(b.scale.z+parcel.scale.z)/2;
      assert.ok(freeX||freeZ,'overlap at '+n*.05);
    }
  }
  const positions=()=>bags.map(m=>m.position.toArray());
  s.beat=2;s.jamAt=14;move(s,14);
  const jammed=positions();move(s,18);assert.deepEqual(positions(),jammed);
  s.beat=4;s.restartAt=18;s.opened=18;move(s,18);assert.deepEqual(positions(),jammed);
  move(s,19);assert.notDeepEqual(positions(),jammed);
  checkBatches(f.scene);
});
test('tower fittings, apron traffic and cabin equipment stay within draw capacities',()=>{
  const tower=build(),activate=ctx.boardingRoom(tower,true);
  activate({sector:'tower',beat:1,entered:0},2);checkBatches(tower.scene);
  const airport=build(),outside=ctx.boardingAirside(airport,false);
  outside({sector:'apron',beat:0,entered:0},5,2);checkBatches(airport.scene);
  const fx=build(),tick=ctx.boardingSetpieces(fx,false);
  for(const quality of [0,2])for(const time of [1,3,8,19]){
    tick(time,4,{sector:'apron',entered:0,chiefAt:1},quality,{x:0,z:-900});
    checkBatches(fx.scene);
    tick(time,6,{challenged:1,guardX:7,boarding:2},quality,{x:3,z:-30.1});
    checkBatches(fx.scene);
  }
});
