// Run from the repository root with node --test tests/cut-the-burger.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const html = readFileSync(join(__dirname, '..', 'cut-the-burger.html'), 'utf8');
const scope = {};
runInNewContext(html.slice(html.indexOf('/* @CB:LEVELS'), html.indexOf('/* @CB:APP')), scope);
const { CB } = scope;
const tick = CB.RULES.tick;

// Absolute seconds after starting the puzzle. Letters swipe the corresponding
// string. Other names tap the centre of a live on-screen control or bubble.
// The second column overrides the portrait route for landscape if necessary.
const routes = require('./cut-the-burger.routes.json');

function clearance(p, s) {
  const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
  const u = Math.min(1, Math.max(0, ((p.x-s.x1)*dx+(p.y-s.y1)*dy)/(dx*dx+dy*dy || 1)));
  return Math.hypot(p.x-s.x1-u*dx, p.y-s.y1-u*dy) - s.thickness/2 - p.r;
}

function input(e, id) {
  const rope = e.ropes.find(r => r.id === id);
  if (rope) {
    // Start the swipe near the hook so adjacent strings stay untouched.
    const p = e.getRopePoints(rope)[3];
    assert.ok(p && p.x > 8 && p.x < e.w-8 && p.y > 0 && p.y < e.h);
    assert.equal(e.getActionAt(p.x, p.y, 26), null, 'A button hides rope ' + id);
    assert.deepEqual([...e.cutLine(p.x-8, p.y, p.x+8, p.y, 18)], [id]);
  } else {
    const c = [...e.bubbles, ...e.controls, ...e.blowers].find(b => b.id === id);
    assert.ok(c && c.x>=c.r && c.y>=c.r && c.x<=e.w-c.r && c.y<=e.h-c.r);
    assert.equal(e.activateAt(c.x, c.y, 26), id);
  }
}

function play(index, layout, route, frameTicks) {
  const e = new CB.Engine(index, layout).start();
  const events = [];
  let time = 0;
  function advance(until) {
    while (time < until && e.phase === 'playing') {
      const n = Math.min(frameTicks, until-time);
      const { x, y } = e.burger;
      e.step(n*tick);
      time += n;
      const batch = e.takeEvents();
      for (const ev of batch) {
        assert.notEqual(ev.affected, false, 'missed blower');
        events.push(ev);
      }
      const b = e.burger;
      assert.ok([b.x,b.y,b.vx,b.vy,b.angle].every(Number.isFinite));
      assert.ok(b.x >= b.r && b.x <= e.w-b.r && b.y >= b.r && b.y <= e.h-b.r);
      if (frameTicks !== 1) continue;
      const portal = batch.find(ev => ev.type === 'portal');
      if (!portal) assert.ok(Math.hypot(x-b.x,y-b.y) < 15, 'unexpected jump');
      else assert.ok(Math.abs(Math.hypot(portal.axial,portal.tangent)-Math.hypot(b.vx,b.vy)) < 1e-6);
      for (const rope of e.ropes) if (!rope.cut)
        assert.ok(Math.hypot(rope.ax-b.x,rope.ay-b.y) <= rope.length+.01, 'stretched rope');
      for (const s of e.boards) if (!s.open)
        assert.ok(clearance(b,s) > -.01, 'inside ' + s.id + ' at ' + e.time);
    }
  }
  for (const token of route.split(' ')) {
    const [, seconds, id] = token.match(/^([\d.]*)([a-z]+)$/);
    advance(Math.round(Number(seconds)/tick));
    assert.equal(e.phase, 'playing');
    input(e, id);
  }
  advance(20/tick);
  assert.equal(e.phase, 'won', 'timed out or lost at ' + e.time);
  assert.equal(e.collected, 3);
  assert.equal(events.filter(v => v.type === 'fry').length, 3);
  assert.equal(events.filter(v => v.type === 'catch').length, 1);
  const types = events.map(v => v.type);
  for (const s of e.boards) {
    if (s.kind === 'door') {
      assert.ok(types.includes('switch') && types.includes('door'));
    } else if (s.kind === 'block') assert.ok(types.includes('slide') && s.travel === 1);
    else if (s.kind) assert.ok(events.some(ev => ev.type === 'surface' && ev.kind === s.kind), s.kind);
  }
  if (e.fields.length) assert.ok(types.includes('field'));
  if (e.portals.length) assert.equal(types.filter(t => t === 'portal').length, 1);
  if (index===10 && !route.includes('bubble')) {
    assert.equal(e.bubbles[0].state,'waiting');
    assert.equal(e.activationCount,0);
  } else if(e.bubbles.length) assert.ok(types.includes('bubbleCatch') && types.includes('bubblePop'));
  return { time: e.time, types, burger: { ...e.burger } };
}

