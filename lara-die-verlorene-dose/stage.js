import {
  T,
  group,
  part,
  box,
  cyl,
  orb,
  ring,
  paw,
  gold,
  ink,
  jade,
  light,
  bronze,
  pi,
  model,
  batch,
  shadow,
  glow,
  dispose,
  idol,
} from './art.js';
import { motes, fire, liquid, ripple, pillar, decorate } from './scenery.js';
import { human, ted, animate, catPose } from './actors.js';
export const choices = [
  ['map', 'Neue Expedition'],
  ['book', 'Fortsetzen & Spielstände'],
  ['compass', 'Kapitelauswahl'],
  ['can', 'Artefaktsammlung'],
  ['key', 'Trainingsvilla'],
  ['gear', 'Einstellungen'],
  ['letter', 'Zur Hauptseite'],
];
function lights(s) {
  s.add(new T.HemisphereLight(0xfff2cb, 0x91bfcd, 1.51));
  const key = new T.DirectionalLight(0xffdfa5, 2.38);
  key.position.set(4.5, 7, 3);
  s.add(key);
  const rim = new T.DirectionalLight(0x94ffff, 2.32);
  rim.position.set(-2, 4, -5);
  s.add(rim);
}
export class Stage {
  constructor() {
    const s = (this.scene = new T.Scene());
    lights(s);
    const r = group(s);
    this.r = r;
    const base = group(r);
    for (let i = 0; i < 3; i++)
      cyl(
        base,
        i === 1 ? bronze : 0x385653,
        0,
        -0.68 + 0.24 * i,
        0.5,
        8.9 - i * 0.47,
        0.28,
        6.7 - i * 0.55,
        'tile'
      );
    ring(base, gold, 0, -0.05, 0.53, 5.47, true);
    for (let i = 0; i < 4; i++)
      box(
        base,
        i === 2 ? 0xa57832 : 0x3c554c,
        0.9,
        0.051 + i * 0.17,
        -0.96,
        4 - i * 0.42,
        0.18,
        3.02 - i * 0.26,
        'wall'
      );
    const cat = idol(base, 1, 0.72, -1.06, 1.28, 0x284642);
    cat.rotation.y = -0.32;
    ring(base, gold, 1, 3.76, -1.97, 3.3);
    ring(base, bronze, 1, 3.76, -2.03, 3.63);
    for (let i = 0; i < 28; i++) {
      const a = (i * pi) / 14;
      part(
        base,
        'gem',
        gold,
        1 + 1.69 * Math.sin(a),
        3.76 + 1.69 * Math.cos(a),
        -2,
        0.14,
        0.34,
        0.15,
        'metal'
      ).rotation.z = -a;
    }
    for (let i = 0; i < 4; i++)
      cyl(
        base,
        i % 2 ? 0xb77829 : 0x634121,
        1.76,
        0.11 + i * 0.2,
        1.26,
        1.18 + (i === 0 || i === 3 ? 0.17 : 0),
        0.21,
        1.18 + (i === 0 || i === 3 ? 0.17 : 0),
        'metal'
      );
    for (let j = 0; j < 14; j++)
      part(
        base,
        'rock',
        j % 2 ? 0x1f4c3a : 0x345943,
        3.1 + Math.sin(j) * 0.94,
        -0.12,
        1.41 + Math.cos(j * 2),
        0.55,
        0.93,
        0.63
      ).rotation.z = j;
    batch(base);
    this.lara = human(r);
    this.lara.root.position.set(-0.8, -0.048, 0.98);
    this.lara.root.rotation.y = 0.84;
    this.lara.root.scale.setScalar(1.45);
    this.ted = ted(r);
    this.ted.root.position.set(1.76, 0.821, 1.26);
    this.ted.root.rotation.y = -0.51;
    this.ted.root.scale.setScalar(1.27);
    const ls = shadow(r, 2.05);
    ls.position.set(-0.83, -0.048, 0.98);
    this.flames = [fire(r, -2.51, -0.08, 0.43, 1.04), fire(r, 3.22, 0, 0.16, 1.23)];
    for (const x of [-2.5, 3.2]) {
      const l = new T.PointLight(0xff852a, 14, 6, 1.72);
      l.position.set(x, 2, 1.18);
      r.add(l);
    }
    this.dust = motes(r, 450, 16, 7, 6);
    this.water = liquid(r, 15, 4, 0, -0.54, 3.63, 0x246863);
    this.drops = group(r);
    for (let i = 0; i < 11; i++)
      orb(this.drops, 0xa3ecea, Math.sin(i * 9) * 3.5, 0, 2 + 0.8 * Math.cos(i), 0.014, 0.087, 0.014, 'glow');
    this.cam = new T.PerspectiveCamera(38, 1, 0.06, 55);
  }
  draw(renderer, t, dt, w, h) {
    const cam = this.cam,
      portrait = w / h < 0.9;
    cam.aspect = w / h;
    cam.fov = portrait ? 68 : 42;
    cam.updateProjectionMatrix();
    cam.position.set(
      0.67 * Math.sin(t * 0.14),
      2.46 + 0.105 * Math.sin(t * 0.27),
      (portrait ? 11.8 : 8.74) + 0.22 * Math.sin(t * 0.22)
    );
    cam.lookAt(0, 1.87, 0);
    cam.setViewOffset(w, h, portrait ? -0.02 * w : -0.202 * w, portrait ? 0.073 * h : -0.055 * h, w, h);

    this.flames.forEach((f, i) => (f.scale.y = 1 + 0.21 * Math.sin(t * 13 + i)));
    this.dust.position.set(0.29 * Math.sin(t * 0.51), 0.22 * Math.cos(t), 1);
    this.drops.children.forEach((m, i) => (m.position.y = 6 - ((t * 2.35 + i * 1.89) % 6.5)));
    ripple(this.water, t);
    animate(this.lara, Math.sin(t * 0.67) > 0.2 ? 'inspect' : 'look', t, t, dt);
    this.lara.head.rotation.y = -0.3 + 0.37 * Math.sin(t * 0.66);
    catPose(this.ted, t, false, false);
    renderer.render(this.scene, cam);
  }
}
export function intro() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(42, 1, 0.04, 50);
  scene.background = new T.Color(0x2e2219);
  lights(scene);
  box(scene, 0x926742, 0, -0.12, 0, 15, 0.24, 12, 'tile');
  box(scene, 0x745436, 0, 2.6, -4, 14, 5.2, 0.3, 'wall');
  for (let j = -1; j < 2; j++) decorate(group(scene, j * 4, 0, -3.37), 'shelf');
  box(scene, 0x734527, 0, 0.87, 0, 3.48, 0.15, 1.47);
  for (let j of [-1, 1]) {
    box(scene, bronze, j * 1.42, 0.43, 0, 0.157, 0.86, 1.28);
    fire(scene, 2.53 * j, 0, -2);
  }
  const a = human(scene),
    b = ted(scene),
    c = group(scene),
    map = model('map');
  a.root.position.set(-0.72, 0, -0.84);
  b.root.position.set(0.42, 0.951, 0);
  b.root.rotation.y = 1.3;
  box(scene, 0x6f4327, -0.72, 0.47, -0.84, 0.73, 0.116, 0.66);
  for (const [name, x] of [
    ['martin', -2.28],
    ['diana', 2.3],
  ]) {
    const h = human(scene, name);
    h.root.position.x = x;
    h.root.rotation.y = -Math.sign(x) * 1.1;
  }
  box(c, 0xb58147, 0, 0, 0, 0.68, 0.61, 0.7);
  box(c, 0x714825, 0, 0, 0, 0.16, 0.62, 0.71);
  paw(c, 0, 0, 0.36, 0.44, ink);
  scene.add(map);
  map.scale.setScalar(0.72);
  return {
    scene,
    draw(renderer, t, dt, w, h) {
      const u = Math.min(1, t * 0.61),
        v = Math.max(0, Math.min(1, t - 1.43));
      b.root.position.x = 0.42 + 0.65 * u;
      c.position.set(1.16 + 0.74 * u, 1.26 - v * v * 0.96, 0.21 + v * 0.36);
      c.rotation.z = -v * pi;
      map.position.set(1.4 - 0.63 * v, 0.97 - 0.92 * v, 0.19 + 1.4 * v);
      map.rotation.x = (-pi / 2) * v;
      animate(a, 'sit', t, t, dt);
      catPose(b, t, u < 1, false);
      cam.aspect = w / h;
      cam.position.set(Math.cos(t * 0.54) * 1.1, 2.37, Math.max(4.65, 4.75 / cam.aspect));
      cam.lookAt(0, 1, 0);
      cam.updateProjectionMatrix();
      renderer.render(scene, cam);
    },
  };
}
// Independent perspective scene gives physical rotation and depth to the selection wheel.
export class Wheel {
  constructor() {
    const s = (this.scene = new T.Scene());
    lights(s);
    this.cam = new T.PerspectiveCamera(31, 1, 0.1, 40);
    const disk = (this.disk = group(s));
    for (let i = 0; i < 4; i++)
      cyl(
        disk,
        [0x122729, bronze, 0x233739, 0x38423b][i],
        0,
        -0.28 + i * 0.095,
        0,
        [4.31, 4.39, 4.37, 4.18][i],
        0.105,
        [4.31, 4.39, 4.37, 4.18][i],
        i === 1 ? 'metal' : 'tile'
      );
    for (const r of [4.44, 3.52, 2.13, 1.15]) ring(disk, gold, 0, 0.076, 0, r, true).scale.z = 0.16;
    for (let j = 0; j < 56; j++) {
      const a = (j * pi) / 28;
      const m = box(
        disk,
        j % 4 ? bronze : light,
        Math.sin(a) * 1.84,
        0.095,
        Math.cos(a) * 1.84,
        0.042,
        0.03,
        j % 4 ? 0.13 : 0.24
      );
      m.rotation.y = a;
    }
    paw(disk, 0, 0.108, 0, 1.01, gold).rotation.x = -pi / 2;
    batch(disk);
    this.light = new T.PointLight(0xffdc89, 5, 4);
    this.light.position.set(0, 1.15, 2.1);
    s.add(this.light);
    this.halo = glow(s, 0, 0.58, 1.27, 2.35, gold, 0.4);
    this.list = [];
    this.angle = 0;
    this.delta = 0;
  }
  pick(x, y, w, h) {
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2((2 * x) / w - 1, 1 - (2 * y) / h), this.cam);
    const hit = ray.intersectObjects(this.list, true)[0];
    if (!hit) return -1;
    let m = hit.object;
    while (m.parent !== this.scene && m.parent) m = m.parent;
    return this.list.indexOf(m);
  }
  set(kinds) {
    if (kinds.join() === this.kinds) return;
    this.kinds = kinds.join();
    for (const m of this.list) dispose(m);
    this.list = kinds.map((kind) => {
      const m = model(kind);
      this.scene.add(m);
      return m;
    });
    this.angle = 0;
    this.delta = 0;
  }
  draw(renderer, t, dt, w, h, index, rect, spin = 0, inspect = false, solo = false) {
    const n = this.list.length;
    if (!n) return;
    const cam = this.cam;
    const f = rect.width / (solo ? 1.69 : 5.05);
    const H = 2 * Math.tan((31 * pi) / 360) * 9 * f;
    const cx = rect.left + rect.width / 2,
      cy = rect.top + rect.height / 2;
    cam.position.set(0, 3.26, 8.36);
    cam.lookAt(0, solo ? 0 : 0.41, 0);
    cam.setViewOffset(H, H, H / 2 - cx, H / 2 - cy, w, h);
    cam.updateProjectionMatrix();
    this.disk.visible = this.halo.visible = !solo && !inspect;
    const goal = (index * pi * 2) / n;
    this.angle +=
      Math.atan2(Math.sin(goal - this.angle), Math.cos(goal - this.angle)) * (1 - Math.exp(-dt * 10));
    this.disk.rotation.y = -this.angle;
    this.list.forEach((m, j) => {
      const a = (j * pi * 2) / n - this.angle,
        sel = Math.max(0, Math.cos(a)) ** 7;
      m.visible = !inspect || j === index;
      if (solo || inspect) {
        m.position.set(0, solo ? 0 : 0.46, 0);
        m.scale.setScalar(solo ? 0.94 : 2.34);
        m.rotation.set(0.18, spin + 0.25 * Math.sin(t), 0);
        return;
      }
      m.position.set(1.91 * Math.sin(a), 0.49 + sel * 0.49 + 0.046 * Math.sin(t * 2 + j), 1.36 * Math.cos(a));
      m.scale.setScalar(Math.min(1, 0.61 + sel * 0.56) * (n > 8 && !sel ? 0.68 : 1));
      m.rotation.set(-0.082, sel * (spin + 0.3 * Math.sin(t * 1.14)) + 0.21 * Math.sin(a), 0);
    });
    renderer.clearDepth();
    renderer.render(this.scene, cam);
  }
}
