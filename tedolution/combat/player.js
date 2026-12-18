import { weapons } from './arsenal.js';
import { distance, clamp, centre } from './space.js';

function nearest(s, limit, filter) {
  let best = null;
  for (const v of s.units) {
    if (!filter(v)) continue;
    const d = distance(s.player, v) - v.radius;
    if (d < limit && s.space.clear(centre(s.player), centre(v))) {
      limit = d;
      best = v;
    }
  }
  return best;
}
function interact(s, input) {
  const p = s.player;
  const ally = nearest(s, 2.6, (v) => v !== p && v.team === 'ted' && v.dead);
  const victim = nearest(
    s,
    3.15,
    (v) =>
      v.spec &&
      !v.dead &&
      !v.spec.boss &&
      Math.abs(v.y - p.y) < 1.9 &&
      (v.hp <= v.maxHp * 0.34 || v.stun > 0.6)
  );
  p.context = ally ? 'Wiederbeleben' : victim ? 'Finisher' : '';
  p.contextId = ally?.id || victim?.id || 0;
  if (!input.interact || s.previous.interact || p.dodge || p.melee) return;
  if (ally) {
    ally.dead = false;
    ally.hp = ally.maxHp * 0.61;
    ally.armor = 1;
    ally.burn = 0;
    ally.deathTimer = 0;
    ally.shield = 2;
    ally.stun = 0.34;
    p.context = '';
    s.event('revive', p, { target: ally });
  } else if (victim) {
    p.finisher = (p.blade - 12) * 2 + (victim.radius > 0.61 || victim.spec.elite ? 1 : 0);
    s.stagger(victim, 1.52);
    victim.reserved = true;
    p.yaw = Math.atan2(p.x - victim.x, p.z - victim.z);
    victim.yaw = p.yaw + Math.PI;
    p.combo = p.finisher % 2 ? 2 : 1;
    p.reload = 0;
    p.melee = 0.001;
    p.charge = 0;
    p.swing = {
      duration: p.finisher % 2 ? 1.06 : 0.88,
      contact: p.finisher % 2 ? 0.68 : 0.51,
      victim,
      done: false,
      contactHit: false,
    };
    p.context = '';
    p.immune = 1.15;
    s.event('finisher', p, { target: victim, variant: p.finisher, weapon: p.blade });
  }
}
function slash(s, input, dt) {
  const p = s.player,
    w = weapons[p.blade];
  if (!p.melee && !p.swingCD) {
    p.combo = p.hammerCharge ? 2 : p.comboTime ? (p.combo + 1) % 3 : 0;
    p.melee = 0.001;
    p.reload = p.charge = p.burst = 0;
    p.swing = {
      ...w.combo[p.combo],
      done: false,
      contactHit: false,
      ram: p.sprinting || (p.blade === 17 && p.combo === 0),
      riposte: p.counter > 0,
    };
    if (p.hammerCharge) {
      p.swing.scale *= 1 + p.hammerCharge * 0.74;
      p.swing.charged = p.hammerCharge;
      p.hammerCharge = 0;
    }
    if (p.swing.riposte) p.counter = 0;
    const v = nearest(
      s,
      w.range + 1,
      (u) =>
        u.spec &&
        !u.dead &&
        Math.abs(u.y - p.y) < 1.95 &&
        ((p.x - u.x) * Math.sin(p.yaw) + (p.z - u.z) * Math.cos(p.yaw) > 0 || p.swing.riposte)
    );
    if (v) p.yaw = Math.atan2(p.x - v.x, p.z - v.z);
    s.event('melee', p, { weapon: p.blade, combo: p.combo, target: v });
  }
  if (!p.melee) return;
  const a = p.swing;
  p.melee = Math.min(1, p.melee + dt / a.duration);
  if (p.melee < a.contact && a.ram) s.space.move(p, -Math.sin(p.yaw) * dt * 5, -Math.cos(p.yaw) * dt * 5);
  if (p.melee >= a.contact && !a.done) {
    a.done = true;
    if (a.victim) {
      const v = a.victim;
      v.reserved = false;
      if (!v.dead && s.space.clear(centre(p), centre(v))) {
        s.damage(v, p, v.maxHp * 10, { weapon: p.blade, melee: true, push: 12 });
        s.repair(p, 1);
      }
    } else {
      const heavy = p.blade === 13 && p.combo === 2;
      const range = heavy ? 5.8 + (a.charged || 0) * 2.2 : w.range;
      const amount =
        w.damage * a.scale * (a.riposte ? 2.3 : 1) * (a.ram ? 1.42 : 1) * (1 + s.buffs.melee * 0.18);
      for (const v of s.units) {
        if (!v.spec || v.dead || Math.abs(v.y - p.y) > 2.05) continue;
        const n = distance(p, v),
          dot = ((p.x - v.x) * Math.sin(p.yaw) + (p.z - v.z) * Math.cos(p.yaw)) / (n || 1);
        const arc = Math.min(Math.PI, Math.acos(a.arc) + Math.asin(Math.min(1, v.radius / (n || 0.001))));
        if (n > range + v.radius || dot < Math.cos(arc) || !s.space.clear(centre(p), centre(v))) continue;
        const waveOnly = heavy && n > w.range + v.radius;
        s.damage(v, p, amount, {
          weapon: p.blade,
          melee: true,
          push: a.push + (a.ram ? 4 : 0),
          blast: waveOnly,
          origin: waveOnly ? { x: p.x, y: p.y + 0.22, z: p.z } : undefined,
        });
      }
      s.shots.strike(p, p.blade, a.contactHit);
      if (heavy) s.event('explode', p, { y: p.y + 0.22, radius: range, weapon: 13 });
    }
  }
  if (p.melee >= 1) {
    p.melee = 0;
    p.finisher = -1;
    p.swing = null;
    p.comboTime = 0.89;
    p.swingCD = 0.055;
  }
}

