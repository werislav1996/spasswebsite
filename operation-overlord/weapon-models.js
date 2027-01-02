// Workshop coordinates are millimetres, with positive station numbers down the
// barrel (-Z). Only the inner assembly uses that scale. Public poses are metres.
import { bearings } from './mount-frame.js';
import { mounts } from './campaign.js';
import { weapons } from './weapons.js';
import { timings } from './timing.js';
const T = window.THREE;
const PI = Math.PI,
  sides = [-1, 1];
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => ((v = clamp(v)), v * v * (3 - 2 * v));
const ramp = (t, start, end) => ease((t - start) / (end - start));
const pulse = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const steel = 0x485052,
  dark = 0x242b2d,
  black = 0x111719,
  edge = 0x727b7b,
  pale = 0x939891;
const walnut = 0x884b2e,
  chestnut = 0xa56439,
  grain = 0x61351f,
  oak = 0x74472e;
const olive = 0x636742,
  green = 0x485034,
  khaki = 0x939267,
  brass = 0xd8a757,
  copper = 0xab6741;
const cache = new Map(),
  materials = new Map();

function finish(type) {
  if (materials.has(type)) return materials.get(type);
  const metal = type === 'metal';
  const mat =
    type === 'flash'
      ? new T.MeshBasicMaterial({
          vertexColors: true,
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        })
      : new T.MeshPhongMaterial({
          vertexColors: true,
          shininess: metal ? 25 : 6,
          specular: metal ? 0x393d3e : 0x080605,
        });
  // Grain, pitting and worn edges stay in model space when the weapon sways.
  if (type === 'cloth')
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 weave;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nweave=position;');
      shader.fragmentShader =
        'varying vec3 weave;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
      float cloth=1.-smoothstep(.015,.15,diffuseColor.r-diffuseColor.g);
      float warp=sin(2.43*weave.x+.81*weave.z+2.11*weave.y);
      float weft=sin(1.79*weave.z-.93*weave.y+.7*weave.x);
      diffuseColor.rgb*=.985+cloth*(.062*warp+.045*weft+.052*sin(weave.z*.18));`
        );
    };
  if (metal)
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 workshop;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nworkshop=position;');
      shader.fragmentShader =
        'varying vec3 workshop;\n' +
        shader.fragmentShader
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
        vec3 p=workshop;
        float oakMask=smoothstep(.032,.092,diffuseColor.r-diffuseColor.g)
          * (1.0-smoothstep(.38,.61,diffuseColor.r));
        float brassMask=smoothstep(.25,.52,diffuseColor.r) * (1.-smoothstep(.22,.35,diffuseColor.b));
        float band=sin(.74*p.y+.53*p.x+2.*sin(.023*p.z+.049*p.y)+.2*sin(p.z*.074));
        vec3 bits=fract(p*.047);
        bits+=dot(bits,bits.yzx+19.19);
        float pits=fract((bits.x+bits.y)*bits.z);
        float grazes=sin(2.17*p.x+.5*p.y+.28*p.z+sin(p.z*.17));
        float scuff=(1.-oakMask)*smoothstep(.975,1.,grazes)*smoothstep(.25,.83,pits);
        float detail=1.-smoothstep(1.,8.,length(fwidth(p)));
        float knots=sin(.23*p.y+.18*p.x+1.6*sin(.017*p.z)+sin(.02*(p.y+p.z)));
        float grain=(.14*band+.069*sin(8.*band))*detail+.16*knots;
        float oil=sin(.029*p.z+.093*p.y+.038*p.x+knots)*.048;
        float grate=smoothstep(.63,.97,sin(.44*p.y+.41*p.z)*sin(.44*p.y-.41*p.z));
        float checkered=smoothstep(35.,82.,-p.y)*oakMask*grate*detail;
        diffuseColor.rgb*=1.+(.21*pits-.105)*detail+oakMask*grain+.32*scuff*detail+oil-.28*checkered;
        diffuseColor.rgb+=vec3(.012,.018,.024)*(1.-oakMask)*(1.-brassMask)*smoothstep(.9,.99,pits)*detail;`
          )
          .replace(
            '#include <opaque_fragment>',
            `
        float glint=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.4);
        vec3 rim=reflect(-normalize(vViewPosition),normal);
        float gleam=pow(max(0.,dot(rim,normalize(vec3(-.54,.77,.23)))),6.);
        outgoingLight+=(vec3(.12,.135,.16)*glint+vec3(.085,.093,.10)*gleam)*(1.-.76*oakMask);
        outgoingLight+=vec3(.25,.17,.05)*brassMask*gleam;
        #include <opaque_fragment>`
          );
    };
  materials.set(type, mat);
  return mat;
}

// Adapted from the vertex-painted batches in Last Boarding/view.js. Indexing
// retains shared cylinder and sphere vertices. Each rigid part costs one draw.
class Batch {
  xyz = [];
  rgb = [];
  normals = [];
  indices = [];
  add(geometry, x, y, s, c, rx = 0, ry = 0, rz = 0) {
    geometry.rotateX(rx);
    geometry.rotateY(ry);
    geometry.rotateZ(rz);
    const { position, normal } = geometry.attributes,
      offset = this.xyz.length / 3,
      color = new T.Color(c);
    for (let i = 0; i < position.count; i++) {
      this.xyz.push(x + position.getX(i), y + position.getY(i), position.getZ(i) - s);
      this.normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      this.rgb.push(color.r, color.g, color.b);
    }
    const idx = geometry.index;
    for (let i = 0; i < (idx ? idx.count : position.count); i++)
      this.indices.push(offset + (idx ? idx.getX(i) : i));
    geometry.dispose();
  }
  box(x, y, s, w, h, d, c, rx = 0, ry = 0, rz = 0) {
    this.add(new T.BoxGeometry(w, h, d), x, y, s, c, rx, ry, rz);
  }
  // Chamfered rectangular cross-sections with an independent comb and heel.
  shape(c, sections, x = 0) {
    const rings = sections.map(([s, y, w, h]) => {
      const r = Math.min(w, h) * 0.185,
        a = w / 2,
        b = h / 2;
      return [
        [a, b - r],
        [a - r, b],
        [r - a, b],
        [-a, b - r],
        [-a, r - b],
        [r - a, -b],
        [a - r, -b],
        [a, r - b],
      ].map(([xx, yy]) => [x + xx, y + yy, -s]);
    });
    const p = [],
      idx = [];
    function face(a, b, c, d) {
      const i = p.length / 3;
      p.push(...a, ...b, ...c, ...d);
      idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    for (let i = 1; i < rings.length; i++) {
      const r = rings[i - 1],
        t = rings[i];
      for (let j = 0; j < 8; j++) {
        const k = (j + 1) % 8;
        face(r[j], t[j], t[k], r[k]);
      }
    }
    const front = rings[rings.length - 1],
      rear = rings[0];
    for (let j = 1; j < 7; j += 2) {
      face(rear[0], rear[j], rear[j + 1], rear[j + 2]);
      face(front[0], front[j + 2], front[j + 1], front[j]);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    this.add(g, 0, 0, 0, c);
  }
  prism(x, y, s, w, h, d, c) {
    this.shape(
      c,
      [
        [s - d / 2, y, w, h],
        [s + d / 2, y, w, h],
      ],
      x
    );
  }
  tube(x, y, s, r, d, c, n = 12, rFront = r) {
    this.add(new T.CylinderGeometry(r, rFront, d, n), x, y, s, c, PI / 2);
  }
  upright(x, y, s, r, h, c, n = 12, base = r) {
    this.add(new T.CylinderGeometry(r, base, h, n), x, y, s, c);
  }
  ring(x, y, s, r, t, c, rx = 0, ry = 0, n = 18) {
    this.add(new T.TorusGeometry(r, t, 6, n), x, y, s, c, rx, ry);
  }
  stud(x, y, s, r, d, c, sides = 10) {
    this.add(new T.CylinderGeometry(r, r, d, sides), x, y, s, c, 0, 0, PI / 2);
  }
  oval(x, y, s, w, h, d, c, rx = 0, ry = 0, rz = 0) {
    this.add(new T.SphereGeometry(1, 10, 7).scale(w, h, d), x, y, s, c, rx, ry, rz);
  }
  join(x1, y1, s1, x2, y2, s2, r, c, end = r, n = 8) {
    const delta = new T.Vector3(x2 - x1, y2 - y1, s1 - s2);
    const geo = new T.CylinderGeometry(end, r, delta.length(), n);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize()));
    this.add(geo, (x1 + x2) / 2, (y1 + y2) / 2, (s1 + s2) / 2, c);
  }
  screw(x, y, s, r = 3.8) {
    this.upright(x, y, s, r, 2.3, dark, 12);
    this.upright(x, y + 1.25, s, r * 0.82, 1.2, edge, 12);
    this.box(x, y + 2, s, 1, 1.2, 1.4 * r, black, 0, (x + s) * 0.35);
  }
  slot(x, y, s, w, d) {
    this.prism(x, y, s, w, 2.7, d, dark);
    this.prism(x, y + 0.4, s, w - 2, 2.4, d - 2, black);
    this.box(x + w * 0.45, y + 1.5, s, 0.7, 0.7, d - 3, edge);
  }
  seal() {
    if (!this.xyz.length) return null;
    const geo = new T.BufferGeometry();
    for (const [key, data] of [
      ['position', this.xyz],
      ['normal', this.normals],
      ['color', this.rgb],
    ]) {
      geo.setAttribute(key, new T.Float32BufferAttribute(data, 3));
    }
    geo.setIndex(this.indices);
    geo.computeBoundingSphere();
    return geo;
  }
}

// length, chamber, trigger grip, support grip, sight height, rear sight,
// front sight, magazine station, receiver half-width, wood.
const profiles = {
  garand: [1103, 506, 334, 681, 49, 365, 1036, 475, 28, walnut],
  carbine: [904, 455, 305, 577, 39, 335, 856, 443, 23, chestnut],
  springfield: [1097, 501, 316, 666, 40, 565, 1054, 444, 23, oak],
  k98: [1110, 514, 318, 692, 41, 586, 1060, 453, 24, chestnut],
  g43: [1117, 538, 332, 701, 46, 577, 1067, 488, 27, oak],
  bar: [1214, 589, 339, 756, 59, 356, 1118, 534, 32, walnut],
  thompson: [813, 515, 332, 618, 48, 335, 771, 464, 27, walnut],
  mp40: [833, 510, 302, 469, 42, 334, 766, 477, 23, grain],
  colt: [216, 99, 46, 72, 32, 25, 190, 38, 17, walnut],
  p38: [216, 101, 48, 72, 34, 32, 191, 40, 17, grain],
  mg34: [1220, 513, 313, 646, 65, 548, 1070, 477, 36, oak],
  mg42: [1220, 520, 310, 632, 67, 543, 1040, 473, 39, walnut],
  m1919: [966, 386, 38, 195, 74, 67, 561, 321, 49, oak],
  m2: [1650, 669, 62, 88, 114, 215, 777, 558, 80, grain],
  bazooka: [1370, 729, 751, 978, 89, 680, 1140, 0, 43, walnut],
  schreck: [1640, 814, 778, 1049, 103, 698, 1300, 0, 55, oak],
  flak: [2525, 605, 119, 413, 182, 154, 830, 425, 94, oak],
  mk2: [0, 0, 0, 0, 0, 0, 0, 0, 0, green],
  stick: [0, 0, 0, 0, 0, 0, 0, 0, 0, green],
};

