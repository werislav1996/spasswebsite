'use strict';
(() => {
  const {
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
    dist,
    angle,
    vec,
    clamp,
    tau,
    limit,
    arenas,
    colors,
    weapons,
    rarity,
  } = CT;
  const { sin, cos, max, min, abs, floor, PI } = Math;
  const fmt = (n) => Math.round(n).toLocaleString('de-CH'),
    clock = (n) => String(floor(n / 60)).padStart(2, '0') + ':' + String(floor(n % 60)).padStart(2, '0');
  const amber = '#ffc564',
    red = '#ff4240',
    cyan = '#66eaff',
    white = '#fff6de',
    ink = '#0a0c10ed';
  function panel(c, x, y, w, h, color = red) {
    rect(c, x, y, w, h, ink);
    rect(c, x, y, 3, h, color);
    rect(c, x + 3, y, w - 3, 1, '#a59d8c74');
    rect(c, x + 3, y + h - 2, w - 3, 2, '#050605');
  }
  function bar(c, x, y, w, h, n, color) {
    rect(c, x, y, w, h, '#363538');
    rect(c, x, y, w * clamp(n, 0, 1), h, color);
    rect(c, x, y, w * clamp(n, 0, 1), 2, '#ffffff47');
  }
  class Renderer {
    constructor(canvas, settings) {
      this.c = canvas.getContext('2d', { alpha: false });
      this.s = settings;
      this.resize();
    }
    resize() {
      this.w = innerWidth;
      this.h = innerHeight;
      this.dpr = min(devicePixelRatio, 1.5);
      this.c.canvas.width = this.w * this.dpr;
      this.c.canvas.height = this.h * this.dpr;
      this.scale = clamp(min(this.w / 1040, this.h / 660), 0.65, 1.55);
    }
    // Auch Ereignisse vor dem ersten draw nach einem Menüwechsel lesen
    // sofort das gewählte Profil. Der Automatikwert bleibt separat erhalten.
    get quality() {
      return this.s.quality === 'ultra' ? 1 : this.autoQuality;
    }
    begin(g) {
      this.g = g;
      this.fx = [];
      this.pool = [];
      this.marks = [];
      this.shake = 0;
      this.autoQuality = 1;
      this.bg = this.c.createPattern(texture(g), 'repeat');
      this.retile = !imgs.floor.naturalWidth;
    }
    emit(name, pos, v, crit) {
      if (!this.g || !pos) return;
      const { x, y } = pos,
        rand = Math.random,
        a = rand() * tau;
      const mark = (id, r, col) => {
        if (this.marks.length >= 430) this.marks.shift();
        this.marks.push({ x, y, a, id, r, col });
      };
      const add = (kind, life, color, r = 3, vx = 0, vy = 0, data) => {
        const priority = kind === 'link' || (name === 'pulse' && kind === 'ring');
        if (!priority && this.fx.length >= (this.s.reduced ? 90 : 430 * this.quality)) return;
        let q = this.pool.pop() || {};
        Object.assign(q, { kind, x, y, vx, vy, life, total: life, color, r, data });
        this.fx.push(q);
      };
      const spray = (count, col, speed) => {
        for (let j = 0; j < count * (this.s.reduced ? 0.27 : this.quality); j++) {
          let t = rand() * tau,
            d = rand() * speed;
          add('spark', rand() * 0.26 + 0.12, col, rand() * 3 + 1, cos(t) * d, sin(t) * d);
        }
      };
      if (name === 'shot') {
        this.shake = max(this.shake, v.kick * 0.36);
        if (this.s.flash) add('light', 0.075, v.color, 34 + v.kick * 3);
        if (v.id < 18) mark('case', 3, amber);
        if (!this.s.reduced) add('smoke', 0.3, '#a39887', 6, 12, -38);
      } else if (name === 'hit') {
        if (this.s.numbers && v >= 1)
          add('num', 0.54, crit ? amber : white, crit ? 21 : 15, rand() * 40 - 20, -66, Math.round(v));
        if (v > 3) spray(crit ? 6 : 3, crit ? amber : '#ffe7bb', 108);
      } else if (name === 'contact') {
        const col = pos.material === 'wood' ? '#edb66d' : pos.material === 'metal' ? '#a8e6ff' : '#ece1cf';
        const count = this.s.reduced ? 2 : Math.ceil(6 * this.quality);
        // Vom Berührpunkt fächerförmig zurück in den freien Halbraum.
        for (let j = 0; j < count; j++) {
          const dir = pos.a + ((j + rand()) / count - 0.5) * 2.55,
            speed = 112 + rand() * 94;
          add('spark', 0.11 + 0.06 * rand(), col, 2.5, cos(dir) * speed, sin(dir) * speed);
        }
      } else if (name === 'kill') {
        const col = pos.id >= 15 && pos.id <= 20 ? '#8a8173' : pos.id >= 21 && pos.id < 27 ? '#82b352' : '#ad2938';
        mark('stain', pos.r, col);
        spray(11, col, 185);
        if (this.s.flash) add('light', 0.11, col, 40);
      } else if (['boom', 'finale', 'pulse', 'warp'].includes(name)) {
        const r = name === 'finale' ? 230 : v || 60,
          col = name === 'pulse' ? cyan : name === 'warp' ? '#d885ff' : '#ff9844';
        this.shake = max(this.shake, min(11, r / 13));
        add('ring', 0.36, col, r);
        if (this.s.flash) add('light', 0.27, col, r * 1.36);
        spray(name === 'finale' ? 130 : 24, col, r * 2.7);
        if (name === 'boom') mark('burn', r * 0.46, '#181111');
        if (name === 'finale')
          for (let i = 0; i < 7; i++)
            add('ring', 0.5 + i * 0.12, i % 2 ? red : amber, 100 + i * 25, rand() * 175 - 85, rand() * 175 - 85);
      } else if (name === 'link') add('link', 0.16, cyan, 3, 0, 0, { x: v.x, y: v.y });
      else if (name === 'chip') {
        mark('burn', 6, '#1b1414');
        spray(5, amber, 112);
      } else if (name === 'dash') {
        mark('claw', 18, '#ddbf91');
        add('ring', 0.17, white, 49);
      } else if (name === 'hurt') {
        this.shake = 8;
        spray(9, red, 108);
      } else if (name === 'pickup' || name === 'level') {
        add('ring', 0.47, amber, 94);
        spray(16, amber, 144);
      }
    }
    draw(g, t, dt, input, mobile) {
      const c = this.c,
        w = this.w,
        h = this.h,
        p = g.p,
        s = this.s,
        live = g.state === 'play',
        z = this.scale * (1 - min(0.16, g.enemies.length * 0.00044));
      g.screenR = (max(w, h) * 0.51) / z;
      if (this.retile && imgs.floor.naturalWidth) {
        this.bg = c.createPattern(texture(g), 'repeat');
        this.retile = false;
      }
      if (s.quality !== 'ultra' && dt > 0) {
        if (dt > 0.025) this.autoQuality = max(0.32, this.autoQuality - 0.04);
        else this.autoQuality = min(1, this.autoQuality + 0.004);
      }
      this.shake = max(0, this.shake - 33 * dt);
      const shake = s.shake && live ? this.shake : 0,
        rx = w / 2 / z,
        ry = h / 2 / z;
      const visible = (o, r = 80) => abs(o.x - p.x) < rx + r && abs(o.y - p.y) < ry + r;
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      rect(c, 0, 0, w, h, '#090c0e');
      c.save();
      c.translate(w / 2 + sin(t * 97) * shake, h / 2 + cos(t * 135) * shake);
      c.scale(z, z);
      c.translate(-p.x, -p.y);
      rect(c, -limit, -limit, limit * 2, limit * 2, this.bg);
      const col = arenas[g.arena].color;
      c.strokeStyle = col;
      c.lineWidth = 5;
      c.strokeRect(-limit, -limit, limit * 2, limit * 2);
      c.setLineDash([22, 15]);
      c.strokeStyle = '#e4aa5f88';
      c.lineWidth = 12;
      c.strokeRect(-limit + 13, -limit + 13, limit * 2 - 26, limit * 2 - 26);
      c.setLineDash([]);
      c.globalAlpha = 0.62;
      for (const m of this.marks) {
        if (!visible(m)) continue;
        if (m.id === 'case') line(c, m.x, m.y, m.x + cos(m.a) * 5, m.y + sin(m.a) * 5, m.col, 1.6);
        else if (m.id === 'claw') {
          for (let j = -1; j < 2; j++) line(c, m.x - 10, m.y + j * 5, m.x + 10, m.y + 8 + j * 5, m.col, 1.2);
        } else {
          oval(c, m.x, m.y, m.r, m.r * 0.74, m.col);
          if (m.id === 'stain') {
            for (let j = 1; j < 6; j++) {
              const r = m.r * (0.8 + 0.16 * j);
              oval(c, m.x + sin(m.a + j * 6.9) * r, m.y + cos(m.a + j * 6.9) * r, 3.8, 3, m.col);
            }
          }
        }
      }
      c.globalAlpha = 1;
      for (const z of g.zones) {
        if (z.kind === 'follow' || z.life <= 0) continue;
        const c1 =
          z.kind === 'thread'
            ? cyan
            : ['mine', 'flame', 'bomb'].includes(z.kind)
              ? amber
              : z.kind === 'fence'
                ? '#e895f8'
                : '#ff5844';
        if (z.to) {
          c.save();
          if (z.delay > 0) c.setLineDash([11, 6]);
          line(c, z.x, z.y, z.to.x, z.to.y, ink, 8);
          line(c, z.x, z.y, z.to.x, z.to.y, c1, 4);
          if (z.delay <= 0) line(c, z.x, z.y, z.to.x, z.to.y, white, 1.5);
          c.restore();
          for (const node of [z, z.to]) {
            oval(c, node.x, node.y, 11, 11, '#161419', c1, 3);
            oval(c, node.x, node.y, 4, 4, white);
          }
        } else {
          oval(c, z.x, z.y, z.r, z.r, c1 + '29', c1, 2);
          if (z.kind === 'belt' || z.kind === 'push') {
            for (const side of [-1, 1]) {
              const u = vec(z, z.a, 16),
                v = vec(z, z.a + side * 2.2, 14);
              line(c, u.x, u.y, v.x, v.y, c1, 3);
            }
          } else oval(c, z.x, z.y, (z.r * z.life) / z.total, (z.r * z.life) / z.total, null, c1, 2);
        }
      }
      if (g.decoy && g.enemies.some((e) => e.decoyUntil > g.time)) {
        oval(c, g.decoy.x, g.decoy.y, 19, 19, '#85ecff53', cyan, 2);
        label(c, '?', g.decoy.x, g.decoy.y, 22, white, 'center');
      }
      for (const f of g.fields) {
        const warn = f.kind === 'warn',
          k = {
            warn: '#ff3b29',
            egg: '#ff84b8',
            acid: '#a3ed36',
            web: '#aba6f8',
            tin: '#e18148',
            void: '#b02aff',
            grease: '#ff8232',
          }[f.kind];
        oval(c, f.x, f.y, f.r, f.r, k + '42', warn ? null : k, 2);
        if (warn || f.kind === 'void')
          oval(c, f.x, f.y, f.r * (1 - f.life / f.total), f.r * (1 - f.life / f.total), k + '52', k, 3);
        if (f.kind === 'web')
          for (let i = 0; i < 6; i++)
            line(c, f.x, f.y, f.x + cos((i * tau) / 6) * f.r, f.y + sin((i * tau) / 6) * f.r, k, 1);
      }
      const targets = g.targets.filter((o, j) => !j || !['escape', 'escort'].includes(g.m.type));
      if (g.shortcut) targets.push(g.shortcut);
      for (const o of targets) {
        const r = o.r || 38,
          shortcut = o === g.shortcut;
        oval(c, o.x, o.y, r, r, shortcut ? '#ffc56421' : '#6cffad19', shortcut ? amber : '#72ffbf', 3);
        if (o.type === 'Dose') power(c, 1, o.x, o.y, 19);
        label(c, o.type.toUpperCase(), o.x, o.y - r - 14, 18, shortcut ? amber : '#acffca', 'center');
      }
      for (const o of g.props)
        if (visible(o)) {
          const r = o.r * 1.36;
          c.drawImage(props[o.kind + (o.fixed ? 8 : 0)], o.x - r, o.y - r, r * 2, r * 2);
          if (o.shutter) {
            line(c, o.x-23, o.y-23, o.x+23, o.y+23, '#fd5635', 7);
            line(c, o.x+23, o.y-23, o.x-23, o.y+23, '#fd5635', 7);
          }
          if (o.hp < o.max) {
            line(c, o.x - 18, o.y - 21, o.x + 4, o.y, '#14171c', 4);
            line(c, o.x + 4, o.y, o.x - 8, o.y + 19, '#14171c', 3);
          }
        }
      for (const d of g.drops)
        if (visible(d)) {
          const y = d.y + sin(t * 4 + d.x) * 4,
            color = d.weapon ? colors[d.rank] : accents[d.id];
          if (d.life < 3 && sin(t * 17) < 0) c.globalAlpha = 0.38;
          light(c, d.x, y, 44, color);
          if (d.weapon) {
            rect(c, d.x - 29, y - 12, 58, 25, ink);
            rect(c, d.x - 29, y + 12, 58, 2, color);
            c.drawImage(guns[d.id], d.x - 26, y - 12, 52, 23);
          } else power(c, d.id, d.x, y, 14);
          c.globalAlpha = 1;
        }
      if (g.ally) {
        const o = g.ally;
        oval(c, o.x, o.y, 25, 25, '#074139', '#77ffb8', 3);
        if (imgs[o.type].naturalWidth) {
          const face = imgs[o.type],
            w = (46 * face.naturalWidth) / face.naturalHeight;
          c.drawImage(face, o.x - w / 2, o.y - 23, w, 46);
        }
        bar(c, o.x - 25, o.y - 32, 50, 5, o.hp / o.max, '#63ffa1');
        label(c, o.type, o.x, o.y - 45, 16, white, 'center');
      }
      for (const e of g.enemies) {
        if (!visible(e, 96) || e.dead) continue;
        const r = e.r,
          x = e.x,
          y = e.y,
          wiggle = sin((e.air || e.ai === 'swarm' ? e.age * 15 : e.step * 2.4) + e.num),
          flash = s.flash && e.flash > 0,
          jump = e.ai === 'jump' && e.run > 0 ? sin((e.run / 0.37) * PI) * 24 : 0;
        if (this.quality > 0.6 || e.boss || e.elite) shadow(c, x, y, r);
        if (e.sentry && e.wait > 0) {
          oval(c, x, y, r + 4, r + 4, '#ffc56428', amber, 2);
          label(c, '!', x, y - r - 12, 19, amber, 'center');
        }
        if (e.elite || e.guard || e.ice > 0 || e.burn > 0 || flash)
          oval(
            c,
            x,
            y,
            r * 1.21,
            r * 1.21,
            flash ? '#ff623698' : null,
            e.guard || e.ice > 0 ? cyan : e.burn > 0 ? red : amber,
            2,
          );
        if (e.prep) {
          const end = vec(e, e.lock, min(175, dist(e, e.point)));
          c.setLineDash([8, 7]);
          line(c, e.x, e.y, end.x, end.y, '#ff9444cb', 2);
          c.setLineDash([]);
          oval(c, x, y, r + 3 + max(0, e.cool) * 12, r + 3 + max(0, e.cool) * 12, null, '#ff8748', 2.5);
        }
        if (e.plate > 0) oval(c, x, y, r + 2, r + 2, null, cyan, 3);
        if (e.marked > g.time || e.office > g.time || e.scanned > g.time)
          label(c, '◆', x, y - r - 8, 14, amber, 'center');
        if (e.wait > 0 && e.run > 0) {
          const to = vec(e, e.aim, 260);
          line(c, x, y, to.x, to.y, '#ff693cb0', 4);
        }
        if (e.ghost || (flash && e.flash > 0.05)) c.globalAlpha = e.ghost ? 0.37 : 0.7;
        const id = e.id === 34 ? [34, 29, 27][e.phase || 0] : e.id;
        const rot =
          e.stationary && e.ai !== 'part'
            ? 0
            : e.a - PI / 2 + (e.ai === 'part' ? e.age + t * 5 : e.ai === 'suck' ? 0 : wiggle * 0.075);
        sprite(c, id, x, y - jump, r * (e.boss ? 2.65 : 2.36) + jump * 0.5, rot, 1 + wiggle * 0.045, e);
        c.globalAlpha = 1;
        if (e.nest || e.elite || e.parent || e.egg)
          bar(c, x - r, y - r - 10, 2 * r, 4, e.hp / e.max, e.elite ? amber : red);
        if (e.boss && e.cool < 0.55)
          oval(c, x, y, r + 10 + sin(t * 24) * 4, r + 10 + sin(t * 24) * 4, null, red, 3);
      }
      for (const b of g.bullets)
        if (visible(b)) {
          const { x, y, r, color: k } = b,
            len = b.kind === 'beam' || b.kind === 'pointer' ? 102 : min(b.v * 0.024, 32);
          if (b.hostile) {
            oval(c, x, y, r + 3, r + 3, '#611723', '#ff4622');
            oval(c, x, y, r * 0.65, r * 0.65, k, white, 1.6);
            if (b.kind === 'pan') line(c, x, y, x + cos(t * 15) * 27, y + sin(t * 15) * 27, '#d2c6a9', 6);
            if (b.kind === 'file') rect(c, x - 10, y - 7, 20, 14, '#fff4bf');
          } else {
            line(c, x, y, x - cos(b.a) * len, y - sin(b.a) * len, k, r > 10 ? 7 : r + 1);
            line(c, x, y, x - cos(b.a) * len * 0.86, y - sin(b.a) * len * 0.86, white, 1.8);
            if (r > 4 || b.kind === 'fish') {
              if (b.kind === 'lid' || b.kind === 'edge') {
                oval(c, x, y, r, r, '#27313b', k, 3);
                line(
                  c,
                  x + cos(t * 12) * r,
                  y + sin(t * 12) * r,
                  x - cos(t * 12) * r,
                  y - sin(t * 12) * r,
                  white,
                  2,
                );
              } else if (b.kind === 'wave') oval(c, x, y, r, r, null, k, 3);
              else if (b.kind === 'chair' || b.kind === 'tin') {
                rect(c, x - r, y - r, 2 * r, r * 2, k);
                rect(c, x - r, y - 2, r * 2, 4, '#383e47');
              } else {
                oval(c, x, y, r, r * 0.82, k, '#ffeac6', 1.5);
                if (b.kind === 'burger') rect(c, x - r, y - 3, r * 2, 5, '#813929');
              }
            }
          }
        }
      paintTed(c, g, t, g.state === 'won' || g.finish > 0);
      if (g.buffs[11]) {
        let o = vec(p, g.time * 3, 60);
        sprite(c, 19, o.x, o.y, 32, g.time);
      }
      for (let j = this.fx.length - 1; j >= 0; j--) {
        const f = this.fx[j],
          step = live || g.state === 'won' ? dt : 0;
        f.life -= step;
        if (f.life <= 0) {
          this.pool.push(f);
          this.fx[j] = this.fx.at(-1);
          this.fx.pop();
          continue;
        }
        f.x += f.vx * step;
        f.y += f.vy * step;
        const { x, y, color: k, r } = f,
          q = f.life / f.total;
        c.globalAlpha = q;
        if (f.kind === 'spark') line(c, x, y, x - f.vx * 0.03, y - f.vy * 0.03, k, r * q + 0.3);
        if (f.kind === 'num') label(c, f.data, x, y - 20, r, k, 'center');
        if (f.kind === 'ring') oval(c, x, y, r * (1 - q), r * (1 - q), null, k, 3 + q * 6);
        if (f.kind === 'light') {
          c.globalAlpha = q * (r > 90 ? 0.33 : 0.76);
          light(c, x, y, r, k);
        }
        if (f.kind === 'smoke') {
          c.globalAlpha = q * 0.25;
          oval(c, x, y, r * (2 - q), r * (2 - q), k);
        }
        if (f.kind === 'link') {
          const m = (x + f.data.x) / 2 + sin(x) * 17,
            n = (y + f.data.y) / 2 + sin(y) * 14;
          line(c, x, y, m, n, k, 3);
          line(c, m, n, f.data.x, f.data.y, k, 3);
        }
      }
      c.globalAlpha = 1;
      // Die äussere Gefahrenkante bleibt über Impulsring und Funken lesbar.
      for (const f of g.fields)
        if (f.kind === 'warn') oval(c, f.x, f.y, f.r, f.r, null, '#ff3b29', 2);
      c.restore();
      if (!this.vignette || this.vw !== w || this.vh !== h) {
        this.vignette = c.createRadialGradient(w / 2, h / 2, h * 0.12, w / 2, h / 2, Math.hypot(w, h) * 0.53);
        this.vignette.addColorStop(0, '#03070a00');
        this.vignette.addColorStop(1, '#0306089e');
        this.vw = w;
        this.vh = h;
      }
      rect(c, 0, 0, w, h, this.vignette);
      if (g.health < 0.3 || (p.hurt > 0 && s.flash)) {
        c.strokeStyle = '#ed2b28a6';
        c.lineWidth = 10 + (p.hurt > 0 ? 20 : 0);
        c.strokeRect(0, 0, w, h);
      }
      const guide = [...targets, ...g.enemies.filter((e) => e.nest || e.boss)];
      if (g.ally && (!g.progress || g.m.type === 'protect' || dist(g.ally, p) > 145)) guide.unshift(g.ally);
      if (g.m?.type === 'clear' && g.enemies.length < 5) guide.push(...g.enemies);
      for (const o of guide) {
        const dx = (o.x - p.x) * z,
          dy = (o.y - p.y) * z,
          u = max(abs(dx) / (w / 2 - 38), abs(dy) / (h / 2 - 95));
        if (u <= 1) continue;
        c.save();
        c.translate(w / 2 + dx / u, h / 2 + dy / u);
        c.rotate(angle(p, o));
        c.beginPath();
        c.moveTo(13, 0);
        c.lineTo(-8, -9);
        c.lineTo(-3, 0);
        c.lineTo(-8, 9);
        c.closePath();
        c.fillStyle = o.ai ? '#ff644c' : o === g.shortcut ? amber : '#83ffba';
        c.fill();
        c.restore();
      }
      if (!mobile && input.mouse) this.crosshair(input.mouse.x, input.mouse.y, g);
      else {
        const o = vec({ x: w / 2, y: h / 2 }, p.a, 109 * z);
        this.crosshair(o.x, o.y, g);
      }
      this.hud(g, w, h, mobile, input.tab);
    }
    crosshair(x, y, g) {
      const c = this.c,
        d = 8 + g.p.recoil * 49 + g.gun.spread * 9;
      for (let i = 0; i < 4; i++) {
        const a = cos((i * PI) / 2),
          b = sin((i * PI) / 2);
        for (const size of [4, 2])
          line(c, x + a * d, y + b * d, x + a * (d + 8), y + b * (d + 8), size === 4 ? '#100e12' : white, size);
      }
      oval(c, x, y, 2, 2, red);
    }
    hud(g, w, h, mobile, tab) {
      const c = this.c,
        p = g.p,
        small = w < 700,
        compact = h < 500,
        ww = small ? w * 0.45 : min(w * 0.285, 285),
        hh = small || compact ? 52 : 69,
        x = w - ww - 10;
      panel(c, 10, 10, ww, hh);
      panel(c, x, 10, ww, hh, amber);
      const face = hh - 8,
        px = face + 20,
        bw = ww - face - 19;
      if (imgs.Ted.naturalWidth) {
        c.save();
        c.translate(14 + face / 2, 10 + hh / 2);
        c.rotate(p.hurt ? 0.21 : p.happy ? sin(g.time * 17) * 0.19 : sin(g.time * 2) * 0.045);
        c.drawImage(imgs.Ted, -face / 2, -face / 2, face, face * (g.health < 0.3 ? 0.88 : 1));
        c.restore();
      }
      label(c, Math.ceil(p.hp) + ' / ' + p.max, px, hh * 0.38 + 7, small ? 15 : 19, white);
      label(c, '+' + Math.ceil(p.shield), px + bw, hh * 0.38 + 7, small ? 13 : 17, cyan, 'right');
      bar(c, px, hh * 0.53 + 8, bw, hh * 0.19, g.health, red);
      bar(c, px, hh * 0.77 + 8, bw, 5, p.shield / 100, cyan);
      const ammo = g.buffs[13] || g.buffs[7] || g.daily?.rule === 2 ? '∞' : p.ammo + ' / ' + g.capacity;
      c.drawImage(guns[g.gun.id], x + 8, hh * 0.42 + 7, ww * 0.37, hh * 0.46);
      label(
        c,
        g.gun.name.toUpperCase(),
        x + ww - 9,
        hh * 0.23 + 10,
        small ? 15 : 19,
        colors[g.rank],
        'right',
        ww - 16,
      );
      label(
        c,
        p.reload ? 'NACHLADEN' : ammo,
        x + ww - 9,
        hh * 0.63 + 10,
        small ? 17 : 23,
        p.reload ? amber : white,
        'right',
        ww * 0.53,
      );
      bar(c, x + 8, hh + 2, ww - 16, 4, p.reload ? 1 - p.reload / p.load : p.ammo / g.capacity, amber);
      let mid = small ? 69 : 10,
        span = small ? w - 24 : min(385, w - ww * 2 - 44),
        mh = compact ? 40 : 54;
      panel(c, (w - span) / 2, mid, span, mh, '#89939a');
      label(
        c,
        fmt(g.score) + '   /   ' + clock(g.time) + '   /   ' + g.kills + ' K.O.',
        w / 2,
        mid + mh * 0.3,
        compact ? 16 : 20,
        white,
        'center',
        span - 14,
      );
      const target = g.practice
        ? 'Training  ·  ' + g.practice.name
        : g.m
          ? CT.objective(g.m, g.progress)
          : CT.modes[g.mode] +
            '  ·  ' +
            (g.mode === 4
              ? 'Boss ' + min(8, g.bossKills + 1) + ' / 8'
              : g.mode === 2
                ? Math.ceil(90 - g.time) + ' s'
                : g.mode === 3
                  ? 'Wechsel in ' + Math.ceil(g.nextGun - g.time) + ' s'
                  : 'Welle ' + g.wave);
      label(c, target, w / 2, mid + mh * 0.74, compact ? 13 : 16, amber, 'center', span - 10);
      let y = mid + mh + 6;
      if (g.boss) {
        const b = g.boss;
        panel(c, w / 2 - span / 2, y, span, 31, red);
        label(c, b.name.toUpperCase() + (b.guard ? '   /   SCHILD' : ''), w / 2, y + 11, 16, white, 'center');
        bar(c, w / 2 - span / 2 + 6, y + 22, span - 12, 6, b.hp / b.max, b.guard ? cyan : red);
        y += 37;
      }
      if (g.note > 0) {
        label(c, g.notice, w / 2, y + 13, compact ? 16 : 21, amber, 'center', w - 44);
        y += 27;
      }
      if (g.lastTalent?.until > g.time && !small)
        label(c, '◆  ' + g.lastTalent.name, w - 15, hh + 31, 16, cyan, 'right', ww);
      if (g.combo > 4 && !small) label(c, g.combo + '× SERIE', 20, hh + 36, 20, amber);
      if (g.health < 0.3) label(c, 'LEBEN KRITISCH', 20, hh + (small ? (g.boss ? 129 : 96) : 61), 16, red);
      const bottom = h - 31;
      panel(c, 0, bottom, w, 31, '#ffb939');
      label(c, 'LV. ' + g.level, 14, bottom + 15, 17, amber);
      const end = mobile ? 75 : 202;
      bar(c, 66, bottom + 12, w - end - 75, 7, g.xp / g.need, amber);
      label(c, floor(g.xp) + ' / ' + g.need, w - end + 4, bottom + 15, 13, white, 'right');
      if (!mobile)
        label(
          c,
          'LEER  ' +
            (p.dodge ? p.dodge.toFixed(1) : 'SPRUNG') +
            '     RMT  ' +
            (p.special ? p.special.toFixed(1) : 'IMPULS'),
          w - 12,
          bottom + 15,
          15,
          cyan,
          'right',
          181,
        );
      let j = 0;
      g.buffs.forEach((n, id) => {
        if (n <= 0) return;
        const x = w / 2 + (j++ - g.buffs.filter((v) => v > 0).length / 2 + 0.5) * 38;
        power(c, id, x, bottom - 30, 12);
        label(c, Math.ceil(n) + 's', x, bottom - 10, 12, n < 3 ? red : white, 'center');
      });
      const found = g.nearDrop,
        tip = !g.shotsFired && g.time < 8;
      let msg = found
        ? (mobile ? 'TAUSCHEN' : '[E]') + '   ' + weapons[found.id].name + '  ·  ' + rarity[found.rank]
        : g.practice
          ? g.practice.desc
          : g.radioTime > 0
            ? g.speech
            : tip
              ? mobile
                ? 'Links laufen  ·  Rechts ziehen zum Feuern'
                : 'WASD  Laufen     /     Maus  Zielen & feuern     /     Esc  Pause'
              : '';
      if (msg) {
        const mw = min(w - (mobile ? 112 : 28), 620),
          yy = bottom - (j ? 84 : 39);
        panel(c, (w - mw) / 2, yy, mw, 30, found ? colors[found.rank] : amber);
        label(c, msg, w / 2, yy + 15, 16, found ? colors[found.rank] : white, 'center', mw - 15);
      }
      if (tab) {
        panel(c, w / 2 - 145, h / 2 - 88, 290, 176, amber);
        [
          'LAUFENDE SCHICHT',
          g.kills + ' Abschüsse   ·   ' + Math.round((100 * g.hits) / max(1, g.shots)) + ' % Treffer',
          'Schaden   CHF ' + fmt(g.damage),
          g.cans + ' Dosen   ·   ' + g.lives + ' Reserveleben',
          g.bossKills + ' Bosse   ·   ' + g.peak + 'er-Serie',
        ].forEach((v, i) => label(c, v, w / 2, h / 2 - 60 + i * 30, 19, i ? white : amber, 'center'));
      }
    }
  }
  Object.assign(CT, { Renderer, clock, fmt });
})();
