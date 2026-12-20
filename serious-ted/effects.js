'use strict';
(() => {
  const T = THREE,
    temp = new T.Object3D(),
    tint = new T.Color(),
    up = new T.Vector3(0, 1, 0),
    dir = new T.Vector3();
  function instances(scene, geometry, material, capacity) {
    const mesh = new T.InstancedMesh(geometry, material, capacity);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    mesh.setColorAt(0, tint.set(0xffffff));
    return {
      mesh,
      clear() {
        mesh.count = 0;
      },
      put(x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, q = null) {
        if (mesh.count >= capacity) return;
        temp.position.set(x, y, z);
        temp.scale.set(w, h, d);
        if (q) temp.quaternion.copy(q);
        else temp.rotation.set(rx, ry, rz, 'YXZ');
        temp.updateMatrix();
        mesh.setMatrixAt(mesh.count, temp.matrix);
        mesh.setColorAt(mesh.count++, tint.set(c));
      },
      matrix(transform, color) {
        if (mesh.count >= capacity) return;
        mesh.setMatrixAt(mesh.count, transform);
        mesh.setColorAt(mesh.count++, tint.set(color));
      },
      finish() {
        mesh.visible = !!mesh.count;
        if (mesh.count) {
          for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
            attr.clearUpdateRanges();
            attr.addUpdateRange(0, mesh.count * attr.itemSize);
            attr.needsUpdate = true;
          }
        }
      },
    };
  }
  const debrisColour = { stone: 0xe4c297, wood: 0xb57639, metal: 0xffac33, earth: 0x817344, ice: 0xb4dbff };
  function effects(scene, fires = []) {
    const mat = new T.MeshBasicMaterial({ vertexColors: false }),
      lit = new T.MeshLambertMaterial({ flatShading: true });
    const orb = instances(scene, new T.IcosahedronGeometry(1, 1), mat, 640);
    const bits = instances(scene, new T.BoxGeometry(), lit, 850);
    const lines = instances(scene, new T.CylinderGeometry(1, 1, 1, 5), mat, 400);
    const rings = instances(
      scene,
      new T.RingGeometry(0.92, 1, 40),
      new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, opacity: 0.86 }),
      120,
    );
    const shadow = instances(
      scene,
      new T.CircleGeometry(1, 16),
      new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.27 }),
      340,
    );
    // Shared soft glow for plasma, impact sparks and explosions.
    const disk = document.createElement('canvas');
    disk.width = disk.height = 64;
    const ctx = disk.getContext('2d'),
      f = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    f.addColorStop(0, '#fff');
    f.addColorStop(0.25, '#ffffff96');
    f.addColorStop(1, '#ffffff00');
    ctx.fillStyle = f;
    ctx.fillRect(0, 0, 64, 64);
    const shine = instances(
      scene,
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(disk),
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      }),
      170,
    );
    const clouds = ST.plumes(scene, 260);
    const jet = ST.flameJet(scene);
    const lamp = new T.PointLight(0xff7216, 0, 23, 1.6);
    scene.add(lamp);
    let heat = 0,
      nova = null;
    const guardian = new T.Group();
    // A file start cannot upload a sibling photo to WebGL. The radio operator
    // keeps his headset and cap while the online portrait loads, or offline.
    const head = ST.batch();
    head.orb(0xf1bd8e, 0, 2.41, 0, 0.93, 1.02, 0.87);
    head.orb(0x533426, 0, 2.55, -0.13, 0.98, 0.87, 0.83);
    head.orb(0x255a70, 0, 2.83, 0, 1.03, 0.52, 0.99);
    head.plate(0x326a84, 0, 2.77, 0.44, 1.03, 0.081, 0.51, 0.09);
    head.box(0xf5ba41, 0, 2.92, 0.451, 0.23, 0.18, 0.06);
    for (const s of [-1, 1]) {
      head.orb(0xf0b990, s * 0.46, 2.35, 0, 0.18, 0.29, 0.19);
      head.orb(0x222734, s * 0.49, 2.43, -0.043, 0.19, 0.37, 0.36);
      head.orb(0x291e1c, s * 0.163, 2.46, 0.408, 0.092, 0.106, 0.06);
      head.box(0x402b22, s * 0.16, 2.56, 0.392, 0.21, 0.047, 0.069, 0, 0, 0.11 * s);
    }
    head.box(0x784038, 0, 2.206, 0.389, 0.23, 0.057, 0.064);
    head.orb(0xf6bd88, 0, 2.365, 0.442, 0.162, 0.149, 0.164);
    head.box(0x272c35, 0.365, 2.275, 0.26, 0.041, 0.043, 0.55, 0, -0.51);
    head.orb(0x273142, 0.21, 2.268, 0.51, 0.16, 0.095, 0.096);
    const operator = new T.Mesh(head.build(), new T.MeshLambertMaterial({ vertexColors: true }));
    guardian.add(operator);
    if (location.protocol !== 'file:') {
      const face = new T.TextureLoader().load('../assets/cast/martin.webp', () => {
        operator.visible = false;
      });
      face.colorSpace = T.SRGBColorSpace;
      const portrait = new T.Sprite(new T.SpriteMaterial({ map: face, alphaTest: 0.14 }));
      portrait.scale.setScalar(1.36);
      portrait.position.y = 2.46;
      guardian.add(portrait);
    }
    guardian.visible = false;
    scene.add(guardian);
    const systems = [orb, bits, lines, rings, shadow, shine, clouds],
      pool = Array.from({ length: 820 }, () => ({ t: 0 })),
      q = new T.Quaternion();
    let cursor = 0;
    function add(o, t, c, s, speed = 0, kind = 0) {
      const a = pool[cursor++ % pool.length];
      Object.assign(a, {
        x: o.x,
        y: o.y,
        z: o.z,
        t,
        max: t,
        c,
        s,
        kind,
        seed: Math.random() * 36,
        vx: (Math.random() - 0.5) * speed,
        vy: Math.random() * speed * 0.79,
        vz: (Math.random() - 0.5) * speed,
      });
      return a;
    }
    const queued = [];
    const nozzle = new T.Vector3();
    function attach(muzzle) {
      for (const a of queued) {
        a.x = muzzle.x;
        a.y = muzzle.y;
        a.z = muzzle.z;
      }
      queued.length = 0;
      nozzle.copy(muzzle);
    }
    // Keep each chip's tangential velocity, then eject it towards the free
    // side of the face. A rounded edge supplies the same unit normal.
    function deflect(chip, n) {
      if (!n) return;
      const outward = 1.3 + 2.1 * Math.random() - chip.vx * n.x - chip.vy * n.y - chip.vz * n.z;
      chip.vx += outward * n.x;
      chip.vy += outward * n.y;
      chip.vz += outward * n.z;
      chip.x += n.x * 0.065;
      chip.y += n.y * 0.065;
      chip.z += n.z * 0.065;
    }
    function event(k, a, b, c, d) {
      if (k === 'nova') nova = { x: a.x, y: a.y - 1.68, z: a.z, t: 0 };
      if (k === 'flame') {
        heat = 0.147;
        lamp.color.setHex(0xff731b);
        const lightDistance = Math.min(3.4, c * 0.6);
        lamp.position.set(a.x + b.x * lightDistance, a.y + b.y * lightDistance, a.z + b.z * lightDistance);
        jet.feed(a, b, c);
        // Small, detached tongues keep travelling when the trigger is released.
        for (let i = 0; i < 5; i++) {
          const reach = c * (0.26 + 0.69 * Math.random());
          const w = reach * 0.085;
          const spark = i === 0;
          const trail = add(
            a,
            spark ? 0.49 : 0.22 + Math.random() * 0.19,
            spark ? 0xffb52b : 0xffffff,
            spark ? 0.028 : w * (1 + Math.random()),
            1.18,
            spark ? 4 : 6,
          );
          trail.x += b.x * reach + (Math.random() - 0.5) * w;
          trail.z += b.z * reach + (Math.random() - 0.5) * w;
          trail.y += b.y * reach + (Math.random() - 0.48) * w;
          const speed = Math.min((c - reach) * 3.5, 5.6);
          trail.vx += b.x * speed;
          trail.vy += b.y * speed + 1.12;
          trail.vz += b.z * speed;
        }
        const ash = add(a, 0.83, 0x5e5043, 0.68 + c * 0.052, 1.6, 3);
        const d = c * (0.51 + Math.random() * 0.43);
        ash.x += b.x * d;
        ash.z += b.z * d;
        ash.y += b.y * d + 0.62;
        ash.vy += 1.26;
      }
      if (k === 'line') {
        const line = Object.assign(add(a, 0.086, c, d, 0, 1), { end: { x: b.x, y: b.y, z: b.z } });
        if (!a.t) queued.push(line);
      }
      if (k === 'spawn') for (let j = 0; j < 5; j++) add(a, 0.24, 0x4fffff, 0.071, 6);
      if (k === 'trail') {
        const ash = add(a, 0.94, 0x49434a, a.r * 0.97, 1.08, 3);
        ash.vy += 1.21;
        add(a, 0.26, 0xffab38, a.r * 0.42, 2.1, 7);
      }
      if (k === 'body' || k === 'wreck') {
        const crash = k === 'wreck';
        for (let i = 0; i < (crash ? 9 : 3); i++) {
          const bit = add(
            a,
            crash ? 0.64 : 0.38,
            crash ? 0xffbd61 : 0x907c62,
            crash ? 0.064 : 0.45,
            crash ? 10 : 1.9,
            crash ? 4 : 3,
          );
          bit.y = a.ey + 0.15;
        }
        if (crash) {
          add(a, 0.37, 0xff9b26, Math.min(a.r * 2.6, 5), 0, 5);
          for (let j = 0; j < 4; j++) add(a, 0.64 + j * 0.15, 0x413a38, 1 + a.r * 0.72, 3.6, 3);
        }
      }
      if (k === 'cut') {
        for (let j = 0; j < 9; j++) {
          const chip = add(
            a,
            0.12 + Math.random() * 0.31,
            b ? (j % 2 ? 0xffc451 : 0xfff2bd) : 0x713544,
            b ? 0.033 : 0.05,
            b ? 9 : 5,
            b ? 4 : 0,
          );
          chip.vy += 2;
          chip.vz += 1.6;
        }
      }
      if (k === 'impact' || k === 'surface') {
        const material = k === 'surface' ? ST.surfaceMaterial(a.block, b) : null;
        const steel = material === 'metal' || a.t?.family === 'Maschine',
          stone = material === 'stone',
          cannon = material && a.id === 21 && !a.enemy,
          pierce = k === 'impact' && a.source === 21;
        const shade = material
          ? debrisColour[material]
          : a.t?.family === 'Bestie'
            ? 0xa02338
            : steel
              ? 0xffac33
              : b === 0x77ffff
                ? 0xb4dbff
                : 0xc78952;
        const count = cannon ? 18 : pierce ? 4 : steel ? 9 : 5;
        for (let j = 0; j < count; j++) {
          const bright = (steel || stone) && j < count * 0.6;
          const chip = add(
            a,
            bright || pierce ? 0.17 : 0.35,
            bright ? (stone ? 0xfff3cc : j % 2 ? 0xffb530 : 0xffef8d) : shade,
            (bright ? 0.032 : 0.086) * (cannon ? 1.55 : 1),
            bright ? 16 : 7,
            bright ? 4 : 0,
          );
          if (material) deflect(chip, a.normal);
        }
        if (!steel && !pierce) {
          for (let j = 0; j < 3; j++) {
            const dust = add(a, 0.38 + 0.083 * j, shade, 0.74 + j * 0.34, 2.39, 3);
            if (material) deflect(dust, a.normal);
          }
        }
        if (k === 'impact') add(a, pierce ? 0.079 : 0.112, b || 0xffaa55, 0.29, 0, 2);
      }
      if (k === 'boom' || k === 'kill') {
        // Keep the central view clear when a superbomb detonates at the camera.
        if (k === 'boom' && a.id === 22 && b > 40) {
          for (let j = 0; j < 84; j++) {
            const radius = 8 + Math.random() * 44;
            add(
              { x: a.x + Math.cos(j * 2.4) * radius, y: a.y + Math.random() * 4, z: a.z + Math.sin(j * 2.4) * radius },
              0.72,
              j % 2 ? 0xff761c : 0xffed81,
              1.15,
              12,
              2,
            );
          }
          return;
        }
        const r = k === 'boom' ? Math.min(5, b * 0.57) : Math.min(5, a.r * 1.4);
        const ice = k === 'kill' ? a.ice > 0 : a.id === 12 && !a.enemy,
          arc = [10, 14, 23].includes(a.id) && !a.enemy;
        const hue = ice ? 0x88dbff : arc ? 0x6fffd0 : 0xff7a14;
        if (k === 'kill' && !a.t.boss) {
          const metal = a.t.family === 'Maschine';
          const pieces = ice ? 17 : metal ? 8 : 4;
          for (let i = 0; i < pieces; i++)
            add(
              a,
              0.38 + 0.4 * Math.random(),
              ice ? 0xa9efff : metal ? 0xb99d78 : 0x6b3338,
              (ice ? 0.137 : 0.077) * r,
              ice ? 12 : 6,
            );
          return;
        }
        if (k === 'boom') {
          add(a, 0.355, hue, r * 2.7, 0, 5);
          for (let j = 0; j < 7; j++) {
            const smoke = add(
              a,
              1.25 + Math.random() * 0.94,
              ice ? 0xbdebff : arc ? 0x839d97 : j % 2 ? 0x514942 : 0x877669,
              r * (0.95 + Math.random() * 0.79),
              r * 1.28,
              3,
            );
            smoke.vy += 1.45;
          }
          if (!ice && !arc) {
            // A fast pressure front with separate, slower islands of burning fuel.
            for (let j = 0; j < 9; j++) {
              const flame = add(a, 0.31 + Math.random() * 0.37, 0xffffff, r * (1.04 + Math.random() * 0.61), 0, 7);
              const speed = r * (1.13 + Math.random() * 1.93);
              flame.vx = Math.cos(2.4 * j) * speed;
              flame.vz = Math.sin(2.4 * j) * speed;
              flame.vy = 0.32 + Math.random() * r * 1.71;
              flame.y += 0.07 * r;
              flame.x += 0.11 * flame.vx;
              flame.z += 0.11 * flame.vz;
            }
            for (let j = 0; j < 17; j++)
              add(a, 0.48 + Math.random() * 0.7, j % 3 ? 0xff9a1a : 0xffe592, 0.028 + r * 0.006, 16 + r * 2.7, 4);
          }
          lamp.position.set(a.x, a.y + 1, a.z);
          lamp.color.setHex(hue);
          heat = 0.152;
        }
        for (let j = 0; j < 9; j++) add(a, 0.35 + Math.random() * 0.51, j % 3 ? 0x5a4542 : hue, 0.081 * r, 9 + r * 1.3);
        const explosive = k === 'boom' && !ice && !arc;
        if (!explosive)
          for (let j = 0; j < 5; j++)
            add(a, 0.18 + j * 0.046, j < 2 ? 0xfff27a : hue, r * (j < 3 ? 0.51 : 0.32), r * 2, 2);
      }
    }
    function segment(a, b, r, col) {
      dir.set(b.x - a.x, b.y - a.y, b.z - a.z);
      const len = dir.length();
      if (!len) return;
      q.setFromUnitVectors(up, dir.normalize());
      lines.put((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, r, len, r, col, 0, 0, 0, q);
    }
    // Each wisp has a complete independent life, including a gradual fade at
    // the top. No terrain mesh moves with the wind or flashes in unison.
    function blaze(x, y, z, size, at, seed, opacity, permanent) {
      const clock = at + seed,
        pulse = Math.sin(clock * 7.4) + 0.5 * Math.sin(clock * 13.1);
      const twirl = Math.sin(clock * 2.7);
      const count = permanent ? 15 : 3;
      for (let j = count - 1; j >= 0; j--) {
        const v = (clock * (permanent ? 0.214 : 0.78) + j / count) % 1;
        const a = j * 2.4 + seed + v * 3.5;
        const drift = permanent ? v * v * 5.1 + 0.56 * v : 0.73 * v;
        const reach = permanent ? 0.24 + v * 1.23 : 0.19;
        const w = size * (permanent ? 1.42 + v * 3.61 : 0.88 + v);
        const gain = Math.min(1, v * 9) * (1 - v * v) * opacity;
        clouds.put(
          x + size * (drift + reach * Math.sin(a)),
          y + size * (0.57 + v * (permanent ? 7.3 : 1.85)),
          z + size * Math.cos(a) * reach,
          w,
          w * (1.12 + 0.11 * Math.sin(a)),
          j % 2 ? 0x625d58 : 0x453f3d,
          gain * (permanent ? 0.77 : 0.43),
          seed + 2 * j + v * 3.6,
          0.3 * Math.sin(a) + 0.11 * v,
        );
      }
      const jets = permanent ? 7 : 3;
      for (let j = 0; j < jets; j++) {
        const a = j * 2.4 + seed;
        const h = size * (1.38 + 0.96 * (0.5 + 0.5 * Math.sin(clock * (4.7 + j * 0.473) + a)) + 0.11 * pulse);
        clouds.put(
          x + size * (Math.sin(a) * 0.49 + 0.12 * twirl),
          y + h * 0.32,
          z + 0.38 * size * Math.cos(a),
          size * (1.02 + 0.36 * Math.sin(a + clock)),
          h,
          0xffffff,
          (permanent ? 0.96 : 0.83) * opacity,
          clock + j * 2.64,
          -0.1 + 0.15 * Math.sin(a + clock * 4.4),
          1,
        );
      }
      if (permanent)
        for (let j = 0; j < 12; j++) {
          const v = (clock * (0.46 + 0.013 * j) + 0.622 * j) % 1;
          const a = j * 2.4 + v * 2;
          clouds.put(
            x + size * (v * 1.5 + Math.cos(a) * 0.75),
            y + size * (0.35 + v * 3.5),
            z + Math.sin(a) * size * 0.49,
            size * 0.039,
            size * 0.16,
            0xffc564,
            1 - v,
            0,
            -0.4 + 0.28 * Math.sin(a),
            3,
          );
        }
    }
    // Share the plume pool with fires and crashes. Sample stationary emitters
    // from world time so pauses, slow motion and a restored sluice agree.
    function sceneryMist(g, t, cam) {
      if (!g?.map.campaign) return;
      const map = g.map;
      function cloud(x, y, z, size, colour, opacity, seed) {
        clouds.put(x, y, z, size, size * 0.84, colour, opacity, seed + t * 0.43, Math.sin(seed + t) * 0.38);
      }
      if (g.id === 2)
        for (const gate of map.links) {
          const age = t - map.state.opening[gate.link];
          if (!(age >= 0 && age < 2.3)) continue;
          const z = gate.z + gate.d / 2 - 2;
          for (let j = 0; j < 18; j++) {
            const f = (age * 0.87 + j / 18) % 1;
            cloud(
              gate.x + Math.sin(j * 13.1) * 10,
              map.datum(z) + 0.26 + 2.8 * f,
              z + 0.7 + 2.7 * f,
              2.7 + f * 3.6,
              0xeab475,
              (1 - f) * (1 - age / 2.3) * 0.79,
              j,
            );
          }
        }
      if (g.id === 4 && map.split != null && t - map.split < 6) {
        const c = map.centres[2],
          age = t - map.split;
        for (let j = 0; j < 25; j++) {
          const f = (age * 0.51 + j / 25) % 1;
          cloud(
            c.x + (j - 12) * 3.6,
            map.datum(c.z) + f * 12,
            c.z - 60 + 4 * age + f * 8,
            10 + f * 14,
            0xd9e9ed,
            (1 - f) * Math.min(1, age * 2) * (1 - age / 6) * 0.84,
            j,
          );
        }
      }
      if (g.id === 1 || g.id === 5) {
        const a = g.id === 1 ? map.floors.find((o) => o.bypass) : map.stations[map.state.defended.at(-1)];
        if (!a || Math.abs(a.z - cam.position.z) > 82) return;
        const strength =
          g.id === 1
            ? 1 - 0.76 * ST.clamp((t - (map.activated[1] ?? t)) * 0.5, 0, 1)
            : ST.clamp(1 - (t - map.state.drain) * 0.38, 0, 1);
        if (!(strength > 0)) return;
        for (let j = 0; j < 14; j++) {
          const f = (t * 0.84 + j / 14) % 1;
          cloud(
            a.x + (g.id === 1 ? 5 : 0) - f * 4,
            0.22 + f * 3.23,
            a.z + Math.sin(j * 2.67) * 5,
            2.81 + 3.33 * f,
            0xc6eeee,
            0.61 * strength * (1 - f),
            j + 2.1,
          );
        }
      }
      if (g.id === 6)
        for (const c of map.centres)
          for (const dz of [-25, 15]) {
            const z = c.z + dz;
            if (Math.abs(cam.position.z - z) > 64) continue;
            const jet = 0.33 + 0.62 * Math.max(0, Math.sin(t * 2.7 + z));
            for (let j = 0; j < 8; j++) {
              const f = (t * 1.13 + j / 8) % 1;
              cloud(
                c.x + (c.i === 1 ? -20.29 : 10.71) - f * 4.36,
                4 + f * f * 3.8,
                z + Math.sin(j * 1.43) * f,
                0.76 + f * 3.27,
                0xdfedec,
                jet * (1 - f),
                j + 0.33,
              );
            }
          }
    }
    function tick(g, dt, t, cam) {
      const time = g ? g.world : t;
      jet.tick(g, dt, g ? g.time : t, cam, nozzle);
      for (const s of systems) s.clear();
      for (const f of fires) {
        const d = cam.position.distanceToSquared(f);
        if (d > 240 * 240) continue;
        const pulse = 1 + 0.17 * Math.sin(time * 9 + f.x) + 0.08 * Math.cos(time * 16 + f.z);
        blaze(f.x, f.y, f.z, f.scale, time, f.phase, 1, true);
        shine.put(
          f.x,
          f.y + 0.54 * f.scale,
          f.z,
          3.8 * f.scale * pulse,
          3.1 * f.scale,
          1,
          0xef4c08,
          0,
          0,
          0,
          cam.quaternion,
        );
      }
      sceneryMist(g, time, cam);
      heat = Math.max(0, heat - dt);
      lamp.intensity = heat * 482;
      if (nova) {
        nova.t += dt;
        for (let j = 0; j < 4; j++) {
          const radius = nova.t * 88 - j * 4;
          if (radius > 0 && radius < 76)
            rings.put(
              nova.x,
              nova.y + 0.3 + j * 0.55,
              nova.z,
              radius,
              radius,
              1,
              j % 2 ? 0xff8e19 : 0xffffff,
              -Math.PI / 2,
            );
        }
        if (nova.t > 1.1) nova = null;
      }
      for (const a of pool) {
        if (a.t <= 0) continue;
        const scale = a.s * (a.t / a.max);
        if (a.kind === 1) segment(a, a.end, scale, a.c);
        else {
          a.x += a.vx * dt;
          a.y += a.vy * dt;
          a.z += a.vz * dt;
          if (a.kind === 3) {
            a.x += dt * (0.69 + Math.sin(a.seed + t * 1.7) * 0.36);
            a.vy += dt * 0.54;
          } else a.vy -= dt * (a.kind === 4 ? 10 : a.kind ? 2 : 19);
          if (
            a.kind === 2 &&
            Math.hypot(a.x - cam.position.x, a.y - cam.position.y, a.z - cam.position.z) < scale * 1.8
          ) {
            a.t -= dt;
            continue;
          }
          if (a.kind === 6 || a.kind === 7) {
            const age = 1 - a.t / a.max,
              blast = a.kind === 7;
            const size = a.s * (blast ? 0.38 + 1.41 * Math.sqrt(age) : 0.94 + age * 0.81);
            const near = ST.clamp((cam.position.distanceTo(a) - size * 0.38) / Math.max(0.09, size * 0.45), 0, 1);
            const alpha = near * (1 - age * age) * (blast ? 0.98 : 0.79);
            clouds.put(
              a.x,
              a.y,
              a.z,
              size,
              size * (blast ? 1.13 : 1.56),
              a.c,
              alpha,
              a.seed + age,
              0.36 * Math.sin(a.seed + age),
              blast ? 2 : 1,
            );
            if (blast && age < 0.36 && near > 0.4)
              shine.put(a.x, a.y, a.z, size * 1.41, size * 1.61, 1, 0xff7624, 0, 0, 0, cam.quaternion);
          } else if (a.kind === 5) {
            const size = a.s - scale;
            rings.put(a.x, a.y + 0.16, a.z, size, size, 1, a.c, -Math.PI / 2);
          } else if (a.kind === 4) {
            segment(a, { x: a.x - a.vx * 0.025, y: a.y - a.vy * 0.025, z: a.z - a.vz * 0.025 }, scale, a.c);
          } else if (a.kind === 3) {
            const u = 1 - a.t / a.max,
              size = 0.16 + a.s * (0.22 + Math.sqrt(u) * 1.65);
            const near = ST.clamp(cam.position.distanceTo(a) / size - 0.21, 0, 1);
            clouds.put(
              a.x,
              a.y,
              a.z,
              size,
              size * 1.11,
              a.c,
              near * 0.68 * (1 - u) ** 1.18,
              a.seed + u,
              0.44 * Math.sin(a.seed + u),
            );
          } else if (a.kind === 2) {
            orb.put(a.x, a.y, a.z, scale, scale, scale, a.c);
            if (a.c !== 0x6a4f52) shine.put(a.x, a.y, a.z, scale * 4, scale * 4, 1, a.c, 0, 0, 0, cam.quaternion);
          } else bits.put(a.x, a.y, a.z, scale, scale * 2, scale, a.c, t * 6, a.x, t);
        }
        a.t -= dt;
      }
      if (g) {
        for (const a of g.bullets) {
          const near = Math.hypot(a.x - g.p.x, a.y - g.p.y, a.z - g.p.z);
          if (!a.enemy && near < 1.42) continue;
          const r = Math.min(
            near * 0.105,
            a.enemy ? 0.31 : a.id === 14 || a.id === 24 ? 0.56 : a.id === 7 ? 0.39 : a.radius,
          );
          if (!a.enemy && a.id === 24) {
            orb.put(a.x, a.y, a.z, r, r * 0.55, r, 0x653926);
            for (const k of [-1, 1]) orb.put(a.x, a.y + k * r * 0.34, a.z, r, r * 0.42, r, 0xffaf32);
          } else if (!a.enemy && a.id === 23) {
            const yaw = Math.atan2(a.vx, a.vz);
            orb.put(a.x, a.y, a.z, 0.21, 0.28, 0.48, a.color, 0, yaw);
            bits.put(
              a.x - Math.sin(yaw) * 0.52,
              a.y,
              a.z - Math.cos(yaw) * 0.52,
              0.1,
              0.46,
              0.22,
              0x78fff2,
              0,
              yaw,
              0.24,
            );
          } else orb.put(a.x, a.y, a.z, r, r, r, a.color);
          if (!a.seen || a.id === 9) shine.put(a.x, a.y, a.z, r * 6, r * 6, 1, a.color, 0, 0, 0, cam.quaternion);
          if (near > 4)
            segment(
              a,
              { x: a.x - a.vx * 0.07, y: a.y - a.vy * 0.07, z: a.z - a.vz * 0.07 },
              r * 0.39,
              a.enemy ? 0xffbd13 : a.color,
            );
        }
        for (const a of g.marks) {
          const col = a.friendly ? 0x42ffff : 0xff271b;
          rings.put(a.x, g.map.height(a.x, a.z) + 0.12, a.z, a.r, a.r, 1, col, -Math.PI / 2);
          const size = a.r * Math.min(1, a.t);
          rings.put(a.x, g.map.height(a.x, a.z) + 0.13, a.z, size, size, 1, col, -Math.PI / 2);
          if (a.t < 0.35) lines.put(a.x, g.map.height(a.x, a.z) + 12, a.z, 0.22, 24, 0.22, col);
        }
        for (const e of g.enemies) {
          const y = g.map.height(e.x, e.z);
          if (e.elite) rings.put(e.x, e.y + e.r * 1.48, e.z, e.r * 0.8, e.r * 0.8, 1, 0xffcb36, -Math.PI / 2);
          if (e.burn > 0)
            blaze(
              e.x,
              e.y - e.r * 0.39,
              e.z,
              Math.min(2.2, e.r * 0.93),
              time,
              e.serial * 1.384,
              Math.min(1, e.burn * 3.6),
              false,
            );
          shadow.put(e.x, y + 0.079, e.z, e.r * 1.12, e.r, 1, 0x231523, -Math.PI / 2);
          if (e.wind > 0) {
            const r = e.r * (1.2 + Math.sin(t * 24) * 0.18);
            rings.put(e.x, y + 0.095, e.z, r, r, 1, 0xff371d, -Math.PI / 2);
            const fraction = 1 - ST.clamp(e.wind / e.t.wind, 0, 1),
              height = e.y + Math.max(e.r, e.t.fly ? e.r : e.t.y) * 1.25;
            const size = ST.clamp(e.r * 0.67, 0.43, 1.51) * (0.8 + 0.36 * fraction);
            const col = e.id === 3 ? 0xffb638 : e.t.range ? 0xff7936 : 0xff3421;
            shine.put(e.x, height, e.z, size * 1.61, size * 1.47, 1, col, 0, 0, 0, cam.quaternion);
            for (const s of [-1, 1])
              bits.put(
                e.x + s * 0.21 * size * Math.cos(g.p.yaw),
                height,
                e.z + s * 0.21 * size * Math.sin(g.p.yaw),
                0.52 * size,
                0.1 * size,
                0.064,
                col,
                0,
                -g.p.yaw,
                s * 0.694,
              );
            if (e.t.range && fraction > 0.54) {
              const w = (fraction - 0.54) * size;
              shine.put(e.x, e.y + e.r * 0.34, e.z, w * 3, w * 3, 1, col, 0, 0, 0, cam.quaternion);
            }
          }
        }
        for (const i of g.map.items) {
          if (i.taken) continue;
          const c = i.k === -1 ? 0xffbf24 : ST.colors[i.k],
            h = g.map.height(i.x, i.z) + 0.83 + 0.18 * Math.sin(i.key + t * 3);
          rings.put(i.x, g.map.height(i.x, i.z) + 0.1, i.z, 1, 1, 1, c, -Math.PI / 2);
          if (i.k <= 1 && i.k >= 0) {
            bits.put(i.x, h, i.z, 0.37, 1.26, 0.34, c, 0, t);
            bits.put(i.x, h, i.z, 1.22, 0.37, 0.34, c, 0, t);
          } else if (i.k === 10) {
            bits.put(i.x, h, i.z, 1.32, 0.81, 0.99, 0x535734, 0, t);
            bits.put(i.x, h + 0.22, i.z, 1.34, 0.14, 1.01, c, 0, t);
          } else if (i.k === -1) {
            rings.put(i.x, g.map.height(i.x, i.z) + 0.11, i.z, 1.32, 1.32, 1, c, -Math.PI / 2);
            if (ST.dist(i, g.p) > 22) lines.put(i.x, g.map.height(i.x, i.z) + 1.8, i.z, 0.019, 3.6, 0.019, c);
          } else {
            orb.put(i.x, h, i.z, 0.52, 0.64, 0.52, c);
            rings.put(i.x, h, i.z, 0.81, 0.81, 1, 0xffefab, 0.25, t);
          }
        }
        const task = g.task;
        for (const a of g.map.stations) {
          const saved = g.defended.includes(a.id),
            active = task?.kind === 'defend' && task.started && task.id === a.id,
            col = saved ? 0x49f98e : active ? 0xff7146 : 0xffcc4c;
          const turn = active ? t * 2 : 0;
          rings.put(a.x, 0.98, a.z, 1.08, 1.08, 1, col, -Math.PI / 2);
          for (let i = 0; i < 3; i++) bits.put(a.x, 0.98, a.z, 2.14, 0.14, 0.14, col, 0, turn + (i * Math.PI) / 3);
          rings.put(a.x, 0.11, a.z, 4.2, 4.2, 1, col, -Math.PI / 2);
          if (!saved && task?.kind === 'defend' && ST.dist(a, g.p) > 5)
            lines.put(a.x, 9, a.z, active ? 0.19 : 0.09, 18, 0.09, col);
        }
        guardian.visible = task?.kind === 'guard' && !task.done;
        if (guardian.visible) {
          const y = task.y - 1.9;
          guardian.position.set(task.x, y + 0.04 * Math.sin(t * 6), task.z);
          operator.rotation.y = Math.atan2(g.p.x - task.x, g.p.z - task.z);
          bits.put(task.x, y + 1.37, task.z, 1.04, 1.26, 0.7, 0x3a7e96);
          for (const k of [-1, 1]) {
            bits.put(task.x + k * 0.28, y + 0.43, task.z, 0.37, 0.83, 0.5, 0x333745);
            bits.put(task.x + k * 0.68, y + 1.43, task.z, 0.31, 1, 0.4, 0xffc898, k * 0.3, 0, k * 0.24);
          }
        }
        if (task && !task.done) {
          const { x, y, z, kind } = task;
          if (kind === 'generator') {
            for (let j = -1; j <= 1; j++)
              bits.put(x, y + j * 1.55, z, 3.1, j ? 1 : 2.8, 3.1, j ? 0x394865 : 0xdb4424, 0, t * 0.46);
            for (let j = 0; j < 3; j++) rings.put(x, y, z, 2.6, 2.6, 1, 0x67ffff, t * 0.6, j * 1.04, t);
          } else if (kind === 'bait') {
            bits.put(x, y - 0.8, z, 0.23, 0.86, 0.24, 0xff2828, 0, t);
            bits.put(x, y - 0.8, z, 0.86, 0.23, 0.24, 0xff2828, 0, t);
          } else if (kind === 'portal') {
            for (let j = 0; j < 5; j++)
              rings.put(
                x,
                y,
                z,
                3 - j * 0.38,
                3 - j * 0.38,
                1,
                j % 2 ? 0xe531ff : 0x66eaff,
                0,
                0.21 * Math.sin(t + j),
                j,
              );
          } else if (kind === 'key' && g.id === 2) {
            // Match the seal to the relief on the moving lintel.
            const cy = y + 0.11 * Math.sin(3 * t),
              turn = 0.46 * Math.sin(t * 1.5);
            orb.put(x, cy, z, 0.66, 0.66, 0.26, 0xff8036, 0, turn, 0);
            rings.put(x, cy, z, 0.91, 0.91, 1, 0xffce57, 0, turn);
            for (let j = 0; j < 12; j++) {
              const a = (j * Math.PI) / 6 + t * 0.43;
              bits.put(
                x + Math.sin(a) * 1.15 * Math.cos(turn),
                cy + Math.cos(a) * 1.15,
                z - Math.sin(a) * 1.15 * Math.sin(turn),
                0.135,
                0.42,
                0.135,
                0xffcb42,
                0,
                turn,
                -a,
              );
            }
            rings.put(x, y - 1.76, z, 1.69, 1.69, 1, 0xffde64, -Math.PI / 2);
            shine.put(x, cy, z, 5.6, 5.6, 1, 0xfb8229, 0, 0, 0, cam.quaternion);
          } else if (kind === 'key') {
            rings.put(x, y + 0.32, z, 0.63, 0.63, 1, 0xffc73c, 0, t);
            bits.put(x, y - 0.55, z, 0.21, 1.25, 0.21, 0xffc73c, 0, t);
            bits.put(x, y - 1, z, 0.73, 0.24, 0.24, 0xffc73c, 0, t);
          } else if (kind === 'switch') {
            bits.put(x, y - 1, z, 1.7, 1.84, 1.6, 0x344550);
            const trim = g.id === 2 ? 0xf7ba49 : 0x738893;
            bits.put(x, y - 0.17, z, 1.97, 0.24, 1.86, trim);
            bits.put(x, y, z, 1.44, 0.26, 1.36, 0x43ffe2);
            for (const s of [-1, 1]) {
              bits.put(x + s * 0.69, y - 1.02, z + 0.814, 0.16, 1.67, 0.11, trim);
              bits.put(x, y - 0.92, z + s * 0.825, 1.14, 0.53, 0.09, 0x142630);
              for (let j = 0; j < 5; j++)
                bits.put(x - 0.41 + j * 0.2, y - 0.91, z + s * 0.89, 0.082, 0.26, 0.053, j < 3 ? 0x43ffe2 : trim);
            }
            const lift = y + 1.27 + 0.15 * Math.sin(t * 4);
            rings.put(x, lift, z, 0.84, 0.84, 1, 0x5ffff1, 0, t * 0.8);
            rings.put(x, lift, z, 0.63, 0.63, 1, trim, 0, t * 0.8 + Math.PI / 2);
            orb.put(x, lift, z, 0.28, 0.28, 0.28, 0xc6fffa);
            shine.put(x, lift, z, 3.4, 3.4, 1, 0x0accce, 0, 0, 0, cam.quaternion);
          }
        }
        if (g.formation === 'dropship' || g.formation === 'pods') {
          const age = g.world - g.entryTime,
            c = g.map.centres[g.area];
          for (const side of [-1, 1]) {
            const x = c.x + side * c.w * 0.31,
              z = c.z - c.d * 0.31,
              y = g.map.height(x, z);
            if (g.formation === 'pods') {
              for (let j = -1; j <= 1; j++) {
                const a = Math.max(0, age - 0.17 * (j + 1)),
                  lift = Math.max(0, 1 - a * 1.83) ** 2 * 24;
                if (a > 2.6) continue;
                const u = x + j * 4.5,
                  v = z + Math.sin(j * 2) * 3,
                  h = y + lift + 2.5 - Math.max(0, a - 1.45) * 5;
                orb.put(u, h, v, 1.72, 2.9, 1.72, 0x263345);
                for (let k = 0; k < 5; k++) {
                  const f = k * 1.257,
                    r = 1.41 + Math.min(1, Math.max(0, a - 0.57) * 4);
                  bits.put(
                    u + Math.sin(f) * r,
                    h,
                    v + Math.cos(f) * r,
                    1.36,
                    4.62,
                    0.46,
                    0x7b4734,
                    a > 0.57 ? -0.38 : 0,
                    f,
                  );
                }
                rings.put(u, y + 0.21, v, 3.13, 3.13, 1, 0xff8949, -Math.PI / 2);
              }
            } else if (age < 6.8) {
              const h = y + 13 + Math.max(0, age - 2.8) ** 2 * 5 + Math.max(0, 0.62 - age) * 18;
              orb.put(x, h, z, 8.5, 3.22, 6.72, 0x30364c);
              for (const s of [-1, 1]) {
                bits.put(x + s * 7, h, z, 3.62, 4.47, 11.68, 0x414457, 0, 0, s * 0.26);
                for (const k of [-1, 1]) {
                  orb.put(x + s * 7, h - 2.41, z + k * 3, 1.64, 1.376, 1.761, 0x69f4ff);
                  shine.put(x + s * 7, h - 2.57, z + k * 3, 7, 9, 1, 0x46cfff, 0, 0, 0, cam.quaternion);
                }
              }
            }
          }
        }
        if (g.formation === 'portals') {
          const c = g.map.centres[g.area];
          for (const s of [-1, 1])
            for (let j = 0; j < 3; j++)
              rings.put(
                c.x + s * c.w * 0.31,
                4 + g.map.height(c.x, c.z),
                c.z - c.d * 0.31,
                6 + j,
                6 + j,
                1,
                j % 2 ? 0xaa53fc : 0x3affec,
                0,
                0.32 * Math.sin(t * 2 + j),
                t,
              );
        }
        const goal = ST.waypoint(g);
        if (goal && (g.guideVisible || goal === g.map.exit) && !goal.t && goal.kind !== 'defend') {
          rings.put(goal.x, g.map.height(goal.x, goal.z) + 2.6, goal.z, 2.62, 2.62, 1, 0xffb124, 0, t * 0.4);
          lines.put(goal.x, g.map.height(goal.x, goal.z) + 9, goal.z, 0.111, 18, 0.111, 0xffdc4a);
        }
      }
      for (const s of systems) s.finish();
    }
    return { tick, event, attach };
  }
  Object.assign(ST, { effects, instances });
})();
