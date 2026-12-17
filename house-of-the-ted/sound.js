'use strict';
House.sound = function(options) {
  let ctx, bus, scene, foley, speech, fan, beat=0, next=0, step=0, ring=0;
  function unlock() {
    if(!window.AudioContext)return;
    if(!ctx){
      ctx=new AudioContext();
      bus=ctx.createGain();
      bus.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
      scene=new TedScene(ctx,bus);
      foley=boardingFoley(ctx,bus);
      const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      let n=0;
      const a=b.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=n=n*.95+(Math.random()-.5)*.15;
      const src=ctx.createBufferSource();src.buffer=b;src.loop=true;
      fan=ctx.createBiquadFilter();fan.frequency.value=220;
      src.connect(fan).connect(bus);src.start();
    }
    ctx.resume();mix();
  }
  function mix(){if(ctx)bus.gain.setTargetAtTime(options.sound?.72:0,ctx.currentTime,.025);}
  function tone(hz,secs,level=.1,type='triangle',bend=1,delay=0){
    if(!ctx||!options.sound||ctx.state!=='running')return;
    const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
    osc.type=type;osc.frequency.value=hz;
    osc.frequency.exponentialRampToValueAtTime(hz*bend,t+secs);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.012);
    g.gain.exponentialRampToValueAtTime(.0001,t+secs);
    osc.connect(g).connect(bus);osc.start(t);osc.stop(t+secs+.01);
  }
  function clip(name,volume=.5,rate=1,x=0){scene?.play(name,volume,{rate,x,room:.72,variant:.08});}
  function hush(){if(speech){if(speech.buffer)speech.stop();speech=null;}}
  function talk(line){
    hush();
    const data=House.voices[line];if(!data)return 3;
    if(ctx&&options.voice&&options.sound){
      const node=ctx.createBufferSource();speech=node;
      ctx.decodeAudioData(Uint8Array.from(atob(data[1]),c=>c.charCodeAt(0)).buffer).then(buffer=>{
        if(node!==speech)return;
        const radio=ctx.createBiquadFilter();radio.type='highpass';radio.frequency.value=310;
        const g=ctx.createGain();g.gain.value=1.25;
        node.buffer=buffer;node.connect(radio).connect(g).connect(bus);
        node.onended=()=>{if(node===speech)speech=null;};node.start();
      }).catch(()=>{});
      clip('relay',.17,1.4);
    }
    return data[0]+.28;
  }
  function tick(dt,chapter,boss,walk,boat,run){
    if(!ctx||!options.sound)return;
    fan.frequency.value=chapter===3?570:175+chapter*22;
    step-=dt;next-=dt;ring-=dt;
    if(walk&&step<=0){step=boat?.83:run?.267:.398;clip(boat?'water':'step'+beat%3,.39,.87);}
    if(ring<=0){ring=4+Math.random()*4;clip(['creak','clunk','crack','water','relay','wood2'][chapter],.29,.66,.26);}
    if(next<=0){
      next=boss?.24:.48;
      const key=[49,44,55,41,52,37][chapter],i=beat++%16;
      if(i%4===0)tone(key,2.2,.16,'sine',.94);
      if(boss||i%2===0)tone(110,.23,.13,'sine',.28);
      if(boss)tone(key*[1,1.5,1.06,2,1,1.5,1.12,2.38][i%8],.24,.045,'sawtooth',.98);
      if(i===3||i===10||i===13)tone(key*[4,6,4.24][i%3],1.3,.046,'triangle',.985);
    }
  }
  return {unlock,mix,tick,tone,clip,talk,hush,
    pause(on){if(ctx)on?ctx.suspend():ctx.resume();},
    stop(){hush();scene?.stop();foley?.stop();},
    shot(g,c){foley?.play(g.sound,['terminal','hall','tower','bridge','cabin','apron'][c]);
      tone(g.sound<3?183:134,.115,.21,'triangle',.19);tone(1630,.047,.052,'sawtooth',.13);
      if(g.sound>=11)tone(1100+g.sound*42,.28,.16,'triangle',.13);},
    cue(g,key){foley?.cue(g.sound,key);if(key==='out')clip('clink',.27,1.18);if(key==='in')clip('relay',.43,1.4);},
    sting(n,won=false){(won?[1,1.25,1.5,2]:[1,.5,1.06,.51]).forEach((v,i)=>
      tone(v*(won?270:107+n*14),1.17,.14,won?'triangle':'sawtooth',won?1:.87,i*.14));},
    growl(s){tone(s.pitch,.48,.095,'sawtooth',.51+s.i*.017);tone(s.pitch*1.52,.35,.06,'triangle',.44);}
  };
};
