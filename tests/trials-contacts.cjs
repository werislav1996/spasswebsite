// Run with node tests/trials-contacts.cjs. Counts are physics steps, not frames.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { tracks, bikes } = require('../trials-and-errors/tracks.js');
const P = require('../trials-and-errors/physics.js');
const routes = require('./trials-routes.json').filter((r) => r.bike === 0);
const close = (a, b, tolerance = 1e-9) => assert(Math.abs(a - b) < tolerance, a + ' vs ' + b);

// The legacy aggregates still exist, so both predicates see identical inputs.
const before = { on: 0, falseRear: 0, wrongSurface: 0 },
  after = { on: 0, falseRear: 0, wrongSurface: 0 };
let ownAbsolute = 0;
assert.equal(routes.length, 48);
for (const { id, seq, ticks } of routes) {
  const s = P.create(tracks[id], bikes[0]);
  const [rear, front] = s.wheels.map((w) => w.contact);
  for (const [n, ...cmd] of seq) {
    for (let i = 0; i < n; i++) {
      P.step(s, ...cmd);
      assert.equal(s.wheels[0].contact, rear);
      assert.equal(s.wheels[1].contact, front);
      assert.equal(s.slip, Math.max(Math.abs(rear.slip), Math.abs(front.slip)));
      assert.equal(s.impact, Math.max(rear.impact, front.impact));
      if (!s.wreck && s.wheels[0].down && s.slip > 1.2 && s.gas > 0.12) {
        before.on++;
        if (Math.abs(rear.slip) <= 1.2) before.falseRear++;
        else ownAbsolute++;
        if (rear.type !== s.surface) before.wrongSurface++;
      }
      if (P.spray(s, 0)) {
        after.on++;
        if (!rear.loaded || Math.abs(rear.slip) <= 1.2) after.falseRear++;
        if (rear.type !== s.track.parts[rear.segment].type) after.wrongSurface++;
        assert(rear.powered && rear.slip > 1.2 && s.gas > 0.12);
      }
      if (id === 1 && s.ticks === 332) {
        close(rear.slip, 0.615, 0.001);
        close(front.slip, -3.322, 0.001);
        assert(!P.spray(s, 0) && !P.spray(s, 1));
      }
    }
  }
  assert(s.finished && !s.wreck && s.ticks === ticks);
}
assert.deepEqual(before, { on: 10096, falseRear: 1138, wrongSurface: 590 });
assert.equal(ownAbsolute, 8958);
assert.deepEqual(after, { on: 8648, falseRear: 0, wrongSurface: 0 });
console.log({ before, ownAbsolute, after });

const segment = (idx, type, x, X) => ({ idx, type, x, X, y: 0, Y: 0 });
const mixed = {
  parts: [segment(0, 'i', -6, 0), segment(1, 'w', 0, 40)],
  cps: [{ x: 0, y: 0 }], end: { x: 20, y: 0 }, loops: [],
};
const start = (attrs) => Object.assign(P.create(mixed, bikes[0]), attrs);
const sliding = start({ vx: 7, gas: 0.4 });
sliding.wheels[0].spin = sliding.vx / P.R;
P.step(sliding, 0.4, 1);
const [a, b] = sliding.wheels.map((w) => w.contact);
assert(a.loaded && b.loaded && a.type === 'i' && b.type === 'w');
assert(a.segment === 0 && b.segment === 1 && a.x < 0 && b.x > 0);
assert(a.y === 0 && b.y === 0 && a.ny === 1 && b.ny === 1);
assert(a.load > 1 && b.load > 1 && Math.abs(a.slip) < 1.2 && b.slip < -1.2);
assert(!P.spray(sliding, 0) && P.spray(sliding, 1));

const spinning = start({ gas: 1 });
spinning.wheels[0].spin = 20;
P.step(spinning, 1);
assert(P.spray(spinning, 0) && !P.spray(spinning, 1));
const airborne = start({ y: 3, gas: 1 });
airborne.wheels[0].spin = 30;
P.step(airborne, 1);
const empty = start().wheels[0].contact;
function checkClear(s) {
  assert(!P.spray(s, 0) && !P.spray(s, 1));
  for (const w of s.wheels) assert.deepEqual(w.contact, empty);
}
checkClear(airborne);
const falling = start();
P.step(falling, 1);
falling.y = 1.5;
P.step(falling, 1);
checkClear(falling);
falling.y = 0.7;
falling.vy = -20;
P.step(falling);
assert(falling.wreck && falling.impact > 17.8);
checkClear(falling);
P.step(falling);
checkClear(falling);
P.retry(falling);
assert(!falling.wreck && falling.wheels.every((w) => !w.compression && !w.follow));
checkClear(falling);

// A moving pivot has different vertical velocities at its two ends. Verify
// both the point and the velocity used for an unpowered, unbraked front tyre.
const pivot = { ...segment(1, 'p', 1, 5), amp: 0.08, rate: 1.6 };
const seesaw = P.create({ ...mixed, parts: [segment(0, 's', -6, 1), pivot, segment(2, 's', 5, 40)] }, bikes[0]);
let samples = 0;
while (!seesaw.finished && !seesaw.wreck && seesaw.ticks < 1500) {
  const prev = { ...seesaw }, front = seesaw.wheels[1], spin = front.spin;
  P.step(seesaw, 1);
  const c = front.contact;
  if (c.type !== 'p') continue;
  const p = P.platform(pivot, seesaw.time, seesaw),
    u = (c.x - p.x) / (p.X - p.x);
  assert(u >= 0 && u <= 1);
  close(c.y, p.y + (p.Y - p.y) * u);
  close(Math.hypot(c.nx, c.ny), 1);
  const ax = P.axle(prev.bike, 1, front.travel),
    at = P.point(prev, ax.x, ax.y),
    vx = prev.vx - prev.w * (at.y - prev.y),
    vy = prev.vy + prev.w * (at.x - prev.x) - (p.vy + (p.VY - p.vy) * u);
  close(c.impact, Math.max(0, -vx * c.nx - vy * c.ny));
  close(c.slip, (spin - (0.042 * spin / 0.62) * P.dt) * P.R - vx * c.ny + vy * c.nx);
  samples++;
}
assert(seesaw.finished && samples > 100);