function describe(id) {
  const [len, chamber, grip, support, sight, rear, front, mag, w, wood] = profiles[id];
  const { feed } = weapons[id];
  const pistol = feed === 'pistol',
    belt = feed === 'belt',
    rocket = feed === 'rocket';
  const spade = id === 'm2',
    aircraft = id === 'flak',
    mounted = spade || aircraft || id === 'm1919';
  const offset = rocket ? (id === 'schreck' ? -165 : -61) : aircraft ? -190 : 0;
  const anchor = mounted ? mag : 0;
  return {
    id,
    len,
    chamber,
    grip,
    support,
    sight,
    rear,
    front,
    feed,
    mag,
    w,
    wood,
    pistol,
    belt,
    rocket,
    spade,
    aircraft,
    mounted,
    offset,
    anchor,
  };
}

function stockAndTrigger(b, p, detail) {
  const { id, grip: g, wood, w } = p;
  if (id === 'mp40') {
    for (const side of sides) {
      b.join(side * 22, -63, 14, side * 20, -35, g, 6, steel);
      b.stud(side * 21, -35, g, 12, 10, edge);
    }
    b.join(0, -15, 0, 0, -109, 14, 8, dark);
    b.box(0, -64, 12, 41, 93, 9, steel, -0.14);
  } else {
    const drop = id === 'bar' ? 24 : id === 'thompson' ? 77 : 51;
    b.shape(wood, [
      [6, -drop, 46, 124],
      [73, 8 - drop, 48, 113],
      [g * 0.65, 18 - drop, 43, 81],
      [g - 57, -40, 36, 53],
      [g, -32, 42, 55],
      [g + 57, -25, w * 1.86, 58],
    ]);
    b.shape(dark, [
      [0, -drop, 47, 125],
      [9, -drop, 47, 125],
    ]);
    b.prism(0, -drop - 47, 90, 20, 12, 42, steel);
    if (detail) {
      b.ring(0, -drop - 57, 92, 12, 2, edge, 0, PI / 2);
      for (const side of sides) b.stud(side * 21, -drop + 2, 79, 5, 4, grain);
    }
  }
  const vertical = id === 'thompson' || id === 'mp40';
  if (vertical) {
    b.box(0, -91, g - 14, 35, 123, 52, id === 'thompson' ? walnut : grain, -0.25);
    b.box(0, -150, g - 29, 38, 10, 55, dark, -0.25);
    if (detail) for (let i = 0; i < 7; i++) b.box(0, -68 - i * 10, g - 11 - i * 2.5, 37, 3, 43, oak, -0.25);
  }
  b.box(0, -51, g + 42, 16, 10, 95, steel);
  b.box(0, -83, g + 52, 12, 6, 73, dark);
  b.box(0, -65, g + 87, 12, 38, 6, steel, -0.15);
  if (!detail) b.box(0, -66, g + 46, 7, 28, 7, black, 0.24);
}

function rifle(a, p, detail) {
  const { id, len: L, grip: g, chamber: C, w, wood, mag, rear } = p;
  const { body: b, bolt, hot } = a;
  const garand = id === 'garand',
    carbine = id === 'carbine',
    bar = id === 'bar',
    boltGun = p.feed === 'strip';
  stockAndTrigger(b, p, detail);
  const tip = bar ? 873 : garand ? 950 : carbine ? 715 : id === 'g43' ? 810 : 985;
  const high = bar ? 28 : garand ? 22 : 19;
  b.shape(wood, [
    [g + 12, -25, 45, 52],
    [g + 79, -24, w * 2 + 5, 59],
    [C + 17, -19, 2 * w + 1, 55],
    [tip - 58, -11, 39, 38],
    [tip, -10, 37, 35],
  ]);
  b.shape(steel, [
    [g - 24, -6, 34, 26],
    [g + 15, 0, w * 2, 38],
    [C + 19, 0, w * 2, high + 25],
  ]);
  if (!bar) {
    const start = boltGun ? C + 113 : id === 'g43' ? C + 103 : C + 20;
    b.shape(wood, [
      [start, 9, w * 1.83, high],
      [start + 39, 10, w * 1.85, high],
      [tip - 25, 6, 37, 18],
      [tip, 5, 37, 17],
    ]);
    for (const s of [start + 17, tip - 10]) {
      b.prism(0, -3, s, s > tip - 25 ? 41 : 2 * w + 2, s > tip - 25 ? 48 : 58, 17, steel);
      b.prism(0, -3, s + 9, s > tip - 25 ? 42 : 2 * w + 3, s > tip - 25 ? 49 : 59, 2, edge);
    }
    if (garand) {
      b.tube(0, -24, 1007, 10, 146, dark);
      b.tube(0, -24, 1074, 11, 20, steel);
      b.box(0, -15, 1028, 23, 39, 27, steel);
      b.prism(0, 7, 759, 47, 28, 21, dark);
    }
    if (carbine || id === 'g43') {
      for (const side of sides) b.box(side * (w + 1), -18, mag, 4, 47, 85, dark);
      b.tube(w, 0, C + 48, 6, 192, steel);
    }
  } else {
    b.prism(0, -10, 456, 68, 86, 280, steel);
    b.prism(0, 21, 473, 59, 19, 250, dark);
    b.tube(0, 0, 738, 19, 300, dark);
    b.shape(wood, [
      [614, -38, 56, 41],
      [664, -33, 58, 54],
      [857, -26, 49, 42],
      [879, -21, 41, 31],
    ]);
    for (const side of sides) {
      for (let i = 0; i < 4; i++) b.box(side * 29, -20 - i * 7, 743, 3, 3, 168, grain);
      b.join(side * 15, -12, 1080, side * 41, -88, 779, 7, steel);
      b.box(side * 42, -88, 780, 28, 8, 42, dark);
    }
    b.prism(0, -9, 1087, 51, 53, 35, steel);
    b.tube(0, 0, 1189, 20, 51, steel, 16, 14);
  }
  hot.tube(0, 0, (tip + L) / 2, bar ? 14 : 11, L - tip + 20, dark, 16, bar ? 12 : 9);
  b.tube(0, 0, L - 5, bar ? 20 : 11, 10, steel);
  b.tube(0, 0, L + 1, bar ? 10 : 6, 3, black);
  b.prism(0, high - 4, mag, 2 * w - 10, 9, 115, black);
  bolt.prism(0, high - 1, mag, 2 * w - 16, 9, 95, edge);
  bolt.tube(0, high - 5, mag - 29, 10, 46, steel);
  const side = id === 'g43' || bar ? -1 : 1,
    latch = boltGun ? g + 89 : mag - 18;
  bolt.stud(side * (w + 6), 6, latch, 7, 21, dark);
  if (boltGun) {
    bolt.join(w + 5, 8, latch, 59, -22, latch - 11, 6, steel);
    bolt.oval(60, -23, latch - 11, 12, 12, 12, dark);
    b.prism(0, 17, rear, 39, 12, 119, steel);
  } else {
    bolt.prism(side * (w + 16), 7, latch, 16, 21, 29, dark);
    bolt.box(side * (w + 21), 14, latch, 7, 6, 29, edge);
  }
  if (!detail) return;
  for (const sign of sides) {
    b.box(sign * (w - 0.5), 4, mag - 9, 2, 7, 153, dark);
    for (const s of [g + 22, C - 7, tip - 11]) b.stud(sign * (s > tip - 22 ? 21 : w + 2), -10, s, 4, 4, edge);
  }
  const ledge = high + 4;
  bolt.slot(4, ledge, mag + 9, 8, 46);
  bolt.screw(-9, ledge, mag + 22, 3);
  for (const sign of sides) {
    b.box(sign * (w - 5), high, mag + 2, 3, 3, 108, steel);
    b.box(sign * (w - 4), high + 1.3, mag + 2, 0.7, 1, 98, edge);
  }
  for (let i = 0; i < 7; i++) b.box(0, high + 0.5, g + 22 + i * 5, 23, 1.4, 2, edge);
  if (garand || carbine) {
    b.prism(0, 16, g + 3, 36, 9, 30, dark);
    b.screw(0, 20, g - 2);
    b.prism(0, 9, g - 8, 24, 9, 32, steel);
    for (const s of sides) {
      b.box(14 * s, 17, g + 6, 3, 10, 25, edge);
      b.stud((w + 2) * s, 6, rear, 9, 4, steel);
      b.stud((w + 4) * s, 6, rear, 5, 1, dark);
    }
  }
  b.prism(0, 12, g - 8, 28, 6, 11, dark);
}

function smg(a, p, detail) {
  const { body: b, hot, bolt } = a;
  const { id, len, mag, grip: g, chamber: C, wood } = p;
  stockAndTrigger(b, p, detail);
  if (id === 'thompson') {
    b.prism(0, -12, 408, 53, 77, 239, steel);
    b.prism(0, -38, 406, 56, 28, 222, dark);
    b.prism(0, 23, 409, 44, 8, 214, edge);
    b.shape(wood, [
      [528, -40, 38, 46],
      [554, -35, 49, 54],
      [694, -29, 44, 48],
      [714, -24, 29, 26],
    ]);
    b.tube(0, -16, 618, 11, 166, dark);
    b.tube(0, 0, 538, 20, 45, steel);
    if (detail) for (let i = 0; i < 8; i++) b.tube(0, 0, 554 + i * 6, 17, 3, dark);
    if (detail) {
      b.slot(2, 27, 435, 17, 88);
      b.screw(-13, 27, 363);
      b.screw(13, 27, 363);
      b.prism(0, -5, 288, 41, 43, 8, dark);
      b.tube(0, -5, 281, 11, 7, steel);
      b.tube(0, -5, 277, 6, 3, black);
      for (const side of sides)
        for (let i = 0; i < 7; i++) b.box(side * 26, -13, 310 + 5 * i, 3, 26, 2, dark, -0.12);
      b.stud(-37, -19, 368, 7, 20, dark);
      b.box(-45, -27, 361, 8, 25, 9, steel, -0.55);
    }
    b.box(27, 6, 392, 3, 11, 131, black);
    bolt.stud(34, 6, 432, 8, 18, edge);
    bolt.stud(46, 6, 432, 12, 8, dark);
    for (const s of sides) b.box(s * 24, -28, 609, 3, 6, 119, grain);
  } else {
    b.tube(0, 0, 404, 24, 248, steel);
    b.tube(0, 0, 287, 26, 18, dark);
    b.prism(0, -26, 385, 41, 37, 188, grain);
    b.box(-23, 4, 390, 3, 11, 142, black);
    bolt.stud(-33, 5, 432, 7, 22, edge);
    bolt.stud(-46, 5, 432, 9, 15, dark);
    b.prism(0, -40, mag, 52, 97, 62, steel);
    b.box(0, -14, 663, 13, 15, 238, steel);
    for (const s of [510, 521, 532]) b.tube(0, 0, s, 21, 8, dark);
    if (detail) {
      b.tube(0, 0, 276, 19, 6, steel);
      b.tube(0, 0, 272, 12, 4, dark);
      b.tube(0, 0, 269, 7, 3, edge);
      b.box(0, 0, 267, 9, 2, 2, black, 0, 0, 0.39);
      for (let i = 0; i < 6; i++) b.box(0, -30 - i * 5, 403, 44, 2, 73, oak);
      for (let i = 0; i < 6; i++) b.tube(0, 0, 302 + i * 4, 24.7, 1.5, dark, 16);
    }
  }
  hot.tube(0, 0, (len + C) / 2, 13, len - C, steel, 14, 10);
  b.tube(0, 0, len - 7, 15, 14, dark);
  b.tube(0, 0, len, 8, 2, black);
  for (const sign of sides) {
    for (const s of [g, g + 32, C - 12]) b.stud(sign * 24, -18, s, 5, 6, edge);
  }
}

