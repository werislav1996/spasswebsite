'use strict';
(() => {
  const { clamp, supply, move, weapons, dist } = ST;
  function player(id, all = false) {
    return {
      x: 0,
      y: 1.68,
      z: 33,
      vx: 0,
      vz: 0,
      vy: 0,
      yaw: 0,
      pitch: 0,
      stride: 0,
      moving: 0,
      hp: 100,
      armor: 35,
      weapon: all ? 6 : 1,
      owned: weapons.map((_, i) => all || i < 2 || ST.missions.slice(0, id).some((m) => m.loot.includes(i))),
      ammo: supply.map((n) => n * 2),
      power: {},
      cool: 0,
      kick: 0,
      flash: 0,
      swap: 0,
      select: 0,
      air: 0,
      hurt: 0,
      hit: 0,
      grace: 0,
    };
  }
  function equip(g, id) {
    const p = g.p;
    if (!p.owned[id] || p.weapon === id) return;
    p.weapon = id;
    p.swap = 0.16;
    p.select = 0.93;
    p.cool = 0.09;
    p.kick = p.flash = 0;
    g.emit('swap', id);
  }
  function cycle(g, sign) {
    for (let i = 1; i <= 15; i++) {
      const id = (g.p.weapon + i * sign + 15) % 15;
      if (g.p.owned[id]) return equip(g, id);
    }
  }
  function pickup(g, k, gun = -1) {
    const p = g.p;
    if ((k === 0 && p.hp >= 100) || (k === 2 && p.armor >= 150)) return false;
    if (k === -1) {
      p.owned[gun] = true;
      equip(g, gun);
      const pool = weapons[gun].pool;
      if (pool >= 0) p.ammo[pool] += supply[pool];
    } else if (k === 0) p.hp = Math.min(100, p.hp + 40);
    else if (k === 1) p.hp = 200;
    else if (k === 2) p.armor = Math.min(150, p.armor + 50);
    else if (k === 10) p.ammo = p.ammo.map((v, i) => Math.max(v, Math.min(supply[i] * 6, v + supply[i])));
    else p.power[k] = k === 3 || k === 6 ? 10 : 16;
    g.notice = k < 0 ? weapons[gun].name : ST.powers[k];
    g.toast = 1.65;
    g.emit('pickup', k);
    g.say(k < 0 ? 'weapon' : k === 0 || k === 1 ? 'heal' : 'pickup');
    return true;
  }
  function hurt(g, amount, origin) {
    const p = g.p;
    if (p.power[3] || p.grace > 0 || g.mode === 'lab' || g.demo || g.status !== 'play') return;
    amount *= g.difficulty;
    const saved = Math.min(p.armor, Math.round(amount * 0.64));
    p.armor -= saved;
    p.hp = Math.max(0, p.hp - Math.ceil(amount - saved));
    p.hurt = 0.36;
    p.grace = 0.22;
    p.danger = Math.atan2(origin.x - p.x, p.z - origin.z);
    g.emit('hurt');
    if (p.hp < 33) g.say('hurt');
    if (!p.hp) g.status = 'lost';
  }
  function interact(g) {
    const p = g.p;
    for (const r of g.map.rooms)
      if (!r.open && dist(p, r.door) < 4.5 && Math.abs(p.z - r.z) < 3.5) {
        r.open = true;
        g.emit('door', r);
        g.notice = 'Geheimkammer offen';
        g.toast = 2;
        return;
      }
    if (g.mode === 'campaign' && g.cleared === 3 && dist(p, g.map.exit) < 5) g.status = 'won';
    if (g.mode === 'lab') ST.training(g);
  }
  function walk(g, input, dt) {
    const p = g.p,
      sn = Math.sin(p.yaw),
      cs = Math.cos(p.yaw);
    for (const k of ['cool', 'flash', 'swap', 'select', 'air', 'hurt', 'hit', 'grace']) p[k] = Math.max(0, p[k] - dt);
    p.kick *= Math.exp(-dt * 14);
    for (const k in p.power) if ((p.power[k] -= dt) <= 0) delete p.power[k];
    const f = input.f || 0,
      s = input.s || 0,
      m = Math.hypot(f, s),
      v = (13.7 * (p.power[7] ? 1.65 : 1) * (p.power[9] ? 1.24 : 1)) / Math.max(1, m);
    if (input.jump && p.y <= 1.68) {
      p.vy = 9.3;
      g.emit('jump');
    }
    const mix = p.y > 1.68 ? Math.min(1, dt * 6) : g.id === 4 && g.area === 1 ? Math.min(1, dt * 9) : 1;
    p.vx += ((sn * f + cs * s) * v - p.vx) * mix;
    p.vz += ((sn * s - cs * f) * v - p.vz) * mix;
    if (g.id === 6 && Math.abs(p.x - g.map.centres[g.area].x) < 4 && p.y === 1.68) p.vz -= 4;
    move(g, p, p.vx * dt, p.vz * dt);
    p.vy -= 24 * dt;
    p.y = Math.max(1.68, p.y + p.vy * dt);
    if (p.y === 1.68) p.vy = 0;
    p.moving = Math.min(1, m);
    p.stride += dt * 12 * p.moving;
    if (input.use) interact(g);
    if (input.special && !p.air) {
      p.air = g.mode === 'lab' ? 2 : 32;
      g.radio('diana', 'Luftraum frei. Köpfe runter, Schnurrhaare rein!');
      const target = ST.aim(g, 0.32) || { x: p.x + sn * 18, z: p.z - cs * 18 };
      for (let i = -2; i <= 2; i++)
        g.marks.push({
          x: target.x + cs * i * 6,
          z: target.z + sn * i * 6,
          y: 0,
          r: 10,
          t: 0.44 + 0.14 * (i + 2),
          friendly: true,
        });
    }
    for (const item of g.map.items)
      if (!item.taken && dist(item, p) < 2.3 && pickup(g, item.k, item.g)) item.taken = true;
    for (const r of g.map.rooms)
      if (r.open && !r.found && dist(p, r) < 5.5) {
        r.found = true;
        g.score += 1500;
        pickup(g, [-1, 5, 9, 1, 4][r.id], Math.min(14, g.map.m.loot[r.i] + 3));
        g.say('secret', true);
        g.notice = 'Geheimnis  •  ' + ST.secrets[r.id][0];
        g.toast = 3;
        if (r.id === 4) ST.spawn(g, 17, r.door.x - r.side * 6, r.z);
      }
  }
  Object.assign(ST, { player, equip, cycle, pickup, hurt, interact, walk });
})();
