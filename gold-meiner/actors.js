/* GOLD MEINER! · Der selbstgebaute Förderkran und seine unfreiwilligen Passagiere.
   Alle Gelenke und Reaktionen beziehen sich auf Simulationszeit und Fangzustand.
   Die fünf Freisteller bleiben unverändert. Auch file:// braucht kein Pixel-Lesen. */
(() => {
  'use strict';
  const GM = window.GM ||= {};
  const { PI, sin, cos, max, min, abs } = Math;
  const ink = '#281c27', iron = '#334052', gold = '#ffbe27', sun = '#fff3a4';
  const tau = PI * 2;
  const clamp = n => min(1, max(0, n));
  const human = k => k === 'martin' || k === 'lara' || k === 'diana';
  const shapes = new Map();

  // Im Cache bleiben nur feste Konturen. Gelenke werden direkt gezeichnet.
  function path(d) {
    if (!shapes.has(d)) shapes.set(d, new Path2D(d));
    return shapes.get(d);
  }
  function paint(c, p, fill, edge = ink, w = 2.6) {
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(p); }
  }
  function shape(c, d, ...style) { paint(c, path(d), ...style); }
  function oval(c, x, y, w, h, ...style) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, 0, 0, tau);
    paint(c, p, ...style);
  }
  function rect(c, x, y, w, h, r, ...style) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    paint(c, p, ...style);
  }
  function line(c, color, width, x, y, ...points) {
    c.beginPath();
    c.moveTo(x, y);
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  function gradient(c, x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  function metal(c, y, h) {
    return gradient(c, 0, y, 0, y + h, '#e1fbff', '#b3c7d2', '#617385', '#465267', '#8096a7');
  }
  function setUp(c) {
    c.save();
    c.lineCap = c.lineJoin = 'round';
  }
  function bolt(c, x, y, r = 3) {
    oval(c, x, y, r, r, metal(c, y - r, 2 * r), ink, max(1.5, r * .45));
    line(c, iron, 1.3, x - .5 * r, y + .4 * r, x + .5 * r, y - .4 * r);
  }
  function beam(c, x1, y1, x2, y2, h) {
    c.save();
    c.translate(x1, y1);
    c.rotate(Math.atan2(y2 - y1, x2 - x1));
    const w = Math.hypot(x2 - x1, y2 - y1) + 8;
    c.translate(-4, -h / 2);
    rect(c, 0, 0, w, h, 2.5, gradient(c, 0, 0, 0, h, '#ffca70', '#ca7840', '#884020'), ink, 3.3);
    line(c, '#ffde88', 2, 2, 2.4, w - 3, 2.4);
    line(c, '#6b301d', 1.8, 2, h - 3, w - 3, h - 3);
    for (let i = 5; i < w - 23; i += 37) {
      const y = h * (.48 + .12 * sin(i));
      line(c, '#76301891', 1.3, i, y, i + 10, y + 1, min(w - 3, i + 30), y - 1);
    }
    oval(c, .36 * w, .48 * h, 5, 1.8, '#9d4e22', '#e99442', 1);
    bolt(c, 7, h / 2);
    bolt(c, w - 7, h / 2);
    c.restore();
  }
  function gear(c, x, y, r, a, teeth) {
    c.save();
    c.translate(x, y);
    const rim = metal(c, -r, 2 * r);
    c.rotate(a);
    const p = new Path2D();
    for (let i = 0; i < 4 * teeth; i++) {
      const v = (i + (i % 4 === 0 ? -.14 : i % 4 === 3 ? .14 : 0)) * tau / (4 * teeth);
      const d = i % 4 === 0 || i % 4 === 3 ? r * .81 : r;
      p.lineTo(d * cos(v), d * sin(v));
    }
    p.closePath();
    paint(c, p, rim, ink, 2.4);
    oval(c, 0, 0, r * .59, r * .59, iron, ink, 2);
    for (let i = 0; i < 3; i++) {
      c.rotate(PI / 3);
      line(c, '#8ea1ad', r * .2, -.56 * r, 0, .56 * r, 0);
    }
    bolt(c, 0, 0, r * .26);
    c.restore();
  }

  // Die Seiltrommel sitzt über einem festen, drehbaren Seilauslass.
  function frame(c) {
    oval(c, 588, 165, 140, 7, '#361b2377', null);
    beam(c, 469, 156, 483, 109, 14);
    beam(c, 490, 111, 518, 155, 12);
    beam(c, 480, 85, 489, 128, 13);
    rect(c, 478, 83, 16, 42, 8, gradient(c, 478, 0, 494, 0, '#ffb76e', '#b94b26', '#702928'));
    rect(c, 483, 124, 105, 16, 7, gradient(c, 0, 124, 0, 140, '#ffb76e', '#c74727', '#702328'));
    beam(c, 476, 139, 580, 139, 10);
    beam(c, 656, 145, 689, 63, 16);
    beam(c, 701, 147, 680, 88, 16);
    beam(c, 605, 134, 692, 62, 19);
    beam(c, 645, 143, 671, 104, 11);
    beam(c, 457, 159, 713, 159, 17);
    beam(c, 448, 145, 723, 145, 15);
    for (const x of [469, 702]) {
      rect(c, x - 9, 138, 18, 29, 2, metal(c, 138, 29));
      bolt(c, x, 145);
      bolt(c, x, 159);
    }
    // Lastanzeige, Warnstreifen und Hebel.
    rect(c, 658, 117, 35, 22, 4, metal(c, 117, 22));
    oval(c, 675, 128, 11, 9, '#fff0c6', ink, 1.8);
    shape(c, 'M679 122 Q684 124 683 129', null, '#ec4237', 2.4);
    rect(c, 622, 141, 53, 10, 1, '#ffc031', ink, 1.6);
    for (let x = 626; x < 672; x += 11) line(c, ink, 4, x, 149, x + 4, 143);
    rect(c, 578, 137, 44, 21, 5, metal(c, 137, 21));
    for (let x = 589; x <= 611; x += 5) line(c, '#442e2b', 3, x, 140, x, 154);
    for (let x = 590; x <= 610; x += 5) line(c, '#ebae58', 2, x, 140, x, 154);
    shape(c, 'M587 150 H613 L612 168 Q600 185 588 168 Z', metal(c, 150, 28));
    bolt(c, 592, 155, 2.4);
    bolt(c, 608, 155, 2.4);
    // Treibriemen und Mast.
    for (const x of [-9, 9]) {
      line(c, ink, 5, 630 + x, 110 + x, 685 + x, 64 + x);
      line(c, '#be7a3b', 2, 630 + x, 110 + x, 685 + x, 64 + x);
    }
    line(c, ink, 6, 691, 79, 698, 25);
    line(c, '#ffcf73', 2.7, 691, 78, 698, 25);
    oval(c, 698, 24, 4, 4, gold, ink, 2);
  }

  // Statische Teile einmal mit doppelter Auflösung zeichnen.
  let timber;
  function deck(c) {
    if (!timber) {
      timber = document.createElement('canvas');
      timber.width = 640;
      timber.height = 360;
      const b = timber.getContext('2d');
      b.lineJoin = b.lineCap = 'round';
      b.scale(2, 2);
      b.translate(-430, 0);
      frame(b);
    }
    c.drawImage(timber, 430, 0, 320, 180);
  }
  function flag(c, t) {
    c.save();
    c.translate(697, 29);
    c.rotate(.12);
    const wave = 3.2 * sin(5 * t);
    const p = new Path2D();
    p.moveTo(0, 0);
    p.bezierCurveTo(14, -5, 19, 5, 35, wave);
    p.lineTo(35, 25 + wave);
    p.bezierCurveTo(19, 30, 14, 21, 0, 25);
    p.closePath();
    paint(c, p, gradient(c, 0, 0, 35, 0, '#fc5342', '#d51725', '#ff4640'), ink, 2.4);
    rect(c, 13, 5, 5.3, 15, .3, '#fff', null);
    rect(c, 8, 10, 15, 5.3, .3, '#fff', null);
    c.restore();
  }

  function tail(c, t, panic) {
    const wag = sin(3.1 * t) * 9;
    const tip = 73 + wag - 11 * panic;
    const p = new Path2D();
    p.moveTo(523, 121);
    p.bezierCurveTo(489, 111, 468, 140, 449, 105);
    p.bezierCurveTo(437, 85, 458 + wag, tip + 4, 444 + wag, tip);
    for (const [width, color] of [[24, ink], [18, '#515266'], [12, '#787986']]) {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke(p);
    }
    shape(c, 'M448 104 q3 5 9 10 M463 118 q11 6 25 1', null, '#b7bac5', 2);
    line(c, '#393746', 3.2, 442, 106, 455, 98);
    line(c, '#393746', 3, 453, 119, 463, 108);
  }
  function helmet(c, t, bright) {
    const shell = gradient(c, 0, -56, 0, -19, '#fffa98', '#ffdc38', '#ffa610', '#e16c09');
    shape(c, 'M-39 -24 C-38 -65 34 -68 39 -27 L37 -21 L-39 -18 Z', shell, ink, 3.2);
    shape(c, 'M-32 -31 Q-29 -46 -13 -48 M-5 -51 Q-8 -43 -7 -33 M24 -46 Q30 -42 32 -33',
      null, '#fff9a0', 3);
    shape(c, 'M-16 -48 Q-20 -39 -19 -28 M25 -45 Q29 -39 29 -31', null, '#d8800a', 2);
    shape(c, 'M-11 -29 Q-13 -45 -8 -54 Q-1 -57 6 -55 L15 -29 Z', shell, '#78411e', 2);
    shape(c, 'M-39 -29 Q-6 -35 38 -31 L39 -24 L-40 -21 Z', '#653322', ink, 1.9);
    shape(c, 'M-43 -22 Q-6 -31 43 -25 Q50 -24 47 -18 Q24 -21 -9 -18 L-41 -14 Q-48 -15 -43 -22Z', shell, ink, 3);
    shape(c, 'M-39 -20 Q-17 -24 -2 -24 M24 -24 L40 -23', null, '#fff6a2', 2);
    const lx = 6, ly = -34;
    oval(c, lx, ly, 14, 14, metal(c, -49, 28), ink, 3);
    oval(c, lx, ly, 10.3, 10.3, '#a86e22', ink, 1.6);
    const glow = c.createRadialGradient(lx, ly, 1, lx, ly, 23 + bright * 9);
    glow.addColorStop(0, '#fffddf');
    glow.addColorStop(.3, '#fff567df');
    glow.addColorStop(1, '#fff46800');
    oval(c, lx, ly, 34, 34, glow, null);
    oval(c, lx, ly, 8.5 + sin(6 * t) * .3, 8.5, '#fffeec', null);
    if (bright > .35) {
      shape(c, 'M6 -56 L8 -36 L25 -34 L8 -32 L6 -11 L4 -32 L-14 -34 L4 -36 Z', '#ffffea', null);
    }
  }
  function eye(c, dir, look, open, alert, sad) {
    c.save();
    c.translate(dir < 0 ? -17.7 : 13.7, dir < 0 ? -4.3 : -7);
    c.rotate(-dir * (.26 - .5 * sad));
    c.scale(1 + .18 * alert, .98 + .46 * alert);
    // Während des Blinzelns deckt ein Fellausschnitt die ursprüngliche Iris ab.
    // Lichtpunkt und Pupille bleiben auch bei geschlossenen Lidern maskiert.
    if (open < .92) {
      c.save();
      c.globalAlpha *= clamp((.92 - open) * 2.8);
      c.beginPath();
      c.ellipse(0, .1, 9.5, 5.65, 0, 0, tau);
      c.clip();
      c.drawImage(GM.images.ted, dir < 0 ? 108 : 168, 106, 52, 35, -10, -6, 20, 12);
      c.restore();
    }
    if (open < .13) {
      shape(c, 'M-8 0 Q-2 3 8 0', null, '#201922', 1.8);
      c.restore();
      return;
    }
    const high = 6.9 * open;
    const socket = new Path2D();
    socket.moveTo(-8.1, 0);
    socket.bezierCurveTo(-6, -high, 6, -high, 8.1, -.6);
    socket.bezierCurveTo(6, high * 1.2, -6, high * 1.28, -8.1, 0);
    socket.closePath();
    paint(c, socket, '#dca126', '#201922', 2);
    c.clip(socket);
    const iris = 2.55 * look;
    oval(c, iris, .3, 6.2, 6.3, gradient(c, 0, -4, 0, 6, '#564632', '#d99831', '#ffe072'), null);
    oval(c, iris, .6, 2.7 + 1.7 * alert, 5.7, '#161522', null);
    oval(c, iris - 1.5, -1.4, 1.55, 1.55, '#fff', null);
    c.restore();
  }
  function mouth(c, gap, smile, pout) {
    if (gap > .05) {
      c.save();
      c.translate(-1, 18.5);
      c.scale(.7 + .3 * gap, gap);
      shape(c, 'M-11 0 Q-4 3 0 -1 Q4 2 11 -1 C8 14 -7 16 -11 0Z', '#481c2d', ink, 2.3);
      shape(c, 'M-6 7 Q0 4 6 7 Q1 13 -6 7', '#ff8580', null);
      shape(c, 'M-9 1 L-6 5 L-5 1 M5 1 L7 4 L9 0', '#fffceb', null);
      c.restore();
    }
    if (pout) {
      shape(c, 'M-11 22 Q-8 18 -1 20 Q5 17 10 20', null, ink, 2.2);
    } else {
      shape(c, smile ? 'M-15 16 Q-10 24 -1 17 Q8 23 14 15' : 'M-9 19 Q-5 21 -1 17 Q3 20 7 18',
        null, '#271c29', smile ? 2.4 : 1.45);
    }
  }
  function head(c, t, s) {
    const photo = GM.images.ted;
    const breathe = sin(3.3 * t);
    const startle = s.fear * clamp(1 - s.age * 3.1);
    const strain = s.effort;
    const y = 66 + breathe * 1.4 + s.shoulders + s.dip * 45
      + 3.5 * s.sad - 5 * startle - 3.8 * s.happy * abs(sin(9 * t));
    c.save();
    c.translate(555 + 4 * s.look + 4 * s.load + 12 * s.dip, y);
    c.rotate(.055 * s.look + s.load * .07 * strain - .135 * s.sad + .05 * s.happy * sin(t * 8));
    // Die Ohren schwenken hinter dem Helmrand um unabhängige Drehpunkte.
    c.save();
    c.scale(.329, .329);
    c.translate(-164, -180);
    for (const [dir, x, d] of [
      [-1, 75, 'M46 127 Q8 47 37 46 Q77 50 131 94 L83 139 Z'],
      [1, 235, 'M179 91 Q251 -2 272 30 Q286 47 263 125 L222 137 Z'],
    ]) {
      c.save();
      c.translate(x, 111);
      c.rotate(dir * (.18 + .77 * s.fear + .16 * s.sad + .06 * sin(4 * t + dir)));
      c.translate(-x, -111);
      shape(c, d, '#6f7280', ink, 15);
      c.clip(path(d));
      c.drawImage(photo, 0, 0, 346, 361);
      c.restore();
    }
    const cheeks = 'M40 125 Q56 69 168 71 Q255 63 282 123 Q300 167 309 200 L302 196 L315 221 L305 218 Q300 246 280 267 L266 273 L268 265 Q234 302 168 309 Q89 303 61 265 L62 276 Q39 255 34 221 L28 227 L30 200 L24 205 Q24 156 40 125Z';
    shape(c, cheeks, '#676477', ink, 17);
    c.clip(path(cheeks));
    c.drawImage(photo, 0, 0, 346, 361);
    c.restore();
    const blink = clamp(abs(t % 4.25 - 3.7) * 10);
    const yawn = s.idle ? max(0, 1 - abs(11.5 - t % 16) / .82) : 0;
    const open = s.alert || max(.04, blink * (1 - .83 * yawn) * (1 - .42 * s.load) * (1 - .25 * s.sad));
    for (const d of [-1, 1]) eye(c, d, s.look, open, s.alert, s.sad);
    mouth(c, max(s.fear, yawn, s.happy, s.load * (.6 + .25 * strain)), s.smile, s.sad);
    shape(c, 'M-20 17 Q-40 12 -55 17 M-20 21 Q-40 21 -51 29 M17 16 Q33 11 53 14 M17 20 Q37 19 52 25',
      null, '#fffae8ce', 1.2);
    helmet(c, t, s.happy || s.fear);
    if (s.load > .56) {
      for (const [dx, dt] of [[-50, 0], [-57, .46], [47, .12]]) {
        const p = (t * 1.6 + dt) % 1;
        c.save();
        c.translate(dx, -14 + p * 42);
        c.scale(sin(p * PI), sin(p * PI));
        shape(c, 'M0 -6 C14 9 -12 10 0 -6 Z', '#72e2ff', '#173648', 1.9);
        oval(c, -1, 1, 1.25, 1.6, '#fff', null);
        c.restore();
      }
    }
    c.restore();
  }

  function paw(c, x, y, angle, side) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(side, 1);
    const leather = gradient(c, 0, -13, 0, 10, '#ffed9f', '#ffc04d', '#d57223', '#9e451e');
    rect(c, -13, -7.5, 10, 16, 3, '#9a4326', ink, 2.6);
    shape(c, 'M-6 -8 Q-5 -14 0 -12 Q4 -15 7 -11 Q11 -12 12 -7 Q15 -3 12 0 Q14 4 11 7 Q6 12 -2 9 Q-8 7 -7 1 Z',
      leather, ink, 2.6);
    shape(c, 'M0 -9 L1 -5 M6 -9 L6 -6 M-4 5 Q-3 0 2 1 Q6 3 11 0', null, '#803d23', 1.5);
    shape(c, 'M-3 -8 l1 -1 M3 -9 l1 -1 M8 -7 l1 1', null, sun, 1.6);
    c.restore();
  }
  function foreleg(c, x, y, u, v, side = 1) {
    const elbow = (x + u) / 2 - 4 * side, h = max(y, v) + 5;
    const d = [x, y, elbow, h, u, v];
    line(c, ink, 21, ...d);
    line(c, '#646477', 16, ...d);
    line(c, '#9f9eaa', 7, x, y - 3, elbow, h - 3, u, v - 3);
    paw(c, u, v, .55 * Math.atan2((v - h) * .65, (u - elbow) * side) * side, side);
  }
  function worker(c, t, s) {
    const bob = sin(3.3 * t) * 1.6 + s.shoulders;
    c.save();
    c.translate(551, 112 + bob + s.dip * 9);
    shape(c, 'M-43 8 Q-40 -31 -3 -34 Q38 -34 40 10 Q34 24 -3 22 Q-42 23 -43 8Z',
      gradient(c, 0, -28, 0, 23, '#9396a3', '#4c495d'));
    shape(c, 'M-42 -5 L-24 -23 L-5 -17 L-6 20 L-41 18 Z M10 -20 L27 -20 L41 -3 L38 17 L10 19 Z',
      gradient(c, 0, -18, 0, 22, '#ffbd41', '#f2681e', '#ac2c1a'));
    shape(c, 'M-39 8 L-7 10 L-7 15 L-40 13 Z M12 9 L37 8 L37 13 L12 14Z', '#fff294', null);
    line(c, '#fff294', 4, -23, -10, -21, 10);
    line(c, '#fff294', 4, 23, -10, 23, 10);
    shape(c, 'M-23 -17 L30 -25 L10 5 L2 8 Z', gradient(c, 0, -17, 0, 8, '#ff5030', '#bc2631'), ink, 2);
    c.restore();
    // Bremshebel.
    const left = 495 - s.load * 4, up = s.panic * 26 + s.throwing * 27;
    line(c, ink, 7, 508, 139, left, 113);
    line(c, '#cad9da', 3, 508, 139, left, 113);
    bolt(c, 508, 138, 5);
    oval(c, left, 111, 6, 6, '#df3626', ink, 2.5);
    head(c, t, s);
    foreleg(c, 519, 113 + bob, left - .18 * up, 116 - up, -1);
  }
  function winding(c, s) {
    const a = s.turn;
    gear(c, 685, 64, 18, a * 1.5, 10);
    gear(c, 649, 119, 15, -a * 1.4, 10);
    gear(c, 613, 116, 25, a, 14);
    // Die Pfote bleibt am Griff der Handkurbel, bis Ted ihn loslässt.
    oval(c, 613, 116, 16.5, 16.5, null, ink, 6);
    oval(c, 613, 116, 16.5, 16.5, null, '#ec8f2b', 3.4);
    const hx = 613 - 16 * cos(a), hy = 116 - 16 * sin(a);
    line(c, ink, 9, 613, 116, hx, hy);
    line(c, '#ffc540', 4.5, 613, 116, hx, hy);
    bolt(c, 613, 116, 4.3);
    oval(c, hx, hy, 5.5, 5.5, '#b4441f', ink, 2.6);
    const release = max(s.panic, s.throwing);
    foreleg(c, 579, 114 + s.shoulders + s.dip * 11, hx + (601 - hx) * release, hy + (82 - hy) * release);
    const load = -2.49 + (2.05 + .08 * s.effort) * s.load;
    line(c, '#762518', 2, 675, 131, 675 + 8.3 * cos(load), 131 + 8.3 * sin(load));
    oval(c, 675, 131, 2, 2, ink, null);
  }
  // Gemeinsamer Drehpunkt für Last, Zangen und Schäkel. Nur die Darstellung
  // federt nach, Konturen und Fangkoordinaten bleiben in der Simulation.
  function grip(g, reduced) {
    const cl = g.claw;
    const { item, state, angle } = cl;
    const closing = state === 'GRABBING';
    const taut = closing ? GM.tension(cl.open) : item ? 1 - cl.open : 0;
    // Erst anlegen, dann die Backen schliessen und zuletzt das Seil straffen.
    const open = closing ? 1 - clamp((1 - cl.open - .13) / .48) : cl.open;
    const load = item ? taut * clamp((item.pull - 1.6) / 6.4) : 0;
    const guide = clamp((cl.length - 27) / 75);
    // Nach dem Anfahren bleibt der Fang kurz zurück. Bei flachen Schüssen
    // geht mehr vom Geschwindigkeitswechsel in seitliches Pendeln über.
    let lag = 0, swing = 0;
    if (!reduced && item && state === 'RETRACTING' && cl.fuse < 0) {
      // Die XL-Dose halbiert beim Auslaufen das Tempo. Beide Impulse
      // lassen sich auch nach dem Laden aus den Spielzeiten rekonstruieren.
      const sinceXL = g.elapsed - 20;
      const slowed = g.upgrades.energy === false && sinceXL >= -1e-9 && cl.age > sinceXL + 1 / 120 + 1e-9;
      const impulse = (speed, age) => {
        const amplitude = Math.sign(speed) * min(1.5, abs(speed) / 410) * guide * Math.exp(-5.4 * age);
        lag += 7 * amplitude * sin(23 * age);
        swing -= .29 * sin(angle) * amplitude * sin(17 * age);
      };
      impulse(cl.speed * (slowed ? 2 : 1), cl.age);
      if (slowed) impulse(-cl.speed, max(0, sinceXL));
    }
    if (!reduced && state === 'DELIVERING' && ['box', 'bag'].includes(item.kind))
      swing = .18 * sin(cl.age * 64);
    // Auch am schräg getroffenen Rand greifen die Backen in Richtung
    // des Fundes. Bei Personen richtet sich die Kralle über dem Gurt aus.
    const solid = item && !human(item.kind) && cl.grabLength !== undefined;
    const aim = solid ? -Math.atan2(item.x - cl.x, item.y - cl.y) + swing : 0;
    return {
      open, taut, load, swing, reduced,
      shock: closing ? clamp((1 - cl.open) * 3) : state === 'RETRACTING' ? clamp(1 - cl.age * 3) : 0,
      relief: state === 'DELIVERING' ? cl.open : 0,
      x: cl.x + lag * sin(angle), y: cl.y + lag * cos(angle),
      angle: -angle + (aim + angle) * taut * guide
    };
  }
  function crane(c, g, t, fx, grip) {
    const turn = fx.turn ?? 0;
    const cl = g.claw;
    const item = cl.item;
    const kind = item?.kind;
    const age = kind === 'carrot' ? cl.age : g.reactionTime > 0 ? 1.2 - g.reactionTime : fx.age ?? 2;
    const reaction = g.reactionTime > 0 ? g.reaction : age < 1.2 && fx.mood !== 'idle' ? fx.mood : '';
    const mood = kind || reaction || '';
    const fear = +(mood === 'carrot');
    const dip = fear * clamp((age - .15) * 4) * clamp((1.15 - age) * 4);
    const happy = +['premium', 'can', 'golden', 'fish'].includes(mood);
    const { load, reduced } = grip;
    const effort = reduced ? 0 : sin(turn);
    const shoulders = load * (7 + 3 * effort);
    const sad = +(mood === 'rock1' || mood === 'rock2' || mood === 'dry' ||
      (mood === 'martin' && (!kind || cl.age > 2.3)));
    const s = {
      turn, look: sin(cl.angle), load, effort, shoulders, sad, fear, happy, dip, age,
      idle: cl.state === 'PENDULUM' && !reaction,
      alert: max(fear, happy), smile: happy || mood.startsWith('gold') || mood === 'diamond',
      panic: fear * clamp((1.03 - age) * 4),
      throwing: cl.fuse >= 0 ? clamp(1.7 - cl.fuse * 2.5) : 0
    };
    setUp(c);
    // Trotz schwankendem Aufbau bleibt der Seilauslass fest am Drehpunkt.
    c.translate(600, 168);
    c.rotate(load ** 2 * .009 * effort);
    c.translate(-600, -168);
    tail(c, t, s.panic);
    deck(c);
    flag(c, t);
    c.save();
    c.beginPath();
    c.rect(432, 0, 263, 141);
    c.clip();
    worker(c, t, s);
    c.restore();
    winding(c, s);
    c.restore();
  }

  function jaw(c, side, opening, size) {
    c.save();
    c.scale(side, 1);
    c.translate(7, -17);
    c.rotate(-.65 * opening - .28 * size);
    c.scale(1, 1 + .1 * (1 - opening));
    // Die Stahlschalen drehen um ihre eigenen Bolzen.
    shape(c, 'M-3 2 Q-5 -4 1 -4 L11 1 Q17 10 9 17 Q6 20 -2 21 L1 17 Q9 13 6 6 L-3 4Z',
      metal(c, -4, 25), ink, 2.8);
    shape(c, 'M3 -1 L10 3 Q13 9 10 12 M-1 20 L4 18', null, '#f8f8de', 1.7);
    shape(c, 'M1 1 L6 4 L7 8', null, '#42526a', 1.45);
    bolt(c, 0, 0, 3.4);
    c.restore();
  }
  function grabber(c, cl, grip) {
    const item = cl.item;
    const person = human(item?.kind);
    const { open, angle: a, load } = grip;
    const size = item && !person ? clamp((item.rx - 12) / 46) * (1 - open) : 0;
    // Seil und Zündschnur enden exakt in der skalierten Öse.
    const scale = .68 + .32 * clamp(cl.length / 35);
    // Beim Schliessen überbrücken die Zähne den Radius der Greifspitze.
    const bite = item && !person ? 7 * (1 - open) : 0;
    const tipX = grip.x - bite * sin(a), tipY = grip.y + bite * cos(a);
    const x = tipX + 26 * scale * sin(a), y = tipY - 26 * scale * cos(a);
    if (cl.length > 2) {
      line(c, '#281d26', 6 + 1.5 * load, 600, 168, x, y);
      line(c, '#bd7833', 3.7, 600, 168, x, y);
      c.setLineDash([3.8, 4.2]);
      c.lineDashOffset = -cl.length % 8;
      line(c, '#ffdf8e', 2.5, 600, 168, x, y);
      c.setLineDash([]);
    }
    c.save();
    c.translate(tipX, tipY);
    c.rotate(a);
    c.scale(scale, scale);
    oval(c, 0, -26, 5.6, 6.6, metal(c, -32, 12), ink, 2.5);
    oval(c, 0, -27, 2.4, 2.6, ink, null);
    shape(c, 'M-12 -17 L-8 -25 H8 L12 -17 L8 -12 H-8Z',
      gradient(c, 0, -25, 0, -12, '#fff7a3', gold, '#a94d17'));
    line(c, ink, 2.3, 0, -16, 3, -22);
    jaw(c, -1, open, size);
    jaw(c, 1, open, size);
    if (cl.state === 'GRABBING' && !grip.taut) {
      // Der helle Anschlag bleibt auch bei reduzierter Bewegung sichtbar.
      for (const side of [-1, 1]) line(c, sun, 3, 23 * side, -5, 31 * side, -8);
    }
    c.restore();
    oval(c, 600, 168, 9.7, 9.7, metal(c, 157, 21), ink, 2.7);
    bolt(c, 600, 168, 4);
    return [x, y];
  }
  function charge(c, cl, t, u, v) {
    const f = cl.fuse;
    const send = clamp(f * 4);
    const slide = clamp((f - .25) * 1.55);
    c.save();
    c.translate(601 - send + (u - 600) * slide + sin(send * PI) * 29, 82 + send * 86 + (v - 168) * slide);
    c.rotate(send * PI * 2 - cl.angle * slide + .26);
    if (human(cl.item.kind)) {
      // Bei Personen läuft ein Fallschirmpäckli mit Reissleine ans Seil.
      rect(c, -12, -12, 24, 26, 5, gradient(c, -9, -11, 8, 14, '#ff9a49', '#e33727', '#982032'), ink, 2.8);
      rect(c, -13, -13, 26, 5, 2, gold, ink, 1.8);
      oval(c, 0, -15.5, 4, 3, null, ink, 2.4);
      shape(c, 'M-8 2 C-7 -8 7 -8 8 2 Q4 0 0 2 Q-4 0 -8 2Z', '#fff9db', null);
      shape(c, 'M-7 2 L0 9 L7 2 M0 2 V9', null, '#fff9db', 1.6);
      c.restore();
      return;
    }
    rect(c, -5, -12, 10, 25, 2, gradient(c, -5, 0, 5, 0, '#ff9273', '#ff3821', '#8f192b'), ink, 2.6);
    rect(c, -4, -5, 8, 9, .5, '#ffd465', ink, 1.3);
    line(c, '#291c24', 2.5, 0, -12, 1, -16, 6, -20);
    c.translate(6, -20);
    c.rotate(t * 14);
    const r = 1 + .23 * sin(t * 55);
    c.scale(r, r);
    shape(c, 'M0 -8 L2 -2 L8 -1 L3 2 L3 8 L-1 3 L-7 5 L-4 0 L-7 -4 L-2 -3 Z', '#fffec4', '#ff9225', 2);
    c.restore();
  }
  function rope(c, g, t, grip) {
    setUp(c);
    const cl = g.claw;
    const [u, v] = grabber(c, cl, grip);
    if (g.warning) {
      shape(c, 'M600 147 L619 178 H581 Z', '#ffcf3d', ink, 3.7);
      line(c, ink, 4.5, 600, 158, 600, 165);
      oval(c, 600, 172, 2.5, 2.5, ink, null);
    }
    if (cl.fuse >= 0) charge(c, cl, t, u, v);
    c.restore();
  }

  function chute(c, t) {
    c.save();
    c.rotate(.07 * sin(t * 8));
    for (const x of [-64, -24, 24, 64]) {
      const h = Math.sign(x) * 17;
      line(c, ink, 3.8, h, 3, x, -70);
      line(c, '#fff8bd', 1.7, h, 3, x, -70);
    }
    shape(c, 'M-68 -65 C-66 -139 66 -139 68 -65 Q51 -79 34 -66 Q17 -78 0 -65 Q-17 -78 -34 -66 Q-51 -79 -68 -65Z',
      gradient(c, 0, -123, 0, -63, '#ffb749', '#ff442c', '#b81c30'), ink, 3.5);
    shape(c, 'M-34 -66 C-32 -100 -13 -118 0 -120 C-6 -116 -10 -89 0 -65 Q-17 -78 -34 -66Z M34 -66 C34 -97 17 -116 5 -120 Q54 -109 68 -65 Q51 -79 34 -66Z',
      gradient(c, 0, -116, 0, -66, '#fffceb', '#ffe9bd', '#e0ad77'), ink, 2);
    c.restore();
  }
  function sandwich(c) {
    const bread = gradient(c, 0, -13, 0, 9, '#ffde60', '#f09625', '#ce5d21');
    rect(c, -15, 4, 30, 8, 4, bread, ink, 2);
    rect(c, -16, -2, 32, 9, 5, '#743220', ink, 2);
    shape(c, 'M-14 -4 L14 -4 L14 1 L5 5 L-1 1 L-10 2 Z', '#ffe951', '#8a431e', 1);
    shape(c, 'M-15 -6 Q-23 3 -12 0 Q-5 4 0 -1 Q4 3 9 -1 Q20 3 16 -5 Z', '#8bc62e', ink, 1.7);
    shape(c, 'M-16 -5 Q-16 -15 0 -15 Q16 -15 16 -5 Q16 -1 0 -2 Q-17 -2 -16 -5Z', bread, ink, 2.2);
    for (const [x, y] of [[-9, -8], [3, -7], [-3, -11], [9, -9]]) line(c, '#fff9a7', 1.8, x, y, x + 1, y - 1);
  }
  function wrench(c) {
    shape(c, 'M-3 5 L-3 -14 Q-13 -23 -3 -29 L-3 -21 L3 -19 L6 -26 Q14 -15 3 -13 L3 5 Q0 10 -3 5Z',
      gradient(c, -5, 0, 7, 0, '#6e8295', '#eefcff', '#8e9eab'), ink, 2.2);
    line(c, iron, 1.5, 0, -12, 0, -3);
  }
  function boot(c, side, kick, sitting, shop) {
    c.save();
    c.translate(side * 9, 19);
    c.scale(side, 1);
    c.rotate(kick + (sitting ? -.69 : -.08));
    const jeans = shop ? '#385674' : '#335479';
    line(c, ink, 17, 0, 0, 0, 13, 4, 24);
    line(c, jeans, 12.5, 0, 0, 0, 13, 4, 24);
    line(c, '#6280a0', 2.2, -3, 5, -3, 12, 0, 19);
    shape(c, 'M-4 19 L10 17 L13 21 Q21 20 20 29 L-3 29Z',
      gradient(c, 0, 18, 0, 29, '#d18543', '#75331d'), ink, 2.6);
    line(c, ink, 2, -2, 26, 19, 26);
    line(c, '#ffcd56', 1.6, 6, 20, 11, 19);
    line(c, '#ffcd56', 1.6, 8, 22.5, 12, 21.5);
    c.restore();
  }
  function suit(c, kind, shirt) {
    const martin = kind === 'martin';
    c.save();
    if (martin) c.scale(1.15, 1);
    shape(c, 'M-18 4 Q-17 -6 0 -7 Q17 -6 18 4 L21 18 Q18 26 0 25 Q-18 26 -21 18 Z',
      gradient(c, -20, 0, 19, 13, shirt[0], shirt[1], shirt[2]));
    if (martin) {
      // Die Hosenträger mit Messingschnallen führen zur Hebeschlaufe.
      for (const side of [-1, 1]) {
        line(c, ink, 6.5, side * 14, 1, side * 11, 18);
        line(c, '#c3432e', 3.8, side * 14, 1, side * 11, 18);
        rect(c, side * 12 - 3, 12, 6, 4, 1, gold, ink, 1.3);
      }
      shape(c, 'M-4 6 L0 11 L4 6 Z', '#ffe3b4', ink, 1.3);
    } else {
      // Latzhose und Halstuch.
      shape(c, 'M-18 2 L-13 1 L-9 10 L9 10 L13 1 L18 2 L15 13 L18 21 L-18 21 L-15 13Z',
        '#395578', ink, 1.7);
      for (const side of [-1, 1]) oval(c, side * 12, 12, 1.6, 1.6, '#ffdb72', ink, .9);
      shape(c, 'M-14 0 L15 -1 L0 11 Z', kind === 'lara' ? '#ed512f' : gold, ink, 1.7);
      line(c, '#8ab6ce', 1.2, -6, 14, 6, 14);
    }
    rect(c, -20, 18, 40, 6, 2, '#663227', ink, 1.8);
    rect(c, -4, 18, 8, 6, 1.6, gold, ink, 1.6);
    c.restore();
  }
  function fist(c, side, skin) {
    c.save();
    c.scale(side, 1);
    shape(c, 'M-6 -3 Q-6 -7 -2 -7 Q2 -9 5 -5 Q9 -4 7 0 Q9 4 5 5 Q3 8 -1 7 Q-6 7 -7 4 Q-10 0 -6 -3 Z',
      gradient(c, 0, -8, 0, 8, '#ffe2b4', skin, '#b86545'), ink, 2.3);
    shape(c, 'M-6 -3 Q-3 -4 0 -1 Q1 2 -3 2 L-4 1 M3 -1 L7 0 M3 3 L6 4',
      null, '#9d5138', 1.25);
    shape(c, 'M-4 -5 Q-2 -7 0 -5 M2 -5 L4 -4', null, '#ffecd4', 1.45);
    c.restore();
  }
  function arm(c, side, x, y, shirt, prop, t, skin) {
    const elbow = side * 26;
    const mid = min(16, y + 11);
    line(c, ink, 15.5, side * 16, 5, elbow, mid, x, y);
    line(c, skin, 11, elbow, mid, x, y);
    line(c, shirt[1], 11, side * 16, 5, elbow, mid);
    line(c, shirt[0], 3, side * 18, 4, elbow, mid - 3);
    c.save();
    c.translate(elbow, mid);
    c.rotate(Math.atan2(mid - 5, elbow - side * 16));
    rect(c, -3, -6.5, 5, 13, 2,
      gradient(c, 0, -6.5, 0, 6.5, shirt[0], shirt[1], shirt[2]), ink, 1.4);
    c.restore();
    c.save();
    c.translate(x, y);
    if (prop === 'gesture') {
      c.rotate(.21 + .13 * sin(t * 10));
      c.drawImage(GM.images.handR, -13, -27, 24, 32.6);
    } else {
      if (prop === 'wrench') {
        c.rotate(.34 + .19 * sin(t * 4));
        wrench(c);
      }
      fist(c, side, skin);
      if (prop === 'burger') {
        c.translate(-1, -7);
        c.rotate(.11 + .08 * sin(t * 3));
        sandwich(c);
        oval(c, -7, 8, 4.3, 3, skin, ink, 1.5);
      }
    }
    c.restore();
  }
  function portrait(c, kind, t, pose, lift, tilt) {
    const img = GM.images[kind];
    const shop = pose === 'happy' || pose === 'sad' || pose === 'shop';
    const martin = kind === 'martin';
    const lara = kind === 'lara';
    const h = martin ? 55 : lara ? 61 : 53;
    const w = h * img.naturalWidth / img.naturalHeight;
    c.save();
    c.translate(0, -20 + lift + 1.2 * sin(t * 3.3) + (pose === 'happy' ? 2.2 * sin(t * 13) : 0));
    c.rotate(tilt + (shop ? .035 : .06) * sin(t * 2.7) + (pose === 'sad' ? -.19 : 0));
    if (kind === 'diana') {
      oval(c, -12, -22, 11, 8, '#473437', ink, 2.4);
      oval(c, 0, -4, 21, 24, '#4b3835', ink, 2.8);
    }
    // Eine dunkle Kontur fasst die Freisteller mit ihren grauen Kanten ein.
    if (martin) {
      oval(c, 0, 0, 26.8, 27.4, '#603c2b', ink, 3.3);
      c.beginPath();
      c.moveTo(-24.2, -4);
      c.bezierCurveTo(-24.5, -34, 27, -37, 26, -2);
      c.bezierCurveTo(24, 34, -22, 36, -24.2, -4);
      c.clip();
    }
    if (lara) {
      shape(c, 'M-22 10 Q-24 5 -19 -9 Q-16 -28 -1 -27 Q13 -28 19 -11 Q25 7 21 10 Q18 18 13 22 Q1 30 -13 22 Z', '#432821', ink, 3.1);
    }
    c.drawImage(img, -w / 2, -h / 2, w, h);
    if (lara) {
      // Die Schutzbrille sitzt am Haaransatz über den Brauen.
      c.translate(-2, -20);
      c.rotate(-.12);
      shape(c, 'M-15 4 Q-7 -3 15 1', null, ink, 6.3);
      shape(c, 'M-15 4 Q-7 -3 15 1', null, '#8e4525', 3);
      for (const x of [-6, 6]) {
        oval(c, x, 0, 6, 5.2, gold, ink, 1.8);
        oval(c, x, 0, 4.1, 3.35, gradient(c, 0, -3, 0, 4, '#c1fcff', '#528793', '#315070'), ink, 1);
        line(c, '#fffde1', 1.2, x - 2, .2, x, -1.8);
      }
    }
    c.restore();
  }
  function harness(c, radius) {
    for (const side of [-1, 1]) {
      const pts = [0, -47.5, side * (radius - 6), -39, side * radius, -19, side * 17, 5];
      line(c, ink, 6.5, ...pts);
      line(c, '#f4ad36', 3.5, ...pts);
      line(c, sun, 1.3, 0, -47.5, side * (radius - 6), -39);
      bolt(c, side * (radius - 6), -39, 2.6);
    }
    oval(c, 0, -45, 5.5, 6.5, metal(c, -51, 10), ink, 2.1);
  }
  function person(c, kind, x, y, rx, ry, t, pose = 'idle', action) {
    const martin = kind === 'martin';
    const lara = kind === 'lara';
    const shop = pose === 'shop' || pose === 'happy' || pose === 'sad';
    const held = pose === 'held';
    const escape = pose === 'escape';
    const active = held || escape;
    const sitting = martin && !active;
    // Beim Anschlag schnappt Martin den Burger an sich. Erst an der Winde
    // oder unter dem offenen Schirm lässt er die Schultern wieder sinken.
    const shock = martin && held ? action.shock : 0;
    const relief = martin && active ? action.relief : 0;
    const shirt = martin ? ['#95d6fc', '#3675ad', '#233658']
      : lara ? ['#84f1c3', '#27b09e', '#16596a'] : ['#ff8d76', '#e23450', '#7e2342'];
    const skin = martin ? '#d6925c' : '#f7b48d';
    const wave = sin(t * 7.2);
    setUp(c);
    c.translate(x, y);
    c.scale(ry / 50, ry / 50);
    if (escape) chute(c, t);
    if (held) {
      c.save();
      c.globalAlpha *= action.taut;
      harness(c, martin ? 33 : 28);
      c.restore();
    }
    if (!shop && !active) {
      oval(c, 0, 42, .95 * rx * 50 / ry, 6.2, '#2e152260', null);
      if (sitting) {
        shape(c, 'M-40 27 L29 27 L47 42 L-44 43Z', '#dd3532', ink, 2.5);
        shape(c, 'M-39 32 L34 32 M-40 38 L41 38 M-30 29 L-34 41 M29 29 L37 41 M-7 29 L-6 41',
          null, '#fff2c3', 3);
      }
    }
    const kick = .44 * wave * (1 - relief);
    for (const d of [-1, 1]) boot(c, d, active ? kick * d - .24 - .58 * shock : 0, sitting, shop);
    suit(c, kind, shirt);
    portrait(c, kind, t, pose, active ? 7 - 5 * shock + 2 * relief : 0, -.16 * shock + .12 * relief);
    const cheer = pose === 'happy';
    const reach = 4 + wave * 11 * (1 - relief) - 23 * shock + 16 * relief;
    arm(c, -1, active ? -37 : -29, active ? reach : cheer ? -8 + wave * 6 : 17, shirt, '', t, skin);
    if (martin) {
      const burger = active ? wave * 5 * (1 - relief) - 9 * shock - 13 * relief : sin(t * 2) * 2;
      arm(c, 1, 31 + 2 * wave - 9 * shock - 12 * relief, 15 + burger, shirt, 'burger', t, skin);
    } else if (lara) {
      arm(c, 1, 29, (cheer ? 0 : 12) + (active || cheer ? wave * 5 : 1.4 * sin(t * 2.1)),
        shirt, 'wrench', t, skin);
    } else {
      arm(c, 1, 30, held ? -7 + wave * 4 : 15, shirt, held ? 'gesture' : '', t, skin);
    }
    c.restore();
  }

  Object.assign(GM, { grip, crane, rope, person });
})();