function sidearm(a, p, detail) {
  const { body: b, bolt, hot } = a,
    walther = p.id === 'p38';
  const end = walther ? 137 : 209;
  b.prism(0, -19, 77, 33, 32, 120, steel);
  b.box(0, -75, 44, 33, 115, 54, dark, -0.235);
  b.box(0, -72, 39, 35, 93, 49, p.wood, -0.235);
  b.box(0, -63, 99, 11, 6, 56, dark);
  b.box(0, -48, 126, 10, 33, 6, steel, 0.17);
  b.box(0, -45, 93, 9, 31, 8, black, -0.3);
  hot.tube(0, 3, 150, 10, 133, dark);
  bolt.prism(0, 4, end / 2, 35, 33, end, steel);
  bolt.prism(0, 6, 2, 27, 26, 8, dark);
  bolt.tube(0, 7, 0, 6, 8, edge);
  bolt.box(4, 20, 112, 23, 3, 40, dark);
  bolt.box(5, 21, 112, 18, 2, 34, edge);
  bolt.prism(0, 10, -4, 10, 19, 10, black);
  b.tube(0, 3, 216, 7, 3, black);
  if (walther) {
    b.tube(0, 3, 189, 12, 23, steel);
    b.box(0, -10, 153, 18, 8, 44, dark);
  } else {
    bolt.tube(0, 3, 208, 13, 9, edge);
    bolt.tube(0, -11, 206, 7, 10, black);
  }
  if (!detail) return;
  for (const side of sides) {
    for (let i = 0; i < 9; i++) {
      bolt.box(side * 17.5, 4, 19 + i * 4, 2, 21, 1.8, dark, walther ? 0.07 : 0.26);
      b.box(side * 18, -41 - 7 * i, 47 - i * 1.7, 2, 2, 40, grain, -0.235);
    }
    for (const y of [-45, -99]) b.stud(side * 17, y, 41 + (y + 72) * 0.24, 4.5, 5, edge);
    b.stud(side * 18, -13, 55, 5, 8, dark);
    b.box(side * 19, -12, 36, 4, 7, 28, edge, 0.12);
  }
}

function machineGun(a, p, detail) {
  const { id, len: L, mag: M, chamber: C, grip: g, w, mounted, spade } = p;
  const { body: b, hot, bolt, cover } = a;
  const mg42 = id === 'mg42',
    radius = spade ? 48 : mounted ? 32 : 27;
  const tall = spade ? 75 : mounted ? 46 : 34;
  if (!mounted) {
    b.shape(p.wood, [
      [0, -19, 51, 108],
      [42, -15, 55, 119],
      [164, -9, 49, 82],
      [206, -7, 35, 44],
      [253, -4, 54, 71],
    ]);
    b.prism(0, -19, 2, 54, 112, 8, steel);
    b.tube(0, -3, 239, 34, 38, dark);
    if (detail) for (let i = 0; i < 6; i++) b.tube(0, -4, 216 + i * 6, 31, 3, steel);
    b.box(0, -91, g - 9, 36, 123, 57, grain, -0.19);
    b.box(0, -87, g - 9, 39, 93, 42, dark, -0.19);
    if (detail) for (let i = 0; i < 7; i++) b.box(0, -58 - i * 10, g - i * 2, 40, 2, 36, steel, -0.19);
    b.box(0, -80, g + 57, 16, 6, 83, steel);
    b.box(0, -54, g + 93, 12, 52, 8, steel, 0.1);
    b.box(0, -54, g + 53, 8, 40, 8, dark, -0.16);
    for (const side of sides) {
      b.join(side * 16, -11, 975, side * 44, -72, 576, 7, dark);
      b.prism(side * 44, -69, 579, 29, 12, 48, steel);
    }
  } else if (spade) {
    b.prism(0, -14, 50, 325, 58, 62, dark);
    b.prism(0, 44, 56, 308, 21, 57, steel);
    for (const side of sides) {
      b.upright(side * 145, -38, 53, 20, 172, oak);
      for (const y of [38, -119]) b.upright(side * 145, y, 53, 24, 19, steel);
      b.box(side * 71, 18, 28, 46, 52, 28, dark, -0.26);
      b.stud(side * 81, 31, 107, 14, 28, edge);
    }
    b.prism(0, 3, 67, 79, 58, 39, steel);
    b.prism(0, 19, 42, 38, 41, 17, dark);
  } else {
    b.prism(0, -88, 38, 47, 158, 67, grain);
    b.prism(0, -160, 39, 51, 15, 71, dark);
    b.box(0, -78, 91, 19, 11, 70, dark);
    b.box(0, -55, 81, 17, 58, 18, steel, 0.17);
  }
  const start = mounted ? 54 : 244;
  b.prism(0, -9, (start + C) / 2, w * 2, tall * 1.75, C - start, steel);
  b.prism(0, -tall, (start + C) / 2, w * 1.8, 17, C - start + 8, dark);
  b.prism(0, 0, start, w * 2 + 5, tall * 1.95, 24, dark);
  b.prism(0, 4, start - 9, w * 1.47, tall * 1.42, 14, steel);
  b.tube(0, 3, start - 18, spade ? 28 : 13, 16, dark);
  b.tube(0, 3, start - 28, spade ? 16 : 7, 5, edge);
  const coverLength = mounted ? C * 0.54 : 144;
  // Cover coordinates are relative to the forward hinge.
  cover.prism(0, 0, -coverLength / 2, w * 2 + 7, 28, coverLength, dark);
  cover.prism(0, 12, -coverLength / 2, w * 1.66, 8, coverLength - 13, steel);
  cover.prism(0, 6, 8 - coverLength, 27, 19, 23, edge);
  cover.stud(0, 0, 0, 10, w * 2 + 17, edge);
  b.prism(-w - 11, 0, M, 38, 13, 106, dark);
  b.box(w, 1, M - 95, 4, 18, 118, black);
  bolt.stud(w + 18, 1, M - 72, 9, 44, edge);
  bolt.upright(w + 39, -8, M - 73, 12, 59, dark);
  const end = spade ? 949 : L - (mg42 ? 111 : 71);
  hot.tube(0, 0, (C + L) / 2, spade ? 26 : 17, L - C, dark, 14, spade ? 20 : 11);
  if (mg42) hot.prism(0, 0, (C + end) / 2, 55, 54, end - C, steel);
  else hot.tube(0, 0, (C + end) / 2, radius, end - C, steel, 16);
  if (detail) {
    const radiusY = spade ? 14 : 8;
    const plateWidth = w * 1.29;
    cover.prism(0, 16, -coverLength * 0.53, plateWidth, 3, coverLength * 0.71, 0x383f40);
    for (const side of sides) {
      cover.box(side * plateWidth * 0.47, 18, -coverLength * 0.53, 1, 1.1, coverLength * 0.65, edge);
      cover.slot(side * plateWidth * 0.29, 18, -coverLength * 0.5, 7, coverLength * 0.36);
      for (const s of [0.26, 0.79]) cover.screw(side * plateWidth * 0.31, 18, -s * coverLength);
      b.box(side * (w - 12), 0.875 * tall - 8, start + 56, 3, 3, 94, edge);
      b.prism(side * (w - 16), 0.875 * tall - 7, start + 76, 8, 6, 115, dark);
    }
    cover.stud(0, 5, -coverLength + 20, 7, w * 2 + 8, steel);
    cover.tube(0, 5, -coverLength - 6, radiusY + 2, 12, dark);
    cover.tube(0, 5, -coverLength - 13, radiusY, 4, edge);
    cover.tube(0, 5, -coverLength - 16, radiusY * 0.65, 3, black);
    cover.box(0, 5, -coverLength - 18, radiusY * 0.85, 1.4, 1, steel, 0, 0, 0.17);
    b.prism(0, 0.875 * tall - 7, start + 68, w * 0.9, 5, 89, 0x384041);
    b.screw(0, 0.875 * tall - 4, start + 38, 5);
    for (let i = 0; i < 5; i++) b.box(0, 0.875 * tall - 4, start + 67 + i * 7, w * 0.67, 2.4, 2, dark);
    bolt.upright(w + 39, 22, M - 73, 12, 5, edge);
    bolt.upright(w + 39, 25, M - 73, 9, 3, dark);
    for (let i = 0; i < 6; i++) bolt.upright(w + 39, -24 + i * 7, M - 73, 12.7, 2, steel);
    const count = spade ? 6 : mg42 ? 10 : 13,
      step = (end - C - 72) / count;
    for (let i = 0; i < count; i++) {
      const s = C + 53 + i * step;
      if (mg42) {
        hot.prism(0, 26, s, 18, 4, step * 0.68, black);
        for (const side of sides) hot.prism(27 * side, 0, s, 4, 21, step * 0.68, black);
      } else {
        for (const side of sides) hot.stud(side * radius, 0, s, step * 0.29, 3, black);
        hot.upright(0, radius, s + step * 0.38, step * 0.29, 3, black, 9);
        for (const side of sides)
          hot.join(
            side * 0.65 * radius,
            0.65 * radius,
            s,
            side * 0.73 * radius,
            0.73 * radius,
            s,
            step * 0.25,
            black
          );
      }
    }
    for (const side of sides) {
      for (let i = 0; i < 7; i++)
        b.stud(side * w, -tall * 0.46, start + 30 + (i * (C - start - 50)) / 6, 4.6, 5, edge);
      b.box(side * w, 0, start + 59, 4, 6, 81, dark);
      b.stud(side * (w + 6), 0, start, 6, 12, edge);
    }
  }
  for (const s of [C + 14, end - 11]) b.tube(0, 0, s, radius + 5, 25, dark);
  if (!mounted) {
    b.tube(0, 0, L - 30, 19, 67, dark, 14, 27);
    for (let i = 0; i < 4; i++) b.tube(0, 0, L - 60 - i * 10, 25, 5, steel);
    b.tube(0, 0, L, 24, 2, black);
  } else {
    b.tube(0, 0, L - 11, spade ? 24 : 33, 24, steel);
    b.tube(0, 0, L, spade ? 15 : 12, 2, black);
  }
}

function launcher(a, p, detail) {
  const { id, len: L, grip: g, w, support } = p,
    schreck = id === 'schreck',
    color = schreck ? 0x898057 : green;
  const { body: b, bolt, hot } = a;
  hot.tube(0, 0, L / 2, w, L, color, 20);
  for (const station of [17, 119, g - 60, g + 58, support, L - 36]) {
    b.tube(0, 0, station, w + 4, 20, dark, 20);
    b.tube(0, 0, station + 10, w + 4.4, 4, edge, 20);
  }
  b.tube(0, 0, L - 5, w + 2, 13, steel, 20);
  b.tube(0, 0, L + 1, w - 5, 3, black, 20);
  b.ring(0, 0, 8, w * 1.56, 5, steel);
  for (const sign of sides) {
    b.join(sign * w * 1.54, 0, 8, sign * w, 0, 117, 4, steel);
    b.box(sign * w, 0.5, g - 260, 6, 7, 451, steel);
  }
  b.prism(0, -w - 15, g, 45, 54, 103, steel);
  for (const station of [g, support]) b.box(0, -w - 79, station - 5, 42, 126, 53, p.wood, -0.16);
  bolt.box(0, -w - 46, g + 44, 12, 43, 11, black, 0.15);
  if (schreck) {
    b.box(0, -84, g - 239, 52, 93, 102, dark);
    // Offset shield with a real view port for the left-hand sights.
    b.box(13, 9, 976, 291, 253, 7, color);
    b.box(-223, 9, 976, 53, 253, 7, color);
    b.box(-165, -36, 976, 72, 162, 7, color);
    b.box(-165, 134, 976, 74, 9, 7, dark);
    b.box(-165, 48, 976, 75, 10, 14, dark);
    if (detail) for (const x of [-231, -110, 119]) for (const y of [-99, 118]) b.tube(x, y, 970, 5, 7, edge);
  } else {
    b.shape(walnut, [
      [366, -77, 43, 115],
      [401, -66, 47, 107],
      [576, -41, 47, 34],
      [594, -35, 42, 27],
    ]);
    b.box(0, 39, 551, 45, 18, 174, oak);
    b.prism(0, -75, g - 178, 46, 78, 89, olive);
  }
  if (detail) for (let i = 0; i < 4; i++) b.box(w, 11, g + 111 + i * 19, 4, 28, 6, khaki);
}

