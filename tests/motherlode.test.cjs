const { test } = require('node:test');
const assert = require('node:assert/strict');
const M = require('../motherlode/physics.js');
const Saves = require('../motherlode/save.js');
const { Game, WIDTH, CORE, SEAL, AIR, WALL, ROCK, key, sites, upgrades, items, tech, ores, regions } = M;
function step(g, n, k = {}) {
  for (let i = 0; i < n; i++) g.tick(1 / 90, k);
}
function openShaft(g, y) {
  for (let i = 0; i < y; i++) g.world.clear(64, i);
}

function dive(vehicle = 1, load = 1, vy = 22, level = 0, floor = 104) {
  const g = new Game(981), s = g.s;
  openShaft(g, floor);
  Object.assign(s, { vehicle, x: 64.5, y: 64, vy, fuel: 65, reserve: 0, run: 64 });
  s.fleet[vehicle] = 1;
  s.levels[6] = level;
  s.cargo[0] = Math.floor(load * g.val(3) / ores[0].kg);
  return g;
}
function fly(g, limit = 3000) {
  const s = g.s, start = s.fuel + s.reserve, x = s.x;
  let ticks = 0, deepest = s.y;
  while (s.y > 0 && !s.report && ticks < limit) {
    step(g, 1, { up: true });
    deepest = Math.max(deepest, s.y);
    ticks++;
  }
  assert(s.report || s.y <= 0);
  return { ticks, deepest, drift: s.x - x, used: start - s.fuel - s.reserve };
}
function checkFlight(g) {
  const prediction = g.returnTrip, actual = fly(g);
  assert.equal(g.s.report, null);
  assert.equal(prediction.ticks, actual.ticks);
  assert.equal(prediction.litres, Math.ceil(actual.used));
  assert(Math.abs(prediction.raw - actual.used) < 1e-8);
  assert(Math.abs(prediction.deepest - actual.deepest) < 1e-8);
  assert(Math.abs(prediction.drift - actual.drift) < 1e-8);
  return actual;
}
test('144 dry climbs match the actual 90 Hz steps, turnaround depth and litres', () => {
  let count = 0;
  for (const vehicle of [0, 1, 2])
    for (const load of [0, 0.5, 1])
      for (const vy of [22, 12, 0, -3])
        for (const level of [0, 1, 3, 6]) {
          const g = dive(vehicle, load, vy, level);
          if (load === 1 && vy === 22 && !level) {
            assert.equal(g.weight, [24, 32, 26][vehicle]);
            assert.equal(g.returnFuel, [23, 32, 22][vehicle]);
          }
          checkFlight(g);
          count++;
        }
  assert.equal(count, 144);
});
test('full Dosenbrecher in free fall: reserve counted once, buffer, fuel rescue and radio hysteresis', () => {
  for (const fuel of [65, 31, 32]) {
    const g = dive(), s = g.s;
    s.fuel = fuel;
    assert.equal(g.returnFuel, 32);
    assert.equal(g.fuelStatus.risk, fuel === 31 ? 2 : fuel === 32 ? 1 : 0);
    const actual = fly(g);
    assert.equal(actual.ticks, fuel === 31 ? 1982 : 2003);
    assert(Math.abs(actual.deepest - 72.7183333333) < 1e-8);
    assert.equal(g.queue.filter(e => e.type === 'ignition').length, 1);
    const warnings = g.queue.filter(e => e.type === 'radio' && /direkt|Spielraum/.test(e.data[1]));
    assert(warnings.length <= 2);
    if (fuel === 31) {
      assert.equal(warnings.length, 1);
      assert.equal(s.report.cause, 'Treibstoffmangel');
      assert.equal(s.report.count, 6);
      assert.equal(s.cargo[0], 10);
      assert.equal(s.stats.rescues, 1);
    } else {
      assert.equal(s.stats.rescues, 0);
      assert(Math.abs(actual.used - 31.3323933333) < 1e-8);
    }
    assert.equal(g.returnFuel, 0);
  }
  const g = dive(), s = g.s;
  s.levels[9] = 1;
  s.fuel = 7;
  for (const [reserve, risk] of [[23, 2], [25, 1]]) {
    s.reserve = reserve;
    assert.equal(g.fuelStatus.available, 7 + reserve);
    assert.equal(g.fuelStatus.risk, risk);
  }
  s.fuel = 9;
  assert.equal(g.fuelStatus.risk, 0);
  const { used } = fly(g);
  assert.equal(s.report, null);
  assert.equal(s.reserve, 0);
  assert.equal(Math.ceil(used), 32);
  assert.equal(g.queue.filter(e => e.data === 'Notfallreserve aktiviert').length, 1);
});
test('falling save, fusion, coasting from both sides and rounding just below and above a litre', () => {
  const loaded = reload(dive());
  assert.equal(loaded.returnFuel, 32);
  loaded.s.tech[5] = 1;
  assert.equal(loaded.returnFuel, 22);
  checkFlight(loaded);
  for (const vx of [-3.6, 3.6]) {
    const g = dive();
    for (let y = 0; y < 104; y++) g.world.clear(64 + Math.sign(vx), y);
    const straight = g.returnTrip;
    g.s.vx = vx;
    assert(g.returnTrip.raw > straight.raw);
    assert.equal(g.returnPath(), 'drift');
    checkFlight(g);
  }
  const rolling = dive(0, 0, 0, 0, 5);
  Object.assign(rolling.s, { y: 5, vx: 2 });
  checkFlight(reload(rolling)); // Ground friction on the first step after loading.
  for (const [ticks, litres] of [[2621, 41], [2622, 42]]) {
    const g = dive();
    g.s.vy = -g.climb;
    g.s.y = (ticks - 0.5) * g.climb / 90;
    assert.equal(g.returnFuel, litres);
    assert.equal(checkFlight(g).ticks, ticks); // 40.999973... l without the final idle charge
  }
});
test('read-only forecast, visible or sonar ceiling only, water penalty and exceptional states', () => {
  const g = dive(), s = g.s;
  const before = Saves.encode(s), events = JSON.stringify(g.queue);
  const trip = g.returnTrip;
  assert.equal(g.returnTrip, trip);
  assert.equal(g.returnPath(), 'unknown');
  assert.equal(Saves.encode(s), before);
  assert.equal(JSON.stringify(g.queue), events);
  assert.equal(g.world.cache.size + g.world.outposts.size, 0);
  s.levels[6]++;
  assert(g.returnFuel < trip.litres);
  s.cargo[0] = 0;
  assert(g.returnTrip.deepest < trip.deepest);
  s.vy = Infinity;
  assert.equal(g.returnFuel, null);
  s.vy = 1e10;
  assert.equal(g.returnFuel, null);
  s.vy = 0;
  s.cargo[0] = 300;
  assert.equal(g.returnFuel, null);
  s.cargo[0] = 0;
  s.y = 7;
  s.dug.delete(key(64, 2));
  assert.equal(g.returnPath(3), 'unknown');
  s.levels[14] = 1;
  assert.equal(g.returnPath(3), 'blocked');
  s.levels[14] = 0;
  assert.equal(g.returnPath(6), 'blocked');
  assert.equal(g.world.cache.size + g.world.outposts.size, 0);
  g.world.clear(64, 2);
  assert.equal(g.returnPath(8), 'open');
  s.escape = true;
  const fuel = s.fuel;
  step(g, 1, { up: true });
  assert.equal(g.returnFuel, 0);
  assert.equal(s.fuel, fuel);
  assert.equal(s.vy, -47);
  const lake = new Game(981), b = M.basin(981, 624);
  for (let y = 0; y < 632; y++) lake.world.clear(b.x, y);
  Object.assign(lake.s, { x: b.x + 0.5, y: 628, fuel: 260 });
  lake.s.levels[2] = 3;
  lake.s.levels[5] = 3; // Isolate drag from thermal damage over the long ascent.
  assert.equal(lake.returnPath(), 'water');
  const dry = lake.returnTrip, wet = fly(lake, 11000);
  assert(wet.ticks > dry.ticks && wet.used > dry.raw && !lake.s.report);
});
test('step 168 and mirrored contact, release order, reversal, cancelled drive, thrust and protected seal', () => {
  for (const side of [-1, 1]) {
    const g = new Game(2), drive = side > 0 ? { right: true } : { left: true };
    step(g, 160, { down: true });
    step(g, 8, { down: true, ...drive });
    const r = g.rig, c = r.contact;
    assert.equal(g.s.x, 64.5 + side * 0.18);
    assert.equal(g.s.y, 2);
    assert(r.active && !r.down);
    assert.deepEqual([c.axis, c.dir, c.x, c.y, c.px, c.py], ['x', side, 64 + side, 1, side > 0 ? 65 : 64, 1.77]);
    assert.equal(c.tile, g.world.at(c.x, c.y));
    const progress = r.fraction;
    step(g, 1, drive);
    assert(r.fraction > progress && !r.down);
    step(g, 1, { down: true, left: true, right: true });
    assert.equal(r.contact, null); // still centring
    step(g, 2, { down: true, left: true, right: true });
    assert(r.active && r.down);
    assert.equal(r.contact.py, 2);
    step(g, 10, { ...drive, down: true });
    assert.equal(r.contact.dir, side);
    step(g, 1, { down: true });
    assert.equal(r.contact, null);
    step(g, 2, { down: true });
    assert(r.down);
    step(g, 1, { up: true, down: true, ...drive });
    assert(r.jet && !r.active && !r.fraction);
  }
  const g = new Game(2);
  step(g, 160, { down: true });
  step(g, 8, { right: true });
  step(g, 1, { left: true });
  assert.equal(g.rig.contact, null);
  step(g, 14, { left: true });
  assert.equal(g.rig.contact.dir, -1);
  step(g, 1);
  assert(!g.rig.active && !g.rig.fraction);
  Object.assign(g.s, { x: 64.5, y: CORE - 1, vx: 0, vy: 0 });
  step(g, 10, { down: true });
  assert.equal(g.world.at(64, CORE - 1), SEAL);
  assert.equal(g.rig.contact, null);
  assert.equal(g.rig.fraction, 0);
  assert(!g.queue.some(e => e.type === 'break' && e.data.tile === SEAL));
});
test('one release per drilled face, no cutting in air, on travel or recovery', () => {
  const g = new Game(2);
  step(g, 36, { down: true });
  const breaks = g.queue.filter(e => e.type === 'break');
  assert.equal(breaks.length, 1);
  assert.equal(breaks[0].data.contact.axis, 'y');
  assert.equal(g.rig.contact, null);
  assert.equal(g.rig.fraction, 0);
  step(g, 1, { down: true });
  assert.equal(g.rig.contact, null);
  step(g, 25, { down: true });
  assert(g.rig.active);
  g.surface();
  assert(!g.rig.active);
  step(g, 50, { down: true });
  assert(g.rig.active);
  g.rescue('Test');
  assert(!g.rig.active && !g.rig.jet);
});
test('loaded counterthrust: floor 70 damages the hull, 71 lands cleanly, protection uses real HP', () => {
  for (const [floor, shield, fall, plating, expected] of [
    [70, 0, 0, 0, 8.7584], [71, 0, 0, 0, 0], [70, 2, 0, 0, 0], [70, 0, 1, 0, 0], [70, 0, 0, 1, 6.5688],
  ]) {
    const g = dive(1, 1, 22, 0, floor);
    g.s.shield = shield;
    g.s.levels[10] = fall;
    g.s.tech[3] = plating;
    step(g, 90, { up: true });
    const land = g.queue.filter(e => e.type === 'land');
    assert.equal(land.length, 1);
    assert.equal(land[0].data.y, floor);
    assert(Math.abs(land[0].data.damage - expected) < 1e-8);
    assert(Math.abs(100 - g.s.hp - expected) < 1e-8);
    assert.equal(g.queue.some(e => e.type === 'hit'), !!expected);
  }
});
test('seed, chunk eviction, all 32 minerals, hazards, vault and endless deposits', () => {
  const g = new Game(981),
    b = new Game(981),
    other = new Game(982);
  const before = g.world.at(10, 0);
  g.s.won = b.s.won = 1;
  const found = new Set();
  let different = 0;
  for (let y = 0; y < 2400; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const t = g.world.at(x, y);
      assert.equal(t, b.world.at(x, y));
      found.add(t);
      if (ores[t]) assert(y >= ores[t].from && y <= ores[t].to);
      if (y % 53 === 0 && other.world.at(x, y) !== t) different++;
    }
  }
  assert(different > 200);
  assert(g.world.cache.size <= 10);
  assert.equal(before, g.world.at(10, 0));
  assert(found.has(AIR) && found.has(ROCK) && found.has(SEAL));
  for (const o of ores) assert(found.has(o.id), o.name);
  for (let i = 0; i < regions.length; i++) assert(found.has(10000 + i), regions[i][1]);
  assert.equal(other.world.at(60, CORE), WALL);
  assert.notEqual(g.world.at(64, 100000), WALL);
  assert.equal(new Set(M.radio.flat().map((x) => x[1])).size, 92);
  assert.equal(ores.length, 32);
  assert.equal(regions.length, 14);
  assert.equal(M.tasks.length, 36);
});
test('side drilling, downward drilling, ceiling, inertia and cargo-dependent lift', () => {
  const g = new Game(2),
    s = g.s;
  step(g, 160, { down: true });
  assert(s.y >= 2);
  step(g, 150, { right: true });
  assert(s.x > 65);
  const blocks = s.stats.blocks;
  step(g, 350, { up: true });
  assert(s.y > 0);
  assert.equal(blocks, s.stats.blocks);
  const a = new Game(1),
    b = new Game(1);
  for (const m of [a, b]) {
    openShaft(m, 24);
    m.s.y = 24;
  }
  b.s.cargo[0] = 12;
  step(a, 90, { up: true });
  step(b, 90, { up: true });
  assert(a.s.y < b.s.y);
  assert.equal(a.s.fuel.toFixed(3), '63.765');
  const speed = a.s.vy;
  step(a, 1);
  assert(a.s.vy > speed && a.s.vy < 0);
  step(a, 360, { up: true });
  assert(a.s.y < 0);
  step(a, 160);
  assert.equal(a.s.y, 0);
});
test('landing, heat, emergency reserve, shield and non-destructive recovery', () => {
  const g = new Game(3),
    s = g.s;
  openShaft(g, 16);
  s.y = 0.5;
  step(g, 160);
  assert(s.hp < 100);
  const damaged = s.hp;
  g.special();
  g.damage(300, 'Test');
  assert.equal(s.hp, damaged);
  assert.equal(s.energy, 50);
  assert(s.scan > 0);
  s.shield = 0;
  s.heat = 119;
  step(g, 20);
  assert(s.hp < damaged);
  s.reserve = 25;
  s.fuel = 0.0001;
  step(g, 1);
  assert.equal(s.fuel, 25);
  const dug = s.dug.size;
  s.cargo[0] = 10;
  const before = s.hp;
  s.fuel = 0.0001;
  step(g, 1);
  assert.equal(s.report.cause, 'Treibstoffmangel');
  assert.equal(s.cargo[0], 6);
  assert.equal(s.report.lost, 96);
  assert.equal(s.dug.size, dug);
  assert.equal(s.y, 0);
  assert.equal(s.fuel, 0);
  assert.equal(s.hp, before);
  assert.deepEqual(Saves.decode(Saves.encode(s)).report, s.report);
  s.report = null;
  s.money = 0;
  g.damage(200, 'Lava');
  assert.equal(s.report.cost, 0);
});
test('all sales, mass limit, retained ore, partial fuel, repairs, research and credits', () => {
  const g = new Game(9),
    s = g.s;
  s.cargo[0] = 12;
  assert(!g.take(1, 64, 1));
  assert.equal(s.loose[key(64, 1)], 1);
  g.sell();
  assert(g.take(1, 64, 1));
  assert.equal(g.weight, 3);
  assert.equal(g.sell(1), 60);
  assert.equal(g.sell(1), 0);
  assert(!g.research(4));
  assert(!g.analyse(4));
  assert(g.research(0));
  for (const o of ores) {
    assert(g.take(o.id, 0, 0));
    assert(g.analyse(o.id));
    assert(!g.analyse(o.id));
    assert.equal(g.sell(), Math.round(o.price * 1.2 * (o.id === 1 ? 1.25 : 1)));
  }
  for (let i = 1; i < tech.length; i++) assert(g.research(i));
  s.money = 17;
  s.fuel = 3;
  assert.equal(g.refuel(10), 8.5);
  assert.equal(s.money, 0);
  assert.equal(s.fuel, 11.5);
  s.money = 1000;
  s.hp = 41.5;
  assert(g.repair());
  assert.equal(s.hp, 100);
  assert.equal(s.money, 941);
  assert.equal(g.refuel(), 53.5);
  assert.equal(s.money, 834);
  assert.equal(g.refuel(), 0);
});
test('all 69 upgrades draw the advertised amounts and cap out', () => {
  const g = new Game(0);
  g.s.money = 0;
  assert(!g.upgrade(1));
  g.s.money = 1e7;
  // Claim milestone bonuses separately from the purchase price.
  for (let i = 0; i < upgrades.length; i++) {
    const [, , values] = upgrades[i];
    for (let j = 1; j < values.length; j++) {
      const cost = g.cost(i),
        money = g.s.money,
        done = [...g.s.done];
      assert(g.upgrade(i));
      assert.equal(g.val(i), values[j]);
      const bonus = M.tasks.reduce((n, q, k) => n + (!done[k] && g.s.done[k] ? q[3] : 0), 0);
      assert.equal(g.s.money, money - cost + bonus);
    }
    assert(!g.upgrade(i));
  }
  assert.equal(g.s.stats.bought, 69);
  g.s.y = 45;
  g.s.x = 64.5;
  g.s.cargo.fill(0);
  openShaft(g, 45);
  g.s.loose[key(64, 42)] = 7;
  g.pickup();
  assert.equal(g.s.cargo[7], 1);
});
test('all nine consumables and cooldowns', () => {
  const g = new Game(15),
    s = g.s;
  s.money = 8000;
  s.hp = 40;
  s.fuel = 9;
  s.heat = 100;
  for (let i = 0; i < items.length; i++) {
    assert(g.buy(i));
    const count = s.bag[i];
    if (i === 4) s.y = 2;
    if (i === 5) s.heat = 100;
    assert(g.use(i), items[i][0]);
    assert.equal(s.bag[i], count - 1);
  }
  assert.equal(s.fuel, 49);
  assert.equal(s.hp, 100);
  assert(s.dug.size > 20);
  assert.equal(s.y, 0);
  assert.equal(s.heat, 18);
  assert.equal(g.power, 135);
  assert(s.shield && s.scan);
  step(g, 90 * 21);
  assert.equal(g.power, 45);
  assert.equal(s.shield + s.scan, 0);
});
test('seven fragments, discovery rooms and the journal survive a save/load cycle', () => {
  const g = new Game(45),
    s = g.s;
  sites.forEach(([x, y], i) => {
    s.x = x + 0.5;
    s.y = y;
    assert.equal(g.world.at(x, y - 1), AIR);
    g.interact();
    assert(s.visited[i]);
  });
  assert.equal(g.parts, 7);
  for (let i = 0; i < 5000; i++) s.dug.add(i);
  const raw = Saves.encode(s),
    resumed = new Game(0, Saves.decode(raw));
  assert.deepEqual(resumed.s, s);
  assert.equal(resumed.world.at(78, 33), AIR);
  assert.throws(() => Saves.decode('{'));
  for (const patch of [
    { version: 3 },
    { dug: [-1] },
    { levels: [99] },
    { x: null },
    { log: [[5, 'not a speaker']] },
    { money: '<img>' },
  ]) {
    assert.throws(() => Saves.decode(JSON.stringify({ ...JSON.parse(raw), ...patch })));
  }
});
test('vault order, area-tool restriction, escape interruption, safe lift, endless unlock', () => {
  const g = new Game(54),
    s = g.s;
  s.y = CORE - 1;
  assert(!g.mine(64, CORE - 1));
  assert(!g.mine(59, CORE - 1, true));
  g.interact();
  assert.equal(s.locks, 0);
  for (const x of M.gears) {
    s.x = x + 0.5;
    assert(g.mine(x, CORE - 1));
    s.y = CORE;
    g.interact();
  }
  g.interact();
  assert(s.escape);
  s.bag[4]++;
  assert(!g.use(4));
  step(g, 90 * 4);
  const copy = new Game(0, Saves.decode(Saves.encode(s)));
  step(copy, 90 * 38);
  assert(copy.s.report);
  assert.equal(copy.s.won, 0);
  s.visited.fill(1);
  step(g, 90 * 38);
  assert.equal(s.won, 1);
  assert.equal(s.y, 0);
  assert.notEqual(g.world.at(64, CORE), WALL);
});

