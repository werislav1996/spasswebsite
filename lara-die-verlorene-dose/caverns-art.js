import { T, group, box, orb, part, cyl, ring, glow, paint, batch, bronze, gold, ink, pi } from './art.js';

import { elevation } from './terrain.js';

const tau = 2 * pi;
const wave = Math.sin;
const tide = 0x79ede8;
const steel = 0x415962;
const wood = 0x844f32;

function randomSequence(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// All stone faces share a single draw call. The shelf profile uses the collision
// object itself, with chipped lips and split bands instead of repeating square masonry.
function limestone(parent, level, random) {
  const map = paint('cave-slate', 512, 512, (ctx, w, h) => {
    const rng = randomSequence(161);
    ctx.fillStyle = '#ebe7de';
    ctx.fillRect(0, 0, w, h);
    for (let j = 0; j < 110; j++) {
      const y = h * rng(),
        angle = rng() * tau;
      ctx.lineWidth = 1 + rng() ** 4 * 13;
      ctx.strokeStyle = 'rgba(34,47,58,' + (0.022 + rng() * 0.11) + ')';
      for (const off of [-h, 0, h]) {
        ctx.beginPath();
        for (let i = 0; i <= w; i += 4)
          ctx.lineTo(i, y + off + 6 * wave((i * tau) / w + angle) + 1.8 * wave((i * tau * 5) / w));
        ctx.stroke();
      }
    }
    for (let i = 0; i < 35000; i++) {
      ctx.fillStyle = rng() < 0.5 ? '#1f25332a' : '#ffffff45';
      ctx.fillRect(rng() * w, rng() * h, 0.7 + rng() * 6, 0.4 + rng() * 2);
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  const vertices = [],
    colors = [],
    uv = [];
  function triangle(a, b, c, tint, gain, plane = 0) {
    const col = new T.Color(tint).multiplyScalar(gain);
    for (const [x, y, z] of [a, b, c]) {
      vertices.push(x, y, z);
      colors.push(col.r, col.g, col.b);
      uv.push(
        plane ? (x - z) * 0.175 : (x - z * 0.4) * 0.19,
        plane ? y * 0.3 + 0.023 * x : (x * 0.36 + z) * 0.19
      );
    }
  }
  function join(a, b, col, gain) {
    for (let j = 0; j < a.length; j++) {
      const k = (j + 1) % a.length,
        light = gain * (0.86 + 0.32 * random());
      triangle(a[j], b[j], b[k], col, light, 1);
      triangle(a[j], b[k], a[k], col, light * (0.94 + random() * 0.12), 1);
    }
  }
  const edge = [
    [-1, -0.75],
    [-0.8, -1],
    [0.1, -1],
    [0.85, -1],
    [1, -0.8],
    [1, 0.1],
    [1, 0.75],
    [0.8, 1],
    [-0.1, 1],
    [-0.83, 1],
    [-1, 0.82],
    [-1, 0.1],
  ];
  const chip = (v, size) => (v * size) / 2 + Math.sign(v) * (1 - Math.abs(v)) * Math.max(0, size / 2 - 1.65);
  for (const b of level.walls) {
    if (!b.shape || b.shape === 'cage' || b.shape === 'machine') continue;
    const crag = b.shape === 'crag',
      salt = b.shape === 'salt';
    const outer = crag && (b.w >= 40 || b.d >= 40);
    const bands = Math.max(2, Math.ceil((b.top - b.base) / (crag ? 1.44 : 1.8)));
    const pad = crag ? 0.3 : Math.min(0.15, b.d * 0.08, b.w * 0.08);
    const lip = (
      salt
        ? [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ]
        : edge
    ).map(([u, v]) => {
      const x = b.x + chip(u, b.w),
        z = -b.z + chip(v, b.d);
      if (crag && !outer) {
        // No two buttresses finish at the same angle. Leave room for the
        // camera at eye height, eroding only the inaccessible crown.
        const cut = random() * Math.min(0.42, b.d * 0.16, b.w * 0.16);
        return [x - u * cut, b.top - 0.19 * random() + (x - b.x) * 0.046, z - v * cut];
      }
      return [x, elevation(b, x, -z), z];
    });
    const pivot = [b.x, elevation(b, b.x, b.z), -b.z];
    const col = salt ? 0x858e85 : crag ? 0x474d5a : 0x758287;
    // Shallow bevels preserve hand contact and the silhouette at the water line.
    for (let i = 0; i < lip.length; i++)
      triangle(pivot, lip[(i + 1) % lip.length], lip[i], col, 0.93 + 0.15 * random());
    let previous = lip;
    for (let i = 0; i < bands; i++) {
      const end = i === bands - 1;
      const next = lip.map(([x, y, z], j) => {
        const [u, v] = edge[j];
        const p = end ? -0.01 : pad * (0.2 + random() * 1.4);
        const t = end ? 1 : (i + 0.23 + 0.53 * random()) / bands;
        return [x + u * p, y + (b.base - y) * t, z + v * p];
      });
      join(
        previous,
        next,
        outer ? 0x283747 : crag ? 0x404e59 : 0x4a5f69,
        (0.78 + 0.35 * random()) * (i ? 1 : 1.32)
      );
      previous = next;
    }
    if (b.base > -7)
      for (let i = 0; i < lip.length; i++)
        triangle([b.x, b.base, -b.z], previous[i], previous[(i + 1) % lip.length], 0x263441, 1);
  }

  // Long sediment lines bend around the caldera. Alternating recessed and
  // projecting courses form an irregular limestone vault above the approach.
  const periphery = [];
  for (const [x, z, dx, dz, n] of [
    [-28, -39, 56, 0, 36],
    [28, -39, 0, 38, 23],
    [28, -1, -56, 0, 36],
    [-28, -1, 0, -38, 23],
  ]) {
    for (let j = 0; j < n; j++) periphery.push([x + (j * dx) / n, z + (j * dz) / n]);
  }
  let last;
  for (let layer = 0; layer < 33; layer++) {
    const profile = periphery.map(([x, z], j) => {
      const y = -7 + layer * 1.02 + 1.3 * wave(x * 0.16 + z * 0.05) + layer * x * 0.002;
      const inset =
        0.11 +
        random() * 0.25 +
        0.13 * wave(j * 1.17 + layer) +
        Math.max(0, y - 11) ** 1.6 * (0.085 + 0.035 * wave(j * 0.84)) +
        (layer % 3 === 1 ? 0.32 : 0);
      return [x - (x * inset) / 28, y + random() * 0.32, z - ((z + 20) * inset) / 19];
    });
    if (last) join(last, profile, layer % 6 === 2 ? 0x506875 : 0x344557, 0.58 + random() * 0.47);
    last = profile;
  }
  const mouth = last.map(([x, y, z], j) => [
    -12 + (x + 12) * 0.17,
    y + 4 + random() * 3,
    -30 + (z + 30) * 0.22,
  ]);
  join(last, mouth, 0x1f3144, 0.81);
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geom.computeVertexNormals();
  const mat = new T.MeshLambertMaterial({ vertexColors: true, map, side: T.DoubleSide });
  const mesh = new T.Mesh(geom, mat);
  mesh.receiveShadow = true;
  parent.add(mesh);
}

function rod(p, c, a, b, diameter = 0.06, mode = '') {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const m = cyl(p, c, a[0] + v.x / 2, a[1] + v.y / 2, a[2] + v.z / 2, diameter, v.length(), diameter, mode);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  return m;
}

// Hexagonal prisms share one faceted mesh. The interior faces graduate from
// iron-blue at the root to the cold, pale highlights of the fracture tips.
function crystalRock(root, terrain, rng) {
  const points = [],
    colors = [];
  function wedge(a, b, c, base, brightness) {
    for (const [x, y, z, tint] of [a, b, c]) {
      const rgb = new T.Color(base).lerp(new T.Color(0xd7fffb), tint).multiplyScalar(brightness);
      points.push(x, y, z);
      colors.push(rgb.r, rgb.g, rgb.b);
    }
  }
  const cluster = (x, y, z, height, count, tilt = 0, amethyst = false) => {
    const base = amethyst ? 0x5c78be : 0x178ca6;
    for (let i = 0; i < count; i++) {
      const theta = i * 2.405;
      const h = height * (i ? 0.11 + rng() * 0.62 : 1);
      const w = (0.09 + rng() * 0.09) * h;
      const origin = new T.Vector3(
        x + (i ? Math.cos(theta) * 0.2 * height * rng() : 0),
        y - h * 0.09,
        -z + (i ? wave(theta) * 0.18 * height * rng() : 0)
      );
      const frame = new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        new T.Vector3(tilt + (i ? Math.cos(theta) * 0.76 : 0), 1, i ? wave(theta) * 0.79 : 0.11).normalize()
      );
      const vert = (j, v, r, f) => {
        const a = (j * pi) / 3 + theta;
        const u = new T.Vector3(w * r * Math.cos(a), h * v, w * r * wave(a))
          .applyQuaternion(frame)
          .add(origin);
        return [u.x, u.y, u.z, f];
      };
      for (let j = 0; j < 6; j++) {
        const light = 0.65 + 0.63 * rng();
        const a = vert(j, 0, 1, 0),
          b = vert(j + 1, 0, 1, 0);
        const c = vert(j, 0.83, 0.92, 0.13),
          d = vert(j + 1, 0.83, 0.92, 0.13);
        const tip = vert(0, 1, 0, 1);
        wedge(a, c, d, base, light);
        wedge(a, d, b, base, light);
        wedge(c, tip, d, base, 0.8 + 0.58 * rng());
      }
    }
    if (height > 2.7)
      glow(
        root,
        x + tilt * height * 0.6,
        y + height * 0.55,
        -z,
        height * 1.8,
        amethyst ? 0x808eff : 0x61ffff,
        0.38
      );
    for (let j = 0; j < 7; j++) {
      const a = (j * tau) / 7;
      part(
        terrain,
        'rock',
        0x425162,
        x + Math.cos(a) * height * 0.18,
        y,
        -z + wave(a) * height * 0.15,
        height * 0.23,
        height * 0.13,
        height * 0.22
      ).rotation.y = a;
    }
  };
  for (const row of [
    [-13.6, 5.1, 25.3, 7.5, 19, 0.49],
    [-7, 5, 34, 4.2, 11, 0.36],
    [-14.2, 4, 36.3, 1.7, 12, 0.2, true],
    [-24.1, 7.8, 15.3, 2.1, 9, 0.14, true],
    [-21.5, 6.3, 23, 1.8, 7, -0.14],
    [-25.6, 5.2, 27.9, 2.2, 8, 0.25],
    [-8, 1.2, 22.5, 3.6, 12, -0.54],
    [6, 2, 25.5, 5.1, 18, 0.25, true],
    [9, 2, 13.6, 3.3, 9, 0.42],
    [19, 2.6, 27.4, 2.8, 8, -0.25],
    [25, 0.8, 18.2, 1.8, 8, 0.15],
    [-11, 1.2, 11.1, 3.2, 8, -0.2, true],
    [-11, -0.6, 17, 1.9, 9, 0.28],
    [-1.6, -6.5, 21.6, 1.4, 8, 0.14],
    [0, 1.2, 11.9, 3.1, 11, 0.48],
    [-25.6, 12, 4, 2.9, 9, 0.45],
    [2.1, 3.5, 35.4, 1.7, 9, -0.25, true],
    [6.5, -0.1, 6.3, 3.7, 9, 0.4, true],
  ])
    cluster(...row);
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geom.computeVertexNormals();
  const mesh = new T.Mesh(
    geom,
    new T.MeshPhongMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      specular: 0xa6e3fd,
      shininess: 24,
      emissive: 0x082528,
    })
  );
  root.add(mesh);
}

// A single moving water sheet intersects the actual lake bed as it drains.
// The bright streak follows the eye, the thin shaft and the narrow waterfall.
function saltLake(root, pool, rng) {
  const uniforms = { now: { value: 0 } };
  const geom = new T.PlaneGeometry(pool.w, pool.d, 96, 68);
  geom.rotateX(-pi / 2);
  const lake = new T.Mesh(
    geom,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms,
      vertexShader: `
      varying vec3 world;
      uniform float now;
      void main() {
        vec3 p = position;
        p.y += .035*sin(1.7*p.x+now*1.9) + .024*sin(p.z*3.9+now*2.7+p.x*.75);
        world = (modelMatrix * vec4(p,1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
      }`,
      fragmentShader: `
      varying vec3 world;
      uniform float now;
      void main(){
        vec3 V=normalize(cameraPosition-world);
        vec2 uv=world.xz;
        vec2 flow=vec2(sin(uv.y*1.39+now*.47),cos(uv.x*1.7+.82*now))*.54;
        uv+=flow+vec2(.15*sin(uv.x*4.1),.12*cos(uv.y*4.13+now))*.68;
        float ripple=sin(uv.x*5.3+uv.y*4.8+now*2.7)*.6+sin(uv.y*11.7+uv.x*2.2-now*2.)*.4;
        float distortion=sin(uv.y*7.+uv.x*3.7+now*.95);
        vec3 N=normalize(vec3(.045*ripple,1.,.07*distortion));
        float f=pow(1.-abs(dot(V,N)),3.);
        vec3 R=reflect(-V,N);
        vec3 direct=normalize(vec3(-13.,8.,-28.)-world);
        float beam=pow(max(0.,dot(R,direct)),68.);
        float little=pow(max(0.,dot(R,normalize(vec3(12.,7.,-27.)-world))),112.);
        float band=.12+.21*pow(.5+.5*sin(uv.y*.38+uv.x*.54+distortion*.3),3.);
        vec3 color=mix(vec3(.003,.022,.046),vec3(.015,.22,.26),band);
        color+=vec3(.08,.19,.26)*f + vec3(.16,.82,.88)*beam + vec3(.34,.52,.61)*little;
        color+=vec3(.018,.043,.05)*max(0.,ripple+distortion-.6);
        if(!gl_FrontFacing)color*=.62;
        gl_FragColor = vec4(color,.72+.26*f);
        #include <colorspace_fragment>
      }`,
    })
  );
  root.add(lake);
  lake.position.set(pool.x, pool.y, -pool.z);
  lake.renderOrder = 1;
  const source = group(root, 12, 0, -26.4);
  const veil = group(source);
  const mica = new T.MeshBasicMaterial({
    color: 0xa4f4ff,
    transparent: true,
    opacity: 0.29,
    depthWrite: false,
  });
  for (let j = 0; j < 17; j++) {
    const x = (rng() - 0.5) * 1.2;
    const ribbon = box(veil, mica, x, 0.5, (rng() - 0.5) * 0.62, 0.04 + rng() * 0.12, 1, 0.065);
    ribbon.rotation.y = rng() * pi;
  }
  batch(veil);
  const drift = [];
  for (let j = 0; j < 95; j++) drift.push(rng() - 0.5, rng(), rng() - 0.5);
  const particles = new T.BufferGeometry();
  particles.setAttribute('position', new T.Float32BufferAttribute(drift, 3));
  const drops = new T.Points(
    particles,
    new T.PointsMaterial({ color: 0xddffff, size: 0.078, transparent: true, opacity: 0.65 })
  );
  source.add(drops);
  const spray = glow(source, 0, 0.28, 0, 4.25, 0xc3eeff, 0.7);
  const ripples = [];
  for (let i = 0; i < 4; i++) {
    const m = new T.Mesh(
      new T.RingGeometry(0.94, 1, 48),
      new T.MeshBasicMaterial({
        transparent: true,
        opacity: 0.25,
        color: 0xd0ffff,
        depthWrite: false,
        side: T.DoubleSide,
      })
    );
    m.rotation.x = -pi / 2;
    m.position.y = 0.08;
    m.renderOrder = 2;
    source.add(m);
    ripples.push(m);
  }
  return (t) => {
    uniforms.now.value = t;
    lake.position.y = source.position.y = pool.y;
    veil.scale.y = 25 - pool.y;
    spray.material.opacity = 0.59 + 0.1 * wave(t * 5.1);
    const a = particles.attributes.position;
    for (let j = 0; j < a.count; j++) {
      const u = (t * 0.43 + j * 0.618) % 1;
      a.setXYZ(
        j,
        drift[j * 3] * (1.4 + u * 0.9),
        (25 - pool.y) * (1 - u * u),
        drift[j * 3 + 2] * (1.4 + u * 0.5)
      );
    }
    a.needsUpdate = true;
    ripples.forEach((m, j) => {
      const u = (t * 0.45 + j * 0.25) % 1;
      m.scale.setScalar(0.4 + u * 2.25);
      m.material.opacity = (1 - u) * 0.47;
    });
  };
}

