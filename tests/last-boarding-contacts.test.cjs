'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const window={},ctx=vm.createContext({window,console,AbortController,URL,TextDecoder,TextEncoder});
for(const file of ['../assets/cast/three.min.js','contacts.js','gear.js','foundry.js','view.js','effects96.js','cast.js','field-events.js','airport-ai.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file),'utf8'),ctx,{filename:file});
}
const T=window.THREE,field=window.boardingField;
const ray=(x,y,z)=>new T.Ray(new T.Vector3(x,y,z),new T.Vector3(0,0,-1));
const close=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' != '+b);
function at(x,y,z,w,h,d,angle=0){
  return new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,angle,0)),new T.Vector3(w,h,d));
}
test('round pots and columns have no square corners or vertical wall above the rim',()=>{
  const c=window.boardingContacts(T);
  const pot={x:0,z:0,radius:.42};
  assert.ok(c.overlaps(pot,.70,0,.29));
  assert.ok(!c.overlaps(pot,.52,.52,.29));
  assert.ok(!c.overlaps({x:0,z:0,w:.5,d:1},.75,1.25,.29));
  c.add(at(0,.34,0,.77,.68,.77),'cylinder');
  c.add(at(0,.69,0,.84,.095,.84),'cylinder');c.seal();
  close(c.trace(ray(0,.34,2),5),1.615);
  close(c.trace(ray(.39,.69,2),5),2-Math.sqrt(.42**2-.39**2));
  assert.equal(c.trace(ray(.39,.35,2),5),5);
  assert.equal(c.trace(ray(0,1.1,2),5),5);
  close(c.trace(new T.Ray(new T.Vector3(0,2,0),new T.Vector3(0,-1,0)),5),2-.7375);
  assert.equal(c.trace(ray(0,.34,2),.2),.2);
});
test('separate shelf boards, sloping cases and moving doors leave real gaps',()=>{
  const c=window.boardingContacts(T),scene=new T.Scene();
  c.add(at(0,.4,0,2,.08,.8));c.add(at(0,1.2,0,2,.08,.8));
  c.add(at(0,.82,-2,2,1,.25,Math.PI/4));c.seal();
  const door=new T.Mesh(new T.BoxGeometry(2,3,.2));door.position.set(0,1.5,1);scene.add(door);
  c.track(door);
  close(c.trace(ray(0,.82,2),10),.9);
  door.position.x=3;c.beginFrame();
  close(c.trace(ray(0,.82,2),10),4-.125*Math.SQRT2);
  close(c.trace(ray(0,.4,2),10),1.6);
  assert.equal(c.trace(ray(0,1.72,2),10),10);
  door.position.x=0;door.visible=false;c.beginFrame();
  assert.equal(c.trace(ray(0,1.72,2),10),10);
});
test('the posed head, armour, hands and separated legs replace the full actor rectangle',()=>{
  const c=window.boardingContacts(T),scene=new T.Scene();
  const actor=window.createTerminalCast(T,scene,{naturalWidth:1},c);
  for(const role of ['security','heavy','ground','crew','captain','vip','elite']){
    const mesh=actor(role,5);mesh.position.y=1.02;mesh.visible=true;
    const hit=(x,y,range=10)=>mesh.userData.hitAt(ray(x,y,4),range);
    assert.equal(hit(0,1.34).head,false,role);
    assert.equal(hit(.53,1.78),null,role);
    assert.equal(hit(0,.21),null,role);
    assert.equal(hit(0,1.34,2.2),null,role);
    const bones=mesh.children.find(child=>child.isSkinnedMesh).skeleton.bones;
    for(const facing of [0,.74,Math.PI]){
      mesh.rotation.y=facing;
      mesh.pose({time:1.5+facing,move:1,alert:true,hit:.45,shot:.3,health:.55});
      const head=mesh.userData.headPoint(new T.Vector3());
      assert.equal(hit(head.x,head.y).head,true,role);
      const knee=bones[4].getWorldPosition(new T.Vector3());
      assert.equal(hit(knee.x,knee.y).head,false,role);
      const glove=new T.Vector3(-.165,.228,.314).sub(new T.Vector3(-.333,.157,.068));
      if(role!=='heavy'&&facing===0){
        glove.applyMatrix4(bones[6].matrixWorld);
        assert.equal(hit(glove.x,glove.y).head,false,role);
      }
    }
  }
});
test('all 29 first-person models emit on the bore at any focus and at the fitted silencer',()=>{
  const camera=new T.PerspectiveCamera(68,1.6,.055,180),scene=new T.Scene();
  const view=window.createTerminalView(T,scene,camera);
  const feel={x:0,y:0,weight:1,roll:0,shock:0};
  const flash=scene.getObjectByName('Lichtschein'),smoke=scene.getObjectByName('Rauch');
  const sparks=scene.getObjectByName('Dämpferfunken');
  const pose=new T.Matrix4();
  for(const {id} of window.boardingGear){
    let standard;
    for(const silenced of [false,true]){
      const mods={...window.boardingKit.defaults(id),silenced};
      const prop=window.createGearProp(T,id,mods);
      const shell=prop.children[0],barrel=(silenced?prop.children[2]:shell).geometry;
      barrel.computeBoundingBox();
      for(const aim of [0,.53,1]){
        view.update({weapon:id,mods,feel,aim});
        view.clearFX();view.shot();view.update({weapon:id,mods,feel,aim});
        assert.equal(flash.visible,!silenced);
        assert.equal(sparks.visible,silenced);
        if(silenced)close(sparks.position.distanceTo(flash.position),0);
        close(flash.position.x,0);close(flash.position.y,-.15);
        close(flash.position.z,barrel.boundingBox.min.z);
        if(!silenced)standard=flash.position.z;
        else assert.ok(flash.position.z<standard-.16);
        smoke.getMatrixAt(0,pose);
        const p=new T.Vector3().setFromMatrixPosition(pose);
        close(p.distanceTo(flash.position),0);
        assert.equal(flash.material.depthTest,true);
      }
    }
  }
});
test('reinforcements descend in lanes, wait above the shutter and resume mid-route after save',()=>{
  const p={x:0,z:10},story={chase:true},dt=.02;
  const make=()=>({stage:2,start:-7,originZ:6,range:1.6,role:'security',hp:2,mesh:{visible:true,rotation:{y:0}},wait:1.4});
  let f=make();
  const aiFor=f=>{
    f.approach=field.approach(f);
    return window.createAirportAI({foes:[f],walkable:(x,z)=>z>=4.31,sight:()=>true});
  };
  let ai=aiFor(f);
  [f.x,f.z]=f.approach[0];f.entry=1;f.arrived=1;f.encountered=true;
  for(let i=1;i<=365;i++){
    const x=f.x,z=f.z;
    ai.update(dt,1+i*dt,1,p,story);
    assert.ok(Math.hypot(f.x-x,f.z-z)<.057);
    assert.ok(f.z<=3.671&&!f.lineClear);
    if(f.z>-5.32)assert.ok(f.x<-.31&&f.x>-1.86);
    if(i===119){
      const saved=JSON.parse(JSON.stringify(ai.snapshot())),original=f;
      f=make();ai=aiFor(f);ai.restore(saved);
      assert.equal(f.entry,original.entry);close(f.z,original.z);close(f.x,original.x);
    }
  }
  close(f.z,3.67);story.bypass=8.3;
  for(let i=1;i<=22;i++)ai.update(dt,8.3+i*dt,1,p,story);
  close(f.z,3.67);
  for(let i=23;i<=102;i++)ai.update(dt,8.3+i*dt,1,p,story);
  assert.equal(f.entry,0);assert.ok(f.z>5&&f.lineClear);
  ai.reset();assert.equal(f.entry,0);
  assert.equal(field.approach({...make(),cue:'runner'}),null);
  assert.ok(field.approach({stage:4,event:'gate',role:'elite'})[0][0]<-16);
});
