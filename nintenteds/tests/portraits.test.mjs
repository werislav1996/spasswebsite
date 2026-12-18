import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {portraits}=await import('../ted/portraits.js');
const {marks}=await import('../ted/landmarks.js');

test('Alle 33 Einzelmotive haben eine Kamera und ihre eigenen Messpunkte',()=>{
  const ids=Array.from({length:34},(_,i)=>i+1).filter(id=>id!==14);
  assert.deepEqual(portraits.map(v=>v.id),ids);
  assert.deepEqual(Object.keys(marks).map(Number),ids);
  const count={front:0,hind:0,tail:0,hidden:0};
  for(const {id,points,aspect,camera,face} of portraits){
    assert.strictEqual(points,marks[id]);
    assert.ok(aspect>0&&camera.every(Number.isFinite)&&camera[3]>0);
    assert.ok(Math.abs(face.lengthSq()-1)<1e-8);
    if(!points.chin)count.hidden++;
    for(const field of ['front','hind','tail']){
      count[field]+=points[field].length;
      if(field!=='tail')assert.ok(points[field].length<=2);
    }
  }
  assert.deepEqual(count,{front:46,hind:29,tail:58,hidden:4});
});

test('Bildstrahlen treffen die markierten Pfoten auch bei gedrehter Kamera',()=>{
  for(const {id,points,aspect,lens} of portraits){
    const camera=new THREE.PerspectiveCamera(32,aspect,.01,100);
    camera.position.copy(lens.eye);
    camera.quaternion.copy(lens.quaternion);
    camera.updateMatrixWorld(true);
    for(const mark of [points.head,points.hip,points.chest,...points.front,...points.hind,...points.tail]){
      const ray=lens.ray(mark);
      assert.ok(Math.abs(ray.length()-1)<1e-8);
      const p=lens.eye.clone().addScaledVector(ray,1.3).project(camera);
      assert.ok(Math.abs((p.x+1)*50-mark[0])<1e-6,id+' horizontal');
      assert.ok(Math.abs((1-p.y)*50-mark[1])<1e-6,id+' vertikal');
    }
  }
});

test('Kopf bleibt im Fotoausschnitt und die Kamerabasis rechtwinklig',()=>{
  for(const {id,head,lens,points,aspect} of portraits){
    const {up,right,axis,eye}=lens;
    const p=head.clone().sub(eye);
    const depth=-p.dot(axis);
    assert.ok(depth>.2&&Math.abs(up.dot(right))<1e-7);
    const height=2*depth*Math.tan(16*Math.PI/180);
    const u=.5+p.dot(right)/height/aspect,v=.5-p.dot(up)/height;
    assert.ok(u>0&&u<1&&v>0&&v<1,id);
    if(![11,23,33].includes(id)){
      assert.ok(Math.abs(u*100-points.head[0])<1e-6&&Math.abs(v*100-points.head[1])<1e-6,id);
    }
  }
});