function flak(a, p, detail) {
  const { body: b, hot, bolt } = a;
  b.prism(0, 0, 359, 192, 161, 534, 0x6c705c);
  b.prism(0, -67, 426, 236, 66, 704, green);
  b.prism(0, 68, 382, 143, 48, 537, dark);
  b.tube(0, 0, 717, 81, 250, steel);
  hot.tube(0, 0, 1626, 39, 1720, steel, 18, 21);
  hot.tube(0, 0, 2443, 27, 164, dark, 14, 66);
  hot.tube(0, 0, 2525, 58, 3, black);
  for (const s of [819, 862, 1049, 1450, 2346]) b.tube(0, 0, s, s < 900 ? 64 : s < 1600 ? 44 : 29, 27, dark);
  for (const side of sides) {
    b.prism(side * 103, -21, 469, 36, 158, 524, olive);
    b.stud(side * 125, -35, 467, 61, 39, steel);
    b.stud(side * 149, -35, 467, 41, 17, dark);
    b.join(side * 102, -95, 536, side * 312, -282, 635, 33, green);
    b.join(side * 102, -56, 359, side * 315, -220, 11, 26, steel);
    // Wing guards leave the sighting channel open.
    b.box(side * 584, -95, 684, 524, 689, 21, olive, 0, -side * 0.22);
    b.box(side * 585, 242, 684, 534, 13, 31, khaki, 0, -side * 0.22);
    b.box(side * 584, -379, 684, 534, 25, 33, green, 0, -side * 0.22);
    if (detail) for (let i = 0; i < 6; i++) b.tube(side * 352, 187 - i * 100, 614, 9, 16, dark);
  }
  b.ring(-245, -109, 53, 115, 11, steel, 0, 0.22, 26);
  for (const y of [-109, 6]) b.tube(-245, y, 50, 19, 83, dark);
  b.box(-245, -109, 53, 15, 222, 14, steel);
  b.box(-245, -109, 53, 222, 15, 14, steel);
  b.prism(-257, 16, 21, 36, 43, 120, grain);
  b.join(86, -78, 190, 81, -41, 17, 17, steel);
  b.upright(81, -51, 17, 24, 113, grain);
  bolt.prism(0, 91, 430, 112, 18, 306, edge);
  bolt.stud(146, 34, 325, 17, 133, steel);
  bolt.upright(206, 42, 325, 18, 111, black);
}

function grenade(a, p, detail) {
  const { body: b, bolt } = a;
  if (p.id === 'stick') {
    b.upright(0, 20, 0, 14, 277, chestnut, 14, 17);
    b.upright(0, -118, 0, 19, 30, dark);
    b.upright(0, 151, 0, 23, 52, steel);
    b.upright(0, 210, 0, 37, 113, green, 18);
    for (const y of [158, 265]) b.upright(0, y, 0, 39, 7, olive, 18);
    b.upright(0, 256, 0, 37.5, 4, khaki, 18);
    bolt.upright(0, -137, 0, 19, 12, steel);
    if (detail) for (let i = 0; i < 4; i++) b.upright(0, -96 + i * 3, 0, 17.5, 1.6, grain);
  } else {
    b.oval(0, -4, 0, 29, 53, 29, green);
    for (let i = 0; i < 6; i++) {
      const radius = [17, 26, 30, 31, 28, 21][i];
      for (let j = 0; j < 10; j++) {
        const angle = (j * PI) / 5;
        b.box(
          Math.sin(angle) * radius,
          -42 + i * 15,
          -Math.cos(angle) * radius,
          Math.sin(PI / 10) * radius * 1.8,
          12,
          9,
          olive,
          0,
          angle
        );
      }
    }
    b.upright(0, 41, 0, 21, 7, 0xcbb459);
    b.upright(0, 53, 0, 13, 23, dark);
    a.pack.box(12, 67, 0, 51, 7, 15, steel);
    a.pack.box(37, 22, 0, 6, 95, 15, edge, 0, 0, 0.16);
    bolt.stud(-7, 60, 0, 5, 27, pale);
    bolt.ring(-21, 56, -11, 15, 2.4, edge, 0, 0.46);
  }
}

function sights(a, p, detail) {
  const { body: b } = a,
    { id, offset: x, rear: r, front: f, sight: y } = p;
  const rear = p.pistol ? a.bolt : b;
  const h = p.pistol ? 20 : p.belt ? 25 : p.rocket ? 29 : 17;
  const aperture = ['garand', 'carbine', 'bar', 'thompson', 'bazooka', 'schreck', 'm1919', 'm2'].includes(id);
  if (p.aircraft) {
    b.join(0, 44, r, x, 105, r, 14, steel);
    b.join(x, 97, r, x, y - 58, r, 10, dark);
    b.ring(x, y, r, 61, 4, dark, 0, 0, 38);
    b.ring(x, y, r, 30, 1.8, steel, 0, 0, 32);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      b.join(
        x + Math.cos(a) * 11,
        y + Math.sin(a) * 11,
        r,
        x + Math.cos(a) * 60,
        y + Math.sin(a) * 60,
        r,
        1.5,
        steel
      );
    }
    b.join(0, 32, f, x, y - 7, f, 7, steel);
    b.oval(x, y - 3, f, 4, 4, 4, brass);
    return;
  }
  if (p.rocket) {
    for (const station of [r, f]) {
      b.join(0, 6, station, x, h, station, 6, steel);
      b.box(x, (y + h) / 2 - 9, station, 15, y - h - 12, 11, steel);
    }
  }
  // The optical axis runs through the gap, along the tip of the front blade.
  const gap = p.pistol ? 5.5 : p.belt ? 10 : 7;
  rear.prism(
    x,
    (h + y - gap - 4) / 2,
    r,
    p.pistol ? 30 : p.belt ? 44 : 35,
    Math.max(3, y - gap - 4 - h),
    p.pistol ? 13 : 28,
    steel
  );
  if (aperture) {
    rear.ring(x, y, r, gap + 2.4, 3.1, dark, 0, 0, 24);
    rear.ring(x, y, r - 2, gap + 3.2, 1.3, edge, 0, 0, 24);
    for (const side of sides) {
      const z = r + 4;
      rear.stud(x + side * 21, y - gap - 8, z, p.belt ? 15 : 12, 11, dark, 16);
      rear.stud(x + side * 27, y - gap - 8, z, 8, 3, edge, 12);
      if (detail) {
        rear.stud(x + side * 29, y - gap - 8, z, 5, 2, dark, 12);
        rear.stud(x + side * 30, y - gap - 8, z, 3, 2, steel, 12);
        for (let i = 0; i < 5; i++)
          rear.box(x + side * (3 + i * 2), y - gap - 8, r - 14.3, 0.8, i % 2 ? 2 : 4, 0.7, edge);
      }
      rear.prism(x + side * 17, y - gap, z, 6, 20, 14, dark);
      if (detail)
        for (let i = 0; i < 9; i++) {
          const a = (i * PI) / 8;
          rear.box(x + side * 21, y - gap - 8 + 11 * Math.sin(a), z + 11 * Math.cos(a), 12, 2, 2, steel);
        }
    }
  } else {
    rear.box(x, y - gap - 3, r, p.pistol ? 31 : 42, 6, 10, dark);
    for (const side of sides) {
      rear.prism(x + side * (gap + 5), y - gap * 0.42, r, 10, gap * 1.55, 12, dark);
      rear.box(x + side * (gap + 5), y - gap * 0.42, r - 6.5, 5, 2, 1, edge);
    }
    if (detail && !p.pistol)
      for (let i = 0; i < 5; i++) rear.box(x, y - gap - 7, r + 11 + i * 5, 15, 1.4, 2, edge);
  }
  const height = p.pistol ? 18 : p.belt ? 22 : 14;
  const front = id === 'colt' ? a.bolt : b;
  front.prism(
    x,
    (y - height + h - 7) * 0.5,
    f,
    p.pistol ? 8 : 15,
    Math.max(4, y - height - h + 12),
    p.pistol ? 10 : 21,
    steel
  );
  front.box(x, y - height * 0.5, f, p.belt ? 5 : 3.5, height, 9, black);
  front.box(x, y - 1.5, f - 5, p.belt ? 4 : 3, 2.5, 2, pale);
  if (['k98', 'mp40', 'g43'].includes(id)) front.ring(x, y - 2, f, 13, 2, dark);
  else if (!p.pistol && !p.rocket) {
    for (const side of sides) {
      front.box(x + side * 11, y - 7, f, 4, 34, 12, dark, 0, 0, -side * 0.22);
      front.box(x + side * 14.6, y + 9, f, 4, 2, 13, edge);
    }
  }
}

const visibleLinks = 17;

function ammunition(a, p, detail) {
  const { pack: b } = a,
    { id, feed, spade } = p;
  if (feed === 'belt') {
    const count = detail ? visibleLinks : 9;
    const spacing = spade ? 23 : 15,
      scale = spade ? 1.5 : 1;
    const slip = spade ? 5 : 4;
    for (let i = 0; i < count; i++) {
      const turn = Math.max(0, i - slip),
        angle = Math.min(1.42, turn * 0.24);
      const x = -(Math.min(i, slip) + 4.28 * Math.sin(angle) + Math.max(0, turn - 6) * 0.12) * spacing;
      const y = -((1 - Math.cos(angle)) * 4.28 + Math.max(0, turn - 6)) * spacing;
      b.tube(x, y, 0, 6 * scale, 52 * scale, brass, 8, 5 * scale);
      b.tube(x, y, 34 * scale, 4.5 * scale, 18 * scale, copper, 8, 1);
      b.box(x, y, 2 * scale, spacing * 1.04, 13 * scale, 17 * scale, dark, 0, 0, angle);
      if (detail) {
        b.tube(x, y, -27 * scale, 6.5 * scale, 3 * scale, brass, 9);
        b.tube(x, y, -29 * scale, 2.5 * scale, 2 * scale, grain, 8);
        b.box(x, y, -14 * scale, spacing, 13 * scale, 6 * scale, steel, 0, 0, angle);
      }
    }
  } else if (feed === 'strip' || feed === 'clip') {
    const count = id === 'garand' ? 8 : 5;
    for (let i = 0; i < count; i++) {
      const x = id === 'garand' ? (i % 2 ? 7 : -7) : 0;
      const y = id === 'garand' ? Math.floor(i / 2) * 13 : 11 * i;
      b.tube(x, y, 0, 6, 55, brass, 9, 5);
      b.tube(x, y, 34, 4, 18, copper, 8, 1);
      b.tube(x, y, -28, 6, 2, brass);
    }
    b.prism(0, 20, -31, id === 'garand' ? 29 : 15, 56, 6, steel);
    if (id === 'garand') for (const s of sides) b.box(s * 14, 17, -14, 2, 54, 30, dark);
  } else if (feed === 'rocket') {
    b.tube(0, 0, 7, p.w * 0.83, 366, green, 14);
    b.tube(0, 0, 228, p.w * 0.83, 85, olive, 14, 7);
    for (const side of sides) b.box(side * 26, 0, -118, 37, 3, 104, steel);
  } else if (feed === 'pistol') {
    b.box(0, 0, 0, 23, 108, 37, steel, -0.235);
    b.box(0, -56, -13, 31, 9, 51, dark, -0.235);
    b.tube(0, 54, 12, 6, 28, brass);
    for (let i = 0; i < 6; i++) b.stud(0, 33 - i * 11, 10 - i * 2.5, 2.7, 24, black);
  } else if (feed === 'side') {
    b.prism(-95, 0, 0, 266, 104, 218, dark);
    for (let i = 0; i < 4; i++) b.box(-96, 51, 66 - i * 46, 246, 10, 19, steel);
    b.prism(-232, 0, 0, 21, 119, 227, steel);
  } else {
    const height = id === 'mp40' ? 225 : id === 'thompson' ? 209 : id === 'bar' ? 135 : 89;
    const depth = id === 'mp40' || id === 'thompson' ? 41 : 74;
    b.prism(0, -height / 2, 0, 32, height, depth, steel);
    b.prism(0, -height, 0, 36, 9, depth + 4, dark);
    for (const s of sides) {
      b.box(s * 16, -height * 0.51, depth * 0.24, 3, height * 0.84, 5, dark);
      b.box(s * 16, -height * 0.51, -depth * 0.24, 3, height * 0.84, 5, dark);
    }
    b.tube(0, 0, 0, 6, depth * 0.68, brass);
  }
}