test('large reserve cannot overfill the starting tank or invalidate a save', () => {
  const g = new Game(123);
  g.s.levels[9] = 3;
  g.s.reserve = g.val(9);
  g.s.fuel = 0.001;
  step(g, 1, { down: true });
  assert.equal(g.s.fuel, 65);
  assert.equal(g.s.reserve, 30);
  const loaded = new Game(0, Saves.decode(Saves.encode(g.s)));
  loaded.s.fuel = 0.001;
  step(loaded, 1, { down: true });
  assert.equal(loaded.s.fuel, 30);
  assert.equal(loaded.s.reserve, 0);
});

test('each local hazard triggers damage and vault press uses simulation time', () => {
  for (let i = 0; i < regions.length; i++) {
    const g = new Game(981);
    g.s.won = regions[i][0] >= CORE ? 1 : 0;
    const base = Math.max(regions[i][0], 11);
    let hit;
    for (let y = base; !hit && y < base + 32; y++) {
      for (let x = 0; x < WIDTH; x++) {
        if (g.world.at(x, y) === 10000 + i) {
          hit = [x, y];
          break;
        }
      }
    }
    assert(hit);
    g.s.x = hit[0] + 0.5;
    g.s.y = hit[1];
    g.mine(...hit);
    for (let j = 0; j < 160; j++) g.hazards(1 / 90);
    assert(g.s.hp < 100, regions[i][5]);
  }
  const g = new Game(123);
  g.s.clock = 17;
  g.s.x = g.pressX;
  g.s.y = CORE;
  g.hazards(1 / 90);
  assert.equal(g.s.hp, 86);
  g.s.locks = 3;
  g.s.damageWait = 0;
  g.hazards(1 / 90);
  assert.equal(g.s.hp, 86);
});

