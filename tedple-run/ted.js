/* Ted, a blue-grey shorthair for Tedple Run. Coordinates are in metres, forward is -Z.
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
        pixels[i] = pixels[i + 1] = pixels[i + 2] = min(255, 126 + sum * 23 + rand() * 42);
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
  // colours preserve the natural countershading, even when the spine bends.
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
        // where the texture converges under the tail.
        const n = g.attributes.normal;
        for (let i = n.count - (cols + 1) * 6; i < n.count; i++) {
          const w = ease(rows - 5, rows, Math.floor(i / (cols + 1)));
          n.setXYZ(i, n.getX(i) * (1 - w), n.getY(i) * (1 - w), mix(n.getZ(i), 1, w));
        }
      }
    };
    return body;
  }
  // Ted has a dense, even blue-grey coat. Colour variation follows the light
  // underside, the joints and the direction of the short guard hairs.
  function bodyFur(a, t) {
    const side = abs(a) / PI;
    const base = blend(0x606676, 0x9294a1, ease(0.05, 0.9, side));
    return base.lerp(C(0x737886), ease(0.74, 0.94, t));
  }
  function pawFur(a, t) {
    return blend(0x686d7a, 0x818694, 0.36 + 0.26 * cos(a) + 0.3 * t);
  }
  function tailFur(a, t) {
    return blend(0x777c8b, 0x505664, 0.13 + 0.09 * cos(a) + 0.73 * ease(0.63, 1, t));
  }

  // The unchanged portrait is stored inline at the end of this script. WebGL
  // cannot upload a neighbouring file:// image as a texture in all browsers.
  // Only the original portrait is decoded, once. No readback or canvas copy.
  let source;
  function portraitTexture() {
    if (source) return source;
    const map = new T.Texture();
    map.colorSpace = T.SRGBColorSpace;
    const ready = new Promise((resolve) => {
      if (!window.Image) return resolve(false); // geometry-only Node tests
      const image = new window.Image();
      image.onload = () => {
        map.image = image;
        map.needsUpdate = true;
        resolve(true);
      };
      image.onerror = () => resolve(false);
      image.src = portraitData;
    });
    source = { map, ready };
    return source;
  }

  // Orthographic camera registration from Ted's real eye corners and nose.
  // +X is the cat's right. The small roll removes the portrait's natural tilt
  // before the animated joints tilt the head again in three dimensions.
  function portraitCoat(fur) {
    const coat = fur.clone();
    const { map } = portraitTexture();
    coat.onBeforeCompile = (shader) => {
      shader.uniforms.tedPortrait = { value: map };
      shader.vertexShader =
        'attribute vec3 portrait; varying vec3 vPortrait;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n vPortrait = portrait;',
        );
      shader.fragmentShader =
        `
        varying vec3 vPortrait;
        uniform sampler2D tedPortrait;
        vec2 photographicUV(vec2 p) {
          return vec2((161.2 - 420.0*p.x - 38.0*p.y) / 346.0,
                  1.0 - (177.2 - 420.0*p.y + 38.0*p.x) / 361.0);
        }
      ` +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec2 p = vPortrait.xy;
        vec4 photo = texture2D(tedPortrait, photographicUV(p));

        // The moving lids and irises replace the two eyes in the photograph.
        // Borrow the neighbouring fur under each lid, including when it shuts.
        float dx = abs(p.x) - .118;
        float rim = .035 + dx * .24;
        float dy = p.y - rim + .009;
        float lid = 1.0 - smoothstep(.85, 1.27, length(vec2(dx/.069,dy/.042)));
        vec2 margin = vec2(p.x, rim + (dy > 0.0 ? .042 : -.063) + dy*.24);
        photo.rgb = mix(photo.rgb, texture2D(tedPortrait,photographicUV(margin)).rgb, lid);
        float weight = vPortrait.z * smoothstep(.84, .99, photo.a);
        vec3 light = clamp(.76 + .55 * outgoingLight, vec3(.72), vec3(1.10));
        vec3 pigment = pow(photo.rgb, vec3(.91)) * light;
        outgoingLight = mix(outgoingLight, pigment, weight);
        float edge = 1.0 - saturate(dot(normal,geometryViewDir));
        outgoingLight += vec3(.095,.097,.10) * edge*edge*edge;
        #include <opaque_fragment>
      `,
        );
    };
    return coat;
  }

  // A curved muzzle, short nasal bridge, two recessed eye sockets and a
  // full cheek on either side. Both the eyeballs and the whiskers use the
  // same surface equation to meet the actual cheek instead of a flat mask.
  function widthAt(y) {
    const h = y / 0.266;
    const cheeks = Math.exp(-((h + 0.24) ** 2) * 5);
    return (0.309 + 0.018 * cheeks) * Math.pow(max(0, 1 - h * h), 0.42);
  }
  function frontAt(x, y) {
    const ax = abs(x),
      h = y / 0.266;
    const lateral = x / max(0.00001, widthAt(y));
    const facing = sqrt(max(0, 1 - lateral * lateral));
    const skull = 0.245 * sqrt(max(0, 1 - h * h)) * facing;
    const hill = (cx, cy, wx, wy) => Math.exp(-(((ax - cx) / wx) ** 2) - ((y - cy) / wy) ** 2);
    const snout = 0.06 * hill(0.062, -0.126, 0.093, 0.074) + 0.029 * hill(0, -0.055, 0.049, 0.09);
    const nose = 0.026 * hill(0, -0.08, 0.043, 0.032);
    const chin = 0.047 * hill(0, -0.192, 0.125, 0.052);
    const cheek = 0.028 * hill(0.202, -0.06, 0.084, 0.097);
    const socket = 0.014 * hill(0.118, 0.035, 0.061, 0.05);
    return 0.012 * h - skull - (snout + nose + chin + cheek - socket) * facing;
  }
  function faceSurface(a, t) {
    const lat = (t - 0.5) * PI,
      h = sin(lat),
      y = 0.266 * h;
    const x = widthAt(y) * sin(a);
    const z = cos(a) >= 0 ? frontAt(x, y) : 0.012 * h - 0.246 * cos(lat) * cos(a);
    return [x, y, z, blend(0x666b7b, 0x989ba9, 0.3 - 0.54 * h)];
  }

  function register(g, placement) {
    const p = g.attributes.position;
    const data = new Float32Array(3 * p.count);
    for (let i = 0; i < p.count; i++) {
      const values = placement(p.getX(i), p.getY(i), p.getZ(i), i);
      data.set(values, i * 3);
    }
    g.setAttribute('portrait', new T.BufferAttribute(data, 3));
    return g;
  }

  function ear(parent, side, coat) {
    const joint = group(parent, side < 0 ? 'Left ear' : 'Right ear');
    joint.position.set(side * 0.184, 0.138, -0.095);
    const g = surface(32, 20, (a, t) => {
      const breadth = (1.09 - t * 0.48) * sqrt(max(0, 1 - t * t) * ease(0, 0.34, t));
      const x =
        sin(a) * 0.113 * breadth +
        side * (0.067 * t + 0.013 * sin(t * PI) - 0.036 * (1 - ease(0, 0.35, t)));
      const y = -0.074 + 0.273 * t;
      const cup = 0.046 * ease(0.12, 0.38, t) * (1 - ease(0.68, 0.98, t)) * (1 - ease(0.23, 1.3, abs(a)));
      const z = -cos(a) * 0.105 * breadth + 0.031 * t + cup;
      const color = blend(0x666977, 0x3a3b49, 0.8 * t);
      color.lerp(C(0x4b414a), (1 - ease(0.4, 0.99, abs(a))) * ease(0.12, 0.5, t));
      return [x, y, z, color];
    });
    register(g, (x, y, z, i) => {
      const angle = abs(((i % 33) / 32 - 0.5) * TAU);
      return [x + joint.position.x, y + joint.position.y, (1 - ease(0.84, 1.54, angle)) * 0.97];
    });
    mesh(joint, normals(g, 32), coat, 'Rounded ear with recessed pinna');
    return joint;
  }

  // The width of the eye never changes. The two eyelid curves reveal a
  // different portion of the same cornea, whose pupil can dilate separately.
  function eye(parent, side) {
    const lid = group(parent, side < 0 ? 'Left eyelids' : 'Right eyelids');
    const cols = 24,
      rows = 8;
    const g = surface(cols, rows, () => [0, 0, 0, C(0x222125)]);
    const position = g.attributes.position;
    position.setUsage(T.DynamicDrawUsage);
    const uniforms = {
      fear: { value: 0 },
      gaze: { value: 0 },
      side: { value: side },
      blink: { value: 0 },
      tedPortrait: { value: portraitTexture().map },
    };
    const mat = new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      vertexShader: `
        varying vec2 vEye;
        varying vec2 vLid;
        void main(){
          vEye = vec2(abs(position.x)-.118,position.y-.035);
          vLid = uv / vec2(3.0,2.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
        }`,
      fragmentShader: `
        uniform float fear;
        uniform float gaze;
        uniform float side;
        uniform float blink;
        uniform sampler2D tedPortrait;
        varying vec2 vEye;
        varying vec2 vLid;
        void main(){
          vec2 p = (vEye - vec2(gaze, .010 + .001*side)) / .054;
          float r = length(p);
          float angle = atan(p.y,p.x);
          float fibres = sin(angle*38.0 + 3.0*r)*.09 + sin(angle*65.0-2.0*r)*.04;
          float gold = clamp(.40 - .48*p.y + fibres + .08*side,0.,1.);
          vec3 ink = vec3(.004,.003,.006);
          vec3 iris = mix(vec3(.047,.032,.020),vec3(.29,.19,.065),gold);
          iris *= (.52 + .48*smoothstep(.07,.51,vLid.y));
          iris = mix(iris,ink,smoothstep(.77,.96,r));
          float radius = length(p/vec2(.32+.235*fear,.62+.045*fear));
          iris = mix(ink,iris,smoothstep(.94,1.08,radius));
          float edge = min(min(vLid.x,1.-vLid.x),min(vLid.y,1.-vLid.y));
          iris = mix(ink,iris,smoothstep(.04,.13,edge));
          vec2 light = p-vec2(-side*.28,-.01+.19*fear);
          float gloss = (1.-smoothstep(.012,.086,length(light))) * (.39 + .44*fear);
          iris += vec3(gloss) + vec3(.035,.042,.060) * smoothstep(.02,.50,p.y);
          vec2 face = vec2((vEye.x + .118)*side,vEye.y+.035);
          vec2 uv = vec2((161.2-420.*face.x-38.*face.y)/346.,1.-(177.2-420.*face.y+38.*face.x)/361.);
          vec3 actual = texture2D(tedPortrait,uv).rgb;
          float animated = smoothstep(.02,.74,max(fear,blink));
          iris = mix(actual*1.06,iris,.10+.90*animated);
          iris = mix(ink,iris,smoothstep(.005,.055,edge));
          gl_FragColor = vec4(iris,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const cornea = mesh(lid, g, mat, 'Iris, pupil and cornea');
    function set(fear, blink, look) {
      uniforms.fear.value = fear;
      uniforms.blink.value = blink;
      uniforms.gaze.value = side * look * 0.011 - 0.003;
      const open = 1 - blink;
      for (let j = 0; j <= cols; j++) {
        const u = (2 * j) / cols - 1,
          x = 0.118 + 0.061 * u;
        const shape = Math.pow(max(0, 1 - u * u), 0.66);
        const line = 0.035 + u * (0.015 - 0.009 * fear);
        const upper = (0.025 + 0.023 * fear) * shape;
        const lower = (0.037 + 0.006 * fear) * shape;
        for (let i = 0; i <= rows; i++) {
          const v = i / rows,
            k = i * (cols + 1) + j;
          const y = line + mix(-0.009 * shape, mix(-lower, upper, v), open);
          const depth = 0.002 + shape * (0.003 + 0.01 * open * 4 * v * (1 - v));
          position.setXYZ(k, side * x, y, frontAt(x, y) - depth);
        }
      }
      position.needsUpdate = true;
      g.computeVertexNormals();
    }
    return { lid, cornea, set };
  }

  function face(parent, fur, detail) {
    const head = group(parent, 'Ted • head');
    const coat = portraitCoat(fur);
    const shell = normals(surface(104, 64, faceSurface), 104);
    register(shell, (x, y, z, i) => {
      const angle = abs(((i % 105) / 104 - 0.5) * TAU);
      const edge = 1 - ease(0.9, 1.58, angle);
      const crown = 1 - ease(0.22, 0.263, y);
      const cheek = 1 - ease(0.26, 0.321, abs(x));
      return [x, y, edge * crown * cheek];
    });
    // A morph target moves the lower cheek and chin down with the open mouth.
    const lowered = shell.attributes.position.clone();
    for (let i = 0; i < lowered.count; i++) {
      const weight =
        ease(-0.155, -0.24, lowered.getY(i)) *
        (1 - ease(0.03, 0.18, abs(lowered.getX(i)))) *
        ease(0.015, -0.12, lowered.getZ(i));
      lowered.setY(i, lowered.getY(i) - 0.031 * weight);
      lowered.setZ(i, lowered.getZ(i) - 0.008 * weight);
    }
    shell.morphAttributes.position = [lowered];
    const cheeks = mesh(head, shell, coat, 'Ted • sculpted muzzle and cheeks');
    const hairs = batch(head, detail, 'Whiskers');
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const x = 0.128 - 0.011 * i,
          y = -0.095 - 0.011 * i;
        hairs.line(
          [
            [side * x, y, frontAt(x, y) - 0.001],
            [side * (x + 0.079), y - 0.011 * i, -0.286],
            [side * (0.286 - 0.015 * i), y - 0.006 - 0.014 * i, -0.27],
            [side * (0.397 - 0.026 * i), y - 0.006 - 0.019 * i, -0.214 + 0.009 * i],
          ],
          0.00098,
          0xe0e0e1,
          8,
        );
      }
    }
    hairs.finish();
    const jaw = group(head, 'Jaw');
    jaw.position.set(0, -0.149, -0.252);
    const mouth = batch(jaw, detail, 'Tongue, teeth and lower lip');
    mouth.oval(0, -0.086, 0.056, 0.074, 0.068, 0.076, 0x767786);
    mouth.oval(0, -0.055, 0.004, 0.066, 0.064, 0.04, 0x261e28, 0, 0, 0, 22);
    mouth.oval(0, -0.06, -0.009, 0.06, 0.061, 0.036, 0x491e2a, 0, 0, 0, 20);
    mouth.oval(0, -0.046, -0.019, 0.054, 0.046, 0.031, 0x29131e, 0, 0, 0, 16);
    mouth.oval(0, -0.097, -0.033, 0.037, 0.017, 0.017, 0xc6737d, 0, 0, 0, 16);
    mouth.oval(0, -0.122, 0.021, 0.057, 0.015, 0.026, 0x72717a);
    for (const s of [-1, 1]) {
      mouth.add(
        new T.ConeGeometry(0.007, 0.024, 9).rotateZ(PI + s * 0.1).translate(s * 0.038, -0.028, -0.045),
        0xeee6d6,
      );
      mouth.add(new T.ConeGeometry(0.005, 0.012, 8).translate(s * 0.045, -0.107, -0.042), 0xe5dfd4);
    }
    mouth.finish();
    const ears = [ear(head, -1, coat), ear(head, 1, coat)];
    const eyes = [eye(head, -1), eye(head, 1)];
    return { head, ears, eyes, jaw, cheeks };
  }

  function collar(parent, collarMat, gold, detail) {
    const band = group(parent, 'Collar');
    const g = new T.CylinderGeometry(0.198, 0.205, 0.065, 36, 1, true).scale(1, 1, 0.93);
    mesh(band, g, collarMat, 'Textile band');
    const trim = batch(band, gold, 'Piping');
    for (const s of [-1, 1])
      trim.add(
        new T.TorusGeometry(s < 0 ? 0.205 : 0.198, 0.005, 6, 36)
          .rotateX(PI / 2)
          .scale(1, 1, 0.93)
          .translate(0, s * 0.033, 0),
        0xe99d22,
      );
    trim.finish();
    const bell = group(band, 'Bell');
    bell.position.set(0, -0.012, -0.186);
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
    const shade = (x, y, z) => blend(0x626874, 0x868b97, 0.49 - 0.41 * z + 0.07 * y);
    paw.oval(0, 0.002, 0.004, 0.076, 0.062, 0.087, shade);
    paw.oval(0, -0.051, 0.01, 0.041, 0.015, 0.035, 0x633d46);
    paw.oval(0, -0.056, 0.014, 0.036, 0.013, 0.032, 0x845660);
    for (let to = -1.5; to <= 1.5; to++) {
      const x = to * 0.032,
        z = -0.068 + abs(to) * 0.012;
      paw.oval(x, -0.005, z, 0.028, 0.044, 0.046, shade, 0, -to * 0.12, 0, 10);
      paw.oval(x, -0.046, z - 0.007, 0.014, 0.009, 0.018, 0x624450, 0, 0, 0, 8);
      paw.oval(x, -0.05, z - 0.006, 0.011, 0.007, 0.015, 0x8e5c67, 0, 0, 0, 8);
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
    const { phase, stationary, span, travel, low, leap, jump, pitch, hip, chest, lean, look } = pose;
    const theta = (phase + 1 - offset + (pose.runner ? 1e-8 : 0)) % 1,
      stance = travel / span;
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
      paw[1] = -travel / 2 + theta * span;
      paw[2] = 0;
      paw[3] = 0;
    } else {
      const swing = (theta - stance) / (1 - stance);
      curve(back ? hindArc : foreArc, swing, paw);
      paw[1] += (travel - 0.37) * 0.5 * (1 - ease(0, 0.24, swing) - ease(0.74, 1, swing));
    }

    // In the runner the last forefoot extension feeds directly into the
    // first support phase. Both hind feet push off together, independently
    // of the stride phase at which the player launched the jump.
    if (pose.runner && jump >= 0) {
      const push = ease(0, .18, jump);
      const fold = ease(.17, .48, jump) * (1 - ease(.53, .88, jump));
      const reach = ease(.68, .98, jump);
      if (back) {
        paw[1] = .08 + .34 * push - .3 * fold - .39 * reach;
        paw[2] = .14 * push + .09 * fold + .08 * reach;
        paw[3] = -1.26 * push + .17 * fold + .35 * reach;
      } else {
        paw[1] = -.19 - .16 * push + .29 * fold + (.35 - travel / 2) * reach;
        paw[2] = .085 * (1 - reach) + .12 * fold + (offset > .5 ? .055 * reach : 0);
        paw[3] = -.31 * (1 - reach) - .67 * fold;
      }
    }
    if (pose.runner && low) {
      // The wrists fold under the chest, then the hocks trail behind it.
      const fold = back ? pose.hindLow : low;
      paw[1] = mix(paw[1], back ? .294 : .076, fold);
      paw[2] = mix(paw[2], back ? .022 : .005, fold);
      paw[3] = mix(paw[3], back ? -.38 : -.09, fold);
    }
    const arch = sin(max(0, jump) * PI);
    const reach = back ? 0.45 - 0.28 * arch + 0.11 * pitch : -0.31 + 0.21 * arch + 0.15 * pitch;
    const ankle = mix(paw[3], back ? -1.31 : -0.3 - 0.83 * arch, leap);
    const lifted = mix(paw[2], (back ? 0.16 : 0.11) + 0.09 * arch, leap);
    let footX =
      s * (sideOffset + (back ? 0.026 : 0.004)) +
      (back ? -0.036 : 0.182) * look +
      s * lifted * (back ? 0.05 : 0.19) +
      lean * 0.031 +
      low * s * 0.032;
    const footY = 0.068 + max(0.065 * abs(sin(ankle)), lifted * (1 - 0.41 * low));
    let footZ = (back ? 0.232 : -0.25) + mix(paw[1], reach, leap);
    // Keep the planted toe on the same plank across a speed or gaze change.
    const contact = Math.floor(pose.stride - offset + 1e-8);
    if (theta < stance && !stationary && !leap && !pose.offGround) {
      // Store the point on the track, not in Ted's rotating frame. A
      // sideways stride reaches towards the new lane before taking weight.
      const { x, c, sn } = pose;
      if (leg.planted === contact && pose.advancing) {
        const dx = leg.floorX - x, dz = leg.floorZ + pose.distance;
        footX = dx * c - dz * sn;
        footZ = dz * c + dx * sn;
      } else {
        footX += pose.reachX * (1 - 2 * theta / stance);
        leg.floorX = x + c * footX + sn * footZ;
        leg.floorZ = c * footZ - sn * footX - pose.distance;
      }
      leg.planted = contact;
    } else leg.planted = null;
    footX += pose.slip * s * .091 * (1 + sin(phase * TAU + offset * 6));
    if (!pose.runner || leg.planted === null) footX += pose.impact * s * .034;
    footZ += pose.slip * .13 * cos(phase * TAU + offset * 6);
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
      this.tail = sweep(this.body, fur, 'Soft tail', 20, 44, tailFur);
      this.ready = portraitTexture().ready;
      this.legs = contacts.map((_, i) => leg(this.body, i, fur, detail));
      Object.assign(
        this,
        face(this.body, fur, detail),
        collar(this.body, this.collarMaterial, gold, detail),
      );
      this.update(0, { idle: true });
    }

    setCollarVisible(visible) {
      this.band.visible = Boolean(visible);
    }

    setCollar(color) {
      this.collarMaterial.color.set(color);
    }

    update(dt, state = {}) {
      const { speed = 6.3, jump = -1, duck = -1, idle = false, caught = false } = state;
      const stationary = idle || caught;
      const { landing = 0, bank = 0, slip = 0, proud = 0, near = 0 } = state;
      // Other games own their pose clocks and still supply a timed duck.
      // Only Tedple Run supplies the model's exact tuck and rail amounts.
      const runner = Number.isFinite(state.tuck);
      const tuck = runner
        ? max(clamp(state.tuck), clamp(state.rail || 0))
        : duck < 0 ? 0 : ease(0, 0.2, duck) * (1 - ease(0.76, 1, duck));
      const glide = runner && (state.sliding || tuck > 0);
      const offGround = runner && (jump >= 0 || glide);
      const impact = sin(PI * landing) * (1 - landing * .4) * (runner ? 1 - tuck : 1);
      const hindImpact = runner && landing ? sin(PI * clamp((.78 - landing) / .78)) * (1 - tuck) : impact;
      const stumble = clamp(state.stumble || 0);
      const lean = max(-1, min(1, state.lean || 0));
      const look = caught ? (state.look < 0 ? -1 : 1) :
        offGround ? 0 : max(-1, min(1, state.look || 0)) * (1 - tuck);
      // The turn and the expression are separate, so Ted can give the
      // vacuum a long, unimpressed stare before he realises it is moving.
      const turn = abs(look);
      const panic = clamp(state.panic ?? turn);
      const pace = clamp((speed - 4.5) / 4.5);
      const sprint = clamp((speed - 9) / 6.6);
      const frequency = 2.5 + 0.96 * pace + 1.09 * sprint;
      const span = max(1.52, speed / frequency);
      const x = runner ? state.x || 0 : 0;
      const sideSpeed = dt > 0 ? (x - (this.laneX ?? x)) / dt : 0;
      this.laneX = x;
      const travel = (0.37 + 0.25 * sprint + 0.035 * pace) / Math.hypot(1, sideSpeed / max(1, speed));
      this.distance = Number.isFinite(state.distance)
        ? state.distance
        : (this.distance || 0) + (stationary ? 0 : speed * dt);
      this.time += dt;
      const t = this.time,
        old = this.stride;
      // Land/rise each have one sound of their own. Restart on the right
      // forepaw, so the next counted marker is a genuinely new footfall.
      const touchDown = runner && this.offGround && !offGround;
      // Align under cover of the folded pose, never snap feet on the rise.
      if (touchDown || (offGround && (tuck === 1 || jump > .45))) {
        this.stride = Math.floor(old) + contacts[2];
      } else if (!stationary && !offGround) this.stride += dt * frequency;
      this.offGround = offGround;
      this.phase = this.stride % 1;
      this.contacts = 0;
      if (!stationary && jump < 0 && !glide && !touchDown) {
        for (const mark of contacts) {
          this.contacts += Math.floor(this.stride - mark + 1e-8) - Math.floor(old - mark + 1e-8);
        }
      }
      const phase = this.phase,
        a = phase * TAU,
        step = stationary ? 0 : runner ? 1 - tuck : 1;
      const breath = sin(t * (caught ? 11 : 2.75)) * (stationary ? 0.009 : 0.003);
      const flinch = stumble * sin(t * 50);
      const low = caught ? 0.73 : tuck;
      const hindLow = runner ? low * low : low;
      const leap = jump < 0 ? 0 : ease(0, 0.13, jump) * (1 - ease(0.83, 1, jump));
      const pitch = leap * cos(jump * PI) * (1 + .24 * sprint) - impact * .34;
      const extend = step * (1 - leap) * cos(a - 2.42);
      const bob = -0.036 * cos(2 * a - 1.56) * step * (1 - 0.66 * low) * (1 - leap) + breath;
      const sway = 0.013 * sin(a) * step;
      const rocking = 0.024 * step * cos(a - 0.35) * (1 - leap);
      const crouch = 0.175 * low + 0.053 * stumble + .066 * impact + .031 * abs(bank);
      const rearCrouch = crouch + .175 * (hindLow - low) + .066 * (hindImpact - impact);
      this.hipLean = runner ? mix(this.hipLean || 0, lean, 1 - Math.exp(-dt * 16)) : lean;
      // A slight three-quarter stance keeps the foreleg silhouette readable
      // from the chase camera even when the head is facing forwards.
      const twist = look + 0.64 * (1 - turn) * step;
      const hip = {
        x: -0.038 * twist - sway * 0.6 - 0.031 * this.hipLean,
        y: 0.451 + bob - rocking - 0.059 * pitch - rearCrouch * 0.83,
        z: 0.222 + 0.049 * extend,
      };
      const chest = {
        x: 0.116 * twist + sway + 0.043 * lean,
        y: 0.438 + bob + rocking + 0.08 * pitch - crouch,
        z: -0.245 - 0.048 * extend + 0.037 * turn,
      };
      const neckX = chest.x + 0.078 * look + 0.019 * lean;
      const neckY = chest.y + 0.159 + 0.054 * turn - 0.103 * low + .042 * proud * (runner ? 1 - low : 1);
      const neckZ = chest.z - 0.106 + 0.048 * turn;
      const middleY = (chest.y + hip.y) * 0.5 - 0.018 * extend + 0.018;
      this.trunk.bend([
        [neckX, neckY + 0.035, neckZ - 0.109, 0.006, 0.012],
        [neckX, neckY - 0.004, neckZ - 0.063, 0.174, 0.167],
        [neckX - 0.023 * look, neckY - 0.058, neckZ - 0.017, 0.205, 0.202],
        [chest.x, chest.y + 0.037, chest.z, 0.225, 0.234 - 0.033 * low],
        [chest.x * 0.72, chest.y - 0.002, chest.z * 0.67, 0.222, 0.232 - 0.033 * low],
        [sway, middleY, 0.006, 0.204 - 0.015 * extend, 0.212 - 0.019 * extend - 0.031 * low],
        [hip.x, hip.y + 0.006, hip.z * 0.71, 0.234, 0.234 - 0.027 * low],
        [hip.x, hip.y + 0.011, hip.z + 0.045, 0.235, 0.229 - 0.022 * low],
        [hip.x, hip.y + 0.014, hip.z + 0.146, 0.198, 0.183],
        [hip.x, hip.y + 0.021, hip.z + 0.214, 0.114, 0.103],
        [hip.x, hip.y + 0.025, hip.z + 0.237, 0.001, 0.001],
      ]);
      const pose = {
        phase,
        stationary,
        span,
        travel,
        low, hindLow, runner, offGround, x,
        c: runner ? cos(this.root.rotation.y) : 1,
        sn: runner ? sin(this.root.rotation.y) : 0,
        reachX: sideSpeed * travel / (2 * max(1, speed)),
        leap: runner ? 0 : leap,
        jump,
        pitch,
        hip,
        chest,
        lean,
        look: twist,
        distance: this.distance,
        stride: this.stride,
        slip, bank, impact,
        advancing: dt > 0,
      };
      for (const leg of this.legs) moveLeg(leg, pose);

      const bodyTwist = -0.46 * look;
      const yaw = -2.68 * look - 0.117 * lean + 0.039 * sin(a) * step;
      const headY = neckY + 0.123 + 0.057 * turn - 0.118 * low - 0.011 * rocking + 0.009 * flinch;
      this.head.position.set(
        neckX + 0.091 * look + 0.008 * flinch,
        glide ? max(.313, headY) : headY,
        neckZ - 0.106 + 0.109 * turn - 0.031 * low,
      );
      this.head.rotation.set(
        0.03 + 0.198 * turn - 0.122 * low + 0.086 * pitch + 0.025 * sin(a - 0.8) * step,
        yaw,
        -0.127 * look - 0.09 * lean + 0.072 * flinch - .083 * bank + .14 * slip * sin(22 * t),
        'YXZ',
      );
      this.band.position.set(neckX + 0.01 * look, neckY - 0.025 + 0.037 * low, neckZ - 0.005);
      this.band.rotation.set(
        -0.56 + 0.18 * turn - 0.24 * low,
        bodyTwist - 1.73 * look,
        -0.03 * look,
        'YXZ',
      );
      this.bell.rotation.set(
        0.41 + 0.39 * low - 0.22 * step * cos(a - 1.16) - 0.17 * turn,
        0.097 * sin(a),
        0.25 * sin(a - 0.62) * step + 0.2 * lean + 0.14 * look,
      );

      const startle = ease(0.05, 0.78, panic);
      const blinkAt = (t + 0.81) % 3.76;
      const blink = 1 - ease(0.005, 0.094, abs(blinkAt - 0.092));
      // Keep the eyes open through both parts of the shoulder look, even
      // when the idle blink countdown lands exactly on the first turn.
      const blinkAmount = blink * (1 - startle) * (1 - ease(0.1, 0.48, turn));
      const frightened = max(startle, stumble, state.alert || 0);
      const earsLow = runner ? 1 - (1 - low) ** 2 : low;
      for (let i = 0; i < 2; i++) {
        const side = i ? 1 : -1,
          eye = this.eyes[i];
        const ear = this.ears[i];
        const twitch = 0.078 * sin(t * 34 + i) * ease(0.8, 0.97, sin(t * 3 + i));
        ear.rotation.set(
          0.018 + 0.72 * frightened + 0.96 * earsLow + 0.066 * sin(a + i * 0.42) * step + twitch,
          -side * 0.056 - 0.153 * look,
          -side * (0.02 + 0.56 * frightened + 0.55 * earsLow + 0.023 * cos(a)) + 0.056 * flinch,
        );
        eye.set(frightened, blinkAmount, look);
      }
      this.cheeks.morphTargetInfluences[0] = frightened;
      this.jaw.visible = frightened > 0.095;
      this.jaw.scale.y = 0.03 + (0.92 + 0.08 * step * sin(a + 0.56)) * frightened;
      this.jaw.scale.x = 0.6 + 0.41 * frightened;

      // The heavier base trails the hips. The five distal sections curl in
      // delayed succession, keeping the tail on the far side of the face.
      const wag = sin(t * (idle ? 1.27 : 3.32) - 0.72);
      const tailSide = -0.98 * look - 0.47 * (1 - turn) + 0.16 * wag - 0.14 * lean;
      const tx = hip.x,
        ty = hip.y + 0.117,
        tz = hip.z + 0.147;
      // Follow the hips, then tuck the tip before a barely legal entry.
      const tailLow = runner ? ease(.35, 1, low) : low;
      const rise = (stationary ? 0.78 : 0.9) - 0.865 * tailLow +
        (.35 * near + .19 * proud) * (runner ? 1 - low : 1);
      const wave = (0.052 * step * sin(a - 1.0) + 0.025 * sin(t * 2.2)) * (1 - 0.9 * low);
      this.tail.bend([
        [tx, ty, tz, 0.082, 0.078],
        [tx + 0.07 * tailSide, ty + 0.086 * rise, tz + 0.108, 0.096, 0.092],
        [tx + 0.18 * tailSide, ty + 0.178 * rise + wave * 0.45, tz + 0.202, 0.101, 0.098],
        [tx + 0.31 * tailSide, ty + 0.291 * rise + wave * 0.75, tz + 0.232, 0.099, 0.097],
        [tx + 0.354 * tailSide + 0.037 * wag, ty + 0.404 * rise + wave, tz + 0.201, 0.096, 0.095],
        [tx + 0.25 * tailSide + 0.053 * wag, ty + 0.483 * rise + wave, tz + 0.141, 0.092, 0.091],
        [tx + 0.12 * tailSide + 0.07 * wag, ty + 0.493 * rise + wave, tz + 0.088, 0.08, 0.081],
        [tx + 0.085 * tailSide + 0.085 * wag, ty + 0.477 * rise + wave, tz + 0.059, 0.056, 0.056],
        [tx + 0.065 * tailSide + 0.09 * wag, ty + 0.463 * rise + wave, tz + 0.041, 0.001, 0.001],
      ]);
    }
  }

  // Byte-for-byte copy of assets/cast/ted.webp for offline WebGL.
  const portraitData =
    'data:image/webp;base64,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';

  // Decode while the menu is visible, before the first close-up.
  if (window.Image) portraitTexture();
  window.TedCat = TedCat;
})();
