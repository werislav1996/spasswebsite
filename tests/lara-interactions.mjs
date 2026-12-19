import assert from 'node:assert/strict';
import { driver, harness } from './lara-route.mjs';
import { T, animate, catPose, human, renderPose, ted } from './lara-model.mjs';
import { blocked, enter, nearby, start } from '../lara-die-verlorene-dose/simulation.js';
import { command } from '../lara-die-verlorene-dose/companion.js';

const point = (o, y = 0) => o.localToWorld(new T.Vector3(0, y, 0));
const scene = new T.Scene();
const errors = { lever: 0, block: 0, pickup: 0 };
function game(id) {
  const g = harness();
  enter(g, start(id));
  command(g, 'wait');
  g.sounds = [];
  g.sound = (name) => g.sounds.push(name);
  return g;
}
function check(name, hand, expected) {
  const d = point(hand).distanceTo(expected);
  errors[name] = Math.max(errors[name], d);
  assert.ok(d < 0.005, name + ' contact ' + d);
}

// Check the actual animated world points, including the knob's full arc and
// the gloves' offsets from a moving face. Holding E never repeats the tap.
function action(g, kind, pull = false) {
  const { run } = driver(g), p = g.s.p, actor = human(scene);
  const o = nearby(g);
  assert.equal(o?.kind, kind);
  const sound = kind === 'relic' ? 'secret' : kind === 'block' ? 'slide' : 'switch';
  const count = () => g.sounds.filter((s) => s === sound).length;
  const before = count();
  const range = [];
  for (let k = 0; k < 72; k++) {
    run(1, { hit: k === 0, grip: true, crouch: pull });
    renderPose(actor, g);
    const a = p.interaction;
    assert.ok(!blocked(g.level, p.x, p.z, p.y), kind + ' obstructed stance');
    if (!a || a.weight < 1) continue;
    assert.equal(a.o, o);
    assert.ok(!('interaction' in JSON.parse(JSON.stringify(p))), 'transient anchor in slot');
    const [left, right] = actor.limbs;
    if (kind === 'block') {
      for (const { hand, j } of actor.limbs) {
        const target = new T.Vector3(a.block - a.shift * 0.25 - a.side * j * 0.215,
          o.y + 1.11, -o.z + a.side * (0.74 + 0.045));
        check('block', hand, target);
      }
      range.push(a.block);
    } else if (kind === 'relic') {
      assert.ok(Math.abs(point(right.knee).y - o.y - 0.098) < 0.005, 'kneeling');
      assert.ok(Math.abs(point(left.foot, -0.102).y - p.y) < 0.004, 'support boot');
      if (!a.taken) {
        check('pickup', left.hand, new T.Vector3(o.x, o.y + a.height, -o.z));
        range.push(a.height);
      }
    } else {
      const knob = new T.Vector3(0, 0.51, 0).applyAxisAngle(new T.Vector3(0, 0, 1), a.angle);
      check('lever', left.hand, knob.add(new T.Vector3(o.x, o.y + 1, -o.z)));
      range.push(a.angle);
    }
  }
  assert.ok(range.length >= 15, 'missing loaded interval for ' + kind);
  assert.equal(count() - before, 1, sound);
  assert.ok(!p.interaction);
  const travel = range.at(-1) - range[0];
  if (kind === 'block') assert.ok((pull ? -travel : travel) > 0.98, 'stationary stone');
  else if (kind !== 'relic') assert.ok(travel < -1.36, 'stationary knob');
}

const house = game(0);
Object.assign(house.s.p, { x: -16, z: 13.5 });
action(house, 'block');
assert.equal(house.s.locks[0].dial, 1);
action(house, 'block', true);
assert.equal(house.s.locks[0].dial, 0);
assert.ok(!house.sounds.includes('switch'));

// A rejected pull against the stop cannot replay a slide or draw a phantom grip.
const stop = game(0);
Object.assign(stop.s.p, { x: -16, z: 13.5 });
action(stop, 'block', true);
assert.equal(stop.s.locks[0].dial, -1);
assert.equal(nearby(stop)?.kind, 'block');
driver(stop).run(1, { hit: true, crouch: true });
assert.ok(!stop.s.p.interaction);
assert.deepEqual(stop.sounds.filter((s) => ['switch', 'slide'].includes(s)), ['slide']);

