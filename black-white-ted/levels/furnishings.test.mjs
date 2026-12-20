import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../combat/game.js';

globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {makeInk}=await import('../shaders/ink.js');
const {furnishings}=await import('./furnishings.js');
const {press}=await import('./press.js');
const T=globalThis.THREE;

// Nur der Zeichenkontext für die Druckschilder ist ersetzt. Die Geometrie,
// Matrizen, Skelette, Simulation und Entsorgung sind dieselben wie im Spiel.
function setup(level){
  const original=globalThis.document;
  const s=new T.Scene();
  try{
    globalThis.document={createElement:()=>({getContext:()=>({
      save(){},translate(){},fillRect(){},fillText(){},restore(){}
    })})};
    const stage=press(s,makeInk());
    furnishings(stage,level);
    return stage;
  }finally{
    if(original===undefined)delete globalThis.document;
    else globalThis.document=original;
  }
}
const meshes=stage=>stage.root.children.filter(o=>o.isSkinnedMesh);
const parts=stage=>stage.root.children.filter(o=>o.name.startsWith('Raum · '));
function frame(stage,g){
  stage.update(g,1/60);
  stage.scene.updateMatrixWorld(true);
  for(const mesh of meshes(stage))mesh.skeleton.update();
}
function stateOf(mesh,id=0){
  const a=mesh.geometry.attributes.furnishing;
  return [a.getX(id),a.getY(id)];
}

for(let level=0;level<8;level++){
  test('Raumeinrichtung und bewegliche Wurfziele · Bezirk '+(level+1),()=>{
    const g=new Game({mode:'story',level}),stage=setup(level);
    frame(stage,g);
    const rows=[...g.roomProps,...g.roomMounts].filter(p=>p.model!=='railcar');
    assert.deepEqual(parts(stage).map(o=>o.name),rows.map(p=>'Raum · '+p.name));
    const all=meshes(stage);
    assert.equal(all.length,6);
    const point=new T.Vector3();
    for(const m of all){
      const geo=m.geometry;
      assert.ok(m.boundingSphere.radius>0&&m.skeleton.bones.length>=10);
      for(const attribute of Object.values(geo.attributes))assert.ok(attribute.array.every(Number.isFinite));
      assert.ok(geo.index.array.every(v=>v<geo.attributes.position.count));
      for(let i=0;i<geo.attributes.position.count;i+=191){
        m.getVertexPosition(i,point);
        assert.ok(point.toArray().every(Number.isFinite));
        assert.ok(m.boundingSphere.containsPoint(point));
      }
    }
    const before=all.map(m=>m.skeleton.boneMatrices.slice());
    for(const p of rows){p.motion=.72;p.flash=.28;p.cooldown=1.42;}
    frame(stage,g);
    all.forEach((mesh,i)=>{
      assert.ok(mesh.skeleton.boneMatrices.every(Number.isFinite));
      assert.notDeepEqual(mesh.skeleton.boneMatrices,before[i]);
      assert.ok(stateOf(mesh)[1]>.5);
    });
    for(const p of rows){p.motion=0;p.flash=0;p.spent=p.model==='glass';}
    frame(stage,g);
    for(const m of all){
      assert.ok(m.skeleton.boneMatrices.every(Number.isFinite));
      assert.ok(stateOf(m)[1]<.5);
    }
    stage.dispose();
    assert.equal(stage.scene.children.length,0);
    assert.equal(stage.owned.size,0);
    assert.equal(stage.scene.userData.showFurnishings,undefined);
  });
}

test('Die Presse reagiert ohne rote Trefferblende und ohne Rütteln bei reduzierten Effekten',()=>{
  const g=new Game({mode:'arena',level:1}),stage=setup(1);
  const press=g.roomMounts.find(o=>o.name==='Einzugspresse');
  g.roomProps=[];g.roomMounts=[press];
  Object.assign(press,{flash:.36,motion:.75,cooldown:4});
  frame(stage,g);
  const [mesh]=meshes(stage),[housing]=parts(stage);
  assert.ok(stateOf(mesh)[1]>.7);
  const tilt=housing.rotation.z;
  stage.settings={flashes:true,reduced:true};
  frame(stage,g);
  assert.ok(stateOf(mesh)[1]<.45);
  assert.ok(Math.abs(housing.rotation.z-tilt)>.005);
  assert.equal(press.motion,.75);
  stage.dispose();
});

test('Eine Scheibe verdeckt die Figur, die benachbarte bleibt sichtbar. Wurfziele haben Vorrang.',()=>{
  const g=new Game({level:0}),stage=setup(0);
  const glass=g.roomProps.find(p=>p.model==='glass');
  g.roomProps=[0,3].map(x=>({...glass,x,z:2,room:1,baseY:0,yaw:0}));g.roomMounts=[];
  Object.assign(g.player,{x:0,z:0,y:0});
  const camera={position:new T.Vector3(0,1.5,5)};
  frame(stage,g);
  const mesh=meshes(stage)[0],last=mesh.geometry.attributes.position.count-1;
  const present=stage.scene.userData.showFurnishings;
  present(g,camera);
  assert.ok(stateOf(mesh)[0]<.15);
  assert.equal(stateOf(mesh,last)[0],1);
  g.throwAim=g.roomProps[0];present(g,camera);
  assert.equal(stateOf(mesh)[0],1);
  g.enemies=[{trapTarget:g.throwAim}];g.throwAim=null;present(g,camera);
  assert.equal(stateOf(mesh)[0],1);
  g.enemies=[];
  camera.position.y=10;stage.update(g,.25);present(g,camera);
  assert.equal(stateOf(mesh)[0],1);
  camera.position.set(0,1.5,-4);present(g,camera);
  assert.equal(stateOf(mesh)[0],1);
  stage.dispose();
});

test('Mehrere Wechsel zwischen Story, freiem Training, Lektion und Aufgabe hinterlassen keine doppelten Modelle',()=>{
  const stage=setup(0);
  let previous=[],freed=0;
  const counts=new Map();
  for(let j=0;j<3;j++)for(const mode of ['story','challenge','sandbox','lesson']){
    const g=new Game({mode:mode==='lesson'?'sandbox':mode,lesson:mode==='lesson'?1:0,level:0});
    frame(stage,g);
    stage.scene.userData.showFurnishings(g,{position:new T.Vector3(0,4,4)});
    if(mode==='challenge'||mode==='lesson'){
      stage.root.traverseVisible(o=>assert.ok(!o.isMesh,'Übrig gebliebene Druckplatte oder Einrichtung'));
      continue;
    }
    assert.equal(meshes(stage).length,6);
    for(const res of previous)assert.ok(!stage.owned.has(res));
    if(counts.has(mode))assert.equal(stage.owned.size,counts.get(mode));
    counts.set(mode,stage.owned.size);
    previous=meshes(stage).flatMap(m=>[m.geometry,m.skeleton]);
    for(const m of meshes(stage))m.geometry.addEventListener('dispose',()=>freed++);
  }
  stage.dispose();
  assert.equal(freed,36);
  assert.equal(stage.jobs.length,0);
  assert.equal(stage.scene.userData.showFurnishings,undefined);
});
