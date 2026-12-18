const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Rex}=require('../game.js');
// Use the vendored geometry code without a browser or GPU.
global.Rex=Rex;
global.window=global;
require('../../assets/cast/three.min.js');
require('../workbench.js');
require('../armory.js');
const T=global.THREE;
function group(parent){
  const g=new T.Group();parent.add(g);return g;
}
const kit={group,paint:{glass:new T.MeshBasicMaterial(),optic:new T.MeshBasicMaterial()},
  mesh(parent,geo,mat,x,y,z){
    const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);parent.add(obj);return obj;
  }};
const guns=new Map();
function model(name){
  if(!guns.has(name)){
    const item=Rex.gear.find(g=>g.model===name);
    const root=new T.Group(),parts={root,shell:group(root),unit:group(root),cell:group(root),accent:new T.MeshBasicMaterial()};
    const data=Rex.buildClassic(item,parts,kit);
    root.updateMatrixWorld(true);guns.set(name,{...parts,...data});
  }
  return guns.get(name);
}
function solid(name,u,y,part='receiver'){
  const ray=new T.Raycaster(new T.Vector3(.5,y/1000,-u/1000),new T.Vector3(-1,0,0));
  return ray.intersectObject(model(name).root.getObjectByName(part),false).length>0;
}
test('All 30 builds have finite indexed surfaces, contact points and an independent feed',()=>{
  const classic=Rex.gear.filter(g=>g.classic);
  assert.equal(classic.length,30);
  for(const {model:name} of classic){
    const p=model(name);
    assert.equal(p.root.getObjectByName('receiver').parent,p.shell,name);
    assert.equal(p.root.getObjectByName('magazine').parent,p.cell,name);
    assert.deepEqual(p.cell.position.toArray(),p.mag,name);
    assert.ok([...p.hand,p.holdY,p.reach,p.line,...p.stance].every(Number.isFinite),name);
    assert.ok(-p.reach<p.d&&p.reach<p.rear,name);
    p.root.traverse(o=>{
      if(!o.isMesh)return;
      const geo=o.geometry;
      for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite),name+' '+o.name);
      if(geo.index)assert.ok(geo.index.array.every(i=>i<geo.attributes.position.count),name);
    });
    const anchor=p.root.getObjectByName('sight axis');
    assert.equal(anchor.position.y,p.line,name);
    const point=p.root.getObjectByName('reticle');
    if(point)assert.equal(point.position.y,p.line,name);
    if(p.optic){
      assert.equal(p.aperture.material.colorWrite,false,name);
      assert.ok(p.aperture.position.z<point.position.z,name);
    }
  }
});
test('P90 has two through-holes, a solid grip bridge and a horizontal feed',()=>{
  for(const [u,y,expected] of [[-55,-58,false],[103,-53,false],[33,-47,true],[-254,-61,true],[156,-42,true]])
    assert.equal(solid('P90',u,y),expected,'P90 '+u);
  assert.ok(model('P90').mag[1]>0);
  assert.ok(model('TAR-21').mag[2]>0);
  assert.ok(model('TAR-21').mag[1]<0);
});
test('Different stock openings, pistol slides and moving fore-ends survive baking',()=>{
  assert.equal(solid('M4A1',-334,-36,'stock'),false);
  assert.equal(solid('M16A4',-334,-36,'stock'),true);
  assert.equal(solid('Intervention',-238,-23,'stock'),false);
  assert.equal(solid('Barrett M82',-238,-23),true);
  assert.equal(solid('M9',100,16,'action'),false);
  assert.equal(solid('Glock 18',100,16,'action'),true);
  assert.equal(solid('Winchester 1887',-72,-80,'fore-end'),false);
  assert.equal(solid('Winchester 1887',-72,-102,'fore-end'),true);
  assert.equal(solid('SPAS-12',272,-51,'fore-end'),true);
  assert.ok(model('AK-47').d>model('M4A1').d);
  assert.ok(model('AK-47').cell.getObjectByName('magazine').geometry.boundingBox.min.z<-.13);
});
