import assert from 'node:assert/strict';
import { harness } from './lara-route.mjs';
import { T, human, renderPose } from './lara-model.mjs';
import { start, enter, tick, hurt } from '../lara-die-verlorene-dose/simulation.js';
import { indexTerrain, floor } from '../lara-die-verlorene-dose/terrain.js';

const dt = 1 / 90;
function setup(id = 0, at = {}) {
  const g = harness(), actor = human(new T.Scene()), sounds = [];
  enter(g, start(id));
  g.profile.assist = false;
  g.sound = (name) => sounds.push(name);
  const p = Object.assign(g.s.p, at);
  function frame(input = {}) {
    tick(g, { x: 0, y: 0, ...input }, dt);
    assert.equal(g.s.p, p, 'unexpected recovery');
    renderPose(actor, g);
  }
  return { g, actor, p, sounds, frame };
}
const pos = (o, y = 0) => o.localToWorld(new T.Vector3(0, y, 0));
const steps = (sounds) => sounds.filter((s) => s.startsWith('step'));

function track(label, id, x, y, z, input, ticks) {
  const { g, actor, p, sounds, frame } = setup(id, { x, y, z, yaw: Math.PI / 2 });
  const anchors = [null, null];
  let swaps = 0, drift = 0, error = 0, support = 0, highKnee = 0;
  for (let k = 0; k < ticks; k++) {
    frame(input);
    assert(p.ground && p.stride?.walking, label + ' walking');
    let loaded = 0;
    for (const [i, limb] of actor.limbs.entries()) {
      const shoe = pos(limb.foot, -0.102);
      const knee = pos(limb.knee);
      assert(limb.knee.rotation.x > 0 && limb.knee.rotation.x < 2.7);
      assert(knee.y > p.y + 0.12);
      assert(Math.abs(knee.distanceTo(pos(limb.leg)) - 0.403) < 1e-6);
      assert(Math.abs(knee.distanceTo(pos(limb.foot)) - 0.364) < 1e-6);
      if (!p.stride.feet[i].plant) {
        anchors[i] = null;
        highKnee = Math.max(highKnee, knee.y - p.y);
        continue;
      }
      const surface = floor(g.level, shoe.x, -shoe.z, p.y + 0.45, 0);
      assert(surface && surface.top >= p.y - 0.45, label + ' support over void');
      if (label === 'ramp') assert(surface.slope);
      if (label === 'beam') assert.equal(surface.type, 'beam');
      error = Math.max(error, Math.abs(shoe.y - surface.top));
      if (!anchors[i]) {
        if (k > 0) swaps++;
        anchors[i] = shoe;
      }
      drift = Math.max(drift, anchors[i].distanceTo(shoe));
      loaded++;
      support++;
    }
    assert(loaded > 0, label + ' missing stance');
  }
  assert(p.x - x > 1.8 && swaps >= 3 && support >= ticks);
  assert.equal(steps(sounds).length, swaps, label + ' step sound');
  console.log(label, { swaps, drift, error, highKnee });
  assert(drift < 0.03 && error < 0.004, label);
  assert(highKnee > (label === 'ramp' ? 0.52 : 0.49), label + ' knee lift');
}

track('walk', 0, -3, 0, 3, { x: 1, slow: 1 }, 110);
track('run', 0, -3, 0, 3, { x: 1 }, 94);
track('sprint', 0, -3, 0, 3, { x: 1, run: 1 }, 71);
track('ramp', 2, 8, 4 / 7, 10, { x: 1, slow: 1 }, 120);
// Put the outer ankle over the edge of the real 85 cm beam in the villa.
track('beam', 0, 6, 2.6, 48.4, { x: 1, slow: 1 }, 120);

function drop(height, run = false) {
  const { actor, p, frame, sounds } = setup(0, { y: height, ground: false });
  for (let k = 0; !p.ground && k < 100; k++) frame({ run });
  assert(p.ground);
  const impact = p.impact;
  let bend = 0, pack = 0, torso = 0, minHip = 2, samples = 0, spin = 0;
  while (p.action > 0) {
    if (p.pose === 'land') {
      for (const limb of actor.limbs) {
        assert(Math.abs(pos(limb.foot, -0.102).y) < 0.004);
        assert(pos(limb.knee).y > 0.14);
        bend = Math.max(bend, limb.knee.rotation.x);
      }
      pack = Math.max(pack, actor.pack.rotation.x);
      torso = Math.max(torso, actor.body.rotation.x);
      minHip = Math.min(minHip, actor.hips.position.y);
    } else {
      assert.equal(p.pose, 'roll');
      assert(!p.roll && !p.tumble.active && p.vz === 0, 'landing adds no speed or immunity');
      spin = actor.hips.rotation.x;
    }
    assert(++samples < 60);
    frame({ run });
  }
  assert(samples >= 18 && steps(sounds).length === 1);
  return { impact, bend, pack, torso, minHip, spin, sound: steps(sounds)[0], hp: p.hp };
}
const soft = drop(1), hard = drop(3.2), roll = drop(3.2, true);
assert(soft.impact < hard.impact && soft.bend < hard.bend && soft.minHip > hard.minHip);
assert(soft.pack < hard.pack && soft.torso < hard.torso && soft.sound !== hard.sound);
assert(roll.spin > 6.2 && roll.hp === 100 && drop(5.8, true).hp === 72);
console.log('landings', { soft, hard });

