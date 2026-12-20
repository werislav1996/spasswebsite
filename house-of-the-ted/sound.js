'use strict';
House.sound = function(options) {
  let ctx, bus, scene, foley, speech, fan, beat=0, next=0, step=0, ring=0, distant=0,street=0;
  const calls=new Map(),lastShot=[-1,-1];
  const rooms=['terminal','hall','tower','bridge','cabin','apron'];
  let gunBus,repeat;
  function duck(){
    if(!gunBus)return;
    const speaking=!!(caller||speech);
    gunBus.gain.setTargetAtTime(speaking?.42:.82,ctx.currentTime,speaking?.014:.1);
  }
  let pending=null,caller=null,wait=0;
  function call(key,priority=1){
    if(!ctx||!options.sound||!options.announcer||!calls.has(key))return;
    if(priority===1&&(wait>0||caller||speech))return;
    if(!pending||priority>=pending.priority)pending={key,priority,life:priority===1?.28:1.18};
  }
  function silence(){
    pending=null;wait=0;
    if(caller){caller.stop();caller=null;duck();}
  }
  function announce(dt){
    wait=Math.max(0,wait-dt);
    if(!pending)return;
    if((pending.life-=dt)<=0){pending=null;return;}
    if(speech||caller||wait>0||ctx.state!=='running')return;
    const {key,priority}=pending,node=ctx.createBufferSource();
    node.buffer=calls.get(key);pending=null;caller=node;
    const amp=ctx.createGain();amp.gain.value=.85;
    const bass=ctx.createBiquadFilter();bass.type='highpass';bass.frequency.value=100;
    node.playbackRate.value=.93;node.connect(bass).connect(amp).connect(bus);
    wait=priority===1?2.8:1.15;
    duck();node.onended=()=>{if(caller===node){caller=null;duck();}};node.start();
  }
  function unlock() {
    if(!window.AudioContext)return;
    if(!ctx){
      ctx=new AudioContext();
      bus=ctx.createGain();
      bus.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
      for(const [key,encoded] of Object.entries(House.announcer)){
        const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
        ctx.decodeAudioData(bytes.buffer).then(data=>calls.set(key,data)).catch(()=>{});
      }
      scene=new TedScene(ctx,bus);
      gunBus=ctx.createGain();gunBus.gain.value=.82;gunBus.connect(bus);
      foley=boardingFoley(ctx,gunBus);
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
  function mix(){if(!options.sound||!options.announcer)silence();if(ctx)bus.gain.setTargetAtTime(options.sound?.72:0,ctx.currentTime,.025);}
  function tone(hz,secs,level=.1,type='triangle',bend=1,delay=0,pan=0,output=bus){
    if(!ctx||!options.sound||ctx.state!=='running')return;
    const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
    osc.type=type;osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(hz*bend,t+secs);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.012);
    g.gain.exponentialRampToValueAtTime(.0001,t+secs);
    const field=ctx.createStereoPanner();field.pan.value=pan;
    osc.connect(g).connect(field).connect(output);osc.start(t);osc.stop(t+secs+.01);
  }
  function clip(name,volume=.5,rate=1,x=0){scene?.play(name,volume,{rate,x,room:.72,variant:.08});}
  function hush(){if(speech){if(speech.buffer)speech.stop();speech=null;duck();}}
  function talk(line){
    hush();
    const data=House.voices[line];if(!data)return 3;
    if(ctx&&options.voice&&options.sound){
      silence();
      const node=ctx.createBufferSource();speech=node;duck();
      ctx.decodeAudioData(Uint8Array.from(atob(data[1]),c=>c.charCodeAt(0)).buffer).then(buffer=>{
        if(node!==speech)return;
        const radio=ctx.createBiquadFilter();radio.type='highpass';radio.frequency.value=310;
        const g=ctx.createGain();g.gain.value=1.25;
        node.buffer=buffer;node.connect(radio).connect(g).connect(bus);
        node.onended=()=>{if(node===speech){speech=null;duck();}};node.start();
      }).catch(()=>{if(node===speech)hush();});
      clip('relay',.17,1.4);
    }
    return data[0]+.28;
  }
  function warning(s,x){
    const metallic=['spin','orbit','pulse','roll'].includes(s.attack);
    const pitch=metallic?s.pitch*2.4:s.pitch*1.16;
    [1,1.041,.497].forEach((v,i)=>tone(pitch*v,.33+i*.071,.064,
      metallic?'square':'sawtooth',metallic?.72:1.71,i*.047,x));
    clip(metallic?'relay':'creak',.37,.72+s.i*.023,x);
  }
  function foot(s,x,z,wet){
    const pan=Math.min(.72,Math.max(-.72,x*.19));
    clip(wet?'water':s.attack==='crawl'?'wood2':s.attack==='swing'?'clink':'step'+(s.i%3),
      (.24+.17*(s.size-.7))*(1.13+z*.06),1.22/s.size,pan);
    if(s.size>1.1)tone(76,.18,.067,'sine',.36,0,pan);
  }
  function impact(type,x){
    if(type==='metal'){clip('clink',.65,1.42,x);tone(1733,.211,.038,'triangle',.64,0,x);}
    else if(type==='ice'||type==='glass')clip('crack',.68,1.36,x);
    else {clip(type==='dust'?'wood2':'step2',.54,.66,x);tone(132,.128,.117,'triangle',.18,0,x);}
  }
  function tick(dt,chapter,boss,walk,boat,run){
    if(!ctx||!options.sound)return;
    announce(dt);
    fan.frequency.value=chapter===3?570:175+chapter*22;
    step-=dt;next-=dt;ring-=dt;distant-=dt;street-=dt;
    if(distant<0){
      distant=6.7+Math.random()*4;const x=Math.sin(beat*2.1)*.67;
      const f=[91,52,143,69,175,47][chapter];
      tone(f,2.4,.034,'sawtooth',.47,.2,x);tone(f*1.037,1.63,.038,'triangle',.59,.4,x);
      clip(boat?'water':'creak',.61,.61,x);
    }
    if(street<0){
      street=chapter===1?.74:chapter===3?1.53:2.9;
      clip(['water','clunk','crack','water','relay','wood2'][chapter],.25,.59+Math.random()*.38,-.43);
    }
    if(walk&&step<=0){step=boat?.83:run?.267:.398;clip(boat?'water':'step'+beat%3,.39,.87);}
    if(ring<=0){ring=4+Math.random()*4;clip(['creak','clunk','crack','water','relay','wood2'][chapter],.29,.66,.26);}
    if(next<=0){
      next=boss?.24:.48;
      const key=[49,44,55,41,52,37][chapter],i=beat++%16;
      if(i%4===0){
        tone(key,2.2,.15,'sine',.94);tone(key*1.011,1.91,.052,'triangle',.993);
        tone(91,.24,.121,'sine',.43);tone(73,.29,.086,'sine',.53,.172);
      }
      if([1,6,9,12,15].includes(i)){
        const x=i%2?.38:-.29;
        clip(i===9?'clunk':'clink',boss?.36:.176,.58+(i%3)*.27,x);
        tone(key*7.11,.43,.024,'triangle',.83,.035,x);
      }
      if(boss||i%2===0)tone(110,.23,.13,'sine',.28);
      if(boss)tone(key*[1,1.5,1.06,2,1,1.5,1.12,2.38][i%8],.24,.045,'sawtooth',.98);
      if(i===3||i===10||i===13)tone(key*[4,6,4.24][i%3],1.3,.046,'triangle',.985);
    }
  }
  return {unlock,mix,warning,call,silence,foot,impact,tick,tone,clip,talk,hush,
    pause(on){if(ctx)on?ctx.suspend():ctx.resume();},
    stop(){silence();hush();scene?.stop();foley?.stop();repeat?.stop();lastShot.fill(-1);},
    shot(g,c,{player,hand,gun},players){
      if(!options.sound||ctx?.state!=='running')return;
      const side=players===2&&!player?-1:1;
      const pan=side*((players===2?.34:0)+(gun===1?(hand?-.15:.15):0));
      // Keep the leading edge immediate. Separate a second discharge in the
      // same audio quantum without queuing an entire burst after a slow frame.
      const delay=ctx.currentTime-lastShot[player]<.016?.024:0;
      lastShot[player]=ctx.currentTime;
      if(delay&&!repeat){
        const tap=ctx.createDelay(.05);tap.delayTime.value=delay;tap.connect(gunBus);
        repeat=boardingFoley(ctx,tap);
      }
      (delay?repeat:foley).play(g.sound,rooms[c],0,pan);
      const accent=(hz,len,amp,type,bend)=>tone(hz,len,amp,type,bend,delay,pan,gunBus);
      if(gun===5){
        accent(1560,.132,.132,'sine',.21);accent(670,.082,.073,'triangle',1.84);
      }else{
        const hz=[183,219,92,164,103,0,127][gun];
        accent(hz,gun===3?.066:gun===2?.208:.12,gun===3?.107:.17,'triangle',.19);
        if(gun===6)accent(1280,.21,.115,'triangle',.18);
        else accent(1630,.047,.043,'sawtooth',.13);
      }
    },
    cue(g,key){foley?.cue(g.sound,key);if(key==='out')clip('clink',.27,1.18);if(key==='in')clip('relay',.43,1.4);},
    sting(n,won=false){(won?[1,1.25,1.5,2]:[1,.5,1.06,.51]).forEach((v,i)=>
      tone(v*(won?270:107+n*14),1.17,.14,won?'triangle':'sawtooth',won?1:.87,i*.14));},
    growl(s,x=0){tone(s.pitch,.48,.095,'sawtooth',.51+s.i*.017,0,x);tone(s.pitch*1.52,.35,.06,'triangle',.44,.04,x);}
  };
};
