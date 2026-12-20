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
  // Intersect each forward socket independently, in the boss' local frame.
  function socket(e, x, y, z) {
    if (!e.nodes) return -1;
    const side = (x - e.x) * Math.cos(e.yaw) - (z - e.z) * Math.sin(e.yaw);
    const i = side < 0 ? 0 : 1;
    const level = e.y + (e.id === 20 ? -0.456 : 0.024) * (e.t.fly ? e.r : e.t.y);
    return e.nodes[i] > 0 &&
      Math.abs(Math.abs(side) / e.r - (e.id === 20 ? 0.666 : 0.708)) < 0.31 &&
      Math.abs(y - level) < 0.39 * e.r
      ? i
      : -1;
  }
  // Keep a single reaction per pellet cluster. The hit point is in world space,
  // the side and height are measured in the victim's frame.
  function impact(g, e, power, weak, source, at) {
    const x = at?.x ?? e.x,
      y = at?.y ?? e.y,
      z = at?.z ?? e.z;
    let dx = e.x - (at?.originX ?? g.p.x),
      dz = e.z - (at?.originZ ?? g.p.z);
    if (at?.blast && Math.hypot(dx, dz) < 0.2) {
      dx = at.vx || 0;
      dz = at.vz || 0;
    }
    const length = Math.hypot(dx, dz) || 1;
    const local = (x - e.x) * Math.cos(e.yaw) - (z - e.z) * Math.sin(e.yaw);
    const group = g.world - e.lastImpact < 0.055 && source === e.hitSource;
    const impulse = clamp(0.18 + power / Math.max(72, e.max * 0.52), 0.18, 1);
    if (!group || impulse > e.impulse) {
      e.impactX = dx / length;
      e.impactZ = dz / length;
      e.region = weak ? 1 : clamp((y - e.y) / (e.t.fly ? e.r : e.t.y), -1, 1);
      e.sideHit =
        Math.abs(local) > 0.08 ? Math.sign(local) : Math.sign(dx * Math.cos(e.yaw) - dz * Math.sin(e.yaw)) || e.side;
      e.blown = !!at?.blast;
      e.hitSource = source;
      e.lastImpact = g.world;
      e.flinch = 0.26;
      e.impulse = impulse;
      g.emit('impact', { x, y, z, t: e.t, source }, weak ? 0xff2266 : e.ice ? 0x77ffff : 0xffd462);
    } else e.impulse = Math.min(1, e.impulse + impulse * 0.32);
  }
  function hit(g, e, dmg, weak = false, freeze = false, source = -1, node = -1, at = null) {
    if (e.hp <= 0) return;
    if (freeze) e.ice = e.t.boss ? 0.48 : 2.2;
    if (e.t.boss && source >= 0) {
      // Reactions are tied to the actual projectile, even after switching guns.
      const counter = {
        18: [15, 18, 2],
        19: [19, 24],
        20: [9, 11],
        21: [7, 14],
        25: [12],
        26: [17, 20, 25],
        27: [13, 21],
      };
      if (counter[e.id].includes(source)) {
        dmg *= 1.45;
        if (e.wind > 0 && e.recover <= 0) {
          e.wind = 0;
          e.cool = 1.4;
          e.recover = 3;
          g.emit('break', e);
        }
      }
    }
    let dealt = dmg * (weak ? 2.7 : 1);
    // A charged or powered shot can push the phase over its threshold, never skip its transition.
    if (e.t.boss && source >= 0 && g.mode !== 'lab' && e.phase < 3)
      dealt = Math.min(dealt, Math.max(0, e.hp - e.max * (e.phase === 1 ? 0.66 : 0.32)));
    if (e.nodes && source >= 0 && node >= 0 && e.nodes[node] > 0) {
      if ((e.nodes[node] -= dealt) <= 0) {
        e.wind = 0;
        e.cool = Math.max(0.67, e.cool);
        g.emit('break', e);
      }
    }
    e.hp -= dealt;
    e.flash = 0.105;
    g.p.hit = 0.13;
    g.hits++;
    if (dealt > 0) impact(g, e, dealt, weak, source, at);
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
    if (e.id === 28 && g.mode !== 'lab') for (const s of [-1, 1]) ST.spawn(g, 9, e.x + s * 1.4, e.z);
    if (e.t.boss) {
      for (let i = g.map.blocks.length - 1; i >= 0; i--)
        if (g.map.blocks[i].owner === e.serial) g.map.blocks.splice(i, 1);
      g.say('victory', true);
    } else if (g.combo % 10 === 0) g.say('combo');
    else if (e.id === 0 || e.id === 2 || e.id === 9) g.say(e.id ? 'burger' : 'green');
    else if (g.kills % 6 === 0) g.say('kill');
  }
  // Effects and positional sound use the struck object, including the timber
  // workshop and the metal wrecks on the same stretch of pasture.
  function surfaceMaterial(block, mission) {
    const site = block?.site;
    if (block?.workshop || ['workshop', 'bench', 'barn', 'hay'].includes(site)) return 'wood';
    if (mission >= 6 || ['tractor', 'pod', 'wreck', 'steam', 'hangar', 'tank', 'rack', 'core'].includes(site))
      return 'metal';
    if (!block && mission === 4) return 'ice';
    if (!block && (mission === 0 || mission === 5)) return 'earth';
    return 'stone';
  }
  function beam(g, v, w, damage) {
    const p = g.p,
      id = w.id,
      wall = g.map.trace(p, v, 145);
    const targets = [];
    const core = ST.coreDistance(g, p, v, wall);
    if (core < wall) targets.push({ t: core });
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
      const weak = e.t.boss && Math.abs(height - (e.t.weak + e.y - e.t.y)) < 1.55 && horizontal < e.r * 0.57;
      const node = socket(e, p.x + t * v.x, height, p.z + t * v.z);
      targets.push({ e, t, weak, node });
    }
    targets.sort((a, b) => a.t - b.t);
    const count = id === 9 ? 99 : id === 5 ? 2 : id === 20 ? 3 : 1;
    let stop = wall;
    for (const { e, t, weak, node } of targets.slice(0, count)) {
      stop = t;
      if (!e) {
        ST.damageCore(g, damage);
        break;
      }
      hit(g, e, damage * (w.pellets > 1 ? clamp(1 - t / 65, 0.32, 1) : 1), weak, false, id, node, {
        x: p.x + t * v.x,
        y: p.y + t * v.y,
        z: p.z + t * v.z,
      });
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
          hit(g, near, damage * Math.pow(0.87, i), false, false, id);
          seen.add(near);
          prev = near;
        }
      }
    }
    if (id === 9) stop = wall;
    if (stop === wall && wall < 145) {
      const x = p.x + v.x * stop,
        y = p.y + v.y * stop,
        z = p.z + v.z * stop;
      const block = g.map.solid(x + v.x * 1e-5, y + v.y * 1e-5, z + v.z * 1e-5);
      let normal = { x: 0, y: Math.sign(-v.y) || 1, z: 0 };
      if (block && v.x && Math.abs(Math.abs(x - block.x) - block.w / 2) < 1e-5)
        normal = { x: Math.sign(-v.x), y: 0, z: 0 };
      else if (block && v.z && Math.abs(Math.abs(z - block.z) - block.d / 2) < 1e-5)
        normal = { x: 0, y: 0, z: Math.sign(-v.z) };
      g.emit('surface', { x, y, z, block, normal, id }, g.id);
    }
    const side = (id === 1 || id === 25) && p.hand < 0 ? -0.29 : 0.29;
    g.emit(
      'line',
      { x: p.x + Math.cos(p.yaw) * side, y: p.y - 0.25, z: p.z + Math.sin(p.yaw) * side },
      { x: p.x + v.x * stop, y: p.y + v.y * stop, z: p.z + v.z * stop },
      id >= 9 ? w.color : 0xffde8c,
      id >= 9 ? 0.055 : 0.016,
    );
  }
  function trigger(g, input, dt) {
    const p = g.p,
      id = p.weapon;
    // Releasing a manually held shot takes precedence over touch auto-fire.
    const releasing = id === 21 && p.charge > 0 && p.manualCharge && !input.fire;
    const active = input.fire || (!releasing && input.auto && aim(g, 0.135));
    if (id === 20 && input.alt && !p.altDown) {
      p.zoom = !p.zoom;
      g.emit('scope');
    }
    p.altDown = !!input.alt;
    const firing = active || (input.alt && id !== 20);
    const startSpin = p.spin;
    p.spin = clamp(p.spin + dt * (id === 6 && firing ? 1.65 : -2.3), 0, 1);
    // Integrate the spool in simulation time, including the clipped end of each ramp.
    if (id === 6) {
      const run = Math.abs(p.spin - startSpin) / (firing ? 1.65 : 2.3);
      p.barrelAngle = ((p.barrelAngle || 0) + 39 * (p.spin * dt + ((startSpin - p.spin) * run) / 2)) % (2 * Math.PI);
    }
    if (id === 16) {
      const touch = firing && p.sawUntil > g.time;
      const prior = p.sawRPM || 0,
        target = firing ? (touch ? 0.6 : 1) : 0.16 + 0.017 * Math.sin(g.time * 27);
      p.sawGas = !!firing;
      p.sawLoad = ST.clamp((p.sawLoad || 0) + (touch ? 13 : -8) * dt, 0, 1);
      p.sawRPM = target + (prior - target) * Math.exp(-dt * (touch ? 24 : firing ? 14 : 6));
      // The idle clutch is disengaged. Use elapsed time, even during overdrive.
      p.chainDistance = ((p.chainDistance || 0) + dt * 4.26 * Math.max(0, (prior + p.sawRPM) * 0.5 - 0.21)) % 1000;
    }
    p.heat = clamp((p.heat || 0) + dt * (id === 6 && firing && p.spin > 0.7 ? 0.39 : -0.26), 0, 1);
    if (id === 21 && active && !input.alt) {
      if (p.cool <= 0) {
        if (!p.charge) g.emit('charge');
        p.manualCharge = !!input.fire;
        p.charge = Math.min(1, p.charge + dt / 1.05);
        if (input.auto && !input.fire && p.charge === 1) fire(g, false, input.assist);
      }
      return;
    }
    if (firing || (id === 21 && p.charge)) fire(g, id !== 20 && input.alt, input.assist);
  }
  function fire(g, alt = false, assist = false) {
    const p = g.p,
      w = weapons[p.weapon],
      id = w.id,
      free = (p.power[4] && id !== 22) || g.mode === 'lab' || g.demo;
    if (p.cool > 0) return;
    if (id === 20 && alt) {
      p.zoom = !p.zoom;
      return;
    }
    if (id === 22) alt = false;
    const charge = p.charge;
    p.charge = 0;
    if (id === 21 && g.bullets.length >= ST.projectileLimit) {
      g.emit('cancelCharge');
      return;
    }
    const cost = alt && id !== 22 ? 2 : 1;
    if (w.pool >= 0 && !free) {
      if (p.ammo[w.pool] < cost) {
        g.say('empty', true);
        ST.equip(g, 1);
        return;
      }
      p.ammo[w.pool] -= cost;
    }
    g.shots++;
    p.cycleTime = 0;
    if (id === 1 || id === 25) p.hand *= -1;
    p.cool = (id === 6 ? 0.12 - 0.082 * p.spin : w.delay) * (alt ? 1.55 : 1) * (p.power[9] ? 0.54 : 1);
    p.cycleLength = p.cool;
    p.flash = 0.066;
    p.kick = w.kick * (id === 21 ? 0.4 + 0.6 * charge : 1);
    const damage =
      w.damage * (id === 21 ? 1 + charge * 2.35 : 1) * (alt ? 1.86 : 1) * (p.power[5] ? 4 : 1) * (p.power[9] ? 2 : 1);
    // Each hand retains its own completed chamber count. Only successful shots
    // start an action. The view can sample these records at any refresh rate.
    const side = id === 1 || id === 25 ? p.hand : 1;
    const key = id * 2 + (side < 0 ? 1 : 0);
    const actions = (g.actions ??= []);
    const shot = {
      id,
      side,
      alt,
      charge,
      start: g.time,
      length: p.cool,
      serial: g.shots,
      count: (actions[key]?.count || 0) + 1,
    };
    actions[key] = shot;
    // Publish the cannon shot only once its live projectile has the final radius.
    if (id !== 21) g.emit('fire', id, shot);
    const lock = assist || id === 11 ? aim(g, id === 11 ? 0.2 : 0.15) : null;
    const yaw = lock ? Math.atan2(lock.x - p.x, p.z - lock.z) : p.yaw;
    const pitch = lock ? Math.atan2(lock.y - p.y, dist(p, lock)) : p.pitch;
    if (id === 22) {
      ST.explode(g, { x: p.x, y: p.y, z: p.z, id }, w.blast, damage, false, null, 'nova');
      for (const b of g.bullets)
        if (b.enemy && dist(b, p) < w.blast) {
          b.life = 0;
          b.blast = 0;
        }
      g.emit('nova', p);
      return;
    }
    if (id === 15 || id === 16 || id === 19) {
      const v = direction(yaw, pitch),
        range = w.blast + (alt && id === 15 ? 1.8 : 0);
      for (const e of g.enemies) {
        const dx = e.x - p.x,
          dy = e.y - p.y,
          dz = e.z - p.z,
          d = dx * v.x + dy * v.y + dz * v.z;
        if (
          d < 0 ||
          d > range + e.r ||
          Math.hypot(dx - d * v.x, dy - d * v.y, dz - d * v.z) >
            e.r + 0.57 + d * (id === 19 ? 0.27 : id === 16 ? 0.16 : 0.31)
        )
          continue;
        if (e.hp <= 0 || g.map.trace(p, { x: dx, y: dy, z: dz }, 1) < 1) continue;
        const cut = Math.max(0.42, d - e.r * 0.79);
        const point = { x: p.x + v.x * cut, y: p.y + v.y * cut, z: p.z + v.z * cut };
        if (id === 16) {
          p.sawUntil = g.time + Math.max(0.095, p.cool * 1.24);
          p.sawMetal = e.t.family !== 'Bestie';
          g.emit('cut', point, p.sawMetal);
        }
        hit(g, e, damage, false, false, id, -1, point);
        if (id === 19) e.burn = 1.65;
      }
      const reach = g.map.trace(p, v, range);
      if (ST.coreDistance(g, p, v, reach) < reach) {
        if (id === 16) {
          p.sawUntil = g.time + 0.12;
          p.sawMetal = true;
          g.emit('cut', g.task, true);
        }
        ST.damageCore(g, damage);
      }
      if (id === 19) g.emit('flame', p, v, reach);
      return;
    }
    if (id === 0) {
      for (const e of g.enemies)
        if (
          dist(p, e) < w.blast + e.r &&
          Math.abs(p.y - e.y) < e.r + 2 &&
          (alt || (e.x - p.x) * Math.sin(yaw) - (e.z - p.z) * Math.cos(yaw) > 0)
        )
          hit(g, e, damage, false, false, id);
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
      if (!w.speed || (id === 9 && alt)) beam(g, v, w, damage);
      else {
        const speed = w.speed * (id === 21 ? 1 + charge * 0.76 : 1);
        const bolt = ST.launch(
          g,
          p,
          { x: v.x * speed, y: v.y * speed + (id === 8 ? 7 : id === 24 ? 5 + i * 2 : 0), z: v.z * speed },
          id,
          damage,
          false,
          w.blast * (alt ? 1.35 : 1),
        );
        if (bolt && id === 21) {
          bolt.radius = 0.53 + 0.79 * charge;
          g.emit('fire', id, shot);
        }
        if (bolt && id === 23) bolt.seek = i;
      }
    }
  }
  Object.assign(ST, { direction, hit, fire, aim, trigger, socket, surfaceMaterial });
})();