function guns(s, input, dt) {
  const p = s.player,
    i = p.weapon,
    w = weapons[i];
  if (i >= 12) return;
  if (
    !p.reload &&
    w.mag &&
    p.rounds[i] < w.mag &&
    p.stock[i] &&
    (input.reload || (input.autoReload !== false && !p.rounds[i]))
  ) {
    p.reload = 0.001;
    p.burst = 0;
    s.event('reload', p, { weapon: i });
  }
  if (p.reload) {
    p.reload += (dt * (1 + s.buffs.reload * 0.2)) / w.reload;
    if (p.reload >= 1) {
      const rounds = Math.min(w.mag - p.rounds[i], p.stock[i]);
      p.stock[i] -= rounds;
      p.rounds[i] += rounds;
      p.reload = 0;
    }
    return;
  }
  const charging = i === 3 || (i === 11 && input.aim);
  if (i === 6) p.spin = clamp(p.spin + (input.fire ? dt * 1.8 : -dt * 1.3), 0, 1);
  if (p.locked[i] || p.cooldown) return;
  if (charging && input.fire && p.charge < 1) {
    p.charge = clamp(p.charge + dt * (i === 3 ? 0.85 : 1.58), 0.001, 1);
    return;
  }
  if (!input.fire && !p.charge && !p.burst) return;
  if ((i === 6 && p.spin < 0.42) || (i === 10 && s.previous.fire)) return;
  if (w.mag && !p.rounds[i]) {
    if (!s.previous.fire) s.event('empty', p, { weapon: i });
    p.burst = 0;
    return;
  }
  if (i === 2 && !p.burst) p.burst = 3;
  if (w.mag) p.rounds[i]--;
  if (w.heat) {
    p.temps[i] = Math.min(1, p.temps[i] + w.heat * (1 + p.charge));
    if (p.temps[i] >= 1) {
      p.locked[i] = true;
      s.event('empty', p, { weapon: i, heat: true });
    }
  }
  s.shots.shoot(input, p.charge);
  p.charge = 0;
  const interval =
    (i === 2 ? (--p.burst ? 0.072 : 0.356) : 1 / w.rate / (i === 6 ? p.spin : 1)) / (1 + s.buffs.rate * 0.13);
  p.cooldown = Math.max(0, interval - (charging || i === 10 ? 0 : p.fireCarry));
}

