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
  return {g,s,p,go,tick,press,wait};
}
const checks=UT.checkWG();
assert.equal(checks.length,25);
console.log(checks.length+' WG checks passed, including all single pranks and timed games.');
for (const routine of Object.keys(ROUTINES)) {
  const {g,s,p,go,tick,press,wait}=session(routine,'free');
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
    go(g.goalFor(id));press();
  }
  assert.ok(g.allDone(),routine+' '+JSON.stringify(s.tasks));
  assert.equal(s.timeLeft,null);
  assert.deepEqual(g.drainEvents().filter(e=>e.type==='achievement').map(e=>e.id).sort(),Object.keys(PLANS).sort());
  console.log(routine, 'all six pranks in one free game',s.time,s.catches);
}
for (const routine of Object.keys(ROUTINES)) {
  const {g,s,p,go,press}=session(routine);
  const {ports,top,shortcut}=s.annex;
  const phone=g.item('phone');
  go(phone);press('meowPressed');press();
  assert.equal(p.carrying,'phone');
  go(ports[0]);assert.equal(s.action.kind,'pass');press();
  assert.equal(phone.status,'ground');
  assert.equal(p.carrying,null);
  assert.deepEqual([phone.x,phone.y],[ports[1].x,ports[1].y]);
  assert.equal(s.action.kind,'none','no reaching through the wall');
  go(top);go(ports[1]);press();
  assert.equal(p.carrying,'phone');
  assert.equal(s.action.kind,'pass');press();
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
      test.press();
      assert.ok(test.g.walkable(item.x,item.y) && item.x>a.divider && item.status==='ground');
    }
    for(const item of test.s.items){
      assert.ok(test.s.items.every(i=>i===item || distance(i,item)>=33));
      Object.assign(test.p,{x:item.x,y:item.y});
      test.press();assert.equal(test.p.carrying,item.id);
      test.press();
      assert.ok(item.x<a.divider && item.status==='ground');
    }
    assert.equal(test.s.score,0);
    assert.ok(test.s.tasks.every(t=>!t.done));
  }
  console.log(routine,'both gates and hides, patrol, alert and return, five items both ways, safe drops',drops);
}
