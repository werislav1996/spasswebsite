import { weapons, hostile } from './arsenal.js';
import { cylinder, distance, centre, clamp } from './space.js';

import { along, direction, entry } from './impact.js';

export function armaments(s) {
  const { player: p, space, units, event, damage, projectiles, fires, random } = s;
  function trace(u, o, d, length, pad = 0) {
    const surface = {};
    const limit = space.wall(o, d, length, pad, false, surface);
    let t = limit,
      victim = null;
    for (const v of units)
      if (!v.dead && hostile(v.team, u.team)) {
        const near = cylinder(o, d, v, pad);
        if (near < t) {
          t = near;
          victim = v;
        }
      }
    const to = along(o, d, t);
    return {
      to,
      victim,
      t,
      surface: !victim && t < length ? surface : null,
      critical: victim && to.y > victim.y + victim.height * 0.79,
    };
  }
  function wallHit(u, weapon, to, d, surface, power, projectile = false) {
    if (!surface?.material) return;
    event('impact', u, {
      ...to,
      ...surface,
      weapon,
      dx: d.x,
      dy: d.y,
      dz: d.z,
      projectile,
      force: clamp(Math.sqrt(power / 52), 0.2, 1.5),
    });
  }
  function sight(input, w, o) {
    const c = input.ray,
      cp = Math.cos(input.pitch || 0);
    const d = c
      ? { x: c.dx, y: c.dy, z: c.dz }
      : { x: -Math.sin(p.yaw) * cp, y: Math.sin(input.pitch || 0), z: -Math.cos(p.yaw) * cp };
    // Ignore bodies between the chase camera and Ted, including his blind side.
    const plane = c ? Math.max(0, (o.x - c.x) * d.x + (o.y - c.y) * d.y + (o.z - c.z) * d.z - 0.15) : 0;
    const hit = trace(p, c ? along(c, d, plane) : o, d, w.range + 7);
    const start = c || o;
    let dest = hit.to;
    if (!hit.victim && input.assist !== false) {
      let score =
        (input.device === 'touch' ? 0.222 : input.device === 'pad' ? 0.168 : 0.105) *
        [1.4, 1, 0.85, 0.7][s.difficulty] *
        (input.aim ? 0.72 : 1);
      for (const v of units) {
        if (v.dead || !v.spec || v.cloaked > 0 || (v.x - o.x) * d.x + (v.z - o.z) * d.z <= 0) continue;
        const target = centre(v),
          n = distance(o, v);
        if (n > w.range + v.radius) continue;
        const aim = direction(start, target),
          dot = aim.x * d.x + aim.y * d.y + aim.z * d.z;
        if (dot < 0.75) continue;
        // At arm's reach the shoulder offset is comparable to the creature's width.
        const err =
          Math.sqrt(Math.max(0, 2 - 2 * dot)) - v.radius / Math.max(n + 3, 1) - Math.max(0, 4.5 - n) * 0.046;
        if (err < score && space.clear(o, target)) {
          score = err;
          dest = target;
        }
      }
    }
    const a = direction(o, dest),
      spread = w.bloom * (input.aim ? 0.22 : p.speed > 2 ? 1.5 : 1);
    return direction(
      { x: 0, y: 0, z: 0 },
      {
        x: a.x + (random() - 0.5) * spread,
        y: a.y + (random() - 0.5) * spread,
        z: a.z + (random() - 0.5) * spread,
      }
    );
  }
  function ignite(u, v) {
    v.burn = 2.15;
    v.burnBy = u;
    if (!(v.tickBurn > s.time)) v.tickBurn = s.time + 0.33;
  }
  function zone(u, point, radius) {
    const f = fires.find((a) => a.owner === u && distance(point, a) < 1.6);
    if (f) {
      f.life = 2.8;
      return;
    }
    if (fires.length >= 25) fires.shift();
    fires.push({ ...point, y: s.ground(point.x, point.z) + 0.09, owner: u, radius, life: 2.8, tick: 0 });
  }
  function blast(u, point, radius, power, weapon, skip = null, opt = {}) {
    event('explode', u, { ...point, radius, weapon, power });
    for (const v of units) {
      if (v === skip || v.dead || !hostile(v.team, u.team)) continue;
      const d = Math.hypot(
        Math.max(0, distance(point, v) - v.radius),
        Math.max(0, v.y - point.y, point.y - v.y - v.height)
      );
      if (d > radius || !space.clear(point, centre(v))) continue;
      damage(v, u, power * (1 - (0.54 * d) / radius), {
        weapon,
        push: 4,
        ...opt,
        blast: true,
        origin: point,
        point: opt.direct === v ? opt.contact : null,
      });
    }
  }
  function launch(u, o, d, speed, gravity, range, weapon, power, radius, extra = {}) {
    const b = {
      ...o,
      owner: u,
      vx: d.x * speed,
      vy: d.y * speed,
      vz: d.z * speed,
      gravity,
      travel: 0,
      life: range / speed,
      weapon,
      power,
      radius,
      ...extra,
    };
    projectiles.push(b);
    return b;
  }
  function chain(u, v, amount) {
    const visited = [v];
    for (let i = 0; i < 3; i++) {
      const from = centre(v);
      let next = null,
        range = 7.8;
      for (const a of units) {
        if (!a.spec || a.dead || visited.includes(a)) continue;
        const n = distance(v, a);
        if (n < range && space.clear(from, centre(a))) {
          next = a;
          range = n;
        }
      }
      if (!next) break;
      amount *= 0.74;
      const d = direction(from, centre(next));
      const to = entry(next, from, d);
      event('trail', u, { ...from, tx: to.x, ty: to.y, tz: to.z, weapon: 9 });
      damage(next, u, amount * ([23, 24].includes(next.kind) ? 1.55 : 1), {
        weapon: 9,
        direction: d,
        point: to,
      });
      v = next;
      visited.push(v);
    }
  }
  function cone(u, o, d, length, amount, width, weapon) {
    for (const v of units)
      if (!v.dead && hostile(v.team, u.team)) {
        const to = centre(v),
          a = direction(o, to),
          n = distance(u, v);
        if (
          n - v.radius > length ||
          a.x * d.x + a.y * d.y + a.z * d.z < width - Math.min(0.8, v.radius / (n + 1))
        )
          continue;
        if (!space.clear(o, to)) continue;
        damage(v, u, amount, { weapon, push: weapon === 4 ? 5 : 0, direction: a, origin: o });
        if (weapon === 5) ignite(u, v);
      }
  }
  function shoot(input, charge = 0, grenade = false) {
    const i = grenade ? 18 : p.weapon,
      w = weapons[grenade ? 8 : i];
    const o = centre(p, 0.695),
      d = sight(input, w, o);
    const power = (grenade ? 245 : w.damage) * (1 + s.buffs.damage * 0.14);
    const hit = trace(p, o, d, w.range),
      v = hit.victim;
    let to = hit.to;
    const projectile = i === 8 || i === 18 || i === 3 || i === 11;
    if (i === 8 || i === 18) {
      const speed = grenade ? 17 : 26;
      const b = launch(p, o, d, speed, 13, w.range, i, power, grenade ? 5.4 : 4.15);
      b.vy += grenade ? 4.5 : 3.4;
      to = along(o, d, 1.1);
    } else if (i === 3 || i === 11) {
      launch(
        p,
        o,
        d,
        i === 3 ? 32 : 53,
        0,
        w.range,
        i,
        power * (1 + charge * (i === 3 ? 2.7 : 2)),
        i === 3 ? 1.8 + charge * 2.7 : charge > 0.55 ? 2.15 : 0
      );
      to = along(o, d, 1.1);
    } else if (i === 4 || i === 5) {
      cone(p, o, d, w.range, power, i === 4 ? 0.82 : 0.964, i);
      if (i === 5) zone(p, to, 1.55);
    } else if (i === 7) {
      const surface = {};
      const limit = space.wall(o, d, w.range, 0, false, surface),
        hits = [];
      for (const a of units)
        if (!a.dead && a.spec) {
          const t = cylinder(o, d, a);
          if (t < limit) hits.push({ t, a });
        }
      hits.sort((a, b) => a.t - b.t);
      hits.slice(0, 3).forEach(({ t, a }, n) =>
        damage(a, p, power * (1 - n * 0.16), {
          weapon: i,
          critical: o.y + d.y * t > a.y + a.height * 0.79,
          point: along(o, d, t),
          direction: d,
          push: 3,
        })
      );
      to = along(o, d, hits[2]?.t ?? limit);
      if (!hits[2]) wallHit(p, i, to, d, surface, power);
    } else {
      if (v) {
        damage(v, p, power * (i === 9 && [23, 24].includes(v.kind) ? 1.55 : 1), {
          weapon: i,
          critical: hit.critical,
          point: to,
          direction: d,
          push: i === 0 ? 0.85 : 0,
        });
        if (i === 0) blast(p, to, 0.94, 8, i, v);
        if (i === 9) chain(p, v, power);
      }
      if (i === 1) for (const a of units) if (a.spec && !a.dead && distance(to, a) < 3.1) a.suppressed = 0.75;
    }
    if (!projectile && i !== 7) wallHit(p, i, to, d, hit.surface, power);
    if (!grenade) p.shotSerial++;
    p.fireTime = 0.14;
    p.fire = 1;
    p.noise = 1.2;
    event('shot', p, {
      ...o,
      tx: to.x,
      ty: to.y,
      tz: to.z,
      weapon: i,
      dx: d.x,
      dy: d.y,
      dz: d.z,
      projectile,
      shotSerial: p.shotSerial,
      recoil: w.recoil * (input.aim ? 0.68 : 1),
      charge,
    });
  }
  function bot(u, goal, weapon, power, kind = 'rifle') {
    const o = centre(u, 0.69),
      d = direction(o, goal);
    const dps = u.team === 'ted' ? 1 + s.buffs.support * 0.16 : 1;
    const spread = kind === 'scatter' ? 0.13 : kind === 'sniper' ? 0.004 : u.spec ? 0.034 : 0.009;
    const count = kind === 'scatter' ? 4 : 1;
    const projectile = ['spit', 'tank', 'cannon', 'pulse', 'orb'].includes(kind);
    u.shotSerial++;
    for (let i = 0; i < count; i++) {
      const a = direction(
        { x: 0, y: 0, z: 0 },
        {
          x: d.x + (random() - 0.5) * spread,
          y: d.y + (random() - 0.5) * spread,
          z: d.z + (random() - 0.5) * spread,
        }
      );
      let { to, victim, surface } = trace(u, o, a, 70);
      if (projectile) {
        const speed = kind === 'spit' ? 14 : kind === 'pulse' ? 10 : 21;
        launch(u, o, a, speed, 0, 52, weapon, power, kind === 'spit' ? 1.5 : kind === 'pulse' ? 4 : 2.3, {
          heavy: true,
        });
        to = along(o, a, 1);
      } else if (kind === 'flame') {
        cone(u, o, a, 12, power, 0.92, 5);
        zone(u, to, 2.3);
      } else if (victim)
        damage(victim, u, power * dps, {
          weapon,
          heavy: kind === 'sniper',
          point: to,
          direction: a,
        });
      if (!projectile) wallHit(u, weapon, to, a, surface, power);
      event('shot', u, {
        ...o,
        tx: to.x,
        ty: to.y,
        tz: to.z,
        weapon,
        projectile,
        dx: a.x,
        dy: a.y,
        dz: a.z,
        shotSerial: u.shotSerial,
      });
    }
    u.fire = u.noise = 1;
    u.fireTime = 0.14;
  }
  function update(dt) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const b = projectiles[i],
        u = b.owner;
      const prev = { x: b.x, y: b.y, z: b.z };
      const speed = Math.hypot(b.vx, b.vy, b.vz),
        d = { x: b.vx / speed, y: b.vy / speed, z: b.vz / speed };
      const pad = 0.075;
      const { to, t, victim, critical, surface } = trace(u, b, d, speed * dt, pad);
      Object.assign(b, to);
      b.vy -= b.gravity * dt;
      b.life -= dt;
      // Sweep the centre of the projectile, then draw the last segment up
      // to the touched surface. The blast keeps its original detonation centre.
      let contact = to;
      if (victim) {
        const scale = Math.min(1, victim.radius / (distance(victim, to) || 1));
        contact = {
          x: victim.x + (to.x - victim.x) * scale,
          y: clamp(to.y, victim.y, victim.y + victim.height),
          z: victim.z + (to.z - victim.z) * scale,
        };
      } else if (surface) {
        contact = { x: to.x - surface.nx * pad, y: to.y - surface.ny * pad, z: to.z - surface.nz * pad };
      }
      const final = !!(b.life <= 0 || t < speed * dt || victim || b.y <= s.ground(b.x, b.z) + 0.01);
      const from = b.travel;
      b.travel += t;
      event('trail', u, {
        ...prev,
        tx: contact.x,
        ty: contact.y,
        tz: contact.z,
        weapon: b.weapon,
        projectileRef: b,
        from,
        to: b.travel,
        final,
      });
      if (final) {
        wallHit(u, b.weapon, contact, d, surface, b.power, true);
        if (b.radius)
          blast(u, to, b.radius, b.power, b.weapon, null, { heavy: !!b.heavy, direct: victim, contact });
        else if (victim)
          damage(victim, u, b.power, { weapon: b.weapon, critical, point: contact, direction: d });
        projectiles.splice(i, 1);
      }
    }
    for (let i = fires.length - 1; i >= 0; i--) {
      const f = fires[i];
      f.life -= dt;
      f.tick -= dt;
      if (f.life <= 0) {
        fires.splice(i, 1);
        continue;
      }
      if (f.tick > 0) continue;
      f.tick = 0.38;
      for (const v of units)
        if (
          !v.dead &&
          hostile(v.team, f.owner.team) &&
          distance(f, v) < f.radius + v.radius &&
          Math.abs(v.y - f.y) < 1 &&
          space.clear(f, centre(v))
        )
          ignite(f.owner, v);
    }
  }
  function strike(u, weapon, contactHit) {
    if (!contactHit) {
      const o = centre(u),
        d = { x: -Math.sin(u.yaw), y: 0, z: -Math.cos(u.yaw) };
      const surface = {};
      const range = Math.min(2.41, weapons[weapon]?.range || 2.41);
      const t = space.wall(o, d, range, 0, false, surface);
      if (t < range)
        event('impact', u, {
          ...along(o, d, t),
          ...surface,
          weapon,
          melee: true,
          dx: d.x,
          dy: 0,
          dz: d.z,
          force: weapon === 13 ? 1.5 : 0.86,
        });
    }
    event('strike', u, { weapon, combo: u.combo });
  }
  return { shoot, bot, blast, update, strike };
}
