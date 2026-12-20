import {climate} from './climate.js';
import {maps} from './maps.js';
// Synthesizer und Partitur von THE LAST CAN. Der Mixer liest die Spielwelt,
// besitzt aber weder Spielzeit noch eine Verbindung zum Zufall der Simulation.
const gainKeys=['master','music','effects','weapons','enemies','characters','ambient','ui'];
const unit=n=>Math.min(1,Math.max(0,n));
const hz=n=>440*2**((n-69)/12);
const random=(lo,hi)=>lo+Math.random()*(hi-lo);
const profiles={
  // Tempo, Puls, Bass, Streicher, Melodie, Grundton
  menu:    [101,.48,.8,.86,1,50],
  crew:    [109,.62,.8,.44,1,55],
  research:[83,.18,.5,.80,.68,53],
  build:   [87,.24,.58,.75,.6,50],
  early:   [108,.63,.81,.52,.82,50],
  mid:     [120,.82,1,.66,.88,50],
  late:    [130,1,1,.86,1,50],
  elite:   [135,1,1,.85,.95,48],
  boss:    [140,1,1,1,.93,45],
  final:   [148,1,1,1,1,43],
  win:     [117,.68,.9,.95,1,55],
  loss:    [65,0,.35,.75,.57,45]
};
// Dorisches Frage-Antwort-Motiv mit eigenen Kadenzen für Boss, Finale und Ausgang.
const themes={
  march:[[0,7,9,12,10,7,5,3],[2,5,7,9,7,5,2,-2],[0,3,7,10,12,15,14,12],[10,7,5,2,3,5,3,0]],
  boss:[[0,1,7,6,0,1,12,10],[5,3,1,0,-5,0,1,6],[7,8,15,13,12,10,8,7],[6,7,1,0,-5,1,-2,0]],
  final:[[0,7,1,6,12,7,13,6],[10,8,7,1,0,6,7,12],[0,3,6,9,12,15,18,13],[12,1,0,-5,6,3,1,0]],
  win:[[0,4,7,12,14,16,14,12],[7,9,12,16,19,16,12,7],[5,7,9,12,14,12,9,5],[7,11,14,12,7,4,2,0]],
  loss:[[12,10,8,7,3,5,3,0],[7,5,3,2,0,-2,-5,0]]
};
const changes={
  march:[[0,3],[-2,4],[5,4],[0,3],[3,4],[-2,4],[5,4],[7,3]],
  boss:[[0,3],[1,4],[0,3],[-2,4],[5,3],[3,4],[1,4],[-5,4]],
  final:[[0,3],[0,3],[6,3],[1,4],[0,3],[3,3],[6,3],[-5,4]],
  win:[[0,4],[5,4],[7,4],[0,4],[-3,3],[5,4],[7,4],[0,4]],
  loss:[[0,3],[-4,4],[-5,3],[0,3]]
};
const patterns=[[0,3,4,7,8,10,12,14],[0,2,4,6,9,10,13,15],[0,2,5,6,8,11,12,14],[0,3,4,6,8,9,12,15]];
const melodies=[0,2,-2,-3,5,1];
const terrain=['lowpass','highpass','lowpass','bandpass','lowpass','bandpass'];
const sceneFx={
  ui:[74,81],wave:[50,57,62],level:[62,69,74,77],event:[69,73,81],rare:[74,81,86],
  legend:[64,71,76,80,83,88],evo:[50,57,62,69,74,77,81,86],gold:[79,86,91],
  crate:[67,74,79],heal:[64,71,76],improve:[55,62,67,71],sell:[71,67,62],shield:[57,64,69,76],
  win:[55,62,67,71,74,79,83],loss:[57,53,50,45,38],victory:[60,67,70,72,79]
};
const group={
  weapon:'weapons',tower:'weapons',blast:'weapons',reload:'weapons',hit:'weapons',plate:'weapons',
  death:'enemies',enemy:'enemies',boss:'enemies',wood:'ambient',metal:'ambient',stone:'ambient',destroy:'ambient',
  step:'characters',skill:'characters',ouch:'characters',dodge:'characters',heal:'characters'
};
const delays={hit:.065,plate:.085,enemy:.105,death:.08,weapon:.043,tower:.068,blast:.083,xp:.063,scrap:.083,step:.17,shield:.2};
const keys=['weapon','tower','blast','reload','hit','plate','death','enemy','boss','wood','metal','stone','destroy',
  'step','skill','ouch','dodge','build','repair','break','xp','scrap',...Object.keys(sceneFx)];
