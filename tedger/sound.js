// Web Audio, started only in response to a gesture. Short voices bound the number of nodes.
window.TedSound = function() {
  'use strict';
  let ctx,bus,noise,enabled=true,ambient=0,chirp=0,lastLane=-1;
  function unlock(on) {
    enabled=on;
    if (!window.AudioContext) return;
    if(!ctx && on) {
      ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination);
      noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
    }
    if(!ctx) return;
    if(on && ctx.state==='suspended') ctx.resume().catch(()=>{});
    bus.gain.setTargetAtTime(on?.36:0,ctx.currentTime,.02);
  }
  function tone(hz,end,dur,volume=.21,type='sine',delay=0) {
    if(!ctx||!enabled) return;
    const t=ctx.currentTime+delay, v=ctx.createGain();
    const source=type==='noise'?ctx.createBufferSource():ctx.createOscillator();
    if(type==='noise') {
      source.buffer=noise;
      const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=hz;
      source.connect(filter);filter.connect(v);
    } else {
      source.type=type;source.frequency.setValueAtTime(hz,t);
      source.frequency.exponentialRampToValueAtTime(end,t+dur);source.connect(v);
    }
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(volume,t+minAttack(dur));
    v.gain.exponentialRampToValueAtTime(.0001,t+dur);
    v.connect(bus);source.start(t);source.stop(t+dur+.02);
  }
  function minAttack(d) {return Math.min(.042,d*.14);}
  function play(key) {
    if(key==='hop') tone(245,568,.127,.19,'triangle');
    else if(key==='land') {
      tone(1720,1720,.041,.19,'noise');
      tone(176,81,.045,.12,'triangle');
    } else if(key==='wood') {
      tone(490,320,.043,.16,'triangle');
      tone(196,157,.116,.2);
    } else if(key==='splash') {
      tone(1350,1350,.155,.26,'noise');
      tone(414,754,.082,.15,'sine',.017);
    }
    else if(key==='tap') tone(511,681,.078,.14);
    else if(key==='fish'||key==='burger') {tone(783,809,.174);tone(1175,1250,.22,.19,'sine',.087);}
    else if(key==='water') {
      tone(1100,180,.59,.56,'noise');
      for(let i=0;i<5;i++) tone(220+i*105,440+i*108,.19,.24,'sine',i*.09);
    } else if(key==='horn') {
      for(const d of [0,.2]) for(const f of [355,442]) tone(f,f*.95,.18,.16,'sawtooth',d);
    } else if(key==='win') {
      [523,659,784,1046].forEach((f,i)=>tone(f,f,.39,.24,'triangle',i*.094));
      for(let i=0;i<19;i++) tone(66,51,.117,.32,'triangle',.4+i*.047);
    } else if(key==='mew') {tone(571,803,.14,.19);tone(803,362,.34,.21,'triangle',.111);}
    else if(key==='near') {tone(698,784,.082,.16,'triangle');tone(1047,1175,.185,.18,'sine',.068);}
    else if(key==='loss') {tone(310,82,.42,.3,'triangle');tone(231,88,.41,.24,'sine',.18);}
    else if(key==='rail') {tone(930,903,.48);tone(766,761,.44,.16,'sine',.2);tone(169,132,.8,.43,'noise');}
    else if(key==='checkpoint'||key==='plate') {
      (key==='plate'?[392,587]:[523,784,1047,1319]).forEach((f,i)=>tone(f,f,.29,.2,'triangle',i*.081));
    }
    else if(key==='shield') tone(980,76,.24,.34,'noise');
    else if(key==='double'||key.startsWith('power')) [409,610,825].forEach((f,i)=>tone(f,f*1.22,.18,.19,'sine',i*.068));
  }
  function environment(s) {
    if(!enabled||!ctx) return;
    const t=ctx.currentTime;
    if (t>chirp && [0,2,3,6].includes(s.level.world)){
      chirp=t+5.3; tone(1990,3140,.095,.055);tone(2540,1770,.12,.052,'sine',.118);
    }
    const approaching=s.level.rows.slice(s.row+1,s.row+4).find(row=>row.act==='rail'&&TedEngine.warning(row,s.t,s.x));
    if(approaching && approaching.y!==lastLane)play('rail');
    lastLane=approaching?.y??-1;
    if(t<ambient) return;
    ambient=t+.32;
    const r=s.level.rows[s.row+1]||s.level.rows[s.row];
    // Only a real water contact plays splash or the longer water loss cue.
    if(!r.hz) return;
    const delta=TedEngine.center(r,s.t,s.x)-s.x;
    const f=r.hz*(delta*r.dir>0?.89:1.08);
    const intensity=.092/(.57+Math.abs(delta)*.6);
    tone(f,f*(.93+.1*Math.sin(s.t*r.freq)),.59,intensity,r.key==='f'?'sine':'triangle');
    if(r.key==='f' && Math.abs(delta)<.42) tone(1720,1660,.46,.115);
    if('tbagun'.includes(r.key)) {
      for(let pulse=0;pulse<3;pulse++) tone(f*.73,f*.6,.12,intensity*.83,'triangle',pulse*.096);
    }
    if('ms'.includes(r.key)) tone(f*1.6,f*1.28,.29,intensity*.39,'sawtooth');
    if('ykjo'.includes(r.key)) tone(430,480,.18,intensity*.42,'square');
    if(r.key==='p'||r.key==='h') tone(f*6,f*9,.31,intensity);
    if(r.hz<180) tone(f*1.6,83,.41,intensity*.48,'noise');
  }
  return {unlock,play,environment};
};