function shaft(parent, a, b, color, width) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const geometry = new T.CylinderGeometry(0.25 * width, width, v.length(), 12, 1, true);
  const mat = new T.MeshBasicMaterial({
    color,
    transparent: true,
    blending: T.AdditiveBlending,
    opacity: 0.044,
    depthWrite: false,
  });
  const m = new T.Mesh(geometry, mat);
  m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), v.normalize());
  parent.add(m);
}

function survey(root, rocks) {
  const hub = group(root, -10, 5.23, -30);
  const pivot = group(hub);
  cyl(rocks, steel, -10, 4.36, -30, 0.94, 0.72, 0.94);
  cyl(rocks, bronze, -10, 4.74, -30, 1.25, 0.16, 1.25);
  ring(rocks, gold, -10, 4.86, -30, 1.43, true);
  for (let j = 0; j < 8; j++) {
    const a = (j * pi) / 4;
    box(
      rocks,
      j === 3 ? tide : bronze,
      -10 + 0.8 * wave(a),
      4.09,
      -30 - 0.8 * Math.cos(a),
      0.11,
      0.18,
      0.41,
      j === 3 ? 'glow' : ''
    ).rotation.y = -a;
  }
  part(pivot, 'gem', tide, 0, 0.1, 0, 0.81, 1.32, 0.81, 'glow');
  ring(pivot, gold, 0, 0.1, 0, 1.84);
  box(pivot, 0xf3ffe8, 0, 0.1, -2.48, 0.042, 0.056, 4.96, 'glow');
  glow(hub, 0, 0.1, 0, 2.3, tide);
  const end = [-10 + 3.51, 5.33, -30 + 3.51];
  rod(rocks, steel, [end[0], -0.5, end[2]], end, 0.17);
  ring(rocks, gold, ...end, 1.21).rotation.y = -pi * 0.25;
  part(rocks, 'gem', 0xb3edf2, ...end, 0.46, 0.7, 0.46);
  const ray = rod(root, 0xffe9ac, end, [21, 2.54, -20], 0.039, 'glow');
  const lens = glow(root, 21, 2.52, -20, 2.8, 0xffd579, 0.6);
  // Winch, cable spool, gauge marks, red survey case and drilling rig.
  const roller = group(root, 21, 2.52, -21.1);
  for (const d of [-1, 1]) {
    box(rocks, wood, 21 + d * 1.12, 1.94, -21.1, 0.21, 2.1, 0.25);
    rod(rocks, wood, [21 + d * 1.12, 2.6, -21.1], [21 + d * 1.12, 1, -22.1], 0.17);
    cyl(roller, bronze, d * 0.87, 0, 0, 1.43, 0.13, 1.43).rotation.z = pi / 2;
    box(rocks, wood, 3 + d * 0.76, -3.63, -9, 0.13, 0.8, 1.03);
  }
  cyl(roller, steel, 0, 0, 0, 0.97, 1.72, 0.97).rotation.z = pi / 2;
  for (let j = -6; j <= 6; j++) ring(roller, 0xa48356, j * 0.13, 0, 0, 1.06).rotation.y = pi / 2;
  batch(roller);
  for (const [x, z] of [
    [16, 17],
    [3.9, 10],
    [-15, 20],
  ]) {
    cyl(rocks, wood, x, -1.58, -z, 0.13, 5.7, 0.13);
    for (let j = 0; j < 11; j++)
      cyl(rocks, j % 2 ? 0xfee5a5 : 0xc05939, x, 0.84 - 0.48 * j, -z, 0.16, 0.25, 0.16);
  }
  box(rocks, 0x9c4029, 3, -3.72, -9, 1.52, 0.55, 1.02);
  const lid = group(root, 3, -3.4, -9.48);
  box(lid, 0xca5632, 0, 0, 0.51, 1.59, 0.13, 1.07);
  for (let j = 0; j < 4; j++) box(lid, gold, 0, 0.078, 0.51, 0.058, 0.03, 0.68).rotation.y = j * pi * 0.25;
  const drill = group(root, -20.1, -3.7, -18.2);
  cyl(drill, steel, 0, 3.54, 0, 0.47, 6.12, 0.47, 'metal');
  for (let j = 0; j < 11; j++)
    box(drill, j % 2 ? bronze : gold, 0, 0.33 + j * 0.21, 0, 1.03, 0.12, 0.54, 'metal').rotation.y = j * 0.64;
  part(drill, 'cone', steel, 0, 0.15, 0, 1, 0.77, 1).rotation.x = pi;
  batch(drill);
  for (const j of [-1, 1]) {
    rod(rocks, wood, [-20.1, -4, -18.2 + j * 1.2], [-20.1, 4.35, -18.2 + j * 0.47], 0.24);
    box(rocks, bronze, -20.1, -0.9, -18.2 + j * 0.23, 1.5, 0.2, 0.21);
  }
  box(rocks, steel, -20.1, 0.1, -18.2, 1.5, 0.67, 1.9);
  return (s, dt) => {
    const [prism, winch, bore] = s.locks;
    pivot.rotation.y += ((-prism.dial * pi) / 4 - pivot.rotation.y) * Math.min(1, dt * 10);
    ray.visible = lens.visible = prism.done;
    roller.rotation.x = winch.water * tau * 4;
    lid.rotation.x = -winch.water * 1.37;
    drill.rotation.y = bore.dial * pi * 0.5;
    drill.position.y += (-3.7 + bore.dial * 0.98 - drill.position.y) * Math.min(1, dt * 5);
  };
}

