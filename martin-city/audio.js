(()=>{
'use strict';
// Each entry is an original 32-step arrangement. Slot 5 is the pursuit score.
const programs=[
 null,
 {beat:.149,base:55,changes:[0,3,7,-2],id:[392,494,587]},
 {beat:.199,base:49,changes:[0,-2,-4,3],id:[294,440,349]},
 {beat:.172,base:65.4,changes:[0,5,7,0],id:[523,659,784]},
 {beat:.127,base:41.2,changes:[0,0,7,3],id:[330,247,392]},
 {beat:.121,base:49,changes:[0,1,-4,-3]}
];
const news={
 Markt:'Markt · Die letzte Rösti ist weg. Der Kiosk bleibt trotzdem offen.',
 Bahnhof:'Bahnhof · Der Nachtzug wartet auf seinen Lokführer. Der steht am Kiosk.',
 Werkhof:'Werkhof · Lara sucht den Besitzer von vier herrenlosen Winterreifen.',
 Hafen:'Hafen · Die Fähre nach Pier 9 legt ab, sobald die Möwen Platz machen.'
};
const traffic={
 breakdown:'Verkehr · Panne beim Kiosk. Der Abschleppdienst ist unterwegs.',
 market:'Verkehr · Markttag am Nachtmarkt. Vor der Halle staut es sich.',
 late:'Hafenfunk · Die Lieferung am Hafenwerk hat Verspätung.'
};
const adverts=[
 'Werbung · Kiosk 24. Wir haben alles ausser Öffnungszeiten.',
 'Werbung · Dianas Club. Heute Eintritt gegen eine gute Ausrede.',
 'Werbung · Alpenluft im Glas. Jetzt auch in der praktischen Familienpackung.',
 'Werbung · Laras Garage. Ab drei Dellen gibt’s die vierte gratis.'
];
const dispatch=[
 'Katzenfunk · Ted an alle Streifen. Wer hat meinen Napf auf dem Dach gelassen?',
 'Katzenfunk · Verdächtiger auf vier Rädern. Nein, das ist mein Dienstwagen.',
 'Katzenfunk · Funkdisziplin, bitte. Ich höre nur Schnurren.'
];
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
   this.scene.stop();this.stopNotes();
   this.rev.gain.cancelScheduledValues(this.ctx.currentTime);this.rev.gain.value=0;
   this.next=this.road=this.rainAt=this.siren=0;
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
 note(f,end,len,amp=.12,type='sine',wait=0,radio=false){
   const c=this.ctx;if(!c||this.muted)return;
   const t=c.currentTime+wait,o=c.createOscillator(),a=c.createGain();
   o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
   a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(amp,t+.013);a.gain.exponentialRampToValueAtTime(.0001,t+len);
   o.connect(a).connect(radio?this.music:this.out);this.start(o,t,len,radio)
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
 event(e){
   if(!this.ctx||this.muted)return;
   const play=(id,level=.38,more={})=>this.scene.play(id,level,more);
   switch(e.type){
     case 'voice':play(e.who==='ted'?'mew':e.who,.48,{speech:true});break;
     case 'enter':play('door');play('engine',.29,{wait:.17});break;
     case 'alert':play('oops',.28);break;
     case 'alarm':play('slide',.67);play('clunk',.75,{wait:.49});for(let j=0;j<4;j++)this.note(390,710,.43,.12,'triangle',j*.46);break;
     case 'payout':case 'win':play(e.type==='win'?'finish':'bell',.54);break;
     case 'horn':{
       const f=this.heavy?167:this.bike?548:384;
       this.note(f,f*.987,.32,.15,'sawtooth');this.note(f*1.25,f*1.24,.34,.14,'triangle');break
     }
     case 'skid':{
       const strength=clamp(e.intensity||.5,.1,1);
       this.texture(1520,.22*strength,.29,.022,1.55);
       this.note(870+430*strength,615,.25,.043*strength,'triangle');break
     }
     case 'jump':
       this.note(150,620,.48,.095,'triangle');this.texture(2200,.11,.72,.21);break;
     case 'wreck':
       this.note(110,32,.71,.42,'sine');this.texture(164,.96,1.2,.036);
       play('clunk',.55,{wait:.23,rate:.74});break;
     case 'collision':play('clunk',.7);play('wood2',.51);break;
     case 'pulse':play('crack',.33,{rate:[1,1.2,1.52,.73,.56][e.id]});this.note([0,223,336,160,470][e.id],45,.17,.22,'triangle');break;
     case 'rival':play('wood',.44,{variant:.23});break;
     case 'patrolDoor':play('door',.36);if(e.chief)play('mrr',.39,{wait:.35});break;
     case 'item':
       play('clink');
       if(typeof e.kind==='number'){
         const pitch=[0,440,494,587,659][e.kind];
         this.note(pitch,pitch*1.12,.12,.13,'triangle');
         this.note(pitch*1.5,pitch*2,.19,.09,'sine',.085)
       }else this.note(544,823,.24);
       break;
     case 'mission':this.note(329,659,.31,.12,'triangle');break;
     case 'wanted':if(e.n===3)play('mrr',.6);if(e.n===2)play('reports',.45,{speech:true,wait:.47});break;
     case 'fail':this.result=e.reason||'Im Spital';break;
     case 'repair':play('garage',.43,{speech:true});break;
     case 'driver':play('oops',.35);break;
     case 'door':case 'switch':play(e.type);break;
   }
 }
 engine(car,now,duck){
   const spec=car&&MC.models[car.type],family=spec&&(spec.family??spec.id);
   const rpm=car?clamp(car.speed/spec.max,0,1.1):0;
   const heavy=family===5||family===6||family===7,fast=family===4;
   const base=spec?.bike?89:heavy?32:fast?58:47;
   const gears=spec?.bike?5:heavy?3:4;
   const hz=base*(1+rpm*1.05+(rpm*gears-Math.min(gears-1,Math.floor(rpm*gears)))*.63);
   this.heavy=heavy;this.bike=spec?.bike;
   this.low.frequency.setTargetAtTime((spec?.bike?810:heavy?175:fast?480:300)+rpm*110,now,.12);
   this.motors[0].frequency.setTargetAtTime(hz,now,.052);
   this.motors[1].frequency.setTargetAtTime(hz*(heavy?1.509:spec?.bike?3.012:2.014),now,.064);
   this.rev.gain.setTargetAtTime(car?(.046+rpm*.086)*(duck?.56:1):0,now,.06)
 }
 environment(s,car,now,duck){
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
     for(const v of s.police)if(v.active&&!v.officer)d=Math.min(d,MC.distance(v,s.player));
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
   switch(MC.district(s.player)){
     case 'Hafen':
       this.scene.play('water',.24*gain);this.note(136,134,.81,.046*gain,'triangle',.27);break;
     case 'Bahnhof':
       this.note(622,622,.39,.043*gain);this.note(466,466,.46,.043*gain,'sine',.21);break;
     case 'Werkhof':
       this.scene.play('clink',.14*gain,{room:.55,variant:.18});
       this.scene.play('clunk',.13*gain,{wait:.39});break;
     default:if(!car)this.scene.play('bird',.102*gain,{variant:.21})
   }
 }
 bulletin(s,channel,duck){
   const now=s.time,area=MC.district(s.player),event=s.city?.event;
   if(!channel||duck||s.scene||s.alert||s.pressure>0){
     s.broadcast=null;return
   }
   if(s.broadcast){
     s.broadcast.left=Math.max(0,this.endsAt-now);
     if(!s.broadcast.left)s.broadcast=null;
     return
   }
   if(now<this.newsAt)return;
   let text;
   if(s.wanted>=2&&this.newsIndex%2===0){
     text=dispatch[this.newsIndex%dispatch.length]
   }else if(event&&!event.paused&&traffic[event.kind]&&event!==this.lastTraffic){
     text=traffic[event.kind];this.lastTraffic=event
   }else if(this.newsIndex%2===1)text=adverts[(channel-1+Math.floor(this.newsIndex/2))%adverts.length];
   else if(s.stunt||s.assets?.best?.jump>0&&this.newsIndex%4===2){
     text='Sport · Neuer Sprungrekord in Martin City. War das wirklich ein Auto?'
   }else text=news[area];
   this.newsIndex++;this.newsAt=now+20;this.endsAt=now+5.4;
   s.broadcast={text,left:5.4};
   programs[channel].id.forEach((hz,i)=>this.note(hz,hz,.23,.115,'triangle',i*.105,true))
 }
 musicStep(program,now){
   const music=programs[program],i=this.beat++%32;
   this.next=Math.max(now,this.next)+music.beat;
   const f=music.base*2**(music.changes[i>>3]/12),n=i%8;
   const tone=(ratio,d,v,type='triangle')=>this.note(f*ratio,f*ratio*.998,d,v,type,0,true);
   if(program===3){
     // Alpenfunk: a lilting 6/8 bass, off-beat chords and a reed-like answer.
     const j=(this.beat-1)%6;
     if(j===0||j===3)tone(j===0?1:1.5,.38,.21);
     else {tone(2,.15,.048);tone(3,.16,.041)}
     if(j!==2)tone([4,5,6,6,5,3][j],.24,.043,'square');
     return
   }
   if(i%4===0)this.note(105,34,.21,.28,'sine',0,true);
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
   const channel=car&&s.radio>=1&&s.radio<=4?s.radio:0;
   const program=s.wanted===5?5:channel;
   if(this.state!==s||this.channel!==channel||this.program!==program){
     if(this.state!==s){this.lastTraffic=null;this.newsIndex=0}
     this.channel=channel;this.state=s;this.program=program;this.beat=0;this.next=now;
     this.stopNotes(true);s.broadcast=null;this.newsAt=s.time+3.6
   }
   const dialogue=!!s.talk||this.scene.talkUntil>now;
   this.bulletin(s,channel,dialogue);
   const duck=dialogue||!!s.broadcast;
   this.engine(car,now,duck);this.environment(s,car,now,duck);
   this.music.gain.setTargetAtTime(program?(dialogue?.21:duck?.42:.76):0,now,.065);
   if(program&&now>=this.next)this.musicStep(program,now)
 }
}
MC.Sound=Sound
})();
