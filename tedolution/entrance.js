// Film time alone drives the entrance. A skipped cut never relocates a combatant.
const { PI, sin, cos, min, max } = Math;
const ramp = (x, a, b) => min(1, max(0, (x - a) / (b - a)));
const ease = (x, a, b) => {
  const t = ramp(x, a, b);
  return t * t * (3 - 2 * t);
};
export function entrancePose(b, f) {
  let { x, y, z, yaw } = b;
  if (b.kind === 25) {
    // The arms brace against the eastern parapet, then the body vaults over the deck.
    const leap = ramp(f, 0.49, 0.805);
    x += 18.65 - 2.95 * ease(f, 0.08, 0.5) - 15.7 * ease(f, 0.49, 0.805);
    y += min(0, -5.34 + 10.46 * f) + 5.6 * leap * (1 - leap);
    yaw = PI * 0.5 + (yaw - PI * 0.5) * ease(f, 0.42, 0.817);
  }
  if (b.kind === 26) yaw -= 0.56 * (1 - ease(f, 0.08, 0.65));
  return { x, y, z, yaw };
}
export const entranceSounds = {
  24: [
    [0.044, 'drive'],
    [0.19, 'crush'],
    [0.301, 'mill'],
    [0.465, 'mill'],
    [0.73, 'drive'],
    [0.87, 'brace'],
  ],
  25: [
    [0.035, 'hook'],
    [0.135, 'hook'],
    [0.26, 'strain'],
    [0.494, 'cry'],
    [0.805, 'land'],
    [0.877, 'hook'],
  ],
  26: [
    [0.035, 'veil'],
    [0.246, 'lock'],
    [0.36, 'lock'],
    [0.45, 'lock'],
    [0.62, 'arm'],
    [0.805, 'core'],
  ],
};
export function composeBoss(cam, b, f) {
  const p = entrancePose(b, f);
  const lens = (height, width, range) =>
    (Math.atan((max(height, width / cam.aspect) * 0.5) / range) * 360) / PI;
  const look = (x, y, z, dx, dy, dz, fov) => {
    cam.position.set(b.x + x, b.y + y, b.z + z);
    cam.lookAt(b.x + dx, b.y + dy, b.z + dz);
    cam.fov = fov;
  };
  if (b.kind === 24 && f < 0.263) {
    const k = ease(f, 0, 0.27);
    return look(-4.1 + k, 0.48 + 0.29 * k, 4.75 - 0.55 * k, -1.76, 0.94 - 0.24 * k, 0.54, 38);
  }
  if (b.kind === 24 && f < 0.6) {
    const k = ease(f, 0.34, 0.63);
    return look(
      5.9 - 1.85 * k,
      1.28 + 1.32 * k,
      6.5 + 0.68 * k,
      2.45 - 2.21 * k,
      0.87 + 2.44 * k,
      1.82 - 1.34 * k,
      40 + 2 * k
    );
  }
  if (b.kind === 25 && f < 0.512) {
    const k = ease(f, 0, 0.54);
    return look(10.1 - 3.58 * k, 1.47 + 0.48 * k, 3.83 + 2.44 * k, 15.9, 1.03 + 1.26 * k, 0, 51 - 6 * k);
  }
  if (b.kind === 26 && f < 0.555) {
    const k = ease(f, 0, 0.56);
    return look(-4.93 + 4.4 * k, 2.6 - 1.64 * k, 4.12 + 2.97 * k, -0.14, 3.44 - 0.3 * k, 0.32, 36 - 6 * k);
  }
  const v = b.kind === 25,
    k = ease(f, v ? 0.51 : 0.55, 1);
  const a = v
    ? -0.795 * (1 - ease(f, 0.52, 0.934)) + 0.14
    : b.kind === 24
      ? 0.51 - 0.79 * k
      : -0.39 + 0.68 * k;
  const d = v ? 14 - 1.26 * k : 11.88 - 0.94 * k;
  const x = p.x - b.x,
    h = p.y - b.y;
  look(
    x + sin(a) * d,
    1.21 + 0.77 * (1 - k),
    cos(a) * d,
    x,
    h + b.height * (v ? 0.475 : 0.5),
    0,
    lens(b.height * (v ? 1.48 : 1.45), v ? 12 : 8.3, d)
  );
}
