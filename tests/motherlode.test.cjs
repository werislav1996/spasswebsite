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
test('seed, chunk eviction, all 27 minerals, hazards, vault and endless deposits', () => {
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
  assert.equal(new Set(M.radio.flat().map((x) => x[1])).size, 72);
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
  s.fuel = 0.0001;
  step(g, 1);
  assert.equal(s.report.cause, 'Treibstoffmangel');
  assert.equal(s.cargo[0], 6);
  assert.equal(s.report.lost, 96);
  assert.equal(s.dug.size, dug);
  assert.equal(s.y, 0);
  assert.equal(s.fuel, 65);
  assert.equal(s.hp, 100);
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
  assert.equal(g.sell(1), 48);
  assert.equal(g.sell(1), 0);
  assert(!g.research(4));
  assert(!g.analyse(4));
  assert(g.research(0));
  for (const o of ores) {
    assert(g.take(o.id, 0, 0));
    assert(g.analyse(o.id));
    assert(!g.analyse(o.id));
    assert.equal(g.sell(), Math.round(o.price * 1.2));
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
test('all 66 upgrades draw the advertised amounts and cap out', () => {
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
  assert.equal(g.s.stats.bought, 66);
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
    { version: 2 },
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
    g.s.won = i === 8 ? 1 : 0;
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

