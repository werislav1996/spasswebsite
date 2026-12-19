// node --test tests/feline-physics.test.cjs
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for(const name of ['physics','levels','model','view'])require('../feline-rider/'+name+'.js');
const { compile, spawn, step, Ride, contactPose, lastContact } = globalThis.FR;

const line = (x1,y1,x2,y2,type='blue') => ({x1,y1,x2,y2,type,group:1});
const flat = line(-500,0,6000,0);
function track(lines = [flat],speed=85,y=-15,objects=[]) {
  return {name:'Prüfstand',start:{x:0,y,dir:1,speed},lines,objects};
}
function ride(t,n,each = () => {}) {
  const w = compile(t), s = spawn(t);
  for (let i=0;i<n;i++) each(step(s,w));
  return s;
}
function arc(lines,x,y,r,start,end,steps) {
  for (let i=0;i<steps;i++) {
    const a = start+(end-start)*i/steps, b = start+(end-start)*(i+1)/steps;
    lines.push(line(x+r*Math.sin(a),y+r*Math.cos(a),x+r*Math.sin(b),y+r*Math.cos(b)));
  }
}
function loop(speed) {
  const l = [line(-100,0,550,0),line(680,7,818,7)];
  arc(l,818,-198,205,0,Math.PI*1.5,120);
  l.push(line(613,-198,613,92));
  arc(l,818,92,205,Math.PI*1.5,Math.PI*2,40);
  l.push(line(818,297,3600,297));
  return track(l,speed,-14);
}

test('Grün beeinflusst keinen Teil des Zustands, die Zeichenseite bestimmt den Kontakt',()=>{
  const empty = ride(track([]),130);
  assert.deepEqual(ride(track([{...flat,type:'green'}]),130),empty);
  assert.deepEqual(ride(track([line(6000,0,-500,0)]),130),empty);
  assert.ok(empty.box.y>300);
  const normal = ride(track(),130);
  assert.ok(normal.grounded);
  assert.ok(Math.abs(normal.box.y+13)<.16);
  assert.ok(normal.box.vx>70 && normal.box.vx<85);
});

test('Rot beschleunigt in Strichrichtung, auch entgegen der Startgeschwindigkeit',()=>{
  for (const dir of [1,-1]) {
    const t = track([{...flat,type:'red'}]);
    t.start.dir = dir;
    const s = ride(t,120);
    assert.ok(s.box.vx > dir*85 + 465);
    assert.ok(s.boosted);
  }
  const ceiling = track([line(2000,0,-2000,0,'red')],0,14);
  const s = spawn(ceiling), w = compile(ceiling);
  Object.assign(s.box,{a:Math.PI,vy:-80});
  for(let i=0;i<3;i++) step(s,w);
  assert.ok(s.box.vx < -1);
});

test('Eine einzelne schräge Linie trägt auch bei leicht überlappender Startecke',()=>{
  const t = track([line(-100,-40,900,360)],85,-14);
  const s = ride(t,120);
  assert.ok(!s.detached && s.grounded);
  assert.ok(Math.abs(s.box.a-Math.atan(.4))<.01);
  assert.ok(s.box.vx>250 && s.box.vy>90);
  assert.ok(Math.abs((s.box.x*.4-s.box.y)/Math.hypot(1,.4)-13)<.2);
});

test('Ein richtiger Looping mit Lücke hat Bodenkontakt auch am Scheitel und eine freie Ausfahrt',()=>{
  let top = false;
  const s = ride(loop(1050),420,state=>{
    if (state.box.y < -385 && state.grounded && state.box.vx < -450) top = true;
  });
  assert.ok(top);
  assert.equal(s.turns,1);
  assert.ok(s.box.x>1500 && s.grounded && !s.detached);
  assert.ok(Math.abs(s.box.y-284)<.3);
});

test('Ein geschlossener Kreis zieht den langsamen Karton nicht an die Decke',()=>{
  const circle = [];
  arc(circle,0,-205,205,0,Math.PI*2,180);
  let released = false;
  const s = ride(track(circle,620,-17),170,state=>{
    if (state.flight>.15 && state.box.y < -225) released = true;
  });
  assert.ok(released);
  assert.equal(s.turns,0);
  assert.ok(s.detached && s.box.vy>100);
});

test('Physikschritte sind unabhängig von der Bildrate und ab einem geklonten Zustand exakt wiederholbar',()=>{
  const t = loop(1050);
  const ref = ride(t,360);
  for (const speed of [.1,.25,.5,1,2,4]) {
    const s = spawn(t), w = compile(t);
    let ticks = 0;
    while (s.tick < 360) {
      ticks += 120/60 * speed;
      while (ticks >= 1 && s.tick < 360) { step(s,w); ticks--; }
    }
    assert.deepEqual(s,ref);
  }
  const checkpoint = structuredClone(ride(t,187));
  const terrain = compile(t);
  while(checkpoint.tick<360) step(checkpoint,terrain);
  assert.deepEqual(checkpoint,ref);
});

