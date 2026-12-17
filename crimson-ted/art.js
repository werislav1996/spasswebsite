'use strict';
(() => {
  const { tau, arenas, colors } = CT;
  const { sin, cos } = Math;
  function surface(w, h = w) {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    return el.getContext('2d');
  }
  function rect(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function oval(c, x, y, r, h, color, edge, width = 2) {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, tau);
    if (color) {
      c.fillStyle = color;
      c.fill();
    }
    if (edge) {
      c.lineWidth = width;
      c.strokeStyle = edge;
      c.stroke();
    }
  }
  function line(c, x, y, X, Y, s, w = 2) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.strokeStyle = s;
    c.lineWidth = w;
    c.stroke();
  }
  function label(c, s, x, y, size, color = '#fff', align = 'left', width = 1600, font = 'Barlow') {
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.font = '800 ' + size + 'px ' + font + ',sans-serif';
    c.fillStyle = color;
    c.fillText(s, x, y, width);
  }
  function load(src) {
    const im = new Image();
    im.src = src;
    return im;
  }
  const imgs = { ted: load('ted.webp'), floor: load('boeden.webp'), sheet: load('brut.webp') };
  for (const n of ['Ted', 'Martin', 'Lara', 'Diana'])
    imgs[n] = load('../assets/cast/' + n.toLowerCase() + '.webp');
  imgs.inventory = load('inventar.webp');
  imgs.arsenal = load('waffen.webp');
  const guns = CT.weapons.map(() => surface(128, 56).canvas);
  const tiles = [];
  imgs.arsenal.onload = () => {
    const lines = [52, 210, 381, 546, 709, 877, 1024, 1192];
    const cuts = [
      [0, 185, 366, 536, 726, 911, 1102, 1298],
      [0, 204, 429, 642, 843, 1074, 1298],
      [0, 223, 426, 642, 850, 1069, 1298],
      [0, 216, 422, 640, 867, 1076, 1298],
      [0, 204, 424, 634, 846, 1069, 1298],
      [0, 211, 424, 633, 845, 1076, 1298],
      [0, 207, 469, 662, 832, 1104, 1298],
    ];
    for (const w of CT.weapons) {
      const row = Math.floor(w.id / 6),
        j = w.id % 6,
        xx = cuts[row],
        y = lines[row],
        h = lines[row + 1] - y;
      const ctx = guns[w.id].getContext('2d');
      function part(i, x, dy, width, height) {
        ctx.drawImage(imgs.arsenal, xx[i] + 1, y, xx[i + 1] - xx[i] - 2, h, x, dy, width, height);
      }
      if (w.id === 1) {
        part(2, 12, 0, 73, 43);
        part(1, 40, 13, 73, 43);
      } else if (w.id === 0 || w.id === 2) part(w.id ? 3 : 0, 22, 0, 84, 56);
      else part(j + (row === 0 ? 1 : 0), 0, 0, 128, 56);
    }
  };
  imgs.sheet.onload = () => {
    for (let id = 0; id < 36; id++) {
      const c = surface(id >= 27 ? 174 : 78);
      c.imageSmoothingQuality = 'high';
      c.drawImage(
        imgs.sheet,
        (id % 6) * 209,
        Math.floor(id / 6) * 209,
        209,
        209,
        0,
        0,
        c.canvas.width,
        c.canvas.width,
      );
      tiles.push(c.canvas);
    }
  };
  function sprite(c, id, x, y, size, rot = 0, squash = 1) {
    if (!imgs.sheet.naturalWidth) return;
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    const s = size / 2;
    if (tiles[id]) c.drawImage(tiles[id], -s, -s * squash, size, size * squash);
    c.restore();
  }
  function shadow(c, x, y, r) {
    oval(c, x + 4, y + 7, r * 1.05, r * 0.83, '#06080ab0');
  }
  function paintTed(c, g, t, win = false) {
    const p = g.p,
      w = g.gun,
      run = sin(p.stride) * p.walk,
      clean = p.idle > 4 && p.idle % 8 > 4 && g.enemies.every((e) => CT.dist(e, p) > 300);
    shadow(c, p.x, p.y, 23);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.a - Math.PI / 2 + (p.dash ? p.dash * 40 : 0) + (win ? 0.3 * sin(t * 10) : 0));
    if (win) {
      if (g.arena % 3 === 0) c.rotate(t * 7);
      else if (g.arena % 3 === 1) c.translate(sin(t * 13) * 10, 0);
      else c.rotate(0.6 * sin(t * 13));
      c.translate(0, -Math.abs(sin(t * 7)) * 9);
    }
    if (p.hurt > 0) c.translate(4 * sin(t * 120), 0);
    const tail = sin(t * (win || p.happy ? 16 : 6)) * 14;
    c.lineCap = 'round';
    for (const [width, col] of [
      [11, '#191922'],
      [7, '#787881'],
      [2, '#beb9b1'],
    ]) {
      c.beginPath();
      c.moveTo(0, -8);
      c.bezierCurveTo(-5, -35, 30 + tail, -28, tail, -47);
      c.lineWidth = width;
      c.strokeStyle = col;
      c.stroke();
    }
    for (const s of [-1, 1]) {
      oval(c, 12 * s, -14 + run * 6 * s, 6, 9, '#797982', '#141923');
      oval(c, 15 * s, 16 - run * 5 * s, 5, 7, '#b2ada6', '#151719');
    }
    if (imgs.ted.naturalWidth) {
      const h = g.health < 0.28 ? 45 : w.kick > 8 && p.recoil ? 46 : 53;
      c.drawImage(imgs.ted, -26, -h * 0.5, 52, h);
    }
    if (g.box > 0) {
      rect(c, -26, -26, 52, 50, '#bd8b53');
      rect(c, -4, -26, 8, 50, '#f0c280');
      label(c, '9', 0, -1, 30, '#654121', 'center');
    }
    if (win) {
      for (const s of [-1, 1]) oval(c, s * 21, 12 + sin(t * 16) * 7, 6, 8, '#bdbdb5', '#171419');
    } else if (clean) {
      oval(c, 9, 10 + sin(t * 14) * 4, 7, 8, '#b4b2aa', '#413e40');
    } else {
      c.save();
      c.translate(13, 7 - p.recoil * w.kick * 6);
      c.rotate(Math.PI / 2 + (p.reload ? 0.94 * sin((Math.PI * p.reload) / p.load) : 0));
      const len = w.id < 3 ? 39 : 47 + w.kick * 0.9;
      c.drawImage(guns[w.id], -9, -11, len, 22);
      if (w.kind === 'dual') c.drawImage(guns[w.id], -9, 15, len, 22);
      oval(c, 5, 4, 6, 5, '#adaaa5', '#252329');
      c.restore();
    }
    c.restore();
    if (p.inv > 0 || g.buffs[2] || p.shield > 0)
      oval(c, p.x, p.y, 32, 32, '#7ae2ff14', p.inv > 0 ? '#fff6b3' : '#55e7fa', 2);
  }
  function texture(g) {
    const a = g.arena,
      c = surface(896),
      s = 443;
    for (let x = 0; x < 2; x++)
      for (let y = 0; y < 2; y++) {
        c.save();
        c.translate(896 * x, 896 * y);
        c.scale(x ? -1 : 1, y ? -1 : 1);
        rect(c, 0, 0, 449, 449, '#243238');
        if (imgs.floor.naturalWidth)
          c.drawImage(imgs.floor, (a % 4) * 443.5 + 2, (a > 3 ? 443.5 : 0) + 2, s - 4, s - 4, 0, 0, 448, 448);
        c.restore();
      }
    const r = CT.random(441 + a);
    rect(c, 0, 0, 896, 896, '#090d184a');
    for (let j = 0; j < 135; j++) {
      const x = r() * 896,
        y = r() * 896;
      oval(c, x, y, r() * 4 + 1, r() * 2 + 1, r() > 0.6 ? '#fcdf9e24' : '#080d1544');
    }
    if (a === 1) {
      for (let i = 0; i < 896; i += 128) rect(c, i, 444, 82, 7, '#edcc7166');
      for (let i = 0; i < 7; i++) rect(c, 340, 160 + 22 * i, 100, 13, '#d3cfac55');
    }
    if (a === 2 || a === 5 || a === 6) {
      rect(c, 0, 150, 896, 22, '#11191eb0');
      for (let i = 0; i < 896; i += 14) rect(c, i, 150, 4, 22, '#88959677');
    }
    if (a === 3 || a === 4) {
      rect(c, 12, 0, 18, 896, '#090e1966');
      rect(c, 34, 0, 3, 896, arenas[a].color + '66');
    }
    return c.canvas;
  }
  const props = Array.from({ length: 16 }, () => surface(136).canvas);
  imgs.inventory.onload = () => {
    for (let i = 0; i < 16; i++) {
      const c = props[i].getContext('2d'),
        a = i % 8;
      shadow(c, 66, 66, 50);
      if (i >= 8) {
        oval(c, 68, 68, 52, 52, '#22252c', '#161819', 3);
        oval(c, 68, 68, 46, 46, '#55585e', '#99948c', 3);
        for (let j = 0; j < 8; j++)
          oval(c, 68 + 41 * cos((j * tau) / 8), 68 + 41 * sin((j * tau) / 8), 3, 3, '#15171a');
      }
      const r = i >= 8 ? 39 : 59;
      c.drawImage(imgs.inventory, (a % 4) * 224, a >= 4 ? 224 : 0, 224, 224, 68 - r, 68 - r, r * 2, r * 2);
      if (i >= 8) {
        c.save();
        c.translate(68, 68);
        c.rotate(-0.57);
        for (const x of [-21, 17]) {
          rect(c, x, -42, 7, 84, '#181a1b');
          rect(c, x, -42, 4, 84, '#757978');
        }
        c.restore();
      }
    }
  };
  const glyphs = ['+', '9', '◇', '◷', '❄', '2×', '»', '∞', '⬡', '◎', '∪', '✦', '♣', '★'];
  const accents = [
    '#66ff92',
    '#ffbb70',
    '#ffdf59',
    '#a6dbff',
    '#6cf4ff',
    '#aeff53',
    '#ff5c49',
    '#fff091',
    '#42d7ff',
    '#ffa547',
    '#f17df0',
    '#6effcf',
    '#9aff6b',
    '#ff524e',
  ];
  function power(c, id, x, y, r) {
    oval(c, x, y, r, r, '#131c26', accents[id], 2.5);
    label(c, glyphs[id], x, y + 0.7, r * 1.3, accents[id], 'center', r * 1.6, 'Arial');
  }
  function glow(color) {
    const c = surface(128),
      gr = c.createRadialGradient(64, 64, 1, 64, 64, 63);
    gr.addColorStop(0, color + 'cb');
    gr.addColorStop(0.32, color + '62');
    gr.addColorStop(1, color + '00');
    rect(c, 0, 0, 128, 128, gr);
    return c.canvas;
  }
  const glows = new Map();
  function light(c, x, y, r, color) {
    if (!glows.has(color)) glows.set(color, glow(color));
    c.drawImage(glows.get(color), x - r, y - r, r * 2, r * 2);
  }
  Object.assign(CT, {
    surface,
    rect,
    oval,
    label,
    line,
    sprite,
    paintTed,
    shadow,
    texture,
    props,
    guns,
    imgs,
    power,
    light,
    accents,
  });
})();
