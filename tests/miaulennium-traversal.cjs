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
  const a = {
    x: source.x,
    y: source.y,
    z: source.z,
    grounded: true,
    warp: 0,
    launch: 0,
    vx: 0,
    vy: 0,
    vz: 0,
  };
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
// Vier unabhängige Korridore müssen auch ohne Teleporter und präzise
// Sprungmanöver durchgängig in beiden Richtungen verbindbar sein.
function checkDominion(map, world) {
  const nodes = map.nodes;
  function cross(from, to, allowed) {
    const start = nodes.findIndex((p) => position(p) === position(from));
    const goal = nodes.findIndex((p) => position(p) === position(to));
    const previous = new Map(),
      costs = new Map([[start, 0]]),
      seen = new Set();
    while (true) {
      let current,
        best = Infinity;
      for (const [index, cost] of costs) {
        if (cost < best && !seen.has(index)) {
          best = cost;
          current = index;
        }
      }
      assert(current !== undefined, 'Die Dosen sind nicht miteinander verbunden.');
      if (current === goal) {
        const path = [goal];
        while (path[0] !== start) path.unshift(previous.get(path[0]));
        const a = { ...from, vx: 0, vy: 0, vz: 0, grounded: true, launch: 0, warp: 0 };
        world.actors = [a];
        for (const l of map.lifts) Object.assign(l, { y: l.lo, pause: 0, dir: 1 });
        let frames = 0;
        for (const index of path) {
          const target = nodes[index];
          let time = 0;
          while (distance(a, target) > 0.43 || Math.abs(a.y - target.y) > 0.5) {
            assert(++time < 130, 'Hindernis vor ' + position(target));
            const d = Math.max(1, distance(a, target));
            world.lifts(dt);
            world.move(a, { x: (target.x - a.x) / d, z: (target.z - a.z) / d }, dt);
            frames++;
          }
        }
        return { length: best, time: frames * dt };
      }
      seen.add(current);
      const p = nodes[current];
      for (const j of p.links) {
        const q = nodes[j];
        if (q.kind || (Math.abs(q.x) < 37.5 && !allowed(q))) continue;
        const candidate = best + Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
        if (candidate < (costs.get(j) ?? Infinity)) {
          costs.set(j, candidate);
          previous.set(j, current);
        }
      }
    }
  }
  const corridors = {
    Hauptsteg: (p) => p.y === 0 && (Math.abs(p.x) < 18 ? Math.abs(p.z) <= 8 : Math.abs(p.z) <= 5),
    Maschinenraum: (p) => p.y === 0 && p.z >= 6,
    Aussensteg: (p) => p.y >= 7 && p.z <= -22,
    Wartung: (p) => p.y === -6 && p.z >= 22,
  };
  const [red, blue] = map.bases;
  for (const [name, allowed] of Object.entries(corridors)) {
    const a = cross(red, blue, allowed),
      b = cross(blue, red, allowed);
    assert(Math.abs(a.length - b.length) < 0.01, 'Richtungsabhängiger Weg über ' + name);
    assert(Math.abs(a.time - b.time) < 0.1, 'Ungleiche Laufzeiten über ' + name);
    console.log(name, a.length.toFixed(1) + ' m', a.time.toFixed(2) + ' s', b.time.toFixed(2) + ' s');
  }
  for (let team = 0; team < 2; team++) {
    const hero = map.spawns.filter((p) => p.hero && p.team === team);
    assert.equal(hero.length, 1);
    const eye = { ...hero[0], y: hero[0].y + 1.6 };
    assert(world.clear(eye, { ...map.bases[team], y: 1 }), 'Verdeckte Dose am Start');
    const ship = map.boxes.find((p) => p.style === 'ship' && p.team === team);
    for (const dx of [-7, 0, 7]) {
      const point = { x: ship.x + dx, y: ship.y, z: ship.z + ship.d / 2 + 0.05 };
      assert(world.clear(eye, point), 'Verdecktes Schiff am Start');
      assert(
        Math.abs(Math.atan2(point.x - eye.x, eye.z - point.z) - hero[0].yaw) < 0.56,
        'Schiff ausserhalb des Sichtfelds',
      );
    }
  }
  const arsenal = new Set(map.items.filter((i) => i.type === 'weapon').map((i) => i.weapon));
  for (let i = 1; i <= 11; i++) assert(arsenal.has(i), 'Fehlende Waffe ' + i);
  for (const p of map.items)
    assert(
      nodes.some((n) => position(n) === position(p)),
      'Fund ohne Anlaufpunkt',
    );
  for (const view of map.views) {
    const { eye, target } = view;
    const dx = target.x - eye.x,
      dy = target.y - eye.y,
      dz = target.z - eye.z,
      r = Math.hypot(dx, dy, dz);
    assert(
      world.clear(eye, { x: eye.x + (dx * 3) / r, y: eye.y + (dy * 3) / r, z: eye.z + (dz * 3) / r }),
      'Kamera direkt vor einer Wand',
    );
  }
  function jumpHeight(start) {
    const a = { ...start, vx: 0, vy: 0, vz: 0, warp: 0, launch: 0, grounded: true };
    let peak = a.y;
    for (let step = 0; step < 120; step++) {
      world.move(a, { jump: step === 0 }, dt);
      peak = Math.max(peak, a.y);
      if (a.grounded) break;
    }
    assert(a.grounded);
    return peak - start.y;
  }
  const inner = jumpHeight(red),
    outer = jumpHeight({ x: 0, y: 11, z: -29 });
  assert(inner > 1.4 && inner < 1.8 && outer > 2.6, 'Schwerkraft der Aussenbrücke');
}

function checkMap(id) {
  const map = makeMap(id),
    world = new World(map);
  world.fx = () => {};
  world.hurt = (_a, _other, amount) => {
    assert(amount < 1000, map.name + ' · Absturz');
  };
  if (id === 8) {
    checkDominion(map, world);
    for (const l of map.lifts) Object.assign(l, { y: l.lo, pause: 0, dir: 1 });
  }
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
assert.equal(maps.length, 9);
maps.forEach((_, i) => checkMap(i));
assert.equal(edges, 2114);
assert.deepEqual(counts, { pad: 33, portal: 20, lift: 7 });
console.log(edges, 'gerichtete Laufwege', counts);
