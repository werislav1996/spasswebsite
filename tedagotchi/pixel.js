/* All artwork is drawn on a native 164 × 112 pixel grid. The room, face,
   limbs, props and particles are separate layers, including during actions. */
window.TedPixels = function TedPixels(canvas) {
  'use strict';
  let g = canvas.getContext('2d', { alpha: false });
  const face = document.createElement('canvas');
  face.width = 80;
  face.height = 68;
  const facePen = face.getContext('2d');
  const W = 164,
    H = 112;
  canvas.width = W;
  canvas.height = H;
  g.imageSmoothingEnabled = false;
  const day = [
    '#102f2d',
    '#244d40',
    '#44705a',
    '#6a9265',
    '#91b775',
    '#b2d58b',
    '#cbe79a',
    '#e1f5af',
    '#d69a24',
    '#ffdf64',
  ];
  const night = [
    '#112442',
    '#224060',
    '#3c5779',
    '#52719a',
    '#7597b4',
    '#94b3c1',
    '#b6cfce',
    '#edffda',
    '#d79f26',
    '#ffe77d',
  ];
  // Cold grey fur in deep shade, slate midtones and a muted, warm iris.
  const coat = [
    '#101821',
    '#1c2630',
    '#2c3742',
    '#394650',
    '#4a5863',
    '#5d6a75',
    '#717e86',
    '#86919a',
    '#99a4a8',
    '#aeb7b8',
    '#ad8443',
    '#e8c377',
    '#f6efcc',
  ];
  day.push(...coat);
  night.push(...coat);
  const parcel = ['#74441d', '#aa672e', '#d49145', '#eeb46a', '#ffdb91', '#fff4b3'];
  day.push(...parcel);
  night.push(...parcel);
  let P = day,
    X = 0,
    Y = 0;
  const { sin, cos, floor, round, abs, sqrt, PI } = Math;
  function box(x, y, w, h, c) {
    g.fillStyle = P[c];
    g.fillRect(round(x + X), round(y + Y), round(w), round(h));
  }
  function dot(x, y, c) {
    box(x, y, 1, 1, c);
  }
  function oval(x, y, rx, ry, c) {
    rx = Math.max(0, round(rx));
    ry = Math.max(0, round(ry));
    for (let j = -ry; j <= ry; j++) {
      const d = floor(sqrt(Math.max(0, 1 - (j * j) / (ry + 0.35) ** 2)) * (rx + 0.35));
      box(x - d, y + j, 1 + 2 * d, 1, c);
    }
  }
  function line(x, y, u, v, c, size = 1) {
    const n = Math.max(1, abs(round(u - x)), abs(round(v - y)));
    for (let i = 0; i <= n; i++) box(x + ((u - x) * i) / n, y + ((v - y) * i) / n, size, size, c);
  }
  function path(points, c, w = 1) {
    for (let i = 2; i < points.length; i += 2)
      line(points[i - 2], points[i - 1], points[i], points[i + 1], c, w);
  }
  function poly(points, c) {
    const ys = points.filter((_, i) => i % 2);
    for (let y = Math.ceil(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const edges = [];
      for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
        const yi = points[i + 1],
          yj = points[j + 1];
        if (yi > y !== yj > y) edges.push(points[i] + ((y - yi) * (points[j] - points[i])) / (yj - yi));
      }
      edges.sort((a, b) => a - b);
      for (let i = 0; i < edges.length; i += 2)
        box(round(edges[i]), y, round(edges[i + 1]) - round(edges[i]) + 1, 1, c);
    }
  }
  function shadow(x, y, w) {
    oval(x, y, w, 3, 4);
    oval(x, y - 1, w - 3, 2, 3);
  }
  function sparkle(x, y, r, c = 7) {
    line(x - r, y, x + r, y, c);
    line(x, y - r, x, y + r, c);
    if (r >= 3) box(x - 1, y - 1, 3, 3, c);
  }
  function heart(x, y, filled = true, c = 0) {
    const shape = [12, 19, 15, 15, 15, 15, 13, 11, 9, 7, 5, 3, 1];
    shape.forEach((w, i) => {
      if (i === 0) {
        box(x - 5, y, 4, 1, c);
        box(x + 2, y, 4, 1, c);
        return;
      }
      w = i === 1 ? 13 : w;
      box(x - (w >> 1), y + i, w, 1, c);
      if (!filled && i > 1 && i < 11) box(x - (w >> 1) + 2, y + i, w - 4, 1, 6);
    });
    box(x - 4, y + 2, 2, 2, filled ? 3 : 6);
    dot(x, y + 1, 6);
  }
  function fish(x, y, body = 2, ink = 0) {
    poly([x + 2, y, x + 9, y - 4, x + 8, y + 1, x + 9, y + 5], ink);
    poly([x - 5, y - 2, x, y - 6, x + 3, y - 1, x, y + 6, x - 4, y + 3], ink);
    oval(x - 2, y, 7, 3, ink);
    oval(x - 2, y, 5, 2, body);
    line(x - 4, y - 2, x, y - 2, 4);
    box(x - 7, y - 1, 3, 3, 6);
    dot(x - 6, y, ink);
    line(x + 5, y, x + 7, y + 1, body);
  }
  function plant(x, base, style, t, impact = 0) {
    const a = round(sin(t * 1.25) + impact * 5);
    function leaf(lx, ly, dx, dy) {
      const endX = lx + dx,
        endY = ly + dy;
      const f = dx > 0 ? 1 : -1;
      poly(
        [
          lx,
          ly + 1,
          lx - 1 * f,
          ly - 5,
          endX - 4 * f,
          endY - 1,
          endX + 1 * f,
          endY,
          endX - f,
          endY + 6,
          lx + 4 * f,
          ly + 2,
        ],
        0,
      );
      poly(
        [
          lx,
          ly,
          lx + f,
          ly - 5,
          endX - 3 * f,
          endY + 1,
          endX - f,
          endY + 1,
          endX - 2 * f,
          endY + 5,
          lx + 3 * f,
          ly + 1,
        ],
        3,
      );
      line(lx, ly, endX - 3 * f, endY + 3, 1);
      dot(endX - 3 * f, endY + 2, 5);
    }
    if (style === 7) {
      for (const [dx, dy, sz] of [
        [-6, 16, 6],
        [6, 20, 6],
        [0, 22, 12],
      ]) {
        oval(x + dx, base - dy, 4, sz, 0);
        oval(x + dx, base - dy, 3, sz - 1, 3);
        line(x + dx - 1, base - dy - sz + 3, x + dx - 1, base - dy + sz - 2, 5);
        for (let i = 0; i < sz; i += 3) dot(x + dx + 1, base - dy - sz + 3 + i * 2, 1);
      }
      sparkle(x, base - 35, 3, 0);
    } else {
      const y = base - 10;
      line(x, y, x + a, y - 21, 0, 2);
      leaf(x, y - 4, -10, -7);
      leaf(x + 1, y - 6, 10, -6);
      leaf(x + a, y - 12, -10, -9);
      leaf(x + 1 + a, y - 13, 11, -10);
      leaf(x + a, y - 18, -3, -11);
      if (style === 6 || style === 8) {
        for (const [dx, dy] of [
          [-8, -21],
          [10, -24],
          [0, -29],
        ]) {
          if (style === 6) {
            oval(x + dx + a, y + dy, 4, 4, 1);
            sparkle(x + dx + a, y + dy, 3, 7);
            box(x + dx + a - 1, y + dy - 1, 3, 3, 8);
          } else leaf(x + dx / 2, y + dy + 5, dx || 1, -8);
        }
      }
    }
    flowerpot(x, base);
  }
  function flowerpot(x, base) {
    poly([x - 7, base - 11, x + 7, base - 11, x + 5, base, x - 5, base], 0);
    poly([x - 5, base - 9, x + 5, base - 9, x + 3, base - 1, x - 3, base - 1], 4);
    box(x - 3, base - 8, 4, 6, 6);
    box(x - 7, base - 12, 15, 4, 0);
    box(x - 5, base - 11, 11, 2, 5);
  }
  function room(t, wear, dark) {
    box(0, 0, W, H, 6);
    for (let y = 4; y < 88; y += 7) for (let x = (y % 2) * 4; x < W; x += 9) dot(x, y, 5);
    box(0, 84, W, 1, 4);
    box(0, 85, W, 3, 5);
    box(0, 88, W, 1, 3);
    box(0, 89, W, 23, 6);
    for (let i = 0; i < 40; i++) box((i * 37) % W, 90 + ((i * 21) % 22), 1 + (i % 6), 1, 5);
    // Window. A moving cloud or the moon passes behind the mullions.
    box(119, 6, 46, 44, 2);
    box(121, 8, 44, 41, 4);
    box(123, 10, 41, 37, dark ? 3 : 5);
    if (dark) {
      oval(152, 18, 5, 5, 7);
      oval(154, 16, 4, 4, 3);
      for (let i = 0; i < 9; i++) dot(124 + ((i * 23) % 39), 12 + ((i * 7) % 18), sin(i + t) > 0 ? 7 : 5);
    } else {
      const x = 129 + sin(t * 0.09) * 5;
      oval(x + 3, 19, 7, 2, 6);
      oval(x + 1, 17, 3, 2, 6);
      box(147, 14, 12, 1, 6);
    }
    for (const [x, yy] of [
      [132, 30],
      [154, 28],
    ]) {
      poly([Math.max(123, x - 14), 43, x, yy, x + 15, 43, x + 15, 47, Math.max(123, x - 14), 47], 3);
      poly([x - 7, yy + 7, x, yy, x + 8, yy + 9, x + 3, yy + 6, x + 1, yy + 8, x - 2, yy + 4], 7);
      poly([x - 2, yy + 5, x - 1, yy + 10, x - 7, yy + 14], 4);
    }
    for (let x = 124; x < 166; x += 4) {
      const y = 38 + (x % 5);
      poly([x, y, x + 3, 46, x - 2, 46], 2);
      box(x, 43, 1, 5, 2);
    }
    if (wear[1] === 3)
      for (let i = 0; i < 26; i++)
        dot(123 + ((i * 11 + sin(t * 2 + i) * 2 + 2) % 40), 10 + ((i * 9 + t * 8) % 36), 7);
    if (wear[1] === 4) {
      const x = 128 + ((t * 5) % 42);
      line(123, 19, 164, 32, 1);
      box(x, 21 + (x - 128) * 0.32, 1, 5, 0);
      box(x - 4, 25 + (x - 128) * 0.32, 9, 7, 0);
      box(x - 3, 26 + (x - 128) * 0.32, 7, 3, 7);
    }
    if (wear[1] === 5)
      for (let i = 0; i < 3; i++) {
        const x = 128 + ((i * 16 + t * 14) % 36),
          y = 13 + ((i * 8 + t * 4) % 23);
        line(x - 4, y - 2, x, y, 5);
        sparkle(x, y, 2);
      }
    box(122, 9, 42, 2, 1);
    box(122, 10, 2, 38, 1);
    box(123, 25, 41, 2, 1);
    box(141, 10, 3, 37, 1);
    box(121, 46, 43, 3, 1);
    box(117, 49, 47, 2, 3);
    box(117, 7, 1, 47, 3);
    box(115, 53, 5, 2, 2);
    line(127, 21, 134, 14, 6);
    line(131, 20, 135, 16, 6);
    line(150, 23, 159, 14, 6);
    // Worn reading chair, with tufted cushion and a knitted throw.
    shadow(151, 90, 18);
    for (const x of [138, 149, 162]) {
      box(x, 80, 4, 10, 0);
      box(x + 1, 83, 1, 5, 3);
    }
    oval(154, 55, 11, 10, 1);
    box(145, 46, 21, 30, 1);
    box(147, 48, 20, 26, 4);
    oval(155, 56, 7, 7, 5);
    box(149, 50, 13, 10, 5);
    box(154, 52, 2, 7, 3);
    box(151, 54, 8, 2, 3);
    box(136, 62, 28, 21, 1);
    box(138, 64, 26, 17, 3);
    box(144, 64, 20, 8, 1);
    box(145, 65, 19, 6, 5);
    oval(137, 62, 9, 7, 1);
    oval(137, 62, 7, 5, 3);
    box(134, 60, 4, 4, 2);
    box(135, 61, 2, 2, 4);
    box(143, 63, 2, 17, 1);
    for (let x = 146; x < 164; x += 3) box(x, 71, 1, 4, 1);
    for (let x = 146; x < 164; x += 6) box(x, 66, 3, 2, 4);
    // Stool and Günther.
    shadow(14, 90, 11);
    for (const x of [8, 18]) line(x, 69, x + (x === 8 ? -3 : 3), 87, 1, 3);
    box(3, 66, 24, 6, 1);
    box(5, 67, 20, 3, 3);
    box(5, 67, 17, 1, 4);
    plant(15, 66, wear[2], t);
    // Woven rug.
    poly([18, 96, 145, 96, 162, 109, 2, 109], 3);
    poly([20, 97, 144, 97, 157, 108, 7, 108], 5);
    path([14, 105, 22, 99, 142, 99, 149, 105, 14, 105], 4);
    for (let i = 10; i < 156; i += 4) box(i, 108, 2, 2, 4);
    if (wear[0] >= 0)
      for (let i = 18; i < 150; i += 18) {
        if (wear[0] === 0) fish(i + 4, 103, 4, 3);
        if (wear[0] === 1) {
          box(i, 99, 5, 4, 3);
          box(i + 5, 103, 5, 4, 3);
        }
        if (wear[0] === 2) sparkle(i, 102, 4, 2);
      }
  }
  function bowl(x, full, t, ask) {
    shadow(x, 103, 20);
    poly(
      [x - 18, 102, x - 14, 91, x - 10, 89, x + 10, 89, x + 14, 91, x + 18, 102, x + 14, 104, x - 15, 104],
      0,
    );
    poly([x - 15, 102, x - 12, 92, x + 12, 92, x + 15, 102], 3);
    poly([x - 11, 102, x - 9, 93, x + 5, 93, x + 7, 102], 5);
    line(x - 8, 96, x - 9, 100, 7, 2);
    line(x + 10, 96, x + 11, 100, 4);
    oval(x, 92, 14, 3, 0);
    oval(x, 92, 12, 2, 5);
    oval(x, 92, 10, 1, 1);
    if (full) {
      for (let i = 0; i < 9; i++)
        oval(x - 8 + i * 2, 91 - floor(sin((i * PI) / 8) * 3) + (i % 2), 2, 1 + (i % 2), 2 + (i % 3));
    }
    if (ask && sin(t * 4) > 0.1) {
      const y = 85 - round(1 + sin(t * 4));
      line(x - 1, y - 5, x - 1, y - 1, 0, 2);
      line(x - 9, y - 4, x - 7, y - 1, 0, 2);
      line(x + 7, y - 1, x + 9, y - 4, 0, 2);
    }
  }
  function tail(t, low, curl = 0) {
    // Each joint follows the previous joint, so the tip leads the flick.
    const wag = sin(t * 2.05) * 3 + Math.pow(Math.max(0, sin(t * 1.1)), 12) * 4;
    const points = [];
    for (let i = 0; i <= 22; i++) {
      const p = i / 22,
        q = 1 - p;
      const x = 49 * q * q * q + 3 * 22 * p * q * q + 3 * 28 * p * p * q + (40 + wag) * p * p * p;
      const y =
        97 * q * q * q +
        3 * 94 * p * q * q +
        3 * (58 + low) * p * p * q +
        (59 + low + sin(t * 2.3) * 2) * p * p * p;
      if (curl) {
        // From the same root, bring the tip back inside a narrowing loop.
        const angle = PI * (0.5 + 1.65 * p), radius = 16 - 12 * p;
        const cx = 29 + 20 * q ** 4 + radius * cos(angle), cy = 81 + radius * sin(angle);
        points.push([x + (cx - x) * curl, y + (cy - y) * curl]);
      } else points.push([x, y]);
    }
    for (const [x, y] of points) oval(x, y, 6, 6, 10);
    for (const [x, y] of points) oval(x, y, 5, 5, 13);
    for (const [x, y] of points) oval(x, y - 1, 4, 4, 14);
    for (let i = 4; i < points.length; i++) {
      const [x, y] = points[i];
      oval(x - 1, y - 1, 2, 3, 15);
      if (i % 3 === 0) dot(x - 3, y - 2, 16);
    }
  }
  function paw(x, y) {
    oval(x, y - 1, 6, 4, 10);
    oval(x, y - 1, 5, 3, 14);
    oval(x - 1, y - 2, 4, 2, 15);
    line(x - 2, y, x - 2, y + 1, 12);
    line(x + 1, y, x + 2, y + 1, 12);
    box(x - 3, y - 2, 2, 1, 16);
  }
  function collar(x, y, wear) {
    if (wear === -2) return;
    path([x - 23, y - 8, x - 17, y - 4, x - 9, y - 2, x, y, x + 8, y - 4], 0, 4);
    path([x - 22, y - 8, x - 16, y - 5, x - 10, y - 3, x - 1, y, x + 8, y - 4], wear === 9 ? 8 : 2, 2);
    if (wear === 10) {
      poly([x - 7, y - 2, x, y + 1, x + 7, y - 2, x + 7, y + 6, x, y + 3, x - 7, y + 7], 0);
      box(x - 6, y + 1, 3, 3, 4);
      box(x + 3, y + 1, 3, 3, 4);
    }
    oval(x, y + 3, 4, 4, 0);
    oval(x, y + 3, 3, 3, 8);
    oval(x - 1, y + 2, 2, 2, 9);
    box(x - 2, y + 1, 2, 1, 7);
    box(x - 1, y + 4, 2, 3, 0);
    box(x - 2, y + 4, 4, 1, 0);
  }
  // Ted's portrait is asymmetric: the left ear sits slightly lower, both lids
  // slope in towards the nose. Keep the same cheek and jaw contour in every pose.
  function head(x, y, t, pose, wear, p = 0, scale = 1, motion = {}) {
    const x0 = X,
      y0 = Y,
      scene = g;
    g = facePen;
    g.clearRect(0, 0, 80, 68);
    X = 40;
    Y = 36;
    const pet = pose === 'pet',
      curious = pose === 'ask' || pose === 'chaos' || pose === 'sniff',
      eating = pose === 'eat';
    const tilt = motion.tilt ?? (pose === 'chaos' ? -0.6
      : pet ? Math.max(0, Math.min(1, (p - 0.14) / 0.24, (0.95 - p) / 0.27)) : 0);
    const blink = motion.blink ?? (pet
      ? Math.max(0, 1 - Math.abs(0.68 - p) * 5.2)
      : pose === 'sleep' || pose === 'clean' || pose === 'happy' || pose === 'wake'
        ? 1
        : eating
          ? 0.44 + 0.23 * sin(t * 11)
          : Math.max(0, 1 - Math.abs((t % 5.7) - 4.1) * 8));
    const raised = curious || pose === 'box' || pose === 'peek' || pose === 'pounce';
    const earFlick = (pose !== 'idle' && t % 5.1 < 0.24) || pose === 'refuse';
    for (const k of [-1, 1]) {
      const q = (k === 1 && earFlick ? 3 : 0) + (pose === 'sleep' || motion.ear === k ? 3 : 0);
      const h = k === 1 ? -25 : -23;
      poly(
        [
          k * 22,
          -3,
          k * (26 + q),
          h + 8 + q,
          k * (26 + q),
          h + 3 + q,
          k * (25 + q),
          h + q,
          k * (22 + q),
          h - 1 + q,
          k * 18,
          h + q,
          k * 6,
          -16,
          k * 12,
          -7,
        ],
        10,
      );
      poly(
        [
          k * 21,
          -5,
          k * (24 + q),
          h + 8 + q,
          k * (24 + q),
          h + 2 + q,
          k * (22 + q),
          h + 1 + q,
          k * 19,
          h + 2 + q,
          k * 8,
          -14,
          k * 13,
          -6,
        ],
        16,
      );
      poly(
        [k * 20, -6, k * (23 + q), h + 7 + q, k * (22 + q), h + 3 + q, k * 16, h + 6 + q, k * 11, -13],
        11,
      );
      path([k * (23 + q), h + 8 + q, k * 19, -10, k * 16, -9], 13);
      line(k * (23 + q), h + 3 + q, k * (20 + q), h + 3 + q, 17);
    }
    // A broad forehead flows into full cheeks and a short, rounded chin.
    poly(
      [
        -24, -6, -21, -11, -17, -14, -10, -17, 2, -19, 12, -18, 18, -15, 23, -10, 26, -4, 27, 4, 25, 11, 20,
        17, 14, 21, 6, 23, -4, 23, -12, 21, -19, 17, -24, 11, -26, 4,
      ],
      10,
    );
    poly(
      [
        -23, -5, -20, -11, -14, -14, -7, -16, 4, -17, 12, -16, 19, -12, 23, -7, 25, -1, 25, 6, 22, 12, 17,
        17, 8, 21, -5, 21, -14, 18, -21, 12, -24, 6,
      ],
      13,
    );
    oval(0, 1, 23, 17, 14);
    oval(0, 8, 21, 12, 15);
    oval(1, 15, 13, 6, 16);
    oval(-2, -6, 18, 9, 14);
    // Soft, broken highlights follow the direction of the coat.
    for (let i = 0; i < 18; i++) {
      const x = ((i * 7) % 21) - 11,
        y = -13 + ((i * 5) % 8);
      line(x, y, x + Math.sign(x), y - 1, i % 4 === 0 ? 13 : 15);
    }
    for (const k of [-1, 1]) {
      // Sparse fur highlights on the brows, temples and the outside of the jaw.
      const side = k < 0 ? 0 : -1;
      poly(
        [k * 7, -7, k * 19, -10, k * 23, -7, k * 24, 2, k * 21, 9, k * 15, 13, k * 11, 8, k * 17, 2],
        15,
      );
      poly([k * 21, -4, k * 24, -2, k * 23, 5, k * 18, 10, k * 14, 11, k * 20, 4], 16);
      path([k * 21, 7, k * 18, 11, k * 13, 14], 17);
      path([k * 4, -2 + side, k * 8, -5 + side, k * 16, -6 + side, k * 19, -7 + side], 17);
      for (let i = 0; i < 14; i++) {
        const dx = (i * 7) % 10;
        const dy = (i * 5) % 9;
        line(k * (10 + dx), -9 + dy, k * (11 + dx), -10 + dy, i % 3 ? 15 : 16);
      }
      for (let i = 0; i < 7; i++) dot(k * (14 + ((i * 3) % 7)), 5 + i, 17);
    }
    // Nose bridge and two charcoal whisker pads, with individual follicle dots.
    poly([-6, -1, -3, -3, 3, -3, 6, 1, 4, 8, -4, 8], 13);
    poly([-3, 0, 0, -3, 3, 0, 2, 7, -3, 7], 14);
    oval(0, 14, 8, 4, 13);
    oval(0, 16, 7, 3, 16);
    for (const k of [-1, 1]) {
      oval(k * 6, 11, 7, 4, 16);
      oval(k * 6, 10, 6, 3, 17);
      line(k * 4, 8, k * 9, 7, 15);
      dot(k * 5, 10, 12);
      dot(k * 8, 9, 13);
      dot(k * 10, 10, 14);
      dot(k * 6, 12, 13);
      dot(k * 9, 12, 13);
      line(k * 11, 10, k * 18, 8, 14);
      line(k * 11, 12, k * 19, 12, 14);
      line(k * 8, 13, k * 17, 15, 14);
      line(k * 12, 10, k * 28, 9, 18);
      line(k * 12, 12, k * 29, 15, 18);
      line(k * 10, 13, k * 23, 19, 17);
      // Warm irises under dark, oblique eyelids. Narrow the upper lid for the
      // first part of a stroke. The tilt and slow blink follow in sequence.
      const cy = k === 1 ? -1 : 0;
      const lid = raised ? -1 : (pet && p < 0.2) || pose === 'refuse' ? 2 : 1;
      if (blink > 0.84) {
        path([k * 5, cy + 1, k * 8, cy + 2, k * 11, cy + 2, k * 15, cy], 11);
        line(k * 6, cy + 2, k * 10, cy + 3, 13);
      } else {
        oval(k * 10, cy, 6, 4, 12);
        oval(k * 10, cy, 5, 3, 10);
        oval(k * 10, cy, 4, 3, 20);
        oval(k * 10, cy, 3, 3, raised ? 21 : 20);
        const pupilX = k * 10 + (motion.look || 0), pupilY = cy - 1 + (motion.down || 0);
        oval(pupilX, pupilY, raised ? 3 : 2, 3, 10);
        dot(pupilX - 1, pupilY, 22);
        const inner = cy - 1 + lid + round(blink * 4),
          outer = cy - 4 + lid + round(blink * 6);
        poly([k * 3, cy - 5, k * 17, cy - 6, k * 17, outer, k * 10, outer + 1, k * 4, inner + 1], 14);
        path([k * 4, inner + 1, k * 7, inner - 1, k * 12, outer, k * 16, outer], 10);
        path([k * 4, inner, k * 7, inner - 2, k * 12, outer - 1, k * 16, outer - 1], 16);
        path([k * 6, cy + 3, k * 9, cy + 4, k * 13, cy + 3, k * 15, cy + 1], 11);
      }
    }
    // Compact, slightly triangular leather directly above the small mouth.
    poly([-4, 7, -3, 6, 3, 6, 4, 7, 0, 11], 10);
    line(-2, 6, 2, 6, 12);
    box(-2, 7, 2, 1, 16);
    line(0, 9, 0, 12, 11);
    if (curious || eating || pose === 'wake') {
      const h = curious ? 2 + round(sin(t * 8)) : 1 + round(0.55 + 0.55 * sin(t * 14));
      oval(0, 13, 3, h, 10);
      box(-1, 13 + h - 1, 3, 1, 16);
    } else {
      path([-5, 14, -3, 14, 0, 12, 3, 14, 5, 14], 11);
      line(-2, 15, 2, 15, 14);
    }
    if (motion.lick) oval(0, 15, 2, 2, 17);
    if (wear === 11) {
      poly([-10, -15, -13, -25, -5, -21, 0, -27, 5, -21, 12, -25, 9, -15], 0);
      poly([-8, -16, -10, -22, -5, -19, 0, -24, 5, -19, 9, -22, 7, -16], 8);
      box(-7, -18, 14, 1, 9);
      box(-1, -22, 2, 2, 9);
    }
    g = scene;
    X = x0;
    Y = y0;
    g.save();
    g.translate(round(X + x), round(Y + y));
    g.rotate(-0.27 * tilt);
    g.scale(scale, scale);
    g.drawImage(face, -40, -36);
    g.restore();
  }
  // Timings are fractions of a scene. Each gesture has a lead-in, a hold
  // and a release. The middle frame also works as the reduced-motion still.
  function gesture(pose, p, side) {
    const beat = (start, peak, hold, end) =>
      Math.max(0, Math.min(1, (p - start) / (peak - start), (end - p) / (end - hold)));
    const lean = beat(0, 0.29, 0.72, 1);
    if (pose === 'pounce') {
      const swat = beat(0.36, 0.49, 0.65, 0.88);
      return {
        crouch: lean * 0.76 - swat * 0.36, dx: -10 * lean, tilt: 0.4 * lean,
        look: -2, down: 1, ear: -1, swat, lift: beat(0.25, 0.36, 0.38, 0.49),
        light: beat(0, 0.12, 0.72, 0.92), dodge: beat(0.4, 0.48, 0.92, 1),
      };
    }
    if (pose === 'peek') {
      const lift = beat(0.23, 0.42, 0.73, 0.9);
      return {
        crouch: 0.46 * lean, dx: 9 * lean, tilt: -0.35 * lift,
        look: p < 0.57 ? -2 : 2, blink: 0, lift,
        edge: -3 + 68 * beat(0, 0.23, 0.76, 1) - 11 * lift,
      };
    }
    if (pose === 'sniff') {
      const sniff = beat(0.22, 0.31, 0.35, 0.43) + beat(0.45, 0.54, 0.59, 0.7);
      return { reach: 0.69 * lean + 0.23 * sniff, look: 2, down: 1, ear: 1, blink: 0.42 * sniff };
    }
    if (pose === 'groom') {
      const wipe = beat(0.39, 0.57, 0.65, 0.82);
      return { lift: lean, wipe, lick: p > 0.24 && p < 0.38, dy: 5 * lean,
        down: 1, tilt: -0.4 * wipe, blink: beat(0.33, 0.46, 0.66, 0.84) };
    }
    if (pose === 'cuddle') {
      return { dx: 8 * side * lean, tilt: side * -lean, ear: side,
        blink: beat(0.19, 0.36, 0.7, 0.91) };
    }
    if (pose === 'stretch') {
      return { stretch: lean, crouch: 0.67 * lean, dx: 5 * lean,
        curl: beat(0.11, 0.48, 0.75, 1), blink: beat(0.17, 0.35, 0.64, 0.86) };
    }
    return {};
  }
  function cat(t, pose, p, stage, wear, side = -1) {
    const m = gesture(pose, p, side);
    const snooze = pose === 'sleep',
      eat = pose === 'eat',
      clean = pose === 'clean',
      playing = pose === 'happy',
      pet = pose === 'pet',
      refuse = pose === 'refuse';
    const tilt = pose === 'idle' ? 0 : round(sin(t * 2.7) * 0.85),
      pulse = sin(p * PI);
    const reach = eat ? Math.min(1, Math.max(0, Math.min(p * 5, (1 - p) * 5))) : m.reach || 0;
    const crouch = snooze
      ? sin((p * PI) / 2)
      : pose === 'wake'
        ? Math.max(0, 1 - p * 3)
        : pose === 'tired'
          ? 0.55
          : m.crouch || 0;
    const hop = playing ? abs(sin(p * PI * 3)) * 9 : 0;
    const px = X,
      py = Y;
    X += round(reach * 12 - (refuse ? pulse * 4 : 0));
    Y -= round(hop);
    const rise = round(crouch * 15 + reach * 6 + (2 - stage) * 1.4);
    const hx = 74 + round(reach * 27 - crouch * 5 - (pet ? pulse * 2 : 0) +
      (refuse ? sin(t * 14) * 3 : 0) + (m.dx || 0));
    const hy =
      51 + rise + round(crouch * 6 + reach * (16 + (eat ? sin(t * 14) * 2 : 0)) +
        (clean ? sin(t * 11) * 3 : 0) + tilt + (m.dy || 0));
    tail(pose === 'idle' ? 0 : t, crouch * 20, m.curl);
    oval(65, 84, 28, 19, 10);
    oval(65, 83, 26, 18, 13);
    oval(61, 82, 22, 16, 14);
    oval(72, 77 + rise * 0.4, 23, 19 - rise * 0.35, 11);
    oval(72, 77 + rise * 0.4, 21, 18 - rise * 0.35, 14);
    oval(72, 84, 18, 12, 13);
    oval(74, 80, 16, 9, 15);
    oval(51, 91, 13, 11, 11);
    oval(51, 90, 12, 10, 14);
    oval(49, 88, 9, 7, 15);
    line(58, 90, 56, 98, 13, 2);
    paw(55, 100);
    const leftPaw = m.swat || (m.lift && pose !== 'peek');
    const rightPaw = m.lift && pose === 'peek';
    if (!snooze) {
      for (const xx of [84, 67]) {
        if (m.stretch || (xx === 67 ? leftPaw : rightPaw)) continue;
        const lift = pose === 'chaos' && xx === 84 ? 18 : clean && xx === 67 ? round(pulse * 19) : 0;
        box(xx - 6, 85, 13, 14 - lift * 0.5, 11);
        box(xx - 5, 83, 11, 15 - lift * 0.5, 14);
        box(xx - 4, 85, 3, 11 - lift * 0.4, 15);
        if (!lift) paw(xx + 1, 100);
      }
    } else {
      paw(84, 100);
      paw(68, 100);
    }
    if (reach < 0.45 && crouch < 0.8) collar(hx, Math.min(93, hy + 22), wear);
    head(hx, hy, t, pose, wear, p, 1, m);
    function foreleg(from, x, y) {
      line(from - 4, 85, x - 4, y - 5, 10, 9);
      line(from - 3, 85, x - 3, y - 5, 14, 7);
      paw(x, y);
    }
    if (m.light) {
      const x = 42 - 19 * m.dodge;
      oval(x, 102, 8 * m.light, 3 * m.light, 8);
      oval(x, 102, 6 * m.light, 2 * m.light, 9);
      sparkle(x - 1, 101, round(3 * m.light));
    }
    if (pose === 'pounce' && leftPaw)
      foreleg(67, 68 - 26 * m.swat, 100 - 14 * m.lift + 3 * m.swat);
    if (pose === 'peek') {
      carton(87, m.edge, 1.45);
      if (m.lift) foreleg(84 + 8 * m.lift, 85 + 23 * m.lift, 100 - 43 * m.lift);
    }
    if (pose === 'groom' && m.lift)
      foreleg(67, 68 + 6 * m.lift + 13 * m.wipe, 100 + (hy - 81) * m.lift - 10 * m.wipe);
    if (m.stretch) {
      foreleg(67, 68 - 8 * m.stretch, 100 + 6 * m.stretch);
      foreleg(84, 85 + 8 * m.stretch, 100 + 6 * m.stretch);
    }
    if (pose === 'chaos') {
      const y = 72 + round(sin(t * 4) * 4);
      line(84, 88, 102, y, 11, 8);
      line(84, 88, 102, y, 14, 6);
      paw(102, y);
      oval(112, y - 8, 7, 7, 0);
      oval(112, y - 8, 6, 6, 9);
      for (let i = -1; i <= 1; i++) line(107 + i * 2, y - 5 + i, 116 + i * 2, y - 11 + i, 8);
    }
    if (clean) {
      const h = 98 - round(pulse * (32 + sin(t * 11) * 4));
      line(67, 92, 70, h, 10, 7);
      line(68, 92, 71, h, 14, 5);
      paw(73, h);
    }
    if (refuse) {
      line(82, 93, 89 + pulse * 15, 95, 0, 6);
      line(82, 94, 89 + pulse * 15, 96, 3, 4);
      paw(91 + pulse * 15, 96);
    }
    X = px;
    Y = py;
  }
  function thought(t, kind) {
    const y = round(13 + sin(t * 2));
    oval(79, y + 17, 1, 1, 0);
    oval(83, y + 12, 3, 3, 0);
    oval(83, y + 12, 1, 1, 7);
    const clouds = [
      [97, 0, 15, 10],
      [90, 1, 8, 8],
      [106, 1, 8, 7],
      [98, -4, 9, 7],
    ];
    for (const i of [0, 2]) for (const [x, j, w, h] of clouds) oval(x, y + j, w - i, h - i, i ? 7 : 0);
    if (kind === 0) fish(98, y, 2);
    if (kind === 1) heart(98, y - 6);
    if (kind === 2)
      for (const [dx, dy, r] of [
        [-4, 1, 4],
        [4, -3, 3],
        [4, 4, 2],
      ]) {
        oval(98 + dx, y + dy, r, r, 1);
        oval(98 + dx, y + dy, r - 1, r - 1, 5);
      }
    if (kind === 3) path([94, y - 5, 102, y - 5, 94, y + 4, 102, y + 4], 0, 2);
    if (kind === 4) {
      box(96, y - 6, 5, 13, 0);
      box(92, y - 2, 13, 5, 0);
    }
  }
  function home(s, t, pose, p, side) {
    const dark = !!PetModel.nightSeconds(Date.now());
    P = dark ? night : day;
    room(t, s.wear, dark);
    if (s.night) {
      g.fillStyle = 'rgba(13, 28, 66, 0.34)';
      g.fillRect(0, 0, W, H);
      oval(152, 18, 5, 5, 7);
      oval(154, 16, 4, 4, 2);
    }
    const min = Math.min(...s.stats);
    const ask = s.stats.indexOf(min);
    if (pose === 'idle') {
      if (s.neglect || min < 15) pose = 'tired';
      else if (PetModel.begs(s)) pose = 'ask';
    }
    const count = Math.max(0, Math.min(3, Math.round((s.stats.reduce((a, b) => a + b, 0) / 400) * 3)));
    for (let i = 0; i < 3; i++) heart(19 + i * 17, 7, i < count, i === 1 ? 1 : 0);
    shadow(67, 102, 30);
    const eating = pose === 'eat',
      full = s.stats[0] > 79 || (eating && p < 0.85);
    const x = 118 + (pose === 'refuse' ? round(12 * sin(PI * p)) : 0);
    if (eating) bowl(x, full, t, false);
    cat(t, pose, p, PetModel.age(s).step, s.collar === false ? -2 : s.wear[3], side);
    if (eating) {
      // Front rim stays in front of the chin while Ted leans over the bowl.
      box(x - 13, 94, 27, 2, 0);
      box(x - 11, 94, 23, 1, 5);
      box(x - 12, 96, 25, 4, 3);
      box(x - 10, 96, 15, 5, 5);
      box(x - 8, 96, 3, 4, 7);
    }
    if (!eating) bowl(x, full, t, ask === 0 && min <= 36 && !s.sleep);
    if (pose === 'box') {
      const bounce = sin(Math.min(1, p * 2) * PI) * 7;
      carton(73, 104 + round(Math.max(0, 1 - p * 6) * 30 - bounce), 2, true);
      paw(57, 69 - bounce);
      paw(84, 69 - bounce);
    }
    if (pose === 'tired' && s.neglect) {
      thought(t, 4);
      if (s.neglect >= 120) {
        // Cold compress, then a small sticking plaster while recovering.
        if (s.treated) {
          box(62, 47, 15, 6, 27);
          box(67, 47, 5, 6, 24);
        } else {
          box(56, 38, 27, 8, 0);
          box(57, 39, 25, 6, 7);
          box(58, 43, 23, 2, 5);
        }
      }
      for (const x of [34, 102]) {
        const y = 51 + round(sin(t * 12));
        path([x, y, x + 3, y + 4, x, y + 8, x + 3, y + 12], 1, 2);
      }
    } else if (['idle', 'ask', 'tired', 'refuse'].includes(pose)) {
      if (min <= 36) thought(t, ask);
      else if (PetModel.begs(s)) thought(t, 0);
    }
    if (pose === 'sleep') {
      for (let i = 0; i < 3; i++) {
        const x = 87 + i * 7,
          y = 49 - i * 10 + round(sin(t * 2 - i) * 2);
        path([x, y, x + 4 + i, y, x, y + 5 + i, x + 4 + i, y + 5 + i], 0, i === 2 ? 2 : 1);
      }
    }
    if (pose === 'pet' || pose === 'happy' || pose === 'clean' || pose === 'wake') {
      for (let i = 0; i < 5; i++) {
        const f = (p * 1.4 + i / 5) % 1;
        const x = 45 + ((i * 23) % 70) + sin(i + f * 5) * 4,
          y = 46 - f * 39;
        if (pose === 'pet' && i % 2) heart(round(x), round(y), true, 1);
        else if (pose === 'clean') {
          oval(x, y, 4, 4, 1);
          oval(x, y, 3, 3, 5);
          box(x - 1, y - 2, 2, 1, 7);
        } else sparkle(x, y, 1 + round(sin(f * PI) * 3), 0);
      }
    }
  }
  function sock(x, y) {
    poly([x - 3, y - 6, x + 5, y - 6, x + 5, y + 4, x + 3, y + 6, x - 7, y + 6, x - 7, y + 2, x - 3, y], 0);
    box(x - 1, y - 4, 5, 8, 4);
    box(x - 5, y + 3, 8, 2, 4);
    box(x - 1, y - 3, 5, 2, 7);
  }
  function burger(x, y) {
    oval(x, y - 2, 9, 6, 0);
    oval(x, y - 2, 7, 4, 4);
    box(x - 9, y, 19, 7, 0);
    box(x - 7, y + 4, 15, 2, 4);
    box(x - 8, y, 17, 2, 5);
    box(x - 4, y - 4, 2, 1, 7);
    dot(x + 3, y - 5, 7);
    dot(x, y - 3, 7);
  }
  function drawChoice(id, x, y) {
    if (id === 0) fish(x, y);
    else if (id === 1) burger(x, y);
    else sock(x, y);
  }
  function carton(x, y, s = 1, open = false) {
    x = round(x);
    y = round(y);
    const shape = (dx, dy, w, h, c) => box(x + dx * s, y + dy * s, w * s, h * s, c);
    shape(-17, -20, 35, 21, 0);
    shape(-16, -19, 33, 18, 24);
    shape(-15, -19, 29, 17, 25);
    shape(-15, -18, 28, 1, 26);
    shape(-2, -19, 5, 8, 27);
    if (open) {
      poly([x - 17 * s, y - 20 * s, x - 21 * s, y - 14 * s, x - 5 * s, y - 14 * s, x, y - 20 * s], 23);
      poly([x + 17 * s, y - 20 * s, x + 21 * s, y - 14 * s, x + 5 * s, y - 14 * s, x, y - 20 * s], 23);
      shape(-16, -19, 32, 3, 26);
    } else {
      shape(-18, -23, 37, 6, 0);
      shape(-17, -22, 35, 4, 26);
      shape(-3, -22, 7, 4, 27);
      shape(-16, -22, 30, 1, 27);
    }
    shape(5, -10, 7, 6, 27);
    shape(6, -9, 5, 1, 23);
    shape(6, -7, 3, 1, 24);
    shape(-12, -6, 2, 3, 23);
    shape(-13, -6, 4, 1, 23);
    shape(-11, -7, 1, 1, 23);
  }
  function boxGame(r) {
    const b = r.box,
      t = r.time,
      lanes = [32, 82, 132];
    box(0, 77, 164, 35, 4);
    for (let y = 77; y < 112; y += 12) {
      box(0, y, 164, 1, 2);
      box((y * 7) % 110, y, 1, 12, 2);
    }
    for (let i = 0; i < 3; i++) {
      const x = lanes[i];
      shadow(x, 87, 20);
      box(x - 8, 94, 17, 14, 2);
      box(x - 7, 95, 15, 12, 6);
      if (i === 1) box(x - 3, 101, 7, 2, 0);
      else path([x + (i - 1) * -3, 97, x + (i - 1) * 2, 100, x + (i - 1) * -3, 104], 0, 2);
    }
    const indices = [0, 1, 2];
    const swap = b.phase === 'swap' && b.swaps[b.step];
    if (swap) indices.sort((i, j) => Number(i === swap[0]) - Number(j === swap[0]));
    for (const i of indices) {
      let x = lanes[i],
        y = 86;
      if (swap && swap.includes(i)) {
        const f = 0.5 - 0.5 * cos(b.progress * PI);
        x += (lanes[swap[0] + swap[1] - i] - x) * f;
        y += (swap[0] === i ? -36 : 7) * sin(PI * b.progress);
      }
      const peek = b.phase === 'peek' && i === b.initial,
        show = b.phase === 'show' && i === b.answer;
      if (peek || show) {
        const offset = peek ? Math.max(0, b.progress - 0.65) * 60 : 0;
        head(x, y - 30 + offset, t, show && i === b.choice ? 'happy' : 'box', -2, 0, 0.61);
      } else if (b.phase === 'guess') {
        if (b.ear && b.progress > 0.3 && b.progress < 0.75 && i === b.answer) {
          poly([x + 4, y - 23, x + 14, y - 32, x + 15, y - 23], 10);
          poly([x + 8, y - 23, x + 13, y - 29, x + 13, y - 23], 15);
        }
        const q = y - 42 + round(sin(7 * t + i));
        path([x - 4, q + 3, x - 4, q + 1, x + 3, q + 1, x + 4, q + 4, x, q + 7, x, q + 9], 0, 2);
        box(x, q + 12, 2, 2, 0);
      }
      carton(x, y, 1, show || peek);
      if (peek || show) {
        oval(x - 8, y - 20, 3, 2, 13);
        oval(x + 8, y - 20, 3, 2, 13);
      }
      if (b.phase === 'show' && i === b.choice) {
        if (show) path([x - 7, 29, x - 2, 34, x + 8, 23], 1, 3);
        else {
          line(x - 4, 27, x + 4, 35, 0, 2);
          line(x - 4, 35, x + 4, 27, 0, 2);
        }
      }
    }
    for (let i = 0; i < 5; i++) box(66 + i * 7, 17, 4, 3, i <= b.number ? 1 : 4);
  }
  function sunshineGame(r) {
    const a = r.sun,
      t = r.reduced ? 1 : r.time;
    const toX = (lane) => 31 + lane * 51;
    const travel = r.reduced ? 1 : Math.min(1, a.phase / 0.41);
    const sun = toX(a.from + (a.spot - a.from) * (0.5 - 0.5 * cos(travel * PI)));
    box(0, 14, 164, 76, 3);
    for (let i = 0; i < 3; i++) {
      const x = toX(i);
      box(x - 23, 16, 47, 72, 5);
      oval(x - 8, 36 + sin(t + i) * 2, 12, 3, 6);
      oval(x - 4, 33 + sin(t + i) * 2, 6, 3, 6);
      poly([x - 23, 66, x - 4, 39, x + 23, 67, x + 23, 87, x - 23, 87], 4);
      poly([x - 14, 53, x - 4, 39, x + 7, 54, x, 50, x - 3, 55, x - 7, 49], 7);
      box(x - 23, 65, 47, 2, 3);
    }
    box(0, 85, 164, 27, 3);
    box(0, 88, 164, 12, 6);
    box(0, 102, 164, 10, 5);
    const light = round(sun);
    poly([light - 7, 27, light + 7, 27, light + 24, 95, light - 24, 95], 27);
    oval(light, 94, 24, 5, 8);
    oval(light, 92, 22, 4, 9);
    for (let i = 0; i < 8; i++) {
      const ang = (PI * i) / 4 + t * 0.35;
      line(light + cos(ang) * 10, 29 + sin(ang) * 10, light + cos(ang) * 12, 29 + sin(ang) * 12, 8, 2);
    }
    oval(light, 29, 8, 8, 8);
    oval(light, 29, 6, 6, 9);
    const pot = toX(a.plant);
    shadow(pot, 93, 13);
    const warned = a.phase < a.warning;
    const down = r.reduced ? Number(!warned) : Math.min(1, Math.max(0, (a.phase - 0.16) / (a.warning - 0.16)));
    const touch = a.blocked ? r.time - a.contact : Infinity;
    const wobble = !r.reduced && touch < 0.32 ? sin(touch * 32) * (1 - touch / 0.32) : 0;
    plant(pot, round(54 + 38 * down), 6, 0, wobble);
    const x = toX(r.runner);
    const hop = r.reduced ? (r.flight ? 4 : 0) : r.hop;
    const bend = r.reduced || r.flight ? 0 : 3 * Math.max(0, 1 - (r.time - r.landedAt) / 0.12);
    if (!r.reduced && r.takeoff && r.time - r.takeoff.time < 0.18) {
      const foot = toX(r.takeoff.lane);
      oval(foot, 96, 3, 2, 2);
      for (const k of [-1, 0, 1]) oval(foot + k * 3, 92 + abs(k), 1, 1, 2);
    }
    if (r.flight) shadow(x, 94, 13);
    oval(x, 83 - hop + bend, 14 + bend, 9 - bend, 10);
    oval(x, 82 - hop + bend, 13 + bend, 8 - bend, 14);
    oval(x - 8 - bend, 90 - hop, 5, 3, 13);
    oval(x + 8 + bend, 90 - hop, 5, 3, 13);
    head(x, 68 - hop + bend, t, a.scored ? 'happy' : a.blocked ? 'refuse' : 'idle', -2, 0, 0.68,
      a.blocked ? { ear: -1, blink: !r.reduced && touch < 0.1 ? 1 : 0 } : {});
    if (a.blocked) flowerpot(pot, 92);
    for (let i = 0; i < 3; i++) {
      const y = toX(i);
      box(y - 11, 103, 22, 4, 4);
      if (i === a.spot) box(y - 11, 103, floor(22 * a.warm / a.hold), 4, 0);
    }
    if (a.scored) heart(x, 29, true, 0);
    if (warned) {
      const arrow = pot + (a.plant === 2 ? -17 : 17);
      box(arrow - 2, 23, 5, 9, 0);
      poly([arrow - 6, 29, arrow + 6, 29, arrow, 36], 0);
      line(arrow, 25, arrow, 32, 9);
    }
    if (a.blocked) cross(pot, 34);
  }
  function cross(x, y) {
    line(x - 4, y - 4, x + 4, y + 4, 0, 3);
    line(x + 4, y - 4, x - 4, y + 4, 0, 3);
  }

  function canGame(r, lanes) {
    const stamped = r.waiting && r.good, returning = r.waiting && !r.good;
    const progress = 1 - r.change / r.duration;
    const part = (start, end) => Math.max(0, Math.min(1, (progress - start) / (end - start)));
    const slide = r.reduced ? 0 : returning ? -57 * part(0.26, 0.78) : stamped ? 105 * part(0.35, 1) : 0;
    const x = 82 + round(slide);
    const open = returning ? (r.reduced ? 1 : Math.min(part(0.09, 0.3), 1 - part(0.8, 1))) : 0;

    // The return shutter opens before the belt reverses, then covers the can.
    box(2, 18, 46, 49, 0);
    box(4, 20, 42, 45, 3);
    box(5, 21, 40, 44, 1);
    box(0, 65, W, 11, 1);
    box(0, 67, W, 7, 3);
    for (let i = -15; i < W + 15; i += 15) {
      const axle = i + (round(slide) % 15);
      oval(axle, 70, 4, 4, 1);
      oval(axle, 70, 2, 2, 5);
    }
    head(137, 44, r.reduced ? 1 : r.time, 'box', -2, 0, 0.72, {
      look: Math.max(-2, Math.min(2, round(-1 + slide / 29))), down: 1,
    });
    for (const k of [-1, 1]) paw(137 + k * 12, 64);

    box(x - 18, 27, 37, 38, 0);
    box(x - 16, 29, 33, 34, 4);
    box(x - 16, 34, 33, 24, 7);
    box(x - 14, 59, 25, 2, 6);
    oval(x, 27, 18, 4, 0);
    oval(x, 27, 15, 2, 5);
    oval(x, 27, 6, 1, 1);
    drawChoice(r.item, x, 46);
    const door = round(43 * (1 - open));
    box(5, 21, 40, door, 4);
    for (let i = 1; i < door - 2; i += 6) {
      box(6, 21 + i, 38, 1, 5);
      box(6, 22 + i, 38, 1, 2);
    }
    if (door > 3) box(5, 17 + door, 40, 4, 0);

    if (stamped) {
      const lift = r.reduced ? 0 : round(14 * part(0.14, 0.36));
      box(78, 14 - lift, 9, 11, 0);
      box(69, 21 - lift, 27, 7, 0);
      box(71, 22 - lift, 23, 3, 8);
      oval(x + 12, 54, 9, 9, 0);
      oval(x + 12, 54, 7, 7, 9);
      path([x + 7, 53, x + 10, 56, x + 16, 50], 0, 2);
    } else if (returning) {
      cross(107, 25);
      path([63, 19, 55, 24, 63, 29], 0, 2);
      box(56, 23, 18, 3, 0);
    } else {
      box(50, 18, 64, 3, 3);
      box(50, 18, 64 * r.change / r.duration, 3, 0);
    }
    lanes.forEach((a, i) => {
      const answer = r.waiting && i === r.item;
      box(a - 19, 80, 39, 24, 0);
      box(a - 17, 82, 35, 20, answer ? 9 : r.waiting ? 4 : 7);
      drawChoice(i, a, 92);
      if (answer) path([a + 6, 84, a + 9, 87, a + 15, 81], 0, 2);
      if (returning && i === r.selected) cross(a + 12, 86);
    });
  }
  // Eight separate, replayable pixel scenes. These use the live Ted renderer,
  // never photos, CSS silhouettes or screenshots of game states.
  function memory(index, t) {
    P = day;
    box(0, 0, W, H, 6);
    if (index === 0) {
      room(t, [-1, -1, -1, -1], false);
      bowl(118, true, t, false);
      cat(t, 'eat', 0.5, 0, -2);
      for (let i = 0; i < 3; i++) heart(46 + 22 * i, 12 + sin(t * 3 + i) * 4);
    } else if (index === 1) {
      for (let i = 0; i < 10; i++) box(0, 8 + i * 10, W, 1, 5);
      box(0, 88, W, 24, 4);
      shadow(105, 101, 43);
      head(101, 45, t, 'box', -2, 0.2, 1.2);
      carton(103, 102, 2, true);
      paw(86, 63);
      paw(119, 63);
      bowl(26, true, t, true);
      thought(t, 0);
    } else if (index === 2) {
      box(0, 72, W, 40, 4);
      for (let i = 0; i < 3; i++) {
        const x = 29 + i * 53;
        box(x - 21, 7, 42, 48, 1);
        box(x - 19, 9, 38, 44, 5);
        if (!i) burger(x, 32);
        else if (i === 1) plant(x, 50, 6, t);
        else fish(x, 32);
      }
      oval(82, 95, 31, 19, 13);
      head(82, 72, t, 'happy', -2, 0, 1.05);
      paw(67, 101);
      paw(96, 101);
      burger(23, 85);
      burger(26, 99);
      plant(138, 103, 6, t);
    } else if (index === 3) {
      for (let i = 0; i < 3; i++) {
        carton(24 + i * 58, 108);
        carton(24 + i * 58, 84);
      }
      carton(24, 60);
      carton(140, 60);
      head(82, 47, t, 'idle', 11, 0, 1.2);
      carton(82, 105, 2, true);
      paw(67, 66);
      paw(99, 66);
    } else if (index === 4) {
      box(0, 0, 164, 112, 5);
      for (let i = 0; i < 5; i++) oval(15 + i * 41 + sin(0.3 * t) * 6, 28 + (i % 2) * 10, 17, 4, 7);
      oval(115, 20, 13, 13, 8);
      oval(115, 20, 11, 11, 9);
      poly([97, 23, 115, 23, 103, 100, 8, 100], 27);
      box(0, 86, 164, 26, 3);
      box(0, 89, 164, 14, 6);
      oval(62, 93, 46, 7, 9);
      plant(134, 94, 6, t);
      cat(t, 'sleep', 1, 1, -2);
    } else if (index === 5) {
      room(t, [2, 4, 6, -1], false);
      cat(t, 'pet', 0.38, 2, -2);
      carton(72, 105, 2, true);
      paw(55, 65);
      paw(89, 65);
    } else if (index === 6) {
      room(t, [1, -1, 7, 11], true);
      cat(t, 'idle', 0, 2, 11);
      for (let i = 0; i < 3; i++) fish(33 + i * 41, 13 + round(sin(t * 2 + i) * 4));
    } else if (index === 8) {
      P = night;
      room(t, [0, 5, -1, -1], true);
      X = round(sin(t * 4) * 16);
      cat(t, 'chaos', 0, 2, -2);
      X = 0;
      for (let i = 0; i < 3; i++) sock(28 + i * 52, 25 + sin(t * 5 + i) * 10);
    } else if (index === 9) {
      room(t, [-1, -1, -1, -1], false);
      cat(t, 'clean', 0.5, 1, -2);
      plant(135, 104, 6, t);
      for (let i = 0; i < 18; i++) oval(90 + (i * 31) % 40, 101 + i % 8, 2, 1, 23);
    } else if (index === 10) {
      room(t, [2, -1, -1, -1], false);
      cat(t, 'cuddle', 0.5, 2, -2);
      box(105, 79, 38, 25, 23);
      box(106, 80, 36, 23, 26);
      box(102, 75, 44, 7, 24);
      box(121, 75, 6, 28, 9);
      for (const k of [-1, 1]) {
        oval(124 + 7 * k, 72, 8, 5, 8);
        oval(124 + 7 * k, 72, 5, 2, 9);
      }
      heart(103, 39 + sin(t * 3) * 3);
    } else {
      for (let i = 0; i < 12; i++) {
        const a = (i * PI) / 6 + t * 0.05;
        poly(
          [82, 50, 82 + cos(a) * 116, 50 + sin(a) * 116, 82 + cos(a + 0.3) * 116, 50 + sin(a + 0.3) * 116],
          27,
        );
      }
      oval(82, 92, 39, 26, 11);
      oval(82, 93, 37, 25, 14);
      head(82, 43, t, 'idle', -2, 0, 1.35);
      path([58, 71, 83, 96, 103, 71], 1, 4);
      oval(83, 93, 15, 15, 23);
      oval(83, 93, 13, 13, 8);
      oval(83, 93, 11, 11, 9);
      fish(83, 93, 8, 23);
    }
    if (index >= 3)
      for (let i = 0; i < 7; i++)
        sparkle([12, 139, 28, 126, 148, 37, 157][i], 8 + ((i * 37) % 70), 2 + round(sin(t * 2 + i)), 7);
  }
  function game(r) {
    P = day;
    const t = r.time;
    box(0, 0, W, H, 6);
    box(0, 14, 164, 2, 2);
    for (let x = 0; x < W; x += 7) box(x, 16, 3, 1, 4);
    for (let i = 0; i < 80; i++) dot((i * 29) % W, 17 + ((i * 41) % 95), 5);
    const lanes = [37, 82, 127];
    if (!r.mode) {
      for (const x of [59, 104]) for (let y = 20; y < 98; y += 6) box(x, y, 1, 3, 4);
      box(0, 98, 164, 14, 3);
      box(0, 100, 164, 2, 1);
      for (const x of lanes) {
        oval(x, 99, 10, 2, 2);
        sparkle(x, 105, 2, 6);
      }
      const x = lanes[r.lane],
        y = 88 + (r.fx > 0 ? round(r.fx * 7) : 0);
      box(x - 19, y, 39, 5, 0);
      box(x - 17, y + 1, 35, 2, r.fx > 0 && !r.good ? 2 : 7);
      box(x - 2, y + 5, 5, 5, 1);
      box(x - 7, y + 9, 15, 2, 0);
      for (let i = 0; i < Math.min(r.streak, 5); i++)
        box(x - 10 + (i % 2) * 2, y - i * 3 - 3, 20, 3, 1 + (i % 4));
      for (const f of r.falling) {
        const l = lanes[f.lane];
        if (f.type === 3) sock(l, f.y);
        else if (f.type === 0) burger(l, f.y);
        else if (f.type === 1) {
          oval(l, f.y, 10, 4, 0);
          oval(l, f.y, 8, 3, 3);
          box(l - 1, f.y - 6, 3, 4, 1);
        } else {
          box(l - 10, f.y - 3, 21, 7, 0);
          box(l - 8, f.y - 2, 17, 5, 5);
          box(l - 6, f.y, 3, 2, 2);
          box(l + 3, f.y - 1, 2, 2, 2);
        }
      }
    } else if (r.mode === 1) {
      box(12, 70, 140, 4, 1);
      box(12, 74, 140, 3, 4);
      plant(125, 70, 6, t);
      oval(42, 61, 22, 12, 0);
      oval(42, 61, 20, 10, 3);
      box(18, 70, 48, 4, 1);
      box(18, 74, 48, 3, 4);
      if (r.collar !== false) collar(46, 62, -1);
      head(43, 42, t, r.fx && r.good ? 'happy' : 'idle', -1, 0, 0.86);
      const x = 85 + sin(t * 4) * 9 - (r.fx && r.good ? 22 : 0);
      line(55, 64, x, 57, 0, 7);
      line(56, 65, x, 58, 3, 5);
      paw(x + 2, 60);
      box(13, 86, 138, 14, 0);
      box(15, 88, 134, 10, 3);
      box(r.target - r.size, 88, 2 * r.size, 10, 7);
      for (let k = -1; k <= 1; k++) box(r.target + k * 6, 91, 2, 4, 4);
      const u = r.cursor;
      poly([u - 6, 79, u + 6, 79, u, 86], 0);
      box(u - 1, 85, 3, 18, 0);
      box(u, 87, 1, 12, 5);
    } else if (r.mode === 3) boxGame(r);
    else if (r.mode === 4) sunshineGame(r);
    else canGame(r, lanes);
    if (r.fx > 0 && r.mode !== 2 && r.mode !== 4) {
      if (r.good)
        for (let i = 0; i < 4; i++) sparkle(22 + i * 39, 30 + sin(t * 5 + i) * 9, round(r.fx * 10), 1);
      else {
        path([14, 23, 22, 31], 0, 2);
        path([14, 31, 22, 23], 0, 2);
      }
    }
    box(0, 0, 164, 14, 6);
  }
  return { home, game, memory };
};