function atStation(g, i) {
  g.s.x = M.stations[i][0] + 0.5;
  g.s.y = 0;
  assert.equal(g.station, i);
}
function reload(g) {
  const save = Saves.decode(Saves.encode(g.s));
  assert.deepEqual(save, g.s);
  return new Game(0, save);
}

test('aggregate rescue quota protects single rare samples, quote matches bill, no service exploit', () => {
  for (let n = 0; n <= 35; n++) {
    const g = new Game(17),
      s = g.s;
    s.levels[3] = 6;
    s.money = 5000;
    s.fuel = 3.5;
    s.hp = 22;
    s.run = 720;
    for (let i = 0; i < n; i++) assert(g.take(i === 0 ? 24 : i % 12, 0, 0));
    if (n) assert(g.analyse(24));
    const found = [...s.found],
      scanned = [...s.scanned],
      value = g.worth;
    const quote = g.rescueQuote(),
      balance = s.money;
    g.rescue('Test');
    assert.equal(
      s.cargo.reduce((a, b) => a + b),
      n - Math.round(n * 0.4),
    );
    if (n) assert.equal(s.cargo[24], 1);
    assert.equal(s.report.lost, value - g.worth);
    assert.equal(s.report.lost, quote.lost);
    assert.equal(s.money, balance - 323);
    assert.equal(s.report.cost, quote.cost);
    assert.deepEqual(s.found, found);
    assert.deepEqual(s.scanned, scanned);
    assert.equal(s.fuel, 3.5);
    assert.equal(s.hp, 22);
    assert.equal(s.reserve, 0);
    g.rescue('Duplicate');
    assert.equal(s.stats.rescues, 1);
    reload(g);
  }
});

