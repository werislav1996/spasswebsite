'use strict';
let g=gameState(),record=0,enabled=true,mono=false,ultra=false,synth=null;
const storageKey='ted-invaders.one-wave.v1', arcadeKey='ted-invaders.arcade.v1';
const endlessKey='ted-invaders.endless.v1';
const warehouseKey='ted-invaders.dosenlager.v1';
function validBest(best){
  return Number.isSafeInteger(best)&&best>=0&&best<100000?best:0;
}
function readBest(key){
  try{return validBest(JSON.parse(localStorage.getItem(key))?.best)}catch{return 0}
}
let endlessBest=0;
try{
  const value=JSON.parse(localStorage.getItem(endlessKey))?.best;
  if(Number.isSafeInteger(value)&&value>0)endlessBest=value;
}catch{}
let arcadeBest=readBest(arcadeKey),warehouseBest=readBest(warehouseKey);
try{
  // Die identische Ein-Wellen-Probe nur beim ersten Besuch übernehmen.
  const current=localStorage.getItem(storageKey);
  const saved=JSON.parse(current??localStorage.getItem('ted-invaders.preview.v1'));
  record=validBest(saved?.best);
  enabled=saved?.sound!==false;
  mono=saved?.mono===true;
  ultra=saved?.ultra===true;
  if(current===null&&saved)save();
}catch{}
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify({best:record,sound:enabled,mono,ultra}))}catch{}
}
function bestFor(game){
  return game.endless?endlessBest:game.mission?warehouseBest:game.arcade?arcadeBest:record;
}
function updateBest(){
  if(g.practice||g.score<=bestFor(g))return;
  if(g.endless)endlessBest=g.score;
  else if(g.mission)warehouseBest=g.score;
  else if(g.arcade)arcadeBest=g.score;
  else{record=g.score;save();return}
  try{localStorage.setItem(g.endless?endlessKey:g.mission?warehouseKey:arcadeKey,JSON.stringify({best:g.score}))}catch{}
}
function displayMode(){
  document.body.classList.toggle('mono',mono);
  $('monitor').setAttribute('aria-pressed',String(mono));
}
function switchDisplay(){mono=!mono;displayMode();save()}
displayMode();
function wake(){
  if(!enabled||!window.AudioContext)return;
  try{
    if(!synth)synth=new AudioContext();
    synth.resume().catch(()=>{});
  }catch{}
}
// Auch die verzögerten Teile eines Motivs gehören zum selben Stimmenlimit.
const voices=new Set();
function stopVoice(o){
  voices.delete(o);o.disconnect();o.stop();
}
function silence(){
  for(const o of voices)stopVoice(o);
  if(synth?.state==='running')synth.suspend().catch(()=>{});
}
function tone(from,to,length,gain=.035,type='square',delay=0){
  if(!enabled||synth?.state!=='running')return;
  if(voices.size>=8)stopVoice(voices.values().next().value);
  const t=synth.currentTime+delay,o=synth.createOscillator(),v=synth.createGain();
  o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+length);
  v.gain.setValueAtTime(gain,t);v.gain.exponentialRampToValueAtTime(.0001,t+length);
  voices.add(o);
  o.onended=()=>{voices.delete(o);o.disconnect();v.disconnect()};
  o.connect(v).connect(synth.destination);o.start(t);o.stop(t+length+.005);
}
function hitSound(row){
  switch(row){
    case 0: // Flügelschläge
      for(let i=0;i<3;i++)tone(620-i*125,230-i*60,.062,.035,'sawtooth',i*.046);
      break;
    case 1: // Zwei aufsteigende Blasen
      tone(265,890,.095,.07,'sine');tone(450,1380,.082,.055,'sine',.061);
      break;
    case 2:
      tone(1460,610,.025,.041);tone(1050,380,.032,.036,'square',.05);
      break;
    case 3:
      tone(167,52,.24,.07,'sawtooth');tone(455,270,.115,.046,'triangle');
      break;
  }
}
function signal(event,beat=0){
  updateBest();
  switch(event){
    case 'step':tone([96,81,72,108][beat%4],48,.105,.055,'triangle');break;
    case 'fire':tone(820,145,.14);break;
    case 'hit':hitSound(beat);break;
    case 'cover':tone(390,65,.043,.055,'sawtooth');break;
    case 'warn':tone(987,1175,.092,.032);break;
    case 'bonus':tone(330,880,.5);break;
    case 'can':tone(660,1320,.25,.053,'triangle');tone(990,1980,.24,.05,'triangle',.09);break;
    case 'ouch':tone(152,26,.44,.08,'sawtooth');break;
    case 'target':tone(523,523,.095);tone(784,784,.14,.032,'square',.062);break;
    case 'block':tone(110,93,.09,.044);break;
    case 'clear':tone(392,784,.32,.055,'triangle');break;
    case 'between':tone(235,710,.55);sync();break;
    case 'lost':case 'won':
      tone(event==='won'?320:170,event==='won'?970:23,.75,.072);sync();break;
  }
}
function sound(){
  enabled=!enabled;$('sound').setAttribute('aria-pressed',String(enabled));
  if(enabled){wake();tone(420,720,.09)}else silence();
  save();
}
$('sound').setAttribute('aria-pressed',String(enabled));
const held=new Set(),touch=new Map();
function clearInput(){
  held.clear();touch.clear();
  for(const b of document.querySelectorAll('.down'))b.classList.remove('down');
}
function sync(){
  const mode=g.state,play=$('play'),practice=$('practice');
  clearInput();
  document.body.dataset.mode=mode;
  $('variant').hidden=!['ready','won','lost'].includes(mode);
  const selected=g.endless?'endless':g.mission?'warehouse':g.arcade?'arcade':'classic';
  for(const b of $('variant').children)b.setAttribute('aria-pressed',String(b.id===selected));
  practice.hidden=mode!=='lost'||!g.mission;
  if(!practice.hidden)practice.firstElementChild.textContent='Raum '+(g.wave+1)+' üben';
  play.hidden=mode==='playing';$('pause').hidden=mode!=='playing';
  if(play.hidden){
    $('status').textContent=g.mission?(g.practice?'Übung · ':'')+g.mission.name+' · '+g.mission.hint:
      g.arcade?'Welle '+(g.wave+1)+' · '+waves[g.wave%waves.length].name:'Jagd läuft';
    return;
  }
  const txt=mode==='ready'?'SPIEL STARTEN':mode==='paused'?'WEITER':
    mode==='between'?(g.mission?'NÄCHSTER RAUM':'NÄCHSTE WELLE'):g.mission?'EINSATZ NEU':'NOCH MAL';
  play.setAttribute('aria-label',txt);
  const c=play.firstElementChild.getContext('2d');
  c.clearRect(0,0,122,12);
  label(c,txt,68,2,1,'#211735');
  const x=68-Math.floor(txt.length*3)-14;
  for(let i=0;i<6;i++)box(c,x+i,1+i,1,11-i*2,'#211735');
  const message={
    ready:g.endless?'Endlos · drei Leben für alle Wellen':g.mission?'Alarm im Dosenlager · vier Räume':g.arcade?'Arcade · drei Wellen':'Eine Welle. Schütze Teds Napf.',
    between:g.mission?'Raum geschafft':'Welle geschafft',paused:'Pause',lost:'Napf verloren',
    won:g.practice?'Übung geschafft':g.mission?'Lieferung gesichert':'Napf gerettet'
  };
  $('status').textContent=message[mode]+' · '+g.score+' Punkte';
}
function play(){
  if(g.state==='playing')return;
  wake();
  if(g.state==='between')g=advanceWave(g);
  else if(g.state==='lost'||g.state==='won')g=g.mission?missionState():gameState(g.arcade,0,Math.random,g.endless);
  last=performance.now();acc=0;
  g.state='playing';sync();tone(235,510,.22);
}
function pause(){
  if(g.state!=='playing')return;
  g.state='paused';sync();silence();
}
$('play').onclick=play;$('sound').onclick=sound;$('pause').onclick=pause;
$('monitor').onclick=switchDisplay;
// Beide Profile zeichnen bereits alle Originaleffekte. Das Raster hängt nur vom Spiel ab.
$('ultra').setAttribute('aria-pressed',String(ultra));
$('ultra').onclick=()=>{
  ultra=!ultra;
  $('ultra').setAttribute('aria-pressed',String(ultra));
  save();
};
$('practice').onclick=()=>{
  if(g.state!=='lost'||!g.mission)return;
  g=missionState(g.wave,true);play();
};
for(const id of ['classic','arcade','endless','warehouse'])$(id).onclick=()=>{
  if(!['ready','won','lost'].includes(g.state))return;
  g=id==='warehouse'?missionState():gameState(id!=='classic',0,Math.random,id==='endless');
  sync();$('play').focus({preventScroll:true});
};
for(const side of ['left','right','shoot']){
  const b=$(side);
  function press(){
    if(g.state==='ready')play();
    if(g.state!=='playing')return;
    if(side==='shoot')fire(g,signal);
  }
  b.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    e.preventDefault();b.setPointerCapture(e.pointerId);press();
    if(g.state==='playing'){touch.set(e.pointerId,side);b.classList.add('down')}
  });
  const up=e=>{
    touch.delete(e.pointerId);
    if(![...touch.values()].includes(side))b.classList.remove('down');
  };
  for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,up);
  b.addEventListener('click',e=>{if(!e.detail&&side==='shoot')press()});
}
const movement={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  // Eingabe auf der fokussierten Feuertaste darf keinen Dauerbeschuss auslösen.
  if(e.repeat&&e.code==='Enter'){e.preventDefault();return}
  if(e.code==='Enter'&&document.activeElement?.matches('button,a'))return;
  if(e.code==='Space'&&($('variant').contains(document.activeElement)||document.activeElement===$('practice')||document.activeElement===$('ultra')))return;
  if(!movement[e.code]&&!['KeyG','KeyM','KeyP','Escape','Space','Enter'].includes(e.code))return;
  e.preventDefault();if(e.repeat)return;
  if(e.code==='KeyG'){switchDisplay();return}
  if(e.code==='KeyM'){sound();return}
  if(e.code==='KeyP'||e.code==='Escape'){
    if(g.state==='playing')pause();else if(g.state==='paused')play();
    return;
  }
  if(g.state!=='playing'){
    if(e.code==='Space'||e.code==='Enter'||g.state==='ready')play();
    else return;
    if(!movement[e.code])return;
  }
  if(movement[e.code])held.add(e.code);
  if(e.code==='Space')fire(g,signal);
});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('resize',drawSky);
let last=performance.now(),acc=0,clock=0;
function frame(now){
  const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
  if(g.state==='playing'){
    clock+=dt;acc+=dt;
    const keys=[...[...held].map(code=>movement[code]),...touch.values()];
    const axis=Number(keys.includes('right'))-Number(keys.includes('left'));
    while(acc>=STEP){step(g,STEP,axis,signal);acc-=STEP}
  }else{
    if(g.state==='ready')clock+=dt;
    acc=0;
  }
  render(g,clock);requestAnimationFrame(frame);
}
drawSky();sync();requestAnimationFrame(frame);
