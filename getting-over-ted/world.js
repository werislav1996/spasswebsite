(() => {
  'use strict';
  const { min, max, abs, sin, cos, exp, PI } = Math;
  const clamp = (v, a, b) => max(a, min(b, v));
  function smooth(t) {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  }
  const ink = '#142c36',
    cream = '#fff1d1',
    gold = '#ffcd4b';
  class View {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.a = new ClimbArt(this.ctx);
      this.cat = new TedClimber();
      this.t = 0;
      this.particles = [];
      this.bg = new Map();
      this.zoom = 1;
      this.resize();
    }
    resize() {
      const r = this.canvas.getBoundingClientRect();
      this.w = r.width;
      this.h = r.height;
      this.portrait = this.w / this.h < 0.9;
      this.dpr = min(
        devicePixelRatio || 1,
        this.economy ? 1 : 1.75,
        Math.sqrt((this.economy ? 640000 : 1910000) / (this.w * this.h)),
      );
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.bg.clear();
      this.unit = min(this.h / 5.86, this.w / 5.91);
    }
    background(zone, menu) {
      const key = menu ? 'menu' : zone;
      if (!this.bg.has(key)) {
        const layer = document.createElement('canvas');
        layer.width = this.canvas.width;
        layer.height = this.canvas.height;
        const c = layer.getContext('2d');
        c.scale(this.dpr, this.dpr);
        new ClimbArt(c).background(zone, this.w, this.h, menu);
        if (this.bg.size > 2) this.bg.delete(this.bg.keys().next().value);
        this.bg.set(key, layer);
      }
      this.ctx.drawImage(this.bg.get(key), 0, 0, this.w, this.h);
    }
    reset(m) {
      this.camX = m.x;
      this.camY = m.y;
      this.intro = m.ticks === 0 && !m.floorHigh;
      this.shake = 0;
      this.zoom = this.intro ? 1.29 : 1;
      this.particles = [];
      this.slip = null;
      this.cat.resetPose?.();
    }
    skipIntro() {
      if (!this.intro) return;
      this.intro = false;
      this.zoom = 1;
    }
    act(e, m) {
      this.cat.act(e);
      if (e.type === 'slip') this.slip = e;
      if (e.type === 'grip' || e.type === 'net') this.slip = null;
      if (e.type === 'break') {
        for (let i = 0; i < 21; i++) {
          const phase = (2 * PI * i) / 21;
          const color = {
            pot: '#cc6345',
            stack: '#cf8753',
            snow: '#fafafa',
            floe: '#8adeff',
            cloud: '#e5f4ff',
          }[e.kind];
          this.particles.push({
            x: e.x + cos(phase) * 0.54,
            y: e.y,
            vx: cos(phase) * 1.35,
            vy: sin(phase) * 1.1 + (e.kind === 'cloud' ? 0.7 : -0.1),
            life: 0.62 + 0.11 * sin(5 * i),
            color,
            kind: e.kind === 'stack' ? 'paper' : e.kind === 'snow' ? 'flake' : 'fragment',
            angle: phase,
          });
        }
      }
      if (e.type === 'land' || e.type === 'grip' || e.type === 'fish' || e.type === 'switch') {
        const dust = e.type === 'land',
          sx = dust ? e.x + e.edge * 0.4 : (e.x ?? m.px),
          sy = dust ? e.y - 0.39 : (e.y ?? m.py);
        if (dust) this.shake = max(this.shake, min(0.105, e.speed * 0.007));
        const paper = e.mat === 'paper' || e.mat === 'card';
        if (dust || paper) {
          const n = dust ? Math.ceil((paper ? 5 : 7) * (0.25 + 0.75 * min(1, e.speed / 10))) : 5;
          for (let j = 0; j < n; j++) {
            const side = j % 2 ? 1 : -1;
            this.particles.push({
              kind: paper ? 'paper' : e.mat === 'snow' ? 'flake' : 'puff',
              x: sx + side * (dust ? 0.39 * (1 - abs(e.edge)) : 0.09),
              y: sy,
              vx: side * (0.26 + 0.17 * j),
              vy: 0.76 + 0.25 * (j % 4),
              angle: 2.1 * j,
              life: 0.64 + j * 0.032,
            });
          }
        }
        for (let i = 0; i < (dust ? 9 : 6); i++)
          this.particles.push({
            x: sx,
            y: sy,
            vx: sin(i * 31) * 1.7,
            vy: 1.4 + sin(i * 3.3),
            life: 0.38 + cos(i * 5) * 0.09,
            dust,
          });
      }
    }
    friction(m, X, Y, u, still, t) {
      const { a } = this;
      if (m.on?.smooth && m.glide > 0.1) {
        if (!still) window.TedTerrain.spray(a, m, X, Y, u, t);
        // Trace the actual ice profile, including its bends and endpoints.
        const l = m.on;
        const length = min(1.65, m.glide * 0.2) * Math.sign(m.vx);
        let x = m.x;
        for (let i = 1; i <= 8; i++) {
          const end = clamp(m.x - (length * i) / 8, l.x - l.width / 2, l.x + l.width / 2);
          a.line(
            '#e4fbffcf',
            (1.65 + m.brake * 2) * (1 - i / 10),
            X(x),
            Y(m.topAt(l, x)),
            X(end),
            Y(m.topAt(l, end)),
          );
          x = end;
        }
      } else if (m.grip && m.sliding > 0.08) {
        const amount = min(1, m.sliding * 1.4);
        const d = Math.sign(m.px - m.x - m.rx || m.grip.u);
        const x = m.px + d * (0.14 + 0.36 * amount);
        for (const offset of [0, 0.038])
          a.line(
            '#ffca93',
            1.2 + amount,
            X(m.px),
            Y(m.py - TedClimb.pad - offset),
            X(x),
            Y(m.topAt(m.held, x) - offset),
          );
      } else if (this.slip && m.scrabble > 0) {
        const { x, y } = this.slip;
        const amount = min(1, m.scrabble * 3);
        for (const dx of [-0.06, 0, 0.06])
          a.line(
            '#ffc096',
            2 * amount,
            X(x + dx),
            Y(y - TedClimb.pad),
            X(x + dx * 1.4),
            Y(y - TedClimb.pad - 0.18 * amount),
          );
      }
    }
    dust(t, z) {
      const { w, h, a } = this;
      for (let i = 0; i < 65; i++) {
        const x = (w * (1 + sin(59 * i) * 0.55) + w * 0.12 * sin(0.34 * t + i)) % w;
        const y = (h * (1 + cos(31 * i)) + (z === 6 ? t * 33 : -t * 6)) % h;
        a.dot(
          x,
          (y + h) % h,
          (i % 3) * 0.7 + 0.61,
          (i % 3) * 0.64 + 0.64,
          z === 6 ? '#fffdf09c' : '#ffeda05c',
        );
      }
    }
    menu(m, dt, still) {
      const { w, h, a, cat, portrait: p } = this,
        t = (this.t += still ? 0 : dt);
      this.background(0, true);
      const u = p ? min(w * 0.355, h * 0.18) : min(w * 0.221, h * 0.339);
      const x = p ? w * 0.526 : w * 0.718,
        y = p ? h * 0.62 : h * 0.603;
      a.string(w, h, t);
      a.group(x, y, u / 100, 0, () => {
        a.glow(0, -47, 208, '#ffcb725e');
        a.pendant(72, -126, 1.02);
        a.group(100, 94, 0.88, 0.06, () => {
          a.carton(-21, 9, 190, 206, 2);
          a.carton(1, -83, 131, 93);
          a.plant(45, -83, 1.91);
        });
        a.group(-132, 68, 1, -0.055, () => {
          a.carton(-89, 33, 181, 174, 1);
          a.book(-38, 10, 111, 22, 2);
          a.book(-22, -12, 105, 22, 3);
          a.plant(6, -12, 1.23);
        });
        a.wood(-101, 83, 211, 184);
        a.carton(-80, 67, 158, 145, 0);
        a.book(-83, 56, 176, 20, 0);
        a.book(-74, 40, 148, 19, 2);
        a.dot(0, 41, 57, 7, '#38212a7a');
        a.group(109, 77, 1, 0.29, () => {
          a.dot(0, 0, 25, 25, '#a73442');
          for (let i = -2; i <= 2; i++) a.line('#e07969', 2, i * 5 - 10, 17 - i * i, i * 5 + 10, -17 + i * i);
        });
      });
      this.dust(t, 0);
      cat.draw(this.ctx, x, y, u, m, dt, 'menu', still);
      const shade = this.ctx.createLinearGradient(0, h * 0.8, 0, h);
      shade.addColorStop(0, '#08243200');
      shade.addColorStop(1, '#081c28bc');
      a.box(0, h * 0.8, w, h * 0.2, shade);
    }
    // Blend by altitude instead of starting a new fade every time the
    // box crosses a room boundary. Reversing a jump reverses the dissolve.
    backdrop(m, t, still) {
      const { w, h, ctx: c, a } = this;
      let zone = 0;
      const starts = m.map.starts;
      while (zone + 1 < starts.length && m.height > starts[zone + 1] + 0.9) zone++;
      const mix = zone + 1 < starts.length ? smooth((m.height - starts[zone + 1] + 0.9) / 1.8) : 0;
      const layer = (z, alpha) => {
        c.save();
        c.globalAlpha = alpha;
        if (!still) {
          c.translate(
            -w * (0.033 + clamp(0.004 * this.camX, -0.03, 0.03)),
            h * (-0.052 + 0.037 * clamp((m.height - starts[z]) / 13, 0, 1)),
          );
          c.scale(1.066, 1.066);
        }
        this.background(z, false);
        a.livingMural(z, w, h, t);
        c.restore();
      };
      layer(zone, 1);
      if (mix > 0) layer(zone + 1, mix);
    }
    opening(m, X, Y, u) {
      const { ctx: c, a, w, h } = this;
      const progress = smooth(m.time / 2.65),
        lift = smooth((m.time - 1.62) / 1.05);
      const x = X(m.x - 0.44 + progress * 1.87),
        y = Y(m.y + 1.26 - 0.71 * sin(progress * PI) + 0.45 * lift);
      c.save();
      c.globalAlpha = 1 - lift;
      a.glow(x, y, u * (1.7 - progress * 0.97), '#ffd36b74');
      a.moth(x, y, clamp(u * 0.0085, 0.54, 1.46), m.time);
      const edge = h * 0.035 * (1 - smooth(m.time / 1.55));
      if (edge > 0) {
        a.box(0, 0, w, edge, '#0b1b29');
        a.box(0, h - edge, w, edge, '#0b1b29');
      }
      c.restore();
    }
    closing(m, X, Y, u, ending, still) {
      const { ctx: c, a, w, h } = this;
      const settle = still ? 1 : smooth((ending - 1.3) / 3.6);
      const warmth = still ? 1 : smooth((ending - 2) / 3.6);
      c.save();
      c.globalAlpha *= warmth;
      a.glow(X(m.x - 0.1), Y(m.y + 0.54), u * 1.64, '#ffd98838');
      for (let i = 0; i < 24; i++) {
        const f = (i * 0.618 + (still ? 0 : ending * 0.065)) % 1;
        const size = (0.9 + (i % 3) * 0.54) * sin(f * PI);
        a.dot(w * (0.5 + 0.37 * sin(14 * i + f)), h * (0.84 - f * 0.53), size, size, '#fff5bcac');
      }
      c.restore();
      // The visitor from the cellar settles on Ted's box as he falls asleep.
      const x = X(m.x + 0.48) + (1 - settle) * (0.22 * w + 0.28 * u * sin(ending * 3));
      const y = Y(m.y + 0.41) - (1 - settle) * u * (1.05 + 0.18 * cos(ending * 3));
      c.save();
      c.globalAlpha *= still ? 1 : smooth(ending - 1);
      a.moth(x, y, clamp(u * 0.007, 0.5, 1.3), still ? 0 : min(ending, 5.5));
      const last = still || ending >= 5.3;
      c.globalAlpha *= still
        ? 1
        : last
          ? smooth((ending - 5.3) / 0.8)
          : smooth((ending - 1.8) / 1.1) * smooth((5.3 - ending) / 0.6);
      c.shadowColor = '#7f4545';
      c.shadowBlur = 6;
      c.shadowOffsetY = 2;
      a.text(
        last ? 'Ein Platz in der Sonne.' : 'Ein ganzer Berg für Ted.',
        w * 0.5,
        h * 0.185,
        '#fff5d9',
        clamp(min(w * 0.072, h * 0.075), 19, 42),
        'Note',
        w * 0.84,
      );
      c.restore();
      for (let j = 0; j < 3; j++) {
        const life = still ? 0.44 : (ending - 4.13 - j * 0.85) / 2.82;
        if (life <= 0 || life >= 1) continue;
        const drift = still ? j * 0.18 : life * 0.42;
        a.heart(
          X(m.x - 0.39 - drift - 0.09 * sin(life * 5 + j)),
          Y(m.y + 0.68 + life * 0.96 + (still ? 0.16 * j : 0)),
          clamp(u * 0.075, 5, 15) * (1 + j * 0.16),
          sin(life * PI),
        );
      }
    }
    fragments(X, Y, u, dt, m) {
      const { ctx: c, a } = this;
      for (const p of this.particles) {
        p.life -= dt;
        if (p.life <= 0) continue;
        const light = p.kind === 'paper' || p.kind === 'flake' || p.kind === 'puff';
        p.x += dt * (p.vx + (light ? m.wind * 0.24 : 0));
        p.y += dt * p.vy;
        p.vy -= (light ? 2.45 : 5) * dt;
        const x = X(p.x),
          y = Y(p.y);
        if (p.kind === 'puff' || p.kind === 'flake') {
          const radius = u * (p.kind === 'puff' ? 0.18 - 0.13 * p.life : 0.041);
          c.save();
          c.globalAlpha = clamp(p.life * 1.2, 0, 1);
          a.dot(x, y, radius, radius * 0.8, p.kind === 'puff' ? '#ffe5b34d' : cream);
          c.restore();
        } else if (p.kind === 'paper') {
          const r = p.angle + p.life * 8;
          a.group(x, y, u / 100, r, () => {
            c.globalAlpha *= min(1, p.life * 3);
            c.scale(1, 0.24 + abs(sin(r)) * 0.76);
            a.poly(p.color || '#ffe0a4', -6, -3, 4, -4, 7, 1, 1, 4, -5, 2);
            a.line('#92553d', 0.87, -4, -2, 4, 1);
          });
        } else if (p.color) a.dot(x, y, u * 0.095 * p.life, u * 0.16 * p.life, p.color, p.life * 11);
        else a.star(x, y, max(0.4, u * p.life * 0.105), p.dust ? '#edcf9c' : gold);
      }
      this.particles = this.particles.filter((p) => p.life > 0);
    }
    draw(m, dt, prefs, ending = 0) {
      const { w, h, ctx: c, a, cat } = this,
        still = !prefs.motion,
        t = (this.t += still ? 0 : dt);
      if (this.intro && (still || ending || m.time > 2.68 || m.floorHigh || m.grip || m.idle + 0.02 < m.time))
        this.skipIntro();
      const opening = this.intro ? 1 - smooth(m.time / 2.5) : 0;
      const ascent = smooth((m.vy - 1.7) / 5.4),
        fall = smooth((-m.vy - 2) / 9);
      const speed = max(ascent, fall, m.pivot ? 0.8 : smooth((abs(m.vx) - 2) / 5) * 0.64);
      const finish = still ? 0 : smooth(ending / 4.4);
      const atIce =
        m.wide &&
        (m.on?.key === 'saddle' ||
          m.on?.key === 'chute' ||
          (!m.on && m.map.ledges[m.support]?.key === 'chute'));
      const panorama = atIce && w / h > 1.23 && !still;
      const zoomTarget = panorama
        ? min(0.91, w / (this.unit * 16.2), h / (this.unit * 8.4))
        : atIce && !still
          ? 0.8
          : still
            ? 1
            : ending
              ? 1 + 0.31 * finish
              : 1 + 0.29 * opening - 0.185 * speed;
      this.shake = max(0, this.shake - dt * 0.51);
      // Keep a fixed base scale for control deltas. Only the drawing projection
      // zooms out on launch, then eases back more slowly than the zoom-out.
      this.zoom = still
        ? 1
        : this.zoom + (zoomTarget - this.zoom) * (1 - exp(-dt * (zoomTarget < this.zoom ? 9 : 4.8)));
      const u = this.unit * this.zoom;
      const focus = m.focus,
        room = m.map.rooms[m.zone];
      const f = 1 - exp(-dt * (8.6 + speed * 3));
      // Once committed to a crossing, look along its direction. Anchor the
      // wide establishing view to the valley, independent of hand motion.
      const travel = m.on?.travel;
      const lead = travel ? Math.sign(travel) * 0.94 : clamp(m.vx * 0.18, -1.7, 1.7);
      const aim =
        m.x + clamp(((focus?.x ?? m.x) - m.x) * 0.2, -0.54, 0.54) + clamp(m.rx * 0.095, -0.13, 0.13) + lead;
      const margin = min((room.right - room.left) / 2, (w / u) * 0.34);
      const targetX = panorama ? -2.31 : clamp(aim, room.left + margin, room.right - margin);
      this.camX += ((ending ? m.x : targetX) - this.camX) * f;
      const look = clamp(m.vy * (0.134 + ascent * 0.043), -1.45, 1.24);
      const up = focus && m.on ? clamp((focus.y - m.height) * 0.19, -0.21, 0.37) : 0;
      this.camY += ((panorama ? 78.72 : m.y + look + up) - this.camY) * f;
      // Guard the playable area during a reversal, also in phone portrait.
      const pw = (w / u) * 0.46;
      this.camX = clamp(this.camX, max(m.x + 1.05, m.px + 0.2) - pw, min(m.x - 1.05, m.px - 0.2) + pw);
      if (!panorama) this.camY = clamp(this.camY, m.y - 1.13, m.y + 1.12);
      const base =
        0.594 + clamp(1 - m.height / 2.4, 0, 1) * (this.portrait ? 0.156 : 0.105) - opening * 0.048;
      if (!ending) {
        const top = max(m.y + 1.37, m.py + 0.21),
          bottom = min(m.y - 0.53, m.py - 0.21);
        this.camY = clamp(this.camY, top + ((0.05 - base) * h) / u, bottom + ((0.95 - base) * h) / u);
      }
      const ox = w * 0.5 - this.camX * u,
        oy = h * (ending ? 0.596 : base) + this.camY * u + (still ? 0 : this.shake * u * sin(t * 80));
      const X = (v) => ox + v * u,
        Y = (v) => oy - v * u;
      if (!ending || (!still && ending < 2.1)) this.backdrop(m, t, still);
      if (!ending) this.dust(t, m.zone);
      if (!still && abs(m.wind) > 0.35) {
        for (let i = 0; i < 13; i++) {
          const x = w * (0.5 + 0.61 * sin(19 * i + 0.9 * t) + 0.08 * m.wind);
          const y = h * (0.5 + 0.48 * sin(i * 14 + 0.09 * t)) + 0.06 * u * sin(t * 2 + i);
          if (m.zone === 3) a.leaf(x, y, 0.3, sin(i + t * 3), '#aac45b');
          a.line('#ffeeca73', 1.4, x, y, x - m.wind * 11, y + 2);
        }
      }
      if (ending) a.dawn(w, h, still ? 1 : smooth(ending / 4.5), t);
      const high = oy / u + 2.5,
        low = (oy - h) / u - 2.1;
      // Distant details scroll by more slowly than the climbing plane.
      if (m.wide && m.zone === 7 && !ending) {
        for (let i = 0; i < 15; i++) {
          const x = ((i * 0.618) % 1) * w + 12 * sin(i + 0.9 * t),
            y = h - ((t * 22 + i * 113) % (h + 60));
          a.line(i % 2 ? '#ffdcab94' : '#ffe2f29a', 1.8, x, y, x - 6, y - 9, x + 2, y - 17, x + 5, y - 23);
        }
      }
      if (m.zone < 3) {
        for (let j = -1; j < 3; j++) {
          const i = Math.floor(m.y / 6) + j;
          const py = h * 0.39 + (m.y - i * 6) * u * 0.62;
          c.globalAlpha = 0.68;
          a.group(w * 0.5 - this.camX * u * 0.2, py, u / 100, 0, () => {
            for (const s of [-1, 1]) {
              const xx = s * 493;
              a.wood(xx - 108, 0, 216, 16, '#624236');
              a.books(xx - 101, 0, 10, 1.7);
              a.plant(xx + 63, 0, 2.15);
            }
          });
          c.globalAlpha = 1;
        }
      } else if (m.zone === 4 || m.zone === 3 || m.zone === 6) {
        for (let j = 0; j < 5; j++) {
          const x = w + 85 - ((t * 23 + 73 * j) % (w + 140)),
            y = h * 0.27 + sin(0.5 * t + j) * 22;
          a.line('#30293dbf', 1.9, x - 9, y - 4 * sin(t * 4 + j), x, y + 3, x + 11, y - 4 * sin(t * 4 + j));
        }
      }
      c.lineJoin = 'round';
      c.lineCap = 'round';
      const visible = (l) =>
        !(
          (ending && l.kind !== 'bed') ||
          l.pendulum ||
          (l.gateExit && !l.active) ||
          l.y < low ||
          l.y - (l.depth || l.solid || 0) > high ||
          abs(l.x - this.camX) > w / (2 * u) + l.width / 2 + (abs(l.travel || 0) || 2.8)
        );
      for (const l of m.map.ledges) {
        if (!visible(l)) continue;
        if (l.wireTo) {
          const next = m.map.at(l.wireTo);
          const x = X(l.x),
            y = Y(l.y - 0.15),
            x2 = X(next.x),
            y2 = Y(next.y - 0.15);
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo((x + x2) * 0.5, (y + y2) * 0.5 + 0.52 * u, x2, y2);
          c.lineWidth = max(1.6, 0.032 * u);
          c.strokeStyle = '#233645cf';
          c.stroke();
        }
        a.group(X(l.x), Y(l.y), u / 100, 0, () => a.support(l, Math.sign(l.x) || 1, t));
      }
      for (const l of m.map.ledges) {
        if (!visible(l)) continue;
        const x = X(l.x),
          y = Y(l.y);
        if (l.safe && l.id && l.kind !== 'bed') {
          a.group(x, y, u / 100, 0, () => {
            a.box(-48, 26, 96, 32, '#153443', 5, '#ffde95', 1.4);
            a.text(Math.round(l.y) + ' M', 0, 51, cream, 25);
            a.line('#654b36', 3, -32, 26, -32, 12);
            a.line('#654b36', 3, 32, 26, 32, 12);
          });
        }
        if (l.kind === 'cabin')
          a.line('#293643', 3, 0, y - 1.19 * u - x * 0.12, w, y - 1.19 * u + (w - x) * 0.12);
        a.group(x, y, u / 100, 0, () => {
          if (l.active && l.id && !l.contour) a.dot(6, 16, l.width * 50 + 4, 13, '#0e192e42');
          if (l.tilt) c.transform(1, l.tilt, 0, 1, 0, 0);
          a.ledge(l, t, m);
          if (l.boost && l.active) {
            a.box(-16, 4, 32, 26, '#173944', 6, cream, 1.3);
            for (const base of [15, 23]) a.line(gold, 3, -8, base, 0, base - 6, 8, base);
          }
          if (l.fragile && l.stress > 0 && l.active) {
            a.line('#59352c', 4, -l.width * 45, 5, l.width * 45, 5);
            a.line(
              l.stress > 0.68 ? '#ff6240' : cream,
              3,
              -l.width * 45,
              5,
              l.width * 45 * (1 - 2 * l.stress),
              5,
            );
          }
          if (l.kind === 'bed') {
            a.box(-111, -31, 46, 28, '#b84835', 5, ink);
            a.box(-112, -33, 48, 5, '#ead9a3', 2);
            a.text('TONNO', -88, -13, cream, 14);
            a.dot(-88, -32, 20, 5, '#fa9b74');
          }
          if (l.key === 'toaster' && !m.ham) {
            a.dot(-43, -33, 16, 8, '#f59a91', -0.3);
            a.dot(-41, -32, 7, 4, '#faebca');
          }
        });
      }
      if (!ending)
        for (const item of m.map.bones) {
          if (item.y < low || item.y > high || m.fish & (1 << item.zone)) continue;
          a.group(X(item.x), Y(item.y), u / 100, -0.31 + 0.12 * sin(2 * t), () => {
            a.glow(0, 0, 38, '#ffe27da6');
            a.line(gold, 3, -16, 0, 13, 0);
            a.poly(gold, -9, 0, -20, -8, -20, 8);
            a.poly(gold, 7, 9, 7, -9, 21, 0);
            for (let j = -1; j <= 1; j++) a.line(gold, 2.6, j * 5 - 3, -6, j * 5, 0, j * 5 - 3, 6);
            a.dot(12, -2, 1.6, 1.6, ink);
            a.star(12, -14, 3 + 1.5 * sin(t * 4), cream);
          });
        }
      if (!ending)
        for (const b of m.map.switches) {
          if (b.y < low || b.y > high) continue;
          const done = m.flags & (1 << b.zone),
            col = done ? '#79d9b3' : gold;
          a.group(X(b.x), Y(b.y), u / 100, 0, () => {
            a.line(ink, 4, 0, 49, 0, 12);
            if (!done) a.glow(0, 0, 43 + 5 * sin(t * 4), '#ffce487a');
            a.dot(0, 0, 20, 20, ink);
            a.dot(0, 0, 17, 17, col);
            if (done) a.line(ink, 3, -7, 0, -2, 6, 8, -6);
            else if (b.zone === 6 || b.zone === 7) {
              a.dot(0, 6, 4, 6, ink);
              a.poly(ink, -10, 6, -7, -8, 7, -8, 10, 6);
            } else if (b.zone === 1) {
              a.box(-6, -12, 12, 24, ink, 3);
              a.dot(0, -6, 3, 3, '#ff7454');
              a.box(-3, 1, 6, 3, cream);
            } else if (b.zone === 2) a.line(ink, 3, 8, 0, -9, 0, -3, -6, -9, 0, -3, 6);
            else if (b.zone === 4) a.line(ink, 3, 0, -9, 0, 9, -7, 2, 0, 9, 7, 2);
            else a.paw(0, 2, 0.92, ink);
          });
        }
      if (!ending && prefs.guide && m.floorHigh && m.on && m.idle > 3.5 && !m.grip && focus?.active) {
        // Mark the reachable part of the next edge, including on moving objects.
        const dy = focus.y + TedClimb.pad - m.y;
        const reach = Math.sqrt(max(0, TedClimb.reach ** 2 - dy ** 2));
        const left = max(focus.x - focus.width / 2, m.x - reach),
          right = min(focus.x + focus.width / 2, m.x + reach);
        if (left < right) {
          const y = Y(m.topAt(focus, (left + right) * 0.5));
          a.line('#fff4ad', 2.4, X(left), Y(m.topAt(focus, left)), X(right), Y(m.topAt(focus, right)));
          const glowX = X((left + right) / 2);
          a.glow(glowX, y, 18 + 4 * sin(t * 4), '#ffc344a6');
          a.star(glowX, y, 5, cream);
        }
      }
      const warmth = [
        '#ffd78931',
        '#ffca6b43',
        '#ffdd9930',
        '#ffdd9733',
        '#ffbb7465',
        '#f7be703c',
        '#bdeaff44',
        '#ffa8a453',
      ][m.zone];
      a.glow(X(m.x + 0.09), Y(m.y + 0.5), u * (1.41 + 0.07 * sin(t * 2.4)), warmth);
      if (m.on?.active && !m.on.pendulum) a.dot(X(m.x), Y(m.height) + 2, u * 0.48, u * 0.068, '#17202f99');
      if (!ending && prefs.guide && m.floorHigh === 0 && m.height < 1.4 && m.time < 32) {
        const l = m.map.at('parcel'),
          f = (t * 0.43) % 1;
        const gripped = m.held === l;
        const gx = X(l.x - 0.24),
          gy = Y(l.y + 0.1);
        c.save();
        c.setLineDash([4, 8]);
        a.line('#ffecadcf', 2.5, gx, gy - u * 0.5, gx, gy);
        c.restore();
        if (!gripped) a.dot(gx, gy - u * 0.5 * (1 - f), 6, 6, cream);
        if (gripped) {
          a.line(cream, 3, gx, gy, gx - 0.64 * u, gy + 0.62 * u, gx - 0.64 * u, gy + 0.4 * u);
          a.line(cream, 3, gx - 0.64 * u, gy + 0.62 * u, gx - 0.41 * u, gy + 0.62 * u);
        }
      }
      const record = m.map.farthest(this.bestLedge || 0, m.floorHigh);
      if (!ending && prefs.marker && record > 0 && m.stand !== record) {
        const ledge = m.map.ledges[record],
          y = Y(ledge.oy);
        // Put the pennant on the far edge, away from the box and its paw.
        if (y > 68 && y < h - 56 && (m.map.higher(record, m.floorHigh) || m.height < ledge.oy - 0.68)) {
          const right = X(m.x) < w / 2;
          const x = right ? w - 6 : 6;
          a.group(x, y, 1, 0, () => {
            const d = right ? -1 : 1;
            a.poly('#183346eb', 0, -12, 86 * d, -12, 97 * d, 0, 86 * d, 12, 0, 12);
            a.star(d * 12, 0, 6, gold);
            a.text(Math.floor(ledge.oy * 10) / 10 + ' m', d * 53, 5, cream, 15, 'Peak', 58);
          });
        }
      }
      if (!ending) window.TedCrux?.draw(a, m, X, Y, u, t);
      if (!ending) this.friction(m, X, Y, u, still, t);
      cat.draw(c, X(m.x), Y(m.y), u, m, dt, 'run', still, ending);
      if (atIce && !panorama && !ending) window.TedTerrain.overview(a, m, w, h);
      if (!ending && cat.tuck === 0) {
        const px = X(m.px),
          py = Y(m.py),
          radius = max(10, u * 0.163);
        if (cat.occluded) a.paw(px, py, min(0.82, radius / 17), '#ffe39bda');
        c.beginPath();
        c.arc(px, py, radius, 0, PI * 2);
        c.lineWidth = m.grip ? 2.5 + 1.25 * m.strain : 1.7 + 1.2 * m.brake;
        c.strokeStyle = m.brake
          ? '#84ecff'
          : m.pivot
            ? '#7bb9ff'
            : m.grip
              ? m.sliding > 0.58
                ? '#ff896c'
                : '#8cfdd1'
              : '#ffde7c';
        c.stroke();
        if (m.grip) {
          const sliding = m.sliding > 0.58;
          const soft = m.held.mat === 'card' || m.held.mat === 'paper';
          a.dot(
            px,
            Y(m.py - TedClimb.pad),
            3 + 2 * m.strain,
            3,
            sliding ? '#ff896c' : soft ? gold : '#7dfac4',
          );
          a.glow(px, py, radius * 1.8, sliding ? '#ff946143' : soft ? '#ffc77543' : '#74ffd643');
        }
      }
      if (!still) this.fragments(X, Y, u, dt, m);
      else this.particles = [];
      if (this.intro) this.opening(m, X, Y, u);
      if (ending) this.closing(m, X, Y, u, ending, still);
      if (m.perched > 28 || ending > 4)
        a.text('Z z z', X(m.x + 0.68), Y(m.y + 1.12 + 0.04 * sin(t * 2)), cream, max(19, u * 0.22), 'Note');
    }
  }
  window.ClimbView = View;
})();
