// node --test dianas-road-rage/road.test.cjs
// Run the actual classic scripts with inert menu/audio surfaces, at the game's 120 Hz.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const source = ['routes.js', 'roadshow.js', 'traffic.js', 'game.js', 'duel.js']
  .map(name => readFileSync(join(__dirname, name), 'utf8')).join('\n');

function setup(profile) {
  const noop = () => {};
  const node = {
    style: { setProperty: noop }, dataset: {}, classList: { add: noop, remove: noop, toggle: noop },
    append: noop, setAttribute: noop, getContext: noop, querySelector: () => node, querySelectorAll: () => [],
  };
  const dom = {
    window: {}, document: { getElementById: () => node, createElement: () => node, querySelectorAll: () => [], addEventListener: noop },
    MutationObserver: class { observe() {} }, matchMedia: () => ({ matches: false }),
    addEventListener: noop, requestAnimationFrame: noop, castCue: noop, calmArcade: { matches: false },
    localStorage: { getItem:key=>key==='diana.rage.v2'&&profile?JSON.stringify(profile):null, setItem: noop },
  };
  dom.endDuel = () => dom.window.endDuel();
  return new Function(...Object.keys(dom), source + `
    return {
      get r() { return g }, get peer() { return window.duelPeer }, get state() { return state },
      get profile() { return save }, road:raceRoad, tracks,
      steer(side) { keys.ArrowLeft=side<0; keys.ArrowRight=side>0; }, hit, action, start, watchReplay, replayStep, stopReplay,
      request: (a, s) => roadTraffic.request(g, a, s), updateTraffic,
      duel: window.restartDuel, finish, snapshot, impactPose, wheeliePose, replayRider,
      step(n = 1) { while (n-- && state === 'play') simulate(1/120) },
      race(mode = 'endless', i = 0) {
        start(mode, i);
        Object.assign(g, { t: 1, z: 100, speed: 40, help: 1, next: Infinity, nextEvent: Infinity, nextMarker: Infinity });
        return g;
      }
    };`)(...Object.values(dom));
}
function car(x, z = 102, speed = 14, kind = 0) {
  return { x, target: x, z, speed, kind, base: speed, blink: 0, signal: 0, brakeTime: 0,
    sprint: 0, personality: 0, eventRoll: 0.5, decided: true, uid: z };
}

test('Wheelie lift follows the scoring window, settles on landing and cancels on impact', () => {
  const game = setup(), r = game.race();
  r.speed = 12;
  game.action('KeyW');
  assert.equal(game.wheeliePose(r), null);
  r.speed = 36;
  r.x = .4;
  const before = game.snapshot(r);
  game.action('ArrowUp');
  assert.equal(game.wheeliePose(r).lift, 0);
  game.step(15);
  const early = game.snapshot(r);
  assert.equal(game.replayRider(before, early, .5).wheel, 0);
  assert.ok(game.wheeliePose(r).lift > 0 && game.wheeliePose(r).lift < 1);
  game.step(45);
  assert.equal(game.wheeliePose(r).lift, 1);
  assert.equal(game.wheeliePose(r).side, -1);
  const mid = game.snapshot(r);
  assert.equal(game.replayRider(early, mid, .5).wheel, (early.wheel + mid.wheel) / 2);
  game.step(67);
  assert.equal(game.wheeliePose(r).lift, 0);
  assert.ok(game.wheeliePose(r).compression > 0);
  game.step(20);
  assert.equal(game.wheeliePose(r), null);
  game.action('KeyW');
  assert.ok(r.wheel < 1);
  game.step(100);
  game.action('KeyW');
  game.step(40);
  assert.equal(game.wheeliePose(r).lift, 1);
  game.hit(car(r.x, r.z + 2));
  assert.equal(game.wheeliePose(r), null);
  assert.equal(game.wheeliePose(mid).lift, 1);
});

