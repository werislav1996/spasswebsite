'use strict';
// Eigene Web-Audio-Stimmen. Geräusche werden aus kurzen gefilterten
// Rauschimpulsen, Tonhöhenhüllkurven und räumlichen Reflexionen aufgebaut.
L4.sound=function sound(settings) {
  let ctx,fx,music,noise,echo,wind,roof,room,listener,master,beat=0,nextBeat=0,nextBreath=0,signal=0;
  function init(){
    if(ctx){ctx.resume().catch(()=>{});return;}
    if(!globalThis.AudioContext)return;
    ctx=new AudioContext();
    master=ctx.createDynamicsCompressor();master.threshold.value=-15;master.ratio.value=7;
    master.connect(ctx.destination);
    const bus=()=>{const node=ctx.createGain();node.connect(master);return node;};
    fx=bus();music=bus();
    noise=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate);
    const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    echo=ctx.createConvolver();
    const tail=ctx.createBuffer(2,ctx.sampleRate*1.43,ctx.sampleRate);
    for(let i=0;i<2;i++){
      const data=tail.getChannelData(i);
      for(let j=0;j<data.length;j++) data[j]=(Math.random()*2-1)*(1-j/data.length)**3*(j<1300?.13:1);
    }
    echo.buffer=tail;
    room=ctx.createGain();echo.connect(room);room.connect(fx);
    function weather(type,hz){
      const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
      s.buffer=noise;s.loop=true;f.type=type;f.frequency.value=hz;g.gain.value=0;
      s.connect(f);f.connect(g);g.connect(fx);s.start();return g;
    }
    wind=weather('lowpass',280);roof=weather('bandpass',2050);
    mix();
  }
  function mix(){
    if(!ctx)return;
    fx.gain.setTargetAtTime(settings.effects/100,ctx.currentTime,.035);
    music.gain.setTargetAtTime(settings.music/100,ctx.currentTime,.035);
  }
  function voice(type,hz,to,duration,volume,pos,delay=0,score=false){
    if(!ctx||ctx.state==='suspended')return;
    let bus=score?music:fx;
    const t=ctx.currentTime+delay,g=ctx.createGain();
    if(pos&&listener&&!score){
      const dx=pos.x-listener.x,dz=pos.z-listener.z,d=Math.hypot(dx,dz);
      if(d>64)return;
      volume/=1+d*.19;
      if(d>.6){
        const pan=ctx.createStereoPanner();
        pan.pan.value=(dx*Math.cos(listener.yaw)+dz*Math.sin(listener.yaw))/d;
        pan.connect(bus);bus=pan;
      }
    }
    const source=type==='noise'?ctx.createBufferSource():ctx.createOscillator();
    let freq;
    if(type==='noise'){
      source.buffer=noise;source.loop=true;
      const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.8;
      freq=filter.frequency;source.connect(filter);filter.connect(g);
    }else{source.type=type;freq=source.frequency;source.connect(g);}
    freq.setValueAtTime(hz,t);freq.exponentialRampToValueAtTime(to,t+duration);
    const attack=score?Math.min(.4,duration*.14):Math.min(.012,duration*.08);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(Math.max(.0001,volume),t+attack);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    g.connect(bus);if(!score&&volume>.054)g.connect(echo);
    if(type==='noise')source.start(t,Math.random());else source.start(t);
    source.stop(t+duration+.015);
  }
  const bang={
    pistol:[174,4600,.33],dual:[191,5100,.29],uzi:[121,3250,.21],m16:[166,2800,.42],
    pump:[102,1750,.68],auto:[114,2150,.53],mini:[205,3800,.74],turret:[91,2400,.32]
  };
  const accents={springer:[620,125,.65],faenger:[165,998,.98],blaeh:[78,48,1.2],koloss:[120,31,1.6],trauernde:[415,368,1.94],common:[172,61,.45]};
  function play(e){
    const v=(...a)=>voice(...a.slice(0,5),e,a[5]);
    const tone=(hz,to,d,amp,delay)=>v('sine',hz,to,d,amp,delay);
    const hiss=(hz,to,d,amp,delay)=>v('noise',hz,to,d,amp,delay);
    switch(e.kind){
      case 'shot':{
        const [h,f,t]=bang[e.weapon]||bang.pistol;
        tone(h*1.6,38,t*.77,.83);hiss(f,270,t,.96);hiss(9700,1100,.075,.48);
        v('triangle',h*3,h*.41,t*.44,.26);hiss(4300,6600,.095,.19,.064);
        if(e.weapon==='pump'){hiss(790,3300,.18,.36,.31);tone(310,115,.1,.19,.46);}
        break;
      }
      case 'step':{
        const hz=({steel:1780,snow:2600,grass:1800,wood:465,tile:1260,gravel:3480,asphalt:1020})[e.mat]||765;
        hiss(hz,240,.19,.17);tone(e.mat==='wood'?127:85,45,.13,.12);break;
      }
      case 'beep':tone(1390,1260,.09,.23);break;
      case 'alarm':signal=ctx?.currentTime||0;break;
      case 'explosion':tone(117,25,1.7,1.2);hiss(1700,110,2,1.2);hiss(6200,180,1,.52,.17);break;
      case 'down':case 'hit':case 'blood':case 'grab':hiss(550,170,.28,.44);tone(136,48,.27,.2);break;
      case 'door':case 'task':hiss(320,100,.9,.67);tone(80,54,.52,.5);hiss(2000,660,.18,.24,.22);break;
      case 'pickup':case 'switch':case 'reload':{
        const t=e.kind==='reload'?.37:.083;
        hiss(3300,1180,.13,.32);tone(451,187,.08,.12);
        hiss(1150,4100,.19,.33,t);hiss(3440,610,.115,.31,t+.12);break;
      }
      case 'revive':case 'heal':hiss(1800,660,.77,.26);tone(261,329,.35,.12);tone(392,392,.57,.08,.16);break;
      case 'shove':case 'throw':hiss(1650,164,.32,.53);break;
      case 'fire':case 'foam':case 'burst':hiss(2150,560,1.55,.54);break;
      case 'glass':for(let i=0;i<8;i++)tone(2100+Math.random()*2420,1000,.42,.085,i*.036);hiss(9200,3800,.7,.52);break;
      case 'impact':hiss(3400,400,.12,.13);if(['steel','metal'].includes(e.mat))tone(1429,980,.33,.14);break;
      case 'warn':case 'horde':{
        const [f,to,d]=accents[e.enemy]||accents.common;
        v('sawtooth',f,to,d,.08);v('triangle',f*1.49,to*1.55,d,.16,.05);hiss(f*2,to*3,d,.53);
        if(e.kind==='horde'){hiss(1180,380,2.8,.6,.17);tone(90,38,2,.63);}
        break;
      }
    }
  }
  function tick(s,p,map,events){
    if(!ctx)return;
    const now=ctx.currentTime,inside=map.indoor(p.x,p.z),tunnel=[2,6,10].includes(s.level)&&inside;
    listener=p;
    for(const e of events)play(e);
    room.gain.setTargetAtTime(tunnel?.64:inside?.32:.064,now,.09);
    wind.gain.setTargetAtTime((inside?.08:.27)*(1+.23*Math.sin(now*1.7)),now,.34);
    roof.gain.setTargetAtTime(s.level>=8?.008:inside?.021:.046,now,.33);
    if(s.alarm>0&&now>=signal){
      voice('square',820,940,.34,.056);voice('sine',1190,1190,.31,.1);signal=now+.51;
    }
    if((p.down||p.hp+p.temp<30)&&now>=nextBreath){
      voice('noise',610,1090,.77,.35);voice('sine',85,41,.18,.57);voice('sine',79,38,.16,.51,null,.19);
      nextBreath=now+(p.down?.65:1.05);
    }
    if(now>=nextBeat){
      const i=s.intensity||0, n=beat++, f=([36.71,38.89,32.70,41.20])[s.level%4];
      const note=(hz,to,d,amp,type='triangle',delay=0)=>voice(type,hz,to,d,amp,null,delay,true);
      if(n%4===0){
        note(f,f*.986,4.8,.22,'sine');note(f*3,f*3.03,3.1,.067);
        note(f*4.01,f*4,4,.045);
        if(n%32===0&&!inside&&s.level<8)voice('sine',405,723,4,.035);
      }
      if(s.boss){
        const low=f*[1,1,1.059,1.5,1,1,1.26,1.059][n%8];note(low*2,low,.39,.33);note(low*3,low*1.48,.42,.1,'sawtooth');
      }else if(i>.28){
        note(f*[2,2,3,2,2.12,2,3,3.17][n%8],f,.5,.25*i);
        if(i>.56)note(141,38,.27,i*.33,'sine');
      }else if(n%8===5)note(f*(n%16===5?8:6.35),f*6,3.8,.027,'sine');
      nextBeat=now+(s.boss?.245:.72-.43*i);
    }
  }
  return {init,mix,tick,stop(){if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{});},click(){voice('noise',1800,280,.12,.18);}};
};
