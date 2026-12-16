// Moving equipment in the institute. All meshes, including the particles and
// the light paths, belong to the room and share its disposal lifecycle.
((root) => {
  'use strict';
  const T = root.THREE;
  const { V, basis } = root.PurrGame;
  const { group, mesh, lite, lit, glow, plane, label, unit, disk } = root.PurrArt;
  const { sin, cos, PI, max, min, abs, hypot, exp } = Math;
  const tau = PI * 2,
    clamp = (x, a = 0, b = 1) => max(a, min(b, x));
  const ink = 0x11202e,
    gun = 0x344657,
    steel = 0x8199a8,
    ivory = 0xe1e9e7,
    gold = 0xffb041;
  const mint = 0x64ffd3,
    pass = 0x70ffac,
    lightColors = [0xff5ca8, 0xab90ff, 0xffc652];
  const accent = [0x6cf5ff, 0xffaf54, 0x98ffb8, mint, 0xf38fff, 0xffce77];
  const sphere = new T.SphereGeometry(1, 16, 10);

  // Batch rigid parts by joint, with linear vertex colours. The white shell, its
  // rubber insets, rivets and printed marks fit in a single opaque draw.
  function assembly(parent, make, illuminated = false) {
    const position = [],
      normal = [],
      color = [],
      idx = [];
    const point = V(),
      vector = V(),
      m = new T.Matrix4(),
      nm = new T.Matrix3(),
      c = new T.Color(),
      q = new T.Quaternion(),
      e = new T.Euler();
    function shape(g, tint, x, y, z, w = 1, h = 1, d = 1, angle = 0, tilt = 0) {
      m.compose(point.set(x, y, z), q.setFromEuler(e.set(tilt, 0, angle, 'ZXY')), vector.set(w, h, d));
      nm.getNormalMatrix(m);
      c.setHex(tint);
      const { position: p, normal: n } = g.attributes,
        start = position.length / 3;
      for (let i = 0; i < p.count; i++) {
        point.fromBufferAttribute(p, i).applyMatrix4(m);
        vector.fromBufferAttribute(n, i).applyNormalMatrix(nm);
        position.push(point.x, point.y, point.z);
        normal.push(vector.x, vector.y, vector.z);
        color.push(c.r, c.g, c.b);
      }
      for (let i = 0; i < (g.index?.count ?? p.count); i++)
        idx.push(start + (g.index ? g.index.getX(i) : i));
    }
    const block = (...args) => shape(unit, ...args);
    const ball = (...args) => shape(sphere, ...args);
    const dial = (t, x, y, z, r, h) => shape(disk, t, x, y, z, r, h, r, 0, PI / 2);
    const rim = (t, x, y, z, r, thick) => shape(new T.TorusGeometry(r, thick, 6, 40), t, x, y, z);
    const line = (t, x, y, u, v, z, width, d = width) =>
      block(t, (x + u) * 0.5, (y + v) * 0.5, z, hypot(u - x, v - y), width, d, Math.atan2(v - y, u - x));
    make({ shape, block, ball, dial, rim, line });
    const g = new T.BufferGeometry();
    for (const [name, arr] of Object.entries({ position, normal, color }))
      g.setAttribute(name, new T.Float32BufferAttribute(arr, 3));
    g.setIndex(idx);
    return mesh(parent, g, (illuminated ? lite : lit)(0xffffff, { vertexColors: true }));
  }

  function orient(parent, point, face) {
    const obj = group(parent, ...point);
    obj.quaternion.setFromRotationMatrix(basis([...point, face]).matrix);
    return obj;
  }

  function impeller(parent, scale, phase) {
    // Swept blades with a brass leading edge. The centre boss covers their roots.
    const blade = new T.Shape();
    blade.moveTo(-0.05, 0.07);
    blade.quadraticCurveTo(-0.18, 0.28, -0.082, 0.42);
    blade.quadraticCurveTo(-0.055, 0.481, 0.108, 0.416);
    blade.quadraticCurveTo(-0.004, 0.233, 0.021, 0.07);
    blade.closePath();
    const shape = new T.ExtrudeGeometry(blade, { depth: 0.009, bevelEnabled: false, curveSegments: 5 });
    const fan = assembly(parent, (b) => {
      for (let j = 0; j < 9; j++) {
        const a = (j * tau) / 9;
        b.shape(shape, j === 0 ? gold : j % 2 ? 0x658497 : 0xa7bfc5, 0, 0, 0, 1, 1, 1, a);
        b.block(ink, -0.36 * sin(a), 0.36 * cos(a), 0.011, 0.106, 0.009, 0.002, a);
      }
      b.dial(gun, 0, 0, 0.008, 0.106, 0.037);
      b.dial(steel, 0, 0, 0.027, 0.08, 0.015);
      b.dial(ink, 0, 0, 0.042, 0.045, 0.014);
    });
    fan.scale.setScalar(scale);
    fan.rotation.z = phase;
    return fan;
  }

  function turbine(parent, run, jet, index) {
    const [x, y, z, vx, vy, vz] = jet;
    const pad = orient(parent, [x, y, z], '+y');
    pad.name = 'Luftpost ' + (index + 1);
    const horizontal = hypot(vx, vz);
    if (horizontal > 0.01) pad.rotateZ(Math.atan2(-vx, -vz));
    const latch = run.level.jetLocks?.[index];
    assembly(pad, (b) => {
      b.dial(ink, 0, 0, 0.013, 0.755, 0.025);
      b.dial(steel, 0, 0, 0.027, 0.72, 0.014);
      b.dial(gun, 0, 0, 0.035, 0.672, 0.015);
      b.dial(ink, 0, 0, 0.044, 0.526, 0.005);
      for (let i = 0; i < 16; i++) {
        const a = (i * tau) / 16,
          c = cos(a),
          s = sin(a);
        b.block(i % 4 === 0 ? gold : ivory, -s * 0.579, c * 0.579, 0.047, 0.194, 0.079, 0.022, a);
        b.dial(ink, -s * 0.579, c * 0.579, 0.059, 0.013, 0.008);
      }
      for (let i = 0; i < 6; i++) {
        const a = (PI * i) / 6;
        b.block(gun, 0, 0, 0.103, 0.017, 0.989, 0.012, a);
      }
      b.rim(steel, 0, 0, 0.102, 0.48, 0.012);
      b.rim(gun, 0, 0, 0.103, 0.337, 0.009);
      b.dial(gun, 0, 0, 0.104, 0.219, 0.019);
      b.dial(ink, 0, 0, 0.115, 0.194, 0.014);
    });
    const fan = impeller(pad, 1, index);
    fan.position.z = 0.05;
    const lamps = assembly(
      pad,
      (b) => {
        b.rim(0xffffff, 0, 0, 0.048, 0.654, 0.021);
        b.rim(0xffffff, 0, 0, 0.068, 0.51, 0.009);
        for (const d of [-1, 1]) {
          b.line(0xffffff, d * 0.111, -0.008, 0, 0.09, 0.128, 0.044, 0.009);
          b.line(0xffffff, d * 0.111, -0.103, 0, -0.005, 0.128, 0.044, 0.009);
          for (const y of [0.48, -0.576]) {
            b.line(0xffffff, d * 0.079, y - 0.04, 0, y + 0.017, 0.114, 0.032, 0.014);
          }
        }
      },
      true,
    );
    lamps.name = 'Schubrichtung';
    const pool = glow(pad, 0, 0, 0.085, 2.59, 2.59, mint, 0.44);
    const ring = mesh(
      pad,
      new T.TorusGeometry(0.571, 0.014, 5, 36),
      lite(mint, { transparent: true, depthWrite: false }),
    );
    const field = group(pad, 0, 0, 0.11);
    const slope = Math.atan2(horizontal, max(1, vy));
    field.rotation.x = -slope;
    // One instanced draw for the stream. Local +Z is the actual launch vector.
    const flakes = new T.InstancedMesh(
      new T.OctahedronGeometry(),
      lite(0xa1ffe4, { transparent: true, opacity: 0.77, depthWrite: false }),
      24,
    );
    field.add(flakes);
    flakes.frustumCulled = false;
    const sweep = new T.Matrix4();
    const arrow = assembly(
      field,
      (b) => {
        for (const s of [-1, 1]) {
          b.line(0xffffff, s * 0.125, -0.045, 0, 0.071, 0, 0.028, 0.012);
          b.line(0xffffff, s * 0.125, -0.145, 0, -0.029, 0, 0.028, 0.012);
        }
      },
      true,
    );
    arrow.rotation.x = PI / 2;
    arrow.material.side = T.DoubleSide;
    arrow.material.transparent = true;
    arrow.material.depthWrite = false;
    arrow.material.color.setHex(0xaeffec);
    let lock = null,
      signal = null;
    if (latch != null) {
      lock = plane(pad, numberPlate(latch, true), 0, 0, 0.134, 0.343, 0.343);
      lock.name = 'Licht benötigt ' + (latch + 1);
      signal = plane(parent, lock.material, x, y + 0.52, z, 0.42, 0.42);
    }
    let angle = index;
    return (dt, time, reduced) => {
      const live = run.jetActive(index);
      const burst = live && !reduced ? clamp(1 - (run.time - run.jetTimes[index]) / 0.62) : 0;
      const phase = (time * 1.46 + 0.29) % 1;
      lamps.material.color.setHex(live ? mint : 0x405061);
      if (lock) {
        lock.visible = signal.visible = !live;
        const p = run.player.p;
        signal.rotation.y = Math.atan2(p.x - x, p.z - z);
        signal.position.y = y + 0.52 + 0.024 * sin(time * 3);
      }
      field.visible = pool.visible = live;
      ring.visible = burst > 0;
      if (!live) return;
      angle += dt * (3.8 + burst * 12);
      fan.rotation.z = angle;
      pool.material.opacity = 0.31 + 0.061 * sin(time * 4) + burst * 0.35;
      ring.position.z = 0.12 + (1 - burst) * 0.68;
      ring.material.opacity = burst;
      ring.scale.setScalar(1.3 - burst * 0.32);
      const range = min(2.1, hypot(horizontal, vy) * 0.19);
      arrow.position.z = 0.16 + phase * range * 0.72;
      arrow.material.opacity = 0.75 * sin(phase * PI);
      flakes.count = reduced ? 9 : 24;
      for (let i = 0; i < flakes.count; i++) {
        const progress = (i * 0.618 + time * (0.84 + 0.12 * (i % 6))) % 1;
        const r = (0.26 + 0.043 * (i % 5)) * (1 - progress * 0.3);
        const a = i * 2.394 + time * 1.06;
        const size = 0.015 * sin(progress * PI);
        sweep.makeScale(size, size, size * (3 + burst * 5));
        sweep.setPosition(sin(a) * r, cos(a) * r, 0.19 + progress * range);
        flakes.setMatrixAt(i, sweep);
      }
      flakes.instanceMatrix.needsUpdate = true;
    };
  }

  // A numbered lock is shared by waiting optical receivers and linked turbines.
  function numberPlate(index, locked = false) {
    return label(160, 160, (c) => {
      c.fillStyle = '#10212c';
      c.beginPath();
      c.arc(80, 80, 79, 0, tau);
      c.fill();
      const color = '#' + lightColors[index % lightColors.length].toString(16);
      c.fillStyle = locked ? '#ffcb7b' : color;
      c.textAlign = 'center';
      if (locked) {
        c.strokeStyle = color;
        c.lineWidth = 12;
        c.beginPath();
        c.arc(80, 61, 30, PI, 2 * PI);
        c.stroke();
        c.fillStyle = color;
        c.fillRect(35, 60, 90, 69);
        c.fillStyle = '#112030';
      }
      c.font = locked ? 'bold 62px Arial' : 'bold 102px Arial';
      c.fillText(index + 1, 80, locked ? 118 : 115);
    });
  }

  // All four possible path segments share one draw. The cylinder's facing
  // provides a soft halo and a much smaller solid core, even through a flap.
  function lightPath(parent, run, index, color) {
    const flow = { value: 0 };
    const material = new T.ShaderMaterial({
      uniforms: { flow, hue: { value: new T.Color(color) } },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec3 N, E;
      varying float distanceAlong;
      void main(){
        vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
        distanceAlong=(position.y+.5)*length(instanceMatrix[1].xyz);
        N=normalMatrix*mat3(instanceMatrix)*normal;
        vec3 axis=normalize(mat3(modelViewMatrix)*instanceMatrix[1].xyz);
        E=axis*dot(mv.xyz,axis)-mv.xyz;
        gl_Position=projectionMatrix*mv;
      }
    `,
      fragmentShader: `
      varying vec3 N, E;
      varying float distanceAlong;
      uniform vec3 hue;
      uniform float flow;
      void main(){
        float facing=abs(dot(normalize(N),normalize(E)));
        float pulse=smoothstep(.84,1.,cos(4.*distanceAlong-9.*flow));
        float core=smoothstep(.946,.992,facing);
        float halo=.08+.74*pow(facing,5.)+.22*pulse;
        vec3 colour=mix(hue,vec3(1.),core*(.64+.31*pulse));
        gl_FragColor=vec4(colour,min(1.,halo+core*.83));
        #include <colorspace_fragment>
      }`,
    });
    const rays = new T.InstancedMesh(new T.CylinderGeometry(0.083, 0.083, 1, 14, 1, true), material, 4);
    rays.frustumCulled = false;
    rays.count = 0;
    rays.name = 'Strahl ' + (index + 1);
    rays.renderOrder = 2;
    parent.add(rays);
    const burn = glow(parent, 0, 0, 0, 0.76, 0.76, color, 0.94);
    burn.visible = false;
    const mid = V(),
      axis = V(),
      up = V(0, 1, 0),
      front = V(0, 0, -1),
      scale = V(1, 1, 1);
    const turn = new T.Quaternion(),
      m = new T.Matrix4();
    let lastEnd;
    return (time) => {
      flow.value = time;
      burn.material.opacity = 0.77 + 0.11 * sin(time * 9);
      const segments = run.rays[index];
      const end = segments[segments.length - 1]?.[1];
      // Run.illuminate replaces the segment endpoints only when the path changes.
      if (lastEnd === end) return;
      lastEnd = end;
      rays.count = 0;
      for (const [a, b] of segments) {
        axis.subVectors(b, a);
        scale.y = axis.length();
        if (scale.y < 0.0001) continue;
        axis.multiplyScalar(1 / scale.y);
        turn.setFromUnitVectors(up, axis);
        mid.addVectors(a, b).multiplyScalar(0.5);
        rays.setMatrixAt(rays.count++, m.compose(mid, turn, scale));
      }
      rays.instanceMatrix.needsUpdate = true;
      burn.visible = rays.count > 0;
      if (burn.visible) {
        burn.position.copy(end).addScaledVector(axis, -0.034);
        burn.quaternion.setFromUnitVectors(front, axis);
      }
    };
  }
  function wallFace([x, y, z]) {
    const nearest = min(6 - abs(x), 8 - abs(z), y, 7 - y);
    if (nearest === y) return '+y';
    if (nearest === 7 - y) return '-y';
    if (nearest === 6 - abs(x)) return x < 0 ? '+x' : '-x';
    return z < 0 ? '+z' : '-z';
  }
  function opticalCircuit(parent, run, beam, index) {
    const color = lightColors[index % lightColors.length];
    const sender = orient(parent, beam.from, beam.dir);
    const target = orient(parent, beam.target, beam.normal || wallFace(beam.target));
    const path = lightPath(parent, run, index, color);
    sender.name = 'Projektor ' + (index + 1);
    target.name = 'Lichtspeicher ' + (index + 1);
    assembly(sender, (b) => {
      b.block(ink, 0, 0, -0.103, 0.499, 0.499, 0.065, PI / 4);
      b.dial(steel, 0, 0, -0.071, 0.267, 0.053);
      b.dial(ivory, 0, 0, -0.04, 0.239, 0.043);
      b.dial(gun, 0, 0, -0.021, 0.188, 0.031);
      b.dial(ink, 0, 0, -0.004, 0.142, 0.015);
      b.ball(color, 0, 0, 0.006, 0.108, 0.108, 0.042);
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2;
        b.dial(steel, 0.307 * cos(a), 0.307 * sin(a), -0.067, 0.018, 0.023);
      }
    });
    assembly(
      sender,
      (b) => {
        b.rim(color, 0, 0, 0.007, 0.161, 0.019);
        b.dial(0xffffff, 0, 0, 0.05, 0.064, 0.014);
        for (const k of [-1, 1]) b.block(color, 0.24 * k, 0, -0.016, 0.033, 0.105, 0.015);
      },
      true,
    );
    const shine = glow(sender, 0, 0, 0.06, 0.86, 0.86, color, 0.79);
    const number = numberPlate(index);
    plane(sender, number, 0, 0.327, -0.027, 0.206, 0.206);
    assembly(target, (b) => {
      b.dial(ink, 0, 0, -0.109, 0.554, 0.049);
      b.dial(steel, 0, 0, -0.075, 0.51, 0.026);
      b.dial(ivory, 0, 0, -0.062, 0.465, 0.035);
      b.dial(ink, 0, 0, -0.031, 0.396, 0.038);
      b.dial(gun, 0, 0, -0.012, 0.307, 0.015);
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12;
        b.block(gun, -0.437 * sin(a), 0.437 * cos(a), -0.039, 0.032, 0.066, 0.013, a);
      }
    });
    const lens = assembly(
      target,
      (b) => {
        b.rim(0xffffff, 0, 0, -0.055, 0.512, 0.019);
        b.rim(0xffffff, 0, 0, 0.003, 0.311, 0.014);
        for (const side of [-1, 1]) {
          b.line(0xffffff, side * 0.456, 0.05, side * 0.412, 0, 0.005, 0.021, 0.01);
          b.line(0xffffff, side * 0.456, -0.05, side * 0.412, 0, 0.005, 0.021, 0.01);
        }
      },
      true,
    );
    const rotator = assembly(
      target,
      (b) => {
        for (let q = 0; q < 3; q++)
          for (let j = 0; j < 5; j++) {
            const a = (q * tau) / 3 + j * 0.105;
            b.block(0xffffff, -0.363 * sin(a), 0.363 * cos(a), 0.001, 0.026, 0.01 + j * 0.006, 0.015, a);
          }
      },
      true,
    );
    const digit = plane(target, number, 0, 0, 0.004, 0.55, 0.55);
    const locked =
      run.level.ordered && index > 0
        ? plane(target, numberPlate(index, true), 0, 0, 0.006, 0.55, 0.55)
        : null;
    const mark = assembly(
      target,
      (b) => {
        b.line(pass, -0.16, 0.016, -0.043, -0.105, 0.023, 0.063, 0.01);
        b.line(pass, -0.057, -0.108, 0.175, 0.137, 0.023, 0.064, 0.01);
      },
      true,
    );
    mark.name = 'Licht gespeichert';
    const halo = glow(target, 0, 0, 0.032, 1.7, 1.7, color, 0.24);
    const answered = mesh(
      target,
      new T.TorusGeometry(0.53, 0.012, 5, 52),
      lite(pass, { transparent: true, depthWrite: false }),
      0,
      0,
      0.034,
    );
    let last = false,
      reply = 0;
    return (dt, time, reduced) => {
      path(time);
      const on = run.lit[index],
        waiting = !on && run.level.ordered && run.lit.indexOf(false) !== index;
      if (on && !last) reply = 1;
      last = on;
      reply = reduced ? 0 : max(0, reply - dt * 1.4);
      const tint = on ? pass : waiting ? 0x516076 : color;
      lens.material.color.setHex(tint);
      rotator.material.color.setHex(tint);
      rotator.rotation.z = on ? 0 : time * 1.9;
      rotator.visible = !waiting;
      halo.visible = !waiting;
      halo.material.color.setHex(tint);
      halo.material.opacity = 0.22 + reply * 0.53 + 0.063 * sin(time * 4);
      shine.material.opacity = 0.66 + 0.14 * sin(time * 5);
      answered.visible = reply > 0;
      answered.material.opacity = reply;
      answered.scale.setScalar(1 + (1 - reply) * 0.81);
      if (locked) locked.visible = !!waiting;
      digit.visible = !waiting;
      digit.scale.setScalar(on ? 0.17 : 0.55);
      digit.position.y = on ? -0.229 : 0;
      mark.visible = on;
    };
  }

  // The service track must have a solid backing as well as clearance for its
  // carriage. Pick a visible section facing spawn, clear of plates and switches.
  // Checking the actual chamber also handles reflected and practice layouts.
  function mount(run) {
    const start = run.eye,
      look = run.dir;
    const blocked = run.panels.map((p) =>
      new T.Box3().setFromCenterAndSize(
        p.pos,
        V(
          p.n.x ? 0.25 : p.w + 0.2,
          p.n.y ? 0.45 : p.h + 0.72,
          p.n.z ? 0.25 : p.n.y ? p.h + 0.2 : p.w + 0.2,
        ),
      ),
    );
    blocked.push(...(run.decorBounds || []));
    const signs = [...run.ears];
    for (const b of run.level.beams || []) signs.push(b.from, b.target);
    if (run.drops) signs.push(run.drops.at);
    const points = signs.map((p) => V(...p));
    const space = new T.Box3(),
      site = V(),
      toSite = V();
    let chosen,
      score = -Infinity;
    function test(face, x, y, z) {
      const nx = face === '+x' ? 1 : face === '-x' ? -1 : 0,
        nz = face === '+z' ? 1 : face === '-z' ? -1 : 0;
      site.set(x + nx * 0.47, y - 0.36, z + nz * 0.47);
      toSite.subVectors(site, start);
      const distance = toSite.length();
      if (distance < 2.8 || distance > 18) return;
      toSite.multiplyScalar(1 / distance);
      const front = -nx * toSite.x - nz * toSite.z;
      if (front < 0.17) return;
      const above = (y - start.y) / distance;
      const quality =
        3.2 * look.dot(toSite) +
        0.7 * front -
        0.08 * abs(distance - 6) -
        0.14 * abs(y - 3.31) -
        4 * max(0, above - 0.49);
      if (quality <= score) return;
      space.setFromCenterAndSize(site, V(nx ? 0.9 : 2.47, 2.12, nz ? 0.9 : 2.47));
      if (run.solid.some((s) => s.intersectsBox(space))) return;
      space.min.y += 0.77;
      space.expandByScalar(0.07);
      if (blocked.some((s) => s.intersectsBox(space)) || points.some((p) => space.distanceToPoint(p) < 0.7))
        return;
      if (!run.sight(start, site, true)) return;
      const depth = y > 6 ? 0.148 : 0;
      chosen = { face, point: [x + nx * depth, y, z + nz * depth] };
      score = quality;
    }
    for (const b of run.boxes) {
      if (b.kind !== 'wall' && b.kind !== 'gum') continue;
      for (const y of [2.49, 3.42, 4.34, 5.05]) {
        if (y + 0.7 > b.max.y || y - 0.7 < b.min.y) continue;
        const width = b.max.x - b.min.x;
        for (const offset of [-0.93, 0.93, 0, -1, 1, -0.52, 0.52]) {
          const x = (b.min.x + b.max.x) / 2 + offset * (width / 2 - 1.25);
          if (width >= 2.5) {
            test('+z', x, y, b.max.z);
            test('-z', x, y, b.min.z);
          }
        }
      }
    }
    // Keep the upper wall monitors and the storage alcoves clear.
    for (const sign of [-1, 1]) {
      for (const x of [-4.65, 4.65, 0, -2.1, 2.1]) {
        test(sign > 0 ? '-z' : '+z', x, 4.1, 8 * sign);
        test(sign > 0 ? '-z' : '+z', x, 6.25, 8 * sign);
      }
      for (const along of [-6.57, -0.88, -1.33, 6.53, 2.4, -4.8]) {
        const clear = abs(along + 4.91) > 3.5 && abs(along - 3.17) > 3.5;
        test(sign > 0 ? '-x' : '+x', 6 * sign, clear ? 4.14 : 6.25, sign * along);
      }
    }
    return chosen;
  }

  function observer(parent, run, act) {
    // The monitor has separate yaw and pitch bearings. Its two ocular LEDs
    // close together for a blink, then it pricks its ears at a meow.
    const turn = group(parent, 0.537, -0.009, 0.443);
    turn.name = 'MIA';
    const head = group(turn);
    const tint = accent[act];
    assembly(parent, (b) => {
      b.block(gun, 0.535, 0, 0.129, 0.43, 0.51, 0.162);
      b.block(steel, 0.535, 0, 0.192, 0.322, 0.394, 0.184);
      b.dial(ink, 0.535, 0, 0.292, 0.141, 0.22);
      b.dial(steel, 0.535, 0, 0.381, 0.098, 0.162);
    });
    assembly(head, (b) => {
      b.ball(ivory, 0, 0, 0, 0.465, 0.366, 0.32);
      b.ball(gun, 0, -0.014, 0.108, 0.43, 0.328, 0.284);
      b.ball(ink, 0, -0.012, 0.141, 0.414, 0.307, 0.276);
      b.ball(0x294051, -0.084, 0.198, 0.295, 0.185, 0.029, 0.028, 0.3);
      for (const d of [-1, 1]) {
        b.ball(steel, d * 0.439, -0.038, 0.013, 0.059, 0.122, 0.116);
        b.ball(gold, d * 0.477, -0.033, 0.038, 0.029, 0.077, 0.072);
        for (let i = 0; i < 2; i++) {
          b.line(
            0x7799aa,
            d * 0.205,
            -0.047 - i * 0.047,
            d * 0.301,
            -0.041 - i * 0.073,
            0.351,
            0.012,
            0.013,
          );
        }
      }
      b.ball(0xff9982, 0, -0.043, 0.416, 0.039, 0.02, 0.024);
      for (const d of [-1, 1]) {
        b.line(0x9abbc7, 0, -0.058, d * 0.034, -0.095, 0.413, 0.011, 0.009);
        b.line(0x9abbc7, d * 0.034, -0.095, d * 0.079, -0.084, 0.408, 0.011, 0.009);
      }
      for (let i = 0; i < 3; i++) b.block(steel, (i - 1) * 0.057, -0.309, 0.162, 0.024, 0.049, 0.017);
    });
    const eyes = assembly(
      head,
      (b) => {
        for (const d of [-1, 1]) {
          b.ball(0xffffff, d * 0.144, 0.002, 0, 0.04, 0.084, 0.028, -d * 0.056);
          b.ball(0xffffff, d * 0.087, 0.062, 0.008, 0.011, 0.01, 0.011);
        }
      },
      true,
    );
    eyes.position.set(0, 0.04, 0.397);
    const shape = new T.Shape();
    shape.moveTo(-0.15, -0.016);
    shape.lineTo(-0.013, 0.202);
    shape.quadraticCurveTo(0.018, 0.254, 0.044, 0.198);
    shape.lineTo(0.128, -0.013);
    shape.closePath();
    const earGeo = new T.ExtrudeGeometry(shape, {
      depth: 0.074,
      bevelSize: 0.017,
      bevelThickness: 0.018,
      bevelSegments: 2,
      curveSegments: 4,
    });
    const ears = [-1, 1].map((d) => {
      const ear = assembly(head, (b) => {
        b.shape(earGeo, ivory, 0, 0, 0);
        b.shape(earGeo, act === 2 ? 0xef9b6b : 0x628294, 0, 0.026, 0.065, 0.62, 0.65, 0.57);
        b.block(tint, 0, 0.045, 0.124, 0.064, 0.015, 0.006);
      });
      ear.position.set(0.277 * d, 0.224, 0.029);
      ear.scale.x = d;
      return ear;
    });
    const point = V();
    let pitch = 0.14,
      yaw = 0,
      initial = true;
    return (dt, time, reduced) => {
      const listening = clamp((run.voiceUntil - run.time) * 3);
      point.copy(run.player.p);
      point.y += 0.185;
      parent.worldToLocal(point);
      point.sub(turn.position);
      const speed = initial ? 1 : 1 - exp(-dt * 5.8);
      initial = false;
      yaw += (clamp(Math.atan2(point.x, point.z), -1.12, 1.12) - yaw) * speed;
      pitch += (clamp(Math.atan2(-point.y, hypot(point.x, point.z)), -0.41, 0.98) - pitch) * speed;
      turn.rotation.y = yaw;
      head.rotation.x = pitch;
      head.rotation.z = reduced
        ? 0
        : 0.027 * sin(time * 2.18) + 0.24 * listening + 0.085 * sin(time * 0.87 + act);
      head.position.y = reduced ? 0 : 0.013 * sin(time * 2.61);
      const blink = clamp(abs(((time + act * 0.4 + 0.35) % 3.47) - 0.14) * 11, 0.07, 1);
      eyes.scale.y = reduced ? 1 : blink * (1 + 0.24 * listening);
      eyes.material.color.setHex(run.open ? pass : listening ? 0xffbc67 : tint);
      for (let i = 0; i < 2; i++) {
        const d = i === 0 ? -1 : 1,
          beat = sin(time * 2.17 + d);
        ears[i].rotation.z =
          -d *
          (0.29 + (reduced ? 0 : 0.075 * sin(time * 2.12) - 0.23 * listening + 0.31 * max(0, beat) ** 17));
      }
    };
  }

  function instrument(parent, run, act) {
    const machine = group(parent, -0.494, 0, 0.122);
    const tint = accent[act];
    assembly(machine, (b) => {
      b.dial(steel, 0, 0, -0.017, 0.496, 0.083);
      b.dial(ink, 0, 0, 0.032, 0.447, 0.041);
      b.rim(gun, 0, 0, 0.058, 0.427, 0.024);
      for (let n = 0; n < 12; n++) {
        const a = (tau * n) / 12;
        b.block(n % 3 === 0 ? gold : ivory, -sin(a) * 0.464, cos(a) * 0.464, 0.032, 0.036, 0.024, 0.01, a);
      }
    });
    let rotor, rate;
    if (act === 0 || act === 3) {
      rotor = impeller(machine, 0.86, 0);
      rotor.position.z = 0.051;
      rate = act === 3 ? 3.35 : 1.48;
      assembly(machine, (b) => {
        b.rim(steel, 0, 0, 0.129, 0.284, 0.011);
        for (let i = 0; i < 4; i++) b.block(gun, 0, 0, 0.127, 0.016, 0.82, 0.017, (i * PI) / 4);
        b.dial(ivory, 0, 0, 0.133, 0.077, 0.012);
      });
    } else if (act === 1) {
      // The laundry drum swallowed the other sock.
      rotor = assembly(machine, (b) => {
        b.dial(0x355574, 0, 0, 0.06, 0.388, 0.024);
        b.dial(0x162e43, 0, 0, 0.079, 0.314, 0.018);
        for (let n = 0; n < 7; n++) {
          const a = (n * tau) / 7;
          b.block(steel, -sin(a) * 0.35, cos(a) * 0.35, 0.082, 0.061, 0.04, 0.016, a);
        }
        b.block(0xfa8340, 0.005, 0.045, 0.101, 0.115, 0.302, 0.018, -0.33);
        b.block(ivory, 0.041, 0.164, 0.117, 0.118, 0.032, 0.009, -0.33);
        b.block(0xfa8340, -0.085, -0.105, 0.11, 0.194, 0.114, 0.015, -0.33);
        b.ball(0xffbd62, -0.183, -0.069, 0.113, 0.062, 0.059, 0.013);
        for (let i = 0; i < 5; i++)
          b.rim(0x9bdfed, 0.206 * cos(i * 2.24), 0.24 * sin(i * 2.24), 0.12, 0.022 + 0.006 * i, 0.007);
      });
      rate = 1.22;
    } else if (act === 2) {
      // A small automatic feeder weighs three bronze scoops of kibble.
      rotor = assembly(machine, (b) => {
        b.dial(steel, 0, 0, 0.06, 0.115, 0.051);
        for (let j = 0; j < 3; j++) {
          const a = (j * tau) / 3,
            x = -0.236 * sin(a),
            y = 0.236 * cos(a);
          b.block(steel, x * 0.5, y * 0.5, 0.069, 0.051, 0.27, 0.027, a);
          b.dial(0xd18344, x, y, 0.087, 0.14, 0.043);
          b.dial(0x623b2e, x, y, 0.116, 0.109, 0.023);
          for (let i = 0; i < 6; i++) {
            b.ball(
              i === 5 ? 0xffbc5d : 0xcc7637,
              x + 0.058 * sin(i * 1.25),
              y + 0.058 * cos(i * 1.25),
              0.129,
              0.033,
              0.033,
              0.027,
            );
          }
        }
      });
      rate = 0.64;
    } else if (act === 4) {
      rotor = assembly(machine, (b) => {
        for (let i = 0; i < 6; i++) {
          const a = (i * tau) / 6,
            x = -0.245 * sin(a),
            y = 0.245 * cos(a);
          b.dial(steel, x, y, 0.071, 0.117, 0.025);
          b.dial([0xf16b99, 0x9b8ef9, 0x56caa7][i % 3], x, y, 0.088, 0.086, 0.022);
          b.ball(ivory, x - 0.022, y + 0.021, 0.103, 0.025, 0.016, 0.005, -0.42);
        }
        b.dial(gun, 0, 0, 0.07, 0.105, 0.064);
        b.dial(gold, 0, 0, 0.109, 0.052, 0.02);
      });
      rate = 0.82;
    } else {
      assembly(machine, (b) => {
        b.dial(0x22314a, 0, 0, 0.061, 0.393, 0.022);
        b.dial(0xf8dfa3, -0.051, 0.033, 0.08, 0.194, 0.013);
        b.dial(0x22314a, 0.028, 0.071, 0.092, 0.177, 0.013);
        for (let i = 0; i < 15; i++) {
          const a = i * 2.4,
            r = 0.21 + 0.073 * (1 + cos(i * 1.13));
          b.ball(0x98c0e2, r * cos(a), r * sin(a), 0.11, 0.009, 0.009, 0.006);
        }
      });
      rotor = assembly(
        machine,
        (b) => {
          b.rim(0x6897b7, 0, 0, 0.115, 0.313, 0.005);
          b.ball(0xffce77, 0.313, 0, 0.121, 0.033, 0.033, 0.029);
          for (let i = 1; i <= 5; i++)
            b.ball(
              tint,
              0.313 * cos(0.12 * i),
              0.313 * sin(0.12 * i),
              0.122,
              0.021 - i * 0.003,
              0.021 - i * 0.003,
              0.006,
            );
        },
        true,
      );
      rate = -0.51;
    }
    // The two small tell-tales mirror the paired openings.
    const doors = [0, 1].map((i) =>
      assembly(
        parent,
        (b) => {
          b.block(0xffffff, -0.07, -0.242 + i * 0.174, 0.167, 0.049, 0.113, 0.022);
        },
        true,
      ),
    );
    let phase = run.level.id * 1.8301;
    return (dt, time) => {
      phase += dt * rate * (run.open ? 1.45 : 1);
      rotor.rotation.z = phase + (act === 2 ? 0.206 * sin(phase * 3) : 0.14 * sin(time * 1.55));
      for (let i = 0; i < 2; i++) {
        doors[i].material.color.setHex(run.gates[i] ? (i ? 0xff8627 : 0x53edff) : 0x33495c);
      }
    };
  }

  function station(parent, run, act) {
    const spot = mount(run);
    if (!spot) return () => {};
    const rail = orient(parent, spot.point, spot.face);
    rail.name = 'Wartungsschiene';
    if (spot.point[1] < 2.7) rail.scale.setScalar(0.83);
    assembly(rail, (b) => {
      if (spot.point[1] > 6) for (const x of [-0.91, 0.91]) b.block(gun, x, 0, -0.079, 0.18, 0.67, 0.172);
      b.block(ink, 0, 0, 0.043, 2.258, 1.09, 0.098);
      b.block(gun, 0, 0, 0.093, 2.18, 1.013, 0.061);
      for (const y of [-0.572, 0.572]) {
        b.block(gun, 0, y, 0.071, 2.285, 0.099, 0.096);
        b.block(steel, 0, y, 0.116, 2.244, 0.044, 0.062);
        for (const x of [-1.03, 1.03]) {
          b.block(ink, x, y, 0.131, 0.082, 0.148, 0.087);
          b.dial(steel, x, y, 0.174, 0.018, 0.025);
        }
      }
      for (let n = 0; n < 7; n++)
        b.block(n === 6 ? gold : steel, 0.54, -0.36 + 0.119 * n, 0.127, 0.825, 0.043, 0.023);
      b.block(ink, 0.975, 0, 0.133, 0.095, 0.87, 0.021);
      for (let i = 0; i < 7; i++) b.block(steel, 0.976, -0.309 + i * 0.094, 0.149, 0.058, 0.052, 0.013);
    });
    const railLight = assembly(
      rail,
      (b) => {
        b.block(0xffffff, 0, -0.508, 0.139, 1.88, 0.026, 0.012);
        b.block(0xffffff, -0.58, 0.505, 0.139, 0.64, 0.023, 0.014);
      },
      true,
    );
    const indicator = assembly(rail, (b) => b.block(0xffffff, 0.976, 0, 0.159, 0.06, 0.051, 0.009), true);
    const head = observer(rail, run, act);
    const motor = instrument(rail, run, act);
    return (dt, time, reduced) => {
      railLight.material.color.setHex(run.open ? pass : accent[act]);
      indicator.material.color.copy(railLight.material.color);
      indicator.position.y = -0.309 + 0.094 * Math.round((0.5 + 0.5 * sin(time * 2.23)) * 6);
      motor(dt, time);
      head(dt, time, reduced);
    };
  }

  root.PurrMachines = function (parent, run, act) {
    const section = group(parent);
    section.name = 'Maschinen';
    const movers = [station(section, run, act)];
    for (const [i, jet] of (run.level.jets || []).entries()) movers.push(turbine(section, run, jet, i));
    for (const [i, beam] of (run.level.beams || []).entries())
      movers.push(opticalCircuit(section, run, beam, i));
    let time = 0;
    function tick(dt, reduced) {
      const step = reduced ? 0 : clamp(dt, 0, 0.1);
      time += step;
      for (const move of movers) move(step, time, !!reduced);
    }
    tick(0, false);
    return tick;
  };
})(window);