test('one-use insurance and no duplicate premium or compensation', () => {
  let g = new Game(59);
  assert(!g.insure());
  atStation(g, 5);
  const fee = g.premium;
  assert(g.insure());
  assert(!g.insure());
  g = reload(g);
  g.s.cargo[12] = 7;
  g.s.fuel = 4;
  g.rescue('Test');
  assert.equal(g.s.money, 240 - fee);
  assert.equal(g.s.fuel, 4);
  assert.equal(g.s.cargo[12], 7);
  assert.equal(g.s.report.cost, 0);
  assert(!g.s.insured);
  g.s.report = null;
  g.rescue('Test');
  assert.equal(g.s.cargo[12], 4);
  assert.equal(g.s.report.cost, Math.floor((240 - fee) * 0.12));
});

test('bankrupt, broken and dry machine can tow, restart and repay without a free refill', () => {
  let g = new Game(1);
  g.s.money = g.s.fuel = g.s.hp = 0;
  g.s.bag.fill(0);
  g.rescue('Test');
  g = reload(g);
  const s = g.s;
  s.report = null;
  step(g, 150, { down: true });
  assert.equal(s.stats.blocks, 0);
  assert.equal(s.fuel + s.hp + s.debt, 0);
  step(g, 90, { left: true });
  assert.equal(g.station, 1);
  step(g, 90, { right: true });
  step(g, 25);
  assert.equal(g.station, 2);
  assert(g.relief());
  assert.equal(s.debt, 66);
  assert(!g.relief());
  assert.equal(s.hp, 30);
  assert.equal(s.fuel, 18);
  step(g, 440, { down: true });
  assert(g.weight > 0);
  step(g, 300, { up: true });
  step(g, 100);
  assert.equal(s.y, 0);
  atStation(g, 0);
  assert(g.sell() > 0);
  assert(s.money > 0);
  assert.equal(s.debt, 0);
  reload(g);
});

