'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');

function studio(gear=true){
  const tasks=[],window={requestIdleCallback:fn=>tasks.push(fn)};
  let time=0;
  const clock={now:()=>time};
  for(const file of gear?['gear','foley']:['foley']){
    const src=fs.readFileSync(path.join(__dirname,'../last-boarding',file+'.js'),'utf8');
    vm.compileFunction(src,['window','performance'])(window,clock);
  }
  const live=new Set(),played=[],buffers=[];
  let gains=0,maximum=0;
  const node=()=>({connect(dest){this.dest=dest;},disconnect(){this.dest=null;},
    gain:{setTargetAtTime(value,at,seconds){this.target={value,at,seconds};}},
    threshold:{},knee:{},ratio:{},attack:{},release:{},playbackRate:{},frequency:{},pan:{},Q:{}});
  const ctx={
    currentTime:0,state:'running',createGain(){gains++;return node();},
    createDynamicsCompressor:node,createBiquadFilter:node,createStereoPanner:node,
    createBuffer(count,length,sampleRate){
      const data=Array.from({length:count},()=>new Float32Array(length));
      const b={getChannelData:i=>data[i],numberOfChannels:count,length,sampleRate};
      buffers.push(b);return b;
    },
    createBufferSource(){
      return {...node(),
        start(){live.add(this);played.push(this);maximum=Math.max(maximum,live.size);},
        stop(){live.delete(this);},
        finish(){live.delete(this);this.onended?.({target:this});}
      };
    }
  };
  const bank=()=>window.boardingFoley(ctx,node(),true);
  return {ctx,window,bank,mix:bank(),tasks,buffers,played,live,
    get maximum(){return maximum;},get gains(){return gains;},advance:ms=>time+=ms};
}
const energy=samples=>samples.reduce((sum,x)=>sum+x*x,0);

test('29 profiles have six cached, non-repeating takes for open and suppressed fire',()=>{
  const {mix,played,window,buffers}=studio();
  const fingerprints=new Set();
  for(const g of window.boardingGear){
    let normal;
    for(const quiet of [false,true]){
      const samples=new Set(),levels=[];
      for(let i=0;i<12;i++){
        assert.ok(mix.play(g.id,'terminal',0,0,quiet));mix.stop();
        const shot=played.at(-2).buffer;
        assert.equal(shot.numberOfChannels,1);
        assert.notEqual(shot,played.at(-4)?.buffer);
        if(i>=6){assert.ok(samples.has(shot));continue;}
        const data=shot.getChannelData(0);
        assert.ok(data.every(v=>Number.isFinite(v)&&Math.abs(v)<1));
        assert.equal(Math.abs(data[0])+Math.abs(data.at(-1)),0);
        levels.push(energy(data));samples.add(shot);
        fingerprints.add(energy(data.subarray(0,640)).toFixed(5));
      }
      assert.equal(samples.size,6);
      if(!quiet)normal=Math.min(...levels);
      else assert.ok(Math.max(...levels)<normal*.65,g.name+' suppressor');
    }
  }
  assert.equal(fingerprints.size,29*6*2);
  assert.equal(buffers.length,29*6*2+1);
});

test('preparation coalesces loadouts and shares PCM with the preview, including open slides',()=>{
  const {mix,bank,played,tasks,buffers,window}=studio(),preview=bank();
  for(let i=0;i<8;i++)mix.warm([14,21],'cabin',[true,false]);
  assert.equal(tasks.length,1);
  while(tasks.length)tasks.shift()();
  const total=buffers.length;
  for(const fire of [mix,preview])for(let i=0;i<12;i++){
    fire.play(14,'cabin',0,0,true,{empty:i>=6});
    fire.play(21,'hall');fire.cue(21,'dry');fire.stop();
  }
  assert.equal(buffers.length,total);
  const open=played.filter((_,i)=>i%5===0).map(n=>n.buffer.getChannelData(0));
  const at=Math.floor(32000*window.boardingGear[14].handling.cycle*.98);
  const close=block=>block.reduce((sum,x)=>sum+energy(x.subarray(at,at+540)),0);
  assert.ok(close(open.slice(6,12))<close(open.slice(0,6))*.25,'no forward strike on empty');
  const zones=new Set();
  for(const name of ['indoor','tower','bridge','terminal','hall','cabin','apron']){
    mix.play(21,name);mix.stop();
    const tail=played.at(-1).buffer;
    assert.equal(tail.numberOfChannels,2);
    assert.notDeepEqual(tail.getChannelData(0),tail.getChannelData(1));
    zones.add(tail.length);
  }
  assert.equal(zones.size,7);
});

