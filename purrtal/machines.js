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
  // Only the hard finishes change in the earned workshop. Emissive signs,
  // signal colours and the white surfaces keep their gameplay meanings.
  const gilded = new Map([
    [gun, 0x885026],
    [steel, 0xffb94b],
    [ivory, 0xffedb2],
  ]);

  // Batch rigid parts by joint, with linear vertex colours. The white shell, its
  // rubber insets, rivets and printed marks fit in a single opaque draw.
  function assembly(parent, make, illuminated = false) {
    let shell = parent;
    while (shell && !shell.userData.machineRoom) shell = shell.parent;
    const goldFinish = !illuminated && shell?.userData.goldFinish;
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
      c.setHex(goldFinish ? (gilded.get(tint) ?? tint) : tint);
      const { position: p, normal: n } = g.attributes,
        start = position.length / 3;
      for (let i = 0; i < p.count; i++) {
        point.fromBufferAttribute(p, i).applyMatrix4(m);
        vector.fromBufferAttribute(n, i).applyNormalMatrix(nm);
        position.push(point.x, point.y, point.z);
        normal.push(vector.x, vector.y, vector.z);
        color.push(c.r, c.g, c.b);
      }
      for (let i = 0; i < (g.index?.count ?? p.count); i++) idx.push(start + (g.index ? g.index.getX(i) : i));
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
    const material = (illuminated ? lite : lit)(0xffffff, { vertexColors: true });
    if (goldFinish) {
      material.shininess = 71;
      material.specular.setHex(0xefbd61);
    }
    return mesh(parent, g, material);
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

  // The reflected path shares one draw across all segments. The cylinder's facing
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
    const loop = mesh(parent, new T.TorusGeometry(0.165, 0.019, 6, 30), lite(0xff7938));
    loop.name = 'Optische Schleife';
    loop.visible = false;
    let lastEnd;
    return (time) => {
      flow.value = time;
      burn.material.opacity = 0.77 + 0.11 * sin(time * 9);
      const segments = run.rays[index];
      const end = segments[segments.length - 1]?.[1];
      loop.visible = !!segments.loop && !!end;
      if (loop.visible) {
        loop.position.copy(end);
        loop.lookAt(run.player.p);
        loop.scale.setScalar(1 + 0.16 * sin(time * 5));
      }
      // Run.illuminate replaces the segment endpoints only when the path changes.
      if (lastEnd === end) return;
      lastEnd = end;
      rays.count = 0;
      for (const [a, b] of segments) {
        if (rays.count === rays.instanceMatrix.count) break;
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
        if (beam.live) {
          b.shape(
            new T.TorusGeometry(0.143, 0.023, 6, 39, PI * 1.66),
            pass,
            0,
            0.028,
            0.024,
            1,
            1,
            1,
            PI * 0.67,
          );
          return;
        }
        b.line(pass, -0.16, 0.016, -0.043, -0.105, 0.023, 0.063, 0.01);
        b.line(pass, -0.057, -0.108, 0.175, 0.137, 0.023, 0.064, 0.01);
      },
      true,
    );
    mark.name = beam.live ? 'Dauerlicht' : 'Licht gespeichert';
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
      mark.visible = !!beam.live || on;
      if (beam.live) {
        mark.material.color.setHex(on ? 0xffffff : 0x8b8988);
        digit.scale.setScalar(0.16);
        digit.position.y = -0.198;
      }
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
        V(p.n.x ? 0.25 : p.w + 0.2, p.n.y ? 0.45 : p.h + 0.72, p.n.z ? 0.25 : p.n.y ? p.h + 0.2 : p.w + 0.2),
      ),
    );
    blocked.push(...(run.decorBounds || []));
    const signs = [...run.ears];
    for (const b of run.level.beams || []) signs.push(b.from, b.target);
    if (run.drops) signs.push(run.drops.at);
    const points = signs.map((p) => V(...p));
    if (run.seal) points.push(run.seal.pos);
    for (const m of run.machines || []) {
      points.push(m.p);
      if (m.ear) points.push(m.ear);
      if (m.to) points.push(m.to);
    }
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
          b.line(0x7799aa, d * 0.205, -0.047 - i * 0.047, d * 0.301, -0.041 - i * 0.073, 0.351, 0.012, 0.013);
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
        const hue = run.gear?.colors ? (i ? 0xeb83ff : 0x44ffc1) : i ? 0xff8627 : 0x53edff;
        doors[i].material.color.setHex(run.gates[i] ? hue : 0x33495c);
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

  // Dynamic equipment shares the simulator's pose. Only secondary movement
  // (ripples, tell-tales and paper flutter) uses the presentation clock.
  const forward = V(0, 0, 1);
  function orientedAt(parent, p, n, name) {
    const g = group(parent);
    g.name = name;
    g.position.copy(p);
    g.quaternion.setFromUnitVectors(forward, n);
    return g;
  }
  function paw(b, x, y, z, size, colour) {
    b.ball(colour, x, y - 0.12 * size, z, 0.29 * size, 0.23 * size, 0.02);
    for (const s of [-1, 1]) {
      b.ball(colour, x + s * 0.12 * size, y + 0.25 * size, z, 0.091 * size, 0.134 * size, 0.017, -s * 0.15);
      b.ball(colour, x + s * 0.32 * size, y + 0.09 * size, z, 0.083 * size, 0.12 * size, 0.017, -s * 0.41);
    }
  }
  function repeatMesh(parent, geo, mat, count, name) {
    const instances = new T.InstancedMesh(geo, mat, count);
    instances.name = name;
    instances.frustumCulled = false;
    instances.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parent.add(instances);
    return instances;
  }
  function belt(parent, run, m) {
    const g = group(parent, m.p.x, m.p.y, m.p.z);
    g.name = 'Förderband';
    // Local +Z follows the belt. The local width therefore swaps on east-west runs.
    const alongX = abs(m.dir.x) > abs(m.dir.z);
    const w = alongX ? m.d : m.w,
      len = alongX ? m.w : m.d,
      rows = max(3, Math.ceil(len / 0.21)),
      step = len / rows,
      rail = min(w * 0.13, 0.092);
    g.rotation.y = Math.atan2(m.dir.x, m.dir.z);
    assembly(g, (b) => {
      b.block(ink, 0, 0.002, 0, w, 0.018, len);
      for (const s of [-1, 1]) {
        const x = s * (w - rail) * 0.5;
        b.block(steel, x, 0.017, 0, rail, 0.03, len);
        b.block(gun, x, 0.035, 0, rail * 0.78, 0.009, len);
        for (let j = 0; j < rows; j += 2) {
          b.block(j % 4 ? gold : ivory, x, 0.042, -len / 2 + (j + 0.5) * step, rail * 0.62, 0.008, 0.056);
        }
        b.shape(disk, steel, 0, 0.006, s * (len / 2 - 0.03), 0.031, w - 2 * rail, 0.031, PI / 2);
      }
    });
    const slats = repeatMesh(g, unit, lit(0x455965), rows + 1, 'Lamellen');
    const count = max(1, Math.floor(len / 0.96));
    const arrows = assembly(
      g,
      (b) => {
        for (let j = 0; j < count; j++) {
          const z = -len / 2 + (j + 0.5) * (len / count);
          for (const s of [-1, 1]) {
            const a = min(0.178, w * 0.17);
            for (const d of m.mode === 'express' ? [-0.082, 0.082] : [0]) {
              // Tilt a chevron into the XZ plane.
              const bar = new T.BoxGeometry(1.35 * a, 0.008, 0.047).rotateY(s * 0.59);
              b.shape(bar, 0xffffff, s * a * 0.54, 0.034, z + d);
            }
          }
        }
      },
      true,
    );
    arrows.name = 'Bandrichtung';
    if (m.mode === 'reverse' || m.mode === 'pad') {
      const mark = orient(g, [w / 2 - rail / 2, 0.046, 0], '+y');
      assembly(
        mark,
        (b) => {
          b.dial(ink, 0, 0, 0, 0.142, 0.01);
          b.rim(gold, 0, 0, 0.006, 0.139, 0.01);
          if (m.mode === 'pad') paw(b, 0, 0, 0.018, 0.245, ivory);
          else
            for (const s of [-1, 1]) {
              b.line(ivory, -0.073, s * 0.038, 0.073, s * 0.038, 0.019, 0.015);
              b.line(ivory, s * 0.027, s * 0.08, s * 0.073, s * 0.038, 0.019, 0.018);
            }
        },
        true,
      );
    }
    const mx = new T.Matrix4();
    let last;
    return () => {
      arrows.rotation.y = m.v.dot(m.dir) < 0 ? PI : 0;
      arrows.material.color.setHex(m.active ? (m.mode === 'express' ? gold : mint) : 0x819198);
      const fraction = ((m.phase % step) + step) % step;
      if (fraction === last) return;
      last = fraction;
      // Clip the first and last slat flush to the roller at either end.
      for (let j = 0; j <= rows; j++) {
        const z = (j - 1) * step + fraction;
        const lo = max(0, z),
          hi = min(len, z + step);
        mx.makeScale(w - rail * 2, 0.013, max(0.0001, hi - lo - 0.019));
        mx.setPosition(0, 0.019, (hi + lo - len) / 2);
        slats.setMatrixAt(j, mx);
      }
      slats.instanceMatrix.needsUpdate = true;
    };
  }

  // Rails are fixed in world space. The carriage, ceramic face and moving
  // opening are three independent views of the same physical location.
  function carriage(parent, run, m) {
    const blind = m.kind === 'blind';
    const h = m.h,
      w = m.w,
      d = m.d;
    const rail = group(parent);
    const line = m.to.clone().sub(m.from);
    const length = line.length();
    const vertical = abs(line.y) > 0.001;
    rail.name = blind ? 'Blendenschiene' : 'Hubschiene';
    rail.position.lerpVectors(m.from, m.to, 0.5);
    rail.position.y += blind ? h / 2 + 0.037 : -h - 0.051;
    if (vertical) rail.rotateX(-PI / 2);
    else rail.rotateY(Math.atan2(line.x, line.z));
    const span = vertical ? w * 0.43 : abs(line.x) > abs(line.z) ? d * 0.37 : w * 0.37;
    const overhang = vertical ? 0.045 : (abs(line.x) > abs(line.z) ? w : d) * 0.46;
    const extent = length + overhang * 2;
    assembly(rail, (b) => {
      for (const s of [-1, 1]) {
        const x = span * s;
        b.block(gun, x, 0, 0, 0.082, 0.086, extent);
        b.block(steel, x, 0.042, 0, 0.047, 0.016, extent);
        for (const end of [-1, 1]) {
          b.block(ink, x, 0, end * (extent / 2), 0.14, 0.142, 0.132);
          b.block(gold, x, 0, end * (extent / 2 - 0.041), 0.147, 0.15, 0.025);
        }
      }
    });
    const ends = [-1, 1].map((s) =>
      assembly(
        rail,
        (b) => {
          for (const x of [-span, span])
            b.block(0xffffff, x, 0.004, s * (extent / 2 + 0.044), 0.15, 0.156, 0.03);
        },
        true,
      ),
    );
    const cart = group(parent);
    cart.name = blind ? 'Sichtblende' : 'Fahrende Ablage';
    const centre = blind ? 0 : -h / 2;
    assembly(cart, (b) => {
      b.block(ink, 0, centre, 0, w, h, d);
      if (blind) {
        const flat = d < w;
        for (let i = -4; i <= 4; i++) {
          b.block(
            i === 0 ? gold : steel,
            0,
            (i * h) / 10,
            0,
            flat ? w * 0.92 : w + 0.008,
            h / 19,
            flat ? d + 0.008 : d * 0.92,
          );
        }
        return;
      }
      b.block(steel, 0, -0.031, 0, w + 0.015, 0.057, d + 0.015);
      b.block(gun, 0, -0.009, 0, w - 0.09, 0.022, d - 0.09);
      for (const s of [-1, 1]) {
        for (const q of [-1, 1]) {
          b.block(gold, s * (w / 2 - 0.064), centre, q * (d / 2 - 0.064), 0.139, h + 0.014, 0.139);
          b.block(ivory, s * (w / 2 - 0.084), 0.006, q * (d / 2 - 0.25), 0.036, 0.01, 0.21);
        }
      }
    });
    const lights = assembly(
      cart,
      (b) => {
        for (const s of [-1, 1]) {
          b.block(0xffffff, (s * w) / 2, centre, 0, 0.021, min(0.048, h * 0.25), d * 0.69);
          b.block(0xffffff, 0, centre, (s * d) / 2, w * 0.69, min(0.048, h * 0.25), 0.021);
        }
      },
      true,
    );
    if (m.dock) {
      // Match each bridge leaf to its receiver by both number and colour.
      const linked = m.dock === 'light';
      cart.name = linked
        ? 'Lichtsteg ' + (m.channel + 1)
        : m.dock === 'call'
          ? 'Rufsteg ' + (m.channel + 1)
          : 'Waagensteg';
      if (linked) plane(cart, numberPlate(m.channel), 0, 0.009, 0, 0.78, 0.78, true);
      else if (m.dock === 'call') {
        plane(cart, numberPlate(m.channel), 0, 0.009, 0, 0.68, 0.68, true);
      } else {
        const symbol = group(cart, 0, 0.011, 0);
        symbol.rotation.x = -PI / 2;
        assembly(symbol, (b) => paw(b, 0, 0, 0, 0.87, gold), true);
      }
      assembly(
        cart,
        (b) => {
          const color = linked ? lightColors[m.channel] : gold;
          for (const side of [-1, 1]) {
            b.block(color, side * (w / 2 - 0.125), 0.005, 0, 0.044, 0.005, d - 0.55);
            for (const end of [-1, 1])
              b.block(color, side * (w / 2 - 0.22), 0.006, end * (d / 2 - 0.28), 0.19, 0.006, 0.046);
          }
        },
        true,
      );
    }
    const axle = group(cart);
    axle.position.y = blind ? h / 2 : -h;
    axle.quaternion.copy(rail.quaternion);
    const wheels = assembly(axle, (b) => {
      for (const x of [-span, span]) {
        b.shape(disk, ink, x, 0, 0, 0.092, 0.125, 0.092, PI / 2);
        b.shape(disk, steel, x, 0, 0, 0.062, 0.132, 0.062, PI / 2);
        b.block(gold, x, 0.031, 0, 0.136, 0.032, 0.02);
      }
    });
    const ram = vertical ? mesh(parent, disk, lit(steel)) : null;
    const pool = blind ? null : glow(parent, 0, 0.014, 0, w * 1.8, d * 1.8, 0, 0.55, true);
    if (m.panel) {
      const panel = m.panel;
      const tile = group(cart);
      tile.name = 'Fahrende Keramik';
      tile.position.subVectors(panel.pos, m.p);
      tile.quaternion.setFromRotationMatrix(panel.matrix);
      plane(tile, root.PurrArt.surface('plate'), 0, 0, 0.012, panel.w, panel.h);
      assembly(
        tile,
        (b) => {
          for (const s of [-1, 1])
            b.block(ivory, s * (panel.w / 2 - 0.018), 0, 0.018, 0.028, panel.h - 0.14, 0.01);
        },
        true,
      );
    }
    let direction = 1;
    return (dt, time, reduced, focus) => {
      cart.position.copy(m.p);
      const speed = m.v.dot(line);
      if (abs(speed) > 0.0001) direction = Math.sign(speed);
      const braking = direction > 0 ? m.progress > 0.83 : m.progress < 0.17;
      const colour = m.blocked
        ? 0xff7043
        : m.dock && m.phase === 1
          ? pass
          : !m.active
            ? gold
            : m.pause > 0
              ? pass
              : braking
                ? 0xff9552
                : mint;
      lights.material.color.setHex(focus === m ? 0xffffff : colour);
      ends[0].material.color.setHex(direction < 0 ? colour : 0x2d4752);
      ends[1].material.color.setHex(direction > 0 ? colour : 0x2d4752);
      wheels.rotation.x = (length * m.progress) / 0.092;
      if (ram) {
        const top = max(0.01, m.p.y - h);
        ram.position.set(m.p.x, top / 2, m.p.z);
        ram.scale.set(0.075, top, 0.075);
      }
      if (pool) {
        pool.position.set(m.p.x, 0.013, m.p.z);
        pool.material.opacity = 0.78 / (1 + m.p.y * 0.6);
      }
    };
  }

  // A translucent projection, distinct from the orange, collectible tin.
  function sampleTin(parent, run) {
    const tin = group(parent);
    tin.name = 'Probedose';
    const shell = assembly(
      tin,
      (b) => {
        b.shape(disk, 0x7feaff, 0, 0, 0, 0.178, 0.36, 0.178);
        for (const s of [-1, 1]) {
          b.shape(disk, ivory, 0, 0.183 * s, 0, 0.188, 0.026, 0.188);
          b.shape(disk, 0x12677d, 0, 0.126 * s, 0, 0.18, 0.024, 0.18);
        }
        b.shape(disk, gun, 0, 0.198, 0, 0.14, 0.009, 0.14);
        paw(b, 0, 0, 0.168, 0.245, gun);
        paw(b, 0, 0, -0.168, 0.245, gun);
      },
      true,
    );
    shell.material.transparent = true;
    shell.material.depthWrite = false;
    const halo = glow(tin, 0, 0, 0, 1.13, 1.13, 0x45fdff, 0.32);
    return (dt, time, reduced) => {
      const s = run.practiceTin;
      tin.visible = !!s && s.age >= 0 && !reduced;
      if (!tin.visible) return;
      const b = s.demo.cans[0];
      tin.position.copy(b.p);
      tin.quaternion.setFromAxisAngle(b.rollAxis, b.roll);
      const opacity = Math.min(1, s.age * 8) * s.fade;
      shell.material.opacity = 0.71 * opacity;
      halo.material.opacity = 0.43 * opacity;
    };
  }

  function reflector(parent, run, m) {
    const mount = group(parent);
    mount.name = m.portable ? 'Spiegelwürfel' : 'Drehspiegel';
    const base = assembly(mount, (b) => {
      b.shape(disk, ink, 0, -1.095, 0, 0.289, 0.068, 0.289);
      b.shape(disk, steel, 0, -1.032, 0, 0.183, 0.075, 0.183);
      b.shape(disk, gun, 0, -0.746, 0, 0.084, 0.576, 0.084);
      b.shape(disk, gold, 0, -0.758, 0, 0.09, 0.069, 0.09);
      for (let j = 0; j < 8; j++) {
        const a = (j * PI) / 4;
        b.block(ivory, 0.24 * sin(a), -1.055, 0.24 * cos(a), 0.024, 0.012, 0.024);
      }
    });
    const turn = group(mount);
    turn.name = 'Spiegelachse';
    const glass = assembly(turn, (b) => {
      b.dial(ink, 0, 0, 0, 0.629, 0.086);
      for (const s of [-1, 1]) {
        b.rim(steel, 0, 0, s * 0.041, 0.608, 0.027);
        b.dial(0x71a1b7, 0, 0, s * 0.05, 0.542, 0.023);
        b.dial(0xabc9d4, 0, 0, s * 0.061, 0.521, 0.012);
        for (const offset of [-0.37, -0.19]) {
          const x = offset + 0.2;
          b.block(0xe9fbff, x, 0.139, s * 0.069, offset < -0.2 ? 0.066 : 0.031, 0.702, 0.004, -0.49);
        }
        if (m.portable) {
          for (const q of [-1, 1]) {
            b.block(gun, s * 0.451, q * 0.451, 0, 0.214, 0.214, 0.206);
            b.block(gold, s * 0.451, q * 0.451, 0, 0.135, 0.135, 0.222);
          }
        }
      }
    });
    // Soft ceiling strips reflected in the coating. This uses only the normal,
    // eye and room bounds, so a portal never needs a third camera pass.
    const polish = new T.ShaderMaterial({
      vertexShader: `
        varying vec3 P, N;
        void main() {
          vec4 world = modelMatrix * vec4(position, 1.);
          P = world.xyz;
          N = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: `
        varying vec3 P, N;
        void main() {
          vec3 v = normalize(P-cameraPosition);
          vec3 r = reflect(v, normalize(N));
          vec3 coat = mix(vec3(.095,.178,.239),vec3(.64,.832,.89),smoothstep(-.45,.49,r.y));
          vec2 tile = (P.xz + r.xz * (6.65-P.y) / max(.05,r.y)) / vec2(4.,2.6);
          vec2 s = abs(fract(tile+.5)-.5);
          float ceiling = smoothstep(.14,.46,r.y);
          coat += vec3(.49,.56,.61) * ceiling * (1.-smoothstep(.031,.1,s.y)) * (1.-smoothstep(.32,.48,s.x));
          coat += vec3(.14,.22,.26) * exp(-23.*abs(r.y-.16));
          coat += .33*pow(1.-abs(dot(v,N)),3.);
          gl_FragColor=vec4(coat,1.);
          #include <colorspace_fragment>
        }
      `,
    });
    const sheen = mesh(turn, new T.CylinderGeometry(0.516, 0.516, 0.137, 48), polish);
    sheen.rotation.x = PI / 2;
    const turnHint = plane(
      mount,
      label(256, 112, (c) => {
        c.fillStyle = '#11202e';
        c.fillRect(0, 0, 256, 112);
        c.strokeStyle = '#ffca63';
        c.lineWidth = 7;
        c.strokeRect(4, 4, 248, 104);
        c.fillStyle = '#fff1da';
        c.font = 'bold 68px Arial';
        c.textAlign = 'center';
        c.fillText('45°', 159, 81);
        c.beginPath();
        c.arc(56, 59, 24, 0.45, 1.9 * PI);
        c.stroke();
        c.beginPath();
        c.moveTo(62, 48);
        c.lineTo(83, 59);
        c.lineTo(91, 38);
        c.stroke();
      }),
      0,
      0.77,
      0,
      0.45,
      0.197,
    );
    turnHint.name = 'Winkelschritt';
    glass.material.shininess = 92;
    glass.material.specular.setHex(0xb0e5ff);
    const rims = assembly(
      turn,
      (b) => {
        for (const s of [-1, 1]) {
          b.rim(0xffffff, 0, 0, s * 0.056, 0.555, 0.014);
          for (let j = -2; j <= 2; j++) {
            const a = j * 0.155;
            b.block(0xffffff, -0.588 * sin(a), 0.588 * cos(a), s * 0.072, 0.018, j ? 0.023 : 0.065, 0.013, a);
          }
        }
      },
      true,
    );
    const guide = assembly(
      mount,
      (b) => {
        for (let j = 0; j < 7; j++) b.block(0xffe7a7, 0, 0, 0.17 + j * 0.127, 0.024, 0.024, 0.064);
        b.shape(new T.ConeGeometry(0.071, 0.202, 8), gold, 0, 0, 1.079, 1, 1, 1, 0, PI / 2);
      },
      true,
    );
    guide.name = 'Nächster Lichtweg';
    const marker = assembly(
      mount,
      (b) => {
        b.block(gold, 0, -1.036, 0.204, 0.043, 0.028, 0.19);
      },
      true,
    );
    if (m.prism) {
      glass.material.transparent = true;
      // The optical model only reflects this channel. Mark both faces so the
      // filter can be identified through an opening and when carrying it.
      const filter = assembly(
        turn,
        (b) => {
          for (const s of [-1, 1]) {
            b.rim(lightColors[m.beam], 0, 0, 0.087 * s, 0.557, 0.019);
            for (let i = 0; i <= m.beam; i++) {
              const x = (i - m.beam / 2) * 0.082;
              b.block(ink, x, -0.448, s * 0.084, 0.075, 0.173, 0.014);
              b.block(ivory, x, -0.448, s * 0.105, 0.033, 0.131, 0.014);
            }
          }
        },
        true,
      );
      filter.name = 'Farbfilter ' + (m.beam + 1);
    }
    const target = new T.Quaternion();
    let first = true;
    return (dt, time, reduced, focus) => {
      const carrying = run.held?.mirror === m;
      mount.position.copy(m.p);
      base.visible = marker.visible = !carrying;
      turn.scale.setScalar(carrying ? 0.27 : 1);
      if (carrying) {
        // Keep the grip low in camera space, even when looking straight down.
        const front = run.dir;
        const right = V(cos(run.yaw), 0, -sin(run.yaw));
        const up = right.cross(front);
        const grip = run.eye.addScaledVector(front, 0.68).addScaledVector(up, -0.235);
        if (run.sight(run.eye, grip)) mount.position.copy(grip);
      }
      glass.material.opacity = m.active ? 1 : 0.36;
      sheen.visible = m.active;
      turnHint.visible = focus === m && !m.fixed && !carrying;
      if (turnHint.visible) turnHint.rotation.y = Math.atan2(run.player.p.x - m.p.x, run.player.p.z - m.p.z);
      target.setFromUnitVectors(forward, m.normal);
      turn.quaternion.slerp(target, first || reduced ? 1 : 1 - exp(-dt * 32));
      first = false;
      marker.rotation.y = m.angle;
      rims.material.color.setHex(focus === m ? 0xffd677 : 0x94f2ff);
      guide.visible = focus === m && !!m.preview?.lengthSq() && !carrying;
      if (guide.visible) guide.quaternion.setFromUnitVectors(forward, m.preview);
    };
  }

  function blower(parent, run, m) {
    const nest = orientedAt(parent, m.p, m.dir, 'Miau-Lüfter');
    const nozzle = group(nest);
    const scale = clamp(m.radius / 0.54, 0.52, 1.46);
    nozzle.scale.setScalar(scale);
    assembly(nozzle, (b) => {
      b.dial(ink, 0, 0, 0.004, 0.581, 0.074);
      b.rim(steel, 0, 0, 0.043, 0.563, 0.043);
      b.rim(gun, 0, 0, 0.122, 0.46, 0.018);
      b.rim(steel, 0, 0, 0.12, 0.292, 0.009);
      for (let j = 0; j < 5; j++) b.block(gun, 0, 0, 0.129, 0.013, 0.962, 0.017, (j * PI) / 5);
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6;
        b.block(j % 3 ? ivory : gold, -0.517 * sin(a), 0.517 * cos(a), 0.081, 0.082, 0.046, 0.022, a);
      }
      b.dial(ink, 0, 0, 0.139, 0.14, 0.032);
      paw(b, 0, 0, 0.156, 0.258, ivory);
    });
    const fan = impeller(nozzle, 1, 0);
    fan.position.z = 0.057;
    const lamp = assembly(
      nozzle,
      (b) => {
        b.rim(0xffffff, 0, 0, 0.099, 0.602, 0.018);
        b.rim(0xffffff, 0, 0, 0.152, 0.142, 0.01);
      },
      true,
    );
    const paper = repeatMesh(nest, unit, lit(ivory, { side: T.DoubleSide }), 26, 'Papier im Luftstrom');
    for (let j = 0; j < 26; j++) paper.setColorAt(j, new T.Color(j % 4 ? ivory : gold));
    const arrow = assembly(
      nest,
      (b) => {
        for (const s of [-1, 1]) {
          // A pair of offset chevrons that can be read from either side.
          for (const z of [0, 0.155]) {
            b.shape(new T.BoxGeometry(0.21, 0.024, 0.033).rotateY(s * 0.62), 0xffffff, 0.079 * s, 0, z);
            b.block(0xffffff, 0, 0.079 * s, z, 0.024, 0.21, 0.033, 0, -s * 0.62);
          }
        }
      },
      true,
    );
    arrow.name = 'Windrichtung';
    const mx = new T.Matrix4(),
      size = V(),
      e = new T.Euler(),
      q = new T.Quaternion(),
      p = V();
    const ear = group(parent);
    ear.name = 'Lüfterohr';
    ear.position.copy(m.ear);
    // Shared microphones already have a number and a wave animation.
    const shared = m.earIndex != null && m.earIndex >= 0;
    if (!shared) {
      assembly(ear, (b) => {
        b.dial(ink, 0, 0, 0.035, 0.263, 0.053);
        b.rim(steel, 0, 0, 0.058, 0.253, 0.019);
        b.ball(ivory, 0, 0.028, 0.071, 0.053, 0.105, 0.018);
        b.line(ivory, -0.1, -0.037, 0, -0.119, 0.081, 0.017);
        b.line(ivory, 0.1, -0.037, 0, -0.119, 0.081, 0.017);
        b.block(ivory, 0, -0.142, 0.081, 0.021, 0.075, 0.012);
        b.block(ivory, 0, -0.183, 0.081, 0.119, 0.017, 0.012);
      });
    }
    const mark = assembly(
      ear,
      (b) => {
        const y = shared ? 0.37 : 0.182;
        const x = shared ? 0.246 : 0.146;
        for (const s of [-1, 1]) {
          b.line(0xffffff, s * x, y - 0.038, s * (x + 0.069), y + 0.108, 0.11, 0.024);
          b.line(0xffffff, s * (x + 0.069), y + 0.108, s * (x + 0.158), y - 0.054, 0.11, 0.024);
        }
        if (!shared) b.rim(0xffffff, 0, 0, 0.079, 0.225, 0.012);
      },
      true,
    );
    const earpulse = glow(ear, 0, 0, 0.126, 1.3, 1.3, mint, 0.24);
    let last = m.active,
      flash = 0,
      curl = 0;
    return (dt, time, reduced) => {
      const power = clamp(m.power);
      if (last !== m.active) flash = 1;
      last = m.active;
      flash = reduced ? 0 : max(0, flash - dt * 1.7);
      if (!shared) ear.rotation.y = Math.atan2(run.player.p.x - m.ear.x, run.player.p.z - m.ear.z);
      else if (abs(m.ear.x) > 5.65) ear.rotation.y = (-Math.sign(m.ear.x) * PI) / 2;
      const tint = m.active ? (m.pull ? gold : mint) : 0xff9c67;
      lamp.material.color.setHex(tint);
      mark.material.color.setHex(tint);
      earpulse.material.color.setHex(tint);
      earpulse.material.opacity = 0.17 + 0.48 * flash;
      nest.quaternion.setFromUnitVectors(forward, m.dir);
      const sign = m.pull ? -1 : 1;
      const length = min(m.length, run.ray(m.p, m.dir).dist);
      curl += sign * dt * (0.16 + power * 1.033);
      fan.rotation.z = reduced ? 0 : m.phase;
      arrow.material.color.setHex(tint);
      arrow.rotation.y = m.pull ? PI : 0;
      arrow.position.z = 0.244 + length * (0.11 + 0.19 * (curl - Math.floor(curl)));
      arrow.visible = length > 0.45;
      paper.visible = power > 0.025 && length > 0.16;
      if (!paper.visible) return;
      paper.count = reduced ? 8 : 26;
      for (let j = 0; j < paper.count; j++) {
        const u = (((j * 0.618 + curl * (1.2 + (j % 4) * 0.11)) % 1) + 1) % 1;
        const a = j * 2.399 + 1.2 * curl;
        const r = m.radius * (0.21 + (j % 6) * 0.111);
        const k = (0.65 + 0.35 * power) * sin(PI * u);
        size.set(0.057 * k, 0.007 * k, 0.103 * k);
        p.set(sin(a) * r, cos(a) * r, 0.126 + u * (length - 0.126));
        q.setFromEuler(e.set(0.71 * sin(a + time * 8), 0.35 * cos(a - time * 7), a));
        paper.setMatrixAt(j, mx.compose(p, q, size));
      }
      paper.instanceMatrix.needsUpdate = true;
    };
  }

  function timerSwitch(parent, run, m) {
    const face = group(parent, m.p.x, m.p.y, m.p.z);
    face.name = 'Zeitschalter';
    const height = clamp(m.p.y, 0.2, 0.67);
    assembly(face, (b) => {
      b.block(gun, 0, -height * 0.53, -0.073, 0.121, height, 0.105);
      b.shape(disk, ink, 0, -height + 0.016, -0.073, 0.214, 0.032, 0.214);
      b.dial(ink, 0, 0, -0.053, 0.363, 0.101);
      b.dial(steel, 0, 0, 0, 0.334, 0.021);
      b.dial(ink, 0, 0, 0.017, 0.291, 0.021);
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6;
        b.block(j % 3 ? gun : gold, 0.316 * sin(a), 0.316 * cos(a), 0.014, 0.015, 0.033, 0.014, -a);
      }
    });
    const arc = mesh(face, new T.RingGeometry(0.219, 0.262, 96, 1, PI / 2), lite(mint), 0, 0, 0.032);
    arc.name = 'Restzeit';
    const digits = label(128, 128, () => {});
    plane(face, digits, 0, 0, 0.044, 0.328, 0.328);
    const canvas = digits.map.image,
      c = canvas.getContext('2d');
    const route = m.target.clone().sub(m.p),
      len = route.length();
    const dots = repeatMesh(parent, sphere.clone(), lite(mint), min(64, Math.ceil(len * 4)), 'Schaltleitung');
    const mx = new T.Matrix4();
    const point = V();
    let lastNumber = -1,
      lastStage = 'idle',
      pulse = 0;
    return (dt, time, reduced, focus) => {
      face.rotation.y = Math.atan2(run.player.p.x - m.p.x, run.player.p.z - m.p.z);
      if (m.stage !== lastStage) pulse = 1;
      lastStage = m.stage;
      const on = m.stage === 'active',
        idle = m.stage === 'idle';
      const tint = on ? pass : idle ? (focus === m ? 0xffffff : mint) : gold;
      const number = Math.ceil(idle ? m.delay : max(0, m.left));
      if (number !== lastNumber) {
        lastNumber = number;
        c.clearRect(0, 0, 128, 128);
        c.fillStyle = '#fff';
        c.font = 'bold 96px Arial';
        c.textAlign = 'center';
        c.fillText(String(number), 64, 98, 120);
        digits.map.needsUpdate = true;
      }
      const remaining = idle ? 1 : clamp(m.left / max(0.001, on ? m.duration : m.delay));
      arc.geometry.setDrawRange(0, 6 * Math.ceil(96 * remaining));
      arc.material.color.setHex(tint);
      digits.color.setHex(tint);
      dots.material.color.setHex(tint);
      // Show the connection while inspecting, then pulse in the direction of control.
      pulse = reduced ? 0 : max(0, pulse - dt * 0.95);
      dots.visible = focus === m || !idle || pulse > 0;
      if (!dots.visible) return;
      for (let i = 0; i < dots.count; i++) {
        const f = (i + 1) / (dots.count + 1);
        const r = 0.012 + 0.03 * max(0, 1 - 6 * abs(f - 1 + pulse)) * min(1, pulse * 9);
        point.lerpVectors(m.p, m.target, f);
        dots.setMatrixAt(i, mx.makeScale(r, r, r).setPosition(point));
      }
      dots.instanceMatrix.needsUpdate = true;
    };
  }

  function seal(parent, mark, professor) {
    const g = orientedAt(parent, mark.pos, mark.n, professor ? 'Prüfsiegel' : 'Geheimsiegel');
    const size = professor ? 0.48 : 0.269;
    g.scale.setScalar(size);
    assembly(g, (b) => {
      b.dial(ink, 0, 0, 0, 1, 0.064);
      b.rim(steel, 0, 0, 0.037, 0.964, 0.038);
      b.dial(gun, 0, 0, 0.031, 0.741, 0.021);
      b.dial(ink, 0, 0, 0.048, 0.663, 0.023);
      for (let j = 0; j < 4; j++) {
        const a = (j * PI) / 2 + PI / 4;
        b.dial(ivory, sin(a) * 0.806, cos(a) * 0.806, 0.034, 0.037, 0.024);
      }
    });
    const ring = assembly(
      g,
      (b) => {
        b.rim(0xffffff, 0, 0, 0.062, 0.876, 0.043);
        if (professor) {
          for (let j = 0; j < 4; j++) {
            const a = (j * PI) / 2;
            b.block(0xffffff, 0.555 * sin(a), 0.555 * cos(a), 0.082, 0.074, 0.406, 0.033, -a);
          }
          b.rim(0xffffff, 0, 0, 0.077, 0.433, 0.031);
          b.block(0xffffff, 0, 0, 0.078, 0.26, 0.26, 0.03, PI / 4);
        } else paw(b, 0, 0, 0.081, 1.244, 0xffffff);
      },
      true,
    );
    const aura = glow(g, 0, 0, 0.09, 4.15, 4.15, 0xffc66a, 0.23);
    const done = assembly(
      g,
      (b) => {
        b.dial(ink, 0.659, -0.582, 0.087, 0.315, 0.048);
        b.line(pass, 0.491, -0.603, 0.615, -0.722, 0.126, 0.06);
        b.line(pass, 0.596, -0.724, 0.841, -0.448, 0.126, 0.06);
      },
      true,
    );
    return (dt, time) => {
      const colour = mark.found ? pass : mark.active ? 0xffffff : professor ? 0xcc8eff : gold;
      ring.material.color.setHex(colour);
      done.visible = !!mark.found;
      aura.material.color.setHex(colour);
      aura.material.opacity = (mark.active ? 0.56 : mark.found ? 0.17 : 0.31) + 0.062 * sin(time * 3.4);
    };
  }
  function treasure(parent, run) {
    const id = run.level.secret;
    const [x, y, z] = run.level.exit;
    // Mount the exhibit beside the inside doorpost, clear of the exit trigger.
    const across = abs(x) > 4.1 && abs(z) < 5.7;
    const stand = group(
      parent,
      x - (across ? 0 : 1.585 * Math.sign(x)),
      y,
      z - (across ? 1.585 * Math.sign(z) : 0),
    );
    stand.name = 'Fundstück ' + id;
    assembly(stand, (b) => {
      b.shape(disk, ink, 0, 0.048, 0, 0.367, 0.096, 0.367);
      b.shape(disk, gun, 0, 0.308, 0, 0.214, 0.476, 0.214);
      b.shape(disk, steel, 0, 0.573, 0, 0.318, 0.094, 0.318);
      b.shape(disk, ink, 0, 0.61, 0, 0.29, 0.056, 0.29);
      b.shape(disk, gold, 0, 0.627, 0, 0.298, 0.015, 0.298);
    });
    const beam = glow(stand, 0, 0.646, 0, 1.32, 1.32, gold, 0.65, true);
    const exhibit = group(stand, 0, 1.025, 0);
    exhibit.name = run.level.artifact;
    const leaf = 0xfff4dd;
    assembly(exhibit, (b) => {
      if (id === 1 || id === 12) {
        b.block(id === 1 ? 0xbf7751 : gold, 0, 0, 0, 0.354, 0.48, 0.041, -0.08);
        b.block(leaf, 0, 0, 0.026, 0.324, 0.428, 0.014);
        b.block(steel, 0, 0.209, 0.039, 0.128, 0.045, 0.021);
        for (let j = 0; j < 6; j++)
          b.block(j ? steel : ink, -0.017, 0.148 - j * 0.033, 0.037, j % 3 ? 0.239 : 0.156, 0.012, 0.004);
        if (id === 1) paw(b, 0.061, -0.121, 0.041, 0.19, 0xb44d3a);
        else
          for (let j = 0; j < 17; j++)
            b.block(ink, -0.115 + j * 0.014, -0.131, 0.041, j % 3 ? 0.005 : 0.011, 0.074, 0.005);
      } else if (id === 2 || id === 6) {
        for (const s of id === 2 ? [-1, 1] : [0]) {
          const x = s * 0.151;
          b.shape(disk, id === 6 ? 0x80cfff : 0xe77943, x, 0, 0, 0.133, 0.31, 0.133);
          for (const q of [-1, 1]) b.shape(disk, steel, x, q * 0.143, 0, 0.139, 0.037, 0.139);
          paw(b, x, 0, 0.131, 0.193, ivory);
          if (id === 6)
            for (let j = 0; j < 6; j++)
              b.block(0xbaf1ff, 0.201 * sin(j), 0.204 * cos(j), 0.032, 0.057, 0.057, 0.042, j * 0.82);
        }
      } else if (id === 3) {
        b.block(0xce6174, 0.04, 0.019, 0, 0.176, 0.381, 0.093);
        b.ball(0xce6174, -0.033, -0.142, 0, 0.172, 0.087, 0.066, 0.12);
        b.ball(leaf, -0.164, -0.16, 0, 0.063, 0.078, 0.062);
        for (let j = 0; j < 2; j++) b.block(leaf, 0.04, 0.126 + j * 0.069, 0, 0.184, 0.036, 0.102);
      } else if (id === 4) {
        b.block(0x198f74, 0, 0, 0, 0.451, 0.335, 0.04);
        b.block(ink, 0, 0, 0.032, 0.155, 0.155, 0.046);
        for (const s of [-1, 1]) {
          for (let j = 0; j < 6; j++) {
            b.block(gold, s * 0.127, 0.061 - j * 0.024, 0.031, 0.116, 0.009, 0.012);
            b.block(steel, 0.061 - j * 0.024, s * 0.111, 0.031, 0.009, 0.056, 0.012);
          }
          b.dial(gold, s * 0.185, 0.126, 0.029, 0.016, 0.015);
        }
      } else if (id === 5) {
        b.shape(disk, ivory, -0.054, 0, 0, 0.153, 0.301, 0.153);
        b.shape(disk, 0x562f1e, -0.054, 0.151, 0, 0.139, 0.006, 0.139);
        b.rim(ivory, 0.116, 0.021, 0, 0.09, 0.021);
        for (let j = -4; j <= 4; j++)
          b.block(0x303552, -0.056 + j * 0.024, 0, 0.153, 0.013, 0.071 + 0.055 * sin(j * 4), 0.017);
      } else if (id === 7) {
        b.block(0xce8448, 0, 0, 0, 0.402, 0.326, 0.38);
        b.block(0xffc37d, 0, 0, 0, 0.085, 0.336, 0.389);
        b.block(leaf, 0.059, 0.052, 0.201, 0.225, 0.117, 0.009, -0.1);
        paw(b, 0.063, 0.054, 0.211, 0.122, ink);
      } else if (id === 8) {
        b.block(leaf, 0, 0, 0, 0.472, 0.289, 0.027);
        for (const s of [-1, 1]) b.line(0xc09674, 0, -0.063, s * 0.234, 0.136, 0.021, 0.011);
        b.dial(0xcd5351, 0, -0.046, 0.032, 0.06, 0.021);
        paw(b, 0, -0.046, 0.048, 0.103, leaf);
      } else if (id === 9) {
        b.shape(new T.OctahedronGeometry(), 0x99edff, 0, 0, 0, 0.163, 0.289, 0.095, 0.4);
        b.shape(new T.OctahedronGeometry(), 0xe1f6ff, 0.167, -0.067, 0, 0.061, 0.121, 0.055, -0.61);
      } else {
        b.block(id === 10 ? leaf : gun, 0, 0, 0, 0.463, 0.372, id === 10 ? 0.018 : 0.151);
        const front = id === 10 ? 0.013 : 0.088;
        b.block(ink, 0, 0.021, front, 0.416, 0.273, 0.014);
        b.ball(id === 10 ? 0x667579 : mint, 0, 0.006, front + 0.013, 0.119, 0.09, 0.009);
        for (const s of [-1, 1]) {
          b.shape(
            new T.ConeGeometry(0.041, 0.081, 3),
            id === 10 ? 0x667579 : mint,
            s * 0.076,
            0.093,
            front + 0.013,
          );
          b.ball(id === 10 ? gold : ink, s * 0.048, 0.014, front + 0.024, 0.015, 0.017, 0.004);
        }
        if (id === 11) b.dial(0xf45546, 0.17, -0.147, 0.085, 0.017, 0.024);
      }
    });
    const note = label(512, 100, (c) => {
      c.fillStyle = '#172837';
      c.fillRect(0, 0, 512, 100);
      c.fillStyle = '#ffdea3';
      c.textAlign = 'center';
      c.font = 'bold 38px Arial';
      c.fillText(run.level.artifact, 256, 64, 482);
    });
    plane(stand, note, 0, 0.465, 0.312, 0.934, 0.182);
    return (dt, time, reduced) => {
      stand.rotation.y = Math.atan2(run.player.p.x - stand.position.x, run.player.p.z - stand.position.z);
      exhibit.position.y = 1.025 + 0.036 * sin(time * 2.27);
      exhibit.rotation.y = 0.282 * sin(time * 1.71);
      beam.material.opacity = run.open ? 0.83 : 0.36;
    };
  }

  root.PurrMachines = function (parent, run, act) {
    const section = group(parent);
    section.name = 'Maschinen';
    section.userData.machineRoom = true;
    section.userData.goldFinish = !!(run.level.workshop && run.gear?.gold);
    const movers = [station(section, run, act)];
    if (run.level.demonstrationHeight) movers.push(sampleTin(section, run));
    if (run.seal) movers.push(seal(section, run.seal, false));
    if (run.stamp) movers.push(seal(section, run.stamp, true));
    if (run.level.secret) movers.push(treasure(section, run));
    for (const [i, jet] of (run.level.jets || []).entries()) movers.push(turbine(section, run, jet, i));
    for (const [i, beam] of (run.level.beams || []).entries())
      movers.push(opticalCircuit(section, run, beam, i));
    const types = {
      belt,
      platform: carriage,
      blind: carriage,
      mirror: reflector,
      fan: blower,
      timer: timerSwitch,
    };
    for (const machine of run.machines || []) {
      const build = types[machine.kind];
      if (build) movers.push(build(section, run, machine));
    }
    let time = 0;
    function tick(dt, reduced) {
      const step = reduced ? 0 : clamp(dt, 0, 0.1);
      time += step;
      const focus = run.nearMachine?.();
      for (const move of movers) move(step, time, !!reduced, focus);
    }
    tick(0, false);
    return tick;
  };
})(window);
