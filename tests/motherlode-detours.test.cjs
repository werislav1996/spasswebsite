// Reproducible first shifts using only movement, the shift menu and shop transactions.
const assert = require('node:assert/strict');
const { Game, stations } = require('../motherlode/physics.js');
const Saves = require('../motherlode/save.js');
const baseline = require('./motherlode-baseline.json');

function shift(seed, side) {
  let g = new Game(seed), s = g.s;
  const site = side ? g.world.shafts(0)[side < 0 ? 0 : 1] : null;
  let refill = 0, bill = 0;
  function tick(keys) {
    g.tick(1 / 90, keys);
    g.queue.length = 0;
    assert.ok(!s.report, 'Bergung ' + JSON.stringify([seed, side, s.report]));
    assert.ok(g.weight <= g.val(3));
  }
  function until(test, keys, step) {
    for (let n = 0; n < 6000 && !test(); n++) tick(typeof keys === 'function' ? keys() : keys);
    assert.ok(test(), JSON.stringify({ seed, side, step, x: s.x, y: s.y, site }));
  }
  function drive(x, up = false) {
    const right = x > s.x;
    until(() => right ? s.x >= x - 0.2 : s.x <= x + 0.2, {left: !right, right, up}, 'fahren');
    until(() => !s.vx, {up}, 'halten');
  }
  function resume() {
    const copy = Saves.decode(Saves.encode(s));
    assert.deepEqual(copy, s);
    g = new Game(0, copy);
    s = g.s;
  }
  if (site) {
    drive(site.x + 0.5);
    until(() => s.y > site.top, {down: true}, 'Gitter');
    until(() => s.y === site.y && !s.vy, () => ({up: s.vy > 8}), 'bremsen');
    assert.equal(g.depot.x, site.x);
    resume();
    g.interact();
    assert.equal(g.queue.at(-1).type, 'station');
    const start = s.money;
    refill = g.refuel();
    bill = start - s.money;
    assert.ok(refill > 0 && bill === Math.ceil(3 * refill));
    assert.equal(g.returnLift(), false);
    drive(site.vein + 0.5);
  }
  until(() => s.y >= 50, {down: true}, 'bohren');
  assert.equal(s.stats.max, 50);
  const weight = g.weight;
  resume();
  if (site) {
    until(() => s.y <= site.y - 1.5, {up: true}, 'zum Quergang');
    drive(site.x + 0.5, true);
  }
  until(() => s.y <= 0, {up: true}, 'Rückflug');
  until(() => s.y === 0, {}, 'landen');
  drive(stations[0][0] + 0.5);
  assert.equal(g.station, 0);
  assert.equal(s.stats.rescues, 0);
  assert.ok(g.weight >= weight);
  const sales = g.worth;
  assert.equal(g.sell(), sales);
  assert.equal(g.sell(), 0);
  assert.equal(g.weight, 0);
  assert.equal(s.stats.earned, sales);
  assert.equal(s.stats.sales, 1);
  const burn = 65 + refill - s.fuel;
  return {seed, sales, burn, net: sales - bill - Math.ceil(2 * (65 - s.fuel)) - Math.ceil(100 - s.hp), weight, seconds: s.clock};
}

const { test } = require('node:test');
test('50 matched seeds: direct drill, west drift and capped east shaft return loaded under their own power', () => {
  assert.equal(new Set(baseline.map(([seed]) => seed)).size, 50);
  const tours = [0, -1, 1].map((side) => {
    const trips = baseline.map(([seed, , , , , , sales, ml, kg]) => {
      const r = shift(seed, side);
      if (!side) assert.deepEqual([r.sales, Math.round(1000 * r.burn), r.weight], [sales, ml, kg]);
      return r;
    });
    const mean = (k) => +(trips.reduce((sum, t) => sum + t[k], 0) / trips.length).toFixed(2);
    const summary = { side, returns: trips.length, sales: mean('sales'), litres: mean('burn'), net: mean('net'),
      kg: mean('weight'), seconds: mean('seconds'), higherSales: trips.filter((r, i) => r.sales > baseline[i][6]).length };
    console.log(summary);
    return summary;
  });
  const [straight, west, east] = tours;
  for (const t of [west, east]) {
    assert.ok(t.higherSales >= 40 && t.net > straight.net && t.litres < straight.litres);
  }
  assert.ok(west.kg < east.kg && west.seconds < east.seconds && west.sales < east.sales);
});

test('supply galleries connect across chunk boundaries without free repairs, cargo loss or respawns', () => {
  const {AIR, key} = require('../motherlode/physics.js');
  for (const seed of [0, 42, 9773]) {
    const g = new Game(seed);
    g.s.won = 1;
    for (let y = 0; y < 2400; y += 100) {
      for (const f of g.world.shafts(y)) {
        for (let d = f.top; d < f.y; d++) assert.equal(g.world.at(f.x, d), AIR);
        for (let x = Math.min(f.x, f.vein); x <= Math.max(f.x, f.vein); x++)
          assert.equal(g.world.at(x, f.y - 1), AIR);
        assert.notEqual(g.world.at(f.vein, f.y), AIR);
      }
    }
    assert.ok(g.world.cache.size <= 10 && g.world.outposts.size <= 6);
    const f = g.world.shafts(0)[0];
    Object.assign(g.s, { x: f.x + 0.5, y: f.y, hp: 89, fuel: 55 });
    assert.equal(g.s.money, 240);
    assert.ok(g.repair());
    assert.equal(g.refuel(), 10);
    assert.equal(g.s.money, 188);
    assert.equal(g.repair(), false);
    assert.equal(g.refuel(), 0);
    g.s.y++;
    assert.equal(g.depot, null);
    g.s.hp = 90;
    assert.equal(g.repair(), false);
    const k = key(f.vein, f.y);
    // A v2 archive can already have an open tunnel and a dropped sample in the new region.
    g.s.dug.add(k);
    g.s.loose[k] = 4;
    const loaded = new Game(0, Saves.decode(Saves.encode(g.s)));
    assert.equal(loaded.world.at(f.vein, f.y), AIR);
    assert.equal(loaded.mine(f.vein, f.y), false);
    assert.equal(loaded.s.loose[k], 4);
  }
});

// The slower campaign check is opt-in, as in the original expedition driver.
if (process.argv.includes('--campaign')) {
  test('50 local reference campaigns still finish with the same totals and reach 2200 m', () => {
    const expedition = require('./motherlode-route.cjs');
    for (const [seed, vehicle, seconds, earned, credits, blocks] of baseline) {
      const r = expedition(seed, vehicle);
      assert.deepEqual([r.seconds, r.earned, r.credits, r.blocks], [seconds, earned, credits, blocks]);
    }
  });
}
