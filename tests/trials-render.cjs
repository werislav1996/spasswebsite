// Run with node tests/trials-render.cjs. Exercise the actual Three.js scene
// graph with no GPU or image decoder. Browser tests cover the WebGL output.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const P = require('../trials-and-errors/physics.js');
const D = require('../trials-and-errors/tracks.js');
const source = (file) => fs.readFileSync(require.resolve(file), 'utf8');
const context = vm.createContext({ window: { devicePixelRatio: 1, addEventListener() {} }, console, AbortController });
vm.runInContext(source('../assets/cast/three.min.js'), context);
const T = context.window.THREE;
let camera, scene, pose;
const canvas = new Proxy({}, { get: () => () => canvas });
Object.assign(context, {
  innerWidth: 390, innerHeight: 844,
  document: { createElement: () => canvas, querySelector: () => ({ style: {} }) },
  THREE: {
    ...T,
    TextureLoader: class { load() { return new T.Texture(); } },
    WebGLRenderer: class {
      setClearColor() {}
      setPixelRatio() {}
      setSize() {}
      render(sc, cam) { scene = sc; camera = cam; }
    },
  },
  TrialData: D,
  TrialPhysics: { ...P, skeleton(p) { return pose = P.skeleton(p); } },
});
vm.runInContext(source('../trials-and-errors/render.js'), context);
const V = context.window.TrialView;
const visible = () => {
  const nodes = [];
  scene.traverseVisible((o) => nodes.push(o));
  return nodes;
};
const transforms = () => visible().map((o) => [...o.position, ...o.quaternion, ...o.scale]);
const turn = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
for (let who = 0; who < 4; who++) {
  const s = P.create(D.arena(6), D.bikes[0]);
  V.start(s.track, who, 0, 0xff9900);
  for (const lean of [-1, 0, 1]) {
    s.lean = lean;
    const base = P.skeleton(P.pose(s));
    for (const [r, f] of [[1, 0], [0, 1], [1, 1]]) {
      s.wheels[0].compression = r;
      s.wheels[1].compression = f;
      V.race(s, 1, 0, null, 0, true);
      for (const i of [4, 6, 8, 10]) assert.deepEqual(pose[i], base[i]);
      for (const [a, b, c] of [[1, 3, 4], [0, 5, 6], [1, 7, 8], [0, 9, 10]])
        assert.equal(turn(pose[a], pose[b], pose[c]), turn(base[a], base[b], base[c]));
      const hip = base[0].y - pose[0].y, shoulder = base[1].y - pose[1].y;
      if (!f) assert(hip > shoulder);
      if (!r) assert(shoulder > hip && shoulder > base[2].y - pose[2].y);
      assert.deepEqual(P.skeleton(P.pose(s)), base);
      const before = transforms();
      V.race(s, 123.456, 0);
      assert.deepEqual(transforms(), before, 'same tick, different display clock');
    }
  }
}

// Change only one contact. The rows of the scene that become visible must
// belong to that wheel and lie on the correct side of its contact tangent.
const player = P.create(D.arena(6), D.bikes[0]);
const ghost = P.create(player.track, D.bikes[0]);
V.start(player.track, 0, 0, 0xff9900, { who: 1, bike: 0 });
player.gas = ghost.gas = 1;
const draw = () => V.race(player, 1, 0, ghost);
draw();
const quiet = new Set(visible());
const spray = () => { draw(); return visible().filter((o) => !quiet.has(o)); };
const rear = { x: -1, y: 2, nx: -0.6, ny: 0.8, type: 'w', loaded: true, powered: true, slip: 6 };
Object.assign(ghost.wheels[0].contact, rear);
assert.equal(spray().length, 0);
Object.assign(player.wheels[0].contact, rear);
const flakes = spray();
assert(flakes.length > 2 && flakes.every((o) => o.position.x < rear.x && o.position.y < rear.y + 0.1));
player.wheels[0].contact.loaded = false;
const front = { x: 2, y: 0, nx: 0, ny: 1, type: 'i', loaded: true, braking: true, slip: -5 };
Object.assign(player.wheels[1].contact, front);
const ice = spray();
assert.equal(ice.length, 2);
assert(ice.every((o) => o.position.x >= front.x && o.position.y > 0 && o.material !== flakes[0].material));
player.wheels[1].contact.loaded = false;
assert.equal(spray().length, 0);

for (const [width, height] of [[390, 844], [844, 390]]) {
  Object.assign(context, { innerWidth: width, innerHeight: height });
  for (const hz of [30, 60, 120]) for (const i of [6, 7]) {
    const track = D.arena(i), s = P.create(track, D.bikes[0]);
    V.start(track, 0, 0, 0xff9900);
    V.race(s, 0, 0, null, 0, true);
    const edge = track.gate ?? track.parts[1].X;
    while (s.x < edge && s.ticks < 1500) {
      for (let n = 0; n < 240 / hz; n++) P.step(s, 1);
      V.race(s, s.time, 1 / hz);
    }
    assert(s.x >= edge && !s.wreck);
    assert(camera.position.x + camera.left < edge - 1);
    assert(camera.position.x + camera.right > track.target.center + track.target.radius);
  }
}
console.log('Four rider poses, grip/peg anchors, isolated spray and target framing at 30/60/120 Hz OK');
