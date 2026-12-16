'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'../last-boarding');
const pending=[],window={requestIdleCallback:fn=>pending.push(fn)};
for(const script of ['action','operation','crew-radio','foley']){
  vm.runInNewContext(fs.readFileSync(path.join(root,script+'.js'),'utf8'),{window});
}
const {boardingAction:action,boardingCrew:voices,boardingOperation:op}=window;
test('ten distinct cues, six costumes and valid sector entrances',()=>{
  assert.equal(action.extras.length,10);
  assert.equal(new Set(action.extras.map(e=>e[0])).size,6);
  assert.equal(new Set(action.extras.map(e=>e.at(-1))).size,10);
  for(const [role,x,z,,,,,,sector] of action.extras){
    assert.ok(voices[role]);
    if(sector)assert.ok(op.open(sector,x,z),role+' '+sector);
  }
});
test('the tower starts quiet, defers a crowded entrance and keeps an actor once visible',()=>{
  const f={cue:'black',x:0,z:0},s={level:1,beat:0,opened:5},p={x:4,z:0};
  assert.ok(!action.allow(f,s,p,6,0));
  s.beat=1;
  assert.ok(!action.allow(f,s,p,5.3,0));
  assert.ok(!action.allow(f,s,p,6,4));
  assert.ok(!action.allow(f,s,{x:0,z:.5},6,0));
  assert.ok(action.allow(f,s,p,6,3));
  assert.ok(action.allow(f,s,p,7,5));
  assert.equal(f.arrived,6);
});
test('the 19 new voice lines have distinct, nonoverlapping cues',()=>{
  let end=0;
  assert.equal(new Set(Object.values(voices).map(v=>v[1])).size,19);
  for(const [who,text,start,length] of Object.values(voices)){
    assert.ok(who&&text&&start>=end&&length>0);
    end=start+length;
  }
  assert.ok(fs.statSync(path.join(root,'crew.mp3')).size>0);
});
test('game audio caches all 24 takes and six stereo spaces and stops on pause',()=>{
  const nodes=[],buffers=[];
  const node=()=>({connect(){},gain:{setTargetAtTime(){}},threshold:{},knee:{},ratio:{},attack:{},release:{},playbackRate:{}});
  const ctx={state:'running',createGain:node,createDynamicsCompressor:node,
    createBuffer(channels,n){
      const data=Array.from({length:channels},()=>new Float32Array(n));
      buffers.push(data);
      return {length:n,getChannelData:i=>data[i]};
    },
    createBufferSource(){
      const src={...node(),start(){nodes.push(this);},stop(){this.stopped=true;}};
      return src;
    }
  };
  const sound=window.boardingFoley(ctx,node());
  sound.warm([0,1],'terminal');
  while(pending.length)pending.shift()();
  assert.equal(buffers.length,30);
  assert.equal(buffers.filter(b=>b.length===2).length,6);
  for(const buffer of buffers)for(const channel of buffer){
    assert.ok(channel.every(v=>Number.isFinite(v)&&Math.abs(v)<1));
    assert.ok(channel.some(v=>Math.abs(v)>.005));
  }
  for(let i=0;i<4;i++)sound.play(0,'terminal');
  assert.notEqual(nodes[0].buffer,nodes[2].buffer);
  assert.equal(nodes[0].buffer,nodes[6].buffer);
  assert.equal(buffers.length,30);
  sound.stop();
  assert.ok(nodes.every(n=>n.stopped));
});
