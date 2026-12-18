'use strict';
let g=gameState(),record=0,enabled=true,mono=false,synth=null;
const storageKey='ted-invaders.one-wave.v1', arcadeKey='ted-invaders.arcade.v1';
let arcadeBest=0;
try{
  const best=JSON.parse(localStorage.getItem(arcadeKey))?.best;
  if(Number.isSafeInteger(best)&&best>=0&&best<100000)arcadeBest=best;
}catch{}
try{
  // Die identische Ein-Wellen-Probe nur beim ersten Besuch übernehmen.
  const current=localStorage.getItem(storageKey);
  const saved=JSON.parse(current??localStorage.getItem('ted-invaders.preview.v1'));
  if(Number.isSafeInteger(saved?.best)&&saved.best>=0&&saved.best<100000)record=saved.best;
  enabled=saved?.sound!==false;
  mono=saved?.mono===true;
  if(current===null&&saved)save();
}catch{}
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify({best:record,sound:enabled,mono}))}catch{}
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
    if(synth.state==='suspended')synth.resume().catch(()=>{});
  }catch{}
}
function tone(from,to,length,gain=.035,type='square'){
  if(!enabled||synth?.state!=='running')return;
  const t=synth.currentTime,o=synth.createOscillator(),v=synth.createGain();
  o.type=type;o.frequency.value=from;o.frequency.exponentialRampToValueAtTime(to,t+length);
  v.gain.value=gain;v.gain.exponentialRampToValueAtTime(.0001,t+length);
  o.connect(v).connect(synth.destination);o.start();o.stop(t+length+.005);
}
function signal(event,beat=0){
  if(event==='step')tone([96,81,72,108][beat%4],48,.105,.055,'triangle');
  if(event==='fire')tone(820,145,.14);
  if(event==='hit')tone(290,54,.13,.06,'sawtooth');
  if(event==='bonus')tone(330,880,.5);
  if(event==='ouch')tone(152,26,.44,.08,'sawtooth');
  if(event==='between'){tone(235,710,.55);sync()}
  if(event==='lost'||event==='won'){
    tone(event==='won'?320:170,event==='won'?970:23,.75,.072);
    sync();
  }
  if(g.arcade){
    if(g.score>arcadeBest){
      arcadeBest=g.score;
      try{localStorage.setItem(arcadeKey,JSON.stringify({best:arcadeBest}))}catch{}
    }
  }else if(g.score>record){record=g.score;save()}
}
function sound(){
  enabled=!enabled;$('sound').setAttribute('aria-pressed',String(enabled));
  if(enabled){wake();tone(420,720,.09)}else if(synth?.state==='running')synth.suspend().catch(()=>{});
  save();
}
$('sound').setAttribute('aria-pressed',String(enabled));
const held=new Set(),touch=new Map();
function clearInput(){
  held.clear();touch.clear();
  for(const b of document.querySelectorAll('.down'))b.classList.remove('down');
}
function sync(){
  const mode=g.state,play=$('play');
  clearInput();
  document.body.dataset.mode=mode;
  $('variant').hidden=!['ready','won','lost'].includes(mode);
  $('classic').setAttribute('aria-pressed',String(!g.arcade));
  $('arcade').setAttribute('aria-pressed',String(g.arcade));
  play.hidden=mode==='playing';$('pause').hidden=mode!=='playing';
  if(play.hidden){$('status').textContent=g.arcade?'Welle '+(g.wave+1)+' · '+waves[g.wave].name:'Jagd läuft';return}
  const txt=mode==='ready'?'SPIEL STARTEN':mode==='between'?'NÄCHSTE WELLE':mode==='paused'?'WEITER':'NOCH MAL';
  play.setAttribute('aria-label',txt);
  const c=play.firstElementChild.getContext('2d');
  c.clearRect(0,0,122,12);
  label(c,txt,68,2,1,'#211735');
  const x=68-Math.floor(txt.length*3)-14;
  for(let i=0;i<6;i++)box(c,x+i,1+i,1,11-i*2,'#211735');
  const message={ready:g.arcade?'Arcade · drei Wellen':'Eine Welle. Schütze Teds Napf.',between:'Welle geschafft',paused:'Pause',lost:'Napf verloren',won:'Napf gerettet'};
  $('status').textContent=message[mode]+' · '+g.score+' Punkte';
}
function play(){
  if(g.state==='playing')return;
  wake();
  if(g.state==='between')g=advanceWave(g);
  else if(g.state!=='paused')g=gameState(g.arcade);
  g.state='playing';sync();tone(235,510,.22);
}
function pause(){
  if(g.state!=='playing')return;
  g.state='paused';sync();
  if(synth?.state==='running')synth.suspend().catch(()=>{});
}
$('play').onclick=play;$('sound').onclick=sound;$('pause').onclick=pause;
$('monitor').onclick=switchDisplay;
for(const id of ['classic','arcade'])$(id).onclick=()=>{
  if(!['ready','won','lost'].includes(g.state))return;
  g=gameState(id==='arcade');sync();$('play').focus({preventScroll:true});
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
  if(e.code==='Enter'&&document.activeElement?.matches('button,a'))return;
  if(e.code==='Space'&&$('variant').contains(document.activeElement))return;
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