function build(p, detail) {
  const parts = {
    body: new Batch(),
    bolt: new Batch(),
    hot: new Batch(),
    cover: new Batch(),
    pack: new Batch(),
  };
  const { id, pistol, rocket, feed, belt, aircraft } = p;
  if (pistol) sidearm(parts, p, detail);
  else if (belt) machineGun(parts, p, detail);
  else if (rocket) launcher(parts, p, detail);
  else if (aircraft) flak(parts, p, detail);
  else if (feed === 'throw') grenade(parts, p, detail);
  else if (id === 'thompson' || id === 'mp40') smg(parts, p, detail);
  else rifle(parts, p, detail);
  if (feed !== 'throw') {
    sights(parts, p, detail);
    ammunition(parts, p, detail);
  }
  if (detail && !p.pistol && !p.rocket && !p.aircraft && !p.belt && feed !== 'throw') {
    parts.trigger = new Batch();
    parts.trigger.box(0, -66, p.grip + 46, 7, 28, 7, black, 0.24);
  }
  if (detail && ['garand', 'k98', 'springfield', 'carbine', 'g43'].includes(id)) {
    parts.blade = new Batch();
    parts.blade.box(0, -42, p.len - 15, 20, 60, 12, steel);
    parts.blade.box(0, -56, p.len + 65, 7, 23, 166, edge);
    parts.blade.box(0, -62, p.len + 156, 5, 10, 38, steel, 0.24);
  }
  const rigid = {};
  for (const [key, batch] of Object.entries(parts)) rigid[key] = batch.seal();
  if (detail && belt) beltTravel(rigid.pack, p.spade ? 23 : 15);
  return rigid;
}

function baked(key, builder) {
  if (!cache.has(key)) cache.set(key, builder());
  return cache.get(key);
}

function emptyClip() {
  const b = new Batch();
  b.prism(0, 0, -16, 29, 56, 4, steel);
  for (const side of sides) {
    b.box(side * 14, 0, 0, 2, 54, 30, dark);
    b.box(side * 14, 0, 13, 3, 54, 4, edge);
    b.box(side * 14, 0, -1, 3, 44, 3, steel);
  }
  return b.seal();
}

function flashGeometry() {
  const b = new Batch();
  b.tube(0, 0, 41, 25, 90, 0xff9129, 7, 4);
  b.tube(0, 0, 22, 19, 55, 0xfff6af, 6, 4);
  for (let i = 0; i < 7; i++) {
    const a = (i * 2 * PI) / 7,
      h = i % 2 ? 62 : 45;
    b.join(0, 0, 8, h * Math.cos(a), h * Math.sin(a), 57 + ((i * 5) % 13), 9, 0xffb24b, 1, 4);
  }
  return b.seal();
}

// The bore, jets and detached embers use the model's millimetre scale.
// Duration, afterglow, radius, length, jets, reflection, powder width.
const ignition = {
  pistol: [.048, .099, 62,  78, 5, .54, .096],
  smg:    [.043, .084, 82, 136, 4, .72, .114],
  ar:     [.063, .124, 117, 206, 6, 1, .172],
  sniper: [.074, .150, 126, 265, 5, 1.2, .197],
  lmg:    [.037, .081, 120, 234, 3, .92, .131],
  flak:   [.072, .152, 214, 310, 7, 1.3, .27],
  rocket: [.094, .201, 147, 390, 9, 1.6, .32],
};
function gasTexture() {
  const data = new Uint8Array(64 * 64 * 4).fill(255);
  for (let i = 0; i < 4096; i++) {
    const r = Math.hypot(i % 64 - 31.5, (i >> 6) - 31.5) / 32;
    data[i * 4 + 3] = 255 * Math.max(0, 1 - r) ** 2.6;
  }
  const tex = new T.DataTexture(data, 64, 64);
  tex.magFilter = tex.minFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
function handFlash(p) {
  const kind = weapons[p.id].kind;
  const [duration, tail, width, length, count, power, powder] = ignition[kind];
  const group = new T.Group();
  const shape = baked('jets:' + kind, () => {
    const core = new Batch(), sparks = new Batch();
    core.tube(0, 0, length * .44, width * .34, length, 0xffe5ad, 9, 3);
    for (let i = 0; i < count; i++) {
      const a = i * 2 * PI / count + .17 * Math.sin(i * 8);
      const reach = width * (i % 2 ? .63 : 1);
      const x = reach * Math.cos(a), y = reach * Math.sin(a);
      core.join(0, 0, 12, x, y, length * (.29 + .12 * (i % 3)), width * .18,
        i % 2 ? 0xff822d : 0xffbe4e, 1, 6);
      sparks.join(.98*x, .98*y, 41, 1.17*x, 1.17*y, 56, 2.7, 0xffb033, .8, 4);
    }
    return { core: core.seal(), sparks: sparks.seal() };
  });
  const core = new T.Mesh(shape.core, finish('flash').clone());
  const sparks = new T.Mesh(shape.sparks, finish('flash').clone());
  const glow = new T.Sprite(new T.SpriteMaterial({
    map: baked('gas', gasTexture), depthWrite: false, blending: T.AdditiveBlending,
    color: 0xff8a32, toneMapped: false,
  }));
  group.add(glow, core, sparks);
  return {
    group, powder,
    pose(age, aim, calm, serial) {
      group.visible = age < tail;
      if (!group.visible) return 0;
      const hot = 1 - ramp(age, duration * .26, duration);
      const warm = (1 - ramp(age, .012, tail)) * (calm ? .31 : 1);
      const size = (calm ? .68 : 1) * (1 - aim * .34) * (1 + .095 * Math.sin(serial * 13));
      // Roll once per shot. Keep the sight picture open at full aim.
      core.visible = hot > 0;
      core.rotation.z = kind === 'lmg' ? .31 + serial * 1.73 : serial * 2.41;
      core.scale.setScalar(size * (.57 + .48 * hot));
      core.scale.y *= 1 - aim * .39;
      core.material.opacity = hot * (calm ? .43 : 1);
      glow.material.opacity = warm * .91;
      glow.scale.setScalar(width * 4.2 * size * (.81 + .28 * warm));
      sparks.visible = !calm && aim < .78 && age < tail * .83;
      sparks.rotation.z = core.rotation.z + .19;
      sparks.scale.setScalar(size * (.84 + 1.4 * age / tail));
      sparks.material.opacity = warm;
      return warm * power;
    },
    dispose() {
      for (const m of [core, sparks, glow]) m.material.dispose();
    },
  };
}

// Hands are modelled around the contact point. The sleeve runs from the wrist
// to an elbow fixed in view space, so reaching for a clip does not detach it.
function handGeometry(side, under, stock) {
  const b = new Batch();
  const skin = 0xbf8058,
    lit = 0xd5976b,
    shade = 0x985837,
    nail = 0xe2ae84;
  if (under) {
    b.oval(-23, -28, -1, 30, 23, 51, skin, 0, 0, 0.23);
    b.oval(-31, -5, -3, 21, 26, 48, skin, 0, 0, 0.16);
    for (let i = 0; i < 4; i++) {
      const s = 30 - i * 19,
        h = i === 3 ? 4 : 11;
      b.join(-21, -34, s, 22, -21, s, 10, skin, 9);
      b.oval(22, -21, s, 11, 10, 10, lit);
      b.join(23, -22, s, 30, h, s + 1, 10, skin, 8);
      b.oval(30, h, s, 8, 10, 8, lit);
      b.oval(35, h + 1, s, 3, 6, 5, nail);
    }
    b.join(-39, -11, -27, -38, 13, 1, 15, skin, 12);
    b.join(-38, 12, 1, -30, 20, 33, 12, lit, 9);
    b.oval(-31, 20, 34, 10, 11, 12, lit);
    b.oval(-38, 25, 33, 3, 7, 7, nail, 0, 0, 0.3);
    b.oval(-34, -32, -43, 29, 23, 32, shade);
  } else {
    b.oval(side * 29, -3, -9, 25, 45, 43, skin, -0.13, 0, side * 0.21);
    b.oval(side * 36, 0, -19, 18, 36, 38, lit, -0.11, 0, side * 0.15);
    for (let i = 0; i < 4; i++) {
      const y = 27 - 20 * i,
        s = 22 - i * 3,
        reach = i === 0 ? 47 : 34;
      b.oval(side * 32, y - 2, -6, 13, 11, 16, skin, -.16);
      b.join(side * 29, y, -6, side * 25, y, s, 10, lit, 9);
      b.oval(side * 25, y, s, 10, 10, 11, skin);
      b.join(side * 25, y, s, side * 6, y, reach, 10, skin, 9);
      b.join(side * 6, y, reach, -side * 12, y - 2, reach - 6, 9, lit, 8);
      b.oval(-side * 12, y - 2, reach - 6, 8, 8, 9, skin);
    }
    if (stock) {
      // Let the thumb taper down around the comb, with the nail on the
      // far side of the stock. TubeGeometry uses local Z, unlike Batch.
      const path = new T.CatmullRomCurve3([
        new T.Vector3(34, 6, 32),
        new T.Vector3(28, 24, 38),
        new T.Vector3(16, 34, 43),
        new T.Vector3(-3, 39, 44),
        new T.Vector3(-18, 38, 39),
        new T.Vector3(-26, 29, 28),
      ]);
      const thumb = new T.TubeGeometry(path, 30, 1, 12);
      const {position} = thumb.attributes, joint = new T.Vector3();
      for (let i = 0; i <= 30; i++) {
        const u = i / 30, centre = path.getPointAt(u);
        const r = 14.2 - 6.1*u + 1.3 * pulse(u,.36,.47,.54,.62) - 1.05 * pulse(u,.59,.62,.64,.67);
        for (let j = i * 13; j < (i+1) * 13; j++) {
          joint.fromBufferAttribute(position,j).sub(centre).multiplyScalar(r);
          position.setXYZ(j, centre.x+joint.x, centre.y+joint.y*.82, centre.z+joint.z);
        }
      }
      thumb.computeVertexNormals();
      b.add(thumb, 0, 0, 0, 0xc88c61);
      b.oval(33, 9, -32, 18, 24, 18, skin, .27, 0, .14);
      b.oval(-26, 29, -28, 8, 7, 9, lit);
      b.oval(-32, 32, -29, 2.6, 4.8, 6.2, nail, -.29, .23, -.21);
    } else {
      b.join(side * 23, 13, -37, -side * 4, 26, -36, 15, skin, 14);
      b.oval(-side * 4, 26, -36, 13.5, 13.5, 13.5, skin);
      b.join(-side * 4, 26, -36, -side * 23, 30, -9, 13, lit, 11);
      b.oval(-side * 23, 30, -8, 11, 10, 12, lit);
      b.oval(-side * 27, 36, -9, 6, 4, 8, nail);
    }
    b.oval(side * 35, -20, -39, 26, 28, 30, skin, .17);
  }
  return b.seal();
}

function sleeveGeometry(side) {
  const b = new Batch();
  // A twill cuff with crossing placket, stitching and a brass-backed button.
  b.oval(0, 0, -9, 30, 27, 38, 0xb87852, 0, 0, side * .27);
  b.tube(0, 0, -25, 35, 16, 0x865238, 18, 29);
  b.tube(0, 0, -27, 40, 10, green, 18, 35);
  b.ring(0, 0, -23, 35, 2.7, olive, 0, 0, 24);
  b.tube(0, 0, -54, 44, 61, olive, 14, 38);
  b.tube(0, 0, -29, 39, 7, green, 14, 40);
  b.tube(0, 0, -36, 40, 2, khaki, 14);
  b.tube(0, 0, -82, 46, 6, green, 14);
  b.box(side * 39, 5, -54, 9, 25, 42, green, 0, 0, 0.15);
  b.stud(side * 44, 6, -58, 8, 4, 0x342e20);
  b.stud(side * 47, 6, -58, 5, 2, khaki);
  const sleeve = new T.CylinderGeometry(65, 44, 277, 19, 33, true);
  sleeve.rotateX(PI / 2);
  const pos = sleeve.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i),
      a = Math.atan2(y, x);
    const pinch = Math.sin(z * 0.112 + 1.4 * Math.sin(a * 2.3) + 0.034 * x);
    const fold = 1 + 0.065 * pinch + 0.03 * Math.sin(z * 0.188 - 3 * a) + 0.022 * Math.cos(6 * a + 0.032 * z);
    pos.setXYZ(i, x * fold, y * (fold - 0.065), z);
  }
  sleeve.computeVertexNormals();
  b.add(sleeve, 0, 0, -218, olive);
  b.join(-side * 29, 37, -81, -side * 46, 47, -351, 2, green);
  for (let i = 0; i < 27; i++)
    b.join(
      -side * (28.5 + i * 0.62),
      38 + i * 0.38,
      -83 - i * 10,
      -side * (29 + i * 0.62),
      38 + i * 0.38,
      -90 - i * 10,
      0.8,
      khaki,
      1,
      5
    );
  return b.seal();
}

