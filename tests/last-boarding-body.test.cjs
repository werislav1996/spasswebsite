'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const window={},ctx=vm.createContext({window,console,AbortController,URL,TextDecoder,TextEncoder});
for(const file of ['../assets/cast/three.min.js','contacts.js','gear.js','foundry.js','view.js','effects96.js','presence.js','mobility.js','maneuvers.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file),'utf8'),ctx,{filename:file});
}
const T=window.THREE,dt=1/60;
function setup(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,16/9,.055,180),contacts=window.boardingContacts(T);
  camera.position.set(0,1.57,0);scene.add(camera);
  const world={contacts,floorAt:()=>0};
  return {scene,camera,contacts,world};
}
function frame(weapon=0){
  return {weapon,dt,mods:window.boardingKit.defaults(weapon),feel:{x:0,y:0,weight:1,roll:0,shock:0}};
}
test('a close wall changes the hip position, leaving the sight, training and reduced motion clear',()=>{
  const {camera,scene,world,contacts}=setup();
  const panel=new T.Mesh(new T.BoxGeometry(3,3,.08));
  panel.position.set(0,1.5,-.47);scene.add(panel);
  contacts.track(panel);contacts.seal();panel.visible=false;
  const view=window.createTerminalView(T,scene,camera,false,world),args=frame();
  function pose(extra={}){
    contacts.beginFrame();
    for(let i=0;i<45;i++)view.update({...args,...extra});
    const tip=new T.Vector3();assert.ok(view.muzzle(tip));return camera.worldToLocal(tip);
  }
  const normal=pose();panel.visible=true;
  const close=pose();assert.ok(close.z>normal.z+.35);assert.ok(close.x<normal.x-.35);
  const ads=pose({aim:1});panel.visible=false;
  assert.ok(ads.distanceTo(pose({aim:1}))<.0001);
  panel.visible=true;
  assert.ok(pose({training:true}).distanceTo(normal)<.001);
  assert.ok(pose({calm:true}).distanceTo(normal)<.001);
});
test('a spent case reflects off the real wall, settles on the floor and expires',()=>{
  const {scene,camera,world,contacts}=setup();
  contacts.add(new T.Matrix4().makeScale(.05,3,3).setPosition(.47,1.5,-.6));contacts.seal();
  const spent=window.boardingSpent(T,scene,camera,world),gun=new T.Group();
  camera.add(gun);gun.position.z=-.6;
  spent.eject({panel:.063},gun,2);
  const brass=scene.getObjectByName('Patronenhülsen'),matrix=new T.Matrix4();
  let peak=0,bounced=false;
  for(let i=0;i<138;i++){
    spent.tick(dt,2,false);
    assert.equal(brass.count,1);brass.getMatrixAt(0,matrix);
    const x=matrix.elements[12];peak=Math.max(x,peak);
    if(peak>.36&&x<peak-.04)bounced=true;
    assert.ok(x<.446&&matrix.elements[13]>.006);
  }
  assert.ok(bounced);assert.ok(matrix.elements[13]<.015);
  for(let i=0;i<130;i++)spent.tick(dt,2,false);
  assert.equal(brass.count,0);
});
test('empty detachable packs drop only once, partial reloads and tubes keep their ammunition',()=>{
  const {scene,camera,world,contacts}=setup();contacts.seal();
  const view=window.createTerminalView(T,scene,camera,false,world),dropped=[];
  scene.traverse(m=>{if(m.name==='Leeres Magazin')dropped.push(m);});
  assert.equal(dropped.length,3);
  for(const [id,empty,expected] of [[0,true,1],[0,false,0],[9,true,0],[26,true,0],[10,true,1],[6,true,1]]){
    view.reset();const args=frame(id);
    for(let i=0;i<91;i++)view.update({...args,reload:i/90,empty});
    assert.equal(dropped.filter(m=>m.visible).length,expected);
    view.lower(dt,2,false);assert.equal(dropped.filter(m=>m.visible).length,expected);
    view.clearFX();assert.ok(dropped.every(m=>!m.visible));
  }
});
test('manual cases survive world detail changes and respect an explicit opt-out',()=>{
  const {scene,camera,world,contacts}=setup();contacts.seal();
  const view=window.createTerminalView(T,scene,camera,false,world),args=frame(9);
  const brass=scene.getObjectByName('Patronenhülsen');
  view.update(args);view.shot();view.update({...args,kick:1});assert.equal(brass.count,0);
  view.update({...args,kick:.49});assert.equal(brass.count,1);
  view.update({...args,kick:.2});assert.equal(brass.count,1);
  view.update({...args,quality:0});assert.equal(brass.count,1);
  view.update({...args,quality:0,fx:{level:2,cases:false}});assert.equal(brass.count,0);
  view.shot();view.update({...args,quality:0,kick:.45,calm:true});assert.equal(brass.count,1);
  view.update({...args,fx:{level:0}});assert.equal(brass.count,0);
});
test('both shoes meet a sloping floor and the body disappears in a cinematic',()=>{
  const scene=new T.Scene(),floor=(z,x)=>1-.3*z;
  const legs=window.boardingLegs(T,scene,floor),p={x:0,z:0,yaw:0,pitch:-1.42,moving:0,stride:0};
  const boots=scene.getObjectByName('Martin · Gurt und Stiefel');
  for(const crouching of [0,1]){
    legs(p,{top:2.57-.47*crouching,crouching},true,false);assert.ok(boots.visible);
    const m=new T.Matrix4();let soles=0;
    for(let i=0;i<boots.count;i++){
      boots.getMatrixAt(i,m);const e=m.elements;
      if(Math.abs(e[5]-.038)<1e-5){soles++;assert.ok(Math.abs(e[13]-.019-floor(e[14],e[12]))<.032);}
    }
    assert.equal(soles,2);
  }
  legs(p,{},false,false);assert.equal(boots.visible,false);
});
test('injury and stairs affect posture, without aim drift or movement in reduced mode',()=>{
  const feel=window.boardingPresence(),p={x:.9,z:2,yaw:0,pitch:0,hp:100,stride:.59,moving:1,vx:0,vz:-2.5};
  feel.tick(dt,p,0,1,0,0);assert.ok(feel.v.step>0);assert.equal(feel.v.brace,0);
  p.hp=76;feel.tick(dt,p,0,1,0,0);assert.ok(feel.v.brace>.2);
  for(const args of [[0,0],[1,1]]){
    feel.tick(dt,p,0,...args,0);assert.equal(feel.v.brace,0);assert.equal(feel.v.step,0);
  }
  feel.reset();feel.tick(dt,p,0,1,0,0);assert.equal(feel.v.brace,0);
});
