(() => {
  const Z = globalThis.Zoomies;
  const { sin, cos, PI, max, min, abs } = Math,
    ink = '#101332',
    mint = '#56f6ec',
    gold = '#ffca35',
    red = '#ff516f',
    milk = '#fff6da';
  const pictures = {};
  for (const id of ['gesichter', 'fell', 'martin', 'diana', 'lara', 'ted', 'worlds0', 'worlds1']) {
    const img = (pictures[id] = new Image());
    const cast = ['martin', 'diana', 'lara', 'ted'].includes(id);
    img.src = (cast ? '../assets/cast/' : '') + id + '.webp';
  }
  // Prepare the small joint textures once. The picture elements remain usable on file://.
  function panorama(name) {
    if (!pictures[name]) {
      const image = (pictures[name] = new Image());
      image.src = name + '.webp';
    }
    return pictures[name];
  }
  Z.panorama = panorama;
  Promise.allSettled([pictures.gesichter.decode(), pictures.fell.decode()]).then(Z.prepareTed);
  function face(b, id, x, y, w) {
    const img = pictures[id];
    if (img.naturalWidth) {
      const h = w * (id === 'ted' ? img.naturalHeight / img.naturalWidth : id === 'diana' ? 1.24 : 1);
      b.c.drawImage(img, x - w / 2, y - h / 2, w, h);
    }
  }
  function background(b, w, W, H, x, y, t, reduce, act = 1, vx = 0) {
    const { c, box, oval, line, poly, text, fill } = b,
      theme = Z.worlds[w],
      img = pictures['worlds' + (w >> 2)];
    box(0, 0, W, H, 0, theme.sky);
    const h = max(H * 1.12, W * 0.56),
      width = h * 1.78,
      off = reduce ? 0 : x * 0.112;
    if (img.naturalWidth)
      for (let i = Math.floor(off / width); i <= (off + W) / width; i++) {
        c.save();
        c.translate(
          i * width - off + (i % 2 ? width : 0),
          -0.058 * H - Z.clamp(y * 0.06, -H * 0.045, H * 0.045),
        );
        if (i % 2) c.scale(-1, 1);
        c.drawImage(img, (w % 2) * 836 + 3, ((w >> 1) % 2) * 470 + 3, 830, 464, 0, 0, width + 1, h);
        c.restore();
      }
    const fade = c.createLinearGradient(0, 0, 0, H);
    fade.addColorStop(0, '#0a10377a');
    fade.addColorStop(0.4, '#17194432');
    fade.addColorStop(1, '#090e32c9');
    box(0, 0, W, H, 0, fade);
    const k = H / 640;
    c.save();
    c.scale(k, k);
    c.globalAlpha = w === 0 ? 0.68 : 0.53;
    const shift = reduce ? 0 : x * 0.36;
    for (let i = Math.floor(shift / 510) - 1; i < (shift + W / k) / 510 + 1; i++) {
      const a = i * 510 - shift,
        v = sin(i + t * 1.7);
      c.save();
      c.translate(a, 420 - y * 0.09 + 32 * sin(i * 9));
      if (w === 0) {
        if (act === 0 && i % 2) {
          const awake = Z.clamp((x - 1800) / 11500, 0, 1);
          box(-130, -82, 260, 132, 25, '#533956', ink, 7);
          box(-105, -65, 210, 56, 28, '#f3dcba', ink, 5);
          face(b, 'martin', 0, -57 - awake * 54, 82);
          box(-125, -38, 250, 90, 28, '#88528a', ink, 4);
          text(awake > 0.72 ? 'Ted?' : 'z Z', 54, -130 + 10 * v, 38, milk);
        } else if (act === 2) {
          box(-108, -161, 216, 178, 12, '#417d96', ink, 5);
          box(-98, -110, 196, 100, 8, '#242550', ink, 5);
          line([-68, -87, 66, -87], milk, 6);
          for (let j = -2; j <= 2; j++) oval(j * 36, -138, 9, 9, gold, ink, 3);
          box(-93, -204, 91, 43, 12, '#aca9b3', ink, 5);
          line([-4, -198, 44, -204], ink, 10);
          if (i % 2) burger(b, 62, -161, 0.75);
        } else if (act === 3) {
          box(-118, -88, 236, 120, 38, '#99c0dd', ink, 6);
          box(-130, -103, 260, 37, 18, '#d1f3fb', ink, 5);
          line([-88, -100, -88, -183, -54, -183], ink, 8);
          for (let j = 0; j < 10; j++) oval(-101 + 21 * j, -98 - 20 * (1 + sin(t + j)), 19, 17, '#c6fcffcc');
        } else if (i % 2) {
          box(-50, -175, 100, 214, 8, '#2d204a', ink, 6);
          for (let n = 0; n < 4; n++) box(-43, -164 + n * 48, 86, 41, 5, '#875273', ink, 3);
          box(-21, -216, 47, 40, 5, '#ffbb70');
          line([3, -177, 3, -191], '#5e3454', 7);
        } else {
          for (let j = -3; j <= 3; j++)
            oval(
              j * 15 + v * 4,
              -87 + abs(j) * 9,
              16,
              55,
              j % 2 ? '#20888a' : '#39aaa1',
              ink,
              2,
              j * 0.33 + v * 0.06,
            );
          poly([-41, -50, 41, -50, 29, 24, -29, 24], '#ef856c', ink, 4);
        }
        for (let d = -1; d <= 1; d += 2)
          poly(
            [d * 163, -490, d * 96, -490, d * (150 + v * 5), -269, d * 117, -120, d * 180, -132],
            '#484985',
            '#26235a',
            4,
          );
      } else if (w === 1) {
        line([0, 40, 0, -193, -18, -223], '#142340', 8);
        line([-45, -185, 54, -206], mint, 3);
        box(45, -95, 165, 64, 12, '#2a1d5b', theme.edge, 4);
        text(i % 2 ? 'MIAU' : '24 H', 125, -61, 42, theme.edge);
      } else if (w === 2) {
        if (i % 2) {
          for (let j = -1; j <= 1; j++) {
            const x = j * 94,
              y = -240 + 48 * sin(i + j);
            line([x, -525, x, y - 43], ink, 8);
            oval(x, y, 46, 46, '#617595', ink, 6);
            oval(x, y, 36, 36, '#233558', '#9eaac0', 3);
          }
        } else {
          box(-66, -245, 132, 265, 12, '#c3c5d4', ink, 6);
          line([-65, -143, 65, -143], ink, 5);
          line([44, -116, 44, -65], ink, 8);
          burger(b, 156, -32, 1.45);
        }
      } else if (w === 3) {
        for (let j = 0; j < 3; j++)
          for (let d = 0; d < 3; d++) {
            const u = j * 92,
              l = -164 + j * 21 + d * 52;
            poly([u + v * 8, l - 65, u - 63, l + 48, u + 63, l + 48], d % 2 ? '#165976' : '#17395d');
            poly([u + v * 8, l - 65, u - 39, l + 5, u + 39, l + 5], '#d4fbff');
          }
      } else if (w === 4) {
        const u = (t * 0.59 + i * 1.81) % 1;
        for (let j = 0; j < 22; j++)
          oval(
            90 * cos((j * 2 * PI) / 22) * u,
            -238 + 90 * sin((j * 2 * PI) / 22) * u + 38 * u * u,
            3,
            5,
            j % 2 ? mint : gold,
          );
        c.beginPath();
        c.moveTo(-170, -72);
        c.bezierCurveTo(-60, -142, 220, -142, 340, -72);
        fill(null, ink, 14);
        fill(null, theme.edge, 3);
      } else if (w === 5) {
        box(-82, -183, 169, 52, 5, '#0d2941', gold, 4);
        text('Last Boarding', 2, -155, 25, gold);
        line([0, -130, 0, 64], ink, 12);
        box(95, -19, 119, 42, 5, '#f69d34', ink, 4);
        if (i % 2) {
          person(b, 'diana', 157, -19, t, 0.17);
          c.save();
          c.translate(153, 21);
          wheels(b, 39, -12, t * 9);
          c.restore();
        }
      } else if (w === 6) {
        line([-160, 20, -160, -195, 60, -195, 60, 40], ink, 46);
        line([-160, 20, -160, -195, 60, -195, 60, 40], '#288897', 33);
        for (let j = 0; j < 6; j++) oval(60, 10 - ((t * 74 + j * 36) % 201), 7, 9, mint);
      } else {
        c.translate(0, v * 80 - 110);
        c.rotate(i + t * 0.32);
        if (i % 2) can(b, 0, 0, 4);
        else sofa(b, 0, 0, 1.25);
      }
      c.restore();
    }
    c.globalAlpha = 1;
    if (!reduce)
      for (let i = 0; i < (w === 3 ? 96 : 24); i++) {
        const u = W / k,
          xx = (((i * 213.22 - x * 0.52 + t * 17) % u) + u) % u;
        if (i % 4 === 0 && abs(vx) > 870) {
          const yy = (i * 157 + t * 13) % 640;
          line([xx, yy, xx + vx * 0.022, yy], '#c5f8ff72', 1.5);
        } else
          oval(
            xx,
            (i * 157 + (w === 3 ? 65 : 13) * t) % 640,
            1 + (i % 3) * 0.5,
            1 + (i % 3) * 0.5,
            '#ffffffaa',
          );
      }
    c.restore();
  }
  function rail(b, r, theme, t) {
    const { c, fill, line, oval } = b;
    const elevated = ['loop', 'wall', 'high', 'mid', 'moving', 'bonus'].includes(r.kind),
      belt = ['belt', 'magnet'].includes(r.mat);
    const top =
      r.kind === 'bonus'
        ? gold
        : r.kind === 'moving'
          ? mint
          : { ice: '#a6eeff', belt: '#4bf1e7', sauce: '#ff5848', magnet: '#52f298', cable: '#6efefa' }[
              r.mat
            ] || theme.edge;
    const points = r.points,
      first = points[0],
      last = points.at(-1);
    if (!elevated) {
      const shade = c.createLinearGradient(0, 0, 0, 440);
      shade.addColorStop(0, theme.sky);
      shade.addColorStop(1, '#080d28');
      c.beginPath();
      for (const [x, y] of points) c.lineTo(x, y + 13);
      c.lineTo(last[0] + 1, 1650);
      c.lineTo(first[0] - 1, 1650);
      fill(shade);
      for (let s = 37; s < r.len; s += 102) {
        const q = Z.point(r, s);
        if (theme.mat === 'carpet') {
          line([q.x, q.y + 26, q.x, q.y + 490], theme.far + '31', 3);
          line([q.x + 9, q.y + 39, q.x + 9, q.y + 142], theme.far + '26', 2);
        } else if (theme.mat === 'snow') {
          b.poly(
            [q.x - 16, q.y + 18, q.x + 13, q.y + 18, q.x + 3, q.y + 64 + sin(q.x) * 27],
            theme.far + '77',
          );
        } else if (theme.mat === 'rubber') {
          line([q.x - 47, q.y + 19, q.x, q.y + 112, q.x + 47, q.y + 19], theme.far + '63', 7);
          oval(q.x, q.y + 111, 7, 7, theme.accent + '77');
        } else if (theme.mat === 'sauce') {
          for (let j = 0; j < 4; j++)
            b.box(q.x - 44 + (j % 2) * 51, q.y + 37 + j * 31, 51, 31, 0, theme.edge + '32');
        } else if (theme.mat === 'ice') {
          const a = 0.2 + sin(t * 2 + q.x) * 0.1;
          const y = q.y + 79 + 27 * cos(q.x);
          c.save();
          c.globalAlpha = a;
          b.poly(
            [
              q.x,
              y - 28,
              q.x + 7,
              y - 7,
              q.x + 19,
              y,
              q.x + 7,
              y + 7,
              q.x,
              y + 28,
              q.x - 7,
              y + 7,
              q.x - 19,
              y,
              q.x - 7,
              y - 7,
            ],
            milk,
          );
          c.restore();
        } else {
          line([q.x, q.y + 19, q.x, q.y + 92, q.x + 26, q.y + 118], theme.far + '42', 3);
          oval(q.x + 26, q.y + 118, 4, 4, theme.far + '71');
        }
      }
    }
    const organic = !belt && !r.tube && !['loop', 'wall', 'moving', 'bonus'].includes(r.kind);
    const textile = organic && theme.mat === 'carpet',
      roof = organic && theme.mat === 'cable';
    const size = textile || roof ? 37 : r.mat === 'cable' ? 16 : 29;
    // Tie long ledges into the room, viaduct or trestle behind them.
    if (organic && r.kind === 'high') {
      for (let s = 85; s < r.len; s += 305) {
        const p = Z.point(r, s);
        const y = p.y + 14;
        if (theme.mat === 'rubber' || theme.mat === 'belt') {
          line([p.x - 119, y, p.x, y + 200, p.x + 119, y], ink, 17);
          line([p.x - 119, y, p.x, y + 200, p.x + 119, y], theme.far, 10);
        } else if (roof || textile) {
          b.box(p.x - 28, y, 56, -y + 164, 6, roof ? '#604053' : '#703451', ink, 6);
          b.box(p.x - 18, y, 10, -y + 154, 4, '#f8b66477');
          b.box(p.x - 44, y, 88, 42, 9, roof ? '#a66647' : '#b55451', ink, 4);
        }
      }
    }
    c.beginPath();
    for (let i = 0; i < points.length; i++) {
      const e = r.edges[min(i, r.edges.length - 1)];
      c.lineTo(points[i][0] - (e.dy * size) / 2, points[i][1] + (e.dx * size) / 2);
    }
    fill(null, ink, size + 9);
    fill(null, theme.far, size + 1);
    fill(null, textile ? '#ffc26d' : roof ? '#ffbc76' : top, size - 4);
    fill(null, textile ? '#9e294e' : roof ? '#ae483f' : theme.sky, size - 10);
    c.lineCap = 'butt';
    c.setLineDash(
      belt ? [18, 18] : textile ? [8, 6] : roof ? [27, 5] : r.kind === 'high' ? [26, 6, 5, 6] : [13, 13],
    );
    c.lineDashOffset = belt ? -t * 154 : 0;
    fill(null, textile ? '#ffbd6d' : roof ? '#e66b46' : top, textile ? 3 : roof ? 18 : size - 12);
    c.setLineDash([]);
    c.lineCap = 'round';
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    fill(null, '#fff6d7', 3.5);
    if (textile || roof) {
      for (let s = 20; s < r.len; s += roof ? 32 : 86) {
        const q = Z.point(r, s);
        c.save();
        c.translate(q.x, q.y);
        c.rotate(Math.atan2(q.ty, q.tx));
        if (roof) {
          line([-13, 8, 10, 8, 15, 27], '#ffd597', 2);
          line([-15, 10, -10, 30, 14, 30], '#742d37', 3);
        } else {
          b.poly([-11, 18, 0, 7, 11, 18, 0, 29], '#ef8754', '#ffd680', 2);
          b.oval(0, 18, 4, 4, '#71244c');
        }
        c.restore();
      }
    }
    if (r.drive || r.kind === 'bonus') {
      for (let s = 80; s < r.len - 40; s += 185) {
        const q = Z.point(r, s);
        c.save();
        c.translate(q.x, q.y);
        c.rotate(Math.atan2(q.ty, q.tx));
        for (const x of [-9, 1]) line([x, 6, x + 6, 13, x, 20], milk, 4);
        c.restore();
      }
    }
  }
  function fish(b, x, y, s = 1, rare = false) {
    const { c, poly, oval, line } = b;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    const body = rare ? gold : '#67f3ed',
      trim = rare ? '#9d4519' : '#173776';
    poly([-6, 0, -17, -9, -17, 9], body, trim, 2);
    oval(1, 0, 12, 8, body, trim, 2);
    oval(1, -3, 8, 3, rare ? '#fff39a' : milk);
    oval(7, -1, 1.8, 2, ink);
    line([-4, -3, -1, 1, -4, 4], rare ? '#f59317' : '#1899be', 1.8);
    c.restore();
  }
  function can(b, x, y, s = 1) {
    const { c, box, oval } = b;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    box(-17, -17, 34, 36, 5, '#ffba2c', ink, 2);
    box(-16, -10, 32, 23, 2, '#e65a32');
    oval(0, -16, 17, 5, milk, ink, 2);
    oval(0, -16, 7, 2, null, '#e19413', 2);
    fish(b, 1, 1, 0.77);
    c.restore();
  }
  function sofa(b, x, y, s) {
    const { c, box, line } = b;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    box(-90, -78, 180, 74, 21, '#704581', ink, 5);
    for (let j = -1; j <= 1; j++) box(j * 54 - 26, -64, 52, 51, 10, '#b76899', ink, 2);
    box(-90, -33, 180, 37, 11, '#e1849e', ink, 4);
    for (const d of [-1, 1]) {
      box(d * 88 - 14, -48, 28, 58, 10, '#a8598a', ink, 4);
      line([d * 76, 9, d * 77, 17], ink, 8);
    }
    c.restore();
  }
  function burger(b, x, y, s = 1) {
    const { c, box, oval } = b;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    box(-52, -15, 104, 20, 9, '#ed812b', ink, 3);
    box(-55, -29, 110, 17, 8, '#713442', ink, 3);
    box(-59, -37, 118, 10, 5, '#99d843', ink, 3);
    box(-52, -62, 104, 29, [29, 29, 5, 5], '#ffb24f', ink, 3);
    for (let i = -3; i < 4; i++) oval(i * 11, -49 + sin(i * 3.7) * 5, 3, 1.5, milk);
    c.restore();
  }
  function person(b, id, x, y, t, run = 0) {
    const { c, box, line, oval } = b;
    c.save();
    c.translate(x, y);
    const cloth = id === 'martin' ? '#6494dd' : id === 'lara' ? '#ff826d' : '#ab72df';
    const a = sin(t * 13) * run;
    for (let i of [-1, 1]) {
      line([i * 9, -45, i * 12 + i * a * 21, -5], ink, 17);
      line([i * 9, -45, i * 12 + i * a * 21, -5], cloth, 10);
      oval(i * 13 + i * a * 21, -4, 13, 6, milk, ink, 2);
    }
    box(-22, -83, 44, 48, 12, cloth, ink, 4);
    for (let i = -16; i <= 16; i += 8) line([i, -77, i, -41], milk, 2);
    for (let i of [-1, 1]) line([i * 19, -74, i * 33 - a * 18, -51 + a * 10], cloth, 13);
    face(b, id, 3 + a * 6, -103 + abs(a) * 7, 65);
    c.restore();
  }
  function wheels(b, w, y, a) {
    for (const d of [-1, 1]) {
      const x = d * w;
      b.oval(x, y, 12, 12, ink);
      b.oval(x, y, 7, 7, '#91a5be');
      b.line([x - cos(a) * 5, y - sin(a) * 5, x + cos(a) * 5, y + sin(a) * 5], ink, 3);
    }
  }
  function enemy(b, o, t) {
    const { c, oval, line, box, poly, text } = b,
      { x, y, a, w, h } = Z.pose(o, t);
    c.save();
    c.translate(x, y);
    const bob = sin(a * 2) * 3;
    if (o.name === 'plant') {
      if (o.gone) c.rotate(min(1.5, (t - o.brokenAt) * 6));
      for (let i = -2; i <= 2; i++)
        oval(i * 9, -49 + bob, 9, 26, i % 2 ? '#29bb84' : '#7eed98', ink, 2, i * 0.39);
      poly([-21, -31, 21, -31, 16, 0, -16, 0], '#ff7944', ink, 3);
    } else if (o.name === 'lara') {
      person(b, 'lara', 39, 0, t);
      box(-28, -h, 50, h, 5, '#a55044', ink, 4);
      oval(6, -h / 2, 4, 4, gold);
    } else if (o.name === 'dog' || o.name === 'mouse') {
      const dog = o.name === 'dog',
        color = dog ? '#b66539' : '#afbeda';
      for (const d of [-1, 1]) line([d * 15, -17, d * 15 + bob * 3, -4], color, 8);
      line([12, -17, 34, -21 + bob * 2, 40, -34], ink, 4);
      oval(5, -19, 23, 14, color, ink, 3);
      oval(-16, -h + 9, 17, 17, color, ink, 3);
      oval(-7, -h - 1 + bob, 8, dog ? 15 : 8, dog ? '#743e34' : '#ed87b3', ink, 2);
      oval(-24, -h + 7, 4, 5, milk);
      oval(-25, -h + 7, 2, 3, ink);
      oval(-33, -h + 15, 6, 5, ink);
      if (!dog) {
        line([6, -29, 6, -44], ink, 2);
        oval(6, -46, 4, 4, red);
      }
    } else if (['arm', 'press', 'wheel', 'lift', 'crane'].includes(o.name)) {
      if (o.name === 'wheel') line([0, -15, -100 * cos(a * 0.6), -85 * sin(a * 0.6)], ink, 9);
      else line([0, -h, 0, -490], ink, 14);
      box(-w, -h, w * 2, h, 7, o.name === 'press' ? red : gold, ink, 4);
      for (let i = -w + 6; i < w - 12; i += 22) line([i, -6, i + 10, -h + 6], ink, 6);
      if (o.name === 'arm') for (const d of [-1, 1]) line([d * 40, -8, d * (28 + bob), 11], red, 10);
    } else {
      wheels(b, w * 0.62, -9, a * 4);
      box(-w, -h + bob, w * 2, h - 8, 10, o.name === 'vac' ? '#d63e65' : '#789abb', ink, 4);
      if (o.name === 'cart') {
        for (let j = -26; j < 28; j += 13) line([j, -40, j, -20], ink, 3);
        line([w, -40, w + 14, -60], ink, 6);
      } else if (o.name === 'feed') can(b, 0, -h - 10 + bob);
      else if (o.name === 'vac') line([-10, -h, -20, -72, -53, -55, -58, -8, -72, -8], ink, 10);
      box(-w + 5, -h + 6 + bob, w * 2 - 10, 12, 6, ink);
      for (const d of [-1, 1]) oval(d * 8, -h + 12 + bob, 4, 3, red);
    }
    c.restore();
  }
  Object.assign(Z, {
    pictures,
    background,
    person,
    rail,
    enemy,
    can,
    sofa,
    burger,
    fish,
    face,
    wheels,
    ink,
    mint,
    gold,
    red,
    milk,
  });
})();
