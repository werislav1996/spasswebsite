'use strict';
(() => {
  const { level, player, field, dist, spawn, seed, clamp } = ST;
  function checkpoint(g) {
    const data = {
      id: g.id,
      area: g.area,
      score: g.score,
      kills: g.kills,
      shots: g.shots,
      hits: g.hits,
      time: g.time,
      best: g.best,
      p: g.p,
      rooms: g.map.rooms.map((r) => [r.open, r.found]),
      items: g.map.items.map((a) => !!a.taken),
      drops: g.map.items.filter((a) => a.slot !== undefined),
      log: g.log,
      difficulty: g.difficulty,
    };
    g.save = JSON.parse(JSON.stringify(data));
    g.emit('save', g.save);
  }
  function place(g, id, i, n, front = false) {
    const c = g.map.centres[g.area];
    for (let j = 0; j < 45; j++) {
      const a = front ? (i / n - 0.5) * 2.55 + g.rand() * 0.18 : i * 2.39996 + g.rand() * 1.4;
      const r = 25 + g.rand() * 19,
        x = c.x + Math.sin(a) * r,
        z = c.z - Math.cos(a) * r;
      if (g.map.legal(x, z, 1.55, g.area) && dist({ x, z }, g.p) > 13) return spawn(g, id, x, z);
    }
    return spawn(g, id, c.x, c.z - 18);
  }
  function training(g) {
    g.enemies.length = g.bullets.length = g.marks.length = 0;
    const c = g.map.centres[0];
    for (let i = 0; i < 7; i++) spawn(g, g.target, c.x + (i - 3) * 4, c.z - 4 - Math.abs(3 - i) * 2);
    g.target = (g.target + 1) % ST.types.length;
  }
  function wave(g) {
    const { m } = g.map,
      c = g.map.centres[g.area];
    g.round++;
    g.wave++;
    g.wait = 0;
    g.fighting = true;
    if (g.mode === 'lab') {
      training(g);
      return;
    }
    const rush = g.mode === 'rush',
      survive = g.mode === 'survival';
    const boss = rush
      ? 17 + g.round
      : survive
        ? g.round % 5 === 0
          ? 18 + ((g.round / 5 - 1) % 4)
          : null
        : g.area === 2 && g.wave === 3
          ? m.boss
          : null;
    if (boss != null) {
      spawn(g, boss, c.x, c.z - 16);
      g.say('boss', true);
      g.pending.push({ when: g.time + 3.7, who: 'lara', text: ST.types[boss].info });
    }
    const roster = survive ? Array.from({ length: Math.min(18, g.round + 5) }, (_, i) => i) : m.roster;
    const count = g.demo
      ? 46
      : rush
        ? 0
        : survive
          ? 16 + g.round * 8
          : boss != null
            ? 8
            : 12 + g.id * 2 + g.area * 5 + g.wave * 4;
    for (let i = 0; i < Math.min(count, g.limit - g.enemies.length); i++) {
      const tier = survive ? roster.length : Math.min(roster.length, 3 + g.area + g.wave - 1);
      const type = roster[(i + g.area + g.wave - 1) % tier];
      place(g, type, i, count, g.wave === 1 && g.round === 1);
    }
    if (g.mode === 'campaign' && g.wave > 1) {
      // Resupply the two field caches on the flanks between waves.
      for (const item of g.map.items)
        if (item.k === 10 && item.slot === undefined && Math.abs(c.z - item.z) < 45) item.taken = false;
    }
    if (survive || rush) {
      g.p.hp = Math.min(200, Math.max(100, g.p.hp + 25));
      g.p.armor = Math.max(45, g.p.armor);
      g.p.ammo = g.p.ammo.map((a, i) => Math.max(ST.supply[i] * 2, a));
      for (const a of g.map.items) a.taken = false;
    }
    g.emit('wave', g.wave);
  }
  function enter(g, i, restoring = false) {
    g.area = i;
    g.cleared = i;
    g.wave = 0;
    g.flow = field(g);
    g.hazard = 8;
    if (!restoring && i) {
      g.p.hp = Math.max(g.p.hp, 85);
      g.p.armor = Math.max(g.p.armor, 25);
      g.radio(['martin', 'diana', 'lara'][i], g.map.m.areas[i] + ' erreicht. Kontrollpunkt gespeichert.');
    }
    if (g.mode === 'campaign' && !g.demo) checkpoint(g);
    wave(g);
  }
  function game({ id = 0, mode = 'campaign', save, emit = () => {}, limit = 128, difficulty = 1, demo = false } = {}) {
    if (save) {
      id = save.id;
      difficulty = save.difficulty;
    }
    const map = level(id);
    const g = {
      id,
      mode,
      map,
      emit,
      limit,
      difficulty,
      demo,
      p: player(id, mode !== 'campaign' || demo),
      status: 'play',
      rand: seed(9231 + id),
      time: 0,
      world: 0,
      area: 0,
      cleared: 0,
      round: 0,
      serial: 0,
      score: 0,
      shots: 0,
      hits: 0,
      kills: 0,
      combo: 0,
      best: 0,
      streak: 0,
      enemies: [],
      bullets: [],
      marks: [],
      pool: [],
      grave: [],
      grid: new Map(),
      talk: 0,
      toast: 0,
      target: 0,
    };
    ST.communications(g);
    if (save) {
      const s = JSON.parse(JSON.stringify(save));
      for (const k of ['p', 'area', 'score', 'kills', 'shots', 'hits', 'time', 'best', 'log']) g[k] = s[k];
      s.rooms.forEach(([open, found], i) => Object.assign(map.rooms[i], { open, found }));
      map.items.push(...(s.drops || []));
      s.items.forEach((taken, i) => (map.items[i].taken = taken));
      g.round = g.area * 3;
    } else {
      g.radio('ted', ST.lines.start[demo ? 3 : id]);
      if (mode === 'campaign')
        g.pending.push({ when: 3.7, who: ['martin', 'diana', 'lara'][id % 3], text: map.m.intro });
    }
    enter(g, g.area, !!save);
    return g;
  }
  function objective(g) {
    if (g.mode === 'lab') return 'E  •  Zielgruppe wechseln';
    if (g.mode === 'rush') return 'Boss ' + g.round + ' / 4';
    if (g.mode === 'survival') return 'Überlebe Welle ' + g.round;
    if (g.cleared === 3) return 'Zum Portal  •  E für Abzug';
    if (!g.fighting && g.wave === 3) return 'Weiter zu ' + g.map.m.areas[g.area + 1];
    return g.map.m.areas[g.area] + '  •  Welle ' + g.wave + '/3';
  }
  function waypoint(g) {
    if (g.mode !== 'campaign') return null;
    if (g.cleared === 3) return g.map.exit;
    if (g.cleared > g.area) {
      const a = g.map.links[g.area];
      return { x: a.x, z: a.z - 22 };
    }
    if (g.enemies.length <= 5) return g.enemies.reduce((a, e) => (!a || dist(g.p, e) < dist(g.p, a) ? e : a), null);
    return null;
  }
  function update(g, input, dt) {
    if (g.status !== 'play') return;
    const p = g.p,
      world = dt * (p.power[6] ? 0.34 : 1);
    g.time += dt;
    g.world += world;
    g.talk -= dt;
    g.toast -= dt;
    g.streak -= dt;
    if (g.pending[0]?.when <= g.time) {
      const q = g.pending.shift();
      if (q.kind) g.say(q.kind, true);
      else g.radio(q.who, q.text);
    }
    ST.walk(g, input, dt);
    if (input.fire || input.alt || (input.auto && ST.aim(g, 0.135))) ST.fire(g, input.alt, input.assist);
    if (g.mode !== 'lab') ST.crowd(g, world);
    else g.enemies = g.enemies.filter((e) => e.hp > 0);
    ST.missiles(g, dt, world);
    if (g.status !== 'play' || g.mode === 'lab') return;
    if (g.fighting && g.enemies.length) {
      g.hazard -= world;
      if (g.hazard <= 0) {
        g.hazard = 11;
        if (g.id === 0 || g.id === 3) for (let i = 0; i < 4; i++) place(g, g.id === 0 ? 3 : 9, i, 4);
        else if (g.id === 1 || g.id === 5) {
          g.p.power[g.id === 1 ? 7 : 6] = 4;
          g.notice = g.id === 1 ? 'Rückenwind' : 'Steinuhr aktiviert';
          g.toast = 2;
        } else if (g.id === 6) for (let i = 0; i < 3; i++) place(g, 12, i, 3);
        else for (let j = -2; j <= 2; j++) g.marks.push({ x: p.x + j * 6, z: p.z, r: 4, t: 1.4 + j * 0.12 });
        g.emit('event', g.id);
      }
      return;
    }
    if (g.fighting) {
      g.fighting = false;
      g.dialogue();
      g.bullets.length = g.marks.length = 0;
      if (g.mode === 'rush' && g.round === 4) {
        g.status = 'won';
        return;
      }
      if (g.mode === 'campaign' && g.wave === 3) {
        g.cleared = g.area + 1;
        g.emit('gate');
      } else g.wait = g.mode === 'campaign' ? 4.5 : 5;
    }
    if (g.wait > 0) {
      g.wait -= dt;
      if (g.wait <= 0) wave(g);
    }
    if (g.mode === 'campaign' && g.area < 2 && g.cleared > g.area && p.z <= g.map.centres[g.area + 1].z + 47)
      enter(g, g.area + 1);
  }
  function demoInput(g, dt) {
    const p = g.p;
    const e = g.enemies.reduce((x, y) => (!x || dist(y, p) < dist(x, p) ? y : x), null);
    if (!e) return {};
    const delta = Math.atan2(e.x - p.x, p.z - e.z) - p.yaw;
    p.yaw += clamp(Math.atan2(Math.sin(delta), Math.cos(delta)), -3 * dt, 3 * dt);
    p.pitch += (Math.atan2(e.y - p.y, dist(p, e)) - p.pitch) * Math.min(1, dt * 9);
    return {
      fire: true,
      assist: true,
      s: 0.58 * Math.sin(g.time * 0.7),
      f: dist(e, p) > 16 ? 0.63 : -0.48,
      special: g.time > 6,
    };
  }
  Object.assign(ST, { game, update, wave, waypoint, objective, training, demoInput });
})();
