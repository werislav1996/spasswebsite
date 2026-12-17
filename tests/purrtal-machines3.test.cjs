// node --test tests/purrtal-machines3.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const gradient = () => ({ addColorStop() {} });
const canvas = new Proxy(
  {
    createRadialGradient: gradient,
    createLinearGradient: gradient,
  },
  { get: (target, key) => target[key] ?? (() => {}) },
);
const env = vm.createContext({
  AbortController,
  document: { createElement: () => ({ getContext: () => canvas }) },
});
env.window = env;
for (const file of [
  'assets/cast/three.min.js',
  'tedple-run/ted.js',
  ...['levels', 'model', 'campaign', 'trials', 'art', 'dressing', 'machines', 'ted', 'world'].map(
    (name) => 'purrtal/' + name + '.js',
  ),
]) {
  vm.runInContext(fs.readFileSync(require.resolve('../' + file), 'utf8'), env, { filename: file });
}
const {
  THREE: T,
  PurrLevels: rooms,
  PurrCampaign: { workshop },
  PurrTrials: trials,
  PurrGame: { Run, V, basis },
} = env;

function drawRoom(run, act = 0) {
  const parent = new T.Group();
  const tick = env.PurrMachines(parent, run, act);
  return { parent, tick, find: (name) => parent.getObjectByName(name) };
}

function finite(parent) {
  parent.updateMatrixWorld(true);
  parent.traverse((node) => {
    assert.ok(node.matrixWorld.elements.every(Number.isFinite), node.name + ' transform');
    if (node.isInstancedMesh)
      assert.ok(node.instanceMatrix.array.every(Number.isFinite), node.name + ' instances');
  });
}

test('The carriage moves the visible ceramic and its actual opening even in reduced motion', () => {
  const run = new Run(rooms[8]);
  const m = run.machines.find((a) => a.panel);
  const { parent, find, tick } = drawRoom(run);
  const tile = find('Fahrende Keramik');
  const point = m.p.clone();
  const g = basis([...m.p.toArray(), '+y', m.panel.w, m.panel.h], m.panel.index);
  assert.ok(run.place(0, g));
  run.animateMachines(0.28);
  tick(0, true);
  assert.ok(m.p.distanceTo(point) > 0);
  assert.ok(tile.getWorldPosition(V()).distanceTo(run.gates[0].pos) < 1e-6);
  assert.ok(tile.getWorldDirection(V()).dot(m.panel.n) > 0.99999);
  run.interactMachine(m, 'use');
  const stop = m.p.clone();
  run.animateMachines(0.12);
  tick(0.1);
  assert.ok(tile.getWorldPosition(V()).distanceTo(stop) < 1e-6);
  finite(parent);
});

test('The workshop renders belt travel, delay, fan spin-up and reverse from simulation time', () => {
  const run = new Run(workshop);
  const { parent, find, tick } = drawRoom(run, 3);
  const machine = (kind) => run.machines.find((m) => m.kind === kind);
  const clock = machine('timer'),
    fan = machine('fan');
  const arc = find('Restzeit').geometry;
  const slats = find('Lamellen');
  const original = Array.from(slats.instanceMatrix.array);
  assert.equal(find('Papier im Luftstrom').visible, false);
  run.startTimer(clock);
  run.switchFan(fan);
  run.animateMachines(clock.delay * 0.5);
  tick(0.1);
  assert.ok(find('Papier im Luftstrom').visible);
  assert.equal(arc.drawRange.count, arc.index.count / 2);
  assert.ok(find('Schaltleitung').visible);
  run.animateMachines(clock.delay * 0.5);
  tick(0.1);
  assert.equal(arc.drawRange.count, arc.index.count);
  assert.notDeepEqual(Array.from(slats.instanceMatrix.array), original);
  run.time = 5.3;
  run.animateMachines(0.05);
  tick(0, true);
  assert.equal(find('Bandrichtung').rotation.y, Math.PI);
  fan.pull = true;
  tick(0, true);
  assert.equal(find('Windrichtung').rotation.y, Math.PI);
  finite(parent);
});

