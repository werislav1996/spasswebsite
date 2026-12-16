'use strict';
// Stream the supplied theme. Keep the small synthesized score available for offline fallback.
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
  const theme=new Audio('theme.mp3?v=3.0'),level=ctx.createGain();
  theme.loop=true;theme.preload='auto';theme.playsInline=true;
  const stream=ctx.createMediaElementSource(theme);stream.connect(level);level.connect(music);
  let zone=-1,quiet=false,failed=false,active=false,ducked=false,volume=0;
  function play(){
    if(quiet||!volume||failed||!theme.paused||active)return;
    active=true;
    theme.play().catch(e=>{if(e.name!=='AbortError'&&!quiet)failed=true;}).finally(()=>active=false);
  }
  theme.onerror=()=>{failed=true;};
  function duck(v){
    ducked=v;level.gain.cancelScheduledValues(ctx.currentTime);
    level.gain.setTargetAtTime(v?.16:.76,ctx.currentTime,v?.035:.27);
  }
  duck(false);
  // The same theme moves between the distant terminal PA and the full-band cabin mix.
  const colour=ctx.createBiquadFilter();
  colour.type='lowpass';colour.frequency.value=17000;
  stream.disconnect();stream.connect(colour);colour.connect(level);
  const crowdGain=ctx.createGain();crowdGain.gain.value=0;crowdGain.connect(room);
  for(const side of [-1,1]){
    const murmurs=ctx.createBufferSource(),f=ctx.createBiquadFilter(),gain=ctx.createGain();
    murmurs.buffer=rain;murmurs.loop=true;murmurs.playbackRate.value=side<0?.78:1.27;
    f.type='bandpass';f.frequency.value=side<0?520:770;f.Q.value=3.8;
    gain.gain.value=.42;
    const lfo=ctx.createOscillator(),depth=ctx.createGain();
    lfo.frequency.value=side<0?2.6:3.7;depth.gain.value=.28;lfo.connect(depth);depth.connect(gain.gain);lfo.start();
    murmurs.connect(f);f.connect(gain);
    if(ctx.createStereoPanner){const pan=ctx.createStereoPanner();pan.pan.value=.73*side;gain.connect(pan);pan.connect(crowdGain);}
    else gain.connect(crowdGain);
    murmurs.start();
  }
  const delay=ctx.createDelay(.5),echo=ctx.createGain();
  fx.connect(delay);delay.connect(echo);echo.connect(ctx.destination);
  delay.delayTime.value=.092;echo.gain.value=.085;
  function step(surface,side,pace){
    if(quiet)return;
    const floor=surface===0,at=ctx.currentTime;
    const out=ctx.createGain(),noise=ctx.createBufferSource(),f=ctx.createBiquadFilter();
    noise.buffer=rain;f.type='bandpass';f.frequency.value=[390,1630,850,240][surface];
    f.Q.value=surface===1?1.38:.66;
    out.gain.setValueAtTime(.0001,at);
    out.gain.linearRampToValueAtTime((floor?.125:.088)*(1+pace*.3),at+.009);
    out.gain.exponentialRampToValueAtTime(.0001,at+.155);
    noise.connect(f);f.connect(out);
    if(ctx.createStereoPanner){
      const pan=ctx.createStereoPanner();pan.pan.value=side*.27;out.connect(pan);pan.connect(fx);
    }else out.connect(fx);
    noise.start(at,Math.random()*2,.17);
  }
  function mix(prefs,muted,paused){
    const at=ctx.currentTime;
    quiet=muted||paused;volume=prefs.music;
    if(quiet||!volume)theme.pause();else play();
    echo.gain.setTargetAtTime(quiet?0:[.16,.11,.08,.043][Math.max(0,zone)],at,.035);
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
    if(zone!==-1&&!quiet&&!ducked){
      const now=ctx.currentTime;
      level.gain.cancelScheduledValues(now);level.gain.setTargetAtTime(.37,now,.085);
      level.gain.setTargetAtTime(.76,now+.42,.62);
    }
    zone=next;
    colour.frequency.setTargetAtTime([5600,16200,9200,19600][zone],ctx.currentTime,.76);
    crowdGain.gain.setTargetAtTime(zone===0?1.28:zone===1?.58:0,ctx.currentTime,.7);
    delay.delayTime.setTargetAtTime([.14,.105,.068,.034][zone],ctx.currentTime,.07);
    echo.gain.setTargetAtTime(quiet?0:[.16,.11,.08,.043][zone],ctx.currentTime,.05);
    const now=ctx.currentTime;
    filter.frequency.setTargetAtTime([780,1260,2060,340][zone],now,.35);
    hum.gain.setTargetAtTime([.075,.13,.24,.42][zone],now,.38);
    engine.frequency.setTargetAtTime([57,62,75,83][zone],now,.42);
  }
  const themes=[[0,7,10,14,12,7,5,3],[12,10,7,5,3,7,10,12],[0,7,12,3,7,15,12,7],[0,12,7,10,15,7,12,19]];
  function bar(beat,level,stage){
    setRoom(stage);
    if(!failed)return;
    const root=[73.42,58.27,65.41,55][beat>>3];
    if(beat%8===0){
      note(root,2.8,.084);note(root*1.5,2.5,.04,.066,'sine');
    }
    if(level>1||beat%2===0)note(root*2*2**(themes[level][beat%8]/12),level>1?.32:.85,.039);
    if(level>1&&beat%2===0)note(118,.22,.085,0,'sine',.26);
    if(level===3&&beat%4===3)note(370,.08,.035,0,'triangle',.36);
    if(beat%8===4)note(root*4,1.17,.019,.08,'sine');
  }
  function victory(){
    colour.frequency.setTargetAtTime(18200,ctx.currentTime,.22);
    if(!failed)return;[220,329.63,440,554.37,659.25,880].forEach((hz,i)=>note(hz,1.58,.088,.19*i));}
  function thunder(){
    if(quiet)return;
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain();
    const t=ctx.currentTime;
    source.buffer=rain;filter.type='lowpass';filter.frequency.setValueAtTime(445,t);
    filter.frequency.exponentialRampToValueAtTime(67,t+1.66);
    amp.gain.setValueAtTime(.001,t);amp.gain.exponentialRampToValueAtTime(.54,t+.071);
    amp.gain.exponentialRampToValueAtTime(.001,t+2.6);
    source.connect(filter);filter.connect(amp);amp.connect(fx);source.start(t);source.stop(t+2.64);
  }
  return {mix,bar,fx,victory,duck,step,thunder};
};
