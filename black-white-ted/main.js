import {itinerary,credits,bossTips} from './ui/serial.js';
import {roomIndex,roomGuide} from './ui/roomGuide.js';
import {drawTraining} from './ui/training.js';
import {View} from './core/renderer.js';
import {Input} from './core/input.js';
import {Sound} from './audio/sound.js';
import {Booth} from './audio/booth.js';
import {HUD} from './ui/hud.js';
import {Game,heroes,ranks,perks,challenges} from './combat/game.js';
import {levels} from './levels/data.js';
import {fresh,read,save,decode,resetSave,milestone,badges} from './core/save.js';
import {readPage,illustration} from './ui/comics.js';
import {cover,cast,map,trials,settings,help,archive,styles,btn,n,modes,rules,medal} from './ui/menus.js';
import {story} from './ui/story.js';
const $=id=>document.getElementById(id),panel=$('panel');
const probe=new URLSearchParams(location.search).get('playtest')==='1'?(await import('./ui/playtest.js')).playtest:null;
const data=probe?fresh():read(),s=data.settings;
probe?.prepare(data);
let view;
try{view=new View($('field'),s)}catch(error){
 panel.innerHTML='<h1>Sendepause</h1><p>WebGL 2 fehlt. Bitte die Grafikbeschleunigung des Browsers aktivieren.</p><a href="../index.html">Zurück zum Studio</a>';throw error;
}
const hud=new HUD(view,s),sound=new Sound(s),booth=new Booth(s,sound,hud);
const input=new Input(()=>screen==='play',escape,(x,y)=>view.rig.turn(x,y,s),()=>{if(screen!=='pause')sound.wake()});
let g=null,screen='',hero=data.hero,level=0,mode='story',intro=0,lag=0,prev=0,config={},events=[],noticeTimer;
const practice={count:1,formation:0,lesson:0,enemy:0,prop:0,weapon:0,foeMode:'auto'};
function notify(t){clearTimeout(noticeTimer);$('notice').textContent=t;noticeTimer=setTimeout(()=>$('notice').textContent='',3100)}
function persist(){if(probe)return;if(!save(data))notify('Speicher blockiert. Fortschritt gilt für diese Sitzung.')}
function apply(){
 document.body.classList.toggle('lefty',s.lefty);document.body.classList.toggle('reduced',s.reduced);
 document.body.style.setProperty('--size',s.size);document.body.style.setProperty('--alpha',s.alpha);
 sound.mix();view.resize();if(g)g.autoAim=s.autoAim;
}
function show(name,html,paper=false){
 screen=name;input.clear();lag=0;panel.hidden=name==='play';$('hud').hidden=name!=='play';
 panel.innerHTML=html;panel.className=paper?'paper':'';panel.scrollTop=0;
 if(name!=='play')booth.stop();
 probe?.screen(name,g,panel);
}
function home(){
 g=null;events=[];intro=0;pages=[];ending=false;booth.reset();view.menu(hero,data.costumes[hero]);
 if(!data.accepted){
  show('warning',`<div class="stack"><span class="kicker">Nassfutter Studios · 18+</span><h1>Vor der<br>Sendung</h1><p>Für Erwachsene. Diese fiktive Show enthält stark überzeichnete Comic-Gewalt, rote Tusche und kurze Lichtblitze.</p><div class="row">${btn('accept','Verstanden','', 'primary')}${btn('gentle','Effekte reduzieren')}</div><a class="back" href="../index.html">Zum Studio</a></div>`);return;
 }
 show('home',cover(data,hero));
}
function casting(){
 g=null;view.menu(hero,data.costumes[hero],true);
 show('cast',cast(data,hero,mode)+'<div id="aside"></div>');
 booth.reset();booth.offer('select',{hero,level});
}
function chooseLevel(){
 show('map',map(data,mode,level,practice),true);
}
function start(opts={}){
 config={hero,level,mode,costume:data.costumes[hero],difficulty:data.difficulty,autoAim:s.autoAim,...(mode==='sandbox'?practice:{}),...opts};
 events=[];booth.reset();g=new Game(config,(t,d={})=>events.push([t,d]));probe?.start(g);view.arena(g);hud.init(g);
 if(g.mode==='story'){
  for(const p of g.props)if(p.kind==='secret'&&data.secrets.includes(g.level*2+p.type))p.active=false;
 }
 if(g.challenge||g.boss){dispatch();return}
 booth.offer('start',g);
 sequence(g.plan.name,g.mode==='story'?story[g.level].intro:rules[g.mode],g.mode==='story'&&g.level===0?(document.body.classList.contains('touch')?'Mit C greifen, mit Ziel eine Falle wählen und mit C werfen. B löst den Finisher aus.':'Mit E greifen, mit Tab eine Falle wählen und mit E werfen. K löst den Finisher aus.'):styles[g.hero][2],g.mode==='story');
}
let pages=[],pageNumber=0,ending=false,span=3.6;
function openPage(){
 const {title,line,quote,art=''}=pages[pageNumber];
 span=pages.length>1?5.4:3.6;intro=span;
 const more=pageNumber+1<pages.length;
 const next=more?btn('flip','Weiter ›','','flip'):'';
 const counter=pages.length>1?' · '+(pageNumber+1)+' / '+pages.length:'';
 show('intro',`${art}<article class="presspage"><div class="kicker">ZH 13 / ${ending?'Abspann':modes[g.mode]} / 0${g.level+1}${counter}</div><h1>${title}</h1><p class="bubble">${line}</p><p class="bubble second">${quote}</p><div class="row">${next}${btn('play',ending&&!more?'Ergebnis':'Überspringen','', 'primary')}</div></article><div id="count">${Math.ceil(span)}</div>`);
}
function sequence(title,line,quote,chapter=false,boss=false){
 ending=false;pageNumber=0;
 pages=[{title,line,quote,art:chapter||boss?illustration(boss?'boss':'chapter',g.level,'splashArt'):''}];
 if(chapter)pages.push(itinerary(g));
 openPage();
}
function flip(){
 if(screen!=='intro')return;
 if(++pageNumber<pages.length)openPage();else play();
}
function play(){
 intro=0;pages=[];
 if(ending){ending=false;result();return;}
 if(g?.held)g.updateContext();
 show('play','');sound.wake();
}
function suspendAudio(){
 const ctx=sound.ctx;
 if(ctx?.state==='running')ctx.suspend().catch(error=>{if(!document.hidden&&ctx.state!=='closed')console.warn(error)});
}
function pause(){
 g?.clearInput();
 show('pause',`<div class="stack"><span class="kicker">${g.plan.name}</span><h1>Sendepause</h1>${btn('play','Fortsetzen','','primary')}<div class="row">${g.roomProps.length&&!g.challenge?btn('rooms','Raumplan'):''}${btn('help','Steuerung')}${btn('settings','Einstellungen')}</div><div class="row">${btn('restart','Neustart')}${btn('home','Hauptmenü')}</div><p class="bubble">${story[g.level].ad}</p></div>`);
 suspendAudio();
}
function escape(){
 if(screen==='play')pause();
 else if(screen==='pause'||screen==='intro')play();
 else if(screen==='choose')return;
 else if(screen==='map')casting();
 else if(screen==='page')route('gallery');
 else if(['settings','help','rooms'].includes(screen)&&g)pause();
 else if(screen!=='warning')home();
}
function result(){
 const win=g.phase==='win',storyWin=g.mode==='story'&&win,more=storyWin&&g.level<7;
 const copy=story[g.level];
 const challenge=g.mode==='challenge'?g.challenge:null;
 const summary=challenge?medal[g.medals[challenge.index]]+' · '+challenge.points+' Treffer':g.stats.kills+' K. o.'+(g.stats.roomKills?' · '+g.stats.roomKills+' Umgebungs-K. o.':'')+(g.stats.roomCombos?' · '+g.stats.roomCombos+' Raumkombos':'')+(g.stats.trapHits?' · '+g.stats.trapHits+' Umgebungstreffer':'')+(g.stats.finishers?' · '+g.stats.finishers+' Finisher':'')+' · Kombo '+g.stats.bestCombo+' · Rang '+ranks[g.stats.bestRank];
 const line=storyWin?copy.defeat+' '+copy.outro:win?styles[hero][2]:copy.ad;
 show('result',`<article class="presspage"><span class="kicker">${g.plan.name} / Sendeschluss</span><h1>${win?'Sieg!':'Ausgespielt'}</h1>
 <h2>${n(g.score)} Punkte</h2><p>${summary}</p><p class="bubble second">${line}</p>
 <div class="row">${more?btn('next','Weiter','','primary'):''}${!win&&g.mode==='story'&&g.checkpoint?btn('resume','Ab Kontrollpunkt','','primary'):''}${btn('restart','Noch einmal')}${btn('home','Hauptmenü')}</div></article><div id="aside"></div>`);
 booth.tick(.02,g);
}
function route(go,i){
 switch(go){
 case 'accept':case 'gentle':
  data.accepted=true;if(go==='gentle')Object.assign(s,{reduced:true,flashes:true,ink:0,black:true});apply();persist();home();break;
 case 'mode':mode=i;level=mode==='story'?Math.min(7,data.completed.length):0;casting();break;
 case 'cast':if(screen==='home')mode='story';casting();break;
 case 'hero':data.hero=hero=+i;persist();casting();break;
 case 'outfit':{
  const count=1+Math.floor(data.completed.length/2);
  if(count===1){notify('Das erste Kostüm gibt es nach zwei Story-Bezirken.');break}
  data.costumes[hero]=(data.costumes[hero]+count+Number(i))%count;persist();casting();break;
 }
 case 'map':chooseLevel();break;
 case 'level':level=+i;chooseLevel();break;
 case 'start':
  if(mode==='story'&&level>data.completed.length||mode==='rush'&&data.completed.length<8)return;
  if(mode==='rush')level=0;start();break;
 case 'resume':start({checkpoint:data.checkpoints[level]||0,district:data.districts[level]});break;
 case 'trials':mode='challenge';show('trials',trials(data),true);break;
 case 'trial':level=Math.floor(i/2);mode='challenge';start({challenge:i%2});break;
 case 'play':play();break;
 case 'flip':flip();break;
 case 'home':home();break;
 case 'pause':pause();break;
 case 'rooms':if(g?.roomProps.length&&!g.challenge)show('rooms',roomGuide(g,i===''||i==null?roomIndex(g):+i),true);break;
 case 'roomPin':{
  const o=g?.roomProps.find(o=>o.id===+i);
  if(!o||o.spent||screen!=='rooms')break;
  g.roomPin=g.roomPin===o?null:o;g.throwLock=null;
  const scroll=panel.scrollTop;
  show('rooms',roomGuide(g,o.room),true);panel.scrollTop=scroll;
  panel.querySelector('[data-go="roomPin"][data-i="'+o.id+'"]')?.focus({preventScroll:true});
  break;
 }
 case 'next':level=g.level+1;mode='story';start();break;
 case 'restart':start({...config,autoAim:s.autoAim});break;
 case 'perk':g.choose(+i);play();break;
 case 'settings':show('settings',settings(data,!!g),true);break;
 case 'help':show('help',help(!!g),true);break;
 case 'page':if(data.secrets.includes(+i))show('page',readPage(data,+i,btn),true);break;
 case 'badges':case 'stats':case 'gallery':case 'archive':show(go,archive(data,go==='gallery'?'pages':i||go),true);break;
 case 'export':{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='black-white-ted.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1200);break;
 }
 case 'import':$('file').click();break;
 case 'reset':if(probe){if(confirm('Nur diese Spielprobe zurücksetzen?'))location.reload();break}if(confirm('Nur den Spielstand von BLACK, WHITE & TED samt Sicherung löschen?')){if(resetSave())location.reload();else notify('Speicher konnte nicht gelöscht werden.')}break;
 }
}
panel.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.opt;if(!k)return;
 const v=el.type==='checkbox'?el.checked:k==='foeMode'?el.value:+el.value;
 if(k==='difficulty')data.difficulty=v;
 else if(Object.hasOwn(practice,k)){practice[k]=v;return}
 else if(Object.hasOwn(s,k))s[k]=v;
 if(el.type==='range')el.nextElementSibling.value=v;
 apply();persist();
});
panel.addEventListener('change',async e=>{
 if(e.target.id!=='file')return;
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>500000)throw Error();
  const imported=decode(await file.text());
  if(!confirm('Den aktuellen Spielstand durch die geprüfte Datei ersetzen?'))return;
  Object.assign(s,imported.settings);Object.assign(data,imported,{settings:s,accepted:true});
  hero=data.hero;apply();persist();home();notify('Spielstand geladen');
 }catch{notify('Datei ungültig. Dein Spielstand bleibt erhalten.')}
});
document.addEventListener('click',e=>{const el=e.target.closest('[data-go]');if(el){sound.cue('menu');route(el.dataset.go,el.dataset.i)}});
document.addEventListener('keydown',e=>{
 if(screen!=='pause')sound.wake();
 if(screen==='intro'&&e.code==='ArrowRight'){e.preventDefault();flip();return}
 if(screen==='intro'&&['Enter','Space'].includes(e.code)){e.preventDefault();play()}
});
window.addEventListener('resize',()=>view.resize());
window.addEventListener('blur',()=>{input.clear();if(screen==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){booth.stop();input.clear();if(screen==='play')pause();suspendAudio()}});
document.body.classList.toggle('touch',matchMedia('(pointer:coarse)').matches);
function dispatch(){
 for(const [t,d] of events){
  probe?.event(t,d,g);
  hud.event(t,d,g);sound.cue(t,{hero:g.hero,level:g.level,...d});booth.offer(t,g,d);
  const before=data.badges.length;
  if(milestone(data,g,t,d)){
   persist();
   if(data.badges.length>before&&t!=='end'&&t!=='unlock')hud.say('banner','Erfolg · '+badges[data.badges.at(-1)][0],1.23);
  }
  if(t==='trainingReset'){config={...g.config};view.rig.reset();view.rig.yaw=g.player.yaw-Math.PI;hud.init(g)}
  if(t==='medal'){view.rig.reset();view.rig.yaw=g.player.yaw-Math.PI}
  if(t==='boss'||t==='challenge'){
   view.rig.reset();view.rig.yaw=g.player.yaw-Math.PI;
   if(t==='boss')sequence(d.name,'«'+story[g.level].boss+'»',bossTips[g.level],false,true);
   else sequence(d.name,d.goal,'Bronze / Silber / Gold · '+challenges[g.level][d.index].targets.join(' / '));
  }
  if(t==='phase'&&g.level===7)sequence('Sendestufe '+d.phase,d.phase===2?'Die Einschaltquote fällt. Wir werfen die Kulissen ab.':'Der Sender gehört mir! Die Schweiz sieht jetzt nur noch Werbung.',story[7].ad);
 }
 events=[];
 if(g.phase==='win'&&g.mode==='story'&&g.level===7){pages=credits();pageNumber=0;ending=true;openPage()}
 else if(g.phase==='win'||g.phase==='loss')result();
 else if(g.phase==='choose')show('choose','<div class="stack"><h1>Welle '+g.wave+'</h1>'+g.options.map((p,i)=>btn('perk',perks[p].name+' · '+perks[p].description,i)).join('')+btn('home','Show beenden')+'</div>');
}
function tick(dt){
 input.pollPad(dt);
 if(screen==='intro'){
  intro-=dt;
  if(intro<=0)flip();else $('count').textContent=Math.ceil(intro);
 }
 if(screen==='play'){
  lag+=dt;
  while(lag>=1/60&&screen==='play'){
   g.step(1/60,input.read(view.rig.yaw));lag-=1/60;dispatch();
  }
  if(screen==='play'){g.padActive=input.connected;booth.tick(dt,g);hud.draw(g,dt);if(g.mode==='sandbox')drawTraining(g,view)}
 }
 if(screen==='cast'||screen==='result')booth.tick(dt,g||{player:{state:'select'}});
 if(!g||['play','intro','result'].includes(screen)){
  sound.tick(g);
  if(screen==='result')g.player.t+=dt;
  view.render(g,dt,Math.max(intro/span,0));
 }
}
let samples=0,elapsed=0;
function frame(ms){
 const raw=(ms-prev)/1000,dt=Math.max(0,Math.min(.1,raw));prev=ms;
 if(!s.quality&&screen==='play'&&raw<.35){
  samples++;elapsed+=raw;
  if(elapsed>2.1){
   const fps=samples/elapsed,scale=Math.min(1,Math.max(.58,view.scale+(fps<39?-.12:fps>56?.05:0)));
   if(view.scale!==scale){view.scale=scale;view.resize()}
   samples=elapsed=0;
  }
 }
 tick(dt);requestAnimationFrame(frame);
}
apply();home();requestAnimationFrame(frame);
if(new URLSearchParams(location.search).has('qa'))window.qa={booth,sound,get game(){return g},get screen(){return screen},view,input,tick,get data(){return data},start,play,route};
