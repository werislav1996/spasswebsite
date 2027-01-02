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

function play(index, layout, route, frameTicks, express = false) {
  const e = new CB.Engine(index, layout).start();
  e.express = express;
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

const toMs = n => 1250 + n * 1000 / 120;
const finger = n => ({x:140 + 205*n/32, y:129});

// Deliver raw world samples, including down and up. RAF can run before the
// next pointer event at the same instant, even at a much higher frequency.
function swipeTrial(hz, fps, reduced, hold=0) {
  const e=new CB.Engine(10,'portrait').start();
  e.ropeMotion=!reduced;
  const input=new CB.SwipeClock(e,toMs(0));
  assert.equal(e.getActionAt(finger(0).x,129,20),null);
  input.begin(finger(0),toMs(0),9/.6);
  for(let n=1;n<=32+hold;n++){
    if(n%(120/fps)===0)input.frame(toMs(n));
    if(n%(120/hz)!==0)continue;
    const p=finger(n<=12 ? n : Math.max(12,n-hold));
    if(n===32+hold)input.end(p,toMs(n));
    else input.move(p,toMs(n));
    if(n===12)assert.equal(e.cutCount,1,'first cut must precede pointerup');
  }
  assert.equal(e.time,(32+hold)*tick);
  const events=[...e.takeEvents()];
  for(let n=33+hold;n<=2400&&e.phase==='playing';n++){
    if(n%(120/fps)===0)input.frame(toMs(n));
    if(n===420||n===720){
      input.advance(toMs(n));
      e.activate(n===420?'air':'bubble');
    }
    events.push(...e.takeEvents());
  }
  const cuts=events.filter(v=>v.type==='cut').map(v=>[v.ropeId,Math.round(v.time/tick)]);
  return {e,events,cuts};
}

for(const hz of [30,60,120])for(const reduced of [false,true]){
  test('one kitchen swipe at '+hz+' Hz · reduced motion '+reduced,()=>{
    for(const fps of [30,60,120]){
      const {e,events,cuts}=swipeTrial(hz,fps,reduced);
      assert.deepEqual(cuts,[['a',2],['b',19]]);
      const fries=events.filter(v=>v.type==='fry');
      assert.equal(fries.length,3);
      assert.equal(new Set(fries.map(v=>v.id)).size,3);
      assert.equal(events.filter(v=>v.type==='catch').length,1);
      assert.equal(events.some(v=>v.type==='lost'),false);
      assert.equal(e.phase,'won');
      assert.equal(e.collected,3);
    }
  });
}

test('one long movement and irregular fractional samples cross the same tick boundaries',()=>{
  for(const samples of [[32],[.25,1.4,1.5,4.25,17.8,18.1,18.5,22.25,32]]){
    const e=new CB.Engine(10).start(),input=new CB.SwipeClock(e,toMs(0));
    input.begin(finger(0),toMs(0),15);
    for(const n of samples.slice(0,-1))input.move(finger(n),toMs(n));
    input.end(finger(32),toMs(32));
    input.frame(toMs(32));
    assert.equal(e.time,32*tick);
    const events=e.takeEvents().filter(v=>v.type==='cut');
    assert.deepEqual(Array.from(events,v=>[v.ropeId,Math.round(v.time/tick)]),[['a',2],['b',19]]);
    for(const v of events){
      const fingerAtCut=finger(Math.round(v.time/tick));
      assert.ok(Math.hypot(v.x-fingerAtCut.x,v.y-fingerAtCut.y)<=15.5);
    }
  }
});

test('deliberately lingering between ropes changes the swing',()=>{
  const delayed=swipeTrial(120,60,false,1);
  assert.deepEqual(delayed.cuts,[['a',2],['b',21]]);
  const speed=trial=>trial.events.filter(v=>v.type==='cut')[1].vx;
  assert.ok(speed(delayed)>speed(swipeTrial(120,60,false))+1);
});

test('directed cuts keep their order across subdivisions and exact ties',()=>{
  for(const [xs,order] of [[[350,100],'ba'],[[350,220,100],'ba'],[[100,350],'ab']]){
    const e=new CB.Engine(10).start(),input=new CB.SwipeClock(e,0);
    input.begin({x:xs[0],y:150},0,9);
    if(xs.length===3)input.move({x:xs[1],y:150},0);
    input.end({x:xs.at(-1),y:150},0);
    assert.equal(e.actions.join(''),order);
    assert.equal(e.takeEvents().filter(v=>v.type==='cut').map(v=>v.ropeId).join(''),order);
  }
  const e=new CB.Engine(10).start();
  e.ropes.reverse();
  assert.deepEqual([...e.cutLine(165,270,165,270,0)],['a','b']);
});

test('parallel graze, rounded ends and exact taps report the actual string point',()=>{
  for(const [line,expected] of [
    [[329.5,60,329.5,250,9],[320,100]],
    [[320,300,320,60,0],[320,260]],
    [[320,193,320,193,0],[320,193]],
    [[329.5,183,329.5,255,9],[320,183]],
    [[330,197,300,197,0],[320,197]]
  ]){
    const e=new CB.Engine(0).start();
    assert.deepEqual([...e.cutLine(...line)],['a']);
    const v=e.takeEvents().find(v=>v.type==='cut');
    assert.ok(Math.hypot(v.x-expected[0],v.y-expected[1])<1e-6);
    assert.equal(e.cutLine(...line).length,0);
  }
  const e=new CB.Engine(0).start();
  assert.equal(e.cutLine(320.001,110,320.001,240,0).length,0);
  assert.equal(e.cutLine(329.501,100,329.501,240,9).length,0);
});

test('the narrow fork near the burger leaves a neighbouring rope intact',()=>{
  for(const reduced of [false,true]){
    const e=new CB.Engine(10).start();
    e.ropeMotion=!reduced;
    for(const rope of e.ropes){
      const core=e.getRopePoints(rope),fibre=e.ropeFibre(core);
      core.forEach((p,i)=>assert.ok(Math.hypot(p.x-fibre[i].x,p.y-fibre[i].y)<=.500001));
    }
    // At y=250 the centre of B is only 16.3 units right of A.
    assert.deepEqual([...e.cutLine(140,250,165,250,9)],['a']);
    assert.deepEqual([...e.cutLine(165,250,185,250,9)],['b']);
  }
});

test('frozen contact is ordered once and never cuts through ice',()=>{
  const e=new CB.Engine(15).start();
  assert.deepEqual([...e.cutLine(350,130,50,130,9)],['a']);
  assert.deepEqual([...e.cutLine(50,130,350,130,9)],[]);
  assert.deepEqual(Array.from(e.takeEvents(),v=>v.type),['start','frozen','cut']);
  assert.ok(e.activate('heat'));
  assert.deepEqual([...e.cutLine(50,130,350,130,9)],['b']);
});

test('stationary, cancelled and stale fingers cannot cut a moving string',()=>{
  const e=new CB.Engine(10).start(),input=new CB.SwipeClock(e,0);
  input.begin({x:140,y:129},0,15);
  input.move({x:200,y:129},3);
  input.cancel(4);
  input.end({x:350,y:129},20);
  input.frame(30);
  assert.equal(e.cutCount,0);
  input.begin({x:140,y:129},35,15);
  input.move({x:200,y:129},30); // out of order
  for(let n=1;n<=10;n++)input.frame(35+n*10);
  assert.equal(e.cutCount,0);
  assert.ok(e.time>.06);
  input.cancel(135);
  const ice=new CB.Engine(12).start(),held=new CB.SwipeClock(ice,0);
  const p=ice.getRopePoints('a')[3];
  held.begin(p,0,9);
  ice.activate('heat');
  held.frame(75);held.move(p,100);held.end(p,125);
  assert.equal(ice.cutCount,0);
  held.begin(p,125,9);
  assert.equal(ice.cutCount,1);
});

test('sub-tick bends survive release, including a frame before the next sample',()=>{
  const e=new CB.Engine(10).start(),clock=new CB.SwipeClock(e,0);
  const p={x:350,y:150};
  clock.begin(p,0,9);
  clock.move({x:100,y:150},2);
  clock.frame(3);
  clock.end(p,5);
  clock.frame(9);
  assert.equal(e.actions.join(''),'ba');
  assert.equal(e.cutCount,2);
});


function serveOrder(index, layout, sequence) {
  const e = new CB.Engine(index, layout).start(), events = [];
  const advance = seconds => {
    while (e.phase==='playing' && seconds-e.time>tick/2) {
      e.step(Math.min(.1, seconds-e.time));
      events.push(...e.takeEvents());
    }
  };
  for (const action of sequence.split(' ')) {
    const [, seconds, id] = action.match(/^([\d.]*)([a-z]+)$/);
    advance(Number(seconds));
    input(e,id);
    events.push(...e.takeEvents());
  }
  advance(20);
  return { e, events, served:events.find(ev=>ev.type==='catch') };
}

for (const layout of ['portrait','landscape']) {
  test('Küchenumweg · only a carried bubble or unassisted swing earns a stamp · '+layout, () => {
    const [portrait,landscape] = routes['der-kuechenumweg'];
    const first = serveOrder(10,layout,layout==='portrait'?portrait:landscape);
    assert.equal(first.served.route,'bubble');
    assert.ok(first.events.some(ev=>ev.type==='bubbleCatch'));
    assert.ok(first.events.some(ev=>ev.type==='air' && ev.affected));
    const retry = serveOrder(10,layout,layout==='portrait'?'a .1air .7b':'a 1.5b 2air');
    assert.ok(retry.events.some(ev=>ev.type==='air' && !ev.affected));
    assert.equal(retry.served.route,'swing');
    assert.equal(retry.served.collected,3);
    assert.equal(retry.e.bubbles[0].state,'waiting');
  });
  test('Pommesgabel · actual entrance after a missed opposite jet · '+layout, () => {
    for (const [route,side] of [['a .1return 1air','right'],['a .1air 1return','left']]) {
      const {e,events,served} = serveOrder(36,layout,route);
      assert.deepEqual(events.filter(ev=>ev.type==='air').map(ev=>ev.affected),[false,true]);
      const portal=events.find(ev=>ev.type==='portal');
      assert.equal(portal.fromX>e.w/2,side==='right');
      assert.equal(served.route,side);
      assert.equal(served.collected,3);
      assert.equal(events.filter(ev=>ev.route).length,1);
    }
  });
}

test('a failed or two-fries delivery earns no route stamp', () => {
  const lost=serveOrder(10,'portrait','a .2b');
  assert.equal(lost.e.phase,'lost');
  assert.ok(lost.events.every(ev=>!ev.route));
  for(const route of ['a .9b','b a 3air 3.2bubble']){
    const {served}=serveOrder(10,'portrait',route);
    assert.equal(served.collected,2);
    assert.equal(served.route,undefined);
  }
});

test('old perfect records imply no route, valid v3 stamps survive a reload', () => {
  const start=html.indexOf('/* @CB:APP');
  const source=html.slice(start,html.indexOf('  async function init()',start))+
    'g.readProgress=readProgress;})(globalThis);';
  const id='der-kuechenumweg', best=Array(40).fill(3);
  function load(version, data) {
    const ctx={CB,localStorage:{getItem:k=>k==='cutBurger.progress.v'+version?JSON.stringify(data):null}};
    runInNewContext(source,ctx);
    return JSON.parse(JSON.stringify(ctx.readProgress()));
  }
  for(const version of [1,2,3]){
    const p=load(version,{best});
    assert.deepEqual(p.routes,{[id]:[],gabelung:[]});
    assert.deepEqual(p.best,best);
    assert.ok(p.done.every(Boolean));
  }
  const p=load(3,{best,routes:{[id]:['swing','unknown','swing'],gabelung:['left','right']}});
  assert.deepEqual(p.routes,{[id]:['swing'],gabelung:['right','left']});
  assert.deepEqual(load(3,p).routes,p.routes);
  p.best[10]=2;
  p.routes.gabelung='right';
  assert.deepEqual(load(3,p).routes,{[id]:[],gabelung:[]});
});

// Canvas command log for the frame where a cut, bounce or bite first appears.
function animationHarness() {
  const commands = [];
  const ctx = new Proxy({}, { get: (obj, key) => obj[key] ?? ((...args) => {
    commands.push([key,...args]);
    return { addColorStop() {} };
  }) });
  const canvas = { getContext:()=>ctx, getBoundingClientRect:()=>({width:640,height:920}) };
  const renderer = new CB.Renderer(canvas,{});
  return { renderer, ctx, commands };
}

test('cut fragments retain the curve, release under load and inherit the burger velocity', () => {
  const {renderer:r,ctx,commands} = animationHarness();
  const points=[{x:90,y:30},{x:85,y:90},{x:110,y:140},{x:180,y:160}];
  const evt={type:'cut',points,x:95,y:110,segment:1,vx:230,vy:-120,slack:0};
  r.onEvent(evt);
  r.clock=.15;
  r._fragments(ctx);
  const p=r.cutPieces[0];
  assert.equal(p.age,0);
  const tip={x:95,y:110};
  assert.deepEqual(Array.from(p.upper,v=>({...v})),[...points.slice(0,2),tip]);
  assert.deepEqual(Array.from(p.lower,v=>({...v})),[tip,...points.slice(2)]);
  assert.deepEqual(commands.filter(c=>c[0]==='moveTo').slice(0,1),[['moveTo',90,30]]);
  assert.ok(commands.some(([op,x,y])=>op==='lineTo'&&x===95&&y===110));
  p.age=.09;
  const fast=r._fragment(p,true),loose=r._fragment({...p,tension:0},true);
  assert.equal(fast[0].y,points[0].y);
  assert.ok(fast.at(-1).y<loose.at(-1).y);
  const bottom=r._fragment(p,false).at(-1);
  assert.ok(bottom.x>180&&bottom.y<160);
  r.onEvent({type:'reset'});
  r.reduceMotion=true;r.onEvent(evt);commands.length=0;
  r._fragments(ctx);assert.equal(commands.length,0);
  r._swipe(ctx,[]);
  assert.ok(commands.some(([op,x,y])=>op==='moveTo'&&x===95&&y<110));
  assert.equal(r.particles.length,0);
});

test('spin follows relative contact velocity, slips on ice and survives release', () => {
  function spin(kind,vx=0,speed=0) {
    const e=new CB.Engine().start();
    e.burger.vx=120;
    e._surface({board:{kind,speed},vx,vy:0,nx:0,ny:-1,incoming:0},tick);
    return e.burger.spin;
  }
  const wood=spin('wood');
  assert.ok(wood>0&&spin('ice')<wood*.2);
  assert.equal(spin('belt',0,120),0);
  assert.equal(spin('lift',120),0);
  assert.ok(spin('belt',0,200)<0);
  const e=new CB.Engine(10).start();
  e.cutRope('a');e.step(.2);
  const {spin:angular,angle}=e.burger;
  assert.ok(Math.abs(angular)>.01);
  e.cutRope('b');e.step(tick);
  assert.equal(e.burger.spin,angular);
  assert.ok(Math.abs(e.burger.angle-angle-angular*tick)<1e-10);
  assert.equal(new CB.Engine(10).burger.spin,0);
});

test('spring stretches along the exit velocity without changing the impulse', () => {
  const e=new CB.Engine(29).start(),{renderer:r}=animationHarness();
  e.cutRope('a');
  let spring;
  while(!spring&&e.time<2&&e.phase==='playing'){e.step(tick);spring=e.takeEvents().find(v=>v.type==='spring');}
  assert.ok(spring);
  const before={...e.burger};
  r.onEvent(spring);
  assert.equal(r.launch.direction,Math.atan2(before.vy,before.vx));
  assert.notEqual(r.launch.direction,r.launch.normal);
  assert.deepEqual({...e.burger},before);
  r.onEvent({type:'reset'});assert.equal(r.launch,null);
});

test('portal leaves a gap in both collision sweeps and the painted trail', () => {
  const e=new CB.Engine(26).start(),{renderer:r,ctx,commands}=animationHarness();
  const {entry:a,exit:z}=e.portals[0],middle={x:(a.x+z.x)/2,y:(a.y+z.y)/2};
  e.fries=[{...middle,r:8}];e.goal={...middle,r:15};e.ted={...middle,range:20};
  e.cutRope('a');
  while(!e.visits&&e.time<1&&e.phase==='playing'){
    e.step(tick);
    for(const v of e.takeEvents())if(v.type==='portal')r.onEvent(v);
    r.clock+=tick;commands.length=0;r._trail(ctx,e,tick);
  }
  assert.equal(e.visits,1);assert.equal(e.collected,0);assert.equal(e.phase,'playing');
  const i=r.trail.findIndex(p=>p.start);
  assert.ok(i>0);
  assert.equal(r.trail[i-1].y,a.y);assert.equal(r.trail[i].x,z.x);
  let previous;
  for(const [op,x,y] of commands){
    if(op==='moveTo')previous={x,y};
    if(op==='lineTo')assert.ok(Math.hypot(x-previous.x,y-previous.y)<15);
  }
  assert.ok(previous);
});

for(const collected of [2,3])for(const reduced of [false,true]){
  test('Martin bites once per visible closing jaw · '+collected+' fries · reduced '+reduced,()=>{
    const {renderer:r,ctx,commands}=animationHarness(),e=new CB.Engine().start(),audio=new CB.Audio();
    const sounds=[];
    audio.ctx={state:'running',currentTime:0};
    audio._chew=(name,when)=>sounds.push([name,when]);
    r.onBite=event=>audio.event(event);
    e.phase='won';r.engine=e;r.reduceMotion=reduced;
    r._composeFace=()=>({height:560});
    r._watchBurger=()=>{};r._martinBody=()=>{};
    const evt={type:'catch',collected,x:e.goal.x,y:e.goal.y-20,goalX:e.goal.x,goalY:e.goal.y};
    function frame(n){
      r.clock=audio.ctx.currentTime=n/60;
      commands.length=0;r._martin(ctx,e,1/60);
    }
    r.onEvent(evt);
    for(let i=0;i<80;i++){
      frame(i);
      if(i<18){assert.equal(r.mouthOpen,1);assert.equal(sounds.length,0);}
      if(i===18){
        assert.ok(r.mouthOpen<.7);
        assert.ok(commands.some(([op])=>op==='clip'));
        assert.deepEqual(sounds,[['bite1',i/60]]);
      }
    }
    assert.deepEqual(sounds,[['bite1',18/60],[collected===3?'crunch':'bite2',43/60]]);
    r.onEvent({type:'reset'});audio.setMuted(true);r.onEvent(evt);
    frame(18);assert.equal(r.catchEvent.bites,1);assert.equal(sounds.length,2);
    r.onEvent({type:'reset'});audio.setMuted(false);frame(43);
    assert.equal(r.catchEvent,null);assert.equal(sounds.length,2);
  });
}

test('decoded bites skip encoder silence and stop on retry or mute', async () => {
  const audio=new CB.Audio(),samples=new Float32Array(1000),starts=[],stops=[];
  samples[60]=.25;
  scope.atob=atob;
  audio.ctx={
    state:'running',currentTime:1,decodeAudioData:async()=>({sampleRate:1000,getChannelData:()=>samples}),
    createGain:()=>({gain:{},connect(){}}),
    createBufferSource:()=>({playbackRate:{},connect(){},start:(...args)=>starts.push(args),stop:()=>stops.push(1)})
  };
  await audio._decodeBite('bite1','AA==');await audio._decodeBite('bite3','AA==');
  audio.event({type:'bite',bite:0,collected:2});
  assert.equal(starts[0][0],1);assert.ok(Math.abs(starts[0][1]-.059)<1e-9);
  audio.stopChewing();assert.equal(stops.length,1);
  audio.event({type:'bite',bite:0,collected:3});audio.setMuted(true);
  assert.equal(stops.length,2);assert.equal(audio._chews.size,0);
  audio.event({type:'bite',bite:1,collected:3});assert.equal(starts.length,2);
});

test('Express · die Uhr wartet auf Bewegung, alle 40 Menüs bleiben in beiden Ausrichtungen lösbar',()=>{
  for (const [i,level] of CB.LEVELS.entries()) for(const [j,layout] of ['portrait','landscape'].entries()){
    play(i,layout,routes[level.id][j]||routes[level.id][0],6,true);
  }
  const e=new CB.Engine(0,'portrait').start();e.express=true;e.step(5);
  assert.equal(e.fryTime,e.fryLimit);
  input(e,'a');e.fryTime=.001;e.step(2);
  assert.ok(e.fries.every(f=>f.expired));assert.equal(e.collected,0);
});
