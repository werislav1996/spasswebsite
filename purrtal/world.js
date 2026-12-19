((root) => {
  'use strict';
  const T = root.THREE,
    A = root.PurrArt,
    {
      add,
      group,
      mesh,
      box,
      cyl,
      plane,
      ring,
      lit,
      lite,
      label,
      mat,
      glow,
      surface,
      stamp,
      sign,
      can,
      gate,
      bake,
    } = A;
  const { V, basis, transfer, ahead, angles } = root.PurrGame;
  const { sin, cos, max, min, abs, hypot, PI } = Math;
  const sky = [0xb7d6e3, 0x82a0b7, 0xffdcc3, 0x9edfcc, 0xd5afdf, 0x4f6090];
  const secretLights = [
    0xffcb8c, 0xf0ff9c, 0xb5a4ff, 0x70ffd7, 0xffaa79, 0x71d8ff, 0xffac51, 0x96ffeb, 0xeaa5ff, 0xff7784,
    0x94a1ff, 0xffce62,
  ];
  const tint = [0x58f1fa, 0xffb652, 0x94ffb4, 0x6dffdb, 0xff92d2, 0xb69dff];
  const letters = (text, color = '#ddfbff', back = '#102836', s = 58) =>
    label(512, 128, (c, w, h) => {
      c.fillStyle = back;
      c.fillRect(0, 0, w, h);
      c.font = 'bold ' + s + 'px Arial';
      c.textAlign = 'center';
      c.fillStyle = color;
      c.fillText(text, w / 2, 64 + s * 0.34, 460);
    });
  function panelFrame(parent, p) {
    const g = group(parent);
    g.position.copy(p.pos);
    g.quaternion.setFromRotationMatrix(p.matrix);
    return g;
  }

  // Only discard room-owned resources. The menu, cat rig, portal cameras and material library survive room changes.
  function dispose(room) {
    const keep = new Set([
      A.unit,
      A.quad,
      A.disk,
      A.rimGeo,
      A.gradient,
      A.canLabel,
      ...Object.values(mat),
      ...A.mats.values(),
    ]);
    const seen = new Set();
    room.traverse((obj) => {
      if (!obj.isMesh) return;
      if (obj.isInstancedMesh) obj.dispose();
      for (const res of [obj.geometry, obj.material]) {
        if (!res || keep.has(res) || seen.has(res)) continue;
        seen.add(res);
        if (res.map && !keep.has(res.map)) res.map.dispose();
        res.dispose();
      }
    });
    room.removeFromParent();
  }
  function beamClear(run, z) {
    const hardware = run.level.beams?.some((b) =>
      [b.from, b.target].some((p) => p[1] > 6.3 && abs(z - p[2]) < 0.91),
    );
    return !hardware && !run.panels.some((p) => p.face === '-y' && abs(z - p.pos.z) < p.h / 2 + 0.44);
  }

  // Bake the room's contact shadows and strip lights once, in floor coordinates.
  // The gloss of the two moving openings is evaluated separately for each eye.
  function glazedFloor(run, act) {
    const floor = surface('floor', act).clone();
    floor.map = A.paint(1024, 1024, (ctx, w, h) => {
      ctx.drawImage(floor.map.image, 0, 0, w, h);
      ctx.scale(w / 12, h / 16);
      ctx.translate(6, 8);
      ctx.fillStyle = ['#05223438', '#0b1e3a48', '#392c2538', '#04222b41', '#29123d4a', '#07143554'][act];
      ctx.fillRect(-6, -8, 12, 16);
      for (let z = -6.6; z < 8; z += 2.6) {
        if (!beamClear(run, z)) continue;
        for (let x = -4; x <= 4; x += 4) {
          ctx.save();
          ctx.translate(x, z);
          ctx.scale(3.2, 1.86);
          const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          pool.addColorStop(
            0,
            ['#bdedff56', '#99dfff51', '#ffebb959', '#a3f9eb5a', '#ffd1fc53', '#90abf64c'][act],
          );
          pool.addColorStop(1, '#b7e6f800');
          ctx.fillStyle = pool;
          ctx.fillRect(-1, -1, 2, 2);
          ctx.restore();
        }
      }
      // Draw all opaque supports in a single path so overlapping slabs don't darken twice.
      ctx.beginPath();
      ctx.rect(-7, -9, 14, 1);
      ctx.rect(-7, 8, 14, 1);
      ctx.rect(-7, -8, 1, 16);
      ctx.rect(6, -8, 1, 16);
      for (const box of run.boxes) {
        if (box.min.y > 0.06 || ['grate', 'glass'].includes(box.kind)) continue;
        ctx.rect(box.min.x, box.min.z, box.max.x - box.min.x, box.max.z - box.min.z);
      }
      ctx.fillStyle = ctx.shadowColor = '#03151dcc';
      for (const radius of [76, 19]) {
        ctx.shadowBlur = radius;
        ctx.fill();
      }
      // Paint the exact touchdown boundary into the glaze. It also appears in
      // the portal cameras, with no extra geometry or flashing HUD overlay.
      if (run.landingZone) {
        const { x, z, radius } = run.landingZone;
        ctx.shadowBlur = 0;
        ctx.translate(x, z);
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, 2 * PI);
        for (let i = 0; i < 4; i++) {
          ctx.rotate(PI / 2);
          ctx.moveTo(0, radius - 0.18);
          ctx.lineTo(0, radius + 0.09);
        }
        for (const [colour, width] of [
          ['#15333f', 0.115],
          ['#ffcf65', 0.056],
        ]) {
          ctx.strokeStyle = colour;
          ctx.lineWidth = width;
          ctx.stroke();
        }
        ctx.rotate(PI);
        stamp(ctx, 0, 0, 0.36, '#1a3944');
      }
    });
    floor.shininess = 38;
    floor.specular.setHex(0x1d2f39);
    const openings = [new T.Vector4(), new T.Vector4()];
    floor.onBeforeCompile = (shader) => {
      shader.uniforms.flapCenters = { value: openings };
      shader.uniforms.glossI = { value: run.gear?.colors ? V(0.06, 1, 0.53) : V(0.015, 0.75, 1) };
      shader.uniforms.glossII = { value: run.gear?.colors ? V(0.83, 0.23, 1) : V(1, 0.35, 0.045) };
      shader.fragmentShader =
        `
        uniform vec4 flapCenters[2];
        uniform vec3 glossI, glossII;
        float glaze(vec2 tile, vec4 gate) {
          if (gate.w == 0.) return 0.;
          vec2 n = abs(gate.w) > 1.5 ? vec2(sign(gate.w),0.) : vec2(0.,sign(gate.w));
          vec2 ray = tile - cameraPosition.xz;
          float rate = dot(ray,n);
          if(rate > -.001) return 0.;
          float t = dot(gate.xz-cameraPosition.xz,n) / rate;
          if(t < 1.) return 0.;
          vec2 offset = cameraPosition.xz + ray*t - gate.xz;
          float x = dot(offset,vec2(-n.y,n.x));
          float y = (t-1.) * cameraPosition.y - gate.y;
          vec2 q = abs(vec2(x, y) / vec2(.74,1.1));
          float r = length(max(q - .62,0.)) + min(max(q.x,q.y)-.62,0.) + .62;
          float gloss = .18*exp(-5.*abs(r-1.)) + .09*exp(-r*r);
          return gloss / (1. + .94*max(y+gate.y,0.));
        }\n` +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
          vec2 tile = vec2(12.,-16.)*(vMapUv-.5);
          outgoingLight += (glossI * glaze(tile,flapCenters[0]) +
            glossII * glaze(tile,flapCenters[1])) * min(1.,diffuseColor.g*4.);
          #include <opaque_fragment>
        `,
        );
    };
    floor.track = () => {
      for (const [i, g] of run.gates.entries()) {
        if (!g || g.n.y) openings[i].set(0, 0, 0, 0);
        else openings[i].set(g.pos.x, g.pos.y, g.pos.z, 2 * g.n.x + g.n.z);
      }
    };
    return floor;
  }

  // Collision slabs are authored from the floor up. When one slab sits on
  // another, render just its exposed volume, otherwise both front faces can
  // occupy the exact same depth (especially through the portal camera).
  function exposedBlocks(boxes) {
    const solid = (b) => b[6] !== 'glass' && b[6] !== 'grate';
    const eps = 1e-6;
    const low = (b, k) => b[k] - b[k + 3] / 2;
    const high = (b, k) => b[k] + b[k + 3] / 2;
    const covers = (base, b, k) => low(base, k) <= low(b, k) + eps && high(base, k) >= high(b, k) - eps;
    // Work on the same set of trimmed blocks throughout. Otherwise two
    // steps can each remove the shared corner, leaving a hole in the stairs.
    const visible = boxes.map((box) => box.slice());
    const blocks = visible.filter(solid);
    for (const k of [1, 0, 2]) {
      for (const b of blocks) {
        for (const base of blocks) {
          if (base === b) continue;
          if (![0, 1, 2].every((axis) => axis === k || covers(base, b, axis))) continue;
          let a = low(b, k),
            z = high(b, k);
          if (high(base, k) <= a + eps || low(base, k) >= z - eps) continue;
          if (low(base, k) <= a + eps && high(base, k) < z - eps) a = high(base, k);
          else if (high(base, k) >= z - eps && low(base, k) > a + eps) z = low(base, k);
          else continue;
          b[k] = (a + z) / 2;
          b[k + 3] = z - a;
        }
      }
    }
    return visible;
  }
  function shell(statics, run, act) {
    const L = run.level,
      accent = lite(run.gear?.gold ? 0xffcc61 : (secretLights[L.secret - 1] ?? tint[act]));
    const floor = glazedFloor(run, act),
      wall = surface('wall', act),
      rubber = surface('gum', act);
    plane(statics, floor, 0, 0, 0, 12, 16, true);
    plane(statics, surface('ceiling', act), 0, 7, 0, 12, 16).rotation.x = PI / 2;
    // Carry the lighting rail above the tallest piece of porcelain, including
    // its header. A strip running through the white face would hide the rim.
    const railY = Math.max(5.54, ...run.panels.filter((p) => !p.n.y).map((p) => p.pos.y + p.h / 2 + 0.58));
    const hanger = Math.max(0.05, Math.min(0.8, 6.98 - railY - 0.22));
    let speaker = null;
    for (const def of [
      [0, 3.5, -8, '+z', 12],
      [0, 3.5, 8, '-z', 12],
      [-6, 3.5, 0, '+x', 16],
      [6, 3.5, 0, '-x', 16],
    ]) {
      const [, , , , w] = def;
      const g = panelFrame(statics, basis(def));
      plane(g, wall, 0, 0, 0, w, 7);
      box(g, mat.frame, 0, railY - 3.5, 0.048, w, 0.43, 0.105);
      for (let x = -w / 2 + 1; x < w / 2; x += 2) {
        box(g, mat.steel, x, railY - 3.52, 0.115, 1.91, 0.35, 0.05);
        box(g, mat.lit, x, railY - 3.7, 0.144, 1.78, 0.045, 0.065);
        box(g, mat.frame, x, 3.48 - hanger / 2, 0.054, 0.12, hanger, 0.14);
      }
      box(g, mat.frame, 0, -3.395, 0.002, w, 0.21, 0.008);
      box(g, accent, 0, -3.305, 0.008, w, 0.017, 0.004);
      if (def[3].includes('x')) {
        for (const x of [-4.91, 3.17]) {
          const blocked = (point) =>
            abs(point[0] - def[0]) < 0.65 &&
            abs(point[1] - 4.2) < 1.52 &&
            abs(Math.sign(def[0]) * point[2] - x) < 2.97;
          if (run.ears.some(blocked) || L.beams?.some((beam) => blocked(beam.target) || blocked(beam.from)))
            continue;
          if (
            run.panels.some(
              (p) =>
                p.face === def[3] && p.pos.y + p.h / 2 > 3.15 && abs(p.pos.z * p.right.z - x) < 2.4 + p.w / 2,
            )
          )
            continue;
          box(g, mat.frame, x, 0.69, 0.05, 4.63, 1.73, 0.07);
          box(g, mat.black, x, 0.72, 0.103, 4.4, 1.48, 0.064);
          for (let j = 0; j < 5; j++) box(g, mat.steel, x - 2.2 + j * 1.1, 0.72, 0.14, 0.045, 1.47, 0.04);
          for (let j = -1; j < 2; j++) box(g, mat.steel, x, 0.68 + j * 0.32, 0.138, 4.44, 0.016, 0.02);
          box(g, mat.lit, x, 1.19, 0.149, 3.81, 0.03, 0.02);
          glow(g, x, 1.12, 0.17, 4.19, 0.36, 0x76d6fd, 0.3);
          for (let n = 0; n < 10; n++)
            box(g, n % 4 ? accent : mat.orange, x - 1.73 + n * 0.09, 0.23, 0.144, 0.067, 0.025, 0.017);
        }
      }
    }
    for (let z = -6.6; z < 8; z += 2.6) {
      if (!beamClear(run, z)) continue;
      box(statics, mat.frame, 0, 6.82, z, 12, 0.22, 0.56);
      for (let x = -4; x <= 4; x += 4) {
        box(statics, mat.white, x, 6.694, z, 3.32, 0.072, 0.42);
        box(statics, mat.lit, x, 6.645, z, 3.22, 0.046, 0.29);
        const p = glow(statics, x, 6.61, z, 5, 1.73, 0xc1ffff, 0.31, true);
        p.rotation.x = PI / 2;
      }
    }
    for (const [x, y, z, w, h, d, kind] of exposedBlocks(L.boxes)) {
      const g = group(statics, x, y, z);
      if (kind === 'grate' || kind === 'glass') {
        const len = max(w, d);
        if (d > w) g.rotation.y = PI / 2;
        if (kind === 'glass') {
          box(g, mat.glass, 0, 0, 0, len, h, 0.068);
          for (let a = -len / 2 + 0.16; a < len / 2; a += 0.39) {
            box(g, mat.white, a, 0.86 - y, 0, 0.214, 0.058, 0.081);
            box(g, mat.steel, a, 1.02 - y, 0, 0.083, 0.018, 0.081);
          }
        } else {
          const bars = Math.ceil(len / 0.61);
          for (let i = 0; i <= bars; i++)
            box(g, mat.frame, -len / 2 + (len * i) / bars, 0, 0, 0.027, h, 0.041);
          for (let v = 0.38; v < h; v += 1.09) box(g, mat.steel, 0, v - h / 2, 0, len, 0.019, 0.04);
        }
        for (let a of [-1, 1]) {
          box(g, mat.frame, a * (len / 2 - 0.044), 0, 0, 0.088, h, 0.117);
          box(g, mat.frame, 0, a * (h / 2 - 0.073), 0, len, 0.146, 0.145);
        }
        box(g, kind === 'glass' ? mat.orange : accent, 0, 0.183 - h / 2, 0, len, 0.024, 0.083);
        continue;
      }
      box(g, kind === 'gum' ? rubber : wall, 0, 0, 0, w, h, d);
      box(g, mat.frame, 0, h / 2 - 0.106, 0, w + 0.009, 0.179, d + 0.009);
      box(g, kind === 'gum' ? mat.orange : mat.white, 0, h / 2 - 0.065, 0, w + 0.015, 0.034, d + 0.015);
      if (kind === 'wall') {
        for (const side of [-1, 1]) {
          box(g, mat.frame, side * (w / 2 - 0.061), 0, 0, 0.12, h, d + 0.018);
        }
        box(g, mat.frame, 0, h / 2 - 1.3, 0, w + 0.024, 0.42, d + 0.016);
        box(g, mat.lit, 0, h / 2 - 1.51, 0, w + 0.03, 0.031, d + 0.032);
      }
    }
    // Flush markings share the room's baked meshes. Put the arrows behind
    // the stripe so they stay visible from Ted's low viewpoint on approach.
    for (const [x, y, z, w, face] of L.takeoffs || []) {
      const g = group(statics, x, y + 0.006, z);
      g.rotation.y = { '-z': 0, '+z': PI, '+x': -PI / 2, '-x': PI / 2 }[face];
      box(g, mat.frame, 0, 0, 0.067, w, 0.008, 0.175);
      box(g, mat.gold, 0, 0.006, 0.026, w - 0.06, 0.008, 0.045);
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 3; i++)
          box(g, mat.gold, sign * (w / 2 - 0.14 - i * 0.146), 0.006, 0.106, 0.082, 0.007, 0.081).rotation.y =
            -sign * 0.39;
      }
      const marks = w > 3 ? [-w * 0.31, 0, w * 0.31] : [0];
      for (const center of marks)
        for (const sign of [-1, 1])
          for (let i = 0; i < 2; i++) {
            const a = box(g, mat.gold, center + sign * 0.136, 0, 0.29 + i * 0.194, 0.33, 0.007, 0.078);
            a.rotation.y = -sign * 0.5;
          }
    }
    let signPlaced = false;
    for (const p of run.panels) {
      // The carriage owns its moving ceramic. Never bake a duplicate into the room.
      if (p.machine) continue;
      const g = panelFrame(statics, p);
      box(g, mat.frame, 0, 0, 0.003, p.w + 0.095, p.h + 0.083, 0.008);
      plane(g, surface('plate', act, p.w, p.h), 0, 0, 0.012, p.w, p.h);
      for (const side of [-1, 1])
        box(g, mat.lit, side * (p.w / 2 - 0.016), 0, 0.018, 0.024, p.h - 0.22, 0.009);
      if (!p.n.y) {
        const bar = group(g, 0, p.h / 2 + 0.197, 0);
        box(bar, mat.frame, 0, 0, 0.064, p.w + 0.17, 0.232, 0.123);
        box(bar, mat.lit, 0, -0.035, 0.136, p.w - 0.058, 0.072, 0.033);
        glow(bar, 0, -0.057, 0.178, p.w * 1.57, 0.84, 0xa5efff, 0.46);
        // Try either side independently. Keep both fixtures clear of neighbouring
        // panels, microphones, the wall edge and the moving shutter.
        const roomFor = (u, v, width, height) => {
          const pos = p.pos.clone().addScaledVector(p.right, u).addScaledVector(p.up, v);
          const sample = pos.clone().addScaledVector(p.n, -0.045);
          if (pos.y + height > 5.23 || pos.y - height < 0.24) return false;
          if (
            !run.solid.some(
              (s) =>
                s !== run.door &&
                s !== run.barrier &&
                [-1, 1].every((dir) => {
                  const c = sample.clone().addScaledVector(p.right, dir * width);
                  return (
                    abs(c.x) <= 6.06 &&
                    abs(c.z) <= 8.06 &&
                    s.containsPoint(c) &&
                    s.min.y <= c.y - height &&
                    s.max.y >= c.y + height
                  );
                }),
            )
          )
            return false;
          const space = new T.Box3().setFromCenterAndSize(
            pos.clone().addScaledVector(p.n, 0.15),
            V(p.n.z ? width * 2 : 0.28, height * 2, p.n.x ? width * 2 : 0.28),
          );
          if (run.solid.some((s) => s.intersectsBox(space))) return false;
          return (
            !run.level.beams?.some((beam) =>
              [beam.from, beam.target].some((e) => space.distanceToPoint(V(...e)) < 0.65),
            ) &&
            !run.ears.some((e) => space.distanceToPoint(V(...e)) < 0.58) &&
            !(run.seal && space.distanceToPoint(run.seal.pos) < 0.54) &&
            !run.panels.some(
              (q) =>
                q !== p &&
                p.face === q.face &&
                abs(ahead(q, pos)) < 0.2 &&
                abs(q.right.dot(pos.clone().sub(q.pos))) < width + q.w / 2 + 0.16 &&
                abs(pos.y - q.pos.y) < height + q.h / 2 + 0.38,
            )
          );
        };
        for (const side of [-1, 1]) {
          const u = side * (p.w / 2 + 0.72);
          if (!signPlaced && roomFor(u, 0.33, 0.56, 0.79)) {
            plane(g, sign(L.secret || L.id, L.name, act), u, 0.33, 0.024, 0.98, 1.47);
            signPlaced = true;
          } else if (!speaker && roomFor(u, 0.58, 0.51, 0.21)) {
            box(g, mat.frame, u, 0.58, 0.053, 0.92, 0.312, 0.092);
            for (let a = -7; a <= 7; a++)
              box(g, mat.steel, u - 0.074 + a * 0.045, 0.58, 0.112, 0.022, 0.22, 0.027);
            box(g, accent, u + 0.35, 0.58, 0.119, 0.057, 0.072, 0.031);
            speaker = glow(g, u + 0.35, 0.58, 0.154, 0.62, 0.41, tint[act], 0);
          }
        }
      }
    }
    for (const [x, z, w, d] of L.pit || []) {
      plane(statics, rubber, x, 0.008, z, w, d, true);
      for (const a of [-1, 1]) {
        box(statics, mat.orange, x + a * (w / 2 - 0.028), 0.017, z, 0.055, 0.023, d);
        box(statics, mat.orange, x, 0.017, z + a * (d / 2 - 0.028), w, 0.023, 0.055);
      }
      for (let k = -w / 2 + 0.15; k < w / 2; k += 0.43)
        box(statics, mat.black, x + k, 0.016, z, 0.14, 0.01, d * 0.86);
    }
    const entry = V(...L.spawn.slice(0, 3));
    for (let idx = 1; idx <= 4; idx++) {
      const step = V(idx % 2 ? 0.125 : -0.125, 0, -0.41 * idx)
        .applyAxisAngle(V(0, 1, 0), L.spawn[3] || 0)
        .add(entry);
      if (
        step.y > 0.04 &&
        !run.boxes.some(
          (q) =>
            abs(step.y - q.max.y) < 0.025 &&
            step.x > q.min.x &&
            step.x < q.max.x &&
            step.z > q.min.z &&
            step.z < q.max.z,
        )
      )
        continue;
      if (
        L.takeoffs?.some(([x, y, z, w, face]) => {
          const dx = step.x - x,
            dz = step.z - z;
          const [along, across] = face.endsWith('x') ? [dx, dz] : [dz, dx];
          return abs(step.y - y) < 0.03 && abs(along) < 0.78 && abs(across) < w / 2 + 0.1;
        })
      )
        continue;
      const pad = plane(
        statics,
        label(80, 80, (c) => stamp(c, 40, 40, 45, '#344e53')),
        step.x,
        step.y + 0.009,
        step.z,
        0.181,
        0.181,
        true,
      );
      pad.rotation.order = 'YXZ';
      pad.rotation.y = L.spawn[3] || 0;
    }
    root.PurrDress?.(statics, run, act);
    bake(statics);
    return { floor, speaker };
  }
  function door(parent, run) {
    const [x, y, z] = run.level.exit;
    const g = group(parent, x, y, z);
    // Freestanding light curtain. Walk into its centre from either side.
    if (abs(x) > 4.1 && abs(z) < 5.7) g.rotation.y = PI / 2;
    const color = lite(0xff724a),
      sides = [];
    for (const s of [-1, 1]) {
      box(g, mat.frame, s * 1.03, 1.23, 0, 0.25, 2.46, 0.32);
      box(g, color, s * 0.925, 1.16, 0, 0.044, 2.3, 0.36);
      const side = group(g);
      box(side, mat.steel, s * 0.445, 1.109, 0, 0.877, 2.22, 0.1);
      for (const k of [-1, 1]) box(side, color, s * 0.053, 1.09, k * 0.067, 0.036, 2.18, 0.034);
      sides.push(side);
    }
    box(g, mat.frame, 0, 2.36, 0, 2.35, 0.43, 0.33);
    const delivery = run.level.id === 36;
    const plate = letters(
      delivery ? 'FÜR TED   ↓' : run.level.secret ? 'ZURÜCK   ↑' : 'AUSGANG   ↑',
      '#e6fff7',
      '#132f38',
    );
    for (const s of [-1, 1]) {
      const lbl = plane(g, plate, 0, 2.38, s * 0.178, 1.41, 0.328);
      if (s < 0) lbl.rotation.y = PI;
    }
    box(g, color, 0, 0.012, 0, 1.85, 0.024, 0.39);
    const beacon = glow(g, 0, 0.035, 0, 3.21, 2.23, 0x6cfab1, 0.5, true);
    const flaps = [];
    if (delivery) {
      const carton = group(g, 0, 0.03, -0.54),
        kraft = lit(0xd29a62),
        fold = lit(0xf2bd7c);
      box(carton, lit(0x9c6336), 0, 0.02, 0, 1.44, 0.04, 0.97);
      box(carton, kraft, 0, 0.24, -0.48, 1.48, 0.48, 0.035);
      box(carton, kraft, 0, 0.21, 0.48, 1.48, 0.42, 0.035);
      const waybill = label(512, 128, (c) => {
        c.fillStyle = '#fff4e0';
        c.fillRect(0, 0, 512, 128);
        stamp(c, 74, 66, 54, '#293740');
        c.fillStyle = '#263442';
        c.font = 'bold 70px Arial';
        c.fillText('TED', 150, 90);
        for (let i = 0; i < 17; i++) c.fillRect(341 + i * 9, 18, (i % 3) + 3, 86);
      });
      plane(carton, waybill, 0, 0.22, 0.501, 0.83, 0.218);
      for (const s of [-1, 1]) {
        box(carton, kraft, s * 0.714, 0.24, 0, 0.036, 0.48, 0.94);
        const flap = group(carton, s * 0.715, 0.48, 0);
        box(flap, fold, -s * 0.35, 0, 0, 0.7, 0.027, 0.91);
        flaps.push(flap);
      }
      glow(carton, 0, 0.084, 0, 1.45, 1.1, 0xffc57c, 0.74, true);
    }
    let t = 0;
    return (dt) => {
      t += ((run.open ? 1 : 0) - t) * (1 - Math.exp(-dt * 10));
      color.color.setHex(run.open ? 0x71ffb8 : 0xff8758);
      sides.forEach((a, i) => {
        a.position.x = (i ? 1 : -1) * t * 0.46;
        a.scale.x = max(0.015, 1 - t);
        a.visible = t < 0.98;
      });
      beacon.visible = run.open;
      for (const [i, flap] of flaps.entries())
        flap.rotation.z = (i ? -1 : 1) * (2.36 * t + 0.07 * sin(t * PI));
    };
  }
  function fixtures(parent, run) {
    const L = run.level,
      ticks = [door(parent, run)];
    for (const [i, [x, y, z]] of (L.pads || []).entries()) {
      const g = group(parent, x, y, z),
        violet = L.echoPads?.includes(i),
        m = lite(violet ? 0xc991ff : 0xfca633);
      if (violet) {
        ring(g, lite(0xe7c1ff), 0, 0.085, 0, 0.49, 0.013);
        glow(g, 0, 0.014, 0, 2.53, 2.53, 0xad62ff, 0.65, true);
      }
      cyl(g, mat.frame, 0, 0.022, 0, 0.727, 0.054);
      cyl(g, mat.steel, 0, 0.057, 0, 0.66, 0.045);
      const face = cyl(g, mat.black, 0, 0.088, 0, 0.548, 0.035);
      ring(g, m, 0, 0.078, 0, 0.605, 0.036);
      plane(
        g,
        label(160, 160, (c) => {
          if (!run.cargoPads.has(i)) return stamp(c, 80, 80, 78, '#fff6d9');
          // A tin silhouette distinguishes a delivery scale from a paw switch.
          c.strokeStyle = '#fff6d9';
          c.lineWidth = 9;
          c.beginPath();
          c.ellipse(80, 35, 49, 16, 0, 0, 2 * PI);
          c.moveTo(31, 35);
          c.lineTo(31, 121);
          c.bezierCurveTo(31, 145, 129, 145, 129, 121);
          c.lineTo(129, 35);
          c.stroke();
          stamp(c, 80, 92, 44, '#fff6d9');
        }),
        0,
        0.11,
        0,
        0.61,
        0.61,
        true,
      );
      for (let i = 0; i < 8; i++) {
        const q = (i * PI) / 4;
        box(g, m, 0.685 * sin(q), 0.061, 0.685 * cos(q), 0.058, 0.025, 0.063);
      }
      const lamp = glow(g, 0, 0.021, 0, 2.83, 2.83, 0x7fffc6, 0.51, true);
      ticks.push(() => {
        const ok = run.pads[i];
        lamp.visible = ok;
        m.color.setHex(ok ? 0x6bffb5 : violet ? 0xc991ff : 0xff9640);
        face.position.y = ok ? 0.064 : 0.088;
      });
    }
    for (const [i, [x, y, z]] of run.ears.entries()) {
      const g = group(parent, x, y, z),
        light = lite(0xffc891);
      if (abs(x) > 5.65) g.rotation.y = (-Math.sign(x) * PI) / 2;
      const n = label(192, 192, (c, w, h) => {
        c.fillStyle = '#102331';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#c5fff6';
        c.font = 'bold 89px Arial';
        c.textAlign = 'center';
        c.fillText(i + 1, 96, 105);
        for (let a = -7; a <= 7; a++) c.fillRect(94 + a * 9, 134 - 10 * cos(a * 2), 4, 17 + 20 * cos(a * 2));
      });
      box(g, mat.frame, 0, 0, 0, 0.65, 0.71, 0.14);
      plane(g, n, 0, 0, 0.081, 0.52, 0.52);
      box(g, light, 0, 0.317, 0.078, 0.6, 0.057, 0.025);
      box(g, light, 0, -0.31, 0.078, 0.6, 0.035, 0.023);
      const wave = ring(g, light, 0, 0, 0.12, 0.39, 0.01);
      wave.rotation.x = 0;
      ticks.push(() => {
        const next = run.sequence[run.heard] === i;
        const ping = run.earResponse,
          elapsed = ping ? run.time - ping.time : 1;
        const responding = ping?.index === i && elapsed < 0.55;
        light.color.setHex(
          responding
            ? ping.correct
              ? 0x79ffbf
              : 0xff916b
            : next
              ? 0xffce55
              : run.sequence.slice(0, run.heard).includes(i)
                ? 0x6bffbb
                : 0x96b5c4,
        );
        wave.visible = next || responding;
        wave.scale.setScalar(responding ? 1.02 + 0.73 * elapsed : 1.21 + 0.12 * sin(run.time * 4));
      });
    }
    if (L.paper) {
      const [x, y, z] = L.paper,
        g = group(parent, x, y + 0.44, z);
      const m = label(200, 320, (c, w, h) => {
        c.fillStyle = '#fff5c6';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#203849';
        c.font = 'bold 35px Arial';
        c.fillText('BON ' + String(L.id).padStart(2, '0'), 30, 55);
        for (let j = 0; j < 8; j++) c.fillRect(21, 79 + j * 16, 152 - (j % 4) * 16, 5);
        stamp(c, 100, 251, 62, '#e9792d');
      });
      m.side = T.DoubleSide;
      plane(g, m, 0, 0, 0, 0.304, 0.48);
      glow(g, 0, 0, -0.013, 1.02, 1.29, 0xffcd5e, 0.38);
      ticks.push(() => {
        g.visible = !run.paper;
        g.position.y = y + 0.49 + 0.064 * sin(run.time * 2.69);
        g.rotation.y = run.time * 1.3;
      });
    }
    if (L.shutter) {
      const [x, y, z, w, h, d] = L.shutter,
        g = group(parent, x, y, z);
      box(g, surface('gum'), 0, 0, 0, w, h, d);
      box(g, mat.orange, 0, -h / 2 + 0.083, 0, w + 0.03, 0.13, d + 0.03);
      ticks.push((dt) => {
        g.position.y += ((run.lifting ? y + h : y) - g.position.y) * (1 - Math.exp(-dt * 13));
        g.visible = g.position.y < y + h - 0.01;
      });
    }
    if (L.dropper) {
      const { at, switch: sw } = L.dropper,
        [x, , z] = at;
      const hanger = group(parent, x, 0, z),
        model = can(hanger);
      cyl(hanger, mat.frame, 0, 3.56, 0, 0.16, 6.36);
      cyl(hanger, mat.white, 0, 0.4, 0, 0.33, 0.327);
      cyl(hanger, mat.black, 0, 0.25, 0, 0.347, 0.103);
      ring(hanger, mat.orange, 0, 0.21, 0, 0.352, 0.017);
      for (const a of [-1, 1]) box(hanger, mat.steel, 0.244 * a, 0, 0, 0.065, 0.43, 0.23);
      const g = group(parent, ...sw);
      box(g, mat.frame, 0, 0.24, 0, 0.27, 0.5, 0.26);
      box(g, mat.steel, 0, 0.548, 0, 1.04, 0.45, 0.167);
      const screens = L.dropper.heights.map((h) =>
        plane(
          g,
          letters(h.toFixed(2).replace('.', ',') + ' m', '#ffda81', '#192931', 80),
          0,
          0.548,
          0.09,
          0.965,
          0.328,
        ),
      );
      cyl(g, mat.orange, 0.36, 0.809, 0, 0.105, 0.089);
      ticks.push(() => {
        hanger.position.y = run.lift;
        model.visible = !run.cans.some((c) => c.fromDrop) || run.pending > 0;
        screens.forEach((s, i) => {
          s.visible = i === run.heightIndex;
        });
      });
    }
    return ticks;
  }

  // Rebuild the projection from the real lens for each pass. Chaining already
  // clipped projection matrices distorts the second window at grazing angles.
  function windowCamera(viewer, lens, eye, src, dst) {
    transfer(src, dst).multiply(viewer.matrixWorld).decompose(eye.position, eye.quaternion, eye.scale);
    eye.layers.set(0);
    eye.layers.enable(1);
    eye.projectionMatrix.copy(lens);
    eye.updateMatrixWorld();
    const clip = new T.Plane()
      .setFromNormalAndCoplanarPoint(dst.n, dst.pos.clone().addScaledVector(dst.n, 0.035))
      .applyMatrix4(eye.matrixWorldInverse);
    const P = eye.projectionMatrix.elements;
    const v = new T.Vector4(clip.normal.x, clip.normal.y, clip.normal.z, clip.constant);
    const corner = new T.Vector4(Math.sign(v.x) / P[0], Math.sign(v.y) / P[5], -1, (1 + P[10]) / P[14]);
    const reach = v.dot(corner);
    if (reach < 0.0001) return false;
    v.multiplyScalar(2 / reach);
    P[2] = v.x;
    P[6] = v.y;
    P[10] = v.z + 1;
    P[14] = v.w;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    return true;
  }

  // A second pass shares its render target between the two views. Finish the
  // deeper pass first, so no surface can sample the buffer it is drawing to.
  class Windows {
    constructor() {
      this.frustum = new T.Frustum();
      this.volume = new T.Sphere(V(), 1.55);
      this.matrix = new T.Matrix4();
      this.nested = new T.WebGLRenderTarget(1, 1);
      this.eye = new T.PerspectiveCamera();
      this.size = new T.Vector2();
    }
    visible(g, eye) {
      if (ahead(g, eye.position) < -0.04) return false;
      this.volume.center.copy(g.pos);
      this.frustum.setFromProjectionMatrix(
        this.matrix.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse),
      );
      return this.frustum.intersectsSphere(this.volume);
    }
    draw(world, options) {
      const { renderer, camera, portals, scene, run } = world;
      const size = renderer.getDrawingBufferSize(this.size);
      const low = options.quality === 'low';
      const limit = low ? 448 : options.quality === 'high' ? 1280 : 900;
      const ratio = min(0.9, limit / max(size.x, size.y));
      const w = max(1, Math.round(size.x * ratio)),
        h = max(1, Math.round(size.y * ratio));
      const drawn = [];
      for (let i = 0; i < 2; i++) {
        const src = run.gates[i],
          dst = run.gates[1 - i];
        const portal = portals[i],
          out = portals[1 - i];
        const { cam, screen, projected, target, closed } = portal;
        if (!this.visible(src, camera) || !windowCamera(camera, camera.projectionMatrix, cam, src, dst))
          continue;
        out.obj.visible = false;
        if (
          !low &&
          options.nested !== false &&
          this.visible(src, cam) &&
          windowCamera(cam, camera.projectionMatrix, this.eye, src, dst)
        ) {
          this.nested.setSize(max(1, Math.round(w * 0.48)), max(1, Math.round(h * 0.48)));
          renderer.setRenderTarget(this.nested);
          renderer.render(scene, this.eye);
          projected.uniforms.image.value = this.nested.texture;
          screen.material = projected;
        }
        target.setSize(w, h);
        renderer.setRenderTarget(target);
        renderer.render(scene, cam);
        screen.material = closed;
        projected.uniforms.image.value = target.texture;
        out.obj.visible = true;
        drawn.push(portal);
      }
      for (const p of drawn) p.screen.material = p.projected;
      renderer.setRenderTarget(null);
    }
  }

  // When crouching over a lid the eye can be just 3 mm above it. Constrain
  // downward camera bob before choosing the near plane and paw depth.
  function eyeClearance(run, camera, eye) {
    let gap = 0.18;
    for (const tin of run.cans) {
      const side = hypot(eye.x - tin.p.x, eye.z - tin.p.z) - tin.ext.x;
      if (side >= 0.18 || (tin.mirror && tin !== run.held)) continue;
      const top = tin.p.y + tin.ext.y;
      if (side < 0.05 && eye.y >= top)
        camera.position.y = max(camera.position.y, min(eye.y, top + 0.05));
      gap = min(gap, max(side, abs(camera.position.y - tin.p.y) - tin.ext.y));
    }
    return gap;
  }

  // A rolling tin can still swing its lid into a wall after a sideways push.
  // Sweep the horizontal excursion of both ends with the model's full radius.
  function rollTin(run, tin, obj) {
    obj.rotateOnWorldAxis(tin.rollAxis, tin.roll);
    if (
      run.paired &&
      run.gates.some((g) => abs(ahead(g, tin.p)) < 0.3 && root.PurrGame.contains(g, tin.p, tin))
    )
      return;
    const up = V(0, 1, 0).applyQuaternion(obj.quaternion);
    const offset = up.clone().setY(0).multiplyScalar(tin.ext.y);
    const t = min(
      run.reach(tin, tin.p, tin.p.clone().add(offset)),
      run.reach(tin, tin.p, tin.p.clone().sub(offset)),
    );
    if (t >= 1) return;
    const axis = up.clone().multiplyScalar(t);
    axis.y = (up.y < 0 ? -1 : 1) * Math.sqrt(max(0, 1 - axis.x ** 2 - axis.z ** 2));
    obj.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(up, axis));
  }

  class World {
    constructor(renderer) {
      this.renderer = renderer;
      this.scene = new T.Scene();
      this.camera = new T.PerspectiveCamera(72, 1, 0.035, 70);
      this.camera.layers.enable(2);
      this.scene.add(this.camera);
      this.ted = new PurrTed(this.scene, this.camera);
      this.portals = [gate(this.scene, 0), gate(this.scene, 1)];
      this.flash = [0, 0];
      this.bump = 0;
      this.roll = 0;
      const hemisphere = (this.hemisphere = new T.HemisphereLight(0xe8f6ff, 0x8b9ca5, 1.46));
      this.scene.add(hemisphere);
      this.key = add(this.scene, new T.DirectionalLight(0xfff7ee, 1.88), 3, 8, 4);
      this.rim = add(this.scene, new T.DirectionalLight(0xa7d5ff, 0.93), -4, 2, -5);
      this.keyFill = add(this.scene, new T.PointLight(0xf2ffff, 5, 8, 1.6), 0, 3.4, 1.95);
      this.ghost = mesh(
        this.scene,
        A.rimGeo,
        lite(0xffffff, { transparent: true, depthWrite: false, opacity: 0.54 }),
      );
      this.windows = new Windows();
      this.drift = new T.Quaternion();
      this.neutral = new T.Quaternion();
      this.echo = ring(
        this.scene,
        lite(0xbafff7, { transparent: true, depthWrite: false }),
        0,
        0,
        0,
        0.52,
        0.015,
      );
      this.echo.rotation.x = 0;
      this.echo.visible = false;
      this.timer = 0;
    }
    load(run) {
      if (this.room) dispose(this.room);
      this.room = group(this.scene);
      this.run = run;
      const act = run.level.workshop
        ? 3
        : run.level.secret
          ? Math.floor((run.level.secret - 1) / 2)
          : max(0, Math.floor((run.level.id - 1) / 6));
      for (const portal of this.portals) portal.palette(run.gear?.colors);
      this.scene.background = new T.Color(sky[act]);
      this.scene.fog = new T.Fog(sky[act], 12, 30);
      this.key.color.setHex([0xfff9f1, 0xd3e5fb, 0xffdfb0, 0xc8fff1, 0xffe5f7, 0xcbdaff][act]);
      this.keyFill.color.setHex([0xe8fdff, 0x8edbff, 0xffdc96, 0xafffe8, 0xfcbafa, 0x98c3ff][act]);
      const accent = run.gear?.gold ? 0xffc04e : secretLights[run.level.secret - 1];
      this.hemisphere.color.setHex(0xe8f6ff);
      this.rim.color.setHex(0xa7d5ff);
      if (accent) {
        const hue = new T.Color(accent);
        this.keyFill.color.copy(hue);
        this.hemisphere.color.lerp(hue, 0.48);
        this.rim.color.copy(hue);
        this.scene.background.lerp(hue, 0.47);
        this.scene.fog.color.copy(this.scene.background);
      }
      this.echo.visible = false;
      this.timer = 0;
      this.flash = [0, 0];
      this.bump = this.roll = this.landing = this.flight = this.stride = 0;
      this.drift.identity();
      this.correcting = false;
      this.tins = [];
      this.doubles = [];
      this.shadows = [];
      const { floor, speaker } = shell(group(this.room), run, act);
      this.floor = floor;
      this.speaker = speaker;
      this.speakerPos = speaker?.getWorldPosition(V());
      this.ticks = fixtures(this.room, run);
      this.updateMachines = root.PurrMachines?.(this.room, run, act);
      if (this.doubleTed) this.doubleTed.root.visible = false;
    }
    event(e) {
      if (e.name === 'gate0' || e.name === 'gate1') this.flash[Number(e.name.slice(-1))] = 1;
      if (e.name === 'warp') {
        this.flash[0] = this.flash[1] = 0.68;
        if (e.viewOffset) {
          // Carry any remaining optical correction through a second opening.
          // Bound the tilt, then favour the flight path on fast wall exits.
          this.drift.premultiply(e.viewOffset);
          const angle = this.neutral.angleTo(this.drift);
          if (angle > 0.54) this.drift.slerp(this.neutral, 1 - 0.54 / angle);
          const v = e.relativeVelocity;
          if (v && e.exitFace?.[1] !== 'y') {
            const lead = min(1, (hypot(v.x, v.z) - 4.5) / 6);
            if (lead > 0) {
              const [yaw, pitch] = angles(v.clone().normalize());
              const frame = new T.Quaternion().setFromEuler(
                new T.Euler(this.run.pitch, this.run.yaw, 0, 'YXZ'),
              );
              const flight = new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, 0, 'YXZ'));
              this.drift.slerp(frame.invert().multiply(flight), 0.88 * lead);
            }
          }
        }
      }
      if (e.name === 'jet' && e.strength === 1) this.ted.act('jump');
      if (e.name === 'land') this.landing = min(1.9, this.landing + 1.68 * e.strength);
      if (e.name === 'fall' && e.player) this.drift.identity();
      if (e.name === 'meow' && e.pos) {
        this.timer = 0.63;
        this.echo.position.copy(e.pos);
        this.echo.lookAt(this.camera.position);
        if (e.pos.distanceTo(this.camera.position) < 0.6)
          this.echo.position.addScaledVector(this.run.dir, 1.4);
      }
      if (!(e.name === 'warp' && e.strength !== 1)) this.ted.act(e.name);
    }
    // This second rig is a projection occupying one scale. Reuse it when the
    // player switches pads or rooms, and leave the real cat's shaders untouched.
    drawDouble(dt, reduced) {
      const run = this.run;
      if (run.echoPad < 0) return;
      if (!this.doubleTed) {
        const cat = (this.doubleTed = new root.TedCat());
        this.scene.add(cat.root);
        const uniforms = (this.scanTime = { value: 0 }),
          materials = new Map();
        cat.root.traverse((obj) => {
          if (!obj.isMesh || obj.material.isShaderMaterial) return;
          const source = obj.material;
          if (!materials.has(source)) {
            const m = source.clone();
            const original = source.onBeforeCompile;
            m.onBeforeCompile = (shader, renderer) => {
              original.call(source, shader, renderer);
              shader.uniforms.echoTime = uniforms;
              shader.fragmentShader =
                'uniform float echoTime;\n' +
                shader.fragmentShader.replace(
                  '#include <opaque_fragment>',
                  `
                float pulse=.5+.5*sin(gl_FragCoord.y*1.4-echoTime*5.);
                float echoEdge=1.-max(0.,dot(normal,normalize(vViewPosition)));
                float value=dot(outgoingLight,vec3(.25,.65,.1));
                outgoingLight = vec3(.54,.24,1.)*(.18+1.37*value+.34*echoEdge*echoEdge)
                  + vec3(.15,.19,.24)*pulse + .24*outgoingLight;
                #include <opaque_fragment>
              `,
                );
            };
            m.customProgramCacheKey = () => source.customProgramCacheKey() + '-echo';
            materials.set(source, m);
          }
          obj.material = materials.get(source);
        });
      }
      const cat = this.doubleTed,
        [x, y, z] = run.level.pads[run.echoPad];
      const dx = run.player.p.x - x,
        dz = run.player.p.z - z;
      cat.root.visible = hypot(dx, dz) > 0.76 || abs(run.player.p.y - y) > 1.4;
      if (!cat.root.visible) return;
      const elapsed = run.time - run.echoSince;
      this.scanTime.value = reduced ? 0 : run.time;
      cat.root.position.set(x, y + 0.11, z);
      cat.root.rotation.y = Math.atan2(-dx, -dz);
      cat.root.scale.setScalar(0.69 * (reduced ? 1 : min(1, elapsed * 5)));
      cat.update(reduced ? 0 : dt, {
        idle: true,
        proud: 0.55,
        look: reduced ? 0 : 0.15 * sin(elapsed * 2.8),
      });
    }
    aim() {
      if (!this.correcting) return this.run.aim();
      return this.run.aim(this.camera.position, this.camera.getWorldDirection(V()));
    }
    draw(dt, aspect, options) {
      const { renderer: r, camera: c, scene: s, run, ted } = this,
        b = run.player;
      const reduced = options.reduced,
        t = reduced ? 0 : run.time;
      this.floor.track();
      const outage = options.blackout && !reduced;
      const light = outage ? 0.32 + 0.68 * min(1, max(0, (run.voiceUntil + 3.3 - run.time) * 1.45)) : 1;
      this.key.intensity = 1.88 * light;
      this.hemisphere.intensity = 1.46 * light;
      this.rim.intensity = 0.93 * light;
      const speed = Math.hypot(b.v.x, b.v.z);
      const belt = b.ride?.kind === 'belt' ? b.ride : null;
      const resisting = belt ? max(0, -(b.v.x * belt.v.x + b.v.z * belt.v.z)) : 0;
      const current = b.wind;
      const gust = current ? min(1, current.length() / 9) : 0;
      const crosswind = current
        ? (current.x * cos(run.yaw) - current.z * sin(run.yaw)) / max(1, current.length())
        : 0;
      const ride = b.ride?.kind === 'platform' ? b.ride.v : null;
      const rush = !b.grounded ? min(1, max(0, (b.v.length() - 5) / 9)) : 0;
      const strafe = cos(run.yaw) * b.v.x - sin(run.yaw) * b.v.z;
      const pace = min(1, speed / 4.5) * (1 - b.sneak * 0.6);
      // Closed-form critically damped landing response, stable even on a slow frame.
      const decay = Math.exp(-dt * 15);
      const push = (this.landing + 15 * this.bump) * dt;
      this.bump = (this.bump + push) * decay;
      this.landing = (this.landing - 15 * push) * decay;
      this.flight += (rush - this.flight) * (1 - Math.exp(-dt * 6));
      this.roll += (max(-0.032, min(0.032, -strafe * 0.006)) - this.roll) * (1 - Math.exp(-dt * 8));
      if (b.grounded) this.stride += dt * speed * (3.02 + 1.23 * b.sneak);
      const eye = run.eye;
      c.position.copy(eye);
      if (!reduced) c.position.y += -this.bump + (b.grounded ? 0.013 * pace * sin(this.stride) : 0);
      const clearance = eyeClearance(run, c, eye);
      c.near = min(0.035, max(0.002, 0.6 * clearance));
      c.rotation.set(run.pitch, run.yaw, reduced ? 0 : this.roll, 'YXZ');
      this.correcting = !reduced && abs(this.drift.w) < 0.999999;
      if (this.correcting) {
        c.quaternion.multiply(this.drift);
        this.drift.slerp(this.neutral, 1 - Math.exp(-dt * 13));
      } else this.drift.identity();
      c.fov = (aspect < 1 ? min(96, options.fov + 15) : options.fov) + (reduced ? 0 : 6 * this.flight);
      c.aspect = aspect;
      c.updateProjectionMatrix();
      c.updateMatrixWorld();
      const aim = this.aim();
      let brightness = 0.38 + 0.085 * cos(b.p.z * 2.41);
      let nearest = 12,
        soundSide = 0;
      for (const g of run.gates) {
        if (!g) continue;
        const d = g.pos.distanceTo(c.position);
        brightness += 0.74 / (1 + d * d * 0.74);
        if (d < nearest) {
          nearest = d;
          soundSide = ((g.pos.x - b.p.x) * cos(run.yaw) - (g.pos.z - b.p.z) * sin(run.yaw)) / max(1, d);
        }
      }
      if (this.speaker) {
        this.speaker.material.opacity = options.talking
          ? reduced
            ? 0.58
            : 0.6 + 0.2 * sin(t * 13) + 0.12 * sin(t * 29)
          : 0;
        if (options.talking) {
          const d = this.speakerPos.clone().sub(c.position).normalize();
          soundSide = d.x * cos(run.yaw) - d.z * sin(run.yaw);
        }
      }
      ted.update(dt, {
        x: b.p.x,
        y: b.p.y - 0.395,
        z: b.p.z,
        yaw: run.yaw,
        pitch: run.pitch,
        speed: speed * (1 + min(0.28, resisting * 0.026)),
        gust,
        crosswind,
        balance: ride ? (ride.x * cos(run.yaw) - ride.z * sin(run.yaw)) / 3 : 0,
        gear: run.gear,
        vy: b.v.y,
        grounded: b.grounded,
        sneak: b.sneak,
        soundSide,
        light: min(1, brightness) * light,
        carrying: !!run.held,
        heldPoint: run.held?.p.clone().applyMatrix4(c.matrixWorldInverse),
        clearance,
        hat: options.hat,
        reduced,
      });
      for (const fn of this.ticks) fn(dt);
      this.updateMachines?.(dt, reduced);
      if (run.level.echo) this.drawDouble(dt, reduced);
      this.timer -= dt;
      this.echo.visible = this.timer > 0;
      if (this.echo.visible) {
        this.echo.scale.setScalar(0.1 + (0.63 - this.timer) * 3.5);
        this.echo.material.opacity = this.timer / 0.63;
      }
      this.keyFill.intensity = 2.8 + 1.4 * cos(2.41 * (b.p.z + 6.6)) + (1 - light) * 3;
      this.keyFill.position.x = b.p.x * 0.71;
      this.keyFill.position.z = b.p.z * 0.83;
      for (let i = 0; i < max(run.cans.length, this.tins.length); i++) {
        const m = this.tins[i] ?? (this.tins[i] = can(this.room));
        const copy = this.doubles[i] ?? (this.doubles[i] = can(this.room));
        const a = run.cans[i];
        copy.visible = false;
        const pool =
          this.shadows[i] ?? (this.shadows[i] = glow(this.room, 0, 0, 0, 0.88, 0.88, 0, 0.72, true));
        pool.visible = !!a && a !== run.held;
        if (pool.visible) {
          let y = 0;
          for (const box of run.boxes) {
            if (
              box.max.y <= a.p.y &&
              a.p.x > box.min.x &&
              a.p.x < box.max.x &&
              a.p.z > box.min.z &&
              a.p.z < box.max.z
            )
              y = max(y, box.max.y);
          }
          for (const machine of run.machines || []) {
            if (
              machine.kind === 'platform' &&
              machine.p.y <= a.p.y &&
              abs(a.p.x - machine.p.x) <= machine.w / 2 &&
              abs(a.p.z - machine.p.z) <= machine.d / 2
            )
              y = max(y, machine.p.y);
          }
          pool.position.set(a.p.x, y + 0.039, a.p.z);
          pool.material.opacity = 0.78 / (1 + max(0, a.p.y - y - 0.2) * 2.8);
        }
        m.visible = !!a && !a.mirror;
        if (!m.visible) continue;
        m.position.copy(a.p);
        m.rotation.set(0, a === run.held ? run.yaw + PI / 3 : PI / 3, 0);
        if (a.roll) rollTin(run, a, m);
        if (run.paired && a !== run.held) {
          for (const [j, g] of run.gates.entries()) {
            if (abs(ahead(g, a.p)) < 0.21 && root.PurrGame.contains(g, a.p, a)) {
              copy.visible = true;
              copy.position.copy(m.position);
              copy.quaternion.copy(m.quaternion);
              copy.applyMatrix4(transfer(g, run.gates[1 - j]));
              break;
            }
          }
        }
      }
      this.ghost.visible = false;
      for (let i = 0; i < 2; i++) {
        const portal = this.portals[i];
        this.flash[i] = reduced ? 0 : this.flash[i] * Math.exp(-dt * 5);
        portal.update(run.gates[i], t, this.flash[i]);
        portal.screen.material = portal.closed;
      }
      if (run.paired) this.windows.draw(this, options);
      if (aim) aim.preview = run.preview(aim, options.next);
      if (aim && !run.gates.some((g) => g && g.pos.distanceTo(aim.pos) < 0.025)) {
        this.ghost.visible = true;
        this.ghost.position.copy(aim.pos).addScaledVector(aim.n, 0.05);
        this.ghost.quaternion.setFromRotationMatrix(aim.matrix);
        const { slot, reason: invalid } = aim.preview;
        const hue = run.gear?.colors ? (slot === 1 ? 0xeb83ff : 0x44ffc1) : slot === 1 ? 0xff8547 : 0x00d9fc;
        this.ghost.material.color.setHex(invalid ? 0xee5044 : hue);
        this.ghost.material.opacity = (run.player.sneaking ? 0.78 : 0.51) + (reduced ? 0 : 0.08 * sin(t * 4));
      }
      r.render(s, c);
      return aim;
    }
  }
  World.exposedBlocks = exposedBlocks;
  root.PurrWorld = World;
})(window);
