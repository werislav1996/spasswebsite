(function(){
'use strict';
const dialogue={"start": [0.0, 5.3365, "Willkommen im Rex. Die Türen bleiben bis zum Ende der Vorstellung geschlossen."],
"power": [5.4365, 4.48694, "Stromversorgung wiederhergestellt. Die Vorführung beginnt."],
"ted": [10.02344, 3.26644, "Achtung. Ted ist aus dem Keller entwischt."],
"boss": [13.38987, 4.50038, "Premiere im grossen Saal. Bitte bleiben Sie auf Ihren Plätzen."],
"gondola": [17.99025, 3.50369, "Letzte Bergbahn. Bitte jetzt einsteigen."],
"escape": [21.59394, 3.6885, "Die Vorstellung ist zu Ende. Gute Heimfahrt."],
"martin0": [25.38244, 1.75406, "Ist der Burger noch für mich?"],
"martin1": [27.2365, 2.03094, "Ich habe doch nur Pause gemacht!"],
"lara0": [29.36744, 1.84894, "Dein Platz ist noch frei."],
"lara1": [31.31638, 2.86825, "Ich weiss, wo du dich versteckst."],
"diana0": [34.28462, 2.69975, "Mach Platz! Ich habe Vortritt!"],
"diana1": [37.08438, 1.78662, "Jetzt gibt es kein Zurück mehr."],
"secret": [38.971, 4.51819, "Drei Rollen. Ein Film. Und niemand hat überlebt."],
"lost": [43.58919, 2.48119, "Wir sehen uns bei der nächsten Vorstellung."]};
Rex.dialogue=dialogue;
class Sound{
  constructor(settings){
    this.opts=settings;this.song=new Audio();this.song.preload='none';this.title='Eigener Instrumentaltrack';
    this.playing=new Set();this.serial=0;this.airAt=0;this.scanAt=0;this.step=0;
    this.beat=0;this.next=0;this.external=false;
    this.song.onended=()=>{this.external=false};
    this.song.onerror=()=>{this.external=false};
    if(window.REX_LOCAL_TRACK){this.song.src=window.REX_LOCAL_TRACK;this.title='Abracadavre · lokal'}
  }
  unlock(){
    if(!this.c){
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      const c=this.c=new AC();
      this.voices=c.createGain();
      this.voiceBank=fetch('voices.wav').then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)).catch(()=>null);
      this.fx=c.createGain();this.music=c.createGain();
      const comp=c.createDynamicsCompressor();this.fx.connect(comp);this.voices.connect(comp);this.music.connect(comp);comp.connect(c.destination);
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
    for(const [bus,key] of [[this.fx,'effects'],[this.music,'music'],[this.voices,'voices']])bus.gain.setTargetAtTime(this.opts.mute?0:this.opts[key]/100,this.c.currentTime,.018)
  }
  pause(reset=false){
    this.song.pause();if(reset){
      this.serial++;
      for(const a of this.playing)a.node.stop();
      this.playing.clear();this.next=this.scanAt=this.airAt=this.step=0;
      this.external=false;if(this.song.src)this.song.currentTime=0;this.beat=0}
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
  // Coordinates are listener-relative. The active sources follow turns and movement.
  position(node,m,source){
    const dx=source.x-m.player.x,dz=source.z-m.player.z,a=m.player.yaw;
    const x=dx*Math.cos(a)+dz*Math.sin(a),z=dz*Math.cos(a)-dx*Math.sin(a);
    const y=Rex.height(source.z,source.x)-Rex.height(m.player.z,m.player.x);
    if(node.positionX){
      const t=this.c.currentTime;
      node.positionX.setTargetAtTime(x,t,.027);node.positionY.setTargetAtTime(y,t,.027);node.positionZ.setTargetAtTime(z,t,.027);
    }else node.setPosition(x,y,z);
  }
  playSample(m,source,buffer,bus,level,rate,offset,length,filterHz,pa=false){
    const c=this.c,node=c.createBufferSource(),gain=c.createGain(),filter=c.createBiquadFilter();
    const item={source,node,gain,filter};
    node.buffer=buffer;node.playbackRate.value=rate;
    gain.gain.value=level;filter.type='lowpass';filter.frequency.value=filterHz;
    node.connect(filter);filter.connect(gain);
    if(source){
      const pan=c.createPanner();item.pan=pan;
      pan.panningModel=bus===this.voices?'HRTF':'equalpower';pan.refDistance=3.4;pan.rolloffFactor=.61;
      this.position(pan,m,source);gain.connect(pan);pan.connect(bus);
    }else gain.connect(bus);
    if(pa){
      const echo=c.createDelay(.3),wet=c.createGain();
      echo.delayTime.value=.13;wet.gain.value=.22;
      gain.connect(echo);echo.connect(wet);wet.connect(bus);
    }
    this.playing.add(item);
    node.onended=()=>{this.playing.delete(item)};
    if(bus===this.fx){
      const len=length/rate;
      gain.gain.setValueAtTime(level,c.currentTime);
      gain.gain.exponentialRampToValueAtTime(.0001,c.currentTime+len);
    }
    node.start(0,offset,length);
    return item;
  }
  speak(m,key,source=null){
    const clip=dialogue[key];if(!clip||!this.c||!this.opts.voices||this.opts.mute)return;
    const stamp=++this.serial;
    this.voiceBank.then(buffer=>{
      if(!buffer||stamp!==this.serial||this.opts.mute)return;
      if(this.line&&this.playing.has(this.line))this.line.node.stop();
      this.line=this.playSample(m,source,buffer,this.voices,source?1.3:.85,source?.86:.975,clip[0],clip[1],source?2450:3650,!source);
    });
  }
  ambience(m){
    if(this.opts.mute)return;
    const c=this.c,now=c.currentTime;
    if(now<this.scanAt)return;
    this.scanAt=now+.055;
    for(const sound of this.playing)if(sound.pan)this.position(sound.pan,m,sound.source);
    const step=Math.floor((m.stride||0)/Math.PI);
    if(step!==this.step){
      this.step=step;
      const snow=m.room===0||m.room===2;
      this.noise(snow?3200:780,.19,snow?.13:.21);this.tone(snow?89:109,42,.11,.08);
    }
    if(!m.effects.freeze)for(const e of m.enemies){
      if(!e.inside||Rex.dist(m.player,e)>15)continue;
      const beat=Math.floor(e.walk/(e.type===3?2.1:3.14));
      if(beat===e.heard)continue;e.heard=beat;
      if(this.playing.size>13)continue;
      const clear=m.clear(m.player,e);
      this.playSample(m,e,this.buf,this.fx,clear?.34:.17,e.type===3?1.43:.83,Math.random()*.48,.21,clear?1050:360);
    }
    if(now>this.airAt){
      this.airAt=now+1.32;
      const outside=m.room===0||m.room===2;
      this.noise(outside?490:170,1.25,outside?.075:.033);
      if(m.power&&m.room===4)for(let i=0;i<13;i++)this.noise(1920,.063,.024,.1*i);
    }
  }
  cue(e,m){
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
        else if(e.kind==='perk'){
          this.noise(6500,.54,.085);
          chime([[262,330,392,523,659],[392,493,587,493],[294,370,440,587],[196,262,330,392],[440,554,659,880]][e.id]);
        }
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
      case 'knock':if(e.source&&this.c&&!this.opts.mute)this.playSample(m,e.source,this.buf,this.fx,.5,.73,.08,.33,1150);else this.noise(1150,.18,.26);this.tone(118,52,.26,.16);break;
      case 'sprint':
        if(this.c&&!this.opts.mute)this.playSample(m,e.source,this.buf,this.fx,.23,.5,0,.51,2100);
        this.tone(76,250,.62,.12,'sawtooth');break;
      case 'arrive':if(e.typeId===3){
        this.tone(127,332,.29,.21,'triangle');this.tone(332,86,.67,.24,'triangle',.26);this.noise(520,.94,.24);
      }else{this.tone([108,178,152][e.typeId],52,.94,.12,'triangle');this.noise(390,1,.21)}
      break;
      case 'end':if(e.status==='escaped')chime([261,330,392,523]);else this.tone(180,29,2,.35,'triangle');break;
    }
  }
  tick(m){
    if(!this.c)return;
    this.ambience(m);
    if(this.external||this.c.currentTime<this.next||m.silent&&m.countdown===0)return;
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
