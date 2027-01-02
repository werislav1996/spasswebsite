// Run with node tests/untitled-ted-game.test.cjs. The simulation has no DOM or storage.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const source = require('node:fs').readFileSync(path.resolve(__dirname, '../untitled-ted-game.html'), 'utf8');
Function(source.slice(source.indexOf('/* @UT:ENGINE'), source.indexOf('/* @UT:RENDER')))();
const {Game, CONFIG, PLANS, ROUTINES, DISTRACTORS} = globalThis.UT;
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
function session(routine, plan = null) {
  const g = new Game({routine,plan}), s = g.start(), p = s.player;
  const tick = input => g.update(CONFIG.step,input);
  function wait(seconds) { for (let i=0; i<seconds*60; ++i) tick(); }
  function press(key='actionPressed') { tick({[key]:true}); tick(); }
  function contact(item) {
    assert.equal(s.toss?.id,item.id,'contact must be deferred');
    let released=false;
    for(let frame=0;s.toss && frame<45;frame++){
      assert.ok(!g.task(item.id)?.done && !g.events.some(e=>e.type==='achievement' && e.id===item.id));
      assert.ok(!['ground','secured'].includes(item.status));
      if(s.toss.phase==='flight'){
        released=true;
        assert.equal(p.carrying,null);
        assert.notEqual(s.action.kind,'pickup');
      }
      tick();
    }
    assert.ok(released && !s.toss,'no transfer left pending');
  }
  function go(target) {
    const route = g.findPath(p,target);
    assert.ok(route.length, 'unreachable '+JSON.stringify(target));
    for (const node of route) {
      for (let frame=0; distance(p,node)>2.4; frame++) {
        assert.ok(frame<650, 'blocked '+JSON.stringify([s.mode,p,node]));
        const d=distance(p,node);
        tick({moveX:(node.x-p.x)/d,moveY:(node.y-p.y)/d});
      }
    }
  }
  return {g,s,p,go,tick,press,wait,contact};
}
const checks=UT.checkWG();
assert.equal(checks.length,25);
console.log(checks.length+' WG checks passed, including all single pranks and timed games.');