test('contract progress follows actual deliveries, one bonus only, prices match scanner and cargo', () => {
  let g = new Game(6);
  atStation(g, 5);
  assert(g.order(0));
  assert(g.take(1, 0, 0));
  assert.equal(g.worth, 60);
  assert.equal(g.sell(1), 60);
  assert.equal(g.s.delivered[0], 1);
  assert(g.order(1));
  assert(g.order(-1));
  g = reload(g);
  assert(g.order(0));
  g.s.cargo[1] = 3;
  g.s.cargo[0] = 2;
  assert.equal(g.worth, 228);
  assert.equal(g.sell(), 228 + 135);
  assert.equal(g.s.contract, -1);
  assert.equal(g.s.stats.earned, 288);
  assert(!g.order(0));
  assert.equal(g.sell(), 0);
  for (const r of regions) {
    g.s.stats.max = r[0];
    const o = ores[g.demand];
    assert(o.from <= r[0] && o.to >= r[0]);
    assert.equal(g.price(o.id), Math.round(o.price * 1.25));
  }
});

test('fleet purchase, distinct handling, limits, levels and save validation for each chassis', () => {
  const speeds = new Set(),
    burns = new Set(),
    capacities = new Set();
  for (const [i, v] of M.vehicles.entries()) {
    const g = new Game(8),
      s = g.s;
    atStation(g, 8);
    if (i) {
      assert(!g.equip(i));
      s.money = v.cost;
      assert(g.equip(i));
      assert.equal(s.money, 0);
      assert(g.equip(0));
      assert(g.equip(i));
    }
    capacities.add(g.val(3));
    openShaft(g, 25);
    s.y = 22;
    s.x = 64.5;
    step(g, 70, { up: true });
    speeds.add(s.vy);
    burns.add(s.fuel);
    atStation(g, 8);
    s.vy = 0;
    s.money = 1e7;
    for (let j = 0; j < upgrades.length; j++) {
      const levels = upgrades[j][2];
      for (let lv = 1; lv < levels.length; lv++) {
        const previous = g.val(j),
          next = M.rating(s.levels, i, j, lv);
        assert(g.upgrade(j));
        assert.equal(g.val(j), next);
        assert(g.val(j) > previous);
      }
      assert(!g.upgrade(j));
    }
    s.cargo[0] = Math.floor(g.val(3) / 2);
    if (i) assert(!g.equip(0));
    assert.equal(g.sonar, 24);
    g.special();
    assert.equal(g.sonar, 48);
    reload(g);
  }
  for (const set of [speeds, burns, capacities]) assert.equal(set.size, 3);
});

