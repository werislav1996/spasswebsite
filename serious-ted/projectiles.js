'use strict';
(() => {
  const { dist, hurt, hit, weapons } = ST;
  function launch(g, p, v, id, damage, enemy, blast = 0) {
    if (g.bullets.length >= 400) return;
    const b = g.pool.pop() || {};
    Object.assign(b, {
      x: p.x,
      y: !enemy && id === 13 ? g.map.height(p.x, p.z) + 0.85 : p.y,
      z: p.z,
      vx: v.x,
      vy: !enemy && id === 13 ? 0 : v.y,
      vz: v.z,
      id,
      damage,
      enemy,
      blast,
      color: enemy ? 0xff5930 : id === 9 ? [0x2df3ff, 0xff2751, 0xc272ff, 0x99ff5c][g.shots % 4] : weapons[id].color,
      radius: id === 13 && !enemy ? 0.87 : 0.24,
      bounces: 0,
      seek: 0,
      lock: null,
      track: 0,
      life: !enemy && id === 8 ? 1.8 : 5,
      seen: null,
    });
    if (!enemy && [9, 13, 21].includes(id)) b.seen = new Set();
    g.bullets.push(b);
    return b;
  }
  function explode(g, b, r, damage, enemy = false, direct = null) {
    if (b.y == null) b.y = g.map.height(b.x, b.z);
    g.emit('boom', b, r);
    if (enemy) {
      if (dist(g.p, b) < r && g.p.y - g.map.height(g.p.x, g.p.z) < 3.25) hurt(g, damage, b);
      return;
    }
    if (g.task?.kind === 'generator' && dist(b, g.task) < r + 1.7) ST.damageCore(g, damage);
    for (const e of g.enemies) {
      const d = Math.max(0, Math.hypot(e.x - b.x, e.z - b.z, e.y - b.y) - e.r);
      if (e === direct || d < r)
        hit(
          g,
          e,
          damage * (e === direct ? 1 : 1 - (0.64 * d) / r),
          e === direct && e.t.boss && Math.abs(b.y - (e.t.weak + e.y - e.t.y)) < 1.7,
          b.id === 12,
          b.id,
          e === direct ? ST.socket(e, b.x, b.y, b.z) : -1,
          {
            x: e === direct ? b.x : e.x,
            y: e === direct ? b.y : e.y,
            z: e === direct ? b.z : e.z,
            originX: b.x,
            originZ: b.z,
            blast: true,
            vx: b.vx,
            vz: b.vz,
          },
        );
    }
  }
  function guide(g, b, dt) {
    if ((b.track -= dt) <= 0 || b.lock?.hp <= 0 || b.lock?.serial !== b.serial) {
      b.track = 0.18;
      const choices = [];
      for (const e of g.enemies) {
        if (e.hp <= 0 || dist(e, b) > 60 || (e.x - b.x) * b.vx + (e.z - b.z) * b.vz < 0) continue;
        if (g.map.trace(b, { x: e.x - b.x, y: e.y - b.y, z: e.z - b.z }, 1) === 1) choices.push(e);
        if (choices.length === 6) break;
      }
      b.lock = choices[b.seek % choices.length];
      b.serial = b.lock?.serial;
    }
    if (!b.lock) return;
    const d = Math.hypot(b.lock.x - b.x, b.lock.y - b.y, b.lock.z - b.z) || 1;
    for (const axis of ['x', 'y', 'z'])
      b['v' + axis] += (((b.lock[axis] - b[axis]) * 32) / d - b['v' + axis]) * Math.min(1, dt * 12);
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
      if (!b.enemy && b.id === 23) guide(g, b, t);
      const arc = !b.enemy && (b.id === 8 || b.id === 24);
      const steps = Math.ceil((t * Math.hypot(b.vx, b.vy, b.vz)) / 0.65) || 1,
        h = t / steps;
      let dead = false,
        target;
      for (let n = 0; n < steps && !dead; n++) {
        if (arc) b.vy -= 21 * h;
        b.x += b.vx * h;
        b.y += b.vy * h;
        b.z += b.vz * h;
        b.life -= h;
        const floor = g.map.height(b.x, b.z);
        if (!b.enemy && b.id === 13) b.y = floor + 0.85;
        if (b.y < floor + 0.23 && arc) {
          if (b.id === 24 && ++b.bounces === 2) {
            dead = true;
            break;
          }
          b.y = floor + 0.23;
          b.vy *= -0.66;
          b.vx *= 0.79;
          b.vz *= 0.79;
        }
        dead = b.life <= 0 || b.y <= floor + 0.08 || !!g.map.solid(b.x, b.y, b.z);
        if (dead) break;
        if (!b.enemy && g.task?.kind === 'generator' && dist(g.task, b) < 1.8 && Math.abs(b.y - g.task.y) < 2.4) {
          if (!b.blast) ST.damageCore(g, b.damage);
          dead = true;
          break;
        }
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
              Math.abs(e.z - b.z) > e.r + 1.5 ||
              dist(e, b) > e.r + Math.max(0.34, b.radius)
            )
              continue;
            if (b.seen) {
              if (!b.seen.has(e.serial)) {
                hit(
                  g,
                  e,
                  b.damage,
                  e.t.boss && Math.abs(b.y - (e.t.weak + e.y - e.t.y)) < 1.55,
                  false,
                  b.id,
                  ST.socket(e, b.x, b.y, b.z),
                  b,
                );
                b.seen.add(e.serial);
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
        else if (target) hit(g, target, b.damage, false, false, b.id, ST.socket(target, b.x, b.y, b.z), b);
        else if (b.life > 0) g.emit('surface', b, g.id);
        g.bullets.splice(i, 1);
        g.pool.push(b);
      }
    }
  }
  Object.assign(ST, { launch, explode, missiles });
})();
