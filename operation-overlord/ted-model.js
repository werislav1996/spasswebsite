// Local +Z points towards Ted's nose. The game adapter handles world yaw and ground height.
const T = window.THREE;
const { sin, cos, PI, sqrt, abs, max, min } = Math;
const V = (...p) => new T.Vector3(...p);
const limit = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, u) => a + (b - a) * u;
const smooth = (x) => {
  x = limit(x);
  return x * x * (3 - 2 * x);
};
const interval = (x, a, b) => smooth((x - a) / (b - a));
const sides = [-1, 1];
const fur = 0x77787c,
  charcoal = 0x43434b,
  silver = 0xaba9a5,
  cream = 0xd6d0c2,
  black = 0x171920;
const coat = 0x61633b,
  canvas = 0x878257,
  green = 0x42472f,
  hide = 0x583923,
  edge = 0x352820,
  brass = 0xc19b56,
  steel = 0x888d87;

// Static details on the same joint share a draw call. Cache the finished geometry for retries.
const library = new Map();
const matte = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, side: T.DoubleSide });
const pile = matte.clone();
pile.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec3 coatPoint;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncoatPoint=position;');
  shader.fragmentShader =
    'varying vec3 coatPoint;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
    vec3 q=coatPoint*vec3(290.,103.,231.);
    float grain=fract(sin(dot(floor(q),vec3(13.13,71.49,29.83)))*15223.72);
    diffuseColor.rgb*=.86+.28*grain;
    diffuseColor.rgb+=vec3(.035,.034,.03)*pow(max(0.,1.-abs(dot(normalize(vNormal),normalize(vViewPosition)))),3.);
    `
    );
};
const metal = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.49,
  metalness: 0.32,
  side: T.DoubleSide,
});
const eyes = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.22 });
// Retain the original fur and facial shading. Only the field kit receives
// webbing, leather creases and a worn enamel finish in each joint's local space.
const kitCloth = matte.clone(), enamel = metal.clone();
function pattern(surface, steel) {
  surface.customProgramCacheKey = () => steel ? 'ted-steel' : 'ted-cloth';
  surface.onBeforeCompile = (shader) => {
    shader.vertexShader = 'varying vec3 localKit;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nlocalKit=position;'
    );
    const weave = `
      float thread=sin(kit.x*1230.+kit.y*1254.)*sin(kit.z*1213.-kit.y*887.);
      float crease=.064*sin(72.*kit.z+24.*kit.x+sin(39.*kit.y));
      float leather=smoothstep(.022,.064,diffuseColor.r-diffuseColor.g);
      diffuseColor.rgb*=1.+crease+detail*(.142*thread+.15*grain*leather);`;
    const paint = `
      float scoring=sin(710.*kit.y+220.*kit.z+6.*sin(41.*kit.x));
      float abrasion=step(.91,scoring)*step(.23,grain);
      diffuseColor.rgb*=.95+detail*(.19*grain+.6*abrasion);
      diffuseColor.rgb+=detail*.049*abrasion;`;
    shader.fragmentShader = 'varying vec3 localKit;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
      vec3 kit=localKit;
      float detail=1.-smoothstep(.0014,.009,length(fwidth(kit)));
      float grain=fract(sin(dot(floor(kit*622.),vec3(72.19,13.91,36.17)))*7531.65)-.5;
      ${steel ? paint : weave}`
    );
  };
}
pattern(kitCloth, false);
pattern(enamel, true);
const finishes = { matte, pile, metal, eyes };
function joint(parent, name, x = 0, y = 0, z = 0) {
  const n = new T.Group();
  n.name = name;
  n.position.set(x, y, z);
  parent.add(n);
  return n;
}
function assembly() {
  const sets = new Map();
  function add(node, g, col, x = 0, y = 0, z = 0, rot = [], finish = 'matte') {
    const key = node.name + ':' + finish;
    if (!sets.has(key)) sets.set(key, { node, finish, points: [], normals: [], colors: [], indices: [] });
    if (library.has(key)) {
      g.dispose();
      return;
    }
    const b = sets.get(key),
      offset = b.points.length / 3;
    const p = g.attributes.position,
      n = g.attributes.normal;
    const quat = new T.Quaternion().setFromEuler(new T.Euler(...rot)),
      pos = V(),
      normal = V();
    const color = new T.Color();
    for (let j = 0; j < p.count; j++) {
      pos.fromBufferAttribute(p, j);
      if (typeof col === 'function') col(color, pos, j);
      else color.setHex(col);
      pos.applyQuaternion(quat);
      normal.fromBufferAttribute(n, j).applyQuaternion(quat);
      b.points.push(pos.x + x, pos.y + y, pos.z + z);
      b.normals.push(normal.x, normal.y, normal.z);
      b.colors.push(color.r, color.g, color.b);
    }
    if (g.index) for (const i of g.index.array) b.indices.push(i + offset);
    else for (let i = 0; i < p.count; i++) b.indices.push(offset + i);
    g.dispose();
  }
  function ell(node, c, x, y, z, rx, ry, rz, rot = [], f = 'matte', seg = 16) {
    add(
      node,
      new T.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.68))).scale(rx, ry, rz),
      c,
      x,
      y,
      z,
      rot,
      f
    );
  }
  function box(node, c, x, y, z, w, h, d, rot = [], f = 'matte') {
    add(node, new T.BoxGeometry(w, h, d), c, x, y, z, rot, f);
  }
  function cyl(node, c, x, y, z, r, h, rot = [], f = 'metal', r2 = r) {
    add(node, new T.CylinderGeometry(r, r2, h, 20), c, x, y, z, rot, f);
  }
  function path(node, c, points, r, f = 'matte') {
    const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)));
    const g = new T.TubeGeometry(curve, Math.max(4, points.length * 2), r, 6, false);
    add(node, g, c, 0, 0, 0, [], f);
  }
  function profile(node, rows, c, f = 'matte', seg = 36, shape = null) {
    const positions = [],
      indices = [];
    for (const [j, [y, w, d, z = 0]] of rows.entries()) {
      for (let i = 0; i < seg; i++) {
        const a = (i * 2 * PI) / seg;
        const p = V(w * sin(a), y, z + d * cos(a));
        shape?.(p, a, j);
        positions.push(...p.toArray());
        if (j) {
          const u = (j - 1) * seg + i,
            v = (j - 1) * seg + ((i + 1) % seg);
          indices.push(u, v, u + seg, v, v + seg, u + seg);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    add(node, geo, c, 0, 0, 0, [], f);
  }
  function patch(node, c, verts, idx, f = 'matte') {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(verts.flat(), 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    add(node, g, c, 0, 0, 0, [], f);
  }
  function finish() {
    for (const [key, b] of sets) {
      if (!library.has(key)) {
        const g = new T.BufferGeometry();
        for (const [attr, list] of [
          ['position', b.points],
          ['normal', b.normals],
          ['color', b.colors],
        ])
          g.setAttribute(attr, new T.Float32BufferAttribute(list, 3));
        g.setIndex(b.indices);
        library.set(key, g);
      }
      const gear = /^(tunic|spine|helmet|pocket|radio|aerial|collar|optics)/.test(b.node.name);
      const surface = gear && b.finish === 'matte' ? (b.node.name === 'helmet' ? enamel : kitCloth)
        : gear && b.finish === 'metal' ? enamel : finishes[b.finish];
      const mesh = new T.Mesh(library.get(key), surface);
      mesh.name = key;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      b.node.add(mesh);
    }
  }
  return { ell, box, cyl, profile, path, patch, add, finish };
}
function star(b, node, x, y, z, size, yaw = 0) {
  const points = [];
  for (let j = 0; j < 10; j++) {
    const a = (j * PI) / 5,
      r = j % 2 ? size * 0.46 : size;
    points.push([r * sin(a), r * cos(a)]);
  }
  const shape = new T.Shape(points.map((p) => new T.Vector2(...p)));
  b.add(
    node,
    new T.ExtrudeGeometry(shape, {
      depth: 0.002,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.0009,
      bevelThickness: 0.001,
    }),
    0xe7e5d9,
    x,
    y,
    z,
    [0, yaw, 0],
    'metal'
  );
}
function helmet(b, node) {
  // Flared steel brim with an inward sweep on either side to clear the ears.
  const carve = (p, a, j) => {
    const notch = Math.pow(abs(sin(a)), 8) * limit((0.326 - p.y) / 0.14);
    p.x *= 1 - 0.32 * notch;
    p.y += notch * 0.037 - max(0, -cos(a)) * 0.044 * limit((0.326 - p.y) / 0.15);
  };
  b.profile(
    node,
    [
      [0.109, 0.319, 0.307, -0.013],
      [0.126, 0.314, 0.296, -0.013],
      [0.143, 0.29, 0.282, -0.014],
      [0.184, 0.284, 0.273, -0.018],
      [0.217, 0.277, 0.263, -0.017],
      [0.256, 0.258, 0.248, -0.017],
      [0.298, 0.219, 0.202, -0.019],
      [0.33, 0.161, 0.147, -0.016],
      [0.349, 0.082, 0.084, -0.015],
      [0.354, 0.001, 0.001, -0.015],
    ],
    0x51593a,
    'matte',
    56,
    carve
  );
  b.profile(
    node,
    [
      [0.103, 0.316, 0.305, -0.013],
      [0.109, 0.326, 0.31, -0.013],
      [0.12, 0.323, 0.307, -0.013],
      [0.125, 0.311, 0.297, -0.013],
    ],
    0x353b27,
    'metal',
    56,
    carve
  );
  b.profile(
    node,
    [
      [0.144, 0.294, 0.286, -0.014],
      [0.152, 0.292, 0.283, -0.015],
      [0.176, 0.289, 0.28, -0.016],
      [0.181, 0.287, 0.278, -0.017],
    ],
    0x77724b,
    'matte',
    56,
    carve
  );
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.187;
    star(b, node, 0.268 * sin(a), 0.227, 0.263 * cos(a) - 0.014, 0.0235, a);
  }
  const chin = joint(node, 'chinstrap');
  for (const s of sides) {
    b.box(node, edge, s * 0.188, 0.158, 0.197, 0.032, 0.041, 0.016, [0, s * 0.73, 0]);
    b.cyl(node, brass, s * 0.191, 0.16, 0.203, 0.007, 0.006, [PI / 2, s * 0.65, 0]);
    b.path(
      chin,
      hide,
      [
        [s * 0.215, 0.13, 0.154],
        [s * 0.285, 0.04, 0.07],
        [s * 0.272, -0.088, 0.077],
        [s * 0.19, -0.194, 0.074],
        [s * 0.081, -0.22, 0.059],
      ],
      0.012
    );
  }
  // Underside when the helmet rests on the wall.
  b.ell(node, 0x323421, 0, 0.133, -0.014, 0.215, 0.044, 0.269);
  return chin;
}
function headRig(b, head) {
  const { ell, profile, patch, path } = b;
  const ears = [],
    gaze = [],
    lids = [];
  const mask = (color, p) => {
    const x = abs(p.x),
      f = limit((p.z + 0.03) * 5);
    const stripe = sin(x * 65 - abs(p.y) * 6 + sin(p.z * 18)) * 0.5 + 0.5;
    color.setHex(0x74747a).lerp(new T.Color(0x43454d), limit((p.y + 0.035) * 4.8));
    color.lerp(new T.Color(0xc4c1b9), f * limit((-p.y + 0.015) * 4.5));
    color.multiplyScalar(1 - 0.25 * Math.pow(stripe, 5) * limit((p.y - 0.011) * 12));
  };
  profile(
    head,
    [
      [-0.222, 0.008, 0.01, 0.034],
      [-0.213, 0.109, 0.128, 0.033],
      [-0.191, 0.179, 0.176, 0.025],
      [-0.142, 0.227, 0.207, 0.021],
      [-0.094, 0.263, 0.225, 0.006],
      [-0.049, 0.276, 0.231, 0.002],
      [0.003, 0.27, 0.235, 0],
      [0.054, 0.26, 0.229, 0],
      [0.105, 0.244, 0.208, -0.009],
      [0.163, 0.21, 0.185, -0.02],
      [0.2, 0.149, 0.139, -0.028],
      [0.224, 0.086, 0.086, -0.03],
      [0.235, 0.001, 0.001, -0.03],
    ],
    mask,
    'pile',
    56,
    (p, a) => {
      if (cos(a) > 0) p.z -= 0.026 * Math.exp(-(((abs(p.x) - 0.115) / 0.065) ** 2 + (p.y / 0.047) ** 2));
    }
  );
  ell(head, 0xb4afa9, 0, -0.17, 0.183, 0.104, 0.053, 0.068, [], 'pile');
  const jaw = joint(head, 'jaw', 0, -0.117, 0.214);
  ell(jaw, 0x30252a, 0, -0.017, 0.025, 0.063, 0.038, 0.028);
  ell(jaw, 0xcccbc4, 0, -0.043, 0.019, 0.072, 0.031, 0.038, [], 'pile');
  for (const s of sides) {
    const ear = joint(head, 'ear' + s, s * 0.187, 0.092, -0.023);
    ears.push(ear);
    const verts = [
      [-0.097, 0.032, 0.034],
      [0.082, -0.061, 0.004],
      [0.116, 0.078, -0.022],
      [0.111, 0.191, -0.057],
      [0.094, 0.219, -0.061],
      [0.062, 0.21, -0.054],
      [-0.027, 0.149, -0.005],
      [-0.075, 0.106, 0.029],
      [0.037, 0.097, -0.09],
      [0.035, 0.093, 0.003],
    ];
    const pts = verts.map(([x, y, z]) => [x * s, y, z]);
    const idx = [];
    for (let j = 0; j < 8; j++) idx.push(j, (j + 1) % 8, 8, (j + 1) % 8, j, 9);
    patch(ear, charcoal, pts, idx, 'pile');
    patch(
      ear,
      0xae7872,
      [
        [-0.045, 0.074, 0.04],
        [0.07, 0.006, 0.029],
        [0.093, 0.108, 0.006],
        [0.09, 0.182, -0.017],
        [0.048, 0.153, 0.011],
        [0.008, 0.12, 0.034],
      ].map(([x, y, z]) => [x * s, y, z]),
      [0, 1, 2, 0, 2, 5, 5, 2, 4, 4, 2, 3]
    );
    path(
      ear,
      0x86858a,
      [
        [s * 0.07, 0.008, 0.026],
        [s * 0.096, 0.091, 0.006],
        [s * 0.095, 0.183, -0.019],
      ],
      0.008,
      'pile'
    );
    // Rounded cheeks, the bridge and white whisker beds are surfaces, not projected photos.
    ell(head, 0x88878a, s * 0.157, -0.084, 0.131, 0.115, 0.091, 0.081, [0, s * 0.49, -s * 0.18], 'pile', 22);
    for (let k = 0; k < 3; k++) {
      const y = -0.041 - k * 0.037;
      path(
        head,
        0x56555b,
        [
          [s * 0.173, y, 0.209],
          [s * 0.218, y + 0.009, 0.162],
          [s * 0.253, y + 0.037, 0.108],
        ],
        0.008 - k * 0.0014,
        'pile'
      );
    }
    const eye = joint(head, 'eyelid' + s, s * 0.111, 0.005, 0.199);
    eye.rotation.y = s * 0.315;
    eye.rotation.z = s * 0.12;
    lids.push(eye);
    ell(eye, 0x252327, 0, 0.003, 0, 0.079, 0.057, 0.029, [], 'matte', 24);
    ell(eye, 0x6e592b, 0, 0, 0.009, 0.064, 0.052, 0.03, [], 'eyes', 24);
    const pupil = joint(eye, 'eye' + s, 0, 0, 0.033);
    gaze.push(pupil);
    ell(
      pupil,
      (c, p) => c.setHex(0xa27234).lerp(new T.Color(0xe5c378), limit(0.4 - p.y * 14)),
      0,
      0,
      0,
      0.048,
      0.047,
      0.012,
      [],
      'eyes',
      28
    );
    ell(pupil, 0x181820, 0, 0.001, 0.009, 0.021, 0.043, 0.007, [], 'eyes', 20);
    ell(pupil, 0xffffff, -0.012, 0.019, 0.016, 0.008, 0.009, 0.003, [], 'eyes');
    ell(pupil, 0xf8e8bb, 0.011, 0.012, 0.016, 0.0035, 0.0035, 0.002, [], 'eyes');
    ell(head, 0x57575e, s * 0.112, 0.06, 0.195, 0.099, 0.035, 0.041, [0, s * 0.34, s * 0.225], 'pile', 24);
    path(
      head,
      0x34343b,
      [
        [s * 0.038, 0.029, 0.226],
        [s * 0.106, 0.059, 0.222],
        [s * 0.178, 0.065, 0.181],
      ],
      0.006,
      'pile'
    );
    ell(head, 0xc7c3b9, s * 0.061, -0.108, 0.226, 0.09, 0.056, 0.056, [0, s * 0.16, s * 0.1], 'pile', 24);
    for (let j = 0; j < 3; j++) {
      for (let k = 0; k < 3; k++)
        ell(
          head,
          0x6c6869,
          s * (0.055 + j * 0.021),
          -0.092 - k * 0.015 + j * 0.004,
          0.281 - j * 0.0025,
          0.0038,
          0.0038,
          0.003,
          [],
          'matte',
          7
        );
      path(
        head,
        0xe1dfcf,
        [
          [s * 0.083, -0.109 + j * 0.014, 0.266],
          [s * 0.174, -0.108 + j * 0.022, 0.278],
          [s * (0.315 + j * 0.019), -0.15 + j * 0.042, 0.256],
          [s * (0.371 + j * 0.02), -0.188 + j * 0.057, 0.221],
        ],
        0.00155
      );
    }
    path(
      head,
      0x4c4040,
      [
        [0, -0.117, 0.279],
        [0.031 * s, -0.142, 0.269],
        [0.073 * s, -0.14, 0.266],
      ],
      0.004
    );
  }
  ell(head, 0x858288, 0, -0.033, 0.206, 0.05, 0.073, 0.054, [], 'pile');
  ell(head, 0x393039, 0, -0.074, 0.271, 0.039, 0.021, 0.024, [0, 0, 0], 'eyes', 20);
  patch(
    head,
    0x393138,
    [
      [-0.036, -0.079, 0.284],
      [0.036, -0.079, 0.284],
      [0, -0.108, 0.288],
    ],
    [0, 1, 2]
  );
  path(
    head,
    0x393039,
    [
      [0, -0.093, 0.284],
      [0, -0.118, 0.28],
    ],
    0.004
  );
  return { ears, gaze, lids, jaw };
}

let plateMaterial;
function nameplate(tag) {
  if (!plateMaterial) {
    const board = document.createElement('canvas');
    board.width = 256;
    board.height = 128;
    const c = board.getContext('2d');
    c.fillStyle = '#aca994';
    c.fillRect(0, 0, 256, 128);
    c.strokeStyle = '#524e3f';
    c.lineWidth = 6;
    c.strokeRect(6, 6, 244, 116);
    c.fillStyle = '#252923';
    c.font = 'bold 36px monospace';
    c.textAlign = 'center';
    c.fillText('GENERAL', 128, 51);
    c.font = 'bold 54px monospace';
    c.fillText('TED', 128, 106);
    const tex = new T.CanvasTexture(board);
    tex.colorSpace = T.SRGBColorSpace;
    plateMaterial = new T.MeshStandardMaterial({ map: tex, roughness: 0.46, metalness: 0.14 });
  }
  if (!library.has('tag')) library.set('tag', new T.PlaneGeometry(0.11, 0.057));
  tag.add(new T.Mesh(library.get('tag'), plateMaterial));
}
function kit(b, body, base) {
  const { box, ell, profile, path, cyl } = b;
  // Coat rings follow the spine from rump to collar.
  const jacket = joint(body, 'tunic');
  jacket.rotation.x = PI / 2;
  profile(
    jacket,
    [
      [-0.43, 0.026, 0.062],
      [-0.397, 0.148, 0.148],
      [-0.32, 0.209, 0.196],
      [-0.235, 0.221, 0.218],
      [-0.12, 0.205, 0.208],
      [0.015, 0.193, 0.187],
      [0.16, 0.221, 0.213],
      [0.261, 0.222, 0.219],
      [0.329, 0.188, 0.201],
      [0.384, 0.117, 0.148],
      [0.401, 0.02, 0.089],
    ],
    coat
  );
  for (const [i, z] of [-0.205, 0.155].entries()) {
    profile(
      jacket,
      [
        [z - 0.029, 0.226, 0.223],
        [z + 0.029, 0.225, 0.221],
      ],
      hide
    );
    for (const side of sides) {
      box(body, edge, side * 0.224, -0.012, z, 0.017, 0.088, 0.074);
      box(body, brass, side * 0.234, -0.012, z, 0.008, 0.068, 0.06, [], 'metal');
      box(body, hide, side * 0.24, -0.012, z, 0.009, 0.046, 0.036);
    }
  }
  for (const side of sides) {
    const s = side;
    path(
      body,
      hide,
      [
        [s * 0.207, 0.03, -0.217],
        [s * 0.198, 0.092, -0.05],
        [s * 0.181, 0.143, 0.183],
        [s * 0.128, 0.15, 0.313],
        [s * 0.055, 0.04, 0.375],
      ],
      0.019
    );
    path(
      body,
      canvas,
      [
        [s * 0.183, 0.038, 0.313],
        [s * 0.132, 0.163, 0.323],
        [s * 0.026, 0.182, 0.294],
      ],
      0.031
    );
    // Gusseted canvas pouch with flap and snap.
    for (const [k, z] of [
      [0, -0.195],
      [1, -0.051],
    ]) {
      const sidePocket = joint(body, 'pocket' + s + '.' + k, s * (k ? 0.222 : 0.244), 0.005, z);
      box(sidePocket, green, 0, 0, 0, 0.078, 0.153, 0.126);
      box(sidePocket, 0x79744b, s * 0.013, 0, 0, 0.077, 0.142, 0.124);
      box(sidePocket, canvas, s * 0.022, 0.037, 0, 0.081, 0.066, 0.135, [0, 0, -s * 0.06]);
      box(sidePocket, hide, s * 0.064, 0.009, 0, 0.009, 0.09, 0.027);
      cyl(sidePocket, brass, s * 0.07, 0.004, 0, 0.009, 0.007, [0, 0, PI / 2]);
    }
    ell(body, 0x666944, s * 0.183, 0.125, 0.222, 0.054, 0.047, 0.089, [], 'matte', 16);
    box(body, green, s * 0.211, 0.138, 0.222, 0.054, 0.026, 0.133, [0, 0, -s * 0.36]);
    for (let i = 0; i < 3; i++)
      cyl(body, brass, s * 0.226, 0.152, 0.179 + i * 0.042, 0.01, 0.01, [0, 0, PI / 2 - 0.44 * s]);
  }
  // Radio on the back with an olive cover, ribbed speaker, tuning wheels and aerial.
  const radio = joint(body, 'radio', 0, 0.25, -0.114);
  box(radio, edge, 0, -0.013, 0, 0.285, 0.14, 0.296);
  box(radio, 0x464c36, 0, 0.003, 0, 0.281, 0.148, 0.298);
  box(radio, 0x747349, 0, 0.076, 0.004, 0.295, 0.038, 0.3);
  box(radio, 0x373f32, 0, 0.004, -0.155, 0.233, 0.122, 0.018);
  for (let i = 0; i < 6; i++) box(radio, 0x202822, -0.044, -0.026 + i * 0.013, -0.168, 0.102, 0.007, 0.008);
  for (const x of [0.04, 0.088]) {
    cyl(radio, black, x, 0.012, -0.176, 0.019, 0.025, [PI / 2, 0, 0]);
    box(radio, steel, x, 0.012, -0.19, 0.005, 0.023, 0.004);
  }
  for (const s of sides) {
    box(radio, hide, s * 0.095, 0.098, 0, 0.023, 0.01, 0.308);
    box(radio, brass, s * 0.095, 0.102, 0.035, 0.032, 0.01, 0.03);
    box(radio, green, s * 0.149, 0.01, -0.021, 0.018, 0.092, 0.146);
  }
  cyl(radio, black, -0.115, 0.112, -0.119, 0.018, 0.062);
  const aerial = joint(radio, 'aerial', -0.115, 0.135, -0.119);
  cyl(aerial, 0x272821, 0, 0.173, 0, 0.0038, 0.35, [], 'metal', 0.006);
  ell(aerial, edge, 0, 0.351, 0, 0.008, 0.012, 0.008);
  const chest = joint(body, 'collar', 0, -0.055, 0.42);
  const glass = joint(base, 'optics');
  for (const s of sides) {
    path(
      chest,
      edge,
      [
        [s * 0.153, 0.184, -0.117],
        [s * 0.125, 0.028, 0.036],
        [s * 0.059, -0.066, 0.054],
      ],
      0.008
    );
    cyl(glass, 0x303334, s * 0.068, -0.11, 0.052, 0.042, 0.114, [], 'metal', 0.049);
    cyl(glass, black, s * 0.068, -0.049, 0.052, 0.03, 0.026);
    cyl(glass, black, s * 0.068, -0.166, 0.052, 0.05, 0.024);
    cyl(glass, 0x3d6772, s * 0.068, -0.181, 0.052, 0.043, 0.009);
    cyl(glass, 0x525447, s * 0.068, -0.088, 0.052, 0.043, 0.024);
  }
  box(glass, 0x242928, 0, -0.105, 0.046, 0.081, 0.026, 0.025);
  const tag = joint(chest, 'identification', 0, -0.01, 0.09);
  tag.rotation.z = -0.09;
  nameplate(tag);
  return { aerial, chest, glass };
}
function legs(b, base) {
  const limbs = [];
  for (const front of [true, false])
    for (const side of sides) {
      const id = (front ? 'fore' : 'hind') + side;
      const upper = joint(base, id + 'Upper'),
        lower = joint(base, id + 'Lower'),
        paw = joint(base, id + 'Paw');
      // Each limb has a shoulder or haunch, an elbow or hock and a separately grounded foot.
      b.ell(
        upper,
        front ? coat : fur,
        0,
        0.39,
        0,
        front ? 0.088 : 0.122,
        0.68,
        front ? 0.101 : 0.147,
        [],
        front ? 'matte' : 'pile',
        18
      );
      if (front) {
        b.cyl(upper, green, 0, 0.818, 0, 0.082, 0.12, [], 'matte', 0.091);
        b.cyl(upper, canvas, 0, 0.903, 0, 0.078, 0.056, [], 'matte', 0.083);
        b.box(upper, brass, side * 0.082, 0.78, 0, 0.01, 0.074, 0.03);
      }
      b.ell(lower, fur, 0, 0.47, 0, 0.065, 0.701, 0.065, [], 'pile');
      b.cyl(lower, 0x5e5f68, 0, 0.59, 0, 0.065, 0.103, [], 'pile', 0.065);
      b.ell(paw, 0x8d8c8c, 0, 0, 0.014, 0.076, 0.055, 0.093, [], 'pile');
      for (let j = -1; j <= 1; j++) {
        b.ell(paw, silver, j * 0.045, -0.009, 0.084 - abs(j) * 0.012, 0.032, 0.037, 0.043, [], 'pile');
        b.ell(paw, 0x584444, j * 0.042, -0.04, 0.079 - abs(j) * 0.012, 0.016, 0.007, 0.021);
      }
      b.ell(paw, 0x5f4746, 0, -0.049, 0, 0.045, 0.01, 0.053);
      limbs.push({ front, side, upper, lower, paw });
    }
  return limbs;
}
const up = V(0, 1, 0),
  along = V();
function segment(node, a, b) {
  along.subVectors(b, a);
  node.position.copy(a);
  node.scale.y = Math.max(0.002, along.length());
  node.quaternion.setFromUnitVectors(up, along.normalize());
}
function tailMesh(base) {
  // Continuously skinned tail. Refill the same tapered ring buffer each frame.
  const rings = 22,
    around = 10,
    xyz = new Float32Array((rings + 1) * around * 3),
    colors = [],
    indices = [];
  for (let j = 0; j <= rings; j++)
    for (let i = 0; i < around; i++) {
      const q = j * around + i,
        m = j * around + ((i + 1) % around);
      colors.push(...new T.Color(j > 18 ? charcoal : j % 5 < 2 ? 0x585961 : 0x7f8085).toArray());
      if (j) indices.push(q - around, m - around, q, m - around, m, q);
    }
  const geo = new T.BufferGeometry(),
    attr = new T.BufferAttribute(xyz, 3).setUsage(T.DynamicDrawUsage);
  geo.setIndex(indices);
  geo.setAttribute('position', attr);
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const mesh = new T.Mesh(geo, pile);
  mesh.frustumCulled = false;
  mesh.name = 'tail';
  mesh.castShadow = true;
  base.add(mesh);
  const curve = new T.CatmullRomCurve3(Array.from({ length: 6 }, () => V()));
  const n = V(),
    v = V(),
    cross = V(),
    axis = V(),
    center = V();
  function animate(origin, time, sit, wall, run, alert) {
    const p = curve.points,
      sw = sin(time * (alert ? 5 : 2.25)),
      rise = sin(time * 1.7) * 0.05;
    p[0].copy(origin);
    for (let j = 1; j < 6; j++) {
      const u = j / 5;
      const X = sw * 0.18 * u + 0.16 * sin(u * PI * 1.23);
      const Y = origin.y + smooth(u) * (0.56 - 0.4 * run) + rise * u + 0.1 * sin(u * PI * 1.6);
      const Z = origin.z - u * 0.74 + 0.19 * u ** 3;
      const restX = (wall ? -0.385 : 0.54) * sin(u * 1.84) + 0.05 * sw * u;
      const restZ = wall
        ? mix(origin.z, 0.428, interval(u, 0, 0.73))
        : origin.z - 0.22 * sin(PI * u) + 0.61 * u * u;
      const drop = wall ? -0.54 * interval(u, 0.71, 1) : 0;
      p[j].set(
        mix(X, restX, sit),
        mix(Y, 0.064 + (origin.y - 0.064) * (1 - u) ** 4 + drop, sit),
        mix(Z, restZ, sit)
      );
    }
    n.set(1, 0, 0);
    for (let j = 0; j <= rings; j++) {
      const u = j / rings;
      curve.getPoint(u, center);
      curve.getTangent(u, axis);
      cross.crossVectors(axis, n).normalize();
      n.crossVectors(cross, axis).normalize();
      const r = (0.064 - 0.02 * u) * (j === rings ? 0.05 : j === rings - 1 ? 0.84 : 1);
      for (let i = 0; i < around; i++) {
        const a = (i * 2 * PI) / around;
        v.copy(center)
          .addScaledVector(n, r * cos(a))
          .addScaledVector(cross, r * sin(a));
        attr.setXYZ(j * around + i, v.x, v.y, v.z);
      }
    }
    attr.needsUpdate = true;
    geo.computeVertexNormals();
  }
  return { animate, dispose: () => geo.dispose() };
}

const shadowMat = new T.MeshBasicMaterial({
  color: 0x11140e,
  transparent: true,
  opacity: 0.26,
  depthWrite: false,
});
export function generalTed(gun = null) {
  const root = new T.Group();
  root.name = 'General Ted';
  const b = assembly(),
    base = joint(root, 'cat'),
    body = joint(base, 'spine'),
    head = joint(base, 'skull'),
    hat = joint(base, 'helmet');
  const { ears, lids, gaze, jaw } = headRig(b, head);
  const strap = helmet(b, hat);
  if (gun) {
    gun.scale.setScalar(0.79);
    base.add(gun);
  }
  const { aerial, chest, glass } = kit(b, body, base),
    limbs = legs(b, base),
    tail = tailMesh(base);
  b.ell(body, fur, 0, 0.051, 0.318, 0.193, 0.206, 0.176, [], 'pile');
  b.ell(body, fur, 0, -0.014, -0.314, 0.207, 0.195, 0.163, [], 'pile');
  b.finish();
  if (!library.has('shadow')) library.set('shadow', new T.CircleGeometry(0.32, 28).rotateX(-PI / 2));
  const shadow = new T.Mesh(library.get('shadow'), shadowMat);
  base.add(shadow);
  shadow.position.y = 0.012;
  const hip = V(),
    elbow = V(),
    foot = V(),
    tip = V();
  const lensRotation = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -PI / 2),
    aim = new T.Quaternion();
  const blinkPeriod = 4.3;
  let last = -1;
  const blend = {};
  function follow(key, value, delta, rate = 10) {
    const a = blend[key] ?? value;
    return (blend[key] = delta < 0 || delta > 0.45 ? value : mix(a, value, 1 - Math.exp(-rate * delta)));
  }
  root.animate = (a, time, talking = false, loudness = null, player = null) => {
    const dt = last < 0 ? -1 : time - last;
    last = time;
    const pose = a.pose,
      wall = a.dinner != null,
      film = a.dinner ?? 0;
    const asleep = pose === 'prone' || a.hp <= 0;
    const sitting = wall || a.seated || pose === 'sit' || pose === 'groom';
    const sit = follow('sit', +!!sitting, dt),
      prone = follow('prone', +asleep, dt);
    const warn = !wall && !!(a.stun > time || a.shock > time || a.pinnedUntil > time ||
      (a.duck > .72 && !sitting) || pose === 'flinch');
    const flinch = follow('flinch', +warn, dt, 17);
    const aid = follow('aid', +(pose === 'aid'), dt);
    const wave = follow('wave', +(pose === 'wave'), dt);
    const standing = !sitting && !warn && !a.speed;
    // Facing a threat locks the gaze to the actor's weapon yaw. When waiting,
    // look up at Martin without turning the paws away from their planted marks.
    const signal = player && !wall && !asleep && (a.intent === 'wait' || a.intent === 'martin' ||
      (!a.target && (talking || pose === 'wave')));
    const dx = signal ? player.x - a.x : 0, dz = signal ? player.z - a.z : 0;
    const turn = Math.atan2(dx, -dz) - a.yaw;
    const glance = follow('glance', signal ? -Math.atan2(sin(turn), cos(turn)) : 0, dt, 7);
    const lift = follow('lift', signal ? Math.atan2(player.y + player.eye - a.y - .82,
      Math.max(.1, Math.hypot(dx, dz))) : 0, dt, 6);
    const upHigh = follow('rear', +(standing && ['rear', 'scan', 'wave'].includes(pose)), dt, 7);
    const scan = follow('scan', +(standing && pose === 'scan' && !a.deck), dt, 6);
    const clean = wall ? interval(film, 15.7, 16.2) * (1 - interval(film, 18, 18.65)) : +(pose === 'groom');
    const crouch = follow('crouch', limit(a.duck || 0), dt) * (1 - sit) * (1 - prone) * (1 - upHigh);
    const run = follow('run', limit((a.speed || 0) / 3), dt, 14) * (1 - sit) * (1 - prone);
    const stride = (a.phase || 0) * 1.52;
    const bob = 0.032 * run * sin(stride * 2) + 0.006 * sin(time * 2.65);
    const breathe = sin(time * 2.3);
    const arch = 0.055 + 0.665 * sit + 0.982 * upHigh;
    const low = 0.181 * crouch + 0.263 * prone + 0.043 * flinch;
    const remove = limit(a.remove ?? (a.bare ? 1 : 0)),
      lidOff = interval(remove, 0.06, 0.85);
    const sniff = wall ? interval(film, 5.48, 6.65) * (1 - interval(film, 7.84, 8.63)) : 0;
    const disdain = wall ? interval(film, 7.95, 8.6) * (1 - interval(film, 10.72, 11.45)) : 0;
    root.position.set(a.x, a.y + (wall ? 0.72 : 0), a.z);
    root.rotation.y = PI - a.yaw;
    base.scale.setScalar(a.seated ? 0.85 : 1);
    shadow.visible = !a.seated && !a.jump && !a.leap;
    shadow.scale.set(0.91, 1, sit ? 1.04 : 1.68);
    body.position.set(0, 0.49 - 0.061 * sit + 0.082 * upHigh - low + bob, 0);
    body.rotation.set(-arch, 0.04 * run * sin(stride), 0.033 * run * cos(stride), 'YXZ');
    body.updateMatrix();
    aerial.rotation.set(
      0.12 + 0.055 * sin(time * 3.7) + 0.14 * run * cos(stride),
      0,
      0.105 + 0.06 * sin(time * 3)
    );
    chest.position.y = -0.055 - 0.113 * sniff - 0.075 * clean;
    chest.rotation.x = 0.68 * arch - 0.18 + 0.12 * run * sin(stride);
    chest.rotation.z = 0.07 * sin(time * 3.6) + 0.14 * run * cos(stride);
    if (gun) {
      const kick = limit(1 - (time - (a.lastShot ?? -10)) * 8);
      gun.visible =
        !wall &&
        !a.deck &&
        !a.seated &&
        !asleep &&
        (a.target || kick > 0 || pose === 'fire' || pose === 'load') &&
        pose !== 'aid' &&
        pose !== 'wave';
      if (gun.visible) {
        gun.position.set(0.272, 0.552 + bob - low, -0.131 - 0.032 * kick);
        gun.rotation.set(-0.035 - 0.07 * kick, PI, 0.04, 'YXZ');
        gun.pose({ time, kick, fire: limit(kick * 3 - 2), ammo: a.clip });
      }
    }
    const headHeight = 0.754 + 0.102 * sit + 0.173 * upHigh - low + bob - 0.073 * aid;
    const neckZ = 0.412 - 0.296 * sit - 0.37 * upHigh + 0.06 * crouch;
    head.position.set(
      -0.094 * sniff,
      headHeight - 0.117 * sniff - 0.052 * clean + 0.015 * disdain,
      neckZ + 0.12 * sniff + 0.03 * aid
    );
    const look = wall
      ? -0.13 - 0.74 * sniff - 0.65 * disdain - 0.28 * interval(film, 9.5, 10.3)
      : max(-.7, min(.7, glance)) + (a.target ? .025 : .16) * sin(time * 1.2) +
        .25 * (pose === 'scan' ? sin(time * 2) : 0);
    head.rotation.set(
      0.017 +
        0.025 * breathe +
        0.36 * sniff +
        0.22 * clean +
        0.26 * aid +
        0.19 * (pose === 'map') -
        0.105 * wave -
        0.17 * disdain -
        0.086 * upHigh -
        0.08 * (a.deck ? 1 : 0) - min(.29, max(-.18, lift)) + .114 * flinch,
      look,
      0.037 * sin(time * 2.16) - 0.157 * disdain + 0.08 * clean,
      'YXZ'
    );
    // Bring the binoculars up from the collar to the eyes, following the direction of the head.
    glass.scale.x = 1 + scan * 0.47;
    glass.position.copy(chest.position).applyMatrix4(body.matrix);
    glass.quaternion.copy(body.quaternion).multiply(chest.quaternion);
    if (scan > 0.001) {
      glass.position.lerp(
        tip.set(0, -0.054, 0.242).applyQuaternion(head.quaternion).add(head.position),
        scan
      );
      glass.quaternion.slerp(aim.copy(head.quaternion).multiply(lensRotation), scan);
    }
    const blink = limit(abs(((time + 0.39) % blinkPeriod) - 0.25) * 13);
    for (let i = 0; i < 2; i++) {
      const s = sides[i];
      ears[i].rotation.set(
        -0.03 - 0.33 * flinch - 0.35 * disdain,
        0.09 * s + .17 * look * (1 - flinch),
        -s *
          (0.06 +
            0.39 * flinch +
            0.61 * disdain +
            0.08 * sin(time * 2.8 + i) +
            0.18 * max(0, cos(time * 3.25 + i)) ** 12)
      );
      ears[i].scale.set(1, 0.82 + 0.18 * lidOff, 1);
      gaze[i].position.x = .008 * sin(time * 1.37) - .011 * sniff - .01 * disdain + .016 * look;
      gaze[i].position.y = -0.008 * sniff;
      lids[i].scale.y = 0.05 + 0.95 * blink * (1 - 0.39 * disdain - 0.28 * clean - 0.34 * flinch);
    }
    jaw.rotation.x = talking ? 0.14 + 0.28 * (loudness ?? abs(sin(time * 14))) : 0.008;
    jaw.position.y = -0.117 - (talking ? 0.032 * (loudness ?? abs(sin(time * 14))) : 0.002) - 0.014 * clean;
    hat.position.copy(head.position);
    hat.quaternion.copy(head.quaternion);
    if (wall) {
      const off = interval(remove, 0.12, 1);
      hat.position.lerp(tip.set(0.719, -0.097, 0.012), off);
      hat.position.y += 0.41 * sin(PI * off);
      hat.rotation.set(
        head.rotation.x * (1 - off),
        mix(head.rotation.y, -0.34, off),
        head.rotation.z * (1 - off) - 0.56 * sin(PI * off)
      );
    }
    strap.visible = remove < 0.18;
    hat.visible = wall || (!a.bare && remove < 0.9);
    for (const { front, side: s, upper, lower, paw } of limbs) {
      const ph = stride + (front ? 0 : PI + 0.5) + (s < 0 ? PI : 0);
      const travel = sin(ph) * run * (front ? 0.193 : 0.181);
      const step = run * 0.144 * max(0, cos(ph));
      const reach = front ? (s === 1 ? max(wave, wall ? sin(PI * remove) : 0) : clean) : 0;
      hip.set(s * (front ? 0.146 : 0.139), -0.006, front ? 0.254 : -0.278).applyMatrix4(body.matrix);
      foot.set(s * (front ? 0.134 : 0.164), 0.053 + step, (front ? 0.296 : -0.273) + travel);
      if (front) {
        foot.z += 0.17 * prone - 0.065 * sit;
        foot.y += upHigh * 0.35 + reach * 0.25 + prone * 0.003;
        foot.x += s * reach * (.116 + .093 * wave * sin(time * 5.1));
        foot.y += .054 * wave * reach * cos(time * 5.1);
        foot.z += upHigh * 0.113 + reach * 0.17;
        if (scan > 0.001)
          foot.lerp(
            tip
              .set(s * 0.19, -0.103, 0.022)
              .applyQuaternion(glass.quaternion)
              .add(glass.position),
            scan
          );
        if (wall && s > 0) {
          foot.lerp(
            tip.set(
              hat.position.x + 0.19 - 0.37 * interval(remove, 0.16, 0.8),
              hat.position.y + 0.084,
              hat.position.z + 0.165
            ),
            interval(remove, 0.01, 0.16) * (1 - interval(remove, 0.77, 1))
          );
        }
        if (s < 0 && clean) foot.lerp(tip.set(-0.082, 0.598 + 0.056 * sin(time * 8), 0.448), clean);
      } else {
        foot.z += 0.28 * sit + 0.157 * upHigh + 0.12 * prone;
        foot.x += s * 0.024 * sit;
      }
      if (a.jump || a.leap) {
        foot.y += 0.115 * (1 - prone);
        foot.z += front ? 0.107 : -0.109;
      }
      const d = hip.distanceTo(foot);
      elbow.copy(hip).lerp(foot, 0.53);
      const bend = sqrt(max(0.0005, (front ? 0.235 : 0.263) ** 2 - (d * 0.5) ** 2));
      elbow.z += front ? -bend : bend * 0.86;
      elbow.x += s * (0.018 + 0.019 * sit);
      if (!front && sit > 0.01) {
        elbow.y += 0.047 * sit;
        elbow.z -= 0.072 * sit;
      }
      elbow.y = max(0.09, elbow.y);
      segment(upper, hip, elbow);
      segment(lower, elbow, foot);
      paw.position.copy(foot);
      paw.rotation.set(-reach * 0.68 - run * 0.21 * cos(ph), s * 0.059, s * 0.13 * reach);
    }
    tail.animate(
      hip.set(0, 0.024, -0.409).applyMatrix4(body.matrix),
      time,
      max(sit, prone),
      wall,
      run,
      warn || disdain > 0.4 || a.target
    );
  };
  root.dispose = () => {
    tail.dispose();
    gun?.dispose();
  };
  return root;
}
