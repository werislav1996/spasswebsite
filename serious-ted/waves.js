'use strict';
(() => {
  const { level, player, field, dist, spawn, seed, clamp } = ST;
  function checkpoint(g) {
    const data = {
      version: 2,
      survey: 3,
      round: g.round,
      keys: g.keys,
      gravity: g.gravity,
      protectedMartin: g.protectedMartin,
      // Only followers exist before beginSection. Save their combat state without
      // retaining references to the shared type table or pooled enemy object.
      followers: g.enemies.filter((e) => e.pursuing && e.hp > 0).map(({ t, ...other }) => other),
      switches: g.map.activated.map((t) => t !== undefined),
      ...(g.defended.length ? { defended: g.defended } : {}),
      ...(g.flight ? { flight: true } : {}),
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
  function place(g, id, i) {
    const c = g.map.centres[g.area];
    for (let j = 0; j < 45; j++) {
      const a = i * 2.39996 + g.rand() * 1.4;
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
    if (ST.types[g.target].boss) spawn(g, g.target, c.x, c.z - 12);
    else for (let i = 0; i < 7; i++) spawn(g, g.target, c.x + (i - 3) * 4, c.z - 4 - Math.abs(3 - i) * 2);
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
      ? ST.bosses[g.round - 1]
      : g.round % 5 === 0
        ? ST.bosses[(g.round / 5 - 1) % ST.bosses.length]
        : null;
    if (boss != null) {
      spawn(g, boss, c.x, c.z - 16);
      g.say('boss', true);
      g.pending.push({ when: g.time + 3.7, who: 'lara', text: ST.types[boss].info });
    }
    const roster = ST.types.filter((t) => !t.boss).slice(0, g.round + 5);
    const count = g.demo ? 46 : rush ? 0 : Math.min(16 + g.round * 8, g.limit - g.enemies.length);
    if (count) {
      const approach = ['advance', 'sides', 'ring', 'rear'][(g.round - 1) % 4];
      ST.enlist(
        g,
        count,
        roster.map((t) => t.id),
        approach,
      );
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
    if (i !== 1) g.flight = false;
    g.cleared = g.flight ? 2 : i;
    g.map.state.cleared = g.cleared;
    g.wave = 0;
    g.map.state.defended = g.defended;
    g.flow = field(g);
    g.hazard = 8;
    if (!restoring && i) {
      g.p.hp = Math.max(g.p.hp, 85);
      g.p.armor = Math.max(g.p.armor, 25);
      g.radio(['martin', 'diana', 'lara'][i], g.map.m.areas[i] + ' erreicht. Kontrollpunkt gespeichert.');
    }
    if (g.mode === 'campaign' && !g.demo) checkpoint(g);
    if (g.mode === 'campaign') ST.beginSection(g);
    else wave(g);
  }
  function game({ id = 0, mode = 'campaign', save, emit = () => {}, limit = 128, difficulty = 1, demo = false } = {}) {
    if (save) {
      id = save.id;
      difficulty = save.difficulty;
    }
    const map = level(id, mode);
    const g = {
      id,
      mode,
      map,
      emit,
      limit: clamp(limit, 1, 300),
      gravity: 1,
      keys: 0,
      protectedMartin: false,
      defended: [],
      flight: false,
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
      reserves: [],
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
      if (id === 2 && g.area === 2) {
        map.activated[1] = -2;
        for (let j = map.blocks.length - 1; j >= 0; j--) if (map.blocks[j].coffin) map.blocks.splice(j, 1);
      }
      const base = player(id);
      g.p = {
        ...base,
        ...g.p,
        charge: 0,
        zoom: false,
        altDown: false,
        spin: 0,
        sawUntil: 0,
        sawLoad: 0,
        sawRPM: 0,
        sawGas: false,
      };
      g.p.owned = base.owned.map((v, i) => g.p.owned[i] ?? v);
      g.p.ammo = base.ammo.map((v, i) => g.p.ammo[i] ?? v);
      g.gravity = s.gravity ?? (id === 7 && g.area > 0 ? 0.34 : 1);
      g.keys = s.keys ?? 0;
      g.protectedMartin = !!s.protectedMartin;
      if (map.stations.length && g.area > 0) {
        if (g.area === 2) g.defended = map.stations.map((a) => a.id);
        else if (Array.isArray(s.defended))
          g.defended = [...new Set(s.defended.filter((i) => Number.isInteger(i) && map.stations[i]))];
      }
      map.state.defended = g.defended;
      if (Array.isArray(s.switches))
        s.switches.forEach((on, i) => {
          if (on) map.activated[i] = -10;
        });
      g.cleared = g.area;
      for (const f of s.followers || []) {
        if (!ST.types[f.id] || ST.types[f.id].boss || !f.pursuing || !(f.hp > 0)) continue;
        const actor = spawn(g, f.id, f.x, f.z);
        if (actor) {
          Object.assign(actor, f, { t: ST.types[f.id], wind: 0, cool: Math.max(f.cool, 0.8), dash: 0, think: 0 });
          g.serial = Math.max(g.serial, actor.serial);
        }
      }
      g.flight = !!map.runways.length && g.area === 1 && s.flight === true;
      const legacy = s.version !== 2;
      const count = legacy ? map.legacyCount : map.items.length;
      // A v2 checkpoint can sit at the outer edge of a former arena.
      if (s.survey !== 3 && !legacy && g.area && ![5, 6].includes(id)) {
        const c = map.centres[g.area];
        g.p.x = map.links[g.area - 1].x;
        g.p.z = c.z + c.d / 2 - 5;
        g.p.y = map.height(g.p.x, g.p.z) + 1.68;
      }
      if (legacy || !map.legal(g.p.x, g.p.z, 0.45, g.flight ? 2 : g.area)) {
        const c = map.centres[g.area];
        if (g.area) {
          g.p.x = map.links[g.area - 1].x;
          g.p.z = c.z + c.d / 2 - 4;
        }
        g.p.y = map.height(g.p.x, g.p.z) + 1.68;
      }
      for (let i = 0; i < count; i++) map.items[i].taken = !!s.items[i];
      for (const [i, drop] of (s.drops || []).entries()) {
        drop.taken = !!(s.items[count + i] ?? drop.taken);
        if (legacy) drop.z -= 42 * clamp(Math.round(-drop.z / 132), 0, 2);
        if (!legacy && s.survey !== 3 && !map.legal(drop.x, drop.z, 0.3, 3)) {
          const c = map.centres[clamp(Math.round(-drop.z / 174), 0, 2)];
          drop.x = c.x;
          drop.z = c.z + 8;
        }
        map.items.push({ ...drop, key: map.items.length });
      }
      g.round =
        s.round ??
        ST.scripts[id]
          .slice(0, g.area)
          .flat()
          .filter((a) => a.kind === 'army' || a.kind === 'boss').length;
    } else {
      g.radio('ted', ST.lines.start[demo ? 3 : id]);
      if (mode === 'campaign')
        g.pending.push({ when: 3.7, who: ['martin', 'diana', 'lara'][id % 3], text: map.m.intro });
    }
    // The valley starts exactly on a terrace edge. Some WebGL renderers
    // stretch that floor across the view when both end vertices have w=0.
    // Step 2 cm into the overlap, including on old first-room saves.
    if (id === 1 && mode === 'campaign' && !g.area && g.p.z === map.floors[0].d / 2) g.p.z -= 0.02;
    enter(g, g.area, !!save);
    return g;
  }
  function objective(g) {
    if (g.mode === 'lab') return 'E  •  Zielgruppe wechseln';
    if (g.mode === 'rush') return 'Boss ' + g.round + ' / ' + ST.bosses.length;
    if (g.mode === 'survival') return 'Überlebe Welle ' + g.round;
    if (g.flight) return ST.hint(g);
    if (g.cleared === 3) return 'Zum Portal  •  E für Abzug';
    if (g.cleared > g.area)
      return g.map.m.areas[g.area + 1] + (g.enemies.length ? ' · Verfolger abschütteln' : ' · Durchgang offen');
    return ST.hint(g);
  }
  function waypoint(g) {
    if (g.mode !== 'campaign') return null;
    if (g.cleared === 3) return g.map.exit;
    if (g.task?.kind === 'defend' && g.task.started && g.task.reinforced && g.enemies.length <= 5)
      return g.enemies.reduce((a, b) => (dist(g.p, b) < dist(g.p, a) ? b : a), g.enemies[0] || g.task);
    if (g.task && !g.task.done) return g.task;
    if (g.cleared > g.area) {
      let a = g.map.links[g.area];
      for (const path of g.map.floors)
        if (path.link === g.area + 1 && Math.abs(path.x - g.p.x) < Math.abs(a.x - g.p.x)) a = path;
      return { x: a.x, z: a.z + (g.p.z > a.z + a.d / 2 + 3 ? a.d / 2 + 4 : -a.d / 2 - 3) };
    }
    if (g.enemies.length <= 5) return g.enemies.reduce((a, e) => (!a || dist(g.p, e) < dist(g.p, a) ? e : a), null);
    return null;
  }
  function guide(g, settings) {
    const goal = waypoint(g);
    if (!goal) return false;
    // Ordinary traversal is led by the scenery. Markers are available on demand,
    // when the player stops making progress or during a timed escape.
    if (g.guideUntil > g.time || settings?.guide === 2) return true;
    if (settings?.guide === 0) return false;
    if (g.task?.kind === 'escape') return true;
    const key = g.area + '/' + g.cursor + '/' + g.cleared + '/' + (goal.serial || goal.id || 0);
    const d = dist(g.p, goal);
    if (g.goalKey !== key || d < g.nearestGoal - 3) {
      g.nearestGoal = d;
      g.goalKey = key;
      g.lastProgress = g.time;
    }
    return g.time - g.lastProgress > 8;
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
    ST.trigger(g, input, dt);
    if (g.mode !== 'lab') ST.crowd(g, world);
    else {
      g.enemies = g.enemies.filter((e) => e.hp > 0);
      // Stationary lab targets still recover their pose and colour after a hit.
      for (const e of g.enemies) {
        e.flash = Math.max(0, e.flash - world);
        e.flinch = Math.max(0, e.flinch - world);
        e.ice = Math.max(0, e.ice - world);
      }
    }
    ST.missiles(g, dt, world);
    if (g.status !== 'play' || g.mode === 'lab') return;
    if (g.mode === 'campaign') ST.direct(g, input, dt);
    if (g.status !== 'play') return;
    if (g.fighting && g.enemies.length) {
      g.hazard -= world;
      if (g.hazard <= 0) {
        g.hazard = 11;
        if (g.mode === 'campaign' && g.id === 0 && g.area === 1)
          ST.pastureRun(g, Math.min(4, g.limit - g.enemies.length));
        else if (g.id === 0 || g.id === 3) for (let i = 0; i < 4; i++) place(g, g.id === 0 ? 3 : 9, i);
        else if (g.id === 1 || g.id === 5) {
          g.p.power[g.id === 1 ? 7 : 6] = 4;
          g.notice = g.id === 1 ? 'Rückenwind' : 'Steinuhr aktiviert';
          g.toast = 2;
        } else if (g.id === 6) for (let i = 0; i < 3; i++) place(g, 12, i);
        else for (let j = -2; j <= 2; j++) g.marks.push({ x: p.x + j * 6, z: p.z, r: 4, t: 1.4 + j * 0.12 });
        g.emit('event', g.id);
      }
      return;
    }
    if (g.mode === 'campaign') return;
    if (g.fighting) {
      g.fighting = false;
      g.dialogue();
      g.bullets.length = g.marks.length = 0;
      if (g.mode === 'rush' && g.round === ST.bosses.length) {
        g.status = 'won';
        return;
      }
      g.wait = 5;
    }
    if (g.wait > 0) {
      g.wait -= dt;
      if (g.wait <= 0) wave(g);
    }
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
  Object.assign(ST, { game, update, wave, enter, checkpoint, waypoint, guide, objective, training, demoInput });
})();