function carriage(root, fixed, l) {
  const platform = group(root, -21, -4, -8);
  for (let j = -5; j <= 5; j++)
    box(platform, j % 2 ? 0x926743 : 0x7c5031, 0.447 * j, -0.14, 0, 0.438, 0.28, 5);
  for (const d of [-1, 1]) {
    box(platform, steel, 0, -0.35, d * 1.88, 5.15, 0.24, 0.35);
    box(platform, bronze, d * 2.39, 0.99, 0, 0.13, 0.13, 4.94);
    box(platform, gold, 0, 0.018, d * 2.43, 4.98, 0.036, 0.11);
    box(fixed, steel, -21 + d * 2.62, 6, -8, 0.16, 21, 0.18);
    for (const j of [-1, 1]) {
      box(platform, bronze, d * 2.38, 0.5, j * 2.38, 0.16, 1.12, 0.16);
      rod(fixed, bronze, [-21 + d * 2.38, -4, -8 + j * 2.38], [-21 + d * 2.38, 21, -8 + j * 2.38], 0.062);
    }
  }
  // Separate batching keeps the movable safety rails out of the static deck.
  batch(platform);
  const bars = group(platform);
  for (const j of [-1, 1]) box(bars, bronze, 0, 0.87, j * 2.4, 4.83, 0.11, 0.12);
  ring(platform, gold, 0, 0.033, 0, 1.74, true);
  for (const [x, z, y] of [
    [-19.6, 11.7, -4],
    [-19.3, 4.6, 12],
  ]) {
    rod(fixed, wood, [x, y + 1.32, -z], [x, 20, -z], 0.061);
    ring(fixed, gold, x, y + 1.05, -z, 0.72);
    box(fixed, 0xc04026, x, y + 1.38, -z, 0.24, 0.33, 0.2);
  }
  const light = glow(platform, 0, 0.11, 0, 2.45, 0xffd279, 0);
  return (s) => {
    platform.position.y = l.cage.top + 0.026;
    bars.visible = s.hoist.moving;
    light.material.opacity = s.locks[2].done && !bars.visible ? 0.35 + 0.12 * wave(s.time * 2.8) : 0;
  };
}

