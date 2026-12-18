import { angle, bearing, clamp, dist, pt } from './campaign.js';
import { eye } from './weapons.js';
import { enemy } from './squad.js';

// The rendered cone and detection use the same light axis, length and aperture.
export const projector = { x: -28, y: 15, z: -1454, angle: 0.17 };
export const beamX = (t) => projector.x + Math.sin(t * 0.55) * 19;
export function illuminated(w, p, t) {
  if (p.stance === 2 || p.z < -1454 || p.z > -1418) return false;
  const x = beamX(t) - projector.x,
    length = Math.hypot(x, 9, 28);
  const head = eye(p),
    dx = head.x - projector.x,
    dy = head.y - projector.y,
    dz = head.z - projector.z;
  const along = (dx * x - dy * 9 + dz * 28) / length;
  return (
    along > 0 &&
    along < length &&
    Math.hypot(dx, dy, dz) * Math.cos(projector.angle) <= along &&
    w.sight(projector, head)
  );
}

// The rail guards cross the line of approach, leaving the west embankment,
// freight cars and shadow of the depot as alternatives to a firefight.
// At the mill the two banks and the maintenance road have separate guards.
const railway = [
  [-1418, -6, 4, 16],
  [-1467, 2, 14, 23],
  [-1516, -23, -14, 25],
  [-1560, -24, 20, 27],
  [-1612, -22, -12, -4],
  [-1666, 10, 19, 27],
  [-1715, -24, -16, 24],
  [-1762, 3, 12, 24],
  [-1808, -22, -12, 25],
];
const mill = [
  [-1872, 7, 14, 22, 30],
  [-1920, -26, -21, -13, 1],
  [-1967, -5, 11, 19, 28],
  [-2023, -27, -19, -12, 2],
  [-2071, -9, 4, 13, 24],
  [-2121, -24, -15, -8, 12],
  [-2176, -7, 8, 18, 28],
  [-2220, -27, -9, 14, 25],
  [-2264, -25, -18, -8, 16],
];

export function deployPatrols(s) {
  const sections = s.ch === 10 ? railway : mill;
  for (const [i, [z, ...line]] of sections.entries())
    for (const [j, x] of line.entries())
      enemy(s, x, z - j * 2, i + j + 1, 'patrol', j === 0 ? 'k98' : j === 1 ? 'mp40' : 'g43');
}

export function nightWatch(g, dt) {
  const s = g.s,
    p = s.p;
  if (s.flags.alarm && s.flags.responding) return;
  if (!s.flags.alarm) {
    if (!s.flags.dark && s.step < 2 && illuminated(g.world, p, s.t)) {
      s.flags.alarm = true;
      g.say('Ted|Sie haben uns entdeckt! In die Deckung!');
    } else {
      // Walking behind a sentry or breaking line of sight lets suspicion subside.
      // Running is audible nearby even when the sentry is looking away.
      const radius = p.stance === 2 ? 6 : p.stance === 1 ? 13 : 24;
      let attention = 0;
      for (const a of s.actors) {
        if (a.group !== 'patrol' || a.hp <= 0 || a.stun > s.t || a.retreat) continue;
        const d = dist(p, a);
        if (d > radius) continue;
        const close = d < 2 || (p.sprint > 0.6 && d < 10);
        if (!close && Math.abs(angle(bearing(a, p) - a.yaw)) > 1.04) continue;
        if (g.world.sight(eye(a), eye(p)))
          attention = Math.max(attention, close ? 2.8 : 1.45 - (0.9 * d) / radius);
      }
      s.watch = clamp((s.watch || 0) + dt * (attention || -0.9));
      if (s.watch < 1) return;
      s.flags.alarm = true;
      g.say('Ted|Die Wache hat uns gesehen! Hinter die Wagen!');
    }
  }
  // Sound, detection and the east switch all call out the same single reserve.
  s.watch = 0;
  s.flags.responding = true;
  g.audio.signal();
  for (const a of s.actors)
    if (a.group === 'patrol' && dist(p, a) < 75) {
      a.alert = true;
      a.think = a.replan = 0;
    }
  const start = s.serial;
  const x = p.x > 0 ? -27 : 27;
  for (let j = 0; j < 4; j++) {
    const a = enemy(
      s,
      x - Math.sign(x) * j * 2.5,
      Math.max(-1813, p.z - 48) + j * 2,
      j,
      'patrol',
      j % 2 ? 'mp40' : 'g43'
    );
    a.alert = a.rush = a.response = true;
  }
  g.ai.place(start);
}

