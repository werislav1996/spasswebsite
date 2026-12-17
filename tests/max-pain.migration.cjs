// Create untouched version-one snapshots with the actual former game.
// Run from a checkout containing the original Git revision.
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const old = vm.createContext({});
old.window = old;
const files = ['last-boarding/mobility', 'max-pain/story', 'max-pain/maps', 'max-pain/game'];
global.window = global;
for (const file of files) {
  const code = execFileSync('git', ['show', '7677bb4cac58cf9651293a611436914b50c77093:' + file + '.js'], {
    cwd: path.join(__dirname, '..'),
    encoding: 'utf8',
  });
  vm.runInContext(code, old);
  require('../' + file + '.js');
}
for (let index = 0; index < 12; index++)
  for (let phase = 0; phase <= 2; phase++) {
    const g = new old.Pain.Game(index, 2);
    g.phase = phase;
    for (let j = 0; j < phase; j++) g.openDoor(j);
    g.p.ammo[0] = [7, 25];
    g.p.med = 2;
    g.stats.found = [1, 3, 5];
    g.p.owned.push(11);
    g.p.gun = 11;
    g.stats.kills = 13;
    g.p.hp = 68;
    g.timed = true;
    const b = g.map.blocks.find((b) => b.hp);
    b.gone = true;
    const snap = JSON.parse(JSON.stringify(g.snapshot()));
    const before = JSON.stringify(snap);
    const game = new Pain.Game(index, 2, () => {}, {}, snap);
    assert.equal(JSON.stringify(snap), before);
    assert.equal(game.p.ammo.length, Pain.guns.length);
    assert.deepEqual(game.p.ammo[0], [7, 25]);
    assert(game.map.blocks[b.id].gone);
    assert.equal(game.p.gun, 11);
    assert(game.p.owned.includes(11));
    assert.equal(game.phase, phase);
    assert.equal(game.p.hp, 68);
    assert.equal(game.p.med, 2);
    assert.equal(game.stats.kills, 13);
    assert.equal(game.difficulty, 2);
    assert(game.timed);
    assert.deepEqual(game.stats.found, [1, 3, 5]);
    for (let j = 0; j < phase; j++) assert(game.has(j));
    for (const o of [game.p, ...game.enemies]) assert(Pain.walk(game.map.blocks, o.x, o.z, 0.36));
    game.step(0.1);
    const current = game.snapshot();
    const loaded = new Pain.Game(index, 2, () => {}, {}, current);
    assert.deepEqual(loaded.snapshot().state, current.state, 'roundtrip #' + index + '/' + phase);
  }
console.log('36 v1 snapshots from 7677bb4 loaded, preserved and reloaded');
