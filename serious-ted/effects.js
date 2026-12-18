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
  function effects(scene) {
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
    const mist = instances(
      scene,
      new T.PlaneGeometry(),
      new T.MeshBasicMaterial({ map: shine.mesh.material.map, transparent: true, depthWrite: false, opacity: 0.56 }),
      146,
    );
    const fireSheet = new T.MeshBasicMaterial({
      map: shine.mesh.material.map,
      transparent: true,
      depthWrite: false,
      opacity: 0.71,
    });
    const phase = { value: 0 };
    fireSheet.onBeforeCompile = (shader) => {
      shader.uniforms.turbulence = { value: ST.mineral() };
      shader.uniforms.age = phase;
      shader.fragmentShader =
        'uniform sampler2D turbulence;uniform float age;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
        #include <map_fragment>
        vec2 uv=vMapUv;
        float f=texture2D(turbulence,uv*.32-vec2(.055,.42)*age).r;
        float g=texture2D(turbulence,uv*.13+vec2(.11,-.27)*age).b;
        float streak=smoothstep(.18,.72,f*.65+g*.41);
        diffuseColor.a*=smoothstep(.31,.85,streak)*.64;
        diffuseColor.rgb=mix(vec3(.98,.047,.002),diffuseColor.rgb,streak);
      `,
        );
    };
    const fire = instances(scene, new T.PlaneGeometry(), fireSheet, 132);
    const lamp = new T.PointLight(0xff7216, 0, 23, 1.6);
    scene.add(lamp);
    let heat = 0,
      nova = null;
    const guardian = new T.Group();
    if (location.protocol !== 'file:') {
      const face = new T.TextureLoader().load('../assets/cast/martin.webp');
      face.colorSpace = T.SRGBColorSpace;
      const portrait = new T.Sprite(new T.SpriteMaterial({ map: face, alphaTest: 0.14 }));
      portrait.scale.setScalar(1.36);
      portrait.position.y = 2.46;
      guardian.add(portrait);
    }
    guardian.visible = false;
    scene.add(guardian);
    const systems = [orb, bits, lines, rings, shadow, shine, mist, fire],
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
        vx: (Math.random() - 0.5) * speed,
        vy: Math.random() * speed * 0.79,
        vz: (Math.random() - 0.5) * speed,
      });
      return a;
    }
    const queued = [],
      flames = [];
    const nozzle = new T.Vector3();
    function attach(muzzle) {
      for (const a of queued) {
        a.x = muzzle.x;
        a.y = muzzle.y;
        a.z = muzzle.z;
      }
      queued.length = 0;
      nozzle.copy(muzzle);
      for (const a of flames) {
        // Start the cone at the transformed pilot light. Retain the simulation's
        // aim point so the cloud cannot start behind the player's shoulder.
        const u = a.fraction;
        a.x = nozzle.x + (a.x - nozzle.x) * u;
        a.y = nozzle.y + (a.y - nozzle.y) * u;
        a.z = nozzle.z + (a.z - nozzle.z) * u;
      }
      flames.length = 0;
    }
    function event(k, a, b, c, d) {
      if (k === 'nova') nova = { x: a.x, y: a.y - 1.68, z: a.z, t: 0 };
      if (k === 'flame') {
        heat = 0.16;
        lamp.color.setHex(0xff7216);
        lamp.position.set(a.x + b.x * 5, a.y + b.y * 5, a.z + b.z * 5);
        for (let j = 0; j < 22; j++) {
          const u = ((j + 0.33) / 22) ** 1.66,
            spread = c * 0.187;
          const end = {
            x: a.x + b.x * c + spread * (Math.random() - 0.5),
            y: a.y + b.y * c + spread * (Math.random() - 0.5) - 0.41,
            z: a.z + b.z * c + spread * (Math.random() - 0.5),
          };
          const tongue = add(
            end,
            0.18,
            j < 11 ? 0xfff5b6 : j % 2 ? 0xffa72a : 0xfd5313,
            0.205 + c * u * 0.164,
            0.81,
            6,
          );
          tongue.fraction = u;
          tongue.vx += b.x * 4;
          tongue.vy += b.y * 4 + 0.57;
          tongue.vz += b.z * 4;
          flames.push(tongue);
        }
      }
      if (k === 'line') {
        const line = Object.assign(add(a, 0.086, c, d, 0, 1), { end: { x: b.x, y: b.y, z: b.z } });
        if (!a.t) queued.push(line);
      }
      if (k === 'spawn') for (let j = 0; j < 5; j++) add(a, 0.24, 0x4fffff, 0.071, 6);
      if (k === 'impact' || k === 'surface') {
        const hide = a.t?.family === 'Bestie',
          steel = k === 'surface' ? b === 3 || b >= 6 : a.t?.family === 'Maschine';
        const frost = k === 'surface' ? b === 4 : b === 0x77ffff,
          earth = b === 5 || b === 0;
        const shade = hide ? 0xa02338 : steel ? 0xffac33 : frost ? 0xb4dbff : earth ? 0x817344 : 0xc78952;
        for (let j = 0; j < (steel ? 9 : 5); j++) {
          const bright = steel && j < 6;
          add(
            a,
            bright ? 0.17 : 0.35,
            bright ? (j % 2 ? 0xffb530 : 0xffef8d) : shade,
            bright ? 0.032 : 0.086,
            bright ? 16 : 7,
            bright ? 4 : 0,
          );
        }
        if (!steel) {
          for (let j = 0; j < 3; j++) add(a, 0.38 + 0.083 * j, shade, 0.74 + j * 0.34, 2.39, 3);
        }
        if (k === 'impact') add(a, 0.112, b || 0xffaa55, 0.29, 0, 2);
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
        const ice = a.id === 12 && !a.enemy,
          arc = [10, 14, 23].includes(a.id) && !a.enemy;
        const hue = ice ? 0x88dbff : arc ? 0x6fffd0 : 0xff7a14;
        if (k === 'boom') {
          add(a, 0.355, hue, r * 2.7, 0, 5);
          for (let j = 0; j < 4; j++) add(a, 0.84, ice ? 0xbeebff : 0x65524b, r * 1.6, 6, 3);
          lamp.position.set(a.x, a.y + 1, a.z);
          lamp.color.setHex(hue);
          heat = 0.152;
        }
        for (let j = 0; j < 12; j++)
          add(a, 0.35 + Math.random() * 0.51, [0xffc649, hue, 0x61404a][j % 3], 0.16 * r, 9 + r * 1.2);
        for (let j = 0; j < 7; j++)
          add(a, 0.29 + j * 0.054, j < 2 ? 0xfff27a : j < 5 ? hue : 0x6a4f52, r * (j < 3 ? 1 : 0.62), r * 2, 2);
      }
    }
    function segment(a, b, r, col) {
      dir.set(b.x - a.x, b.y - a.y, b.z - a.z);
      const len = dir.length();
      if (!len) return;
      q.setFromUnitVectors(up, dir.normalize());
      lines.put((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, r, len, r, col, 0, 0, 0, q);
    }
    function tick(g, dt, t, cam) {
      phase.value = t;
      for (const s of systems) s.clear();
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
          a.vy -= dt * (a.kind ? 2 : 19);
          if (
            a.kind === 2 &&
            Math.hypot(a.x - cam.position.x, a.y - cam.position.y, a.z - cam.position.z) < scale * 1.8
          ) {
            a.t -= dt;
            continue;
          }
          if (a.kind === 6) {
            fire.put(a.x, a.y, a.z, scale * 1.85, scale * 2.57, 1, a.c, 0, 0, 0, cam.quaternion);
            if (a.fraction < 0.13) shine.put(a.x, a.y, a.z, scale * 0.88, scale, 1, 0xff9c38, 0, 0, 0, cam.quaternion);
          } else if (a.kind === 5) {
            const size = a.s - scale;
            rings.put(a.x, a.y + 0.16, a.z, size, size, 1, a.c, -Math.PI / 2);
          } else if (a.kind === 4) {
            segment(a, { x: a.x - a.vx * 0.025, y: a.y - a.vy * 0.025, z: a.z - a.vz * 0.025 }, scale, a.c);
          } else if (a.kind === 3) {
            const size = (a.s - scale) * 1.69 + 0.4;
            if (scale > 0) mist.put(a.x, a.y, a.z, size, size, 1, a.c, 0, 0, 0, cam.quaternion);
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
          if (e.burn > 0) shine.put(e.x, e.y, e.z, 4, 4, 1, 0xff4400, 0, 0, 0, cam.quaternion);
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
          } else if (kind === 'key') {
            rings.put(x, y + 0.32, z, 0.63, 0.63, 1, 0xffc73c, 0, t);
            bits.put(x, y - 0.55, z, 0.21, 1.25, 0.21, 0xffc73c, 0, t);
            bits.put(x, y - 1, z, 0.73, 0.24, 0.24, 0xffc73c, 0, t);
          } else if (kind === 'switch') {
            bits.put(x, y - 1, z, 1.7, 1.84, 1.6, 0x344550);
            bits.put(x, y, z, 1.44, 0.26, 1.36, 0x43ffe2);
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
        if (goal && !goal.t && goal.kind !== 'defend') {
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