test('a full 24-voice graph always admits local attacks and recycles its routing',()=>{
  const s=studio(false),{mix,played,live,buffers}=s;
  for(let i=0;i<36;i++)mix.play(4,'hall',.001,.9);
  assert.equal(live.size,24);
  const old=[...live].map(node=>[node,node.onended]);
  const gains=s.gains;
  for(let i=0;i<24;i++){
    const before=played.length;
    assert.ok(mix.play(21,'hall'));
    assert.equal(played[before].buffer.numberOfChannels,1);
  }
  for(const [node,ended] of old)ended({target:node});
  assert.equal(live.size,24);
  assert.equal(mix.play(4,'hall',.00001),false);
  assert.equal(mix.cue(4,'in'),false);
  const count=buffers.length;
  for(let i=0;i<1000;i++)assert.ok(mix.play(21,'hall'));
  assert.equal(buffers.length,count);
  assert.equal(s.gains,gains);
  assert.equal(s.maximum,24);
  for(const node of live)node.finish();
  assert.equal(live.size,0);
  assert.ok(mix.cue(27,'lock'));assert.ok(mix.cue(9,'shell'));
  mix.stop();assert.equal(live.size,0);
});

test('rapid fire reduces overlapping returns without attenuating the leading edge or the next isolated shot',()=>{
  const {mix,played,ctx,window}=studio();
  function shot(room,id=5,far=0,quiet=false){
    assert.ok(mix.play(id,room,far,0,quiet));
    const [direct,wet]=played.slice(-2);
    assert.equal(direct.buffer.numberOfChannels,1);
    assert.equal(wet.buffer.numberOfChannels,2);
    if(!far)assert.equal(direct.dest.gain.value,1);
    return wet.dest.gain.value;
  }
  for(const gun of window.boardingGear.filter(g=>g.mode==='auto'||g.mode==='burst')){
    const first=shot('hall',gun.id);
    ctx.currentTime+=gun.delay;
    const second=shot('hall',gun.id);
    assert.ok(second>0&&second<=first,gun.name);
    if(gun.delay<.15)assert.ok(second<first*.6,gun.name);
    mix.stop();
    assert.equal(shot('hall',gun.id),first,'pause clears the previous tail');
    mix.stop();
  }
  const first=shot('hall');
  ctx.currentTime+=1;
  shot('hall',4,3);
  assert.equal(shot('hall'),first,'remote fire leaves local room sends alone');
  ctx.currentTime+=1;
  assert.ok(shot('hall',5,0,true)<first*.4);
  ctx.currentTime+=1;
  const cabin=shot('cabin');
  ctx.currentTime+=.11;
  assert.equal(shot('cabin'),cabin,'no pumping in short rooms');
});

test('radio ducks existing reflections sooner and further, then recycled slots route cues to the direct bus',()=>{
  const {mix,played,ctx}=studio();
  mix.play(5,'terminal');
  const direct=played[0].dest.dest,room=played[1].dest.dest;
  assert.notEqual(room,direct);
  assert.equal(room.dest,direct);
  ctx.currentTime=.04;mix.duck(true);
  const a=direct.gain.target,b=room.gain.target;
  assert.equal(a.at,ctx.currentTime);assert.equal(b.at,ctx.currentTime);
  assert.ok(b.seconds<a.seconds&&b.value<a.value&&a.value<1);
  ctx.currentTime=.21;mix.duck(false);
  assert.equal(direct.gain.target.value,1);assert.equal(room.gain.target.value,1);
  const slot=played[1].dest;
  played[1].finish();mix.cue(5,'in');
  assert.equal(played.at(-1).dest,slot);
  assert.equal(slot.dest,direct);
});

test('same-gesture audio unlock retains one fresh attack and drops old or cancelled ones',async()=>{
  const {ctx,mix,live,advance}=studio();
  for(const action of ['stop','stale','resume']){
    ctx.state='suspended';
    let unlock;
    ctx.resume=()=>new Promise(resolve=>{unlock=resolve;});
    assert.ok(mix.play(0,'terminal',0,0,false,{empty:false}));
    assert.equal(mix.play(0,'terminal',0,0,false,{empty:false}),false);
    assert.equal(mix.play(0,'terminal',2),false);
    if(action==='stop')mix.stop();
    if(action==='stale')advance(120);
    ctx.state='running';unlock();await Promise.resolve();
    assert.equal(live.size,action==='resume'?2:0);
  }
});
