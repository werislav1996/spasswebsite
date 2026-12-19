// The simulation owns cells and time. No DOM, drawing, sound or wall clock.
(function () {
  'use strict';
  const { levels, mazes } = typeof module !== 'undefined' ? require('./levels.js') : window.TedLevels;
  const directions = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
  const speeds = [230, 175, 135, 104, 78];
  const foods = [
    ['Fischli', 1, 10, 'Mampf!'],
    ['Thunfischdose', 3, 30, 'Dreifache Portion!'],
    ['Goldfisch', 1, 100, 'Goldrausch!'],
    ['Burger', 4, 40, 'Extra Käse!'],
    ['Katzenminze', 1, 20, 'Zoomies!'],
    ['Eisfisch', 1, 20, 'Zeitlupe!'],
    ['Diätfutter', -2, 20, 'Bauch eingezogen!'],
    ['Mysteriöse Dose', 1, 25, 'Überraschung!'],
    ['Milchschale', 1, 20, 'Milchschild!'],
  ];
  const meters = (cat) => cat.body.length - 2;
  const mod = (v, n) => (v + n) % n;
  const xy = (s, id) => [id % s.n, Math.floor(id / s.n)];
  const at = (s, x, y) => y * s.n + x;
  function eachCell(s, rect, fn) {
    for (let y = rect.y; y < rect.y + rect.h; y++)
      for (let x = rect.x; x < rect.x + rect.w; x++) fn(at(s, x, y));
  }
  function kitten(s, x, y, dir) {
    return {
      body: [0, 1, 2].map((i) => at(s, x - i * directions[dir][0], y)),
      dir,
      turns: [],
      links: [],
      growth: 0,
      score: 0,
      eaten: 0,
      shield: 0,
      fat: 0,
      rush: 0,
      slow: 0,
      dead: null,
      motion: null,
    };
  }
  function create({
    mode = 'classic',
    speed = 1,
    maze = 1,
    size = 17,
    level = 0,
    random = Math.random,
  } = {}) {
    const mission = mode === 'campaign' ? levels[level] : null;
    const n = mode === 'classic' ? size : 17;
    const s = {
      mode,
      n,
      level,
      mission,
      speed,
      random,
      wrap: mode === 'wrap',
      cats: [],
      ticks: 0,
      ms: 0,
      status: 'playing',
      events: [],
      walls: new Set(),
      terrain: new Map(),
      food: new Map(),
      pads: new Set(),
      gates: [],
      exit: null,
      portals: [],
      movers: [],
      blocks: [],
      floor: [],
      served: 0,
      fishIndex: 0,
      winner: null,
    };
    const cell = ([x, y]) => at(s, x, y);
    const mover = (m) => {
      const pos = at(s, m.x, m.y);
      return { ...m, progress: 0, sign: 1, from: pos, pos, turning: false };
    };
    const mid = Math.floor(n / 2);
    if (mode === 'duo') s.cats = [kitten(s, 4, mid - 2, 0), kitten(s, n - 5, mid + 2, 2)];
    else s.cats = [kitten(s, mid - 1, mid, 0)];
    if (s.wrap) s.blocks = mazes[maze][1].map(([x, y, w, h]) => ({ kind: 'maze', x, y, w, h }));
    if (mission) {
      s.blocks = mission.blocks;
      s.floor = mission.floor || [];
      s.pads = new Set(mission.pads?.map(cell));
      s.gates = (mission.gates || []).map(({ letter, pad, cells }) => ({
        letter, pad: cell(mission.pads[pad]), cells: cells.map(cell), state: 'closed',
      }));
      if (mission.exit) s.exit = cell(mission.exit);
      s.portals = mission.portals?.map(cell) || [];
      s.movers = (mission.movers || []).map(mover);
      mission.fish?.forEach((p) => s.food.set(cell(p), 0));
    }
    if (mode === 'chaos') {
      s.portals = [
        [2, 2],
        [14, 14],
      ].map(cell);
      s.movers = [
        { type: 'bot', x: 2, y: 5, dx: 1, dy: 0, range: 12 },
        { type: 'ball', x: 12, y: 7, dx: 0, dy: 1, range: 6 },
        { type: 'bot', x: 10, y: 12, dx: -1, dy: 0, range: 8 },
      ].map(mover);
    }
    for (const b of s.blocks) eachCell(s, b, (id) => s.walls.add(id));
    for (const b of s.floor) eachCell(s, b, (id) => s.terrain.set(id, b.kind));
    if (mode === 'classic' || s.wrap) s.food.set(at(s, mid + 3, mid), 0);
    if (mode === 'duo') s.food.set(cell([8, 8]), 0);
    refill(s);
    return s;
  }
  function occupied(s) {
    return new Set([
      ...s.walls,
      ...s.food.keys(),
      ...s.pads,
      ...s.gates.flatMap((gate) => [gate.pad, ...gate.cells]),
      ...s.portals,
      s.exit,
      ...s.movers.map((m) => m.pos),
      ...s.cats.flatMap((c) => c.body),
    ]);
  }
  function free(s) {
    const busy = occupied(s);
    const cells = [];
    for (let i = 0; i < s.n * s.n; i++) if (!busy.has(i)) cells.push(i);
    return cells;
  }
  function timedFish(s, i, lead = 0) {
    const m = s.mission;
    if (!m?.timedFish?.[i] || s.ms + lead < (1000 * m.target * i) / m.timedFish.length) return null;
    return at(s, ...m.timedFish[i]);
  }
  function fishPreview(s) {
    // A cue for the next cell never occupies it or replaces the current meal.
    return timedFish(s, s.fishIndex + s.food.size, 1000);
  }
  function refill(s) {
    if (s.mission?.goal === 'collect') return;
    const count = s.mode === 'chaos' ? 4 : 1;
    if (s.food.size >= count) return;
    if (s.mission?.timedFish?.[s.fishIndex]) {
      const id = timedFish(s, s.fishIndex);
      // Wait for the last visible part of a departing tail or patrol as well.
      if (id === null || occupied(s).has(id)) return;
      if (s.cats.some((c) => c.motion?.cells.includes(id)) || s.movers.some((m) => m.from === id)) return;
      s.food.set(id, 0);
      return;
    }
    const cells = free(s);
    while (s.food.size < count && cells.length) {
      const index = Math.floor(s.random() * cells.length);
      const menu = s.mission?.menu;
      let kind = menu ? menu[s.served % menu.length] : 0;
      if (s.mode === 'chaos') {
        const offered = new Set(s.food.values());
        if (offered.has(0)) {
          const specials = foods.map((_, id) => id).filter((id) => !offered.has(id));
          kind = specials[Math.floor(s.random() * specials.length)];
        }
      }
      s.food.set(cells.splice(index, 1)[0], kind);
      s.served++;
    }
  }
  function enqueue(cat, dir) {
    const last = cat.turns.at(-1) ?? cat.dir;
    if (cat.turns.length >= 3 || !directions[dir] || (last - dir) % 2 === 0) return false;
    cat.turns.push(dir);
    return true;
  }
  function interval(s) {
    const cat = s.cats[0];
    return speeds[s.speed] * (cat.rush > s.ms ? 0.65 : cat.slow > s.ms ? 1.6 : 1);
  }
  function nextCell(s, from, dir) {
    const [x, y] = xy(s, from),
      [dx, dy] = directions[dir];
    if (!s.wrap && (x + dx < 0 || x + dx >= s.n || y + dy < 0 || y + dy >= s.n)) return -1;
    return at(s, mod(x + dx, s.n), mod(y + dy, s.n));
  }
  function steer(s, c) {
    const ground = s.terrain.get(c.body[0]);
    if (ground === 'ice') return c.dir;
    if (ground === 'belt' && c.dir !== 2) {
      // The belt carries Ted east. Drop turns invalidated by the forced direction.
      if (c.turns.length && c.turns[0] % 2 === 0) c.turns.shift();
      return 0;
    }
    return c.turns.shift() ?? c.dir;
  }
  function plan(s, c, dir) {
    const entry = nextCell(s, c.body[0], dir);
    const portal = s.portals.indexOf(entry);
    const to = portal === -1 ? entry : s.portals[1 - portal];
    const food = s.food.get(to);
    const gain = c.growth + (food === undefined ? 0 : foods[food][1]);
    const trim = Math.min(c.body.length - 2, Math.max(0, 1 - gain));
    const cause = entry < 0 ? 'wall' : s.walls.has(to) ? 'block' : null;
    return { dir, entry, to, food, trim, growth: Math.max(0, gain - 1), cause, portal: portal !== -1 };
  }
  function patrols(s) {
    for (const m of s.movers) {
      m.from = m.pos;
      if (s.ticks % (m.type === 'bot' ? 3 : 2)) continue;
      const step = m.progress + m.sign;
      const to = at(s, m.x + step * m.dx, m.y + step * m.dy);
      if (
        s.walls.has(to) ||
        s.food.has(to) ||
        s.movers.some((other) => other.pos === to) ||
        s.cats.some((c) => c.body.includes(to))
      ) {
        if (m.progress !== 0 && m.progress !== m.range) m.sign *= -1;
        m.turning = true;
        continue;
      }
      m.pos = to;
      m.progress = step;
      m.turning = step === 0 || step === m.range;
      if (m.turning) m.sign *= -1;
    }
  }
  function collisions(s, plans) {
    if (plans.length === 2) {
      const [a, b] = plans;
      if ((a.to === b.to && a.to >= 0) || (a.to === s.cats[1].body[0] && b.to === s.cats[0].body[0])) {
        a.cause = b.cause = 'head';
      }
    }
    // Both proposals see the same board. A stopped cat no longer vacates its tail.
    for (let pass = 0; pass < plans.length; pass++) {
      const claimed = s.cats.map((c, i) =>
        c.body.slice(0, c.body.length - (plans[i].cause ? 0 : plans[i].trim))
      );
      plans.forEach((p, i) => {
        if (p.cause) return;
        if (s.movers.some((m) => m.pos === p.to)) p.cause = 'mover';
        for (const id of [p.entry, p.to]) {
          if (claimed[i].includes(id)) p.cause = 'self';
          else if (claimed[1 - i]?.includes(id)) p.cause = 'other';
        }
      });
    }
  }
  function eat(s, c, p, i) {
    const kind = p.food;
    s.food.delete(p.to);
    c.eaten++;
    if (p.to === timedFish(s, s.fishIndex)) s.fishIndex++;
    c.score += foods[kind][2] * (s.speed + 1);
    const bonus = kind === 7 ? [2, 5, 8][Math.floor(s.random() * 3)] : kind;
    if (kind === 7 && bonus === 2) c.score += 100 * (s.speed + 1);
    if (bonus === 3) c.fat = s.ms + 6500;
    if (bonus === 4) {
      c.rush = s.ms + 4500;
      c.slow = 0;
    }
    if (bonus === 5) {
      c.slow = s.ms + 5500;
      c.rush = 0;
    }
    if (bonus === 8) c.shield = s.ms + 9000;
    s.events.push({ type: 'eat', i, kind, bonus, cell: p.to });
  }
  function pressGate(s, selected) {
    for (const gate of s.gates) {
      if (gate === selected) {
        gate.state = 'open';
        for (const id of gate.cells) s.walls.delete(id);
      } else if (gate.state === 'open') gate.state = 'waiting';
    }
  }

  // Closing is optional until Ted has a way back to a switch or the exit.
  // Respect forced turns and portals. The current body is a conservative
  // obstacle, so a tight curl can safely unroll before the shutter drops.
  function hasWayOut(s, gate) {
    const c = s.cats[0];
    const blocked = new Set([...s.walls, ...gate.cells, ...c.body.slice(1), ...s.movers.map((m) => m.pos)]);
    const queue = [[c.body[0], c.dir]], seen = new Set();
    for (let i = 0; i < queue.length; i++) {
      const [from, dir] = queue[i], floor = s.terrain.get(from);
      const options = floor === 'ice' ? [dir] : floor === 'belt' && dir !== 2 ? [0] :
        [dir, (dir + 1) % 4, (dir + 3) % 4];
      for (const d of options) {
        const entry = nextCell(s, from, d), p = s.portals.indexOf(entry);
        const to = p < 0 ? entry : s.portals[1 - p], key = to * 4 + d;
        if (entry < 0 || seen.has(key) || blocked.has(entry) || blocked.has(to)) continue;
        if (to === gate.pad || s.pads.has(to) || (!s.pads.size && to === s.exit)) return true;
        seen.add(key);
        queue.push([to, d]);
      }
    }
    return false;
  }

  function settleGates(s) {
    for (const gate of s.gates) {
      if (gate.state !== 'waiting') continue;
      // Include the interpolated tail for its last frame and leave a cell
      // of warning in front of the head. Never cut off half a paired gate.
      const busy = gate.cells.some((id) => s.cats.some((c) =>
        c.body.includes(id) || c.motion?.cells.includes(id) || nextCell(s, c.body[0], c.dir) === id
      ) || s.movers.some((m) => m.pos === id) || s.food.has(id));
      if (busy || !hasWayOut(s, gate)) continue;
      for (const id of gate.cells) s.walls.add(id);
      gate.state = 'closed';
    }
  }

  function objective(s) {
    const m = s.mission;
    if (!m) return '';
    switch (m.goal) {
      case 'length':
        return 'Wachse auf ' + m.target + ' m';
      case 'time': {
        const seconds = Math.ceil(Math.max(0, m.target - s.ms / 1000));
        if (!m.timedFish) return 'Überlebe noch ' + seconds + ' s';
        const n = m.timedFish.length;
        if (!s.ms) return m.target + ' s überleben · ' + n + ' Fischli';
        if (!seconds && s.fishIndex < n) return 'Zeit geschafft · Noch ' + (n - s.fishIndex) + ' Fischli';
        const time = seconds ? 'Noch ' + seconds + ' s' : 'Zeit geschafft';
        return time + ' · Fischli ' + s.fishIndex + '/' + n;
      }
      case 'collect':
        return 'Fischlis  ' + (m.target - s.food.size) + ' / ' + m.target;
      case 'switch':
        if (s.gates.length) {
          const active = s.gates.find((gate) => gate.state === 'open');
          const waiting = s.gates.some((gate) => gate.state === 'waiting');
          const goal = s.pads.size ? 'Schalter ' + (m.target - s.pads.size) + '/' + m.target : 'Zur Tür';
          return goal + (active ? ' · ' + active.letter + ' offen' + (waiting ? ' …' : '') : ' · A/B');
        }
        if (s.pads.size) return 'Schalter  ' + (m.target - s.pads.size) + ' / ' + m.target;
      // falls through
      case 'exit':
        return 'Erreiche die grüne Tür';
    }
  }
  function won(s) {
    const m = s.mission,
      c = s.cats[0];
    if (m?.timedFish) return s.ms >= 1000 * m.target && s.fishIndex === m.timedFish.length;
    if (s.cats.reduce((sum, c) => sum + c.body.length, 0) + s.walls.size === s.n * s.n) return true;
    if (!m) return false;
    if (m.goal === 'length') return meters(c) >= m.target;
    if (m.goal === 'time') return s.ms >= 1000 * m.target;
    if (m.goal === 'collect') return !s.food.size;
    return !s.pads.size && c.body[0] === s.exit;
  }
  function tick(s) {
    if (s.status !== 'playing') return;
    s.events = [];
    s.ms += interval(s);
    s.ticks++;
    patrols(s);
    const plans = s.cats.map((c) => plan(s, c, steer(s, c)));
    collisions(s, plans);
    plans.forEach((p, i) => {
      const c = s.cats[i];
      if (p.cause && c.shield > s.ms) {
        c.shield = 0;
        c.turns = [];
        s.events.push({ type: 'shield', i });
        // Brake for a tick and leave the player facing an open lane.
        for (const d of [mod(p.dir + 1, 4), mod(p.dir - 1, 4), c.dir]) {
          const test = plan(s, c, d);
          collisions(s, [test]);
          if (!test.cause) {
            c.dir = d;
            break;
          }
        }
        c.motion = null;
        return;
      }
      c.dir = p.dir;
      if (p.cause) {
        c.dead = p.cause;
        c.motion = null;
        return;
      }
      const old = c.body[0];
      const link = p.portal
        ? { entry: p.entry, dir: p.dir }
        : Math.abs(old - p.to) !== 1 && Math.abs(old - p.to) !== s.n
          ? { wrap: true, dir: p.dir }
          : null;
      const cells = [p.to, ...c.body],
        links = [link, ...c.links];
      c.motion = { cells, links, trim: p.trim };
      c.body = cells.slice(0, cells.length - p.trim);
      c.links = links.slice(0, c.body.length - 1);
      c.growth = p.growth;
      if (p.food !== undefined) eat(s, c, p, i);
      const first = s.pads.delete(p.to);
      const gate = s.gates.find((g) => g.pad === p.to);
      if (first) c.score += 50;
      if (gate) pressGate(s, gate);
      if (first || gate) s.events.push({ type: 'switch', i, letter: gate?.letter, first });
      if (p.portal) s.events.push({ type: 'portal', i });
    });
    settleGates(s);
    if (s.cats.some((c) => c.dead)) {
      s.status = 'lost';
      if (s.cats.length === 2) {
        const alive = s.cats.findIndex((c) => !c.dead);
        if (alive !== -1) {
          s.winner = alive;
          s.status = 'won';
        } else s.status = 'draw';
      }
    } else if (won(s)) {
      s.status = 'won';
      if (s.cats.length === 2) {
        const [a, b] = s.cats;
        if (a.score === b.score) s.status = 'draw';
        else s.winner = a.score > b.score ? 0 : 1;
      }
    } else refill(s);
  }
  const api = {
    create,
    interval,
    meters,
    foods,
    speeds,
    at,
    xy,
    free,
    enqueue,
    nextCell,
    objective,
    fishPreview,
    tick,
    directions,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else window.Snake = api;
})();
