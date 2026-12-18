'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ctx=vm.createContext({console,URL,TextEncoder,TextDecoder,AbortController});
ctx.window=ctx;
for(const script of ['../assets/cast/three.min','airport','navigation','ted-ai','general']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',script+'.js'),'utf8'),ctx);
}
const T=ctx.THREE,noop=()=>{};
function build(calm=false){
  const scene=new T.Scene();
  const airport=ctx.airportEvents({T,scene,contacts:{track:noop},box:noop,orb:noop,round:noop,
    sign:()=>new T.Object3D(),rise:2.7,teal:0x006d79,steel:0x536877,navy:0x142c44,gold:0xffb62b,cream:0xf7f1df},calm);
  const paint=(story,time,stage=2)=>airport({time,stage,story,alarm:story.alarm||0,escort:story.escort,
    p:{x:-9.55,z:7.23},gate:false,opening:0,boarding:0,interlude:0,low:calm,foes:[]});
  return {airport,paint,scene};
}
const copy=o=>JSON.parse(JSON.stringify(o));
function run(airport,story,guard){
  let elapsed=0,stages=new Set();
  for(let n=0;n<1300&&airport.safe(story)<6;n++){
    const before=story.escort;
    if(guard)guard.x=3-elapsed;
    airport.evacuate(story,.02,true,guard?[guard]:[]);
    assert.ok(story.escort>=before&&story.escort<=16);
    for(const [i,m] of story.evacGroup.entries()){
      assert.ok(m.x>=-15.58&&m.z>=5.63&&m.z<8.3);
      assert.ok(Math.hypot(m.x+3,m.z-7)>.86,'upright pot');
      assert.ok(Math.abs(m.x+3)>.68||Math.abs(m.z-7.37)>.68,'fallen pot');
      if(i>=2)assert.ok(m.x-story.evacGroup[i-2].x>=.599,'lane spacing');
    }
    stages.add(airport.safe(story));
    elapsed+=.02;
  }
  assert.equal(airport.safe(story),6);
  assert.equal(story.escort,16);
  assert.ok(stages.size>=4);
  return elapsed;
}
test('the last arrival, not time or a render, completes the evacuation',()=>{
  const {airport,paint}=build(),story={escort:0};
  for(let n=0;n<900;n++)airport.evacuate(story,.02,false,[]);
  assert.equal(story.escort,0);assert.equal(airport.safe(story),0);
  const saved=JSON.stringify(story);
  paint(story,55);paint(story,60);
  assert.equal(JSON.stringify(story),saved);
  const regular=run(airport,story);
  const guard={hp:2,z:7,mesh:{visible:true}},s={escort:0};
  const delayed=run(airport,s,guard);
  assert.ok(delayed>regular+.5&&delayed<23);
  s.evacGroup[5].z-=.2;
  assert.equal(airport.safe(s),5,'escort 16 cannot complete a missed final turn');
  airport.evacuate(s,.02,false,[]);
  assert.equal(airport.safe(s),5);
  for(let i=0;i<5;i++)airport.evacuate(s,.02,true,[]);
  assert.equal(airport.safe(s),6);
});
test('the last pair waits during a scare and resumes exactly from a serialized checkpoint',()=>{
  const {airport}=build(),s={escort:0};
  const guard={x:4.5,z:9,hp:2,mesh:{visible:true}};
  airport.evacuate(s,.02,true,[guard]);
  const pair=copy(s.evacGroup.slice(4));
  assert.ok(pair[1].startled);
  for(let i=0;i<6;i++)airport.evacuate(s,.02,true,[guard]);
  assert.deepEqual(copy(s.evacGroup.slice(4)).map(g=>g.x),pair.map(g=>g.x));
  const loaded=copy(s);
  for(let i=0;i<470;i++){
    airport.evacuate(s,.02,true,[guard]);airport.evacuate(loaded,.02,true,[guard]);
  }
  assert.deepEqual(copy(s),loaded);assert.ok(s.escort>5);
  for(const group of [undefined,[null],Array.from({length:6},()=>({x:4,z:7,rest:999}))]){
    const legacy={escort:7,evacGroup:group};airport.evacuate(legacy,.02,false,[]);
    assert.ok(Math.abs(legacy.escort-7)<1e-8);
    assert.equal(legacy.evacGroup.length,6);
    run(airport,legacy);
  }
});
test('optional rescues only reach the assembly point after clearing the desks',()=>{
  const s={helpedMia:3,helpedLeo:14};
  const at=(i,t)=>ctx.boardingTravellerAt(ctx.boardingTravellers[i],s,t);
  assert.equal(at(0,3).arrived,false);
  assert.ok(at(0,9).x<0&&!at(0,9).arrived);
  assert.ok(at(0,16).arrived&&!at(1,16).arrived);
  assert.ok(at(1,23).arrived&&at(1,23).z>8.96);
});

