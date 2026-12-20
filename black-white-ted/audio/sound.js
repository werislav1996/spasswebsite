import {Band} from './band.js';
const arrangements=[
 [122,38,[0,0,3,0,7,6,3,-2]],[132,33,[0,7,0,1,0,6,1,-5]],[155,40,[0,12,7,10,0,-2,3,5]],
 [116,36,[0,3,7,10,8,3,2,-4]],[147,41,[0,1,4,7,6,4,1,0]],[119,35,[0,0,-1,6,0,3,1,-1]],
 [142,37,[0,3,5,6,7,3,6,-2]],[137,32,[0,12,7,11,6,3,1,-1]]
];
const whacks=['wood','clunk','clink','slide','crack','clink','clunk','wood2','wood','drawer','relay','clunk','door','clink','wood2','crack','creak','water','slide','relay','bell','keys','switch','cup'];
const scenery=['bell','engine','pass','keys','water','creak','switch','relay'];
const material={press:'door',jaws:'crack',spring:'creak',fan:'engine',arc:'relay',screen:'clink'};
export const channels={master:'Gesamt',music:'Musik',fight:'Kampf',room:'Umgebung',voices:'Stimmen',booth:'Kommentatoren',ui:'Menü'};
export class Sound{
 constructor(s){this.s=s;this.beat=0;this.bus={};this.next=0}
 wake(){
  if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
  if(!window.AudioContext)return;
  const c=this.ctx=new AudioContext();
  const compressor=c.createDynamicsCompressor();compressor.connect(c.destination);
  for(const id in channels){const bus=this.bus[id]=c.createGain();bus.connect(id==='master'?compressor:this.bus.master)}
  if(window.TedScene){
   this.props=new TedScene(c,this.bus.room);this.foley=new TedScene(c,this.bus.fight);this.cast=new TedScene(c,this.bus.voices);
  }
  this.band=new Band(c,this.bus.music);
  this.mix();this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);
  const data=this.noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 }
 mix(){for(const id in this.bus)this.bus[id].gain.setTargetAtTime(this.s[id]/100,this.ctx.currentTime,.025)}
 note(bus,f,end,duration,gain,wave='sine',delay=0){
  const c=this.ctx;if(!c||!this.s.master||!this.s[bus])return;
  const from=c.currentTime+delay,to=from+duration,env=c.createGain(),noise=wave==='noise';
  let source,osc;
  if(noise){source=c.createBufferSource();source.buffer=this.noise;osc=c.createBiquadFilter();osc.type='bandpass';source.connect(osc)}
  else{source=osc=c.createOscillator();osc.type=wave}
  osc.frequency.setValueAtTime(f,from);osc.frequency.exponentialRampToValueAtTime(Math.max(12,end),to);
  env.gain.setValueAtTime(.00001,from);env.gain.exponentialRampToValueAtTime(gain,from+.006);env.gain.exponentialRampToValueAtTime(.0001,to);
  osc.connect(env);env.connect(this.bus[bus]);source.start(from);source.stop(to+.02);
 }
 // Ein Chor aus versetzten Vokalen, hallenden Händen und einzelnen Pfiffen.
 crowd(event,d){
  const ctx=this.ctx,now=ctx.currentTime;
  if(!this.s.room||!this.s.master||now<(this.cheerAt||0))return;
  const big=event==='bossWin'||event==='finisher'||d.chain>1;
  const count=big?16:9,span=big?1.6:.82;
  this.cheerAt=now+span*.65;
  for(let i=0;i<count;i++){
   const from=now+.03+Math.random()*.22,base=154+Math.random()*163;
   const pan=ctx.createStereoPanner?.()||ctx.createGain(),env=ctx.createGain(),voice=ctx.createOscillator();
   if(pan.pan)pan.pan.value=Math.random()*1.8-.9;
   pan.connect(this.bus.room);env.connect(pan);
   const end=from+span*(.51+Math.random()*.46);
   env.gain.setValueAtTime(0,from);env.gain.linearRampToValueAtTime(.033,from+.083);
   env.gain.exponentialRampToValueAtTime(.0001,end);
   voice.type='sawtooth';voice.frequency.setValueAtTime(base*.84,from);
   voice.frequency.exponentialRampToValueAtTime(base*1.21,from+.13);voice.frequency.exponentialRampToValueAtTime(base*.67,end);
   const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=586+Math.random()*352;filter.Q.value=2.9;
   voice.connect(filter).connect(env);voice.start(from);voice.stop(end);
   this.note('room',1590+Math.random()*1350,710,.083,.17,'noise',Math.random()*span*.66);
  }
  if(big){this.note('room',1070,1910,.45,.019,'sine',.27);this.note('room',1860,1570,.25,.014,'sine',.58)}
 }
 cue(event,d={}){
  const n=this.note.bind(this),w=d.weapon>=0?d.weapon:0;
  // Ein Gerätekontakt meldet auch Schaden. Das Tram meldet zusätzlich
  // roomHit ohne Stil. Nur der Kontakt mit Materialangabe vertont den Aufprall.
  if(event==='hit'&&d.device)return;
  if(['trap','bossWin','finisher','airchain','rank'].includes(event)&&d.up!==false&&this.ctx)this.crowd(event,d);
  if(event==='tell'||event==='bossMove'){
   if(!d.variant&&!d.ambush&&!d.breaker&&event!=='bossMove')return;
   this.band?.duck?.(.36);
   const two=['returnCut','mortar','feint','linkBeam'].includes(d.variant);
   n('fight',360,620,.115,.105,'triangle');
   if(two||event==='bossMove')n('fight',470,970,.15,.118,'triangle',.15);
  }else if(event==='route'){
   n('fight',d.hero===3?155:295,74,.27,.23,'triangle');
   n('fight',875,3300,.18,.17,'noise',.05);
  }else if(event==='district'||event==='chainChoice'){
   n('room',235,470,.12,.16,'square');n('room',470,705,.14,.12,'triangle',.09);
  }else if(event==='rail'){
   if(d.phase==='arrival'||d.phase==='depart'){
    n('room',73,175,1.5,.22,'triangle');
    for(let i=0;i<8;i++)n('room',188,48,.14,.12,'noise',i*.17);
   }else if(d.phase==='closing'||d.phase==='warning'){
    n('room',895,747,.38,.14,'sine');n('room',920,810,.42,.13,'sine',.32);
   }
  }else if(event==='grab'){
   this.foley?.play(d.hero===3?'clunk':'switch',.65,{rate:d.hero===3?.8:1.13,gap:0});
   n('fight',165,82,.084,.21,'triangle');
  }else if(event==='throw'){
   n('fight',540,3600,.23,.49,'noise');
  }else if(event==='trap'||event==='roomHit'&&d.style){
   const trap=event==='trap';
   if(!trap&&this.ctx&&(d.kill||d.combo))this.crowd('trap',d);
   this.props?.play(material[d.style]||'clunk',trap?.88:.78,
    {room:trap?.8:.67,rate:trap?.92:.88+(d.slot%5)*.063,variant:.13,gap:0});
   n('fight',d.kind==='cut'?1250:204,52,.29,trap?.55:.35,d.kind==='cut'?'sawtooth':'triangle');
   if(d.kind==='spark'||d.kind==='smash')n('room',3300,210,.54,.39,'noise');
   if(d.style==='spring')n('room',132,1720,.46,.35,'triangle');
   if(d.style==='fan')n('room',2550,240,.36,.37,'noise');
   if(d.combo)n('fight',105,41,.32,.53,'triangle',.09);
  }else if(event==='coverBreak'){
   n('fight',220,41,.32,.26,'noise');n('fight',99,42,.35,.27,'triangle');
  }else if(event==='technique'){
   n('fight',720,105,.18,.115,'triangle');
  }else if(event==='hazard'){
   this.band?.duck?.(.72);
   this.props?.play('relay',.53,{variant:.03});
   for(let i=0;i<3;i++)n('room',635+i*135,650+i*135,.12,.22,'triangle',i*.24);
  }else if(event==='finisher'||event==='airchain'||event==='branch'){
   n('fight',410,42,.33,.18,'sawtooth');n('fight',5400,110,.27,.45,'noise');
  }else if(event==='hit'){
   const k=d.heavy?1:.58;
   if(d.blocked){this.foley?.play('clunk',.44,{rate:1.3});n('fight',1140,688,.13,.27,'triangle');return;}
   this.foley?.play(d.weapon>=0?whacks[w]:d.heavy?'crack':'wood2',.51*k,{room:.45,variant:.22,rate:1.1-w*.007,gap:.09});
   n('fight',150,27,.32*k,.89*k);n('fight',2300+w*76,170,.24*k,.84,'noise');
   n('fight',490+w*53,82,.19*k,.16,'triangle',.013);
   n('voices',195+(d.enemy||0)*11,62,.23,.073,'sawtooth',.015);
   if(d.kill||d.special)n('room',880,1820,.84,.37,'noise',.04);
  }else if(['dodge','jump','swing'].includes(event)){
   n('fight',410+w*23,2870,.18,.37,'noise');n('fight',209,59,.17,.11,'triangle');
  }else if(['special','boss','phase','bossWin','end'].includes(event)){
   if(event==='special')this.cast?.play(['clunk','engine','slide','mew'][d.hero],.72,{rate:1.1});
   if(event==='boss'){
    const root=[146.83,110,196,164.81,220,130.81,98,123.47][d.level];
    for(const [i,semi] of [0,[7,3,6,12,8,4,2,1][d.level],-5].entries()){
     const f=root*2**(semi/12);n('room',f*1.02,f,.34,.18,d.level%2?'square':'triangle',i*.156);
    }
   }
   if(event==='boss'||event==='phase')this.props?.play(scenery[d.level],.66,{room:.82,rate:.78});
   const chord=event==='end'?(d.win?[0,4,7,12,16,19]:[7,6,3,1,0,-12]):[0,3,7,10,12];
   chord.forEach((semi,i)=>{const f=110*2**(semi/12);n('music',f,f*.995,.53,.119,'sawtooth',i*.094)});
   n('room',3100,215,.86,.6,'noise');
  }else if(event==='landing'){
   this.foley?.play('wood2',.07*d.force,{rate:.73,variant:.25});n('fight',84,28,.23,.067*d.force);
  }else if(event==='prop'||event==='break'){
   if(d.kind==='roll')this.props?.play('slide',.53,{rate:.7,room:.4});
   if(d.kind==='blast'){n('room',89,21,.9,.74);n('room',7400,87,1.23,.84,'noise')}
   if(d.name==='Sicherheitsglas'||d.name==='Schaufenster'){
    for(let i=0;i<7;i++)n('room',3000+411*i,1800+i*283,.16,.065,'sine',i*.031);
   }
   this.props?.play(event==='break'?'crack':scenery[d.level],.46,{room:.66,variant:.27,gap:.2});
   n('room',3000,126,.42,.81,'noise');n('room',145,38,.26,.45);
   for(let i=0;i<4;i++)n('room',1200+i*319,844+i*138,.19,.092,'triangle',i*.04);
  }else if(event==='foot')n('room',410,62,.086,.13,'noise');
  else if(event==='heinz'||event==='rolf'){const f=event==='heinz'?340:160;n('booth',f,f*1.3,.093,.14,'square');n('booth',f*1.45,f,.14,.1,'triangle',.062)}
  else if(['unlock','medal','rank','pickup','secret','counter','perfect','menu','challenge','perk'].includes(event)){
   const f=event==='menu'?310:event==='pickup'?620+w*23:event==='challenge'?390+d.index*120:415;
   n('ui',f,f*1.4,.113,.2,'triangle');n('ui',f*1.49,d.up===false?160:f*1.55,.17,.16,'square',.07);
  }
 }
 tick(g){
  if(!this.ctx||this.ctx.state!=='running')return;
  const now=this.ctx.currentTime;if(now<this.next-.12)return;
  const [bpm,key,riff]=arrangements[g?.level||0],tier=g?.boss?g.boss.phase>1?5:4:g?.challenge?3:g?.rank>=3?2:g?.enemies?.length?1:0;
  const speed=60/(bpm+tier*4)/4;
  if(this.next<now)this.next=now+.01;
  const i=this.beat++%32,delay=this.next-now;
  this.next+=speed;
  const n=(...a)=>this.note('music',...a,delay);
  if(g?.phase==='win'||g?.phase==='loss'){
   const jingle=g.phase==='win'?[0,4,7,12,16,12,7,4]:[12,10,7,6,3,1,0,-12];
   const ending=440*2**((key+12+jingle[i>>2]-69)/12);
   if(i%4===0)n(ending,ending,speed*4,.125,'triangle');
   return;
  }
  if(this.s.master&&this.s.music)this.band.step(g?.level||0,tier,i,speed,delay,key,riff);
  if(i===0)this.note('room',95+(g?.level||0)*56,200,.98,.092,'noise');
  if(g?.player.speed>1&&i%2===1){
   this.cue('foot');this.props?.play('step'+((i>>1)%3),.19,{rate:g.hero===3?.75:1.22,variant:.15,gap:.17});
  }
 }
}