test('Side, overlap and closing speed decide damage and motion without consuming the traffic seed', () => {
  const game = setup();
  for (const [x, speed, type] of [[-0.42, 12, 'scrape'], [0.42, 12, 'scrape'], [0, 14, 'rear'],
    [-0.24, 12, 'spin'], [0.24, 12, 'spin'], [0.24, 37, 'scrape']]) {
    const r = game.race(), seed = r.seed;
    const a = car(x, 102, speed);
    r.traffic.push(a);
    game.hit(a);
    assert.equal(r.crashType, type);
    assert.equal(r.damageSide, Math.sign(x));
    assert.equal(r.crashDir || 0, -Math.sign(x) || 0);
    assert.equal(r.seed, seed);
    assert.equal(r.damage, 1);
    assert.equal(r.lives, 2);
    if (type === 'rear') assert.ok(a.speed > speed);
    for (let i = 0; i < 165; i++) {
      const z = r.z;
      game.step();
      assert.ok(r.z >= z && r.speed >= 0 && Math.abs(r.x) <= 2.08);
    }
    assert.equal(r.crash, 0);
    assert.equal(r.lives, 2);
    assert.equal(r.seed, seed);
  }
});
test('Same gap is exclusive, including fast followers and late arrivals during signalling', () => {
  const game = setup(), r = game.race();
  const a = car(-1.5, 190), b = car(0.5, 191);
  r.traffic.push(a, b);
  assert.equal(game.request(a, 1), true);
  assert.equal(game.request(b, -1), false);
  assert.equal(a.target, a.x);
  assert.equal(a.blink, 1);
  const fast = car(-0.5, 160, 36);
  r.traffic.push(fast);
  for (let i = 0; i < 150; i++) {
    game.updateTraffic(fast, 1/120);
    game.updateTraffic(a, 1/120);
  }
  assert.equal(a.x, -1.5);
  assert.equal(a.blink, 0);
  assert.equal(game.request(b, -1), false);
  r.traffic.pop();
  assert.equal(game.request(b, -1), true);
  for (let i = 0; i < 300; i++) game.updateTraffic(b, 1/120);
  assert.equal(b.x, -0.5);
  assert.equal(b.blink, 0);
});
test('Brake lights lead a wave through the queue, leaving clearance', () => {
  const game = setup(), r = game.race();
  const queue = [car(-1.5, 260, 8, 4), car(-1.5, 225, 23), car(-1.5, 185, 23)];
  r.traffic.push(...queue);
  const light = [], brake = [];
  for (let i = 0; i < 720; i++) {
    r.t += 1/120;
    queue.forEach((a, j) => {
      game.updateTraffic(a, 1/120);
      if (a.brake) light[j] ??= i;
      if (a.speed < a.base - 0.2) brake[j] ??= i;
      if (j) assert.ok(queue[j - 1].z - a.z > 5);
    });
  }
  assert.ok(light[1] < brake[1] && brake[1] < light[2] && light[2] < brake[2]);
});
test('Jump, boost, Ted greetings and repair retain their protection and reset damage', () => {
  const game = setup(), r = game.race('career', 2);
  const ted = r.npc[0];
  Object.assign(ted, { x: 0.3, z: 102 });
  game.action('KeyE');
  r.t += 2.1;
  r.cool = 0;
  game.action('KeyE');
  assert.ok(r.friendTime && ted.paw && !ted.daze);
  game.hit(ted);
  assert.equal(r.damage, 0);
  r.friendTime = 0;
  r.rage = 100;
  game.action('Space');
  game.hit(ted);
  assert.ok(r.boost && !r.damage);
  r.boost = 0;
  ted.z = r.z + 90;
  r.markers.push({ x: 0, z: 100, kind: 'jump' });
  game.step(64);
  assert.ok(r.airborne && r.jump > 2.8);
  // Same relative contact at the apex and after the actual touchdown.
  Object.assign(ted, { x: r.x + .3, z: r.z + 2, speed: 14, vx: 0 });
  game.hit(ted);
  assert.equal(r.damage, 0);
  ted.z = r.z + 90;
  game.step(90);
  assert.ok(!r.airborne && r.impactSpeed > 0);
  Object.assign(ted, { x: r.x + .3, z: r.z + 2, speed: 14, vx: 0 });
  game.hit(ted);
  assert.ok(ted.concern && r.rightDamage);
  r.npc = [];
  game.step(165);
  r.markers.push({ x: r.x, z: r.z, kind: 'repair' });
  game.step();
  assert.equal(r.damage + r.leftDamage + r.rightDamage + Math.abs(r.damageSide), 0);
});
test('One life per group, final slide and replay cannot repeat an award or change earlier frames', () => {
  const game = setup(), r = game.race();
  const a = car(-0.25), b = car(0.1, 108);
  r.traffic.push(a, b);
  game.hit(a);
  assert.ok(a.contact && b.contact);
  r.hit = 0;
  game.hit(b);
  assert.equal(r.lives, 2);
  const end = game.race();
  end.lives = 1;
  end.traffic.push(car(0.26));
  game.step(220);
  assert.equal(end.lives, 0);
  assert.equal(game.state, 'result');
  assert.ok(end.accidentClip.length > 20);
  const [f, next] = end.accidentClip;
  assert.notEqual(f.rider.traffic[0], next.rider.traffic[0]);
  assert.notEqual(f.rider.tips, next.rider.tips);
  assert.notEqual(f.rider.quips, next.rider.quips);
  const saved = JSON.stringify(game.profile);
  game.watchReplay(true);
  assert.equal(game.r.crashType, 'spin');
  game.hit(car(0));
  game.replayStep(10);
  assert.equal(game.r, end);
  assert.equal(JSON.stringify(game.profile), saved);
  game.race();
  assert.equal(game.r.damage + game.r.leftDamage + game.r.rightDamage + game.r.crash, 0);
});
test('Duel records two independent snapshots and restores the correct pair after replay', () => {
  const game = setup();
  game.duel();
  const host = game.r, peer = game.peer;
  for (const r of [host, peer]) Object.assign(r, { t: 1, speed: 41, next: Infinity, len: 48 });
  host.traffic.push(car(host.x - 0.42, 2));
  peer.traffic.push(car(peer.x + 0.24, 2));
  game.step(500);
  assert.equal(game.state, 'result');
  game.watchReplay(true);
  assert.equal(game.r.crashType, 'scrape');
  assert.equal(game.peer.crashType, 'spin');
  assert.notEqual(game.r.traffic[0], game.peer.traffic[0]);
  assert.notEqual(game.r.quips, game.peer.quips);
  assert.equal(game.r.damageSide, -1);
  assert.equal(game.peer.damageSide, 1);
  game.stopReplay();
  assert.equal(game.r, host);
  assert.equal(game.peer, peer);
});
test('A stopped queue absorbs the impulse locally without stacking cars or chaining rewards', () => {
  const game = setup(), r = game.race();
  const first = car(0, 102, 5), next = car(0, 111, 1, 12), third = car(0, 120, 1);
  r.traffic.push(first, next, third);
  game.hit(first);
  assert.ok(next.brake && next.damage === 1);
  assert.ok(!third.damage);
  const line = r.lastLine;
  for (let j = 0; j < 120; j++) {
    game.step();
    assert.ok(next.z - first.z > 5);
  }
  assert.equal(r.lastLine, line);
  assert.equal(r.damage, 1);
  assert.equal(r.lives, 2);
});

