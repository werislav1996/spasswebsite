// A piloted expedition. No money, supplies, movement or upgrades injected.
const assert = require('node:assert/strict');
const { Game, stations, gears, CORE, AIR, vehicles } = require('../motherlode/physics.js');
const Saves = require('../motherlode/save.js');
function expedition(seed, vehicle = 0) {
  let g = new Game(seed),
    s = g.s,
    journeys = 0;
  const step = (k) => {
    g.tick(1 / 90, k);
    g.queue.length = 0;
    if (s.report) throw Error(JSON.stringify(s.report));
  };
  function until(test, k, max = 90000) {
    for (let i = 0; i < max && !test(); i++) step(k);
    assert(test(), `Position ${s.x}, ${s.y} nach ${max} Schritten`);
  }
  function surfaceDrive(x) {
    const right = x > s.x;
    until(() => (right ? s.x >= x - 0.21 : s.x <= x + 0.21), { right, left: !right }, 1200);
    until(() => !s.vx && s.y === 0, {}, 400);
  }
  function visit(i) {
    surfaceDrive(stations[i][0] + 0.5);
    assert.equal(g.station, i);
  }
  function turnaround(first) {
    if (first) {
      until(() => s.y <= 0, { up: true });
      until(() => s.y === 0, {});
    } else assert(g.use(4));
    visit(0);
    assert(g.sell() > 0);
    visit(2);
    g.refuel();
    visit(3);
    s.found.forEach((n, i) => {
      if (n) g.analyse(i);
    });
    if (!s.tech[0]) g.research(0);
    visit(4);
    if (!s.bag[4]) assert(g.buy(4));
    visit(7);
    g.repair();
    if (s.vehicle !== vehicle && s.money > vehicles[vehicle].cost + 400) {
      visit(8);
      assert(g.equip(vehicle));
    }
    visit(1);
    for (const level of [1, 2, 3, 4, 5, 6]) {
      for (const i of [0, 5, 3, 4, 2, 6, 10, 11]) {
        if (s.levels[i] < level && g.cost(i) < s.money - 120) g.upgrade(i);
      }
    }
    visit(6);
    if (s.beacons.length) assert(g.travel(s.beacons.length - 1));
    else surfaceDrive(64.5);
    g = new Game(0, Saves.decode(Saves.encode(s)));
    s = g.s;
  }
  while (s.stats.max < CORE - 1) {
    const target =
      journeys === 0
        ? 50
        : Math.min(CORE - 1, Math.floor(s.stats.max / 50) * 50 + (s.stats.max < 300 ? 50 : 100));
    until(() => s.y >= target, { down: true });
    journeys++;
    if (process.env.TRACE)
      console.log({
        seed,
        journeys,
        depth: s.stats.max,
        credits: s.money,
        load: g.worth,
        hp: s.hp,
        fuel: s.fuel,
        heat: s.heat,
        levels: s.levels,
      });
    if (s.stats.max === CORE - 1) break;
    turnaround(journeys === 1);
    assert(journeys < 50);
  }
  // Use the jet to cross the sealed centre column, then drill down on each pedestal.
  for (const x of gears) {
    until(() => s.y < CORE - 1.6, { up: true }, 400);
    const right = s.x < x + 0.5;
    for (let frame = 0; frame < 600 && Math.abs(s.x - x - 0.5) >= 0.25; frame++) {
      step({ right, left: !right, up: s.y > CORE - 2.4 && s.vy > 0 });
    }
    assert(Math.abs(s.x - x - 0.5) < 0.25);
    until(() => g.world.at(x, CORE - 1) === AIR && s.y >= CORE - 0.05, { down: true }, 1000);
    g.interact();
  }
  assert.equal(s.locks, 3);
  g.interact();
  assert(s.escape);
  while (s.escape) {
    const right = Math.floor(s.y / 120) % 2 === 1;
    if (vehicle === 2 && g.signal >= 0) step({ right: s.x < 64.4, left: s.x > 64.6 });
    else step({ right, left: !right });
  }
  assert.equal(s.signals.filter(Boolean).length, vehicle === 2 ? 3 : 0);
  assert.equal(s.won, 1);
  assert.equal(s.vehicle, vehicle);
  assert.equal(s.y, 0);
  assert.equal(s.stats.rescues, 0);
  const result = {
    seed,
    rig: g.model.name,
    journeys,
    seconds: Math.round(s.clock),
    sales: s.stats.sales,
    earned: s.stats.earned,
    credits: s.money,
    blocks: s.stats.blocks,
    upgrades: s.stats.bought,
  };
  // Complete another trip after reloading the victory save. Use the same excavated shaft.
  g = new Game(0, Saves.decode(Saves.encode(s)));
  s = g.s;
  visit(0);
  assert(g.sell() > 0);
  visit(7);
  g.repair();
  visit(2);
  g.refuel();
  visit(4);
  if (!s.bag[4]) assert(g.buy(4));
  visit(6);
  assert(g.travel(s.beacons.length - 1));
  assert.equal(Math.floor(s.y), 1750);
  until(() => s.y >= 1950, { down: true });
  assert(s.found[25] + s.found[26] > 0);
  assert.equal(g.zone, 8);
  // Build a supply point, sell the recovered goods, then explore the final biome.
  assert(g.install(g.relay));
  assert(g.returnLift());
  visit(0);
  assert(g.sell() > 0);
  visit(6);
  assert(g.travel(s.beacons.length - 1));
  assert(s.supplies.includes(g.relay));
  g.refuel();
  g.repair();
  until(() => s.y >= 2050, { down: true });
  assert(g.install(g.relay));
  assert(g.refuel() > 0);
  until(() => s.y >= 2200, { down: true });
  assert.equal(g.zone, 13);
  assert.equal(s.stats.max, 2200);
  assert(g.use(4));
  visit(0);
  assert(g.sell() > 0);
  assert.equal(s.stats.rescues, 0);
  visit(1);
  for (const [i] of s.levels.entries()) while (Number.isFinite(g.cost(i))) assert(g.upgrade(i));
  assert.equal(s.stats.bought, 69);
  assert.deepEqual(Saves.decode(Saves.encode(s)), s);
  console.log({
    ...result,
    abyssite: s.found[25],
    caviar: s.found[26],
    reached: s.stats.max,
    compass: s.found[31],
  });
  return result;
}
if (require.main === module) [1, 42, 9773].forEach((seed, i) => expedition(seed, i));
module.exports = expedition;
