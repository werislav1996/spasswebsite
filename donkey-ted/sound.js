"use strict";
DT.audio=(()=>{
  let ctx,master,noise,beat=0,due=0,world=-1;
  const tracks=[
    [126,48,"square",[0,4,7,12,9,7,4,2,0,7,9,14,12,7,4,-1],690],
    [144,50,"triangle",[0,3,5,6,7,10,7,5,3,0,3,7,10,12,10,6],2550],
    [118,45,"sawtooth",[0,7,10,14,15,14,10,7,3,7,10,12,7,5,3,2],160],
    [104,55,"sine",[0,7,12,16,14,12,9,4,0,4,7,9,7,4,2,-1],1050],
    [138,43,"square",[0,0,7,3,0,10,7,6,5,5,12,8,7,3,2,7],370],
    [152,46,"triangle",[0,3,7,11,14,11,7,3,-2,2,5,9,12,9,5,2],90]
  ];
  const effects={
    grip:[425,241,.09],transfer:[660,1320,.16],launch:[322,958,.19],edge:[983,742,.08],flag:[518,1036,.28],
    jump:[280,780,.15],climb:[164,240,.052],throw:[550,104,.2],hit:[210,41,.36],
    roll:[162,70,.09],bounce:[141,405,.19],boss:[107,56,.44],warn:[702,540,.12],
    clang:[1450,540,.21],break:[137,52,.15],near:[770,1120,.14],switch:[398,795,.18],
    gold:[1050,1590,.14],shield:[301,602,.26],helmet:[520,1040,.17],boots:[240,934,.31],
    hammer:[135,293,.19],speed:[706,1510,.24],win:[594,1188,.45],click:[550,750,.08]
  };
  function unlock(){
    if(!window.AudioContext)return;
    if(!ctx){
      ctx=new AudioContext();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);
      noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    }
    if(ctx.state==="suspended")ctx.resume().catch(()=>{});
  }
  function voice(from,to,time,wave,amp,offset=0){
    if(!ctx)return;
    const at=ctx.currentTime+offset,g=ctx.createGain(),o=ctx.createOscillator();
    o.type=wave;o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+time);
    g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(amp,at+.009);
    g.gain.exponentialRampToValueAtTime(.0001,at+time);
    o.connect(g);g.connect(master);o.start(at);o.stop(at+time+.005);
  }
  function hiss(freq,dur,amount){
    const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain();
    f.type="bandpass";f.frequency.value=freq;f.Q.value=1.4;src.buffer=noise;
    const at=ctx.currentTime;v.gain.setValueAtTime(amount,at);v.gain.exponentialRampToValueAtTime(.001,at+dur);
    src.connect(f);f.connect(v);v.connect(master);src.start(at);src.stop(at+dur);
  }
  function play(id){
    const a=effects[id];if(!ctx||!a)return;
    voice(...a,["hit","boss","break"].includes(id)?"sawtooth":"triangle",id==="climb"?.09:.26);
    if(id in DT.powers||["win","transfer","flag"].includes(id))voice(a[1],a[1]*1.5,.19,"sine",.16,.1);
    if(["hit","break","boss","throw"].includes(id))hiss(id==="throw"?2900:440,.32,.28);
  }
  function music(g){
    if(!ctx)return;
    if(g.w!==world){world=g.w;beat=due=0}
    if(ctx.currentTime<due)return;
    const [bpm,base,wave,notes,env]=tracks[world], gap=30/(bpm+(g.L.boss?12:0));
    const freq=n=>440*2**((base+n-69)/12);
    const n=notes[beat%16]+[0,5,0,7][Math.floor(beat/16)%4];
    if(beat%8!==7)voice(freq(n+12),freq(n+12),gap*1.3,wave,wave==="square"?.038:.061);
    if(beat%2===0)voice(freq(n-12),freq(n-12),gap*2.2,"triangle",.13);
    if(beat%4===0)voice(144,44,.15,"sine",.16);
    if(beat%4===2)hiss(4100,.12,.08);
    if(beat%8===0){
      hiss(env,1.8,.09);
      if(world===0)voice(927,900,.38,"sine",.024);
      if(world===2)voice(99,180,1.1,"sawtooth",.016);
      if(world===4)voice(311,122,.21,"square",.019);
      if(world===5)hiss(120,1.5,.26);
    }
    beat++;due=ctx.currentTime+gap;
  }
  return {play,music,unlock};
})();