export function cavernsArt(root, l) {
  const rng = randomSequence(20261218),
    terrain = group(root),
    scene = root.parent;
  scene.fog.color.setHex(0x20394e);
  scene.fog.density = 0.026;
  for (const lamp of scene.children) {
    if (lamp.isHemisphereLight) {
      lamp.color.setHex(0xc4eeff);
      lamp.groundColor.setHex(0x617794);
      lamp.intensity = 1.72;
    }
    if (lamp.isDirectionalLight) {
      lamp.color.setHex(0xb3ddff);
      lamp.intensity = 1.48;
    }
  }
  limestone(root, l, rng);
  crystalRock(root, terrain, rng);
  const lake = saltLake(root, l.pools[0], rng);
  const surveyUpdate = survey(root, terrain);
  const liftUpdate = carriage(root, terrain, l);

  for (const [x, y, z, color, power, radius] of [
    [-11, 8, 29, 0x70fffb, 61, 15],
    [-17, 10, 17, 0xc8f2ed, 17, 8],
    [21, 3.4, 22, 0xffa34f, 38, 10],
    [-20, 0, 15, 0xffa55f, 38, 12],
    [-23, 15, 4, 0xffdf9d, 26, 12],
    [-2, -3, 19, 0x4893be, 25, 11],
  ]) {
    const lamp = new T.PointLight(color, power, radius, 1.8);
    lamp.position.set(x, y, -z);
    root.add(lamp);
  }

  // Inclined shafts and detached speleothems make the source of the highlights visible.
  for (let j = 0; j < 5; j++) {
    const u = (rng() - 0.5) * 4;
    shaft(root, [-14 + u, 25, -32 + u * 0.7], [-10 + u, 4.17, -30 + u * 0.7], 0x98edff, 0.66 + j * 0.48);
    shaft(root, [-22 + u, 23, -6], [-24 + u, 12, -3], 0xffdb89, 1.1 + j * 0.4);
  }
  for (let j = 0; j < 54; j++) {
    const a = (tau * j) / 54;
    const h = 2.6 + rng() * 6;
    const x = 19 * Math.cos(a),
      z = -20 + 12 * wave(a);
    part(terrain, 'cone', j % 2 ? 0x374858 : 0x2c3e50, x, 22 - h * 0.5, z, 1.74, h, 2.55).rotation.x =
      pi + 0.15 * wave(a * 3);
  }
  // The roof is supported by a narrow buttress above the line of the cascade.
  part(terrain, 'rock', 0x3c5460, 12.6, 22, -27.4, 7, 8, 7);
  glow(root, -13.5, 19, -31.5, 10, 0xc0ffff, 0.57);
  glow(root, -24, 15, -3, 8, 0xffde9c, 0.72);
  // Guide the eye around the ledge with pale mineral seams and occasional scree.
  for (const b of l.walls) {
    if (b.shape === 'crag') {
      // Massive bedding planes taper into broken shale at the foot of the wall.
      const outer = b.w > 40 || b.d > 38;
      const n = outer ? 54 : Math.round((b.w + b.d) * 0.8);
      for (let i = 0; i < n; i++) {
        const edge = rng() < 0.5 ? -1 : 1,
          along = b.w > b.d;
        const sx = rng() - 0.5,
          sy = rng();
        const x = b.x + (along ? b.w * sx : edge * b.w * 0.45);
        const z = -b.z + (along ? edge * b.d * 0.45 : b.d * sx);
        const y = Math.max(-4, b.base) + (b.top - Math.max(-4, b.base)) * sy;
        const w = 0.6 + rng() * Math.min(outer ? 6 : 3, Math.max(b.w, b.d));
        const depth = outer ? 1 + rng() * 1.8 : 0.36 + rng() * 0.68;
        const flake = part(
          terrain,
          'rock',
          i % 3 ? 0x35495b : 0x52606e,
          x,
          y,
          z,
          along ? w : depth,
          0.25 + rng() * Math.min(1.65, (b.top - b.base) * 0.33),
          along ? depth : w
        );
        flake.rotation.z = 0.11 * wave(x * 0.48 - y * 0.12);
        flake.rotation.x = 0.16 * wave(z * 0.27);
      }
      continue;
    }
    if (b.shape === 'salt' && b.top === -4) {
      const count = Math.ceil(0.48 * b.w * b.d);
      for (let j = 0; j < count; j++) {
        const x = b.x + (rng() - 0.5) * b.w,
          z = -b.z + (rng() - 0.5) * b.d;
        if (Math.abs(x + 21) < 2.6 && Math.abs(z + 8) < 2.6) continue;
        const h = 0.045 + rng() * 0.105;
        const stripe = 0.2 * wave(x * 0.73);
        if (wave(z * 3.7 + stripe + x * 0.47) > 0.36) {
          const m = part(
            terrain,
            'rock',
            j % 4 ? 0x556467 : 0xd3d0a9,
            x,
            -4,
            z,
            h * (2 + rng() * 3),
            h * 0.83,
            h * 1.56
          );
          m.rotation.y = 0.15 + stripe;
        }
      }
      continue;
    }
    if (b.shape !== 'shelf') continue;
    const count = Math.max(4, Math.round((b.w + b.d) * 1.3));
    for (let i = 0; i < count; i++) {
      const h = 0.035 + rng() * 0.14;
      const dx = (rng() - 0.5) * b.w * 0.89;
      const dz = (i % 2 ? -1 : 1) * (b.d * 0.43 - rng() * 0.14);
      const pebble = part(
        terrain,
        'rock',
        i % 3 ? 0x62757a : 0xa7aa92,
        b.x + dx,
        elevation(b, b.x + dx, b.z - dz) + 0.008,
        -b.z + dz,
        h * 1.6,
        h,
        h * 2.1
      );
      pebble.rotation.y = rng() * pi;
    }
  }
  // Mineral runnels at the old shoreline crest. The beds are thin enough
  // for the player's feet to cross without creating artificial obstacles.
  for (let j = 0; j < 116; j++) {
    const x = rng() * 31 - 15.5,
      z = -7.6 - 0.95 * wave(x * 0.4) + rng() * 0.7;
    const m = part(
      terrain,
      'rock',
      j % 3 ? 0x909985 : 0xc8bd91,
      x,
      -3.997,
      z,
      0.26 + rng() * 0.81,
      0.02 + rng() * 0.026,
      0.082 + rng() * 0.06
    );
    m.rotation.y = 0.37 * Math.cos(x * 0.4);
  }
  rod(terrain, bronze, [-21.5, 7.045, -19.4], [-16, 7.045, -19.25], 0.075);
  rod(terrain, bronze, [-16, 7.045, -19.25], [-16, 0.32, -19.25], 0.071);
  for (let j = 0; j < 3; j++) ring(terrain, wood, -21.7, 7.06 + j * 0.052, -19.4, 1.16, true);
  batch(terrain);
  return (g, dt) => {
    lake(g.s.time);
    surveyUpdate(g.s, dt);
    liftUpdate(g.s);
  };
}