// The evening layout has two loops for residents and two shortcuts for Ted.
// Check actual collision and route data rather than the artwork or wall count.
for (const routine of Object.keys(ROUTINES)) {
  const evening=routine==='evening';
  const {g,s}=session(routine);
  assert.equal(g.walkable(196,450,20,false),evening,'sliding door');
  assert.equal(g.walkable(620,565),evening,'plant room entrance');
  assert.equal(g.walkable(620,707),!evening,'old plant room entrance');
  assert.equal(g.walkable(322,450),!evening,'morning hatch');
  assert.equal(g.walkable(472,450),evening,'evening hatch');
  assert.equal(g.walkable(865,600),!evening,'blanket beside the hatch');
  assert.equal(g.walkable(900,266),!evening,'sofa blocks the opposite side of the rug');
  assert.equal(g.walkable(900,482),evening,'coffee table hides Ted');
  if(evening)for(const cat of [true,false]){
    // A stray free cell behind furniture would make an unreachable investigation target.
    const nav=g.makeNav(cat), start=g.nearestNode(cat?s.player:s.npcs[0],nav);
    const seen=new Set([start]);
    for(const i of seen)for(const next of [i-1,i+1,i-nav.cols,i+nav.cols]){
      if(nav.free[next])seen.add(next);
    }
    assert.equal(seen.size,nav.free.filter(Boolean).length,cat?'cat routes':'resident routes');
  }
  for (const hatch of s.walls.filter(w=>w.catPass)) {
    const x=hatch.x+hatch.w/2, y=hatch.y+hatch.h/2;
    const north={x,y:y-42}, south={x,y:y+42};
    assert.ok(g.clearLine(north,south,true,18),hatch.id);
    assert.ok(!g.clearLine(north,south,false,20),hatch.id);
    assert.ok(!g.clearLine(north,south,false,0,true),'no sight through '+hatch.id);
    for(const sign of [1,-1]){
      const ted={x,y:y-42*sign,r:18}, human={x,y:ted.y,r:20};
      g.moveActor(ted,0,84*sign,true);
      g.moveActor(human,0,84*sign,false);
      assert.ok((ted.y-y)*sign>40 && (human.y-y)*sign<0,routine+' '+hatch.id);
    }
  }
  for(const plan of [null,'free','tea']){
    const {g,s,p}=session(routine,plan);
    const targets=[s.box,...s.items,...s.pranks,...s.annex.ports];
    if(s.props)targets.push(...Object.values(s.props),...DISTRACTORS);
    if(s.tea)targets.push(s.tea.table,s.tea.fern,s.tea.pillow,s.tea.timer);
    for(const point of targets) {
      const path=g.findPath(p,point);
      // Items on the edge of furniture need a reachable pickup, not room to stand on them.
      assert.ok(path.length && distance(path.at(-1),point)<=CONFIG.reach && g.clearLine(path.at(-1),point),
        routine+' target '+JSON.stringify(point));
    }
    for(const n of s.npcs)for(const [i,point] of n.route.entries()){
      const path=g.findPath(n.route.at(i-1),point,false);
      assert.ok(g.walkable(point.x,point.y,n.r,false) && path.length && distance(path.at(-1),point)<10,
        [routine,plan,n.id,i,'patrol'].join(' '));
    }
  }
}
function beginThrow(routine, plan='cup') {
  const run=session(routine,plan);
  const {g,s,p,go,press,tick}=run, cup=g.item('cup');
  go(cup);press('meowPressed');press();
  assert.equal(p.carrying,'cup');
  go({x:656,y:312});
  assert.equal(s.action.label,'WERFEN');
  tick({actionPressed:true});
  assert.equal(s.toss.phase,'windup');
  assert.equal(cup.status,'carried');
  assert.ok(!g.task('cup').done && !s.props.basket.hitAt);
  return run;
}
function release(run) {
  const {g,s,p,tick}=run;
  for(let i=0;s.toss?.phase==='windup' && i<12;i++) tick();
  const cup=g.item('cup');
  assert.equal(cup.status,'flight');
  assert.equal(p.carrying,null);
  assert.deepEqual(s.toss.from,{x:cup.x,y:cup.y,z:cup.z});
  assert.ok(s.toss.duration>=.25 && s.toss.duration<=.46);
  assert.equal(s.toss.progress,0);
}
for(const routine of Object.keys(ROUTINES)){
  // Fastest known input sequence, then the same sequence with the last action on the final tick.
  for(const lastTick of [false,true]){
    const {g,s,go,press}=session(routine);
    for(const id of ['phone','keys','sandwich']){
      go(g.item(id));press('meowPressed');press();
      go(id==='keys'?{x:175,y:760}:s.box);press();
    }
    assert.equal(s.action.kind,'finish');
    if(lastTick) s.elapsed=CONFIG.duration-CONFIG.step;
    press();
    assert.equal(s.mode,'won');
    assert.equal(s.catches,0);
    const routeFrames=routine==='breakfast'?1176:1670;
    assert.ok(Math.abs(s.elapsed-(lastTick?180:routeFrames*CONFIG.step))<1e-6);
    if(!lastTick) console.log(routine,'classic route',s.elapsed.toFixed(1),'s, no catches');
  }
  const run=beginThrow(routine);
  const {g,s,p,tick,wait}=run, cup=g.item('cup'), basket=s.props.basket;
  const at=s.time, range=distance(p,basket);
  release(run);
  const released=s.time;
  tick();tick();
  assert.ok(cup.z>s.toss.from.z && distance(cup,basket)>0);
  g.pause();
  const frozen=g.snapshot();
  wait(2);
  assert.deepEqual(g.snapshot(),frozen);
  g.resume();
  for(let frame=0;s.toss && frame<30;frame++){
    assert.ok(!g.task('cup').done && !basket.hitAt);
    assert.ok(!g.events.some(e=>e.type==='achievement'));
    assert.equal(cup.status,'flight');
    tick({moveX:-1,actionPressed:frame%2===0});
  }
  assert.equal(cup.status,'secured');
  assert.equal(distance(cup,basket),0);
  assert.equal(basket.hitAt,s.time);
  assert.equal(g.task('cup').at,s.time);
  assert.equal(s.sounds.filter(q=>q.kind==='cup').length,1);
  assert.deepEqual(s.npcs.filter(n=>n.source==='cup').map(n=>n.id),[routine==='breakfast'?'diana':'lara']);
  assert.ok(distance(p,basket)>basket.r,'Ted ran away before contact');
  wait(1);
  assert.equal(g.drainEvents().filter(e=>e.type==='achievement' && e.id==='cup').length,1);
  console.log(routine,'cup at',range.toFixed(1),'units, windup',(released-at).toFixed(3),'s, flight',(basket.hitAt-released).toFixed(3),'s');
}
// Interrupt the windup, a throw in flight and the entire game. No late achievements.
for(const interruption of ['caught','resetPlan','newGame','targetMoved','wall']){
  const run=beginThrow('breakfast','free');
  const {g,s,p,tick,wait}=run, cup=g.item('cup');
  if(interruption==='caught'){
    const n=s.npcs.find(n=>n.id==='martin');
    Object.assign(n,{x:p.x+22,y:p.y,angle:Math.PI,calm:0,distractedUntil:0});
    g.setNPCState(n,'chase',p);
    tick();
    assert.equal(s.catches,1);
  } else {
    release(run);
    if(interruption==='resetPlan')g.resetPlan('cup');
    if(interruption==='newGame'){g.reset('evening','soil');g.start();tick({moveX:1});}
    if(interruption==='targetMoved')s.props.basket.x+=150;
    if(interruption==='wall'){
      const wall={id:'test-divider',x:716,y:290,w:4,h:120};
      s.walls.push(wall);g._rects.push(wall);
    }
  }
  wait(1);
  assert.ok(!g.state.toss && !g.drainEvents().some(e=>e.type==='achievement'));
  if(interruption==='newGame')assert.equal(g.state.plan,'soil');
  else if(interruption==='resetPlan')assert.ok(cup.status==='home' && distance(cup,cup.home)===0);
  else {
    assert.equal(cup.status,'ground');
    assert.ok(g.walkable(cup.x,cup.y));
    if(!g.near(cup))run.go(cup);
    if(interruption==='wall')assert.ok(cup.x<716);
    run.press();assert.equal(p.carrying,'cup');
  }
}
{
  const {g}=session('breakfast');
  // Walking under a table is legal. A low throw collides, a high one clears it.
  const a={x:1420,y:205,z:18}, b={x:1490,y:205,z:20};
  assert.ok(g.clearLine(a,b,true) && !g.flightClear(a,b,'throw'));
  assert.ok(g.flightClear({...a,z:65},{...b,z:57},'throw'));
  assert.ok(!g.flightClear({x:322,y:420,z:80},{x:322,y:489,z:80},'throw'),'solid wall over the cat flap');
}
{
  const {g,s,p,go,press,contact}=session('breakfast','slipper'), shoe=g.item('slipper');
  go(shoe);press('meowPressed');press();go({x:310,y:730});
  assert.equal(s.action.label,'ABLEGEN');
  press();
  assert.equal(shoe.status,'sliding');
  contact(shoe);
  assert.ok(shoe.status==='ground' && g.near(shoe));
  assert.equal(g.drainEvents().filter(e=>e.type==='drop' && e.item==='slipper').length,1);
  press();assert.equal(p.carrying,'slipper');
}
{
  // A landing place may become occupied after release. Keep the object on Ted's side.
  const {g,s,p,press,contact}=session('breakfast');
  const [near,far]=s.annex.ports, keys=g.item('keys');
  Object.assign(p,near);Object.assign(keys,near,{status:'ground'});
  press();press();
  Object.assign(g.item('phone'),far,{status:'ground'});
  contact(keys);
  assert.ok(keys.status==='ground' && !keys.passed && keys.x<s.annex.divider && g.near(keys));
  press();assert.equal(p.carrying,'keys');
  assert.ok(g.passTarget() && distance(g.passTarget(),far)>=33);
}
for (const routine of Object.keys(ROUTINES)) {
  const {g,s,p,go,tick,press,wait,contact}=session(routine,'free');
  const q=s.props;
  if(routine==='evening'){tick({moveX:1});wait(7.2);}
  for(const d of DISTRACTORS){go(d);press();}
  assert.ok(g.task('trio').done, routine+' trio');
  go(q.door);
  for(let frame=0;s.action.kind!=='callDoor' && frame<60*50;frame++)tick();
  press();wait(7);
  assert.ok(g.task('door').done,routine+' door');
  go(q.keyboard);press();wait(2.1);
  go(q.soil);press();go(q.rug);press();
  for(const id of ['slipper','cup']){
    go(g.item(id));press('meowPressed');press();
    assert.equal(p.carrying,id);
    // Lara now comes through the lower doorway. Take the open kitchen door behind her.
    if(routine==='evening' && id==='slipper') go({x:192,y:400});
    go(g.goalFor(id));press();
    if(id==='cup') contact(g.item(id));
  }
  assert.ok(g.allDone(),routine+' '+JSON.stringify(s.tasks));
  assert.equal(s.timeLeft,null);
  assert.deepEqual(g.drainEvents().filter(e=>e.type==='achievement').map(e=>e.id).sort(),Object.keys(PLANS).sort());
  console.log(routine, 'all six pranks in one free game',s.time,s.catches);
}
for (const routine of Object.keys(ROUTINES)) {
  const {g,s,p,go,press,contact}=session(routine);
  const {ports,top,shortcut}=s.annex;
  const phone=g.item('phone');
  go(phone);press('meowPressed');press();
  assert.equal(p.carrying,'phone');
  go(ports[0]);assert.equal(s.action.kind,'pass');press();contact(phone);
  assert.equal(phone.status,'ground');
  assert.equal(p.carrying,null);
  assert.deepEqual([phone.x,phone.y],[ports[1].x,ports[1].y]);
  assert.equal(s.action.kind,'none','no reaching through the wall');
  go(top);go(ports[1]);press();
  assert.equal(p.carrying,'phone');
  assert.equal(s.action.kind,'pass');press();contact(phone);
  assert.equal(phone.status,'ground');
  assert.ok(distance(phone,ports[0])<1);
  assert.equal(s.tasks.filter(t=>t.done).length,0);
  assert.ok(!g.drainEvents().some(e=>e.id==='shortcut'));
  go(shortcut);go(ports[0]);
  assert.equal(g.drainEvents().filter(e=>e.id==='shortcut').length,1);
  press();assert.equal(p.carrying,'phone');
  go(s.box);press();assert.equal(phone.status,'secured');
  for(const prank of s.pranks)go(prank);
  assert.equal(s.pranks.filter(prank=>prank.done).length,3);
  for(const id of ['keys','sandwich']){
    go(g.item(id));press('meowPressed');press();
    assert.equal(p.carrying,id);
    go(id==='keys'?{x:175,y:760}:s.box);press();
    assert.equal(g.item(id).status,'secured');
  }
  press();
  assert.equal(s.mode,'won');
  assert.ok(s.timeLeft>0);
  console.log(routine,'round trip, all timed tasks and bonus pranks',s.time,s.catches,s.score);
}
for(const routine of Object.keys(ROUTINES)){
  // Walk both directions across both thresholds. The quiet entrance must not trigger the cans.
  for(const gate of ['top','shortcut'])for(const sign of [1,-1]){
    const {g,s,p,tick,wait}=session(routine);
    const mark=s.annex[gate];
    Object.assign(p,{x:mark.x-sign*34,y:mark.y});
    for(let i=0;i<49;i++)tick({moveX:sign,sneak:true});
    assert.ok((p.x-mark.x)*sign>30);
    const sounds=g.drainEvents().filter(e=>e.id==='shortcut');
    assert.equal(sounds.length,gate==='shortcut'?1:0);
    if(gate==='top')continue;
    assert.deepEqual(sounds[0].heard,['martin','lara','diana']);
    for(const n of s.npcs){
      assert.equal(n.state,'investigate');
      assert.equal(n.source,'shortcut');
      assert.deepEqual(n.target,mark);
      assert.ok(n.moving && n.distractedUntil<=s.time);
    }
    wait(31);
    assert.ok(s.npcs.every(n=>n.state==='routine'),routine+' residents must resume');
    for(let i=0;i<25;i++)tick({moveX:-sign});
    assert.equal(g.drainEvents().filter(e=>e.id==='shortcut').length,1);
  }
  const {g,s,p,tick,go,press}=session(routine);
  go(s.box);press();assert.ok(p.inBox);
  const guard=s.npcs.find(n=>n.id===(routine==='evening'?'lara':'diana'));
  const visited=new Set();
  for(let i=0;i<60*75;i++){
    tick();
    if(guard.x>1390)visited.add(guard.y<440?'north':guard.y>610?'south':'between');
    if(guard.x<1190 && visited.has('south') && visited.has('north'))visited.add('back');
  }
  assert.ok(visited.has('back'),routine+' patrol through both entrances and back');
  for(const table of s.furniture.filter(f=>f.catPass && f.x>1280)){
    Object.assign(p,{x:table.x+table.w/2,y:table.y+table.h/2});
    assert.ok(g.walkable(p.x,p.y) && !g.walkable(p.x,p.y,20,false));
    for(const n of s.npcs){
      Object.assign(n,{x:table.x-60,y:p.y,angle:0});
      assert.equal(g.canSee(n),false);
    }
  }
  let drops=0;
  for(let x=1170;x<1840;x+=20)for(let y=50;y<=850;y+=20){
    if(!g.walkable(x,y))continue;
    Object.assign(p,{x,y});
    for(let i=0;i<8;i++){
      p.angle=i*Math.PI/4;
      const spot=g.safeDrop();
      assert.ok(spot && g.walkable(spot.x,spot.y) && g.near(spot),'safe drop '+x+','+y);
      drops++;
    }
  }
  for(const plan of [null,'free']){
    const test=session(routine,plan), a=test.s.annex;
    for(const item of test.s.items){
      Object.assign(test.p,a.ports[0]);
      Object.assign(item,a.ports[0],{status:'ground'});
      test.press();
      assert.equal(test.p.carrying,item.id);
      test.press();test.contact(item);
      assert.ok(test.g.walkable(item.x,item.y) && item.x>a.divider && item.status==='ground');
    }
    for(const item of test.s.items){
      assert.ok(test.s.items.every(i=>i===item || distance(i,item)>=33));
      Object.assign(test.p,{x:item.x,y:item.y});
      test.press();assert.equal(test.p.carrying,item.id);
      test.press();test.contact(item);
      assert.ok(item.x<a.divider && item.status==='ground');
    }
    assert.equal(test.s.score,0);
    assert.ok(test.s.tasks.every(t=>!t.done));
  }
  console.log(routine,'both gates and hides, patrol, alert and return, five items both ways, safe drops',drops);
}

for(const routine of Object.keys(ROUTINES)){
  const g=new Game({routine,untimed:true}),s=g.start();
  s.elapsed=CONFIG.duration;
  g.update(CONFIG.step,{moveX:1});
  assert.equal(s.timeLeft,null);
  assert.equal(s.mode,'playing');
  assert.equal(s.tasks.length,3);
  assert(!s.practice && !s.plan);
}