test('relay installation, trip, docking, paid reserve, repairs and return lift', () => {
  let g = new Game(18);
  g.s.money = 1500;
  openShaft(g, 52);
  g.s.y = 50;
  step(g, 1);
  assert.equal(g.relay, 0);
  g.reward();
  const balance = g.s.money;
  assert(!g.returnLift());
  assert(!g.refuel());
  g.surface();
  atStation(g, 6);
  assert(!g.install(1));
  assert(g.install(0));
  assert(!g.install(0));
  assert(g.travel(0));
  g = reload(g);
  const s = g.s,
    y = s.y;
  const docked = g.returnFuel;
  assert(docked > 0);
  step(g, 90);
  assert.equal(s.y, y);
  assert.equal(g.returnFuel, docked);
  assert(!g.rig.active && !g.rig.jet);
  s.levels[9] = 1;
  s.fuel = 60;
  s.hp = 50;
  assert.equal(g.refuel(), 30);
  assert.equal(g.refuel(), 0);
  assert.equal(s.reserve, 25);
  assert(g.repair());
  assert(g.returnLift());
  assert(!g.returnLift());
  assert.equal(g.returnFuel, 0);
  assert.equal(g.fuelStatus.alarm, 0);
  assert.equal(s.money, balance - 200 - 55 - 90 - 100 - 145);
  assert.equal(s.y, 0);
  s.reserve = 0;
  assert.equal(g.refuel(5), 5);
  assert.equal(s.reserve, 5);
  assert.equal(s.money, balance - 600);
  reload(g);
});

