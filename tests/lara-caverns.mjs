// Chapter 12 driven exclusively through simulation inputs, including the return trip.
import { harness, driver } from './lara-route.mjs';
import { start, enter, recover, available } from '../lara-die-verlorene-dose/simulation.js';

export function cavernsRoute(g, checks = false) {
  const { go, run, hit, jump, assert } = driver(g);
  const s = g.s;
  const copy = () => {
    const other = harness();
    enter(other, JSON.parse(JSON.stringify(s)));
    return other;
  };
  const pick = (k, input) => {
    hit('relic', input);
    assert(s.found.includes(55 + k), 'wrong relic ' + k);
  };

  if (checks) {
    const other = copy();
    const alt = driver(other);
    const key = other.level.items.find((o) => o.kind === 'key');
    alt.assert(!available(other, key), 'key still underwater');
    // A swimmer who missed the high route can climb from the lake in two pitches.
    alt.go(-13, 18);
    alt.run(60);
    alt.assert(other.s.p.swim, 'missed jump into lake');
    alt.go(-13, 9.25);
    alt.go(-16.8, 9.35);
    alt.hit('climb');
    for (let i = 0; i < 260 && other.s.p.climb; i++)
      alt.run(1, { x: Math.sin(other.s.yaw), y: Math.cos(other.s.yaw) });
    alt.run(70);
    alt.assert(other.s.p.ground && other.s.p.y === 1.2, 'lower ladder');
    alt.go(-17.8, 13.46);
    alt.hit('climb');
    for (let i = 0; i < 260 && other.s.p.climb; i++)
      alt.run(1, { x: Math.sin(other.s.yaw), y: Math.cos(other.s.yaw) });
    alt.run(70);
    alt.assert(other.s.p.ground && other.s.p.y === 7, 'upper rope');
  }
  go(-20, 21);
  go(-18, 26.5);
  go(-20, 26.5);
  jump(-22.8, 26.5);
  go(-24, 26.7);
  pick(1);
  go(-22.6, 26.5);
  jump(-19.7, 26.5);
  go(-16, 30);
  if (checks) {
    go(-20, 20);
    assert(s.p.y === 7, 'west slope return');
    go(-16, 30);
  }
  go(-13, 32.5);
  go(-13, 36.4, { crouch: true });
  pick(0, { crouch: true });
  go(-13, 32.4, { crouch: true });
  go(-10, 30.6);
  for (let i = 0; i < 3; i++) hit('mirror');
  assert(s.locks[0].done, 'prism');
  go(-4, 31);
  go(2, 32.2);
  go(9, 31);
  go(9, 32);
  jump(9, 35.3);
  go(10, 37);
  pick(2);
  go(9, 35.4);
  jump(9, 31.9);
  go(14, 29);
  if (checks) {
    go(9, 31);
    go(2, 32.2);
    go(-4, 31);
    go(-10, 31);
    assert(s.p.y === 4, 'north slope return');
    go(-4, 31);
    go(2, 32.2);
    go(9, 31);
    go(14, 29);
  }
  go(21, 25);
  go(24, 24);
  hit('cog');
  go(23.55, 19);
  go(21, 19);
  hit('drain');
  run(84);
  assert(s.locks[1].water > 0 && s.locks[1].water < 1, 'drain phase');
  if (checks) {
    const other = copy();
    assert(other.level.pools[0].y === g.level.pools[0].y, 'water height on load');
    driver(other).run(230);
    assert(other.level.pools[0].y === -5, 'drain resumed');
  }
  run(210);
  assert(g.level.pools[0].y === -5 && g.level.pools[0].w === 12, 'residual pool');
  go(21, 17.4);
  go(15, 5.3);
  if (checks) {
    go(21, 17.4);
    assert(s.p.y === 1, 'east slope return');
    go(15, 5.3);
  }
  go(12, 8);
  go(3, 9);
  hit('key');
  go(4, 9);
  go(4, 15);
  go(0, 18, { crouch: true });
  run(44, { crouch: true });
  assert(s.p.dive && s.p.air < 100, 'survey dive');
  pick(4, { crouch: true });
  go(-9.5, 18, { rise: true });
  go(-9.5, 9);
  go(-12.5, 8.2);
  pick(3);
  go(-18.5, 8.5);
  go(-20, 12.4);
  go(-19, 17);
  for (let i = 0; i < 4; i++) hit('gear');
  assert(
    s.locks.every((a) => a.done),
    'bohrkopf'
  );
  go(-20, 12.5);
  go(-21, 8.4);
  run(170);
  hit('cage');
  run(201);
  assert(s.hoist.moving && s.p.y > -2 && s.p.y < 8, 'lift moving');
  if (checks) {
    const other = copy();
    assert(other.level.cage.top === s.p.y, 'riding height on load');
    driver(other).run(330);
    assert(other.s.p.y === 12 && other.s.p.ground, 'ride resumed');
    assert(other.s.ted.y === 12 && other.s.hoist.withTed, 'Ted reached the summit');
    recover(other);
    driver(other).run(10);
    assert(other.s.p.y === 12 && other.s.p.ground, 'safe summit recovery');
  }
  run(325);
  assert(s.p.y === 12 && s.p.ground, 'summit');
  go(-21, 4);
  if (checks) {
    // Return to the low landing on foot. Step under a summoned car, then
    // leave the shaft. The safety brake must release without losing the route.
    const other = copy();
    const alt = driver(other);
    alt.go(-18.4, 4.95);
    alt.go(-18.44, 7.4);
    alt.go(-17, 8);
    alt.run(180);
    alt.assert(other.s.p.y === -4, 'low landing');
    alt.go(-20, 8);
    alt.go(-19.6, 11.7);
    alt.hit('ropeCall');
    alt.go(-21, 8);
    alt.run(140);
    alt.assert(other.s.hoist.paused && other.s.p.ground, 'safety brake');
    alt.go(-21, 12.4);
    alt.run(520);
    alt.assert(other.s.hoist.y === -4 && !other.s.hoist.moving, 'call resumed');
    // Try a descent as well, before committing to the chapter exit.
    go(-21, 8);
    hit('cage');
    run(535);
    assert(s.p.y === -4 && s.p.ground, 'descent');
    go(-21, 12);
    go(-21, 8);
    hit('cage');
    run(535);
    go(-21, 4);
  }
  go(-24, 3);
  hit('exit');
  assert(s.found.length === 5, 'collection');
  return [s.id, s.found.length, s.areas.length, s.p.hp];
}
if (typeof process !== 'undefined' && /[\\/]lara-caverns\.mjs$/.test(process.argv[1] || '')) {
  const g = harness();
  enter(g, start(12));
  console.log('Kristallhöhlen', cavernsRoute(g, true));
  if (!g.finished) throw Error('Missing cave exit');
}
