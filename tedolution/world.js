import { ground as elevation, rooms as interiors, terraceDeck } from './world/terrain.js';
import { atmosphere } from './world/atmosphere.js';
import { demolition } from './world/destruction.js';
import { districts } from './world/districts.js';
import { foundry } from './world/foundry.js';
import { architecture } from './world/architecture.js';
import { skyDome } from './world/surfaces.js';
import { bakeGround, effects } from './world/effects.js';
import { battlefield } from './world/battlefield.js';
import { stageEvents } from './world/events.js';
import { locations } from './world/locations.js';

const T = THREE,
  PI = Math.PI,
  sides = [-1, 1];
export function buildWorld(scene, chapter, quality = 2) {
  const level = Math.max(0, Math.min(3, Math.round(quality)));
  const root = new T.Group(),
    obstacles = [],
    anim = [];
  root.name = 'Aurelis IX';
  scene.add(root);
  let seed = 281477 + chapter;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const hangar = chapter === -1,
    inside = chapter === 4;
  scene.background = new T.Color(0x9c6750);
  const fogColours = [0x384350, 0x99634a, 0x9f6a54, 0xa24b31, 0x78635e, 0x344046, 0x92563f, 0x6b5360];
  scene.fog = new T.FogExp2(fogColours[chapter + 1], hangar ? 0.0155 : inside ? 0.018 : 0.00845);
  const sky = skyDome(chapter);
  root.add(sky);
  const fill = new T.HemisphereLight(
    hangar ? 0xb7d9ff : 0xc6d7ff,
    0xf2a677,
    inside ? 1.03 : hangar ? 0.91 : 1.41
  );
  const key = new T.DirectionalLight(hangar ? 0xffdfb9 : 0xffd09b, hangar ? 3.05 : inside ? 1.37 : 2.73);
  key.position.set(hangar ? 16 : -24, hangar ? 14 : 27, hangar ? 13 : -22);
  const rim = new T.DirectionalLight(hangar ? 0xff9240 : 0xb9d6ff, hangar ? 5.15 : 1.2);
  rim.position.set(hangar ? -4 : 2, 3, hangar ? -3 : 5);
  root.add(key, fill, rim);
  if (hangar) {
    const edge = new T.DirectionalLight(0x78c9ff, 2.1);
    edge.position.set(3, 1, -2);
    root.add(edge);
  }
  const forge = foundry(root, level),
    arch = architecture(forge, rand),
    fx = effects(root, level, rand);
  const { part, box, local, beam, tube, ring } = forge;
  const { fire, glow } = fx;
  const deckWidth = chapter === 3 || chapter === 6 ? 34 : hangar ? 50 : 44;
  const floor = forge.deck(
    chapter !== 1 && chapter !== 2,
    hangar ? 0x6e7784 : chapter === 1 ? 0xa39b8e : 0x80858b,
    deckWidth,
    116,
    -49,
    hangar ? -0.31 : 0
  );
  const ground = (x, z) => elevation(chapter, x, z);
  const rooms = interiors(chapter);
  terraceDeck(floor, chapter, forge, deckWidth, T);
  function obstacle(x, z, w, d, h, base = ground(x, z), overhead = 0) {
    const box = { x, z, w, d, h, base, overhead, chapter, destroyed: 0, breakable: 0 };
    obstacles.push(box);
    return box;
  }
  const rubble = demolition(root, obstacle, ground, rand, level, forge.masonry);
  const occupied = (x, z, w, d) =>
    rooms.some(
      (room) => Math.abs(x - room.x) < w * 0.5 + 5.2 && Math.abs(z - room.z) < room.half + d * 0.5 + 1
    );
  function barricade(x, z, w = 4, h = 1.15) {
    if (!occupied(x, z, w, 1.15)) rubble.module(x, z, w, 1.15, h, ground(x, z), 0);
  }
  function carrier(x, z, burning = true) {
    if (occupied(x, z, 3.73, 6.48)) return;
    const base = ground(x, z);
    obstacle(x, z, 3.73, 6.48, 2.68);
    local(x, base, z, 0, () => {
      for (const s of sides) {
        for (let i = -2; i <= 2; i++) {
          tube('night', s * 1.56, 0.67, i * 1.26, 1.32, 0.62, 1.32, 0, 0, PI / 2);
          tube('steel', s * 1.79, 0.67, i * 1.26, 0.74, 0.24, 0.74, 0, 0, PI / 2);
        }
        box('coal', s * 1.54, 1.33, 0, 0.78, 0.42, 6.48);
        for (let i = -1; i <= 1; i++)
          box('steel', s * 1.64, 1.67, i * 1.96, 0.47, 0.78, 1.88, 0, 0, s * 0.28);
        box('gHeat', s * 1.55, 1.33, 3.25, 0.4, 0.15, 0.1);
      }
      box('coal', 0, 1.48, 0, 3.25, 1.27, 6.5);
      box('night', 0, 0.66, 0, 2.8, 0.53, 5.79);
      for (let i = -4; i < 5; i++) {
        box('steel', i * 0.173, 0.91, 3.26, 0.098, 0.21, 0.08);
      }
      for (let i = -2; i < 3; i++) box('steel', i * 0.24, 1.42, -3.27, 0.15, 0.88, 0.12);
      box('steel', 0, 2, 0, 3.09, 0.89, 4.64);
      box('steel', 0, 2, 2.38, 3.02, 0.37, 1.65, 0, 0.48);
      box('night', 0, 2.34, 2.29, 2.6, 0.19, 0.52, 0, 0.48);
      tube('iron', 0, 2.59, -1.28, 2.47, 0.48);
      box('coal', 0, 2.88, -1.17, 1.5, 0.48, 1.83);
      tube('steel', 0.31, 2.87, 0.63, 0.29, 3.12, 0.29, 0, PI / 2);
      box('white', 0, 1.36, 3.261, 0.32, 1.02, 0.052);
      box('brass', 0, 1.09, 3.302, 0.49, 0.13, 0.045);
      box('white', 0, 1.36, 3.262, 1.02, 0.32, 0.052);
    });
    if (burning) fire(x - 0.54, base + 2.37, z - 0.26, 1.56);
  }
  function pillar(x, z, high) {
    if (occupied(x, z, 2.54, 2.54)) return;
    obstacle(x, z, 2.54, 2.54, high);
    local(0, ground(x, z), 0, 0, () => {
      box('stone', x, 0.33, z, 2.54, 0.66, 2.54);
      tube('ash', x, 0.82, z, 2.43, 0.34);
      tube('stone', x, high * 0.5, z, 1.88, high);
      for (let i = 0; i < 8; i++)
        tube(
          'pale',
          x + 0.85 * Math.sin(i * 0.785),
          high * 0.51,
          z + 0.85 * Math.cos(i * 0.785),
          0.26,
          high * 0.78
        );
      tube('brass', x, high - 0.39, z, 2.14, 0.35);
      part('lump', 'stone', x, high - 0.06, z, 1.98, 0.89, 1.87);
    });
  }
  if (!hangar) {
    for (const s of sides) {
      for (let i = 0; i < 27; i++) {
        const z = 4 - i * 4.15;
        box('iron', s * 15.84, ground(s * 15.84, z) + 0.012, z, 0.84, 0.03, 4.13);
        box('brass', s * 4.32, 0.011, z, 0.09, 0.022, 4.09);
        box('brass', s * 4.47, 0.011, z, 0.034, 0.022, 4.09);
        if (i % 3 === 0) box('gGold', s * 15.8, 0.045, z, 0.146, 0.019, 1.71);
        if (i % 2 === 0) {
          box('coal', s * 16.69, 0.36, z, 1.2, 0.72, 1.27);
          box('gGold', s * 16.69, 0.76, z, 0.71, 0.078, 0.69);
        }
      }
    }
    for (let i = 0; i < 140 + level * 70; i++) {
      const x = (rand() > 0.5 ? 1 : -1) * (3.95 + rand() * 11.84),
        z = -102 * rand();
      const size = 0.05 + rand() ** 3 * 0.35;
      part(
        'lump',
        i % 2 ? 'ash' : 'soot',
        x,
        ground(x, z) + 0.035,
        z,
        size * 1.5,
        size * 0.71,
        size,
        rand() * 7
      );
    }
  }
  if (!inside) arch.city(chapter);
  if (chapter === 1) {
    arch.cathedral(anim);
    for (const s of sides) {
      for (const z of [-8, -26, -64, -82, -100]) arch.arcade(s, z);
      for (const z of [s === -1 ? -11 : -18, -72]) arch.saint(s, z, z === -72 || s === -1);
      for (const z of [-4, -55, -94]) arch.spire(s * 26, z, 41 + rand() * 16);
    }
    for (const [x, z, h] of [
      [-8, -11, 4.4],
      [12, -30, 2.8],
      [-10, -42, 10.7],
      [8, -58, 5.8],
      [-9, -71, 3.24],
      [10, -90, 8.55],
    ])
      pillar(x, z, h);
    for (const [x, z] of [
      [7, -9],
      [-10, -31],
      [10, -67],
      [-10, -88],
    ])
      carrier(x, z);
    for (const [x, z] of [
      [-6, -26],
      [9, -41],
      [-7, -59],
      [7, -72],
      [-6, -91],
    ])
      barricade(x, z, 5);
    for (const z of [-16, -48, -80]) {
      ring('brass', 0, 0.019, z, 6.56, 0.74, 0, -PI / 2);
      ring('gold', 0, 0.025, z, 5.91, 0.62, 0, -PI / 2);
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4;
        box('brass', Math.sin(a) * 2.29, 0.017, z + Math.cos(a) * 2.29, 0.11, 0.026, 0.7, a);
      }
    }
    for (const x of [-6.6, 6.6]) {
      tube('brass', x, 3.1, -106.3, 1.38, 2.2);
      fire(x, 4.2, -106, 1.77);
    }
  }
  const api = {
    root,
    chapter,
    level,
    forge,
    arch,
    rand,
    fx,
    obstacle,
    barricade,
    carrier,
    pillar,
    anim,
    key,
    rim,
    fill,
    sky,
    ground,
    rooms,
    rubble,
  };
  locations(api);
  districts(api);
  rubble.finish();
  stageEvents(api);
  battlefield(api);
  atmosphere(api);
  forge.finish();
  const ao = bakeGround(
    floor,
    obstacles.filter((o) => !o.breakable && !o.overhead),
    deckWidth,
    116,
    -49,
    chapter
  );
  function update(t, dt, progress = {}) {
    sky.material.uniforms.time.value = t;
    forge.wind.value = t;
    rubble.update(dt);
    for (const fn of anim) fn(t, dt, progress);
    fx.update(t);
  }
  function dispose() {
    root.removeFromParent();
    forge.dispose();
    fx.dispose();
    ao.dispose();
    sky.material.uniforms.noiseTex.value.dispose();
    const mats = new Set(),
      geos = new Set();
    root.traverse((obj) => {
      if (obj.isInstancedMesh) obj.dispose();
      if (obj.material) mats.add(obj.material);
      if (obj.geometry) geos.add(obj.geometry);
    });
    for (const obj of [...mats, ...geos]) obj.dispose();
    scene.fog = null;
  }
  update(0, 0);
  return {
    obstacles,
    root,
    update,
    dispose,
    ground,
    rooms,
    impact: rubble.impact,
    destroyed: rubble.destroyed,
    resetDamage: rubble.resetDamage,
    restoreDamage: rubble.restoreDamage,
  };
}