function arm(root, side, under, stock = false) {
  const hand = new T.Mesh(
    baked('hand:' + side + under + stock, () => handGeometry(side, under, stock)),
    finish('cloth')
  );
  const sleeve = new T.Mesh(
    baked('sleeve:' + side, () => sleeveGeometry(side)),
    finish('cloth')
  );
  hand.name = side < 0 ? 'left-hand' : 'right-hand';
  sleeve.name = side < 0 ? 'left-sleeve' : 'right-sleeve';
  root.add(hand, sleeve);
  const elbow = new T.Vector3(),
    wrist = new T.Vector3(),
    axis = new T.Vector3(0, 0, 1);
  return {
    hand,
    sleeve,
    adjust(inverse, translation) {
      wrist
        .set(side * 34, under ? -34 : -21, under ? 42 : 43)
        .applyQuaternion(hand.quaternion)
        .add(hand.position);
      sleeve.position.copy(wrist);
      elbow
        .set(side * 270, -322, 58)
        .sub(translation)
        .applyQuaternion(inverse)
        .sub(wrist);
      sleeve.scale.z = Math.max(0.4, elbow.length() / 345);
      sleeve.quaternion.setFromUnitVectors(axis, elbow.normalize());
    },
  };
}

// The link in the tray disappears into the receiver. Each remaining link
// starts at its predecessor's old position and travels around the bend once.
// Both ends of the stroke use the same indexed mesh, also in a long burst.
function beltTravel(geometry, pitch) {
  const count = geometry.attributes.position.count / visibleLinks;
  for (const key of ['position', 'normal']) {
    const from = geometry.attributes[key].clone();
    from.array.copyWithin(0, count * 3);
    if (key === 'position') {
      for (let i = from.count - count; i < from.count; i++) {
        from.setX(i, from.getX(i) - .12 * pitch);
        from.setY(i, from.getY(i) - pitch);
      }
    }
    geometry.morphAttributes[key] = [from];
  }
}

// Work the action in the existing cooldown. If the player starts loading
// during the lift or pull, keep the bolt back until the rounds are seated.
function turnBolt(p, bolt, t, age) {
  const load = timings.strip, cycle = timings.cycle, def = weapons[p.id];
  const u = age / def.delay;
  const hold = t > 0 && u - t * def.reload / def.delay < .56;
  const lift = hold ? ramp(u, .17, cycle.lift) * (1 - ramp(t, load.push, load.shut))
    : pulse(u, .17, cycle.lift, cycle.push, cycle.shut);
  const back = hold ? ramp(u, cycle.lift, cycle.pull) * (1 - ramp(t, .71, load.push))
    : pulse(u, cycle.lift, cycle.pull, .56, cycle.push);
  bolt.rotation.z = .81 * Math.max(lift, pulse(t, .065, load.lift, load.push, load.shut));
  bolt.position.z = 112 * Math.max(back, pulse(t, load.lift, load.pull, .71, load.push));
  return Math.max(pulse(u, .04, .17, cycle.shut, .99), pulse(t, 0, .065, load.shut, 1));
}

function mechanisms(p, m, t, impulse, ammo, heat, shotAge = Infinity, reserve = Infinity) {
  const { feed, mag: M, w, id, belt, spade, mounted, chamber: C } = p;
  const { pack, bolt, cover, hot } = m;
  const marks = timings[feed];
  // The action returns before the next shot even when the shoulder is still absorbing recoil.
  const kick = Number.isFinite(shotAge)
    ? 1 - ramp(shotAge, .009, Math.min(.095, weapons[id].delay * .87))
    : impulse;
  const leave = marks?.release ? pulse(t, marks.release, .42, .45, marks.seat) : 0;
  const rack = feed === 'box' || feed === 'side' ? pulse(t, .79, marks.pull, .855, marks.shut) : 0;
  if (hot && hot.userData.heated) {
    hot.material.emissive.setRGB(0.57 * heat ** 3, 0.069 * heat ** 4, 0.009 * heat ** 3);
  }
  if (belt) {
    const h = spade ? 75 : mounted ? 46 : 34;
    cover.position.set(0, h - 4, -C);
    cover.rotation.x = -1.13 * pulse(t, marks.unlock, marks.open, .675, marks.close);
    const pitch = spade ? 23 : 15;
    const fetch = pulse(t, .325, .415, .425, .51);
    const lift = pulse(t, .43, .515, .525, marks.lay);
    const rounds = t >= .42 ? ammo + reserve : ammo;
    const links = pack.userData.links;
    if (links) {
      pack.geometry = links[Math.max(1, Math.min(links.length, Math.ceil(rounds))) - 1];
      pack.morphTargetInfluences[0] = 1 - ramp(shotAge, .002, Math.min(.065, weapons[id].delay * .84));
    }
    pack.position.set(-w + pitch * .5 - lift * 134 - fetch * 187,
      (spade ? 35 : 19) + lift * 134 - fetch * 339, -M);
    pack.rotation.z = -lift * .44;
    pack.visible = rounds > 0;
    bolt.position.z = 68 * kick + 82 * pulse(t, .815, marks.pull, .90, marks.shut);
  } else if (p.pistol) {
    // Extract on the axis of the grip before turning the floorplate out.
    const turn = ramp(leave, .58, 1);
    const down = leave * 183 + turn * 134;
    pack.position.set(-turn * 54, -79 - down, -M + down * .24);
    pack.rotation.z = -turn * .2;
    bolt.position.z = 32 * (ammo === 0 ? 1 - ramp(t, .755, marks.shut) : kick);
  } else if (feed === 'box') {
    const curved = id === 'carbine' || id === 'g43',
      travel = id === 'thompson' ? 229 : id === 'mp40' ? 243 : 174;
    const turn = ramp(leave, .24, 1), away = ramp(leave, .63, 1);
    pack.position.set(-turn * 81, -33 - leave * travel - away * 169, -M + (curved ? 48 : -27) * turn);
    pack.rotation.x = (curved ? .39 : -.11) * turn;
    pack.rotation.z = turn * -.26;
    bolt.position.z = (id === 'thompson' ? 71 : 52) * Math.max(kick, rack);
  } else if (feed === 'strip' || feed === 'clip') {
    const seat = ramp(t, .48, marks.seat);
    pack.visible = t > .135 && t < marks.seat + .012;
    pack.position.set(
      -131 * (1 - ramp(t, .15, .41)),
      31 + 126 * (1 - ramp(t, .29, .51)) - 69 * seat,
      -M + 71 * (1 - ramp(t, .15, .44))
    );
    pack.rotation.z = .67 * (1 - ramp(t, .18, .44));
    if (feed === 'strip') return turnBolt(p, bolt, t, shotAge);
    const open = ammo === 0 ? 1 - ramp(t, marks.seat, marks.shut)
      : pulse(t, .07, marks.pull, marks.seat, marks.shut);
    bolt.position.z = 91 * Math.max(kick, open);
  } else if (feed === 'rocket') {
    // Carry the round down the outside of the tube, then feed it from behind.
    const draw = ramp(t, .17, .355);
    pack.visible = t > .115 && t < .85;
    pack.position.set(-368 * (1 - ramp(t, .335, marks.align)), -387 * (1 - ramp(t, .115, .205)),
      -p.support + 62 + (p.support + 233) * draw - 563 * ramp(t, marks.align, marks.seat));
    bolt.rotation.x = kick * .04;
  } else if (feed === 'side') {
    pack.position.set(-142 - leave * 419, 54 + leave * 44, -M);
    pack.rotation.z = -leave * .22;
    bolt.position.z = 114 * Math.max(kick, rack);
  } else {
    // Twist the cap around its own axis, or pull the Mk 2 pin sideways.
    // The lever stays under the throwing hand until release.
    const stick = id === 'stick', pull = ramp(t, .23, .64), clear = ramp(t, .55, 1);
    bolt.rotation.y = stick ? -1.7 * pull : 0;
    bolt.position.set(-(stick ? 8 : 73) * pull - 148 * clear,
      (stick ? -42 : 6) * pull - 238 * clear, 13 * pull + 83 * clear);
    bolt.visible = t < 1;
    if (pack) pack.visible = p.inHand || t < 1;
  }
  return 0;
}

function contacts(p) {
  const { id, grip: g, support: s, pistol, spade, belt, rocket } = p;
  if (spade)
    return [
      [145, -48, -53],
      [-145, -48, -53],
    ];
  if (id === 'm1919')
    return [
      [-1, -91, -41],
      [-28, -53, -161],
    ];
  if (id === 'flak')
    return [
      [81, -51, -17],
      [-257, 16, -21],
    ];
  if (pistol)
    return [
      [0, -66, -g],
      [-21, -86, -g],
    ];
  if (rocket)
    return [
      [0, -p.w - 74, -g],
      [-4, -p.w - 64, -s],
    ];
  if (p.feed === 'throw')
    return [
      [0, -11, 0],
      [-65, -107, 29],
    ];
  const vertical = belt || id === 'mp40' || id === 'thompson';
  return [
    [0, vertical ? -86 : -48, -g],
    [0, id === 'mp40' ? -91 : id === 'thompson' ? -38 : id === 'bar' ? -40 : belt ? -29 : -21, -s],
  ];
}

// Contact points live in the moving mesh's local coordinates. The hand can
// release or approach on an arc, but the wrist follows the part when held.
function follow(hand, part, reach, x, y, z, amount, arc = 0) {
  if (!amount) return;
  reach.set(x, y, z).applyQuaternion(part.quaternion).add(part.position);
  hand.position.lerp(reach, amount);
  hand.position.x += arc * 4 * amount * (1 - amount);
}

