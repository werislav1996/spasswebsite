// Run from the repository root with node --test tests/stinkefinger-ninja*.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const html = fs.readFileSync(require.resolve('../stinkefinger-ninja.html'), 'utf8');
const block = (from,to) => {
  const start=html.indexOf(from), end=html.indexOf(to,start);
  assert.ok(start>=0 && end>start,from);
  return html.slice(start,end);
};
const target = () => {
  const listeners = new Map();
  return {addEventListener(type,callback){listeners.set(type,callback);},
    send(type,event){listeners.get(type)(event);}};
};
const origin=1710000000000, win=target(), ctx={window:win,AbortController,performance:{now:()=>100,timeOrigin:origin}};
vm.runInNewContext(block('/* Stinkefinger Ninja — DOM-free','/* @SN:RENDER')+
  block('/* Stinkefinger Ninja — real gesture','/* Stinkefinger Ninja — full-screen'),ctx);
const {Game,Input,CONFIG,geometry,clipInputSegment}=ctx.SN, step=CONFIG.step;
const swipe=(x1,x2,y=200,strokeId=1)=>({x1,x2,y1:y,y2:y,strokeId});
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b);
function setup(mode='classic') {
  const game=new Game({width:960,height:600,seed:42}), s=game.start(mode);
  s.status='playing'; s.objects.length=0;
  const spawn=(kind,x,y=200,extra={})=>game.spawnObject(kind,{x,y,vy:0,r:25,entered:true,...extra});
  return {game,s,spawn};
}
function probe(n,y=200,apple={},from=240,to=320,slow=0) {
  const {game,s,spawn}=setup();
  spawn('apple',300,224,{vy:360,...apple});
  s.slowLeft=slow;
  const segments=Array.from({length:n},(_,i)=>swipe(from+(to-from)*i/n,from+(to-from)*(i+1)/n,y));
  game.update(step,{segments});
  return s;
}
test('Gleicher Wisch bei 1–260 Samples, fallender Apfel, Kontrolltreffer und Eis',()=>{
  const counts=[1,2,4,8,16];
  assert.deepEqual(counts.map(n=>probe(n).score),[0,0,0,0,0]);
  assert.deepEqual(counts.map(n=>probe(n,210).score),[10,10,10,10,10]);
  assert.deepEqual(counts.map(n=>probe(n,200,{},240,320,1).score),[10,10,10,10,10]);
  const still={y:220,vy:0,r:30};
  const center=probe(1,220,still,60,380), edge=probe(1,243,still,60,380);
  assert.equal(center.score,10); assert.equal(edge.score,10);
  assert.notDeepEqual(center.halves,edge.halves);
  assert.deepEqual([1,240,260,4096].map(n=>probe(n,200,{x:880,y:200,vy:0},60,900).score),[10,10,10,10]);
  const {game,s,spawn}=setup();
  s.slowLeft=1; const apple=spawn('apple',300,224,{vy:360});
  game.update(step);
  close(s.elapsed,step);close(s.timeLeft,120-step);close(s.slowLeft,1-step);
  close(apple.y,224+360*step*.55+game.gravity()*(step*.55)**2/2);
});

const event=([t,x,y],pointerId=1)=>({timeStamp:t,clientX:x+5,clientY:y+9,pointerId,
  pointerType:'touch',buttons:1,preventDefault(){}});
