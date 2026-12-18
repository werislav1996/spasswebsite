import {lines} from './lines.js';
import {heroes,weapons} from '../combat/game.js';
import {levels} from '../levels/data.js';
export class Booth{
 constructor(s,sound,hud){this.s=s;this.sound=sound;this.hud=hud;this.last={};this.pool={};this.packs=new Map();this.serial=0;this.reset()}
 reset(){this.last={};this.next=0;this.clock=0;this.pending=null;this.reply=null;this.idle=0;this.stop()}
 stop(){
  this.serial++;
  this.source?.stop();this.source=null;
  window.speechSynthesis?.cancel();
 }
 async voice(i,t){
  const c=this.sound.ctx,serial=this.serial,type=this.category;
  if(c)try{
   if(!this.packs.has(type)){
    if(this.packs.size>=3)this.packs.delete(this.packs.keys().next().value);
    this.packs.set(type,fetch(new URL('./voice/'+type+'.json',import.meta.url)).then(r=>r.json()));
   }
   const clip=(await this.packs.get(type))[i+t];
   if(!clip||serial!==this.serial)return;
   const bytes=Uint8Array.from(atob(clip),ch=>ch.charCodeAt(0));
   const buffer=await c.decodeAudioData(bytes.buffer);
   if(serial!==this.serial||document.hidden)return;
   const src=this.source=c.createBufferSource();
   src.buffer=buffer;src.connect(this.sound.bus.booth);
   src.onended=()=>{src.disconnect();if(this.source===src)this.source=null};
   this.next=Math.max(this.next,this.clock+buffer.duration+.17);
   src.start();return;
  }catch{this.packs.delete(type)}
  if(serial!==this.serial||document.hidden)return;
  const synth=window.speechSynthesis;
  const local=synth?.getVoices().filter(v=>v.localService&&v.lang.startsWith('de'));
  if(!local?.length)return;
  const u=new SpeechSynthesisUtterance(t);
  u.voice=local.find(v=>(i?/Stefan/i:/Karsten/i).test(v.name))||local[i%local.length];
  u.lang=u.voice.lang;u.pitch=i?.74:1.18;u.rate=i?1.04:1.21;u.volume=this.s.master*this.s.booth/10000;
  synth.speak(u);
 }
 offer(type,g,d={}){
  if(type==='trap'&&d.chain>1)type='chainTrap';
  if(type==='breakdown')type='lost';
  if(type==='combo'&&d.multiplier>3)type='high';
  if(type==='end')type=d.win?'win':'loss';
  if(!Object.hasOwn(lines,type)||!this.s.frequency)return;
  const priority=['bossWin','boss','loss','win'].includes(type)?4:['unlock','secret','challenge','low','special','trap','chainTrap','finisher','airchain'].includes(type)?3:type==='idle'?1:2;
  if(this.pending?.priority>priority||this.clock-(this.last[type]??-100)<12)return;
  const pool=this.pool[type]?.length?this.pool[type]:(this.pool[type]=[...lines[type]]);
  const pair=pool.splice(Math.floor(Math.random()*pool.length),1)[0].map(t=>t.replaceAll('%hero',heroes[g.hero].name).replaceAll('%weapon',weapons[d.weapon??g.player?.weapon]?.name||'Werkzeug').replaceAll('%boss',levels[g.level].boss));
  this.pending={type,pair,priority,expires:this.clock+6};
  if(priority===4){this.reply=null;this.next=0}
 }
 speak(i,t){
  const s=this.s;
  const line=(i?'Rolf  /  ':'Heinz  /  ')+t;
  if(s.subtitles){
   this.hud.say('caption',line,2.95);
   const panel=document.querySelector('#aside');if(panel)panel.textContent=line;
  }
  this.sound.cue(i?'rolf':'heinz');
  this.stop();
  if(s.narration&&s.master&&s.booth)this.voice(i,t);
 }
 tick(dt,g){
  this.clock+=dt;
  this.idle=g.player.state==='idle'?this.idle+dt:0;
  if(this.idle>8){this.offer('idle',g);this.idle=0}
  if(this.clock<this.next||!this.s.frequency)return;
  if(this.reply){this.speak(1,this.reply);this.reply=null;this.next=this.clock+[0,10,5,3.3][this.s.frequency];return}
  if(!this.pending||this.pending.expires<this.clock)return;
  const {type,pair}=this.pending;this.pending=null;this.last[type]=this.clock;
  this.category=type;this.speak(0,pair[0]);this.reply=pair[1];this.next=this.clock+3.08;
 }
}
