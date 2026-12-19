// Original laboratory fixtures. All signs and material maps are drawn locally.
((root) => {
  'use strict';
  const T = root.THREE,
    { V } = root.PurrGame,
    PI = Math.PI;
  const unit = new T.BoxGeometry(),
    quad = new T.PlaneGeometry(),
    disk = new T.CylinderGeometry(1, 1, 1, 40);
  const add = (p, m, x = 0, y = 0, z = 0) => {
    p.add(m);
    m.position.set(x, y, z);
    return m;
  };
  const group = (p, ...v) => add(p, new T.Group(), ...v);
  const mesh = (p, g, m, ...v) => add(p, new T.Mesh(g, m), ...v);
  const box = (p, m, x, y, z, w, h, d) => {
    const a = mesh(p, unit, m, x, y, z);
    a.scale.set(w, h, d);
    return a;
  };
  const cyl = (p, m, x, y, z, r, h) => {
    const a = mesh(p, disk, m, x, y, z);
    a.scale.set(r, h, r);
    return a;
  };
  const plane = (p, m, x, y, z, w, h, floor = false) => {
    const a = mesh(p, quad, m, x, y, z);
    a.scale.set(w, h, 1);
    if (floor) a.rotation.x = -PI / 2;
    return a;
  };
  const ring = (p, m, x, y, z, r, t) => {
    const a = mesh(p, new T.TorusGeometry(r, t, 6, 48), m, x, y, z);
    a.rotation.x = -PI / 2;
    return a;
  };
  const lite = (color, o) => new T.MeshBasicMaterial({ color, ...o });
  const lit = (color, o) => new T.MeshPhongMaterial({ color, shininess: 18, specular: 0x243138, ...o });
  function paint(w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    fn(c.getContext('2d'), w, h);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }
  function label(w, h, fn) {
    return lite(0xffffff, { map: paint(w, h, fn), transparent: true, depthWrite: false });
  }
  const mat = {
    steel: lit(0x526975),
    frame: lit(0x24343c),
    black: lit(0x111c22),
    white: lit(0xd7e4e5),
    gold: lit(0xffbd49),
    ice: lite(0x57ecff),
    orange: lite(0xff813e),
    lit: lite(0xf1feff),
    green: lite(0x73ffbb),
    red: lite(0xff7853),
    glass: lit(0x75b2c5, {
      transparent: true,
      opacity: 0.21,
      depthWrite: false,
      shininess: 64,
      side: T.DoubleSide,
    }),
  };
  const gradient = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [n, a] of [
      [0, 1],
      [0.28, 0.76],
      [0.62, 0.19],
      [1, 0],
    ])
      g.addColorStop(n, 'rgba(255,255,255,' + a + ')');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  function glow(p, x, y, z, w, h, color, opacity, flat = false) {
    const dark = color === 0;
    const m = lite(dark ? 0x081319 : color, {
      map: gradient,
      opacity,
      transparent: true,
      depthWrite: false,
      blending: dark ? T.NormalBlending : T.AdditiveBlending,
    });
    return plane(p, m, x, y, z, w, h, flat);
  }
  const mats = new Map();
  function surface(key, act = 0, width = 0, height = 0) {
    // Porcelain is one continuous target. Vary the painted tile grid, not
    // the mesh or hit area, and share the six sizes across all chapters.
    const columns = width >= 6 ? 4 : width >= 4.4 ? 3 : 2;
    const rowsOnPlate = height >= 4.25 ? 3 : 2;
    const id = key === 'plate' ? key + columns + 'x' + rowsOnPlate : key + act;
    if (mats.has(id)) return mats.get(id);
    const floor = key === 'floor',
      porcelain = key === 'plate',
      dark = key === 'gum' || key === 'ceiling';
    const map = paint(1024, 1024, (c, w, h) => {
      const color = porcelain
        ? '#f6faf9'
        : floor
          ? ['#96aaaf', '#6f8087', '#b3a895', '#72959b', '#847f9b', '#596987'][act]
          : dark
            ? '#263740'
            : ['#81959e', '#536370', '#97a099', '#48777b', '#645978', '#3d4c6b'][act];
      c.fillStyle = color;
      c.fillRect(0, 0, w, h);
      let seed = 28;
      const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      const cols = porcelain ? columns : floor ? 6 : dark ? 4 : 5,
        rows = porcelain ? rowsOnPlate : floor ? 6 : dark ? 4 : 4;
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++) {
          const a = w / cols,
            b = h / rows,
            x = a * i,
            y = b * j;
          c.fillStyle = 'rgba(14,41,57,' + rng() * (porcelain ? 0.024 : 0.13) + ')';
          c.fillRect(x, y, a, b);
          c.strokeStyle = porcelain ? '#a6babd' : '#172d37aa';
          c.lineWidth = porcelain ? 1.6 : 2.4;
          c.strokeRect(x, y, a, b);
          c.strokeStyle = '#ffffff46';
          c.lineWidth = 1.6;
          c.strokeRect(x + 2, y + 2, a - 4, b - 4);
          if (!floor)
            for (const xx of [x + 10, x + a - 10])
              for (const yy of [y + 10, y + b - 10]) {
                c.fillStyle = '#223842aa';
                c.beginPath();
                c.arc(xx, yy, porcelain ? 3 : 1.8, 0, 2 * PI);
                c.fill();
              }
          if (!floor && !porcelain && !dark) {
            c.fillStyle = '#18293045';
            c.fillRect(x + 19, y + b - 26, 27, 2);
            for (let n = 0; n < 6; n++) c.fillRect(x + 19 + n * 4.2, y + b - 21, rng() * 3, 5);
          }
        }
      if (dark) {
        c.fillStyle = '#050a1244';
        for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 3);
      }
      if (!porcelain) {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#05192585');
        g.addColorStop(0.18, '#132e4000');
        g.addColorStop(0.72, '#1b353800');
        g.addColorStop(1, '#03111f88');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      } else {
        for (let j = 0; j < 2; j++)
          for (let k = 0; k < 2; k++) {
            c.save();
            c.translate(j ? w : 0, k ? h : 0);
            c.scale(j ? -1 : 1, k ? -1 : 1);
            c.fillStyle = '#284750';
            c.fillRect(27, 26, 104, 10);
            c.fillRect(27, 26, 10, 104);
            c.restore();
          }
        c.fillStyle = '#668088';
        c.fillRect(423, 29, 178, 6);
        for (let n = 0; n < 3; n++) {
          c.beginPath();
          c.arc(491 + n * 21, 978, 5, 0, PI * 2);
          c.fill();
        }
      }
      for (let n = 0; n < 120000; n++) {
        c.fillStyle = rng() < 0.5 ? '#0000000f' : '#ffffff18';
        c.fillRect(rng() * w, rng() * h, 1, 1);
      }
    });
    const material = lit(0xffffff, {
      map,
      shininess: porcelain ? 32 : 10,
      emissive: porcelain ? 0x3a4241 : 0x050809,
    });
    mats.set(id, material);
    return material;
  }
  function stamp(c, x, y, r, color) {
    c.fillStyle = color;
    for (const [a, b, u, v] of [
      [-0.58, -0.15, 0.19, 0.24],
      [-0.23, -0.49, 0.2, 0.26],
      [0.23, -0.49, 0.2, 0.26],
      [0.58, -0.15, 0.19, 0.24],
      [0, 0.3, 0.48, 0.37],
    ]) {
      c.beginPath();
      c.ellipse(x + a * r, y + b * r, r * u, r * v, a * 0.45, 0, 2 * PI);
      c.fill();
    }
  }
  function sign(id, name, act) {
    return label(512, 768, (c, w, h) => {
      c.fillStyle = '#e6eee9';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#122d38';
      c.fillRect(0, 0, w, 85);
      c.fillStyle = 'white';
      c.font = 'bold 26px Arial';
      c.fillText('I · A · H     /     0' + (act + 1), 32, 53);
      stamp(c, 454, 43, 31, '#a4f4fa');
      c.fillStyle = '#142e38';
      c.textAlign = 'center';
      c.font = 'bold 376px Arial';
      c.fillText(String(id).padStart(2, '0'), 252, 426, 473);
      c.fillRect(29, 476, 454, 6);
      c.font = 'bold 37px Arial';
      c.fillText(name.toUpperCase(), 256, 556, 450);
      c.font = 'bold 24px Consolas';
      c.fillText(
        ['KERAMIKHALLE', 'WASCHKÜCHE', 'KÜCHENDIENST', 'LUFTPOST', 'LICHTARCHIV', 'NACHTSCHICHT'][act],
        256,
        610,
      );
      for (let i = 0; i < 77; i++) c.fillRect(28 + 6 * i, 664, 1 + ((i * 43) % 5), 59);
    });
  }
  const canLabel = lit(0xffffff, {
    map: paint(1024, 384, (c, w, h) => {
      c.fillStyle = '#fa6a2d';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate(((i + 0.5) * w) / 3, 184);
        c.fillStyle = '#fff3d9';
        c.beginPath();
        c.moveTo(-111, -60);
        c.quadraticCurveTo(-27, -154, 64, -60);
        c.quadraticCurveTo(-27, 34, -111, -60);
        c.fill();
        c.beginPath();
        c.moveTo(51, -60);
        c.lineTo(105, -111);
        c.lineTo(105, -9);
        c.fill();
        c.fillStyle = '#152d37';
        c.beginPath();
        c.arc(-68, -64, 8, 0, PI * 2);
        c.fill();
        c.textAlign = 'center';
        c.font = '900 74px Arial';
        c.fillText('MAMPF', 0, 84);
        c.font = 'bold 29px Consolas';
        c.fillText('LACHS · 400 G', 0, 126);
        c.restore();
      }
    }),
  });
  function can(parent) {
    const a = group(parent);
    // The lip and pull tab also fit inside the model's 19 × 20 cm half-extents.
    cyl(a, canLabel, 0, 0, 0, 0.184, 0.35);
    for (const d of [-1, 1]) {
      cyl(a, mat.steel, 0, 0.183 * d, 0, 0.19, 0.026);
      ring(a, mat.white, 0, 0.194 * d, 0, 0.183, 0.006);
    }
    ring(a, mat.frame, 0, 0.194, -0.053, 0.043, 0.006);
    return a;
  }
  function portalShape() {
    const p = new T.Shape();
    p.moveTo(-0.805, -0.74);
    p.bezierCurveTo(-0.805, -1.1, -0.61, -1.13, 0, -1.13);
    p.bezierCurveTo(0.61, -1.13, 0.805, -1.1, 0.805, -0.74);
    p.lineTo(0.805, 0.78);
    p.bezierCurveTo(0.805, 1.22, 0.78, 1.29, 0.62, 1.19);
    p.lineTo(0.35, 1.03);
    p.quadraticCurveTo(0, 1.135, -0.35, 1.03);
    p.lineTo(-0.62, 1.19);
    p.bezierCurveTo(-0.78, 1.29, -0.805, 1.22, -0.805, 0.78);
    p.closePath();
    return p;
  }
  const profile = portalShape(),
    points = profile.getSpacedPoints(230),
    curve = new T.CatmullRomCurve3(
      points.slice(0, -1).map((p) => V(p.x, p.y, 0)),
      true,
    );
  const rimGeo = new T.TubeGeometry(curve, 200, 0.039, 7, true),
    coreGeo = new T.TubeGeometry(curve, 200, 0.011, 6, true);
  const faceGeo = new T.ShapeGeometry(profile, 24);
  function gate(parent, i) {
    const obj = group(parent),
      color = i ? 0xff7a28 : 0x13dafe;
    const glowMap = label(512, 640, (c) => {
      c.translate(256, 320);
      c.scale(204, -204);
      c.beginPath();
      points.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
      c.closePath();
      c.strokeStyle = '#ffffff';
      for (const [w, a] of [
        [0.46, 0.034],
        [0.38, 0.047],
        [0.27, 0.075],
        [0.18, 0.13],
        [0.11, 0.22],
        [0.07, 0.48],
      ]) {
        c.globalAlpha = a;
        c.lineWidth = w;
        c.stroke();
      }
    });
    glowMap.blending = T.AdditiveBlending;
    const edge = mesh(obj, rimGeo, lite(color), 0, 0, 0.036);
    mesh(obj, coreGeo, mat.lit, 0, 0, 0.076);
    const haze = plane(obj, glowMap, 0, 0, 0.047, 512 / 204, 640 / 204);
    haze.renderOrder = 3;
    const closed = label(320, 480, (c, w, h) => paintCover(c, w, h, false));
    function paintCover(c, w, h, alternate) {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, alternate ? (i ? '#672271' : '#13635a') : i ? '#82412a' : '#116179');
      g.addColorStop(1, '#0e1d27');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      stamp(c, 160, 227, 76, alternate ? (i ? '#eb83ff' : '#44ffc1') : i ? '#ffad72' : '#75f3ff');
      c.fillStyle = 'white';
      c.textAlign = 'center';
      c.font = 'bold 24px Consolas';
      c.fillText(i ? 'II' : 'I', 160, 351);
    }
    closed.map.repeat.set(1 / 1.68, 1 / 2.5);
    closed.map.offset.set(0.5, 0.47);
    closed.transparent = false;
    closed.depthWrite = true;
    const screen = mesh(obj, faceGeo, closed, 0, 0, 0.03);
    const target = new T.WebGLRenderTarget(480, 270, { depthBuffer: true, stencilBuffer: false });
    const projected = new T.ShaderMaterial({
      uniforms: { image: { value: target.texture } },
      vertexShader:
        'varying vec4 projected; void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);projected=gl_Position;}',
      fragmentShader:
        'uniform sampler2D image;varying vec4 projected;void main(){vec2 uv=.5+.5*projected.xy/projected.w;gl_FragColor=texture2D(image,uv);\n#include <colorspace_fragment>\n}',
    });
    const dots = [0, 1].slice(0, i + 1).map(() => mesh(obj, new T.SphereGeometry(0.044, 10, 8), mat.lit));
    const flecks = new T.BufferGeometry(),
      spark = new Float32Array(72 * 3);
    flecks.setAttribute('position', new T.BufferAttribute(spark, 3));
    const sparks = new T.Points(
      flecks,
      new T.PointsMaterial({
        size: 0.027,
        color,
        transparent: true,
        map: gradient,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    sparks.frustumCulled = false;
    obj.add(sparks);
    const light = add(parent, new T.PointLight(color, 0, 3.4, 1.7));
    let alternate = false;
    glowMap.color.setHex(i ? 0xff6006 : 0x00c8ff);
    function palette(enabled) {
      if (alternate === !!enabled) return;
      alternate = !!enabled;
      const hue = alternate ? (i ? 0xeb83ff : 0x44ffc1) : color;
      for (const paint of [edge.material, sparks.material, light]) paint.color.setHex(hue);
      glowMap.color.setHex(alternate ? hue : i ? 0xff6006 : 0x00c8ff);
      const canvas = closed.map.image;
      paintCover(canvas.getContext('2d'), canvas.width, canvas.height, alternate);
      closed.map.needsUpdate = true;
    }
    return {
      obj,
      screen,
      target,
      projected,
      closed,
      light,
      palette,
      cam: new T.PerspectiveCamera(),
      update(g, time, flash) {
        obj.visible = !!g;
        light.intensity = 0;
        if (!g) return;
        obj.position.copy(g.pos);
        obj.quaternion.setFromRotationMatrix(g.matrix);
        light.position.copy(g.pos).addScaledVector(g.n, 0.54);
        light.intensity = 2.8 + flash * 7;
        glowMap.opacity = 0.83 + 0.12 * Math.sin(time * 2.5) + flash * 0.61;
        for (let j = 0; j < 72; j++) {
          const life = (time * (0.78 + (j % 5) * 0.22) + 0.61 * j) % 1;
          const p = points[Math.floor(((time * 0.033 + j * 0.7289) % 1) * (points.length - 1))];
          const radius = 1 + life * life * (0.095 + flash * 0.19);
          spark[3 * j] = p.x * radius;
          spark[3 * j + 1] = p.y * radius;
          spark[3 * j + 2] = 0.069 + life * life * (0.06 + flash * 0.23);
        }
        flecks.attributes.position.needsUpdate = true;
        sparks.material.size = 0.04 + flash * 0.055;
        dots.forEach((m, k) => {
          m.position.copy(curve.getPoint((1e3 + (i ? -1 : 1) * time * 0.11 + 0.063 * k) % 1));
          m.position.z = 0.089;
        });
      },
    };
  }
  // Bake static instances into a few material batches. Avoid per-tile draw calls on mobile.
  function bake(parent) {
    parent.updateMatrixWorld(true);
    const batches = new Map();
    parent.traverse((m) => {
      if (!m.isMesh || m.material.transparent) return;
      if (!batches.has(m.material)) batches.set(m.material, []);
      batches.get(m.material).push(m);
    });
    for (const [mat, list] of batches) {
      if (list.length < 3) continue;
      const p = [],
        n = [],
        u = [],
        idx = [];
      for (const m of list) {
        const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
        const offset = p.length / 3;
        for (let i = 0; i < (g.index ? g.index.count : g.attributes.position.count); i++)
          idx.push(offset + (g.index ? g.index.array[i] : i));
        p.push(...g.attributes.position.array);
        n.push(...g.attributes.normal.array);
        u.push(...g.attributes.uv.array);
        g.dispose();
        m.removeFromParent();
      }
      const g = new T.BufferGeometry();
      for (const [attr, arr, d] of [
        ['position', p, 3],
        ['normal', n, 3],
        ['uv', u, 2],
      ])
        g.setAttribute(attr, new T.Float32BufferAttribute(arr, d));
      g.setIndex(idx);
      mesh(parent, g, mat);
    }
  }
  root.PurrArt = {
    add,
    group,
    mesh,
    box,
    cyl,
    plane,
    ring,
    lit,
    lite,
    paint,
    label,
    mat,
    glow,
    surface,
    stamp,
    sign,
    can,
    gate,
    bake,
    curve,
    rimGeo,
    gradient,
    unit,
    quad,
    disk,
    canLabel,
    mats,
  };
})(window);
