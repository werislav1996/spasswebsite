'use strict';
(() => {
  const { dist, hurt, hit, weapons } = ST;
  function launch(g, p, v, id, damage, enemy, blast = 0) {
    if (g.bullets.length >= 400) return;
    const b = g.pool.pop() || {};
    Object.assign(b, {
      x: p.x,
      y: !enemy && id === 13 ? 0.85 : p.y,
      z: p.z,
      vx: v.x,
      vy: !enemy && id === 13 ? 0 : v.y,
      vz: v.z,
      id,
      damage,
      enemy,
      blast,
      color: enemy ? 0xff5930 : weapons[id].color,
      life: !enemy && id === 8 ? 1.8 : 5,
      seen: null,
    });
    if (!enemy && id === 13) b.seen = new Set();
    g.bullets.push(b);
  }
  function explode(g, b, r, damage, enemy = false, direct = null) {
    g.emit('boom', b, r);
    if (enemy) {
      if (dist(g.p, b) < r && g.p.y < 3.25) hurt(g, damage, b);
      return;
    }
    for (const e of g.enemies) {
      const d = Math.max(0, Math.hypot(e.x - b.x, e.z - b.z, e.y - b.y) - e.r);
      if (e === direct || d < r)
        hit(
          g,
          e,
          damage * (e === direct ? 1 : 1 - (0.64 * d) / r),
          e === direct && e.t.boss && Math.abs(b.y - e.t.weak) < 1.7,
          b.id === 12,
        );
    }
  }
  function missiles(g, dt, world) {
    const p = g.p;
    for (let i = g.marks.length - 1; i >= 0; i--) {
      const b = g.marks[i];
      b.t -= b.friendly ? dt : world;
      if (b.t <= 0) {
        explode(g, b, b.r, b.friendly ? 380 : 28, !b.friendly);
        g.marks.splice(i, 1);
      }
    }
    for (let i = g.bullets.length - 1; i >= 0; i--) {
      const b = g.bullets[i],
        t = b.enemy ? world : dt;
      const steps = Math.ceil((t * Math.hypot(b.vx, b.vy, b.vz)) / 0.65) || 1,
        h = t / steps;
      let dead = false,
        target;
      for (let n = 0; n < steps && !dead; n++) {
        if (!b.enemy && b.id === 8) b.vy -= 21 * h;
        b.x += b.vx * h;
        b.y += b.vy * h;
        b.z += b.vz * h;
        b.life -= h;
        if (b.y < 0.23 && !b.enemy && b.id === 8) {
          b.y = 0.23;
          b.vy *= -0.66;
          b.vx *= 0.79;
          b.vz *= 0.79;
        }
        dead = b.life <= 0 || b.y <= 0.08 || g.map.blocks.some((a) => b.y < a.h && g.map.inside(a, b.x, b.z));
        if (dead) break;
        if (b.enemy) {
          if (dist(p, b) < 0.85 && Math.abs(p.y - 0.54 - b.y) < 1.16) {
            hurt(g, b.damage, b);
            dead = true;
          }
        } else
          for (const e of g.enemies) {
            if (
              e.hp <= 0 ||
              Math.abs(e.y - b.y) > Math.max(e.t.fly ? 0 : e.t.y, e.r) + 0.4 ||
              dist(e, b) > e.r + (b.seen ? 1.15 : 0.34)
            )
              continue;
            if (b.seen) {
              if (!b.seen.has(e)) {
                hit(g, e, b.damage);
                b.seen.add(e);
              }
              continue;
            }
            dead = true;
            target = e;
            break;
          }
      }
      if (dead) {
        if (b.blast) explode(g, b, b.blast, b.damage, b.enemy, target);
        else if (target) hit(g, target, b.damage);
        else g.emit('impact', b, b.color);
        g.bullets.splice(i, 1);
        g.pool.push(b);
      }
    }
  }
  Object.assign(ST, { launch, explode, missiles });
})();