test('Aimed mirror preview follows its actual tilt. Sliding blinds, loops and live lenses are distinct.', () => {
  const run = new Run(rooms[26]);
  const mirror = run.machines.find((m) => m.kind === 'mirror');
  const { find, tick } = drawRoom(run, 4);
  run.player.p.copy(mirror.p).add(V(0, -0.195, 1.17));
  run.yaw = run.pitch = 0;
  mirror.preview.set(1, 0, 0);
  tick(0.04);
  const arrow = find('Nächster Lichtweg');
  assert.ok(arrow.visible && find('Winkelschritt').visible);
  assert.ok(arrow.getWorldDirection(V()).dot(mirror.preview) > 0.99999);
  run.interactMachine(mirror, 'use');
  tick(0, true);
  assert.ok(find('Spiegelachse').getWorldDirection(V()).dot(mirror.normal) > 0.99999);
  const watch = new Run(rooms[29], { watch: true });
  const night = drawRoom(watch, 4);
  assert.ok(night.find('Dauerlicht'));
  const blind = watch.machines.find((m) => m.kind === 'blind');
  watch.animateMachines(0.42);
  watch.illuminate(false);
  watch.rays[0].loop = true;
  night.tick(0.05);
  assert.ok(night.find('Sichtblende').position.distanceTo(blind.p) < 1e-6);
  assert.ok(night.find('Optische Schleife').visible);
  finite(night.parent);
});

test('Both kinds of seal use their physical normals. Each bonus room owns a different exhibit.', () => {
  const run = trials.create(rooms[2], 'story', 'pro', null, { paper: [], secrets: [], gear: {} });
  const { find, tick } = drawRoom(run);
  const wall = find('Geheimsiegel'),
    floor = find('Prüfsiegel');
  assert.ok(wall.getWorldDirection(V()).dot(run.seal.n) > 0.99999);
  assert.ok(floor.getWorldDirection(V()).dot(run.stamp.n) > 0.99999);
  run.stamp.found = true;
  tick(0, true);
  assert.equal(floor.children.at(-1).visible, true);
  const exhibits = new Set();
  for (const level of trials.secrets) {
    const model = drawRoom(new Run(level), Math.floor((level.secret - 1) / 2));
    model.tick(0.07);
    const thing = model.find(level.artifact);
    assert.ok(thing, level.name);
    assert.ok(thing.children[0].geometry.attributes.position.count > 30);
    exhibits.add(thing.name);
    finite(model.parent);
  }
  assert.equal(exhibits.size, 12);
});

test('World switches palette and fitted accessories back on room change, leaving the simulation intact', () => {
  const renderer = { render() {}, getDrawingBufferSize: (v) => v.set(800, 450), setRenderTarget() {} };
  const world = new env.PurrWorld(renderer);
  const run = new Run(workshop);
  run.gear = {
    glasses: true,
    cap: true,
    cuffs: true,
    collar: true,
    festive: true,
    colors: true,
    gold: true,
  };
  const options = { reduced: false, fov: 72, quality: 'low' };
  world.load(run);
  const physical = run.player.p.clone();
  world.draw(0.03, 16 / 9, options);
  const { ted, portals } = world;
  const room = world.room.getObjectByName('Maschinen');
  assert.equal(room.userData.goldFinish, true);
  assert.ok(ted.equipment.glasses.visible && ted.equipment.cap.visible && ted.equipment.collar.visible);
  assert.ok(ted.equipment.cuffs.every((m) => m.visible && m.layers.mask === 2));
  assert.ok(ted.paws.every((p) => p.sleeve.visible && p.sleeve.layers.mask === 4));
  assert.equal(portals[0].light.color.getHex(), 0x44ffc1);
  assert.equal(portals[1].light.color.getHex(), 0xeb83ff);
  assert.ok(run.player.p.equals(physical));
  run.player.wind.set(9, 0, 0);
  world.draw(0.08, 9 / 16, options);
  assert.ok(ted.gust > 0 && Math.abs(ted.balance) > 0);
  const previous = world.room;
  world.load(new Run(rooms[0]));
  assert.equal(previous.parent, null);
  assert.equal(world.room.getObjectByName('Maschinen').userData.goldFinish, false);
  world.draw(0.07, 9 / 16, options);
  assert.equal(ted.equipment.cap.visible, false);
  assert.equal(ted.equipment.glasses.visible, false);
  assert.equal(ted.paws[0].sleeve.visible, false);
  assert.equal(portals[0].light.color.getHex(), 0x13dafe);
  finite(world.scene);
});

