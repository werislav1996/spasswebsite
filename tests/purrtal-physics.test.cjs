// node --test tests/purrtal-*.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const env = vm.createContext({ window: {}, AbortController });
for (const name of [
  'assets/cast/three.min.js',
  'purrtal/model.js',
  'purrtal/levels.js',
  'purrtal/voices.js',
  'purrtal/voices2.js',
]) {
  vm.runInContext(fs.readFileSync(require.resolve('../' + name), 'utf8'), env, { filename: name });
}
const { PurrLevels: rooms, PurrLab: lab, PurrGame, PurrAudioBank } = env.window;
const { V, basis, angles, transfer, Run, mirror, day, series, nightRoom } = PurrGame;
function aim(sim, ...pt) {
  const [yaw, pitch] = angles(
    V(...pt)
      .sub(sim.eye)
      .normalize(),
  );
  sim.turn(yaw - sim.yaw, pitch - sim.pitch);
  return sim.aim();
}
function advance(sim, seconds, fps, input = {}) {
  for (let i = 0; i < Math.round(seconds * fps); i++) sim.tick(1 / fps, input);
}
test('Every pair of axis normals preserves speed, maps the incoming normal outward and is reversible', () => {
  const directions = ['+x', '-x', '+y', '-y', '+z', '-z'];
  for (const a of directions)
    for (const b of directions) {
      const src = basis([-1, 1.3, 4, a]),
        dst = basis([3, 2, 1, b]);
      const m = transfer(src, dst),
        inv = transfer(dst, src);
      const v = V(0.23, -4.81, 6.2),
        p = V(-1.2, 3.45, 5.6);
      const end = src.pos.clone().add(v).applyMatrix4(m).sub(dst.pos);
      assert.ok(Math.abs(end.length() - v.length()) < 1e-8);
      assert.ok(src.n.clone().negate().transformDirection(m).distanceTo(dst.n) < 1e-8);
      assert.ok(p.clone().applyMatrix4(m).applyMatrix4(inv).distanceTo(p) < 1e-7);
      assert.ok(Math.abs(m.determinant() - 1) < 1e-7);
    }
});
test('Continuous wall aiming in lab, overlapping mouths rejected, missed shots retain the pair', () => {
  const sim = new Run(lab);
  aim(sim, -2, 2.4, -8);
  assert.equal(sim.action('gate0'), true);
  const first = sim.gates[0];
  assert.ok(Math.abs(first.pos.x + 2) < 1e-6);
  aim(sim, -1.35, 2.45, -8);
  assert.equal(sim.action('gate1'), false);
  aim(sim, 2.54, 2.21, -8);
  assert.equal(sim.action('gate1'), true);
  aim(sim, 0, 6.51, -8);
  assert.equal(sim.action('gate0'), false);
  assert.equal(sim.gates[0], first);
  assert.equal(sim.paired, true);
});
test('Locked tutorial gate and glass reject replacement. Gaps in the grating allow placement.', () => {
  const s = new Run(rooms[0]);
  assert.equal(s.action('gate1'), false);
  assert.ok(s.gates[1]);
  assert.equal(aim(s, 0, 1.4, 8), null);
  const next = new Run(rooms[1]);
  const p = next.panels[1];
  assert.equal(aim(next, ...p.pos.toArray()).index, 1);
});
test('Free lab floor to ceiling sustains over 100 sequential passages without duplicates, jitter losses or NaNs', () => {
  const sim = new Run({ ...lab, spawn: [0, 0, 0, 0] });
  aim(sim, 0, 7, 0);
  assert.ok(sim.action('gate1'));
  aim(sim, 0, 0, 0);
  assert.ok(sim.action('gate0'));
  advance(sim, 25, 60);
  assert.ok(sim.player.warps > 100, sim.player.warps);
  assert.equal(sim.failures, 0);
  assert.equal(sim.cans.length, 2);
  const b = sim.player;
  assert.ok(b.p.y >= 0 && b.p.y <= 7 && Number.isFinite(b.v.length()));
  assert.equal(sim.drain().filter((e) => e.name === 'warp').length, b.warps);
});
test('Room 07 hits the same scale at 30, 60 and 120 Hz', () => {
  for (const fps of [30, 60, 120]) {
    const s = new Run(rooms[6]);
    for (let i = 0; i < 2; i++) {
      aim(s, ...s.panels[i].pos.toArray());
      assert.ok(s.action('gate' + i));
    }
    aim(s, 2.42, s.eye.y, 2.07);
    advance(s, 1.03, fps, { forward: 1 });
    advance(s, 0.2, fps);
    aim(s, 4.55, s.eye.y, 2.07);
    s.action('jump');
    advance(s, 0.4, fps, { forward: 1 });
    advance(s, 0.5, fps);
    assert.ok(s.nearSwitch());
    s.action('use');
    assert.equal(s.lift, 3.2);
    s.action('push');
    advance(s, 1.6, fps);
    assert.ok(s.open && s.pads[0]);
    assert.equal(s.canWarps, 1);
    assert.ok(s.cans[0].p.distanceTo(V(-2.57, 0.2, -4.15)) < 0.001);
  }
});
test('A failed crossing returns Ted to the safe edge. Recall never multiplies tins.', () => {
  const sim = new Run({ ...lab, spawn: [0, 0, 0, 0], pit: [[0, -1.42, 4, 0.91]] });
  advance(sim, 0.36, 120, { forward: 1 });
  assert.equal(sim.failures, 1);
  assert.ok(sim.player.p.distanceTo(sim.player.spawn) < 0.75);
  for (let i = 0; i < 10; i++) sim.action('recall');
  assert.equal(sim.cans.length, 2);
});
test('Zurich daily changes at the civil midnight, in both summer and winter', () => {
  assert.equal(day(new Date('2026-12-16T22:59:59Z')), '2026-12-16');
  assert.equal(day(new Date('2026-12-16T23:00:00Z')), '2026-12-17');
  assert.equal(day(new Date('2026-06-01T22:00:00Z')), '2026-06-02');
  assert.deepEqual(series('dec16'), series('dec16'));
  assert.notDeepEqual(series('dec16'), series('dec17'));
});
test('Seeded night rotations are resumable and exclude the previous five rooms', () => {
  for (let seed = 0; seed < 12; seed++) {
    const path = Array.from({ length: 180 }, (_, i) => nightRoom(seed, i));
    for (let i = 0; i < path.length; i++) {
      assert.deepEqual(path[i], nightRoom(seed, i));
      assert.ok(!path.slice(Math.max(i - 5, 0), i).some((old) => old.id === path[i].id));
    }
    for (let i = 0; i < path.length; i += 36)
      assert.equal(new Set(path.slice(i, i + 36).map((e) => e.id)).size, 36);
  }
});
test('Mirror is an involution for authored geometry, hint directions and ear sequences', () => {
  for (const r of rooms) assert.equal(JSON.stringify(mirror(mirror(r))), JSON.stringify(r));
});
test('Local German voice bank is complete and every line resolves to an embedded clip', () => {
  for (const r of rooms)
    for (const type of ['intro', 'solved', 'hint']) {
      const parts = PurrAudioBank.lines[r.id + '.' + type];
      assert.ok(parts?.length, r.name + ' ' + type);
      for (const [sample, text, duration] of parts) {
        assert.ok(text.length > 1 && duration > 0.03 && PurrAudioBank.samples[sample].length > 100);
      }
    }
  for (const id of ['bonus', 'final', 'night', 'daily']) assert.ok(PurrAudioBank.lines[id].length);
});

