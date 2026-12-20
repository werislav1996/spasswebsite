'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const win={};
const sandbox=vm.createContext({window:win,console,AbortController,URL,TextDecoder,TextEncoder});
for(const file of ['../assets/cast/three.min.js','outlines.js','gear.js','foundry.js','view.js','foley.js','arcade.js','feedback.js','departure.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file),'utf8'),sandbox,{filename:file});
}
const T=win.THREE,kit=win.boardingKit;
test('the workshop shares 29 animated models across six classes with compatible attachments',()=>{
  const counts={};
  let variants=0;
  for(const [id,model] of win.boardingGear.entries()){
    counts[model.kind]=(counts[model.kind]||0)+1;
    const stock=win.createGearProp(T,id);
    assert.equal(stock.children.length,1);
    for(const skin of ['stock','night','sand','aurora'])for(const optic of ['iron','dot','holo','acog'])for(let flags=0;flags<(model.grip?16:8);flags++){
      const mods={skin,optic,grip:!!(flags&8),extended:!!(flags&1),laser:!!(flags&2),silenced:!!(flags&4)};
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
  assert.deepEqual(counts,{ar:8,smg:5,sniper:4,pistol:4,shotgun:4,lmg:4});
  assert.equal(variants,128*(29+win.boardingGear.filter(g=>g.grip).length));
});
test('each voice has a separate damped variant and Gold has greater sound energy',()=>{
  const played=[];
  const node=()=>({connect(){},disconnect(){},gain:{},threshold:{},knee:{},ratio:{},attack:{},release:{},playbackRate:{}});
  const ctx={state:'running',currentTime:0,createGain:node,createDynamicsCompressor:node,
    createBuffer(channels,n){
      const data=Array.from({length:channels},()=>new Float32Array(n));
      return {length:n,getChannelData:i=>data[i]};
    },
    createBufferSource(){return {...node(),start(){played.push(this.buffer);},stop(){}};}
  };
  const sound=win.boardingFoley(ctx,node(),true);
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
  assert.equal(new Set(voices).size,29);
  assert.ok(voices[14]>voices[6]*2&&voices[14]>voices[8]*2);
  for(const kind of ['cloth','out','in','snap','pop','star','draw','dry','cycle'])sound.cue(14,kind);
  for(const clip of played.slice(-9))assert.ok(clip.getChannelData(0).some(v=>v>.1));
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
  fx.tick(14);assert.equal(scene.children.filter(node=>node.visible).length,0);
  fx.use('star',player,story,15);fx.reset();
  assert.equal(foes[0].brain.stagger,0);
  assert.deepEqual(story,{star:0,pop:1});
  assert.ok(!fx.use('star',player,story,16));
});

test('head confirmation follows the animated joint without assigning a shoulder hit to the head',()=>{
  const feedback=win.boardingFeedback(T),mesh=new T.Group();
  mesh.position.set(0,1,-4);
  mesh.userData.headPoint=out=>out.set(.03,1.76,-4);
  const ray=new T.Ray(new T.Vector3(0,1.57,0),new T.Vector3(0,0,-1));
  assert.equal(feedback.head(ray,{mesh},.55),false);
  ray.origin.y=1.76;
  assert.equal(feedback.head(ray,{mesh},.06),true);
  mesh.userData.headPoint=out=>out.set(.34,1.32,-4);
  assert.equal(feedback.head(ray,{mesh},.55),false);
  const ctx={sampleRate:48000,createBuffer:(count,n)=>{const data=new Float32Array(n);return {getChannelData:()=>data};}};
  const a=feedback.clip(ctx,false,false).getChannelData(0),b=feedback.clip(ctx,true,true).getChannelData(0);
  assert.ok(a.length<b.length&&b.length<ctx.sampleRate*.2);
  assert.ok(a.every(x=>Math.abs(x)<1)&&b.every(x=>Math.abs(x)<1));
  assert.ok(a.some(x=>Math.abs(x)>.25)&&b.some(x=>Math.abs(x)>.25));
});
test('the throw animation commits once and is cancelled by a checkpoint reset',()=>{
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,100);
  camera.position.y=1;camera.updateMatrixWorld();
  const story={pop:2,star:2},player={x:0,z:0,yaw:0},fxAudio=[];
  const fx=win.boardingArcade({T,scene,camera,foes:[],calm:false,animated:true,
    sight:()=>true,walkable:()=>true,floorAt:()=>0,accent:id=>fxAudio.push(id)});
  fx.use('pop',player,story,1);fx.tick(1.5);
  assert.ok(fx.pose(1.5)>.46);
  assert.deepEqual(fxAudio,['cloth']);
  assert.equal(fx.use('star',player,story,1.55),false);
  fx.tick(2);fx.tick(2.1);
  assert.deepEqual(fxAudio,['cloth','pop']);
  fx.use('star',player,story,3);fx.reset();fx.tick(4);
  assert.deepEqual(fxAudio,['cloth','pop','cloth']);
  assert.ok(!scene.children.some(c=>c.visible));
});
test('sixteen departure lines have non-overlapping clips in the locally bundled audio reel',()=>{
  let end=0;
  const entries=Object.values(win.boardingDeparture);
  assert.equal(entries.length,16);
  for(const [speaker,text,start,length] of entries){
    assert.ok(speaker&&text&&start>=end&&length>0);
    end=start+length;
  }
  assert.ok(fs.statSync(path.join(__dirname,'../last-boarding/departure.mp3')).size>=end*7000);
});

test('permanent IDs, matching outlines and visible attachment geometry',()=>{
  assert.equal(win.boardingGear.slice(0,15).map(g=>g.name).join('/'),
    'TED-AR/MIAU-7/TED-VENTION/BARRETTED/CAT-47/PAW-90/TED-45/GOLDEN TED/SAMT-9/DONNERPFOTE/KATER 12/ATLAS B7/FELIX MAX/LYNX 3/DESERT EAGLE · GOLD');
  assert.equal(new Set(win.boardingGear.map(g=>g.model)).size,29);
  assert.equal(new Set(win.boardingGear.map(g=>g.shape)).size,29);
  for(const g of win.boardingGear){
    assert.ok(/^M[0-9. MZ]+Z$/.test(g.shape));
    const standard=win.createGearProp(T,g.id,kit.defaults(g.id));
    const all=win.createGearProp(T,g.id,{silenced:true,extended:true,grip:true,laser:true,skin:'night'});
    assert.equal(all.children.length-standard.children.length,g.grip?3:2);
    assert.equal(all.children[0].geometry,standard.children[0].geometry);
    assert.notEqual(all.children[0].material,standard.children[0].material);
    assert.ok(all.userData.size.z>standard.userData.size.z+.1);
    assert.notEqual(all.getObjectByName('Magazin A').geometry,standard.getObjectByName('Magazin A').geometry);
    const sights=['dot','iron','holo','acog'].map(optic=>win.createGearProp(T,g.id,{optic}).children[1].geometry);
    assert.equal(new Set(sights).size,4);
    assert.equal(!!kit.spec(g.id,{grip:true}).mods.grip,g.grip);
  }
});

test('shared Foley stays independent of boardingGear unless the expanded bank is selected',()=>{
  const clips=[];
  const node=()=>({connect(){},disconnect(){},gain:{},threshold:{},knee:{},ratio:{},attack:{},release:{},playbackRate:{}});
  const ctx={state:'running',currentTime:0,createGain:node,createDynamicsCompressor:node,
    createBuffer(channels,length){
      const data=Array.from({length:channels},()=>new Float32Array(length));
      return {length,getChannelData:i=>data[i]};
    },
    createBufferSource(){return {...node(),start(){clips.push(this.buffer);},stop(){}};}
  };
  const legacy=win.boardingFoley(ctx,node());
  const expanded=win.boardingFoley(ctx,node(),true);
  legacy.play(0,'terminal');expanded.play(0,'terminal');expanded.play(0,'apron');
  assert.notDeepEqual(clips[0].getChannelData(0),clips[2].getChannelData(0));
  assert.equal(clips[1].length,clips[3].length);
  assert.ok(clips[5].length>clips[3].length);
  for(const item of win.boardingGear){
    for(const cue of ['dry','out','in','snap','draw','cycle']){
      expanded.stop();expanded.cue(item.id,cue);
      assert.ok(clips.at(-1).getChannelData(0).some(x=>x>.12));
    }
  }
});
