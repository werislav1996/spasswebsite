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
      y: t.y + g.map.height(x, z),
      elite: false,
      pursuing: false,
      hitSource: -1,
      climb: 0,
      flyBy: 0,
      runX: 0,
      runZ: 0,
      flinch: 0,
      impulse: 0,
      impactX: 0,
      impactZ: 0,
      region: 0,
      sideHit: 0,
      lastImpact: -1,
      blown: false,
      boost: 0,
      burn: 0,
      recover: 0,
      leap: 0,
      bank: 0,
      stomp: 0,
      fired: 0,
      gait: 0,
      alarm: 0,
      nodes: id === 20 || id === 27 ? [t.hp * 0.075, t.hp * 0.075] : null,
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
      // The pool also supplies bosses, lab targets and summoned units.
      wing: 0,
      pace: 1,
      muster: 0,
      march: 0,
      altitude: 0,
      standoff: 0.77,
      side: g.rand() < 0.5 ? -1 : 1,
    });
    if (t.fly) {
      const h = g.map.airspace(x, z, e.y, t.r, e.y);
      if (Number.isFinite(h)) e.y = h;
    }
    if (t.boss && g.mode !== 'lab') {
      const c = g.map.centres[g.area];
      for (const side of [-1, 1]) {
        const pillar = { x: c.x + side * 12, z: c.z - 29, i: c.i, h: 14, w: 3, d: 3, side, owner: e.serial };
        g.map.blocks.push(pillar);
      }
    }
    g.enemies.push(e);
    g.emit('spawn', e);
    return e;
  }
  function fly(g, e, step, d) {
    const { x, z, id, t, r } = e,
      map = g.map;
    const ground = map.height(x, z),
      phase = e.clock * 0.91 + e.serial * 2.39996;
    const band = id === 1 ? 1.5 : id === 6 ? 2.5 : id === 13 ? 2 : 3;
    const offset =
      Math.sin(phase * 0.69) * 0.47 + Math.sin(phase * 0.32) * 0.14 + 0.39 * Math.sin(e.serial * 5.21 + e.altitude);
    let cruise = t.y + band * offset;
    if (id === 1) {
      // Dive into the salvo, pull out immediately after firing.
      const dive = e.wind > 0 ? 1 - e.wind / t.wind : Math.max(0, e.fired / 0.38);
      cruise += (2.95 - cruise) * dive;
    }
    if (id === 13 && e.wind > 0) cruise = e.y - ground;
    if (id === 27) cruise = [0, 9, 11.3, 8.55][e.phase] + 0.36 * Math.sin(phase);
    if (d < 7 && !t.boss) cruise += Math.min(2, (7 - d) * 0.36);
    const range = t.boss ? 4 : id === 14 ? 15 : 10;
    const tx = x + e.dx * range,
      tz = z + e.dz * range;
    const wish = ground + cruise;
    // Look ahead so low ceilings and rising ridges change the climb before a collision.
    const ahead = map.airspace(tx, tz, e.y, r, map.height(tx, tz) + cruise);
    const desired = map.airspace(x, z, e.y, r, Number.isFinite(ahead) ? Math.min(wish + 2, ahead) : wish);
    if (!Number.isFinite(desired)) return;
    const velocity = clamp((desired - e.y) * 4.8, -10, 8);
    e.climb += (velocity - e.climb) * (1 - Math.exp(-step * 10));
    const next = map.airspace(x, z, e.y, r, e.y + e.climb * step);
    if (Number.isFinite(next)) e.y = next;
    e.flyBy = Math.max(0, e.flyBy - step);
  }
  function fan(g, e, n, spread, speed, damage, blast = 0) {
    const d = Math.hypot(e.tx - e.x, e.tz - e.z),
      a = Math.atan2(e.tx - e.x, e.tz - e.z);
    for (let i = 0; i < n; i++) {
      const angle = a + (i - (n - 1) * 0.5) * spread;
      launch(
        g,
        e,
        { x: Math.sin(angle) * speed, z: Math.cos(angle) * speed, y: ((e.ty - e.y) * speed) / Math.max(1, d) },
        e.id,
        damage,
        true,
        blast,
      );
    }
  }
  function boss(g, e, dt) {
    const phase = Math.max(e.phase, e.hp / e.max < 0.33 ? 3 : e.hp / e.max < 0.67 ? 2 : 1);
    if (phase > e.phase) {
      e.phase = phase;
      g.emit('boom', e, 8);
      const title = e.t.name;
      g.radio('lara', title + ' · Phase ' + phase + '! ' + e.t.info);
      const column = g.map.blocks.find((a) => a.owner === e.serial);
      if (column) {
        g.map.blocks.splice(g.map.blocks.indexOf(column), 1);
        g.emit('boom', { ...column, y: 5 }, 12);
        g.flow = ST.field(g);
      }
      if (e.id === 27) g.gravity = phase === 2 ? 0.27 : 1.4;
      if (e.id === 19 || e.id === 25)
        for (let j = -2; j <= 2; j++) g.marks.push({ x: e.x + j * 7, z: e.z + 7, t: 1.3, r: 4 });
      if (e.id === 26) for (const ally of g.enemies) if (!ally.t.boss) ally.boost = 5;
      for (let j = 0; j < phase * 2; j++)
        spawn(
          g,
          { 18: 0, 19: 9, 20: 4, 21: 3, 25: 23, 26: 24, 27: 6 }[e.id],
          e.x + Math.cos(j * 2) * 10,
          e.z + Math.sin(j * 2) * 10,
        );
    }
    if (e.id === 20 && e.wind > 0 && e.ice <= 0) {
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
        if (!a.taken && a.g < 0 && dist(e, a) < 31) {
          pull(a, 12);
          if (dist(e, a) < 4) {
            a.taken = true;
            e.hp = Math.min(e.max, e.hp + 25);
          }
        }
    }
  }
  function protectedTarget(t) {
    return (t?.kind === 'guard' || t?.kind === 'defend') && t.started && !t.done ? t : null;
  }
  function attack(g, e) {
    const { id, phase: q, t } = e,
      p = g.p,
      d = dist(e, p);
    e.cool = (t.boss ? 1.72 - q * 0.31 : t.range ? 1.6 + (id % 4) * 0.25 : 0.85) + g.rand() * 0.55;
    e.turn++;
    e.fired = 0.38;
    if (protectedTarget(g.task) && dist(g.task, e) < e.r + 2.8) {
      g.task.hp -= id === 9 ? 5 : 11;
      g.emit('impact', g.task, 0xff6421);
      return;
    }
    if (id === 25) {
      for (const s of [-1, 1])
        for (let j = -q; j <= q; j++)
          g.marks.push({ x: e.tx + j * 5, z: e.tz + j * 5 * s, r: 3.45, t: 1 + Math.abs(j) * 0.13 });
      if (q >= 2) fan(g, e, q * 3, 0.19, 18, 12);
    } else if (id === 26) {
      fan(g, e, 3 + q, 0.12, 25, 14);
      for (const o of g.enemies)
        if (o.id === 24) {
          o.cool = 0;
          o.boost = 3;
        }
      if (q === 3 && e.turn % 2 === 0) e.dash = 0.39;
    } else if (id === 27) {
      const delta = e.turn * 0.74;
      for (let j = 0; j < q * 4 + 4; j++) {
        const angle = (j * 2 * Math.PI) / (q * 4 + 5) + delta;
        g.marks.push({ x: e.tx + Math.sin(angle) * 10, z: e.tz + Math.cos(angle) * 10, t: 0.96, r: 3.7 });
      }
      fan(g, e, q * 3, 0.096, 21, 12, 2);
    } else if (id === 22) e.dash = 0.83;
    else if (id === 23) {
      e.leap = 0.68;
      e.dash = 0.68;
    } else if (id === 24) {
      fan(g, e, 3, 0.082, 23, 9);
      for (const o of g.enemies) if (!o.t.boss && o !== e && dist(o, e) < 12) o.boost = 2.8;
    } else if (id === 28) {
      fan(g, e, 2, 0.27, 12, 11, 3);
    } else if (id === 18) {
      for (let j = 1; j <= q + 1; j++)
        g.marks.push({
          x: e.x + Math.sin(e.yaw) * j * 5,
          z: e.z + Math.cos(e.yaw) * j * 5,
          t: 0.7 + j * 0.161,
          r: 3.71,
        });
      fan(g, e, 4 + q * 3, 0.128, 16 + q * 3, 14);
      if (q > 1 && e.turn % 2 === 0) e.dash = 0.75;
    } else if (id === 19) {
      g.marks.push({ x: e.x, z: e.z, r: 13 + q * 3, t: 0.55 });
      fan(g, e, q * 2 + 1, 0.21, 19, 15, 2);
      if (q === 3) {
        spawn(g, 9, e.x + 5, e.z);
        for (const s of [-1, 1]) g.marks.push({ x: e.tx + s * 7, z: e.tz, r: 4, t: 1.05 });
      }
    } else if (id === 20) {
      fan(g, e, 3 + q * 2, 0.16, 14 + q * 4, 13, 2.7);
      if (q === 3) for (const s of [-1, 1]) spawn(g, 4, e.x + s * 7, e.z - 3);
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
      const inv = 1 / Math.max(0.1, Math.hypot(e.tx - e.x, e.tz - e.z));
      e.runX = (e.tx - e.x) * inv;
      e.runZ = (e.tz - e.z) * inv;
      e.flyBy = 2.8;
      e.cool = Math.max(e.cool, 3.35);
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
    } else if (d < e.r + 2.25 && p.y - g.map.height(p.x, p.z) < 3.3) hurt(g, id === 9 ? 7 : id === 11 ? 18 : 12, e);
  }
  const key = (x, z) => Math.floor(x / 4) * 4096 + Math.floor(z / 4);
  // A charge ends on contact. Let attackers slide around Ted but keep their
  // centre outside the camera, even when the ranks behind them are pushing.
  function makeRoom(g, e) {
    const p = g.p,
      x = e.x - p.x,
      z = e.z - p.z;
    const gap = e.r + (e.id === 11 || e.id === 22 ? 1.98 : 1.61);
    if (x * x + z * z >= gap * gap || Math.abs(p.y - e.y) > e.r + 1.33) return;
    const d = Math.hypot(x, z);
    const nx = d > 0.001 ? x / d : -Math.sin(e.yaw),
      nz = d > 0.001 ? z / d : -Math.cos(e.yaw);
    move(g, e, nx * (gap - d), nz * (gap - d), Math.min(e.r, 0.82));
  }
  // At the front, a stationary attacker can be pinned by several charging
  // allies. Resolve pairs from the existing grid, including units in wind-up.
  function openRanks(g, dt) {
    const p = g.p;
    for (const e of g.enemies) {
      if (e.t.fly || e.t.boss || e.hp <= 0 || e.ice || e.dash > 0 || (e.x - p.x) ** 2 + (e.z - p.z) ** 2 > 100)
        continue;
      const cell = key(e.x, e.z);
      let sx = 0,
        sz = 0;
      for (let dx = -1; dx <= 1; dx++)
        for (let dz = -1; dz <= 1; dz++) {
          const nearby = g.grid.get(cell + dx * 4096 + dz);
          if (!nearby) continue;
          for (const o of nearby) {
            if (e === o || o.t.fly || o.hp <= 0 || Math.abs(e.y - o.y) > 2.3) continue;
            const x = e.x - o.x,
              z = e.z - o.z,
              need = (e.r + o.r) * 1.06;
            const d2 = x * x + z * z;
            if (d2 >= need * need) continue;
            if (d2 < 0.00001) {
              sx += e.serial < o.serial ? -1 : 1;
              continue;
            }
            const separation = need / Math.sqrt(d2) - 1;
            sx += x * separation;
            sz += z * separation;
          }
        }
      const length = Math.hypot(sx, sz);
      if (length < 0.001) continue;
      const rate = Math.min(0.46, 26 * dt, (13 * dt) / length);
      move(g, e, sx * rate, sz * rate, Math.min(0.82, e.r));
      makeRoom(g, e);
    }
  }
  function crowd(g, dt) {
    const grid = g.grid,
      p = g.p;
    const guard = protectedTarget(g.task);
    for (const bucket of grid.values()) bucket.length = 0;
    for (let i = g.enemies.length - 1; i >= 0; i--) {
      const e = g.enemies[i];
      if (e.hp <= 0) {
        g.grave.push(e);
        g.enemies.splice(i, 1);
        continue;
      }
      if (
        e.pursuing &&
        !e.t.boss &&
        e.z > p.z + 100 &&
        dist(e, p) > 125 &&
        g.map.trace(e, { x: p.x - e.x, y: p.y - e.y, z: p.z - e.z }, 1) < 1
      ) {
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
      e.recover -= dt;
      e.boost -= dt;
      if (e.burn > 0) {
        e.burn -= dt;
        if (e.burn <= 0 || Math.floor(e.burn * 4) !== Math.floor((e.burn + dt) * 4)) ST.hit(g, e, 10, false, false, 19);
        if (e.hp <= 0) continue;
      }
      e.flash = Math.max(0, e.flash - dt);
      e.flinch = Math.max(0, e.flinch - dt);
      e.ice = Math.max(0, e.ice - dt);
      if (e.ice && !t.boss) continue;
      const step = e.ice ? dt * 0.45 : dt;
      e.clock += step;
      e.march += step;
      e.fired = Math.max(0, e.fired - step);
      e.stomp = Math.max(0, e.stomp - step);
      e.bank *= Math.exp(-step * 3.1);
      if (!e.wind) e.gait += step * (e.dash > 0 ? 17 : t.speed * 1.58) * Math.min(1, Math.hypot(e.dx, e.dz));
      if (id === 3 && (e.alarm -= step) <= 0) {
        const proximity = clamp(1 - dist(p, e) / 34, 0, 1);
        if (proximity > 0) g.emit('pulse', e, proximity);
        e.alarm = 0.71 - 0.58 * proximity;
      }
      e.cool -= step;
      e.think -= step;
      e.warp -= step;
      const goalTarget = guard && !t.range && e.serial % 3 ? guard : p;
      const d = dist(goalTarget, e) || 0.001,
        nx = (goalTarget.x - e.x) / d,
        nz = (goalTarget.z - e.z) / d;
      if (t.boss) boss(g, e, step);
      const jump = id === 9;
      if (t.fly) fly(g, e, step, d);
      else
        e.y =
          t.y +
          g.map.height(e.x, e.z) +
          (e.leap > 0 ? Math.sin((Math.PI * e.leap) / 0.68) * 4.5 : 0) +
          (jump ? Math.abs(Math.sin(e.clock * 6)) * 1.24 : Math.sin(e.clock * (4 + (id % 5))) * 0.081);
      if (e.dash > 0) {
        e.dash -= step;
        if (e.leap > 0 && e.leap <= step) e.stomp = 0.23;
        e.leap = Math.max(0, e.leap - step);
        if (id === 22)
          for (const o of grid.get(key(e.x, e.z)) || []) {
            if (o !== e && !o.t.boss && dist(e, o) < 2.3 && o.flash <= 0) ST.hit(g, o, 60);
          }
        move(g, e, Math.sin(e.yaw) * step * 26, Math.cos(e.yaw) * step * 26, 0.65);
        if (dist(p, e) < e.r + 1.2 && Math.abs(p.y - e.y) < e.r + 1.3) {
          hurt(g, t.boss ? 27 : 16, e);
          e.dash = e.leap = 0;
          e.stomp = 0.23;
          e.think = 0;
          makeRoom(g, e);
        }
        continue;
      }
      if (!t.fly) makeRoom(g, e);
      if (e.wind > 0) {
        if (id === 4) move(g, p, -nx * step * 4, -nz * step * 4);
        e.wind -= step;
        if (e.wind <= 0) attack(g, e);
        continue;
      }
      if (e.think <= 0) {
        e.think = d > 32 ? 0.22 + g.rand() * 0.11 : 0.055;
        const visible =
          g.map.trace(e, { x: goalTarget.x - e.x, y: goalTarget.y - e.y, z: goalTarget.z - e.z }, 1) === 1;
        if (id === 12 && e.warp <= 0 && d > 8) {
          const angle = p.yaw + e.wing * 1.25 + e.side * 0.27;
          const distance = 7 + (e.serial % 7) * 0.66;
          const x = p.x - Math.sin(angle) * distance,
            z = p.z + Math.cos(angle) * distance;
          if (g.map.legal(x, z, 1, g.cleared)) {
            g.emit('spawn', e);
            e.x = x;
            e.z = z;
            g.emit('spawn', e);
          }
          e.warp = 4.4 + g.rand() * 1.7;
          continue;
        }
        const facing = Math.atan2(nx, nz);
        e.bank = clamp(e.bank + Math.sin(facing - e.yaw) * 0.58, -0.49, 0.49);
        e.yaw = facing;
        const reach =
          t.range || (id === 22 ? 21 : id === 23 || id === 5 ? 16 : id === 10 || id === 8 ? 11 : e.r + 1.55);
        if (d < reach + 1 && e.cool <= 0 && visible && (!p.power[8] || d < 3)) {
          e.tx = goalTarget.x;
          e.tz = goalTarget.z;
          e.ty = goalTarget.y - 0.46;
          e.wind = t.wind / (1 + (e.phase - 1) * 0.2);
          if (t.fly) g.emit('pass', e);
          g.emit('warn', e);
          continue;
        }
        // Seeing across a canal does not make it walkable. Use the crossings to approach.
        const decks = g.area === 1 && (g.map.stations.length || g.map.runways.length);
        const path = !visible || e.stuck > 0.14 || (!t.fly && decks && d > 5 && (!t.range || d > t.range));
        const goal = path ? g.flow(e, goalTarget) : goalTarget,
          gd = dist(e, goal) || 1;
        const avoid = t.range && visible && !path && d < t.range * e.standoff;
        // Keep the wings moving obliquely until they reach striking distance.
        // Drop the lateral bias in a choke and let the walkable field take over.
        const room = clamp((d - (t.range ? t.range * 0.65 : 5)) / 23, 0, 1);
        const sweep = e.wing * (0.47 + 0.155 * Math.sin(e.clock * 0.91 + e.serial * 1.77)) * room;
        const sidestep = [1, 6, 11, 12, 14].includes(id) ? 0.29 * Math.sin(e.clock * 2) : 0;
        const side = path ? 0 : avoid ? 0.73 * e.side : sweep + sidestep;
        const speed = avoid ? (d < e.r + 4 ? -0.58 : 0.06) : d < e.r + 1 ? 0 : 1;
        e.dx = ((goal.x - e.x) / gd) * speed + nz * side;
        e.dz = ((goal.z - e.z) / gd) * speed - nx * side;
        if (t.fly && !path && !t.boss) {
          if (id === 14 && e.flyBy > 0) {
            e.dx = e.runX * 2.25 + e.runZ * e.side * 0.46;
            e.dz = e.runZ * 2.25 - e.runX * e.side * 0.46;
            e.yaw = Math.atan2(e.dx, e.dz);
          } else {
            const pass = id === 1 && e.fired > 0 ? 1.36 : id === 6 ? 0.94 : id === 13 ? 0.41 : 0.62;
            const bank = pass * e.side * (d < t.range * 1.34 ? 1 : 0.31);
            const forward = d < 6 ? -1.22 : d < t.range * 0.63 ? -0.22 : d < t.range * 0.9 ? 0.29 : 0.96;
            e.dx = nx * forward + nz * bank;
            e.dz = nz * forward - nx * bank;
            e.bank = clamp(e.bank + bank * 0.23, -0.62, 0.62);
          }
        }
        if (d > reach + 1 && (e.dx || e.dz) && !t.boss && !t.range) e.yaw = Math.atan2(e.dx, e.dz);
        if (p.power[8] && d > 3 && !t.boss) {
          e.dx = Math.sin(e.clock);
          e.dz = Math.cos(e.clock);
        }
      }
      let sx = 0,
        sz = 0;
      if (!t.boss && d < 106) {
        const k = key(e.x, e.z);
        for (let a = -1; a <= 1; a++)
          for (let b = -1; b <= 1; b++) {
            const bucket = grid.get(k + a * 4096 + b);
            if (!bucket) continue;
            for (const o of bucket) {
              if (o === e || o.t.fly !== t.fly || (t.fly && Math.abs(e.y - o.y) > e.r + o.r + 0.8)) continue;
              const x = e.x - o.x,
                z = e.z - o.z,
                l2 = x * x + z * z,
                min = (e.r + o.r) * 0.98 + (d > 11 ? 0.86 : d > 5 ? 0.4 : 0);
              if (l2 >= min * min) continue;
              const force = (min / Math.sqrt(l2 + 0.001) - 1) * (l2 < (e.r + o.r) ** 2 ? 1.46 : 0.62);
              sx += x * force;
              sz += z * force;
            }
          }
      }
      const x = e.x,
        z = e.z,
        muster = e.muster && d > 14 ? clamp(0.28 + (0.72 * e.march) / e.muster, 0.28, 1) : 1,
        v =
          t.speed *
          step *
          e.pace *
          muster *
          (e.elite ? 1.25 : 1) *
          (e.boost > 0 ? 1.38 : 1) *
          (1 + (e.phase - 1) * 0.38);
      move(g, e, (e.dx + clamp(sx, -1.3, 1.3)) * v, (e.dz + clamp(sz, -1.3, 1.3)) * v, Math.min(e.r, 0.82), t.fly);
      if (!t.fly) makeRoom(g, e);
      e.stuck = Math.abs(e.x - x) + Math.abs(e.z - z) < v * 0.16 ? e.stuck + step : 0;
      if (e.stuck > 0.65 && d > 5) {
        e.side *= -1;
        e.wing *= -0.66;
        e.stuck = 0.16;
        e.cool = 0;
      }
    }
    if (count > 1) openRanks(g, dt);
  }
  Object.assign(ST, { spawn, crowd });
})();
