'use strict';
(() => {
  const { dist, hurt, hit, weapons } = ST;
  const projectileLimit = 400;
  function launch(g, p, v, id, damage, enemy, blast = 0) {
    if (g.bullets.length >= projectileLimit) return;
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
      serial: undefined,
      track: 0,
      life: !enemy && id === 8 ? 1.8 : 5,
      seen: null,
    });
    if (!enemy && [9, 13, 21].includes(id)) b.seen = new Set();
    g.bullets.push(b);
    return b;
  }
  function visible(map, from, x, y, z) {
    return map.trace(from, { x: x - from.x, y: y - from.y, z: z - from.z }, 1) === 1;
  }
  function exposure(map, b, e) {
    const centre = +visible(map, b, e.x, e.y, e.z);
    if (e.r < 1) return centre;
    // Torso and two shoulders each carry one third of the splash. Orient
    // the samples across the incoming wave, independent of the actor's yaw.
    const span = (e.r * 0.8) / (dist(b, e) || 1);
    const dx = (e.z - b.z) * span,
      dz = (b.x - e.x) * span;
    const y = e.y + (e.t.fly ? e.r : e.t.y) * 0.35;
    return (centre + visible(map, b, e.x + dx, y, e.z + dz) + visible(map, b, e.x - dx, y, e.z - dz)) / 3;
  }
  // Rockets, grenades and detonating runners respect cover. The superbomb
  // and telegraphed ground circles keep their own area and jump rules.
  // Phase changes and scripted presses emit effects or apply hurt separately.
  function explode(g, b, r, damage, enemy = false, direct = null, kind = 'blast') {
    if (b.y == null) b.y = g.map.height(b.x, b.z);
    g.emit('boom', b, r);
    const area = kind === 'mark' || kind === 'nova';
    if (enemy) {
      const p = g.p,
        y = p.y - 0.54;
      const reached = area
        ? dist(p, b) < r && p.y - g.map.height(p.x, p.z) < 3.25
        : direct === p || (Math.hypot(p.x - b.x, y - b.y, p.z - b.z) < r && visible(g.map, b, p.x, y, p.z));
      if (reached) hurt(g, damage, b);
      return;
    }
    const core = g.task;
    if (core?.kind === 'generator' && core.hp > 0) {
      const reached = area
        ? dist(b, core) < r + 1.7
        : direct === core ||
          (Math.hypot(core.x - b.x, core.y - b.y, core.z - b.z) < r + 1.7 && visible(g.map, b, core.x, core.y, core.z));
      if (reached) ST.damageCore(g, damage);
    }
    for (const e of g.enemies) {
      if (e.hp <= 0 || b.seen?.has(e.serial)) continue;
      const d = Math.max(0, Math.hypot(e.x - b.x, e.z - b.z, e.y - b.y) - e.r);
      if (e !== direct && d >= r) continue;
      const fraction = area || e === direct ? 1 : exposure(g.map, b, e);
      if (!fraction) continue;
      hit(
        g,
        e,
        damage * fraction * (e === direct ? 1 : 1 - (0.64 * d) / r),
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
  // Intersect the existing cylindrical hit zones over the whole step.
  // Entry and exit in the horizontal disc must overlap the vertical slab.
  function entry(a, v, target, radius, half, y = target.y) {
    const dx = target.x - a.x,
      dz = target.z - a.z,
      dy = y - a.y;
    if (
      Math.abs(dx) > radius + Math.abs(v.x) ||
      Math.abs(dz) > radius + Math.abs(v.z) ||
      Math.abs(dy) > half + Math.abs(v.y)
    )
      return Infinity;
    let start = 0,
      end = 1;
    if (v.y) {
      start = Math.max(start, dy / v.y - Math.abs(half / v.y));
      end = Math.min(end, dy / v.y + Math.abs(half / v.y));
    }
    const A = v.x * v.x + v.z * v.z,
      B = v.x * dx + v.z * dz,
      C = dx * dx + dz * dz - radius * radius;
    if (A) {
      const disc = B * B - A * C;
      if (disc < 0) return Infinity;
      const root = Math.sqrt(disc);
      start = Math.max(start, (B - root) / A);
      end = Math.min(end, (B + root) / A);
    } else if (C > 0) return Infinity;
    return start <= end ? start : Infinity;
  }
  function point(b, v, t) {
    return { x: b.x + v.x * t, y: b.y + v.y * t, z: b.z + v.z * t };
  }
  function contacts(g, b, v, wall) {
    let stop = wall ? wall.t : Infinity,
      target = null;
    if (b.enemy) {
      const t = entry(b, v, g.p, 0.85, 1.16, g.p.y - 0.54);
      // A generous hit zone can extend through a thin partition even if
      // the projectile will only reach the partition on the next step.
      if (t < stop && visible(g.map, point(b, v, t), g.p.x, g.p.y - 0.54, g.p.z)) return { t, target: g.p };
      return null;
    }
    const core = g.task;
    if (core?.kind === 'generator' && core.hp > 0) {
      const t = entry(b, v, core, 1.8, 2.4);
      if (t < stop && visible(g.map, point(b, v, t), core.x, core.y, core.z)) {
        stop = t;
        target = core;
      }
    }
    let through;
    for (const e of g.enemies) {
      if (e.hp <= 0 || b.seen?.has(e.serial)) continue;
      const half = Math.max(e.t.fly ? 0 : e.t.y, e.r) + Math.max(0.4, b.radius);
      const t = entry(b, v, e, e.r + Math.max(0.34, b.radius), half);
      if (t >= stop || !exposure(g.map, point(b, v, t), e)) continue;
      if (b.seen) (through ??= []).push({ e, t });
      else {
        stop = t;
        target = e;
      }
    }
    if (through) {
      through.sort((a, b) => a.t - b.t);
      for (const { e, t } of through) {
        const at = point(b, v, t);
        hit(
          g,
          e,
          b.damage,
          e.t.boss && Math.abs(at.y - (e.t.weak + e.y - e.t.y)) < 1.55,
          false,
          b.id,
          ST.socket(e, at.x, at.y, at.z),
          at,
        );
        b.seen.add(e.serial);
      }
    }
    return target && { t: stop, target };
  }
  function missiles(g, dt, world) {
    for (let i = g.marks.length - 1; i >= 0; i--) {
      const b = g.marks[i];
      b.t -= b.friendly ? dt : world;
      if (b.t <= 0) {
        explode(g, b, b.r, b.friendly ? 380 : 28, !b.friendly, null, 'mark');
        g.marks.splice(i, 1);
      }
    }
    for (let i = g.bullets.length - 1; i >= 0; i--) {
      const b = g.bullets[i],
        t = b.enemy ? world : dt;
      if (!b.enemy && b.id === 23) guide(g, b, t);
      const arc = !b.enemy && (b.id === 8 || b.id === 24),
        roll = !b.enemy && b.id === 13;
      // Straight shots sweep once. Keep short steps for gravity and floor following.
      const steps = arc || roll ? Math.ceil((t * Math.hypot(b.vx, b.vy, b.vz)) / 0.65) || 1 : 1;
      let dead = b.life <= 0,
        target = null;
      for (let n = 0; n < steps && !dead; n++) {
        const h = Math.min(b.life, t / steps);
        if (arc) b.vy -= 21 * h;
        const v = { x: b.vx * h, y: b.vy * h, z: b.vz * h };
        if (roll) v.y = g.map.height(b.x + v.x, b.z + v.z) + 0.85 - b.y;
        const wall = g.map.sweep(b, v, b.radius, roll);
        const body = contacts(g, b, v, wall);
        b.life -= h;
        if (body) {
          Object.assign(b, point(b, v, body.t));
          target = body.target;
          dead = true;
        } else if (wall) {
          if (arc && !wall.block && wall.normal.y > 0 && !(b.id === 24 && ++b.bounces === 2)) {
            // Resume at the sphere centre, just clear of the floor.
            b.x = wall.x + wall.normal.x * b.radius;
            b.y = wall.y + wall.normal.y * b.radius;
            b.z = wall.z + wall.normal.z * b.radius;
            // Retain the old damping on level ground, reflecting about
            // the actual normal when the grenade lands on a slope.
            const n = wall.normal,
              speed = b.vx * n.x + b.vy * n.y + b.vz * n.z;
            b.vx = b.vx * 0.79 - 1.45 * speed * n.x;
            b.vy = b.vy * 0.79 - 1.45 * speed * n.y;
            b.vz = b.vz * 0.79 - 1.45 * speed * n.z;
          } else {
            b.x = wall.x;
            b.y = wall.y;
            b.z = wall.z;
            g.emit('surface', { ...wall, id: b.id, enemy: b.enemy }, g.id);
            dead = true;
          }
        } else {
          b.x += v.x;
          b.y += v.y;
          b.z += v.z;
        }
        if (b.life <= 0) dead = true;
      }
      if (!dead) continue;
      if (b.blast) explode(g, b, b.blast, b.damage, b.enemy, target);
      else if (target === g.p) hurt(g, b.damage, b);
      else if (target && target === g.task) ST.damageCore(g, b.damage);
      else if (target) hit(g, target, b.damage, false, false, b.id, ST.socket(target, b.x, b.y, b.z), b);
      g.bullets.splice(i, 1);
      g.pool.push(b);
    }
  }
  Object.assign(ST, { launch, explode, missiles, projectileLimit });
})();
