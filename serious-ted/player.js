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
      weapon: all ? 6 : 17,
      charge: 0,
      spin: 0,
      zoom: false,
      altDown: false,
      hand: 1,
      cycleTime: 0,
      owned: weapons.map(
        (_, i) =>
          all ||
          i < 2 ||
          i === 15 ||
          i === 17 ||
          (i !== 22 && ST.missions.slice(0, id).some((m) => m.loot.includes(i) || m.cache.includes(i))),
      ),
      ammo: supply.map((n, i) => (i === 7 && all ? 1 : n * 2)),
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
    g.drawnAt = g.time;
    g.drawnAfter = g.shots;
    p.sawUntil = p.sawLoad = p.sawRPM = 0;
    p.sawGas = p.sawMetal = false;
    p.previous = p.weapon;
    p.weapon = id;
    p.charge = p.spin = p.cycleTime = 0;
    p.zoom = false;
    p.swap = 0.16;
    p.select = 0.93;
    p.cool = 0.09;
    p.kick = p.flash = 0;
    g.emit('swap', id);
  }
  function cycle(g, sign) {
    for (let i = 1; i <= weapons.length; i++) {
      const id = (g.p.weapon + i * sign + weapons.length) % weapons.length;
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
      if (gun === 22) p.ammo[7] = Math.min(2, p.ammo[7] + 1);
      else if (pool >= 0) p.ammo[pool] += supply[pool];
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
    for (const r of g.map.rooms) {
      if (r.passage && r.found && dist(p, r) < 4.6) {
        const other = g.map.rooms[1 - r.id];
        other.open = true;
        p.x = other.door.x - other.side * 2;
        p.z = other.z;
        p.y = 1.68 + g.map.height(p.x, p.z);
        p.yaw = (other.side * Math.PI) / 2;
        p.vx = p.vy = p.vz = 0;
        g.emit('gate');
        g.notice = g.id === 2 ? 'Falltür · Gegenüberliegende Grabkammer' : 'Geheimgang · Andere Talseite';
        g.toast = 2;
        return;
      }
    }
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
    p.cycleTime += dt;
    p.kick *= Math.exp(-dt * 14);
    for (const k in p.power) if ((p.power[k] -= dt) <= 0) delete p.power[k];
    const f = input.f || 0,
      s = input.s || 0,
      m = Math.hypot(f, s),
      v = (13.7 * (p.power[7] ? 1.65 : 1) * (p.power[9] ? 1.24 : 1)) / Math.max(1, m);
    const floor = g.map.height(p.x, p.z) + 1.68,
      grounded = p.y <= floor + 0.02;
    if (input.jump && grounded) {
      p.vy = 9.3;
      g.emit('jump');
    }
    const mix = !grounded ? Math.min(1, dt * 6) : g.id === 4 && g.area === 1 ? Math.min(1, dt * 9) : 1;
    p.vx += ((sn * f + cs * s) * v - p.vx) * mix;
    p.vz += ((sn * s - cs * f) * v - p.vz) * mix;
    if (g.id === 6 && Math.abs(p.x - g.map.centres[g.area].x) < 4 && grounded) p.vz -= 4;
    if (p.launchTime > 0) {
      p.launchTime -= dt;
      p.vx = p.launch;
      p.vz = 0;
    }
    move(g, p, p.vx * dt, p.vz * dt);
    p.vy -= 24 * g.gravity * dt;
    const landing = g.map.height(p.x, p.z) + 1.68;
    p.y = Math.max(landing, grounded && p.vy <= 0 && Math.abs(floor - landing) < 0.48 ? landing : p.y + p.vy * dt);
    if (p.y === landing) {
      if (p.vy < -3) {
        p.landSpeed = -p.vy;
        p.landedAt = g.time;
      }
      p.vy = 0;
    }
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
          r: 10,
          t: 0.44 + 0.14 * (i + 2),
          friendly: true,
        });
    }
    for (const item of g.map.items)
      if (!item.taken && p.y - g.map.height(item.x, item.z) < 4.5 && dist(item, p) < 2.3 && pickup(g, item.k, item.g))
        item.taken = true;
    for (const r of g.map.rooms)
      if (r.open && !r.found && dist(p, r) < 5.5) {
        r.found = true;
        if (g.mode === 'campaign' && !g.demo) g.emit('found', g.id, r.id);
        g.score += 1500;
        pickup(g, [-1, 2, 9, 1, 4][r.id], r.reward);
        if (r.id === 1) p.armor = Math.max(150, p.armor);
        if (r.id === 2 && [1, 4, 5].includes(g.id)) p.power[6] = 10;
        if (r.id === 3) {
          p.vy = 12;
          p.launch = -r.side * (24 + g.id * 1.65);
          p.launchTime = 0.68;
        }
        if (r.id === 2 || r.id === 1)
          g.radio(
            r.who,
            [
              'Nur für Personal. Also auch für Katzen.',
              'Die Rechnung geht an die Geschäftsleitung.',
              'Alles im Massstab einer Portion.',
            ][r.id],
          );
        else g.say('secret', true);
        g.notice = 'Geheimnis  •  ' + r.name;
        g.toast = 3;
        if (r.id === 4 && g.mode === 'campaign') {
          const ambush = [
            [5, 5, 5],
            [0, 0, 0, 0, 0],
            [23, 23, 23, 23],
            [9, 2, 9, 2],
            [22, 22],
            [4, 4, 4],
            [17, 28],
            [24, 28, 24, 28],
          ][g.id];
          ambush.forEach((id, j) => ST.spawn(g, id, r.door.x - r.side * (9 + j * 1.6), r.z + Math.sin(j * 3.9) * 7));
        }
      }
  }
  Object.assign(ST, { player, equip, cycle, pickup, hurt, interact, walk });
})();