test('The floor assist blends continuously into aimed height and preserves precision slots', () => {
  const sim = new Run(lab);
  let prev = 1.13;
  for (let n = 0; n <= 440; n++) {
    const y = 0.1 + n / 100;
    const gate = aim(sim, 0.65, y, -8);
    assert.ok(gate);
    assert.ok(gate.pos.y >= prev - 1e-7 && gate.pos.y - prev < 0.035);
    if (y < 1.95) assert.ok(Math.abs(gate.pos.y - 1.13) < 1e-7);
    prev = gate.pos.y;
  }
  assert.ok(Math.abs(prev - 3.81) < 1e-7);
  const seventh = new Run(rooms[6]);
  const socket = seventh.panels[0];
  for (const side of [-1, 1]) {
    const point = socket.pos.clone().addScaledVector(socket.right, side * 0.76);
    const placement = seventh.aim(point.addScaledVector(socket.n, 0.18), socket.n.clone().negate());
    assert.ok(placement.pos.distanceTo(socket.pos) < 1e-7);
  }
});

test('Quiet movement lowers the viewpoint, slows the cadence and leaves the walking aperture usable', () => {
  const sim = new Run(rooms[0]);
  const walk = new Run(rooms[0]);
  const height = sim.eye.y;
  // Compare the same unbroken stretch along the gallery, up to a side gate.
  for (const s of [sim, walk]) s.turn(Math.PI / 2, 0);
  advance(sim, 0.8, 60, { forward: 1, sneak: true });
  advance(walk, 0.8, 60, { forward: 1 });
  assert.ok(sim.player.sneaking);
  assert.ok(Math.abs(sim.eye.y - (height - 0.18)) < 0.001);
  assert.ok(Math.abs(sim.player.v.length() - 2.2) < 0.01);
  const count = (state) => state.drain().filter((e) => e.name === 'step').length;
  assert.ok(count(sim) < count(walk));
  assert.equal(sim.action('gate0'), true);
  advance(sim, 2.4, 60, { forward: 1, sneak: true });
  assert.equal(sim.player.warps, 1);
  advance(sim, 0.6, 60);
  assert.equal(sim.player.sneaking, false);
  assert.ok(Math.abs(sim.eye.y - height - (rooms[0].exit[1] - rooms[0].spawn[1])) < 0.001);
});

