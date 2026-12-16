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
  const white = color(0xffffff);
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
  // The cat asset also appears in several other games. Keep the extra adaptation
  // local to this pair of eyes, independent of their startled / relaxed shape.
  function pupilResponse(eye) {
    const shader = eye.cornea.material;
    const light = { value: 0.56 };
    shader.uniforms.purrLight = light;
    shader.fragmentShader =
      'uniform float purrLight;\n' +
      shader.fragmentShader
        .replace(
          'vec2(.32+.235*fear,.62+.045*fear)',
          'vec2(mix(.52,.148,purrLight)+.225*fear,.64+.04*fear)',
        )
        .replace('.10+.90*animated', 'max(.10+.90*animated,smoothstep(.10,.42,abs(purrLight-.55))*.88)');
    return light;
  }

  // TedCat supplies fresh joint arrays to its surface builder every frame.
  // Defer the three local sweeps until after the head has turned. This lets
  // a paw track the muzzle, with one mesh and normal update per limb.
  function deferSweep(mesh) {
    const sweep = { points: null, bend: mesh.bend.bind(mesh) };
    mesh.bend = (points) => {
      sweep.points = points;
    };
    return sweep;
  }

  function reachFoot(leg, dx, dy, dz, angle, curl, groom) {
    const joints = leg.sweep.points;
    if (abs(dx) + abs(dy) + abs(dz) > 0.0002) {
      for (let i = 2; i < joints.length; i++) {
        const f = fade(0.16, 0.94, i / (joints.length - 1)),
          arch = 4 * f * (1 - f);
        const joint = joints[i];
        joint[0] += dx * f - 0.139 * arch * groom;
        joint[1] += dy * f - (0.108 * dy + 0.09 * groom) * arch;
        joint[2] += dz * f - 0.116 * dz * arch;
      }
      const foot = leg.foot;
      foot.position.x += dx;
      foot.position.y += dy;
      foot.position.z += dz;
      foot.rotation.x += angle;
      foot.rotation.z += curl;
    }
    leg.sweep.bend(joints);
  }

  // Keep the tail base fixed. Let the tip follow the hip in a soft curl,
  // opening the silhouette during long falls.
  function driftTail(sweep, time, flight, drift, sneak, interest) {
    const points = sweep.points;
    for (let i = 1; i < points.length; i++) {
      const u = i / (points.length - 1),
        blend = fade(0.045, 0.93, u);
      points[i][0] +=
        blend *
        (0.128 * sin(time * 2.3 - u * 1.64) -
          0.125 +
          0.28 * drift +
          0.088 * interest * sin(time * 7.1 - u * 2.3));
      points[i][1] += blend * (-0.23 * flight + 0.035 * cos(time * 2.7 - u * 1.8) + 0.048 * interest);
      points[i][2] += blend * (0.29 * flight + 0.19 * sneak);
    }
    sweep.bend(points);
  }
  class PurrTed {
    constructor(scene, camera) {
      this.cat = new window.TedCat();
      this.root = this.cat.root;
      this.root.scale.setScalar(0.78);
      this.camera = camera;
      this.ready = this.cat.ready;
      this.hat = paperHat(this.cat.head);
      this.pupils = this.cat.eyes.map(pupilResponse);
      this.tongue = part(
        this.cat.head,
        'Zungenspitze',
        new T.SphereGeometry(1, 12, 8),
        new T.MeshLambertMaterial({ color: 0xdf8493 }),
      );
      this.tongue.visible = false;
      this.tail = deferSweep(this.cat.tail);
      for (const leg of this.cat.legs) {
        if (leg.back) continue;
        leg.sweep = deferSweep(leg.skin);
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
      this.gait = 0;
      this.air = 0;
      this.speed = 0;
      this.turn = 0;
      this.carry = 0;
      this.look = 0;
      this.flight = 0;
      this.impact = 0.4;
      this.carryOffset = new T.Vector3();
      this.groomTarget = new T.Vector3();
      this.wasOnFloor = true;
      this.previousVy = 0;
      this.groom = 0;
      this.still = 0;
      this.sneak = 0;
      this.brightness = 0.56;
      this.source = 0;
      this.tailTurn = 0;
      this.events = Object.create(null);
    }
    act(name) {
      this.events[name] = this.time;
      this.still = 0;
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
        light = 0.56,
        sneak = 0,
        soundSide = 0,
      } = state;
      dt = clamp(dt, 0, 0.1);
      this.time += dt;
      if (!grounded && this.wasOnFloor) this.act('jump');
      if (grounded && !this.wasOnFloor) {
        // Preserve the last inbound speed. The contact solver has zeroed vy.
        this.impact = 0.27 + 0.73 * fade(1.6, 10.5, -this.previousVy);
        this.act('land');
      }
      this.wasOnFloor = grounded;
      this.previousVy = vy;
      const since = (k) => this.time - (this.events[k] ?? -999);
      const pulse = (k, up, down) => fade(0, up, since(k)) * (1 - fade(up, down, since(k)));
      const lift = pulse('jump', 0.15, 0.57),
        thud = pulse('land', 0.072, 0.27) * this.impact,
        recoil = pulse('land', 0.19, 0.43) * this.impact,
        warp = pulse('warp', 0.065, 0.4);
      const meow = pulse('meow', 0.09, 0.52),
        take = pulse('pickup', 0.107, 0.33),
        heft = pulse('pickup', 0.258, 0.55),
        release = pulse('drop', 0.11, 0.32),
        push = pulse('push', 0.106, 0.39),
        shock = pulse('fall', 0.075, 0.58),
        proud = pulse('paper', 0.2, 1.2);
      const left = pulse('gate0', 0.105, 0.36),
        right = pulse('gate1', 0.105, 0.36);
      const amplitude = reduced ? 0.16 : 1;
      const delta = (this.lastYaw ?? yaw) - yaw;
      const pan = Math.atan2(sin(delta), cos(delta));
      const tilt = (this.lastPitch ?? pitch) - pitch;
      this.lastYaw = yaw;
      this.lastPitch = pitch;
      const walking = grounded && speed > 0.15;
      const idle = grounded && !walking;
      const windy = grounded ? 0 : fade(4.95, 9.15, Math.hypot(speed, vy));
      this.flight = damp(this.flight, windy, dt * (windy > this.flight ? 15 : 7));
      this.carry = damp(this.carry, carrying ? 1 : 0, dt * 16);
      this.sneak = damp(this.sneak, grounded ? clamp(sneak) : 0, dt * 16);
      this.air = damp(this.air, grounded ? 0 : 1, dt * 19);
      this.speed = damp(this.speed, clamp(speed / 4.5), dt * 15);
      this.turn = damp(this.turn, clamp(pan * 2.6, -0.45, 0.45), dt * 12);
      this.tailTurn = damp(this.tailTurn, this.turn, dt * 5.75);
      this.brightness = damp(this.brightness, clamp(light), dt * (light > this.brightness ? 8 : 2.2));
      const listen = fade(0, 0.086, since('listen')) * (1 - fade(0.8, 1.54, since('listen')));
      if (abs(soundSide) > 0.012 || since('listen') < 0.072)
        this.source = damp(this.source, clamp(soundSide, -1, 1), dt * 24);
      const attention = this.source * listen;
      // Mirror the player's curiosity only when the mouse, keys and voice are
      // all quiet. A new action lowers the paw immediately, even mid-lick.
      const resting =
        idle &&
        !reduced &&
        !carrying &&
        sneak < 0.02 &&
        abs(pitch) < 0.58 &&
        abs(pan) + abs(tilt) < 0.0015 &&
        listen < 0.01;
      this.still = resting ? this.still + dt : 0;
      const groomingClock = this.still % 15.5;
      const groomingStart = fade(7.52, 7.92, groomingClock) * (1 - fade(9.56, 10.06, groomingClock));
      this.groom = damp(this.groom, groomingStart, dt * (resting ? 25 : 31));
      const wash = this.groom * (1 - this.carry) * (1 - this.air);
      const lickBeat = 0.5 - 0.5 * cos((groomingClock - 7.93) * Math.PI * 3.88);
      const lick =
        wash * lickBeat * fade(7.92, 8.03, groomingClock) * (1 - fade(8.83, 9.07, groomingClock));
      const rub = wash * fade(8.9, 9.24, groomingClock) * (1 - fade(9.28, 9.78, groomingClock));
      const peek = fade(2.03, 2.49, groomingClock) * (1 - fade(2.9, 3.48, groomingClock));
      const breath = sin(this.time * 2.89);
      const lean = sin(this.time * 1.29) * Number(idle) * amplitude;
      this.gait += grounded ? dt * min(speed, 6) * 3.52 : 0;
      const phase = this.gait;
      const rig = this.cat;
      this.root.position.set(x, y, z);
      this.shadow.visible = grounded;
      this.root.rotation.y = yaw;
      const leaping = grounded ? -1 : clamp(0.5 - vy * 0.071, 0.11, 0.88);
      this.look = damp(
        this.look,
        clamp(0.22 * (left - right) + 0.106 * peek - 0.1 * proud + 0.1 * wash, -1, 1),
        dt * 13,
      );
      const worry = clamp(this.flight * 0.78 + shock * 0.56);
      const stepTime = idle ? dt : dt * clamp(speed / 3.95, 0.28, 1.36);
      rig.update(stepTime, {
        idle,
        speed: 4.05,
        jump: leaping,
        landing: clamp(since('land') / (0.2 + 0.12 * this.impact)),
        duck: 0.124 * this.sneak + 0.036 * take + 0.047 * wash + 0.041 * thud,
        proud: 0.42 * meow + 0.6 * proud + 0.47 * heft + 0.19 * recoil,
        near: 0.4 * warp + 0.24 * listen,
        panic: worry,
        lean: this.turn * 0.35 + 0.16 * lean + 0.11 * wash,
        look: this.look * 0.23,
      });
      driftTail(this.tail, this.time, this.flight, this.tailTurn, this.sneak, listen + wash);
      const blink = 1 - fade(0.007, 0.09, abs(((this.time + 0.84) % 3.75) - 0.1));
      const stare =
        0.25 +
        0.19 * this.air +
        0.33 * warp +
        0.25 * meow +
        0.1 * proud +
        0.14 * listen +
        0.53 * this.flight;
      const lids = max(
        blink * (1 - max(warp, this.flight)),
        0.2 * wash + 0.4 * lick + 0.51 * rub,
        0.48 * thud,
      );
      for (let i = 0; i < 2; i++) {
        this.pupils[i].value = this.brightness;
        rig.eyes[i].set(clamp(stare), clamp(lids), 0.65 * (right - left) + attention * 0.69 - 0.24 * wash);
      }
      const stepWeight = this.carry * walking * sin(phase * 2);
      rig.head.position.x += 0.012 * lean - 0.026 * wash;
      rig.head.position.y +=
        0.067 * this.carry -
        0.102 * take +
        0.018 * heft -
        0.084 * wash -
        0.033 * lick -
        0.033 * thud +
        0.012 * stepWeight;
      rig.head.position.z += 0.114 * this.carry - 0.027 * take + 0.027 * wash;
      rig.head.rotation.x +=
        clamp(pitch * 0.64, -0.56, 0.72) +
        0.15 * meow +
        0.11 * proud +
        0.08 * peek -
        0.29 * take +
        0.046 * heft -
        0.29 * wash -
        0.12 * lick +
        0.053 * this.flight;
      rig.head.rotation.y +=
        0.092 * lean + 0.22 * (left - right) + 0.13 * peek - 0.16 * warp - 0.27 * attention + 0.215 * wash;
      rig.head.rotation.z +=
        0.13 * meow -
        0.16 * proud +
        0.043 * lean +
        0.12 * peek -
        0.12 * attention +
        0.087 * wash +
        0.19 * rub;
      for (let i = 0; i < 2; i++) {
        const side = sides[i],
          directed = listen * (0.46 + 0.54 * side * this.source);
        const ear = rig.ears[i];
        ear.rotation.y += side * (0.47 * (i ? right : left) + 0.29 * meow + 0.27 * warp + 0.6 * directed);
        ear.rotation.x += 0.26 * thud - 0.26 * directed + (i ? 0 : 0.2 * peek + 0.38 * rub);
        ear.rotation.z += side * (0.15 * directed - 0.115 * this.flight);
      }
      rig.bell.rotation.z +=
        0.17 * meow + 0.18 * warp + 0.07 * sin(this.time * 3.4) * this.speed + 0.24 * thud - 0.17 * recoil;
      rig.bell.rotation.x += 0.24 * take - 0.18 * heft;
      if (meow > 0.01 || lick > 0.01) {
        rig.jaw.visible = true;
        rig.jaw.scale.set(0.8, max(0.87 * meow, 0.46 * lick), 1);
      }
      this.tongue.visible = lick > 0.04;
      if (this.tongue.visible) {
        this.tongue.position.set(0.004, -0.144 - 0.028 * lick, -0.282 - 0.021 * lick);
        this.tongue.scale.set(0.024, 0.011, 0.015 + 0.022 * lick);
        this.tongue.rotation.x = -0.48;
      }
      // Follow the animated muzzle in the skeleton's own coordinates so
      // Ted can tilt his head while licking a paw and wiping his cheek.
      const target = this.groomTarget;
      if (wash > 0.001) {
        rig.head.updateMatrix();
        target
          .set(-0.037 - 0.169 * rub, -0.189 + 0.254 * rub, -0.31 - 0.013 * rub)
          .applyMatrix4(rig.head.matrix);
        target.y -= 0.07 - 0.012 * lick;
        target.z -= 0.03;
      }
      for (const leg of rig.legs) {
        if (leg.back) continue;
        const d = leg.side,
          foot = leg.foot.position;
        const cast = idle ? (d < 0 ? left : max(right, push)) : 0;
        const groom = d < 0 && wash > 0.001 ? wash : 0;
        const spread = this.flight * this.air;
        reachFoot(
          leg,
          d * (0.044 * cast + 0.098 * spread) + (target.x - foot.x) * groom,
          0.27 * cast + (target.y - foot.y) * groom + 0.03 * spread,
          -0.271 * cast + (target.z - foot.z) * groom - 0.175 * spread,
          0.31 * cast + (0.32 + 0.53 * rub) * groom + 0.39 * spread,
          -0.41 * groom + 0.29 * d * spread,
          groom,
        );
      }
      this.hat.visible = !!hat;
      this.hat.rotation.z = 0.115 + 0.055 * sin(this.time * 3.9) + 0.16 * thud - 0.1 * lift - 0.071 * wash;
      this.hands.visible = !showBody;
      this.carryOffset.set(0, 0, 0);
      if (!reduced && carrying) {
        this.carryOffset.y = min(
          0.012,
          -0.064 * take + 0.009 * heft - 0.041 * thud + 0.006 * recoil + 0.004 * stepWeight,
        );
        this.carryOffset.z = -0.042 * take + 0.014 * heft - 0.021 * thud;
      }
      const fov = this.camera.fov || 74,
        aspect = this.camera.aspect || 1;
      const tangent = Math.tan((fov * PI) / 360);
      const size = 0.18 * tangent,
        radius = clamp(aspect, 0.53, 1);
      // Align the cuffs to the world-space tin at different fields of view.
      const grip = clamp(0.235 / tangent + 0.138 * radius, 0.273, 0.61);
      const liftToTin = clamp(0.9 - (0.36 - this.carryOffset.y / 0.68) / tangent, 0.21, 0.56);
      const reach = clamp(aspect * 0.47, 0.35, 0.91);
      const downward = fade(0.16, 1.04, -pitch);
      for (const { wrist, paw, fingers, led, side } of this.paws) {
        const cast = side < 0 ? left : right;
        const contact = this.carry;
        const groom = side < 0 ? wash : 0;
        const spread = this.air * this.flight * (1 - contact) * amplitude;
        const wave = this.speed * amplitude * (1 - this.air) * sin(phase) * side * (1 - 0.77 * contact);
        const mitt = max(cast, push * (side === 1 ? 1 : 0.28));
        const pawRise =
          (0.54 * mitt + 0.16 * lift + 0.1 * warp + 0.085 * take + 0.15 * release + 0.083 * proud) *
          (0.47 + 0.53 * amplitude);
        const shift = (0.051 * wave + 0.01 * breath * amplitude) * (1 - groom);
        const hover = clamp(
          (0.28 * downward + 0.15 * this.air + 0.128 * spread + 0.086 * this.sneak) * (1 - contact) +
            liftToTin * contact +
            pawRise * (1 - 0.82 * contact) -
            shift +
            0.35 * groom +
            0.075 * lick * groom +
            0.12 * rub * groom +
            amplitude *
              (0.032 * listen * max(0, 1 + side * this.source) +
                0.028 * recoil -
                0.135 * thud * (1 - contact) -
                0.23 * shock),
          -0.18,
          0.69,
        );
        const xPos =
          side *
          (reach * (1 - contact) * (1 - 0.46 * mitt - 0.45 * groom + 0.085 * spread) +
            (grip + 0.028 * mitt) * contact -
            0.023 * wave -
            0.033 * groom * lick +
            0.045 * groom * rub);
        wrist.position.set(
          size * xPos,
          size * (-0.99 + hover),
          -0.18 - 0.028 * mitt - 0.006 * wave + 0.015 * groom,
        );
        wrist.scale.setScalar(size * radius * (1 - 0.19 * contact));
        wrist.rotation.set(
          -0.64 -
            0.13 * downward +
            0.27 * mitt +
            0.18 * contact +
            0.075 * wave +
            0.36 * groom +
            0.087 * spread,
          side * (0.14 + 0.32 * contact + 0.23 * mitt + 0.47 * groom),
          side * (0.43 + 0.26 * mitt - 0.23 * contact + 0.16 * groom - 0.26 * spread + 0.065 * thud),
          'ZXY',
        );
        paw.rotation.x = 0.09 + 0.225 * cast + 0.16 * push + 0.16 * lift + 0.13 * spread + 0.19 * groom;
        paw.rotation.y = side * (0.35 * cast + 0.27 * contact + 1.77 * groom - 0.28 * rub * groom);
        fingers.rotation.x = 0.06 - 0.1 * mitt + 0.1 * contact - 0.15 * take + 0.25 * lick * groom;
        fingers.scale.x = 1 + 0.16 * mitt - 0.047 * contact + 0.19 * spread + 0.055 * groom;
        led.color.setHex(side < 0 ? 0x00dbff : 0xff862d).lerp(white, 0.68 * cast + 0.22 * warp);
      }
    }
  }
  PurrTed.paperHat = paperHat;
  window.PurrTed = PurrTed;
})();
