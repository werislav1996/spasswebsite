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
  // In den Originalkoordinaten ausschneiden. Das Archiv behält die ungeteilten Bilder.
  function separate(image, overlap, ...outlines) {
    const body = surface(image.width);
    body.drawImage(image, 0, 0);
    // Die Gelenke bleiben unter dem Rumpf, der Panzer gleitet auf einer dunklen Schale.
    body.globalCompositeOperation = overlap ? 'destination-out' : 'source-atop';
    body.fillStyle = '#291913';
    body.translate(0, overlap);
    const parts = outlines.map((outline) => {
      const path = new Path2D(outline),
        layer = surface(image.width);
      layer.clip(path);
      layer.drawImage(image, 0, 0);
      body.fill(path);
      return layer.canvas;
    });
    return { body: body.canvas, parts };
  }
  let ted;
  imgs.ted.onload = () => {
    ted = separate(imgs.ted, 22,
      'M25 251 Q63 219 84 251 L101 320 H0Z',
      'M224 267 Q238 251 247 261 L282 271 L295 320 H209Z',
    );
  };
  const poses = {}, outfits = {};
  // Die Werkbank setzt Schaft, Läufe und Ladungsbehälter einmal beim Laden zusammen.
  // Das Spielfeld zeichnet danach nur noch fertige Kacheln.
  function workshop(w) {
    const c = guns[w.id].getContext('2d'),
      ink = '#121319',
      steel = '#878d91',
      edge = '#e9e5cd',
      col = w.color;
    const block = (x, y, wide, h, fill) => {
      rect(c, x - 1, y - 2, wide + 3, h + 4, ink);
      rect(c, x, y, wide, h, fill);
      rect(c, x, y, wide, 1.5, edge);
      rect(c, x, y + h - 3, wide, 3, '#10101b77');
    };
    const disc = (x, y, r) => {
      oval(c, x, y, r, r, '#272c30', ink, 3);
      oval(c, x, y, r - 2, r - 2, col, steel, 2);
      oval(c, x, y, r * 0.46, r * 0.46, ink, edge, 1);
      line(c, x - r * 0.65, y - r * 0.38, x - r * 0.16, y - r * 0.74, edge, 1.8);
    };
    const i = w.design,
      family = i < 12 ? i : Math.floor((i - 12) / 10) + 12,
      mod = i < 12 ? i : (i - 12) % 10;
    const stock = [
      8, 18, 12, 32, 5, 24, 14, 25, 6, 17, 29, 11, 26, 13, 21, 7, 30, 10, 27, 22, 36, 34, 28, 23, 4, 15, 20,
    ][family];
    c.drawImage(guns[stock], 0, 1, 103, 54);
    const y = 25;
    if (i === 0) {
      block(55, 20, 63, 11, steel);
      disc(83, 24, 17);
      for (let k = 0; k < 3; k++) block(104, 16 + k * 6, 18, 4, col);
    } else if (i === 1) {
      for (const s of [-1, 1]) {
        line(c, 61, 25, 122, 25 + s * 17, ink, 10);
        line(c, 61, 25, 122, 25 + s * 17, edge, 6);
        line(c, 62, 25, 122, 25 + s * 17, col, 3);
      }
      disc(66, 25, 8);
    } else if (i === 2) {
      block(49, 13, 32, 31, '#559785');
      block(79, 19, 39, 8, steel);
      oval(c, 117, 23, 7, 17, col, ink, 3);
      for (let k = 0; k < 4; k++) oval(c, 118, 14 + k * 6, 2, 2, ink);
    } else {
      const length = 35 + (family % 4) * 4;
      const barrels = 1 + (family % 3);
      for (let k = 0; k < barrels; k++) {
        const by = y - 3 + (k - (barrels - 1) / 2) * 9;
        block(74, by, length, 6, steel);
        block(74 + length - 8, by - 1, 9, 8, col);
      }
      block(47, 14, 37, 21, '#484c52');
      block(56, 16, 23, 6, col);
      for (let j = 0; j < 4; j++) line(c, 55 + j * 5, 26, 52 + j * 5, 32, ink, 2.5);
      if (mod === 0 || mod === 4) disc(64, 34, mod === 0 ? 13 : 9);
      if (mod === 1 || mod === 5) for (let j = 0; j < (mod === 1 ? 2 : 3); j++) block(52 + 10 * j, 4, 6, 12, col);
      if (mod === 2 || mod === 7) for (let j = 0; j < (mod === 2 ? 3 : 5); j++) block(78 + 5 * j, 12, 3, 25, col);
      if (mod === 3 || mod === 8) {
        block(38, 7, 26, 6, steel);
        disc(67, 10, mod === 3 ? 6 : 9);
      }
      if (mod === 6 || mod === 9) {
        block(62, 31, 13, 17, col);
        block(64, 36, 9, 5, ink);
      }
      if (mod === 9 || i === 4) disc(105, 27, 15);
      if (i === 5) for (let k = 0; k < 5; k++) block(99 + k * 5, 12 + k * 2, 4, 26 - k * 4, steel);
      if (i === 6) {
        block(88, 9, 10, 33, '#cd4432');
        rect(c, 98, 12, 26, 3, '#ff4433');
      }
      if (i === 7 || i === 8) for (let j = 0; j < 3; j++) disc(85 + j * 13, 24, 8);
      if (i === 10) for (let k = 0; k < 5; k++) rect(c, 106 + k * 4, 15 + (k % 3) * 8, 5, 5, col);
      if (i === 11) {
        block(69, 30, 21, 21, '#9b5a28');
        block(72, 32, 16, 5, col);
        disc(38, 26, 11);
      }
    }
  }
  function outfit(e) {
    const c = surface(90),
      skin = tiles[e.skin],
      ink = '#13151e';
    const j = e.crest,
      accent = [
        '#f7af4c',
        '#54e3fb',
        '#e9e97a',
        '#fe795d',
        '#97d860',
        '#df92ff',
        '#f5d7a4',
        '#99aaff',
        '#e4f1fa',
        '#fb5e96',
      ][j % 10];
    c.translate(45, 45);
    c.lineCap = 'round';
    for (const sign of [-1, 1]) {
      const x = sign * (29 + (j % 3) * 4);
      if (j % 4 === 0 || e.skill === 'wire') {
        line(c, sign * 13, -6, x, -29, ink, 8);
        line(c, sign * 13, -6, x, -29, accent, 4);
        oval(c, x, -29, 6, 6, '#eee8cc', ink, 2);
      } else if (j % 4 === 1) {
        c.save();
        c.rotate(sign * 0.56);
        oval(c, sign * 29, -2, 8, 20, '#25292a', ink, 3);
        oval(c, sign * 29, -2, 5, 16, accent, ink, 2);
        c.restore();
      } else if (j % 4 === 2) {
        for (let n = 0; n < 3; n++) {
          line(c, sign * 16, 2 + n * 9, x, -9 + n * 10, ink, 8);
          line(c, sign * 16, 2 + n * 9, x, -9 + n * 10, accent, 4);
        }
      } else {
        oval(c, sign * 29, 0, 12, 17, '#4a4c50', ink, 3);
        for (let n = -1; n <= 1; n++) line(c, sign * 24, n * 7, sign * 38, n * 7, accent, 3);
      }
    }
    // Bei Varianten wie dem Fächer-Käfer bleiben Anbauteile und Abzeichen
    // auch beim Abfangen sichtbar. Nur der Körper dazwischen bewegt sich.
    const layers = poses[e.skin] && { back: surface(90), front: c.canvas };
    if (layers) {
      layers.back.drawImage(c.canvas, 0, 0);
      c.clearRect(-45, -45, 90, 90);
    } else c.drawImage(skin, -35, -35, 70, 70);
    // Abzeichen und Schulterplatten bleiben auch bei ausgeschalteten Effekten sichtbar.
    const y = j % 2 === 0 ? -18 : 15;
    const kit =
      e.gait === 'pilot'
        ? 0
        : 1 +
          [
            'spring',
            'vault',
            'shell',
            'cross',
            'glide',
            'block',
            'ripple',
            'backup',
            'curl',
            'zig',
            'circle',
            'kite',
            'rush',
            'evade',
            'hop',
            'charge',
            'side',
            'bounce',
            'rage',
            'fade',
            'echo',
            'leecher',
            'root',
            'coil',
            'ambush',
          ].indexOf(e.gait);
    if (kit > 0) {
      const x = (kit % 5) * 4 - 9,
        z = Math.floor(kit / 5) * 3;
      rect(c, x - 7, -y - 6, 14, 10 + z, ink);
      rect(c, x - 5, -y - 5, 10, 7 + z, '#686165');
      for (let k = 0; k < 2 + (kit % 3); k++) rect(c, x - 4, -y - 4 + k * 3, 8, 1.7, accent);
    }
    for (const s of [-1, 1]) line(c, 17 * s, y, 6 * s, y + 6, ink, 8);
    for (const s of [-1, 1]) line(c, 17 * s, y, 6 * s, y + 6, accent, 4);
    oval(c, 0, y + 5, 6, 6, ink, accent, 2);
    if (j % 3 === 0) line(c, -3, y + 5, 3, y + 5, accent, 2);
    else oval(c, 0, y + 5, 2, 2, accent);
    if (layers) {
      const whole = surface(90);
      whole.drawImage(layers.back.canvas, 0, 0);
      whole.drawImage(skin, 10, 10, 70, 70);
      whole.drawImage(layers.front, 0, 0);
      tiles[e.id] = whole.canvas;
      outfits[e.id] = layers;
    } else tiles[e.id] = c.canvas;
  }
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
      if (w.design != null) {
        workshop(w);
        continue;
      }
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
      const c = surface(id >= 27 ? 174 : [2, 5, 14].includes(id) ? 209 : 78);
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
      tiles[id] = c.canvas;
    }
    poses[2] = separate(tiles[2], 9,
      'M39 148 Q48 140 62 146 L61 168 L69 193 L29 199 L38 164Z',
      'M149 147 Q159 139 172 149 L171 163 L183 199 H142 L146 169Z',
    );
    poses[5] = separate(tiles[5], 0,
      'M49 94 Q45 70 55 49 Q55 29 78 16 L75 25 L93 19 L105 5 L117 20 L136 26 L131 16 Q154 24 155 50 Q165 73 161 94 L145 112 Q104 87 65 112Z',
    );
    poses[14] = separate(tiles[14], 8,
      'M56 140 L88 150 L94 205 H52Z',
      'M118 150 L148 138 L152 205 H114Z',
    );
    for (const e of CT.enemies) if (e.skin != null) outfit(e);
  };
  function brace(c, e, size, rot) {
    const base = e.skin ?? e.id,
      { body, parts } = poses[base],
      remaining = e.brace / 0.2,
      phase = 1 - remaining,
      nx = cos(e.contactAngle - rot),
      ny = sin(e.contactAngle - rot);
    c.scale(size / 209, size / 209);
    c.translate(-104.5, -104.5);
    c.lineCap = 'round';
    if (base === 5) {
      // Zuerst sitzt der Rückenpanzer auf, dann federn die Beine nach.
      const spring = cos(phase * 2.7 * Math.PI) * remaining,
        load = sin(phase * Math.PI) * remaining;
      c.drawImage(body, nx * load * 11, ny * load * 11);
      c.drawImage(parts[0], nx * spring * 14, ny * spring * 14);
    } else if (base === 2) {
      // Die Vorderpfoten greifen voraus, bevor das Gewicht auf ihnen landet.
      const reach = remaining * remaining,
        plant = sin(phase * Math.PI) * remaining * 2;
      for (let j = 0; j < 2; j++) {
        const side = j ? 1 : -1,
          dx = nx * reach * 10 + side * plant * 9,
          dy = ny * reach * 6 + reach * 10;
        line(c, 105 + side * 52, 135, 105 + side * 53 + dx, 157 + dy, '#38221c', 24);
        line(c, 105 + side * 52, 135, 105 + side * 53 + dx, 157 + dy, '#7e5141', 19);
        c.drawImage(parts[j], dx, dy);
      }
      c.drawImage(body, nx * plant * 7, ny * plant * 7 - 8 * reach, 209, 209 + 16 * reach);
    } else {
      // Die Stiefel tragen das Gewicht, die Knie gehen nach aussen.
      const bend = sin((0.2 + 0.8 * phase) * Math.PI);
      for (let j = 0; j < 2; j++) {
        const side = j ? 1 : -1,
          x = 104 + side * 28,
          knee = x + side * 17 * bend,
          y = 150 + 20 * bend;
        c.drawImage(parts[j], side * bend * 10, bend * 4);
        line(c, x, 143, knee, y, '#241e20', 22);
        oval(c, knee, y, 11, 9, '#5c5350', '#201d21', 3);
        line(c, knee - 6, y - 3, knee + 5, y - 4, '#bca387', 2);
      }
      c.drawImage(body, nx * bend * 10, (ny * 5 + 12) * bend);
    }
  }
  function sprite(c, id, x, y, size, rot = 0, squash = 1, actor) {
    if (!imgs.sheet.naturalWidth) return;
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    const s = size / 2;
    if (actor?.brace > 0 && poses[actor.skin ?? actor.id]) {
      const layers = outfits[id];
      if (layers) c.drawImage(layers.back.canvas, -s, -s, size, size);
      c.save();
      brace(c, actor, layers ? size * 70 / 90 : size, rot);
      c.restore();
      if (layers) c.drawImage(layers.front, -s, -s, size, size);
    } else if (tiles[id]) c.drawImage(tiles[id], -s, -s * squash, size, size * squash);
    c.restore();
  }
  function shadow(c, x, y, r) {
    oval(c, x + 4, y + 7, r * 1.05, r * 0.83, '#06080ab0');
  }
  function paintTed(c, g, t, win = false) {
    const p = g.p,
      w = g.gun,
      walk = p.dash ? 0 : p.walk,
      run = sin(p.stride) * walk,
      across = -sin((p.moveAngle ?? p.a) - p.a),
      along = cos((p.moveAngle ?? p.a) - p.a),
      jump = p.dash ? 0.45 + 0.55 * sin(Math.PI * p.dash / 0.155) : 0,
      land = p.land ? sin(Math.PI * p.land / 0.14) : 0,
      breath = sin(t * 3.5) * (1 - walk) * (1 - jump),
      clean = p.idle > 4 && p.idle % 8 > 4 && g.enemies.every((e) => CT.dist(e, p) > 300);
    shadow(c, p.x, p.y, 23 - 5 * jump);
    c.save();
    c.translate(p.x, p.y - 10 * jump + 2 * land);
    c.rotate(p.a - Math.PI / 2 + (win ? 0.3 * sin(t * 10) : 0));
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
    // Die lokale Y-Achse zeigt zum Fadenkreuz. Je ein diagonales Paar trägt.
    for (let j = 0; j < 2; j++) {
      const s = j ? 1 : -1,
        swing = run * s,
        lift = Math.max(0, cos(p.stride) * s) * walk,
        stance = 2.5 * land - 5 * jump,
        dx = s * stance - across * swing * 8,
        dy = 2 * land - 9 * jump - along * swing * 8;
      if (ted) {
        const rearX = (13 + stance) * s + across * swing * 8,
          rearY = -17 + along * swing * 8 + 6 * jump;
        line(c, 12 * s, -9, rearX, rearY, '#383845', 9);
        c.save();
        c.translate(rearX, rearY);
        c.rotate(Math.PI - 0.24 * s);
        c.drawImage(ted.parts[0], 28, 242, 71, 78, -6, -7, 12 - lift, 14 - lift);
        c.restore();
        line(c, 15 * s, 10, 15 * s + dx, 20 + dy, '#39373f', 10);
        line(c, 15 * s, 10, 15 * s + dx, 20 + dy, '#655f65', 7);
        c.drawImage(ted.parts[j], -26 + dx, -26 + dy, 52, 53);
      }
    }
    if (ted) {
      const h = (g.health < 0.28 ? 45 : w.kick > 8 && p.recoil ? 46 : 53) + 1.6 * breath - 5 * land;
      c.drawImage(ted.body, -26 - land, -h * 0.5, 52 + 2 * land, h);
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
