'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const window={},elements={};
const document={getElementById:()=>({
  querySelector(key){return elements[key]??={setAttribute(){}};},setAttribute(){}
})};
const ctx=vm.createContext({window,document,console,AbortController,URL,TextDecoder,TextEncoder});
for(const file of ['../assets/cast/three.min.js','outlines.js','gear.js','foundry.js','view.js','effects96.js','pickups.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file),'utf8'),ctx,{filename:file});
}
const T=window.THREE,kit=window.boardingKit;
test('each run assigns repeatable variants with the intended distribution',()=>{
  const counts={iron:0,dot:0,acog:0};
  let special=0,common=0;
  for(let i=0;i<12000;i++){
    const a=kit.find(222,i,'crew');
    assert.ok(kit.same(a,kit.find(222,i,'crew')));
    counts[a.optic]++;common+=Number(a.laser);special+=Number(kit.find(222,i,'elite').laser);
  }
  for(const [optic,fraction] of Object.entries({iron:.35,dot:.4,acog:.25}))
    assert.ok(Math.abs(counts[optic]/12000-fraction)<.02);
  assert.ok(special>common*1.6);
});
test('swaps preserve variants and partial counts, ignoring only exact duplicates',()=>{
  const scene=new T.Scene(),gear=window.boardingGear,ids=[4,1],specs=[kit.spec(4),kit.spec(1)];
  const selected=[];
  let clock=3;
  const drops=window.makeBoardingDrops({T,scene,calm:true,gear,floorAt:()=>0,canReach:()=>true,
    choose(id,mods,ammo){
      selected.push([id,mods,ammo]);
      const result={old:ids[0],mods:specs[0].mods,ammo:9,clock};
      ids[0]=id;specs[0]=kit.spec(id,mods);return result;
    }});
  const update=()=>drops.update(clock,{x:0,z:0},true,ids,specs);
  drops.put(4,0,0,0,specs[0].mods);update();drops.take();
  assert.equal(selected.length,0);
  const mods=kit.normalize(4,{optic:'acog',skin:'sand',extended:true,laser:true});
  drops.put(4,0,0,0,mods);update();
  assert.match(elements['.variant'].textContent,/ACOG · Laser · XL · Sand/);
  drops.take();assert.ok(kit.same(selected[0][1],mods));
  clock+=1;update();drops.take();
  assert.equal(selected[1][2],9);
  for(let i=0;i<42;i++)drops.put(i%window.boardingGear.length,0,0,clock,kit.find(3,i,'crew'));
  assert.equal(scene.children.length,10);
  drops.reset();assert.ok(!scene.children.some(c=>c.visible));
});
test('all 29 feeds exchange a pack or retain the tube, and return to rest',()=>{
  for(let id=0;id<window.boardingGear.length;id++){
    const obj=window.createGearProp(T,id,kit.defaults(id));
    const a=obj.getObjectByName('Magazin A'),b=obj.getObjectByName('Magazin B');
    const rest=a.position.clone();
    if([9,26,27].includes(id)){
      const shell=obj.getObjectByName('Ladepatrone');
      assert.ok(!b&&shell&&!shell.visible);
      obj.userData.animate({reload:.42});
      assert.ok(shell.visible&&a.visible&&a.position.equals(rest));
      obj.userData.animate();
      assert.ok(!shell.visible&&a.visible&&a.position.equals(rest));
      continue;
    }
    assert.equal(a.geometry,b.geometry);
    obj.userData.animate({reload:.335});
    assert.ok(a.visible&&!b.visible&&rest.distanceTo(a.position)>.14);
    obj.userData.animate({reload:.539,empty:true});
    assert.ok(b.visible&&!a.visible&&rest.distanceTo(b.position)>.14);
    obj.userData.animate({reload:.711});
    assert.ok(b.position.distanceTo(rest)<.02);
    obj.userData.animate();
    assert.ok(!b.visible&&a.visible&&a.position.equals(rest));
  }
});
test('light and smoke pools respect suppression, motion preference and graphics tier',()=>{
  const group=new T.Group(),fx=window.boardingPlume(T,group);
  const cloud=group.getObjectByName('Rauch'),flash=group.getObjectByName('Lichtschein');
  function frame(quiet=false,tier=2,skip=false){
    return fx.update(.016,{kind:'ar',muzzle:new T.Vector3(0,-.15,quiet?-1.154:-.903)},{silenced:quiet},1,1,tier,skip);
  }
  fx.shot();assert.ok(frame()>0&&flash.visible&&cloud.visible);
  fx.shot();assert.equal(frame(true),0);assert.ok(!flash.visible&&cloud.count===2);
  for(let i=0;i<30;i++){fx.shot();frame();}
  assert.equal(cloud.count,8);
  frame(false,0);assert.equal(cloud.count,2);
  fx.shot();frame(false,2,true);assert.ok(!flash.visible&&!cloud.visible);
  fx.shot();for(let i=0;i<65;i++)frame();
  assert.ok(!flash.visible&&!cloud.visible);
});
test('scuffs stay on static scenery, expire and clear with a checkpoint',()=>{
  const scene=new T.Scene(),fx=window.boardingResidue(T,scene,false);
  const ray=new T.Ray(new T.Vector3(0,1.6,11),new T.Vector3(0,-1,0));
  assert.equal(fx.mark(ray,1.6,2),'tile');
  ray.direction.set(0,0,1);
  assert.equal(fx.mark(ray,8.6,2),'metal');
  assert.equal(fx.mark(ray,1,2),undefined);
  fx.smoke(ray.origin,1);fx.tick(.1,2);
  assert.equal(scene.children[0].count,2);assert.equal(scene.children[1].count,1);
  fx.tick(7,2);fx.tick(.1,2);assert.ok(scene.children.every(c=>!c.visible));
  fx.mark(ray,8.6,2);fx.reset();fx.tick(.1,2);
  assert.ok(scene.children.every(c=>!c.visible));
});
