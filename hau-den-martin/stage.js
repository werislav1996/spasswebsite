'use strict';

const Stage = (() => {
  const { ellipse, gradient, rect, path, star, puppet, burger } = Ink;
  const { pose, clamp, arenas } = Arcade;
  const chrome = ['#576286', '#fafaff', '#9899a6', '#353448', '#fff', '#9298ab', '#fafaff', '#495172'];
  const brass = ['#c06106', '#fff888', '#ffac13', '#e97107', '#ffe878', '#fff69c', '#f39400', '#9a3700'];
  const ink = '#0b0b22';
  function layer(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(w);
    canvas.height = Math.ceil(h);
    return canvas.getContext('2d');
  }
  function screw(c, x, y, r) {
    ellipse(c, x, y, r, r, gradient(c, x - r, y - r, x + r, y + r, 'white', '#4b5070', '#fff'), ink, 1);
    path(
      c,
      'M' + (x - r * 0.55) + ' ' + (y + r * 0.42) + 'l' + r * 1.1 + ' ' + -r * 0.84,
      null,
      '#323145',
      r * 0.5
    );
  }
  function port(c, arena) {
    const ridge = arena === 5 ? ['#90bbdc', '#faffff', '#aae5ff', '#fff'] : arena === 7 ? brass : chrome;
    c.save();
    c.shadowColor = '#0009';
    c.shadowBlur = 11;
    c.shadowOffsetY = 8;
    ellipse(c, 0, 5, 111, 43, '#080514');
    c.restore();
    ellipse(c, 0, 4, 111, 42, gradient(c, -109, 0, 109, 0, ...ridge), ink, 2);
    ellipse(c, 0, 0, 111, 41, gradient(c, -50, -38, 53, 39, ...ridge), ink, 1);
    ellipse(c, 0, 0, 107, 38, gradient(c, 0, -38, 0, 38, '#fff9', '#fffbdd11', '#fff8'), null);
    for (let j = 0; j < 8; j++) {
      const a = ((j + 0.5) * Math.PI) / 4;
      screw(c, 101 * Math.cos(a), 34 * Math.sin(a), 3.3);
    }
    ellipse(
      c,
      0,
      0,
      95,
      32,
      gradient(c, 0, -32, 0, 31, '#07030b', '#3a3950', '#090812', '#565369', '#100e18'),
      ink,
      3
    );
    ellipse(c, 0, 0, 85, 26, gradient(c, 0, -25, 0, 30, '#08040b', '#010106', '#131029'), ink, 2);
    path(c, 'M-79 9Q0 48 79 9', null, '#ffffff30', 2);
    path(c, 'M-97 -18 Q-76 -38 -10 -40', null, '#ffffec', 2);
  }
  // Verschiedene mechanische Fassungen. Dieselben Masse gelten für Bild und Lochmaske.
  const rimScale = [1, 0.83, 0.84, 0.81, 0.82, 1, 0.86, 0.88];
  function furniture(c, arena, i) {
    const red = gradient(c, 0, -35, 0, 44, '#ff6c5e', '#d60a22', '#4c0415');
    if (arena === 3) {
      const paint = ['#fd394c', '#04bcd8', '#ffb019'][i % 3];
      for (const x of [-83, 83]) rect(c, x - 19, 18, 38, 39, 9, '#21202a', ink, 4);
      path(c, 'M-115 20L-108 -16L-85 -50Q-78 -56 -62 -56H62Q78 -56 85 -50L108 -16L115 20Z', paint, ink, 4);
      path(c, 'M-99 -9L-76 -49H76L99 -9Z', gradient(c, 0, -49, 0, -11, '#131a39', '#84cdf2'), ink, 3);
      for (const x of [-118, 92]) rect(c, x, -23, 26, 12, 5, paint, ink, 2);
      rect(c, -114, 0, 228, 43, 14, gradient(c, 0, 0, 0, 46, '#fff8', paint, paint, '#3c1634'), ink, 2);
      for (const x of [-94, 94]) {
        ellipse(c, x, 14, 13, 12, '#fff8bf', ink, 3);
        ellipse(c, x, 14, 9, 8, '#fff', '#fcad2b', 3);
      }
      rect(c, -51, 27, 102, 15, 6, '#131624', '#ffeab1', 2);
      for (let x = -40; x < 45; x += 10) rect(c, x, 29, 4, 10, 2, '#53546b');
    } else if (arena === 1) {
      path(c, 'M-106 -6L-101 -53H101L106 -6L112 22H-112Z', '#fff2cf', ink, 3);
      rect(c, -98, -48, 196, 25, 3, '#ffca59', '#b23812', 2);
      path(c, 'M-112 -5H112L99 46H-99Z', red, ink, 3);
      for (let x = -87; x < 99; x += 29) star(c, x, 34, 8, '#ffdd37', 0, '#cf3405');
    } else if (arena === 2 || arena === 4) {
      rect(c, -111, -47, 222, 94, 6, arena === 2 ? '#975536' : '#628397', ink, 3);
      rect(c, -104, -39, 208, 79, 4, arena === 2 ? '#e19854' : '#b9d3da', ink, 2);
      rect(c, -30, 26, 60, 14, 4, gradient(c, 0, 26, 0, 40, ...chrome), ink);
      for (const x of [-94, 69]) rect(c, x, 30, 24, 6, 1, '#392019');
      if (arena === 4) {
        for (const y of [-44, -39, -34]) rect(c, -78, y, 156, 6, 1, '#fffbeb', ink, 1);
        rect(c, 89, -22, 15, 42, 4, '#162c33', ink);
        ellipse(c, 96, -12, 4, 4, '#74ff78');
      } else {
        path(c, 'M-83 -40H83L97 -18H-97Z', '#e8ac6c', ink);
        rect(c, -19, -44, 38, 10, 2, '#ffe3a3');
      }
    } else if (arena === 6) {
      rect(c, -104, -68, 208, 105, 29, red, ink, 4);
      for (const x of [-113, 85]) {
        rect(c, x, -20, 28, 65, 10, red, ink, 3);
        ellipse(c, x + 14, 26, 9, 8, '#241427', '#ffcb40');
      }
      for (let x = -64; x <= 64; x += 32) rect(c, x - 13, -61, 26, 33, 9, red, '#a10722', 2);
      rect(c, -79, 22, 158, 24, 10, red, ink, 3);
    } else if (arena === 5) {
      for (let j = 0; j < 20; j++) {
        const a = (j * Math.PI) / 10;
        ellipse(c, 102 * Math.cos(a), 34 * Math.sin(a), 15, 12, '#faffff', '#a6e3fe', 2);
      }
    } else if (arena === 7) {
      rect(
        c,
        -114,
        -45,
        228,
        92,
        14,
        gradient(c, 0, -45, 0, 44, '#ecaf47', '#673423', '#351827'),
        '#ffc951',
        3
      );
      for (const x of [-102, 102]) {
        for (let j = -2; j <= 2; j++) star(c, x, j * 16, 7, '#ffdf63');
      }
      rect(c, -72, 30, 144, 12, 2, gradient(c, -75, 0, 76, 0, ...brass), ink);
    }
  }
  function surface(c, w, h, arena, images) {
    const [, paint, shade, dark, light] = arenas[arena];
    c.save();
    path(c, 'M52 0H948L998 ' + h + 'H2Z', gradient(c, 0, 0, 0, h, dark, light, dark));
    c.beginPath();
    c.moveTo(55, 0);
    c.lineTo(945, 0);
    c.lineTo(992, h);
    c.lineTo(8, h);
    c.clip();
    c.translate(w / 2, h * 0.48);
    if (arena === 0 || arena === 6) {
      for (let j = 0; j < 34; j++) {
        c.rotate(Math.PI / 17);
        path(c, 'M0 0L-40 -1200H57Z', '#62ddff23');
      }
      for (let i = 0; i < 420; i++) {
        const x = ((i * 311) % 920) - 460,
          y = (((i * 79) % 997) / 997) * h - h / 2;
        if (Math.abs(x) < 125) continue;
        ellipse(c, x, y, (i % 3) + 0.7, 1.1, '#e9fcff2b');
      }
    }
    c.restore();
    const left = (y) => 53 - (49 * y) / h;
    if (arena === 1) {
      for (let y = 0; y < h; y += 29)
        for (let x = 90; x < 910; x += 32)
          if ((y / 29 + (x - 90) / 32) % 2) rect(c, x, y, 32, Math.min(29, h - y), 0, '#ffdf9040');
    }
    if ([2, 4, 7].includes(arena)) {
      for (let y = 0; y < h; y += 13) rect(c, 81, y, 838, 1, 0, '#fff1');
    }
    if (arena === 3) {
      for (const y of [0.425, 0.714])
        for (let x = 82; x < 900; x += 105) rect(c, x, h * y, 60, 6, 1, '#fff4b5');
    }
    if (arena === 5) {
      for (let i = 0; i < 140; i++) ellipse(c, 82 + ((i * 373) % 836), (i * 337) % h, 2, 2, '#fff9');
    }
    for (const flip of [false, true]) {
      c.save();
      if (flip) {
        c.translate(w, 0);
        c.scale(-1, 1);
      }
      function rail(x, width, style) {
        c.beginPath();
        c.moveTo(left(0) + x, 0);
        c.lineTo(left(0) + x + width, 0);
        c.lineTo(left(h) + x + width, h);
        c.lineTo(left(h) + x, h);
        c.closePath();
        c.fillStyle = style;
        c.fill();
      }
      rail(-2, 51, ink);
      rail(1, 46, gradient(c, 23, 0, 43, h, ...chrome));
      rail(6, 36, shade);
      rail(8, 30, paint);
      rail(10, 3, '#fff7');
      rail(35, 3, '#60051f80');
      rail(48, 12, '#08052570');
      rail(58, 3, '#ffffff70');
      for (const y of [h * 0.04, h * 0.966]) screw(c, left(y) + 23, y, 7);
      for (const y of [0.37, 0.64]) {
        const x = left(y * h) + 89;
        if (!arena) {
          star(c, x, y * h, 18, '#ffce1c', 0.25, '#311841');
          star(c, x - 10, y * h - 3, 6, '#fffa90', 0.24, null);
        }
      }
      c.restore();
      const size = arena ? 78 : 62,
        center = arena ? 157 : left(h / 2) + 87;
      c.drawImage(
        images.arenen,
        (arena % 4) * 320 + 4,
        Math.floor(arena / 4) * 320 + 4,
        312,
        312,
        (flip ? w - center : center) - size / 2,
        h * (arena ? 0.119 : 0.5) - size / 2,
        size,
        size
      );
    }
    rect(c, 100, 0, 800, Math.min(60, h / 6), 0, gradient(c, 0, 0, 0, 60, '#0a051a96', '#08032100'));
    rect(c, 8, h - 6, 984, 6, 2, gradient(c, 0, h - 6, 0, h, ...chrome));
  }

  return class Stage {
    constructor(canvas) {
      this.canvas = canvas;
      this.c = canvas.getContext('2d');
      this.images = {};
      this.actors = [];
      this.fx = [];
      this.aim = { x: 695, y: 360 };
      this.cursor = { ...this.aim };
      this.lastSwing = -1000;
      this.lastMove = -1000;
      const hitCanvas = document.createElement('canvas');
      hitCanvas.width = hitCanvas.height = 3;
      this.mask = hitCanvas.getContext('2d', { willReadFrequently: true });
    }
    async load() {
      // Lokale Fotos sperren unter file:// den Pixelzugriff. Die eingebetteten
      // Alphakanäle haben exakt dieselben Masse und enthalten keine Farbdaten der Fotos.
      this.hitImages = location.protocol === 'file:' ? {} : this.images;
      await Promise.all(
        ['martin', 'diana', 'lara', 'ted', 'handL', 'handR', 'arenen', 'hammer'].map(async (k) => {
          const im = (this.images[k] = new Image());
          im.src = (['arenen', 'hammer'].includes(k) ? '' : '../assets/cast/') + k + '.webp';
          await im.decode();
          if (this.hitImages !== this.images && CastMasks[k]) {
            const mask = (this.hitImages[k] = new Image());
            mask.src = CastMasks[k];
            await mask.decode();
          }
        })
      );
      this.resize();
    }
    resize() {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(this.canvas.clientWidth * ratio),
        h = Math.round(this.canvas.clientHeight * ratio);
      if (!w || !h) return;
      this.canvas.width = w;
      this.canvas.height = h;
      this.h = (h / w) * 1000;
      this.scale = w / 1000;
      this.c.setTransform(this.scale, 0, 0, this.scale, 0, 0);
      this.c.imageSmoothingQuality = 'medium';
      this.cached = null;
    }
    cache(arena) {
      const bg = layer(this.canvas.width, this.canvas.height);
      bg.scale(this.scale, this.scale);
      surface(bg, 1000, this.h, arena, this.images);
      const rims = Array.from({ length: arena === 3 ? 3 : 1 }, (_, i) => {
        const rim = layer(520, 332);
        rim.scale(2, 2);
        rim.translate(130, 88);
        furniture(rim, arena, i);
        rim.scale(rimScale[arena], rimScale[arena]);
        port(rim, arena);
        return rim.canvas;
      });
      this.cached = { arena, board: bg.canvas, rims };
    }
    location(i, arena, time) {
      const row = Math.floor(i / 3);
      const travel = arena === 3 ? Math.sin(time * 1.4 + row * 3) * 35 : 0;
      return {
        x: 500 + ((i % 3) - 1) * (245 + row * 22) + travel,
        y: this.h * [0.27, 0.556, 0.855][row],
        size: [0.9, 0.99, 1.09][row],
        i,
      };
    }
    // Die Trefferprobe malt exakt dieselbe Pose und die elliptische Vorderkante in drei Pixel.
    drawActor(c, b) {
      const { x, y, size, a, p, env, body } = b;
      c.save();
      c.translate(x, y);
      c.scale(size, size);
      const rim = rimScale[env.arena];
      c.beginPath();
      c.moveTo(-85, -244);
      c.lineTo(-85, -21);
      c.lineTo(-85 * rim, 0);
      c.ellipse(0, 0, 85 * rim, 26 * rim, 0, Math.PI, 0, true);
      c.lineTo(85, -21);
      c.lineTo(85, -244);
      c.closePath();
      c.clip();
      c.scale(body, body);
      puppet(c, a, p, c === this.mask ? { ...env, images: this.hitImages } : env);
      c.restore();
    }
    pick(x, y) {
      const c = this.mask;
      for (let j = this.actors.length - 1; j >= 0; j--) {
        const b = this.actors[j];
        if (Math.abs(x - b.x) > 86 * b.size || y > b.y + 27 * b.size || y < b.y - 224 * b.size) continue;
        if (b.lane && (x < b.x+b.lane.left*b.size || x > b.x+b.lane.right*b.size)) continue;
        c.setTransform(1, 0, 0, 1, 1.5 - x, 1.5 - y);
        c.clearRect(x - 2, y - 2, 5, 5);
        this.drawActor(c, b);
        if (c.getImageData(1, 1, 1, 1).data[3] > 60) return b.a;
      }
      return null;
    }
    nearby(a, power) {
      const all = this.actors,
        home = all.find((b) => b.a === a);
      if (!home) return [];
      const distance = (b) => Math.hypot(b.x - home.x, ((b.y - home.y) * 470) / this.h);
      return all
        .filter((b) => b.p.height >= 0.5 && (power === 0 || distance(b) < 310))
        .sort((a, b) => distance(a) - distance(b))
        .map((b) => b.a);
    }
    move(event, now) {
      const box = this.canvas.getBoundingClientRect();
      this.lastMove = now;
      this.aim = {
        x: ((event.clientX - box.left) * 1000) / box.width,
        y: ((event.clientY - box.top) * this.h) / box.height,
      };
      this.touch = event.pointerType === 'touch';
      return this.aim;
    }
    swing(x, y, now) {
      this.cursor = { x, y };
      this.aim = { x, y };
      this.lastSwing = now;
      this.lastMove = now;
    }
    burst(a, text, now) {
      const b = this.actors.find((b) => b.a === a);
      this.fx.push({
        x: b?.x ?? this.cursor.x,
        y: b ? b.y - 42 * b.size : this.cursor.y,
        kind: a?.kind,
        text,
        born: now,
      });
    }
    effects(c, t, quiet) {
      this.fx = this.fx.filter((f) => t - f.born < 0.69);
      for (const f of this.fx) {
        const age = t - f.born;
        c.save();
        c.translate(f.x, f.y);
        c.globalAlpha = clamp((0.69 - age) * 5);
        const color =
          { martin: '#ffca1a', gold: '#fff16c', lara: '#e8b2ff', diana: '#ff83bd', ted: '#ff4c42' }[f.kind] ||
          '#eee';
        if (!quiet)
          for (let i = 0; i < 10; i++) {
            const a = (i * Math.PI) / 5;
            const d = 28 + age * (120 + (i % 3) * 79);
            const x = Math.cos(a) * d,
              y = Math.sin(a) * d + age * age * 170;
            if (i % 2) star(c, x, y, 10 - age * 9, color, a + age * 4);
            else ellipse(c, x, y, 3, 5, '#fff7af');
          }
        c.textAlign = 'center';
        c.font = '44px Comic';
        c.lineWidth = 7;
        c.strokeStyle = ink;
        c.fillStyle = color;
        const y = Math.max(40 - f.y, -26 - age * 82);
        c.strokeText(f.text, 0, y);
        c.fillText(f.text, 0, y);
        c.restore();
      }
    }
    hammer(c, now, dt, menu, power) {
      const age = now - this.lastSwing;
      if (menu && now - this.lastMove > 1.35) {
        this.aim = { x: 585 + 9 * Math.cos(now * 2), y: this.h * 0.855 + 6 * Math.sin(now * 3) };
      } else if (!menu && ((this.touch && age > 0.31) || this.lastMove < 0)) return;
      const k = 1 - Math.exp(-dt * 31);
      this.cursor.x += (this.aim.x - this.cursor.x) * k;
      this.cursor.y += (this.aim.y - this.cursor.y) * k;
      const hit = Math.exp(-(((age - 0.082) / 0.037) ** 2));
      const wind = Math.exp(-(((age - 0.026) / 0.019) ** 2));
      const spring = Math.exp(-(((age - 0.17) / 0.056) ** 2));
      const s = (menu ? 154 : 125) * (power === 1 ? 1.45 : 1) * Math.min(1.2, this.h / 390);
      c.save();
      c.translate(this.cursor.x, this.cursor.y);
      if (this.cursor.x > 785) c.scale(-1, 1);
      if (!menu) {
        ellipse(c, 0, 0, 8, 8, '#fff2', '#fff', 2);
        ellipse(c, 0, 0, 2, 2, '#fff');
      }
      c.translate((0.49 - 0.37 * hit) * s, (-0.35 - 0.1 * wind + 0.34 * hit - 0.13 * spring) * s);
      c.rotate(-0.66 + 0.28 * wind - 0.7 * hit + 0.17 * spring);
      c.scale(1 - hit * 0.22, 1 + hit * 0.2);
      c.shadowColor = '#07001c99';
      c.shadowBlur = 8;
      c.shadowOffsetY = 7;
      if (power === 6) c.filter = 'sepia(1) saturate(5)';
      c.drawImage(this.images.hammer, -s * 0.5, -s * 0.24, s, s * 1.06);
      if (power === 0) c.drawImage(this.images.hammer, -s * 0.14, -s * 0.66, s * 0.72, s * 0.76);
      c.restore();
    }
    render({ arena, now, dt, round, menu, quiet, closing, count }) {
      if (this.cached?.arena !== arena) this.cache(arena);
      const c = this.c,
        h = this.h,
        time = round?.time ?? now,
        special = round?.special;
      const env = {
        images: this.images,
        arena,
        menu,
        look: Math.max(-1, Math.min(1, (this.cursor.x - 500) / 200)),
        special,
        time,
      };
      c.drawImage(this.cached.board, 0, 0, 1000, h);
      this.actors = [];
      for (let j = 0; j < 11; j++) {
        const y = h * (0.11 + j * 0.078),
          x = 76 - (49 * y) / h;
        const lit =
          quiet ||
          (count ? j <= Math.floor(now * 14) % 12 : (Math.floor(now * 6) + j) % 4 !== 0 || round?.combo >= 8);
        for (const u of [x, 1000 - x]) {
          ellipse(c, u, y, 9, 9, lit ? '#ff9c0d' : '#ae4120', '#5a1021', 2);
          if (lit) {
            c.shadowColor = '#ffe440';
            c.shadowBlur = 8;
            ellipse(c, u, y, 6.3, 6.3, '#fffbb2');
            c.shadowBlur = 0;
          }
        }
      }
      if (special === 'Burgerregen' || special === 'Schneegestöber') {
        for (let j = 0; j < 16; j++) {
          c.save();
          c.translate(70 + ((j * 251) % 860), ((time * 230 + j * 179) % (h + 50)) - 25);
          c.scale(0.64, 0.64);
          c.rotate(time + j);
          if (special === 'Burgerregen') burger(c, 0, 0);
          else star(c, 0, 0, 14, 'white', 0, null);
          c.restore();
        }
      }
      const demos = { 1: ['martin', 0], 3: ['diana', 2], 5: ['lara', 10], 7: ['ted', 11] };
      for (let i = 0; i < 9; i++) {
        const b = this.location(i, arena, time),
          { x, y, size } = b;
        c.save();
        c.translate(x, y);
        c.scale(size, size);
        c.drawImage(this.cached.rims[i % this.cached.rims.length], -130, -88, 260, 166);
        c.restore();
        const desk = round?.desk(i);
        if (desk) {
          const closed = desk === 'closed';
          c.save();
          c.translate(x,y);
          c.scale(size,size);
          const offset = closed ? -24 : 21;
          rect(c,-86,offset,172,39,6,closed ? '#a41b2f' : '#ffda3c',ink,4);
          c.font = '900 23px sans-serif';
          c.fillStyle = closed ? '#fff' : ink;
          c.textAlign = 'center';
          c.fillText(closed ? 'GESPERRT' : 'BALD PAUSE',0,offset+28);
          c.restore();
          if (closed) continue;
        }
        let a = round?.holes[i],
          p;
        if (menu && demos[i]) {
          const [kind, act] = demos[i];
          a = { kind, act, i, hit: null };
          p = {
            height: kind === 'martin' ? 0.97 - 0.38 * Math.max(0, Math.sin(now * 1.68)) ** 6 : 1,
            hit: -1,
            age: quiet ? 1 : now + i,
          };
        } else if (a) {
          p = pose(a, time);
          if (closing != null) p.height *= 1 - clamp((closing - i * 0.055) / 0.26);
        }
        if (!a || p.height <= 0) continue;
        Object.assign(b, { a, p, env, body: Math.min(1.35, h / 437) });
        if (a.kind === 'gold') {
          c.save();
          c.shadowBlur = 18;
          c.shadowColor = '#ffcf17';
          ellipse(c, x, y, 96 * size * rimScale[arena], 32 * size * rimScale[arena], null, '#ffec43', 5);
          c.restore();
        }
        this.actors.push(b);
        this.drawActor(c, b);
        if (round && arena === 3 && p.hit < 0) {
          b.lane = Arcade.laneWindow(i,time);
          c.save();
          c.translate(x,y);
          c.scale(size,size);
          const top = -Math.min(134, 108*b.body*p.height);
          for (const edge of [b.lane.left,b.lane.right]) {
            const sign = edge < 0 ? -1 : 1;
            c.fillStyle = '#08122285';
            c.fillRect(edge,top,sign*85-edge,15-top);
            c.fillStyle = '#ffec55';
            c.fillRect(edge-2,top,4,15-top);
            c.fillRect(edge,top,-sign*11,4);
            c.fillRect(edge,11,-sign*11,4);
          }
          c.restore();
        }
        if (p.hit >= 0 || a.act === 5 || a.kind === 'gold') {
          const head = y - size * b.body * (113 - (1 - p.height) * 170);
          for (let z = 0; z < 3; z++) {
            const ang = z * 2.094 + time * 5;
            if (head < y)
              star(c, x + Math.sin(ang) * 50, Math.max(11, head + Math.cos(ang) * 16), 10, '#ffdf22', ang);
          }
        }
      }
      if (round && closing == null && !round.holes.some((a) => a?.kind === 'ted') && time % 16 > 12) {
        c.save();
        c.translate(101, h * 0.8);
        c.rotate(-0.2);
        c.scale(0.58, 0.58);
        puppet(c, { kind: 'ted', act: 14 }, { age: time, height: 1, hit: -1 }, env);
        c.fillStyle = '#fff';
        c.font = '40px Comic';
        c.fillText('z Z', -22, -115 + Math.sin(time * 4) * 5);
        c.restore();
      }
      this.effects(c, now, quiet);
      if (!count && closing == null) this.hammer(c, now, dt, menu, round?.power);
    }
  };
})();
