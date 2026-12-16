(function(){
'use strict';
class Sound{
  constructor(settings){
    this.opts=settings;this.song=new Audio();this.song.preload='none';this.title='Eigener Instrumentaltrack';
    this.beat=0;this.next=0;this.external=false;
    this.song.onended=()=>{this.external=false};
    this.song.onerror=()=>{this.external=false};
    if(window.REX_LOCAL_TRACK){this.song.src=window.REX_LOCAL_TRACK;this.title='Abracadavre · lokal'}
  }
  unlock(){
    if(!this.c){
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      const c=this.c=new AC();
      this.fx=c.createGain();this.music=c.createGain();
      const comp=c.createDynamicsCompressor();this.fx.connect(comp);this.music.connect(comp);comp.connect(c.destination);
      this.buf=c.createBuffer(1,c.sampleRate*1.3,c.sampleRate);
      const data=this.buf.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      this.bus=c.createGain();this.bus.gain.value=.29;this.bus.connect(this.music);
      c.createMediaElementSource(this.song).connect(this.bus);this.update();
    }
    if(this.c.state!=='closed')this.c.resume().catch(()=>{});
  }
  select(file){
    if(!file)return;
    if(this.local)URL.revokeObjectURL(this.local);
    this.local=URL.createObjectURL(file);this.song.src=this.local;this.title=file.name;
    if(this.external)this.playSong();
  }
  playSong(){
    if(!this.song.src)return;
    this.external=true;this.song.play().catch(e=>{if(e.name!=='AbortError')this.external=false});
  }
  update(){
    if(!this.c)return;
    for(const [bus,key] of [[this.fx,'effects'],[this.music,'music']])bus.gain.setTargetAtTime(this.opts.mute?0:this.opts[key]/100,this.c.currentTime,.018)
  }
  pause(reset=false){
    this.song.pause();if(reset){this.external=false;if(this.song.src)this.song.currentTime=0;this.beat=0}
    if(this.c)this.c.suspend().catch(()=>{});
  }
  resume(){this.unlock();if(this.external)this.playSong()}
  tone(start,end,len,amp,type='sine',delay=0,music=false){
    if(!this.c||this.opts.mute)return;
    const c=this.c,t=c.currentTime+delay,o=c.createOscillator(),a=c.createGain();
    o.type=type;o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
    a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(amp,t+Math.min(.02,len*.18));
    a.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(a);a.connect(music?this.music:this.fx);o.start(t);o.stop(t+len+.01);
  }
  noise(freq,len,amp,delay=0){
    if(!this.c||this.opts.mute)return;
    const c=this.c,t=c.currentTime+delay,b=c.createBufferSource(),filter=c.createBiquadFilter(),a=c.createGain();
    b.buffer=this.buf;filter.type='lowpass';filter.frequency.value=freq;
    a.gain.setValueAtTime(amp,t);a.gain.exponentialRampToValueAtTime(.0001,t+len);
    b.connect(filter);filter.connect(a);a.connect(this.fx);b.start(t);b.stop(t+len);
  }
  cue(e){
    const chime=(ns)=>ns.forEach((v,i)=>this.tone(v,v*1.005,.48,.18,'triangle',i*.09));
    switch(e.type){
      case 'shot':{
        const size=[.68,1.15,.48,.57,.76,1.28,.84,1.1][e.id];
        this.noise(6200,.072,.36);this.noise(1320,.38*size,.46);
        this.tone(136/size,38,.23*size,.39,'triangle');
        this.tone(83,39,.18,.32);
        this.noise(980,.44,.102,.088);this.noise(590,.58,.064,.19);
        this.tone(e.id>=6?840:480,111,.102,.079,'square',.03);
        if(e.id>=4)this.tone(340+e.id*56,92,.26,.12,'triangle');
        if(e.target)this.tone(1020,520,.095,.082);break;
      }
      case 'hurt':this.noise(1000,.55,.5);this.tone(176,41,.55,.32);break;
      case 'buy':if(e.kind==='music'){this.playSong();break}
        if(e.kind==='door'||e.kind==='power'){this.noise(590,.81,.65);this.tone(75,33,.92,.32)}
        else if(e.kind==='perk'){this.noise(6500,.54,.085);chime([262,330,392,523,659])}
        else chime([311,466,622]);break;
      case 'round':this.tone(138,38,2,.39,'triangle');this.tone(173,40,2.5,.17,'triangle',.21);break;
      case 'drop':case 'ding':case 'clear':chime([440,659,880]);break;
      case 'switch':this.noise(2400,.19,.16);this.noise(4920,.083,.16,.12);this.tone(296,136,.09,.08,'triangle',.135);break;
      case 'reload':
        for(const [f,g] of [[.06,.08],[.22,.19],[.64,.27],[.75,.13],[.91,.16]]){
          const at=f*e.duration;
          this.noise(f<.4?3300:5900,.109,g,at);
          this.tone(510-f*150,132,.066,g*.45,'triangle',at);
          this.noise(710,.17,g*.62,at+.014);
        }break;
      case 'knock':this.noise(1150,.18,.26);this.tone(118,52,.26,.16);break;
      case 'sprint':this.tone(76,250,.62,.12,'sawtooth');break;
      case 'arrive':if(e.typeId===3){
        this.tone(127,332,.29,.21,'triangle');this.tone(332,86,.67,.24,'triangle',.26);this.noise(520,.94,.24);
      }else{this.tone([108,178,152][e.typeId],52,.94,.12,'triangle');this.noise(390,1,.21)}
      break;
      case 'end':if(e.status==='escaped')chime([261,330,392,523]);else this.tone(180,29,2,.35,'triangle');break;
    }
  }
  tick(m){
    if(!this.c||this.external||this.c.currentTime<this.next||m.silent&&m.countdown===0)return;
    const i=this.beat++%32,b=m.song?.171:.35;
    this.next=this.c.currentTime+b;
    if(i%4===0)this.tone(69,59,2,.12,'sine',0,true);
    if(i%8===0)this.tone(138,139,3,.066,'triangle',0,true);
    if(i%4===2)this.tone(70,31,.32,.17,'sine',0,true);
    if(m.song||i%4===0){
      const f=[220,261.63,329.6,311.1,220,207.65,164.81,196][m.song?i%8:i>>2];
      this.tone(f,f*.995,m.song?.38:1.8,.084,'triangle',0,true);this.tone(f*1.5,f*1.51,.51,.044,'sine',.055,true)
    }
  }
}
Rex.Sound=Sound;
})();
