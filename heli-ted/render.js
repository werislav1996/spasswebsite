(function (root) {
  'use strict';
  const { guns, fleet, maps } = HeliData,
    { pivot, grip, clamp, FLOOR } = HeliSim;
  const {
    rect,
    oval,
    path,
    gradient,
    label,
    bolt,
    hazard,
    can,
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
  } = HeliArt;
  const sin = Math.sin,
    cos = Math.cos;
  class HeliRenderer {
    constructor(canvas) {
      this.c = canvas.getContext('2d');
      this.images = {};
      this.shake = 0;
      for (const id of ['ted', 'martin', 'diana', 'lara']) this.load(id, '../assets/cast/' + id + '.webp');
      this.load('airfield', 'art/airfield.webp');
      this.load(0, 'art/sector-1.webp');
    }
    load(id, url) {
      if (!this.images[id]) {
        const img = new Image();
        img.src = url;
        this.images[id] = img;
      }
      return this.images[id];
    }
    menu(t) {
      const c = this.c;
      rect(c, 0, 0, 1280, 720, '#152029');
      image(c, this.images.airfield, 0, 0, 1280, 720);
      for (let k = 0; k < 23; k++) {
        const f = (t * 0.096 + k / 23) % 1;
        oval(
          c,
          440 + f * 85 + sin(k * 54) * 13,
          362 - f * 228,
          10 + f * 37,
          14 + f * 36,
          'rgba(33,32,34,' + 0.14 * (1 - f) + ')',
        );
      }
      for (let k = 0; k < 4; k++) {
        const size = [0.37, 0.61, 0.44, 0.89][k],
          dir = k % 2 ? -1 : 1;
        const x = -115 + ((t * (13 + k * 7) + [785, 420, 299, 177][k]) % 995);
        const e = {
          id: k,
          def: { ...fleet[[0, 2, 4, 1][k]], size },
          x: dir > 0 ? x : 800 - x,
          y: [64, 306, 222, 136][k] + sin(t * 0.72 + k * 5) * 14,
          rotation: t * (35 + k * 6),
          dir,
          vx: dir * 115,
          hp: 1,
          max: 1,
          marks: [],
          parts: [],
        };
        c.save();
        c.globalAlpha = 0.54 + size * 0.45;
        heli(c, e, this.images, t, true);
        c.restore();
      }
      for (let k = 0; k < 92; k++) {
        const f = (t * 0.18 + k * 0.087) % 1;
        oval(
          c,
          (k * 213 + t * 31) % 1270,
          715 - f * 289 + (k % 9) * 6,
          1.1 + (k % 3) * 0.42,
          1.3,
          'rgba(255,192,83,' + 0.82 * (1 - f) + ')',
        );
      }
      for (let k = 0; k < 26; k++)
        oval(c, (k * 67 + t * 44) % 1280, 671 + sin(t + k) * 29, 92, 26, '#e3ae6a09');
    }
    world(g, input, settings) {
      const c = this.c,
        t = g.world,
        m = g.map,
        p = g.player;
      c.save();
      c.lineJoin = 'round';
      const kick = settings.shake ? this.shake : 0;
      this.shake *= 0.83;
      c.translate(sin(t * 119) * kick, cos(t * 151) * kick * 0.65);
      rect(c, -14, -15, 1310, 750, '#2c4648');
      image(
        c,
        this.load(m.id, 'art/sector-' + (m.id + 1) + '.webp'),
        -15 - (p.x - 640) * 0.013,
        -8,
        1310,
        653,
      );
      this.weather(c, g);
      for (const deck of g.decks) this.platform(c, deck, m, t);
      rect(c, -15, FLOOR, 1310, 112, gradient(c, FLOOR, 100, ['#424640', '#1d2425', '#0b1012']));
      rect(c, -15, FLOOR - 2, 1310, 8, m.color, black, 2);
      rect(c, -10, FLOOR, 1300, 2, '#fffcd78a');
      for (let x = 0; x < 1310; x += 80) {
        path(c, [x, 627, x - 18, 661, x + 63, 661, x + 80, 627], null, '#121915', 2);
        bolt(c, x + 9, 633, 2);
        if (m.id === 9) hazard(c, x + ((t * 40) % 80), 627, 65, 9);
        if (!m.id)
          for (let n = 0; n < 14; n++)
            path(
              c,
              [x + n * 6, 618, x + n * 6 + sin(t + n) * 4, 606 + (n % 8), x + n * 6 + 4, 618],
              n % 2 ? '#5b852e' : '#82a735',
            );
      }
      for (const b of g.boxes) this.cover(c, b, m);
      if (g.marked) this.ally(c, g);
      for (const b of g.drops) this.crate(c, b, t);
      for (const e of g.enemies) {
        if (e.hp <= 0) continue;
        if (e.warn > 0 && e.target) {
          const { x, y } = e.target;
          c.setLineDash([7, 9]);
          path(c, [e.x, e.y, x, y], null, '#ff4424bb', 2);
          c.setLineDash([]);
          oval(c, x, y, 14 + e.warn * 20, 14 + e.warn * 20, null, '#ff3c29', 2);
          label(c, '!', e.x, e.y - 58 * e.def.size, 29, '#ff361b');
        }
        heli(c, e, this.images, t);
        if (!e.def.boss && e.hp < e.max) {
          const w = 69 * e.def.size;
          rect(c, e.x - w / 2, e.y - 51 * e.def.size, w, 5, black);
          rect(c, e.x - w / 2, e.y - 51 * e.def.size, (w * e.hp) / e.max, 4, gold);
        }
        if (e.def.id === g.targetType()) {
          const y = e.y - 62 * e.def.size + sin(t * 6) * 4;
          path(c, [e.x - 10, y - 10, e.x + 10, y - 10, e.x, y], gold, black);
        }
      }
      oval(c, p.x, p.deck ? p.deck.y : FLOOR - 1, 30, 6, '#0d101381');
      ted(c, p, this.images, g.real);
      for (const z of g.fields) {
        for (let j = 0; j < 7; j++)
          oval(
            c,
            z.x,
            z.y,
            28 + ((t * 160 + j * 19) % 135),
            18 + ((t * 85 + j * 11) % 83),
            null,
            '#c070ff77',
            3,
          );
        oval(c, z.x, z.y, 39, 36, '#120b20', '#d095fc', 5);
      }
      for (const q of g.bullets) this.shot(c, q, t, g.scale < 1);
      for (const f of g.fx) this.effect(c, f, t);
      c.restore();
      if (g.scale < 1) rect(c, 0, 0, 1280, 720, '#1570ae28');
      if (p.shock) rect(c, 0, 0, 1280, 720, '#f83c2524');
      this.reticle(c, g, input);
    }
    weather(c, g) {
      const id = g.map.id,
        t = g.world,
        active = g.eventLeft > 0;
      const snow = id === 4 || id === 10,
        storm = active && (id === 3 || snow);
      for (let j = 0; j < (storm ? 200 : 35); j++) {
        const x = ((j * 127.7 + t * (storm ? 352 : 24)) % 1320) - 20,
          y = (j * j * 67 + t * (snow ? 72 : 13)) % 635;
        path(
          c,
          [x, y, x + (storm ? 20 : 3), y + (snow ? 4 : 1)],
          null,
          snow ? '#fff9' : id === 11 ? '#ffb850ad' : '#fff7c051',
          2,
        );
      }
      if ([1, 3, 6, 7, 8, 9, 11].includes(id))
        for (let j = 0; j < 8; j++)
          oval(c, 69 + j * 164, 463 + sin(j * 87) * 32, 3, 3, sin(t * 4 + j) > 0 ? '#ffef9a' : '#ff6538');
      if (!id && active)
        for (let j = 0; j < 58; j++) {
          const f = (t + j / 58) % 1;
          oval(c, 640 + (j % 2 ? 1 : -1) * f * 320, FLOOR - 675 * f * (1 - f), 3, 4, '#b0edffbd');
        }
      if (active && [2, 7].includes(id)) hazard(c, g.eventX - 46, 605, 92, 10);
      if (active && id === 10) oval(c, 640, 302, (t * 440) % 810, (t * 250) % 480, null, '#8bfcff84', 7);
      if (active && id === 4) rect(c, 0, 0, 1280, 618, '#c0ddea36');
    }
    platform(c, d, m, t) {
      const { x, y, w } = d;
      const wood = m.id === 0 || m.id === 4,
        metal = wood ? '#845331' : '#414e51';
      for (const off of [15, w - 48]) {
        path(c, [x + off, y + 14, x + off + 35, y + 14, x + off + 9, y + 37, x + off, y + 36], metal, black);
        bolt(c, x + off + 7, y + 24, 2);
      }
      rect(c, x, y, w, 18, gradient(c, y, 18, [wood ? '#e4b770' : '#b2beb9', metal, metal, black]), black, 3);
      rect(c, x + 1, y + 1, w - 2, 4, m.color);
      for (let j = 6; j < w; j += 21) rect(c, x + j, y + 7, 2, 8, '#151b1d99');
      if (d.move) {
        hazard(c, x + w / 2 - 37, y + 4, 74, 10);
        for (const off of [13, w - 13])
          oval(c, x + off, y + 19, 4, 4, sin(t * 6) > 0 ? '#caff75' : '#488f69', black);
      }
      for (const off of [5, w - 5]) bolt(c, x + off, y + 9, 2);
    }
    cover(c, b, m) {
      c.save();
      c.translate(b.x - b.w / 2, b.y - b.h);
      const w = b.w,
        h = b.h;
      rect(c, 0, 0, w, h, gradient(c, 0, h, [m.color, '#444741']), black, 3);
      rect(c, 4, 4, w - 8, h - 8, '#10181836', black, 2);
      if (m.id % 3 === 0)
        for (let j = 0; j < 2; j++)
          path(c, [5, 5 + j * (h - 10), w - 5, h - 5 - j * (h - 10)], null, m.color, 5);
      if (m.id % 3 === 1) for (let y = 9; y < h - 6; y += 9) rect(c, 7, y, w - 14, 4, black);
      if (m.id % 3 === 2) hazard(c, 4, 10, w - 8, 13);
      label(c, 'HT-' + String(m.id + 1).padStart(2, '0'), w / 2, h - 14, 13, light);
      if (b.hp < 50) path(c, [10, 0, 28, 23, 16, 28, 36, h], null, black, 3);
      c.restore();
    }
    ally(c, g) {
      const { x, y, hp } = g.ally;
      if (g.map.kind === 'defend') {
        rect(c, x - 69, y - 93, 138, 115, '#6cff7438', '#bcff76', 2);
        label(c, 'ZONE', x, y - 35, 24, '#fff');
      } else {
        rect(c, x - 42, y - 17, 61, 33, '#688661', black);
        rect(c, x + 19, y - 12, 24, 28, '#578b95', black);
        for (const off of [-25, 24]) oval(c, x + off, y + 17, 10, 10, black, steel);
        rect(c, x - 20, y - 11, 7, 21, light);
        rect(c, x - 27, y - 4, 21, 7, light);
      }
      rect(c, x - 50, y - 72, 100, 8, black);
      rect(c, x - 49, y - 71, (98 * Math.max(0, hp)) / 300, 6, '#adff62');
    }
    crate(c, b, t) {
      const { x, y, kind } = b;
      const tint = { gun: '#f5af3d', supply: '#a8ff67', shield: '#6cdbff', energy: '#ff7f66' }[kind];
      c.save();
      c.translate(x, y);
      if (!b.ground) {
        c.rotate(sin(t * 3 + x) * 0.07);
        path(c, [-32, -55, -15, -12, 16, -12, 32, -55], null, black, 1.7);
        c.beginPath();
        c.arc(0, -53, 32, Math.PI, tau);
        c.fillStyle = tint;
        c.fill();
        c.stroke();
        for (const s of [-1, 1]) path(c, [s * 10, -82, s * 17, -53, s * 6, -53], black);
      }
      if (kind === 'supply' || b.ground)
        path(c, [-9, -39 + sin(t * 6) * 4, 9, -39 + sin(t * 6) * 4, 0, -29 + sin(t * 6) * 4], tint, black);
      rect(c, -21, -16, 42, 32, '#2b3639', black, 3);
      rect(c, -18, -13, 36, 26, '#384245', tint, 2);
      if (kind === 'gun') {
        c.save();
        c.scale(0.43, 0.43);
        c.translate(-19, 1);
        weapon(c, b.gun);
        c.restore();
      } else label(c, kind === 'supply' ? '+' : kind === 'energy' ? 'E' : 'S', 0, 0, 27, tint);
      c.restore();
    }
    shot(c, q, t, slow) {
      const { x, y, color, kind, r } = q;
      c.save();
      c.lineCap = 'round';
      if (q.tail.length) {
        const pts = q.tail.flatMap((p) => [p.x, p.y]);
        pts.push(x, y);
        path(c, pts, null, color + (slow ? 'bc' : '85'), r * 1.8);
        path(c, pts, null, kind === 'rail' ? '#fff' : color, kind === 'laser' ? 4 : 2);
      }
      c.translate(x, y);
      c.rotate(Math.atan2(q.vy, q.vx));
      if (kind === 'can') {
        c.rotate(t * 9);
        can(c, 0, 0, 10);
      } else if (kind === 'flame') {
        oval(c, 0, 0, 23, 13, '#ff5d1b99');
        oval(c, 0, 0, 13, 7, '#ffe377');
      } else if (kind === 'rocket' || kind === 'seeker') {
        path(c, [-13, -6, 4, -6, 15, 0, 4, 6, -13, 6], color, black);
        rect(c, -7, -5, 6, 10, light);
      } else if (kind === 'train' || kind === 'weight') {
        rect(c, -23, -21, 46, 42, '#5c656a', black);
        hazard(c, -22, 3, 44, 9);
      } else if (kind === 'wave') oval(c, 0, 0, 34, 28, '#44bdeecc', '#c3f6ff', 3);
      else if (kind === 'burger') {
        for (let j = 0; j < 3; j++) oval(c, 0, j * 6 - 6, 14, 5, j === 1 ? '#743824' : gold, black, 1);
      } else {
        oval(c, 0, 0, r * 1.65, r * 1.4, color, q.enemy ? black : color, 1.5);
        oval(c, 1, 0, r * 0.84, r * 0.68, kind === 'vortex' ? black : '#fff9ce');
        if (kind === 'zap' || kind === 'arc') path(c, [-26, -5, -12, 7, -4, -8, 7, 5], null, light, 2);
      }
      c.restore();
    }
    effect(c, f, t) {
      const k = f.life / f.max,
        { x, y, r } = f;
      c.save();
      c.globalAlpha = Math.min(1, k * 1.6);
      switch (f.type) {
        case 'wreck': {
          const turn = [-2, 5, -0.8, 1.25][f.e.def.id - 12] ?? 3.7;
          c.translate(x, y);
          c.rotate((1 - k) * turn);
          heli(c, { ...f.e, x: 0, y: 0 }, this.images, t);
          break;
        }
        case 'debris':
          c.translate(x, y + (1 - k) ** 2 * 411);
          c.rotate(t * 8);
          if (r === 24) oval(c, 0, 0, 21, 9, gold, black);
          else if (r === 27) can(c, 0, 0, 13);
          else rect(c, -14, -5, 28, 10, f.color, black);
          break;
        case 'ring':
          oval(c, x, y, r * (1 - k), r * (1 - k), null, f.color, 5);
          for (let j = 0; j < 8; j++) {
            const s = r * (1 - k) * 0.7;
            oval(
              c,
              x + cos(j) * s,
              y + sin(j) * s,
              r * 0.41 * k,
              r * 0.47 * k,
              j % 2 ? '#ff7e24' : '#ffe767',
            );
          }
          oval(c, x, y, r * 0.47 * k, r * 0.47 * k, '#fff5b3');
          break;
        case 'smoke':
          c.globalAlpha = k * 0.49;
          oval(c, x, y, r * (2 - k), r * (2 - k), f.color);
          break;
        case 'link': {
          const points = [x, y];
          for (let j = 1; j < 9; j++)
            points.push(x + ((f.x2 - x) * j) / 9, y + ((f.y2 - y) * j) / 9 + sin(56 * t + j * 12) * 13);
          points.push(f.x2, f.y2);
          path(c, points, null, f.color, 8);
          path(c, points, null, light, 2);
          break;
        }
        default:
          path(c, [x, y, x - f.vx * 0.054, y - f.vy * 0.054], null, f.color, r);
      }
      c.restore();
    }
    reticle(c, g, i) {
      const p = g.player,
        m = grip(p),
        gun = g.gun;
      const x = i.x ?? m.x + cos(p.angle) * 157,
        y = i.y ?? m.y + sin(p.angle) * 157;
      const radius = 10 + (gun.spread + p.bloom) * 61;
      c.save();
      c.translate(x, y);
      const col = p.empty ? '#ff543c' : p.hit ? '#acff4f' : '#fff';
      if (gun.blast || gun.id === 8 || gun.id >= 13)
        (oval(c, 0, 0, radius + 6, radius + 6, null, black, 3.5),
          oval(c, 0, 0, radius + 6, radius + 6, null, gun.color, 1.8));
      if (gun.count > 1) c.rotate(Math.PI / 4);
      for (let n = 0; n < 4; n++) {
        c.rotate(Math.PI / 2);
        rect(c, -2, radius - 3, 4, 11, col, black, 1.6);
        if (p.hit) path(c, [5, 5, 13, 13], null, col, 4);
      }
      oval(c, 0, 0, 2.9, 2.9, col, black, 1);
      c.restore();
      if (p.empty || p.reload) {
        rect(c, x - 36, y + 32, 72, 17, black);
        rect(c, x - 34, y + 45, 68 * (1 - p.reload / gun.reload), 3, gold);
        label(c, p.empty ? 'LEER' : 'LADEN', x, y + 38, 12, gold);
      }
    }
  }
  root.HeliRenderer = HeliRenderer;
})(globalThis);
