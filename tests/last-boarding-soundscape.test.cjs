'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../last-boarding');
const window={};
for(const script of ['field-events.js','soundscape.js']){
  vm.runInNewContext(fs.readFileSync(path.join(root,script),'utf8'),{window});
}

function setup(){
  const sources=[],clips=[],interrupt=[];
  const param=()=>({
    setTargetAtTime(x){assert.ok(Number.isFinite(x));this.value=x;},
    setValueAtTime(x){this.value=x;},cancelScheduledValues(){}
  });
  const node=()=>({
    gain:param(),frequency:param(),Q:param(),pan:param(),playbackRate:param(),
    connect(out){this.out=out;},disconnect(){this.out=null;}
  });
  const ctx={state:'running',sampleRate:48000,currentTime:0,
    createGain:node,createBiquadFilter:node,createStereoPanner:node,
    createBuffer(ch,n,rate){
      assert.equal(ch,1);
      const data=new Float32Array(n);
      const buf={data,duration:n/rate,getChannelData:()=>data};
      clips.push(buf);return buf;
    },
    createBufferSource(){
      return {...node(),start(){sources.push(this);},stop(){this.stopped=true;this.onended?.();}};
    }
  };
  const sound=window.boardingSoundscape(ctx,node(),v=>interrupt.push(v));
  sound.enable(true);
  const p={x:0,z:8,yaw:0,hp:100,sprint:0},s={alarm:0,entered:0,sector:''};
  const tick=(t,stage=2,visible=()=>true,film='')=>{
    ctx.currentTime=t;
    sound.tick(p,s,stage,t,visible,film);
  };
  const active=()=>sources.filter(v=>!v.stopped);
  const named=d=>sources.filter(v=>Math.abs(v.buffer.duration-d)<.0001);
  return {sources,clips,interrupt,sound,p,s,tick,active,named,ctx};
}
test('escalator follows the listener, keeps its loop on a turn and is muffled behind the shutter',()=>{
  const {p,tick,named,sound}=setup();
  p.x=-4.5;tick(1);
  const machine=named(1.6)[0],filter=machine.out,gain=filter.out.gain,pan=filter.out.out.pan;
  const loud=gain.value,open=filter.frequency.value;
  assert.ok(pan.value>0);
  p.yaw=Math.PI;tick(1.22,2,()=>false);
  assert.ok(pan.value<0&&gain.value<.4*loud&&filter.frequency.value<open*.22);
  tick(1.5);
  assert.equal(named(1.6).length,1);assert.equal(gain.value,loud);
  sound.reset();assert.ok(machine.stopped);
});
test('cat calls come from the actual crate and end on rescue, leaving the terminal or a film',()=>{
  const {p,tick,named,s}=setup();
  tick(0);tick(1);assert.equal(named(.82).length,0);tick(4);const cat=named(.82)[0];
  assert.ok(cat.out.out.out.pan.value<0);
  p.x=-7;tick(10);
  assert.ok(named(.82)[1].out.out.out.pan.value>0);
  tick(16,2,()=>true,'alarm');assert.equal(named(.82).length,2);
  s.rescued=true;tick(21);assert.ok(named(.82)[1].stopped);s.rescued=false;tick(28,3);
  assert.equal(named(.82).length,2);
});
test('a near miss crosses the ear once, on the correct side, without a second cue on a hit or far pass',()=>{
  const {sound,sources,ctx}=setup();
  const ear={x:0,y:1.5,z:0},nearest={x:.53,y:1.5,z:0};
  const shot={prev:{...nearest,z:-.2},mesh:{position:{...nearest,z:-.1}},v:{x:0,y:0,z:20}};
  sound.pass(shot,nearest,ear,0);assert.equal(sources.length,0);
  shot.mesh.position.z=.21;
  for(let i=0;i<4;i++)sound.pass(shot,nearest,ear,0);
  assert.equal(sources.length,1);assert.ok(sources[0].out.out.out.pan.value>0);
  ctx.currentTime=1;
  for(const x of [.1,1.9])sound.pass(shot,{...nearest,x},ear,0);
  assert.equal(sources.length,1);
  sound.pass(shot,nearest,ear,Math.PI);
  assert.ok(sources[1].out.out.out.pan.value<0);
});
test('belts, trolleys, water and breath follow gameplay state and the voice pool stays bounded',()=>{
  const {tick,sound,sources,clips,named,active,p,s,interrupt}=setup();
  tick(0);p.sprint=1;s.bypass=1;tick(1.7);
  assert.equal(named(1.2).length,1);assert.equal(named(.89).length,1);
  assert.equal(named(1.18).length,1);
  sound.spray(true,1,7);tick(2.2);
  const wet=active().filter(v=>v.loop).length;
  sound.spray(false);tick(2.55);
  assert.ok(active().filter(v=>v.loop).length<wet);
  tick(8.1);assert.ok(named(1.2)[0].stopped);
  sound.reset();assert.equal(active().length,0);
  const breaths=named(1.18).length;
  p.sprint=0;p.hp=22;s.sector='hall';s.beat=0;p.z=-609;
  tick(10,4);tick(10.3,4);
  const belt=active().find(v=>v.loop);
  assert.ok(belt);assert.equal(named(1.18).length,breaths+1);
  s.beat=2;tick(11,4);assert.ok(belt.stopped);
  s.beat=4;tick(12,4);assert.ok(active().find(v=>v.loop));
  sound.alarm(-3,-608);assert.equal(interrupt.at(-1),true);
  assert.ok(named(1.39)[0].out.out.out.pan.value<0);
  for(let i=0;i<40;i++)sound.step(i%4,1,.72);
  assert.equal(active().length,16);
  for(const clip of clips){
    assert.ok(clip.data.every(x=>Number.isFinite(x)&&Math.abs(x)<=1));
    assert.ok(clip.data.some(x=>Math.abs(x)>.12));
  }
  const before=sources.length;
  sound.enable(false);assert.equal(active().length,0);assert.equal(interrupt.at(-1),false);
  sound.step(1,0,.5);tick(13,4);sound.alarm();assert.equal(sources.length,before);
  sound.enable(true);tick(14,4);assert.ok(sources.length>before);
});
test('all four footsteps use distinct cached recordings and maintain panning behind cover',()=>{
  const {sources,sound,clips}=setup();
  for(let i=0;i<4;i++){
    sound.step(i,-.9,.1,.25,false);sound.step(i,.9,.8,.25,true);
    const a=sources[2*i],b=sources[2*i+1];
    assert.equal(a.buffer,b.buffer);assert.ok(a.out.frequency.value>b.out.frequency.value);
    assert.ok(a.out.out.out.pan.value<0&&b.out.out.out.pan.value>0);
    assert.ok(a.out.out.gain.value>b.out.out.gain.value);
  }
  assert.equal(clips.length,4);
});