function device() {
  const canvas={...target(),getBoundingClientRect:()=>({left:5,top:9,width:960,height:600})};
  const input=new Input(canvas);input.enabled=true;
  return {input,canvas,down:(p,id)=>canvas.send('pointerdown',event(p,id)),
    send:(name,p,id,samples=[])=>win.send(name,{...event(p,id),getCoalescedEvents:()=>samples.map(q=>event(q,id))})};
}
test('Clipping interpoliert beide Zeiten, langsame Bewegung und Ende blieben erhalten',()=>{
  const edge=clipInputSegment({x:-60,y:90,t:30},{x:120,y:90,t:90},90,200);
  close(edge.t1,50);close(edge.t2,80);
  const inner=geometry.clipSegment(edge,60,200);
  close(inner.t2,70);close(inner.seconds,.02);
  const {down,send,input}=device();
  down([origin+100,10,80]);send('pointermove',[105,10,80]);
  assert.equal(input.sample(100,110).segments.length,0);
  send('pointermove',[111,12,80],1,[[110,11,80]]);
  assert.equal(input.segments.length,0);
  send('pointerup',[130,30,80],1,[[112,13,80],[112,13,80],[120,20,80]]);
  const first=input.sample(110,120),last=input.sample(120,130);
  assert.equal(first.endedStrokes.length,0);close(first.segments[0].x1,10);close(first.segments.at(-1).x2,20);
  assert.equal(last.endedStrokes[0],1);close(last.segments[0].x1,20);close(last.segments.at(-1).x2,30);
  assert.equal(input.sample(130,140).segments.length,0);
});
test('Abbruch, Capture-Verlust, Fokuswechsel und Pause verwerfen ausstehende Teile',()=>{
  for(const reason of ['pointercancel','lostpointercapture','blur','orientationchange','pause']) {
    const {down,send,canvas,input}=device();
    down([100,40,80]);send('pointermove',[180,600,80]);
    assert.ok(input.sample(100,120).segments.length);
    if(reason==='pause'){input.enabled=false;input.enabled=true;}
    else (reason==='lostpointercapture'?canvas:win).send(reason,event([155,420,80]));
    send('pointerup',[180,600,80]);
    assert.equal(input.sample(120,200).segments.length,0);assert.equal(input.pointers.size,0);
  }
  const {game,s}=setup();game.pause();game.update(step,{segments:[swipe(0,400)]});
  assert.equal(s.elapsed,0);game.resume();game.resize(360,800);game.update(step);
  assert.equal(s.trails.length,0);
});

// Exercise the actual fixed-step loop. Only drawing, storage and audio are stubbed.
function playback(fps,batch,stall) {
  const {game,s,spawn}=setup(), {input,down,send}=device();
  spawn('apple',125,200,{vy:90});spawn('banana',230);spawn('sock',350);spawn('burger',550);
  spawn('melon',753,360,{vy:-90});
  const events=[],steps=[];
  const update=game.update.bind(game);
  game.update=(dt,input)=>{steps.push(input.segments.map(x=>x.x2));update(dt,input);};
  const frame=vm.runInNewContext('let accumulator=0,lastFrame=100,lastHUD=0;'+
    block('  // @SN:LOOP','  async function boot()')+'\nframe',{
    STEP:step,ready:true,active:()=>true,helpOpen:false,input,game,win:{requestAnimationFrame(){}},
    renderer:{draw(){}},syncStatus(){},audio:{tick(){},play(e){events.push(e);}},
    toastUntil:0,updateHUD(){}
  });
  const paths=[[[0,50,200],[20,160,200],[40,250,200],[60,315,108],[80,395,108],[100,480,200],[120,620,200]],
    [[0,630,360],[20,665,360],[40,688,360],[60,706,360],[80,748,360],[100,800,360],[120,850,360]]];
  const samples=paths.map((path,i)=>{
    const points=[];
    for(let j=1;j<path.length;j++) {
      const [t,x,y]=path[j-1], [,u,v]=path[j];
      for(let k=1;k<=5;k++)points.push([100+t+4*k,x+(u-x)*k/5,y+(v-y)*k/5]);
    }
    down([100,...path[0].slice(1)],i+1);return points;
  });
  const frames=[];
  for(let now=100+1000/fps;now<350;now+=1000/fps)if(now>100+stall)frames.push(now);
  if(stall)frames.unshift(100+stall);
  for(const now of frames) {
    samples.forEach((path,i)=>{
      const due=[];
      while(path.length&&path[0][0]<=now+1e-7)due.push(path.shift());
      if(batch&&due.length)send(path.length?'pointermove':'pointerup',due.at(-1),i+1,due);
      else for(const p of due)send(p[0]===220?'pointerup':'pointermove',p,i+1);
    });
    frame(now);
  }
  assert.equal(events.filter(e=>e.type==='swipe').length,2);
  assert.equal(s.stats.penaltyHits,0);
  assert.equal(game._groups.size+game._swipes.size+input.pointers.size+input.segments.length+input.endedStrokes.length,0);
  if(stall===80)assert.ok(Math.max(...steps[0].filter(x=>x<630))<160);
  return [events.filter(e=>e.type==='slice').map(e=>e.id),s.score];
}
test('30/60/120 Hz, zwei Finger, Kurve um die Socke, gebündelt, 80 ms und sechs Nachholschritte',()=>{
  for(const fps of [30,60,120])for(const batch of [false,true])for(const stall of [0,80,160])
    assert.deepEqual(playback(fps,batch,stall),[[2,3,6,5],170],JSON.stringify({fps,batch,stall}));
});

