import {
  T,
  pi,
  ink,
  gold,
  jade,
  bronze,
  light,
  part,
  box,
  cyl,
  orb,
  group,
  ring,
  paw,
  model,
  idol,
  batch,
  shadow,
  glow,
  dispose,
} from './art.js';
import { human, ted, animate, catPose } from './actors.js';
import { motes, liquid, ripple, fire, decorate, sign } from './scenery.js';
import { floor, available, blocked, clamp, distance } from './simulation.js';
import { horizon, landmarks } from './landmarks.js';
import { chapters, glyphs } from './expedition.js';
import { temple, hangingBell } from './temple.js';
import { monasteryArt } from './monastery-art.js';
import { cavernsArt } from './caverns-art.js';
import { estateArt } from './estate-art.js';
import { journeyArt } from './journey-art.js';
function mechanism(o, r, l) {
  const k = o.kind;
  const base = group(r, o.x, o.y, -o.z),
    m = group(base, 0, 1, 0);
  const add = (kind, scale = 1) => {
    const shape = model(kind);
    shape.scale.setScalar(scale);
    m.add(shape);
    return shape;
  };
  let actor;
  let beam = null,
    dial = null;
  if (k === 'relic' || ['half', 'half2', 'cog', 'key', 'cache'].includes(k)) {
    add(k === 'relic' ? 'relic' + o.k : k === 'cache' ? 'small' : k, 0.77);
    glow(m, 0, 0, 0, 1.77, gold);
  } else if (k.startsWith('bell')) {
    hangingBell(m, Number(k.at(-1)));
  } else if (k === 'panel') {
    box(m, 0x786548, 0, 0, 0, 0.26, 0.34, 0.24, 'wall');
    paw(m, 0, 0, 0.15, 0.21, bronze);
    m.position.y = 0.23;
  } else if (k === 'block') {
    base.position.x = l.locks[o.k].solid.x;
    box(m, 0x7d6655, 0, -0.25, 0, 1.48, 1.49, 1.48, 'wall');
    paw(m, 0, -0.25, 0.75, 0.88);
    for (const j of [-1, 1]) box(m, gold, 0, -0.25 + j * 0.6, 0, 1.52, 0.053, 1.52);
    const pad = group(r, o.x + 3, o.y + 0.022, -o.z);
    box(pad, gold, 0, 0, 0, 1.85, 0.065, 1.85);
    paw(pad, 0, 0.041, 0, 1.2, ink).rotation.x = -pi / 2;
  } else if (k === 'diana' || k === 'martin') {
    const h = (actor = human(m, k));
    h.root.position.y = -1;
    h.root.rotation.y = 1.23;
  } else {
    cyl(base, ink, 0, 0.35, 0, 0.75, 0.7, 0.75, 'wall');
    cyl(base, gold, 0, 0.69, 0, 0.86, 0.09, 0.86, 'metal');
    if (k === 'symbols') {
      dial = glyphs.map((s) => {
        const plate = sign(s, 1.42);
        plate.scale.y = 4.1;
        m.add(plate);
        return plate;
      });
      m.position.y = 1.32;
      box(base, ink, 0, 1.4, -0.28, 2.35, 2.8, 0.46, 'wall');
      ring(base, gold, 0, 1.35, 0.04, 2.13);
    } else if (k === 'mirror') {
      ring(m, gold, 0, 0, 0, 1.26);
      cyl(m, 0x98e4e6, 0, 0, 0, 1.14, 0.13, 1.14, 'metal').rotation.x = pi / 2;
      beam = group(base, 0, 1, 0);
      box(beam, light, 0, 0, -2.45, 0.047, 0.047, 4.9, 'glow');
    } else if (k === 'gear' || k === 'flood' || k === 'drain' || k === 'pump') {
      add('gear');
      if (k === 'pump') {
        ring(base, jade, 0, 1.34, -0.12, 1.66);
        glow(base, 0, 1.34, 0, 2.1, jade, 0.42);
      }
      m.position.y = 1.34;
    } else if (k === 'rope') {
      add('hook');
      box(base, bronze, 0, 3, 0, 0.08, 5, 0.08);
      box(m, gold, 0.63, 1, 0, 0.63, 0.8, 0.66);
    } else if (k === 'guardian') {
      idol(base, 0, 0, 0, 1.51, bronze);
      add('gear', 1.6);
      m.position.set(0, 2.1, 0.93);
    } else if (k === 'pylon') {
      add('seal');
      glow(m, 0, 0, 0, 2.7, jade);
    } else if (k === 'open' || k === 'exit' || k === 'combine' || k === 'note')
      add({ open: 'can', combine: 'seal', note: 'book' }[k] || 'map');
    else if (k === 'timer') {
      for (const j of [-1, 1]) {
        part(m, 'cone', gold, 0, j * 0.25, 0, 0.56, 0.5, 0.56, 'metal').rotation.x = j > 0 ? pi : 0;
        cyl(m, bronze, 0, j * 0.52, 0, 0.72, 0.07, 0.72);
      }
    } else {
      cyl(m, bronze, 0, 0.05, 0, 0.14, 0.89, 0.14);
      orb(m, light, 0, 0.51, 0, 0.31, 0.31, 0.31, 'glow');
      m.rotation.z = 0.62;
    }
    if (!['diana', 'martin', 'note', 'secret'].includes(k)) ring(base, gold, 0, 0.05, 0, 1.53, true);
  }
  return { o, m, base, dial, beam, actor };
}
export class World {
  constructor(g) {
    this.g = g;
    const l = g.level,
      id = l.id;
    const scene = (this.scene = new T.Scene()),
      meta = chapters[id],
      c = meta[5];
    scene.background = new T.Color(meta[6]);
    scene.fog = new T.FogExp2(meta[6], id === 1 || id === 8 ? 0.034 : 0.023);
    this.sky = horizon(id, scene.background);
    this.fog = scene.fog;
    scene.add(new T.HemisphereLight(id === 7 ? 0x99ceff : 0xfff4db, 0x8d969b, 1.68));
    const sun = (this.sun = new T.DirectionalLight(id === 4 ? 0xacfcff : 0xffddac, 2.19));
    scene.add(sun, sun.target);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -12, right: 12, bottom: -12, top: 12, near: 0.25, far: 52 });
    sun.shadow.bias = -0.00036;
    sun.shadow.normalBias = 0.034;
    sun.shadow.mapSize.set(1024, 1024);
    const lamp = (this.lamp = new T.SpotLight(0xffe1a5, 63, 19, 0.48, 0.45, 1.31));
    scene.add(lamp, lamp.target);
    this.warm = new T.PointLight(0xff9231, 7, 6, 1.6);
    scene.add(this.warm);
    const sections = (this.sections = Array.from({ length: 6 }, () => group(scene)));
    const section = (z) => sections[clamp(Math.floor(z / 20), 0, 5)];
    this.perimeter = group(scene);
    if (l.custom) {
      const build = id === 11 ? monasteryArt : id === 12 ? cavernsArt : journeyArt;
      this.scenic = build(group(scene), l);
    } else {
      this.legacyScenic = temple(l, section, scene, c);
      if ((id === 0 || id === 4) && g.s.layoutVersion >= 2) this.scenic = estateArt(group(scene), l);
    }
    this.gates = [];
    this.tiles = [];
    this.lifts = [];
    this.moving = [];
    this.fires = [];
    this.pads = [];
    for (const b of l.walls) {
      if (b.hidden || ['statue', 'block'].includes(b.type)) continue;
      if (b.type === 'drawbridge') {
        const bridge = (this.bridge = group(scene, b.x, 0, -b.z - b.d / 2));
        for (let j = 0; j < 14; j++)
          box(
            bridge,
            j % 2 ? 0x9a6139 : 0x80502e,
            0,
            -0.17,
            ((j + 0.5) * b.d) / 14,
            b.w,
            0.34,
            b.d / 14 - 0.016
          );
        for (let j of [-1, 1]) box(bridge, bronze, j * 1.8, 0.03, b.d / 2, 0.129, 0.08, b.d);
        batch(bridge);
        continue;
      }
      if (b.type === 'gate') {
        const m = group(scene, b.x, 0, -b.z);
        box(m, ink, 0, 2, 0, 4, 4, 0.56, 'wall');
        paw(m, 0, 2, 0.326, 1.34);
        for (const j of [-1, 1]) {
          box(m, gold, j * 1.78, 2, 0, 0.09, 4, 0.61);
          box(m, bronze, 0, 2 + j * 1.78, 0, 4, 0.16, 0.62);
        }
        ring(m, gold, 0, 2, 0.308, 2.07);
        if (b.side) {
          m.rotation.y = (-Math.sign(b.x) * pi) / 2;
          for (let j = 0; j < 4; j++)
            box(m, light, 0, 2, 0.37, 0.08, 1.82, 0.07, 'glow').rotation.z = (j * pi) / 4;
        }
        batch(m);
        if (l.custom) m.scale.set((b.side ? b.d : b.w) / 4, 1, (b.side ? b.w : b.d) / 0.56);
        this.gates.push({ m, b });
        continue;
      }
      const r =
        ['break', 'lift'].includes(b.type) || b.pontoon || b.shortcut !== undefined
          ? group(scene)
          : b.d > 30
            ? this.perimeter
            : section(b.z);
      const wall = b.type === 'wall' || b.type === 'lintel',
        wood = ['wood', 'bridge', 'beam'].includes(b.type);
      if ([0, 2, 3, 5, 6].includes(id) && b.type === 'wall' && b.top === 7 && Math.abs(b.x) > 14.8 && b.d > 5)
        b.renderTop = id === 6 ? 3.75 : 1.21;
      const top = b.renderTop || b.top;
      const color = wood
        ? 0x935d32
        : b.type === 'slide'
          ? 0xc2e6fa
          : wall
            ? c
            : new T.Color(c).lerp(new T.Color(0xe2d1a5), 0.29).getHex();
      // Keep tiles close to a metre even on the longest stretches of floor.
      const nx = Math.ceil(b.w / 5),
        nz = Math.ceil(b.d / 5);
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          box(
            r,
            b.color ?? color,
            b.x + ((i + 0.5 - nx / 2) * b.w) / nx,
            (top + b.base) / 2,
            -b.z + ((j + 0.5 - nz / 2) * b.d) / nz,
            b.w / nx,
            top - b.base,
            b.d / nz,
            wall ? 'wall' : 'tile'
          );
        }
      if (b.shortcut !== undefined || b.pontoon) this.moving.push({ r, b, home: top });
      if (b.type === 'break') {
        this.tiles.push({ r, b });
        for (let j = 0; j < 6; j++) {
          const crack = box(
            r,
            0x332827,
            b.x + Math.sin(j * 3) * 0.21,
            b.top + 0.012,
            -b.z - 1 + j * 0.42,
            0.052,
            0.025,
            0.61
          );
          crack.rotation.y = (j % 2 ? 1 : -1) * 0.42;
        }
      }
      if (b.type === 'lift') {
        this.lifts.push({ r, b });
        for (const j of [-1, 1]) {
          cyl(r, bronze, b.x, 0.01, -b.z + 3 * j, 0.19, 12, 0.19);
          box(r, gold, b.x, 0.02, -b.z + 3 * j, 3, 0.053, 0.09);
        }
        box(r, ink, b.x, -0.215, -b.z, 3.14, 0.333, 8);
      }
      if (
        !l.custom &&
        !(id === 0 && g.s.layoutVersion >= 2) &&
        ((b.top > 1.7 && b.type === 'floor') || wood || b.type === 'break')
      )
        box(r, gold, b.x, b.top - 0.09, -b.z + b.d / 2, 0.998 * b.w, 0.095, 0.054, 'metal');
      if (!l.custom && !(id === 0 && g.s.layoutVersion >= 2) && wall && b.w > 3 && b.base === 0) {
        for (const j of [1, b.top - 0.35]) box(r, bronze, b.x, j, -b.z, b.w, 0.17, b.d + 0.062);
        for (let i = 1; i < b.w / 2; i++) paw(r, b.x - b.w / 2 + i * 2, 2.4, -b.z + b.d / 2 + 0.017, 0.56);
      }
    }
    for (const o of l.props) {
      if (o.hidden) continue;
      if (o.kind === 'torch') {
        this.fires.push(fire(scene, o.x, o.y, -o.z));
        continue;
      }
      if (o.kind === 'paw') {
        const q = l.locks.find((q) => q.hatch && q.hatch.x === o.x && Math.abs(q.hatch.z + 3.1 - o.z) < 0.01);
        const pad = group(scene, o.x, o.y, -o.z);
        decorate(pad, 'paw');
        const aura = glow(pad, 0, 0.13, 0, 1.9, jade, 0);
        if (q) this.pads.push({ pad, aura, k: q.k, y: o.y });
        continue;
      }
      const r = group(section(o.z), o.x, o.y, -o.z);
      r.rotation.y = o.a;
      decorate(r, o.kind, o.s, c);
    }
    for (const b of l.climbs) {
      const r = group(section(b.z), b.x, b.base, -b.z);
      if (b.side < 0) r.rotation.y = pi;
      const h = b.top - b.base;
      if (b.type === 'rope') {
        cyl(r, 0xd89e4b, 0, h / 2, 0.15, 0.095, h + 0.32, 0.095);
        for (let i = 0.2; i < h; i += 0.37) orb(r, bronze, 0, i, 0.15, 0.16);
      } else {
        if (b.type === 'ladder')
          for (const j of [-1, 1]) box(r, bronze, j * 0.45, h / 2, 0.06, 0.09, h + 0.4, 0.14);
        for (let j = 0.23; j < h; j += 0.335)
          box(
            r,
            gold,
            b.type === 'wall' ? 0.35 * Math.sin(j * 8) : 0,
            j,
            0.143,
            b.type === 'wall' ? 0.35 : 0.95,
            0.075,
            0.19
          );
      }
    }
    for (const a of id ? [] : l.areas) {
      const plate = sign(a.name, 4.7);
      if (!id && a.z === 6 && a.x === 0) continue;
      plate.position.set(id ? l.locks[l.areas.indexOf(a)].gx : a.x, id ? 4.71 : 3.04, -a.z - a.d / 2 + 0.81);
      scene.add(plate);
    }
    if (!id) {
      for (const i of g.profile.collection) {
        const m = model('relic' + (i % 5));
        m.scale.setScalar(0.57);
        m.position.set(
          -19 + (i % 5) * 2.5 + (i >= 35 ? 1.08 : 0),
          1.34 + (Math.floor(i / 5) % 7) * 0.72,
          -52
        );
        section(52).add(m);
      }
    }
    if (!l.custom) landmarks(l, section, scene, c);
    batch(this.perimeter);
    for (const s of sections) batch(s);
    this.objects = l.items.filter((o) => !o.hidden).map((o) => mechanism(o, scene, l));
    this.water = l.pools
      .filter((b) => !b.hidden)
      .map((b) => ({ b, m: liquid(scene, b.w, b.d, b.x, b.y, -b.z) }));
    this.foes = l.enemies.map((b) => {
      const r = group(scene);
      if (b.type === 'rival') human(r, 'rival');
      else if (b.type === 'beetle' || b.type === 'machine') {
        orb(r, bronze, 0, 0.53, 0, 1.62, 1.05, 1.45);
        for (let i = -1; i < 2; i++) box(r, gold, 0, 0.31, i * 0.4, 2.06, 0.12, 0.122);
        orb(r, 0xff411b, 0, 0.61, 0.69, 0.29, 0.29, 0.17, 'glow');
      } else idol(r, 0, 0, 0, b.type === 'stone' ? 0.84 : 0.51, b.type === 'wolf' ? 0x56697c : bronze);
      batch(r);
      return { r, b };
    });
    this.hazards = l.traps.map((b) => {
      const r = group(scene),
        mark = ring(scene, 0xff7e2f, b.x, (b.y || 0) + 0.06, -b.z, 2.41, true);
      if (b.type === 'poison') {
        for (let j = 0; j < 10; j++) {
          glow(
            r,
            Math.cos(j * 1.8) * 1.56,
            0.3 + 0.37 * Math.sin(j),
            Math.sin(j * 1.8) * 1.56,
            3.2,
            0x98f53b,
            0.63
          );
          part(r, 'cone', 0x5c8b34, Math.cos(j * 1.8) * 1.5, 0.13, Math.sin(j * 1.8) * 1.5, 0.33, 0.26, 0.4);
        }
        mark.scale.multiplyScalar(1.82);
      } else if (l.custom && [10, 12, 14].includes(id) && b.type === 'fall')
        part(r, 'rock', 0x596977, 0, 1, -0.12, 2.45, 2.3, 2.17);
      else if (b.type === 'ice') part(r, 'cone', 0xa8eaff, 0, 0.9, 0, 0.95, 2.9, 0.97).rotation.x = pi;
      else if (b.type === 'rock' || b.type === 'avalanche') part(r, 'rock', 0x6b5844, 0, 0, 0, 2.4);
      else if (b.type === 'fire') {
        for (let j = -2; j <= 2; j++)
          part(r, 'cone', j % 2 ? 0xeb5b18 : 0xffc126, j * 0.35, 1, 0, 0.54, 2.36, 0.58, 'glow');
      } else if (b.type === 'swing') {
        orb(r, bronze, 0, 0, 0, 1.79);
        cyl(r, ink, 0, 3, 0, 0.09, 6, 0.09);
      } else if (b.type === 'blade') {
        const m = model('gear');
        m.scale.setScalar(2);
        m.rotation.x = pi / 2;
        r.add(m);
      } else box(r, 0x574f42, 0, 1.5, 0, 2.2, 3, 1.85, 'wall');
      return { r, b, mark };
    });
    if (id === 8) {
      this.pulse = ring(scene, 0xff763a, 0, 0.24, -61, 1, true);
      this.lightBeam = group(scene, 0, 1.39, -72);
      for (let j = 0; j < 9; j++) {
        const mat = new T.MeshBasicMaterial({
          color: j % 2 ? 0xf9b646 : 0xfff6af,
          transparent: true,
          opacity: j ? 0.23 : 0.72,
          depthWrite: false,
          blending: T.AdditiveBlending,
        });
        const beam = part(this.lightBeam, 'cone', mat, 0, 6, 0, 0.36 + j * 0.136, 12, 0.38 + j * 0.136);
        beam.rotation.x = pi + 0.061 * Math.sin(j * 2.4);
        beam.rotation.z = 0.062 * Math.cos(j * 2.4);
      }
      glow(this.lightBeam, 0, 0.3, 0, 3.2, gold);
      this.burst = new T.PointLight(0xffc85f, 0, 11, 1.47);
      this.burst.position.set(0, 2.43, -72);
      scene.add(this.burst);
      for (const j of [-1, 1]) {
        const a = human(scene, j < 0 ? 'martin' : 'diana');
        a.root.position.set(j * 2, 0, -98);
      }
    }
    this.hero = human(scene);
    this.cat = ted(scene);
    this.shadow = shadow(scene, 1.68);
    this.catShadow = shadow(scene, 0.94);
    this.motes = motes(scene, 520, 28, 12, 42);
    this.flash = glow(this.hero.root, 0, 1.52, 0.45, 3.7, 0xffedbb);
    this.first = true;
  }
  update(t, dt, cam) {
    const { g } = this,
      { s, level: l } = g,
      p = s.p,
      view = this.scene;
    this.legacyScenic?.(g, t);
    this.scenic?.(g, dt);
    for (const { pad, aura, k, y } of this.pads) {
      const a = s.locks[k],
        pressed = a.done || a.pressed ? 1 : clamp((a.paw || 0) * 1.2, 0, 1);
      pad.position.y = y - pressed * 0.083;
      aura.material.opacity = 0.72 * pressed;
    }
    this.sections.forEach((r, i) => (r.visible = l.custom || Math.abs(p.z - 10 - 20 * i) < 54 || !!g.shot));
    this.moving.forEach(({ r, b, home }) => {
      r.visible = !b.disabled;
      r.position.y = b.top - home;
    });
    this.lifts.forEach(({ r, b }) => (r.position.y = b.top));
    this.gates.forEach(({ m, b }) => {
      m.position.y = b.base;
    });
    if (this.bridge)
      this.bridge.rotation.x = -pi * 0.5 * (1 - this.gates.find((v) => v.b.k === 0).m.position.y / 4);
    this.tiles.forEach(({ r, b }) => {
      const warning = b.j in s.fallen && !b.disabled;
      r.position.y = -b.drop + (warning ? Math.sin(s.time * 37) * 0.034 : 0);
      r.position.x = warning ? Math.sin(s.time * 47) * 0.046 : 0;
      r.visible = b.drop < 10;
    });
    this.water.forEach(({ b, m }) => {
      m.position.y = b.y;
      ripple(m, t);
    });
    this.fires.forEach((f, i) => (f.scale.y = 0.95 + 0.24 * Math.sin(t * 13 + i)));
    const flame = this.fires.reduce(
      (best, f) =>
        !best ||
        best.parent.position.distanceToSquared(this.hero.root.position) >
          f.parent.position.distanceToSquared(this.hero.root.position)
          ? f
          : best,
      null
    );
    if (flame) {
      this.warm.position.copy(flame.parent.position);
      this.warm.position.y += 1.8;
      this.warm.intensity = 12 + 2 * Math.sin(t * 11);
    }
    this.motes.position.set(p.x + Math.sin(t * 0.28), p.y + Math.sin(t * 0.41) * 0.56, -p.z);
    for (const { o, base, m, beam, dial, actor } of this.objects) {
      const a = s.locks[o.k], contact = p.interaction?.o === o ? p.interaction : null;
      base.visible = distance(o, p) < 40 || !!g.shot;
      if (o.kind === 'pump') {
        base.visible &&= available(g, o);
        m.rotation.z = a.water * pi * 2;
        continue;
      }
      if (o.kind === 'block') {
        if (contact) base.position.x = contact.block;
        else base.position.x += (o.x + a.dial - base.position.x) * (1 - Math.exp(-dt * 16));
        continue;
      }
      if (actor) {
        animate(actor, distance(p, o) < 3 ? 'look' : 'idle', t, t, dt);
        const angle = distance(p, o) < 4 ? Math.atan2(p.x - o.x, o.z - p.z) : 1.23;
        actor.root.rotation.y +=
          Math.atan2(Math.sin(angle - actor.root.rotation.y), Math.cos(angle - actor.root.rotation.y)) *
          Math.min(1, dt * 4);
        continue;
      }
      if (o.kind === 'guardian') {
        base.visible = !a.done;
        m.rotation.z = t;
        continue;
      }
      if (o.kind === 'open') {
        const u = g.film === 'final' ? clamp(g.elapsed / 1.55, 0, 1) : s.escape ? 1 : 0;
        m.position.y = 1.03;
        m.scale.setScalar(0.69);
        m.rotation.y = u ? 1.16 : Math.sin(t * 0.83) * 0.57;
        m.children[0].getObjectByName('Lid').rotation.x = -u * 1.97;
        this.lightBeam.scale.setScalar(0.001 + Math.max(0, u - 0.36) * 1.55);
        this.burst.intensity = u * (28 + 2 * Math.cos(t * 6));
        continue;
      }
      if (['relic', 'cog', 'half', 'half2', 'exit', 'key', 'cache'].includes(o.kind)) {
        base.visible &&= contact ? !contact.taken : available(g, o);
        m.rotation.y = t * 1.31;
        m.position.y = contact?.height ?? 1.21 + 0.13 * Math.sin(s.time * 2.1);
        continue;
      }
      if (o.kind.startsWith('bell')) {
        m.rotation.z = distance(o, p) < 2 && p.action > 0 ? 0.4 * Math.sin(t * 18) : 0;
        continue;
      }
      if (beam) {
        m.rotation.y = beam.rotation.y = (-a.dial * pi) / 4;
      } else if (dial) {
        m.rotation.z += ((-a.dial * pi) / 2 - m.rotation.z) * Math.min(1, dt * 11);
        dial.forEach((v, i) => {
          v.visible = i === a.dial;
          v.rotation.z = (a.dial * pi) / 2;
        });
      } else if (o.kind === 'rope') m.position.y = 1 + a.dial * 0.47;
      else if (['gear', 'drain', 'flood'].includes(o.kind)) m.rotation.z = (a.dial + a.water) * 1.48;
      else m.rotation.z = contact?.angle ?? (available(g, o) ? 0.51 : -0.89);
      if (o.kind === 'pylon') m.visible = available(g, o);
    }
    for (const { r, b } of this.foes) {
      r.position.set(b.x, b.groundY ?? 0, -b.z);
      r.rotation.y = Math.sin(s.time);
      r.rotation.z = s.stun ? 0.92 : 0;
    }
    for (const { r, b, mark } of this.hazards) {
      mark.visible = b.warn ? Math.sin(t * 18) > 0 : !!b.active;
      mark.position.x = b.x + (b.offset || 0);
      mark.position.z = -b.z - (b.dz || 0);
      if (b.type === 'poison') {
        r.visible = b.active || b.warn;
        r.rotation.y = t * 0.42;
        r.scale.y = b.active ? 1.7 : 0.27;
      }
      if (b.type === 'swing') r.rotation.z = Math.asin((b.offset || 0) / 6);
      r.position.set(
        b.x + (b.offset || 0),
        (b.y || 0) + (b.height || 0) + (['rock', 'blade', 'avalanche'].includes(b.type) ? 1 : 0),
        -b.z - (b.dz || 0)
      );
      if (b.type === 'avalanche') {
        r.visible = !!b.active;
        mark.visible = r.visible;
      }
      if (b.type === 'rock' || b.type === 'avalanche') r.rotation.x = -s.time * 3;
      if (b.type === 'blade') r.rotation.y = t * 4;
      if (b.type === 'fire') r.scale.y = b.active ? 1 : b.warn ? 0.27 : 0.04;
    }
    if (this.pulse) {
      this.pulse.visible = !s.locks[2].done && !s.stun;
      this.pulse.scale.setScalar((s.time % 4) * 6);
      this.lightBeam.visible = g.film === 'final' || s.escape;
    }
    this.sun.position.set(p.x + 8 + 0.9 * Math.sin(t * 0.32), p.y + 17, -p.z + 7);
    this.sun.target.position.set(p.x, p.y, -p.z);
    this.lamp.visible = p.light;
    this.lamp.position.set(p.x, p.y + 1.64, -p.z);
    this.lamp.target.position.set(p.x + Math.sin(p.yaw) * 5, p.y + 1, -p.z - Math.cos(p.yaw) * 5);
    const a = this.hero,
      b = this.cat,
      d = s.ted;
    a.root.position.set(p.x, p.y, -p.z);
    a.root.rotation.y = pi - p.yaw;
    if (g.film === 'final') {
      const f = clamp(g.elapsed * 2.4, 0, 1);
      a.root.position.lerp(new T.Vector3(-0.66, 0, -71.47), f);
      a.root.rotation.y = pi - 0.82;
    }
    animate(a, g.mode === 'inventory' ? 'open' : g.film === 'final' ? 'inspect' : p.pose, t, p.step, dt, p);
    this.flash.visible = s.attack > 1 || p.light;
    this.flash.material.opacity = s.attack > 1 ? 1 : 0.17;
    b.root.position.set(d.x, d.y, -d.z);
    b.root.rotation.y = pi - d.yaw;
    catPose(b, t, d.moving, d.sleep, d.pose);
    if (g.film === 'end14') {
      const z = l.ending?.z ?? 111;
      const u = clamp((g.elapsed - 1.3) / 2.6, 0, 1);
      b.root.position.set(1.1 + 2 * u, Math.sin(u * pi) * 0.95 + 0.26 * u, -z + 0.5 - u * 0.9);
      b.root.rotation.y = 1.94 - 2.22 * u;
      catPose(b, t, u < 1, g.elapsed > 10.45, u === 1 && g.elapsed < 6.2 ? 'groom' : 'sit');
      b.head.rotation.y = 0.06 * Math.sin(t);
    }
    if (g.film === 'final') {
      b.root.position.set(1.03, 0, -71.44);
      b.root.rotation.y = -0.83;
    }
    const y = floor(l, p.x, p.z, p.y)?.top ?? -20;
    this.shadow.position.set(p.x, y + 0.021, -p.z);
    this.catShadow.position.set(
      b.root.position.x,
      (floor(l, b.root.position.x, -b.root.position.z, b.root.position.y)?.top ?? -20) + 0.025,
      b.root.position.z
    );
    view.background = p.dive ? sea : this.sky;
    view.fog = p.dive ? haze : this.fog;
    this.camera(cam, dt);
  }
  camera(cam, dt) {
    const { g } = this,
      { s, level: l } = g,
      p = s.p,
      h = p.pull ? this.hero.hips.position.y + 0.415 * Math.cos(this.hero.body.rotation.x)
        : p.crawl ? 0.57 : p.swim ? 0.72 : 1.32;
    const look = new T.Vector3(p.x, p.y + h, -p.z);
    const dz = Math.cos(s.yaw),
      dx = Math.sin(s.yaw),
      pitch = p.dive ? clamp(s.pitch, -0.58, 0.54) : s.pitch;
    const dir = new T.Vector3(-dx * Math.cos(pitch), Math.sin(pitch), dz * Math.cos(pitch));
    let dist = p.hang || p.climb || p.pull ? 5.3 : p.long ? 5.15 : 4.55;
    const test = look.clone();
    for (let r = 0.16; r <= dist; r += 0.085) {
      test.copy(look).addScaledVector(dir, r);
      if (blocked(l, test.x, -test.z, test.y - 0.11, 0.22, 0.13)) {
        dist = Math.max(0.15, r - 0.15);
        break;
      }
    }
    const goal = look.clone().addScaledVector(dir, dist);
    const catView =
      !g.shot &&
      !g.film &&
      l.locks.find(
        (q) => q.hatch && s.locks[q.k].called && s.locks[q.k].stage === 2 && distance(p, q.hatch) < 7
      );
    if (catView) {
      const h = catView.hatch;
      look.set(h.x, (h.y || 0) + 0.34, -h.z - 2.98);
      goal.set(h.x + 0.87, (h.y || 0) + 1.06, -h.z - 5.1);
    }
    if (g.shot) {
      const shot = g.shot;
      look.set(shot.x, shot.y ?? 1.86, -shot.z);
      if (shot.side) goal.copy(look).add(new T.Vector3(-Math.sign(shot.x) * 5.5, 1.15, 1.4 - shot.t));
      else if (shot.opening && l.opening) {
        goal.set(p.x - 2.5 * dx + Math.sin(shot.t) * 0.62, p.y + 2.2 + shot.t * 0.9, -p.z + 2.5 * dz);
      } else if (shot.opening) {
        const offset = [0, 0, -2, 3, 0, 2, -1, -2, 1, -2, 1.5, -1, 2.8, -3, 0][s.id];
        goal.set(
          offset + Math.sin(shot.t) * 1.2,
          2.25 + shot.t * (s.id === 10 ? 2.15 : 1.46),
          -1.2 - shot.t * 0.76
        );
        look.y = s.id === 13 ? 5 : 2.7;
      } else if (shot.overview) goal.copy(look).add(new T.Vector3(3.1 - shot.t * 2, 4.8, 7.7));
      else goal.copy(look).add(new T.Vector3(1.9 - shot.t * 1.9, 1.7, 5));
    }
    if (g.film === 'final') {
      const a = 0.56 + g.elapsed * 0.07;
      look.set(0, 1.06, -71.76);
      goal.set(3.95 * Math.cos(a), 1.87 + 0.26 * Math.sin(a), -71.66 - 3.95 * Math.sin(a));
    }
    if (g.film === 'home') {
      look.set(0, 1.22, -97);
      goal.set(-2.5, 2.35, -92);
    }
    if (g.film?.startsWith('end')) {
      const z = l.ending?.z ?? (s.id >= 9 ? 111 : 73),
        u = g.elapsed;
      if (g.film === 'end14' && u > 3.05) {
        look.set(3.1, 0.55, -z - 0.4);
        goal.set(2.26, 1.48, -z + 1.52);
      } else if (l.ending) {
        const a = l.ending;
        look.set(a.x, a.y, -a.z);
        goal.set(a.x + 3.4 * Math.cos(u * 0.5), a.y + 1.3, -a.z + (a.cameraZ ?? 4.8));
      } else {
        look.set(0, 2.5, -z - 1);
        goal.set(4 * Math.cos(u * 0.7), 1.4 + Math.min(u, 3) * 0.7, -z + 6);
      }
    }
    if (
      this.first ||
      !!catView !== this.catView ||
      (!g.shot && this.cut) ||
      (g.shot && !this.cut) ||
      dist < 2.5 ||
      (!this.cut && !g.shot && cam.position.distanceTo(goal) > 5)
    )
      cam.position.copy(goal);
    else cam.position.lerp(goal, 1 - Math.exp(-dt * (g.shot ? 7 : 15)));
    this.cut = !!g.shot;
    this.catView = !!catView;
    this.first = false;
    if ((!g.shot || g.shot.overview || g.shot.opening) && !g.film) {
      const ray = cam.position.clone().sub(look),
        len = ray.length();
      ray.normalize();
      for (let r = 0.08; r < len; r += 0.08) {
        test.copy(look).addScaledVector(ray, r);
        if (blocked(l, test.x, -test.z, test.y - 0.09, 0.18, 0.12)) {
          cam.position.copy(look).addScaledVector(ray, r - 0.08);
          break;
        }
      }
    }
    this.hero.root.visible = cam.position.distanceTo(look) > 0.72 || !!g.shot || !!g.film;
    cam.lookAt(look);
  }
  dispose() {
    dispose(this.scene);
  }
}
const sea = new T.Color(0x125763),
  haze = new T.FogExp2(0x125763, 0.105);
