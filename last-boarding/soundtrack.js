'use strict';
// Original score. The three buses share one context and respond to the pause menu.
window.createBoardingSound=function(ctx){
  const fx=ctx.createGain(),music=ctx.createGain(),room=ctx.createGain();
  for(const node of [fx,music,room])node.connect(ctx.destination);
  const rain=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const samples=rain.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
  source.buffer=rain;source.loop=true;source.connect(filter);filter.connect(room);source.start();
  const engine=ctx.createOscillator(),hum=ctx.createGain();
  engine.type='triangle';engine.frequency.value=49;engine.connect(hum);hum.connect(room);engine.start();
  let zone=-1,quiet=false;
  function mix(prefs,muted,paused){
    const at=ctx.currentTime;
    quiet=muted||paused;
    fx.gain.setTargetAtTime(muted?0:prefs.fxLevel/100,at,.012);
    music.gain.setTargetAtTime(quiet?0:prefs.music/100,at,.04);
    room.gain.setTargetAtTime(quiet?0:prefs.fxLevel*.00062,at,.11);
  }
  function note(hz,seconds,amp,offset=0,type='triangle',bend=1){
    if(quiet||!music.gain.value||ctx.state!=='running')return;
    const osc=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime+offset;
    osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(hz*bend,t+seconds);
    vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(amp,t+.012);
    vol.gain.exponentialRampToValueAtTime(.0001,t+seconds);
    osc.connect(vol);vol.connect(music);osc.start(t);osc.stop(t+seconds+.02);
  }
  function setRoom(stage){
    const next=stage<2?0:stage<5?1:stage===5?2:3;
    if(next===zone)return;
    zone=next;
    const now=ctx.currentTime;
    filter.frequency.setTargetAtTime([780,1260,2060,340][zone],now,.35);
    hum.gain.setTargetAtTime([.075,.13,.24,.42][zone],now,.38);
    engine.frequency.setTargetAtTime([57,62,75,83][zone],now,.42);
  }
  const themes=[[0,7,10,14,12,7,5,3],[12,10,7,5,3,7,10,12],[0,7,12,3,7,15,12,7],[0,12,7,10,15,7,12,19]];
  function bar(beat,level,stage){
    setRoom(stage);
    const root=[73.42,58.27,65.41,55][beat>>3];
    if(beat%8===0){
      note(root,2.8,.084);note(root*1.5,2.5,.04,.066,'sine');
    }
    if(level>1||beat%2===0)note(root*2*2**(themes[level][beat%8]/12),level>1?.32:.85,.039);
    if(level>1&&beat%2===0)note(118,.22,.085,0,'sine',.26);
    if(level===3&&beat%4===3)note(370,.08,.035,0,'triangle',.36);
    if(beat%8===4)note(root*4,1.17,.019,.08,'sine');
  }
  function victory(){[220,329.63,440,554.37,659.25,880].forEach((hz,i)=>note(hz,1.58,.088,.19*i));}
  return {mix,bar,fx,victory};
};