const cellar = game(1);
const p = cellar.s.p;
Object.assign(p, { x: 4, z: 2.4 });
action(cellar, 'relic');
assert.deepEqual(cellar.s.found, [0]);
assert.deepEqual(cellar.profile.collection, [0]);
assert.ok(!cellar.sounds.includes('switch'));
Object.assign(p, { x: -8.1, z: 9 });
action(cellar, 'lever');
assert.ok(cellar.s.locks[0].left && !cellar.s.locks[0].done);
Object.assign(p, { x: 7, z: 11.74 });
action(cellar, 'lever2');
assert.ok(cellar.s.locks[0].done);
assert.equal(cellar.sounds.filter((s) => s === 'solve').length, 1);

// The first vault in a legacy slot allows E from underneath the lintel.
// Receiving the find must not force a standing approach through the roof.
const crawl = harness();
enter(crawl, start(1, undefined, 1));
Object.assign(crawl.s.p, { x: 10, z: 3.55, yaw: Math.PI });
const low = driver(crawl);
low.run(30, { crouch: true });
assert.ok(blocked(crawl.level, 10, 3.55, 0));
low.run(1, { crouch: true, hit: true });
assert.deepEqual(crawl.s.found, [0]);
assert.equal(crawl.s.p.pose, 'crouch');
assert.ok(!crawl.s.p.interaction);

// Leaving during a push releases both arms. Loading the same tick restores
// the puzzle result without a stale target or another slide event.
const { run } = driver(house);
run(1, { hit: true });
run(19);
assert.ok(house.s.p.interaction);
const copy = game(0);
enter(copy, JSON.parse(JSON.stringify(house.s)));
assert.ok(!copy.s.p.interaction);
assert.equal(copy.level.locks[0].solid.x, -15);
driver(copy).run(60);
assert.ok(!copy.sounds.includes('slide'));
run(1, { y: -1 });
assert.ok(!house.s.p.interaction && !house.s.p.action);
const z = house.s.p.z;
run(9, { y: -1 });
assert.ok(house.s.p.z < z - 0.1);

// World.update uses the same animator without passing the player's state for
// the two villa hosts. Check the actual poses and contact on all four boots.
const guests = house.level.items.filter((o) => ['martin', 'diana'].includes(o.kind));
assert.equal(guests.length, 2);
for (const o of guests) {
  const guest = human(scene, o.kind);
  guest.root.position.set(o.x, o.y, -o.z);
  for (let k = 0; k < 120; k++) {
    animate(guest, k < 60 ? 'idle' : 'look', k / 90, k / 90, 1 / 90);
    for (const { foot, hand } of guest.limbs) {
      assert.ok(Math.abs(point(foot, -0.102).y - o.y) < 0.004);
      assert.ok(point(hand).distanceTo(guest.root.position) < 1.8);
    }
  }
}
const cat = ted(scene), t = house.s.ted;
Object.assign(t, { x: -12, z: 25, y: 0 });
Object.assign(house.s.p, { x: -9, z: 27, vx: 0, vz: 0 });
for (const mode of ['wait', 'follow']) {
  command(house, mode);
  let moved = 0;
  for (let k = 0; k < 80; k++) {
    run(1);
    moved += +t.moving;
    cat.root.position.set(t.x, t.y, -t.z);
    cat.root.rotation.y = Math.PI - t.yaw;
    catPose(cat, house.s.time, t.moving, t.sleep, t.pose);
    const support = cat.legs.filter(({ paw }) => Math.abs(point(paw, -0.042).y - t.y) < 0.022);
    assert.ok(support.length >= 2, t.pose + ' paw support');
  }
  if (mode === 'wait') assert.deepEqual([moved, t.x, t.z], [0, -12, 25]);
  else assert.ok(moved > 20 && Math.hypot(t.x + 9, t.z - 27) < 2);
}
console.log('Villa hosts, Ted, puzzle events and hand contacts OK. Maximum error [m]', errors);
