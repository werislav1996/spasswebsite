// node --test tests/teddy-muzzle.test.cjs
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function graphics(...scripts){
  const box=vm.createContext({window:{},AbortController});
  for(const script of ['assets/cast/three.min.js',...scripts]){
    vm.runInContext(source(script),box,{filename:script});
  }
  return box.window;
}

test('Depot 17 keeps the glass masked and detaches one case on the bolt stroke at the lowest tier',()=>{
  const html=source('callofteddy.html');
  const begin=html.indexOf('function muzzleGas('),end=html.indexOf('function renderWeapon(',begin);
  assert.ok(begin>0&&end>begin);
  let jets=0,masks=0,origins=0;
  const noop=()=>{};
  const ctx={save:noop,restore:noop,translate:noop,scale:noop,rotate:noop,
    beginPath:noop,rect:noop,roundRect:noop,fillRect:noop,
    clip(rule){assert.equal(rule,'evenodd');masks++},
    createRadialGradient:()=>({addColorStop:noop}),
    getTransform(){origins++;return {transformPoint:p=>p}}};
  const env={ctx,poly:()=>jets++,tier:0,W:730,H:337,tau:2*Math.PI,reducedMotion:false,
    ease:(a,b,t)=>Math.min(1,Math.max(0,(t-a)/(b-a)))};
  vm.runInNewContext(html.slice(begin,end),env);
  for(const small of [false,true])for(const aim of [0,.6,1]){
    const before=jets;
    env.muzzleGas(small,aim,.01,2);
    assert.ok(jets>before);
  }
  assert.equal(masks,6);
  const s={shots:1,time:.01};
  for(const age of [.01,.03,.05,.08])env.ejectBrass(s,false,age);
  assert.equal(origins,1);
  env.reducedMotion=true;
  const before=jets;
  env.muzzleGas(true,1,.01,3);
  env.ejectBrass({shots:2,time:.2},true,.025);
  assert.equal(jets,before);
  assert.equal(origins,1);
});

test('Terminal T.E.D. keeps the first flash on a late frame while aiming and clears it on reset',()=>{
  const win=graphics('assets/callofteddy/terminal-view.js'),T=win.THREE;
  for(const aspect of [390/844,844/390])for(const weapon of [0,1]){
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,aspect,.055,180);
    const view=win.createTerminalView(T,scene,camera,{release:.18,seat:.66,rack:.83,grip:.96});
    const gas=scene.getObjectByName('Mündungsgase'),brass=scene.getObjectsByProperty('name','Hülse');
    const frame={weapon,shots:1,aim:1,shotAge:.05,dt:.05};
    view.update(frame);
    assert.ok(gas.visible&&gas.material.uniforms.age.value<.015);
    assert.equal(gas.material.uniforms.focus.value,1);
    assert.equal(brass.filter(c=>c.visible).length,1);
    view.update({...frame,shotAge:.065,dt:.015});
    assert.equal(gas.material.uniforms.age.value,.065);
    assert.equal(brass.filter(c=>c.visible).length,1);
    view.update({...frame,shots:2,calm:true});
    assert.ok(!gas.visible&&!brass.some(c=>c.visible));
    view.reset();
    view.update({weapon});
    assert.ok(!gas.visible&&!brass.some(c=>c.visible));
  }
});

test('Last Boarding keeps distinct shot profiles at mobile defaults even with economy scenery',()=>{
  const win=graphics('last-boarding/gear.js','last-boarding/flightbook.js','last-boarding/effects96.js');
  const T=win.THREE,parent=new T.Group(),plume=win.boardingPlume(T,parent);
  const jet=parent.getObjectByName('Feuerstrahl');
  const defaults=win.boardingWeaponFX();
  assert.ok(defaults.light&&defaults.flame&&defaults.smoke&&defaults.cases&&defaults.particles);
  function fire(id,prefs=defaults){
    const model={...win.boardingGear[id],muzzle:new T.Vector3(.02,-.15,-.9)};
    plume.clear();plume.shot(.05,27);
    return plume.update(.05,model,{},1,844/390,0,false,prefs);
  }
  const shapes=[];
  for(const id of [0,1,9]){
    assert.ok(fire(id)>0&&jet.visible);
    shapes.push(jet.scale.clone());
  }
  const [rifle,compact,shotgun]=shapes;
  assert.ok(shotgun.x/shotgun.z>1.5*rifle.x/rifle.z);
  assert.ok(compact.x<rifle.x&&compact.z<rifle.z);
  for(const prefs of [{weaponFX:0},{softFlash:true}]){
    assert.equal(fire(0,win.boardingWeaponFX(prefs)),0);
    assert.ok(!jet.visible);
  }
});
