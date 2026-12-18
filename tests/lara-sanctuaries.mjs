import { driver, harness } from './lara-route.mjs';
import { start, enter, heal } from '../lara-die-verlorene-dose/simulation.js';
import { pattern, combine } from '../lara-die-verlorene-dose/puzzles.js';
import { crossings } from '../lara-die-verlorene-dose/sanctuaries.js';
import { command } from '../lara-die-verlorene-dose/companion.js';

import { monasteryRoute } from './lara-monastery.mjs';
import { cavernsRoute } from './lara-caverns.mjs';
import { journeyRoute } from './lara-journey.mjs';
export function expedition(g, inventory) {
  if (g.level.custom) {
    if (g.s.id === 11) return monasteryRoute(g);
    if (g.s.id === 12) {
      cavernsRoute(g);
      return {
        id: 12,
        finds: g.s.found.length,
        areas: g.s.areas.length,
        solved: g.s.locks.filter((a) => a.done).length,
        hp: g.s.p.hp,
      };
    }
    return journeyRoute(g, inventory);
  }
  const { run, go, hit, jump, assert } = driver(g);
  const { s, level: l } = g,
    id = s.id,
    [a, b, c] = l.locks;
  const check = () => {
    if (s.p.hp < 75) heal(g, 'small') || heal(g, 'big');
  };
  const climb = (x, z, side = 1) => {
    go(x, z - 0.55 * side);
    hit('climb');
    run(185, { y: 1 });
    run(40);
    assert(s.p.ground && !s.p.climb, 'climb');
  };
  const activate = (q) => {
    const state = s.locks[q.k];
    go(q.x, q.z - 0.66);
    if (q.kind === 'symbols')
      for (const n of pattern(q.n)) {
        while (n !== state.dial) run(1, { turn: 1 });
        hit('symbols');
      }
    else for (let j = 0; j < (['gear', 'mirror'].includes(q.kind) ? q.n : 1); j++) hit(q.kind);
  };
  const block = (q) => {
    for (let j = 0; j < 3; j++) {
      go(q.x + j, q.z - 1.45);
      hit('block');
    }
    go(0, q.z - 1.45);
  };
  const cat = (q) => {
    go(q.hatch.x, q.z - 0.65);
    assert(command(g, 'press'), 'order');
    run(1050);
    assert(s.locks[q.k].pressed && s.locks[q.k].through, 'Ted ' + JSON.stringify(s.ted));
    go(0, q.z - 0.65);
  };
  const dive = (q) => {
    const z = q.start;
    go(0, z + 12, { crouch: true });
    run(85, { crouch: true });
    go(q.x, z + 12, { crouch: true });
    go(q.x, q.z, { crouch: true });
    run(40, { crouch: true });
    assert(s.p.dive && s.p.air < 100, 'air');
    hit('drain', { crouch: true });
    run(310);
    go(0, q.z);
    climb(0, z + 22);
    go(0, z + 24);
  };
  const gate = (q) => {
    check();
    go(q.gx, q.end - 2.35, { run: true });
    go(q.gx, q.end + 1.6, { run: true });
    assert(s.locks[q.k].done, 'lock ' + q.k);
    check();
  };
  const west = (back = false) => {
    go(-15, 17);
    go(-21, 17);
    if (back) {
      go(-29, 17);
      hit('key');
      go(-21, 17);
    } else {
      go(-21, 21);
      hit('relic');
      go(-21, 13);
      const use = { 9: 'lever2', 11: 'bell2', 13: 'cog', 14: 'half' }[id];
      if (use) hit(use);
      go(-21, 17);
    }
    go(-16, 17);
  };
  const crawl = l.items.find((o) => o.kind === 'relic' && o.k === 0);
  go(0, 5.5);
  go(crawl.x, 5.5);
  go(crawl.x, 2, { crouch: true });
  hit('relic', { crouch: true });
  go(crawl.x, 5.5, { crouch: true });
  go(0, 5.5);
  if (id !== 11) {
    go(-16, 6);
    west();
    go(-16, 6);
    go(0, 6);
  }
  if (id === 14) {
    go(13, 6);
    go(13, 22);
    go(10, 22);
    hit('half2');
    if (inventory) inventory();
    else assert(combine(g), 'crown');
    go(13, 22);
    go(13, 6);
  }
  const x = l.climbs.find((v) => v.z === 8).x;
  go(x, 6);
  climb(x, 8);
  go(x, 12.45);
  jump(x, 16.95);
  if (id === 11) {
    go(x, 18.4);
    hit('bell0');
  } else if (id !== 10) activate(a);
  go(x, 22.8);
  run(80);
  if (id === 10) {
    go(-16, 23.5);
    go(-16, 6);
    go(0, 6);
    dive(a);
  }
  if (id === 11) {
    go(-16, 23);
    west();
    go(-15, 23.8);
    go(9, 23.8);
    go(9, 17);
    hit('bell1');
    go(9, 23.8);
  }
  go(0, 24);
  gate(a);
  go(0, 34);
  go(16, 34);
  go(16, 43);
  go(20, 43);
  go(21, 39.3);
  climb(26, 40);
  go(29, 44);
  hit('relic');
  if (id === 10) {
    go(26, 42);
    hit('cog');
  }
  go(21, 43);
  run(58);
  go(16, 43);
  go(16, 53);
  go(0, 53);
  if ([9, 14].includes(id)) {
    go(0, 44);
    go(-12, 44);
    climb(-12, 48);
    go(-12, 56);
    hit('relic');
    go(-8, 56);
    run(55);
    go(0, 56);
  } else if ([11, 13].includes(id)) {
    go(0, 44);
    go(-12, 44);
    go(-12, 57);
    hit('relic');
    go(-8, 57);
    run(55);
    go(0, 56);
  } else {
    go(-11, 52.53);
    go(-11, 57, { crouch: true });
    hit('relic', { crouch: true });
    go(-11, 52.53, { crouch: true });
    go(0, 52.53);
  }
  if (id === 12) {
    go(16, 53);
    go(16, 35);
    go(0, 35);
    dive(b);
  } else {
    go(0, 40);
    if (['duet', 'block'].includes(b.kind)) block(b);
    if (b.hatch) cat(b);
    if (['gear', 'timer'].includes(b.kind)) activate(b);
    if (b.kind === 'timer') go(0, 43, { run: true });
    else go(0, 53);
  }
  gate(b);
  // Return for the key through the door the second mechanism just unsealed.
  go(b.gx, 57);
  go(0, 55);
  go(15, 55);
  go(15, 34);
  go(a.gx, 34);
  go(a.gx, 28);
  go(0, 24);
  go(-15, 23.5);
  west(true);
  go(-15, 23.5);
  go(0, 24);
  gate(a);
  go(15, 34);
  go(15, 55);
  go(0, 55);
  gate(b);
  go(0, 65);
  if (id === 12) {
    go(8, 65);
    hit('cog');
  }
  const mid = l.walls.find((v) => v.type === 'bridge' && v.z === 71);
  go(mid.x, 66.95);
  jump(mid.x, 71);
  jump(mid.x, 75.25);
  go(13, 75);
  climb(13, 78);
  go(14, 81);
  hit('relic');
  go(13, 75);
  run(65);
  go(0, 75);
  if (id === 13) {
    block(c);
    cat(c);
  } else if (id === 11) {
    go(-8, 74.7);
    activate(c);
    go(-8, 74.7);
    go(8, 74.7);
    go(8, 82);
    hit('lever2');
    go(8, 85.1);
    go(c.gx, 85.1);
  } else activate(c);
  gate(c);
  go(0, 90.3);
  for (const [j, x] of crossings[id - 9].entries()) jump(x, 92.8 + j * 3.7);
  jump(0, 110.4);
  hit('exit');
  assert(s.found.length === 5 && s.areas.length === 6, 'completion');
  return {
    id,
    finds: s.found.length,
    areas: s.areas.length,
    solved: s.locks.filter((v) => v.done).length,
    hp: s.p.hp,
  };
}
if (typeof window === 'undefined' && process.argv[1]?.endsWith('lara-sanctuaries.mjs')) {
  for (const id of process.argv.length > 2 ? process.argv.slice(2).map(Number) : [9, 10, 11, 12, 13, 14]) {
    const g = harness();
    enter(g, start(id));
    try {
      console.log(expedition(g));
    } catch (e) {
      console.error(e.stack.split('\n').slice(0, 6).join('\n'));
      process.exitCode = 1;
    }
  }
}