for (const [x, y, run, pose] of [
  [0, 1, 0, 'jump'], [0, 1, 1, 'jump'], [0, -1, 0, 'backjump'],
  [1, 0, 0, 'sidejump'], [-1, 0, 0, 'sidejump'],
]) {
  const { p, frame, actor } = setup(0, { z: 6 });
  if (run) for (let k = 0; k < 24; k++) frame({ x, y, run });
  const from = p.z;
  frame({ x, y, run, jump: 1 });
  assert.equal(!!p.long, !!run);
  assert(Math.abs(p.vy - (7.85 - 20 * dt)) < 1e-6);
  const phases = new Map();
  for (let k = 0; k < 80 && !p.ground; k++) {
    assert.equal(p.pose, pose);
    if (x) assert(actor.body.rotation.z * x > 0);
    const lead = actor.limbs[x < 0 || y < 0 ? 1 : 0];
    if (p.vy > 7.5 || Math.abs(p.vy) < 0.16 || p.vy < -7)
      phases.set(Math.round(p.vy / 8), lead.leg.rotation.x);
    frame({ x, y, run });
  }
  assert(p.ground && phases.size === 3, JSON.stringify([pose, run, p.ground, [...phases]]));
  assert(phases.get(1) < phases.get(0) && phases.get(0) < phases.get(-1), pose + ' drive, apex, brace');
  if (run) assert(p.z - from > 5.8);
}

function barrier(g, z, base = 0) {
  g.level.walls.push({ x: 0, z: z + 0.2, w: 4, d: 0.4, base, top: 3, type: 'wall' });
  indexTerrain(g.level);
}
{
  const { g, p, sounds, frame } = setup();
  barrier(g, 4.1);
  for (let k = 0; k < 50; k++) frame({ y: 1 });
  const { z, step } = p;
  sounds.length = 0;
  for (let k = 0; k < 90; k++) frame({ y: 1 });
  assert.equal(p.z, z);
  assert.equal(p.step, step);
  assert.deepEqual(steps(sounds), []);
}

for (const [wall, ceiling] of [[10, 0], [4.1, 0], [4.3, 0.95]]) {
  const { g, p, actor, frame } = setup();
  barrier(g, wall, ceiling);
  let frames = 0, spin = 0, travel = 0;
  frame({ y: 1, roll: 1 });
  while (p.roll) {
    assert(p.tumble.active && p.tumble.distance <= p.z - 3 + 1e-6);
    const head = new T.Box3().setFromObject(actor.head, true);
    assert(head.min.y >= 0 && (head.max.y <= ceiling || -head.min.z <= wall), 'roll head clearance');
    assert(actor.hips.rotation.x >= spin && actor.hips.rotation.x - spin < 0.4);
    spin = actor.hips.rotation.x;
    travel = p.tumble.distance;
    if (++frames === 17) {
      hurt(g, 22);
      assert.equal(p.hp, 100);
    }
    frame();
    assert(frames < 55);
  }
  assert(frames >= 43 && spin > 6.2);
  assert(wall === 10 ? travel > 3.2 : travel < 1.1);
  assert(Math.abs(actor.hips.rotation.x) < 0.1);
  hurt(g, 22);
  assert.equal(p.hp, 78);
  console.log('roll', { wall, ceiling, travel, spin });
}

// Hold crouch immediately after rolling to pass under the obstacle instead.
{
  const { g, p, actor, frame } = setup();
  g.level.walls.push({ x: 0, z: 6, w: 3, d: 3.4, base: 0.91, top: 2, type: 'lintel' });
  indexTerrain(g.level);
  let covered = 0, previous = null;
  for (let k = 0; k < 65; k++) {
    frame({ roll: !k, y: k ? 0 : 1, crouch: k > 0 && k < 45 });
    const head = new T.Box3().setFromObject(actor.head, true);
    const current = pos(actor.head);
    if (previous) assert(previous.distanceTo(current) < 0.3, 'tuck transition');
    if (-head.min.z > 4.3 && -head.max.z < 7.7) {
      assert(head.max.y < 0.91 && head.min.y > 0, 'low tunnel');
      covered++;
    }
    previous = current;
  }
  assert(p.z > 6 && !p.roll && p.crawl && covered > 35);
}

// A landing roll consumes action time only. The damage window belongs to
// a deliberately started dodge, even at the identical animation time.
{
  const { g, p, frame } = setup(0, { y: 3.2, ground: false });
  for (let k = 0; k < 66; k++) frame({ run: 1 });
  assert(p.pose === 'roll' && p.action > 0.09 && p.action < 0.43 && !p.roll);
  hurt(g, 22);
  assert.equal(p.hp, 78);
}
// Preserve the jump buffer before landing and grace after leaving a platform.
{
  const { p, frame } = setup(0, { y: 0.33, ground: false, vy: -5 });
  frame({ jump: 1 });
  assert.equal(p.buffer, 0.105);
  for (let k = 0; k < 8; k++) frame();
  assert(p.vy > 6 && !p.ground && p.pose === 'jump');
}
{
  const { p, frame } = setup(0, { x: 0, z: 45.99, y: 2.6, vz: 4.85 });
  for (let k = 0; k < 12 && p.ground; k++) frame({ y: 1 });
  assert(!p.ground && p.grace === 0.105);
  for (let k = 0; k < 6; k++) frame({ y: 1 });
  frame({ y: 1, jump: 1 });
  assert(p.vy > 7 && p.pose === 'jump');
}