test('Auch ein Aufschlag mit über 100 Punkten Weg pro Zeitschritt durchschlägt dünne Linien nicht',()=>{
  const t = track([flat],100,-65);
  const s = spawn(t);
  s.box.vy = 18000;
  step(s,compile(t));
  assert.ok(s.impact>17500 && s.box.y<=-13 && s.box.vy<0 && s.detached);
});

test('Frontalkollision trennt Ted vom Karton, die Gelenke bleiben begrenzt',()=>{
  const t = track([flat,line(320,0,320,-900)],780);
  const s = ride(t,510,state=>{
    assert.ok(state.box.x<320 && state.cat.x<320);
    assert.ok(Math.hypot(state.head.x-state.cat.x,state.head.y-state.cat.y)<21);
    for (const paw of state.paws) assert.ok(Math.hypot(paw.x-state.cat.x,paw.y-state.cat.y)<26);
  });
  assert.ok(s.detached);
  assert.ok(Math.abs(s.box.x-s.cat.x)>60);
  assert.ok(s.cat.y<=-12.9 && s.head.y<=-12.9);
  const replay = structuredClone(ride(t,110)), w = compile(t);
  while (replay.tick<s.tick) step(replay,w);
  assert.deepEqual(replay,s);
});

test('Karton und Kater bleiben nach einem harten senkrechten Sturz über dem Boden',()=>{
  const s=ride(track([flat],0,-500),590,state=>{
    assert.ok(state.box.y<=-11 && state.cat.y<=-12.9 && state.head.y<=-12.9);
    for (const paw of state.paws) assert.ok(paw.y<=-4.4);
  });
  assert.ok(s.detached);
});

test('Der Schal liegt auf der Strecke, folgt der Trägheit und behält seine Länge',()=>{
  const idle = ride(track([flat],0),360);
  const fast = ride(track([flat],700),360);
  assert.ok(idle.scarf.at(-1).y>-4 && fast.scarf.at(-1).y<-18);
  for (const s of [idle,fast]) {
    assert.ok(s.scarf.at(-1).x < s.cat.x-50);
    for (let i=1;i<s.scarf.length;i++) {
      const p = s.scarf[i], q = s.scarf[i-1];
      assert.ok(p.y<=-3.49 && Math.abs(Math.hypot(p.x-q.x,p.y-q.y)-8)<.01);
    }
  }
});

test('Feder wirft hoch, Kissen dämpft, Ball erhält Impuls, Kiste und Kratzbaum blockieren',()=>{
  const jump = ride(track([flat],250,-15,[{x:150,y:7,type:'spring'}]),280);
  assert.ok(jump.airtime>1.4 && jump.grounded && !jump.detached);
  const pillow = ride(track([],0,-600,[{x:0,y:7,type:'pillow'}]),240);
  assert.deepEqual(pillow.pillows,[0]);
  assert.ok(pillow.grounded && !pillow.detached);
  const ball = ride(track([flat],250,-15,[{x:150,y:-12,type:'ball'}]),185);
  assert.ok(ball.balls[0].x>350 && ball.balls[0].w>0);
  for (const type of ['tree','box']) {
    const s = ride(track([flat],250,-15,[{x:150,y:-14,type}]),115);
    assert.ok(s.box.vx < 0 && s.box.x < 130);
  }
});

test('Fahne überschreibt den letzten Treffer, aber weder Absprung noch Federindex',()=>{
  const spring={type:'spring',x:100,y:7};
  const t=track([],0,-13,[spring,{type:'flag',x:100,y:-13}]);
  t.start.x=100;
  const s=new Ride(t).step();
  assert.deepEqual([s.tick,s.hitObject,s.springTick,s.springIndex,s.usedSpring],[1,1,1,0,true]);
  assert.deepEqual(s.flags,[1]);
  t.start.x=60;
  t.objects=[spring];
  const edge=new Ride(t).step();
  assert.equal(edge.hitObject,0);
  assert.ok(contactPose(edge,0).compression>0 && !edge.springTick && !edge.usedSpring);
});

