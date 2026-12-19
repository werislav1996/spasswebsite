// node tests/untitled-ted-tea.test.cjs
// --replay supplies the same fixed-step inputs to Chrome. No state is injected into the game.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.resolve(__dirname, '../untitled-ted-game.html'), 'utf8');
Function(html.slice(html.indexOf('/* @UT:ENGINE'), html.indexOf('/* @UT:RENDER')))();
const {Game, CONFIG, ROUTINES, PLANS} = UT;
const dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const replay = process.argv.includes('--replay');
const report = (...args) => { if (!replay) console.log(...args); };

function session(routine, plan, chapters = []) {
  const g = new Game({routine,plan,chapters}), s = g.start(), p = s.player;
  const record = {inputs:[], routine, plan, approach:{}};
  const approaching = new Map();
  function tick(input = {}) {
    record.inputs.push(input);
    g.update(CONFIG.step,input);
    if (p.x > s.annex.divider && s.npcs.some(n=>n.state==='chase'))
      record.chase ??= record.inputs.length;
    if (s.tea) for (const n of s.npcs) {
      if (n.state!=='photo') { approaching.delete(n.id); continue; }
      if (!approaching.has(n.id)) approaching.set(n.id,s.time);
      const start=approaching.get(n.id);
      if (start!==null && dist(n,s.tea.spots[n.id])<=12) {
        record.approach[n.id]=Math.max(record.approach[n.id]||0,s.time-start);
        approaching.set(n.id,null);
      }
    }
  }
  function wait(steps) { for (let i=0; i<steps; ++i) tick(); }
  function until(predicate,limit,label) {
    for (let i=0; i<limit && !predicate(); ++i) tick();
    assert.ok(predicate(),routine+' '+label+' at '+s.time.toFixed(2)+'s, '+s.message);
  }
  function press(key='actionPressed') { tick({[key]:true}); tick(); }
  function go(target) {
    const route = g.findPath(p,target);
    assert.ok(route.length, 'No path to '+JSON.stringify(target));
    for (const q of route) {
      for(let frame=0; dist(p,q)>2.4; frame++) {
        assert.ok(frame<700, 'Blocked '+JSON.stringify([p,q,s.mode]));
        const d=dist(p,q);
        tick({moveX:(q.x-p.x)/d,moveY:(q.y-p.y)/d});
      }
    }
  }
  function freeze() {
    g.pause();
    assert.equal(s.mode,'paused');
    const paused = g.snapshot();
    for(let frame=0; frame<120; frame++) g.update(CONFIG.step,{moveY:-1,actionPressed:true});
    assert.deepEqual(g.snapshot(),paused);
    g.resume();
    assert.equal(s.mode,'playing');
  }
  return {g,s,p,go,press,until,wait,freeze,record};
}

function cupReplay() {
  const {g,p,go,press,wait,record} = session('breakfast','cup');
  go(g.item('cup')); press('meowPressed'); press();
  assert.equal(p.carrying,'cup');
  go({x:656,y:312});
  record.release=record.inputs.length;
  press(); assert.equal(g.task('cup').done,false);
  wait(80); assert.ok(g.task('cup').done);
  return record;
}

