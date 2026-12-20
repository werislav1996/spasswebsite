import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {createHead}=await import('../ted/face.js');
const make=()=>createHead(new THREE.Group(),new THREE.MeshStandardMaterial({vertexColors:true}));
const defaults={t:.5,dt:1/60,ears:0,sleep:0,pupil:.4,light:.8,open:.9,earTurn:0,
  foldEar:[0,0],meow:0,lick:0,gaze:new THREE.Vector2(),sniff:0};

test('Die Schnurrhaare schwenken an der Wurzel, ohne sich von der Wange zu lösen',()=>{
  const ted=make(),v=new THREE.Vector3(),w=v.clone();
  for(const name of ['Schnurrhaare links','Schnurrhaare rechts']){
    const fan=ted.head.getObjectByName(name),g=fan.geometry;
    for(const target of g.morphAttributes.position){
      for(let i=0;i<g.attributes.position.count;i+=60){
        v.fromBufferAttribute(g.attributes.position,i);
        assert.ok(v.distanceTo(w.fromBufferAttribute(target,i))<1e-6);
        v.fromBufferAttribute(g.attributes.position,i+56);
        assert.ok(v.distanceTo(w.fromBufferAttribute(target,i+56))>.024);
      }
    }
  }
});

test('Streicheln und Waschen verengen zuerst das Auge der berührten Wange',()=>{
  const ted=make();
  const eyes=ted.head.children.filter(o=>o.material?.uniforms?.openEye).map(o=>o.material.uniforms.openEye);
  assert.equal(eyes.length,2);
  ted.update({...defaults,stroke:1,strokeSide:-1});assert.ok(eyes[0].value<eyes[1].value);
  ted.update({...defaults,stroke:1,strokeSide:1});assert.ok(eyes[1].value<eyes[0].value);
  ted.update({...defaults,wipe:1,wetPaw:1});assert.equal(eyes[0].value,0);
  ted.update(defaults);assert.equal(eyes[0].value,eyes[1].value);
});

test('Kinn und Fell folgen derselben Öffnung, auch nach einer kurzen Lautäusserung',()=>{
  const ted=make(),head=ted.head.children.find(m=>m.userData.zone==='head');
  assert.equal(ted.fuzz.morphTargetInfluences,head.morphTargetInfluences);
  ted.update({...defaults,meow:1});
  assert.ok(head.morphTargetInfluences[0]>0&&head.morphTargetInfluences[0]<.6);
  const peak=head.morphTargetInfluences[0];
  ted.update(defaults);assert.ok(head.morphTargetInfluences[0]<peak);
  for(let i=0;i<60;i++)ted.update(defaults);
  assert.ok(head.morphTargetInfluences[0]<1e-6);
  const hairs=ted.fuzz.geometry;
  assert.equal(hairs.attributes.position.count,hairs.morphAttributes.position[0].count);
  assert.ok(hairs.morphAttributes.position[0].array.every(Number.isFinite));
});

test('Kopfproportionen und unterschiedlich hohe Ohrspitzen nach CATGPT 05 und 15',()=>{
  const ted=make(),{head}=ted;
  ted.update(defaults);
  head.updateMatrixWorld(true);
  // Frontale Modellansicht ohne perspektivische Verkürzung. Die Messung
  // umfasst den Träger der Iris, die Lider verdecken davon einen Teil.
  const bounds=o=>new THREE.Box3().setFromObject(o,true);
  const width=box=>box.max.x-box.min.x;
  const skull=bounds(head.children.find(o=>o.userData.zone==='head'));
  const span=width(skull);
  const eyes=head.children.filter(o=>o.material?.uniforms?.openEye).map(bounds);
  const wings=head.children.flatMap(o=>o.children).find(o=>o.userData.zone==='head');
  const ears=head.children.flatMap(o=>o.children).filter(o=>o.userData.zone==='ear').map(bounds);
  assert.equal(eyes.length,2);
  assert.equal(ears.length,2);
  const centre=box=>(box.min.x+box.max.x)/2;
  const distance=(centre(eyes[1])-centre(eyes[0]))/span;
  assert.ok(distance>.35 && distance<.40);
  for(const eye of eyes)assert.ok(width(eye)/span>.14 && width(eye)/span<.17);
  assert.ok(Math.abs(width(bounds(wings))/span-40/305)<.012);
  for(const ear of ears){
    const tip=(ear.max.y-skull.max.y)/span;
    assert.ok(tip>.04 && tip<.12);
    assert.ok(ear.min.y<skull.max.y && ear.intersectsBox(skull));
  }
  assert.ok(Math.abs(ears[0].max.y-ears[1].max.y)>.002);
});
