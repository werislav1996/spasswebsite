/* The climbing plane uses 100 local drawing units per metre. */
(() => {
  'use strict';
  const { abs, sin, cos, max, min } = Math;
  const dark = '#183349',
    light = '#f2fdff',
    frost = '#99e9ff',
    honey = '#ffbd4b';
  const rock = new Set(['notch', 'rockface', 'powder', 'floe']);
  function support(a, l) {
    if (l.contour || rock.has(l.kind)) return true;
    if (!l.travel) return false;
    const from = 100 * (l.ox - l.x),
      to = from + l.travel * 100;
    const left = min(from, to) - 133,
      right = max(from, to) + 133,
      y = (l.y - l.oy) * 100;
    if (l.motion === 'ferry') {
      a.box(left, y - 215, right - left, 30, '#38404b', 4, dark);
      for (let x = left + 12; x < right - 53; x += 48)
        a.line('#ce732e', 6, x, y - 189, x + 24, y - 212, x + 48, y - 189);
      for (const v of [-214, -185]) a.line(honey, 4, left, y + v, right, y + v);
      a.box(-31, y - 198, 62, 27, honey, 4, dark);
      for (const i of [-1, 1]) {
        a.dot(19 * i, y - 188, 7, 7, dark);
        a.line(dark, 4, i * 17, y - 176, i * 64, 5);
      }
    } else if (l.kind === 'tram') {
      a.line(dark, 5, left, y - 49, right, y - 49);
      a.line(dark, 4, -56, 0, -87, y - 23, -52, y - 46, -22, y - 23, -56, 0);
      a.line('#e5ae58', 4, -79, y - 47, -29, y - 47);
      for (const n of [97, 106]) a.line(dark, 5, left, y + n, right, y + n);
      for (let i = left + 11; i < right; i += 53) a.box(i, y + 107, 23, 8, '#755254', 1);
    } else {
      a.line('#293f4b', 4, left, y - 43, 0, -24, right, y - 43);
      for (const x of [-54, 54]) {
        a.line('#283b40', 4, x, -24, x, 5);
        a.dot(x, -24, 9, 9, dark);
        a.dot(x, -24, 5, 5, honey);
      }
    }
    return true;
  }
  function tram(a, l) {
    const w = l.width * 100,
      x = -w / 2;
    for (const i of [-1, 1]) {
      for (const j of [0.19, 0.32]) {
        const k = i * j * w;
        a.dot(k, 84, 13, 13, dark);
        a.dot(k, 84, 7, 7, '#7b96af');
      }
    }
    a.box(x, 0, w, 83, '#faf6dc', 14, dark, 3);
    a.box(x + 2, 50, w - 4, 30, '#155896', 7);
    a.box(x + 1, 58, w - 2, 3, '#76bff1');
    a.box(x + 9, 10, w - 18, 36, '#17384a', 6);
    const n = (w - 18) / 6;
    for (let i = 0; i < 6; i++) {
      const xx = x + 12 + n * i;
      a.box(xx, 13, n - 5, 30, a.grad(13, 30, '#5181a0', '#8ebcc1'), 4);
      a.poly('#dbfbff66', xx, 13, xx + 14, 13, xx + 3, 32, xx, 32);
      if (i === 2 || i === 4) {
        a.dot(xx + 13, 35, 8, 8, dark);
        a.poly(dark, xx + 5, 32, xx + 5, 22, xx + 12, 29, xx + 21, 22, xx + 21, 34);
        for (const j of [10, 16]) a.dot(xx + j, 34, 1.4, 1.4, honey);
      }
    }
    a.box(x + 9, 10, 2 * n - 4, 19, dark, 4);
    a.text('4   HB', x + 6 + n, 25, '#ffe697', 16, 'Peak', n * 1.8);
    a.dot(x + 12, 67, 6, 6, '#fff3a7');
    a.dot(-x - 12, 67, 4, 4, '#ef6952');
    a.box(-17, 54, 34, 26, '#fcf7dd', 3);
    a.poly('#146297', -16, 79, 16, 55, 16, 79);
    a.line(light, 4, x + 5, 1, -x - 5, 1);
  }
  function curve(a, l, t) {
    const ice = l.smooth,
      w = l.width * 100,
      half = w / 2;
    const y = (x) => 100 * (l.y - TedMountain.sample(l, l.x + x / 100));
    const top = [],
      bottom = [],
      depth = ice ? 42 : l.solid * 100;
    const steps = Math.ceil(w / 9);
    for (let i = 0; i <= steps; i++) {
      const x = (w * i) / steps - half;
      top.push(x, y(x));
      bottom.push(-x, y(-x) + depth);
    }
    a.poly(ice ? a.grad(0, 300, '#2990c3', '#3576b8') : '#52657c', ...top, ...bottom);
    a.line(dark, 3, ...bottom);
    for (let x = -half; x < half - 15; x += 28) {
      const yy = y(x),
        k = min(half, x + 28);
      a.poly(ice ? '#86e7f5' : '#8595a4', x, yy, k, y(k), x + 3, yy + depth - 3);
      if (ice) {
        const d = 18 + abs(sin(x)) * 48;
        a.poly('#71c7ec', x, yy + depth - 6, x + 16, yy + depth - 3, x + 6, yy + depth + d);
        a.line('#a6efff', 2, x + 3, yy + depth, x + 6, yy + depth + d * 0.63);
      }
    }
    a.line(dark, 12, ...top);
    a.line(ice ? '#9af2ff' : '#dbc9ac', 8, ...top);
    a.line(light, 2.6, ...top);
    if (ice && l.key === 'chute') {
      for (let x = -half + 28; x < half - 25; x += 64) {
        a.line('#ffffffba', 2, x, y(x) + 11, x + 16, y(x + 16) + 11);
        const g = sin(t * 2.1 + x);
        if (g > 0.25) a.star(x, y(x) - 3, 2 + 5 * g, light);
      }
      for (const x of [half - 76, half - 48, half - 20]) {
        const z = y(x) + 18;
        a.line(light, 4, x - 5, z - 5, x + 6, z - 3, x + 2, z + 7);
      }
    }
  }
  function stone(a, l, t, m) {
    const r = l.width * 50;
    if (l.kind === 'powder') {
      a.box(-r, 0, 2 * r, 63, a.grad(0, 63, light, '#72aace'), 28, '#4685a8');
      for (let j = 0; j < 10; j++) {
        const x = (j * 0.2 - 0.9) * r;
        a.dot(x, 11, r * 0.113, 11 + 4 * sin(j), light);
        a.dot(x, 21, 4, 2, '#acddee');
      }
      if (l.load > 0 && m.on === l) {
        const x = (m.x - l.x) * 100;
        a.dot(x, 4, 50, 8 * l.load, '#6da6c9ab');
        for (const s of [-1, 1]) a.dot(x + s * 49, 4, 15, 14 * l.load, light);
      }
      a.line('#d9f5ff', 3, -r + 36, 34, -r + 86, 34);
      a.line('#427ca4', 5, r - 50, 29, r - 38, 21, r - 26, 29);
      return;
    }
    if (l.kind === 'floe') {
      a.box(-r, 0, 2 * r, 19, '#72d6f5', 6, dark);
      a.line(light, 4, -r, 0, r, 0);
      for (let i = 0; i < 3 + 5 * l.stress; i++) {
        const x = r * cos(i * 2.4) * 0.87;
        a.line('#284c76', 1.5 + 2 * l.stress, x, 1, x - 6, 8, x + 2, 11, x - 4, 19);
      }
      return;
    }
    if (l.solid) {
      const h = 100 * l.solid;
      a.box(-r, 0, 2 * r, h, a.grad(0, h, '#637385', '#283d59'), 7, dark, 3);
      for (let i = 0; i < h - 18; i += 47) {
        const d = min(h, i + 47);
        const seam = sin(i * 0.13) * r * 0.62;
        a.poly('#7a93a7', -r + 2, i + 4, seam, i + 6, -r + 8, d);
        a.poly('#253c52', r - 2, i + 4, seam + 7, d - 6, r - 2, d);
        a.line('#30485e', 2, -r + 1, d - 4, seam, d - 11, r * 0.4, d - 6, r - 2, d - 10);
      }
    } else {
      // A warm seam across the rock always marks the real contact extent.
      // The faces below it taper differently on the high and low routes.
      const upper = l.key.startsWith('ridge-');
      const rescue =
        l.key.startsWith('rescue-') ||
        l.key.startsWith('ice-step') ||
        l.key === 'crossing' ||
        l.key === 'arete';
      const peak = sin(l.ox * 3.84) * r * 0.43;
      const h = (upper ? 66 : rescue ? 33 : 55) + 9 * cos(l.oy * 14);
      const face = [
        -r,
        0,
        r,
        0,
        0.88 * r,
        h * 0.43,
        0.61 * r,
        h * 0.67,
        peak,
        h,
        -0.76 * r,
        0.61 * h,
        -r,
        0.32 * h,
      ];
      a.poly(a.grad(0, h, upper ? '#8ba0ae' : '#647d8d', '#253d54'), ...face);
      a.line(dark, 2.5, ...face, -r, 0);
      a.poly('#43536b', -r, 0, -r * 0.38, h * 0.08, peak, h, -r * 0.76, h * 0.61);
      a.poly('#9eacb6', -r * 0.77, 4, -r * 0.38, 5, -r * 0.56, h * 0.45);
      a.poly('#283b4e', r * 0.56, 2, r, 0, 0.88 * r, h * 0.43, 0.61 * r, h * 0.67, peak, h);
      a.poly('#526983', r * 0.47, 6, peak, h, -0.17 * r, h * 0.34);
      if (upper) {
        a.poly(
          '#c8eaf2',
          -r,
          0,
          r,
          0,
          r * 0.88,
          16,
          r * 0.49,
          10,
          r * 0.28,
          21,
          r * 0.21,
          15,
          -r * 0.3,
          12,
          -r * 0.62,
          20,
          -r * 0.88,
          15,
        );
        a.line(light, 4, -r + 2, 5, -r * 0.54, 11, -r * 0.29, 6, 0.3 * r, 9, 0.73 * r, 5, r - 1, 6);
        if (l.key === 'ridge-3' || l.key === 'ridge-6') {
          const x = -r * 0.72;
          a.line(dark, 4, x, -1, x, -38);
          a.poly('#ffb73f', x, -33, x + 35, -33, x + 42, -25, x + 35, -17, x, -17);
          a.line('#452e27', 3, x + 26, -30, x + 32, -25, x + 26, -20);
        }
      } else if (rescue) {
        a.box(-15, 7, 30, 14, '#fff5d5', 2, dark, 1.4);
        a.box(-6, 7, 12, 14, '#d44339');
      } else {
        a.line('#a1b2b6', 1.8, -r * 0.55, 12, peak, 18, r * 0.61, 12);
      }
    }
    a.line('#292e37', 8, -r + 2, 2, r - 2, 2);
    for (let x = -r + 6; x < r - 6; x += 12 + cos(l.oy) * 2) a.line('#c9ab86', 2.8, x, 1, x + 2, 5);
    a.line('#fff0bf', 3.6, -r + 1, 0, r - 1, 0);
    if (l.key === 'lip' || l.key === 'saddle') {
      const x = l.key === 'lip' ? r - 11 : -r + 10;
      a.line(dark, 4, x, 0, x, -79);
      a.poly('#df4936', x, -78, x + 45, -73 + sin(t * 4) * 3, x + 38, -41, x, -43);
      a.line(light, 5, x + 11, -60, x + 30, -60);
      a.line(light, 5, x + 20, -69, x + 20, -51);
    }
  }
  function draw(a, l, t, m) {
    if (l.contour) curve(a, l, t);
    else if (rock.has(l.kind)) stone(a, l, t, m);
    else if (l.kind === 'tram') tram(a, l);
    else return false;
    return true;
  }
  function spray(a, m, X, Y, u, t) {
    const d = Math.sign(m.vx);
    for (let i = 0; i < 13; i++) {
      const k = (i * 0.37 + t * 2.7) % 1;
      const x = m.x - d * k * min(1.65, m.glide * 0.23);
      const y = m.height + k * (1 - k) * (0.87 + abs(sin(i))) - k * m.vy * 0.13;
      a.dot(X(x), Y(y), u * 0.042 * (1 - k), u * 0.023 * (1 - k), '#e9fbffde', i);
    }
    if (m.brake) {
      a.glow(X(m.px), Y(m.py), u * (0.13 + 0.18 * m.brake), '#b5faffed');
      if (m.on?.smooth)
        for (let j = 0; j < 3; j++) {
          const x = m.px - d * (0.2 + 0.14 * j);
          if (abs(x - m.on.x) < m.on.width / 2)
            a.line(light, 1.2, X(x), Y(m.topAt(m.on, x)) + j * 2, X(m.px), Y(m.py - TedClimb.pad) + j * 2);
        }
    }
  }
  // The small profile is drawn from world coordinates, including Ted's
  // actual position. No predicted or scripted flight path.
  function overview(a, m, w, h) {
    const chute = m.map.at('chute'),
      lip = m.map.at('lip'),
      snow = m.map.at('powder');
    const left = chute.x - chute.width / 2;
    const cx = (left + lip.x + lip.width / 2) / 2;
    const s = min(w * 0.041, 12),
      y = h < 440 ? 64 : 114;
    const X = (x) => x - cx,
      Y = (z) => 77.7 - z;
    a.group(w * 0.5, y, s, 0, () => {
      a.box(-8.3, -3.2, 16.6, 6.85, '#122c46d9', 0.86, '#bcdef1b0', 0.09);
      const points = [];
      for (let i = 0; i <= 32; i++) {
        const x = left + (i * chute.width) / 32;
        points.push(X(x), Y(TedMountain.sample(chute, x)));
      }
      a.line(frost, 0.22, ...points);
      const flag = X(lip.x) + lip.width * 0.35,
        top = Y(lip.y);
      a.line(honey, 0.26, X(lip.x) - lip.width * 0.5, top, X(lip.x) + lip.width * 0.5, top);
      a.line('#ed6752', 0.2, flag, top, flag, top - 1.46, flag + 0.72, top - 1.21, flag, top - 0.98);
      a.line(light, 0.2, X(snow.x) - snow.width * 0.5, Y(snow.y), X(snow.x) + snow.width * 0.5, Y(snow.y));
      a.dot(X(m.x), Y(m.height), 0.38, 0.38, dark);
      a.dot(X(m.x), Y(m.height), 0.27, 0.27, honey);
    });
  }
  window.TedTerrain = { draw, support, spray, overview };
})();
