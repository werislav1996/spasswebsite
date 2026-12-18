const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
export function directActors(sim, voice, cut, dt) {
  const visible = sim.squad.filter((a) => !a.dead);
  const speaking = visible.find((a) => a.kind === voice.actor);
  for (const a of sim.squad) {
    a.speech = a === speaking ? voice.level : 0;
    let look = 0;
    const target = a === speaking ? (a === sim.player ? visible[1] : sim.player) : speaking;
    if (target && !a.dead && !a.aim && !a.melee && !a.attack) {
      const right = (target.x - a.x) * Math.cos(a.yaw) - (target.z - a.z) * Math.sin(a.yaw);
      look = clamp(-right * 0.64, -1, 1) * (cut ? 0.98 : 0.42);
    }
    a.gaze = (a.gaze || 0) + (look - (a.gaze || 0)) * (1 - Math.exp(-dt * 7));
  }
  if (cut?.kind === 'victory') {
    const u = cut.t / cut.length;
    for (const [i, a] of visible.entries()) {
      a.victory = ease(u * 3 - i * 0.13);
      a.pitch = 0.12 + 0.31 * ease(u * 2.5) - 0.07 * ease(u * 4 - 2);
      a.yaw = a.x * 0.035 + Math.sin(i * 2 + u * 9) * 0.042;
    }
  }
}
export function cinematic(cam, cut, sim, mission, t, bar) {
  const { kind, t: clock, length } = cut,
    f = clock / length,
    u = ease(f),
    p = sim.player,
    y = p.y;
  const shot = (x, h, z, tx, ty, tz, lens) => {
    cam.fov = lens;
    cam.position.set(x, h, z);
    cam.lookAt(tx, ty, tz);
  };
  const close = (actor, side, duration) => {
    const a = sim.squad[actor],
      q = ease(duration);
    shot(
      a.x + side * (0.75 - 0.55 * q),
      a.y + 1.78 + 0.24 * q,
      a.z - 2.3 + 0.56 * q,
      a.x,
      a.y + a.height * 0.82,
      a.z,
      40 + 4 * q
    );
  };
  if (kind === 'death') {
    const a = p.ragdollPosition || p;
    shot(a.x + 2.7 + u, y + 2 + u, a.z + 3.6, a.x, y + 0.63, a.z, 53);
  } else if (kind === 'boss' && mission.boss) {
    const b = mission.boss;
    // An establishing angle, followed by an orbit on the exposed side.
    const side = b.kind === 25 ? -1 : 1;
    if (f < 0.37) {
      const k = ease(f / 0.37);
      shot(
        b.x + side * (5.7 - k * 2),
        b.y + 0.8 + 0.67 * k,
        b.z + 10 - k * 2,
        b.x,
        b.y + b.height * (0.39 + k * 0.1),
        b.z,
        50 - 8 * k
      );
    } else {
      const k = ease((f - 0.37) / 0.63),
        angle = (0.5 - k) * side,
        range = b.height * (b.kind === 25 ? 2.98 : 2.15);
      shot(
        b.x + Math.sin(angle) * range,
        b.y + b.height * (0.27 + 0.3 * k),
        b.z + Math.cos(angle) * range,
        b.x,
        b.y + b.height * 0.61,
        b.z,
        35 + 8 * k
      );
    }
  } else if (kind === 'landing') {
    mission.progress.landing = f;
    if (f < 0.23) {
      const k = ease(f / 0.23);
      shot(-13 + 10 * k, 22 - k * 9, 4, 1, 32 - k * 14, -80, 67 - k * 6);
    } else if (f < 0.39) {
      const k = ease((f - 0.23) / 0.16);
      shot(-0.9 - k * 1.35, 1.45 + Math.sin(t * 17) * 0.021, -2.8, -2.3, 1.67, 0.84, 48);
    } else if (f < 0.545) close(1, 1, (f - 0.39) / 0.155);
    else if (f < 0.76) close(0, -1, (f - 0.545) / 0.215);
    else if (f < 0.86) close(2, -1, (f - 0.76) / 0.1);
    else {
      const k = ease((f - 0.86) / 0.14);
      shot(0.32 + 0.7 * k, 2.72 - k * 0.63, 4.7 - k * 0.33, 0, 1.2, -8, 60 + 5 * k);
    }
    bar.style.background = 'rgba(0,0,0,' + Math.max(0, 1 - clock * 1.7) + ')';
  } else if (kind === 'bridge') {
    mission.progress.collapse = f;
    shot(-6 + u * 6, 5.7 - u * 3, -57 - u * 3, 22, -1 - u * 4, -64, 65);
  } else if (kind === 'travel') {
    mission.progress.travel = f;
    shot(p.x + 1.6 - u * 0.63, y + 1.84, p.z + 3.48 - u * 0.96, p.x, y + 1.52, p.z - 1.6, 59);
    bar.style.background = 'rgba(0,0,0,' + ease(f * 1.5 - 0.5) + ')';
  } else if (kind === 'establish') {
    // Different opening moves retain the axis of march.
    const [offset, height, distance, look] = [
      [0, 7, 1, 5],
      [-4, 6, 2, 12],
      [5, 5, 1, 7],
      [-5, 8, 3, 6],
      [2.7, 4.3, -2, 2],
      [3, 7, 3, 7],
      [-4, 6, 3, 10],
    ][mission.chapter];
    shot(
      offset + (1.02 - offset) * u,
      height + (2.1 - height) * u,
      distance + (4.3 - distance) * u,
      0.9 * u,
      look + (1.2 - look) * u,
      -40 + 32 * u,
      69 - 4 * u
    );
    bar.style.background = 'rgba(0,0,0,' + Math.max(0, 1 - f * 5) + ')';
  } else if (kind === 'victory') {
    mission.progress.finale = f;
    if (f < 0.19) close(0, 1, f / 0.19);
    else if (f < 0.48) {
      const k = ease((f - 0.19) / 0.29);
      shot(-7 + 9 * k, 2.8 + 5 * k, -82, 2, 10 + 9 * k, -104, 69);
    } else if (f < 0.62) {
      const k = ease((f - 0.48) / 0.14);
      shot(-4.4 - k * 0.68, 2.05, -96, -2, 1.97, -92, 55);
    } else {
      const k = ease((f - 0.62) / 0.38);
      shot(-2.1 + 3.9 * k, 1.59 + 6.5 * k, p.z + 6.8 + 17 * k, -0.59, 2.55 + 11 * k, p.z - 7, 61);
    }
  }
}
