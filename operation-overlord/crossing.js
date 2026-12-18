import { bearing, clamp, mix } from './campaign.js';
import { navigation } from './navigation.js';

// The deck is a moving reference frame. Solve the aisle against boots, rails and the
// coxswain once per crew. Sample by distance so seeking the film lands on the same mark.
const walks = new WeakMap();
function patrol(s) {
  const crew = s.actors.filter((a) => a.deck && a.id !== 'ted').map((a) => a.deck);
  const nav = navigation(
    (x, z) =>
      Math.abs(x) < 1.26 &&
      z > -5.18 &&
      z < 2.8 &&
      Math.hypot(x, z - 2) > 0.64 &&
      crew.every((b) => Math.hypot(x - b.x, z - b.z) > 0.6)
  );
  const marks = [
    [0, 2.7, 0.28, -3.85, 'map', 'martin'],
    [4.5, 6.5, 0.03, -2.75, 'wave', 'martin'],
    [8, 10, -0.18, -0.42, 'watch', 'cole'],
    [11.3, 16.9, 0.14, 0.12, 'wave', 'martin'],
    [18.1, 20.6, 0, -1.36, 'flinch', 'owen'],
    [23.2, 26, 0, -3.85, 'scan', 'ramp'],
  ];
  const path = [];
  let x = 0.28,
    z = -3.85,
    start = 0,
    metres = 0;
  for (const [at, until, u, v, pose, who] of marks) {
    const duration = at - start;
    const points = nav.route(x, z, u, v);
    const length = points.reduce((sum, [nx, nz], j) => {
      const [px, pz] = j ? points[j - 1] : [x, z];
      return sum + Math.hypot(nx - px, nz - pz);
    }, 0);
    for (const [nx, nz] of points) {
      const d = Math.hypot(nx - x, nz - z);
      if (d > 0.001) {
        const end = start + (d / length) * duration;
        path.push({ x, z, nx, nz, start, end, metres, d, who, pose: 'move' });
        start = end;
        metres += d;
      }
      x = nx;
      z = nz;
    }
    path.push({ x, z, nx: x, nz: z, start: at, end: until, metres, d: 0, pose, who });
    start = until;
  }
  return path;
}
export function deckOrders(s, a, boat, t) {
  let { x, z } = a.deck;
  const ted = a.id === 'ted';
  if (ted) {
    if (!walks.has(s)) walks.set(s, patrol(s));
    const route = walks.get(s),
      f = route.find((b) => b.end >= t) || route.at(-1);
    const u = clamp((t - f.start) / (f.end - f.start || 1));
    x = mix(f.x, f.nx, u);
    z = mix(f.z, f.nz, u);
    a.phase = (f.metres + u * f.d) * 3.05;
    a.speed = f.d ? f.d / (f.end - f.start) / (t < 21 ? 3 : 1) : 0;
    a.pose = f.pose;
    a.intent = f.d ? 'patrol' : f.who;
    const to =
      f.who === 'ramp'
        ? { x: 0, z: -6 }
        : f.who === 'martin'
          ? { x: 0, z: 2 }
          : s.actors.find((b) => b.id === f.who).deck;
    const yaw = f.d ? bearing(f, { x: f.nx, z: f.nz }) : bearing({ x, z }, to);
    a.yaw = yaw;
    if (t > 23.2) a.yaw = 0;
  } else {
    const poses = { mason: 'photo', cole: 'radio', evans: 'aid', owen: 'load', davis: 'load' };
    const alarm = clamp((t - 11) / 11), phase = s.filmTime * 0.84 + 1.2 * x + 1.7 * z;
    const checking = Math.sin(phase * 0.5) < -0.48;
    const watchRamp = t > 21 + (x + 1) * 0.42;
    a.pose = watchRamp ? 'watch' : a.id === 'cole' && t > 5.7 && t < 8.8 ? 'radio' :
      checking ? 'load' : t < 11.5 ? poses[a.id] || 'load' : 'watch';
    const look = a.id === 'cole' && t > 6 && t < 10 ? 1.95 : -Math.sign(x) * 1.18;
    const glance = Math.sin(phase * 1.41) * (0.07 + 0.12 * alarm);
    a.yaw = (look + glance) * (1 - clamp((t - 20.5 - x * 0.4) / 1.8));
    a.brace = Math.sin(phase * 1.46) * (0.022 + 0.018 * alarm) - boat.roll * 0.48;
  }
  const lag = a.id === 'owen' ? 0.38 : a.id === 'mason' ? 0.19 : 0;
  const shock = s.filmTime - 54 - lag, port = s.filmTime - 49.2 - (x + 1) * 0.16;
  const brace = clamp(shock * 7) * clamp((2.4 + x * 0.6 - shock) * 2);
  const flinch = clamp(port * 10) * clamp((1.23 - port) * 1.8);
  a.duck = Math.max(brace * (a.id === 'cole' ? 0.52 : 0.95), flinch * 0.59);
  if (a.duck > 0.4 && ted) a.pose = 'flinch';
  a.x = boat.x + x;
  a.z = boat.z + z;
  a.y = boat.y + 0.38 + Math.sin(boat.roll) * x - Math.sin(boat.pitch) * z;
}
