(()=>{
'use strict';
class Sound{
 constructor(){this.muted=false;this.beat=0;this.next=0;this.siren=0;this.step=0;this.road=0}
 unlock(){
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)return;
   if(!this.ctx){
     const c=this.ctx=new AC(),gain=()=>c.createGain();
     this.out=gain();this.out.gain.value=this.muted?0:.64;
     this.out.connect(c.createDynamicsCompressor()).connect(c.destination);
     this.scene=new TedScene(c,this.out);this.music=gain();this.music.connect(this.out);
     this.rev=gain();this.rev.gain.value=0;
     const low=c.createBiquadFilter();low.frequency.value=285;low.type='lowpass';this.rev.connect(low).connect(this.out);
     this.motors=['sawtooth','triangle'].map(type=>{const o=c.createOscillator();o.type=type;o.connect(this.rev);o.start();return o})
   }
   this.ctx.resume().catch(()=>{})
 }
 pause(){if(this.ctx){this.scene.stop();this.ctx.suspend().catch(()=>{})}}
 mute(b){this.muted=b;if(this.ctx)this.out.gain.setTargetAtTime(b?0:.64,this.ctx.currentTime,.02)}
 note(f,end,len,amp=.12,type='sine',wait=0,radio=false){
   const c=this.ctx;if(!c||this.muted)return;
   const t=c.currentTime+wait,o=c.createOscillator(),a=c.createGain();
   o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
   a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(amp,t+.013);a.gain.exponentialRampToValueAtTime(.0001,t+len);
   o.connect(a).connect(radio?this.music:this.out);o.start(t);o.stop(t+len+.02)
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
     case 'horn':this.note(384,379,.32,.16,'sawtooth');this.note(482,480,.34,.14,'triangle');break;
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
     case 'fail':this.note(153,34,1,.24,'triangle');break;
     case 'repair':play('garage',.43,{speech:true});break;
     case 'driver':play('oops',.35);break;
     case 'door':case 'switch':play(e.type);break;
   }
 }
 tick(game){
   const c=this.ctx;if(!c||this.muted)return;
   const s=game.s,car=game.currentCar(),now=c.currentTime;
   const rpm=car?car.speed/MC.models[car.type].max:0,heavy=car&&[5,6,7].includes(car.type);
   const hz=(heavy?35:car?.type===4?61:49)+rpm*53+(rpm*3%1)*30;
   this.motors.forEach((o,i)=>o.frequency.setTargetAtTime(hz*(i?2.016:1),now,.09));
   this.rev.gain.setTargetAtTime(car?.052+rpm*.093:0,now,.06);
   if(s.weather!==2&&now>(this.rainAt||0)){
     this.rainAt=now+1.7;
     const rain=c.createBuffer(1,Math.ceil(c.sampleRate*2),c.sampleRate),samples=rain.getChannelData(0);
     for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*Math.min(1,i/7000,(samples.length-i)/7000);
     const src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
     src.buffer=rain;filter.type='bandpass';filter.frequency.value=3100;filter.Q.value=.5;
     gain.gain.value=s.weather===1?.06:.025;src.connect(filter).connect(gain).connect(this.out);src.start()
   }
   if(!car&&this.step!==Math.floor(s.player.anim/Math.PI)){
     this.step=Math.floor(s.player.anim/Math.PI);this.scene.play('step'+this.step%3,.28,{variant:.2})
   }
   if(s.wanted&&now>this.siren){
     this.note(493,821,.48,.068);this.note(825,503,.53,.062,'sine',.49);
     this.siren=now+1.77-.12*s.wanted
   }
   if(now>this.road){
     this.road=now+2.87;const near=s.cars.find(v=>v.traffic&&MC.distance(s.player,v)<430);
     if(near)this.scene.play('pass',.25,{x:(near.x-s.player.x)/480,y:(near.y-s.player.y)/480});
     else if(s.player.y>1860)this.scene.play('water',.23);
     else if(!car)this.scene.play('bird',.084,{variant:.21})
   }
   const station=s.wanted===5?3:car?s.radio:0;
   this.music.gain.setTargetAtTime(station?(s.talk||this.scene.talkUntil>now?.23:.78):0,now,.09);
   if(!station||now<this.next)return;
   const i=this.beat++%32,beat=[0,.149,.199,.121][station];this.next=now+beat;
   const f=55*2**([[0],[0,3,7,-2],[3,-2,0,-5],[0,1,-4,-3]][station][i>>3]/12);
   const tone=(n,d,v,type='triangle')=>this.note(n,n*.998,d,v,type,0,true);
   if(i%4===0)this.note(105,34,.21,.33,'sine',0,true);
   if(i%4===2)tone(f*3,.09,.036,'square');
   if(i%2===0)tone(f*(i%8===6?1.5:1),beat*2.6,.155);
   if(station===2&&i%4===1)for(const r of [3,4,5,7])tone(f*r,.46,.066,'sine');
   if(station!==2&&i%4!==2)tone(f*[4,6,8,4,9,6,4,3][i%8],beat*1.86,.057,station===3?'sawtooth':'triangle')
 }
}
MC.Sound=Sound
})();