function episode(routine, upper, retry, chase=false) {
  const {g,s,p,go,press,wait,until,freeze,record} = session(routine,'tea');
  const t=s.tea, spoon=g.item('spoon'), martin=s.npcs.find(n=>n.id==='martin');
  assert.equal(s.timeLeft,null);
  assert.equal(t.stage,0);
  assert.deepEqual([spoon.x,spoon.y],[467,330]);
  const {top,shortcut,ports}=s.annex;
  go(spoon); record.pickup=record.inputs.length;
  press('meowPressed'); press();
  assert.equal(p.carrying,'spoon');
  if (upper) {
    go(ports[0]);
    assert.equal(s.action.kind,'pass');
    record.hatch=record.inputs.length;
    press();
    assert.notEqual(spoon.status,'ground');
    freeze();
    until(()=>spoon.status==='ground',60,'hatch');
    assert.ok(p.x<s.annex.divider && dist(spoon,ports[1])<5);
    assert.equal(g.task('spoon').done,false);
    assert.ok(dist(martin.target,spoon)<5,'Martin investigates the landing');
    go(top); go(spoon);
    if (chase) until(()=>dist(martin,p)<115,1200,'Martin arrives');
    else press('meowPressed');
    press();
    assert.equal(p.carrying,'spoon');
    if (chase) {
      until(()=>martin.state==='chase',100,'visible pursuit');
      // Lead Martin around the bench, then break line of sight under the table.
      go({x:1438,y:615}); go({x:1762,y:630});
      go({x:1761,y:295}); go({x:1470,y:210});
      assert.equal(p.carrying,'spoon');
      assert.ok(record.chase);
      assert.equal(g.canSee(martin),false,'under the tea table');
      wait(68);
      assert.notEqual(martin.state,'chase');
    }
  } else {
    go(shortcut); go(t.bowl);
    assert.equal(p.carrying,'spoon');
  }
  assert.equal(g.drainEvents().filter(e=>e.id==='shortcut').length,upper?0:1);
  go(chase?{x:1486,y:345}:t.table);
  if (!p.carrying) {
    // On the noisy route the morning patrol can intercept Ted near the bench.
    assert.equal(spoon.status,'ground');
    assert.ok(s.catches>0);
    until(()=>!p.stumble,45,'recover from catch');
    go(spoon); press('meowPressed'); press();
    assert.equal(p.carrying,'spoon');
    go(t.table);
  }
  assert.equal(p.carrying,'spoon');
  if (chase) assert.equal(s.action.label,'WERFEN');
  press();
  if (chase) {
    until(()=>spoon.status==='flight',20,'spoon leaves Ted');
    freeze();
  }
  assert.equal(t.stage,0,'Credit before contact');
  until(()=>t.stage===1,60,'spoon in cup');
  assert.equal(spoon.status,'secured');
  assert.ok(dist(spoon,t.table)<1);
  record.spoon=record.inputs.length;
  go(t.soil); press();
  assert.ok(t.dirty);
  if (retry) { press(); assert.ok(t.dirty,'digging again'); }
  go(t.fern);
  assert.ok(t.prints.length,'first print at fern');
  assert.equal(t.marks.length,0);
  go({x:1414,y:311});
  assert.ok(t.marks.length<3);
  const first=t.marks.length;
  wait(90);
  assert.equal(t.marks.length,first,'stationary paws must not count');
  freeze();
  go({x:1555,y:275});
  assert.equal(t.stage,2);
  assert.equal(t.marks.length,3);
  for(let i=0;i<3;i++) {
    const m=t.marks[i];
    assert.ok(m.x>=t.mat.x && m.x<=t.mat.x+t.mat.w && m.y>=t.mat.y && m.y<=t.mat.y+t.mat.h);
    for(const previous of t.marks.slice(0,i)) assert.ok(dist(m,previous)>=24);
  }
  record.garden=record.inputs.length;
  record.marks=t.marks;
  assert.equal(t.deadline,0);
  if (retry) {
    go(t.timer); press();
    assert.ok(t.deadline>s.time);
    freeze();
    until(()=>!t.deadline,60*45,'missed photo');
    assert.ok(t.missing.includes('Ted'));
    assert.equal(s.mode,'playing');
    assert.deepEqual(s.tasks.map(x=>x.done),[true,true,false]);
  }
  if (upper) {
    go(t.timer); press(); // Start first. Martin follows the radio, Lara hears the bowl.
    assert.ok(t.deadline>s.time);
    go(t.radio); press(); go(t.bowl); press();
  } else {
    go(t.fern); press(); go(t.table); press();
    assert.equal(t.deadline,0,'lures alone cannot trigger the camera');
    go(t.timer); press();
  }
  assert.ok(t.deadline>s.time);
  go(t.pillow);
  until(()=>t.pose>0,60*45,'four in frame');
  record.pose=record.inputs.length;
  assert.equal(s.mode,'playing','Ted must pose before victory');
  for(const n of s.npcs) {
    assert.equal(n.state,'photo');
    assert.ok(t.inFrame.includes(n.id));
    assert.ok(g.canSee(n,t.pillow,false));
  }
  freeze();
  until(()=>s.mode==='won',60*45,'photo');
  assert.ok(g.allDone());
  for(const n of s.npcs) assert.ok(dist(n,t.spots[n.id])<22,n.name+' has a separate place');
  assert.equal(t.attempts,retry?2:1);
  assert.equal(Object.keys(record.approach).length,3);
  const longest=Math.max(...Object.values(record.approach));
  assert.ok(t.window>=longest+2,'at least two seconds in reserve');
  for(let i=0;i<20;i++) g.update(CONFIG.step,{actionPressed:true});
  const events=g.drainEvents();
  assert.deepEqual(events.filter(e=>e.type==='chapter').map(e=>e.id),['spoon','garden','photo']);
  assert.equal(events.filter(e=>e.type==='shutter').length,1);
  assert.equal(events.filter(e=>e.type==='miss').length,retry?1:0);
  assert.ok(!events.some(e=>e.type==='achievement'),'no single-prank badge');
  report(routine,upper?'hatch':'cans',retry?'retry':'first shot',chase?'pursuit':'',
    'elapsed',s.elapsed.toFixed(2),'catches',s.catches,
    'spoon/garden/pose',...[record.spoon,record.garden,record.pose].map(i=>(i/60).toFixed(2)),
    'longest walk',longest.toFixed(2),'timer',t.window);
  return record;
}

