'use strict';
// node tests/miaulennium-traversal.cjs
// Isolierte Fahrten über die echte Kollisionswelt. Gefechte, Wegwahl der Bots
// und das Einsteigen in einen bereits fahrenden Lift sind separate Prüfungen.
const assert = require('node:assert/strict');
require('../miaulennium/maps.js');
require('../miaulennium/physics.js');
const { World, makeMap, maps } = globalThis.MIA;
const dt = 1 / 60;
const counts = { pad: 0, portal: 0, lift: 0 };
const position = (p) => [p.x, p.y, p.z].map((n) => +n.toFixed(2)).join(',');
const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
let edges = 0;

function directedWalk(world, source, target, via) {
  const a = { x: source.x, y: source.y, z: source.z, grounded: true, warp: 0, launch: 0, vx: 0, vy: 0, vz: 0 };
  world.actors = [a];
  // Für jede einzelne Fahrt dieselbe Ausgangslage herstellen.
  for (const lift of world.map.lifts) Object.assign(lift, { y: lift.lo, pause: 0, dir: 1 });
  const label = [world.map.name, via?.kind || 'Weg', position(source), position(target)].join(' · ');
  const tolerance = via ? 1.75 : 0.34;
  let launched = false;
  for (let step = 0; step < 360; step++) {
    if (a.grounded && distance(a, target) < tolerance && Math.abs(a.y - target.y) < 0.4) {
      if (via?.kind === 'pad') assert(launched, label);
      if (via?.kind === 'portal') assert(a.warp > 0, label);
      return;
    }
    let dest = target;
    if (via?.kind === 'lift') {
      // Erst an Bord gehen, dann die normale Liftsteuerung aktivieren.
      if (step > 26) world.lifts(dt);
      if (Math.abs(a.y - target.y) > 0.1) dest = via;
    } else if (via && !launched) dest = via;
    const d = Math.max(1, distance(a, dest));
    world.move(a, { x: (dest.x - a.x) / d, z: (dest.z - a.z) / d }, dt);
    if (a.launch) launched = true;
  }
  assert.fail(label + ' · Endposition ' + position(a));
}
function checkMap(id) {
  const map = makeMap(id),
    world = new World(map);
  world.fx = () => {};
  world.hurt = (_a, _other, amount) => {
    assert(amount < 1000, map.name + ' · Absturz');
  };
  assert.equal(map.views.length, 8);
  assert.equal(map.bases.length, 2);
  assert.equal(map.points.length, 3);
  assert.equal(map.spawns.length, 16);
  const visited = new Set([0]);
  for (const index of visited) {
    for (const j of map.nodes[index].links) visited.add(j);
  }
  assert.equal(visited.size, map.nodes.length, map.name + ' · Wegnetz');
  for (const p of [...map.nodes, ...map.items, ...map.spawns, ...map.bases, ...map.points]) {
    assert(Math.abs(world.floor(p) - p.y) < 0.001, map.name + ' · Boden ' + position(p));
    assert(world.fits(p), map.name + ' · Freiraum ' + position(p));
  }
  for (const a of map.spawns.filter((p) => p.team === 0))
    for (const b of map.spawns.filter((p) => p.team === 1)) {
      assert(
        !world.clear({ ...a, y: a.y + 1.6 }, { ...b, y: b.y + 1.6 }),
        map.name + ' · Startplätze im Sichtfeld',
      );
    }
  for (const node of map.nodes) {
    if (node.kind) {
      const source = map.nodes[node.links.find((j) => j !== node.dest)];
      assert(source && node.links.includes(node.dest), map.name + ' · Anfahrt fehlt');
      directedWalk(world, source, map.nodes[node.dest], node);
      counts[node.kind]++;
    } else
      for (const j of node.links) {
        const target = map.nodes[j];
        if (target.kind) continue;
        directedWalk(world, node, target);
        edges++;
      }
  }
  console.log(map.name, map.nodes.length, 'Wegpunkte', map.items.length, 'Gegenstände');
}
assert.equal(maps.length, 8);
maps.forEach((_, i) => checkMap(i));
assert.deepEqual(counts, { pad: 25, portal: 16, lift: 4 });
console.log(edges, 'gerichtete Laufwege', counts);