test('Decorations, monitors and mobile equipment leave a clear view of every hidden seal', () => {
  const world = new env.PurrWorld({});
  for (const [id] of trials.seals) {
    const run = trials.create(rooms[id - 1], 'story', 'pro', null, { paper: [], secrets: [], gear: {} });
    world.load(run);
    world.room.updateMatrixWorld(true);
    const { pos, n } = run.seal;
    const eye = pos.clone().addScaledVector(n, 1.05);
    const line = new T.Raycaster(eye, n.clone().negate(), 0.01, 1.1);
    const [hit] = line.intersectObject(world.room, true);
    assert.equal(hit?.object.parent.name, 'Geheimsiegel', 'physical sign obscured in ' + id);
  }
});

test('Prism filters reflect only their marked colour on both sides of the room', () => {
  for (const layout of [rooms[29], env.PurrGame.mirror(rooms[29])]) {
    const run = new Run(layout);
    const { find } = drawRoom(run, 4);
    for (const prism of run.machines.filter((m) => m.prism)) {
      assert.ok(find('Farbfilter ' + (prism.beam + 1)));
      prism.active = true;
      const from = prism.p.clone().addScaledVector(prism.normal, 1);
      const dir = prism.normal.clone().negate();
      assert.equal(run.opticalStop(from, dir, prism.beam, 1.2).surface, prism);
      assert.equal(run.opticalStop(from, dir, 1 - prism.beam, 1.2).surface, null);
    }
  }
});

test('Room 04 · trim the buried pillar faces without modifying the physics slabs', () => {
  const level = rooms[3],
    blocks = env.PurrWorld.exposedBlocks(level.boxes);
  for (const i of [2, 3]) {
    const pillar = blocks[i];
    assert.equal(level.boxes[i][4], 2.45);
    assert.ok(Math.abs(pillar[1] - pillar[4] / 2 - 2.1) < 1e-6);
    assert.ok(Math.abs(pillar[4] - 0.35) < 1e-6);
    assert.equal(pillar[6], 'gum');
  }
});
test('No two visible solid faces fight for depth in the campaign, secrets or mirrored rooms', () => {
  for (const normal of [...rooms, ...trials.secrets])
    for (const level of [normal, env.PurrGame.mirror(normal)]) {
      const original = JSON.stringify(level.boxes);
      const boxes = env.PurrWorld.exposedBlocks(level.boxes || []);
      assert.equal(JSON.stringify(level.boxes), original);
      for (const [i, a] of boxes.entries())
        for (let j = 0; j < i; j++) {
          const b = boxes[j];
          if ([a[6], b[6]].some((t) => ['glass', 'grate'].includes(t))) continue;
          for (let k = 0; k < 3; k++)
            for (const side of [-1, 1]) {
              if (k === 1 && side === -1) continue; // undersides at floor height
              const gap = a[k] - b[k] + (side * (a[k + 3] - b[k + 3])) / 2;
              if (Math.abs(gap) > 1e-5) continue;
              const overlap = [0, 1, 2].every(
                (t) => t === k || Math.abs(a[t] - b[t]) < (a[t + 3] + b[t + 3]) / 2 - 0.0001,
              );
              assert.ok(!overlap, level.name + ' blocks ' + i + '/' + j + ' on ' + 'xyz'[k] + side);
            }
        }
    }
});

test('Trimming must leave the whole playable solid intact, including the lowest stair corners', () => {
  const axes = [0, 1, 2];
  for (const level of [...rooms, ...trials.secrets]) {
    const original = level.boxes || [];
    const visible = env.PurrWorld.exposedBlocks(original);
    // Check one point in every cell bounded by an old or new face of a changed
    // slab. Coverage is constant within the cell for these axis-aligned boxes.
    for (const [i, b] of original.entries()) {
      if (JSON.stringify(b) === JSON.stringify(visible[i])) continue;
      const midpoints = axes.map((k) => {
        const edges = [b, ...visible]
          .flatMap((s) => [s[k] - s[k + 3] * 0.5, s[k] + s[k + 3] * 0.5])
          .filter((v) => Math.abs(v - b[k]) <= b[k + 3] * 0.5 + 1e-6)
          .sort((a, b) => a - b);
        return edges.slice(1).flatMap((v, j) => (v > edges[j] + 1e-6 ? [(v + edges[j]) * 0.5] : []));
      });
      for (const x of midpoints[0])
        for (const y of midpoints[1])
          for (const z of midpoints[2]) {
            const p = [x, y, z];
            assert.ok(
              visible.some(
                (s) =>
                  !['glass', 'grate'].includes(s[6]) &&
                  axes.every((k) => Math.abs(p[k] - s[k]) <= s[k + 3] * 0.5 + 1e-6),
              ),
              level.name + ' gap at ' + p.join('/'),
            );
          }
    }
  }
});