test('Zwei belastete Federn, vier Teilschritte und nur ein Absprung',()=>{
  const springs=xs=>xs.map(x=>({type:'spring',x,y:7}));
  const r=new Ride(track([],1400,-13,springs([-40,0])));
  const s=r.step();
  assert.deepEqual(s.supports.map(h=>h.object),[0,1]);
  assert.deepEqual(s.releases.map(h=>h.object),[1]);
  assert.equal(s.springIndex,1);
  assert.ok(contactPose(s,0).compression>0 && contactPose(s,1).compression<0);
  r.step();
  assert.ok(!contactPose(s,0) && contactPose(s,1).compression<0);
  const next=new Ride(track([],250,-13,springs([0,370]))), launches=[];
  while(next.state.tick<210){
    const p=next.step();
    if(p.springTick===p.tick)launches.push([p.tick,p.springIndex]);
  }
  assert.deepEqual(launches,[[1,0],[181,1]]);
  assert.deepEqual(next.state.releases,[]);
});

test('Ball und lose Pfote springen unabhängig vom Karton',()=>{
  const t=track([],0,-13,[{type:'spring',x:100,y:7},{type:'ball',x:112,y:-12}]);
  const s=spawn(t);
  s.detached=true;
  for(const p of [s.cat,s.head,...s.paws]){p.x+=100;p.y+=2.5}
  step(s,compile(t));
  assert.ok(s.balls[0].vy<0 && s.paws[0].vy<0);
  assert.ok(!s.springTick && !contactPose(s,0));
  assert.deepEqual(s.supports,[]);
});

test('Die Last mehrerer Ecken und Teilschritte ergibt eine Auflage, danach entspannt sich das Kissen',()=>{
  const r=new Ride(track([],1200,-13,[{type:'pillow',x:0,y:7}]));
  const s=r.step();
  assert.equal(s.supports.length,1);
  assert.ok(Math.abs(s.supports[0].load-2.6*600/120)<.01);
  while(s.tick<6)r.step();
  assert.deepEqual(s.pillows,[0]);
  assert.deepEqual(s.supports,[]);
  assert.equal(s.releases.length,1);
  const start=contactPose(s,0);
  while(s.tick<29)r.step();
  assert.ok(contactPose(s,0).compression<start.compression);
  assert.equal(contactPose(r.step(),0),undefined);
  assert.deepEqual(contactPose(r.seek(6),0),start);
});

test('Katzenlift zeigt bei direkter Fahrt und Rücklauf dieselben Kontakte, Phasen und Ziele',()=>{
  const t=structuredClone(FR.challenges[7]);
  t.lines.push({...line(127,0,266,0),group:1+Math.max(...t.lines.map(l=>l.group))});
  const r=new Ride(FR.decode(JSON.parse(JSON.stringify(FR.encode(t))))), frames=new Map();
  while(r.state.tick<370){
    const s=r.step();
    if([161,173,174,175,179,192,311,370].includes(s.tick))frames.set(s.tick,structuredClone(s));
  }
  for(const [tick,ref] of [...frames].reverse()){
    const s=r.seek(tick);
    assert.deepEqual(s,ref);
    assert.equal(s.springIndex,tick>=174?0:undefined);
    assert.equal(!!s.usedSpring,tick>=174);
    assert.equal(s.wonAt,tick===370?370:undefined);
    assert.equal(lastContact(s)?.tick,tick>=311?311:tick>=174?174:undefined);
    assert.deepEqual(contactPose(s,0),contactPose(ref,0));
    const phase=contactPose(s,0)?.compression||0;
    assert.equal(Math.sign(phase),tick<174?1:tick<192?-1:0);
  }
});

test('Futter, Karotten und Ziele reagieren einmal je Objekt und erst bei Kontakt',()=>{
  const objects = ['food','can','carrot','flag'].map((type,i)=>({x:100+i*90,y:-24,type}));
  const t = track([flat],250,-15,objects);
  const before = ride(t,10);
  assert.equal(before.nearFood,1);
  assert.deepEqual(before.collected,[]);
  const s = ride(t,230);
  assert.deepEqual(s.collected,[0,1]); assert.deepEqual(s.carrots,[2]); assert.deepEqual(s.flags,[3]);
});

test('Der Rasterindex hält 25 000 Segmente lokal und erfasst lange Diagonalen über negative Zellen',()=>{
  const lines = Array.from({length:25000},(_,i)=>line(10*i-100,0,10*i-90,0));
  const t = track(lines,850), w = compile(t);
  assert.ok(w.query(-100,-50,100,50).length<45);
  const s = ride(t,1200);
  assert.ok(s.grounded && s.box.x>7200 && s.box.y<-12.9);
  const diagonal = compile(track([line(-800,-800,1100,1100),line(-1e6,-1e6,1e6,1e6)]));
  assert.equal(diagonal.query(-415,-415,-404,-404).length,2);
});