test('rescued travellers stay in the assembly bay and dropped bags remain behind',()=>{
  for(const calm of [false,true]){
    const {airport,paint,scene}=build(calm);
    const s={escort:0,helpedLeo:4,helpedMia:3};
    for(let frame=0;frame<160;frame++){
      paint(s,3+frame*.02);
      const leo=airport.crowd()[7];
      assert.ok(leo.x>=-2.25||leo.z<=8.31||leo.z>=10.09,'Leo clears the end of the counter');
    }
    paint(s,7);
    const props=scene.children.find(m=>m.isInstancedMesh&&m.instanceMatrix.count===200);
    const dropped=()=>{const m=new T.Matrix4();props.getMatrixAt(4,m);return m.elements;};
    const initial=dropped();
    run(airport,s);s.evacuated=true;paint(s,24,3);
    const people=airport.crowd();
    assert.equal(people.length,13);
    assert.ok(people.slice(0,8).every(m=>m.x< -13.8&&m.x> -15.58));
    assert.deepEqual(dropped(),initial);
    for(const m of scene.children.filter(m=>m.isInstancedMesh)){
      assert.ok(m.count<=m.instanceMatrix.count);
      assert.ok(m.instanceMatrix.array.every(Number.isFinite));
    }
  }
});
test('during a playable alarm Ted looks uphill, guides Mia and returns to the switch without a jump',()=>{
  const route=turn=>{
    const s={alarm:3,liveAlarm:true,chase:true},p={x:7,z:5.7,hp:100};
    const ted=ctx.boardingTed({walkable:()=>true,floorAt:()=>0,foes:[],sight:()=>true,
      obstacles:()=>({people:[],hard:[]}),stepSound:noop,assist:noop});
    ted.reset(5.46,6.12);
    const poses=[];
    for(let i=0;i<180;i++){
      const {x,z}=ted.a;p.yaw=turn?i*.7:0;
      ted.tick(1/60,3+i/60,2,s,p);
      const a=ted.a;
      assert.ok(Math.hypot(a.x-x,a.z-z)<.1);
      poses.push([a.x,a.z,a.guide,a.look]);
      if(i===23){assert.equal(a.task,'ALERT');assert.ok(a.attention[1]<0&&a.look<-.14);}
    }
    assert.ok(poses.some(v=>v[2]>.75));assert.equal(ted.a.task,'SWITCH');
    return poses;
  };
  assert.deepEqual(route(false),route(true));
});

test('dialogue turns Ted towards nearby Martin without changing navigation or overriding the alarm',()=>{
  const scene=new T.Scene(),load=T.TextureLoader.prototype.load;
  T.TextureLoader.prototype.load=()=>new T.Texture();
  let general;
  try{
    general=ctx.createGeneralTed({T,scene,shadow:()=>new T.Object3D(),calm:false,
      paper:()=>({canvas:{},fillRect:noop,fillText:noop})});
  }finally{T.TextureLoader.prototype.load=load;}
  const a={x:1,y:0,z:2,yaw:0,walk:0,head:0,state:'WAIT'},saved=copy(a);
  const p={x:3,z:4},body=scene.children[0].children[0],head=body.children[0];
  for(let i=0;i<80;i++)general.update(a,1+i*.02,{},true,{},p);
  assert.ok(body.rotation.y>.21&&head.rotation.y>.28);
  assert.deepEqual(a,saved);
  a.state='ALERT';a.head=-.55;
  for(let i=0;i<80;i++)general.update(a,2.6+i*.02,{},true,{},p);
  assert.ok(Math.abs(body.rotation.y)<.05&&head.rotation.y<-.4);
  general.hide();
  assert.equal(general.visible,false);
});