test('Last accident outlives the rolling buffer, and rendering does not change traffic or the ghost', () => {
  const run = draw => {
    const game = setup(), r = game.race('time');
    r.ghost = Array.from({ length: 100 }, (_, i) => [i * 6, 0.5]);
    r.traffic.push(car(-0.24));
    r.next = 200;
    game.step();
    const first = game.snapshot(r);
    assert.notEqual(first.ghost[5], r.ghost[5]);
    assert.notEqual(first.ghost[5], game.snapshot(r).ghost[5]);
    for (let j = 0; j < 810; j++) {
      if (draw) game.impactPose(r);
      game.step();
    }
    assert.ok(r.recording[0].t > r.crashAt + 2);
    assert.ok(r.accidentClip.some(f => f.rider.crashType === 'spin' && f.rider.crash > 0));
    return [r.seed, r.traffic.map(a => [a.uid, a.kind, a.x, a.z])];
  };
  assert.deepEqual(run(true), run(false));
});

test('All eight career routes leave a lane at both sight distances on each difficulty', () => {
  const lanes = [-1.5, -0.5, 0.5, 1.5];
  for (const level of [0, 1, 2]) {
    const game = setup();
    game.profile.difficulty = level;
    game.profile.bike = level === 2 ? 4 : 0;
    for (let stage = 0; stage < 8; stage++) {
      game.start('career', stage);
      const r = game.r;
      r.help = 1;
      let checks = 0;
      for (let i = 0; i < 40000 && game.state === 'play'; i += 12) {
        game.step();
        if (r.t > 0) {
          const actors = [...r.traffic, ...r.npc, ...r.features]
            .filter(a => !a.decor && ![6, 7, 14].includes(a.kind) && a.z > r.z - 3 && a.z < r.z + 120);
          for (const dt of [0.65, 1.15]) {
            const group = actors.filter(a => Math.abs(a.z - r.z + (a.speed - r.speed) * dt) < 6);
            if (!group.length) continue;
            const free = lanes.some(x => !group.some(a =>
              [a.x, a.target, a.plan].some(pos => Math.abs(x - pos) < 0.55)));
            assert.ok(free, 'level ' + level + ', route ' + stage + ', metre ' + Math.floor(r.z));
            checks++;
          }
        }
        game.step(11);
      }
      assert.ok(r.z >= r.len && checks > 50);
      if (game.state === 'replay') game.stopReplay();
    }
  }
});

