'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const window={},ctx=vm.createContext({window,console,AbortController,URL,TextDecoder,TextEncoder});
for(const file of ['../assets/cast/three.min.js','contacts.js','fixtures.js','maneuvers.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file),'utf8'),ctx,{filename:file});
}
const T=window.THREE;
const ray=(x,y,z,dx=0,dy=0,dz=-1)=>new T.Ray(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz));
const box=(x,y,z,w,h,d)=>new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z);
test('a tilted pot keeps its dent and moves both the circular hit area and the walking limit',()=>{
  const contacts=window.boardingContacts(T),scene=new T.Scene(),fixtures=window.boardingFixtures(T,scene,contacts);
  const block={x:0,z:0,radius:.42},story={};
  const pot=fixtures.begin('pot',0,0,0,'wood',block);
  const bind=box(0,.34,0,.77,.68,.77);
  const part=fixtures.capture(bind,true,'cylinder');
  fixtures.end();
  const mesh=new T.InstancedMesh(new T.CylinderGeometry(.5,.5,1),new T.MeshBasicMaterial(),1);
  scene.add(mesh);mesh.setMatrixAt(0,bind);
  fixtures.bind(part,mesh,0,new T.Color(0x735533));
  contacts.track(mesh,[0],true);contacts.seal();
  const r=ray(0,.34,2),d=contacts.trace(r,4);
  assert.ok(Math.abs(d-1.615)<.001);
  assert.equal(fixtures.hit(r,d-.5,1,story),undefined);
  assert.equal(fixtures.hit(r,d,1,story),'wood');
  assert.equal(pot.marks.length,1);
  const m=new T.Matrix4(),dents=scene.children[0];
  dents.getMatrixAt(0,m);const initial=m.clone();
  fixtures.tick(1.21,false);assert.ok(pot.progress>0&&pot.progress<1);
  fixtures.tick(1.6,false);dents.getMatrixAt(0,m);
  assert.ok(!initial.equals(m)&&contacts.trace(r,4)<1.34);
  assert.ok(!contacts.overlaps(block,0,-.6,.29));
  const save=JSON.parse(JSON.stringify(story));
  fixtures.restore({});assert.equal(dents.count,0);
  assert.ok(contacts.overlaps(block,0,-.6,.29));
  assert.ok(Math.abs(contacts.trace(r,4)-d)<.001);
  fixtures.restore(save);assert.equal(pot.progress,1);
  assert.ok(contacts.trace(r,4)<1.34);
});
test('a missing or invalid damage state cannot leave a display broken',()=>{
  const contacts=window.boardingContacts(T),scene=new T.Scene(),fixtures=window.boardingFixtures(T,scene,contacts);
  const screen=fixtures.begin('screen',0,1,0,'screen');
  screen.mesh={visible:false};fixtures.capture(box(0,1,0,.72,.48,.07),true,'box');fixtures.end();
  const state={};
  assert.equal(fixtures.hit(ray(0,1,1),.965,0,state),'screen');assert.equal(screen.mesh.visible,true);
  fixtures.restore({damageState:{[screen.id]:'1'}});assert.equal(screen.mesh.visible,false);
  fixtures.restore(state);assert.equal(screen.mesh.visible,true);
  fixtures.restore({});assert.equal(screen.mesh.visible,false);
});
test('peek clips eye and shoulder, and releasing it clears all three input paths',()=>{
  const contacts=window.boardingContacts(T);
  contacts.add(box(.32,1.36,0,.08,.11,1));contacts.seal();
  const moves=window.boardingManeuvers(T,contacts,()=>true,()=>0,()=>false);
  const p={x:0,z:0,yaw:0};
  for(const control of ['key','pad','touch']){
    if(control!=='key')moves[control](1);
    moves.peek(p,control==='key'?1:0,.1,1.57,true,false);
    const eye=new T.Vector3(0,1.57,0);moves.shoulder(p,eye);
    assert.ok(eye.x>0&&eye.x<.20);
    moves.reset(p);moves.peek(p,0,.1,1.57,true,false);assert.equal(moves.amount,0);
  }
  moves.peek(p,-1,.1,1.57,true,false);assert.ok(moves.amount<-.39);
});
test('vault cannot cross a locked area, occupied landing or a newly blocked endpoint',()=>{
  const p={x:0,z:.85,yaw:0},bar={x:0,z:0,w:1,d:.25};
  let locked=true,person=false;
  const moves=window.boardingManeuvers(T,null,(x,z,step,except)=>
    (!locked||z>-.15)&&(except===bar||Math.abs(z)>.54),()=>0,()=>person);
  assert.equal(moves.attempt(p,[bar]),false);
  locked=false;person=true;assert.equal(moves.attempt(p,[bar]),false);
  person=false;assert.ok(moves.attempt(p,[bar]));
  moves.cross(p,.28);assert.ok(moves.height>.78&&p.z<.7);
  const pose=[p.z,moves.height];
  person=true;moves.cross(p,.02);
  assert.deepEqual([p.z,moves.height],pose);assert.ok(moves.crossing);
  person=false;moves.cross(p,.64);
  assert.ok(Math.abs(p.z+.8)<1e-8);assert.equal(moves.height,0);
});
