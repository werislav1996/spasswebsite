const Art = (() => {
  const {
    ores,
    regions,
    region,
    stations,
    sites,
    shaft,
    chamber,
    hash,
    key,
    CORE,
    gears,
    AIR,
    SEAL,
    WALL,
    clamp,
  } = Mining;
  const canvas = document.querySelector('#world'),
    front = document.querySelector('#front');
  const scene = canvas.getContext('2d', { alpha: false }),
    fx = front.getContext('2d');
  const load = (src) => {
    const img = new Image();
    img.src = src;
    return img;
  };
  const mountains = load('alps.webp'),
    chassis = load('rig.webp');
  const tau = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos;
  let c = scene,
    w,
    h,
    dpr,
    time = 0,
    shake = 0;
  let dust = [];
  // Transient, local to the renderer. Only fixed simulation steps advance these values.
  const rest = () => ({
    travel: 0, roll: 0, pitch: 0, load: 0, spin: 0, chips: 0,
    jet: 0, extension: null, landing: null, release: null,
  });
  let motion = rest();
  const metre = () => clamp(Math.min(w / 11.7, h / 8.8), 39, 102);
  const horizon = () => h * (w < h ? 0.48 : 0.54);
  const headroom = () => horizon() / metre();
  const machineScale = () => (w < 500 ? 1.8 : 1.46);
  // Model units to metres. Allow for the hopper, suspension, antenna and a little daylight
  // outside the physics envelope (half-width 0.32 m, height 0.74 m). Feet stay at y = 0.
  const modelUnit = () => machineScale() / 119;
  const wallInset = () => 62 * modelUnit() - Mining.half;
  const clearance = () => 70 * modelUnit();
  const roofInset = () => clearance() - 0.74;

  function cuttingPoint(face) {
    if (face.axis === 'y') return face;
    // Keep the bit, cracks and particles on the same exposed rock, even at a low overhang.
    return {
      ...face, px: face.px + face.dir * wallInset(),
      py: clamp(face.py, face.y + 0.04, face.y + 1 - roofInset() - 0.04),
    };
  }

  function resize() {
    w = innerWidth;
    h = innerHeight;
    dpr = Math.min(devicePixelRatio, 2);
    for (const a of [canvas, front]) {
      a.width = w * dpr;
      a.height = h * dpr;
      a.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }
  resize();
  addEventListener('resize', resize);
  function box(x, y, a, b, col, edge, l = 2) {
    c.fillStyle = col;
    c.fillRect(x, y, a, b);
    if (edge) {
      c.lineWidth = l;
      c.strokeStyle = edge;
      c.strokeRect(x, y, a, b);
    }
  }
  function path(points, fill, stroke, l = 2) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = l;
      c.stroke();
    }
  }
  function dot(x, y, r, col, edge, l = 2) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = col;
    c.fill();
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = l;
      c.stroke();
    }
  }
  function grad(y, b, ...cols) {
    const g = c.createLinearGradient(0, y, 0, y + b);
    cols.forEach((color, i) => g.addColorStop(i / (cols.length - 1), color));
    return g;
  }
  function glow(x, y, r, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + '00');
    box(x - r, y - r, r * 2, r * 2, g);
  }
  function text(str, x, y, size, color = '#fff2c9', align = 'center') {
    c.font = `${size}px Forge, sans-serif`;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.strokeStyle = '#11171b';
    c.lineWidth = Math.max(2, size / 6);
    c.strokeText(str, x, y);
    c.fillStyle = color;
    c.fillText(str, x, y);
  }
  function cross(x, y, r) {
    path([x - r, y, x + r, y], null, '#fffbdc', 1.7);
    path([x, y - r, x, y + r], null, 'white', 1.7);
    glow(x, y, r * 2.4, '#ffed8d99');
  }
  function stripes(x, y, width, b) {
    box(x, y, width, b, '#1c2020');
    for (let i = 0; i < width - b; i += b * 1.6)
      path([x + i, y + b, x + i + b * 0.64, y, x + i + b * 1.44, y, x + i + b * 0.8, y + b], '#ffc137');
  }
  function belt(x, y, length, clock) {
    box(x, y, length, 13, '#202729', '#0a1013');
    for (let i = 0; i < length - 9; i += 12) dot(x + i + 6, y + 6, 4, '#77807a');
    for (let i = 0; i < length - 11; i += 18)
      box(x + ((i + clock * 18) % (length - 9)), y - 3, 9, 5, '#e5a448');
  }
  function smoke(x, y, clock) {
    for (let i = 0; i < 12; i++) {
      const f = (clock * 0.24 + i / 12) % 1;
      c.globalAlpha = 0.21 * (1 - f);
      dot(x + 44 * f + sin(f * 16) * 6, y - 122 * f, 10 + f * 37, '#e0dace');
    }
    c.globalAlpha = 1;
  }
  function menu(t) {
    c = fx;
    c.clearRect(0, 0, w, h);
    c.save();
    const vertical = w <= h,
      scale = vertical ? (h * 0.55) / 941 : Math.max(w / 1672, h / 941);
    c.translate((w - 1672 * scale) * (vertical ? 0.86 : 0.5), vertical ? 0 : (h - 941 * scale) * 0.5);
    c.scale(scale, scale);
    smoke(1015, 74, t);
    smoke(1516, 219, t * 0.76);
    glow(1210, 251, 52 + sin(t * 3) * 8, '#ffeac352');
    glow(1311, 193, 49 + sin(t * 3) * 7, '#ffeac362');
    glow(564, 257, 115 + sin(t * 0.9) * 23, '#ffb51845');
    c.save();
    c.translate(900, 275);
    c.rotate(-0.26);
    belt(-104, 0, 170, t);
    const x = 65 - ((t * 22) % 165);
    box(x, -13, 28, 12, '#e28b29', '#17232a');
    box(x, -20, 11, 8, '#ffdd80', '#17232a');
    for (const off of [4, 23]) dot(x + off, -1, 4, '#1b2426');
    c.restore();
    const tip = 811 + sin(0.54 * t) * 48;
    path([766, 239, 766, 155, tip, 172, 766, 182, tip, 172, tip, 218 + sin(t) * 14], null, '#432d24', 3);
    box(tip - 6, 216 + sin(t) * 14, 12, 7, '#483224');
    for (let i = 0; i < 60; i++) {
      const p = (hash(73, i, 8) + t * (0.042 + (i % 4) * 0.01)) % 1;
      c.globalAlpha = sin(p * Math.PI) * 0.9;
      dot(
        505 + hash(5, i, 3) * 1080 + sin(t + i) * 19,
        910 - p * 690,
        1 + (i % 3) * 0.45,
        i % 2 ? '#ffad37' : '#ffe199',
      );
    }
    c.globalAlpha = 1;
    for (const [i, [x, y]] of [
      [735, 891],
      [901, 913],
      [1044, 859],
      [143, 918],
      [786, 870],
    ].entries()) {
      const flash = sin(t * 1.7 + i * 11);
      if (flash > 0.62) cross(x, y, (flash - 0.62) * 33);
    }
    if (chassis.naturalWidth) {
      const mx = 522 + ((t * 23) % 534),
        my = 876 - (mx - 522) * 0.103;
      c.save();
      c.translate(mx, my);
      c.rotate(-0.1);
      c.drawImage(chassis, 0, -21, 34, 22);
      drillBit(32, -9, 0.34, t * 4, '#a5b3bc');
      c.restore();
    }
    c.restore();
    c = scene;
  }
  function ore(id, x, y, r, t = 0) {
    const o = ores[id];
    if (!o) return;
    c.save();
    c.translate(x, y);
    c.scale(r / 25, r / 25);
    c.lineJoin = 'round';
    const col = o.color;
    glow(0, 0, 36, col + '4a');
    if (id === 19 || id === 23) {
      box(-17, -9, 34, 18, '#be6727', '#361f1b');
      dot(0, 0, 17, col, '#633617', 3);
      dot(0, 0, 12, '#c88326', '#fff5a3', 2);
      text(id === 19 ? '₣' : '≋', 0, -1, 17);
    } else if (id === 20) {
      dot(0, 0, 17, '#c77328', '#3b2721');
      box(-20, -4, 40, 7, '#74301f', '#341a16');
      box(-18, 2, 37, 4, '#a9df45');
      box(-14, -9, 28, 4, '#ffbd4a');
    } else if (id === 27) {
      path([-20, 0, 16, 0, 22, -7, 22, 7, 16, 0], null, col, 4);
      for (let j = -7; j < 16; j += 6) path([j + 4, -11, j, 0, j + 4, 11], null, col, 3);
      dot(-15, 0, 9, col, '#392827');
      dot(-17, -2, 2.4, '#30232c');
    } else if (id === 28 || id === 30 || id === 31) {
      dot(0, 0, 18, grad(-18, 36, '#fffef7', col, '#39294a'), '#201332');
      if (id === 31) {
        dot(0, 0, 14, '#121b34', col);
        path([-9, 9, -4, -3, 9, -10, 4, 4], '#fff699');
        dot(0, 0, 2, '#f54361');
      } else if (id === 30) {
        path([-18, -6, -6, 0, -9, 13, 5, 6, 13, 12, 9, -3, 15, -9], null, '#922419', 4);
      }
      dot(-7, -9, 4, '#ffffffcf');
    } else if (id === 29) {
      box(-10, -17, 20, 34, '#204246', '#cfecda');
      box(-7, -12, 14, 24, col);
      path([4, -11, -6, 2, 1, 2, -4, 11, 7, -2, 0, -2], '#26624e');
      box(-6, -21, 12, 4, '#b2bfbf');
    } else if (id === 18) {
      for (let i = 0; i < 33; i++) dot(i * 0.5 * cos(i * 0.26), i * 0.5 * sin(i * 0.26), 2 + i * 0.07, col);
    } else if ([22, 24, 26].includes(id)) {
      path([-12, 0, -24, -11, -22, 10, -12, 0, -3, -10, 12, -10, 23, 0, 10, 10, -5, 9], col, '#251528', 2);
      dot(12, -2, 2.5, '#162835');
      path([-9, 4, 8, 5, 20, 1], null, '#fff9d7', 2);
    } else {
      const metal = id < 8 || id === 16 || id === 15;
      for (const [dx, dy, a] of [
        [-12, 5, -0.64],
        [12, 6, 0.58],
        [0, -3, 0.05 * (id - 10)],
      ]) {
        c.save();
        c.translate(dx, dy);
        c.rotate(a);
        const length = (metal ? 10 : 17) + o.shape;
        path([-9, 9, -10, -length * 0.4, -1, -length, 9, -length * 0.46, 8, 10, 0, 16], col, '#251f2599', 2);
        path([-1, -length, 9, -length * 0.46, 8, 10, 0, 16], '#19172857');
        path([-10, -length * 0.4, -1, -length, 1, -length * 0.45, -6, 6], '#ffffff93');
        path([-7, -length * 0.4, -1, -length + 1, 5, -length * 0.64], null, '#fff9dd', 1.65);
        c.restore();
      }
    }
    if (t && sin(t * 2 + x * 0.5 + y) > 0.91) cross(7, -12, 6);
    c.restore();
  }
  function icon(el, id) {
    const old = c;
    c = el.getContext('2d');
    ore(id, 32, 32, 28);
    c = old;
  }
  function drillBit(x, y, size, spin, color, length = 43 * size) {
    c.save();
    c.translate(x, y);
    c.scale(length / 43, size);
    box(-4, -9, 12, 18, '#485052', '#13191d');
    path([3, -15, 43, 0, 3, 15], grad(-15, 30, '#363a43', '#eeeecf', color, '#141e26'), '#111c22', 2.5);
    for (let i = 0; i < 4; i++) {
      const u = (i + (spin % 1)) * 0.235;
      path([4 + u * 38, -13 * (1 - u), 11 + u * 34, 11 * (1 - u)], null, '#1c262d', 3);
    }
    c.restore();
  }
  function tracks(travel, reinforced) {
    if (!chassis.naturalWidth) return;
    // Keep the belt on y = 0, independent of the direction and pitch of the cab.
    const unit = 88 / chassis.naturalWidth;
    c.drawImage(chassis, 0, 344, chassis.naturalWidth, 173, -43, -19, 88, 19);
    for (const sx of [131, 263, 394, 523, 650]) {
      c.save();
      c.translate(-43 + sx * unit, -9.6);
      c.rotate(travel / (57 * unit));
      c.beginPath();
      c.arc(0, 0, 57 * unit, 0, tau);
      c.clip();
      c.drawImage(chassis, sx - 58, 374, 116, 116, -58 * unit, -58 * unit, 116 * unit, 116 * unit);
      c.restore();
    }
    const offset = ((-travel % 7) + 7) % 7;
    for (let i = 0; i < 10; i++)
      box(-36 + i * 7 + offset, -2, 4, 1.8, reinforced ? '#df9455' : '#68737b');
  }
  function machine(x, y, size, s, rig, t, preview = -1, m = null, game = null) {
    const L = s.levels.map((v, i) => v + Number(i === preview && v < Mining.upgrades[i][2].length - 1));
    const ink = '#0e171a',
      steel = grad(-52, 47, '#afc4ca', '#384951', '#141d22');
    const contact = rig.contact, dir = contact?.axis === 'x' ? contact.dir : s.dir || 1;
    const jet = rig.jet ? 1 : m?.jet || 0;
    const compression = m?.landing?.compression || 0;
    const stroke = contact ? (1 + sin(tau * m.spin)) * (0.6 + 1.8 / contact.hard) : 0;
    const recoil = m?.release ? 4 * m.release.time / 0.12 : 0;
    c.save();
    c.translate(x, y);
    c.scale(size / 119, size / 119);
    c.lineJoin = 'round';

    if (jet) {
      for (const x of [-29, 22]) {
        const len = jet * (26 + sin(t * 50) * 9 + L[6] * 2);
        if (rig.grounded) {
          path([x - 6, -8, x + 6, -8, x + len, 0, x - len, 0], '#17d8ff99');
          glow(x, -1, len * 0.65, '#4efeffaa');
        } else {
          let reach = 4 + len;
          if (game && !s.escape) {
            const px = s.x + x * modelUnit(), cell = Math.floor(px), floor = Math.ceil(s.y);
            if (game.world.at(cell, floor) !== AIR) {
              const { left, right } = rockSpan(game, cell, floor);
              if (px >= left && px <= right) reach = Math.min(reach, (floor - s.y) / modelUnit());
            }
          }
          path([x - 9, -7, x + 10, -7, x, reach], '#17d8ff99');
          path([x - 5, -7, x + 5, -7, x, Math.min(len * 0.7, reach * 0.7)], '#fff2be');
        }
      }
    }
    // The suspension stays behind the cab when it pitches.
    if (m) box(-31, -22, 62, 8, '#31383c');
    // The upper and lower parts of the same illustration move as rigid pieces.
    c.save();
    c.translate(0, -19 + compression + (m?.load || 0));
    c.rotate(m?.pitch || 0);
    c.scale(dir, 1);
    c.translate(contact?.axis === 'x' ? -stroke * 0.5 : 0, 19);
    if (game && s.y > 0) {
      const units = 1 / modelUnit(), end = 28 + game.val(8) * units;
      const beam = c.createLinearGradient(28, -51, end, -51);
      beam.addColorStop(0, '#fffbdc55');
      beam.addColorStop(1, '#fff7ad00');
      c.save();
      c.globalAlpha = Math.min(1, s.y);
      path([28, -51, end, -51 - 1.7 * units, end, -51 + 0.8 * units], beam);
      c.restore();
    }
    if (chassis.naturalWidth) {
      c.drawImage(chassis, 0, 0, chassis.naturalWidth, 346, -48, -57, 88, 38);
    }
    if (s.vehicle === 1) {
      // Twin exhaust stacks and the reinforced hopper.
      c.save();
      c.translate(-stroke * 0.6, (m?.load || 0) - stroke * 0.45);
      for (const a of [-43, -36]) {
        box(a, -60, 5, 31, steel, ink, 1);
        box(a - 1, -61, 7, 4, '#353a40', ink, 1);
      }
      path(
        [-54, -47, -15, -42, -10, -21, -44, -21],
        grad(-47, 26, '#ffb046', '#bc3016', '#601823'),
        ink,
        1.6,
      );
      stripes(-44, -37, 27, 5);
      for (let j = 0; j < 4; j++) dot(-38 + j * 7, -25, 1.2, '#ffda95');
      c.restore();
      box(29, -33, 12, 22, steel, ink, 1);
    } else if (s.vehicle === 2) {
      path(
        [-54, -35, -43, -49, -16, -50, -8, -36, 7, -28, 34, -27, 42, -15, -45, -15],
        grad(-50, 35, '#92ffff', '#207f94', '#253655'),
        ink,
        1.5,
      );
      for (let a = -41; a < 0; a += 7) path([a, -32, a + 4, -21], null, '#122a41', 4);
      for (const a of [-46, 33]) {
        box(a, -43, 7, 34, steel, ink, 1);
        box(a, -38, 7, 9, '#59fafd', ink, 1);
        glow(a + 3, -35, 9, '#00eaff9a');
      }
      path([-9, -43, 0, -58, 24, -58, 37, -44], null, '#273e59', 5);
      path([-8, -44, 0, -59, 24, -59, 36, -45], null, '#87faff', 1.5);
    }
    const cargo = s.cargo.findIndex(Boolean);
    if (cargo >= 0) ore(cargo, -30, -44 - L[3], 7 + L[3] * 0.65);
    if (L[3]) box(-41, -43 - L[3], 22, 1 + L[3] * 0.5, steel, ink, 0.6);
    if (L[2]) box(-47, -35, 5 + L[2] * 0.55, 13, '#c33e23', ink, 1);
    if (L[9]) {
      if (m) box(-49, -31, 9, 6, steel, ink, 1);
      box(-54, -34, 6, 12, '#ffba52', ink);
    }
    if (L[7]) {
      path([-4, -49, -4, -55 - L[7]], null, '#bed6d8', 2);
      dot(-4, -55 - L[7], 3, '#5effcd', ink);
    }
    if (L[12]) box(8, -56, 8, 5, '#6edcfa', ink);
    if (L[14]) {
      path([-17, -44, -17, -58], null, '#cbdae6', 2);
      path([-27, -61, -22, -55, -15, -54, -9, -58], '#7297a8', '#c9f9ff', 1.5);
      dot(-18, -61, 2 + L[14] * 0.45, '#96fff1');
    }
    for (let i = 0; i < L[1]; i++) box(-35 + i * 1.6, -29, 1, 6, '#ffd662');
    for (let i = 0; i < L[5]; i++) box(-6 + i * 1.6, -37, 1, 5, '#6be7fa');
    if (L[8]) glow(28, -51, 7 + L[8] * 3, '#afffffdf');
    if (L[4]) box(-38, -21, 32, 1 + L[4] * 0.5, steel, ink, 0.7);
    if (L[11]) path([-40, -16, -33, -14, 30, -14], null, '#ff6737', 1 + L[11] * 0.5);
    if (s.hp < Mining.upgrades[4][2][L[4]] * 0.62) {
      path([-12, -35, 0, -28, -6, -24, 6, -17], null, ink, 3);
      if (s.hp < Mining.upgrades[4][2][L[4]] * 0.3) smoke(-17, -53, t * 3);
    }
    const bitColor = ['#a2b3bb', '#ee8f45', '#58baca', '#c799fa', '#95f5be', '#ffbc43', '#ffe594'][L[0]];
    const gauge = 0.78 + L[0] * 0.043 + (s.vehicle === 1 ? 0.18 : 0);
    if (contact?.axis !== 'x') {
      // The hydraulic head folds in for transport. Its mount and the cab never move between layers.
      const extension = m?.extension ?? Number(!m || (s.y <= 0 && !contact));
      const length = 14 + (43 * gauge - 14) * extension - (m?.release?.axis === 'x' ? recoil : 0);
      drillBit(35, -22, gauge, m ? 0 : t * 9, bitColor, length);
    }
    c.restore();
    tracks(m?.travel || 0, L[10]);
    if (L[6]) {
      const top = m ? -Math.max(6, L[6] + 3) : -6;
      for (const a of [-29, 22]) box(a - 4, top, 9, L[6] + 2, '#598a96', ink, 1);
    }
    if (L[13]) {
      if (m) box(-42 * dir - 1, -21, 3, 10, '#67727a', ink, 1);
      dot(-42 * dir, -11, 2 + L[13], '#8affe6', ink);
    }

    if (contact) {
      // Pin the tip to the exposed face. Only the piston moves under load.
      const units = 1 / modelUnit();
      const down = contact.axis === 'y';
      const px = (contact.px - s.x) * units, py = (contact.py - s.y) * units;
      const dx = px - (down ? 0 : dir * 34), dy = py + (down ? 22 : 23);
      const length = Math.hypot(dx, dy) + stroke;
      c.save();
      c.translate(px, py);
      c.rotate(Math.atan2(dy, dx));
      box(-length - 4, -6, 10, 12, steel, ink, 1);
      drillBit(-length, 0, gauge, m.spin, bitColor, length);
      c.restore();
    } else if (m?.release?.axis === 'y') {
      c.save();
      c.rotate(Math.PI / 2);
      drillBit(-16, 0, gauge * 0.72, 0, bitColor, 8 + recoil * 2);
      c.restore();
    }
    if (s.shield > 0) dot(3, -32, 64, '#7bfff820', '#73ffe9', 2.5);
    c.restore();
  }

  const buildings = load('base.webp'),
    strata = load('strata.webp');
  function structure(index, x, y, width) {
    if (!buildings.naturalWidth) return;
    const sx = [2, 447, 889, 1334, 0, 447, 888, 1331][index];
    const sy = index < 4 ? 6 : 440;
    c.drawImage(buildings, sx, sy, 440, 418, x - width * 0.5, y - width * 0.95, width, width * 0.95);
  }
  function worker(x, y, t, col) {
    c.save();
    c.translate(x, y);
    const stride = 5 * sin(t * 5);
    for (const side of [-1, 1]) {
      path([0, -21, side * stride, -4, side * stride + 4, -3], null, '#19232b', 7);
      path([0, -31, side * 8, -24, side * (11 - stride), -22], null, '#362627', 5);
    }
    box(-8, -35, 16, 19, col, '#242229');
    box(-7, -24, 14, 3, '#ffee9e');
    dot(0, -41, 8, '#f3a467', '#1d2028');
    box(-4, -44, 12, 5, '#244053');
    path([-10, -44, -8, -51, -1, -54, 6, -52, 9, -46, 13, -45, 13, -43, -10, -43], '#ffb319', '#302514');
    c.restore();
  }
  function garage(i, t, active) {
    const repair = i === 7,
      ink = '#111b23',
      trim = repair ? '#dc4726' : '#287895';
    const roof = repair ? -188 : -218;
    box(-130, roof, 260, -roof, grad(roof, -roof, '#69757b', '#232f39'), ink, 5);
    for (let x = -122; x < 128; x += 13) box(x, roof, 4, -roof, '#101a2660');
    path(
      [-152, roof + 4, -146, roof - 18, -96, roof - 44, 85, roof - 44, 145, roof - 19, 152, roof + 4],
      grad(roof - 42, 48, '#ffd18c', trim, '#202b33'),
      ink,
      5,
    );
    for (let x = -100; x < 110; x += 24)
      box(x, roof - 28, 20, 15, grad(roof - 28, 15, '#244753', '#e0f1dd'), ink);
    box(-100, -125, 200, 122, grad(-125, 125, '#081019', '#383a3a'), ink, 6);
    for (const x of [-116, 101]) {
      box(x, -137, 16, 137, trim, ink, 3);
      for (let i = 0; i < 5; i++) path([x, -20 - i * 22, x + 16, -31 - i * 22], null, '#ffb72d', 6);
      dot(x + 8, -152, 5, '#ffc949');
      glow(x + 8, -152, 28 + sin(t * 4) * 7, '#ffb83eac');
    }
    box(-96, -118, 192, 8, '#fff4b3');
    const height = active ? 12 : 67 + 10 * sin(t * 1.5);
    for (let y = 0; y < height; y += 9) box(-97, -125 + y, 194, 8, '#637983', ink, 1);
    stripes(-98, -125 + height, 196, 9);
    if (repair) {
      dot(0, roof - 11, 25, trim, ink, 3);
      box(-6, roof - 28, 12, 34, '#fff3cc');
      box(-17, roof - 17, 34, 12, '#fff3cc');
      if (sin(t * 13) > 0.2) cross(76, -34, 9);
    } else {
      text('H · 03', 0, roof - 9, 29, '#d7faff');
      if (!active && chassis.naturalWidth) c.drawImage(chassis, -62, -64, 103, 64);
    }
  }
  function building(i, x, y, size, t, active, door) {
    c.save();
    c.translate(x, y);
    c.scale(size / 100, size / 100);
    const [, , label, col] = stations[i],
      width = i === 2 ? 320 : 304;
    if (i >= 7) garage(i, t, active);
    else structure(i, 0, -2, width);
    if (i === 0) {
      c.save();
      c.translate(50, -33);
      c.rotate(-0.48);
      belt(0, 0, 108, t);
      c.restore();
      // Ted snoozes at the scales. Ears and tail bob at different rates.
      box(-116, -38, 110, 33, '#703e25', '#241d21', 3);
      box(-122, -42, 123, 9, '#cc863b', '#241d21', 2);
      const bob = 2 * sin(t * 2);
      path([-88, -50, -120, -53, -128, -40 + sin(t * 3) * 7], null, '#34424e', 9);
      dot(-85, -61 + bob, 21, '#66778a', '#202431');
      path([-73, -61, -72, -86, -56, -76, -39, -84, -36, -58], '#677a91', '#222637');
      dot(-55, -61 + bob, 19, '#798da2', '#202431');
      for (const a of [-64, -48])
        path([a - 4, -62 + bob, a, -60 + bob, a + 4, -62 + bob], null, '#152338', 2);
      dot(-56, -56 + bob, 3, '#382933');
      text('z', -28, -80 - 8 * sin(t * 2), 19, '#edf9ff');
    }
    if (i === 1) {
      smoke(97, -264, t);
      for (let v = 0; v < 76 * door; v += 10) box(-61, -81 + v, 122, 9, '#68777c', '#101820', 1);
    }
    if (i === 3 || i === 6) {
      const [a, b] = i === 3 ? [105, -265] : [-87, -218];
      dot(a, b, 4, '#ffd77a');
      glow(a, b, 17 + 10 * sin(t * 4), '#ff5f19ee');
    }
    if (i !== 0) worker((i % 2 ? -1 : 1) * (124 + 28 * sin(t * 0.64 + i)), -3, t + i, col);
    if (i === 5) {
      c.save();
      c.translate(-60, -204);
      c.rotate(sin(t * 1.2) * 0.65);
      path([-31, -14, -19, 5, 0, 11, 20, 5, 31, -14], '#869faa', '#192936', 3);
      path([0, 6, 0, -21], null, '#b1bec2', 4);
      dot(0, -20, 5, '#ef5536');
      c.restore();
    }
    const sy = [-147, -121, -127, -98, -109, -93, -118, -146, -155][i];
    const len = label.length * 14 + 48;
    box(-len / 2, sy - 15, len, 30, '#0f1b20', '#87939a', 2);
    text(label, 0, sy, 23, active ? '#fff0a7' : col);
    for (const a of [-1, 1]) dot(a * (len * 0.5 - 8), sy, 3, active ? '#6affb7' : '#b8bdab');
    if (active) box(-126, -4, 252, 4, col);
    c.restore();
  }
  const textures = new Map();
  function stone(z, n) {
    const id = z * 10 + n;
    if (textures.has(id)) return textures.get(id);
    const img = document.createElement('canvas');
    img.width = img.height = 112;
    const old = c;
    c = img.getContext('2d');
    const [, , base, seam] = regions[z];
    box(0, 0, 112, 112, grad(0, 112, base, seam));
    if (strata.naturalWidth) {
      const texture = z < 9 ? z : [8, 4, 6, 5, 7][z - 9];
      const ox = (texture % 3) * 418 + 5 + 136 * (n % 3),
        oy = Math.floor(texture / 3) * 418 + 5 + 136 * Math.floor(n / 3);
      c.drawImage(strata, ox, oy, 136, 136, 0, 0, 112, 112);
      if (z >= 9) box(0, 0, 112, 112, base + '80');
      box(0, 0, 112, 112, grad(0, 112, base + '0c', seam + '54'));
      box(0, 0, 112, 2, '#ffebbb1a');
      box(0, 110, 112, 2, '#170f1944');
      textures.set(id, img);
    }
    c = old;
    return img;
  }

  // Only exposed faces recede. Share the inset with the next stone where possible
  // to keep ore and scanner labels legible. All coordinates here are in metres.
  function rockSpan(game, x, y) {
    const air = (dx) => game.world.at(x + dx, y) === AIR;
    const left = air(-1), right = air(1), cut = wallInset();
    if (!left && !right) {
      return { left: x + (air(-2) ? cut / 2 : 0), right: x + 1 - (air(2) ? cut / 2 : 0) };
    }
    // Split the cut on a one-cell pillar. Favour the occupied side only at vehicle height.
    const offset = x + 0.5 - game.s.x, dy = y - game.s.y;
    const edge = 0.5 + Mining.half;
    const near = clamp(1 - Math.max(dy, -dy - 1 - clearance()) / 2, 0, 1);
    const split = 0.5 + 0.5 * near * clamp(offset / edge, -1, 1);
    // Leave a supporting lip under the tracks when approaching a drop or drilling down.
    const support = dy >= 0 && dy < 1 && game.world.at(x, y - 1) === AIR;
    const inset = support ? Math.min(cut, 0.2 + dy * 0.5 + Math.max(0, Math.abs(offset) - edge) * 3) : cut;
    if (left && right) return { left: x + split * inset, right: x + 1 - (1 - split) * inset };
    if (left) return { left: x + inset, right: x + 1 + (air(2) ? 0 : cut / 2) };
    return { left: x - (air(-2) ? 0 : cut / 2), right: x + 1 - inset };
  }

  function rockBounds(game, x, y, u, X, Y) {
    const { left, right } = rockSpan(game, x, y);
    const ceiling = game.world.at(x, y + 1) === AIR;
    // At a bend continue the roof cut into the corner, retaining the shared stone below.
    let corner = null;
    if (!ceiling && (game.world.at(x - 1, y + 1) === AIR || game.world.at(x + 1, y + 1) === AIR)) {
      const below = rockSpan(game, x, y + 1);
      if (below.left > left || below.right < right)
        corner = [X(Math.max(left, below.left)), X(Math.min(right, below.right))];
    }
    const height = u * (ceiling || corner ? 1 - roofInset() : 1);
    return { a: X(left), b: Y(y), width: (right - left) * u, height, corner, ceiling };
  }

  function tunnel(game, x, y, a, b, u) {
    const sx = shaft(game.s.seed, y),
      site = chamber(x, y),
      relic = site >= 0;
    const built = relic || (y % 64 > 16 && y % 64 < 42 && Math.abs(x - sx) < 7);
    if (built) {
      box(a, b, u, u, relic ? '#172d32' : '#372929');
      for (let i = 0; i < 3; i++) box(a, b + (u * i) / 3, u, 2, '#091519');
      if (x % 2 === 0) {
        box(a, b, u * 0.13, u, '#79503a');
        box(a, b, u, 0.12 * u, '#936243');
      }
      if (x === sx) {
        for (const d of [0.26, 0.7]) box(a + d * u, b, 0.06 * u, u, '#b39d7a');
        for (let i = 0; i < 4; i++) box(a + 0.26 * u, b + (u * i) / 4, u * 0.44, 3, '#bfa888');
      }
    }
    const loose = game.s.loose[key(x, y)];
    if (loose != null) ore(loose, a + 0.5 * u, b + 0.76 * u, u * 0.22, time);
  }
  // Paint each cavern as one continuous scene behind the mined cells and loose cargo.
  function cavern(seed, room, u, X, Y, t) {
    const { x, centre, z } = room;
    c.save();
    c.translate(X(x + 0.5), Y(centre));
    c.scale(u / 100, u / 100);
    c.beginPath();
    for (let row = -4; row <= 4; row++) {
      const band = Mining.basin(seed, centre + row);
      if (band?.z === z) c.rect(-band.radius * 100 - 50, row * 100, band.radius * 200 + 100, 100);
    }
    c.clip();
    const hot = z === 12,
      lake = z === 10;
    box(-1150, -400, 2300, 900, grad(-400, 900, '#080c19', regions[z][3], '#0d1121'));
    if (z === 11) {
      for (let a = -600; a <= 600; a += 200) {
        box(a - 30, -400, 60, 900, '#314049', '#0f212a', 7);
        for (let b = -370; b < 500; b += 72) box(a - 24, b, 48, 4, '#19262e');
        box(a - 66, -239, 132, 12, '#adffd9');
        glow(a, -238, 165, '#7affce69');
        box(a - 66, 161, 132, 310, '#293e40', '#101e25', 6);
        box(a - 53, 180, 106, 76, '#062827', '#699691', 4);
        for (let n = 0; n < 5; n++) box(a - 43, 193 + n * 11, 52 + sin(t * 4 + n + a) * 29, 4, '#74ff9d');
        for (let n = 0; n < 6; n++) box(a - 43, 310 + n * 14, 86, 7, '#121b22');
        stripes(a - 64, 438, 128, 22);
        c.beginPath();
        c.moveTo(a, -400);
        c.quadraticCurveTo(a + 100, -15, a + 210, -313);
        c.lineWidth = 12;
        c.strokeStyle = '#08121c';
        c.stroke();
      }
      text('LAB  07', 0, 3, 96, '#819b8a');
      structure(3, 276, 450, 471);
    } else {
      for (let j = 0; j < 38; j++) {
        const a = j * 66 - 1200,
          high = hash(seed + centre, j, 7);
        path([a, -400, a + 50, -310 + high * 260, a + 116, -400], '#080f1ec4');
        path([a, 500, a + 60, 420 - high * 270, a + 140, 500], '#0c1625ae');
      }
      if (lake || hot) {
        box(
          -1150,
          0,
          2300,
          500,
          grad(0, 500, ...(hot ? ['#ffb22e', '#b73c12', '#522020a6'] : ['#289ec8', '#0b487d', '#09254abb'])),
        );
        const wave = [];
        for (let a = -1150; a <= 1150; a += 12)
          wave.push(a, 4 + sin(a * 0.035 + t * 3) * 4 + sin(t + a * 0.017) * 3);
        path(wave, null, hot ? '#fff899' : '#97fff8', 7);
        for (let j = 0; j < 90; j++) {
          const a = hash(seed, j, 9) * 2300 - 1150,
            phase = (hash(seed, j, 3) + t * 0.14) % 1;
          const b = 500 * (1 - phase);
          dot(a + sin(t * 3 + j) * 5, b, 2 + (j % 5), hot ? '#ffdd75' : '#b8ffff54');
          if (j % 4 === 0) {
            glow(a, 0, 160, hot ? '#ff9c3d7e' : '#7efffc50');
            path([a - 60, b, a, b + sin(t + j) * 5, a + 49, b - 2], null, hot ? '#ffbc325b' : '#bbffff27', 3);
          }
          if (lake && j % 7 === 0) {
            const fx = ((t * 32 + a + 1150) % 2300) - 1150,
              fy = 110 + hash(j, 7, seed) * 300 + sin(t * 2 + j) * 12;
            path(
              [fx - 36, fy - 12, fx + 6, fy + 12, fx + 31, fy, fx + 6, fy - 12, fx - 36, fy + 12],
              '#082439ae',
            );
            dot(fx + 16, fy - 2, 2, '#81e9ff');
          }
        }
      } else if (z === 9) {
        for (let j = -8; j < 9; j++) {
          const a = j * 93,
            b = 72 - j * j * 2.4,
            len = 262 - Math.abs(j) * 19;
          dot(a, b, 27, '#ae8d6a', '#473837', 7);
          for (const side of [-1, 1]) {
            c.beginPath();
            c.moveTo(a, b);
            c.quadraticCurveTo(a + 122, b + side * len * 0.6, a + 45, b + side * len);
            c.strokeStyle = '#b49a77';
            c.lineWidth = 17;
            c.stroke();
          }
          path([a, b, a + 93, 72 - (j + 1) ** 2 * 2.4], null, '#ceae7e', 16);
        }
        path([-736, -96, -852, -194, -1044, -85, -951, 52, -801, 20], '#c6a780', '#664e47', 12);
        dot(-883, -84, 44, '#28232c', '#846554', 9);
        path([816, -100, 1053, -268, 1005, -91, 1085, 32], '#c9ab83', '#80604d', 11);
      } else if (z === 13) {
        for (let j = 0; j < 210; j++)
          dot(hash(j, 2, seed) * 2300 - 1150, hash(j, 3, seed) * 900 - 400, 1.7 + sin(j + t), '#fdedff');
        glow(0, 84, 399, '#932fffea');
        for (let j = 0; j < 3; j++) {
          c.beginPath();
          c.ellipse(0, 84, 220 + j * 52, 77, t * 0.45 + j, 0, tau);
          c.strokeStyle = '#b6a1ff';
          c.lineWidth = 4;
          c.stroke();
        }
        dot(0, 84, 114, '#0b113a', '#d6cbff', 6);
        ore(31, 0, 84, 69, t);
      }
    }
    c.restore();
  }
  function hazard(i, a, b, u, t) {
    const x = a + u * 0.5,
      y = b + u * 0.5,
      col = regions[i][4];
    if (Mining.vents.includes(i)) {
      const hot = i === 5 || i === 12 ? '#ff8a29' : i === 2 ? '#84ff68' : i === 10 ? '#54d6ff' : '#ff8ed5';
      glow(x, y, u * 0.81, hot + '8f');
      for (let j = 0; j < 7; j++) {
        const f = (t * 0.7 + j * 0.32) % 1;
        dot(
          x + sin(j * 8 + t) * u * 0.25,
          y + (0.38 - f * 0.72) * u,
          u * (0.03 + 0.1 * f),
          hot + 'bd',
          '#fff4a688',
          1,
        );
      }
      if (i === 5 || i === 12)
        path(
          [a, b + u, a, b + u * 0.74, x, b + u * (0.57 + 0.1 * sin(t * 4)), a + u, b + u * 0.7, a + u, b + u],
          '#ff6920',
          '#ffcb35',
          2,
        );
    } else if (Mining.pursuers.includes(i)) {
      dot(x, y, u * 0.32, '#0e1321', col, 2);
      for (const k of [-1, 1]) dot(x + k * u * 0.13, y + sin(t * 4) * 2, u * 0.057, '#ff5533');
      if (i === 3 || i === 11)
        for (let j = 0; j < 8; j++)
          dot(x + u * 0.34 * cos(j * 0.785 + t), y + u * 0.34 * sin(j * 0.785 + t), u * 0.07, '#959592');
      else
        for (const k of [-1, 1])
          path(
            [x + k * u * 0.3, y - u * 0.15, x + k * u * 0.35, y - u * 0.44, x + k * u * 0.08, y - u * 0.25],
            '#302038',
            col,
            1,
          );
    } else
      path(
        [a + u * 0.17, b, x, y - u * 0.1, a + u * 0.4, y, x + u * 0.13, b + u * 0.75, x, b + u],
        null,
        i === 4 ? '#acffff' : '#231617',
        u * 0.07,
      );
  }
  function emit(x, y, n, col, contact, burst = false) {
    const abrasion = contact && !burst;
    for (let i = 0; i < n; i++)
      dust.push({
        x,
        y,
        dx: contact?.axis === 'x' ? -contact.dir * (0.4 + Math.random() * 2) : Math.random() * 5 - 2.5,
        dy: -Math.random() * 3 - (burst ? 1.4 : 0),
        life: abrasion ? 0.11 + Math.random() * 0.2 : 0.22 + Math.random() * 0.55,
        radius: abrasion ? 0.6 + Math.random() : i % 3 ? 2 : 3 + Math.random() * 4,
        col,
      });
    if (dust.length > 250) dust.splice(0, dust.length - 250);
  }
  function step(game, dt) {
    const { s, rig } = game, m = motion, face = rig.contact;
    shake = Math.max(0, shake - dt * 19);
    for (const p of dust) {
      p.life -= dt;
      p.x += p.dx * dt;
      p.y += p.dy * dt;
      p.dy += dt * 9;
    }
    if (dust.length) dust = dust.filter((p) => p.life > 0);

    // Convert ground displacement to wheel travel once. Free wheels lose momentum in the air.
    if (rig.grounded) m.roll = rig.dx / modelUnit() / dt;
    else m.roll *= Math.exp(-dt * 5);
    m.travel += m.roll * dt;
    const extend = s.y > 0 || face ? 0 : 1;
    m.extension = Mining.towards(m.extension ?? extend, extend, dt * (face ? 20 : 8));
    m.jet = rig.jet ? 1 : Math.max(0, m.jet - dt * 11);
    const mass = rig.mass || game.mass;
    const response = 1 - Math.exp(-dt * 24 / mass);
    const torque = rig.grounded ? clamp(-rig.ax * mass / 850, -0.075, 0.075) : 0;
    m.pitch += (torque - m.pitch) * response;
    const pressure = face ? 1 + Math.min(2.5, face.hard * 0.5) : Math.abs(torque) * 24;
    m.load += (pressure - m.load) * response;
    const land = m.landing;
    if (land) {
      const press = 0.045 + s.vehicle * 0.015;
      const relax = 0.135 + s.vehicle * 0.04;
      land.age += dt;
      land.compression = land.force * (land.age < press
        ? sin(Math.PI / 2 * land.age / press)
        : 0.5 + 0.5 * cos(Math.PI * (land.age - press) / relax));
      if (land.age >= press + relax) m.landing = null;
    }
    if (m.release) {
      m.release.time -= dt;
      if (m.release.time <= 0 || face || rig.jet || (m.release.axis === 'x' && m.release.dir !== s.dir))
        m.release = null;
    }
    if (face) {
      m.spin = (m.spin + dt * (5 + 5 / face.hard)) % 1;
      m.chips += dt * (60 + 48 / face.hard);
      const count = Math.floor(m.chips);
      m.chips -= count;
      if (count) {
        const { px, py } = cuttingPoint(face);
        emit(px, py, count, ores[face.tile]?.color || '#ffbe69', face);
      }
    } else m.chips = 0;
  }
  function fracture(game, face, f, u, X, Y) {
    const { a, b, width, height } = rockBounds(game, face.x, face.y, u, X, Y);
    const px = X(face.px), py = Y(face.py);
    const axis = face.axis === 'y' ? Math.PI / 2 : face.dir === 1 ? 0 : Math.PI;
    c.save();
    c.beginPath();
    c.rect(a, b, width, height);
    c.clip();
    for (let j = -2; j <= 2; j++) {
      const angle = axis + j * 0.52, reach = (0.1 + f * 0.76) * u;
      const bend = angle + (j % 2 ? 0.3 : -0.24);
      path([
        px, py, px + cos(angle) * reach * 0.32, py + sin(angle) * reach * 0.32,
        px + cos(bend) * reach * 0.62, py + sin(bend) * reach * 0.62,
        px + cos(angle) * reach, py + sin(angle) * reach,
      ], null, '#211918', 1 + f * 2.5);
    }
    const top = face.axis === 'y' ? b + height - 10 : b + 5, pad = Math.min(6, width * 0.1);
    box(a + pad, top, width - 2 * pad, 5, '#0f1219');
    box(a + pad, top, (width - 2 * pad) * f, 5, '#ffc13a');
    c.restore();
  }
  function can(x, y, width, t) {
    c.save();
    c.translate(x, y);
    c.scale(width / 150, width / 150);
    const gold = grad(-32, 65, '#ffed86', '#cd7925', '#faba3e', '#965026');
    glow(0, 0, 125 + sin(t * 4) * 9, '#ffd34499');
    function rim(y, color) {
      c.beginPath();
      c.ellipse(0, y, 74, 17, 0, 0, tau);
      c.fillStyle = color;
      c.fill();
      c.strokeStyle = '#fff496';
      c.lineWidth = 3;
      c.stroke();
    }
    rim(30, '#ae5c19');
    box(-74, -30, 148, 60, gold, '#fbe576');
    rim(-30, '#d48020');
    rim(-35, '#ffdc66');
    c.beginPath();
    c.ellipse(-11, -35, 23, 7, 0, 0, tau);
    c.strokeStyle = '#af6819';
    c.stroke();
    box(-65, -11, 6, 39, '#fffcc298');
    box(52, -13, 9, 43, '#803b1966');
    ore(24, 0, 9, 39, t);
    cross(60, -41, 5 + sin(t * 3) * 4);
    c.restore();
  }
  function drawCore(g, t, u, X, Y) {
    const base = Y(CORE);
    box(X(55), Y(CORE - 5), 19 * u, 5 * u, '#151421');
    for (let j = 55; j < 74; j++) {
      box(X(j), Y(CORE - 5), u * 0.18, u * 5, '#423a55', '#121521', 2);
      dot(X(j + 0.45), Y(CORE - 4.65), u * 0.1, '#f75a3a');
    }
    stripes(X(55), base - u * 0.15, u * 19, u * 0.15);
    if (g.s.won) return;
    structure(7, X(64.5), base, u * 5.2);
    for (let i = 0; i < 3; i++) {
      const x = X(gears[i] + 0.5),
        y = Y(CORE - 1.48);
      const col = i < g.s.locks ? '#75ffc2' : i === g.s.locks ? '#ffd250' : '#987f95';
      dot(x, y, 0.53 * u, '#161722', col, 3);
      for (let j = 0; j < 8; j++)
        dot(x + 0.53 * u * cos(t + j * 0.785), y + 0.53 * u * sin(t + j * 0.785), u * 0.09, col);
      text(String(i + 1), x, y, u * 0.49, col);
      if (g.world.at(gears[i], CORE - 1) === SEAL) {
        const { left, right } = rockSpan(g, gears[i], CORE - 1);
        box(X(left), base - u, (right - left) * u, u, '#826442', '#fec846', 3);
      }
    }
    const x = X(64.5),
      y = Y(CORE - 3.45) + sin(t * 2) * 4;
    const boss = g.s.warden;
    if (boss) {
      const target = X(g.anchor + .5);
      const red = boss.aim !== null;
      const ink = red ? '#ff6355' : '#cb90f8';
      for (let j = -3; j <= 3; j++) {
        for (let k = 0; k < 14; k++) {
          const a = k / 14;
          dot(x + u * (j * (.2 + a * .68) + a * sin(t * 4 + j + a * 6) * .42),
            y + u * (.3 + a * 1.25 + a * sin(t * 3 + j) * .34), u * (.22 - a * .12), ink);
        }
      }
      dot(x, y, u * 1.03, '#732b78', ink, 3);
      for (const side of [-1, 1]) {
        dot(x + side * u * .42, y, .3 * u, '#fff9d1');
        dot(x + side * u * .42, y + .09 * u, .15 * u, '#151421');
      }
      if (red) {
        const strike = X(boss.aim);
        box(strike - u * 1.1, base - 5 * u, 2.2 * u, 5 * u, '#fe29354d', '#ff5144');
        const reach = (1 - boss.timer / 1.3) ** 4;
        box(strike - u * .52, base - 5 * u, 1.04 * u, (1 + reach * 4) * u, ink);
        text('!', strike, base - u * 2, u, '#fff2bf');
      }
      box(target - u * .6, base - u * .21, 1.2 * u, u * .21, '#f5ce40');
      text('↓', target, base - u * (1.45 + .12 * sin(t * 6)), u, '#fff8a3');
      return;
    }
    can(x, y, u * 2.48, t);
    if (g.s.locks === 3) return;
    const press = X(g.pressX);
    box(press - u * 0.31, base - 4.9 * u, 0.62 * u, 4.48 * u, '#8d4a46a8');
    stripes(press - u * 0.57, base - u * 0.55, u * 1.14, 0.32 * u);
  }

  function drawShaft(f, u, X, Y, t) {
    const x = X(f.x + 0.5), b = Y(f.y), lip = Y(f.top);
    if (x < -9 * u || x > w + 9 * u) return;
    const mint = '#70f7bb', amber = '#ffcd52';
    if (f.y < 100) {
      const ground = Y(0);
      box(x - 1.36 * u, ground - 1.4 * u, u * .1, 1.4 * u, '#70838a');
      box(x - 1.45 * u, ground - 1.5 * u, 2.9 * u, .55 * u, '#14232b', mint);
      text((f.side < 0 ? 'WEST' : 'OST') + '  X ' + f.x, x, ground - 1.23 * u, u * .27, mint);
    }
    if (b < 0 || lip > h) return;
    for (const dir of [-1, 1]) {
      const rail = x + dir * u * 1.38;
      box(rail - .045 * u, lip, .09 * u, b - lip, '#42585d', '#172931', 1);
      for (let d = f.top; d < f.y; d += 3) {
        const a = Y(d + .33);
        if (a < -u || a > h) continue;
        box(rail - u * .11, a, .22 * u, .16 * u, '#81969c', '#202c33', 1);
        dot(rail, a, u * .048, mint);
      }
    }
    const vein = X(f.vein + .5);
    stripes(x - 1.4 * u, lip, 2.8 * u, u * .12);
    box(x - .78 * u, b - 2.38 * u, 1.56 * u, .65 * u, '#10282b', mint);
    text('✚  ' + f.y + ' m', x, b - 2.06 * u, .27 * u, mint);
    glow(x, b - 2 * u, u * (.7 + .08 * sin(t * 3)), '#73ffbe42');
    for (let d = 2; d < Math.abs(f.vein - f.x); d++)
      text(f.side < 0 ? '←' : '→', x + u * d * f.side, b - 1.55 * u, .48 * u, amber);
    box(vein - u * .59, b - 1.97 * u, 1.18 * u, .49 * u, '#312317', amber);
    text('X ' + f.vein, vein, b - 1.72 * u, .26 * u, amber);
    text('▼', vein, b - .9 * u, u * .35, amber);
  }

  function draw(game, t, dt, launch = 1) {
    if (launch === 1) t = game.s.clock;
    time = t;
    c = scene;
    const s = game.s,
      rig = game.rig,
      zone = game.zone;
    const u = metre(), ground = horizon();
    // Leave room for the fully deployed drill at both world edges.
    const margin = w / (2 * u) - 1.1;
    const cx = clamp(s.x, margin, Mining.WIDTH - margin);
    const cy = s.y < 0 ? Math.min(0, s.y + 0.9) : s.y;
    const X = (x) => (x - cx) * u + w * 0.5,
      Y = (y) => (y - cy) * u + ground;
    const base = Y(0);
    c.save();
    if (shake) c.translate(sin(t * 53) * shake, cos(t * 67) * shake);
    box(-10, -10, w + 20, h + 20, '#10141e');
    if (base > 0 && mountains.naturalWidth) {
      const mh = Math.max(ground + u * 2.25, w * 0.45),
        mw = Math.max((mh * 16) / 9, w * 1.14);
      c.drawImage(mountains, (w - mw) / 2 - (cx - 64) * u * 0.008, base - mh, mw, mh);
      box(-5, base - 12, w + 10, 13, '#141a20');
      stations.forEach(([x], i) => {
        if (X(x) > -u * 2 && X(x) < w + u * 2)
          building(i, X(x + 0.5), base, u, t, i === game.station, 1 - launch);
      });
      const cart = 68.5 + sin(t * 0.21) * 18;
      c.save();
      c.translate(X(cart), base - 5);
      c.scale((Math.sign(cos(t * 0.21)) * u) / 110, u / 110);
      box(-48, -26, 90, 16, '#ba5b22', '#131e23', 3);
      box(12, -43, 26, 22, '#75c6ca', '#142531', 3);
      stripes(-46, -24, 50, 7);
      for (const wheel of [-30, 24]) dot(wheel, -8, 9, '#64727a', '#161b21', 5);
      glow(40, -21, 20, '#ffe18fc9');
      c.restore();
      const open = s.y > 0 && !s.escape;
      for (let i = Math.floor(cx - w / u / 2); i <= cx + w / u / 2; i++) {
        if (open && game.world.at(i, 0) === AIR) continue;
        const { left, right } = open ? rockSpan(game, i, 0) : { left: i, right: i + 1 };
        box(X(left), base - 5, (right - left) * u + 1, 6, '#644938');
        box(X(left), base - 6, (right - left) * u - 2, 2, '#e9b56e');
      }
    }
    const scan = s.scan > 0 ? 9 + game.val(7) : game.val(7);
    for (let band = Math.floor((cy - h / u - 5) / 32); band <= Math.floor((cy + h / u + 5) / 32); band++) {
      const room = Mining.basin(s.seed, band * 32 + 16);
      if (room && Math.abs(room.x - cx) < w / u + 12) cavern(s.seed, room, u, X, Y, t);
    }
    for (
      let y = Math.max(0, Math.floor(cy - ground / u) - 1);
      y <= Math.floor(cy + (h - ground) / u) + 1;
      y++
    ) {
      const z = region(y);
      for (let x = Math.floor(cx - w / u / 2) - 1; x < cx + w / u / 2 + 1; x++) {
        const id = game.world.at(x, y);
        if (id === AIR) {
          tunnel(game, x, y, X(x), Y(y), u);
          continue;
        }
        const { a, b, width, height, corner, ceiling } = rockBounds(game, x, y, u, X, Y);
        const seed = hash(s.seed, x, y);
        const texture = stone(z, ((x + 3) % 3) + (y % 3) * 3);
        if (corner) {
          c.save();
          c.beginPath();
          c.rect(a, b, width + 0.5, height + 0.5);
          const [l, r] = corner;
          if (r > l) c.rect(l, b + height, r - l + 0.5, u - height + 0.5);
          c.clip();
        }
        c.drawImage(texture, a, b, width + 0.5, (corner ? u : height) + 0.5);
        if (corner) c.restore();
        if (id === WALL) {
          stripes(a, b, width, u * 0.15);
          continue;
        }
        if (game.world.at(x, y - 1) === AIR) {
          const lip = z === 0 ? '#d19657' : '#ebc99e66';
          box(a, b, width, 3, lip);
          // Mark the closed diagonal between two passages, even where their recesses meet.
          if (y > 0) for (const dir of [-1, 1]) {
            if (game.world.at(x + dir, y) !== AIR || game.world.at(x + dir, y - 1) === AIR) continue;
            const upper = rockSpan(game, x + dir, y - 1);
            const start = dir < 0 ? X(upper.right) : a + width;
            const end = dir < 0 ? a : X(upper.left);
            box(start, b, end - start, 3, lip);
          }
        }
        if (ceiling) box(a, b + height, width, u * 0.29, grad(b + height, u * 0.29, '#03070ddd', '#03070d00'));
        const size = Math.min(width, height, u), mx = a + width / 2, my = b + height / 2;
        if (id >= 10000) hazard(id - 10000, mx - size / 2, my - size / 2, size, t);
        if (ores[id]) {
          ore(id, mx, my, size * (0.31 + seed * 0.12), t);
          if (scan && Math.hypot(x + 0.5 - s.x, y + 0.5 - s.y) <= scan) {
            const pad = Math.min(4, size * 0.09);
            c.strokeStyle = ores[id].color;
            c.lineWidth = 2;
            c.strokeRect(a + pad, b + pad, width - pad * 2, height - pad * 2);
            const font = Math.min(clamp(u * 0.2, 11, 17), Math.max(9, size * 0.35));
            text(String(game.price(id)), mx, b + height * 0.83, font, '#fff6bf');
          }
        }
        if (id >= 10000 && s.scan > 0) text('!', mx, my, size * 0.6, '#ff4537');
      }
    }

    if (s.y > 3) {
      const r = u * (game.val(8) + 0.5);
      const shade = c.createRadialGradient(X(s.x), Y(s.y), u * 0.85, X(s.x), Y(s.y), r);
      shade.addColorStop(0, '#00041000');
      shade.addColorStop(1, zone === 0 ? '#070b1d70' : '#030317b5');
      box(0, 0, w, h, shade);
      for (let j = 0; j < 42; j++) {
        const a = hash(zone, j, 3) * w + sin(t + j) * 12,
          b = ((((hash(zone, 5, j) + t * (zone === 4 ? 0.09 : 0.02) * (j % 2 ? 1 : -1)) % 1) + 1) % 1) * h;
        dot(a, b, 1 + (j % 3) * 0.45, regions[zone][4] + '88');
      }
    }
    if (s.y > CORE - 10 && s.y < CORE + 9) drawCore(game, t, u, X, Y);
    for (const f of game.world.shafts(s.y)) drawShaft(f, u, X, Y, t);
    const relayIndex = Math.round(s.y / 50) - 1;
    const beacon = s.beacons[relayIndex];
    if (beacon && Math.abs(s.y - beacon[1]) < h / u) {
      const a = X(beacon[0]),
        b = Y(beacon[1]),
        supply = s.supplies.includes(relayIndex);
      const colour = supply ? '#68ffc1' : '#55daff';
      box(a - u * 0.38, b - u * 1.24, u * 0.13, u * 1.22, '#5b707a', '#132533');
      box(a - u * 0.41, b - u * 1.45, u * 0.82, u * 0.47, '#102934', colour);
      text(supply ? '✚' : '◆', a, b - u * 1.22, u * 0.35, colour);
      glow(a, b - u * 1.25, u * (0.65 + sin(t * 5) * 0.13), colour + '70');
      if (supply) stripes(a - u * 0.52, b - u * 0.08, u * 1.04, u * 0.1);
    }
    sites.forEach(([x, y, name], i) => {
      if (Math.abs(y - s.y) > h / u || Math.abs(x - s.x) > w / u) return;
      const a = X(x + 0.5),
        b = Y(y - 1);
      const col = s.visited[i] ? '#92b1bd' : '#ffd548';
      if (i === 9 || i === 10) structure(7, a, Y(y), u * 3);
      if (i === 1 || i === 6) structure(i === 1 ? 3 : 5, a, Y(y), u * 2.9);
      if (i === 3 && chassis.naturalWidth) {
        c.save();
        c.translate(a - u * 0.85, Y(y) - u * 0.5);
        c.rotate(-0.4);
        c.filter = 'grayscale(1)';
        c.drawImage(chassis, -u, -u * 0.68, 2 * u, 1.2 * u);
        c.restore();
      }
      glow(a, b, u * 1.4, col + '55');
      box(a - u * 0.55, b - u * 0.17, 1.1 * u, u * 1.1, '#48525a', col, 2);
      stripes(a - 0.5 * u, b + 0.66 * u, u, 0.19 * u);
      if (name.startsWith('Gold')) ore(19, a, b + 0.23 * u, u * 0.39, t);
      else {
        box(a - 0.4 * u, b, u * 0.8, 0.43 * u, '#1c312f', '#96e7d6');
        text('≋', a, b + 0.2 * u, u * 0.42, '#8eeda7');
      }
      text(s.visited[i] ? 'ERFASST' : name, a, b - u * 0.58, clamp(u * 0.3, 14, 24), col);
    });
    for (const e of s.events) {
      const a = X(e.x),
        b = Y(e.y);
      if (e.age < 0.38) text('!', a, b, u * 0.43, '#ff483e');
      else if (Mining.pursuers.includes(e.r)) hazard(e.r, a - u * 0.5, b - u * 0.5, u, t);
      else dot(a, b, 0.24 * u, regions[e.r][2], '#140e15', 3);
    }
    if (s.escape) {
      const l = X(60.5);
      box(l, 0, u * 8, h, '#161e2a');
      for (let i = 0; i < 8; i++) box(l + i * u, 0, 0.09 * u, h, '#384552');
      for (let i = -6; i < 8; i++) box(l, Y(Math.floor(s.y) + i), 8 * u, 3, '#a6aba9');
      const n = Math.floor(s.y / 120),
        side = n % 2 === 1;
      if (n > 0 && game.parts < 7) {
        const offset = (s.y - n * 120) / 120;
        const bx = side ? l : l + 3.6 * u;
        box(bx, ground * (1 - offset) - u * 0.6, 4.45 * u, 0.52 * u, '#ec4937');
        stripes(bx, ground * (1 - offset) - u * 0.55, 4.45 * u, 0.21 * u);
        if (game.signal < 0)
          text(side ? 'RECHTS HALTEN' : 'LINKS HALTEN', w * 0.5, ground - 1.7 * u, 20, '#ffbe55');
      }
      if (game.signal >= 0) {
        const sy = ground * (1 - (s.y - Mining.signals[game.signal]) / 60),
          sx = X(64.5);
        glow(sx, sy, u * 1.5, '#4acfffaa');
        box(sx - 1.05 * u, sy - 4, 2.1 * u, 8, '#9ef7ff');
        text('SIGNAL 07 · MITTE', w / 2, ground - 1.7 * u, 20, '#8effff');
      }
      can(X(s.x), Y(s.y) - u, u * 0.79, t);
    }
    const a = X(s.x),
      b = Y(s.y);
    const face = rig.contact && cuttingPoint(rig.contact);
    if (face) fracture(game, face, rig.fraction, u, X, Y);
    for (const p of dust) {
      const px = X(p.x),
        py = Y(p.y),
        r = p.radius;
      if (r > 2)
        path([px - r, py, px, py - r, px + r, py - r * 0.4, px + r * 0.6, py + r], p.col, '#342721', 1);
      else dot(px, py, r * 2, p.col + '88');
    }
    machine(a, b, u * machineScale(), s, { ...rig, contact: face }, t, -1, motion, game);
    if (face) {
      glow(X(face.px), Y(face.py), 0.26 * u, '#ff9c2caa');
      dot(X(face.px), Y(face.py), u * 0.036, '#fff6ac');
    } else if (s.boost > 0) glow(a, b - 0.25 * u, 0.42 * u, '#ff9c2c66');
    if (s.damageWait > 1.7) box(0, 0, w, h, '#ee39252b');
    c.restore();
  }
  function preview(el, s, id, t) {
    const old = c;
    c = el.getContext('2d');
    c.clearRect(0, 0, 460, 290);
    for (let j = 0; j < 20; j++) box(j * 25, 0, 1, 290, '#68a2bb29');
    for (let j = 0; j < 12; j++) box(0, j * 25, 460, 1, '#68a2bb29');
    machine(202, 242, 352, { ...s, dir: 1 }, { jet: id === 6 }, t, id);
    const [x, y] = [
      [348, 183],
      [127, 162],
      [88, 132],
      [126, 91],
      [199, 187],
      [115, 114],
      [62, 218],
      [183, 40],
      [296, 152],
      [55, 142],
      [168, 228],
      [231, 199],
      [240, 52],
      [60, 215],
      [151, 56],
    ][id];
    dot(x, y, 15 + sin(t * 4) * 3, '#ffc33344', '#ffe47d', 3);
    c = old;
  }
  function hangar(el, s, vehicle, t) {
    const old = c;
    c = el.getContext('2d');
    box(0, 0, 820, 280, grad(0, 280, '#385364', '#0c1922', '#24323a'));
    for (let x = 0; x < 820; x += 82) {
      box(x, 0, 4, 280, '#0b1218');
      path([x, 0, x + 82, 150, x, 265], null, '#3c5059', 5);
      box(x + 8, 26, 67, 48, grad(26, 48, '#ffbf64', '#c86633', '#582e25'), '#17212b', 4);
      box(x + 40, 26, 4, 48, '#1a2830');
    }
    for (const x of [130, 690]) {
      box(x - 16, 0, 32, 280, grad(0, 230, '#b1a083', '#2d3c49'), '#0d1820', 4);
      box(x - 28, 62, 56, 10, '#ffffdd');
      glow(x, 66, 95, '#ffdf7da6');
      path([x - 23, 73, x + 23, 73, x + 107, 260, x - 107, 260], '#fff2b40b');
      for (let j = 0; j < 5; j++) box(x - 12, 115 + j * 15, 24, 7, j < 3 ? '#72fcb5' : '#102526');
    }
    const lift = 241 + 5 * sin(t * 1.6);
    box(0, 258, 820, 22, '#0e161c');
    for (const x of [285, 493]) box(x, lift, 35, 36, '#647681', '#182126');
    box(177, lift, 466, 16, '#8d9ea2', '#0a181d', 3);
    stripes(180, lift + 3, 460, 10);
    const hook = 55 + sin(t * 1.45) * 21;
    box(583, 0, 4, hook, '#101819');
    stripes(567, hook, 36, 12);
    path([585, hook + 10, 585, hook + 23, 593, hook + 28, 601, hook + 21], null, '#c3cace', 5);
    machine(380, lift - 1, 356, { ...s, vehicle, dir: 1, shield: 0 }, {}, t);
    worker(92, 261, t, '#d75a36');
    worker(744, 261, t + 1, '#f1c127');
    text('0' + (vehicle + 1), 57, 147, 42, '#9aafb6');
    c = old;
  }
  function survey(el, game) {
    const old = c,
      s = game.s,
      R = Math.max(15, game.sonar);
    c = el.getContext('2d');
    box(0, 0, 850, 430, '#09181e');
    const step = 378 / (2 * R + 1),
      cx = Math.floor(s.x),
      cy = Math.max(0, Math.floor(s.y - 0.35));
    const dx = Math.floor(363 / step),
      top = Math.max(0, cy - R);
    const X = (x) => 425 + (x - cx) * step,
      Y = (y) => 28 + (y - top) * step;
    const scanner = game.val(7) + (s.scan ? 9 : 0);
    for (let y = top; y <= top + 2 * R; y++) {
      const b = Y(y),
        z = region(y);
      box(54, b, 748, step + 0.5, regions[z][2] + '47');
      if ((y - top) % Math.ceil(R / 4) === 0) {
        box(54, b, 748, 1, '#699fa63d');
        text(y + '', 50, b, 15, '#a2cac7', 'right');
      }
      for (let x = Math.max(0, cx - dx); x <= Math.min(Mining.WIDTH - 1, cx + dx); x++) {
        const a = X(x),
          k = key(x, y),
          d = Math.hypot(x - cx, y - cy);
        if (s.dug.has(k)) box(a, b, step + 0.25, step + 0.25, '#b2dbce');
        if (d <= game.sonar || d <= scanner) {
          const tile = game.world.at(x, y);
          if (d <= game.sonar && tile === AIR && !s.dug.has(k)) box(a, b, step, step, '#297ca8');
          if (d <= game.sonar && tile >= 10000)
            dot(a + step / 2, b + step / 2, Math.max(2, step * 0.35), '#ff4b41');
          if (d <= scanner && ores[tile])
            dot(a + step / 2, b + step / 2, Math.max(2, step * 0.35), ores[tile].color);
        }
        if (s.loose[k] != null) dot(a + step / 2, b + step / 2, 3, ores[s.loose[k]].color);
      }
    }
    if (game.sonar) {
      c.beginPath();
      c.arc(X(cx + 0.5), Y(cy + 0.5), step * game.sonar, 0, tau);
      c.strokeStyle = '#6cdfda8a';
      c.lineWidth = 2;
      c.stroke();
    }
    const inside = (x, y) => Math.abs(x - cx) <= dx && y >= top && y <= top + 2 * R;
    for (const f of game.world.shafts(s.y)) {
      if (Math.abs(f.x - cx) <= dx && f.y >= top && f.top <= top + 2 * R) {
        const roof = Y(Math.max(f.top, top)), bottom = Y(Math.min(f.y, top + 2 * R + 1));
        box(X(f.x + .5) - 2, roof, 4, bottom - roof, '#65ffab95');
        if (inside(f.x, f.y)) text('✚', X(f.x + .5), Y(f.y), 22, '#65ffab');
      }
      if (inside(f.vein, f.y)) text('▼', X(f.vein + .5), Y(f.y), 17, '#ffcf58');
    }
    for (const [i, [x, y]] of s.beacons.entries())
      if (inside(x, y)) {
        const supply = s.supplies.includes(i);
        text(supply ? '✚' : '◆', X(x), Y(y), 22, supply ? '#65ffab' : '#54cfff');
      }
    for (const [i, [x, y]] of sites.entries())
      if (inside(x, y)) dot(X(x + 0.5), Y(y), 6, s.visited[i] ? '#879aaa' : '#ffbd3f', '#0b151b');
    if (top === 0)
      for (const [x, , , col] of stations) {
        if (inside(x, 0)) box(X(x - 0.5), 12, step * 2, 11, col);
      }
    const px = X(s.x),
      py = Y(cy + 0.5);
    path([px, py - 12, px + 10, py + 9, px, py + 5, px - 10, py + 9], '#fffbe0', '#e05826', 3);
    text('X ' + cx, 425, 419, 17, '#9feac7');
    c = old;
  }
  function pump(el, f, litres) {
    const old = c;
    c = el.getContext('2d');
    c.clearRect(0, 0, 300, 218);
    dot(150, 125, 111, '#dfd5ad', '#697273', 8);
    dot(150, 125, 101, '#eae3ce', '#4c3730');
    for (let j = 0; j <= 20; j++) {
      const a = Math.PI * (1 + j / 20);
      path(
        [150 + cos(a) * 80, 125 + sin(a) * 80, 150 + cos(a) * 95, 125 + sin(a) * 95],
        null,
        j < 5 ? '#c83425' : '#2a3034',
        j % 5 === 0 ? 5 : 2,
      );
    }
    const a = Math.PI * (1 + f);
    path([150, 125, 150 + cos(a) * 86, 125 + sin(a) * 86], null, '#cc3527', 6);
    dot(150, 125, 10, '#292e30');
    text('E', 64, 145, 20);
    text('F', 236, 145, 20);
    box(59, 160, 182, 43, '#10241d', '#384038', 4);
    text(litres.toFixed(2) + ' L', 150, 181, 29, '#9fffb6');
    c = old;
  }
  function effect(e) {
    if (e.type === 'hit') shake = 6;
    if (e.type === 'break') {
      const { x, y, tile, contact } = e.data;
      if (contact) motion.release = { axis: contact.axis, dir: contact.dir, time: 0.12 };
      const point = contact && cuttingPoint(contact);
      emit(point?.px ?? x + 0.5, point?.py ?? y + 0.48, 13, ores[tile]?.color || '#d59158', contact, !!contact);
    }
    if (e.type === 'travel') {
      dust = [];
      shake = 0;
      motion = rest();
    }
    if (e.type === 'land') {
      const { x, y, impact, mass, damage } = e.data;
      const force = clamp(0.32 * impact * mass + (damage ? 1.5 : 0), 1, 8);
      motion.landing = { age: 0, force, compression: 0 };
      emit(x, y, Math.round(impact), damage ? '#ef9a5b' : '#c7a780');
    }
  }
  return { menu, draw, step, headroom, preview, pump, effect, icon, hangar, survey };
})();