test('Eight distinct bend, elevation, straight and hazard programmes, including endless seam',()=>{
  const {road,tracks}=setup();
  const curves=new Set(), heights=new Set(), schedules=new Set();
  for (const [i,course] of road.courses.entries()) {
    assert.equal(course.len,tracks[i][3]);
    const r={i,x:1,z:0,mode:'endless',roadVersion:2};
    let path=[], grades=[];
    for(let z=0;z<course.len;z+=20) {
      const p=road.sample(r,z);
      path.push(p.bend.toFixed(2));
      grades.push(p.grade.toFixed(2));
    }
    assert.ok(path.includes('0.00')&&path.some(n=>+n>.45)&&path.some(n=>+n<-.45));
    assert.ok(grades.some(n=>+n>0)&&grades.some(n=>+n<0));
    curves.add(path.slice(0,77).join('/'));
    heights.add(grades.slice(0,77).join('/'));
    schedules.add(course.events.map(e=>e.slice(0,3).join(':')).join('/'));
    for(const items of [course.events,course.pads]){
      assert.ok(items.every((a,n)=>a[0]>0&&a[0]<course.len-48&&(!n||items[n-1][0]<a[0])));
      assert.ok(new Set(items.slice(1).map((e,n)=>e[0]-items[n][0])).size>=2);
    }
    r.z=course.len-.01;
    assert.ok(Math.abs(road.frame(r)(.02).x)<.01);
  }
  assert.deepEqual([curves.size,heights.size,schedules.size],[8,8,8]);
});

