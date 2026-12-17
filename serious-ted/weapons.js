'use strict';
(() => {
  const { weapons, clamp, dist } = ST;
  const direction = (yaw, pitch) => ({
    x: Math.sin(yaw) * Math.cos(pitch),
    y: Math.sin(pitch),
    z: -Math.cos(yaw) * Math.cos(pitch),
  });
  function aim(g, cone) {
    const p = g.p,
      v = direction(p.yaw, p.pitch);
    let best = null,
      limit = cone;
    for (const e of g.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - p.x,
        dy = e.y - p.y,
        dz = e.z - p.z,
        d = Math.hypot(dx, dy, dz) || 1;
      const err = Math.sqrt(Math.max(0, 2 - (2 * (v.x * dx + v.y * dy + v.z * dz)) / d));
      const score = Math.max(0, err - (e.r * 0.72) / d) + d * 0.0003;
      if (score < limit && g.map.trace(p, { x: dx, y: dy, z: dz }, 1) === 1) {
        limit = score;
        best = e;
      }
    }
    return best;
  }
  function hit(g, e, dmg, weak = false, freeze = false) {
    if (e.hp <= 0) return;
    if (freeze) e.ice = e.t.boss ? 0.48 : 2.2;
    e.hp -= dmg * (weak ? 2.7 : 1);
    e.flash = 0.105;
    g.p.hit = 0.13;
    g.hits++;
    g.emit('impact', e, weak ? 0xff2266 : freeze ? 0x77ffff : 0xffd462);
    if (e.hp > 0) return;
    g.kills++;
    g.combo = g.streak > 0 ? g.combo + 1 : 1;
    g.streak = 3;
    g.best = Math.max(g.best, g.combo);
    g.score += (e.t.boss ? 5000 : Math.ceil(e.t.hp * 0.9)) * Math.min(8, g.combo);
    g.emit('kill', e);
    // Reuse at most twelve battlefield drops. Leave the hand-placed items intact.
    if (g.mode !== 'lab' && g.kills % 9 === 0 && g.map.legal(e.x, e.z, 0.45, g.cleared)) {
      const items = g.map.items,
        slot = (g.kills / 9) % 12;
      const item = items.find((a) => a.slot === slot) || { slot, key: items.length };
      if (item.key === items.length) items.push(item);
      Object.assign(item, { x: e.x, z: e.z, taken: false, k: [10, 0, 2][slot % 3], g: -1 });
    }
    if (e.t.boss) g.say('victory', true);
    else if (g.combo % 10 === 0) g.say('combo');
    else if (e.id === 0 || e.id === 2 || e.id === 9) g.say(e.id ? 'burger' : 'green');
    else if (g.kills % 6 === 0) g.say('kill');
  }
  function beam(g, v, w, damage) {
    const p = g.p,
      id = w.id,
      wall = g.map.trace(p, v, v.y < 0 ? Math.min(145, -p.y / v.y) : 145);
    const targets = [];
    for (const e of g.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - p.x,
        dz = e.z - p.z,
        d = dx * v.x + dz * v.z,
        t = d / Math.max(0.001, 1 - v.y * v.y),
        height = p.y + v.y * t;
      const horizontal = Math.abs(dx * v.z - dz * v.x) / Math.sqrt(Math.max(0.001, 1 - v.y * v.y));
      const radius = e.r + 0.07,
        half = e.t.fly ? radius : Math.max(radius, e.t.y * 0.94);
      if (t < 0 || t - radius > wall || horizontal > radius || Math.abs(height - e.y) > half + 0.12) continue;
      const weak = e.t.boss && Math.abs(height - e.t.weak) < 1.55 && horizontal < e.r * 0.57;
      targets.push({ e, t, weak });
    }
    targets.sort((a, b) => a.t - b.t);
    const count = id === 9 ? 99 : id === 5 ? 2 : 1;
    let stop = wall;
    for (const { e, t, weak } of targets.slice(0, count)) {
      stop = t;
      hit(g, e, damage * (w.pellets > 1 ? clamp(1 - t / 65, 0.32, 1) : 1), weak);
      if (id === 11) {
        const seen = new Set([e]);
        let prev = e;
        for (let i = 1; i <= 5; i++) {
          let near = null,
            range = w.blast;
          for (const x of g.enemies) {
            const d = dist(prev, x);
            if (
              x.hp > 0 &&
              !seen.has(x) &&
              d < range &&
              g.map.trace(prev, { x: x.x - prev.x, y: x.y - prev.y, z: x.z - prev.z }, 1) === 1
            ) {
              near = x;
              range = d;
            }
          }
          if (!near) break;
          g.emit('line', prev, near, w.color, 0.11);
          hit(g, near, damage * Math.pow(0.87, i));
          seen.add(near);
          prev = near;
        }
      }
    }
    if (id === 9) stop = wall;
    const side = id === 1 && g.shots % 2 ? -0.29 : 0.29;
    g.emit(
      'line',
      { x: p.x + Math.cos(p.yaw) * side, y: p.y - 0.25, z: p.z + Math.sin(p.yaw) * side },
      { x: p.x + v.x * stop, y: p.y + v.y * stop, z: p.z + v.z * stop },
      id >= 9 ? w.color : 0xffde8c,
      id >= 9 ? 0.055 : 0.016,
    );
  }
  function fire(g, alt = false, assist = false) {
    const p = g.p,
      w = weapons[p.weapon],
      id = w.id,
      free = p.power[4] || g.mode === 'lab' || g.demo;
    if (p.cool > 0) return;
    const cost = alt ? 2 : 1;
    if (w.pool >= 0 && !free) {
      if (p.ammo[w.pool] < cost) {
        g.say('empty', true);
        ST.equip(g, 1);
        return;
      }
      p.ammo[w.pool] -= cost;
    }
    g.shots++;
    p.cool = w.delay * (alt ? 1.55 : 1) * (p.power[9] ? 0.54 : 1);
    p.flash = 0.066;
    p.kick = w.kick;
    const damage = w.damage * (alt ? 1.86 : 1) * (p.power[5] ? 4 : 1) * (p.power[9] ? 2 : 1);
    g.emit('fire', id);
    const lock = assist || id === 11 ? aim(g, id === 11 ? 0.2 : 0.15) : null;
    const yaw = lock ? Math.atan2(lock.x - p.x, p.z - lock.z) : p.yaw;
    const pitch = lock ? Math.atan2(lock.y - p.y, dist(p, lock)) : p.pitch;
    if (id === 0) {
      for (const e of g.enemies)
        if (
          dist(p, e) < w.blast + e.r &&
          Math.abs(p.y - e.y) < e.r + 2 &&
          (alt || (e.x - p.x) * Math.sin(yaw) - (e.z - p.z) * Math.cos(yaw) > 0)
        )
          hit(g, e, damage);
      for (const b of g.bullets)
        if (b.enemy && dist(p, b) < 6) {
          b.enemy = false;
          b.vx *= -2;
          b.vz *= -2;
          b.vy *= -2;
          b.damage = 160;
        }
      return;
    }
    const angle = g.rand() * 6.283;
    for (let i = 0; i < w.pellets; i++) {
      const a = angle + i * 2.399963,
        r = w.spread * Math.sqrt(w.pellets > 1 ? i / w.pellets : g.rand()) * (alt ? 0.38 : 1);
      const v = direction(yaw + r * Math.cos(a), pitch + r * Math.sin(a));
      if (!w.speed) beam(g, v, w, damage);
      else
        ST.launch(
          g,
          p,
          { x: v.x * w.speed, y: v.y * w.speed + (id === 8 ? 7 : 0), z: v.z * w.speed },
          id,
          damage,
          false,
          w.blast * (alt ? 1.35 : 1),
        );
    }
  }
  Object.assign(ST, { direction, hit, fire, aim });
})();