test('v1 migration preserves old indexes, tunnel, discoveries, radio, cargo, milestones and rescue reports', () => {
  const g = new Game(78),
    s = g.s;
  g.world.clear(64, 4);
  s.loose[key(64, 4)] = 18;
  s.cargo[26] = s.found[26] = s.scanned[26] = s.visited[6] = s.done[12] = s.won = 1;
  s.serial[8] = 5;
  s.levels[13] = 3;
  s.zones = [0, 3, 4, 8];
  s.report = { cause: 'Alt', comment: 'Bergung', depth: 1850, lost: 400, cost: 320 };
  const old = JSON.parse(Saves.encode(s));
  old.version = 1;
  for (const field of [
    'vehicle',
    'fleet',
    'insured',
    'debt',
    'supplies',
    'docked',
    'delivered',
    'contract',
    'signals',
  ])
    delete old[field];
  for (const [field, size] of Object.entries({ levels: 14, serial: 9, cargo: 27, found: 27, scanned: 27 }))
    old[field].length = size;
  const migrated = Saves.decode(JSON.stringify(old));
  assert.deepEqual(migrated, s);
  reload(new Game(0, migrated));
  old.found.pop();
  assert.throws(() => Saves.decode(JSON.stringify(old)));
  for (const patch of [
    { supplies: [0] },
    { vehicle: 1 },
    { fleet: [1, 0] },
    { insured: 1 },
    { contract: 36 },
    { delivered: [] },
    { docked: true },
    { debt: -1 },
    { hp: 0, y: 2 },
  ]) {
    assert.throws(() => Saves.decode(Saves.encode({ ...s, ...patch })));
  }
});

