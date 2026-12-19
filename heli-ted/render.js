(function (root) {
  'use strict';
  const { guns, fleet, maps } = HeliData,
    { pivot, muzzle, clamp, FLOOR } = HeliSim;
  const {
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
      this.load(0, 'art/sector-' + maps[0].art + '.webp');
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
      // The foreground gun is part of the painted cover. Mount the equipment
      // in its own local frame, aligned with the barrel and goggle lenses.
      const gear = Math.floor(t / 4.5) % 3;
      if (gear) {
        const color = gear === 1 ? '#7af4ff' : '#b4f765';
        c.save();
        c.translate(523, 612);
        c.rotate(-0.104);
        if (gear === 1) {
          for (let j = 0; j < 4; j++) {
            const x = -113 + j * 34;
            oval(c, x, 34, 22, 78, null, '#151d22', 14);
            oval(c, x, 34, 22, 78, null, steel, 8);
            oval(c, x, 34, 22, 78, null, color, 4);
            for (const s of [-1, 1]) bolt(c, x + s * 11, -29, 3);
          }
          path(c, [-130, -25, -78, -38, -18, -21, 13, -33], null, '#d3ffff', 3);
        } else {
          rect(c, -76, -46, 110, 19, '#263532', black, 4);
          rect(c, -90, -77, 134, 35, gradient(c, -75, 32, ['#829185', '#293530', '#121919']), black, 4);
          for (const x of [-90, 26]) rect(c, x, -79, 17, 42, '#46504b', black, 4);
          oval(c, -91, -58, 8, 20, black, steel, 3);
          oval(c, -94, -58, 5, 14, color);
          rect(c, -22, -88, 24, 12, steel, black, 3);
          for (let n = 0; n < 4; n++) rect(c, -68 + n * 8, -73, 4, 22, black);
        }
        c.restore();
        c.save();
        c.translate(1050, 228);
        c.rotate(-0.18);
        oval(c, 0, 0, 29, 19, gear === 1 ? '#5ecfff33' : '#a4ff5f36', color, 1.6);
        const scan = sin(t * 3) * 11;
        path(c, [-25, 0, 25, 0], null, color, 1.5);
        path(c, [scan, -17, scan, 17], null, color, 1.5);
        c.restore();
      }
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
      image(c, this.load(m.id, 'art/sector-' + m.art + '.webp'), -15 - (p.x - 640) * 0.013, -8, 1310, 653);
      this.scenery(c, m, t);
      this.weather(c, g);
      if (g.scale < 1) {
        rect(c, 0, 0, 1280, 650, '#143d7391');
        c.save();
        c.translate(p.x, p.y - 32);
        for (let j = 0; j < 44; j++) {
          c.rotate(tau / 44);
          const r = 215 + ((j * 93 + g.real * 246) % 525);
          path(c, [r, 0, r + 42 + (j % 4) * 28, 0], null, '#b2ffff57', 1.8);
        }
        c.restore();
      }
      for (const deck of g.decks) this.platform(c, deck, m, t);
      rect(c, -15, FLOOR, 1310, 112, gradient(c, FLOOR, 100, ['#424640', '#1d2425', '#0b1012']));
      rect(c, -15, FLOOR - 2, 1310, 8, m.color, black, 2);
      rect(c, -10, FLOOR, 1300, 2, '#fffcd78a');
      for (let x = 0; x < 1310; x += 80) {
        path(c, [x, 627, x - 18, 661, x + 63, 661, x + 80, 627], null, '#121915', 2);
        bolt(c, x + 9, 633, 2);
        if (m.id === 6 && !g.belt) hazard(c, x + ((t * 40) % 80), 627, 65, 9);
      }
      if (g.belt) this.conveyor(c, g);
      if (m.id === 1 || m.id === 7) this.convoy(c, g);
      for (const b of g.boxes) this.cover(c, b, m);
      if (g.marked) this.ally(c, g);
      for (const b of g.drops) this.crate(c, b, t);
      for (const slot of g.pending) {
        const x = slot.side === 1 ? 18 : 1262;
        path(c, [x, slot.y - 12, x + slot.side * 16, slot.y, x, slot.y + 12], '#ff7946', black);
      }
      for (const e of g.enemies) {
        if (e.hp <= 0) continue;
        if (e.x < 12 || e.x > 1268) {
          const x = e.x < 12 ? 14 : 1266;
          path(c, [x, e.y - 10, x + (e.x < 12 ? 13 : -13), e.y, x, e.y + 10], gold, black);
        }
        if (e.confused || e.sauce || e.ice || e.burn) {
          const color = e.confused ? '#93ff74' : e.sauce ? '#ffa138' : e.burn ? '#ff703a' : '#88e5ff';
          oval(c, e.x, e.y, e.def.size * 64, e.def.size * 39, color + '29', color, 2);
          for (let j = 0; j < 5; j++)
            oval(
              c,
              e.x + cos(j * 1.26 + t * 4) * e.def.size * 64,
              e.y + sin(j * 1.26 + t * 4) * e.def.size * 39,
              3,
              3,
              color,
            );
        }
        if (e.def.role === 'repair' && e.patient?.hp > 0) {
          c.setLineDash([4, 6]);
          path(c, [e.x, e.y, e.patient.x, e.patient.y], null, '#73ffb4', 2);
          c.setLineDash([]);
        }
        if (e.warn > 0 && e.target) {
          const { x, y } = e.target;
          const friendly = e.confused && !e.def.boss && g.enemies.some((o) => o !== e && o.hp > 0);
          if (!friendly && !(e.def.role === 'repair' && e.patient?.hp > 0)) {
            c.setLineDash([7, 9]);
            path(c, [e.x, e.y, x, y], null, '#ff4424bb', 2);
            c.setLineDash([]);
            oval(c, x, y, 14 + e.warn * 20, 14 + e.warn * 20, null, '#ff3c29', 2);
            label(c, '!', e.x, e.y - 58 * e.def.size, 29, '#ff361b');
          }
        }
        heli(c, e, this.images, t);
        if (!e.def.boss && e.hp < e.max) {
          const w = 69 * e.def.size;
          rect(c, e.x - w / 2, e.y - 51 * e.def.size, w, 5, black);
          rect(c, e.x - w / 2, e.y - 51 * e.def.size, (w * e.hp) / e.max, 4, gold);
        }
        if (e.leader) {
          const x = clamp(e.x, 94, 1186), y = e.y + 55;
          oval(c, e.x, e.y, 70, 41, null, '#56fff0', 3);
          path(c, [e.x, e.y + 40, x, y - 6], null, '#56fff0', 3);
          rect(c, x - 88, y - 10, 176, 32, '#072327ed', '#56fff0', 2);
          label(c, 'VORFLIEGER', x, y + 6, 25, '#88fff6', 'center', 'Stencil');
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
      for (const f of g.fx) this.effect(c, f, t);
      for (const q of g.bullets) if (!q.enemy) this.shot(c, q, t, g.scale < 1);
      for (const q of g.bullets) if (q.enemy) this.shot(c, q, t, g.scale < 1);
      c.restore();
      if (g.scale < 1) {
        const edge = c.createRadialGradient(640, 360, 246, 640, 360, 738);
        edge.addColorStop(0, '#36a6dd00');
        edge.addColorStop(1, '#278ce483');
        rect(c, 0, 0, 1280, 720, edge);
      }
      if (p.shock) rect(c, 0, 0, 1280, 720, '#f83c2524');
      this.reticle(c, g, input);
    }
    conveyor(c, g) {
      const { direction, pending, offset } = g.belt;
      const light = pending ? '#ff6a39' : direction < 0 ? '#56fff0' : gold;
      rect(c, -12, FLOOR + 6, 1304, 28, '#121c1f', black);
      for (let x = offset - 80; x < 1360; x += 80) {
        const y = FLOOR + 20;
        rect(c, x, y - 11, 74, 22, '#344447');
        for (const u of [25, 45])
          path(c, [x + u - direction * 5, y - 8, x + u + direction * 5, y, x + u - direction * 5, y + 8], null, light, 5);
        bolt(c, x + 7, y);
      }
      if (pending > 0 || g.hazard) {
        const next = pending > 0 ? -1 : direction;
        for (let x = 40; x < 1280; x += 80) {
          const y = FLOOR - 13, tip = x + 10 * next;
          path(c, [x - 11 * next, y - 9, tip, y, x - 11 * next, y + 9], null, black, 9);
          path(c, [x - 11 * next, y - 9, tip, y, x - 11 * next, y + 9], null, sin(g.world * 10) > 0 ? '#fffced' : light, 5);
        }
      }
    }
    convoy(c, g) {
      const train = g.map.id === 1,
        t = g.world;
      const width = train ? 320 : 430;
      rect(c, 0, 626, 1280, 100, '#19232b');
      for (let x = 0; x < 1280; x += width) {
        c.save();
        c.translate(x, 623);
        if (train) {
          rect(c, 3, 0, width - 6, 93, gradient(c, 0, 93, ['#812529', '#eb5238', '#913231']), black, 4);
          rect(c, 4, 7, width - 8, 9, '#ead7ae');
          for (let off = 19; off < width - 64; off += 76) {
            rect(c, off, 24, 59, 40, '#30414b', black, 4);
            path(c, [off + 4, 28, off + 29, 28, off + 8, 61, off + 4, 61], '#92d4e344');
          }
          rect(c, 4, 73, width - 8, 5, light);
          rect(c, 4, 79, width - 8, 13, '#2b3241');
        } else {
          const truck = gradient(c, 0, 83, ['#fff6d2', '#cbc5ad', '#807f73']);
          rect(c, 10, 0, 289, 84, truck, black, 4);
          for (let j = 0; j < 9; j++) rect(c, 25 + j * 30, 5, 3, 63, '#6b645938');
          rect(c, 12, 59, 285, 11, '#ba4226');
          path(c, [304, 83, 304, 14, 352, 14, 384, 46, 413, 52, 420, 83], truck, black, 4);
          path(c, [316, 23, 348, 23, 371, 47, 316, 47], '#315165', black, 3);
          rect(c, 311, 54, 15, 4, black);
          rect(c, 404, 59, 12, 8, '#fff4ab', black, 1);
          rect(c, 5, 40, 9, 20, g.hazard ? '#fff768' : '#ba3623', black);
          label(c, 'TED  EXPRESS', 164, 33, 24, '#842c21', 'center', 'Stencil');
          fish(c, 44, 31, 16, '#609eaa');
          for (const off of [70, 355]) {
            oval(c, off, 85, 25, 25, black, '#49535a', 4);
            oval(c, off, 85, 15, 15, steel, black);
            c.save();
            c.translate(off, 85);
            c.rotate(t * 20);
            for (let j = 0; j < 5; j++) {
              c.rotate(tau / 5);
              rect(c, 4, -2, 9, 4, black);
            }
            c.restore();
          }
        }
        c.restore();
      }
    }
    scenery(c, m, t) {
      const id = m.id;
      if ([0, 4, 11].includes(id)) {
        // Distinct skylines. Paint the many small lit windows once per sector.
        if (this.skyline?.id !== id) {
          const canvas = document.createElement('canvas');
          canvas.width = 1340;
          canvas.height = 620;
          const layer = canvas.getContext('2d');
          const shade = id === 11 ? '#321f2b' : id === 4 ? '#543644' : '#302f50';
          for (let j = 0; j < 21; j++) {
            const x = j * 66,
              y = 401 + Math.round(sin(39 * j + id) * 66) + (j % 5) * 24;
            rect(layer, x, y, 66, 630 - y, shade, '#151923', 2);
            rect(layer, x + 48, y + 2, 17, 618 - y, '#080f1e70');
            rect(layer, x + 7, y - 9, 29, 9, shade);
            if (j % 4 === 0) {
              path(layer, [x + 24, y - 54, x + 24, y], null, shade, 3);
              oval(layer, x + 24, y - 54, 3, 3, '#ff6543');
            }
            for (let n = 0; n < 5; n++)
              for (let w = y + 7; w < 610; w += 14)
                rect(layer, x + 6 + n * 11, w, 6, 6, (w + n * 31 + j) % 9 < 3 ? '#efba749c' : '#98b3ce21');
          }
          rect(layer, 0, 372, 1340, 249, gradient(layer, 372, 249, ['#0d162500', '#12172921', '#101a2dc7']));
          if (id === 4) {
            rect(layer, 730, 355, 247, 55, '#391f2a', '#ffbc62', 4);
            label(layer, 'MARTIN CITY', 853, 384, 31, '#ffcd70', 'center', 'Stencil');
          }
          this.skyline = { id, canvas };
        }
        c.drawImage(this.skyline.canvas, -30 + sin(t * 0.17) * 15, 0);
        if (id === 0)
          for (let x = 0; x < 1300; x += 90) {
            rect(c, x, 568, 6, 52, '#17202a');
            rect(c, x, 569, 90, 4, '#262735');
            rect(c, x, 590, 90, 3, '#262735');
          }
      }
      if (id === 1 || id === 7) {
        const train = id === 1;
        const speed = train ? 395 : 312;
        rect(c, 0, 545, 1280, 73, gradient(c, 545, 73, ['#171f27', '#404046', '#171d26']));
        rect(c, 0, 549, 1280, 4, '#dacdbb');
        rect(c, 0, 611, 1280, 4, '#879395');
        for (let j = 0; j < 9; j++) {
          const x = 160 * j - ((t * speed) % 160);
          rect(c, x, 586, 82, 6, train ? '#677883' : '#ffe29d');
          rect(c, x, 563, 47, 3, '#ffffff8a');
        }
        for (let j = 0; j < 4; j++) {
          const x = j * 505 - ((t * speed * 0.7) % 505);
          rect(c, x, train ? 265 : 392, 9, 360, '#20222e');
          if (train) {
            path(c, [x - 43, 264, x + 68, 264, x, 309], null, '#20222e', 6);
            path(c, [x, 265, x + 253, 283, x + 505, 265], null, '#2b2932', 2.5);
          } else {
            rect(c, x - 50, 374, 139, 55, '#16644f', '#fff3d6', 3);
            label(c, 'MARTIN CITY  →', x + 20, 402, 18, '#fff3d6');
          }
        }
      }
      if (id === 3) {
        rect(c, 0, 252, 1280, 100, gradient(c, 252, 100, ['#93c7d100', '#95b9c5a8', '#95c5cc']));
        rect(c, 0, 346, 1280, 273, gradient(c, 346, 273, ['#72aabb', '#357487', '#234561', '#102c41']));
        for (let j = 0; j < 190; j++) {
          const x = ((j * 177 + t * (9 + (j % 31))) % 1350) - 70,
            y = 348 + ((j * 53) % 265) + sin(t * 2 + j) * 3;
          path(
            c,
            [x, y, x + 25, y - 1, x + 41 + (j % 30), y, x + 31, y + 2],
            j % 3 ? '#c8ede937' : '#061d3c37',
          );
        }
        for (const x of [103, 1103]) {
          for (const off of [-86, 91]) {
            rect(c, x + off, 447, 21, 121, '#152736', black, 3);
            rect(c, x + off + 4, 451, 5, 107, '#425766');
          }
          rect(c, x - 100, 409, 62, 62, '#66747b', black);
          for (let j = 0; j < 4; j++) rect(c, x - 95 + j * 14, 417, 8, 13, gold, black, 1);
          path(c, [x - 96, 409, x - 90, 371, x - 41, 371, x - 41, 409], '#b86036', black);
          rect(c, x - 89, 320, 8, 52, '#323b43');
          oval(c, x - 85, 320, 4, 4, '#ff5942');
          path(c, [x + 26, 446, x + 26, 399, x + 110, 399, x + 110, 476], null, black, 14);
          path(c, [x + 26, 446, x + 26, 399, x + 110, 399, x + 110, 476], null, '#b2633c', 8);
          for (const s of [-1, 1]) path(c, [x + s * 28, 310, x + s * 77, 567], null, '#1c2830', 10);
          for (let j = 0; j < 6; j++) {
            const y = 312 + j * 42,
              w = 28 + j * 8;
            path(c, [x - w, y, x + w + 7, y + 41, x - w - 7, y + 41, x + w, y], null, '#273841', 6);
          }
          rect(c, x - 95, 476, 208, 32, '#3b4751', black, 3);
          hazard(c, x - 89, 479, 187, 8);
          rect(c, x - 38, 302, 76, 14, '#212f3a', black);
          for (let j = 0; j < 9; j++) rect(c, x - 95 + j * 24, 464, 3, 13, black);
          rect(c, x - 95, 464, 204, 3, gold);
          rect(c, x - 28, 276, 56, 25, '#a84c25', black, 3);
          hazard(c, x - 24, 281, 48, 10);
          path(c, [x, 302, x, 254], null, black, 8);
          oval(c, x, 246, 7, 16 + sin(t * 16) * 4, '#ff9324');
          oval(c, x, 252, 4, 9, '#fff280');
        }
      }
      if (id === 10) rect(c, 0, 0, 1280, 620, '#13214b78');
    }
    weather(c, g) {
      const id = g.map.id,
        t = g.world,
        active = g.eventLeft > 0;
      const snow = id === 5,
        rain = id === 10 || id === 3;
      if (snow || rain || id === 11 || (id === 0 && active)) {
        for (let j = 0; j < ((snow && active) || rain ? 145 : 64); j++) {
          const x = ((j * 129.6 + t * (rain ? 196 : active ? 384 : 57)) % 1320) - 20;
          const y = (j * j * 67 + t * (rain ? 540 : snow ? 84 : 18)) % 635;
          path(
            c,
            [x, y, x + (rain ? 6 : active ? 16 : 3), y + (rain ? 19 : 2)],
            null,
            snow ? '#ffffffbb' : rain ? '#b3e2f760' : id === 0 ? '#fff9' : '#ffb850ad',
            2,
          );
        }
      }
      if (active && id === 9)
        path(c, [640, 0, g.eventX - 76, 618, g.eventX + 76, 618], '#ffe89161', '#ffe284', 1.5);
      if (active && id === 5) rect(c, 0, 0, 1280, 618, '#bedef337');
      if (g.hazard) {
        if ([2, 8, 10].includes(id)) {
          const at = g.hazard.x;
          for (const x of id === 8 ? [at, at < 640 ? at + 295 : at - 295] : [at]) {
            rect(c, x - 52, 0, 104, FLOOR, '#ff5c303d');
            hazard(c, x - 52, 601, 104, 14);
          }
        } else if ([1, 3, 5, 7].includes(id)) {
          const right = id === 1 || id === 5;
          for (let n = 0; n < 5; n++) {
            const x = right ? 1255 - n * 32 : 25 + n * 32;
            path(c, [x, 545, x + (right ? -15 : 15), 560, x, 575], null, gold, 6);
          }
        }
      }
    }
    platform(c, d, m, t) {
      const { x, y, w } = d;
      const wood = m.id === 8,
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
      if (m.id === 6) can(c, w / 2, h / 2, Math.min(17, h / 3));
      else if (m.id === 7) {
        oval(c, w / 2, h / 2, 22, 22, black, steel);
        oval(c, w / 2, h / 2, 11, 11, steel, black);
      } else if (m.id === 3) {
        rect(c, 5, 6, w - 10, 8, steel, black);
        label(c, 'OIL', w / 2, h - 18, 18, gold);
      } else label(c, 'HT-' + String(m.id + 1).padStart(2, '0'), w / 2, h - 14, 13, light);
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
      if (q.enemy) {
        const radius = r + 4 + (slow ? 3 : 0);
        oval(c, 0, 0, radius, radius, '#fa342138', '#251321', 3);
        oval(c, 0, 0, radius - 1, radius - 1, null, '#fff2bd', slow ? 2.7 : 1.6);
      }
      if (q.pulse) oval(c, 0, 0, r + 7, r + 7, null, '#72fffc', 2);
      if (kind === 'fish') {
        c.rotate(sin(t * 23) * 0.25);
        fish(c, 0, 0, 13, color);
      } else if (kind === 'mint') {
        for (const s of [-1, 1]) {
          c.rotate(s * 0.58);
          oval(c, 0, s * 3, 12, 5, color, black, 1);
        }
        path(c, [-18, 0, 9, 0], null, '#35652a', 2);
      } else if (kind === 'vacuum') {
        for (let j = 0; j < 3; j++) {
          c.beginPath();
          c.arc(-r + 4 - j * 10, 0, r, -1.22, 1.22);
          c.strokeStyle = j === 0 ? '#fcf6ff' : color;
          c.lineWidth = 4 - j;
          c.stroke();
        }
      } else if (kind === 'signal') {
        rect(c, -30, -24, 60, 48, '#343d43', black, 4);
        hazard(c, -28, -6, 56, 12);
        oval(c, 0, 14, 7, 7, '#ff5143', black);
      } else if (kind === 'snow' || kind === 'tire') {
        c.rotate(t * 10);
        oval(c, 0, 0, r, r, kind === 'snow' ? '#d4f1ff' : '#161d25', black, 2);
        oval(c, 0, 0, r * 0.57, r * 0.57, steel, black, 2);
        for (let j = 0; j < 6; j++) {
          c.rotate(tau / 6);
          oval(c, 0, r * 0.67, r * 0.24, r * 0.22, kind === 'snow' ? light : steel);
        }
      } else if (kind === 'can') {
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
        c.rotate(t * 6);
        burger(c, r * 1.25);
      } else {
        if (
          !q.enemy &&
          ['ball', 'twin', 'rifle', 'smg', 'belt', 'snipe', 'spin', 'auto', 'buck'].includes(kind)
        ) {
          const len = {
            ball: 9,
            twin: 11,
            rifle: 20,
            smg: 7,
            belt: 16,
            snipe: 44,
            spin: 12,
            auto: 6,
            buck: 5,
          }[kind];
          path(c, [-len, 0, 0, 0], null, color, kind === 'belt' ? 6 : 3);
        }
        if (['plasma', 'ice', 'lob', 'vortex', 'rail', 'laser'].includes(kind)) {
          c.rotate(t * 8);
          if (kind === 'ice')
            for (let j = 0; j < 3; j++) {
              c.rotate(tau / 6);
              path(c, [-10, 0, 10, 0], null, '#c5f6ff', 3);
            }
          else oval(c, 0, 0, r + 6, r + 2, null, color, 3);
        }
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
        case 'trace':
          c.globalAlpha = k;
          path(c, f.points, null, f.color, 3);
          oval(c, x, y, 3 + 8 * (1 - k), 3 + 8 * (1 - k), null, f.color, 2);
          break;
        case 'text':
          c.font = '21px Barlow';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.lineWidth = 4;
          c.strokeStyle = black;
          c.strokeText(f.text, x, y);
          label(c, f.text, x, y, 21, f.color);
          break;
        case 'scrap':
        case 'brass':
          c.translate(x, y);
          c.rotate(t * 16);
          rect(c, -r, -r * 0.4, 2 * r, r * 0.8, f.color, black, 1);
          if (f.type === 'scrap') bolt(c, 0, 0, 2);
          break;
        case 'wreck': {
          const turn = [-2, 5, -0.8, 1.25][f.e.def.id - 12] ?? 3.7;
          c.translate(x, y);
          c.rotate((1 - k) * turn);
          heli(c, { ...f.e, x: 0, y: 0, flash: 0, rotation: f.e.rotation + t * 5 }, this.images, t);
          break;
        }
        case 'debris':
          c.translate(x, y + (1 - k) ** 2 * 411);
          c.rotate(t * 8);
          if (r === 24) burger(c, 17);
          else if (r === 25) path(c, [-24, -7, 25, 0, -15, 10], f.color, black);
          else if (r === 26) {
            rect(c, -17, -11, 34, 22, light, black);
            label(c, 'AIR', 0, 0, 12, black);
          } else if (r === 27) can(c, 0, 0, 13);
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
        m = muzzle(p, p.aimHand),
        gun = g.gun;
      const x = i.x ?? m.base.x + m.dx * 157,
        y = i.y ?? m.base.y + m.dy * 157;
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
        rect(c, x - 34, y + 45, 68 * (1 - p.reload / (p.reloadTime || gun.reload)), 3, gold);
        label(c, p.empty ? 'LEER' : 'LADEN', x, y + 38, 12, gold);
      }
    }
  }
  root.HeliRenderer = HeliRenderer;
})(globalThis);
