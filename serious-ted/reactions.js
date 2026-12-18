'use strict';
(() => {
  const clamp = ST.clamp;
  function ramp(x, a, b) {
    const u = clamp((x - a) / (b - a), 0, 1);
    return u * u * (3 - 2 * u);
  }
  // Capture the visible pose before the simulation hands the actor back to the pool.
  // The 32 slots fit alongside 300 live instances in each geometry batch.
  function collapse(g, slots, e) {
    const priority = e.t.boss ? 2000 : Math.max(0, 180 - ST.dist(g.p, e)) + (e.t.fly ? 12 : 0);
    let slot = null,
      lowest = Infinity;
    for (const v of slots) {
      if (v.until <= g.world) {
        slot = v;
        break;
      }
      const score = v.priority * Math.min(1, (v.until - g.world) * 2);
      if (score < lowest) {
        lowest = score;
        slot = v;
      }
    }
    if (slot.until > g.world && priority < lowest) return;
    const flying = e.t.fly && !e.t.boss,
      heavy = e.r > 1 || e.id === 2 || e.id === 22;
    const shatter = e.ice > 0 && !e.t.boss;
    const span = flying
      ? clamp(Math.sqrt((2 * Math.max(0.1, e.y - g.map.height(e.x, e.z))) / 19), 0.5, 1.85)
      : e.t.boss
        ? 2.05
        : shatter
          ? 0.36
          : heavy
            ? 0.91
            : 0.68;
    const duration = span + (e.t.boss ? 1.17 : shatter ? 0.18 : 0.7);
    const force = e.t.boss ? 0.36 : e.blown ? 3.6 : shatter ? 0.16 : 0.48 + e.impulse * 0.53;
    const drift = flying ? span * 4.55 : heavy ? 0.32 : 0.69;
    const dx = e.impactX * force + clamp(e.dx, -1, 1) * drift,
      dz = e.impactZ * force + clamp(e.dz, -1, 1) * drift;
    const ground = g.map.height(e.x, e.z);
    let ex = e.x,
      ez = e.z,
      ey = ground,
      flight = span;
    // Sample the ballistic arc once. Roofs and the top of solid cover catch a wreck.
    for (let i = 1; i <= 16; i++) {
      const s = i / 16,
        x = e.x + dx * s,
        z = e.z + dz * s;
      let y = g.map.height(x, z);
      if (!g.map.legal(x, z, 0.15, g.cleared, true)) break;
      const h = flying ? e.y - (e.y - ground) * s * s : e.y;
      const solid = g.map.solid(x, h, z);
      if (solid) {
        const roof = g.map.datum(solid.z) + solid.h;
        if (flying && roof <= e.y && roof - h < 2.4) {
          ey = roof;
          flight = span * s;
          ex = x;
          ez = z;
        }
        break;
      }
      ex = x;
      ez = z;
      ey = y;
      if (flying && h <= y + e.r * 0.38) {
        flight = span * s;
        break;
      }
    }
    Object.assign(slot, e, {
      nodes: e.nodes?.slice(),
      priority,
      heavy,
      shatter,
      flying,
      ex,
      ey,
      ez,
      ox: e.x,
      oy: e.y,
      oz: e.z,
      span: flight,
      duration,
      born: g.world,
      until: g.world + duration,
      landed: false,
      nextSmoke: g.world,
      spin: e.sideHit || e.side,
      flash: 0,
      wind: 0,
      flinch: 0,
      dash: 0,
      stomp: 0,
    });
    return slot;
  }
  function advanceFall(g, e) {
    const age = g.world - e.born,
      t = clamp(age / e.span, 0, 1);
    const drop = e.flying ? t * t : ramp(t, e.heavy ? 0.2 : 0.06, 0.94);
    const slide = e.flying ? t : 1 - (1 - t) ** 2;
    const rest = (e.flying ? 0.38 : e.heavy ? 0.48 : 0.31) * e.r;
    const sink = ramp(age, e.duration - 0.42, e.duration);
    e.x = e.ox + (e.ex - e.ox) * slide;
    e.z = e.oz + (e.ez - e.oz) * slide;
    e.y = e.oy + (e.ey + rest - e.oy) * drop - sink * e.r * 1.77;
    if (e.blown && !e.flying) e.y += Math.sin(t * Math.PI) * Math.min(1.55, e.r * 1.15);
    if (e.t.boss) e.y += Math.sin(t * 31) * 0.13 * (1 - t);
    if (t >= 1 && !e.landed) {
      e.landed = true;
      g.emit('body', e);
      if (e.flying || e.t.boss) g.emit('wreck', e);
    }
    if (e.flying && t < 1 && !e.shatter && g.world >= e.nextSmoke) {
      e.nextSmoke = g.world + 0.048;
      g.emit('trail', e);
    }
    return t;
  }
  function fallPose(e, t) {
    const s = e.spin,
      fold = ramp(t, 0.1, 0.8);
    if (e.flying) return [-0.92 * fold, e.yaw + 0.65 * s * t, s * (2.8 * t + 0.71 * t * t)];
    switch (e.id) {
      case 18:
        return [0.97 * t * t, e.yaw, 0.24 * s * Math.sin(t * 5)]; // rock crown pitches forward
      case 19:
        return [-0.34 * fold, e.yaw, s * 0.82 * ramp(t, 0.4, 1)]; // one track locks
      case 20:
        return [0.43 * fold, e.yaw + s * fold * 2.1, -0.38 * fold];
      case 21:
        return [0.18 * fold, e.yaw, -0.14 * Math.sin(t * 9) * fold];
      case 25:
        return [-1.19 * ramp(t, 0.39, 1), e.yaw, 0.19 * s * fold];
      case 26:
        return [0.41 * ramp(t, 0.14, 0.46) + 0.86 * ramp(t, 0.55, 1), e.yaw + s * 0.4 * fold, 0.27 * s * t];
      case 27:
        return [0.41 * fold, e.yaw + 0.53 * fold, s * 0.32 * fold];
    }
    const fwd = e.impactX * Math.sin(e.yaw) + e.impactZ * Math.cos(e.yaw);
    if (e.t.family === 'Maschine') return [-0.27 * fold, e.yaw + 0.26 * t, s * 1.23 * fold];
    if (e.heavy) return [1.13 * ramp(t, 0, 0.83), e.yaw + 0.22 * fold, s * 0.32 * fold];
    return [
      (fwd > 0 ? 1 : -1) * (1.4 * fold - 0.22 * Math.sin(2 * Math.PI * t)),
      e.yaw + s * 0.28 * fold,
      s * 0.42 * fold,
    ];
  }
  Object.assign(ST, { collapse, advanceFall, fallPose });
})();
