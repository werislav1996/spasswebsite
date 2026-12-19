// Stunt tour. Distances are metres, positive Y goes up. The classic competition
// is deliberately immutable so old recorded input streams remain playable.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const trig = node ? require('./physics.js') : root.TrialPhysics;
  const old = node ? require('./classic/tracks.js') : root.ClassicTrialData;
  const routes = node ? require('./courses.js') : root.TrialCourses;
  const bikes = old.bikes.map((bike, i) => ({
    ...bike,
    burst: [0.105, 0.065, 0.08, 0.015, 0.045, 0][i],
    sprint: ['1,76', '1,47', '1,28', '1,17', '1,35', '1,35'][i],
  }));
  const paints = ['#f0bb6b', '#a3dd28', '#f9d343', '#99d9fa', '#007ed4', '#ff4359', '#fb69c1', '#2bf3e2'];
  const rewards = [
    'Werkstattschlüssel',
    'Flammenblech',
    'Warnleuchte',
    'Gipfelfahne',
    'Rettungsring',
    'Lieferbox',
    'Neonflügel',
    'Siegerkrone',
  ];
  // Plain segment = material + length + optional rise. ! denotes a bonus zone.
  // f marks a restart apron, g a gap, l a loop, ^ a split landing.
  function build(id, [hint, goal, rule, road]) {
    const source = old.tracks[id],
      { world, level, name } = source;
    const parts = [],
      cps = [{ x: 0, y: 0 }],
      loops = [],
      forks = [],
      zones = [];
    let x = -5,
      y = 0,
      distance = -5;
    function add(type, len, rise = 0, attrs = {}) {
      const part = { type, x, y, X: x + len, Y: y + rise, idx: parts.length, ...attrs };
      parts.push(part);
      if (part.star) {
        part.star = 1 << zones.length;
        zones.push(part);
      }
      x += len;
      y += rise;
      distance += Math.hypot(len, rise);
      return part;
    }
    function split(gap, drop, star) {
      // The nose has to clear the lip. Both ways converge on the same surface.
      const start = x,
        base = y,
        mark = parts.length,
        dist = distance;
      const fork = { x: x + gap, y: base + drop, exit: x + gap + 12, merge: x + gap + 23, id: forks.length };
      forks.push(fork);
      const lower = { fork: fork.id, lane: -1 },
        upper = { fork: fork.id, lane: 1 };
      add('c', gap + 3, -3.6, lower);
      const lowerMat = add(world === 5 ? 'z' : world === 3 ? 'i' : 't', 9, 0, lower);
      add('s', 11, 3.6, lower);
      const end = x;
      x = fork.x;
      y = fork.y;
      distance = dist + gap;
      const upperMat = add(['k', 's', 'w', 'r', 'k', 'k', 's', 's'][world], 6, 0, { ...upper, star });
      // Two physical landing strips, one objective bit and one saved star.
      if (star && rule === 'forkLanding') lowerMat.star = upperMat.star;
      add(world === 5 ? 'b' : 's', 6, 0, upper);
      add('s', end - x, -drop, upper);
      fork.from = mark;
      fork.to = parts.length;
    }
    add('c', 5);
    for (const token of road.trim().split(/\s+/)) {
      const match = token.match(/^(!?)([a-z^]?)([\d.]+)(?::([-\d.]+))?(?:@([-\d.]+))?$/);
      if (!match) throw Error(name + ' / ' + token);
      const [, bonus, type = 'c', len, rise, rate] = match,
        n = +len,
        h = +(rise || 0);
      const extra = { star: !!bonus };
      if (rate !== undefined) extra.rate = +rate;
      if (type === 'g') {
        x += n;
        y += h;
        distance += n;
        continue;
      }
      if (type === '^') {
        split(n, h, extra.star);
        continue;
      }
      if (type === 'f') {
        cps.push({ x: x + 2, y });
        add('c', n);
        continue;
      }
      if (type === 'l') {
        const cx = x,
          cy = y + n,
          loop = loops.length;
        loops.push({ x, y, r: n });
        for (let j = 1; j <= 72; j++) {
          const a = (j * Math.PI) / 36;
          add('l', cx + n * trig.sin(a) - x, cy - n * trig.cos(a) - y, { loop, j });
        }
        continue;
      }
      if (type === 'o') {
        y += h;
        x += n * 0.17;
        distance += n * 0.34;
        add(type, n * 0.66, 0, { rate: 1.1 + level * 0.09, ...extra });
        x += n * 0.17;
        continue;
      }
      add(type || 'c', n, h, extra);
    }
    const end = { x, y },
      metres = Math.round(distance);
    add('c', 45);
    const par = routes.par[id];
    const limits = [3.1, 1.95, 1.33, 1].map((m, k) => [
      Math.ceil(par * m * 100 - 1e-8) / 100,
      [9 + level, 4 + Math.floor(level / 2), 1 + (level > 2), 0][k],
    ]);
    // Height envelope for the kill plane, camera and scenery. A deep valley
    // must not count as a crash. Gaps follow the lower adjacent landing.
    const floor = [],
      high = [];
    for (const p of parts) {
      if (p.type === 'l') continue;
      for (let j = Math.max(0, Math.floor(p.x)); j <= Math.ceil(p.X); j++) {
        const h = p.y + (p.Y - p.y) * Math.max(0, Math.min(1, (j - p.x) / (p.X - p.x)));
        floor[j] = Math.min(floor[j] ?? Infinity, h);
        high[j] = Math.max(high[j] ?? -Infinity, h);
      }
    }
    for (let j = 0; j < floor.length; j++)
      if (floor[j] == null) {
        let k = j + 1;
        while (k < floor.length && floor[k] == null) k++;
        floor[j] = Math.min(floor[j - 1] ?? 0, floor[k] ?? 0);
        high[j] = high[k] ?? floor[j];
      }
    const bins = [];
    for (const p of parts)
      for (
        let i = Math.floor((Math.min(p.x, p.X) - 5) / 5);
        i <= Math.floor((Math.max(p.x, p.X) + 5) / 5);
        i++
      )
        (bins[i] ??= []).push(p);
    if (!zones.length) throw Error(name + ' has no objective');
    return {
      id,
      name,
      world,
      level,
      info: hint,
      goal,
      rule,
      parts,
      loops,
      cps,
      end,
      distance: metres,
      limits,
      version: 2,
      zones,
      forks,
      floor,
      high,
      bins,
      all: (1 << zones.length) - 1,
    };
  }
  const tracks = old.tracks.map((t, i) => build(i, routes[i]));
  const skills = [
    ['wheelie', 'Hinterradheld', 'Längster Wheelie', 'm'],
    ['jump', 'Weitsprung', 'Weitester gelandeter Sprung', 'm'],
    ['back', 'Rückwärtsgang', 'Weitester gelandeter Rückwärtssalto', 'm'],
    ['balance', 'Stillstand', 'Auf der markierten Wippe halten', 's'],
    ['slow', 'Schneckentempo', 'So lange wie möglich zwischen 0,18 und 2,2 m/s fahren', 's'],
    ['tricks', 'Kunstflug', 'So viele Saltos wie möglich', '×'],
    ['precision', 'Punktlandung', 'Mit der Rahmenmitte im Feld landen und sturzfrei ins Ziel fahren.', 'Punkte'],
    ['braking', 'Bremsfenster', 'Mit mindestens 8 m/s aufs Eis. Danach im Feld 0,4 s stillstehen.', 'Punkte'],
  ];
  function arena(i) {
    const [id, name, info] = skills[i],
      parts = [];
    let x = -6,
      y = 0,
      target,
      gate;
    function add(d, h = 0, type = 's', extra = {}) {
      parts.push({ x, y, X: x + d, Y: y + h, type, idx: parts.length, ...extra });
      x += d;
      y += h;
    }
    if (i === 3) {
      add(14);
      add(4, 0, 'p', { amp: 0.42, rate: 2.2 });
      add(44);
    } else if ([1, 2, 5].includes(i)) {
      add(26);
      for (let n = 0; n < 16; n++) {
        add(6, 3.6, 'w');
        x += 5;
        y -= 3.6;
        add(31);
      }
    } else if (id === 'precision') {
      add(21);
      add(4, 1.8, 'w');
      x += 3;
      y -= 1.8;
      add(30);
      target = { center: 27.2, radius: 1.4 };
    } else if (id === 'braking') {
      add(14);
      add(6, 1, 'w');
      add(4, 0, 'c');
      add(6, -1, 'w');
      gate = x;
      add(6, 0, 'i');
      add(24);
      target = { center: 34.5, radius: 2 };
    } else add(720);
    return {
      id: 'skill-' + id,
      skill: id,
      version: target ? 2 : undefined,
      name,
      info,
      world: i === 3 ? 2 : id === 'braking' ? 3 : 7,
      level: i,
      parts,
      cps: [{ x: 0, y: 0 }],
      end: { x: x - 4, y },
      loops: [],
      balance: i === 3,
      target,
      gate,
    };
  }
  const api = { ...old, bikes, tracks, paints, rewards, skills, arena };
  if (node) module.exports = api;
  else root.TrialData = api;
})(globalThis);