test('Optical exit offsets reconstruct the true view and preserve pitch across upright pairs', () => {
  const { Euler, Quaternion } = env.window.THREE;
  const sim = new Run(lab);
  for (const a of ['+x', '-x', '+y', '-y', '+z', '-z']) {
    for (const b of ['+x', '-x', '+y', '-y', '+z', '-z']) {
      sim.yaw = 0.31;
      sim.pitch = -1.32;
      sim.gates = [basis([0, 1, 2, a]), basis([3, 2, 1, b])];
      const expected = sim.dir.transformDirection(transfer(...sim.gates));
      sim.player.p.copy(sim.gates[0].pos);
      sim.transport(sim.player, sim.gates[0]);
      const offset = sim.drain().at(-1).viewOffset;
      const upright = new Quaternion().setFromEuler(new Euler(sim.pitch, sim.yaw, 0, 'YXZ'));
      const view = V(0, 0, -1).applyQuaternion(upright.multiply(offset));
      assert.ok(view.distanceTo(expected) < 1e-7);
      if (sim.gates[0].n.y === -sim.gates[1].n.y) assert.ok(Math.abs(sim.pitch + 1.32) < 1e-7);
    }
  }
});

test('Tin impacts rebound, lose speed and settle identically at 30, 60 and 120 Hz', () => {
  let reference;
  for (const fps of [30, 60, 120]) {
    const sim = new Run({ ...lab, cans: [[5.45, 1.2, 2]] });
    const can = sim.cans[0];
    can.grounded = false;
    can.v.x = 4.7;
    can.spin = 3;
    advance(sim, 0.2, fps);
    assert.ok(can.v.x < 0 && Math.abs(can.v.x) < 2);
    advance(sim, 2.8, fps);
    assert.equal(can.grounded, true);
    assert.equal(can.v.length(), 0);
    assert.equal(can.roll, 0);
    assert.equal(can.spin, 0);
    const hits = sim.drain().filter((e) => e.name === 'bounce');
    assert.equal(hits.length, 2);
    assert.ok(hits.every((e) => e.strength > 0 && e.strength <= 1.2));
    if (reference) assert.ok(reference.distanceTo(can.p) < 1e-8);
    reference = can.p.clone();
  }
});

test('The first contact with a scale catches a fast tin without playing a rebound', () => {
  const sim = new Run({ ...lab, cans: [[1, 3.9, 2]], pads: [[1, 0, 2]] });
  sim.cans[0].grounded = false;
  advance(sim, 1.1, 60);
  assert.ok(sim.pads[0]);
  assert.equal(sim.cans[0].v.length(), 0);
  assert.equal(
    sim.drain().some((e) => e.name === 'bounce'),
    false,
  );
});

test('Freier Wandaustritt lässt den gedrehten Blick nach der Überquerung stehen',()=>{
  const sim=new Run(lab);
  sim.freeExit=true;sim.yaw=.42;sim.pitch=-.84;
  sim.gates=[basis([0,1,2,'+y']),basis([3,2,1,'+x'])];
  const expected=sim.dir.transformDirection(transfer(...sim.gates));
  sim.player.p.copy(sim.gates[0].pos);
  sim.transport(sim.player,sim.gates[0]);
  assert.ok(sim.dir.distanceTo(expected)<1e-6);
});
