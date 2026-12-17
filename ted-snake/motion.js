// Motion is sampled from the round's visual clock. It never steers a cat or moves a cell.
(function () {
  'use strict';
  const { sin, cos, PI, exp } = Math;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  function ease(value) {
    const x = clamp(value);
    return x * x * (3 - 2 * x);
  }
  const pulse = (t, a, b, c) => ease((t - a) / (b - a)) * (1 - ease((t - b) / (c - b)));
  // Stride in tiles, ground contact fraction, hind delay, left/right delay, lift, suspension.
  const gaits = [
    [1.22, 0.64, 0.24, 0.5, 0.08, 0.006],
    [1.54, 0.55, 0.29, 0.5, 0.115, 0.019],
    [1.91, 0.45, 0.5, 0.5, 0.159, 0.037],
    [2.42, 0.34, 0.44, 0.32, 0.192, 0.061],
    [3.06, 0.25, 0.43, 0.15, 0.237, 0.093],
  ];
  function gait(state, cat) {
    return cat.rush > state.ms ? 4 : cat.slow > state.ms ? 0 : state.speed;
  }
  function advance(v, state, cat) {
    v.front = v.nextFront ?? 0;
    v.rear = v.nextRear ?? 0;
    v.gait = gait(state, cat);
    const step = cat.motion ? 1 / gaits[v.gait][0] : 0;
    v.nextFront = v.front + step;
    v.nextRear = v.rear + step * (cat.motion?.trim ?? 0);
  }
  function walk(v, alpha, state, cat) {
    const index = v.gait ?? gait(state, cat);
    const [length, stance, delay, offset, lift, bounce] = gaits[index];
    const phase = (a, b) => (a === undefined ? 0 : a + (b - a) * alpha);
    const front = phase(v.front, v.nextFront);
    const rear = phase(v.rear, v.nextRear);
    const cycle = 2 * PI * front;
    const back = 2 * PI * (rear + delay);
    const roll = (p) => sin(p) - sin(p + 2 * PI * offset);
    return {
      index,
      front,
      rear,
      length,
      stance,
      delay,
      offset,
      lift,
      cycle,
      back,
      shoulder: 0.5 * roll(cycle),
      hip: 0.5 * roll(back),
      spring: bounce * sin(cycle * (index < 3 ? 2 : 1) + 0.28),
    };
  }
  function foot(w, rear, side) {
    const phase = ((rear ? w.rear + w.delay : w.front) + (side > 0 ? w.offset : 0)) % 1;
    // During stance the body advances exactly as far as the foot moves back.
    // The return stroke joins both ends at the same velocity.
    const swing = clamp((phase - w.stance) / (1 - w.stance));
    const height = sin(PI * swing) ** 2;
    const d = w.length * (phase - w.stance * 0.5 - ease(swing));
    return { d, height: w.lift * height, flex: height, planted: phase < w.stance };
  }
  // A short angular delay line follows the hips. Angles stay local at wrap and portal seams.
  function tailAngles(v, t, base) {
    const prev = v.tailTime;
    if (prev === undefined || t < prev || t - prev > 0.35) v.angles = Array(9).fill(base);
    const dt = t - (prev ?? t);
    v.tailTime = t;
    v.angles[0] = base;
    if (dt > 0) {
      const steps = Math.ceil(dt * 90);
      const response = 1 - exp((-dt / steps) * 33);
      for (let n = 0; n < steps; n++) {
        for (let i = v.angles.length - 1; i > 0; i--) {
          const delta = v.angles[i - 1] - v.angles[i];
          v.angles[i] += Math.atan2(sin(delta), cos(delta)) * response;
        }
      }
    }
    return v.angles;
  }
  function follow(v, t, x, y) {
    const dt = t - (v.lookTime ?? t);
    const f = v.lookTime === undefined || dt < 0 ? 1 : 1 - exp(-dt * 13);
    v.lookTime = t;
    v.x = (v.x ?? x) * (1 - f) + x * f;
    v.y = (v.y ?? y) * (1 - f) + y * f;
    return [v.x, v.y];
  }
  // Start with a hunt, then vary the order of grooming and resting between hunts.
  function menuPose(t, seed = 0, petTime = -10) {
    const slot = Math.floor(t / 7.4);
    const time = t - slot * 7.4;
    const groomingFirst = sin(Math.floor(slot / 3) * 23.71 + seed * 31.41) >= 0;
    const action = slot % 3 === 0 ? 'hunt' : (slot % 3 === 1) === groomingFirst ? 'wash' : 'nap';
    const pet = pulse(t - petTime, 0, 0.22, 1.9);
    const beat = action === 'hunt' ? time : -1;
    const rest = action === 'nap' ? time : -1;
    const wash = action === 'wash' ? time : -1;
    const yawn = pulse(rest, 0.47, 1.45, 2.18) * (1 - pet);
    const sleep = ease((rest - 1.87) / 0.87) * (1 - ease((rest - 5.76) / 1.19)) * (1 - pet);
    const cycle = wash < 0 ? -1 : wash % 3.15;
    const lift = wash < 6.3 ? ease((cycle - 0.26) / 0.5) * (1 - ease((cycle - 2.28) / 0.58)) : 0;
    const wipe = lift * pulse(cycle, 1.42, 1.93, 2.66);
    const lick = Math.max(
      lift * (pulse(cycle, 0.62, 0.88, 1.05) + pulse(cycle, 1.06, 1.23, 1.46)),
      pulse(beat, 3.14, 3.38, 3.66),
      pulse(wash, 6.32, 6.56, 6.82)
    );
    return { action, time, beat, sleep, yawn, lift, wipe, lick, pet };
  }
  const motion = { ease, pulse, walk, foot, advance, follow, menuPose, tailAngles };
  if (typeof module !== 'undefined') module.exports = motion;
  else window.TedMotion = motion;
})();
