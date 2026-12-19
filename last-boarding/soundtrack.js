'use strict';
// Stream the supplied theme. Keep the small synthesized score available for offline fallback.
window.createBoardingSound=function(ctx){
  const fx=ctx.createGain(),music=ctx.createGain(),room=ctx.createGain();
  // The radio and confirmation sounds remain clear as the environment recedes.
  const surroundings=ctx.createBiquadFilter(),pulse=ctx.createGain();
  surroundings.type='lowpass';surroundings.frequency.value=Math.min(ctx.sampleRate*.49,21000);
  surroundings.Q.value=-3;
  const hush=ctx.createGain();
  fx.connect(surroundings);music.connect(hush);hush.connect(surroundings);
  // A cue may immediately switch the score from alarm to chase. The gap
  // belongs to the shot itself and must survive that scene change.
  function interrupt(on){
    const now=ctx.currentTime;
    hush.gain.cancelScheduledValues(now);
    if(!on){hush.gain.setValueAtTime(1,now);return;}
    hush.gain.setTargetAtTime(.004,now,.026);
    hush.gain.setTargetAtTime(1,now+1.46,.37);
  }
  const backdrop=ctx.createGain(),weather=ctx.createGain();
  room.connect(backdrop);backdrop.connect(surroundings);weather.connect(fx);
  // Weapon tails, hit clicks and radio can peak on the same sample. Keep
  // ordinary levels linear, and round off only the summed transient peaks.
  const master=ctx.createGain(),ceiling=ctx.createWaveShaper();
  const curve=new Float32Array(4097);
  master.gain.value=.4;
  for(let i=0;i<curve.length;i++){
    const x=(i/2048-1)/.4,level=Math.abs(x);
    curve[i]=level<=.68?x:Math.sign(x)*(.68+.23*Math.tanh((level-.68)/.23));
  }
  ceiling.curve=curve;
  surroundings.connect(master);pulse.connect(master);
  master.connect(ceiling);ceiling.connect(ctx.destination);
  const soundscape=boardingSoundscape(ctx,weather,interrupt);
  let lastDepth=0,nextPulse=0;
  function vitals(hp){
    const t=ctx.currentTime,depth=quiet?0:Math.min(1,Math.max(0,(42-hp)/35));
    if(Math.abs(lastDepth-depth)>.025||(!depth&&lastDepth)){
      lastDepth=depth;
      surroundings.frequency.setTargetAtTime(Math.min(ctx.sampleRate*.49,21000)*Math.pow(.048,depth),t,.14);
    }
    if(!depth||hp>=35||!pulse.gain.value){nextPulse=0;return;}
    if(t<nextPulse||ctx.state!=='running')return;
    nextPulse=t+1.02-.56*depth;
    for(const second of [false,true]){
      const at=t+(second?.146:0),tone=ctx.createOscillator(),envelope=ctx.createGain();
      tone.frequency.setValueAtTime(second?99:81,at);tone.frequency.exponentialRampToValueAtTime(42,at+.113);
      envelope.gain.setValueAtTime(.0001,at);
      envelope.gain.exponentialRampToValueAtTime((second?.13:.21)*depth,at+.014);
      envelope.gain.exponentialRampToValueAtTime(.0001,at+.168);
      tone.connect(envelope);envelope.connect(pulse);tone.start(at);tone.stop(at+.17);
    }
  }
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
    backdrop.gain.setTargetAtTime(v?.38:1,ctx.currentTime,v?.038:.31);
    weather.gain.setTargetAtTime(v?.38:1,ctx.currentTime,.09);
    ducked=v;level.gain.cancelScheduledValues(ctx.currentTime);
    level.gain.setTargetAtTime(v?.16:.76,ctx.currentTime,v?.035:.27);
  }
  duck(false);
  // The same theme moves between the distant terminal PA and the full-band cabin mix.
  const colour=ctx.createBiquadFilter();
  colour.type='lowpass';colour.frequency.value=17000;
  const scoreLevel=ctx.createGain();
  stream.disconnect();stream.connect(colour);colour.connect(scoreLevel);scoreLevel.connect(level);
  // Separate buses let the radio duck the whole score without cancelling scene fades.
  let sceneName='',stopAt=0;
  const textures=ctx.createGain(),wash=ctx.createBiquadFilter(),bed=ctx.createBufferSource();
  textures.gain.value=0;wash.type='bandpass';wash.Q.value=.78;
  bed.buffer=rain;bed.loop=true;bed.connect(wash);wash.connect(textures);textures.connect(weather);bed.start();
  const beltLfo=ctx.createOscillator(),belt=ctx.createGain();beltLfo.type='sine';
  beltLfo.frequency.value=4.7;belt.gain.value=0;beltLfo.connect(belt);belt.connect(textures.gain);beltLfo.start();
  function scene(name){
    if(name===sceneName)return;
    sceneName=name;
    const t=ctx.currentTime;
    const profile={
      chase:[.98,1040,.029],fight:[.92,980,.031],drive:[.86,210,.086],finale:[.97,180,.066],
      menu:[.48,650,.006],checkin:[.27,1300,.005],alarm:[.94,1980,.012],
      gate:[.78,610,.006],service:[.48,215,.032],tower:[.29,890,.031],
      power:[.07,360,.011],sorting:[.39,240,.047],bridge:[.61,150,.059],
      cabin:[.8,132,.051],runway:[1,95,.085],home:[.32,590,.013]
    }[name];
    const gain=scoreLevel.gain;
    gain.cancelScheduledValues(t);
    if(name==='alarm'){
      gain.setTargetAtTime(.005,t,.052);stopAt=t+1.54;
      gain.setTargetAtTime(profile[0],stopAt,.51);
    }else gain.setTargetAtTime(profile[0],t,name==='power'?.08:.52);
    wash.frequency.setTargetAtTime(profile[1],t,.17);
    textures.gain.setTargetAtTime(profile[2],t,.18);
    belt.gain.setTargetAtTime(name==='sorting'?.031:0,t,.12);
    if(name==='tower'||name==='power'||name==='sorting'){
      crowdGain.gain.setTargetAtTime(0,t,.23);zone=-1;
    }
    if(name==='bridge')note(110,.6,.035,.1,'sine',1.5);
    if(name==='home'){note(294,1.4,.025,.2,'sine');note(440,1.6,.022,.44,'sine');}
  }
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
  fx.connect(delay);delay.connect(echo);echo.connect(surroundings);
  delay.delayTime.value=.092;echo.gain.value=.085;
  function mix(prefs,muted,paused){
    const at=ctx.currentTime;
    quiet=muted||paused;volume=prefs.music;
    soundscape.enable(!quiet&&prefs.fxLevel>0);
    pulse.gain.setTargetAtTime(quiet?0:prefs.fxLevel/100,at,.008);
    if(quiet)vitals(100);
    if(quiet||!volume)theme.pause();else play();
    echo.gain.setTargetAtTime(quiet?0:[.16,.11,.08,.043][Math.max(0,zone)],at,.035);
    fx.gain.setTargetAtTime(quiet?0:prefs.fxLevel/100,at,.012);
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
    if(!ducked&&['chase','drive','finale'].includes(sceneName)){
      const n=sceneName==='finale'?55:73.42;
      note(n*[1,1.5,2,1.5,1.12,1.5,1.33,1.5][beat%8],.17,.042);
    }
    if(!failed){
      if(ctx.currentTime>stopAt&&!ducked&&level>=2&&beat%4===0){
        note(109,.31,level===3?.07:.042,0,'sine',.29);
        if(level===3)note(85,.19,.036,.148,'sine',.38);
      }
      return;
    }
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
  function sting(cue){
    const joke=cue==='joke';
    (joke?[494,330,247]:[220,277,330,440,659]).forEach((hz,i)=>note(hz,joke?.19:.92,.046,i*(joke?.1:.19),'triangle',joke?.88:1));
  }
  return {mix,bar,sting,fx,pulse,master,vitals,victory,duck,step:soundscape.step,thunder,scene,soundscape};
};