export const sounds=keys;
// Für Schritte zählt der Belag an den Füssen. Eine Brücke liegt über dem Bach.
export function surface(map,x,y) {
  const roads=maps[map]?.roads||[];
  for(let i=roads.length-1;i>=0;i--){
    const {kind,points,width}=roads[i];
    for(let j=1;j<points.length;j++){
      const [ax,ay]=points[j-1],[bx,by]=points[j],dx=bx-ax,dy=by-ay;
      const f=unit(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1));
      if((x-ax-f*dx)**2+(y-ay-f*dy)**2<width*width*.25)return kind;
    }
  }
  return ['grass','stone','snow','metal','moss','stone'][map]||'grass';
}
export class AudioBus {
  constructor(){
    this.name='menu';this.map=0;this.levels={};this.last=new Map();
    this.burning=new Map();this.loops=new Map();this.sky=null;
    this.voices=0;this.position=0;this.next=0;this.paused=false;this.transpose=0;
  }
  // Für lokale Messungen kann ein OfflineAudioContext eingespeist werden.
  init(ctx) {
    if(this.ctx)return;
    this.ctx=ctx;this.bus={};
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-14;limiter.knee.value=14;limiter.ratio.value=8;
    limiter.attack.value=.003;limiter.release.value=.20;
    limiter.connect(ctx.destination);
    for(const key of gainKeys) {
      const node=this.bus[key]=ctx.createGain();
      node.gain.value=key==='master'?.68:key==='music'?.54:1;
      node.connect(key==='master'?limiter:key==='music'||key==='effects'?this.bus.master:this.bus.effects);
    }
    this.noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const samples=this.noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    this.mix(this.levels);
  }
  unlock(settings={}) {
    if(!this.ctx){
      const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
      if(!Audio)return;
      try{this.init(new Audio());}catch{return;}
    }
    this.mix(settings);this.resume();
  }
  mix(settings={}) {
    for(const key of gainKeys)if(Number.isFinite(settings[key]))this.levels[key]=unit(settings[key]);
    if(!this.ctx)return;
    const t=this.ctx.currentTime;
    for(const key of gainKeys)if(key in this.levels){
      const p=this.bus[key].gain;
      p.cancelScheduledValues(t);
      p.setTargetAtTime(this.levels[key],t,.025);
    }
  }
  // Lang gehaltene Stimmen werden bewegt und ausgeblendet, ohne die Phase
  // ihrer Schwingung bei jedem Schuss oder Renderbild neu zu starten.
  hold(id,key,wave,hz,level,pan=0,slew=.065) {
    const ctx=this.ctx,t=ctx.currentTime;
    if(!ctx||level<.0001||this.levels[key]===0)return;
    let a=this.loops.get(id);
    if(!a){
      if(this.loops.size>=14||this.voices>=86)return;
      const noise=['bandpass','highpass','lowpass'].includes(wave);
      const src=noise?ctx.createBufferSource():ctx.createOscillator();
      const tone=noise?ctx.createBiquadFilter():src;
      if(noise){src.buffer=this.noise;src.loop=true;src.connect(tone);tone.Q.value=.73;}
      tone.type=wave;tone.frequency.value=hz;
      const env=ctx.createGain(),stereo=ctx.createStereoPanner?.();
      env.gain.value=.00001;tone.connect(env);
      if(stereo){env.connect(stereo);stereo.connect(this.bus[key]);}
      else env.connect(this.bus[key]);
      src.onended=()=>{this.voices--;src.disconnect();tone.disconnect();env.disconnect();stereo?.disconnect();};
      this.voices++;src.start(t);
      a={src,tone,env,stereo};this.loops.set(id,a);
    }
    a.live=true;
    a.tone.frequency.setTargetAtTime(hz,t,slew);
    a.env.gain.setTargetAtTime(level,t,slew);
    if(a.stereo)a.stereo.pan.setTargetAtTime(Math.max(-1,Math.min(1,pan)),t,slew);
  }
  release(all=false) {
    for(const [id,a] of this.loops){
      if(!all&&a.live)continue;
      const t=this.ctx.currentTime;
      a.env.gain.setTargetAtTime(.00001,t,.035);
      a.src.stop(t+(all?0:.16));
      this.loops.delete(id);
    }
    if(all){this.burning.clear();this.sky=null;}
  }
  update(s,opts={}) {
    if(!this.ctx||this.paused||!s||!['fight','build'].includes(s.phase)||this.levels.master===0||this.levels.effects===0){
      this.release(true);return;
    }
    for(const a of this.loops.values())a.live=false;
    const {night,sun,wind,rain,snow,fog,storm}=this.sky=climate(s.map,s.time,s.blizzard);
    const weather=opts.weather===false?0:1;
    const windLevel=wind*weather;
    this.hold('wind','ambient','lowpass',370+windLevel*760-fog*165,.036+.115*windLevel+.018*night,Math.sin(sun)*.5,.3);
    this.hold('rain','ambient','highpass',6200-rain*1900,.052*rain*weather,.12,.24);
    this.hold('snow','ambient','bandpass',620+wind*615,.094*snow*weather,-.28,.23);
    this.hold('storm','ambient','lowpass',145+storm*140,.45*storm*weather,Math.cos(sun)*.46,.34);
    if(s.phase==='fight'){
      const now=this.ctx.currentTime;
      for(const [key,shot] of this.burning){
        const age=now-shot.t;
        if(age>.31){this.burning.delete(key);continue;}
        const {pan,volume,laser,started}=shot;
        const charge=unit((now-started)*2.7);
        this.hold(key,'weapons',laser?'triangle':'lowpass',laser?293+charge*172:910+charge*500,
          (laser?.046:.21)*volume*(.55+.45*charge),pan,.052);
        this.hold(key+'-high','weapons',laser?'sine':'bandpass',laser?583+charge*342:2500+charge*940,
          (laser?.023:.08)*volume,pan,.049);
      }
      const audible=(a)=>Math.hypot(a.x-s.hero.x,a.y-s.hero.y);
      // Drei Triebwerke und zwei Flugbahnen reichen auch bei dichter Staffel.
      const track=(a,i,rocket)=>{
        const dx=a.x-s.hero.x,dist=audible(a),pan=dx/(rocket?375:230);
        const id=(rocket?'rocket':'motor')+i, prev=this.loops.get(id);
        const elapsed=s.time-prev?.time;
        const velocity=rocket?-(Math.cos(a.angle)*dx+Math.sin(a.angle)*(a.y-s.hero.y))/Math.max(1,dist):
          elapsed>0?(prev.dist-dist+.3*(dx-prev.dx))/(elapsed*120):0;
        const approach=Math.max(-1,Math.min(1,velocity));
        const amp=(rocket?.132:.022)/(1+dist*.004);
        this.hold(id,'weapons',rocket?'bandpass':'triangle',
          rocket?930+320*approach+(a.life/a.maxLife)*815:144+i*17+18*approach,amp,pan,.046);
        const next=this.loops.get(id);
        if(next){next.dist=dist;next.dx=dx;next.time=s.time;}
      };
      const motors=(s.drones||[]).slice().sort((a,b)=>audible(a)-audible(b));
      motors.slice(0,3).forEach((a,i)=>track(a,i,false));
      (s.shots||[]).filter(a=>a.kind==='rocket').sort((a,b)=>audible(a)-audible(b)).slice(0,2).forEach((a,i)=>track(a,i,true));
    }else this.burning.clear();
    this.release();
  }
  scene(name,map=0) {
    if(name==='pause') {if(!this.paused)this.suspend();return;}
    // Eine offene Entscheidung darf den Kampftakt nicht durch das Menüthema ersetzen.
    if(name==='choice')return;
    if(!profiles[name])name='menu';
    if(name===this.name&&map===this.map)return;
    this.name=name;this.map=map>=0&&map<6?map:0;
    // Der Takt bleibt erhalten, bereits geplante Töne klingen aus.
    this.transpose=melodies[this.map];
    if(name==='win'||name==='loss')this.position=Math.ceil(this.position/16)*16;
  }
  suspend() {
    this.paused=true;this.release(true);
    if(this.timer){clearInterval(this.timer);this.timer=null;}
    if(this.ctx?.state==='running')this.ctx.suspend().catch(()=>{});
  }
  resume() {
    this.paused=false;
    if(!this.ctx)return;
    if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
    if(!this.timer){
      this.next=this.ctx.currentTime+.045;
      this.timer=setInterval(()=>this.pump(),50);
      this.pump();
    }
  }
  dispose() {
    this.release(true);
    clearInterval(this.timer);this.timer=null;
    if(this.ctx?.close)this.ctx.close().catch(()=>{});
    this.ctx=null;this.last.clear();
  }
  // Kurze Hüllkurve mit Filter und Panorama. Die Obergrenze gilt auch bei langen Frames.
  voice(key,t,wave,freq,end,duration,volume,pan=0,attack=.004,q=.85) {
    if(!this.ctx||this.voices>=86||!(volume>0))return;
    const ctx=this.ctx;
    const noise=wave==='lowpass'||wave==='highpass'||wave==='bandpass';
    const src=noise?ctx.createBufferSource():ctx.createOscillator();
    const f=noise?ctx.createBiquadFilter():src;
    if(noise){src.buffer=this.noise;src.loop=true;src.connect(f);f.Q.value=q;}
    f.type=wave;
    f.frequency.setValueAtTime(Math.max(18,freq),t);
    f.frequency.exponentialRampToValueAtTime(Math.max(18,end),t+duration*.83);
    const env=ctx.createGain();f.connect(env);
    env.gain.setValueAtTime(.00001,t);
    env.gain.exponentialRampToValueAtTime(volume,t+Math.min(duration*.36,attack));
    env.gain.exponentialRampToValueAtTime(.00001,t+duration);
    if(pan&&ctx.createStereoPanner){
      const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));
      env.connect(p);p.connect(this.bus[key]);
    }else env.connect(this.bus[key]);
    this.voices++;
    src.onended=()=>{this.voices--;src.disconnect();if(noise)f.disconnect();env.disconnect();};
    if(noise)src.start(t,Math.random()*1.7);else src.start(t);
    src.stop(t+duration+.01);
  }
  pump() {
    if(!this.ctx||this.paused||this.ctx.state!=='running')return;
    const now=this.ctx.currentTime;
    if(this.next<now-.1)this.next=now+.025;
    while(this.next<now+.16) {
      const p=profiles[this.name], step=15/p[0];
      this.score(this.next,this.position++,step);
      this.next+=step;
    }
  }
  score(t,n,step) {
    const name=this.name,map=this.map,[,drums,bass,pad,lead,root]=profiles[name];
    const motif=themes[name]?name:name==='elite'?'boss':'march';
    const i=n%16,bar=Math.floor(n/16)%32, phrase=Math.floor(bar/4), chords=changes[motif];
    const [b,third]=chords[bar%chords.length], base=root+this.transpose, chord=base+b;
    const note=(v,j,len,vol,wave='triangle',pan=0,att=.016,fine=1)=>{
      const f=hz(v)*fine;
      this.voice('music',t+j*step,wave,f,f,len*step,vol,pan,att);
    };
    const rhythm=patterns[(bar+phrase)%patterns.length];
    if(this.levels.music!==0&&this.levels.master!==0){
      if(i===0||i===8&&pad>.72) {
        [0,third,7].forEach((x,k)=>note(chord+x,k*.065,i===0?16:9,.048*pad,
          k===1?'sine':'triangle',(k-1)*.36,.23,k===1?1.003:.998));
      }
      if(i%4===0||((i===6||i===14)&&bass>.74)) {
        const low=chord-12+(i===6?7:i===14&&bar%2?10:0);
        note(low,0,i%4?2.25:4.2,.123*bass,'triangle',-.08);
        if(drums>.85)note(low-12,0,3,.07,'sine');
      }
      const ix=rhythm.indexOf(i);
      if(ix>=0 && (lead>.8 || ix%2===0 || bar%4===3) && !(bar%8===7&&i>10)) {
        const seq=themes[motif], degree=seq[bar%seq.length][ix];
        const melody=base+12+degree+(phrase===3&&ix>3?12:0);
        note(melody,0,ix===7?3.5:2.3,.08*lead,map===5?'sine':'triangle',.1);
        note(melody+12,.05,1.35,.017*lead,'sine',.24);
        if(bar%4===3&&ix<6)note(melody-12,.73,2.45,.027,'sine',-.4);
      }
      if(i%8===0||i===11&&drums>.58||i===14&&drums>.94)
        this.voice('music',t,'sine',145,37,.35,.23*drums);
      if(i%8===4&&drums>.3) {
        this.voice('music',t,'bandpass',2650,780,.21,.18*drums,-.16);
        this.voice('music',t,'triangle',212,100,.15,.09*drums);
      }
      if(i%4===2||i%2===0&&drums>.7||bar%4===3&&i>11)
        this.voice('music',t,'highpass',7800,4200,.055+(i===14?.07:0),.057*drums,.25);
      if(['research','mid','late','elite','boss','final'].includes(name)&&i%2===1)
        note(chord+12+[0,third,7,12][(i>>1)%4],0,1.4,.033,'sine',-.31);
    }
    if(this.levels.ambient!==0&&this.levels.effects!==0&&i%8===0) {
      const night=this.sky?.night||0;
      const windy=[640,5700,1150,850,450,310][map]*(1-.38*night);
      this.voice('ambient',t,terrain[map],windy,windy*random(.6,1.5),step*15,.071,(i===0?1:-1)*.32,step*4);
      if(bar%3===1&&i===0) {
        const f=[2100,135,1200,200,780,330][map]*(1-.54*night);
        this.voice('ambient',t+.3,map===3?'triangle':'sine',f,f*(map===4?.73:1.35),.55,.038,-.5,.10);
        this.voice('ambient',t+.62,'sine',f*.91,f*1.22,.41,.028,-.42,.10);
      }
    }
  }
  play(s,kind,at,index=0) {
    if(!this.ctx||this.paused||this.levels.master===0||this.levels.effects===0)return;
    const t=this.ctx.currentTime, key=group[kind]||'ui';
    if(this.levels[key]===0)return;
    const id=kind+(kind==='weapon'||kind==='tower'?index:'');
    if(t-(this.last.get(id)??-1)<(delays[kind]||.045))return;
    if(this.voices>55&&key!=='ui'&&key!=='characters'&&kind!=='boss')return;
    this.last.set(id,t);
    const p=s?.hero,dx=p&&at?at.x-p.x:0,dy=p&&at?at.y-p.y:0;
    const pan=Math.max(-.86,Math.min(.86,dx/475)), distance=Math.hypot(dx,dy);
    const volume=(kind==='tower'?.45:1)/(1+distance*.0026);
    const tune=random(.958,1.042);
    const a=(wave,f,end,dur,v,delay=0,attack=.003,q=.83)=>
      this.voice(key,t+delay,wave,f*tune,end*tune,dur,v*volume,pan,attack,q);
    const crack=(f=2800,span=.09,v=.35,delay=0)=>a('bandpass',f,f*.32,span,v,delay);
    const punch=(f=175,v=.3,d=.22)=>a('sine',f,39,d,v);
    const steel=(pitch=1400,delay=0)=>{
      a('triangle',pitch,pitch*.88,.075,.073,delay);crack(pitch*2,.053,.16,delay+.013);
    };
    if(kind==='weapon'||kind==='tower'){
      if((index===6||index===11)&&s?.phase==='fight'){
        const previous=this.burning.get(id);
        const continuing=previous&&t-previous.t<.31;
        this.burning.set(id,{t,started:continuing?previous.started:t,pan,volume,laser:index===11});
        if(continuing)return;
      }
      switch(index) {
        case 0:crack(2900,.144,.58);punch(221);steel(1740,.082);break;
        case 1:crack(4450,.066,.41);punch(187,.17,.09);break;
        case 2:crack(2250,.32,.7);punch(168,.44,.42);steel(740,.26);steel(990,.38);break;
        case 3:crack(3160,.1,.53);punch(258,.23,.15);a('triangle',451,155,.06,.08);break;
        case 4:crack(4100,.29,.7);punch(138,.37,.61);crack(1820,.41,.14,.21);steel(1280,.36);break;
        case 5:crack(2380,.105,.43);punch(165,.22,.13);steel(660,.036);break;
        case 6:a('lowpass',470,1920,.39,.36,0,.055);crack(341,.33,.35);break;
        case 7:punch(142,.4,.51);a('bandpass',570,4210,.68,.36,0,.039);a('sine',240,94,.68,.105);break;
        case 8:a('triangle',196,58,.24,.21);crack(1210,.19,.56);steel(820,.23);break;
        case 9:a('lowpass',540,64,.74,.76);punch(276,.47,.39);a('sine',1420,440,.88,.066,.035);break;
        case 10:for(let i=0;i<4;i++){crack(random(2200,5900),.058,.4,i*.036);a('sawtooth',816+i*350,158,.053,.069,i*.035);}break;
        case 11:a('sine',890,586,.21,.097,0,.028);a('triangle',432,398,.23,.084,0,.023);break;
        case 12:a('sawtooth',234,44,.37,.093);a('sine',720,109,.52,.165,.035);break;
        case 13:for(const f of [1860,2390,3625])a('sine',f,f*.98,.34,.064,(f-1800)*.000049);crack(7325,.19,.27);break;
        case 14:for(let i=0;i<3;i++)a('sine',165+i*68,555+i*20,.14,.142,i*.072);a('lowpass',976,376,.43,.36);break;
        case 15:crack(4780,.088,.38);a('triangle',577,215,.22,.147);steel(2630,.035);break;
        case 16:a('bandpass',470,2640,.51,.34,0,.1);a('sine',584,264,.36,.109,.31,.055);break;
        case 17:a('sawtooth',109,175,.34,.062);a('bandpass',1630,4510,.22,.2,0,.048,2);break;
        case 18:a('triangle',187,198,.42,.067,0,.05);a('sine',1280,330,.1,.135);break;
        case 19:a('sine',342,1110,.15,.105);a('triangle',180,369,.21,.051);break;
        case 20:steel(630);a('sine',971,1047,.12,.077,.18);break;
        case 21:for(let i=0;i<3;i++)a('sine',173+i*12,39,.59,.17,i*.043);crack(680,.32,.42);break;
        case 22:a('sine',290,2400,.72,.11,0,.40);a('highpass',800,7300,.78,.22,0,.32);break;
        case 23:a('triangle',82,162,.9,.135,0,.19);a('bandpass',4710,190,.95,.37,0,.13,3);break;
      }
      return;
    }
    if(sceneFx[kind]) {
      const tempo=kind==='ui'?.042:kind==='loss'?.24:kind==='evo'?.077:.096;
      for(const [i,n] of sceneFx[kind].entries()) {
        const f=hz(n);a('triangle',f,f,tempo*4,.101,tempo*i,.013);
        a('sine',f*2.01,f*2,tempo*2.8,.046,tempo*i+.012,.016);
      }
      return;
    }
    switch(kind) {
      case 'enemy':a('triangle',128+(index%7)*23,69+index*5,.28,.153);crack(610+(index%6)*420,.19,.265);break;
      case 'death':crack(1640+index*36,.16,.29);a('sine',197+index*12,51,.24,.12);break;
      case 'boss':for(let i=0;i<3;i++)a('sawtooth',110+index*4,54+index,.9,.094,i*.27,.083);punch(120,.43,.82);break;
      case 'blast':case 'destroy':punch(128,.41,.78);a('lowpass',2190,165,.8,.77);crack(3190,.38,.32,.12);break;
      case 'reload':steel(986);steel(1763,.16);crack(1130,.14,.28,.24);break;
      case 'plate':crack(5260,.041,.22);a('triangle',2340,3110,.09,.092);a('sine',3760,3030,.112,.057,.012);break;
      case 'hit':crack(950+index*16,.066,.27);punch(172,.145,.1);a('triangle',326,157,.072,.065,.015);break;
      case 'step':{
        const floor=surface(s?.map??index,at?.x||0,at?.y||0);
        if(['metal','tram','belt','energy'].includes(floor))steel(760);
        else if(floor==='bridge')a('triangle',298,129,.125,.115);
        else if(floor==='ice'||floor==='snow')crack(4750,.16,.21,.025);
        else if(floor==='stream'||this.sky?.rain>.52)a('highpass',1740,3550,.13,.093);
        const pitch=({dirt:1050,trail:870,snow:3450,moss:452,grass:715,bridge:1360,metal:2810,belt:2510,asphalt:1930})[floor]||1620;
        crack(pitch,.11,.24);punch(107,.087,.09);break;
      }
      case 'dodge':a('bandpass',3400,219,.24,.34,0,.04);break;
      case 'ouch':a('triangle',163+index*57,81+index*21,.24,.144);crack(890,.13,.32);break;
      case 'skill':a('sawtooth',72+index*28,369+index*113,.47,.08,0,.056);punch(147);steel(1600,.16);break;
      case 'build':case 'repair':for(let i=0;i<(kind==='build'?3:2);i++){steel(743+i*130,i*.13);crack(960,.1,.4,i*.13);}break;
      case 'metal':steel(1725);crack(1120,.15);break;
      case 'wood':a('triangle',365,112,.15,.193);crack(984,.19,.42);break;
      case 'stone':crack(1580,.2,.4);punch(142,.19,.23);break;
      case 'break':a('triangle',1430,73,.37,.14);crack(5430,.39,.44);break;
      case 'xp':a('sine',905,1582,.139,.066);break;
      case 'scrap':steel(2365);a('sine',1490,1344,.115,.064,.02);break;
    }
  }
}