function dropSpoon(routine) {
  const {g,s,p,go,press,until,freeze}=session(routine,'tea');
  const spoon=g.item('spoon');
  go(spoon); press('meowPressed'); press(); go({x:760,y:308});
  assert.equal(s.action.label,'ABLEGEN');
  press();
  assert.equal(spoon.status,'sliding');
  const start={x:spoon.x,y:spoon.y};
  assert.ok(!g.drainEvents().some(e=>e.type==='spoon'));
  freeze(); press();
  until(()=>spoon.status==='ground',45,'spoon lands');
  assert.ok(dist(spoon,start)>8 && g.near(spoon));
  assert.equal(g.drainEvents().filter(e=>e.type==='spoon').length,1);
  assert.ok(dist(s.npcs.find(n=>n.id==='martin').target,spoon)<1);
  go(spoon); press();
  assert.equal(p.carrying,'spoon');
  assert.equal(s.tea.stage,0);
}

function meowOnTrail(routine) {
  const {s,go,press,until}=session(routine,'tea',['spoon']);
  const t=s.tea, lara=s.npcs.find(n=>n.id==='lara');
  go(t.soil); press(); go(t.fern); go({x:1480,y:660});
  until(()=>lara.source==='trail' && t.trailIndex>0,90,'Lara follows the prints');
  press('meowPressed');
  assert.equal(lara.source,'meow');
  assert.ok(lara.distractedUntil>s.time);
  go(t.soil); press();
  assert.ok(t.dirty && t.prints.length);
  assert.equal(lara.source,'meow','digging cannot cancel the distraction');
}

function meowForPhoto(routine) {
  const {s,go,press,until}=session(routine,'tea',['spoon','garden']);
  const t=s.tea, martin=s.npcs.find(n=>n.id==='martin');
  go(t.pillow); press('meowPressed');
  assert.equal(martin.source,'meow');
  assert.equal(martin.state,'photo');
  go(t.bowl); press(); go(t.timer); press(); go(t.pillow);
  until(()=>s.mode==='won',60*25,'photo after meow');
}

assert.equal(Object.keys(PLANS).length,6);
assert.ok(!Object.hasOwn(PLANS,'tea'));
assert.equal(CONFIG.duration,180);
if (replay) {
  process.stdout.write(JSON.stringify({cup:cupReplay(),tea:episode('breakfast',true,false,true)}));
} else {
  for(const routine of Object.keys(ROUTINES)) {
    episode(routine,true,true);
    episode(routine,false,false);
    dropSpoon(routine);
    meowOnTrail(routine);
    meowForPhoto(routine);
    report(routine,'spoon slide, recovery and both meow routes passed');
    for(const chapters of [['spoon'],['spoon','garden']]) {
      const {g,s}=session(routine,'tea',chapters);
      assert.equal(s.tea.stage,chapters.length);
      assert.equal(g.item('spoon').status,'secured');
      assert.equal(s.player.carrying,null);
      assert.ok(!s.tea.dirty && !s.tea.deadline);
      assert.equal(s.tea.marks.length,chapters.length===2?3:0);
    }
  }
  episode('breakfast',true,false,true);
  cupReplay();
}