function animateHands(p, arms, parts, t, reach, translation, inverse, rest, grip = 1, cycling = 0) {
  const { feed, id, rocket, belt, w } = p;
  const [right, left] = arms;
  const r = right.hand, l = left.hand;
  r.position.set(...rest[0]);
  l.position.set(...rest[1]);
  r.rotation.set(-.2, 0, -.12);
  l.rotation.set(.07, 0, -.08);
  const { pack, bolt, cover } = parts;
  const marks = timings[feed];
  if (rocket) {
    const hold = pulse(t, .012, .145, .745, .965);
    follow(l, pack, reach, -w * .8, -7, 58, hold, -219);
    l.rotation.x -= .51 * hold;
  } else if (belt) {
    const length = p.mounted ? p.chamber * .54 : 144;
    const gripCover = pulse(t, 0, marks.unlock, marks.close, .935);
    const carry = pulse(t, marks.open, .325, marks.lay, .675);
    const lid = gripCover - carry;
    const link = Math.min(4, pack.userData.links.indexOf(pack.geometry)) * ramp(t, .42, .51);
    follow(l, cover, reach, -16, 13, length - 8, gripCover, -78);
    follow(l, pack, reach, -(p.spade ? 23 : 15) * link, -3, 0, carry, -39);
    l.rotation.x += cover.rotation.x * lid * .72;
    l.rotation.z += pack.rotation.z * carry - 2.07 * lid;
    const pull = pulse(t, .725, .815, .91, 1);
    follow(r, bolt, reach, w + 39, -8, -p.mag + 73, pull, 53);
    r.rotation.x += .21 * pull;
  } else if (feed === 'clip' || feed === 'strip') {
    const hold = pulse(t, .012, .135, marks.seat, .89);
    const press = ramp(t, .48, marks.seat);
    follow(l, pack, reach, -19, 24 + 40 * press, 1, hold, -53);
    l.rotation.z += hold * (pack.rotation.z - 1.72);
    l.rotation.y = -.35 * hold;
    if (feed === 'strip') {
      follow(r, bolt, reach, 60, -23, -p.grip - 78, cycling, 48);
      r.rotation.z += cycling * bolt.rotation.z * .7;
    } else {
      const draw = pulse(t, 0, .07, marks.shut, .97);
      follow(r, bolt, reach, w + 16, 7, -p.mag + 18, draw, 56);
    }
  } else if (feed === 'throw') {
    const hold = ramp(t, .015, .23);
    if (id === 'stick') follow(l, bolt, reach, 0, -137, 0, hold, -28);
    else follow(l, bolt, reach, -21, 56, 11, hold, -25);
    l.rotation.x -= .75 * hold;
  } else {
    const hold = pulse(t, .015, marks.release, marks.seat, .875);
    if (p.aircraft) {
      follow(l, pack, reach, -228, -22, 56, hold, -69);
    } else {
      const depth = p.pistol ? 55 : id === 'mp40' ? 129 : id === 'thompson' ? 159 : id === 'bar' ? 102 : 57;
      follow(l, pack, reach, p.pistol ? -9 : -3, -depth, p.pistol ? 12 : 0, hold, -39);
    }
    l.rotation.x += hold * (pack.rotation.x + .17);
    l.rotation.z += hold * (pack.rotation.z - (p.pistol ? .18 : .57));
    if (!p.pistol) {
      const pull = pulse(t, marks.seat, .79, marks.shut, 1);
      if (p.aircraft) {
        follow(r, bolt, reach, 206, 42, -325, pull, 65);
      } else {
        const side = id === 'mp40' || id === 'g43' || id === 'bar' ? -1 : 1;
        const smg = id === 'thompson' || id === 'mp40';
        const hand = side < 0 ? l : r;
        follow(hand, bolt, reach, side * (smg ? 46 : w + 16), smg ? (side < 0 ? 5 : 6) : 7,
          smg ? -432 : -p.mag + 18, pull, side * 48);
        hand.rotation.z += side * .29 * pull;
      }
    }
  }
  if (grip < 1) {
    for (const [i, hand] of [r, l].entries()) {
      hand.position.y -= (1-grip)*310;
      hand.position.z += (1-grip)*180;
      hand.position.x += (i ? -1 : 1)*(1-grip)*137;
    }
  }
  right.adjust(inverse, translation);
  left.adjust(inverse, translation);
}

function stance(p) {
  // Hip X, hip Y, hip Z, sight Z, pitch, yaw, recoil, cant during reload.
  if (p.pistol) return [138, -127, -327, -333, 0.154, 0.186, 0.145, 0.71];
  if (p.rocket) return [277, -196, 356, 401, 0.075, 0.082, 0.077, 0.29];
  if (p.aircraft) return [218, -253, -366, -361, 0.031, 0.026, 0.036, 0.042];
  if (p.spade) return [97, -199, -296, -277, 0.034, 0.053, 0.047, 0.055];
  if (p.id === 'm1919') return [112, -169, -221, -229, 0.064, 0.091, 0.036, 0.093];
  if (p.belt) return [171, -173, 59, 135, 0.053, 0.094, 0.047, 0.134];
  if (p.feed === 'throw') return [157, -128, -348, -426, 0.07, 0.17, -0.98, 0.21];
  if (p.id === 'mp40' || p.id === 'thompson') return [192, -172, -14, 73, 0.095, 0.156, 0.056, 0.52];
  if (p.id === 'bar') return [218, -198, 68, 106, 0.072, 0.117, 0.069, 0.37];
  return [
    211,
    -181,
    75,
    115,
    0.105,
    0.139,
    p.id === 'carbine' ? 0.045 : 0.084,
    p.feed === 'box' ? 0.56 : -0.59,
  ];
}

// Cache a one-draw rest pose for the many rifles in the field. During an
// action switch to the articulated parts without rebuilding their geometry.
function restingGeometry(parts) {
  const merged = new Batch();
  for (const mesh of Object.values(parts)) {
    if (!mesh.visible) continue;
    mesh.updateMatrix();
    const g = mesh.geometry.clone().applyMatrix4(mesh.matrix);
    const { position, color, normal } = g.attributes,
      offset = merged.xyz.length / 3;
    merged.xyz.push(...position.array);
    merged.normals.push(...normal.array);
    merged.rgb.push(...color.array);
    for (let i = 0; i < g.index.count; i++) merged.indices.push(offset + g.index.getX(i));
    g.dispose();
  }
  return merged.seal();
}

/** Construct an independent pose around shared immutable model data.
 * The view model is parented to a 60° camera. Without hands the caller owns
 * the complete world transform. muzzle provides the position for smoke.
 */