test('Jeder Kontakt zählt einmal, auch bei Gleichstand und gleichzeitigem Doppelfinger',()=>{
  const {game,s,spawn}=setup();
  const apple=spawn('apple',250),banana=spawn('banana',100),melon=spawn('melon',750);
  spawn('sock',880);
  s.charge=s.chargeMax;
  game.update(step,{segments:[swipe(0,310,200,2),swipe(0,310,200,1)],specialPressed:true});
  const events=game.drainEvents().filter(e=>e.type==='slice');
  assert.deepEqual(Array.from(events,e=>e.id),[banana.id,apple.id,melon.id]);
  assert.equal(events[2].special,true);assert.equal(s.stats.specials,1);assert.equal(s.score,40);
  assert.equal(s.halves.length,6);assert.equal(s.splats.length,3);assert.equal(s.charge,0);
  assert.equal(s.objects[0].kind,'sock');
  const other=setup();
  other.spawn('apple',500);other.spawn('apple',100);
  other.game.update(step,{segments:[{...swipe(0,200),t1:.012,t2:.016},{...swipe(400,600,200,2),t1:.001,t2:.005}]});
  assert.deepEqual(Array.from(other.game.drainEvents().filter(e=>e.type==='slice'),e=>e.id),[2,3]);
  assert.equal(other.s.charge,2);
});
test('Startapfel, Rundenende vor dem zweiten Ziel und Neustart in allen drei Modi',()=>{
  for(const [mode,duration] of [['classic',120],['zen',90],['revenge',180]]) {
    const game=new Game({seed:5}),s=game.start(mode);
    game.update(step,{segments:[swipe(480,480,294)]});
    assert.equal(s.status,'ready');assert.equal(s.timeLeft,duration);
    game.update(step,{segments:[swipe(300,610,294)],endedStrokes:[1]});
    assert.equal(s.score,10);assert.equal(s.status,'playing');
    s.elapsed=duration-step/2;s.time=s.elapsed;
    for(const x of [150,650])game.spawnObject('apple',{x,y:200,vy:0,entered:true});
    game.update(step,{segments:[swipe(0,800)],endedStrokes:[1]});
    assert.equal(s.result.score,20);assert.equal(s.status,'ended');assert.equal(s.result.reason,'time');
    const restart=game.start(mode);
    assert.equal(restart.timeLeft,duration);assert.equal(restart.score,0);
    assert.equal(restart.objects.length,1);assert.equal(game._swipes.size,0);
  }
});
test('Miss, 720 ms Schadenstoleranz, Zen und Fischwut',()=>{
  for(const mode of ['classic','zen']) {
    const {game,s,spawn}=setup(mode);
    const miss=()=>{spawn('apple',-100,200,{exposure:.5});game.update(step);};
    miss();miss();assert.equal(s.stats.missed,2);assert.equal(s.lives,mode==='zen'?0:2);
    for(let i=0;i<44;i++)game.update(step);
    miss();assert.equal(s.lives,mode==='zen'?0:1);
    spawn('fish',160);game.update(step,{segments:[swipe(0,300)]});
    assert.equal(s.rageLeft,mode==='zen'?0:6);
    if(mode!=='zen'){assert.equal(game._fishRage,6);assert.equal(s.charge,1);}
  }
});
test('Gold verdoppelt nur Gutes. Eine Socke unterbricht DUO vor der Auszahlung',()=>{
  const {game,s,spawn}=setup();
  for(const [i,k] of ['gold','duo','apple','apple','sock'].entries())spawn(k,100+100*i);
  game.update(step,{segments:[swipe(0,620)],endedStrokes:[1]});
  assert.equal(s.score,100+100+40-25);assert.equal(s.stats.combos,0);assert.ok(s.doubleLeft>9.9);
  assert.equal(game.drainEvents().some(e=>e.type==='challenge'),false);
});
test('Zeitfenster der Kombo gelten am Kontakt, auch innerhalb eines Schritts',()=>{
  function run(times) {
    const {game,s,spawn}=setup();
    for(const t of times) {
      while(s.time+step<t-1e-8)game.update(step);
      spawn('apple',200);
      game.update(step,{segments:[{...swipe(200,240),t1:t-s.time,t2:step}]});
    }
    game.update(step,{endedStrokes:[1]});
    return s.stats.bestCombo;
  }
  assert.equal(run([.005,.223,.44]),3);assert.equal(run([.005,.226,.44]),0);
  assert.equal(run([.005,.155,.305,.454]),4);assert.equal(run([.005,.155,.305,.456]),3);
});
test('Lange Sitzung behält keine abgeschlossenen Gesten',()=>{
  const {game,s}=setup('zen'),{input,down,send}=device();
  for(let i=0;i<2000;i++) {
    const t=100+i*20;
    down([t,40,50]);send('pointerup',[t+10,70,50]);
    game.update(step,input.sample(t,t+20));game.drainEvents();
  }
  assert.equal(game._groups.size+game._swipes.size+input.pointers.size+input.segments.length+input.endedStrokes.length,0);
  assert.ok(s.trails.length<=80 && s.halves.length<=38 && s.particles.length<=220 && s.splats.length<=22);
});

