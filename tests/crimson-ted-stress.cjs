'use strict';
// 20 simulierte Minuten, unverwundbarer Testspieler, alle Waffen in Rang 5, ohne Rendering.
const assert = require('node:assert/strict');
require('./crimson-ted-run.cjs');
const g = new CT.Game({ mode: 1, seed: 617, arena: 3 });
const max = { bullets: 0, zones: 0, fields: 0, enemies: 0, drops: 0, pool: 0 },
  unique = new Set();
g.p.inv = 99999;
for (const key of [
  'chain',
  'pierce',
  'ammo',
  'burn',
  'double',
  'triple',
  'power',
  'bounce',
  'blast',
  'tempo',
  'steam',
  'terminal',
]) {
  const o = CT.perks.find((p) => p.key === key);
  for (let j = 0; j < o.max; j++) g.grant(o);
}
let swaps = 0;
for (let i = 0; g.time < 1200 && i < 96000; i++) {
  if (g.state === 'perk') g.select(0);
  if (g.time >= swaps * 6) {
    g.equip(swaps % 200, 4);
    swaps++;
  }
  unique.add(g.id);
  const a = g.time * 0.64,
    near = g.nearest(g.p, 660);
  g.step(1 / 60, {
    x: Math.cos(a),
    y: Math.sin(a),
    aim: near ? CT.angle(g.p, near) : a,
    fire: true,
    special: true,
    dash: i % 175 === 0,
  });
  for (const key of Object.keys(max)) max[key] = Math.max(max[key], g[key].length);
  if (i % 120 === 0) for (const o of [...g.enemies, ...g.bullets, g.p]) assert.ok(Number.isFinite(o.x + o.y));
}
assert(g.time >= 1200);
assert.equal(unique.size, 200);
assert(max.fields <= 128 && max.zones <= 72 && max.drops <= 70 && max.bullets <= 900);
console.log({ max, seconds: g.time, weapons: unique.size, kills: g.kills, level: g.level });