// Every specialist walks to a real work spot. An incapacitated specialist can be
// relieved there. Progress belongs to the job so a handover keeps completed work.
const work = {
  waggon: ['baker', 'aid', 3.5],
  locatorOff: ['cole', 'radio', 2.6],
  pickup: ['cole', 'radio', 2.7],
  millOn: ['mason', 'load', 3.1],
  reel: ['owen', 'load', 2.5],
  lineLive: ['cole', 'aid', 3.6],
  relayConnected: ['cole', 'radio', 2.9],
};
function onDuty(a, s) {
  return a.core && a.hp > 0 && a.down <= s.t && !a.seated && !a.carried && !a.wounded;
}
export function workParty(g, q, dt, next) {
  const s = g.s,
    p = s.p;
  const [lead, pose, seconds] = work[q.crew];
  const d = dist(p, q);
  let job = s.assignment;
  if (job?.task !== q.crew) {
    if (d > 27) return;
    const x = q.x + (q.crew === 'waggon' ? 1.1 : -0.85),
      z = q.z + 0.15;
    const spot = !g.world.blocked(x, z) ? { x, z } : { x: q.x, z: q.z };
    job = s.assignment = { ...spot, id: '', task: q.crew, pose, progress: 0, duration: seconds };
  }
  let operator = s.actors.find((a) => a.id === job.id);
  if (!operator || !onDuty(operator, s) || (dist(operator, job) > 1.8 && s.t > job.until)) {
    const available = s.actors.filter((a) => onDuty(a, s));
    // Prefer the specialist while in reach, otherwise the closest available mate.
    const weight = (a) => dist(a, job) + (a.id === lead ? -24 : a.id === 'ted' ? 6 : 0);
    const spare = available.filter((a) => a.id !== job.id);
    operator = (spare.length ? spare : available).sort((a, b) => weight(a) - weight(b))[0];
    if (!operator) return;
    job.id = operator.id;
    job.duration = q.crew === 'waggon' && job.id === 'baker' ? 1.7 : seconds;
    job.until = s.t + 10 + dist(operator, job) / 2.5;
    operator.think = operator.replan = 0;
    operator.dest = null;
    if (q.crew === 'waggon' && operator.id === 'baker' && !s.flags.bakerHelp)
      g.say('Baker|Martin, du hast mich am Strand gerettet. Ich hole die Leute hier raus.');
  }
  if (d > 12 || dist(operator, job) > 1.8 || operator.stun > s.t) return;
  if (s.ch !== 10 || s.flags.alarm) {
    if (s.actors.some((a) => a.side === 'axis' && a.hp > 0 && !a.retreat && dist(a, q) < q.clear)) return;
  }
  const at = pt(q.x, q.z, 1.16);
  if (!g.world.sight(eye(operator), at) || !g.world.sight(eye(p), at)) return;
  operator.pose = pose;
  operator.yaw = bearing(operator, q);
  operator.target = null;
  job.progress += dt;
  const baker = q.crew === 'waggon' && operator.id === 'baker';
  if (job.progress < job.duration) return;
  if (baker && !s.flags.bakerHelp) {
    s.flags.bakerHelp = true;
    p.hp = 100;
    p.grenades += 2;
  }
  s.flags[q.crew] = true;
  s.workers[q.crew] = operator.id;
  g.audio.sample(pose === 'radio' ? 'relay' : 'clunk', 0.55, 0.85, at);
  operator.think = operator.replan = 0;
  delete s.assignment;
  next();
}

// The transmission consists of five packets. An occupied antenna pauses the
// current packet. Clear flanks advance the next one without a fixed wait between waves.
const waves = [
  ['Westhang', [-25, -2247, 5]],
  ['Ostweg', [29, -2237, 5]],
  ['Beide Hecken', [-27, -2239, 3], [26, -2247, 3]],
  ['Sturm am Deich', [25, -2220, 3], [-21, -2254, 3]],
  ['Letzter Vorstoss', [-27, -2235, 4], [25, -2232, 3]],
];
const packet = 27;
export const relayDuration = packet * waves.length;

function sendWave(g, index) {
  const s = g.s,
    first = s.serial;
  const [name, ...lanes] = waves[index];
  s.relayWave = index;
  s.relayStatus = index + 1 + '/5 · ' + name;
  for (const [x, z, count] of lanes)
    for (let j = 0; j < count; j++) {
      const side = Math.sign(x);
      const b = enemy(
        s,
        x - side * j * 2,
        z - j * 2.5,
        index + j,
        'relay',
        j === 0 && index > 0 ? 'mg34' : j % 2 ? 'mp40' : 'k98'
      );
      b.approach = pt(side * (index % 2 ? 12 : 6), -2210 - j * 0.7);
      b.rush = j > 0 && index > 1;
    }
  g.ai.place(first);
  g.say('Ted|' + name + '! Sichert die Antenne!');
  if (index) g.mission.save();
}

export function transmit(g, q, dt, next) {
  const s = g.s;
  // Mission time was advanced before this tick. Only a defended link earns progress.
  s.elapsed = Math.max(0, s.elapsed - dt);
  if (dist(s.p, q) > 23) return;
  if (s.relayWave == null) sendWave(g, 0);
  const nearby = s.actors.filter((a) => a.side === 'axis' && a.hp > 0 && !a.retreat && dist(a, q) < 9);
  const force = s.actors.filter((a) => a.group === 'relay' && a.hp > 0 && !a.retreat);
  const wave = s.relayWave;
  const prefix = wave + 1 + '/5 · ';
  if (nearby.length) {
    s.relayStatus = prefix + 'Antenne umkämpft · ' + nearby.length + ' am Mast';
    return;
  }
  s.relayStatus =
    prefix + waves[wave][0] + ' · ' + (force.length ? force.length + ' Angreifer' : 'Signal frei');
  // Legacy saves already have elapsed and relayWave. Progress is capped per
  // packet, and an attacker still holding the near perimeter blocks its hand-off.
  const boundary = (wave + 1) * packet;
  s.elapsed = Math.min(boundary, s.elapsed + dt);
  if (force.length && s.elapsed < boundary) return;
  if (force.some((a) => dist(a, q) < 23)) {
    s.relayStatus = prefix + 'Dränge sie aus dem Funkhof';
    return;
  }
  for (const a of force) {
    a.retreat = pt(a.x, -2280);
    a.target = null;
    a.replan = a.think = 0;
    a.path = [];
  }
  s.elapsed = boundary;
  g.audio.signal();
  if (wave + 1 < waves.length) sendWave(g, wave + 1);
  else {
    s.flags.relaySent = true;
    delete s.relayStatus;
    next();
  }
}