test('Verspätetes Bündel trifft an der alten Position, aber nie vor dem Abwurf',()=>{
  const {game,s,spawn}=setup(), {input,down,send}=device();
  const apple=spawn('apple',250,200,{vy:940});
  down([100,150,200]);
  for(let i=0;i<4;i++)game.update(step,input.sample(100+1000*i/60,100+1000*(i+1)/60));
  const banana=spawn('banana',250);
  send('pointerup',[115,350,200]);
  game.update(step,input.sample(100+4000/60,100+5000/60));
  const contact=game.drainEvents().find(e=>e.type==='slice');
  assert.equal(contact.id,apple.id);assert.ok(contact.at>0&&contact.at<.015);
  assert.equal(s.objects[0].id,banana.id);assert.equal(s.score,10);
  assert.ok(s.halves[0].life<1.39);
});
test('Speichergrenze erhält beide Enden, den Knick und getrennte Bahnen ohne Querlinie',()=>{
  const {input,down,send}=device();
  down([100,50,210],1);down([100,50,440],2);
  for(let i=1;i<=2800;i++) {
    const x=50+i*.25, y=210+8*Math.sin(i*.203);
    send('pointermove',[100+i/100,x,y],1);
    if(i===1000)send('pointermove',[110,x,90],1);
    send('pointermove',[100+i/100,x,440],2);
  }
  send('pointerup',[130,900,210],1);send('pointerup',[130,900,440],2);
  assert.ok(input.segments.length<=2048);
  const parts=input.sample(100,130).segments;
  for(const id of [1,2]){
    const own=parts.filter(p=>p.strokeId===id);
    assert.equal(own[0].x1,50);assert.equal(own.at(-1).x2,900);
    assert.ok(own.every(p=>p.pointerId===id));
  }
  assert.ok(parts.some(p=>p.y2===90));
  assert.ok(parts.every(p=>p.y1===440?p.y2===440:p.y2<300));
});
