'use strict';
// Exercise the same nearest/use path as E and the touch button.
const assert = require('node:assert/strict');
global.window = global;
for (const path of ['last-boarding/mobility', 'max-pain/story', 'max-pain/maps', 'max-pain/game'])
  require('../' + path + '.js');
const { Game, walk, chapters } = Pain;

function fixture(save) {
  const events = [];
  const g = new Game(2, 0, (type, value, pan) => events.push({ type, value, pan }), {}, save);
  function at(x, z) {
    assert(walk(g.map.blocks, x, z), 'blocked fixture at ' + x + '/' + z);
    Object.assign(g.p, { x, z });
    return g.nearest?.kind;
  }
  function use(x, z, kind) {
    assert.equal(at(x, z), kind);
    g.use();
  }
  return { g, events, at, use };
}
function advance(g, frames, input) {
  for (let i = 0; i < frames; i++) g.step(1 / 120, input);
}
const lines = (events) => events.filter((e) => e.type === 'line').map((e) => e.value);
const sounds = (events, name) => events.filter((e) => e.type === 'sound' && e.value === name);
const c = chapters[2];
{
  const { g, at, use, events } = fixture();
  const actors = g.enemies.map((e) => [e.x, e.z]);
  assert.equal(g.map.blocks.length, Pain.build(2).blocks.length);
  assert(!g.map.blocks.includes(g.map.serviceBell));
  assert.notEqual(at(-1.3, -5.84), 'serviceBell');
  advance(g, 120);
  assert.deepEqual(lines(events), [], 'no table punchline before entering');
  use(0, -5.72, 'cook');
  const before = g.snapshot();
  assert.notEqual(at(0, -5.72), 'serviceBell');
  assert.equal(at(-1.3, -5.84), 'serviceBell');
  assert.match(g.actionName(g.nearest), /Glocke/);
  g.use();
  g.use();
  assert.equal(sounds(events, 'serviceBell').length, 1);
  assert.equal(g.required, 4);
  assert.equal(g.stats.shots, 0);
  const quiet = fixture(before);
  quiet.g.map.blocks[quiet.g.map.serviceBell.parent].gone = true;
  assert.notEqual(quiet.at(-1.3, -5.84), 'serviceBell');
  advance(quiet.g, 600);
  assert.deepEqual(
    quiet.g.enemies.map((e) => [e.x, e.z]),
    actors,
    'unchanged without bell',
  );

  advance(g, 114);
  const loaded = fixture(g.snapshot());
  assert.notEqual(loaded.g.nearest?.kind, 'serviceBell');
  assert.equal(loaded.g.progress.bellAt, g.progress.bellAt);
  for (const run of [g, loaded.g]) {
    advance(run, 600);
    assert.equal(run.enemies[0].x, actors[0][0]);
    assert(run.enemies[1].x < -1.9 && run.enemies[1].flanked);
    assert(run.enemies[1].z < -15.5 && !run.enemies[1].moving);
    assert(!run.map.doors[0].gone && !run.map.doors[0].aperture, 'sensor closes');
    assert(!run.enemies.some((e) => e.hot) && !run.shots.length);
    assert.equal(run.p.hp, 100);
  }
  assert.deepEqual(g.enemies[1], loaded.g.enemies[1], 'side route survives reload');
  assert(!events.concat(loaded.events).some((e) => e.type === 'bang'));
  const steps = sounds(events, 'runnerStep');
  assert(steps.length >= 3 && steps[0].pan > steps.at(-1).pan);
  use(-5.6, -8.7, 'grill');
  assert.equal(g.required, 1);
  at(3, -11.4);
  advance(g, 12);
  assert(g.map.doors[0].gone && g.enemies.some((e) => e.hot));
  const table = g.map.tableFour;
  g.impact(table, table);
  g.impact(table, table);
  assert.deepEqual(lines(events), [c.lines[3], c.notes[4], c.lines[7], c.diner.table]);
  use(-4, -23.8, 'till');
  assert.equal(g.progress.printAt, g.sim);
  assert.equal(sounds(events, 'receipt').length, 1);
  assert(g.compare(4, 1) && !g.blocked);
  assert.deepEqual(lines(events).slice(-2), [c.lines[4], c.diner.yard]);
  assert(!g.compare(4, 1) && !g.stats.kills);
}
{
  const { g, at, use, events } = fixture();
  use(-5.6, -8.7, 'grill');
  use(0, -5.72, 'cook');
  use(-1.3, -5.84, 'serviceBell');
  assert.equal(g.progress.bellAt, 0);
  assert.deepEqual(lines(events), [c.notes[4], c.diner.ordered]);
  advance(g, 60, { slow: true });
  assert.equal(g.enemies[1].x, 4.5, 'bell delay follows world time');
  const table = g.map.tableFour;
  g.impact(table, table);
  at(3, -11.4);
  advance(g, 12);
  assert.deepEqual(lines(events).slice(2), [c.diner.table], 'no setup after the table fell');
}
{
  const { g, at, events } = fixture();
  at(-1.3, -5.84);
  g.p.vy = -1;
  g.land(false);
  assert.equal(sounds(events, 'tray').length, 0);
  g.p.vy = -3.4;
  g.land(true);
  assert.equal(g.progress.trayArea, 'kitchen');
  const loaded = fixture(g.snapshot());
  assert.equal(loaded.g.progress.trayAt, 0);
  loaded.g.sim += 1;
  loaded.at(3, -16);
  loaded.g.p.vy = -3.4;
  loaded.g.land(true);
  assert.equal(loaded.g.progress.trayArea, 'booth');
  assert.equal(sounds(loaded.events, 'tray').length, 1);
}
console.log('Diner bell, quiet route, saved diversion, door sensor, table, receipts, yard and trays passed');

// The new service window is glazed. It cannot create a second shot or walking route.
{
  const { g } = fixture();
  const hatch = g.map.blocks.find((b) => b.serviceHatch);
  assert(hatch && !walk(g.map.blocks, hatch.x, hatch.z));
  for (const sign of [-1, 1]) {
    const origin = { x: hatch.x + sign, y: 1.71, z: hatch.z };
    assert.equal(Pain.trace(g.map.blocks, origin, { x: -sign * 2, y: 0, z: 0 }).target, hatch);
  }
}
for (const [chapter, kind] of [
  [3, 'wrap'],
  [4, 'papers'],
  [5, 'bottle'],
]) {
  const g = new Game(chapter, 0);
  const item = g.map.blocks.find((b) => b.reattached);
  assert.equal(item.kind, kind);
  const host = g.map.blocks[item.parent];
  assert.equal(item.y, host.y + host.h);
  assert.equal(item.z, host.z);
  assert(Math.abs(item.x - host.x) + item.w / 2 < host.w / 2);
  const save = g.snapshot();
  const old = save.state.blocks[item.id];
  Object.assign(old, { x: item.x + 2.2, y: item.y + 0.95, z: item.z + 1.5 });
  const load = () => new Game(chapter, 0, () => {}, {}, save).map.blocks[item.id];
  const attached = load();
  assert.deepEqual([attached.x, attached.y, attached.z], [item.x, item.y, item.z]);
  old.fall = 0.31;
  const falling = load();
  assert.deepEqual([falling.x, falling.y, falling.z, falling.fall], [old.x, old.y, old.z, 0.31]);
}
console.log('Service hatch and loose props in the train, hotel and nightclub passed');