test('complete campaign and unique stable save slots', () => {
  assert.equal(CB.LEVELS.length, 40);
  assert.deepEqual(Array.from(CB.LEVELS,l=>l.id), Object.keys(routes));
  assert.deepEqual(Array.from(CB.COURSES, c=>c.levels.length), [5,4,3,7,7,7,7]);
  assert.deepEqual([...CB.COURSES.flatMap(c=>c.levels)], Array.from({length:40},(_,i)=>i));
  for (const key of ['title','subtitle','idea','hint'])
    assert.equal(new Set(CB.LEVELS.map(l => l[key])).size, 40);
});

for (const layout of ['portrait','landscape']) {
  CB.LEVELS.forEach((level, i) => {
    test((i+1) + ' ' + layout + ' · ' + level.title, () => {
      const [p, l=p] = routes[level.id];
      const route = layout === 'portrait' ? p : l;
      const pristine = JSON.stringify(new CB.Engine(i,layout));
      const first = play(i,layout,route,1);
      // loadLevel/retry uses a fresh Engine and cloned geometry, including switches.
      assert.equal(JSON.stringify(new CB.Engine(i,layout)), pristine);
      assert.deepEqual(play(i,layout,route,12), first, '10 fps retry');
      assert.deepEqual(play(i,layout,route,2), first, '60 fps retry');
    });
  });
  test('Küchenumweg · Pendel statt Luftbalg · '+layout,()=>{
    const route=layout==='portrait'?'a .7b':'a 1.5b';
    const result=play(10,layout,route,1);
    assert.equal(result.types.filter(t=>t==='cut').length,2);
    for(const ticks of [2,12])assert.deepEqual(play(10,layout,route,ticks),result);
    const e=new CB.Engine(10,layout).start();input(e,'a');
    assert.deepEqual([...e.getHint(3).ropeIds],['b']);
  });
  test('opposite fork · '+layout, () => play(36,layout,'a 1return',1));
  test('ice cannot be cut before thawing · '+layout, () => {
    const e = new CB.Engine(12,layout).start();
    assert.equal(e.cutRope('a'), false);
    input(e,'heat');
    input(e,'a');
    assert.equal(new CB.Engine(12,layout).start().cutRope('a'),false);
  });
}


