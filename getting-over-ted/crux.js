/* The crossbar and guide use the same coordinates as the paw and latch. */
(() => {
  'use strict';
  const ink = '#172d36',
    brass = '#efa947',
    ivory = '#fff0bf',
    ice = '#87eeff';
  const { sin, cos, PI, min, max } = Math;
  function cabinet(a, x, w, stage, t) {
    if (w < 1) return;
    const hi = ['#daa461', '#80a4ad', '#c4a6ec'][stage];
    const face = ['#8d5236', '#365263', '#55427e'][stage];
    const dark = ['#553633', '#213444', '#302953'][stage];
    a.box(x, -44, w, 47, '#14213058', 4);
    a.box(x, -47, w, 44, dark, 3, ink, 2.4);
    const panels = Math.max(1, Math.round(w / 119));
    const width = w / panels;
    for (let i = 0; i < panels; i++) {
      const left = x + i * width,
        mid = left + width * 0.5;
      a.box(left + 3, -42, width - 6, 34, face, 3, hi, 1.5);
      if (!stage) {
        a.box(left + 9, -37, width - 18, 25, '#77442f', 2, '#b57a45', 1.3);
        a.box(mid - 13, -27, 26, 8, '#56332a', 4);
        a.line(brass, 3.5, mid - 11, -26, mid - 11, -22, mid + 11, -22, mid + 11, -26);
      } else if (stage === 1) {
        for (const j of [-1, 1]) a.line('#93adaf', 4, mid, -12, mid + j * (width * 0.5 - 9), -38);
        for (const j of [9, width - 9]) a.dot(left + j, -15, 2.5, 2.5, ivory);
      } else {
        for (let j = -1; j <= 1; j++) {
          const px = mid + j * 0.27 * width;
          a.star(px, -25 + 4 * sin(j * 2.4 + t), j ? 3.1 : 7.4, j ? ivory : brass);
          if (j) a.line('#d2b5e2', 0.9, px, -24, mid, -24);
        }
      }
    }
    a.box(x, -9, w, 9, hi, 2, ink, 1.7);
    a.box(x, -50, w, 6, hi, 2, ink, 1.4);
  }
  function draw(a, m, X, Y, u, t) {
    for (const g of m.map.gates) {
      const h = m.map.ledges[g.hook],
        gripped = m.held === h;
      if ((g.open >= 1 && !gripped) || Math.abs(g.bottom - m.y) > 8.8) continue;
      const s = u / 100,
        progress = g.open * g.open * (3 - 2 * g.open);
      const x = X(h.x),
        y = Y(g.bottom),
        pin = Y(h.y + 0.105);
      const room = m.map.rooms[h.zone];
      const span = max(8, room.right - h.x + 1, h.x - room.left + 1) * 100;
      const space = progress * (span + 20);
      a.group(x, y, s, 0, () => {
        if (progress < 1) {
          for (const sign of [-1, 1]) {
            const left = sign === -1 ? -span - space : space;
            cabinet(a, left, span, g.index, t);
            a.box(sign * space - 6, -47, 12, 44, brass, 3, ink, 2);
            a.dot(sign * space, -28, 2, 2, ink);
          }
        }
        const handY = (pin - y) / s,
          hooked = m.pivot && gripped;
        const z = gripped ? 1 : 1 - progress;
        a.c.globalAlpha *= z;
        a.line(ink, 7, 0, -20, 0, handY);
        a.line('#c3e8e3', 2.5, 0, -20, 0, handY);
        a.dot(0, -20, 17, 17, ink);
        a.dot(0, -20, 13, 13, brass);
        const turn = hooked ? Math.atan2(m.x - h.x, h.y + 0.105 - m.y) : 0;
        a.line(ink, 4, -8 * cos(turn), -20 - 8 * sin(turn), 8 * cos(turn), -20 + 8 * sin(turn));
        const col = g.open > 0 ? '#8affe1' : ice;
        a.glow(0, handY, 38 + 3 * sin(t * 4), '#48d9ffc9');
        a.dot(0, handY, 19, 19, ink);
        a.dot(0, handY, 16, 16, col);
        a.dot(0, handY, 9, 9, '#18516b');
        if (g.open > 0) return;
        // The pennant marks how far the box must swing past the vertical.
        const d = g.dir,
          mark = m.latchDistance(g) * 100;
        const r = 98;
        for (let j = -6; j <= 6; j++) {
          const angle = j * 0.14;
          a.dot(d * r * sin(angle), handY + r * cos(angle), 1.65, 1.65, '#fff5cac5');
        }
        const yy = handY + Math.sqrt(max(1, r * r - mark * mark));
        a.line(ink, 4, d * mark, yy + 4, d * mark, yy - 19);
        a.poly('#ffba45', d * mark, yy - 19, d * (mark + 16), yy - 12, d * mark, yy - 6);
        a.dot(d * mark, yy, 4.6, 4.6, ivory);
        const shift = 4 * sin(t * 5);
        const arrow = d * (32 + shift);
        a.line(ink, 7, arrow, handY - 6, arrow + 9 * d, handY, arrow, handY + 6);
        a.line(ice, 3.8, arrow, handY - 6, arrow + 9 * d, handY, arrow, handY + 6);
      });
    }
  }
  window.TedCrux = { draw };
})();
