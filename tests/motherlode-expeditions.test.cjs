// Same generated mine throughout. Only the starting budget for purchases is provided.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Game, stations } = require('../motherlode/physics.js');
const Saves = require('../motherlode/save.js');

test('seed 981: three loaded trips compare the direct ascent with a gallery detour', () => {
  let g = new Game(981), s = g.s;
  s.money = 700_000;
  function until(done, input) {
    for (let n = 0; n < 30000 && !done(); n++) {
      g.tick(1 / 90, typeof input === 'function' ? input() : input);
      g.queue.length = 0;
      assert.equal(s.report, null);
    }
    assert.ok(done(), JSON.stringify({ x: s.x, y: s.y, input }));
  }
  function drive(x, up = false) {
    const right = x > s.x;
    until(() => right ? s.x >= x - 0.25 : s.x <= x + 0.25, { left: !right, right, up });
    until(() => !s.vx, { up });
  }
  function visit(i) {
    drive(stations[i][0] + 0.5);
    assert.equal(g.station, i);
  }
  for (const [vehicle, band, side, depth] of [[0, 0, 0, 41], [1, 0, 1, 71], [2, 300, 1, 350]]) {
    if (vehicle) {
      visit(8);
      assert.ok(g.equip(vehicle));
      if (vehicle === 2) {
        visit(1);
        for (const i of [0, 2, 3, 4, 5, 6]) while (Number.isFinite(g.cost(i))) assert.ok(g.upgrade(i));
      }
      g = new Game(0, Saves.decode(Saves.encode(s)));
      s = g.s;
      assert.equal(s.vehicle, vehicle);
    }
    const site = g.world.shafts(band)[side];
    drive(site.x + 0.5);
    until(() => s.y > site.top, { down: true });
    until(() => s.y === site.y && !s.vy, () => ({ up: s.vy > 8 }));
    assert.equal(g.depot?.x, site.x);
    g.interact();
    assert.equal(g.queue.at(-1).type, 'station');
    assert.ok(g.refuel() > 0);
    const budget = s.fuel, estimate = g.returnFuel, weight = g.weight;
    // Compare both decisions from the same fully refuelled stop. No purchases on either return.
    const saved = Saves.encode(s);
    until(() => s.y <= 0, { up: true });
    const direct = budget - s.fuel;
    assert.equal(Math.ceil(direct), estimate);
    g = new Game(0, Saves.decode(saved));
    s = g.s;
    drive(site.vein + 0.5);
    until(() => s.y >= depth, { down: true });
    const fuel = s.fuel, loaded = g.weight, fromVein = g.returnFuel;
    assert.equal(Math.floor(s.x), site.vein);
    if (vehicle === 1) assert.equal(loaded, g.val(3));
    until(() => s.y <= site.y - 1.5, { up: true });
    assert.equal(g.returnPath(6), 'blocked');
    drive(site.x + 0.5, true);
    assert.equal(Math.floor(s.x), site.x);
    until(() => s.y <= 0, { up: true });
    const detour = budget - s.fuel, flight = fuel - s.fuel;
    assert.ok(detour > direct && loaded > weight && flight > fromVein);
    console.log({ rig: g.model.name, depot: site.y, depth, weight, loaded, estimate, direct, fromVein, flight, detour });
    until(() => s.y === 0, {});
    visit(0);
    assert.ok(g.sell() > 0);
    visit(2);
    assert.ok(g.refuel() > 0);
  }
  assert.equal(s.stats.rescues, 0);
});
