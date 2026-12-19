/* The same local-space drawings serve the lab, HUD and combat scene. */
(function (root) {
  'use strict';
  const { guns, fleet } = HeliData,
    { pivot, grip, offHand, heliPose, airframes, pilot, frameWidth } = HeliSim;
  const black = '#10171a',
    steel = '#81919a',
    light = '#e6eee0',
    gold = '#ffb634',
    tau = Math.PI * 2;
  function rect(c, x, y, w, h, fill, stroke, line = 2) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = line;
      c.strokeRect(x, y, w, h);
    }
  }
  function oval(c, x, y, w, h, fill, stroke, line = 2) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    paint(c, fill, stroke, line);
  }
  function paint(c, fill, stroke, line) {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.lineWidth = line;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  function path(c, points, fill, stroke, line = 2) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    if (fill) c.closePath();
    paint(c, fill, stroke, line);
  }
  function label(c, s, x, y, size, color = light, align = 'center', font = 'Barlow') {
    c.font = size + 'px ' + font + ', sans-serif';
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillStyle = color;
    c.fillText(s, x, y);
  }
  function image(c, img, x, y, w, h) {
    if (img?.naturalWidth) c.drawImage(img, x, y, w, h);
  }
  function gradient(c, y, h, colors) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function bolt(c, x, y, r = 1.5) {
    oval(c, x, y, r, r, '#d6d4b1', black, 0.7);
    path(c, [x - r * 0.7, y + r * 0.7, x + r * 0.7, y - r * 0.7], null, black, 0.65);
  }
  function hazard(c, x, y, w, h) {
    rect(c, x, y, w, h, '#171d1c');
    for (let j = 0; j < w - h * 1.5; j += h * 1.65)
      path(c, [x + j, y + h, x + j + h * 0.72, y, x + j + h * 1.54, y, x + j + h * 0.82, y + h], gold);
  }
  function can(c, x, y, r) {
    rect(c, x - r, y - r, r * 2, r * 2, '#c33223', black);
    rect(c, x - r, y - r, r * 2, r * 0.4, light);
    rect(c, x - r, y + r * 0.67, r * 2, r * 0.33, steel);
    oval(c, x, y, r * 0.52, r * 0.37, gold);
  }
  function fish(c, x, y, r, color) {
    path(c, [x - r * 0.5, y, x - r * 1.35, y - r * 0.68, x - r * 1.35, y + r * 0.68], color, black, 1.5);
    oval(c, x, y, r, r * 0.59, color, black, 1.8);
    path(c, [x - 3, y - 1, x + 1, y + 3, x + 4, y + 1], null, '#fff9cc', 1.5);
    oval(c, x + r * 0.52, y - 2, r * 0.14, r * 0.14, black);
  }
  function burger(c, r) {
    oval(c, 0, r * 0.39, r, r * 0.38, '#e8892d', black, 1.5);
    oval(c, 0, 0, r * 1.07, r * 0.37, '#613324', black, 1.5);
    path(
      c,
      [-r, -1, -r * 0.47, r * 0.2, 0, -2, r * 0.39, r * 0.14, r, -2, r * 0.7, -6, -r, -6],
      '#94ce39',
      black,
      1,
    );
    oval(c, 0, -r * 0.43, r, r * 0.46, '#f5a634', black, 1.5);
    for (const j of [-1, 0, 1]) oval(c, j * r * 0.47, -r * 0.59 + j * 1.4, r * 0.12, 1, '#fff8b5');
  }
  function paw(c, x, y) {
    oval(c, x, y, 7, 6, '#a3a19c', black);
    path(c, [x - 2, y + 1, x - 2, y + 4, x + 1, y + 4, x + 1, y + 1], null, '#60625c', 1);
  }
  function drum(c, g, p, action) {
    const load = p?.reload ? 1 - p.reload / p.reloadTime : 0,
      open = Math.min(1, load * 5, (1 - load) * 5),
      mag = p?.bag?.[g.id].mag ?? g.mag,
      inserted = Math.max(0, Math.min(1, (load - 0.2) / 0.6)) * (p?.reloadRounds || 0);
    c.save();
    c.translate(19 + open * 6, 10 + open * 8);
    c.rotate(((action - Math.floor(inserted)) * tau) / g.mag);
    oval(c, 0, 0, 9, 9, '#333c3d', black, 2.6);
    for (let j = 0; j < g.mag; j++) {
      const a = (j * tau) / g.mag,
        x = Math.cos(a) * 5,
        y = Math.sin(a) * 5;
      oval(c, x, y, 2.1, 2.1, j < mag + Math.floor(inserted) ? g.color : black, steel, 0.6);
    }
    c.restore();
    if (inserted % 1) {
      const y = 14 + 19 * (1 - (inserted % 1));
      rect(c, 22, y, 6, 11, gold, black, 1.3);
      rect(c, 22, y, 6, 4, g.color);
    }
  }
  function weapon(c, id, t = 0, state = null, hand = 1) {
    const g = guns[id],
      l = g.length,
      col = g.color;
    const metal = gradient(c, -9, 19, ['#aec0bf', '#52636a', '#273339', '#11191e']);
    const tube = [9, 10, 11, 14, 18, 19, 20, 22, 23].includes(id),
      tech = id >= 13 && id !== 19 && id !== 20 && id !== 22;
    const thick = tube ? 10 : id === 7 ? 8 : id === 12 ? 5 : 3;
    c.save();
    c.lineJoin = 'round';
    const action = state && (id !== 1 || state.hand === hand) ? state.kick / g.kick : 0;
    if (id === 1 && hand === 1) {
      c.save();
      c.translate(offHand.x, offHand.y);
      weapon(c, id, t, state, -1);
      c.restore();
    }
    if (id === 1) c.translate(-action * 3, 0);
    if (id > 1)
      path(
        c,
        [-13, -5, 7, -4, 10, 3, -12, 10, -16, 9, -16, -6],
        id === 4 || id === 8 ? '#92502e' : metal,
        black,
      );
    path(c, [2, 2, 12, 2, 9, 17, 1, 17, -1, 13], metal, black);
    rect(c, 0, 10, 9, 2, '#151e21');
    for (let i = 0; i < 3; i++) path(c, [2, 9 + 3 * i, 8, 8 + 3 * i], null, '#7f8a84', 0.88);
    path(c, [9, 5, 10, 12, 15, 12, 18, 6], null, black, 1.7);
    path(c, [11, 5, 12, 9, 14, 10], null, steel, 0.9);
    if (id === 2 || id === 3 || id === 14 || id === 16 || id === 17)
      path(c, [16, 3, 26, 3, 29, 16, 25, 21, 19, 20], tech ? col : '#536565', black);
    if (id === 5 || id === 6 || id === 7) oval(c, 19, 10, 9, 9, '#333c3d', black, 2.6);
    if (id === 6 || id === 7)
      for (let j = 0; j < 5; j++) rect(c, 14 + j * 3, 8 + j * 2, 3, 8, '#eeb55b', black, 0.8);
    rect(c, 22, -thick, l - 23, thick * 2, metal, black, 2);
    rect(c, 25, -thick + 1, l - 26, 1.3, '#afbfbd');
    if (id === 7) {
      for (let k = 0; k < 6; k++) {
        const a = (state?.spinAngle || 0) + (k * tau) / 6;
        if (Math.cos(a) < 0) continue;
        const y = Math.sin(a) * 6;
        rect(c, 27, y - 1.6, l - 28, 3.2, steel, black, 1);
        rect(c, l - 13, y - 1, 5, 2, k === 0 ? gold : light);
      }
    }
    if (id === 11 || id === 5)
      for (let k = -1; k <= 1; k++) {
        const y = Math.sin(t * (id === 5 ? 11 : 19) + k * 2.094) * 5;
        rect(c, 27, y - 1.6, l - 28, 3.2, steel, black, 1);
      }
    const end = id < 2 ? 31 : tube ? l - 8 : l * 0.65;
    c.save();
    if (id < 2) c.translate(-action * 8, 0);
    path(c, [-3, -6, 4, -10, end - 4, -9, end, -5, end, 5, 11, 7, 2, 5, -3, 3], metal, black, 2.2);
    rect(c, 1, -7, end - 5, 2, '#afbfbb');
    rect(c, 1, -3, end - 5, 5, id === 4 ? '#945334' : '#303e40');
    rect(c, 3, -3, 8, 2, col);
    for (let j = 16; j < end - 3; j += 4) rect(c, j, -5, 2, 5, tech ? col : '#131e20');
    if (id < 2) {
      rect(c, 1, -12, 5, 3, steel, black, 1);
      rect(c, 26, -11, 3, 2, '#ee5542', black, 0.75);
    }
    c.restore();
    if (id === 2) {
      path(c, [15, -8, 19, -14, 27, -14, 31, -8], null, black, 2.5);
      rect(c, 9, 2, 21, 2, steel);
    }
    if (id === 3) {
      path(c, [26, 8, 36, 10, 39, 7, 33, 6], steel, black, 1.4);
      rect(c, 47, -7, 4, 10, '#644633', black);
    }
    if (id === 4) {
      c.save();
      c.translate(-action * 11, 0);
      rect(c, 31, 3, 22, 6, '#9b562b', black);
      for (let k = 0; k < 5; k++) rect(c, 32 + k * 4, 4, 1, 4, black);
      c.restore();
    }
    if (id === 8 || id === 3 || id === 16) {
      const sw = id === 8 ? 29 : 17;
      rect(c, 9, -14, sw, 6, metal, black);
      rect(c, 6, -15, 6, 8, steel, black);
      rect(c, sw + 6, -16, 6, 10, '#415057', black);
      rect(c, sw + 11, -15, 2, 7, col);
      if (id === 8) path(c, [36, 5, 47, 18, 42, 5, 36, 18], null, black, 2);
    }
    if (id === 6) {
      rect(c, 4, -14, 19, 5, steel, black);
      for (let j = 0; j < 5; j++) rect(c, 36 + j * 4, -2, 2, 4, '#d3b168');
    }
    if (id === 7) {
      path(c, [-12, -8, -6, -17, 16, -17, 23, -10], null, black, 4);
      rect(c, -6, -18, 20, 3, steel);
    }
    if (id === 9) drum(c, g, state, action);
    if (id === 10) {
      rect(c, -10, -10, 11, 20, metal, black);
      hazard(c, 16, -8, 24, 6);
    }
    if (id === 11) for (let j = 0; j < 3; j++) rect(c, 12 + j * 12, -12, 10, 12, '#b64238', black);
    if (id === 12) {
      oval(c, 15, -12, 12, 6, '#b73d23', black);
      path(c, [4, -10, -10, -10, -14, 0, -12, 14, 13, 13, 20, 4], null, '#342925', 3);
      path(c, [l - 13, -5, l - 2, -10, l - 2, 10, l - 13, 5], '#943923', black);
    }
    if (tech) {
      oval(c, 16, 0, 8, 8, black, steel);
      oval(c, 16, 0, 5, 5, col);
      oval(c, 15, -1, 2, 2, '#fff');
      if (id === 13 || id === 16) rect(c, 26, -1, l - 29, 2, col);
      if (id === 14 || id === 17 || id === 18)
        for (let k = 0; k < (id === 18 ? 5 : 3); k++) rect(c, 27 + 5 * k, -10, 3, 20, col, black, 1);
      if (id === 15)
        for (const sign of [-1, 1])
          path(
            c,
            [26, 0, 38, sign * 10, l - 2, sign * 10, l, sign * 5, l - 7, sign * 6, 37, sign * 6],
            metal,
            black,
          );
      if (id === 18) oval(c, 42, 0, 11, 11, black, col, 2);
    }
    if (id === 15) {
      path(c, [41, -6, 46, 1, 50, -3, 54, 6, 56, -4], null, col, 1.5);
    }
    if (id === 17) {
      path(c, [30, -5, 34, -17, 37, -11, 42, -19, 46, -6], '#80e7ff', black, 1.1);
    }
    if (id === 19) {
      can(c, 19, -10, 10);
      hazard(c, 31, -4, 21, 7);
    }
    if (id === 20) fish(c, 24, -10 + Math.sin(5 * t) * 2, 12, col);
    if (id === 21) {
      for (let j = -1; j <= 1; j++) {
        c.save();
        c.translate(31, -6);
        c.rotate(j * 0.8 + Math.sin(t * 6) * 0.18);
        oval(c, 0, -9, 4, 10, col, black, 1.5);
        c.restore();
      }
      oval(c, l - 5, 0, 6, 9, black, col, 2);
    }
    if (id === 22) {
      c.save();
      c.translate(22, -10 - action * 6);
      burger(c, 14);
      c.restore();
      for (let j = 0; j < 4; j++)
        rect(c, 40 + j * 6, -10, 3, 20, j === Math.floor(t * 13) % 4 ? light : col, black, 1);
    }
    if (id === 23) {
      path(c, [27, -7, l - 4, -18, l - 4, 18, 27, 7], metal, black);
      for (let i = 0; i < 3; i++) oval(c, 35 + i * 9, 0, 3, 9 + i * 3, null, col, 2);
      oval(c, l - 3, 0, 5, 18, black, steel, 2);
    }
    if (state?.modified) {
      rect(c, 2, -1, 14, 5, '#183c42', black, 1);
      for (let j = 0; j < 3; j++) rect(c, 4 + j * 4, 0, 2, 3, '#8bffec');
    }
    if (action && id >= 2 && id < 4) rect(c, 5 + action * 6, -7, 11, 4, '#101719', steel, 1);
    if (state && action) {
      // Each mechanism follows the remaining recoil or the character's firing state.
      switch (g.type) {
        case 'smg':
          rect(c, 11 + action * 13, -10, 6, 4, col, black, 1);
          break;
        case 'rifle':
          rect(c, 17, -12, 5 + (state.burst || 0) * 4, 2, col);
          break;
        case 'auto':
          c.save();
          c.translate(19, 10);
          c.rotate((action * tau) / 6);
          for (let n = 0; n < 6; n++) {
            c.rotate(tau / 6);
            rect(c, 3, -1, 4, 2, col);
          }
          c.restore();
          break;
        case 'belt':
          for (let n = 0; n < 5; n++) rect(c, 14 + n * 3, 9 + n * 2 - action * 5, 3, 7, gold, black, 0.8);
          break;
        case 'snipe':
          rect(c, 16 - action * 9, -7, 13, 4, light, black, 1);
          break;
        case 'rocket':
          path(c, [-12, -6, -13 - action * 35, 0, -12, 6], '#ffc358');
          break;
        case 'seeker':
          rect(c, 12 + (state.bag[id].mag % 3) * 12, -12, 10, 7, '#fff9bf', black, 1);
          break;
        case 'flame':
          oval(c, l + 4, 0, 5 + action * 11, 5, '#ffab37');
          break;
        case 'laser':
          rect(c, 17, -2, l - 16, 4, '#ffb9cb');
          break;
        case 'plasma':
          oval(c, l - 3, 0, 5 + action * 8, 8, col + 'b0', light, 1);
          break;
        case 'arc':
          path(c, [40, -7, 51, action * 7, 46, 3, 54, 7], null, '#e2fbff', 2);
          break;
        case 'rail':
          for (let i = 0; i < 3; i++) oval(c, l - 7 - i * 12, 0, 3, 5 + action * 6, null, col, 1.5);
          break;
        case 'ice':
          path(c, [l - 4, -5, l + action * 15, 0, l - 4, 5], light, col, 2);
          break;
        case 'vortex':
          oval(c, 42, 0, 4 + action * 7, 4 + action * 7, null, '#fff', 1.6);
          break;
        case 'can':
          can(c, 18, -8 + action * 6, 8);
          break;
        case 'vacuum':
          oval(c, l - 3, 0, 4 + action * 7, 18 + action * 6, null, col, 2);
          break;
      }
    }
    if (id === 7) rect(c, l - 20, -9, 6, 18, metal, black);
    if (id === 9 || id === 10 || id === 19) rect(c, l - 15, -11, 7, 22, '#626b4a', black);
    if (id !== 15) rect(c, l - 6, -thick - 1, 5, thick * 2 + 2, metal, black, 1.6);
    for (const x of [0, end - 3]) bolt(c, x, 3, 1.35);
    if (id === 1 && state?.bag) paw(c, 4, 9);
    c.restore();
  }
  function icon(c, id, modified = false) {
    const { width: w, height: h } = c.canvas;
    c.clearRect(0, 0, w, h);
    c.save();
    const scale = Math.min(w / (guns[id].length + 52), h / 58);
    c.translate(w / 2 - ((guns[id].length - 16) * scale) / 2, h * 0.51);
    c.scale(scale, scale);
    weapon(c, id, 0, { modified, kick: 0 });
    c.restore();
  }
  function ted(c, p, images, t) {
    const base = grip(p),
      a = pivot(p),
      bend = p.crouch || p.roll,
      run = p.ground ? Math.sin(p.run) * Math.min(1, Math.abs(p.vx) / 100) : 0.72;
    const gust = Math.abs(p.wind) / 188,
      jump = Math.max(-1, Math.min(1, p.vy / 700));
    c.save();
    c.translate(a.x, a.y);
    if (p.immune && Math.sin(t * 45) < 0) c.globalAlpha = 0.57;
    c.save();
    c.scale(p.face, 1);
    if (p.flip || p.roll) c.rotate((p.roll ? -p.roll / 0.36 : p.flip / 0.42) * tau);
    if (p.shock) c.rotate(-0.24);
    const dy = bend ? -15 : 0;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-8, 11);
    c.bezierCurveTo(
      -49,
      32 + dy - 10 * jump,
      -36,
      -5 - 22 * jump,
      -51 - gust * 7,
      Math.sin(t * (p.idle > 1 ? 3 : 6)) * 8 - 29 * jump - 14 * gust,
    );
    c.strokeStyle = black;
    c.lineWidth = 11;
    c.stroke();
    c.strokeStyle = '#737778';
    c.lineWidth = 7;
    c.stroke();
    for (const s of [-1, 1]) {
      const x = s * (9 + run * 10),
        y = 35 + dy - Math.max(0, -s * run) * 8;
      path(c, [s * 6, 12, x + 3, y - 11, x, y], null, black, 14);
      path(c, [s * 6, 12, x + 3, y - 11, x, y], null, s < 0 ? '#444f34' : '#6d7849', 10);
      oval(c, x + 3, y, 10, 6, '#454240', black);
      rect(c, x - 5, y + 2, 17, 3, black);
    }
    if (p.gun === 8) c.translate(-Math.cos(p.angle) * p.face * p.kick, -Math.sin(p.angle) * p.kick);
    if (p.spin) c.translate(0, p.spin * Math.sin(p.spinAngle * 3));
    path(c, [-15, -12, 10, -12, 18, 8, 12, 22, -14, 22, -19, 6], '#657043', black, 3);
    rect(c, -16, 10, 31, 7, '#4b3825', black);
    rect(c, -5, 9, 10, 8, '#c8a355', black);
    for (let n = 0; n < 4; n++) rect(c, -15 + n * 4, -6 + n * 3, 4, 8, gold, black, 1);
    c.save();
    c.translate(
      -5 - p.kick * 0.65,
      (bend ? -14 : -28) + Math.sin(t * 4) * 1.5 - (p.cheer ? 5 : 0) - Math.abs(run) * 3,
    );
    c.rotate(Math.sin(p.angle) * 0.14);
    const flap = Math.sin(t * 12) * (4 + gust * 6);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(s * 14, -14);
      c.rotate(
        s *
          (0.25 +
            0.14 * Math.sin(6 * t + s) +
            gust * 0.4 +
            (p.shock ? 0.84 : 0) +
            (p.idle > 1 && Math.sin(t * 8) > 0.83 ? 0.39 : 0)),
      );
      path(c, [-9, 6, -5, -15, 3, -12, 9, 6], '#74797e', black, 2);
      path(c, [-5, 1, -3, -10, 5, 1], '#c48c8a');
      c.restore();
    }
    path(c, [-13, -7, -40, -12 + flap, -52, -3 + flap, -31, -5, -42, 6, -13, -1], '#b52016', black, 2);
    image(c, images.ted, -25, -25, 51, 51);
    path(c, [-22, -12, 19, -13, 22, -7, -21, -5], '#ed3327', black, 1.45);
    path(
      c,
      [-19, -4, -1, -3, 0, 0, 3, -3, 20, -5, 16, 5, 6, 7, 1, 2, -6, 7, -15, 6],
      '#172629d9',
      black,
      1.8,
    );
    path(c, [-15, -2, -9, -1, 6, -1, 12, -2], null, '#ffb753', 1.4);
    if (p.shock || gust > 0.57) {
      for (const s of [-1, 1]) {
        oval(c, s * 9, 0, 6, 6, light, black, 1.4);
        oval(c, s * 9 + 2, 0, 2, 4, black);
      }
      oval(c, 1, 15, 5, 6, '#4a171b', black, 1.4);
    } else if (p.gloat) {
      path(c, [-12, 10, 0, 13, 13, 8, 8, 16, 0, 19, -8, 16], '#fff7dd', black, 1.3);
      path(c, [0, 13, 0, 17], null, black, 1);
    } else if (p.idle > 2 && Math.sin(t * 3) > 0.87) {
      oval(c, 2, 15, 4, 5, '#552c32', black, 1);
    }
    c.restore();
    c.restore();
    c.save();
    c.translate(base.x - a.x, base.y - a.y);
    c.rotate(p.angle);
    c.scale(1, p.face);
    const load = p.reload && !p.flash ? Math.sin((Math.PI * p.reload) / p.reloadTime) : 0;
    c.rotate(load * 0.52 - (p.gun === 8 ? p.kick * 0.025 : 0));
    if (p.gun > 1) c.translate(-p.kick * 1.45, 0);
    weapon(c, p.gun, t, p);
    if (p.gun !== 1) {
      paw(c, 4, 9 + load * 7);
      const x = Math.min(34, guns[p.gun].length * 0.55);
      if (p.gun === 9) paw(c, x - load * 9, 10 + load * 19);
      else paw(c, x, p.gun === 8 ? 7 : 8 + Math.abs(run) * 2);
    }
    c.restore();
    // The flash is the ignition point, not a child of the moving slide or stock.
    if (p.flash && p.flashOrigin) {
      const m = p.flashOrigin, gun = guns[p.gun], fade = p.flash / p.flashTime;
      c.translate(m.x - a.x, m.y - a.y);
      c.rotate(Math.atan2(m.dy, m.dx));
      c.scale(0.55 + fade * 0.45, 0.66 + gun.kick * 0.18);
      c.globalAlpha *= Math.sqrt(fade);
      path(c, [0, 0, 9, -10, 7, -4, 33, 0, 9, 4, 12, 10], gun.color);
      path(c, [0, 0, 8, -4, 22, 0, 7, 4], '#fff');
    }
    c.restore();
  }
  function rotor(c, x, y, width, rotation) {
    c.save();
    c.translate(x, y);
    rect(c, -3, -1, 6, 15, steel, black);
    oval(c, 0, 0, width, 5, '#dbe2d22b', '#17212373', 1);
    const span = (0.2 + 0.8 * Math.abs(Math.cos(rotation))) * width;
    path(c, [-span, -3, -7, -2, span, 1, span, 3, -span, 0], black);
    for (const i of [-1, 1]) rect(c, i * span - 3, -1, 6, 2, gold);
    oval(c, 0, -1, 6, 3, steel, black, 1.5);
    c.restore();
  }
  // Tail assemblies and payloads change the silhouette of each airframe.
  function equipment(c, e, t) {
    const id = e.def.id,
      col = e.def.color;
    const plinth = gradient(c, -12, 25, ['#9aadaf', '#43515a', '#19262c']);
    const jet = (x, y) => {
      path(c, [x, y - 6, x - 15 - Math.sin(t * 32) * 9, y, x, y + 6], '#ff8035');
      path(c, [x, y - 4, x - 10, y, x, y + 4], '#fff599');
      rect(c, x, y - 8, 24, 16, plinth, black);
      rect(c, x + 1, y - 6, 4, 12, black);
      for (let j = 0; j < 3; j++) rect(c, x + 8 + j * 4, y - 3, 2, 8, '#171d1e');
    };
    switch (id) {
      case 0:
        path(c, [38, 10, 43, 22, 52, 24], null, black, 2);
        oval(c, 51, 23, 7, 6, plinth, black);
        oval(c, 54, 24, 3.7, 3.7, '#ffea88');
        break;
      case 1:
        jet(-59, -10);
        path(c, [-23, 5, -55, 22, -8, 15, 0, 4], col, black);
        break;
      case 2:
        path(c, [-51, -17, -42, -24, -38, 12, -47, 20, -58, 6], plinth, black);
        rect(c, -44, 11, 48, 13, '#465554', black);
        hazard(c, -42, 14, 39, 6);
        break;
      case 3:
        rect(c, -54, 13, 65, 24, '#745a35', black);
        for (let j = 0; j < 6; j++) rect(c, -50 + j * 10, 16, 3, 18, '#b08b53');
        hazard(c, -51, 18, 58, 7);
        break;
      case 4:
        for (let j = 0; j < 3; j++) {
          const x = -36 + j * 20;
          oval(c, x, 23, 7, 13, '#263735', black);
          rect(c, x - 6, 23, 12, 4, gold);
        }
        break;
      case 5:
      case 13: {
        const wing = id === 13 ? 77 : 54;
        path(c, [0, 0, -wing, 26, -20, 20, 9, 10], col, black);
        path(c, [-4, 3, -wing + 11, 23, -18, 14], light);
        for (let j = 0; j < (id === 13 ? 3 : 2); j++) {
          const x = -57 + j * 19,
            y = 24 - j * 4;
          path(c, [x, y - 3, x + 21, y - 3, x + 28, y, x + 21, y + 4, x, y + 4], steel, black, 1.8);
          path(c, [x + 20, y - 3, x + 28, y, x + 20, y + 4], '#ff522d');
        }
        if (id === 13) jet(-60, -12);
        break;
      }
      case 6:
        rect(c, -55, 13, 67, 20, plinth, black);
        rect(c, -51, 16, 59, 14, black);
        for (let j = 0; j < 3; j++) oval(c, -40 + j * 18, 26, 6, 4, '#60edfc', '#446370');
        break;
      case 7:
        rect(c, -49, 17, 46, 7, '#e45344', black);
        path(c, [-64, -22, -64, -8, -59, -8], null, black, 2);
        break;
      case 8:
        jet(-56, -11);
        path(c, [-2, 4, -46, 13, -17, 18, 16, 14], plinth, black);
        path(c, [-42, 13, 2, 6, -21, 13], '#f071ed');
        break;
      case 9:
        for (let j = 0; j < 2; j++) {
          const x = -39 + 24 * j;
          rect(c, x, 11, 9, 22, plinth, black);
          for (let k = 0; k < 4; k++) rect(c, x - 2, 14 + 5 * k, 13, 2, '#8ceaff');
        }
        path(c, [-34, 35, -28, 30 + Math.sin(t * 46) * 5, -21, 37, -11, 32], null, '#d5fbff', 2.5);
        break;
      case 10:
        for (const x of [-44, -15]) path(c, [x, 18, x, 38], null, black, 2);
        for (const x of [-42, -26, -10]) can(c, x, 35, 8);
        break;
      case 11:
        path(c, [-68, -14, -68, -40], null, black, 4);
        oval(c, -68, -39, 19, 5, '#abb9b3', black);
        rect(c, -69 + Math.sin(t * 4) * 16, -41, 4, 4, '#ff534a');
        break;
      case 12:
        path(c, [-61, -9, -41, 0, -45, 24, -63, 21], '#cb3223', black);
        for (let j = 0; j < 5; j++) rect(c, -62 + 4 * j, -18 + (j % 3) * 3, 4, 21, gold, black, 0.8);
        path(c, [-65, -4, -43, -2, -45, 21, -61, 18], '#cd3023', black);
        path(c, [-60, 4, -54, 10, -49, 4], null, '#ffd956', 2);
        hazard(c, -28, 15, 44, 5);
        break;
      case 14:
        jet(-63, -8);
        rect(c, -44, -15, 36, 12, black);
        for (let j = 0; j < 4; j++) rect(c, -42 + 9 * j, -13, 6, 8, '#e8d89b');
        path(c, [-60, 3, -34, 12, 28, 12, 4, 21, -51, 18], col, black);
        rect(c, -41, 14, 47, 3, gold);
        break;
      case 15:
        for (const s of [-1, 1]) {
          const x = s * 51;
          path(c, [x - 11, -22, x + 11, -22, x + 15, 9, x + 8, 21, x - 8, 21, x - 15, 9], plinth, black);
          hazard(c, x - 11, 2, 22, 5);
          for (let j = 0; j < 3; j++) rect(c, x - 9, -15 + j * 5, 18, 2, black);
          oval(c, x, 13, 5, 4, '#ff733f', black);
        }
        rect(c, -17, -35, 34, 10, plinth, black);
        for (let j = 0; j < 6; j++) rect(c, -14 + j * 5, -32, 3, 4, '#f33e22');
        break;
    }
  }
  function heli(c, e, images, t, menu = false) {
    const f = e.def,
      id = f.id,
      col = f.color,
      size = f.size,
      dir = e.dir,
      { heavy, nose, top, hull, glass: windowPath } = airframes[id],
      pose = heliPose(e);
    c.save();
    c.translate(pose.x, pose.y);
    c.scale(pose.sx, pose.sy);
    c.rotate(pose.angle);
    c.lineJoin = 'round';
    if (menu || id === 0 || id === 8 || id === 11) {
      const s = Math.sin(t * 1.35 + e.id) * 120;
      path(c, [32, 12, s - 53, 363, s + 93, 363, 37, 12], gradient(c, 12, 351, ['#fff3ab91', '#ffffd400']));
    }
    if (id === 18) {
      for (const s of [-1, 1]) {
        path(c, [s * 14, 0, s * 34, -29, s * 56, -14, s * 45, 12], col, black, 3);
        oval(c, s * 42, -4, 10, 14, black, '#eec0ff', 2);
        oval(c, s * 42, -4, 5, 7 + 2 * Math.sin(t * 22), '#d38aff');
        rotor(c, s * 43, -30, 39, e.rotation);
      }
      oval(c, 0, 1, 31, 23, col, black, 4);
      path(c, [-22, -10, 23, -10, 11, 7, -11, 7], black, light, 2);
      oval(c, Math.sin(t * 5) * 8, -3, 6, 5, '#ff69c7');
      if (e.flash) oval(c, 0, 1, 33, 23, '#fffb');
      c.restore();
      return;
    }
    if (id === 16 || id === 17) {
      for (const x of [-48, 48]) rotor(c, x, -18, 35, e.rotation);
      path(c, [-55, -7, 47, -7, 25, 16, -27, 16], col, black, 4);
      oval(c, 0, 9, 16, 16, black);
      oval(c, 0, 10, 9, 9, id === 17 ? '#79ffd5' : '#ff4931');
      if (id === 17) {
        rect(c, -19, -14, 38, 35, light, black, 3);
        rect(c, -14, -1, 28, 9, '#1b9764');
        rect(c, -5, -10, 10, 27, '#1b9764');
        for (const s of [-1, 1]) path(c, [s * 28, 10, s * 33, 29, s * 18, 29], null, steel, 4);
      }
      if (e.flash) oval(c, 0, 2, 49, 19, '#fff9');
      c.restore();
      return;
    }
    if (![14, 15].includes(id)) {
      path(
        c,
        [-26, -11, -94, -19, -109, -40, -120, -40, -113, -10, -116, 3, -98, -10, -30, 8],
        col,
        black,
        3,
      );
      path(c, [-105, -12, -38, -5, -27, 4, -52, 1], black);
      c.save();
      c.translate(-108, -19);
      c.rotate(e.rotation * 1.4);
      oval(c, 0, 0, 16, 16, '#10181721', '#11191f8c', 1.5);
      for (let i = 0; i < 3; i++) {
        c.rotate(tau / 3);
        rect(c, -2, -16, 4, 17, black);
        rect(c, -2, -16, 4, 4, '#ffb52f');
      }
      oval(c, 0, 0, 4, 4, steel, black);
      c.restore();
    }
    for (const x of [-25, 22]) {
      path(c, [x, 16, x - 4, 33], null, black, 4);
      if (heavy) oval(c, x - 3, 30, 7, 7, black, steel, 1.5);
    }
    if (!heavy) path(c, [-43, 33, 33, 33, 44, 28], null, black, 4);
    path(c, hull, col, black, 3.3);
    path(c, [-50, 2, -30, 11, 20, 14, nose - 1, 7, nose - 10, 19, 23, 24, -32, 22, -48, 14], '#10181f70');
    path(c, [-46, top + 9, -36, top + 2, -6, top + 2, 0, -21, -37, top + 8], '#fff9d376');
    path(c, [-39, top + 5, -43, 8, -11, 15, -3, top + 5], null, black, 1.4);
    rect(c, -33, top - 5, 26, 8, '#42494a', black);
    for (let j = 0; j < 4; j++) rect(c, -31 + j * 6, top - 4, 3, 5, black);
    const glass = gradient(c, -25, 35, ['#8ed1d2', '#3c7784', '#16222c']);
    path(c, windowPath, glass, black, frameWidth);
    if (!menu) image(c, images[f.pilot], pilot.x - pilot.w / 2, pilot.y - pilot.h / 2, pilot.w, pilot.h);
    path(c, [31, -14, 35, 4], null, black, 2);
    path(c, [6, -18, 22, -16, 45, -5, 22, -12, 7, -13], '#c9fffe80');
    rect(c, -40, -16, 28, 10, glass, black);
    rect(c, -29, -16, 3, 10, black);
    if (id === 7) {
      rect(c, -33, -3, 20, 7, '#f4352e');
      rect(c, -26, -10, 7, 21, '#f4352e');
    } else if (id === 12) {
      for (let j = 0; j < 4; j++)
        oval(
          c,
          -15,
          -7 - j * 5,
          24,
          j === 3 ? 10 : 6,
          ['#e99730', '#4a251b', '#99bc3a', '#ffba43'][j],
          black,
          1.5,
        );
      for (let j = 0; j < 6; j++) oval(c, -29 + j * 5, -22 + Math.sin(j) * 3, 1.4, 1, light);
    } else if (id === 10 || id === 15) {
      can(c, -24, -2, id === 15 ? 18 : 11);
    } else if (id === 9) {
      path(c, [-25, -3, -13, -3, -24, 5, -15, 5, -34, 19, -28, 8, -35, 8], '#72f7ff', black, 1);
    } else {
      c.save();
      c.translate(-25, 4);
      c.scale(dir, 1);
      label(c, String(id + 1).padStart(2, '0'), 0, 0, 12, light);
      c.restore();
    }
    if (id === 13) path(c, [-46, 5, -19, 14, 17, 9, -11, 21], '#fff8ec');
    if (id === 14) {
      rect(c, -45, 9, 83, 4, gold);
      c.save();
      c.scale(dir, 1);
      label(c, 'AIR', -12 * dir, 1, 10, '#10191b');
      c.restore();
    }
    if ([2, 4, 5, 6, 8, 11, 15].includes(id)) {
      const count = [2, 3, 2, 3, 1, 4, 4][[2, 4, 5, 6, 8, 11, 15].indexOf(id)];
      for (let j = 0; j < count; j++) {
        const x = -37 + j * 16;
        rect(c, x, 12, 14, 11, '#424c50', black);
        oval(c, x + 10, 17, 4, 5, black);
        oval(c, x + 10, 17, 2, 2, id === 6 ? '#54daee' : '#ff6631');
      }
    }
    equipment(c, e, t);
    if (e.hp < e.max * 0.42) {
      path(c, [-37, 8, -31, -3, -26, 5, -17, 0, -17, 10, -23, 15], black);
      path(c, [-31, 8, -39, -8 + Math.sin(t * 18) * 6, -25, 4, -23, -4, -18, 9], '#fb782e');
      path(c, [-28, 8, -31, 1, -23, 6], '#ffdc66');
    }
    for (const [x, y] of e.marks) oval(c, x, y, 2.8, 2.7, '#15191b', steel, 0.7);
    for (const x of [-45, -8, 26]) bolt(c, x, 12);
    c.save();
    c.translate(34, 18);
    c.rotate(
      e.target ? Math.atan2(e.target.y - e.y - size * 18, (e.target.x - e.x) * dir - size * 34) : 1.03,
    );
    rect(c, 1, -3, 23, 6, steel, black);
    oval(c, 0, 0, 7, 7, '#344147', black);
    oval(c, 0, 0, 3, 3, e.warn > 0 ? '#ff4937' : gold);
    c.restore();
    const mast = top - 14;
    if ([3, 6, 14, 15].includes(id)) {
      for (const x of [-49, 41]) rotor(c, x, mast, 51, e.rotation + x);
    } else rotor(c, -3, mast, 89, e.rotation);
    oval(c, -42, top, 3.2, 3.2, Math.sin(t * 8 + id) > 0 ? '#ff5534' : '#572720');
    if (e.flash > 0) oval(c, 0, 0, 54, 26, '#fffbd6ab');
    if (e.ice > 0 || e.shield > 0) oval(c, 0, 0, 70, 43, '#70deff3a', '#9eedff', 2);
    c.restore();
    if (e.core && e.hp > 0) {
      const x = e.x + e.core.dx,
        y = e.y + e.core.dy;
      path(c, [e.x, e.y + 21, x, y], null, black, 10);
      oval(c, x, y, 17 + 2 * Math.sin(t * 10), 17 + 2 * Math.sin(t * 10), '#123a48', '#8fffe2', 3);
      path(c, [x - 10, y, x, y - 10, x + 10, y, x, y + 10], '#a6fffe', black, 1.5);
    }
    for (const part of e.parts)
      if (part.hp > 0) {
        const x = e.x + part.dx,
          y = e.y + part.dy;
        oval(c, x, y, 24, 22, '#283536', gold, 3);
        if (part.label === 'S' || part.label === 'Schild') {
          path(
            c,
            [x - 13, y - 10, x, y - 15, x + 13, y - 10, x + 10, y + 5, x, y + 16, x - 10, y + 5],
            '#437d8b',
            '#9dfcff',
            2,
          );
        } else if (
          part.label === 'Turbine' ||
          part.label === 'Hangar' ||
          part.label === 'Fritteuse' ||
          part.label === 'Bombenschacht'
        ) {
          c.save();
          c.translate(x, y);
          if (part.label === 'Bombenschacht') burger(c, 16);
          else if (part.label === 'Turbine') {
            c.rotate(t * 11);
            for (let n = 0; n < 6; n++) {
              c.rotate(tau / 6);
              path(c, [0, 0, 6, -15, -3, -13], steel, black, 1);
            }
          } else {
            for (let j = -1; j <= 1; j++)
              rect(c, -13, j * 9 - 3, 26, 6, part.label === 'Hangar' ? '#6dfbfc' : gold, black);
          }
          c.restore();
        } else {
          c.save();
          c.translate(x, y);
          c.rotate(e.target ? Math.atan2(e.target.y - y, e.target.x - x) : Math.PI / 2);
          for (const dy of [-9, 3]) rect(c, 12, dy, 30, 6, steel, black);
          oval(c, 0, 0, 14, 14, '#161c1e', steel);
          oval(c, 0, 0, 7, 7, e.warn > 0 ? '#ff6348' : gold);
          c.restore();
        }
        rect(c, x - 22, y + 24, 44, 6, black);
        rect(c, x - 21, y + 25, (42 * part.hp) / part.max, 4, gold);
      }
  }
  root.HeliArt = {
    rect,
    oval,
    path,
    gradient,
    label,
    bolt,
    hazard,
    can,
    fish,
    burger,
    icon,
    weapon,
    ted,
    heli,
    image,
    black,
    steel,
    light,
    gold,
    tau,
  };
})(globalThis);