test('Gotthard separates traffic and collisions, closes the median, joins without a jump',()=>{
  for(const side of [-1,1]) {
    const game=setup(),r=game.race('time',2),road=game.road;
    Object.assign(r,{z:679.98,x:side*.23,speed:40});
    game.step();
    assert.equal(r.route,side<0?'Pass':'Tunnel');
    game.steer(-side);
    game.step(180);
    assert.equal(Math.sign(r.x),side);
    game.steer(0);
    r.z=1120;
    const other=car(-side*.5,1180);
    assert.equal(game.request(other,side),false);
    assert.equal(road.tube(r,r.z),side>0);
    const view=road.frame(r);
    assert.ok(Math.abs(view(0,-side).x)>20&&Math.abs(view(0,-side).y)>10);
    game.hit(car(-r.x,r.z));
    assert.equal(r.damage,0);
    game.hit(car(r.x,r.z));
    assert.equal(r.damage,1);
    for (const z of [680,1740]) {
      const left=road.sample(r,z,-1),right=road.sample(r,z,1);
      assert.ok(Math.abs(left.x-right.x)+Math.abs(left.y-right.y)<.001);
      assert.ok(Math.abs(left.dir-right.dir)<.001);
    }
    Object.assign(r,{z:1740,x:.18*side,hit:0});
    game.hit(car(-r.x,r.z));
    assert.equal(r.damage,2);
  }
});

test('Both roads complete a live 120 Hz time trial with distinct hazards, times and the same finish',()=>{
  const finishes=[];
  for(const side of [-1,1]){
    const game=setup();
    game.start('time',2);
    const r=game.r,events=new Set();
    let joined=false,previous=0;
    for(let n=0;n<30000 && game.state==='play';n++){
      const target=(r.z>=480&&r.z<1740)?side*1.33:.5;
      game.steer(Math.abs(r.x-target)<.15?0:Math.sign(target-r.x));
      game.step();
      assert.ok(r.z>=previous);
      previous=r.z;
      if(r.z>700&&r.z<1740){
        assert.equal(Math.sign(r.x),side);
        for(const a of r.features)if(a.prop&&!a.decor&&a.z>800&&a.z<1720)events.add(a.prop);
      }
      if(r.z>1810&&Math.abs(r.x-.5)<.25)joined=true;
    }
    assert.equal(game.state,'result');
    assert.equal(r.route,side<0?'Pass':'Tunnel');
    assert.ok(joined&&r.z>=2600&&r.z<2601);
    assert.deepEqual([...events],side<0?['ice']:['cones','water']);
    assert.equal(game.profile.records[2],r.t);
    assert.equal(game.profile.ghost[2],r.trail);
    const profile=JSON.stringify(game.profile);
    game.watchReplay();
    assert.equal(game.r.roadVersion,2);
    assert.equal(game.r.route,r.route);
    game.replayStep(20);
    assert.equal(JSON.stringify(game.profile),profile);
    finishes.push(r.t);
  }
  assert.notEqual(finishes[0],finishes[1]);
  console.log('Gotthard 2600 m – Pass / Tunnel in s:', finishes.map(t=>t.toFixed(3)).join(' / '));
});

test('Classic v2 ghost, unversioned clips and current best time never change one another',()=>{
  const ghost=[[0,.1],[1,.25],[2,.4]];
  const game=setup({records:{2:88},ghost:{2:ghost},coins:73,level:4,medals:15});
  assert.equal(game.profile.coins,73);
  assert.equal(game.profile.level,4);
  assert.equal(game.profile.medals,15);
  game.start('time',2,1);
  const r=game.r;
  assert.deepEqual(r.ghost,ghost);
  for(const z of [15,165,730,1789,2587]){
    const p=game.road.sample(r,z);
    assert.ok(Math.abs(p.bend-(Math.sin(z/105+4)*.7+Math.sin(z/54+2)*.32))<1e-12);
    assert.equal(game.road.tube(r,z),z%1000>650&&z%1000<840);
  }
  game.step(500);
  game.finish();
  for(const f of r.recording)delete f.rider.roadVersion;
  game.watchReplay();
  assert.equal(game.state,'replay');
  assert.equal(game.road.modern(game.r),false);
  game.replayStep(30);
  const before=JSON.stringify(game.profile.classicTour);
  game.start('time',2);
  assert.equal(game.r.ghost,undefined);
  game.step(500);
  game.finish();
  assert.equal(JSON.stringify(game.profile.classicTour),before);
  assert.ok(game.profile.ghost[2].length>2);
});
