// Run with node --test tests/angry-ted.test.cjs. No third-party packages needed.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const assert = require('node:assert/strict');

// Exercise the same embedded Matter build and rules as the standalone page.
const html = readFileSync(join(__dirname, '..', 'angry-ted.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const browser = {};
for (const anchor of ['matter-js 0.20.0 by', 'ANGRY_TED_PHYSICS']) {
  const js = scripts.find(s => s.includes(anchor));
  assert.ok(js, anchor);
  new Function('window', 'module', 'exports', js).call(browser, browser);
}
const model = browser.AngryTedModel;
const routes = require('./angry-ted.routes.json');
const populations = [2,2,3,3, 3,3,4,4, 4,4,4,5, 5,5,5,6, 6,6,6,7, 7,7,8,9];
const choice = [8,15,19,20,21,22,23,24];
const miss = [75,20,0];
const meta = body => body.plugin.game;

function make(id) {
  const match = model.create(parseInt(id, 10) - 1);
  if (String(id).endsWith('b')) assert.ok(match.setRoute(1));
  return match;
}

// Recorded inputs are [angle in degrees, power in %, first x for tapping].
// A zero in the third field leaves Ted alone, including Boom's automatic fuse.
function fire(match, [angle, power, trigger], recorded = false) {
  const s = match.s;
  assert.ok(match.launch(angle * Math.PI / 180, power / 100));
  assert.equal(match.setRoute(1 - s.route), false);
  const start = s.time;
  let lastFall = 0, tapped = false;
  for (let i = 0; i < 1200 && ['flying', 'settling'].includes(s.phase); i++) {
    if (trigger && s.abilityAvailable && s.projectile?.position.x >= trigger) {
      assert.ok(match.activateAbility());
      tapped = true;
      assert.equal(match.activateAbility(), false);
    }
    const before = s.targetsDown;
    match.step(1 / 60);
    if (s.targetsDown > before) lastFall = s.time - start;
    assert.equal(s.open, s.level === 23 && s.targetsDown === s.targetsTotal);
  }
  assert.ok(s.bodies.every(b => Number.isFinite(b.position.x + b.position.y + b.angle)));
  assert.ok(['ready', 'won', 'lost'].includes(s.phase));
  if (recorded && trigger) assert.ok(tapped, s.levelName + ' missed input at x=' + trigger);
  return lastFall;
}

function play(id, shots, stars, verify) {
  const match = make(id);
  const { s, events } = match;
  const queue = [...s.shotTypes];
  const lastFalls = [];
  try {
    for (const shot of shots) {
      assert.equal(s.currentTedType, queue[s.shotsUsed]);
      lastFalls.push(fire(match, shot, true));
      assert.deepEqual(s.shotTypes, queue);
      assert.equal(s.shotsLeft, 3 - s.shotsUsed);
      if (shot === miss) assert.equal(s.targetsDown, 0);
      if (s.phase === 'ready') assert.equal(match.setRoute(1 - s.route), false);
    }
    assert.equal(s.phase, stars >= 3 ? 'won' : 'lost', String(id));
    assert.equal(s.stars, stars, String(id));
    const down = events.filter(e => e.type === 'laraDown');
    assert.equal(new Set(down.map(e => e.targetId)).size, s.targetsDown);
    assert.deepEqual(down.map(e => e.remaining), Array.from({length:s.targetsDown}, (_,i) => s.targetsTotal-i-1));
    assert.equal(events.filter(e => e.type === 'feed').length, s.open ? 1 : 0);
    if (s.open) assert.ok(events.findIndex(e => e.type === 'feed') > events.lastIndexOf(down.at(-1)));
    if (stars >= 3) assert.equal(s.targetsDown, s.targetsTotal);
    assert.equal(events.filter(e => e.type === 'win' || e.type === 'lose').length, 1);
    verify?.(s, events, lastFalls);
  } finally {
    match.dispose();
  }
}

test('six rooms, 118 Laras on real supports, stable starts and all 32 loadouts covered', () => {
  assert.equal(model.ROOMS.length, 6);
  assert.equal(model.LEVELS.length, populations.length);
  assert.equal(Object.keys(routes).length, 32);
  assert.equal(populations.reduce((a,b) => a+b), 118);
  for (const [i, stage] of model.LEVELS.entries()) {
    const n = i+1, match = make(n), s = match.s;
    assert.ok(routes[n]);
    assert.equal(!!stage.alternative, choice.includes(n));
    assert.equal(!!routes[n+'b'], !!stage.alternative);
    assert.equal(s.par, n <= 6 || n === 9 ? 1 : 2);
    assert.equal(s.room, model.ROOMS[Math.floor(i/4)]);
    assert.equal(s.targetsTotal, populations[i]);
    assert.ok(s.bodies.every(b => !meta(b).hanging));
    const parts = s.bodies.filter(b => !b.isStatic && ['wood','box','glass'].includes(meta(b).kind));
    assert.ok(parts.length >= (n === 24 ? 21 : n >= 15 ? 12 : 6), stage.name);
    const initial = s.bodies.map(b => ({ ...b.position }));
    for (let k=0; k<120; k++) match.step(.1);
    s.bodies.forEach(({position:p}, j) => {
      assert.ok(Math.hypot(initial[j].x-p.x, initial[j].y-p.y) < 3, stage.name);
    });
    assert.equal(s.phase,'ready');
    assert.equal(s.score,0);
    assert.equal(match.events.length,0);
    match.dispose();
  }
});

for (const [id, route] of Object.entries(routes)) {
  test('castle ' + id + ' clears at par, recovers a miss and loses after three misses', () => {
    play(id, route.win, 5);
    play(id, [miss, ...route.recover], 4);
    play(id, [miss, miss, miss], 1);
    if (route.other) play(id, route.other, 5);
  });
}

test('optional shortcuts, on-contact fuse, direct hits, and the last reserve', () => {
  play(5, routes[5].win, 5, (_, events) => assert.equal(events.filter(e => e.type==='explosion').length,1));
  for (const key of ['win','other']) {
    play(7, routes[7][key], 5, (_, events) => {
      assert.equal(events.some(e => e.type==='latch' && e.kind==='handle'), key==='win');
    });
  }
  play(14, routes[14].other, 5, (_, events) => {
    assert.equal(events.filter(e => e.type==='land').length,1);
    assert.equal(events.filter(e => e.type==='slam').length,1);
  });
  play(18, routes[18].win, 5, s => {
    assert.ok(s.links.every(pin => s.bodies.includes(pin.bodyA) && s.bodies.includes(pin.bodyB)));
  });
  play(1, [miss, miss, ...routes[1].win], 3);
  play(20, routes[20].win, 5, (_, __, delays) => assert.ok(delays[1] > 5));
});

test('pilot openings tolerate small errors in angle and strength', () => {
  for (const id of ['8','8b','16','24','24b']) {
    const [a,p,x] = routes[id].win[0];
    let openings = 0;
    for (const da of [-2,0,2]) for (const dp of [-3,0,3]) {
      const match = make(id);
      fire(match,[a+da,p+dp,x]);
      if (match.s.targetsDown || match.events.some(e => e.type==='break')) openings++;
      match.dispose();
    }
    assert.ok(openings >= 6, id + ' had only ' + openings + ' effective openings');
  }
});

test('432 first shots measure difficulty across rooms and check the former shortcut', t => {
  const shortcut = [], perfect = Array(6).fill(0);
  for (let n=1; n<=24; n++) {
    for (const angle of [15,25,35,45,55,65]) for (const power of [70,85,100]) {
      const match = make(n);
      try {
        const points = match.trajectory(angle * Math.PI / 180, power/100);
        assert.deepEqual(points[0],match.s.sling);
        fire(match,[angle,power,650]);
        if (match.s.stars===5) {
          perfect[Math.floor((n-1)/4)]++;
          if (angle===35 && power===85) shortcut.push(n);
        }
      } finally {
        match.dispose();
      }
    }
  }
  t.diagnostic('Perfect openings by room: ' + perfect + '. Standard shot: ' + shortcut);
  assert.ok(perfect[5] < perfect[0]);
  assert.ok(!shortcut.includes(24));
  assert.ok(shortcut.length < 12);
});

// Observe the embedded solver itself. A missed collision must never count as an
// intact pane, and both contacts must be present in the two-point checks.
const { Body, Sleeping, Events } = browser.Matter;
function place(b, x, y, vx=0, vy=0) {
  Sleeping.set(b, false);
  Body.setAngle(b, 0);
  Body.setAngularVelocity(b, 0);
  Body.setPosition(b, {x, y});
  Body.setVelocity(b, {x:vx, y:vy});
}
function contactStep(match, ...expected) {
  const trigger = Events.trigger;
  let pairs = [];
  Events.trigger = function(engine, name, data) {
    if (name === 'collisionStart') pairs = data.pairs;
    return trigger.apply(this, arguments);
  };
  try { match.step(model.PHYSICS_STEP); }
  finally { Events.trigger = trigger; }
  return expected.map(([a,b]) => {
    const pair = pairs.find(p => (p.bodyA === a && p.bodyB === b) || (p.bodyA === b && p.bodyB === a));
    assert.ok(pair?.contactCount > 0, 'expected Matter contact ' + meta(a).id + ' / ' + meta(b).id);
    return pair;
  });
}
const ofType = (match, type) => match.events.filter(e => e.type === type);

for (const [name, paneV, tedV, sound] of [
  ['light', [0,0], [.6,0], null],
  ['shared speed', [8,0], [8.6,0], null],
  ['glancing', [0,0], [.6,8], 'scrape'],
  ['head-on', [0,0], [8,0], 'impact'],
  ['reversed body order', [0,0], [8,0], 'impact'],
  ['separating', [0,0], [-8,0], null],
  ['sensor', [0,0], [8,0], null]
]) {
  test('Zwillingsbrücke glass contact: ' + name, () => {
    const match = make(3);
    try {
      assert.ok(match.launch(Math.PI/4, .8));
      const pane = match.s.bodies.find(b => meta(b).id === '2-12'), ted = match.s.projectile;
      // The fresh projectile has no cached pair. Matter sorts each pair by id.
      if (name === 'reversed body order') ted.id = Math.min(...match.s.bodies.map(b => b.id)) - 1;
      if (name === 'sensor') pane.isSensor = true;
      place(pane, 440, 180, ...paneV);
      place(ted, name === 'separating' ? 399 : 394, 180, ...tedV);
      const [pair] = contactStep(match, [pane,ted]);
      assert.equal(pair.contactCount, 2);
      assert.equal(pair.bodyA === ted, name === 'reversed body order');
      const broken = sound === 'impact';
      assert.equal(meta(pane).hp, broken ? 0 : 23);
      assert.equal(match.s.bodies.includes(pane), !broken);
      assert.equal(match.s.score, broken ? 30 : 0);
      assert.equal(!!match.s.lastShot.contact, name !== 'sensor');
      assert.deepEqual(ofType(match,'damage').map(e => e.id), broken ? ['2-12'] : []);
      assert.deepEqual(ofType(match,'break').map(e => [e.kind,e.score]), broken ? [['glass',30]] : []);
      assert.deepEqual(match.events.filter(e => ['impact','scrape'].includes(e.type))
        .map(e => [e.type,e.kind]), sound ? [[sound,'glass']] : []);
      for (const e of match.events.filter(e => ['impact','damage','break'].includes(e.type))) {
        assert.equal(e.id, '2-12');
        assert.equal(e.cause, 'contact');
        assert.ok(e.local.x < -6 && Math.abs(e.local.y) < 6);
        assert.ok(e.direction.x > .99 && e.strength > 0);
      }
    } finally { match.dispose(); }
  });
}

test('both ends hit the floor, only the closing end loads a spinning beam', () => {
  for (const sign of [-1,1]) {
    const match = make(3);
    try {
      assert.ok(match.launch(Math.PI/4, .8));
      const beam = match.s.bodies.find(b => meta(b).w === 230);
      const floor = match.s.bodies.find(b => meta(b).kind === 'floor');
      place(beam, 300, model.FLOOR - 9.5);
      Body.setAngle(beam, -.075*sign);
      Body.setAngularVelocity(beam, .15*sign);
      const [pair] = contactStep(match, [beam,floor]);
      assert.equal(pair.contactCount, 2);
      const hits = ofType(match,'damage').filter(e => e.id === meta(beam).id);
      assert.equal(hits.length, 1);
      assert.equal(hits[0].kind, 'wood');
      assert.ok(hits[0].local.x*sign > 110);
      assert.ok(hits[0].direction.y < -.99);
      assert.ok(meta(beam).hp < meta(beam).maxHp);
    } finally { match.dispose(); }
  }
});

test('a waking stack at rest takes no damage from sustained pressure', () => {
  const match = make(3);
  try {
    const parts = match.s.bodies.filter(b => meta(b).maxHp);
    for (const b of match.s.bodies) if (!b.isStatic) Sleeping.set(b,false);
    fire(match,miss);
    assert.ok(match.s.time > 1);
    for (const b of parts) assert.equal(meta(b).hp, meta(b).maxHp);
    assert.equal(ofType(match,'damage').length, 0);
    assert.equal(ofType(match,'break').length, 0);
  } finally { match.dispose(); }
});

test('a glancing contact arms the fuse without selecting a structural hit', () => {
  const match = make(5);
  try {
    match.launch(Math.PI/4,.8);
    match.step(.05);
    const pane = match.s.bodies.find(b => meta(b).kind === 'glass'), ted = match.s.projectile;
    place(pane, 440, 180);
    place(ted, 394, 180, .6, 8);
    contactStep(match, [pane,ted]);
    assert.equal(meta(pane).hp, 23);
    assert.equal(ofType(match,'structureHit').length, 0);
    assert.equal(ofType(match,'impact').length, 0);
    const first = { ...match.s.lastShot.contact };
    assert.ok(first.x > 420 && first.x < 440);
    assert.ok(match.s.fuseRemaining > .68 && match.s.fuseRemaining <= .7);
    for (let i=0; i<82; i++) match.step(model.PHYSICS_STEP);
    assert.equal(ofType(match,'explosion').length, 0);
    match.step(model.PHYSICS_STEP);
    assert.equal(ofType(match,'explosion').length, 1);
    assert.deepEqual(match.s.lastShot.contact, first);
    assert.notDeepEqual(match.s.lastShot.ability, first);
    assert.equal(match.activateAbility(), false);
  } finally { match.dispose(); }
});

test('blast distance uses the nearest surface and preserves the cause through removal', () => {
  for (const [x,inside] of [[282,true],[288,false]]) {
    const match = make(5);
    try {
      match.launch(Math.PI/4,.8);
      const [near,edge] = match.s.bodies.filter(b => meta(b).kind === 'glass');
      place(match.s.projectile, 50, 180);
      place(near, 135, 180);
      place(edge, x, 180);
      assert.ok(match.activateAbility());
      assert.equal(meta(edge).hp < 23, inside);
    assert.equal(ofType(match,'structureHit')[0].id, meta(near).id);
    assert.equal(ofType(match,'structureHit')[0].cause, 'bomb');
      assert.ok(match.s.bodies.includes(near));
      match.step(model.PHYSICS_STEP);
      assert.equal(match.s.bodies.includes(near), false);
      const [hit] = ofType(match,'break');
      assert.equal(hit.id, meta(near).id);
      assert.equal(hit.cause, 'bomb');
      assert.ok(hit.direction.x > .99 && hit.local.x < 0);
      assert.equal(match.s.score, 30);
    } finally { match.dispose(); }
  }
});

test('catnip breaks the near pane once, leaving the distant pane intact', () => {
  const match = make(5);
  try {
    match.launch(Math.PI/4,.8);
    const [near,far] = match.s.bodies.filter(b => meta(b).kind === 'glass');
    const crate = match.s.bodies.find(b => meta(b).kind === 'catnip');
    place(crate, 360, 130);
    place(near, 440, 130);
    place(far, 685, 130);
    place(match.s.projectile, 288, 130, 12);
    contactStep(match, [crate,match.s.projectile]);
    assert.equal(ofType(match,'burst').length, 1);
    assert.deepEqual(ofType(match,'break').map(e => [e.id,e.cause,e.score]),
      [[meta(crate).id,'contact',80],[meta(near).id,'catnip',30]]);
    assert.equal(meta(far).hp, 23);
    assert.equal(match.s.score, 110);
  } finally { match.dispose(); }
});

test('two of the three split children hit one pane in the same tick and score once', () => {
  const match = make(9);
  try {
    match.launch(Math.PI/4,.8);
    assert.ok(match.activateAbility());
    const parts = match.s.projectiles;
    assert.equal(parts.length, 3);
    assert.ok(parts.every(b => meta(b).splitChild && match.s.bodies.includes(b)));
    const pane = match.s.bodies.find(b => meta(b).kind === 'glass');
    place(pane, 400, 150);
    place(parts[0], 366, 150, 14);
    place(parts[2], 434, 150, -14);
    contactStep(match, [pane,parts[0]], [pane,parts[2]]);
    assert.equal(match.s.score, 30);
    assert.deepEqual(ofType(match,'break').map(e => e.id), [meta(pane).id]);
    match.step(.05);
    assert.equal(match.s.score, 30);
  } finally { match.dispose(); }
});

test('the stomp punches through the glass roof and the lever launches its can', () => {
  const roof = make(20), lever = make(14);
  try {
    const pane = roof.s.bodies.find(b => meta(b).kind === 'glass' && meta(b).w > 200);
    fire(roof,[50,100,730]);
    assert.equal(ofType(roof,'land').length, 1);
    assert.deepEqual(ofType(roof,'break').filter(e => e.id===meta(pane).id).map(e=>e.cause), ['slam']);
    assert.equal(roof.s.bodies.includes(pane), false);
    const can = lever.s.bodies.find(b => meta(b).kind === 'can');
    fire(lever,[55,100,770]);
    assert.equal(ofType(lever,'structureHit')[0].kind, 'lever');
    assert.ok(can.position.x > meta(can).w + 965);
  } finally { roof.dispose(); lever.dispose(); }
});

test('a suspended basket swings on its two pins, a broken anchor releases its rope', () => {
  const tunnel = make(10), hammock = make(18);
  try {
    const basket = tunnel.s.bodies.find(b => meta(b).kind === 'basket');
    tunnel.launch(Math.PI/4,.8);
    tunnel.step(.05);
    place(tunnel.s.projectile, 505, 177, 14);
    contactStep(tunnel, [basket,tunnel.s.projectile]);
    tunnel.step(.1);
    assert.ok(Math.abs(basket.position.x - meta(basket).startX) > 1);
    assert.equal(tunnel.s.links.filter(pin => pin.bodyB===basket).length, 2);
    const [left] = hammock.s.links;
    hammock.launch(Math.PI/4,.8);
    const beam = left.bodyA;
    place(hammock.s.projectile, beam.position.x - meta(beam).w/2 - 34, beam.position.y, 20);
    contactStep(hammock, [beam,hammock.s.projectile]);
    assert.equal(hammock.s.bodies.includes(beam), false);
    assert.equal(hammock.s.links.includes(left), false);
    assert.equal(hammock.s.links.length, 1);
  } finally { tunnel.dispose(); hammock.dispose(); }
});

test('same ability tick at 30, 60 and 120 Hz yields the same impacts, points and final pose', () => {
  for (const [id,angle,power,tick] of [[9,30,93,32],[5,38,90,108],[20,50,100,92]]) {
    function run(hz) {
      const match = make(id), {s} = match, events = [];
      try {
        assert.ok(match.launch(angle*Math.PI/180,power/100));
        for (let i=0; i<16*120; i+=120/hz) {
          if (i===tick) assert.ok(match.activateAbility());
          match.step(1/hz);
          events.push(...match.events.splice(0));
        }
        assert.ok(events.some(e => e.type === 'break'));
        assert.ok(['won','ready'].includes(s.phase));
        return [events, s.score, s.targetsDown, s.stars, s.phase,
          s.bodies.map(b => [meta(b).id, b.position.x, b.position.y, b.angle, meta(b).hp])];
      } finally { match.dispose(); }
    }
    const reference = run(120);
    for (const hz of [30,60]) assert.deepEqual(run(hz), reference, 'castle ' + id + ' at ' + hz + ' Hz');
  }
});

test('a light knock cannot hide a hard impact later in the same step or the next one', () => {
  for (const delay of [0,1]) {
    const match = make(9);
    try {
      match.launch(Math.PI/4,.8);
      match.step(.05);
      assert.ok(match.activateAbility());
      const [first,second] = match.s.projectiles;
      const [left,right] = match.s.bodies.filter(b => meta(b).kind === 'glass');
      place(left, 160, 180);
      place(first, 126, 180, .6, 8);
      if (delay) contactStep(match,[left,first]);
      place(right, 420, 180);
      place(second, 386, 180, 12);
      if (delay) contactStep(match,[right,second]);
      else contactStep(match,[left,first],[right,second]);
      assert.equal(meta(left).hp,23);
      assert.equal(meta(right).hp,0);
      assert.deepEqual(ofType(match,'structureHit').map(e=>e.id),[meta(right).id]);
      assert.deepEqual(ofType(match,'impact').map(e=>e.id),[meta(right).id]);
    } finally { match.dispose(); }
  }
});

test('two supports leave one local crack on a wooden post that survives and turns', () => {
  const match = make(3);
  try {
    match.launch(Math.PI/4,.8);
    const post = match.s.bodies.find(b => meta(b).kind === 'wood'), ted = match.s.projectile;
    place(post, 440, 180);
    place(ted, 391, 145, 4.8);
    const [pair] = contactStep(match,[post,ted]);
    assert.equal(pair.contactCount, 2);
    const hits = ofType(match,'damage');
    assert.equal(hits.length, 1);
    assert.equal(meta(post).hp, meta(post).maxHp - hits[0].damage);
    assert.ok(meta(post).hp > 0 && meta(post).hp < meta(post).maxHp);
    const origin = {...hits[0].local};
    assert.ok(origin.x < -10 && origin.y < -25);
    place(ted, 125, 180);
    Body.setAngle(post,Math.PI/2);
    match.step(.05);
    assert.deepEqual(meta(post).crack,origin);
    assert.equal(match.s.score,0);
  } finally { match.dispose(); }
});

test('material audio selects one cue per material in 80 ms and cancels pending sounds', () => {
  const timers = new Set(), samples = [], tones = [], noises = [];
  const schedule = (fn,ms) => { assert.equal(ms,80); timers.add(fn); return fn; };
  const flush = () => { for (const fn of timers) { timers.delete(fn); fn(); } };
  const source = scripts.find(s => s.includes('ANGRY_TED_AUDIO'));
  new Function('window','setTimeout','clearTimeout',source)(browser,schedule,fn=>timers.delete(fn));
  const audio = new browser.AngryTedAudio();
  audio.ctx = {currentTime:0};
  audio.playing = true;
  audio.scene = {play:(name,volume,options)=>samples.push([name,options.x]),stop(){}};
  audio.noise = (...args) => noises.push(args);
  audio.tone = (...args) => tones.push(args);
  const cue = (type,kind,strength,x) => audio.event({type,kind,strength,x});
  cue('scrape','glass',.15,200);
  flush();
  assert.ok(noises.length > 0);
  assert.equal(tones.length + samples.length,0);
  cue('scrape','glass',.15,200);
  cue('impact','glass',.8,500);
  cue('break','glass',1.4,1000);
  cue('impact','glass',2,100);
  cue('break','glass',.8,100);
  cue('impact','wood',.7,300);
  cue('break','wood',1,400);
  cue('break','box',1,700);
  assert.equal(timers.size,3);
  flush();
  assert.deepEqual(samples.map(([name]) => name).sort(), ['crack','cup','paper']);
  assert.ok(samples.find(([name]) => name==='cup')[1] > 0);
  assert.ok(tones.length > 0);
  cue('break','glass',1,600);
  audio.suspend();
  assert.equal(timers.size,0);
  cue('break','box',1,800);
  assert.equal(timers.size,1);
  audio.setMuted(true);
  cue('break','wood',1,900);
  assert.equal(timers.size,0);
  assert.equal(samples.length,3);
});

test('Punktewertung · Sieg, Punkteschwellen und separate Schusswertung', () => {
  const source = html.slice(html.indexOf('  function classicGoals('), html.indexOf('  function recordResult('));
  const stars = new Function('Model', source + 'return classicStars;')(model);
  const s = {phase:'won', targetsTotal:2, par:1, stars:5};
  for (const [score, expected] of [[1000,1],[1120,2],[1419,2],[1420,3]]) {
    s.score = score;
    assert.equal(stars(s), expected);
    assert.equal(s.stars, 5);
  }
  s.phase = 'lost';
  assert.equal(stars(s), 0);
});
