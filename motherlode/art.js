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
    for (let i = 0; i < length - 11; i += 18) box(x + ((i + clock * 18) % (length - 9)), y - 3, 9, 5, '#e5a448');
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
  function drillBit(x, y, size, spin, color) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    box(-4, -9, 12, 18, '#485052', '#13191d');
    path([3, -15, 43, 0, 3, 15], grad(-15, 30, '#363a43', '#eeeecf', color, '#141e26'), '#111c22', 2.5);
    for (let i = 0; i < 4; i++) {
      const u = (i + (spin % 1)) * 0.235;
      path([4 + u * 38, -13 * (1 - u), 11 + u * 34, 11 * (1 - u)], null, '#1c262d', 3);
    }
    c.restore();
  }
  function machine(x, y, size, s, rig, t, preview = -1) {
    const L = s.levels.map((v, i) => v + Number(i === preview && v < Mining.upgrades[i][2].length - 1));
    const ink = '#0e171a',
      steel = grad(-52, 47, '#afc4ca', '#384951', '#141d22');
    c.save();
    c.translate(x, y);
    c.scale((size / 119) * (s.dir || 1), size / 119);
    c.lineJoin = 'round';

    if (rig.jet) {
      for (const x of [-29, 22]) {
        const len = 26 + sin(t * 50) * 9 + L[6] * 2;
        path([x - 9, -7, x + 10, -7, x, 4 + len], '#17d8ff99');
        path([x - 5, -7, x + 5, -7, x, len * 0.7], '#fff2be');
      }
    }
    if (chassis.naturalWidth) {
      c.drawImage(chassis, -48, -57, 88, 57);
      // Each wheel rotates independently of the suspension and drill.
      for (let j = 0; j < 5; j++) {
        const sx = 128 + j * 132;
        c.save();
        c.translate(-48 + sx * 0.11, -9);
        c.rotate(s.x * 9);
        c.beginPath();
        c.arc(0, 0, 5.8, 0, tau);
        c.clip();
        c.drawImage(chassis, sx - 55, 378, 110, 110, -6, -6, 12, 12);
        c.restore();
      }
    }
    const cargo = s.cargo.findIndex(Boolean);
    if (cargo >= 0) ore(cargo, -30, -44 - L[3], 7 + L[3] * 0.65);
    if (L[3]) box(-41, -43 - L[3], 22, 1 + L[3] * 0.5, steel, ink, 0.6);
    if (L[2]) box(-47, -35, 5 + L[2] * 0.55, 13, '#c33e23', ink, 1);
    if (L[9]) box(-54, -34, 6, 12, '#ffba52', ink);
    if (L[6]) for (const a of [-30, 19]) box(a, -6, 9, L[6] + 2, '#598a96', ink, 1);
    if (L[7]) {
      path([-4, -49, -4, -55 - L[7]], null, '#bed6d8', 2);
      dot(-4, -55 - L[7], 3, '#5effcd', ink);
    }
    if (L[12]) box(8, -56, 8, 5, '#6edcfa', ink);
    for (let i = 0; i < L[1]; i++) box(-35 + i * 1.6, -29, 1, 6, '#ffd662');
    for (let i = 0; i < L[5]; i++) box(-6 + i * 1.6, -37, 1, 5, '#6be7fa');
    if (L[8]) glow(28, -51, 7 + L[8] * 3, '#afffffdf');
    if (L[4]) box(-38, -21, 32, 1 + L[4] * 0.5, steel, ink, 0.7);
    if (L[11]) path([-40, -16, -33, -14, 30, -14], null, '#ff6737', 1 + L[11] * 0.5);
    if (L[13]) dot(-45, -11, 2 + L[13], '#8affe6', ink);

    const bitColor = ['#a2b3bb', '#ee8f45', '#58baca', '#c799fa', '#95f5be', '#ffbc43', '#ffe594'][L[0]];
    if (rig.down) {
      c.save();
      c.rotate(Math.PI / 2);
      drillBit(-12, 0, 0.82 + L[0] * 0.035, t * 8, bitColor);
      c.restore();
    }
    drillBit(
      35 + (rig.active && !rig.down ? 4 : 0),
      -22,
      (rig.down ? 0.49 : 0.78) + L[0] * 0.043,
      rig.active ? t * 9 : 0,
      bitColor,
    );
    // The tread moves with horizontal travel.
    for (let i = 0; i < 9; i++)
      box(-36 + (i * 7 + (Math.abs(s.x * 60) % 7)), -2, 4, 1.8, L[10] ? '#df9455' : '#68737b');
    if (s.hp < Mining.upgrades[4][2][L[4]] * 0.62) {
      path([-12, -35, 0, -28, -6, -24, 6, -17], null, ink, 3);
      if (s.hp < Mining.upgrades[4][2][L[4]] * 0.3) smoke(-17, -53, t * 3);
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
  function building(i, x, y, size, t, active, door) {
    c.save();
    c.translate(x, y);
    c.scale(size / 100, size / 100);
    const [, , label, col] = stations[i],
      width = i === 2 ? 320 : 304;
    structure(i, 0, -2, width);
    if (i === 0) {
      c.save();
      c.translate(50, -33);
      c.rotate(-0.48);
      belt(0, 0, 108, t);
      c.restore();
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
    const sy = [-147, -121, -127, -98, -109, -93, -118][i];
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
      const ox = (z % 3) * 418 + 5 + 136 * (n % 3),
        oy = Math.floor(z / 3) * 418 + 5 + 136 * Math.floor(n / 3);
      c.drawImage(strata, ox, oy, 136, 136, 0, 0, 112, 112);
      box(0, 0, 112, 112, grad(0, 112, base + '0c', seam + '54'));
      box(0, 0, 112, 2, '#ffebbb1a');
      box(0, 110, 112, 2, '#170f1944');
      textures.set(id, img);
    }
    c = old;
    return img;
  }

  function tunnel(game, x, y, a, b, u, z) {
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
    if (game.world.at(x, y - 1) !== AIR) box(a, b, u, u * 0.29, grad(b, u * 0.29, '#03070ddd', '#03070d00'));
    if (game.world.at(x - 1, y) !== AIR) box(a, b, u * 0.09, u, '#040613aa');
    if (game.world.at(x + 1, y) !== AIR) box(a + 0.91 * u, b, u * 0.09, u, '#040613aa');
    const loose = game.s.loose[key(x, y)];
    if (loose != null) ore(loose, a + 0.5 * u, b + 0.76 * u, u * 0.22, time);
  }
  function hazard(i, a, b, u, t) {
    const x = a + u * 0.5,
      y = b + u * 0.5,
      col = regions[i][4];
    if (i === 5 || i === 7 || i === 2) {
      const hot = i === 5 ? '#ff8a29' : i === 2 ? '#84ff68' : '#ff8ed5';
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
      if (i === 5)
        path(
          [a, b + u, a, b + u * 0.74, x, b + u * (0.57 + 0.1 * sin(t * 4)), a + u, b + u * 0.7, a + u, b + u],
          '#ff6920',
          '#ffcb35',
          2,
        );
    } else if ([3, 6, 8].includes(i)) {
      dot(x, y, u * 0.32, '#0e1321', col, 2);
      for (const k of [-1, 1]) dot(x + k * u * 0.13, y + sin(t * 4) * 2, u * 0.057, '#ff5533');
      if (i === 3)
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
  function emit(x, y, n, col) {
    for (let i = 0; i < n; i++)
      dust.push({
        x,
        y,
        dx: Math.random() * 5 - 2.5,
        dy: -Math.random() * 3,
        life: 0.22 + Math.random() * 0.55,
        col,
      });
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
      if (g.world.at(gears[i], CORE - 1) === SEAL) box(x - u * 0.5, base - u, u, u, '#826442', '#fec846', 3);
    }
    const x = X(64.5),
      y = Y(CORE - 3.45) + sin(t * 2) * 4;
    can(x, y, u * 2.48, t);
    if (g.s.locks === 3) return;
    const press = X(g.pressX);
    box(press - u * 0.31, base - 4.9 * u, 0.62 * u, 4.48 * u, '#8d4a46a8');
    stripes(press - u * 0.57, base - u * 0.55, u * 1.14, 0.32 * u);
  }

  function draw(game, t, dt, launch = 1) {
    time = t;
    c = scene;
    const s = game.s,
      rig = game.rig,
      zone = game.zone;
    const u = clamp(Math.min(w / 11.7, h / 8.8), 39, 102);
    const ground = h * (w < h ? 0.48 : 0.54);
    const cx = clamp(s.x, (w / u) * 0.5, 128 - (w / u) * 0.5);
    const cy = s.y < 0 ? Math.min(0, s.y + 0.9) : s.y;
    const X = (x) => (x - cx) * u + w * 0.5,
      Y = (y) => (y - cy) * u + ground;
    const base = Y(0);
    c.save();
    shake = Math.max(0, shake - dt * 19);
    if (shake) c.translate(sin(t * 53) * shake, cos(t * 67) * shake);
    box(-10, -10, w + 20, h + 20, '#10141e');
    if (base > 0 && mountains.naturalWidth) {
      const mh = Math.max(ground + u * 2.25, w * 0.45),
        mw = Math.max((mh * 16) / 9, w * 1.14);
      c.drawImage(mountains, (w - mw) / 2 - (cx - 64) * u * 0.008, base - mh, mw, mh);
      box(-5, base - 12, w + 10, 13, '#141a20');
      stations.forEach(([x], i) => {
        if (X(x) > -u * 2 && X(x) < w + u * 2) building(i, X(x + 0.5), base, u, t, i === game.station, 1 - launch);
      });
      for (let i = Math.floor(cx - w / u / 2); i <= cx + w / u / 2; i++) {
        box(X(i), base - 5, u + 1, 6, '#644938');
        box(X(i), base - 6, u - 2, 2, '#e9b56e');
      }
    }
    const scan = s.scan > 0 ? 9 + game.val(7) : game.val(7);
    for (let y = Math.max(0, Math.floor(cy - ground / u) - 1); y <= Math.floor(cy + (h - ground) / u) + 1; y++) {
      const z = region(y);
      for (let x = Math.floor(cx - w / u / 2) - 1; x < cx + w / u / 2 + 1; x++) {
        const a = Math.floor(X(x)),
          b = Math.floor(Y(y)),
          v = Math.ceil(u) + 1;
        const id = game.world.at(x, y);
        if (id === AIR) {
          tunnel(game, x, y, a, b, v, z);
          continue;
        }
        const seed = hash(s.seed, x, y);
        c.drawImage(stone(z, ((x + 3) % 3) + (y % 3) * 3), a, b, v, v);
        if (id === WALL) {
          stripes(a, b, u, u * 0.15);
          continue;
        }
        if (game.world.at(x, y - 1) === AIR) box(a, b, v, 3, z === 0 ? '#d19657' : '#ebc99e66');
        if (id >= 10000) hazard(id - 10000, a, b, u, t);
        if (ores[id]) {
          ore(id, a + u * 0.51, b + u * 0.5, u * (0.31 + seed * 0.12), t);
          if (scan && Math.hypot(x + 0.5 - s.x, y + 0.5 - s.y) <= scan) {
            c.strokeStyle = ores[id].color;
            c.lineWidth = 2;
            c.strokeRect(a + 4, b + 4, u - 8, u - 8);
            text(`${game.price(id)}`, a + u * 0.5, b + u * 0.83, clamp(u * 0.2, 11, 17), '#fff6bf');
          }
        }
        if (id >= 10000 && s.scan > 0) text('!', a + 0.5 * u, b + 0.5 * u, u * 0.6, '#ff4537');
        if (rig.active && rig.x === x && rig.y === y) {
          const f = rig.fraction;
          for (let j = 0; j < 6; j++) {
            const angle = j * 1.04;
            path(
              [
                a + u * 0.5,
                b + u * 0.5,
                a + u * (0.5 + sin(angle) * f * 0.3),
                b + u * (0.5 + cos(angle) * f * 0.3),
                a + u * (0.5 + sin(angle + 0.3) * f * 0.65),
                b + u * (0.5 + cos(angle + 0.3) * f * 0.65),
              ],
              null,
              '#211918',
              2 + f * 2,
            );
          }
          box(a + 6, b + 5, u - 12, 6, '#0f1219');
          box(a + 6, b + 5, (u - 12) * f, 6, '#ffc13a');
        }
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
      else if ([3, 6, 8].includes(e.r)) hazard(e.r, a - u * 0.5, b - u * 0.5, u, t);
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
        text(side ? 'RECHTS HALTEN' : 'LINKS HALTEN', w * 0.5, ground - 1.7 * u, 20, '#ffbe55');
      }
      can(X(s.x), Y(s.y) - u, u * 0.79, t);
    }
    const a = X(s.x),
      b = Y(s.y);
    if (s.y > 0) {
      const beam = c.createLinearGradient(a, b, a + s.dir * game.val(8) * u, b);
      beam.addColorStop(0, '#fffbdc55');
      beam.addColorStop(1, '#fff7ad00');
      path(
        [a, b - u * 0.29, a + s.dir * game.val(8) * u, b - 2 * u, a + s.dir * game.val(8) * u, b + u * 0.5],
        beam,
      );
    }
    if (rig.active) emit(s.x + (rig.down ? 0 : s.dir * 0.54), s.y + (rig.down ? 0.09 : -0.23), 2, '#ffbe69');
    for (const p of dust) {
      p.life -= dt;
      p.x += p.dx * dt;
      p.y += p.dy * dt;
      p.dy += dt * 9;
      box(X(p.x), Y(p.y), 4, 4, p.col);
    }
    dust = dust.filter((p) => p.life > 0).slice(-250);
    machine(a, b, s.y <= 0 ? u * (w < 500 ? 1.8 : 1.46) : u * 1.09, s, rig, t);
    if (rig.active || s.boost > 0)
      glow(a + (rig.down ? 0 : s.dir * 0.52 * u), b + (rig.down ? 0.08 : -0.2) * u, 0.33 * u, '#ff9c2c88');
    if (s.damageWait > 1.7) box(0, 0, w, h, '#ee39252b');
    c.restore();
  }
  function preview(el, s, id, t) {
    const old = c;
    c = el.getContext('2d');
    c.clearRect(0, 0, 460, 290);
    for (let j = 0; j < 20; j++) box(j * 25, 0, 1, 290, '#68a2bb29');
    for (let j = 0; j < 12; j++) box(0, j * 25, 460, 1, '#68a2bb29');
    machine(202, 242, 352, { ...s, dir: 1 }, { active: true, jet: id === 6 }, t, id);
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
    ][id];
    dot(x, y, 15 + sin(t * 4) * 3, '#ffc33344', '#ffe47d', 3);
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
    if (e.type === 'break') emit(e.data.x + 0.5, e.data.y + 0.48, 13, ores[e.data.tile]?.color || '#d59158');
    if (e.type === 'travel') dust = [];
  }
  return { menu, draw, preview, pump, effect, icon };
})();