export function weaponModel(id, hands = true, carriage = null) {
  if (!Object.hasOwn(profiles, id)) throw new Error('Unknown weapon model: ' + id);
  const p = describe(id);
  p.inHand = hands;
  const root = new T.Group(),
    scaled = new T.Group(),
    moving = new T.Group();
  root.name = id;
  root.add(scaled);
  scaled.scale.setScalar(0.001);
  scaled.add(moving);
  if (carriage) scaled.position.z = carriage.anchor;
  else if (!hands) scaled.position.z = p.anchor * 0.001;
  const shapes = baked(id + ':' + hands, () => build(p, hands));
  const parts = {};
  for (const [name, geometry] of Object.entries(shapes)) {
    if (!geometry) continue;
    const heated = name === 'hot' && (p.belt || p.aircraft);
    const mat = heated ? finish('metal').clone() : finish('metal');
    if (heated) {
      const abrasion = { value: 0 };
      mat.userData.abrasion = abrasion;
      mat.onBeforeCompile = (shader) => {
        finish('metal').onBeforeCompile(shader);
        shader.uniforms.abrasion = abrasion;
        shader.fragmentShader =
          'uniform float abrasion;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `float nick=smoothstep(.943,1.,grazes)*smoothstep(.58,.91,pits);
          outgoingLight=mix(outgoingLight,outgoingLight*vec3(.70,.64,.56)+nick*vec3(.19,.16,.11),abrasion);
          #include <opaque_fragment>`
          );
      };
    }
    const part = new T.Mesh(geometry, mat);
    part.name = name;
    part.userData.heated = heated;
    if (hands && p.belt && name === 'pack') {
      // The last few visible links recede into the tray. Variants share all
      // vertex and index data, only the draw ranges differ.
      part.userData.links = Array.from({ length: visibleLinks }, (_, i) =>
        baked(id + ':link:' + i, () => {
          const view = new T.BufferGeometry();
          view.index = geometry.index;
          view.attributes = geometry.attributes;
          view.morphAttributes = geometry.morphAttributes;
          view.boundingSphere = geometry.boundingSphere;
          view.setDrawRange(0, (geometry.index.count * (i + 1)) / visibleLinks);
          return view;
        })
      );
    }
    parts[name] = part;
    moving.add(part);
  }
  const muzzle = (root.muzzle = new T.Object3D());
  muzzle.name = 'muzzle';
  muzzle.position.z = -p.len;
  scaled.add(muzzle);
  let clip;
  if (hands && id === 'garand') {
    clip = new T.Mesh(baked('emptyClip', emptyClip), finish('metal'));
    clip.name = 'ejected-clip';
    scaled.add(clip);
  }
  const gas = hands && !carriage && p.feed !== 'throw' ? handFlash(p) : null;
  if (gas) {
    const port = root.port = new T.Object3D();
    port.name = 'ejection-port';
    if (p.pistol) {
      port.position.set(14, 19, -112);
      parts.bolt.add(port);
    } else {
      port.position.set(p.w + 2, p.belt ? -4 : 14, -p.mag);
      scaled.add(port);
    }
    root.powder = gas.powder;
  }
  const flash = gas ? gas.group : new T.Mesh(baked('flash', flashGeometry), finish('flash'));
  flash.name = 'muzzle-flash';
  flash.renderOrder = 8;
  muzzle.add(flash);
  const rest = carriage && id === 'mg42' ? [[155, -63, -286], [-155, -63, -286]] : contacts(p),
    stanceData = stance(p);
  root.contacts = rest;
  root.mountOffset = scaled.position.z;
  const under = !(carriage && id === 'mg42') && !(p.spade || p.id === 'mp40' || p.rocket || p.aircraft || p.pistol);
  const stockGrip = ['garand', 'carbine', 'bar', 'springfield', 'k98', 'g43'].includes(id);
  const arms = hands ? [arm(scaled, 1, false, stockGrip), arm(scaled, -1, under)] : null;
  if (carriage && arms) {
    arms.forEach((_, i) => {
      const grip = new T.Object3D();
      grip.position.set(...rest[i]);
      grip.name = i ? 'left-grip' : 'right-grip';
      scaled.add(grip);
    });
  }
  const inverse = new T.Quaternion(),
    translation = new T.Vector3(),
    reach = new T.Vector3();
  let rigid;
  if (!hands) {
    mechanisms(p, parts, 0, 0, 1, 0);
    rigid = new T.Mesh(
      baked(id + ':rest', () => restingGeometry(parts)),
      finish('metal')
    );
    scaled.add(rigid);
  }
  root.pose = function ({
    time = 0,
    aim = 0,
    sprint = 0,
    stride,
    walk = 0,
    reload = 0,
    kick = 0,
    swap = 0,
    heat = 0,
    ammo = 100,
    reserve = Infinity,
    fire = 0,
    wear = 0,
    wall = 0,
    thrust = 0,
    toss = 0,
    released = false,
    stanceLevel = 0,
    contact = 0,
    calm = false,
    shotAge = Infinity,
    flashAge = shotAge,
  } = {}) {
    const t = clamp(reload),
      shot = clamp(kick);
    const still = !hands && !released && !t && !shot && !fire && !heat && !wear && ammo !== 0;
    if (parts.hot?.userData.heated) parts.hot.material.userData.abrasion.value = clamp(wear / 243);
    if (rigid) {
      rigid.visible = still;
      moving.visible = !still;
    }
    if (gas) root.reflection = gas.pose(flashAge, aim, calm, wear);
    else flash.visible = fire > 0 && p.feed !== 'throw';
    if (!gas && flash.visible) {
      const strength = (p.pistol ? 0.63 : p.spade || p.aircraft || p.rocket ? 2 : 1) * (0.53 + 0.75 * fire);
      flash.scale.setScalar(strength);
      flash.rotation.z = 171 * time;
    }
    if (clip) {
      clip.visible = ammo === 0 && shotAge >= .036 && shotAge < .38;
      if (clip.visible) {
        const fly = (shotAge - .036) / .344;
        clip.position.set(440 * fly, 35 + 720 * fly - 1090 * fly * fly, -p.mag + 108 * fly);
        clip.rotation.set(12 * fly, 5 * fly, 9 * fly);
      }
    }
    if (still) return;
    // Pin/cap, supporting hand and follow-through run on the actual hold clock.
    const manipulation = p.feed === 'throw' ? ramp(toss, .28, .78) : t;
    const cycling = mechanisms(p, parts, manipulation, shot, ammo, clamp(heat), shotAge, reserve);
    if (parts.trigger) parts.trigger.position.z = shot * 8;
    if (parts.blade) parts.blade.visible = thrust > 0;
    if (!hands) return;
    if (carriage) {
      // Keep the bore and the trunnions fixed. Only the breech runs back
      // inside the cradle. The camera and grip points live in the same frame.
      const stroke = (p.aircraft ? 18 : 6) * shot;
      parts.body.position.z = stroke;
      parts.bolt.position.z += stroke;
      for (const { hand, sleeve } of arms) hand.visible = sleeve.visible = contact > .01;
      if (contact > .01) {
        translation.set(0, -carriage.eye * 1000, (carriage.anchor - carriage.back) * 1000);
        animateHands(p, arms, parts, t, reach, translation, inverse, rest, contact);
      }
      return;
    }
    const [x, y, z, sightZ, pitch, yaw, recoil, cant] = stanceData;
    if (p.feed === 'throw') {
      aim = 0;
      moving.visible = !released;
    }
    const load = pulse(t, 0, 0.25, 0.69, 1),
      ads = clamp(aim) * (1 - load);
    const free = 1 - ads,
      run = clamp(sprint) * free,
      drop = clamp(swap);
    const bob = clamp(walk) * free * (1 - load) * (1 - drop);
    const width = Math.min(1, Math.max(0.59, (root.parent?.aspect || 1.5) * 1.09));
    const angle = stride ?? time * (9.6 + run * 3.6),
      sway = Math.sin(angle) * bob,
      lift = Math.cos(2 * angle) * bob;
    const stretch = p.aircraft || p.mounted ? 0 : p.rocket ? 0.5 : 1;
    const latch = timings[p.feed]?.seat ?? timings.belt.lay;
    const seat = pulse(t, latch - .14, latch - .008, latch, latch + .09);
    const advance = p.rocket ? 82 : p.belt ? 121 : p.feed === 'strip' || p.feed === 'clip' ? 139 : 168;
    const rise = p.feed === 'strip' || p.feed === 'clip' ? 26 : p.belt ? 2 : p.feed === 'box' ? 109 : 80;
    const weight = p.belt || p.rocket ? 1.3 : p.id === 'bar' ? 1.16 : p.pistol ? .69 : 1;
    // The shoulder yields first. The muzzle peaks a little later, then the
    // supporting hand settles it. No accumulated offset or change to the ray.
    const settle = Math.min(weapons[id].delay * 1.35, p.rocket ? .24 : p.pistol ? .145 : .184);
    const peak = Math.min(settle * .31, p.pistol ? .029 : .041);
    const pressure = (.61 + .39 * ramp(shotAge, 0, .016)) * (1 - ramp(shotAge, .016, settle * .74));
    const riseShot = (.22 + .78 * ramp(shotAge, 0, peak)) *
      (1 - .82 * ramp(shotAge, peak, settle * .68) - .18 * ramp(shotAge, settle * .68, settle));
    const motion = calm ? .4 : 1;
    const tremor = riseShot * recoil * motion;
    const cycle = calm ? 0 : time * (1.63 + run * 1.1);
    const crawl = clamp(stanceLevel - 1) * free;
    const hold = (1 - Math.abs(stanceLevel - 1)) * free;
    const breathe = calm ? 0 : (Math.sin(cycle) * 3.3 + Math.sin(cycle * 2.12) * .57) / weight;
    const lean = Math.sin(angle - .42 * weight) * bob;
    translation.set(
      (x * width + free * (sway * 14 + breathe + lean * (7 + crawl * 16))) * free -
        p.offset * ads +
        run * 56 +
        load * stretch * 25,
      y * free -
        p.sight * ads -
        (lift * 8 + breathe + 11 * hold + crawl * (24 + 11 * lift)) * free -
        run * 91 -
        drop * 672 +
        rise * load * stretch +
        riseShot * motion * 7 -
        seat * 5,
      z * free +
        sightZ * ads +
        pressure * motion * 34 / weight +
        run * 22 -
        advance * load * stretch -
        drop * 48 -
        128 * (1 - width) * free
    );
    translation.x -= thrust * 131;
    translation.z += 20 * crawl * bob * Math.cos(angle) + 13 * lean * run;
    translation.y += thrust * 72 - wall * 119;
    translation.z += wall * 83 - thrust * 272;
    const swing = ramp(toss, id === 'stick' ? .58 : .53, 1);
    const draw = pulse(toss, .25, .58, .62, .91) * motion;
    if (p.feed === 'throw') {
      translation.x += draw * (id === 'stick' ? 83 : 51) + (63 - translation.x) * swing;
      translation.y = -128 + 52 * swing + 76 * draw - drop * 672;
      translation.z = -348 - 243 * swing + 53 * draw;
    }
    root.position.copy(translation).multiplyScalar(0.001);
    root.rotation.set(
      pitch * free -
        wall * 0.57 +
        thrust * 0.08 +
        swing * .38 - draw * (id === 'stick' ? .65 : .35) +
        tremor * (1 - 0.72 * ads) +
        load * 0.082 * stretch -
        0.119 * run -
        0.44 * drop -
        0.018 * seat,
      yaw * free * width - thrust * 0.11 + load * 0.31 * stretch + 0.335 * run + 0.14 * drop + 0.018 * sway,
      -0.025 * free +
        load * cant -
        0.33 * run - 0.17 * crawl - 0.04 * hold -
        0.25 * drop +
        0.026 * sway +
        (calm ? 0 : .008 * riseShot * (1 - ads)),
      'YXZ'
    );
    inverse.copy(root.quaternion).invert();
    animateHands(p, arms, parts, manipulation, reach, translation, inverse, rest, 1, cycling);
  };
  root.dispose = () => {
    gas?.dispose();
    if (parts.hot?.userData.heated) parts.hot.material.dispose();
  };
  root.pose();
  return root;
}

/** Call after removing all instances. Per-instance heat materials use root.dispose(). */
export function disposeWeaponModels() {
  for (const value of cache.values()) {
    if (value.isBufferGeometry || value.isTexture) value.dispose();
    else for (const geo of Object.values(value)) geo?.dispose();
  }
  for (const mat of materials.values()) mat.dispose();
  cache.clear();
  materials.clear();
}

// Each immobile assembly shares a vertex-painted geometry. Only the yoke
// inherits traverse, and only its inner cradle inherits elevation.
export function mountShape(id, emplacement = false) {
  const key = emplacement ? 'emplacement' : id;
  const profile = bearings[id];
  const height = emplacement ? 1.29 : profile.height;
  const aa = id === 'aa', rear = id === 'rear';
  const stand = new T.Group(), traverse = new T.Group(), elevation = new T.Group();
  const gun = weaponModel(mounts[id].id, !emplacement, profile);
  stand.name = 'mount-' + key;
  traverse.name = 'traverse';
  elevation.name = 'elevation';
  Object.assign(stand, { gun, traverseRing: traverse, elevation });
  stand.add(traverse);
  traverse.add(elevation);
  elevation.add(gun);
  traverse.position.set(0, height, rear ? .54 : 0);
  function plate(parent, name, make) {
    const geometry = baked(key + ':' + name, () => {
      const batch = new Batch();
      make(batch);
      return batch.seal();
    });
    const piece = new T.Mesh(geometry, finish('metal'));
    piece.name = name;
    piece.scale.setScalar(.001);
    piece.receiveShadow = piece.castShadow = true;
    parent.add(piece);
    return piece;
  }
  const foot = plate(stand, 'base-plate', b => {
    const h = height * 1000 - (rear ? 540 : 0);
    const width = aa ? 1250 : rear ? 174 : 395;
    b.upright(0, 36, 0, width, 72, green, 24, width * 1.1);
    b.upright(0, 77, 0, width * .72, 26, steel, 24);
    b.upright(0, (h - 85) / 2, 0, aa ? 109 : 52, h - 245, dark, 14, aa ? 203 : 79);
    for (let i = 0; i < 12; i++) {
      const a = i * PI / 6;
      const x = Math.cos(a) * width * .87, z = Math.sin(a) * width * .87;
      b.upright(x, 81, z, 16, 19, edge, 6);
      if (i % 4 === 0) b.join(x, 74, z, 0, h - 320, 0, 24, olive, 19);
    }
    for (const y of [103, h - 312, h - 192])
      b.upright(0, y, 0, aa ? 176 : 91, 39, olive, 16);
  });
  if (rear) foot.position.set(0, .54, .54);
  plate(traverse, 'yoke', b => {
    const w = aa ? 158 : rear ? 107 : 73;
    b.upright(0, -177, 0, w + 51, 64, dark, 20);
    b.upright(0, -143, 0, w + 45, 14, edge, 20);
    b.upright(0, -126, 0, w + 39, 21, green, 20);
    for (const side of sides) {
      b.prism(side * w, -66, 0, 26, 148, 62, olive);
      b.stud(side * w, 0, 0, 42, 58, dark);
      b.stud(side * (w + 28), 0, 0, 23, 17, edge, 6);
      b.stud(side * (w + 38), 0, 0, 10, 4, black);
    }
  });
  if (id === 'nest') plate(elevation, 'traverse-handles', b => {
    // Double grips attached to the sliding receiver by the remote trigger bar.
    for (const side of sides) {
      b.join(side * 36,-38,-107,side * 155,-42,-187,12,steel);
      b.upright(side * 155,-63,-187,19,134,oak,12);
      for (const h of [-128,4]) b.upright(side * 155,h,-187,22,12,dark);
      b.join(side * 155,5,-187,side * 39,-22,-145,6,edge);
      b.stud(side * 168,-2,-187,7,19,edge,6);
    }
  });
  if (!aa) plate(elevation, 'ammunition-box', b => {
    const x = rear ? -316 : -226;
    const y = rear ? -275 : -212;
    b.prism(x, y, 0, 153, 189, 285, green);
    b.prism(x, y + 94, 0, 160, 16, 295, olive);
    b.prism(x + 41, y + 104, 0, 64, 7, 125, black);
    b.prism(x / 2, y - 89, 0, -x + 147, 17, 208, dark);
    b.prism(0, y / 2 - 73, 0, 62, -y + 35, 91, steel);
    for (const side of sides) {
      b.box(x + 54 * side, y, -145, 11, 143, 7, olive);
      b.box(x + 53 * side, y + 72, -149, 18, 40, 11, steel);
      b.screw(x + 57 * side, y + 102, -119);
    }
    for (let i = 0; i < 5; i++) b.box(x - 42 + i * 18, y + 16, -145, i % 2 ? 5 : 10, 18, 3, khaki);
  });
  const camera = new T.Object3D();
  camera.name = 'operator-eye';
  camera.position.set(0, profile.eye, profile.back);
  elevation.add(camera);
  stand.operator = camera;
  stand.dispose = gun.dispose;
  return stand;
}
