'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const win={};
const sandbox=vm.createContext({window:win,console,AbortController,URL,TextDecoder,TextEncoder});
for(const file of ['../assets/cast/three.min.js','gear.js','view.js','foley.js','arcade.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file),'utf8'),sandbox,{filename:file});
}
const T=win.THREE,kit=win.boardingKit;
test('the workshop shares 15 animated models across six classes and 360 configurations',()=>{
  const counts={};
  let variants=0;
  for(const [id,model] of win.boardingGear.entries()){
    counts[model.kind]=(counts[model.kind]||0)+1;
    const stock=win.createGearProp(T,id);
    assert.equal(stock.children.length,1);
    for(const optic of ['iron','dot','acog'])for(let flags=0;flags<8;flags++){
      const mods={optic,extended:!!(flags&1),laser:!!(flags&2),silenced:!!(flags&4)};
      const selected=kit.spec(id,mods);
      assert.equal(selected.capacity,mods.extended?Math.ceil(model.capacity*1.5):model.capacity);
      const obj=win.createGearProp(T,id,selected.mods);
      for(const pose of [{reload:.38},{reload:.83,empty:true},{inspect:.55},{kick:1},{}]){
        obj.userData.animate(pose);obj.updateMatrixWorld(true);
        obj.traverse(part=>assert.ok(part.matrixWorld.elements.every(Number.isFinite)));
      }
      assert.ok(obj.userData.size.length()>0);
      variants++;
    }
  }
  assert.deepEqual(counts,{ar:3,smg:3,sniper:2,pistol:3,shotgun:2,lmg:2});
  assert.equal(variants,360);
});
test('each voice has a separate damped variant and Gold has greater sound energy',()=>{
  const played=[];
  const node=()=>({connect(){},gain:{},threshold:{},knee:{},ratio:{},attack:{},release:{},playbackRate:{}});
  const ctx={state:'running',createGain:node,createDynamicsCompressor:node,
    createBuffer(channels,n){
      const data=Array.from({length:channels},()=>new Float32Array(n));
      return {length:n,getChannelData:i=>data[i]};
    },
    createBufferSource(){return {...node(),start(){played.push(this.buffer);},stop(){}};}
  };
  const sound=win.boardingFoley(ctx,node());
  function take(id,quiet){
    sound.play(id,'terminal',0,0,quiet);sound.stop();
    const data=played.at(-2).getChannelData(0);
    assert.ok(data.every(v=>Number.isFinite(v)&&Math.abs(v)<1));
    let energy=0;
    for(const x of data)energy+=x*x;
    return {energy,length:data.length};
  }
  const voices=win.boardingGear.map((_,id)=>{
    const normal=take(id,false),quiet=take(id,true);
    assert.ok(quiet.energy>0&&quiet.energy<normal.energy);
    assert.ok(quiet.length<normal.length);
    return normal.energy;
  });
  assert.equal(new Set(voices).size,15);
  assert.ok(voices[14]>voices[6]*2&&voices[14]>voices[8]*2);
  for(const kind of ['cloth','out','in','snap','pop','star'])sound.cue(14,kind);
  for(const clip of played.slice(-6))assert.ok(clip.getChannelData(0).some(v=>v>.1));
});
test('comic effects have independent counts, respect walls, expire and reset without stale stars',()=>{
  sandbox.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
  sandbox.Path2D=class {};
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,100);
  camera.position.y=1;camera.updateMatrixWorld();
  const foes=[0,1].map(x=>{
    const mesh=new T.Group();mesh.position.set(x,1,-5);return {mesh,x,z:-5,hp:4,brain:{stagger:0}};
  });
  const story={pop:2,star:2},player={x:0,z:0,yaw:0};
  const fx=win.boardingArcade({T,scene,camera,foes,calm:true,sight:(x,z,u)=>u===0,
    walkable:()=>true,floorAt:()=>0,damage:(f,n)=>f.hp-=n,accent(){}});
  assert.ok(fx.use('star',player,story,10));
  assert.ok(!fx.use('star',player,story,10.1));
  assert.equal(foes[0].brain.stagger,13);
  assert.equal(foes[1].brain.stagger,0);
  assert.ok(fx.use('pop',player,story,11));
  assert.deepEqual(foes.map(f=>f.hp),[1,4]);
  fx.tick(14);assert.equal(scene.children.length,1);
  fx.use('star',player,story,15);fx.reset();
  assert.equal(foes[0].brain.stagger,0);
  assert.deepEqual(story,{star:0,pop:1});
  assert.ok(!fx.use('star',player,story,16));
});