test('braking before impact, water drag, cooling and contact heat in magma', () => {
  const g = new Game(12);
  openShaft(g, 16);
  g.s.y = 0.5;
  step(g, 84);
  assert(g.s.vy > 14);
  step(g, 31, { up: true });
  step(g, 45);
  assert.equal(g.s.y, 16);
  assert.equal(g.s.hp, 100);
  for (const [depth, zone] of [
    [624, 10],
    [976, 12],
  ]) {
    const b = M.basin(g.s.seed, depth);
    g.s.x = b.x + 0.5;
    g.s.y = depth + 1;
    g.s.heat = 60;
    g.s.vy = 15;
    assert.equal(M.pool(g.s.seed, g.s.x, g.s.y), zone);
    assert.equal(g.world.at(b.x, depth), AIR);
    step(g, 5);
    if (zone === 10) {
      assert(g.s.heat < 60);
      assert(g.s.vy <= 5);
    } else assert(g.s.heat > 60);
  }
});

test('Expedition 07 signals persist across an interrupted lift and pay once on completion', () => {
  let g = new Game(7);
  g.s.locks = 3;
  g.s.y = CORE;
  g.s.visited.fill(1);
  g.interact();
  step(g, 400);
  assert.deepEqual(g.s.signals, [1, 0, 0]);
  g = reload(g);
  g.rescue('Test');
  g.s.report = null;
  g.s.y = CORE;
  g.interact();
  const other = reload(g);
  step(other, 4000, { right: true });
  step(g, 4000);
  assert.deepEqual(other.s.signals, [1, 0, 0]);
  assert.deepEqual(g.s.signals, [1, 1, 1]);
  assert.equal(g.s.won, 1);
  assert.equal(g.s.money - other.s.money, 12000);
  reload(g);
});

test('Dosenkrake: Bohren, Spielstand, Schild, Rückzug und einmalige Prämie',()=>{
  let g=new Game(77);
  assert.equal(g.awaken(),false);
  for(const x of M.gears){
    g.s.x=x+.5;g.s.y=CORE;
    assert(g.mine(x,CORE-1));g.interact();
  }
  assert(g.awaken());g.interact();assert.equal(g.s.warden,null);
  assert(g.awaken());
  g.s.levels[0]=6;g.s.bag[7]++;g.s.bag[8]++;
  assert(g.use(7));assert(g.use(8));
  step(g,12,{down:true});
  assert(g.s.warden.drilled>.5);
  g=new Game(0,Saves.decode(Saves.encode(g.s)));
  assert(g.s.warden.drilled>.5);
  const phases=new Set(),before=g.s.money;
  for(let i=0;i<1500&&g.s.warden;i++){
    phases.add(g.s.warden.phase);
    const dx=g.anchor+.5-g.s.x;
    step(g,1,Math.abs(dx)<.43?{down:true}:dx>0?{right:true}:{left:true});
  }
  assert.equal(phases.size,3);
  assert(g.s.wardenDown);assert(g.s.money>=before+18000);
  for(let i=0;i<400&&g.s.x>65;i++)step(g,1,{left:true});
  assert(!g.awaken());g.interact();assert(g.s.escape);
  assert(Saves.decode(Saves.encode(g.s)).wardenDown);
});
test('Dosenkrake: Warnung, Treffer, Bergung und neuer Versuch',()=>{
  const g=new Game(42),s=g.s;
  Object.assign(s,{locks:3,y:CORE,hp:1});
  assert(g.awaken());step(g,270);assert.equal(s.warden.aim,s.x);
  step(g,110);assert(s.report);assert.equal(s.warden,null);
  Object.assign(s,{report:null,y:CORE,hp:100,fuel:50});
  assert(g.awaken());assert.equal(s.warden.phase,0);
});
