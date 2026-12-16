// Purrtal — Ted and his forepaws. The third-person rig is visible to the
// exit cameras (layer 1) and the paired first-person paws to the eye (layer 2).
(() => {
  'use strict';
  const T = window.THREE;
  const { max, min, sin, cos, PI, abs } = Math;
  const clamp = (t, lo = 0, hi = 1) => max(lo, min(t, hi));
  const fade = (a, b, t) => {
    const u = clamp((t - a) / (b - a));
    return u * u * (3 - 2 * u);
  };
  const damp = (v, t, d) => v + (t - v) * (1 - Math.exp(-d));
  const color = (n) => new T.Color(n);
  const sides = [-1, 1];
  function group(parent, name) {
    const g = new T.Group();
    g.name = name;
    parent.add(g);
    return g;
  }
  function part(parent, name, geometry, material) {
    const m = new T.Mesh(geometry, material);
    m.name = name;
    m.frustumCulled = false;
    parent.add(m);
    return m;
  }
  function paperHat(head) {
    const hat = group(head, 'Kassenbon · Papierhut');
    const paper = new T.MeshLambertMaterial({ color: 0xfff8df, side: T.DoubleSide, vertexColors: true });
    const points = [],
      tints = [];
    function fold(a, b, c, n) {
      points.push(...a, ...b, ...c);
      const tone = color(n);
      for (let i = 0; i < 3; i++) tints.push(tone.r, tone.g, tone.b);
    }
    for (const s of sides) {
      const a = [-0.16, 0, s * 0.077],
        b = [0.16, 0, s * 0.077],
        l = [0, 0.17, 0.007],
        f = [0, 0.009, s * 0.103];
      fold(a, l, f, 0xfff8ed);
      fold(f, l, b, 0xe8ece8);
      const e = [-0.17, 0.044, s * 0.095],
        r = [0.17, 0.044, s * 0.095];
      fold([-0.15, 0, s * 0.11], e, r, 0xffffff);
      fold([-0.15, 0, s * 0.11], r, [0.15, 0, s * 0.11], 0xfaf9f2);
      fold([s * 0.16, 0, -0.077], [s * 0.16, 0, 0.077], l, 0xc4cbd1);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(tints, 3));
    g.computeVertexNormals();
    part(hat, 'Gefalteter Beleg', g, paper);
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 48;
    const c = canvas.getContext('2d');
    c.fillStyle = '#fbedd9';
    c.fillRect(0, 0, 256, 48);
    c.fillStyle = '#284551';
    for (let i = 0; i < 25; i++) c.fillRect(12 + i * 4, 5, 1 + ((i * 7) % 3), 33);
    c.font = 'bold 32px Consolas';
    c.fillText('05.35', 128, 35);
    const label = new T.CanvasTexture(canvas);
    label.colorSpace = T.SRGBColorSpace;
    const band = part(
      hat,
      'Kassenzeit',
      new T.PlaneGeometry(0.245, 0.038),
      new T.MeshBasicMaterial({ map: label }),
    );
    band.rotation.set(0.31, PI, 0);
    band.position.set(0, 0.022, -0.107);
    hat.position.set(0.016, 0.206, -0.032);
    hat.rotation.set(0.015, 0.06, 0.115);
    hat.visible = false;
    return hat;
  }
  // Short blue-grey undercoat. Data is local so file:// never taints a canvas.
  function coat() {
    const n = 96,
      data = new Uint8Array(n * n * 4);
    let seed = 107;
    const a = Float32Array.from(
      { length: n * n },
      () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
    );
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        let k = 0;
        for (let i = 0; i < 6; i++) k += a[((y + i) % n) * n + ((x + Math.round(i * 0.235)) % n)];
        const j = (y * n + x) * 4;
        data[j] = data[j + 1] = data[j + 2] = clamp(180 + 14 * k + 21 * a[j / 4], 150, 255);
        data[j + 3] = 255;
      }
    const map = new T.DataTexture(data, n, n);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.magFilter = T.LinearFilter;
    map.generateMipmaps = true;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.needsUpdate = true;
    return map;
  }
  // Merge rigid toe, pad and wrist pieces with their baked soft studio light.
  // This keeps the paws legible even in an unlit shaft.
  function builder(parent, name, map = null) {
    const positions = [],
      indices = [],
      cols = [],
      uv = [];
    function add(g, tint) {
      const p = g.attributes.position,
        ns = g.attributes.normal,
        us = g.attributes.uv;
      const base = positions.length / 3;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i);
        positions.push(x, y, z);
        const l = clamp(
          0.56 + 0.35 * ns.getZ(i) + 0.56 * ns.getY(i) - 0.22 * Math.sign(x) * ns.getX(i),
          0.28,
          1.5,
        );
        const lit = typeof tint === 'function' ? tint(x, y, z) : color(tint);
        const rim = 0.058 * Math.pow(1 - abs(ns.getZ(i)), 3);
        cols.push(lit.r * l + rim, lit.g * l + rim, lit.b * l + rim * 1.3);
        uv.push(2.3 * us.getX(i), us.getY(i) * 1.1);
      }
      const size = g.index ? g.index.count : p.count;
      for (let i = 0; i < size; i++) indices.push(base + (g.index ? g.index.getX(i) : i));
      g.dispose();
    }
    function round(x, y, z, a, b, c, tint, tilt = 0) {
      add(new T.SphereGeometry(1, 20, 14).scale(a, b, c).rotateZ(tilt).translate(x, y, z), tint);
    }
    function finish() {
      const g = new T.BufferGeometry();
      g.setIndex(indices);
      g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      const m = new T.MeshBasicMaterial({ vertexColors: true, map, fog: false, toneMapped: false });
      return part(parent, name, g, m);
    }
    return { add, round, finish };
  }
  function firstPaw(hands, side, map) {
    const wrist = group(hands, side < 0 ? 'I · linke Pfote' : 'II · rechte Pfote');
    const paw = group(wrist, 'Handwurzel');
    const fingers = group(paw, 'Zehen');
    const charcoal = 0x535562,
      mist = 0xaaaeb8;
    const silver = (x, y, z) =>
      color(charcoal).lerp(color(mist), clamp(0.42 + 1.5 * y - 0.64 * abs(x) + 0.28 * z));
    const fur = builder(wrist, 'Unterarm', map);
    fur.add(new T.CylinderGeometry(0.106, 0.155, 1.85, 24, 9).translate(0, -0.945, 0.002), silver);
    fur.round(0, -0.044, 0, 0.117, 0.132, 0.097, silver);
    fur.finish();
    const palm = builder(paw, 'Fell und Ballen', map);
    palm.round(0, 0.068, 0.002, 0.17, 0.151, 0.127, silver);
    palm.round(0, 0.083, -0.092, 0.093, 0.079, 0.045, 0xb57883);
    palm.round(-0.046, 0.063, -0.105, 0.06, 0.051, 0.03, 0xb57883);
    palm.round(0.046, 0.063, -0.105, 0.06, 0.051, 0.03, 0xb57883);
    palm.finish();
    const digits = builder(fingers, 'Zehenspitzen', map);
    for (let i = -1.5; i <= 1.5; i++) {
      const outside = abs(i) - 0.5,
        x = i * 0.078,
        y = 0.178 - outside * 0.028;
      const buff = (x, y, z) => color(0x696b79).lerp(color(0xb4b4be), clamp((y - 0.065) * 4.1));
      digits.round(x, y, 0.019, 0.058, 0.101 - outside * 0.014, 0.084, buff, -i * 0.12);
      digits.round(x, y + 0.019, -0.04, 0.037, 0.05, 0.039, 0xa56c78, -i * 0.12);
      digits.round(x, y + 0.018, -0.057, 0.031, 0.039, 0.026, 0xc0838b, -i * 0.12);
    }
    digits.finish();
    const band = builder(wrist, 'Porzellanmanschette');
    band.add(new T.CylinderGeometry(0.137, 0.14, 0.138, 28).translate(0, -0.127, 0), 0xe5f1f1);
    for (const i of [-1, 1])
      band.add(
        new T.CylinderGeometry(0.14, 0.143, 0.018, 28).translate(0, -0.127 + i * 0.071, 0),
        0x243a44,
      );
    band.round(0, -0.124, 0.121, 0.068, 0.053, 0.024, 0x112530);
    band.finish();
    const led = new T.MeshBasicMaterial({
      color: side < 0 ? 0x16e3ff : 0xff8b38,
      fog: false,
      toneMapped: false,
    });
    const light = part(wrist, 'Klappenlicht', new T.CylinderGeometry(0.1415, 0.142, 0.018, 32), led);
    light.position.y = -0.094;
    const glyph = side < 0 ? [0] : [-0.015, 0.015];
    for (const x of glyph) {
      const stripe = part(wrist, 'Markierung', new T.BoxGeometry(0.012, 0.055, 0.008), led);
      stripe.position.set(x, -0.127, 0.145);
    }
    return { wrist, paw, fingers, led, side };
  }
  // Bend only the distal foreleg. The shared rig rebuilds the base pose each
  // frame, and the paw and sleeve then travel together without a detached wrist.
  function tap(leg, weight) {
    if (weight < 0.0002) return;
    const dx = leg.side * 0.044 * weight,
      dy = 0.27 * weight,
      dz = -0.271 * weight;
    const attrs = leg.skin.geometry.attributes,
      p = attrs.position;
    for (let i = 0; i < p.count; i++) {
      const u = attrs.uv.getY(i) * 0.5;
      const f = fade(0.16, 0.94, u),
        arch = sin(PI * f);
      p.setXYZ(
        i,
        p.getX(i) + dx * f,
        p.getY(i) + dy * f - 0.04 * weight * arch,
        p.getZ(i) + dz * f + 0.029 * weight * arch,
      );
    }
    p.needsUpdate = true;
    leg.skin.geometry.computeVertexNormals();
    const pos = leg.foot.position;
    pos.set(pos.x + dx, pos.y + dy, pos.z + dz);
    leg.foot.rotation.x += 0.31 * weight;
  }
  class PurrTed {
    constructor(scene, camera) {
      this.cat = new window.TedCat();
      this.root = this.cat.root;
      this.root.scale.setScalar(0.78);
      this.camera = camera;
      this.ready = this.cat.ready;
      this.hat = paperHat(this.cat.head);
      for (const leg of this.cat.legs) {
        if (leg.back) continue;
        const trim = part(
          leg.foot,
          'Kontaktstreifen',
          new T.TorusGeometry(0.062, 0.0075, 7, 24),
          new T.MeshBasicMaterial({ color: leg.side < 0 ? 0x31e4fc : 0xff8537 }),
        );
        trim.rotation.x = PI / 2;
        trim.position.set(0, 0.043, 0.003);
      }
      const blob = document.createElement('canvas');
      blob.width = blob.height = 96;
      const context = blob.getContext('2d');
      const shade = context.createRadialGradient(48, 48, 5, 48, 48, 48);
      shade.addColorStop(0, 'rgba(12,22,29,.68)');
      shade.addColorStop(0.48, 'rgba(12,22,29,.37)');
      shade.addColorStop(1, 'rgba(12,22,29,0)');
      context.fillStyle = shade;
      context.fillRect(0, 0, 96, 96);
      const contact = new T.CanvasTexture(blob);
      contact.colorSpace = T.SRGBColorSpace;
      this.shadow = part(
        this.root,
        'Bodenkontakt',
        new T.PlaneGeometry(0.92, 1.39),
        new T.MeshBasicMaterial({ map: contact, transparent: true, depthWrite: false }),
      );
      this.shadow.rotation.x = -PI / 2;
      this.shadow.position.set(0, 0.009, -0.06);
      this.root.traverse((p) => p.layers.set(1));
      scene.add(this.root);
      this.hands = group(camera, 'Ted · Vorderpfoten');
      const map = coat();
      this.paws = sides.map((s) => firstPaw(this.hands, s, map));
      this.hands.traverse((p) => p.layers.set(2));
      this.time = 0;
      this.carry = 0;
      this.air = 0;
      this.gait = 0;
      this.turn = 0;
      this.look = 0;
      this.speed = 0;
      this.wasOnFloor = true;
      this.events = Object.create(null);
    }
    act(name) {
      this.events[name] = this.time;
    }
    update(dt, state = {}) {
      const {
        x = 0,
        y = 0,
        z = 0,
        yaw = 0,
        pitch = 0,
        speed = 0,
        vy = 0,
        grounded = true,
        carrying = false,
        hat = false,
        reduced = false,
        showBody = false,
      } = state;
      dt = clamp(dt, 0, 0.1);
      this.time += dt;
      if (!grounded && this.wasOnFloor) this.act('jump');
      if (grounded && !this.wasOnFloor) this.act('land');
      this.wasOnFloor = grounded;
      const since = (k) => this.time - (this.events[k] ?? -999);
      const pulse = (k, up, down) => fade(0, up, since(k)) * (1 - fade(up, down, since(k)));
      const lift = pulse('jump', 0.15, 0.57),
        thud = pulse('land', 0.067, 0.265),
        warp = pulse('warp', 0.065, 0.38);
      const meow = pulse('meow', 0.09, 0.52),
        take = pulse('pickup', 0.14, 0.36),
        release = pulse('drop', 0.11, 0.32);
      const push = pulse('push', 0.106, 0.39),
        shock = pulse('fall', 0.075, 0.58),
        proud = pulse('paper', 0.2, 1.2);
      const left = pulse('gate0', 0.105, 0.36),
        right = pulse('gate1', 0.105, 0.36);
      const fatigue = reduced ? 0.16 : 1;
      this.carry = damp(this.carry, carrying ? 1 : 0, dt * 16);
      this.air = damp(this.air, grounded ? 0 : 1, dt * 19);
      this.speed = damp(this.speed, clamp(speed / 4.5), dt * 15);
      const stepTime = dt * clamp(speed / 3.95, 0.28, 1.36);

      this.gait += grounded ? dt * min(speed, 6) * 3.52 : 0;
      const phase = this.gait;
      const rig = this.cat;
      this.root.position.set(x, y, z);
      this.shadow.visible = grounded;
      this.root.rotation.y = yaw;
      const delta = (this.lastYaw ?? yaw) - yaw;
      this.lastYaw = yaw;
      this.turn = damp(this.turn, clamp(Math.atan2(sin(delta), cos(delta)) * 2.6, -0.45, 0.45), dt * 12);
      const leaping = grounded ? -1 : clamp(0.5 - vy * 0.071, 0.11, 0.88);
      const motion = grounded && speed > 0.15;
      const idle = !motion && grounded;
      const peek = clamp(sin(this.time * 0.85 - 0.5) * 6.2 - 5.12) * Number(idle);
      this.look = damp(
        this.look,
        clamp(0.22 * (left - right) + 0.106 * peek - 0.1 * proud, -1, 1),
        dt * 13,
      );
      rig.update(idle ? dt : stepTime, {
        idle,
        speed: 4.05,
        jump: leaping,
        landing: clamp(since('land') / 0.26),
        proud: 0.42 * meow + 0.6 * proud,
        near: 0.4 * warp,
        panic: shock * 0.56,
        lean: this.turn * 0.35,
        look: this.look * 0.23,
      });
      if (idle) {
        for (const leg of rig.legs) {
          if (!leg.back) tap(leg, leg.side < 0 ? left : max(right, push));
        }
      }
      const blink = 1 - fade(0.007, 0.09, abs(((this.time + 0.84) % 3.75) - 0.1));
      const stare = 0.25 + 0.19 * this.air + 0.38 * warp + 0.25 * meow + 0.1 * proud;
      for (const eye of rig.eyes) eye.set(clamp(stare), blink * (1 - warp), 0.65 * (right - left));
      rig.head.rotation.x +=
        clamp(pitch * 0.64, -0.56, 0.72) + 0.15 * meow + 0.11 * proud - 0.15 * this.carry + 0.08 * peek;
      rig.head.rotation.y +=
        0.1 * sin(this.time * 0.82) * Number(idle) + 0.22 * (left - right) + 0.13 * peek - 0.16 * warp;
      rig.head.rotation.z += 0.13 * meow - 0.16 * proud + 0.043 * sin(this.time * 1.4) + 0.12 * peek;
      rig.ears[0].rotation.y -= 0.47 * left + 0.29 * meow + 0.27 * warp;
      rig.ears[1].rotation.y += 0.47 * right + 0.29 * meow + 0.27 * warp;
      rig.ears[0].rotation.x += 0.26 * thud + 0.2 * peek;
      rig.ears[1].rotation.x += 0.26 * thud;
      rig.bell.rotation.z += 0.17 * meow + 0.18 * warp + 0.07 * sin(this.time * 3.4) * this.speed;
      if (meow > 0.01) {
        rig.jaw.visible = true;
        rig.jaw.scale.set(0.8, 0.87 * meow, 1);
      }
      this.hat.visible = !!hat;
      this.hat.rotation.z = 0.115 + 0.055 * sin(this.time * 3.9) + 0.16 * thud - 0.1 * lift;
      this.hands.visible = !showBody;
      const fov = this.camera.fov || 74,
        aspect = this.camera.aspect || 1;
      const tangent = Math.tan((fov * PI) / 360);
      const size = 0.18 * tangent,
        radius = clamp(aspect, 0.53, 1);
      // The held tin sits 68 cm in front of the eyes. Compensate for the
      // camera's vertical FoV so both paws touch it on wide and narrow screens.
      const grip = clamp(0.235 / tangent + 0.138 * radius, 0.273, 0.61);
      const liftToTin = clamp(0.9 - 0.36 / tangent, 0.31, 0.56);
      const reach = clamp(aspect * 0.47, 0.35, 0.91);
      const downward = fade(0.16, 1.04, -pitch);
      for (const { wrist, paw, fingers, led, side } of this.paws) {
        const cast = side < 0 ? left : right;
        const wave = this.speed * fatigue * (1 - this.air) * sin(phase) * side;
        const contact = this.carry;
        const mitt = max(cast, push * (side === 1 ? 1 : 0.28));
        const pawRise =
          (0.54 * mitt + 0.16 * lift + 0.1 * warp + 0.22 * take + 0.15 * release + 0.083 * proud) *
          (0.47 + 0.53 * fatigue);
        const shift = 0.07 * wave + 0.009 * sin(this.time * 2.81) * fatigue;
        const hover = clamp(
          0.28 * downward * (1 - contact) +
            0.16 * this.air +
            liftToTin * contact +
            pawRise -
            shift -
            0.13 * thud -
            0.23 * shock,
          -0.18,
          0.72,
        );

        const xPos =
          side *
          (reach * (1 - contact) * (1 - 0.46 * mitt) + (grip + 0.036 * mitt) * contact - 0.023 * wave);
        wrist.position.set(size * xPos, size * (-0.99 + hover), -0.18 - 0.028 * mitt - 0.006 * wave);
        wrist.scale.setScalar(size * radius * (1 - 0.19 * contact));
        wrist.rotation.set(
          -0.64 - 0.13 * downward + 0.27 * mitt + 0.18 * contact + 0.075 * wave,
          side * (0.14 + 0.32 * contact + 0.23 * mitt),
          side * (0.43 + 0.26 * mitt - 0.23 * contact),
          'ZXY',
        );
        paw.rotation.x = 0.09 + 0.225 * cast + 0.16 * push + 0.16 * lift;
        paw.rotation.y = side * (0.35 * cast + 0.27 * contact);
        fingers.rotation.x = 0.06 - 0.1 * mitt + 0.1 * contact - 0.15 * take;
        fingers.scale.x = 1 + 0.16 * mitt - 0.047 * contact;
        led.color.setHex(side < 0 ? 0x00dbff : 0xff862d).lerp(color(0xffffff), 0.68 * cast + 0.22 * warp);
      }
    }
  }
  PurrTed.paperHat = paperHat;
  window.PurrTed = PurrTed;
})();
