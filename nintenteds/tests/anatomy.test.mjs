import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {stridePose,plant}=await import('../ted/gait.js');
const {leg}=await import('../ted/limb.js');
const {spine}=await import('../ted/body.js');
const {V}=await import('../ted/fur.js');

test('Gehen und Rennen halten jede belastete Pfote bei 15 bis 120 Hz im Raum fest',()=>{
  for(const hz of [15,30,60,120])for(const run of [0,1])for(const s of [-1,1])for(const front of [true,false]){
    const l={s,front},root=new THREE.Group(),stride=.49+.17*run,speed=run?2.27:.95;
    let last,contacts=0,compared=0;
    const yaw=.683;
    root.rotation.y=yaw;
    for(let i=0;i<hz*5;i++){
      const distance=speed*i/hz;
      root.position.set(.72+Math.sin(yaw)*distance,0,-.38+Math.cos(yaw)*distance);
      const step=stridePose(l,distance*2*Math.PI/stride,stride,1,run);
      const foot=V(.061*s,.0385+.061*step.lift,(front?.184:-.218)+step.z);
      const fresh=plant(l,foot,step,root,true);
      assert.equal(fresh,step.down&&(!last||last.cycle!==step.cycle));
      if(!step.down){assert.equal(l.contact,null);last=null;continue;}
      const point=root.localToWorld(foot.clone());
      assert.ok(Math.abs(point.y-.0385)<1e-7);
      if(!fresh){assert.ok(point.distanceTo(last.point)<1e-6);compared++;}
      else contacts++;
      last={point,cycle:step.cycle};
    }
    assert.ok(contacts>=9&&compared>10);
  }
});

test('Bei einer Versetzung, einem Sprung oder einer scharfen Wendung löst Ted den Bodenkontakt',()=>{
  const root=new THREE.Group(),l={},foot=V(.056,.0385,.184),step={down:true,cycle:2};
  assert.ok(plant(l,foot,step,root,true));
  assert.ok(!plant(l,foot,step,root,true));
  root.rotation.y=Math.PI/2;
  assert.ok(plant(l,foot,step,root,true));
  root.position.x+=2;
  assert.ok(plant(l,foot,step,root,true));
  root.position.y=.46;
  assert.ok(plant(l,foot,step,root,true));
  assert.ok(!plant(l,foot,step,root,false));
  assert.equal(l.contact,null);
});

test('Die Pfote gehört zum selben Netz wie der Lauf und ihre Sohle trifft den Boden',()=>{
  for(const s of [-1,1])for(const front of [true,false]){
    const l=leg(new THREE.Group(),s,front,new THREE.MeshBasicMaterial());
    assert.equal(l.skin.userData.paw,l.paw);
    assert.equal(l.paw.children.length,0);
    for(const [topY,z,footZ,fold] of [[.36,.18,.185,0],[.375,.04,.184,1],[.176,.19,.364,1],[.177,-.15,-.079,1]]){
      const foot=V(s*.079,.0385,footZ);
      l.set(V(.07*s,topY,z),foot,0,fold);
      const {position:p,normal:n}=l.skin.geometry.attributes;
      assert.ok(p.array.every(Number.isFinite)&&n.array.every(Number.isFinite));
      let floor=Infinity;
      for(let j=0;j<p.count;j++)floor=Math.min(floor,p.getY(j));
      assert.ok(floor>=0&&floor<.002,'Sohlenhöhe '+floor);
      for(let j=0;j<p.count;j+=37){
        assert.ok(V().fromBufferAttribute(p,j).distanceTo(V().fromBufferAttribute(p,j+36))<1e-6);
      }
    }
  }
});

test('Die Haarwurzeln folgen normalisierten Wirbelgewichten auch im Schlaf',()=>{
  const rig=spine(new THREE.Group(),new THREE.MeshBasicMaterial());
  const {skinIndex:i,skinWeight:w}=rig.fuzz.geometry.attributes;
  assert.equal(rig.fuzz.skeleton,rig.body.skeleton);
  for(let j=0;j<w.count;j++){
    assert.ok(Math.abs(w.getX(j)+w.getY(j)+w.getZ(j)+w.getW(j)-1)<1e-6);
    assert.ok(i.getX(j)<9&&i.getY(j)<9&&i.getZ(j)<9);
    if(j%3!==0)assert.equal(w.getY(j),w.getY(j-1));
  }
  rig.pose({lie:1,sit:0,breath:.71,step:0,walk:0,lower:0,arch:0,rear:0,wag:.03,stretch:0});
  rig.body.parent.updateMatrixWorld(true);
  for(let j=0;j<w.count;j+=297){
    const p=rig.fuzz.getVertexPosition(j,V());
    assert.ok(Number.isFinite(p.lengthSq())&&p.length()<.8);
  }
});
