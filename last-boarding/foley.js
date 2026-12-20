'use strict';
// The two-argument bank is also used by four other games. Only Last Boarding
// opts into the new renderer and mixer, for both the workshop and the mission.
(()=>{
const assets=new WeakMap();
window.boardingFoley=function(ctx,output,arsenal=false){
  if(arsenal)return weaponMixer(ctx,output);
  const rate=32000,tau=2*Math.PI;
  // Tone, decay, sharpness, secondary impact, weight, colour of the closing click.
  const timbres=[
    [108,.184,.75,.031,.94,1430],[153,.107,.88,.019,.67,2010],
    [88,.273,.96,.086,1.08,1120],[71,.34,.74,.109,1.22,895],
    [101,.211,.58,.046,.99,1240],[175,.092,.69,.016,.61,2370],
    [134,.138,.99,.025,.74,1740],[119,.157,.84,.036,.88,2570],
    [162,.125,.8,.018,.69,1930],[73,.295,.9,.094,1.21,917],
    [86,.249,1,.067,1.14,1120],[94,.166,.66,.042,.99,990],
    [82,.222,.7,.058,1.08,1190],[149,.117,.82,.023,.74,1810],
    [77,.36,1.08,.079,1.36,1570]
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
  function render(id,variant,quiet=false){
    const key=id*6+variant+(quiet?3:0);
    if(cache.has(key))return cache.get(key);
    const [base,length,edge,click,weight,ring]=timbres[id],random=rand(45901+key*6971);
    const decay=quiet?length*.59:length;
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
      // The gold edition has a second low-mid voice that survives small speakers.
      const gold=id===14?.56*Math.sin(phase*4.08)*Math.exp(-t*22)+.54*(mid-low)*Math.exp(-t*8):0;
      const voice=quiet?.07*snap+.73*thud+.18*air+.69*tick+.21*double:
        snap+thud+air+tick+double+gold;
      data[i]=Math.tanh(voice*1.28)*attack*fade;
      peak=Math.max(peak,Math.abs(data[i]));previous=w;
    }
    const scale=(quiet?.29:.61)*weight/peak;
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
  function play(id,place,distance=0,pan=0,quiet=false){
    if(ctx.state!=='running'||alive.size>=24)return;
    const variation=counts[id]++%3,away=distance>0;
    const strength=away?.62/(1+.105*distance):1;
    const speed=.982+Math.random()*.036;
    source(render(id,variation,quiet),strength,speed,pan,distance);
    if(!away||alive.size<10)source(room(place),spaces[place][4]*strength*timbres[id][4]*(quiet?.22:id===14?1.27:1),speed,0,0);
  }
  const accents={
    cloth:[.16,380,.14,.82],out:[.094,940,.22,.42],in:[.107,660,.31,.47],
    snap:[.136,1570,.32,.33],pop:[.39,163,.59,.16],star:[.45,905,.3,.015]
  };
  function cue(id,action){
    if(ctx.state!=='running'||alive.size>=24||!accents[action])return;
    const [len,hz,volume,hiss]=accents[action];
    const key=action;
    if(!cache.has(key)){
      const b=ctx.createBuffer(1,Math.ceil(rate*len),rate),data=b.getChannelData(0),random=rand(hz);
      let low=0;
      for(let i=0;i<data.length;i++){
        const t=i/rate,q=t/len,n=random();low+=.22*(n-low);
        const wave=tau*hz*t*(action==='pop'?1-.42*q:1);
        const ring=Math.sin(wave)+.42*Math.sin(wave*1.502);
        const lag=.28;
        const tap=Math.exp(-q*9)+.53*Math.exp(-Math.abs(q-lag)*38);
        const envelope=action==='cloth'?Math.sin(q*Math.PI):action==='star'?Math.exp(-q*3):tap;
        data[i]=Math.tanh((ring*(1-hiss)+hiss*(n+low*3))*envelope)*Math.min(1,i/32,(1-q)*48);
      }
      cache.set(key,b);
    }
    source(cache.get(key),volume,1.16-timbres[id][4]*.19,0,0);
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
  return {play,stop,duck,warm,cue};
};
// Each row follows the permanent weapon ID. The pressure front, low chest
// resonance, phone-band bark and steel strike can be tuned independently.
// Hz, decay seconds, crack, port Hz, bark, air, steel Hz, action, peak
const voices=[
  [105,.184,.95,458,.56,.77,1540,.58,.70], // TED-AR
  [151,.107,.72,635,.49,.45,2150,.48,.59], // MIAU-7
  [ 83,.302,1.24,317,.68,.93,1140,.82,.81], // TED-VENTION
  [ 63,.363,1.05,252,.93,1.2, 881,1.1,.87], // BARRETTED
  [ 96,.212,.82,354,.82,.94,1210,.72,.75], // CAT-47
  [173,.096,.61,792,.42,.56,2390,.39,.57], // PAW-90
  [120,.148,.94,507,.67,.54,1730,.78,.66], // TED-45
  [114,.191,1.1,567,.74,.68,2670,.89,.73], // GOLDEN TED
  [157,.127,.83,624,.51,.59,1930,.63,.61], // SAMT-9
  [ 74,.302,.97,286,.63,1.6, 950,.96,.85], // DONNERPFOTE
  [ 86,.248,1.1,355,.57,1.4,1120,.98,.79], // KATER 12
  [ 92,.182,.78,371,.79,.96, 966,1.2,.76], // ATLAS B7
  [ 81,.215,.87,296,.87,1.1,1160,1.1,.80], // FELIX MAX
  [142,.118,.82,711,.57,.42,1840,.51,.61], // LYNX 3
  [ 72,.354,1.3,338,1.02,.93,1530,1.2,.91], // DESERT EAGLE GOLD
  [115,.165,.89,493,.63,.67,1610,.63,.69], // AERO-C
  [135,.138,1.1,585,.58,.62,1840,.61,.68], // FÉLIN F1
  [108,.182,1.0,427,.62,.74,1380,.72,.71], // GATE-16
  [ 85,.237,.89,328,.85,.97,1060,.86,.78], // FALKE
  [123,.156,.78,534,.56,.76,1720,.58,.68], // TATZE-21
  [127,.143,.69,476,.74,.58,1520,.66,.65], // UMPF-45
  [186,.081,1.2,886,.62,.36,2240,.87,.58], // MINI MIEZ
  [ 94,.268,.84,369,.71,.96,1290,.83,.79], // WACHT-2K
  [ 98,.217,1.2,448,.73,.82,1230,.73,.77], // MOND-21
  [106,.185,.86,405,.64,.83,1570,.92,.73], // AUGE H
  [ 89,.196,.92,343,.73,.91,1060,1.3,.77], // MOGGI 4
  [ 79,.273,1.1,312,.65,1.5,1070,.94,.82], // MURR-14
  [ 68,.316,.79,269,.81,1.7, 864,1.1,.83], // WESTERN 87
  [169,.105,1.1,730,.53,.54,2170,.81,.61]  // GLÖCKLI
];
// Pitch, blast width, transient, port resonance, steel. Independent noise
// streams and mic colours are baked in instead of just pitching one sample.
const takes=[
  [1,1,1,1,1],[.958,1.12,.84,1.16,.88],[1.052,.91,1.13,.83,1.18],
  [.981,.85,1.21,.96,.79],[1.027,1.08,.91,1.12,1.26],[.944,.98,.99,.89,1.11]
];
// First reflection, second and third arrival, tail length, return, diffusion, brightness.
const rooms={
  cabin:   [.006,.013,.026,.134,.17,.47,.27],
  indoor:  [.009,.022,.037,.194,.24,.64,.49],
  bridge:  [.015,.028,.041,.225,.22,.51,.62],
  tower:   [.013,.021,.033,.203,.18,.57,.41],
  terminal:[.028,.048,.081,.370,.23,.74,.48],
  hall:    [.037,.072,.122,.534,.29,.91,.38],
  apron:   [.102,.173,.267,.590,.13,.27,.24]
};
// Length, fundamental, mix gain, friction, second contact within the gesture.
const cues={
  cloth:[.16,380,.14,1,.69],out:[.133,940,.23,.59,.54],in:[.115,660,.32,.51,.18],
  shell:[.098,1190,.29,.54,.24],snap:[.143,1570,.35,.38,.39],dry:[.063,1860,.21,.26,.13],
  draw:[.192,525,.24,.74,.61],cycle:[.164,1140,.32,.62,.38],lock:[.126,790,.35,.35,.17],
  pop:[.39,163,.59,.16,.28],star:[.45,905,.3,.015,.28]
};
const hz=32000,tau=2*Math.PI,variants=takes.length;
function noise(seed){
  return ()=>{seed=Math.imul(seed,1664525)+1013904223|0;return seed/2147483648;};
}

function weaponAssets(ctx){
  // Workshop and gameplay share PCM data, never gain, ducking or voice state.
  const clips=new Map();
  let pending=new Set();
  function render(key){
    const variant=key%variants,id=Math.floor(key/variants/4),state=Math.floor(key/variants)%4;
    const quiet=state&1,held=state&2,gun=window.boardingGear?.[id];
    const [base,length,edge,port,bark,air,steel,action,level]=voices[gun?.handling?.voice??id];
    const [pitch,width,snap,tone,metal]=takes[variant],random=noise(6971*key+45173);
    const cycle=gun?.handling?.cycle??.104,manual=gun?.manual;
    const rapid=gun?.mode==='auto'||gun?.mode==='burst',mass=gun?.handling?.inertia??1;
    // Leave the end of a short cycle to the latch. Keep the full resonance
    // of a deliberate single shot, even on a short, light pistol.
    const decay=Math.min(length*width,rapid?gun.delay*1.22:Infinity)*(quiet?.59:1);
    const heavy=gun?.kind==='lmg',shells=gun?.kind==='shotgun';
    const rearAt=heavy?.285:gun?.kind==='pistol'?.25:.235;
    const extraction=manual?.008:cycle*rearAt,closing=manual||held?Infinity:cycle*.98;
    const lengthSec=Math.max(decay*1.42+.042,manual?0:cycle+.046);
    const buffer=ctx.createBuffer(1,Math.ceil(hz*lengthSec),hz),out=buffer.getChannelData(0);
    let pink=0,mid=0,bass=0,dc=0,previous=0,phase=0,pipe=0,peak=0;
    const f=tau*base*pitch/hz,p=tau*port*(1+.028*random())/hz;
    const striker=tau*steel*(1+.053*random()),front=(quiet?.0026:.001)*(.72+.28*mass);
    const seatRate=rapid?Math.max(110,2/Math.max(.009,gun.delay-closing)):heavy?87:134;
    const body=.68+.35*mass,impact=(quiet?1.03:.9)*action*metal;
    const slap=(shells?.009:heavy?.005:.0038)*(1+.18*random());
    const bodyRate=Math.exp(-5.25/(hz*decay)),airRate=Math.exp(-3.89/(hz*decay));
    const portRate=Math.exp(-8.4/(hz*decay)),crackRate=Math.exp(-1/(hz*front*3.4));
    const dropRate=Math.exp(-1/(hz*front*5.1));
    let bodyEnv=1,airEnv=1,portEnv=1,crackEnv=1,drop=1;
    for(let i=0;i<out.length;i++){
      const t=i/hz,n=random();
      pink+=.71*(n-pink);mid+=.244*(pink-mid);bass+=.071*(mid-bass);dc+=.008*(bass-dc);
      phase+=f*(.79+drop*1.47+.18*mid);pipe+=p*(.87+.21*drop+.21*bass);
      // Bipolar muzzle pressure wave followed by turbulent gas and a short,
      // descending chest note. The uncorrelated mid-band survives phone speakers.
      const pulse=t/front,blast=(1-pulse)*Math.exp(-pulse);
      const crack=(1.17*blast+.67*(pink-mid)+.27*(n-previous))*crackEnv*edge*snap;
      const chest=(.46*Math.sin(phase)+2.43*(bass-dc)+.15*Math.sin(phase*1.62))*bodyEnv;
      const throat=(.54*Math.sin(pipe)+1.81*(mid-bass))*bark*tone*portEnv;
      const gas=(1.22*(mid-bass)+.37*(pink-mid)+1.36*(bass-dc))*air*airEnv;
      const echo=t-slap;
      const barkBack=echo<0?0:(.66*mid+.21*pink)*Math.exp(-echo*(shells?81:171));
      // Self loaders strike twice. A pistol locking open omits the closing
      // strike. The long manual strokes are instead cued by the simulation.
      const u=t-extraction,v=t-closing;
      const rear=u<0?0:(.24*(n-mid)+.13*Math.sin(striker*u))*Math.exp(-u*137);
      const seat=v<0?0:(.33*(pink-bass)+.22*Math.sin(striker*.73*v)+
        .12*Math.sin(striker*1.72*v))*Math.exp(-v*seatRate);
      // A suppressor attenuates muzzle pressure, not the action beside the ear.
      const bolt=(.87*rear+seat)*impact;
      const mix=quiet?.092*crack+.78*body*chest+.4*throat+.13*gas+.18*barkBack+bolt:
        1.1*crack+body*chest+throat+.91*gas+barkBack+bolt;
      out[i]=Math.tanh(1.24*mix)*Math.min(1,i/5,(out.length-i-1)/155);
      peak=Math.max(peak,Math.abs(out[i]));previous=n;
      bodyEnv*=bodyRate;airEnv*=airRate;portEnv*=portRate;crackEnv*=crackRate;drop*=dropRate;
    }
    // Retain extra low-mid weight on long, bass-heavy shots. Bright machine
    // pistols have much more slide noise relative to their short blast.
    const damped=gun?.power===3?.73:base>168?.50:.61;
    const scale=level*(quiet?damped:1)/peak;
    for(let i=0;i<out.length;i++)out[i]*=scale;
    return buffer;
  }
  function room(name){
    const [a,b,c,len,,diffuse,colour]=rooms[name],buffer=ctx.createBuffer(2,Math.ceil(len*hz),hz);
    for(let side=0;side<2;side++){
      const data=buffer.getChannelData(side),random=noise(8423+buffer.length+side*7717);
      let air=0,low=0;
      for(let i=0;i<data.length;i++){
        const t=i/hz,u=t-a-side*.0014;
        if(u<0)continue;
        air+=colour*(random()-air);low+=.12*(air-low);
        const early=Math.exp(-u*162)+.73*Math.exp(-Math.abs(t-b+side*.002)*194)+
          .48*Math.exp(-Math.abs(t-c-side*.004)*137);
        const late=diffuse*Math.exp(-u*5.1/len);
        data[i]=Math.tanh((2.19*low+.5*air)*(.87*early+late))*Math.min(1,u*1180,(data.length-1-i)/170);
      }
    }
    return buffer;
  }
  function gesture(key){
    const [name,number]=key.split('/'),id=Number(number);
    const [len,freq,,grit,lag]=cues[name],steel=voices[id][6];
    const pitch=(.67+steel/4300)*(name==='shell'?1.27:1);
    const random=noise(freq*91+id*417);
    const b=ctx.createBuffer(1,Math.ceil(hz*len),hz),data=b.getChannelData(0);
    let low=0,mid=0;
    for(let i=0;i<data.length;i++){
      const t=i/hz,q=t/len,n=random();
      mid+=.41*(n-mid);low+=.093*(mid-low);
      const wave=tau*freq*pitch*t*(name==='pop'?1-.42*q:1);
      const strike=Math.exp(-q*15)+.71*Math.exp(-Math.abs(q-lag)*61);
      const ring=Math.sin(wave)+.42*Math.sin(wave*1.502);
      const slide=Math.sin(q*Math.PI)*(.78+mid);
      const envelope=name==='cloth'?slide:name==='star'?Math.exp(-q*3):strike;
      const rattle=(name==='cycle'||name==='draw'||name==='out')?.69*slide*(mid-low):0;
      data[i]=Math.tanh((ring*(1-grit)+grit*(n-mid+low*3))*envelope+rattle)*Math.min(1,i/14,(1-q)*48);
    }
    return b;
  }
  function clip(key){
    if(!clips.has(key))clips.set(key,typeof key==='number'?render(key):Object.hasOwn(rooms,key)?room(key):gesture(key));
    return clips.get(key);
  }
  // A set coalesces repeated loadouts. Prepare one buffer per idle task,
  // starting with the equipped suppressor settings and the immediate room.
  function next(){
    const key=pending.values().next().value;
    pending.delete(key);clip(key);
    if(pending.size)schedule();
  }
  function schedule(){
    if(window.requestIdleCallback)window.requestIdleCallback(next,{timeout:150});
    else setTimeout(next,33);
  }
  function queue(key){if(!clips.has(key))pending.add(key);}
  function warm(ids,place,quiet=[]){
    const backlog=pending;
    pending=new Set();
    queue(Object.hasOwn(rooms,place)?place:'terminal');
    for(let i=0;i<variants;i++){
      for(let k=0;k<ids.length;k++){
        const id=ids[k];
        if(!voices[id])continue;
        const key=(id*4+(quiet[k]?1:0))*variants+i;
        queue(key);
        if(window.boardingGear?.[id]?.kind==='pistol')queue(key+2*variants);
      }
    }
    for(const name in rooms)queue(name);
    // These four IDs cover every non-player role, with both attachment states.
    for(let i=0;i<variants;i++)for(const id of [6,5,4,3]){
      queue(id*4*variants+i);queue((id*4+1)*variants+i);
    }
    for(const id of ids)if(voices[id]){
      for(const name of ['cloth','out','in','snap','dry','draw'])queue(name+'/'+id);
      if(window.boardingGear?.[id]?.manual){queue('cycle/'+id);queue('lock/'+id);}
      if(window.boardingGear?.[id]?.kind==='shotgun')queue('shell/'+id);
    }
    for(const key of backlog)pending.add(key);
    if(!backlog.size&&pending.size)schedule();
  }
  return {clip,warm};
}
function weaponMixer(ctx,output){
  if(!assets.has(ctx))assets.set(ctx,weaponAssets(ctx));
  const {clip,warm}=assets.get(ctx);
  const bus=ctx.createGain(),reflections=ctx.createGain(),limiter=ctx.createDynamicsCompressor();
  reflections.connect(bus);bus.connect(limiter);
  limiter.threshold.value=-9;limiter.knee.value=6;limiter.ratio.value=9;
  limiter.attack.value=.002;limiter.release.value=.091;
  // Soft ceiling after compression also protects the first few milliseconds
  // of simultaneous attacks. Leave headroom for footsteps, radio and music.
  if(ctx.createWaveShaper){
    const ceiling=ctx.createWaveShaper(),curve=new Float32Array(2049);
    for(let i=0;i<curve.length;i++){
      const x=i/1024-1,a=Math.abs(x);
      curve[i]=a<.58?x:Math.sign(x)*(.58+.24*Math.tanh((a-.58)/.24));
    }
    ceiling.curve=curve;limiter.connect(ceiling);ceiling.connect(output);
  }else limiter.connect(output);

  // Reuse all routing nodes. Only the one-shot AudioBufferSourceNode itself
  // must be created for each start. A late ended event cannot free a new voice.
  const slots=Array.from({length:24},()=>{
    const slot={node:null,level:null,filter:null,stereo:null,priority:0,serial:0};
    slot.finish=e=>{
      if(slot.node!==e.target)return;
      slot.node.disconnect?.();slot.node=null;
    };
    return slot;
  });
  let serial=0;
  function release(slot){
    const n=slot.node;
    if(!n)return;
    n.onended=null;n.stop();n.disconnect?.();slot.node=null;
  }
  function reserve(priority){
    let victim=null;
    for(const slot of slots){
      if(!slot.node)return slot;
      if(slot.priority>priority)continue;
      if(!victim||slot.priority<victim.priority||slot.priority===victim.priority&&slot.serial<victim.serial)victim=slot;
    }
    return victim;
  }
  function start(slot,priority,buffer,volume,speed,pan,far,when,room=false){
    release(slot);
    if(!slot.level)slot.level=ctx.createGain();
    const output=room?reflections:bus;
    if(slot.output!==output){
      if(slot.output)slot.level.disconnect();
      slot.level.connect(output);slot.output=output;
    }
    const node=slot.node=ctx.createBufferSource();
    node.buffer=buffer;node.playbackRate.value=speed;
    let target=slot.level;
    if(pan&&ctx.createStereoPanner){
      if(!slot.stereo){slot.stereo=ctx.createStereoPanner();slot.stereo.connect(target);}
      slot.stereo.pan.value=Math.max(-1,Math.min(1,pan));target=slot.stereo;
    }
    if(far&&ctx.createBiquadFilter){
      if(!slot.filter){
        slot.filter=ctx.createBiquadFilter();slot.filter.type='lowpass';slot.filter.Q.value=-2;
      }else slot.filter.disconnect();
      slot.filter.frequency.value=Math.max(1050,8800/(1+far*.16));
      slot.filter.connect(target);target=slot.filter;
    }
    slot.level.gain.value=volume;slot.priority=priority;slot.serial=++serial;
    node.connect(target);node.onended=slot.finish;node.start(when);
  }
  // A shuffle bag per weapon, distance class and suppressor mode. Remote fire
  // never advances the player's sequence, even for an identical weapon.
  const order=new Uint8Array(voices.length*4*variants);
  const cursor=new Uint8Array(voices.length*4);
  order.fill(255);
  function take(group){
    const base=group*variants;
    if(!cursor[group]){
      const last=order[base+variants-1];
      for(let i=0;i<variants;i++)order[base+i]=i;
      for(let i=variants-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1)),tmp=order[base+i];
        order[base+i]=order[base+j];order[base+j]=tmp;
      }
      if(order[base]===last){order[base]=order[base+1];order[base+1]=last;}
    }
    const index=order[base+cursor[group]];
    cursor[group]=(cursor[group]+1)%variants;
    return index;
  }
  // A mobile unlock gesture and a trigger edge can arrive in the same task.
  // Wait for resume only for that fresh local shot. A pause, mute or a long
  // OS interruption must never replay accumulated fire on return.
  let waiting=false,generation=0,lastLocal=-Infinity;
  function play(id,place,distance=0,pan=0,quiet=false,event=null){
    if(!voices[id])return false;
    if(ctx.state!=='running'){
      if(!event||distance>0||waiting||!ctx.resume||ctx.state==='closed')return false;
      const token=generation,deadline=performance.now()+100,empty=event.empty;
      waiting=true;
      ctx.resume().then(()=>{
        if(generation!==token)return;
        waiting=false;
        if(ctx.state==='running'&&performance.now()<deadline)play(id,place,distance,pan,quiet,{empty});
      },()=>{if(generation===token)waiting=false;});
      return true;
    }
    const away=distance>0,priority=away?1+1/(1+distance):5;
    const direct=reserve(priority);
    if(!direct)return false;
    if(!Object.hasOwn(rooms,place))place='terminal';
    const group=id*4+(quiet?1:0),variant=take(group+(away?2:0));
    const locked=event?.empty&&window.boardingGear?.[id]?.kind==='pistol';
    const shot=clip((group+(locked?2:0))*variants+variant);
    const strength=away?.57/(1+.103*distance):1,speed=.989+Math.random()*.022;
    const at=ctx.currentTime,gun=window.boardingGear?.[id];
    // Keep the leading reflection on the first shot. Subsequent shots in
    // a burst send less energy into long rooms. Enemy shots have no say.
    const spacing=at-lastLocal;
    if(!away)lastLocal=at;
    start(direct,priority,shot,strength,speed,pan,distance,at);
    const roomPriority=away?0:3,tail=reserve(roomPriority);
    if(tail){
      const room=rooms[place],mass=gun?.handling?.inertia??1;
      const overlap=away?0:Math.max(0,1-spacing/(room[3]*.72));
      const send=(.64+.33*mass)*(quiet?.32:1)*(away?.65:1-.78*overlap);
      const wet=room[4]*strength*voices[id][8]*send;
      start(tail,roomPriority,clip(place),wet,speed*(1.13-.00117*voices[id][0]),0,0,at,true);
    }
    return true;
  }
  function cue(id,action){
    if(ctx.state!=='running'||!voices[id]||!Object.hasOwn(cues,action))return false;
    const slot=reserve(4);
    if(!slot)return false;
    start(slot,4,clip(action+'/'+id),cues[action][2],.984+Math.random()*.032,0,0,ctx.currentTime);
    return true;
  }
  function stop(){generation++;waiting=false;lastLocal=-Infinity;for(const slot of slots)release(slot);}
  function duck(on){
    bus.gain.setTargetAtTime(on?.67:1,ctx.currentTime,on?.023:.125);
    reflections.gain.setTargetAtTime(on?.35:1,ctx.currentTime,on?.009:.18);
  }
  return {play,stop,duck,warm,cue};
}
})();