test('restart, time rewind and an interrupted audio device forget the previous mix',()=>{
  const {sound,tick,active,ctx,s,p,interrupt,sources}=setup();
  tick(0);tick(1);sound.alarm();sound.spray(true);tick(1.3);
  const before=active();
  assert.ok(before.length>=4);
  sound.reset();
  assert.ok(before.every(node=>node.stopped));
  tick(0,0);
  assert.equal(active().filter(v=>v.loop).length,3);
  const restart=active();
  tick(2,0);tick(.2,0);
  assert.ok(restart.every(node=>node.stopped));
  assert.equal(interrupt.at(-1),false);
  ctx.state='suspended';tick(3,0);assert.equal(active().length,0);
  const count=sources.length;
  sound.step(1,0,.38);sound.alarm();tick(4,0);
  assert.equal(sources.length,count);
  ctx.state='running';s.sector='tower';s.beat=0;p.z=-298;tick(5,4);
  const radar=active().find(v=>Math.abs(v.buffer.duration-1.65)<.0001);
  assert.ok(radar);
  s.beat=1;tick(5.2,4);
  assert.ok(radar.stopped);
});

test('evacuation footsteps follow the closest actually moving passenger, even after loading',()=>{
  const {s,tick,named,sound}=setup();
  s.evacGroup=[{x:-4,z:7,stride:12,walk:1},{x:1,z:7,stride:12,walk:1}];
  tick(4);assert.equal(named(.24).length,0);
  for(const g of s.evacGroup)g.stride+=2;
  tick(4.25);
  assert.equal(named(.24).length,1);assert.ok(named(.24)[0].out.out.out.pan.value>0);
  for(const g of s.evacGroup){g.walk=0;g.stride+=4;}
  tick(4.6);assert.equal(named(.24).length,1);
  sound.reset();s.evacGroup[0].walk=1;tick(3);
  assert.equal(named(.24).length,1);
});