// The envelope lives entirely on the simulation clock. Test both orders,
// simultaneous landing, the 11-tick attack, head lag and 42-tick recovery.
for (const angle of [-0.16, 0, 0.16]) {
  const s = start({ y: 1.4, vy: -2, a: angle });
  const events = [[], []];
  for (let tick = 0; tick < 140; tick++) {
    P.step(s);
    s.wheels.forEach((w, i) => {
      const age = s.ticks - w.landed;
      if (!age) events[i].push(w.landed);
      if (age === 11) assert(w.compression > w.follow && w.compression === w.strength);
      if (age === 17) assert(w.follow > w.compression && w.follow === w.strength);
      if (age >= 53) assert.equal(w.compression, 0);
      if (age >= 59) assert.equal(w.follow, 0);
      assert(w.compression >= 0 && w.compression <= 1 && w.follow >= 0 && w.follow <= 1);
    });
  }
  assert(!s.wreck && events.every((e) => e.length === 1));
  assert.equal(Math.sign(events[1][0] - events[0][0]), Math.sign(angle));
}
const rebound = start({ y: 1.4, vy: -2 });
for (let i = 0; i < 65; i++) P.step(rebound);
const landed = rebound.wheels.map((w) => w.landed);
assert(rebound.wheels.every((w) => w.compression > 0));
rebound.vy = 3;
P.step(rebound);
assert(!rebound.ground);
rebound.vy = -2;
P.step(rebound);
assert.equal(rebound.ground, 2);
assert.deepEqual(rebound.wheels.map((w) => w.landed), landed);
console.log('Split surfaces, brake skid, wheelspin, flight, crash, restart, pivot and landing pulses OK');

// Inspect actual Web Audio routing and note scheduling without an output device.
const loops = [], notes = [];
const param = () => ({
  setTargetAtTime(v) { this.value = v; },
  setValueAtTime(v) { this.value = v; },
  exponentialRampToValueAtTime() {},
});
const node = () => ({
  frequency: param(), gain: param(),
  connect(to) { this.to = to; },
  start(time) {
    if (this.loop) loops.push(this.to);
    if (time !== undefined && this.frequency.value) notes.push([this.frequency.value, time]);
  },
  stop() {},
});
class AudioContext {
  sampleRate = 128;
  currentTime = 1;
  createGain = node;
  createBiquadFilter = node;
  createOscillator = node;
  createBufferSource = node;
  createBuffer() { return { getChannelData: () => new Float32Array(256) }; }
}
const window = { AudioContext, TrialPhysics: P };
window.window = window;
vm.runInNewContext(fs.readFileSync(require.resolve('../trials-and-errors/sound.js'), 'utf8'), window);
const S = window.TrialSound, peak = S.createPeak();
const impact = start({ vy: -5, w: 1.8 });
P.step(impact);
S.collect(peak, impact);
S.update(impact, 1, peak);
assert(peak.wheels.every((p) => !p.impact)); // no audio context
S.init();
S.init();
assert.equal(loops.length, 5);
const [, rearRoll, frontRoll, drive, brake] = loops;
const volume = (filter) => filter.to.gain.value;
S.update(sliding);
assert.equal(rearRoll.frequency.value, 3400);
assert.equal(frontRoll.frequency.value, 660);
assert(volume(brake) > 0 && volume(drive) === 0);
S.update(spinning);
assert(volume(drive) > 0 && volume(brake) === 0);
S.update(airborne);
assert(loops.slice(1).every((filter) => !volume(filter)));
for (const w of impact.wheels) w.spin = 15;
S.update(impact);
close(volume(rearRoll) / volume(frontRoll), impact.wheels[0].load / impact.wheels[1].load);
S.collect(peak, impact);
assert(peak.wheels[0].impact > peak.wheels[1].impact && peak.wheels[0].type === 'i');
P.step(impact);
S.update(impact, 1, peak);
assert.deepEqual(notes, [[114, 1], [2860, 1], [142, 1.04], [430, 1.04]]);
assert(peak.wheels.every((p) => !p.impact));
S.clearPeak(peak);
notes.length = 0;
const first = start({ vy: -4, w: 3 });
P.step(first);
S.collect(peak, first);
S.update(first, 1, peak);
assert.equal(notes.length, 0);
const second = start({ vy: -5, w: -5, ticks: 3 });
P.step(second);
S.collect(peak, second);
S.update(second, 1, peak);
assert.deepEqual(notes, [[142, 1], [430, 1], [114, 1.04], [2860, 1.04]]);
S.clearPeak(peak);
S.set(false);
S.collect(peak, second);
S.update(second, 1, peak);
assert(peak.wheels.every((p) => !p.impact) && loops.every((filter) => !volume(filter)));
S.set(true);
S.update(spinning);
S.update(null);
assert(loops.every((filter) => !volume(filter)));
console.log('Load-dependent rolling, spin/skid voices, stronger impact first, mute and pause OK');
