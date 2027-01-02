// Camera movement is optical. A stable sight line drives both targeting and the projected reticle.
const { min, max, exp, sin, cos, hypot } = Math;
const returns = [0.19, 0.13, 0.081, 0.245, 0.33, 0.115, 0.112, 0.39, 0.31, 0.12, 0.24, 0.14];
export function cameraMotion() {
  let shot = 0,
    age = 1,
    span = 0.2,
    sway = 0,
    shock = 0,
    phase = 0,
    direction = 0;
  const output = { pitch: 0, yaw: 0, roll: 0 };
  function reset() {
    shot = shock = sway = phase = direction = 0;
    age = 1;
  }
  function event(e, listener) {
    const own = e.unit?.kind === 'ted';
    if (own && e.type === 'shot') {
      // A spinning barrel produces sustained pressure, a bolt returns between shots.
      const i = e.weapon,
        recoil = e.recoil ?? 0.02;
      const residual = shot * max(0, 1 - age / span);
      shot = min(
        0.08,
        recoil * (i === 6 ? 0.52 : i === 5 ? 0.38 : i === 0 ? 1.55 : 1.13) * (1 + 0.28 * (e.charge || 0)) +
          residual * 0.43
      );
      span = returns[i] || 0.21;
      age = 0;
      sway = shot * ((e.shotSerial || 0) % 2 === 0 ? -0.16 : 0.19);
      return;
    }
    let amp = 0;
    if (e.type === 'explode' || e.type === 'special') {
      const dist = listener ? hypot((e.x ?? listener.x) - listener.x, (e.z ?? listener.z) - listener.z) : 0;
      const r = e.radius ?? 5;
      amp = (r < 1.15 ? 0.003 : min(0.056, 0.014 + r * 0.0046)) / (1 + (dist / max(3, r * 1.6)) ** 2);
    }
    if (own && e.type === 'contact')
      amp = [0.013, 0.046, 0.037, 0.009, 0.029, 0.018][e.weapon - 12] * (0.7 + 0.3 * (e.force || 1));
    if (own && (e.type === 'hit' || e.type === 'death')) amp = min(0.033, 0.01 + (e.damage || 22) * 0.00067);
    if (amp > 0) {
      if (amp > shock * 0.67) {
        phase = 0;
        direction = e.side || 0.37;
      }
      shock = min(0.058, max(amp, shock) + min(amp, shock) * 0.16);
    }
  }
  function update(dt, strength = 1) {
    const u = min(1, age / span),
      a = (1 - u) ** 2;
    const lift = (0.76 + 0.24 * sin(u * 12)) * a;
    const tremor = shock * strength;
    output.pitch = shot * strength * lift + tremor * cos(phase * 67) * 0.69;
    output.yaw = sway * a * strength + tremor * sin(phase * 49) * 0.37;
    output.roll = direction * tremor * cos(phase * 47) * 0.74 + sway * a * strength * 0.6;
    age += dt;
    phase += dt;
    shock *= exp(-dt * 11);
    return output;
  }
  return { reset, event, update };
}

// Probe both the centreline and the actual raised barrel. Include the corner between the shoulder and grip.
export function clearance(space, p, hand = 1) {
  const s = sin(p.yaw),
    c = cos(p.yaw),
    height = p.y + p.height * 0.68;
  const from = { x: p.x, y: height, z: p.z },
    offset = { x: c * hand, y: 0, z: -s * hand };
  const pitch = p.pitch || 0,
    dir = { x: -s * cos(pitch), y: sin(pitch), z: -c * cos(pitch) };
  const reach = 2.1;
  const side = space.wall(from, offset, 0.69, 0.105);
  const middle = space.wall(from, dir, reach, 0.1);
  // Cover the space between the torso and barrel, including narrow doorposts
  // that both outer probes can pass during a shoulder switch.
  from.x += offset.x * side * 0.5;
  from.z += offset.z * side * 0.5;
  const grip = space.wall(from, dir, reach, 0.18);
  from.x += offset.x * side * 0.5;
  from.z += offset.z * side * 0.5;
  const barrel = space.wall(from, dir, reach, 0.13);
  return min(middle, grip, barrel, side < 0.69 ? 0.52 : reach);
}