function move(s, input, dt) {
  const p = s.player;
  let x = input.mx || 0,
    z = input.mz || 0;
  const mag = Math.hypot(x, z);
  if (mag > 1) {
    x /= mag;
    z /= mag;
  }
  p.sprinting = !!input.sprint && !p.aim && !p.melee && !p.block && !input.fire && mag > 0.5;
  const pace = p.dodge
    ? 0
    : p.melee
      ? 1.05
      : p.sprinting
        ? 7.05
        : p.block
          ? 1.68
          : p.aim
            ? 2.4
            : input.fire && (p.weapon === 1 || p.weapon === 6)
              ? 1.56
              : 4.14;
  const smooth = 1 - Math.exp(-dt * (mag ? 13 : 18));
  p.vx += (x * pace - p.vx) * smooth;
  p.vz += (z * pace - p.vz) * smooth;
  if (!p.dodge && !p.dodgeCD && !p.melee && !p.vault && input.dodge && !s.previous.dodge) {
    p.dodge = 0.001;
    p.perfect = false;
    p.dodgeCD = 0.92;
    p.reload = p.charge = p.burst = p.hammerCharge = 0;
    p.rollX = mag > 0.15 ? x / mag : Math.sin(p.yaw);
    p.rollZ = mag > 0.15 ? z / mag : Math.cos(p.yaw);
    s.event('dodge', p);
  }
  if (p.dodge) {
    p.dodge += dt / 0.55;
    const speed = 5.15 + Math.sin(p.dodge * Math.PI) * 5.7;
    s.space.move(p, p.rollX * speed * dt, p.rollZ * speed * dt);
    if (p.dodge >= 1) p.dodge = 0;
    return;
  }
  const b = s.space.contact(p.x + p.vx * 0.076, p.z + p.vz * 0.076, p.radius, p.y);
  if (!p.vault && b && b.h <= 1.32 && mag > 0.4 && !p.melee) {
    p.vault = 0.001;
    p.vaultHeight = b.h + 0.25;
    p.vaultX = x;
    p.vaultZ = z;
  }
  if (p.vault) {
    p.vault = Math.min(1, p.vault + dt / 0.67);
    p.lift = p.vaultHeight * Math.min(1, Math.sin(Math.PI * p.vault) * 2.7);
    s.space.move(p, p.vaultX * 6.7 * dt, p.vaultZ * 6.7 * dt);
    if (p.vault === 1) {
      p.lift = 0;
      p.vault = 0;
      s.space.place(p, p.x, p.z);
    }
  } else if (p.finisher < 0) s.space.move(p, p.vx * dt, p.vz * dt);
}

export function controlTed(s, dt, input) {
  const p = s.player;
  p.god = !!input.god;
  if (p.stun > 0) return;
  const previousYaw = p.yaw;
  if (!p.melee) p.yaw = input.yaw ?? p.yaw;
  p.turn = clamp((p.yaw - previousYaw) / dt, -4, 4);
  p.aim = !!input.aim && !p.melee && !p.dodge;
  const block = !!input.block && !p.melee && !p.dodge;
  p.parryAge = block ? (p.block ? p.parryAge + dt : 0) : 99;
  p.block = block;
  for (const i of [3, 11]) {
    const cool = p.locked[i] ? 0.35 : i === p.weapon && input.fire ? 0 : 0.23;
    p.temps[i] = Math.max(0, p.temps[i] - dt * cool);
    if (p.temps[i] < 0.18) p.locked[i] = false;
  }
  if (input.slot >= 0 && input.slot <= 2 && input.slot !== s.previous.slot && !p.melee) {
    p.weapon = [p.primary, p.side, p.blade][input.slot];
    p.reload = p.charge = p.burst = p.spin = p.hammerCharge = 0;
    p.cooldown = Math.min(0.22, p.cooldown);
    p.fireCarry = 0;
  }
  interact(s, input);
  move(s, input, dt);
  if (p.dodge || p.vault) return;
  // Large bosses hold their ground. Resolve overlap after their dash and before
  // testing a contact, otherwise Ted can walk inside a boss and lose his aim.
  for (const v of s.units)
    if (v.spec?.boss && !v.dead) {
      const n = distance(p, v),
        required = v.radius + p.radius;
      if (n >= required) continue;
      const dx = n > 0.001 ? (p.x - v.x) / n : Math.sin(p.yaw),
        dz = n > 0.001 ? (p.z - v.z) / n : Math.cos(p.yaw);
      s.space.move(p, dx * (required - n), dz * (required - n));
    }
  if (input.heal && !s.previous.heal && p.medkits && p.hp < p.maxHp) {
    p.hp = Math.min(p.maxHp, p.hp + 52);
    p.medkits--;
    s.event('heal', p);
  }
  if (input.special && !s.previous.special && !p.specialCD) {
    p.specialCD = 35 / (1 + s.buffs.special * 0.2);
    for (const a of s.squad)
      if (!a.dead) {
        a.shield = 3;
        s.repair(a, 1);
      }
    s.shots.blast(p, centre(p), 9, 190, 19);
    s.event('special', p);
  }
  if (input.grenade && !s.previous.grenade && p.grenades && !p.melee) {
    p.grenades--;
    s.shots.shoot(input, 0, true);
  }
  const trigger = input.melee || (p.weapon >= 12 && input.fire);
  if (!p.melee && !p.swingCD && p.blade === 13 && input.aim && trigger) {
    p.hammerCharge = clamp((p.hammerCharge || 0) + dt * 0.9, 0, 1);
    p.charge = p.hammerCharge;
    p.reload = p.burst = 0;
    if (p.charge < 1) return;
  }
  if (p.melee || trigger || p.hammerCharge) slash(s, input, dt);
  else if (!p.block) guns(s, input, dt);
}
