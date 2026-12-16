'use strict';
// Original, sample-free effects. One cached mono take per variation, one stereo return per space.
window.boardingFoley=function(ctx,output){
  const rate=32000,tau=2*Math.PI;
  // Tone, decay, sharpness, secondary impact, weight, colour of the closing click.
  const timbres=[
    [108,.184,.75,.031,.94,1430],[153,.107,.88,.019,.67,2010],
    [88,.273,.96,.086,1.08,1120],[71,.34,.74,.109,1.22,895],
    [101,.211,.58,.046,.99,1240],[175,.092,.69,.016,.61,2370],
    [134,.138,.99,.025,.74,1740],[119,.157,.84,.036,.88,2570]
  ];
  const spaces={
    cabin:[.009,.018,.031,.134,.15],bridge:[.015,.028,.041,.225,.21],
    hall:[.031,.062,.094,.44,.25],tower:[.013,.021,.033,.203,.16],
    terminal:[.028,.048,.081,.37,.2],apron:[.089,.153,.238,.59,.12]
  };
  const cache=new Map(),returns=new Map(),counts=new Uint8Array(timbres.length);
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-10;limiter.knee.value=7;limiter.ratio.value=5;
  limiter.attack.value=.002;limiter.release.value=.084;limiter.connect(output);
  const bus=ctx.createGain();bus.connect(limiter);
  const rand=seed=>()=>{seed=Math.imul(seed,1664525)+1013904223|0;return seed/2147483648;};
  function render(id,variant){
    const key=id*3+variant;
    if(cache.has(key))return cache.get(key);
    const [base,decay,edge,click,weight,ring]=timbres[id],random=rand(45901+key*6971);
    const buffer=ctx.createBuffer(1,Math.ceil(rate*(decay*1.55+.053)),rate);
    const data=buffer.getChannelData(0);
    let pink=0,mid=0,low=0,slow=0,previous=0,phase=0,peak=0;
    const freq=base*(1+.036*random()),after=click*(1+.11*random());
    for(let i=0;i<data.length;i++){
      const t=i/rate,w=random();
      pink+=.64*(w-pink);mid+=.205*(pink-mid);low+=.064*(mid-low);slow+=.009*(low-slow);
      phase+=tau*freq*(.65+1.68*Math.exp(-t*111)+.062*mid)/rate;
      const snap=(pink-.71*mid+.3*(w-previous))*Math.exp(-t*163)*edge;
      const thud=(.54*Math.sin(phase)+.19*Math.sin(phase*1.82)+2.9*(low-slow))*Math.exp(-t*5.3/decay);
      const air=(1.24*(mid-low)+.25*(pink-mid))*Math.exp(-t*3.74/decay);
      const u=t-after,v=t-.0067;
      const tick=u<0?0:Math.exp(-u*92)*(.23*(w-mid)+.13*Math.sin(tau*ring*u)+.068*Math.sin(tau*ring*1.77*u));
      const double=v<0?0:Math.exp(-v*132)*(.35*mid+.18*pink);
      const attack=Math.min(1,i/8),fade=Math.min(1,(data.length-1-i)/175);
      data[i]=Math.tanh((snap+thud+air+tick+double)*1.28)*attack*fade;
      peak=Math.max(peak,Math.abs(data[i]));previous=w;
    }
    const scale=.61*weight/peak;
    for(let i=0;i<data.length;i++)data[i]*=scale;
    cache.set(key,buffer);return buffer;
  }
  function room(name){
    if(returns.has(name))return returns.get(name);
    const [a,b,c,len]=spaces[name],buf=ctx.createBuffer(2,Math.ceil(rate*len),rate);
    for(let side=0;side<2;side++){
      const random=rand(8093+side*789+buf.length),out=buf.getChannelData(side);
      let colour=0,depth=0;
      for(let i=0;i<out.length;i++){
        const t=i/rate,u=t-a-side*.0027;
        if(u<0)continue;
        colour+=.52*(random()-colour);depth+=.117*(colour-depth);
        const early=Math.exp(-u*116)+.63*Math.exp(-Math.abs(t-b-side*.003)*138)+.42*Math.exp(-Math.abs(t-c+side*.002)*154);
        out[i]=Math.tanh((depth*2.9+.39*colour)*(.67*early+.72*Math.exp(-u*4.74/len)))*Math.min(1,u*620)*Math.min(1,(out.length-i)/240);
      }
    }
    returns.set(name,buf);return buf;
  }
  const alive=new Set();
  function source(buffer,volume,speed,pan,far){
    const node=ctx.createBufferSource(),gain=ctx.createGain();
    node.buffer=buffer;node.playbackRate.value=speed;gain.gain.value=volume;
    let tail=node;
    if(far){
      const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=Math.max(1400,6800/(1+far*.15));
      tail.connect(filter);tail=filter;
    }
    if(pan&&ctx.createStereoPanner){
      const p=ctx.createStereoPanner();p.pan.value=pan;tail.connect(p);tail=p;
    }
    tail.connect(gain);gain.connect(bus);alive.add(node);
    node.onended=()=>alive.delete(node);node.start();
  }
  function play(id,place,distance=0,pan=0){
    if(ctx.state!=='running'||alive.size>=24)return;
    const variation=counts[id]++%3,away=distance>0;
    const strength=away?.62/(1+.105*distance):1;
    const speed=.982+Math.random()*.036;
    source(render(id,variation),strength,speed,pan,distance);
    if(!away||alive.size<10)source(room(place),spaces[place][4]*strength*timbres[id][4],speed,0,0);
  }
  function stop(){
    for(const node of alive)node.stop();
    alive.clear();
  }
  function duck(on){bus.gain.setTargetAtTime(on?.67:1,ctx.currentTime,on?.023:.125);}
  // Prepare a single clip per idle callback, starting with the equipped pair.
  // Safari without requestIdleCallback uses short, spaced tasks during the intro.
  function warm(ids,place){
    const work=[()=>room(place)];
    for(const id of new Set([...ids,6,5,4,0,1,2,3,7])){
      for(let i=0;i<3;i++)work.push(()=>render(id,i));
    }
    for(const name of Object.keys(spaces))if(name!==place)work.push(()=>room(name));
    function next(){
      work.shift()();
      if(work.length)schedule();
    }
    function schedule(){
      if(window.requestIdleCallback)window.requestIdleCallback(next,{timeout:450});
      else setTimeout(next,90);
    }
    schedule();
  }
  return {play,stop,duck,warm};
};
