(() => {
  const Z = globalThis.Zoomies;
  const { ink, mint, gold, red, milk, clamp } = Z;
  const { sin, cos, PI, abs, min, max } = Math;
  function polyFlame(b, x, y, t) {
    b.poly([x - 12, y, x + 12, y, x, y + 52 + sin(t * 35) * 11], mint, ink, 3);
    b.poly([x - 6, y, x + 6, y, x, y + 28 + sin(t * 35) * 5], milk);
  }
  function boss(b, m, x, y, t) {
    const { c, box, oval, line, text } = b,
      w = m.level.world;
    c.save();
    c.translate(x, y);
    if (w === 7) {
      c.rotate(-0.09 * (m.boss.damage || 0));
      c.scale(1.32, 1.32);
      for (const d of [-1, 1]) {
        const joint = sin(t * 4 + d) * 16;
        line([d * 62, -94, d * 102, -112 + joint, d * 130, -80 + joint], ink, 19);
        line([d * 62, -94, d * 102, -112 + joint, d * 130, -80 + joint], '#9ab5e8', 10);
        oval(d * 102, -112 + joint, 13, 13, gold, ink, 4);
        for (const j of [-1, 1]) line([d * 130, -80 + joint, d * 144, -66 + joint + j * 19], red, 9);
        oval(d * 130, -80 + joint, 11, 11, '#d5def3', ink, 4);
      }
    }
    if (w === 0) {
      c.scale(1.45, 1.45);
      Z.person(b, 'martin', 0, 0, t, 1);
      text('TED!', -12, -162 + sin(t * 6) * 8, 30, gold, 'Display', 'center', 4);
    } else if (w === 1) {
      Z.person(b, 'diana', 0, -24, t, 0.2);
      Z.wheels(b, 49, -23, t * 19);
      box(-63, -62, 123, 34, 13, red, ink, 5);
      line([49, -25, 39, -85, 16, -85], ink, 8);
      oval(52, -61, 14, 10, milk);
    } else if (w === 3) {
      c.translate(0, -109);
      c.rotate(t * 5);
      oval(0, 0, 109, 109, '#e4faff', ink, 5);
      for (let j = 0; j < 13; j++) oval(cos(j * 2.4) * j * 7, sin(j * 2.4) * j * 7, 11, 8, '#acd2ec');
    } else {
      if (w === 7) {
        for (const d of [-1, 1]) polyFlame(b, d * 53, -25, t);
      } else Z.wheels(b, 58, -15, t * 9);
      const color = [0, 0, '#ed7a36', 0, '#d0275f', '#edb037', '#6a7bb8', '#ba4fa8'][w];
      if (w === 6) {
        box(-66, -170, 118, 110, 53, '#536396', ink, 8);
        for (let d = -1; d <= 1; d++) line([-47, -137 + d * 10, 30, -137 + d * 10], ink, 4);
      }
      if (w === 2) {
        for (const d of [-1, 1]) {
          const h = 33 + sin(t * 6) * 15;
          line([d * 65, -74, d * 98, -74, d * 98, -h], ink, 18);
          box(d * 98 - 19, -h, 38, 18, 5, gold, ink, 3);
        }
      }
      const enamel = c.createLinearGradient(0, -129, 0, -22);
      enamel.addColorStop(0, milk);
      enamel.addColorStop(0.13, color);
      enamel.addColorStop(0.78, color);
      enamel.addColorStop(1, '#563563');
      box(-78, -126, 156, 107, 21, enamel, ink, 7);
      for (const d of [-1, 1]) oval(d * 66, -42, 4, 4, milk, ink, 2);
      if (w === 7) {
        box(-43, -52, 86, 26, 11, ink);
        for (let j = 0; j < 3; j++) oval(-24 + j * 24, -39, 7, 7, j < (m.boss.damage || 0) ? '#3c3045' : gold);
      }
      if (w === 2) {
        Z.burger(b, 0, -124, 1.35);
        for (let j = 0; j < 3; j++) oval(-28 + 28 * j, -44, 7, 7, j < m.boss.count ? mint : red, ink, 2);
      }
      if (w === 4) for (const d of [-1, 1]) Z.face(b, d < 0 ? 'martin' : 'lara', d * 34, -138, 64);
      if (w === 5)
        for (let i = 0; i < 3; i++) box(-54 + i * 4, -146 - i * 23, 108, 23, 7, i % 2 ? mint : red, ink, 3);
      if (w === 6) {
        line([50, -67, 99, -94, 127, -19, 176, -19], ink, 27);
        text('9000', 0, -45, 28, gold);
      }
      if (w === 7) Z.can(b, 0, -163, 2.4);
      box(-59, -107, 118, 42, 13, ink);
      for (const d of [-1, 1]) line([d * 17, -76, d * 46, -92 + sin(t * 4) * 6], red, 9);
    }
    c.restore();
  }
  function things(b, m, o, t) {
    const { c, line, oval, box, poly, text } = b,
      w = m.level.world;
    if (o.gone && !(o.name === 'plant' && t - o.brokenAt < 2)) return;
    if (o.kind === 'enemy' || o.kind === 'machine') {
      Z.enemy(b, o, t);
      return;
    }
    const { x, y } = o;
    const bob = sin(t * 4 + o.id) * 3;
    c.save();
    c.translate(x, y);
    switch (o.kind) {
      case 'fish':
        Z.fish(b, 0, bob, 1.04 + 0.1 * cos(t * 5 + o.id));
        break;
      case 'c':
        Z.can(b, 0, bob);
        break;
      case 'y':
        oval(0, bob, 16, 16, '#e8518f', ink, 2);
        for (let j = 0; j < 4; j++) oval(0, bob, 7, 15, null, '#ffadd0', 2, j * 1.1);
        line([7, 13, 22, 17, 32, 14], '#e8518f', 3);
        break;
      case 'n':
        for (let j = -1; j < 2; j++) oval(j * 9, bob, 7, 16, '#71ff8b', ink, 2, j * 0.64);
        break;
      case 'p':
        c.rotate(-0.19);
        box(-18, -20 + bob, 36, 42, 2, '#ffffff', ink, 2);
        box(-15, -17 + bob, 30, 30, 0, '#826cbe');
        Z.face(b, ['ted', 'martin', 'diana', 'lara'][m.level.id % 4] || 'ted', 0, bob - 2, 27);
        break;
      case 'check':
        line([0, 0, 0, -109], ink, 9);
        line([0, 0, 0, -109], milk, 4);
        poly([0, -108, 77, -103 + bob, 64, -84, 77, -70 + bob, 0, -70], m.check?.x >= x ? mint : red, ink, 3);
        text('SAVE', 34, -88, 19, ink);
        break;
      case 'secret':
        if (abs(m.p.x - x) > 345 || m.p.y < y - 130) {
          box(-171, -165, 342, 163, 54, '#171537ed', ink, 5);
          text('?', 0, -82, 67, gold);
        } else {
          box(-171, -165, 342, 163, 54, '#432659be', mint, 5);
          text('Versteck', 0, -127, 24, mint);
        }
        break;
      case 'spring':
        if (w === 2) Z.burger(b, 0, -6, 0.87);
        else {
          Z.sofa(b, 0, -6, 0.64);
          box(-48, -29, 96, 22, 11, mint, ink, 3);
        }
        break;
      case 'rope': {
        const r = m.rope?.o === o ? m.p : null;
        line([-185, o.top - y, 185, o.top - y], ink, 6);
        for (let i = -2; i <= 2; i += 4) box(i * 58 - 24, o.top - y, 48, 58, 6, i < 0 ? milk : red);
        const a = r ? r.x - x : sin(t * 2) * 48,
          d = r ? r.y - y - 32 : 14;
        line([0, o.top - y, a, d], gold, 5);
        oval(a, d, 17, 17, null, gold, 5);
        break;
      }
      case 'lift':
        box(-62, -43 * sin(t * 3), 124, 16, 7, mint, ink, 3);
        break;
      case 'portal':
      case 'exit':
        box(-48, -115, 96, 115, [48, 48, 0, 0], ink, mint, 6);
        for (let i = 0; i < 3; i++) oval(0, -51, (t * 26 + 15 * i) % 45, 46, null, '#bb77ff', 3);
        break;
      case 'field':
        for (let i = 0; i < 22; i++) {
          const u = (61 * i + t * 240) % o.size,
            v = -260 + ((((i * 137 - t * 45) % 330) + 330) % 330);
          line([u, v, u + (o.wind ? 46 : 0), v - (o.wind ? 0 : 33)], '#befcff8a', 3);
        }
        break;
      case 'bossTarget': {
        const q = m.targetPose(o);
        c.translate(q.x - x, 0);
        if (w === 0 || w === 3) {
          box(-9, -57, 18, 57, 4, ink);
          text('!', 0, -64, 36, gold);
        }
        if (w === 2) {
          box(-36, -21, 72, 21, 8, mint, ink, 4);
          text('ROLL', 0, -45, 24, mint, 'Display', 'center', 5);
        }
        if (w === 1 || w === 6) {
          box(-31, -q.h, 62, q.h, 5, red, ink, 4);
          line([-22, -q.h + 9, 22, -9], milk, 7);
        }
        if (w === 4) {
          Z.wheels(b, 35, -10, t * 8);
          box(-57, -52, 114, 36, 9, red, ink, 4);
          box(-45, -44, 90, 9, 3, gold);
          for (let j = -1; j <= 1; j++) box(j * 33 - 11, -64, 22, 14, 5, ink);
        }
        if (w === 5) {
          line([0, 0, 0, -142], ink, 7);
          box(-52, -148, 104, 41, 5, gold, ink, 3);
          text('GATE ' + (o.index + 1), 0, -127, 25, ink);
        }
        if (w === 7) {
          oval(0, -22, 24, 24, '#eb9561', ink, 3);
          Z.fish(b, 0, -23);
        }
        break;
      }
      default:
        oval(0, bob, 21, 21, ink, mint, 3);
        text(o.kind, 0, bob, 32, gold);
    }
    c.restore();
  }
  class Effects {
    constructor() {
      this.pool = Array.from({ length: 172 }, () => ({ life: 0 }));
      this.next = 0;
      this.last = 0;
    }
    add(x, y, vx, vy, life, color, shape = 'spark') {
      Object.assign(this.pool[this.next++ % this.pool.length], { x, y, vx, vy, life, max: life, color, shape });
    }
    burst(x, y, n, color) {
      for (let j = 0; j < n; j++)
        this.add(x, y, cos(j * 2.4) * (80 + j * 7), sin(j * 2.4) * 180 - 110, 0.32 + 0.03 * j, color);
    }
    draw(b, p, t, dt, reduced) {
      if (!reduced && t - this.last > 0.026) {
        this.last = t;
        if (p.zoom || p.dash) {
          this.add(p.x, p.y - 15, -p.vx * 0.12, 0, 0.21, mint, 'trail');
          if (p.rail) this.add(p.x, p.y, 0, 0, 0.44, gold, 'paw');
          this.add(p.x, p.y - 29, -123, 100 * sin(t * 122), 0.38, milk);
        }
        if (p.brake || p.slide) this.add(p.x, p.y, 0, 0, 0.41, '#fcac71', 'scratch');
        if (p.rail && abs(p.v) > 460) this.add(p.x, p.y, -p.face * 99, -80, 0.28, '#ddd5ff', 'dust');
      }
      for (const a of this.pool)
        if (a.life > 0) {
          a.life -= dt;
          a.x += a.vx * dt;
          a.y += a.vy * dt;
          b.c.globalAlpha = clamp(a.life / a.max, 0, 1);
          if (a.shape === 'trail') b.oval(a.x, a.y, 42, 13, '#67fff976');
          else if (a.shape === 'paw') {
            b.oval(a.x, a.y, 6, 5, mint);
            for (let i = -1; i <= 1; i++) b.oval(a.x + i * 5, a.y - 7, 2, 2, mint);
          } else if (a.shape === 'scratch')
            for (let i = 0; i < 3; i++) b.line([a.x - 23, a.y + i * 4, a.x, a.y + i * 4], a.color, 1.6);
          else if (a.shape === 'dust') b.oval(a.x, a.y, 6, 5, a.color);
          else {
            b.line([a.x, a.y, a.x + a.vx * 0.03, a.y + a.vy * 0.03], a.color, 3);
            a.vy += dt * 430;
          }
        }
      b.c.globalAlpha = 1;
    }
  }
  function paint(b, m, cam, W, H, t, dt, fx, reduce, ghost) {
    const { c, box, line, oval, text } = b,
      p = m.p,
      w = m.level.world,
      map = m.map;
    const scale = W / cam.width,
      half = cam.width * 0.5,
      left = cam.x - half,
      right = cam.x + half;
    Z.background(b, w, W, H, cam.x, cam.y, t, reduce, m.level.id % 4);
    c.save();
    c.translate(W / 2, H / 2);
    c.scale(scale, scale);
    c.translate(-cam.x, -cam.y);
    if (w === 0 && left < 500) Z.sofa(b, -94, -12, 1.3);
    for (const r of map.rails) if (r.left < right + 50 && r.right > left - 50) Z.rail(b, r, map.theme, t);
    for (const { x, y, w, h, kind, gone } of map.boxes)
      if (!gone && x < right + 100 && x > left - 100) {
        box(x, y, w, h, 5, kind === 'gate' ? red : '#d78549', ink, 4);
        line([x + 5, y + 6, x + w - 5, y + h - 6], milk, 4);
        line([x + w - 5, y + 6, x + 5, y + h - 6], milk, 4);
      }
    for (const o of map.marks)
      if (o.x > left - 150 && o.x < right + 150) {
        const tw = o.label.length * 10 + 30;
        line([o.x, 0, o.x, o.y - 130], ink, 6);
        box(o.x - tw / 2, o.y - 152, tw, 43, 10, ink, map.theme.accent, 2);
        text(o.label, o.x, o.y - 129, 22, milk);
      }
    // Draw the recess before its pickups.
    for (const o of map.items)
      if (o.kind === 'secret' && o.x < right + 200 && o.x > left - 200) things(b, m, o, t);
    for (const o of map.items)
      if (o.kind !== 'secret' && o.x < right + 320 && o.x + (o.size || 0) > left - 320) {
        if (o.lane === 'low' && (o.kind === 'y' || o.kind === 'p') && (p.y < o.y - 108 || abs(o.x - p.x) > 345))
          continue;
        things(b, m, o, t);
      }
    for (const s of m.shots)
      if (!s.hit) {
        line([s.x - 45, s.y + 22, s.x, s.y], gold, 8);
        oval(s.x, s.y, 22, 22, '#b25936', ink, 3);
        Z.fish(b, s.x, s.y);
      }
    for (const f of m.drops) if (f.age < 3.7 || sin(t * 45) > 0) Z.fish(b, f.x, f.y);
    if (m.boss && !m.boss.won) {
      const chasing = [0, 1, 3, 6].includes(w);
      boss(
        b,
        m,
        chasing ? max(left + 58, m.boss.x) : w === 7 ? p.x + 270 : right - 110,
        chasing ? 0 : w === 7 ? -91 + sin(t * 4) * 13 : -160 + sin(t * 4) * 19,
        t,
      );
    }
    if (right > map.goal - 140) {
      line([map.goal, 0, map.goal, -226], ink, 12);
      box(map.goal - 60, -247, 120, 53, 8, gold, ink, 5);
      text('Ziel', map.goal, -219, 38, ink);
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 2; j++) box(map.goal + j * 21, -192 + 21 * i, 21, 21, 0, (i + j) % 2 ? milk : ink);
    }
    const g = ghost?.[Math.floor(m.time * 20)];
    if (g) {
      c.globalAlpha = 0.36;
      Z.ted(b, { ...p, x: g[0], y: g[1], angle: g[2] / 100, face: g[3] }, t, 1.15);
      c.globalAlpha = 1;
    }
    if (p.rail) {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.angle);
      oval(0, 1, 32, 6, '#060c25aa');
      c.restore();
    }
    fx.draw(b, p, t, dt, reduce);
    if (p.safe && sin(t * 33) < 0) c.globalAlpha = 0.55;
    Z.ted(b, p, t, 1.22);
    c.globalAlpha = 1;
    for (const r of map.rails)
      if (r.tube && r.left < right && r.right > left) {
        c.beginPath();
        for (const [x, y] of r.points) c.lineTo(x, y - 34);
        b.fill(null, '#7ceaf541', 69);
        c.beginPath();
        for (const [x, y] of r.points) c.lineTo(x, y - 69);
        b.fill(null, ink, 12);
        b.fill(null, w === 3 ? milk : mint, 6);
        for (let n = 0; n <= 10; n++) {
          const q = Z.point(r, (r.len * n) / 10);
          line([q.x, q.y, q.x, q.y - 69], '#95ffff88', n % 10 ? 4 : 14);
        }
      }
    if (p.charge) {
      box(p.x - 35, p.y - 81, 70, 10, 4, ink);
      box(p.x - 34, p.y - 80, 68 * p.charge, 8, 4, mint);
    }
    c.restore();
    if (!reduce && (p.zoom || abs(p.v) > 1200))
      for (let i = 0; i < 22; i++) {
        const X = W * (1 - ((t * 1.7 + i * 0.37) % 1)),
          Y = (H * ((i * 197) % 83)) / 83;
        if (Y < H * 0.28 || Y > H * 0.79) line([X, Y, X + W * 0.09, Y], p.zoom ? '#65fff9aa' : '#ffffff44', 2);
      }
  }
  function film(b, W, H, t, end) {
    const { c, box, oval, text, line } = b;
    Z.background(b, 0, W, H, 0, 0, t, false);
    box(0, 0, W, H, 0, '#090d3480');
    const s = min(W / 880, H / 526);
    c.save();
    c.translate(W / 2, H * 0.58);
    c.scale(s, s);
    if (end) {
      for (let j = 0; j < 17; j++) {
        c.save();
        c.translate(sin(j * 3.7) * 362, 99 + cos(j * 5) * 40);
        c.rotate(j);
        box(-29, -17, 58, 34, 8, j % 2 ? '#e6728a' : milk, ink, 3);
        c.restore();
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = [-299, 235, 342][i],
        y = i === 0 ? 0 : -50;
      if (end) {
        Z.person(b, ['martin', 'diana', 'lara'][i], x, y + 69 + i * 12, t);
        if (!i) text('…', x, -79, 44);
      } else {
        c.save();
        c.translate(x, y + sin(t * 2 + i) * 3);
        box(-59, -25, 118, 67, 22, '#c997b9', ink, 4);
        Z.face(b, ['martin', 'diana', 'lara'][i], 0, -18, 66);
        for (const d of [-1, 1]) {
          oval(d * 11, -12, 8, 5, '#ca9981');
          line([d * 16, -12, d * 11, -10, d * 6, -12], ink, 2);
        }
        box(-60, -2, 120, 66, 20, i ? '#67598e' : '#4669a1', ink, 4);
        text('z Z', 9, -86 + 7 * sin(t * 2), 32, milk);
        c.restore();
      }
    }
    Z.sofa(b, 0, 75, 1.81);
    box(-86, -212, 172, 64, 8, ink, '#65769e', 3);
    text(end ? '03:24' : '03:17', 0, -176, 48, mint, 'monospace');
    const a = min(1, t / 3) * PI * 4;
    Z.ted(
      b,
      {
        x: end ? cos(a) * 42 : 0,
        y: 17 + (end ? sin(a) * 10 : 0),
        v: end && t < 3 ? 196 : 0,
        face: end && sin(a) > 0 ? -1 : 1,
        angle: 0,
        rail: true,
        idle: end ? (t < 3 ? 0 : 11) : t < 2.4 ? 11 : t < 2.8 ? 8 : 0,
        steps: t * 116,
        look: t < 3.5 ? -1 : 1,
        bigEyes: true,
        charge: !end && t > 3,
      },
      t,
      2.64,
    );
    c.restore();
    if (!end && t > 4.2) {
      text('MISSION', W / 2, H * 0.77, 28 * s, mint, 'Display', 'center', 4);
      text('„RENN.“', W / 2, H * 0.88, 76 * s, milk, 'Display', 'center', 7);
    }
    if (end && t > 3.3)
      text(
        'Sieben ganz normale Minuten im Leben eines Katers.',
        W / 2,
        H * 0.85,
        32 * s,
        milk,
        'Display',
        'center',
        5,
      );
  }
  Object.assign(Z, { paint, film, Effects });
})();
