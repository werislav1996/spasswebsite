'use strict';
(() => {
  const { types, dist, clamp, move, launch, hurt, explode } = ST;
  function spawn(g, id, x, z) {
    if (g.enemies.length >= g.limit) return;
    const t = types[id],
      e = g.grave.pop() || {};
    // Summons and escorts can appear beside a wall or near the edge of a platform.
    if (!g.map.legal(x, z, 0.86, g.cleared)) {
      const c = g.map.centres[g.area],
        px = x,
        pz = z;
      for (let j = 0; j <= 72; j++) {
        x = px + Math.sin(j * 2.4) * (1 + j * 0.27);
        z = pz + Math.cos(j * 2.4) * (1 + j * 0.27);
        if (g.map.legal(x, z, 0.86, g.cleared)) break;
        if (j === 72) {
          x = c.x;
          z = c.z - 9;
        }
      }
    }
    const hp = t.hp * (g.mode === 'survival' ? 1 + 0.04 * g.round : 1);
    Object.assign(e, {
      id,
      t,
      x,
      y: t.y,
      z,
      hp,
      max: hp,
      r: t.r,
      yaw: 0,
      clock: g.rand() * 5,
      serial: ++g.serial,
      cool: 0.4 + g.rand() * 1.5,
      wind: 0,
      flash: 0,
      ice: 0,
      phase: 1,
      turn: 0,
      dash: 0,
      warp: 2.5,
      think: 0,
      tx: 0,
      tz: 0,
      dx: 0,
      dz: 0,
      stuck: 0,
      charge: 0,
      side: g.rand() < 0.5 ? -1 : 1,
    });
    g.enemies.push(e);
    g.emit('spawn', e);
    return e;
  }
  function fan(g, e, n, spread, speed, damage, blast = 0) {
    const d = Math.hypot(e.tx - e.x, e.tz - e.z),
      a = Math.atan2(e.tx - e.x, e.tz - e.z);
    for (let i = 0; i < n; i++) {
      const angle = a + (i - (n - 1) * 0.5) * spread;
      launch(
        g,
        e,
        { x: Math.sin(angle) * speed, z: Math.cos(angle) * speed, y: ((1.2 - e.y) * speed) / Math.max(1, d) },
        e.id,
        damage,
        true,
        blast,
      );
    }
  }
  function boss(g, e, dt) {
    const phase = e.hp / e.max < 0.33 ? 3 : e.hp / e.max < 0.67 ? 2 : 1;
    if (phase > e.phase) {
      e.phase = phase;
      g.emit('boom', e, 8);
      g.radio('lara', 'Phase ' + phase + '! ' + e.t.info);
      for (let j = 0; j < phase * 2; j++)
        spawn(g, [0, 9, 4, 3][e.id - 18], e.x + Math.cos(j * 2) * 10, e.z + Math.sin(j * 2) * 10);
    }
    if (e.id === 20 && e.wind > 0) {
      const pull = (p, s) => {
        const d = dist(e, p) || 1;
        if (d < 42) move(g, p, ((e.x - p.x) * dt * s) / d, ((e.z - p.z) * dt * s) / d, 0.25);
      };
      pull(g.p, 5 + phase * 2);
      for (const b of g.bullets)
        if (!b.enemy && dist(e, b) < 32) {
          const d = dist(e, b) || 1;
          b.vx += ((e.x - b.x) * dt * 120) / d;
          b.vz += ((e.z - b.z) * dt * 120) / d;
          if (d < e.r + 1) {
            b.life = 0;
            b.blast = 0;
            e.hp = Math.min(e.max, e.hp + 6);
          }
        }
      for (const a of g.map.items)
        if (!a.taken && dist(e, a) < 31) {
          pull(a, 12);
          if (dist(e, a) < 4) {
            a.taken = true;
            e.hp = Math.min(e.max, e.hp + 25);
          }
        }
    }
  }
  function attack(g, e) {
    const { id, phase: q, t } = e,
      p = g.p,
      d = dist(e, p);
    e.cool = (t.boss ? 1.72 - q * 0.31 : t.range ? 1.6 + (id % 4) * 0.25 : 0.85) + g.rand() * 0.55;
    e.turn++;
    if (id === 18) {
      fan(g, e, 4 + q * 3, 0.128, 16 + q * 3, 14);
      if (q > 1 && e.turn % 2 === 0) e.dash = 0.75;
    } else if (id === 19) {
      g.marks.push({ x: e.x, z: e.z, r: 13 + q * 3, t: 0.55 });
      fan(g, e, q * 2 + 1, 0.21, 19, 15, 2);
      if (q === 3) spawn(g, 9, e.x + 5, e.z);
    } else if (id === 20) {
      fan(g, e, 3 + q * 2, 0.16, 14 + q * 4, 13, 2.7);
      if (q > 1) g.marks.push({ x: e.tx, z: e.tz, r: 4 + q, t: 0.71 });
    } else if (id === 21) {
      for (let k = -q; k <= q; k++)
        g.marks.push({ x: e.tx + k * 6, z: e.tz + Math.cos(k * 2) * 4, r: 5.4, t: 0.85 + 0.09 * Math.abs(k) });
      fan(g, e, 3 + 2 * q, 0.2, 18 + q * 2, 14, 2.6);
      if (q === 3) e.dash = 0.46;
    } else if (id === 3) {
      e.hp = 0;
      explode(g, e, 5.8, 25, true);
    } else if (id === 16) {
      if (e.turn <= 3) for (const s of [-1, 1]) spawn(g, 9, e.x + s * 1.8, e.z);
      fan(g, e, e.turn > 3 ? 3 : 1, 0.14, 16, 9);
    } else if (id === 14) {
      g.marks.push({ x: e.tx, z: e.tz, r: 4, t: 0.81 });
    } else if (t.range)
      fan(
        g,
        e,
        { 1: 2, 7: 3, 13: 5, 15: 4, 17: 7 }[id] || 1,
        0.112,
        id === 15 ? 29 : 16 + (id % 6),
        9 + (id % 5),
        id === 7 ? 2.7 : 0,
      );
    else if (id === 10 || id === 8) {
      e.dash = 0.48;
    } else if (d < e.r + 2.25 && p.y < 3.3) hurt(g, id === 9 ? 7 : id === 11 ? 18 : 12, e);
  }
  const key = (x, z) => Math.floor(x / 4) * 4096 + Math.floor(z / 4);
  function crowd(g, dt) {
    const grid = g.grid,
      p = g.p;
    for (const bucket of grid.values()) bucket.length = 0;
    for (let i = g.enemies.length - 1; i >= 0; i--) {
      const e = g.enemies[i];
      if (e.hp <= 0) {
        g.grave.push(e);
        g.enemies.splice(i, 1);
        continue;
      }
      const k = key(e.x, e.z);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(e);
    }
    const count = g.enemies.length;
    for (let i = 0; i < count; i++) {
      const e = g.enemies[i],
        { id, t } = e;
      e.flash = Math.max(0, e.flash - dt);
      e.ice = Math.max(0, e.ice - dt);
      if (e.ice && !t.boss) continue;
      const step = e.ice ? dt * 0.45 : dt;
      e.clock += step;
      e.cool -= step;
      e.think -= step;
      e.warp -= step;
      const d = dist(p, e) || 0.001,
        nx = (p.x - e.x) / d,
        nz = (p.z - e.z) / d;
      if (t.boss) boss(g, e, step);
      const jump = id === 9 || id === 5 || id === 3;
      e.y =
        t.y +
        (t.fly
          ? Math.sin(e.clock * (1 + (id % 4))) * 0.84
          : jump
            ? Math.abs(Math.sin(e.clock * (id === 9 ? 6 : 4))) * (id === 3 ? 0.35 : 1.24)
            : Math.sin(e.clock * (4 + (id % 5))) * 0.081);
      if (e.dash > 0) {
        e.dash -= step;
        move(g, e, Math.sin(e.yaw) * step * 26, Math.cos(e.yaw) * step * 26, 0.65);
        if (d < e.r + 1.2) hurt(g, t.boss ? 27 : 16, e);
        continue;
      }
      if (e.wind > 0) {
        if (id === 4) move(g, p, -nx * step * 4, -nz * step * 4);
        e.wind -= step;
        if (e.wind <= 0) attack(g, e);
        continue;
      }
      if (e.think <= 0) {
        e.think = d > 32 ? 0.22 + g.rand() * 0.11 : 0.055;
        const visible = g.map.trace(e, { x: p.x - e.x, y: p.y - e.y, z: p.z - e.z }, 1) === 1;
        if (id === 12 && e.warp <= 0 && d > 8) {
          const x = p.x - Math.sin(p.yaw) * 8,
            z = p.z + Math.cos(p.yaw) * 8;
          if (g.map.legal(x, z, 1, g.cleared)) {
            g.emit('spawn', e);
            e.x = x;
            e.z = z;
            g.emit('spawn', e);
          }
          e.warp = 5;
          continue;
        }
        e.yaw = Math.atan2(nx, nz);
        const reach = t.range || (id === 10 || id === 8 ? 11 : e.r + 1.55);
        if (d < reach + 1 && e.cool <= 0 && visible && (!p.power[8] || d < 3)) {
          e.tx = p.x;
          e.tz = p.z;
          e.wind = t.wind / (1 + (e.phase - 1) * 0.2);
          g.emit('warn', e);
          continue;
        }
        const path = !t.fly && (!visible || e.stuck > 0.14);
        const goal = path ? g.flow(e, p) : p,
          gd = dist(e, goal) || 1;
        const avoid = t.range && visible && !path && d < t.range * 0.77;
        const side = path
          ? 0
          : avoid
            ? 0.79 * e.side
            : [1, 6, 11, 12, 14].includes(id)
              ? 0.43 * Math.sin(e.clock * 2)
              : 0;
        const speed = avoid ? (d < e.r + 4 ? -0.58 : 0.06) : d < e.r + 1 ? 0 : 1;
        e.dx = ((goal.x - e.x) / gd) * speed + nz * side;
        e.dz = ((goal.z - e.z) / gd) * speed - nx * side;
        if (p.power[8] && d > 3 && !t.boss) {
          e.dx = Math.sin(e.clock);
          e.dz = Math.cos(e.clock);
        }
      }
      let sx = 0,
        sz = 0;
      if (!t.boss && d < 54) {
        const k = key(e.x, e.z);
        for (let a = -1; a <= 1; a++)
          for (let b = -1; b <= 1; b++) {
            const bucket = grid.get(k + a * 4096 + b);
            if (!bucket) continue;
            for (const o of bucket) {
              if (o === e || o.t.fly !== t.fly) continue;
              const x = e.x - o.x,
                z = e.z - o.z,
                l2 = x * x + z * z,
                min = (e.r + o.r) * 0.95;
              if (l2 >= min * min) continue;
              const force = (min / Math.sqrt(l2 + 0.001) - 1) * 1.35;
              sx += x * force;
              sz += z * force;
            }
          }
      }
      const x = e.x,
        z = e.z,
        v = t.speed * step * (1 + (e.phase - 1) * 0.38);
      move(g, e, (e.dx + clamp(sx, -1.3, 1.3)) * v, (e.dz + clamp(sz, -1.3, 1.3)) * v, Math.min(e.r, 0.82), t.fly);
      e.stuck = Math.abs(e.x - x) + Math.abs(e.z - z) < v * 0.16 ? e.stuck + step : 0;
      if (e.stuck > 0.65 && d > 5) {
        e.side *= -1;
        e.cool = 0;
      }
    }
  }
  Object.assign(ST, { spawn, crowd });
})();
