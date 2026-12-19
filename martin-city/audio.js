(()=>{
'use strict';
// Each entry is an original 32-step arrangement. Slot 5 is the pursuit score.
const programs=[
 null,
 {beat:.149,base:55,changes:[0,3,7,-2],id:[392,494,587]},
 {beat:.199,base:49,changes:[0,-2,-4,3],id:[294,440,349]},
 {beat:.172,base:65.4,changes:[0,5,7,0],id:[523,659,784]},
 {beat:.127,base:41.2,changes:[0,0,7,3],id:[330,247,392]},
 {beat:.121,base:49,changes:[0,1,-4,-3]},
 {beat:.214,base:58.27,changes:[0,5,2,-2],id:[349,440,392]},
 {beat:.137,base:46.25,changes:[0,7,5,10],id:[370,554,740]},
 {beat:.184,base:73.42,changes:[0,0,5,2],id:[587,440,587]},
 {beat:.116,base:43.65,changes:[0,3,-2,5],id:[349,523,698]}
];
// Idle pitch, loaded pitch rise, coast rise, overtone, filter cut-off and ratio count.
// Comparisons at constant road speed: Bergfloh has a high, light idle, Lara GT a
// prominent upper octave, Nachtbus a deep off-octave pulse, Passblitz a bright third.
const engines=[
 [64,87,32,2.12,370,4],  // Bergfloh
 [48,81,28,2.01,298,4],  // Zürisee
 [42,70,22,1.96,244,4],  // Säntis
 [51,84,27,2.02,325,5],  // Taxi
 [68,129,49,2.04,530,5], // Lara GT
 [38,66,22,1.53,205,4],  // Kurier
 [43,72,27,1.49,226,4],  // Pick-up
 [30,45,15,1.51,164,3],  // Nachtbus
 [53,96,32,2.06,340,5],  // Patrouille
 [99,113,67,2.93,742,2], // Töffli
 [87,201,76,3.02,865,6], // Passblitz
 [74,136,60,2.51,606,5], // Rallye GT
 [61,101,38,2.08,428,5], // Seebad
 [35,53,21,1.61,196,4],  // Milchwagen
 [32,42,16,1.44,148,3],  // Kranwagen
 [34,57,19,1.47,180,3],  // Feuerwehr
 [45,78,30,1.68,294,5],  // Ambulanz
 [55,91,30,2.15,352,5],  // Nacht-Taxi
 [73,99,45,2.61,604,4],  // Buggy
 [49,71,24,1.89,243,3],  // Rigi
 [31,53,17,1.58,173,4],  // Postauto
 [29,45,14,1.58,155,5],[41,67,32,1.62,202,5],[33,53,19,1.43,182,5],
 [97,130,63,2.55,640,2],[46,78,22,2.08,276,6],[76,146,57,2.34,610,6],
 [39,67,23,1.83,232,4],[28,36,11,1.34,127,3],[34,48,17,1.55,165,4],
 [53,61,21,1.41,313,2],[45,69,31,1.71,253,4],[56,92,36,2.14,385,5],[37,114,44,1.97,287,7],
 [57,107,37,2.05,416,6] // Quartierstreife
];
const tones=[
 null,[223,63,.16,'triangle'],[336,77,.10,'triangle'],[160,48,.21,'sawtooth'],[470,86,.27,'sine'],
 [880,292,.16,'sine'],[659,987,.24,'triangle'],[494,1047,.11,'square'],[523,196,.38,'triangle']
];
// Small original Web Audio motifs. Indexed by the same stable slots as saved inventory.
tones.push(
 [155,43,.22,'triangle'],[389,98,.08,'square'],[111,39,.25,'sawtooth'],
 [201,38,.32,'sine'],[163,88,.18,'triangle'],[104,45,.105,'sawtooth'],
 [121,69,.13,'sine'],[186,76,.17,'triangle'],[729,475,.16,'triangle'],
 [119,152,.19,'sawtooth'],[297,182,.11,'triangle'],[420,206,.19,'sine'],
 [702,843,.12,'sine'],[620,214,.21,'triangle'],[247,494,.18,'square'],
 [330,660,.24,'triangle'],[258,81,.145,'triangle'],[162,41,.28,'triangle']
);
const fxVolume=()=>MC.Kit?.prefs.volume??1;
function engineTone(car,spec){
 const [idle,accel,coast,harmonic,cutoff,gears]=engines[car.type]||engines[1];
 const rpm=clamp(car.speed/spec.max,0,1.1);
 const load=clamp((car.motion?.load||0)*.5+.5,0,1);
 const rev=rpm*gears-Math.min(gears-1,Math.floor(rpm*gears));
 const hz=idle+(coast+(accel-coast)*load)*(.63*rpm+.37*rev);
 return {hz,harmonic,cutoff:cutoff+rpm*load*260,level:.04+rpm*(.048+.056*load)}
}
function spatial(e,s){
 const x=(e.x-(s?.player?.x??e.x))/670||0,y=(e.y-(s?.player?.y??e.y))/670||0;
 const gain=Math.max(0,1-Math.hypot(x,y))**1.3;
 return {x,y,gain:gain*(s?.talk ? .48 : 1),pan:clamp(x*1.4,-1,1)}
}
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
class Sound{
 constructor(){
   this.muted=false;this.beat=0;this.next=0;this.siren=0;this.step=0;this.road=0;
   this.running=new Set();this.program=0;this.channel=0;this.newsIndex=0;this.carId=null;
 }
 unlock(){
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)return;
   if(!this.ctx){
     const c=this.ctx=new AC(),gain=()=>c.createGain();
     this.out=gain();this.out.gain.value=this.muted?0:.64;
     this.out.connect(c.createDynamicsCompressor()).connect(c.destination);
     this.scene=new TedScene(c,this.out);this.music=gain();this.music.connect(this.out);
     this.rev=gain();this.rev.gain.value=0;
     this.low=c.createBiquadFilter();this.low.frequency.value=285;this.low.type='lowpass';
     this.rev.connect(this.low).connect(this.out);
     this.motors=['sawtooth','triangle'].map(type=>{const o=c.createOscillator();o.type=type;o.connect(this.rev);o.start();return o});
     // One shared noise buffer supplies road spray, rain, tyres and distant thunder.
     this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);
     const samples=this.noise.getChannelData(0);
     for(let i=0;i<samples.length;i++)samples[i]=Math.random()-.5
   }
   if(this.endTimer){
     clearTimeout(this.endTimer);this.endTimer=0;this.stopNotes()
   }
   this.ctx.resume().catch(()=>{})
 }
 stopNotes(musicOnly=false){
   for(const voice of this.running){
     if(musicOnly&&!voice.radio)continue;
     voice.source.stop();this.running.delete(voice)
   }
 }
 silence(){
   if(!this.ctx)return;
   this.scene.stop();this.stopNotes();this.kitAt=0;
   this.rev.gain.cancelScheduledValues(this.ctx.currentTime);this.rev.gain.value=0;
   this.next=this.road=this.rainAt=this.siren=this.rotorAt=this.rescueAt=0;
   if(this.state)this.state.broadcast=null
 }
 pause(){
   if(!this.ctx)return;
   this.silence();
   clearTimeout(this.endTimer);this.endTimer=0;
   // The game opens the result dialog in the same frame as the fail event.
   // Let just the short result motif play, never the suspended chase or radio.
   const result=this.result;this.result=null;
   if(result&&!this.muted){
     if(result==='Festgenommen'){
       this.note(395,192,.42,.155,'triangle');this.note(263,108,.45,.14,'triangle',.24);
       this.note(86,37,.24,.19,'sine',.49)
     }else{
       this.note(784,784,.13,.09);this.note(587,587,.14,.08,'sine',.2);
       this.note(392,330,.49,.11,'sine',.39)
     }
     this.endTimer=setTimeout(()=>{this.endTimer=0;this.ctx.suspend().catch(()=>{})},955)
   }else this.ctx.suspend().catch(()=>{})
 }
 mute(b){
   this.muted=b;
   if(!this.ctx)return;
   if(b)this.silence();
   this.out.gain.setTargetAtTime(b?0:.64,this.ctx.currentTime,.015)
 }
 start(source,t,len,radio){
   const voice={source,radio};this.running.add(voice);
   source.onended=()=>this.running.delete(voice);
   source.start(t);source.stop(t+len+.02)
 }
 note(f,end,len,amp=.12,type='sine',wait=0,radio=false,pan=0){
   const c=this.ctx;if(!c||this.muted)return;
   const t=c.currentTime+wait,o=c.createOscillator(),a=c.createGain();
   o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
   a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(amp,t+.013);a.gain.exponentialRampToValueAtTime(.0001,t+len);
   const bus=radio?this.music:this.out;
   o.connect(a);
   if(pan&&c.createStereoPanner){const node=c.createStereoPanner();node.pan.value=pan;a.connect(node).connect(bus)}
   else a.connect(bus);
   this.start(o,t,len,radio)
 }
 texture(hz,volume,len,attack=.025,q=.65,radio=false){
   const c=this.ctx,t=c.currentTime,source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
   source.buffer=this.noise;source.loop=true;
   filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
   gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+attack);
   gain.gain.linearRampToValueAtTime(.0001,t+len);
   source.connect(filter).connect(gain).connect(radio?this.music:this.out);
   this.start(source,t,len,radio)
 }
 arcadeSound(e){
   const {x,y,gain,pan}=spatial(e,this.state);if(gain<.008)return;
   if(e.type==='rival'){this.scene.play('wood',.40*(this.state?.talk ? .48 : 1),{x,y,variant:.23});return}
   const [a,b,d,wave]=tones[e.id]||tones[1];
   const level=fxVolume();if(!level)return;
   const variation=1+Math.sin((this.ctx?.currentTime??0)*17)*.043;
   const ping=(from,to,dur,vol,after=0)=>this.note(from*variation,to,dur,gain*level*vol,wave,after,false,pan);
   if(e.type==='reload'){
     ping(a*.65,a,.083,.078);ping(a,a*1.25,.135,.09,.13);return
   }
   ping(a,b,d,e.id===7?.065:.13);
   const item=MC.gear[e.id];
   if(item&&item.group!==7&&!item.close&&!item.toss){
     if(this.ctx)this.texture(560+item.group*173,.085*gain*level,.065,.005,1.2);
     ping(a*.73,b*.86,d*.82,.033,.08)
   }
   if(item?.cue==='swing'&&this.ctx)this.texture(535,.12*gain*level,.16,.02);
   if(item?.n===25)ping(1475,1080,.22,.018,.06);
   if(item?.cue==='buzz')ping(a*2,b*2,.21,.055,.04);
   if(item?.cue==='cat')this.scene?.play('mew',.24*gain*level,{variant:.23});
   if(item?.cue==='burger'||item?.cue==='cheese')ping(b,b*1.5,.17,.07,.1);
   if(e.id===5)ping(a*1.5,b*2,d,.074,.033);
   if(e.id===6)ping(a*.75,b,.11,.092,.117);
   if(e.id===7)for(let i=1;i<=3;i++)ping(a*(1+i/5),b*(1+i/7),.07,.032,.038*i);
   if(e.id===8)for(let i=1;i<=2;i++)ping(a,b,d,.096/i,.165*i)
 }
 event(e){
   if(!this.ctx||this.muted)return;
   const play=(id,level=.38,more={})=>this.scene.play(id,level,more);
   const s=this.state;
   const duck=s?.talk||s?.radioLine||s?.broadcast||this.scene.talkUntil>this.ctx.currentTime;
   const roadLevel=fxVolume()*(duck?.4:1);
   switch(e.type){
     case 'voice':play(e.who==='ted'?'mew':e.who,.48,{speech:true});break;
     case 'enter':play('door');play('engine',.29,{wait:.17});break;
     case 'alert':play('oops',.28);break;
     case 'alarm':play('slide',.67);play('clunk',.75,{wait:.49});for(let j=0;j<4;j++)this.note(390,710,.43,.12,'triangle',j*.46);break;
     case 'payout':case 'win':play(e.type==='win'?'finish':'bell',.54);break;
     case 'ring':for(let j=0;j<4;j++)this.note(845,1080,.18,.14,'sine',j*.32);break;
     case 'bass':this.note(81,47,.24,.29,'triangle');this.note(114,53,.12,.09,'sawtooth',.06);break;
     case 'rattle':play('clunk',.4);play('wood',.42,{wait:.1});break;
     case 'cock':this.texture(2700,.15,.1);break;
     case 'dispatch':this.note(430,860,.19,.13,'triangle');break;
     case 'meow':
       this.note(510,941,.145,.10,'triangle');this.note(940,389,.32,.085,'triangle',.13);
       this.note(1020,785,.31,.025,'sine',.15);break;
     case 'trafficHorn':this.note(287,282,.17,.064,'sawtooth');this.note(351,345,.21,.048,'triangle',.21);break;
     case 'priority':
       for(let i=0;i<6;i++)this.note(i%2?697:523,i%2?701:527,.24,.092,'triangle',i*.25);
       break;
     case 'horn':{
       const f=this.heavy?167:this.bike?548:384;
       this.note(f,f*.987,.32,.15,'sawtooth');this.note(f*1.25,f*1.24,.34,.14,'triangle');break
     }
     case 'scrape':
       if(roadLevel)this.texture(710,.36*roadLevel*e.intensity,.14,.009,.88);
       break;
     case 'skid':{
       if(!roadLevel)break;
       const strength=clamp(e.intensity||.5,.1,1);
       this.texture(1520,.22*strength*roadLevel,.19,.022,1.55);
       this.note(870+430*strength,615,.17,.043*strength*roadLevel,'triangle');break
     }
     case 'jump':
       this.note(150,620,.48,.095,'triangle');this.texture(2200,.11,.72,.21);break;
     case 'wreck':
       this.note(110,32,.71,.42,'sine');this.texture(164,.96,1.2,.036);
       play('clunk',.55,{wait:.23,rate:.74});break;
     case 'collision':
       if(e.closing>=76){
         if(!roadLevel)break;
         const strength=roadLevel*clamp(e.closing/270,.25,1);
         this.note(119,39,.16,.32*strength,'sine');
         this.texture(235,.58*strength,.105,.006)
       }else{play('clunk',.7);play('wood2',.51)}
       break;
     case 'pulse':case 'rival':case 'reload':this.arcadeSound(e);break;
     case 'charge':case 'recharge':this.arcadeSound({...e,type:'reload'});break;
     case 'patrolDoor':play('door',.36);if(e.chief)play('mrr',.39,{wait:.35});break;
     case 'empty':if(fxVolume())this.note(176,92,.09,.06*fxVolume(),'triangle');break;
     case 'found':if(fxVolume())this.note(740,1108,.24,.065*fxVolume(),'sine',.17);break;
     case 'prop':
       if(fxVolume()){
         const glass=e.kind==='glass';
         play(glass?'clink':'wood',.32*fxVolume(),{variant:.35});
         if(glass)for(let j=0;j<4;j++)this.note(1430+j*357,890+j*185,.11,.025*fxVolume(),'sine',j*.04)
       }
       break;
     case 'party':
       if(fxVolume())for(let j=0;j<3;j++)this.note(295+j*65,710+j*80,.28,.029*fxVolume(),'triangle',j*.04);
       break;
     case 'rumble':if(fxVolume()){this.texture(220,.31*fxVolume(),.55,.025);this.note(88,34,.45,.18*fxVolume())}break;
     case 'fizz':if(fxVolume())this.texture(e.id===20?990:2650,.1*fxVolume(),.73,.12);break;
     case 'item':
       if(typeof e.kind==='number'&&!fxVolume())break;
       play('clink',typeof e.kind==='number'?.38*fxVolume():.38);
       if(typeof e.kind==='number'){
         const pitch=392*2**((MC.gear[e.kind]?.n%12||0)/12);
         this.note(pitch,pitch*1.12,.12,.13*fxVolume(),'triangle');
         this.note(pitch*1.5,pitch*2,.19,.09*fxVolume(),'sine',.085)
       }else this.note(544,823,.24);
       break;
     case 'arcHit':this.note(470,120,.09,.07,'triangle');break;
     case 'arcOut':this.note(155,32,.58,.13,'sawtooth');break;
     case 'clear':this.note(395,790,.35,.1,'sine');break;
     case 'mission':this.note(329,659,.31,.12,'triangle');break;
     case 'wanted':if(e.n===3)play('mrr',.6);if(e.n===2)play('reports',.45,{speech:true,wait:.47});break;
     case 'fail':this.result=e.reason||'Im Spital';break;
     case 'repair':play('garage',.43,{speech:true});break;
     case 'driver':play('oops',.35);break;
     case 'door':play(e.type);break;
     case 'switch':if(fxVolume())play('switch',.38*fxVolume(),{rate:.87+(e.id%6)*.05});break;
   }
 }
 engine(car,now,duck){
   if(!car){this.rev.gain.setTargetAtTime(0,now,.06);return}
   const spec=MC.models[car.type],family=spec.family??spec.id;
   const {hz,harmonic,cutoff,level}=engineTone(car,spec);
   this.heavy=[5,6,7].includes(family);this.bike=spec.bike;
   this.low.frequency.setTargetAtTime(cutoff,now,.12);
   this.motors[0].frequency.setTargetAtTime(hz,now,.052);
   this.motors[1].frequency.setTargetAtTime(hz*harmonic,now,.064);
   this.rev.gain.setTargetAtTime(level*(duck?.49:1),now,.06)
 }
 responders(s,now,duck){
   const level=duck?.33:1;
   if(s.chopper&&!s.chopper.fall&&s.chopper.active!==false&&now>=(this.rotorAt||0)){
     const {pan,gain}=spatial(s.chopper,s);
     if(gain>.01){
       for(let i=0;i<3;i++)this.note(74+i,36,.126,.121*gain*level,'triangle',i*.085,false,pan);
       this.note(139,122,.28,.045*gain*level,'sine',0,false,pan)
     }
     this.rotorAt=now+.254
   }
   if(!s.responses?.length||now<(this.rescueAt||0))return;
   let nearest=null;
   for(const q of s.responses){
     if(q.phase!=='arrive'&&q.phase!=='leave')continue;
     const car=typeof q.car==='string'?s.cars.find(v=>v.id===q.car):q.car;
     if(!car||car.active===false)continue;
     const pos=spatial(car,s);
     if(!nearest||pos.gain>nearest.gain)nearest={...pos,fire:q.kind==='fire'||car.type===15}
   }
   if(nearest?.gain>.02){
     const f=nearest.fire?365:624,amp=.089*nearest.gain*level;
     this.note(f,f*1.01,.32,amp,'triangle',0,false,nearest.pan);
     this.note(f*1.34,f*1.32,.3,amp,'triangle',.3,false,nearest.pan)
   }
   this.rescueAt=now+.69
 }
 environment(s,car,now,duck){
   this.responders(s,now,duck);
   if(now>=(this.localAt||0)&&!duck){
     const district=s.oldTown?'Altstadt':MC.Metro.district(s.player);
     this.localAt=now+5+Math.random()*4;
     const tune=car?.type===31&&car.speed<10?[659,523,784,659,880]:({
       Bahnhof:[440,659],Hafen:[142,118],Altstadt:[587,880,587],Seedorf:[185,138],
       'Seebad Ost':[1047,1175],Markt:[660,587,554],Flugplatz:[493,622,739],Güterbahnhof:[217,172]
     })[district];
     if(tune)tune.forEach((f,i)=>this.note(f,f*.995,.32,car?.type===31?.034:car?.012:.024,'sine',i*.24))
   }
   const gain=duck?.45:1;
   const wet=s.weather===0?clamp((Math.cos(s.time/24)-.15)*1.25,0,1):Number(s.weather===1||s.weather===4);
   if(wet&&now>=this.rainAt){
     this.rainAt=now+1;
     this.texture(car?1400:3300,wet*(s.weather===4?.095:.06)*gain,2,1)
   }
   // Match the storm flashes in View, allowing a short delay for thunder.
   const storm=(s.time+4)%10.8;
   if(s.weather===4&&storm>=5.92&&storm<6.25&&now>=(this.thunderAt||0)){
     this.thunderAt=now+3;
     this.texture(98,.95*gain,2.1,.08);this.note(72,33,1.36,.155*gain,'triangle')
   }
   if(!car&&this.step!==Math.floor(s.player.anim/Math.PI)){
     this.step=Math.floor(s.player.anim/Math.PI);this.scene.play('step'+this.step%3,.28,{variant:.2})
   }
   if(s.wanted&&now>=this.siren){
     let d=850;
     for(const v of s.police)if(v.active&&!v.officer&&!v.out)d=Math.min(d,MC.distance(v,s.player));
     const level=.077*gain*clamp(1-d/850,0,1);
     if(level>.003){
       this.note(493,821,.48,level);this.note(825,503,.53,level,'sine',.49)
     }
     this.siren=now+1.77-.12*s.wanted
   }
   if(now<this.road)return;
   this.road=now+3.25;
   const near=s.cars.find(v=>v.active&&v.traffic&&v.speed>30&&MC.distance(s.player,v)<430);
   if(near)this.scene.play('pass',.26*gain,{x:(near.x-s.player.x)/480,y:(near.y-s.player.y)/480});
   switch(s.oldTown?(s.player.y>870?'Hafen':'Altstadt'):MC.Life.area(s)){
     case 'Clubmeile':this.note(82,65,.23,.062*gain,'sine');this.note(65,61,.26,.05*gain,'triangle',.41);break;
     case 'Bankenviertel':this.note(988,990,.14,.027*gain);this.note(740,732,.19,.028*gain,'sine',.15);break;
     case 'Flughafen':this.texture(225,.10*gain,1.4,.42,.5);break;
     case 'Nassfutter-Industriepark':this.scene.play('clink',.12*gain);this.texture(534,.055*gain,.49,.08);break;
     case 'Zürichsee-Promenade':this.scene.play('water',.24*gain);this.scene.play('bird',.12*gain);break;
     case 'Altstadt':
       if(Math.abs(s.player.y-560)<185){this.note(940,940,.25,.045*gain,'sine');this.note(745,745,.37,.038*gain,'sine',.19)}
       else this.scene.play('bird',.098*gain,{variant:.18});break;
     case 'Hafen':
       this.scene.play('water',.24*gain);this.note(136,134,.81,.046*gain,'triangle',.27);break;
     case 'Bahnhof':
       this.note(622,622,.39,.043*gain);this.note(466,466,.46,.043*gain,'sine',.21);break;
     case 'Seebad Ost':this.scene.play('water',.19*gain);this.scene.play('bird',.094*gain,{wait:.55});break;
     case 'Sihlauen':this.scene.play('water',.135*gain);this.scene.play('bird',.16*gain,{variant:.42});break;
     case 'Rosenhang':this.note(524,523,.57,.044*gain);this.note(658,655,.6,.03*gain,'sine',.38);break;
     case 'Messepark':this.note(178,129,.35,.032*gain,'triangle');this.note(265,226,.25,.045*gain,'triangle',.46);break;
     case 'Downtown':case 'Markt':this.scene.play('clink',.09*gain,{variant:.32});this.scene.play('bird',.072*gain);break;
     case 'Werkhof':
       this.scene.play('clink',.14*gain,{room:.55,variant:.18});
       this.scene.play('clunk',.13*gain,{wait:.39});break;
     default:if(!car)this.scene.play('bird',.102*gain,{variant:.21})
   }
 }
 bulletin(s,channel,duck){
   const now=s.time;
   if(!channel||duck||s.scene||s.alert||s.pressure>0){
     if(s.broadcast)this.stopNotes(true);
     s.broadcast=null;return
   }
   if(s.broadcast){
     s.broadcast.left=Math.max(0,this.endsAt-now);
     if(!s.broadcast.left||!MC.Voices.valid(s,s.broadcast.trigger))s.broadcast=null;
     return
   }
   if(now<this.newsAt)return;
   const line=MC.Voices.radio(s,channel,this.newsIndex++);
   this.newsAt=now+20;
   if(!line)return;
   const left=MC.Voices.duration(line.text);this.endsAt=now+left;
   s.broadcast={id:line.id,text:line.text,trigger:line.trigger,left};
   programs[channel>=5?channel+1:channel].id.forEach((hz,i)=>this.note(hz,hz,.23,.115,'triangle',i*.105,true))
 }
 musicStep(program,now){
   const music=programs[program],i=this.beat++%32;
   this.next=Math.max(now,this.next)+music.beat;
   const f=music.base*2**(music.changes[i>>3]/12),n=i%8;
   const tone=(ratio,d,v,type='triangle')=>this.note(f*ratio,f*ratio*.998,d,v,type,0,true);
   if(program>=6){
     // Offbeat electric piano, syncopated guitar, newsroom pulse, then club sequencer.
     if(program===6){
       if(n===0||n===5)tone(n?1.5:1,.58,.16);
       if(n===2||n===6)for(const r of [3,4,5])tone(r,.34,.047,'sine');
       if(n%2)this.texture(3600,.035,.09,.01,.65,true)
     }else if(program===7){
       if([0,3,4,7].includes(n))tone(n===3?1.5:1,.22,.125,'sawtooth');
       if(n%2)tone([6,5,4,4.5][n>>1],.12,.058,'square');
       if(i%4===2)this.texture(1750,.075,.11,.01,.6,true)
     }else if(program===8){
       if(!n)tone(1,.58,.13);
       if(!(i%2))tone([4,4.5,6,8][n>>1],.14,.044,'sine');
       else this.texture(6900,.035,.04,.006,1.3,true)
     }else{
       if(i%4===0)this.note(122,38,.18,.28,'sine',0,true);
       if(i%2)tone(n===7?2:1,.135,.11,'sawtooth');
       tone([4,6,8,9,12,8,6,4.75][n],.11,.047);
       if(i%4===2)this.texture(4800,.065,.095,.008,1.2,true)
     }
     return
   }
   if(program===3){
     // Alpenfunk: a lilting 6/8 bass, off-beat chords and a reed-like answer.
     const j=(this.beat-1)%6;
     if(j===0||j===3)tone(j===0?1:1.5,.38,.21);
     else {tone(2,.15,.048);tone(3,.16,.041)}
     if(j!==2)tone([4,5,6,6,5,3][j],.24,.043,'square');
     return
   }
   if(i%4===0)this.note(105,34,.21,.28,'sine',0,true);
   if(program===1){
     // Nassfutter FM: alternating bass and clipped organ answering the station ident.
     if([0,3,5,7].includes(n))tone([1,0,0,1.5,0,2,0,1.125][n],.23,.146);
     if(n===2||n===6){this.texture(2400,.043,.12,.012,.8,true);tone(3,.11,.037,'square')}
     if(n===1||n===4||n===7)for(const ratio of [4,4.75,6])tone(ratio*(i<16?1:.75),.16,.033,'triangle');
     return
   }
   if(program===4){
     // Gleis 7: clipped syncopation, rail clatter and octave bass.
     if(i%2)this.texture(5400,.067,.076,.008,1.5,true);
     if(n===0||n===3||n===6)tone(n===3?2:1,.27,.17,'sawtooth');
     if(n===2||n===7)tone(n===2?6:4.5,.17,.06,'square');
     if(i%4===2)this.texture(1300,.083,.14,.012,.9,true);
     return
   }
   if(i%4===2)tone(3,.09,.031,'square');
   if(i%2===0)tone(n===6?1.5:1,music.beat*2.6,.155);
   if(program===2){
     if(i%4===1)for(const r of [3,4,5,7])tone(r,.51,.064,'sine')
   }else if(i%4!==2)tone([4,6,8,4,9,6,4,3][n],music.beat*1.86,.057,program===5?'sawtooth':'triangle')
 }
 tick(game){
   const s=game.s,c=this.ctx;
   if(!c||this.muted){s.broadcast=null;return}
   if(s.mode!=='playing')return;
   const now=c.currentTime,car=game.currentCar();
   const channel=car&&s.radio>=1&&s.radio<=8?s.radio:0;
   const program=s.wanted===5?5:channel>=5?channel+1:channel;
   if(this.state!==s||this.channel!==channel||this.program!==program){
     if(this.state!==s)this.newsIndex=0
     this.channel=channel;this.state=s;this.program=program;this.beat=0;this.next=now;
     this.stopNotes(true);s.broadcast=null;this.newsAt=s.time+3.6
   }
   const dialogue=!!s.radioLine||!!s.talk||this.scene.talkUntil>now;
   this.bulletin(s,channel,dialogue);
   const duck=dialogue||!!s.broadcast;
   this.engine(car,now,duck);this.environment(s,car,now,duck);
   // Use short overlapping notes instead of a persistent motor node.
   if(s.spin>0&&!car&&fxVolume()&&now>=(this.kitAt||0)){
     this.kitAt=now+.065;
     const hz=45+101*s.spin;this.note(hz,hz*.92,.115,fxVolume()*s.spin*(duck?.026:.06),'sawtooth')
   }
   this.music.gain.setTargetAtTime(program?(dialogue?.21:duck?.42:.76):0,now,.065);
   if(program&&now>=this.next)this.musicStep(program,now)
 }
}
MC.Sound=Sound;
MC.AudioProfiles={engines,engineTone,spatial,tones}
})();