for (const layout of ['portrait','landscape']) {
  test('release the ice drawer after landing instead · '+layout, () =>
    play(17,layout,'a 3.5air 6bubble 7.5slide',1));

  test('a loaded plate opens the gate and the unloaded gate closes · '+layout, () => {
    const e = new CB.Engine(23,layout).start();
    input(e,'a');
    input(e,'b');
    e.step(2.5);
    assert.equal(e.boards.find(s=>s.kind==='door').open,true);
    e.step(2);
    const changes=e.takeEvents().filter(v=>v.type==='door');
    assert.deepEqual(Array.from(changes,v=>v.opening),[true,false]);
    assert.equal(e.boards.find(s=>s.kind==='door').travel,0);
  });

  test('a real failed attempt can be retried · '+layout, () => {
    const e = new CB.Engine(3,layout).start();
    input(e,'a');
    input(e,'b');
    e.step(3);
    assert.equal(e.failReason,'ted');
    assert.equal(e.activate('air'),false);
    play(3,layout,'a 6b',6);
  });

  test('staged hints track live ropes, ice, bubbles and gravity · '+layout, () => {
    for(let i=0;i<CB.LEVELS.length;i++){
      const e=new CB.Engine(i,layout).start();
      const one=e.getHint(1),two=e.getHint(2),three=e.getHint(3);
      assert.equal(one.text,e.level.idea);
      assert.equal(one.ropeIds.length+one.actionIds.length,0);
      assert.ok(two.ropeIds.length+two.actionIds.length>0);
      assert.notEqual(two.text,three.text);
      assert.ok(three.text.length>0);
    }
    const frozen=new CB.Engine(12,layout).start();
    assert.deepEqual([...frozen.getHint(2).actionIds],['heat']);
    input(frozen,'heat');
    assert.deepEqual([...frozen.getHint(2).ropeIds],['a']);
    const e=new CB.Engine(7,layout).start();
    input(e,'a');
    e.step(1);
    assert.deepEqual([...e.getHint(2).actionIds],['bubble']);
    e.step(3);
    assert.deepEqual([...e.getHint(2).actionIds],['air']);
    input(e,'air');
    e.step(3);
    assert.deepEqual([...e.getHint(2).actionIds],['bubble']);
    const g=new CB.Engine(27,layout).start();
    input(g,'gravity');
    assert.deepEqual([...g.getHint(2).ropeIds],['a']);
    input(g,'a');
    assert.deepEqual([...g.getHint(2).actionIds],['gravity']);
  });

  test('controls and scenery stay inside the playfield · '+layout, () => {
    CB.LEVELS.forEach((_,i)=>{
      const e=new CB.Engine(i,layout).start();
      const controls=[...e.controls,...e.blowers,...e.bubbles];
      for(const a of controls){
        for(const b of controls) if(a!==b) assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>a.r+b.r);
      }
      for(const obj of [...controls,...e.fries,...e.portals.flatMap(p=>[p.entry,p.exit])]){
        const r=obj.r||45;
        assert.ok(obj.x>=r && obj.y>=r && obj.x<=e.w-r && obj.y<=e.h-r,e.level.id);
      }
      assert.equal(e.fries.length,3);
      assert.ok(e.goal.x>=90&&e.goal.x<=e.w-90);
      for (let j=0;j<=80;j++){
        for (const s of e.boards) for(const k of [1,2]){
          assert.ok(s['x'+k]>=s.thickness/2&&s['x'+k]<=e.w-s.thickness/2);
          assert.ok(s['y'+k]>=s.thickness/2&&s['y'+k]<=e.h-s.thickness/2);
        }
        if (!e.boards.some(b=>b.motion))break;
        e.step(.1);
      }
    });
  });
}

test('progress extends v1/v2 without losing records or zero-fries completions', () => {
  const start=html.indexOf('/* @CB:APP');
  const source=html.slice(start,html.indexOf('  async function init()', start))+
    'g.readProgress=readProgress;})(globalThis);';
  for (const version of [1,2,3]) {
    const record={fries:12,time:41.3,attempts:7};
    const old={best:[3,1,0,3],done:[true,true,true,true],tutorial:true,lastCourse:'luftkueche'};
    if (version===1) old.bestRound=record;
    else old.bestCourses={klassiker:record};
    const store={['cutBurger.progress.v'+version]:JSON.stringify(old)};
    const ctx={CB,localStorage:{getItem:k=>store[k]??null}};
    runInNewContext(source,ctx);
    const p=JSON.parse(JSON.stringify(ctx.readProgress()));
    assert.deepEqual(p.best.slice(0,4),old.best);
    assert.deepEqual(p.done.slice(0,4),old.done);
    assert.deepEqual(p.bestCourses.klassiker,record);
    assert.equal(p.best.length,40);
    assert.equal(p.done.length,40);
    assert.ok(p.done.slice(4).every(v=>!v));
    assert.equal(p.lastCourse,old.lastCourse);
    assert.equal(p.tutorial,true);
  }
});
