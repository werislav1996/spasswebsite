/* Ted, a procedural tabby for Tedple Run. Coordinates are in metres, forward is -Z.
   The world owns root. All movement, including the look over the shoulder, lives
   below it. No external models, loaders, fetches or per-frame texture updates. */
(() => {
  'use strict';
  const T = window.THREE;
  const { sin, cos, sqrt, abs, min, max, PI } = Math;
  const TAU = 2 * PI;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (t) => min(1, max(0, t));
  const ease = (a, b, t) => {
    const q = clamp((t - a) / (b - a));
    return q * q * (3 - 2 * q);
  };
  const C = (c) => new T.Color(c);
  const blend = (a, b, t) => C(a).lerp(C(b), clamp(t));
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const contacts = [0, 0.11, 0.49, 0.6];
  const furDark = 0x414052,
    charcoal = 0x383746;

  function group(parent, name) {
    const joint = new T.Group();
    joint.name = name;
    parent.add(joint);
    return joint;
  }
  function mesh(parent, geometry, material, name) {
    const m = new T.Mesh(geometry, material);
    m.name = name;
    m.frustumCulled = false;
    parent.add(m);
    return m;
  }

  // A short, streaked undercoat. Seeded so the markings stay the same on reload.
  function grain() {
    const n = 128,
      pixels = new Uint8Array(n * n * 4);
    let seed = 9165;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const field = Float32Array.from({ length: n * n }, rand);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const i = 4 * (y * n + x);
        let sum = 0;
        for (let d = 0; d < 6; d++)
          sum += field[((y + d) & 127) * n + ((x + Math.round(1.3 * sin(((y + d) * TAU) / n))) & 127)];
        pixels[i] = pixels[i + 1] = pixels[i + 2] = min(255, 175 + sum * 17 + rand() * 13);
        pixels[i + 3] = 255;
      }
    const texture = new T.DataTexture(pixels, n, n);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.magFilter = T.LinearFilter;
    texture.generateMipmaps = true;
    texture.minFilter = T.LinearMipmapLinearFilter;
    texture.needsUpdate = true;
    return texture;
  }
  function tint(g, color) {
    const p = g.getAttribute('position'),
      rgb = new Float32Array(3 * p.count);
    const flat = typeof color === 'function' ? null : C(color);
    for (let i = 0; i < p.count; i++) {
      const c = flat || color(p.getX(i), p.getY(i), p.getZ(i), i);
      rgb[3 * i] = c.r;
      rgb[3 * i + 1] = c.g;
      rgb[3 * i + 2] = c.b;
    }
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    return g;
  }
  // All rigid details attached to the same joint share a draw call.
  function batch(parent, material, name) {
    const pieces = [];
    return {
      add(g, color) {
        if (color !== undefined) tint(g, color);
        pieces.push(g);
        return g;
      },
      oval(x, y, z, w, h, d, color, rz = 0, ry = 0, rx = 0, segments = 14) {
        const g = new T.SphereGeometry(1, segments, Math.max(6, Math.ceil(segments * 0.66)));
        tint(g, color);
        return this.add(g.scale(w, h, d).rotateZ(rz).rotateY(ry).rotateX(rx).translate(x, y, z));
      },
      line(points, radius, color, n = 6) {
        const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)));
        return this.add(new T.TubeGeometry(curve, n, radius, 5, false), color);
      },
      finish() {
        const g = new T.BufferGeometry();
        let total = 0,
          indexCount = 0;
        for (const p of pieces) {
          total += p.attributes.position.count;
          indexCount += p.index ? p.index.count : p.attributes.position.count;
        }
        for (const attr of ['position', 'normal', 'color', 'uv']) {
          const size = attr === 'uv' ? 2 : 3,
            array = new Float32Array(total * size);
          let offset = 0;
          for (const p of pieces) {
            if (p.attributes[attr]) array.set(p.attributes[attr].array, offset);
            offset += p.attributes.position.count * size;
          }
          g.setAttribute(attr, new T.BufferAttribute(array, size));
        }
        const indices = new (total > 65535 ? Uint32Array : Uint16Array)(indexCount);
        let offset = 0,
          base = 0;
        for (const p of pieces) {
          const cnt = p.attributes.position.count;
          if (p.index) for (const i of p.index.array) indices[offset++] = i + base;
          else for (let i = 0; i < cnt; i++) indices[offset++] = base + i;
          base += cnt;
          p.dispose();
        }
        g.setIndex(new T.BufferAttribute(indices, 1));
        return mesh(parent, g, material, name);
      },
    };
  }

  // Rings run around the back and meet with welded normals. Custom vertex
  // colours place the tabby stripes in the fur, even when the spine bends.
  function surface(cols, rows, sample) {
    const g = new T.BufferGeometry(),
      pos = [],
      uv = [],
      rgb = [],
      indices = [];
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        const u = j / cols,
          t = i / rows;
        const [x, y, z, c] = sample((u - 0.5) * TAU, t);
        pos.push(x, y, z);
        uv.push(u * 3, t * 2);
        rgb.push(c.r, c.g, c.b);
        const a = i * (cols + 1) + j,
          b = a + cols + 1;
        if (i < rows && j < cols) indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(indices);
    return g;
  }
  function normals(g, cols) {
    g.computeVertexNormals();
    const a = g.attributes.normal.array,
      stride = 3 * (cols + 1);
    for (let i = 0; i < a.length; i += stride)
      for (let k = i; k < i + 3; k++) {
        const paired = k + stride - 3;
        a[k] = a[paired] = (a[k] + a[paired]) * 0.5;
      }
    return g;
  }
  function cubic(a, b, c, d, k, t) {
    const p = b[k],
      q = c[k],
      m = (q - a[k]) * 0.5,
      n = (d[k] - p) * 0.5;
    return p + t * (m + t * (3 * (q - p) - 2 * m - n + t * (2 * (p - q) + m + n)));
  }
  // Each sweep is a continuous sleeve around animated joint centres. Parallel
  // transport keeps the fur facing out as the elbow or the tail changes angle.
  function sweep(parent, material, name, cols, rows, color, fixed = false) {
    const g = surface(cols, rows, (a, t) => [0, 0, 0, color(a, t)]);
    const pos = g.attributes.position;
    if (fixed) {
      // Project the short pile on the end of the torso in a plane, so strands
      // never collapse to a single vanishing point under the tail.
      for (let i = 0; i <= rows; i++)
        for (let j = 0; j <= cols; j++) {
          if (i / rows < 0.8) continue;
          const a = TAU * (j / cols - 0.5),
            r = 3.5 * (1 - i / rows);
          g.attributes.uv.setXY(i * (cols + 1) + j, r * sin(a), r * cos(a));
        }
    }
    pos.setUsage(T.DynamicDrawUsage);
    const body = mesh(parent, g, material, name);
    const centres = Array.from({ length: rows + 1 }, () => V(0, 0, 0));
    const radialX = [],
      radialY = [],
      sx = [],
      sy = [];
    for (let i = 0; i <= cols; i++) {
      sx.push(sin(TAU * (i / cols - 0.5)));
      sy.push(cos(TAU * (i / cols - 0.5)));
    }
    const axis = V(0, 0, 0),
      cross = V(0, 0, 0),
      right = V(0, 0, 0);
    body.bend = function (points) {
      const last = points.length - 1;
      for (let i = 0; i <= rows; i++) {
        const u = (last * i) / rows,
          p = min(last - 1, Math.floor(u)),
          t = u - p;
        const a = points[max(0, p - 1)],
          b = points[p],
          c = points[p + 1],
          d = points[min(last, p + 2)];
        centres[i].set(cubic(a, b, c, d, 0, t), cubic(a, b, c, d, 1, t), cubic(a, b, c, d, 2, t));
        radialX[i] = max(0.0001, cubic(a, b, c, d, 3, t));
        radialY[i] = max(0.0001, cubic(a, b, c, d, 4, t));
      }
      right.set(1, 0, 0);
      for (let i = 0, k = 0; i <= rows; i++) {
        const mid = centres[i];
        if (fixed) cross.set(0, 1, 0);
        else {
          axis.subVectors(centres[min(rows, i + 1)], centres[max(0, i - 1)]).normalize();
          cross.crossVectors(axis, right).normalize();
          right.crossVectors(cross, axis).normalize();
        }
        for (let j = 0; j <= cols; j++, k++) {
          const end = i === rows || i === 0;
          const x = end ? 0 : radialX[i] * sx[j],
            y = end ? 0 : radialY[i] * sy[j];
          pos.setXYZ(
            k,
            mid.x + x * right.x + y * cross.x,
            mid.y + x * right.y + y * cross.y,
            mid.z + x * right.z + y * cross.z,
          );
        }
      }
      pos.needsUpdate = true;
      normals(g, cols);
      if (fixed) {
        // The last ring closes the rump. A common end normal avoids a seam
        // where the stripes converge under the tail.
        const n = g.attributes.normal;
        for (let i = n.count - (cols + 1) * 6; i < n.count; i++) {
          const w = ease(rows - 5, rows, Math.floor(i / (cols + 1)));
          n.setXYZ(i, n.getX(i) * (1 - w), n.getY(i) * (1 - w), mix(n.getZ(i), 1, w));
        }
      }
    };
    return body;
  }
  function bodyFur(a, t) {
    const side = abs(a) / PI;
    const belly = ease(0.49, 0.8, side);
    const base = blend(0x797a88, 0xa8a8ad, side * 1.4);
    const w = t + 0.078 * sin(3 * a + t * 7) * sin(a) * 0.35 + 0.075 * side;
    const stripes = ease(0.3, 0.96, cos(w * TAU * 5)) * (1 - ease(0.31, 0.61, side));
    base.lerp(C(0x464756), 0.86 * stripes + 0.14 * (1 - ease(0.02, 0.14, side)));
    return base.lerp(C(0xe1d9cf), belly * 0.87).lerp(C(0x92909b), ease(0.8, 0.955, t));
  }
  function pawFur(a, t) {
    const band = ease(0.3, 0.93, cos((t + 0.021 * sin(a * 2)) * TAU * 3.5)) * (1 - ease(0.62, 0.89, t));
    return blend(0x898a98, 0x515161, band * 0.78).lerp(C(0xe6ded5), ease(0.74, 0.99, t));
  }
  function tailFur(a, t) {
    const band = ease(0.07, 0.93, cos((t + sin(2 * a) * 0.009) * TAU * 6.2));
    return blend(0x999aa6, 0x464652, max(0.86 * band, ease(0.83, 0.94, t))).multiplyScalar(
      0.9 + 0.1 * cos(a),
    );
  }

  function faceSurface(a, t) {
    const lat = (t - 0.5) * PI,
      y = sin(lat),
      r = cos(lat),
      side = abs(a) / PI;
    const cheeks = Math.exp(-((y + 0.26) ** 2) * 7);
    const x = sin(a) * r * (0.297 + 0.041 * cheeks);
    const z = -cos(a) * r * (0.25 + 0.008 * cheeks) + 0.016 * y;
    const base = blend(0x70717e, 0xcbc7c5, clamp(0.34 - 0.68 * y + 0.29 * cheeks));
    const mask = clamp(1.1 + 2.6 * y) * ease(0.28, 0.45, side);
    const band = cos(a * 11 + 0.9 * sin(y * 5)) * 0.5 + 0.5;
    const forehead = 1 - ease(0.16, 0.36, side);
    const blaze = 1 - ease(0.018, 0.062, abs(x) + 0.053 * y);
    const stripe =
      ease(0.46, 0.95, cos(49 * abs(x) + sin(y * 7) * 0.9 - 1.2)) *
      ease(0.19 + abs(x) * 0.49, 0.45, y) *
      forehead;
    const temple =
      ease(0.29, 0.46, side) *
      (1 - ease(0.68, 0.87, side)) *
      ease(0.44, 0.94, cos(y * 20 - side * 10)) *
      ease(-0.5, 0.05, y);
    const cheekFleck =
      ease(0.12, 0.26, side) *
      (1 - ease(0.37, 0.57, side)) *
      ease(0.47, 0.97, cos(y * 21 - 4 * side)) *
      ease(-0.64, -0.33, y) *
      (1 - ease(0.04, 0.18, y));
    base.lerp(C(furDark), max(stripe * 0.91, mask * band * 0.54, temple * 0.73, cheekFleck * 0.85));
    const bib = ease(0.08, -0.28, y) * (1 - ease(0.09, 0.29, side));
    base.lerp(C(0xffedd7), max(blaze * forehead * 0.47, ease(-0.23, -0.8, y) * 0.92, bib * 0.9));
    return [x, 0.253 * y, z, base];
  }
  function ear(parent, side, fur) {
    const joint = group(parent, side < 0 ? 'Left ear' : 'Right ear');
    joint.position.set(side * 0.178, 0.161, 0.004);
    const g = surface(32, 18, (a, t) => {
      const f = sqrt(max(0, 1 - t * t));
      const breadth = (1.06 - t * 0.78) * f;
      const x = sin(a) * 0.114 * breadth + side * (0.064 * t + 0.016 * sin(t * PI));
      const y = -0.061 + 0.252 * t;
      const z = -cos(a) * 0.073 * breadth + 0.037 * t;
      const rose = (1 - ease(0.6, 0.93, abs(a))) * ease(0.14, 0.29, t) * (1 - ease(0.71, 0.91, t));
      const base = blend(0x757583, 0x353440, t).lerp(C(0xeda89e), rose);
      if (abs(a) > 0.96 && abs(a) < 1.25) base.lerp(C(0xccbdba), 0.58);
      return [x, y, z, base];
    });
    mesh(joint, normals(g, 32), fur, 'Tufted ear');
    return joint;
  }

  function eye(parent, side, mat) {
    const socket = group(parent, side < 0 ? 'Left eye' : 'Right eye');
    socket.position.set(side * 0.118, 0.03, -0.202);
    socket.rotation.y = -side * 0.415;
    socket.scale.set(0.96, 0.93, 0.89);
    const lid = group(socket, 'Lids');
    const glass = batch(lid, mat, 'Amber eye');
    glass.oval(0, 0, 0, 0.088, 0.094, 0.037, 0x2e2632, side * 0.1, 0, 0, 20);
    glass.oval(0, 0, -0.009, 0.08, 0.086, 0.037, 0xffebc7, 0, 0, 0, 20);
    glass.finish();
    const gaze = group(lid, 'Gaze');
    const iris = batch(gaze, mat, 'Iris, pupil and catchlights');
    iris.oval(0, 0, -0.026, 0.067, 0.081, 0.026, 0x7c491e, 0, 0, 0, 22);
    iris.oval(
      0,
      0,
      -0.03,
      0.062,
      0.076,
      0.027,
      (_, y) => blend(0xffc753, 0x995218, (y + 1) * 0.5),
      0,
      0,
      0,
      20,
    );
    iris.oval(0, 0.003, -0.039, 0.043, 0.068, 0.024, 0x161423, 0, 0, 0, 18);
    iris.oval(-0.018, 0.036, -0.059, 0.016, 0.018, 0.006, 0xfffffa);
    iris.oval(0.021, -0.023, -0.062, 0.0065, 0.0065, 0.002, 0xffebbd);
    iris.finish();
    const brow = group(socket, 'Brow');
    const b = batch(brow, mat, 'Brow fur');
    b.oval(0, 0.005, 0, 0.082, 0.02, 0.022, charcoal, 0, 0, 0, 18);
    b.oval(0, 0.012, 0.003, 0.081, 0.02, 0.021, 0x9e9da5);
    b.finish();
    return { lid, gaze, brow };
  }

  function face(parent, fur, mat) {
    const head = group(parent, 'Ted • head');
    const mask = batch(head, fur, 'Head, ruff and cheek patches');
    mask.add(normals(surface(80, 42, faceSurface), 80));
    for (const s of [-1, 1]) {
      // Sloped cheek tufts continue the jaw line into the sideburns.
      for (let i = 0; i < 3; i++) {
        const g = new T.ConeGeometry(0.041 - i * 0.005, 0.092 - i * 0.009, 9, 3);
        g.scale(1, 0.99, 1.22)
          .rotateZ(-s * (1.95 + i * 0.16))
          .translate(s * (0.288 - i * 0.014), -0.055 - i * 0.039, -0.011);
        mask.add(g, [0x9897a0, 0xb0adb0, 0xc7bfc0][i]);
      }
      mask.oval(
        s * 0.065,
        -0.076,
        -0.229,
        0.091,
        0.057,
        0.061,
        (x, y) => blend(0xecd9c8, 0xfff4df, 0.66 + y * 0.44),
        s * 0.12,
        -s * 0.11,
        0,
        20,
      );
    }
    mask.finish();
    const features = batch(head, mat, 'Whiskers and nose');
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const y = -0.052 - 0.019 * i;
        features.line(
          [
            [s * (0.118 - 0.006 * i), y, -0.267],
            [s * 0.217, y + 0.014 - 0.014 * i, -0.28],
            [s * 0.334, y + 0.025 - 0.026 * i, -0.262],
            [s * (0.43 - 0.025 * i), y + 0.01 - 0.035 * i, -0.225],
          ],
          0.00245,
          0xfff2d9,
          7,
        );
        features.oval(s * (0.102 - 0.012 * i), y, -0.285, 0.0055, 0.005, 0.004, 0x705856, 0, 0, 0, 6);
        features.oval(
          s * (0.075 - 0.011 * i),
          y - 0.006,
          -0.289,
          0.0045,
          0.0045,
          0.003,
          0x705856,
          0,
          0,
          0,
          6,
        );
      }
      features.line(
        [
          [0, -0.067, -0.288],
          [s * 0.003, -0.092, -0.287],
          [s * 0.037, -0.11, -0.276],
          [s * 0.078, -0.118, -0.256],
        ],
        0.0047,
        0x51353a,
      );
    }
    const nose = new T.SphereGeometry(1, 20, 12);
    const p = nose.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (0.79 + p.getY(i) * 0.34));
    features.add(nose.scale(0.054, 0.029, 0.026).translate(0, -0.044, -0.286), 0x54343e);
    features.oval(0, -0.037, -0.298, 0.032, 0.014, 0.014, 0x995e64);
    features.oval(-0.011, -0.032, -0.31, 0.011, 0.004, 0.002, 0xe2a395);
    features.finish();

    const jaw = group(head, 'Jaw');
    jaw.position.set(0, -0.092, -0.211);
    const mouth = batch(jaw, mat, 'Open mouth, tongue and teeth');
    mouth.oval(0, -0.096, 0.053, 0.103, 0.091, 0.088, 0xe3cfc1, 0, 0, 0, 18);
    mouth.oval(0, -0.066, 0.004, 0.084, 0.094, 0.044, 0x39202a, 0, 0, 0, 22);
    mouth.oval(0, -0.075, -0.011, 0.072, 0.079, 0.037, 0x661d2a, 0, 0, 0, 22);
    mouth.oval(0, -0.051, -0.021, 0.06, 0.056, 0.031, 0x331322, 0, 0, 0, 16);
    mouth.oval(0, -0.117, -0.036, 0.053, 0.028, 0.02, 0xf07b82, 0, 0, 0, 16);
    mouth.oval(0, -0.154, 0.013, 0.075, 0.029, 0.04, 0xf6e4d3);
    for (const s of [-1, 1]) {
      mouth.add(
        new T.ConeGeometry(0.012, 0.042, 9).rotateZ(PI + s * 0.1).translate(s * 0.047, -0.037, -0.05),
        0xfff3d3,
      );
      mouth.add(new T.ConeGeometry(0.008, 0.019, 8).translate(s * 0.051, -0.123, -0.048), 0xfff3d3);
    }
    mouth.finish();
    const ears = [ear(head, -1, fur), ear(head, 1, fur)];
    const eyes = [eye(head, -1, mat), eye(head, 1, mat)];
    return { head, ears, eyes, jaw };
  }

  function collar(parent, collarMat, gold, detail) {
    const band = group(parent, 'Collar');
    const g = new T.CylinderGeometry(0.185, 0.192, 0.07, 36, 1, true).scale(1, 1, 0.93);
    mesh(band, g, collarMat, 'Textile band');
    const trim = batch(band, gold, 'Piping');
    for (const s of [-1, 1])
      trim.add(
        new T.TorusGeometry(s < 0 ? 0.192 : 0.185, 0.005, 6, 36)
          .rotateX(PI / 2)
          .scale(1, 1, 0.93)
          .translate(0, s * 0.033, 0),
        0xe99d22,
      );
    trim.finish();
    const bell = group(band, 'Bell');
    bell.position.set(0, -0.012, -0.172);
    const metal = batch(bell, gold, 'Brass bell');
    metal.add(
      new T.TorusGeometry(0.026, 0.007, 6, 14).rotateY(PI / 2).translate(0, -0.015, -0.007),
      0xffcc30,
    );
    metal.oval(0, -0.081, -0.015, 0.054, 0.052, 0.054, 0xffbd22, 0, 0, 0, 18);
    metal.add(
      new T.TorusGeometry(0.053, 0.0048, 6, 24).rotateX(PI / 2).translate(0, -0.079, -0.015),
      0xffe479,
    );
    metal.finish();
    const slit = batch(bell, detail, 'Bell slit');
    slit.oval(0, -0.096, -0.066, 0.008, 0.011, 0.003, 0x4b2c22);
    slit.oval(0, -0.111, -0.058, 0.003, 0.015, 0.006, 0x4b2c22);
    slit.finish();
    return { band, bell };
  }

  function leg(parent, i, fur, mat) {
    const side = [-1, 1, 1, -1][i],
      back = i < 2,
      name = (side < 0 ? 'Left ' : 'Right ') + (back ? 'hind' : 'fore');
    const skin = sweep(parent, fur, name + ' leg', 14, 20, pawFur);
    const foot = group(parent, name + ' paw');
    const paw = batch(foot, mat, 'Toe tufts and pads');
    const shade = (x, y, z) => blend(0xa7a6ad, 0xe8e1d8, 0.49 - 0.41 * z + 0.07 * y);
    paw.oval(0, 0.002, 0.004, 0.076, 0.062, 0.087, shade);
    paw.oval(0, -0.051, 0.01, 0.041, 0.015, 0.035, 0x633d46);
    paw.oval(0, -0.056, 0.014, 0.036, 0.013, 0.032, 0xc58080);
    for (let to = -1.5; to <= 1.5; to++) {
      const x = to * 0.032,
        z = -0.068 + abs(to) * 0.012;
      paw.oval(x, -0.005, z, 0.028, 0.044, 0.046, shade, 0, -to * 0.12, 0, 10);
      paw.oval(x, -0.046, z - 0.007, 0.014, 0.009, 0.018, 0x624450, 0, 0, 0, 8);
      paw.oval(x, -0.05, z - 0.006, 0.011, 0.007, 0.015, 0xd7948d, 0, 0, 0, 8);
    }
    paw.finish();
    return { skin, foot, side, back, offset: contacts[i] };
  }

  // Start and end of the recovery arc are at fixed positions relative to the
  // ground. The stance duration comes from speed, so a planted toe cannot skate.
  // Arc keys contain [time, longitudinal offset, clearance, ankle rotation].
  const hindArc = [
    [0, 0.185, 0, 0],
    [0.12, 0.428, 0.115, -0.89],
    [0.24, 0.554, 0.26, -1.39],
    [0.36, 0.47, 0.294, -1.39],
    [0.54, 0.152, 0.274, -1.15],
    [0.69, -0.131, 0.214, -0.78],
    [0.83, -0.266, 0.111, -0.27],
    [0.94, -0.25, 0.043, 0.05],
    [1, -0.185, 0, 0],
  ];
  const foreArc = [
    [0, 0.185, 0, 0],
    [0.13, 0.299, 0.116, -1.03],
    [0.26, 0.197, 0.181, -1.4],
    [0.43, 0.032, 0.205, -1.24],
    [0.58, -0.193, 0.201, -0.6],
    [0.75, -0.385, 0.157, 0.02],
    [0.86, -0.357, 0.102, 0.17],
    [0.94, -0.277, 0.042, 0.09],
    [1, -0.185, 0, 0],
  ];
  function curve(keys, t, paw) {
    let n = 0;
    while (n < keys.length - 2 && t > keys[n + 1][0]) n++;
    const a = keys[max(0, n - 1)],
      b = keys[n],
      c = keys[n + 1],
      d = keys[min(keys.length - 1, n + 2)];
    const w = clamp((t - b[0]) / (c[0] - b[0]));
    for (let k = 1; k <= 3; k++) paw[k] = cubic(a, b, c, d, k, w);
  }

  function moveLeg(leg, pose) {
    const { side: s, back, foot, skin, offset } = leg;
    const { phase, stationary, span, low, leap, jump, pitch, hip, chest, lean, look } = pose;
    const theta = (phase + 1 - offset) % 1,
      stance = 0.37 / span;
    const base = back ? hip : chest;
    const sideOffset = back ? 0.138 : 0.134;
    const baseX = base.x + s * sideOffset;
    const baseY = base.y + (back ? 0.013 : 0.023) + s * 0.013 * lean;
    const baseZ = base.z + s * (back ? 0.012 : -0.058) * look;
    const paw = leg.arc || (leg.arc = [0, 0, 0, 0]);
    if (stationary) {
      paw[1] = back ? 0.034 : -0.012;
      paw[2] = 0;
      paw[3] = 0;
    } else if (theta < stance) {
      paw[1] = -0.185 + theta * span;
      paw[2] = 0;
      paw[3] = 0;
    } else curve(back ? hindArc : foreArc, (theta - stance) / (1 - stance), paw);

    const arch = sin(max(0, jump) * PI);
    const reach = back ? 0.45 - 0.28 * arch + 0.11 * pitch : -0.31 + 0.21 * arch + 0.15 * pitch;
    const ankle = mix(paw[3], back ? -1.31 : -0.3 - 0.83 * arch, leap);
    const lifted = mix(paw[2], (back ? 0.16 : 0.11) + 0.09 * arch, leap);
    const footX =
      s * (sideOffset + (back ? 0.026 : 0.004)) +
      (back ? -0.036 : 0.182) * look +
      s * lifted * (back ? 0.05 : 0.19) +
      lean * 0.031 +
      low * s * 0.032;
    const footY = 0.068 + max(0.065 * abs(sin(ankle)), lifted * (1 - 0.41 * low));
    const footZ = (back ? 0.232 : -0.25) + mix(paw[1], reach, leap);
    foot.position.set(footX, footY, footZ);
    foot.rotation.set(ankle, s * (back ? -0.09 : -0.035), s * 0.04 + lean * 0.053);

    // A digitigrade chain: hip/knee/hock or shoulder/elbow/wrist, then
    // metapodial and toes. Bend the two knees in opposite directions, with
    // their poles slightly outside the torso as the back arches.
    const ext = clamp((footZ - baseZ - 0.12) * 2.55);
    const zFlex = back ? mix(0.075, -0.145, ext) : mix(0.02, -0.076, ext);
    const wristZ = footZ + zFlex,
      wristY = footY + (back ? mix(0.116, 0.026, ext) : 0.076) * (1 - 0.32 * low);
    const wristX = footX + s * 0.002;
    const dz = wristZ - baseZ,
      dy = wristY - baseY;
    const len = max(0.002, sqrt(dz * dz + dy * dy));
    const reach2 = back ? 0.219 : 0.196;
    const radius = min(back ? 0.126 : 0.097, sqrt(max(0, reach2 * reach2 - len * len * 0.25)));
    const bow = (radius * (back ? -1 : 1)) / len;
    const elbowY = baseY + 0.51 * dy + dz * bow;
    const elbowZ = baseZ + 0.51 * dz - dy * bow;
    const elbowX = mix(baseX, wristX, 0.46) + s * (back ? 0.016 : 0.004) + s * 0.022 * low;
    const thigh = back ? 0.127 : 0.106;
    skin.bend([
      [baseX - s * 0.027, baseY + 0.089, baseZ, 0.034, 0.047],
      [baseX, baseY, baseZ, thigh * 0.9, thigh],
      [
        mix(baseX, elbowX, 0.62),
        mix(baseY, elbowY, 0.62),
        mix(baseZ, elbowZ, 0.62),
        thigh * 0.84,
        thigh * 0.87,
      ],
      [elbowX, elbowY, elbowZ, back ? 0.083 : 0.072, back ? 0.089 : 0.076],
      [mix(elbowX, wristX, 0.55), mix(elbowY, wristY, 0.55), mix(elbowZ, wristZ, 0.55), 0.061, 0.066],
      [wristX, wristY, wristZ, back ? 0.057 : 0.052, back ? 0.06 : 0.056],
      [footX, footY + 0.014, footZ + 0.002, 0.055, 0.054],
      [footX, footY, footZ, 0.023, 0.024],
    ]);
  }

  class TedCat {
    constructor() {
      this.root = new T.Group();
      this.root.name = 'Ted';
      this.phase = 0;
      this.stride = 0;
      this.time = 0;
      this.contacts = 0;
      this.body = group(this.root, 'Ted • skeleton');
      const fur = new T.MeshLambertMaterial({ vertexColors: true, map: grain() });
      fur.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          'float velvet = 1.0 - saturate(dot(normal,geometryViewDir));\n' +
            'outgoingLight += vec3(.22,.18,.15) * velvet * velvet * velvet;\n' +
            '#include <opaque_fragment>',
        );
      };
      const detail = new T.MeshLambertMaterial({ vertexColors: true });
      const gold = new T.MeshPhongMaterial({ vertexColors: true, specular: 0xffdf7d, shininess: 31 });
      this.collarMaterial = new T.MeshLambertMaterial({ color: 0xfdc634, side: T.DoubleSide });
      this.trunk = sweep(this.body, fur, 'Flexible spine', 32, 42, bodyFur, true);
      this.tail = sweep(this.body, fur, 'Ringed tail', 16, 44, tailFur);
      this.legs = contacts.map((_, i) => leg(this.body, i, fur, detail));
      Object.assign(
        this,
        face(this.body, fur, detail),
        collar(this.body, this.collarMaterial, gold, detail),
      );
      this.update(0, { idle: true });
    }

    setCollar(color) {
      this.collarMaterial.color.set(color);
    }

    update(dt, state = {}) {
      const { speed = 5.8, jump = -1, duck = -1, idle = false, caught = false } = state;
      const stationary = idle || caught;
      const stumble = clamp(state.stumble || 0);
      const lean = max(-1, min(1, state.lean || 0));
      const tuck = duck < 0 ? 0 : ease(0, 0.2, duck) * (1 - ease(0.76, 1, duck));
      const look = caught ? (state.look < 0 ? -1 : 1) : max(-1, min(1, state.look || 0)) * (1 - tuck);
      const panic = abs(look);
      const pace = clamp((speed - 4.5) / 4.5);
      const frequency = 2.5 + 0.96 * pace;
      const span = max(1.52, speed / frequency);
      this.time += dt;
      const t = this.time,
        old = this.stride;
      if (!stationary) this.stride += dt * frequency;
      this.phase = this.stride % 1;
      this.contacts = 0;
      if (!stationary && jump < 0) {
        for (const mark of contacts) {
          this.contacts += Math.floor(this.stride - mark + 1e-8) - Math.floor(old - mark + 1e-8);
        }
      }
      const phase = this.phase,
        a = phase * TAU,
        step = stationary ? 0 : 1;
      const breath = sin(t * (caught ? 11 : 2.75)) * (stationary ? 0.009 : 0.003);
      const flinch = stumble * sin(t * 50);
      const low = caught ? 0.73 : tuck;
      const leap = jump < 0 ? 0 : ease(0, 0.13, jump) * (1 - ease(0.83, 1, jump));
      const pitch = leap * cos(jump * PI);
      const extend = step * (1 - leap) * cos(a - 2.42);
      const bob = -0.036 * cos(2 * a - 1.56) * step * (1 - 0.66 * low) * (1 - leap) + breath;
      const sway = 0.013 * sin(a) * step;
      const rocking = 0.024 * step * cos(a - 0.35) * (1 - leap);
      const crouch = 0.175 * low + 0.053 * stumble;
      // A slight three-quarter stance keeps the foreleg silhouette readable
      // from the chase camera even when the head is facing forwards.
      const twist = look + 0.64 * (1 - panic) * step;
      const hip = {
        x: -0.038 * twist - sway * 0.6 - 0.031 * lean,
        y: 0.451 + bob - rocking - 0.059 * pitch - crouch * 0.83,
        z: 0.222 + 0.049 * extend,
      };
      const chest = {
        x: 0.116 * twist + sway + 0.043 * lean,
        y: 0.438 + bob + rocking + 0.08 * pitch - crouch,
        z: -0.245 - 0.048 * extend + 0.037 * panic,
      };
      const neckX = chest.x + 0.078 * look + 0.019 * lean;
      const neckY = chest.y + 0.159 + 0.054 * panic - 0.103 * low;
      const neckZ = chest.z - 0.106 + 0.048 * panic;
      const middleY = (chest.y + hip.y) * 0.5 - 0.018 * extend + 0.018;
      this.trunk.bend([
        [neckX, neckY + 0.035, neckZ - 0.109, 0.006, 0.012],
        [neckX, neckY - 0.004, neckZ - 0.063, 0.143, 0.143],
        [neckX - 0.023 * look, neckY - 0.058, neckZ - 0.017, 0.183, 0.187],
        [chest.x, chest.y + 0.037, chest.z, 0.225, 0.234 - 0.033 * low],
        [chest.x * 0.72, chest.y - 0.002, chest.z * 0.67, 0.222, 0.232 - 0.033 * low],
        [sway, middleY, 0.006, 0.204 - 0.015 * extend, 0.212 - 0.019 * extend - 0.031 * low],
        [hip.x, hip.y + 0.006, hip.z * 0.71, 0.234, 0.234 - 0.027 * low],
        [hip.x, hip.y + 0.011, hip.z + 0.045, 0.235, 0.229 - 0.022 * low],
        [hip.x, hip.y + 0.014, hip.z + 0.146, 0.198, 0.183],
        [hip.x, hip.y + 0.021, hip.z + 0.214, 0.114, 0.103],
        [hip.x, hip.y + 0.025, hip.z + 0.237, 0.001, 0.001],
      ]);
      const pose = { phase, stationary, span, low, leap, jump, pitch, hip, chest, lean, look: twist };
      for (const leg of this.legs) moveLeg(leg, pose);

      const bodyTwist = -0.46 * look;
      const yaw = -2.54 * look - 0.117 * lean + 0.039 * sin(a) * step;
      this.head.position.set(
        neckX + 0.091 * look + 0.008 * flinch,
        neckY + 0.123 + 0.057 * panic - 0.118 * low - 0.011 * rocking + 0.009 * flinch,
        neckZ - 0.106 + 0.109 * panic - 0.031 * low,
      );
      this.head.rotation.set(
        0.065 + 0.135 * panic - 0.122 * low + 0.086 * pitch + 0.025 * sin(a - 0.8) * step,
        yaw,
        -0.127 * look - 0.09 * lean + 0.072 * flinch,
        'YXZ',
      );
      this.band.position.set(neckX + 0.01 * look, neckY - 0.025 + 0.037 * low, neckZ - 0.005);
      this.band.rotation.set(
        -0.56 + 0.18 * panic - 0.24 * low,
        bodyTwist - 1.73 * look,
        -0.03 * look,
        'YXZ',
      );
      this.bell.rotation.set(
        0.41 + 0.39 * low - 0.22 * step * cos(a - 1.16) - 0.17 * panic,
        0.097 * sin(a),
        0.25 * sin(a - 0.62) * step + 0.2 * lean + 0.14 * look,
      );

      const startle = ease(0.05, 0.78, panic);
      const blinkAt = (t + 0.81) % 3.76;
      const blink = 1 - ease(0.005, 0.094, abs(blinkAt - 0.092));
      const blinkAmount = blink * (1 - startle);
      const frightened = max(startle, stumble);
      for (let i = 0; i < 2; i++) {
        const side = i ? 1 : -1,
          eye = this.eyes[i];
        const ear = this.ears[i];
        const twitch = 0.078 * sin(t * 34 + i) * ease(0.8, 0.97, sin(t * 3 + i));
        ear.rotation.set(
          0.043 + 0.57 * frightened + 0.92 * low + 0.093 * sin(a + i * 0.42) * step + twitch,
          -side * 0.2 - 0.26 * look,
          -side * (0.13 + 0.71 * frightened + 0.55 * low + 0.051 * cos(a)) + 0.056 * flinch,
        );
        eye.lid.scale.y = (stationary ? 0.77 : 0.85) + 0.2 * frightened - 0.73 * blinkAmount;
        eye.gaze.position.set(0.016 * look - 0.008 * side + 0.003 * sin(t * 0.87), 0.006 * frightened, 0);
        eye.brow.position.set(
          0,
          0.087 + 0.025 * frightened - 0.027 * blinkAmount,
          0.022 + 0.009 * frightened,
        );
        eye.brow.rotation.z = side * (0.12 - 0.42 * frightened);
      }
      this.jaw.scale.y = 0.108 + 0.075 * step + 0.075 * step * sin(a + 0.56) + 0.82 * frightened;
      this.jaw.scale.x = 0.61 + 0.48 * frightened;

      // The heavier base trails the hips. The five distal sections curl in
      // delayed succession, keeping the tail on the far side of the face.
      const wag = sin(t * (idle ? 1.27 : 3.32) - 0.72);
      const tailSide = -0.98 * look - 0.47 * (1 - panic) + 0.16 * wag - 0.14 * lean;
      const tx = hip.x,
        ty = hip.y + 0.117,
        tz = hip.z + 0.147;
      const rise = (stationary ? 0.81 : 0.93) - 0.87 * low;
      const wave = (0.052 * step * sin(a - 1.0) + 0.025 * sin(t * 2.2)) * (1 - 0.9 * low);
      this.tail.bend([
        [tx, ty, tz, 0.069, 0.06],
        [tx + 0.07 * tailSide, ty + 0.086 * rise, tz + 0.108, 0.08, 0.079],
        [tx + 0.18 * tailSide, ty + 0.178 * rise + wave * 0.45, tz + 0.202, 0.084, 0.081],
        [tx + 0.31 * tailSide, ty + 0.291 * rise + wave * 0.75, tz + 0.232, 0.085, 0.082],
        [tx + 0.354 * tailSide + 0.037 * wag, ty + 0.404 * rise + wave, tz + 0.201, 0.079, 0.079],
        [tx + 0.25 * tailSide + 0.053 * wag, ty + 0.483 * rise + wave, tz + 0.141, 0.071, 0.07],
        [tx + 0.12 * tailSide + 0.07 * wag, ty + 0.493 * rise + wave, tz + 0.088, 0.058, 0.059],
        [tx + 0.085 * tailSide + 0.085 * wag, ty + 0.477 * rise + wave, tz + 0.059, 0.04, 0.04],
        [tx + 0.065 * tailSide + 0.09 * wag, ty + 0.463 * rise + wave, tz + 0.041, 0.001, 0.001],
      ]);
    }
  }

  window.TedCat = TedCat;
})();
