/* All artwork is drawn on a native 164 × 112 pixel grid. The room, face,
   limbs, props and particles are separate layers, including during actions. */
window.TedPixels = function TedPixels(canvas) {
  'use strict';
  const g = canvas.getContext('2d', { alpha: false });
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
    '#0b2d2c',
    '#20493f',
    '#386456',
    '#5c8766',
    '#83a977',
    '#a8ca8e',
    '#bede9b',
    '#dcf5b8',
    '#d79f26',
    '#ffe77d',
  ];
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
  function plant(x, base, style, t) {
    const a = round(sin(t * 1.25));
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
  function tail(t, low) {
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
      points.push([x, y]);
    }
    for (const [x, y] of points) oval(x, y, 5, 5, 0);
    points.forEach(([x, y], i) => oval(x, y, 3, 3, i % 7 < 2 ? 2 : 3));
    for (let i = 3; i < 20; i++) dot(points[i][0] - 3, points[i][1], 4);
    const tip = points[22];
    oval(tip[0], tip[1], 3, 3, 2);
    box(tip[0] - 2, tip[1] - 2, 2, 2, 3);
  }
  function paw(x, y) {
    oval(x, y, 6, 3, 0);
    oval(x, y - 1, 5, 2, 5);
    line(x - 2, y, x - 2, y + 1, 1);
    line(x + 1, y, x + 2, y + 1, 1);
  }
  function collar(x, y, wear) {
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
  function head(x, y, t, pose, wear) {
    const x0 = X,
      y0 = Y;
    X += round(x);
    Y += round(y);
    const happy = pose === 'pet' || pose === 'happy' || pose === 'wake',
      shut = pose === 'sleep' || pose === 'eat' || pose === 'clean' || happy;
    const blink = t % 4.9 < 0.14 || (t + 1.7) % 8.7 < 0.11;
    const flick = t % 5.1 < 0.24 || pose === 'refuse';
    // Ears, plush cheeks, small M of tabby markings and a white bib.
    for (const k of [-1, 1]) {
      const a = flick && k === 1 ? 3 : 0;
      poly([k * 21, -4, k * (20 + a), -20 + a, k * 17, -21 + a, k * 5, -14, k * 9, -6], 0);
      poly([k * 19, -6, k * (18 + a), -18 + a, k * 7, -12, k * 13, -6], 3);
      poly([k * 17, -7, k * (16 + a), -15 + a, k * 10, -11, k * 12, -7], 1);
      line(k * 15, -11, k * 16, -9, 2);
    }
    oval(0, 1, 23, 17, 0);
    oval(0, 3, 24, 15, 0);
    oval(0, 0, 21, 14, 3);
    oval(-1, 4, 21, 12, 2);
    oval(0, 1, 21, 14, 3);
    oval(3, 7, 18, 9, 4);
    for (const k of [-1, 1]) {
      poly([k * 20, -7, k * 14, -5, k * 20, -3], 2);
      poly([k * 22, -2, k * 15, 0, k * 22, 2], 1);
      poly([k * 21, 2, k * 17, 4, k * 22, 6], 2);
      poly([k * 12, -12, k * 10, -7, k * 7, -5, k * 8, -12], 2);
      line(k * 6, -12, k * 5, -8, 2, 2);
    }
    path([-3, -13, -1, -8, 1, -12, 3, -7], 1, 2);
    path([-11, -11, -7, -12, -4, -12], 4);
    oval(-6, 7, 10, 6, 5);
    oval(10, 7, 10, 6, 5);
    oval(3, 10, 8, 4, 5);
    for (const k of [-1, 1]) {
      line(3 + k * 6, 5, 3 + k * 12, 4, 1);
      line(3 + k * 7, 7, 3 + k * 13, 8, 1);
      line(3 + k * 7, 9, 3 + k * 11, 12, 1);
      line(k * 18, 4, k * 26, 3, 0);
      line(k * 19, 6, k * 27, 7, 0);
      line(k * 18, 8, k * 25, 11, 0);
      dot(3 + k * 5, 5, 3);
      dot(3 + k * 6, 8, 3);
      const ex = k < 0 ? -6 : 11;
      if (shut || blink) {
        const d = happy ? -2 : 1;
        path([ex - 4, -1, ex - 1, -1 + d, ex + 1, -1 + d, ex + 4, -1], 0, 2);
      } else {
        const yy = pose === 'ask' ? -6 : pose === 'refuse' ? -2 : -4;
        oval(ex, -1, 5, 3, 0);
        oval(ex, -1, 4, 2, 7);
        box(ex, -3, 3, 5, 0);
        dot(ex, -2, 7);
        poly([ex - 6, -7, ex + 6, -7, ex + 6, yy + 1 - k, ex - 6, yy + 1 + k], 3);
        line(ex - 5, yy + k, ex + 4, yy - k, 0, 2);
      }
    }
    poly([-1, 2, 7, 2, 3, 6], 0);
    line(0, 2, 4, 2, 1);
    line(3, 5, 3, 7, 0);
    if (pose === 'ask' || pose === 'eat' || pose === 'wake') {
      oval(3, 9, 3, 2 + round(sin(t * 12)), 0);
      box(2, 10, 3, 1, 3);
    } else if (happy) path([-2, 8, 0, 9, 3, 7, 5, 9, 8, 8], 0, 2);
    else path([-3, 10, -1, 10, 3, 7, 6, 9, 7, 10], 0, 2);
    if (wear === 11) {
      poly([-10, -13, -13, -23, -5, -19, 0, -25, 5, -19, 12, -23, 9, -13], 0);
      poly([-8, -14, -10, -20, -5, -17, 0, -22, 5, -17, 9, -20, 7, -14], 8);
      box(-7, -16, 14, 1, 9);
      box(-1, -20, 2, 2, 9);
    }
    X = x0;
    Y = y0;
  }
  function cat(t, pose, p, stage, wear) {
    const snooze = pose === 'sleep',
      eat = pose === 'eat',
      clean = pose === 'clean',
      playing = pose === 'happy',
      pet = pose === 'pet',
      refuse = pose === 'refuse';
    const tilt = round(sin(t * 2.7) * 0.85),
      pulse = sin(p * PI);
    const reach = eat ? Math.min(1, Math.max(0, Math.min(p * 5, (1 - p) * 5))) : 0;
    const crouch = snooze
      ? sin((p * PI) / 2)
      : pose === 'wake'
        ? Math.max(0, 1 - p * 3)
        : pose === 'tired'
          ? 0.55
          : 0;
    const hop = playing ? abs(sin(p * PI * 3)) * 9 : 0;
    const px = X,
      py = Y;
    X += round(reach * 12 - (refuse ? pulse * 4 : 0));
    Y -= round(hop);
    const rise = round(crouch * 15 + reach * 6 + (2 - stage) * 1.4);
    const hx =
      76 + round(reach * 20 - crouch * 7 + (pet ? sin(t * 8) * 2 : 0) + (refuse ? sin(t * 14) * 3 : 0));
    const hy =
      54 + rise + round(crouch * 6 + reach * (10 + sin(t * 14) * 2) + (clean ? sin(t * 11) * 3 : 0) + tilt);
    tail(t, crouch * 20);
    oval(65, 85, 27, 18, 0);
    oval(65, 84, 25, 16, 2);
    oval(63, 83, 23, 15, 3);
    oval(70, 79 + rise * 0.4, 22, 18 - rise * 0.35, 0);
    oval(69, 79 + rise * 0.4, 21, 17 - rise * 0.35, 3);
    oval(70, 85, 18, 14, 3);
    oval(75, 85, 12, 11, 4);
    for (let i = 0; i < 3; i++) line(50 + i * 4, 72 - i * 2, 51 + i * 5, 78 - i * 2, 2, 2);
    oval(51, 91, 12, 11, 1);
    oval(51, 90, 11, 10, 3);
    oval(48, 90, 6, 7, 3);
    line(60, 91, 58, 98, 2, 2);
    paw(57, 100);
    if (!snooze) {
      for (const x of [81, 69]) {
        const lift = clean && x === 69 ? round(pulse * 19) : 0;
        box(x - 5, 84, 11, 16 - lift * 0.5, 1);
        box(x - 4, 83, 8, 16 - lift * 0.5, 3);
        if (!lift) paw(x + 1, 100);
      }
    } else {
      paw(82, 100);
      paw(70, 100);
    }
    collar(hx + 3, Math.min(96, hy + 20), wear);
    head(hx, hy, t, pose, wear);
    if (clean) {
      const h = 98 - round(pulse * (32 + sin(t * 11) * 4));
      line(67, 92, 70, h, 0, 7);
      line(68, 92, 71, h, 3, 5);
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
    const y = round(15 + sin(t * 2));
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
  }
  function home(s, t, pose, p) {
    const hr = new Date().getHours();
    const dark = hr < 7 || hr >= 20;
    P = dark ? night : day;
    room(t, s.wear, dark);
    const min = Math.min(...s.stats);
    const ask = min <= 36 ? s.stats.indexOf(min) : 0;
    const wait = t % 17 > 14.8;
    if (pose === 'idle') pose = min < 15 ? 'tired' : wait ? 'ask' : 'idle';
    const count = Math.max(0, Math.min(3, Math.round((s.stats.reduce((a, b) => a + b, 0) / 400) * 3)));
    for (let i = 0; i < 3; i++) heart(19 + i * 17, 7, i < count, i === 1 ? 1 : 0);
    shadow(67, 102, 30);
    const eating = pose === 'eat',
      full = s.stats[0] > 79 || (eating && p < 0.85);
    const x = 118 + (pose === 'refuse' ? round(12 * sin(PI * p)) : 0);
    if (eating) bowl(x, full, t, false);
    cat(t, pose, p, PetModel.age(s).step, s.wear[3]);
    if (!eating) bowl(x, full, t, ask === 0 && min < 38 && !s.sleep);
    if (['idle', 'ask', 'tired', 'refuse'].includes(pose)) thought(t, ask);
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
      collar(46, 62, -1);
      head(43, 42, t, r.fx && r.good ? 'happy' : 'idle', -1);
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
    } else {
      box(0, 65, W, 5, 1);
      box(0, 70, W, 6, 3);
      for (let x = -15; x < 175; x += 15) {
        oval(x + (round(t * 20) % 15), 70, 4, 4, 1);
        oval(x + (round(t * 20) % 15), 70, 2, 2, 5);
      }
      const x = r.waiting ? 82 + (1 - r.change / 0.34) * 68 : 82;
      box(x - 18, 27, 37, 37, 0);
      box(x - 16, 29, 33, 33, 4);
      box(x - 16, 34, 33, 24, 7);
      oval(x, 27, 18, 4, 0);
      oval(x, 27, 15, 2, 5);
      oval(x, 27, 6, 1, 1);
      drawChoice(r.item, x, 46);
      box(50, 18, 64, 3, 3);
      box(50, 18, r.waiting ? 0 : (64 * r.change) / r.speed, 3, 0);
      lanes.forEach((a, i) => {
        box(a - 19, 80, 39, 24, 0);
        box(a - 17, 82, 35, 20, r.selected === i ? 3 : 5);
        drawChoice(i, a, 92);
      });
    }
    if (r.fx > 0) {
      if (r.good)
        for (let i = 0; i < 4; i++) sparkle(22 + i * 39, 30 + sin(t * 5 + i) * 9, round(r.fx * 10), 1);
      else {
        path([14, 23, 22, 31], 0, 2);
        path([14, 31, 22, 23], 0, 2);
      }
    }
    box(0, 0, 164, 14, 6);
  }
  return { home, game };
};
