(() => {
  const Z = globalThis.Zoomies;
  const { ink, mint, gold, red, milk, clamp } = Z;
  const { sin, cos, PI, abs, min, max } = Math;
  function polyFlame(b, x, y, t) {
    b.poly([x - 12, y, x + 12, y, x, y + 52 + sin(t * 35) * 11], mint, ink, 3);
    b.poly([x - 6, y, x + 6, y, x, y + 28 + sin(t * 35) * 5], milk);
  }
  function boss(b, m, t) {
    const { c, box, oval, line, text } = b,
      w = m.level.world;
    const { x, y, angle, scale, core } = m.bossPose();
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);
    if (w === 7) {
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
      const flap = 9 * sin(t * 10);
      b.poly([17, -65, 54, -86 + flap, 90, -79, 87, -17 + flap, 40, -31, 17, -20], '#7659cc', ink, 4);
      for (let i = 0; i < 3; i++) line([34, -49 + i * 8, 56, -61 + i * 8 + flap, 87, -56 + i * 8], milk, 3);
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
          line([d * 96, -h + 21, d * 119, -22, d * 101, -27, d * 124, -8], mint, 5);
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
        for (let j = 0; j < 3; j++)
          oval(-24 + j * 24, -39, 7, 7, j < (m.boss.damage || 0) ? '#3c3045' : gold);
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
    if (w === 7) {
      const { x: cx, y: cy, radius: r } = core;
      oval(cx, cy, r + 7, r + 7, ink, mint, 3);
      oval(cx, cy, r, r, m.boss.damage === 3 ? red : gold, milk, 3);
      for (let i = 0; i < 3; i++)
        oval(
          cx + 9 * sin(i * 2.094 + t * 4),
          cy + 9 * cos(i * 2.094 + t * 4),
          5,
          10,
          '#299773',
          ink,
          2,
          -t * 4 - i * 2.094,
        );
      oval(cx, cy, 5, 5, milk);
    }
  }
  function property(b, o, t) {
    const { c, box, oval, line, poly, text } = b;
    const age = o.gone ? t - o.brokenAt : 0;
    if (o.name !== 'dishes') c.rotate(min(1.49, age * 7));
    switch (o.name) {
      case 'chair':
        Z.sofa(b, 0, -8, 0.69);
        break;
      case 'vase':
        if (!age) {
          for (const i of [-1, 0, 1]) {
            line([0, -44, i * 15, -64 - i * 5], mint, 3);
            oval(i * 15, -64 - i * 5, 9, 8, i ? red : gold, ink, 2);
          }
          poly([-15, -51, 15, -51, 10, -41, 23, -23, 16, -3, -16, -3, -23, -23, -10, -41], milk, ink, 3);
          line([-19, -24, 0, -16, 19, -24], '#4062cf', 6);
        } else
          for (let i = -3; i <= 3; i++) {
            const x = i * min(age * 140, 23),
              y = -min(19, abs(i * 5)) * abs(sin(age * 10)) * max(0, 1 - age);
            poly([x - 8, y, x - 4, y - 14, x + 8, y - 3], milk, ink, 2);
          }
        break;
      case 'dishes':
        for (let i = 0; i < 6; i++) {
          c.save();
          const dt = max(0, age - i * 0.035);
          c.translate(
            min(dt * 145, 66) * (1 + (i % 3)) * 0.5,
            -6 - 8 * i + min(8 * i, dt * dt * 640) - sin(min(PI, dt * 9)) * 47,
          );
          c.rotate(min(1.5, dt * 4) * (i % 2 ? 1 : -1));
          oval(0, 0, 29, 7, milk, '#31468c', 3);
          c.restore();
        }
        break;
      case 'tv':
        line([-23, -2, 0, -19, 23, -2], ink, 9);
        box(-41, -78, 82, 65, 5, '#4f5084', ink, 4);
        box(-35, -72, 70, 48, 3, age ? '#181741' : '#6fcbed', ink, 3);
        if (age) line([-27, -72, -9, -57, -17, -51, 3, -43, 16, -61, 25, -40, 35, -31], milk, 3);
        else {
          Z.fish(b, 0, -47, 1.35);
          text('•', 29, -20, 13, mint);
        }
        break;
      case 'plant':
        for (let i = -2; i <= 2; i++)
          oval(i * 9, -48, 9, 26, i % 2 ? '#29bb84' : '#7eed98', ink, 2, i * 0.39);
        poly([-21, -31, 21, -31, 16, 0, -16, 0], '#ff7944', ink, 3);
    }
  }
  function booster(b, o, t, reduced) {
    const { c, box, line, poly, oval } = b;
    const color = o.roll ? gold : mint;
    const fired = t - (o.fired ?? -1) < 0.32;
    c.rotate(o.angle);
    box(-76, -8, 152, 32, 8, ink, ink, 5);
    box(-73, -7, 146, 29, 6, o.roll ? '#b04a25' : '#137997', color, 3);
    box(-68, -4, 136, 21, 4, '#151944');
    for (let j = 0; j < 5; j++) {
      const x = -40 + j * 21;
      const hot = fired || (!reduced && Math.floor(t * 11) % 5 === j);
      poly([x, -2, x + 10, -2, x + 19, 6, x + 10, 15, x, 15, x + 9, 6], hot ? milk : color);
    }
    // A circular arrow distinguishes the rolling lane without relying on colour.
    if (o.roll) {
      oval(-55, 6, 15, 15, ink, color, 2);
      c.beginPath();
      c.arc(-55, 6, 8, 0.4, PI * 1.87);
      b.fill(null, color, 3.5);
      poly([-53, 2, -45, -3, -45, 6], color);
    } else {
      poly([-57, -3, -48, -3, -55, 5, -48, 5, -62, 17, -58, 8, -64, 8], color);
    }
    line([-63, -8, 62, -8], fired ? milk : color, 3);
    for (let j = 0; j < 3; j++) {
      const x = -51 + 47 * j;
      const h = reduced ? 4 : (fired ? 32 : 11) * (0.65 + 0.35 * sin(t * 15 + j * 2));
      if (fired) line([x, -12, x + 9, -12 - h, x + 18, -12], color, 3);
      else line([x, 19, x + 18, 19], milk, 2);
    }
  }
  function star(b, o, t, reduced) {
    const { c, line, oval, poly } = b;
    const glow = reduced ? 0 : sin(t * 7 + o.id * 0.9);
    oval(0, 0, 34 + glow * 2, 34 + glow * 2, '#ee62ff36');
    oval(0, 0, 26, 26, '#321547a8', ink, 7);
    oval(0, 0, 26, 26, null, '#fb83fa', 4);
    c.rotate(glow * 0.18);
    poly([0, -19, 5, -7, 18, -6, 9, 3, 11, 16, 0, 10, -11, 16, -9, 3, -18, -6, -5, -7], gold, ink, 3);
    poly([0, -15, 2, -4, -10, -4, -4, -6], milk);
    line([16, -24, 16, -34], milk, 2.6);
    line([11, -29, 21, -29], milk, 2.6);
  }
  function rollGate(b, gate, active, t, reduced) {
    const { c, box, line, poly, oval, text } = b;
    const { x, y, w, h } = gate;
    const color = active ? mint : gold;
    c.save();
    c.translate(x, y);
    // The back wall and legs sit behind Ted. The striped lip is the collision edge.
    box(5, h - 5, w - 10, -y - h + 5, 0, '#111338a8');
    for (const u of [10, w - 28]) {
      box(u, h - 6, 18, -y - h + 6, 2, '#54527d', ink, 4);
      line([u + 5, h + 5, u + 5, -y - 7], '#afbde5', 3);
      box(u - 5, -y - 13, 28, 12, 3, ink);
    }
    for (let j = 0; j < 3; j++) {
      const u = 49 + 29 * j;
      const hot = reduced || active || Math.floor(t * 8) % 3 === j;
      line([u, h + 22, u + 16, h + 38, u, h + 54], hot ? color : '#9385a7', 6);
    }
    box(0, 0, w, h, 7, ink, ink, 5);
    box(3, 3, w - 6, h - 8, 5, active ? '#187587' : '#b63357', color, 3);
    box(7, 8, w - 14, 29, 5, '#19183a');
    text('ROLL', w / 2, 23, 27, milk);
    for (const u of [24, w - 24]) {
      oval(u, 22, 11, 11, color);
      line([u - 6, 20, u, 26, u + 6, 20], ink, 3);
    }
    for (let u = 6; u < w - 14; u += 21) poly([u, 43, u + 11, 43, u + 18, h - 3, u + 7, h - 3], color);
    c.restore();
  }
  function things(b, m, o, t, reduced) {
    const { c, line, oval, box, poly, text } = b,
      w = m.level.world;
    if (o.gone && !((o.kind === 'prop' || o.name === 'plant') && t - o.brokenAt < 2)) return;
    if (o.kind === 'enemy' || o.kind === 'machine') {
      Z.enemy(b, o, t);
      return;
    }
    const { x, y } = o;
    const bob = sin(t * 4 + o.id) * 3;
    c.save();
    c.translate(x, y);
    switch (o.kind) {
      case 'launch':
        for (let i = 0; i < 3; i++) {
          const y = 5 - i * 10;
          line([-19, y, 0, y - 9, 19, y], ink, 10);
          line([-19, y, 0, y - 9, 19, y], i === 2 ? milk : mint, 5);
        }
        break;
      case 'booster':
        booster(b, o, t, reduced);
        break;
      case 'star':
        star(b, o, t, reduced);
        break;
      case 'prop':
        property(b, o, t);
        break;
      case 'gold':
        oval(0, bob, 26, 26, '#ff98242b', gold, 3);
        for (let i = 0; i < 4; i++) {
          const a = (i * PI) / 2 + t * 2,
            u = cos(a) * 30,
            v = sin(a) * 30;
          box(u - 2, v - 6, 4, 12, 0, milk);
          box(u - 6, v - 2, 12, 4, 0, milk);
        }
        Z.fish(b, 0, bob, 1.42, true);
        break;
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
      case 'pad':
        box(-53, -11, 106, 17, 3, ink, mint, 2);
        for (let i = -2; i <= 2; i++)
          line(
            [i * 19 - 4, -9, i * 19 + 4, -3, i * 19 - 4, 3],
            (Math.floor(t * 14) + i) % 5 ? mint : gold,
            4,
          );
        break;
      case 'catapult': {
        const kick = max(0, 1 - (t - (o.launched ?? -1)) * 4);
        box(-47, -5, 94, 17, 4, ink, gold, 3);
        line([-34, 0, 26, -15 - 44 * kick], ink, 14);
        line([-34, 0, 26, -15 - 44 * kick], red, 8);
        oval(-34, 0, 8, 8, gold, ink, 3);
        box(4, -26 - 44 * kick, 52, 13, 3, gold, ink, 3);
        break;
      }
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
        c.translate(q.x - x, q.y - y);
        if (w === 0 || w === 3) {
          box(-q.w, -q.h, 2 * q.w, q.h, 14, w === 0 ? '#b698ed' : '#bdedff', ink, 4);
          line([-q.w + 8, -q.h + 9, 0, -q.h + 5, q.w - 8, -q.h + 9], milk, 4);
          text('!', 0, -64, 36, gold);
        }
        if (w === 2) {
          box(-q.w, -q.h, 2 * q.w, q.h, 8, mint, ink, 4);
          text('ROLL', 0, -45, 24, mint, 'Display', 'center', 5);
        }
        if (w === 1 || w === 6) {
          box(-q.w, -q.h, 2 * q.w, q.h, 5, red, ink, 4);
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
          oval(0, -q.h / 2, q.w, q.w, '#eb9561', ink, 3);
          Z.fish(b, 0, -q.h / 2);
          text('ROLL', 0, -78, 24, mint, 'Display', 'center', 5);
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
      Object.assign(this.pool[this.next++ % this.pool.length], {
        x,
        y,
        vx,
        vy,
        life,
        max: life,
        color,
        shape,
      });
    }
    burst(x, y, n, color) {
      for (let j = 0; j < n; j++)
        this.add(x, y, cos(j * 2.4) * (80 + j * 7), sin(j * 2.4) * 180 - 110, 0.32 + 0.03 * j, color);
    }
    land(p) {
      const n = 2 + Math.round(4 * Z.impactWeight(p.impact));
      for (const d of [-1, 1])
        for (let i = 0; i < n; i++)
          this.add(
            p.x + d * 16,
            p.y - 3,
            d * (55 + i * 38),
            -20 - 13 * i,
            0.22 + 0.025 * i,
            i % 2 ? '#f8e9dcad' : '#d6f7ffbf',
            'dust',
          );
    }
    draw(b, p, t, dt, reduced) {
      if (!reduced && t - this.last > 0.026) {
        this.last = t;
        if (!p.finish && (p.zoom || p.dash || p.warp || t - (p.boostAt ?? -1) < 0.45)) {
          this.add(p.x, p.y - 15, -p.vx * 0.16, -p.vy * 0.16, 0.21, mint, 'trail');
          if (p.rail) this.add(p.x, p.y, 0, 0, 0.44, gold, 'paw');
          this.add(p.x, p.y - 29, -123, 100 * sin(t * 122), 0.38, milk);
        }
        if (p.brake || p.slide) {
          this.add(p.x, p.y, p.face, p.angle, 0.41, '#fcac71', 'scratch');
          this.add(p.x + p.face * 25, p.y - 3, -p.face * 186, -107, 0.26, gold);
        }
        if (p.brake)
          for (let i = 0; i < 3; i++)
            this.add(
              p.x + p.face * 17,
              p.y - 4,
              -p.face * (84 + 64 * i),
              -48 - i * 40,
              0.39,
              '#ffefcf',
              'dust',
            );
        if (p.rail && !p.finish && abs(p.v) > 185 && abs(p.v) > (this.speed || 0) + 4)
          this.add(p.x - p.face * 20, p.y - 3, -p.face * 99, -65, 0.28, '#ddd5ffb8', 'dust');
        this.speed = abs(p.v);
      }
      for (const a of this.pool)
        if (a.life > 0) {
          a.life -= dt;
          a.x += a.vx * dt;
          a.y += a.vy * dt;
          b.c.globalAlpha = clamp(a.life / a.max, 0, 1);
          if (a.shape === 'trail') {
            b.line([a.x, a.y, a.x + a.vx * 0.37, a.y + a.vy * 0.37], '#67fff968', 10);
            b.line([a.x, a.y, a.x + a.vx * 0.24, a.y + a.vy * 0.24], milk, 2);
          } else if (a.shape === 'paw') {
            b.oval(a.x, a.y, 6, 5, mint);
            for (let i = -1; i <= 1; i++) b.oval(a.x + i * 5, a.y - 7, 2, 2, mint);
          } else if (a.shape === 'scratch') {
            for (let i = 0; i < 2; i++) {
              const y = a.y + i * 3;
              b.line([a.x - a.vx * 28 * cos(a.vy), y - a.vx * 28 * sin(a.vy), a.x, y], a.color, 1.6);
            }
          } else if (a.shape === 'dust')
            b.oval(a.x, a.y, 6 + 29 * (a.max - a.life), 5 + 16 * (a.max - a.life), a.color);
          else {
            b.line([a.x, a.y, a.x + a.vx * 0.03, a.y + a.vy * 0.03], a.color, 3);
            a.vy += dt * 430;
          }
        }
      b.c.globalAlpha = 1;
    }
  }
  function surroundings(m, reduced, portrait) {
    const { p, map, boss } = m;
    const scene = { boss: boss && !boss.won, reduced, size: portrait ? 1.71 : 1.62, outfit: m.outfit };
    if (p.finish) return scene;
    for (const o of map.objects.at(p.x)) {
      if (o.gone || o.branchRail?.locked || (o.lane === 'bonus' && map.bonus.locked)) continue;
      if (o.kind === 'fish' || o.kind === 'gold') {
        const dx = (o.x - p.x) * p.face;
        if (p.rail && !p.duck && abs(p.v) < 42 && dx > 38 && dx < 84 && abs(o.y - p.y + 40) < 44)
          scene.reach = true;
      } else if (o.kind === 'machine' || o.kind === 'enemy') {
        const q = Z.pose(o, m.time);
        if (abs(q.y - p.y) > 167 || abs(q.x - p.x) > 230) continue;
        if (o.name === 'vac') scene.scared = true;
        if (p.idle < 3.5) scene.look = clamp(((q.x - p.x) * p.face) / 90, -1, 1);
      }
    }
    if (scene.boss && m.level.world === 6 && m.time - boss.start < 0.42) scene.scared = true;
    return scene;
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
    Z.background(b, w, W, H, cam.x, cam.y, t, reduce, m.level.id % 4, p.finish ? 0 : p.vx);
    c.save();
    c.translate(W / 2, H / 2);
    c.scale(scale, scale);
    c.translate(-cam.x, -cam.y);
    Z.drawScenery(b, map, left, right, t, reduce);
    if (w === 0 && left < 500) Z.sofa(b, -94, -12, 1.3);
    for (const r of map.rails)
      if (!r.locked && r.left < right + 50 && r.right > left - 50) {
        if (Z.landscapeRail(b, r, map, left, right, t, reduce)) continue;
        if (w === 0 && r.landmark && r.kind === 'high') {
          const top = Z.point(r, r.len / 2);
          Z.sofa(b, top.x, top.y + 181, 2.22);
        }
        if (r === map.sofa?.lift) {
          const size = r.len / 204;
          Z.sofa(b, (r.left + r.right) / 2, r.points[0][1] + 33 * size, size);
        }
        Z.rail(b, r, map.theme, t);
        if (r.kind === 'moving') {
          for (const u of [r.left + 22, r.right - 22]) {
            line([u, r.base - 85, u, r.base + 126], ink, 6);
            box(u - 9, r.points[0][1] + 1, 18, 23, 2, gold, ink, 3);
          }
          if (r === map.sofa?.lift && r.vy) {
            const x = r.right - 22,
              d = Math.sign(r.vy);
            for (const offset of [0, 13]) {
              const y = r.points[0][1] + 6 + offset;
              const chevron = [x - 13, y - 5 * d, x, y + 5 * d, x + 13, y - 5 * d];
              line(chevron, ink, 10);
              line(chevron, milk, 5);
            }
          }
        }
      }
    Z.thresholds(b, map, left, right);
    const branch = map.branch;
    if (branch?.tram && !branch.links['21'].locked && branch.split < right && branch.end > left) {
      // Pick out the two roof edges on either side of the tram's overhead wires.
      const { launch, landing } = branch.tram;
      for (const [x, y, length] of [
        [launch.x - 86, launch.y, 112],
        [landing.x - 96, landing.y, 234],
      ]) {
        line([x, y + 4, x + length, y + 4], ink, 12);
        line([x, y + 4, x + length, y + 4], mint, 6);
        for (const end of [x, x + length]) box(end - 4, y - 2, 8, 12, 2, milk, ink, 2);
      }
    }
    for (const obstacle of map.boxes) {
      const { x, y, w, h, kind, gone } = obstacle;
      if (!gone && x < right + 12 && x + w > left - 12) {
        if (kind === 'gate') {
          if (obstacle.scene && Z.panorama(obstacle.scene.name).naturalWidth) continue;
          rollGate(b, obstacle, p.passage === obstacle, t, reduce);
          continue;
        }
        box(x, y, w, h, 5, '#d78549', ink, 4);
        line([x + 5, y + 6, x + w - 5, y + h - 6], milk, 4);
        line([x + w - 5, y + 6, x + 5, y + h - 6], milk, 4);
      }
    }
    if (map.branch) Z.drawJunction(b, map.branch, left, right);
    for (const o of map.marks)
      if (o.x > left - 150 && o.x < right + 150) {
        const tw = o.label.length * 10 + 30;
        line([o.x, o.y || 0, o.x, o.y - 130], ink, 6);
        box(o.x - tw / 2, o.y - 152, tw, 43, 10, ink, map.theme.accent, 2);
        text(o.label, o.x, o.y - 129, 22, milk);
      }
    // A closed bonus tunnel has neither visible prizes nor contact surfaces.
    for (const o of map.items)
      if (o.kind !== 'secret' && o.x < right + 320 && o.x + (o.size || 0) > left - 320) {
        if (o.branchRail?.locked || (o.lane === 'bonus' && map.bonus.locked)) continue;
        if (
          o.lane === 'low' &&
          (o.kind === 'y' || o.kind === 'p') &&
          (p.y < o.y - 108 || abs(o.x - p.x) > 345)
        )
          continue;
        things(b, m, o, t, reduce);
      }
    for (const o of map.items)
      if (o.kind === 'secret' && abs(o.x - cam.x) < half + 200 && (abs(o.x - p.x) > 345 || p.y < o.y - 130))
        things(b, m, o, t);
    if (m.boss && !m.boss.won) {
      const pose = m.bossPose();
      if (pose.chase && pose.front < left) {
        // A framed rear view for distant pursuers keeps their real hitbox offscreen.
        const x = left + 85,
          y = cam.y + 55;
        box(x - 71, y - 65, 142, 130, 13, ink, red, 4);
        c.save();
        c.translate(x, y + 42);
        c.scale(0.43, 0.43);
        c.translate(-pose.x - (w === 6 ? 46 : 0), -pose.y);
        boss(b, m, m.time);
        c.restore();
        text('◀ ' + Math.round((p.x - pose.front) / 10) + ' m', x, y + 73, 22, milk, 'Display', 'center', 4);
      } else boss(b, m, m.time);
    }
    for (const s of m.shots)
      if (!s.hit) {
        line([s.x - 45, s.y + 22, s.x, s.y], gold, 8);
        oval(s.x, s.y, s.radius, s.radius, '#b25936', ink, 3);
        Z.fish(b, s.x, s.y);
      }
    for (const f of m.drops) if (f.age < 3.7 || sin(t * 45) > 0) Z.fish(b, f.x, f.y);
    if (right > map.goal - 140) {
      line([map.goal, 0, map.goal, -226], ink, 12);
      box(map.goal - 60, -247, 120, 53, 8, gold, ink, 5);
      text('Ziel', map.goal, -219, 38, ink);
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 2; j++)
          box(map.goal + j * 21, -192 + 21 * i, 21, 21, 0, (i + j) % 2 ? milk : ink);
    }
    const frame = max(0, (m.frame - 1) / 6),
      index = Math.floor(frame),
      g = ghost?.[index];
    if (g) {
      const next = ghost[index + 1] || g;
      const f = abs(next[0] - g[0]) > 130 ? 0 : frame - index;
      const at = (i) => g[i] + (next[i] - g[i]) * f;
      c.globalAlpha = 0.36;
      Z.ted(
        b,
        {
          x: at(0),
          y: at(1),
          angle: at(2) / 100,
          face: g[3],
          v: g[4],
          steps: at(5),
          rail: g[6],
          curl: g[7],
          idle: 0,
          skin: 2,
        },
        t,
        1.53,
      );
      c.globalAlpha = 1;
    }
    const scene = surroundings(m, reduce, W < H);
    if (p.rail || m.shield) {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rail ? Math.atan2(p.ty, p.tx) : p.angle);
      if (p.rail) oval(0, 1, scene.size * (p.curl > 0.55 ? 16 : 24), 5.5, '#060c25ac');
      if (m.shield) {
        const r = 38 * scene.size;
        oval(0, -r * 0.61, r * 1.12, r, '#ffe03b12', gold, 2.3);
        oval(r * 1.12 * cos(t * 5), -r * 0.61 + r * sin(t * 5), 4, 4, milk, gold, 2);
      }
      c.restore();
    }
    fx.draw(b, p, t, dt, reduce);
    for (const r of map.rails)
      if (r.tube && !r.locked && r.left < right && r.right > left) {
        c.beginPath();
        for (const [x, y] of r.points) c.lineTo(x, y - 34);
        b.fill(null, '#7ceaf541', 69);
        c.beginPath();
        for (const [x, y] of r.points) c.lineTo(x, y - 69);
        b.fill(null, ink, 12);
        b.fill(null, r.kind === 'bonus' ? gold : w === 3 ? milk : mint, 6);
        for (let n = 0; n <= 10; n++) {
          const q = Z.point(r, (r.len * n) / 10);
          line([q.x, q.y, q.x, q.y - 69], '#95ffff88', n % 10 ? 4 : 14);
        }
      }
    if (p.safe && !p.hurt && !reduce && sin(t * 25) < 0) c.globalAlpha = 0.8;
    Z.ted(b, p, t, scene.size, m.skin, scene);
    c.globalAlpha = 1;
    if (p.charge) {
      box(p.x - 35, p.y - 81, 70, 10, 4, ink);
      box(p.x - 34, p.y - 80, 68 * p.charge, 8, 4, mint);
    }
    c.restore();
    if (!reduce && !p.finish && (p.zoom || abs(p.v) > 1200))
      for (let i = 0; i < 22; i++) {
        const X = W * (1 - ((t * 1.7 + i * 0.37) % 1)),
          Y = (H * ((i * 197) % 83)) / 83;
        if ((Y < H * 0.28 || Y > H * 0.79) && abs(Y - (H / 2 + (p.y - cam.y) * scale)) > 95 * scale)
          line([X, Y, X + W * 0.09, Y], p.zoom ? '#65fff9aa' : '#ffffff44', 2);
      }
  }
  function film(b, W, H, t, end, skin, reduced, outfit) {
    const { c, box, oval, text, line } = b;
    Z.background(b, 0, W, H, 0, 0, t, reduced);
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
        idle: end ? (t < 3 ? 0 : 9 + (t - 3) * 1.6) : t < 2.4 ? 13 : t < 2.8 ? 8 : 0,
        steps: t * 116,
        look: t < 3.5 ? -1 : 1,
        bigEyes: !end && t > 2.8,
        skin,
        charge: !end && t > 3,
      },
      t,
      2.64,
      skin,
      { outfit, reduced },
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
  function titleRun(b, t, skin, reduced, outfit) {
    const { c, box, line } = b;
    c.clearRect(0, 0, 1152, 648);
    const u = reduced ? 1.22 : t % 6.75;
    const brake = clamp((u - 0.62) / 0.29, 0, 1);
    const out = max(0, u - 5.71);
    const v = 1280 * (1 - brake) + min(1490, out * 2600);
    const x = -128 + min(u, 0.62) * 1280 + 185.6 * brake * (2 - brake) + 1300 * out * out,
      y = 611;
    if (v > 70 && x < 1450) {
      for (let i = 0; i < 8; i++) {
        const dx = 80 + i * 22,
          dy = i * 9 - 79;
        line([x - dx - 94, y + dy + 4, x - dx, y + dy], i % 2 ? mint : gold, 3 + (i % 3));
        box(x - dx - 126, y + dy + 8, 7, 7, 0, milk);
      }
    }
    if (u > 0.62 && u < 1.19)
      for (let j = 0; j < 9; j++) {
        const a = (u - 0.62) / 0.57;
        b.oval(
          820 - a * (110 + j * 14),
          y - 8 - sin(a * PI) * (j * 6),
          12 * (1 - a),
          9 * (1 - a),
          '#fff8d7ad',
        );
      }
    b.oval(x, y + 1, 113, 11, '#070d29ba');
    Z.ted(
      b,
      {
        x,
        y,
        v,
        steps: x + 128,
        rail: true,
        angle: 0,
        face: 1,
        gait: (x + 128) / 218,
        brake: brake > 0 && brake < 1,
        look: u < 0.9 ? 1 : 0,
        idle: u < 1.94 || out ? 0 : 3.58 + (u - 1.94),
      },
      reduced ? 0 : t,
      2.9,
      skin,
      { outfit, reduced },
    );
    if (reduced) return;
    for (let i = 0; i < 10; i++) {
      const x = 52 + 59 * i,
        y = 133 - i * 9 + 23 * sin(i * 4);
      const size = 12 * max(0, sin(3 * t + i * 1.7)) ** 9;
      if (size > 1) {
        box(x - size, y - 1.6, 2 * size, 3.2, 0, milk);
        box(x - 1.6, y - size, 3.2, 2 * size, 0, milk);
      }
    }
  }
  Object.assign(Z, { paint, film, Effects, titleRun });
})();
