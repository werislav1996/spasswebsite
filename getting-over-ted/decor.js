/* Painted backdrops, layered silhouettes and climbable props. Distances
   within a prop use 100 drawing units per metre, its top is always y=0. */
(() => {
  'use strict';
  const { PI, sin, cos, max, min, abs } = Math;
  const ink = '#182e3b',
    night = '#102937',
    snow = '#fff5d7',
    gold = '#ffbd43',
    ruby = '#c04c34';
  const colors = ['#c55037', '#f2ae48', '#4c8993', '#f4d396', '#619d84', '#884e4c'];
  const palette = [
    ['#163947', '#487071', '#a77850'],
    ['#503547', '#b56650', '#e4a358'],
    ['#163e50', '#4d9590', '#e9bf75'],
    ['#48a4be', '#88d3d1', '#fff1bc'],
    ['#564472', '#e87c61', '#ffca79'],
    ['#173b59', '#62809b', '#eeae7f'],
    ['#367baf', '#b1d8e8', '#ffe9bf'],
    ['#3e426f', '#a679ac', '#ffccb0'],
  ];
  class Art {
    constructor(c) {
      this.c = c;
    }
    box(x, y, w, h, col, r = 0, stroke = '', lw = 2) {
      const c = this.c;
      c.fillStyle = col;
      if (!r && !stroke) {
        c.fillRect(x, y, w, h);
        return;
      }
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = lw;
        c.stroke();
      }
    }
    dot(x, y, w, h, col, a = 0) {
      const c = this.c;
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, w, h, a, 0, 2 * PI);
      c.fill();
    }
    line(col, w, ...xy) {
      const c = this.c;
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(xy[0], xy[1]);
      for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
      c.stroke();
    }
    poly(col, ...xy) {
      const c = this.c;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(xy[0], xy[1]);
      for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
      c.closePath();
      c.fill();
    }
    grad(y, h, a, b) {
      const g = this.c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      return g;
    }
    glow(x, y, r, col) {
      const c = this.c,
        g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, col.slice(0, 7) + '00');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    text(s, x, y, col, size, font = 'Peak', width = 800) {
      const c = this.c;
      c.fillStyle = col;
      c.font = size + 'px ' + font + ', sans-serif';
      c.textAlign = 'center';
      c.fillText(s, x, y, width);
    }
    group(x, y, scale, angle, fn) {
      const c = this.c;
      c.save();
      c.translate(x, y);
      c.scale(scale, scale);
      c.rotate(angle);
      fn();
      c.restore();
    }
    leaf(x, y, r, a, col) {
      this.group(x, y, r, a, () => {
        this.c.beginPath();
        this.c.moveTo(0, 0);
        this.c.bezierCurveTo(21, -12, 13, -35, 0, -44);
        this.c.bezierCurveTo(-12, -30, -19, -18, 0, 0);
        this.c.fillStyle = col;
        this.c.fill();
        this.line('#fffaac44', 1, 0, -2, 0, -31);
      });
    }
    plant(x, y, s, herbs = false) {
      this.group(x, y, s, 0, () => {
        for (let j = -3; j < 4; j++)
          this.leaf(
            0,
            -27,
            1.05 + cos(j * 4) * 0.28,
            j * 0.36,
            ['#427666', '#60995f', '#86ad57', '#578f55'][(j + 3) & 3],
          );
        this.poly('#bc5e38', -20, -26, 20, -26, 15, 0, -15, 0);
        this.box(-23, -31, 46, 10, '#ed9858', 3);
        this.box(-11, -20, 6, 16, '#ffbd6959', 2);
        if (herbs) {
          this.box(-4, -46, 25, 12, snow, 2);
          this.text('BASIL', 8, -37, ink, 9);
        }
      });
    }
    window(x, y, w, h) {
      this.box(x - 12, y - 12, w + 24, h + 24, '#0c2736', 5);
      this.box(x, y, w, h, this.grad(y, h, '#438da2', '#ffda8d'));
      for (let i = 0; i < 10; i++) {
        const k = ((i * 47) % 35) + 9;
        this.box(x + (i * w) / 10, y + h - k, w / 10 + 1, k, '#496373');
      }
      for (let i = 1; i < 4; i++) this.box(x + (w * i) / 4 - 4, y, 8, h, '#243e48');
      this.box(x, y + h * 0.5 - 3, w, 7, '#243e48');
      this.box(x - 17, y + h, w + 34, 12, '#896044', 3);
    }
    pendant(x, y, s = 1) {
      this.group(x, y, s, 0, () => {
        this.line('#192634', 3, 0, -680, 0, -29);
        this.glow(0, 23, 100, '#ffbc5480');
        this.box(-8, -36, 16, 23, ink, 4);
        this.dot(0, 0, 12, 15, '#fff5ad');
        this.poly('#15353f', -34, 0, -26, -14, -12, -23, 12, -23, 26, -14, 34, 0);
        this.box(-35, -3, 70, 6, '#c89041', 2);
        this.poly(this.grad(0, 330, '#ffda753b', '#ffd67000'), -30, 2, 30, 2, 192, 330, -175, 330);
      });
    }
    books(x, y, n, s = 1) {
      this.group(x, y, s, 0, () => {
        for (let i = 0; i < n; i++) {
          const h = 27 + abs(sin(i * 47)) * 20;
          this.box(i * 10, -h, 9, h, colors[(i + 2) % 6], 1);
          this.box(i * 10 + 1, 5 - h, 7, 2, '#ffe6a8a8');
        }
      });
    }
    city(base, seed, color, windows) {
      for (let j = 0; j < 24; j++) {
        const x = j * 60 - 60 + (seed % 3) * 20,
          y = base - 42 - 100 * (sin(43 * j + seed) * 0.5 + 0.5);
        this.box(x, y, 61, 770, color);
        this.poly(color, x - 5, y + 2, x + 29, y - 25, x + 65, y + 2);
        for (let i = 0; i < 3; i++)
          for (let k = 0; k < 5; k++)
            if (sin((j + 3) * 13 + i + 8 * k) > 0.03)
              this.box(x + 9 + i * 17, y + 12 + 24 * k, 8, 13, windows);
      }
    }
    mountain(x, y, s, col) {
      this.group(x, y, s, 0, () => {
        this.poly(
          col,
          -300,
          290,
          -131,
          142,
          -82,
          112,
          0,
          0,
          61,
          87,
          88,
          99,
          200,
          226,
          300,
          290,
          300,
          700,
          -300,
          700,
        );
        this.poly(
          '#fff8edc7',
          -82,
          112,
          0,
          0,
          61,
          87,
          88,
          99,
          59,
          91,
          32,
          71,
          11,
          89,
          -12,
          53,
          -42,
          96,
          -50,
          80,
        );
        this.poly('#24446945', 0, 0, 0, 113, 120, 271, 300, 290, 61, 87);
      });
    }
    // A single transform for the cached mural and the moving details on it.
    // Limit the stretch of the clock faces and the sun on narrow screens.
    muralFrame(w, h, menu = false) {
      const bound = menu ? 0 : max(w / 1200, h / 780) * 0.78;
      const sx = max(bound, w / 1200),
        sy = max(bound, h / 780);
      this.c.translate((w - 1200 * sx) * 0.5, (h - 780 * sy) * 0.44);
      this.c.scale(sx, sy);
      // Keep the sun round and inside the safe part of the screen.
      return { orbX: 600 + min(246, (0.282 * w) / sx), ratio: sx / sy };
    }
    background(z, w, h, menu) {
      const c = this.c;
      const [a, b, d] = palette[z],
        g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, a);
      g.addColorStop(0.61, b);
      g.addColorStop(1, d);
      this.box(0, 0, w, h, g);
      const indoor = z < 3;
      // Fit the mural to the visible area with a small camera overscan.
      c.save();
      const { orbX, ratio } = this.muralFrame(w, h, menu);
      if (indoor) {
        for (let i = 0; i < 15; i++) {
          const x = i * 88;
          this.box(x, 0, 4, 780, '#14283522');
          this.box(x + 4, 0, 1, 780, '#fff19915');
        }
        this.box(0, 0, 1200, 31, '#14283291');
        if (z === 2) {
          for (let j = 0; j < 13; j++)
            for (let i = 0; i < 20; i++) this.box(i * 68 - (j % 2) * 32, j * 40, 66, 38, '#b6eee72b', 2);
        }
        this.window(menu ? 754 : 386, menu ? 116 : 91, menu ? 315 : 419, menu ? 219 : 232);
        this.poly(
          this.grad(170, 606, '#ffdf8833', '#fff2b300'),
          menu ? 750 : 386,
          164,
          menu ? 1069 : 804,
          164,
          634,
          780,
          137,
          780,
        );
        for (const x of [5, 944]) {
          this.box(x, 362, 248, 430, '#143341c2', 8);
          for (let j = 0; j < 3; j++) {
            this.box(x + 9, 447 + j * 124, 230, 13, '#663f36', 3);
            if (z === 2)
              for (let k = 0; k < 5; k++) {
                this.box(x + 20 + k * 42, 399 + j * 124, 33, 48, colors[(k + j) % 6], 6);
                this.box(x + 18 + k * 42, 397 + j * 124, 37, 7, '#293a44');
              }
            else this.books(x + 18, 447 + j * 124, 14, 1.51);
            this.plant(x + 185, 445 + j * 124, 1.17);
          }
        }
        this.box(0, 695, 1200, 102, '#1b2e34');
        if (!menu) {
          this.box(326, 537, 543, 99, z === 1 ? '#954b3f' : '#294951', 12);
          this.box(302, 634, 586, 131, z === 1 ? '#8a4032' : '#19333c', 18);
          this.plant(330, 547, 1.91);
          if (z !== 2) this.books(720, 536, 8, 1.67);
          this.box(390, 384, 112, 98, '#503938', 3);
          this.box(397, 391, 98, 84, '#df9868');
          this.mountainFrame(402, 393);
        }
        this.box(0, 0, 1200, 780, menu ? '#06202f3b' : '#15273164');
      } else {
        c.save();
        c.translate(orbX, 210);
        c.scale(1, ratio);
        this.glow(0, 0, 229, '#ffe8a66b');
        this.dot(0, 0, 66, 66, z === 7 ? '#fff6de' : '#fff2c3');
        if (z === 7) this.dot(19, -19, 51, 54, '#876398');
        c.restore();
        if (z !== 7) {
          for (let j = 0; j < 6; j++)
            this.mountain(82 + j * 242, 350 + sin(j * 5) * 74, 0.96, z === 6 ? '#6387ab' : '#777999');
          if (z !== 6) {
            this.city(562, 0, '#635572', '#ffde986a');
            this.city(702, 12, '#363d56', '#ffd57cbe');
            for (const x of [310, 339, 881]) {
              this.box(x, 331, 24, 215, '#3b4056');
              this.poly('#354158', x - 4, 332, x + 12, 235, x + 28, 332);
              this.dot(x + 12, 355, 9, 9, '#f9d78c');
              this.line('#403f4c', 2, x + 12, 350, x + 12, 355, x + 17, 355);
            }
          } else {
            this.mountain(810, 273, 1.58, '#365573');
            this.mountain(219, 407, 1.1, '#487495');
            for (let i = 0; i < 27; i++) {
              const x = i * 49,
                y = 500 + 102 * sin(i * 0.31);
              this.poly('#223f50', x - 83, 830, x, y, x + 83, 830);
            }
          }
        }
        if (z === 5) {
          for (const x of [180, 1010]) {
            this.box(x, 238, 35, 564, '#563d42');
            this.box(x - 210, 228, 415, 16, '#563d42');
            for (let j = 0; j < 15; j++)
              this.line('#daa65e', 4, x, 240 + 37 * j, x + 35, 275 + 37 * j, x, 276 + 37 * j);
            this.line('#503f4b', 3, x - 180, 228, x + 17, 154, x + 168, 229);
            this.line('#503f4b', 3, x + 17, 154, x + 17, 236);
          }
        }
        if (z === 3 || z === 7)
          for (let k = 0; k < 6; k++) {
            const x = k * 276 - 56,
              y = 297 + sin(k * 37) * 126;
            for (let j = 0; j < 5; j++)
              this.dot(x + j * 47, y + cos(9 * j) * 11, 74, 24 + 23 * sin(j * 0.72), '#fff9e657');
          }
        this.box(0, 0, 1200, 780, z === 6 ? '#0c284034' : '#32264737');
      }
      c.restore();
      const vignette = c.createRadialGradient(
        w * 0.55,
        h * 0.46,
        h * 0.14,
        w * 0.5,
        h * 0.5,
        max(w * 0.69, h * 0.72),
      );
      vignette.addColorStop(0, '#0b203000');
      vignette.addColorStop(1, '#03192bc9');
      this.box(0, 0, w, h, vignette);
    }
    // A little red mountain train. Draw it between rows of houses, or
    // behind the glass of the living room, with no playable silhouette.
    train(x, y, scale) {
      this.group(x, y, scale, 0, () => {
        for (let car = 0; car < 3; car++) {
          const end = car === 2,
            dx = car * 103;
          this.box(dx, 0, 102, 29, '#303b52', 7);
          this.box(dx + 1, 1, 100, 23, '#bc4a47', 6);
          this.box(dx + 2, 17, 99, 3, '#f5deac');
          for (let i = 0; i < 7; i++) {
            const lit = sin(i * 9 + car * 16) > -0.61;
            this.box(dx + 6 + i * 13, 5, 10, 9, lit ? '#ffe3a2' : '#4a5267', 2);
          }
          for (const wheel of [16, 83]) this.dot(dx + wheel, 28, 4, 4, '#16283b');
          if (end) {
            this.poly('#b94344', dx + 95, 0, dx + 107, 3, dx + 117, 23, dx + 94, 23);
            this.poly('#ffdf9c', dx + 97, 4, dx + 106, 5, dx + 111, 15, dx + 97, 15);
            this.glow(dx + 115, 19, 22, '#ffd47dcd');
            this.dot(dx + 115, 19, 2.8, 2.8, '#ffffd5');
          }
        }
        this.line('#263345', 2, 151, 0, 140, -10, 152, -18, 165, -10, 154, 0);
      });
    }
    // Motion is derived from the visual clock, so pausing and reduced
    // motion do not leave timers running behind the game.
    livingMural(z, w, h, t) {
      const c = this.c;
      c.save();
      const { orbX } = this.muralFrame(w, h);
      if (z < 3) {
        c.save();
        c.beginPath();
        c.rect(386, 91, 419, 232);
        c.clip();
        const trainX = 200 + ((t * 65) % 1080);
        if (z === 1) {
          this.box(386, 268, 419, 6, '#405061');
          for (let i = 0; i < 6; i++) this.box(410 + 76 * i, 274, 7, 55, '#425064');
          this.train(trainX, 256, 0.38);
        }
        this.glow(560 + 74 * sin(t * 0.26), 154, 158, '#ffe8a647');
        for (let i = 1; i < 4; i++) this.box(386 + (i * 419) / 4 - 4, 91, 8, 232, '#192f3b');
        this.box(386, 204, 419, 7, '#192f3b');
        c.restore();
        for (let i = 0; i < 3; i++) {
          const x = 405 + i * 105 + 7 * sin(t * 0.56 + i);
          this.poly(
            this.grad(200, 520, '#ffe6ab18', '#fff3c500'),
            x,
            212,
            x + 82,
            212,
            x - 88,
            720,
            x - 238,
            720,
          );
        }
      } else {
        if (z === 6) {
          // Swirls crossing the mountain pass behind the near snow shelves.
          for (let i = 0; i < 4; i++) {
            const x = ((t * (45 + 13 * i) + 447 * i) % 1830) - 290;
            const y = 479 + sin(i * 2.7) * 91 + 18 * cos(1.82 * i + t * 0.48);
            this.dot(x, y, 179, 5, '#e4f6ff2b', -0.04);
            this.dot(x - 47, y + 8, 139, 2, '#eefaff30', -0.042);
            for (let j = 0; j < 11; j++) {
              const v = t * 0.91 + i * 41 + j * 3.34;
              this.dot(
                x + 127 * sin(v * 0.52),
                y + 11 * sin(v) - 26 * (1 + cos(v * 0.52)),
                2,
                2,
                '#fbf8ff9c',
              );
            }
          }
        }
        // The evening city windows are tied to the actual house grid.
        if (z >= 3 && z <= 5) {
          for (let j = 0; j < 22; j++) {
            const roof = 702 - 42 - 100 * (sin(43 * j + 12) * 0.5 + 0.5);
            const x = j * 60 - 51 + 17 * (j % 3),
              y = roof + 12 + 24 * ((j * 7) % 4);
            const glow = sin(t * 0.31 + j * 3.822);
            if (glow > 0) {
              c.save();
              c.globalAlpha *= glow * 0.85;
              this.box(x, y, 8, 13, '#ffe5a0');
              this.glow(x + 4, y + 6, 17, '#ffc46365');
              c.restore();
            }
          }
        }
        if (z === 4 || z === 6) {
          const rail = z === 4 ? 674 : 703;
          this.box(-8, rail, 1220, 12, '#293955');
          for (let j = 0; j < 13; j++) {
            this.box(j * 106, rail + 10, 12, 175, '#2d3c53');
            this.line('#2d3c53', 7, j * 106 - 28, rail + 14, j * 106 + 6, rail + 47, j * 106 + 40, rail + 14);
          }
          const period = z === 4 ? 1720 : 2010;
          this.c.save();
          this.c.globalAlpha *= 0.66;
          this.train(((t * (z === 4 ? 134 : 99) + 605) % period) - 290, rail - 22, 0.72);
          this.c.restore();
        }
        if (z === 5) {
          for (const x of [197, 1027]) {
            const pulse = max(0, sin(2.3 * t)) ** 4;
            this.glow(x, 153, 10 + 22 * pulse, '#ff84686b');
            this.dot(x, 153, 3 + 2 * pulse, 3 + 2 * pulse, '#ffe1c4');
          }
        }
        if (z === 7) {
          for (let i = 0; i < 37; i++)
            this.star(
              32 + ((i * 147) % 1180),
              28 + ((i * 47) % 385),
              1.38 + 1.03 * sin(0.94 * t + i * 1.7),
              '#fff5cfa8',
            );
        } else {
          this.glow(orbX, 210, 243 + 22 * sin(0.4 * t), '#ffe7a638');
        }
      }
      window.TedScenery.draw(this, z, t);
      c.restore();
    }
    // The same little moth leads Ted upstairs and curls up on his box.
    moth(x, y, s, t) {
      this.group(x, y, s, -0.26 + 0.12 * cos(t * 6), () => {
        this.glow(0, 0, 41, '#ffbe4ead');
        const spread = 0.69 + 0.27 * sin(t * 28);
        for (const d of [-1, 1]) {
          this.dot(d * 7 * spread, -4, 6 * spread, 9, '#ffedac', d * 0.87);
          this.dot(d * 5 * spread, 3.6, 4 * spread, 5, '#ffb954', -d * 0.83);
          this.dot(d * 7 * spread, -5, 2 * spread, 2, '#ffba59');
          this.line('#ffe3a0', 1, 0, -3, d * 3, -8);
        }
        this.dot(0, 0, 1.65, 5, '#fffde2');
      });
    }
    heart(x, y, size, alpha) {
      const c = this.c;
      this.group(x, y, size, 0, () => {
        c.globalAlpha *= alpha;
        c.beginPath();
        c.moveTo(0, 1);
        c.bezierCurveTo(-0.2, 0.68, -1, 0.27, -1, -0.35);
        c.bezierCurveTo(-1, -1.09, -0.24, -1.1, 0, -0.57);
        c.bezierCurveTo(0.24, -1.1, 1, -1.09, 1, -0.35);
        c.bezierCurveTo(1, 0.27, 0.2, 0.68, 0, 1);
        c.fillStyle = '#ff8069';
        c.fill();
        this.dot(-0.55, -0.49, 0.19, 0.13, '#ffe1c5', -0.64);
      });
    }
    dawn(w, h, phase, t) {
      const c = this.c,
        unit = min(w, h);
      const sx = w * 0.724,
        sy = h * (0.52 - 0.21 * phase);
      c.save();
      c.globalAlpha *= min(1, phase * 3);
      const sky = this.grad(0, h, '#765581', '#ffca8f');
      sky.addColorStop(0.46, '#f59c78');
      sky.addColorStop(0.72, '#ffdc90');
      this.box(0, 0, w, h, sky);
      this.glow(sx, sy, unit * 0.56, '#ffe093df');
      this.dot(sx, sy, unit * 0.089, unit * 0.089, '#fff7c6');
      for (let i = 0; i < 18; i++) {
        const x = w * (((i * 0.271 + t * 0.004) % 1.3) - 0.15),
          y = h * (0.16 + 0.022 * (i % 12));
        this.dot(x, y, w * (0.034 + 0.043 * abs(sin(3 * i))), 2.3 + 1.7 * cos(i), '#fff7bd38');
      }
      for (let i = 0; i < 7; i++)
        this.mountain(
          (i * 0.196 - 0.076) * w,
          h * (0.59 + 0.11 * sin(i * 19 + 0.3)),
          max(w / 1400, h / 1024),
          '#a47882',
        );
      for (let i = 0; i < 10; i++)
        this.mountain(
          (i * 0.14 - 0.125) * w,
          h * (0.735 + 0.087 * cos(i * 47)),
          max(w / 1400, h / 1024),
          '#625777',
        );
      const haze = this.grad(h * 0.51, h * 0.49, '#ffbc8800', '#ffce9fc2');
      this.box(0, h * 0.51, w, h * 0.49, haze);
      for (let row = 0; row < 3; row++) {
        // Draw a single contour per cloud bank so the scallops don't overlap
        // as transparent, disconnected circles on a tall phone.
        const base = (0.765 + row * 0.079) * h,
          step = max(w / 10, unit * 0.19);
        const drift = sin(0.22 * t + row) * step * 0.55;
        c.beginPath();
        c.moveTo(-2 * step, h);
        for (let j = -2; j <= Math.ceil(w / step) + 2; j++) {
          const x = j * step + drift,
            y = base + cos(1.45 * j + row * 4) * 0.039 * unit;
          const rise = unit * (0.045 + 0.046 * abs(sin(j * 3.7 + row)));
          if (j === -2) c.lineTo(x, y);
          c.bezierCurveTo(
            x + step * 0.15,
            y - rise,
            x + step * 0.9,
            y - rise,
            x + step,
            base + cos(1.45 * (j + 1) + row * 4) * 0.039 * unit,
          );
        }
        c.lineTo(w + 2 * step, h);
        c.closePath();
        c.fillStyle = this.grad(
          base - 0.068 * unit,
          h - base + 0.068 * unit,
          ['#ffefd390', '#ffdea9c9', '#ffeed2dc'][row],
          '#d58a7c99',
        );
        c.fill();
      }
      c.restore();
    }
    mountainFrame(x, y) {
      this.poly('#345161', x, y + 82, x + 44, y + 17, x + 90, y + 82);
      this.dot(x + 69, y + 22, 14, 14, '#ffecb7');
    }
    string(w, h, t) {
      const c = this.c;
      c.save();
      c.lineWidth = 2.8;
      c.lineCap = 'round';
      const count = max(8, Math.round(w / 78));
      let last;
      for (let i = 0; i <= count; i++) {
        const x = (i * w) / count,
          y = h * (0.012 + 0.096 * sin((i / count) * PI) ** 2);
        if (last) this.line('#14212a', 2.5, ...last, x, y);
        this.box(x - 3, y, 6, 9, '#1b3034');
        this.dot(x, y + 11, 4, 6, i % 3 === 2 ? '#ffc964' : '#fff5b0');
        this.glow(x, y + 11, 24 + 3 * sin(i + t), '#ffb43884');
        last = [x, y];
      }
      c.restore();
    }
    paw(x, y, s, color) {
      this.group(x, y, s, -0.18, () => {
        this.dot(0, 4, 10, 7, color);
        for (let i = 0; i < 4; i++) this.dot((i - 1.5) * 6.6, -8 + abs(i - 1.5) * 3, 3, 4.5, color);
      });
    }
    wood(x, y, w, h, base = '#a75c34') {
      this.box(x, y, w, h, this.grad(y, h, base, '#6f3b2d'), 3, '#3d302a', 2);
      this.box(x + 2, y + 1, w - 4, 3, '#ffda818e', 1);
      for (let j = 0; j < 4; j++)
        this.line(
          '#52281769',
          0.95,
          x + w * (0.04 + j * 0.115),
          y + 5 + j * 0.21 * h,
          x + w * (0.52 + j * 0.13),
          y + 4 + j * 0.21 * h,
        );
      for (const sx of [x + 7, x + w - 7]) this.dot(sx, y + h / 2, 1.7, 1.7, '#49332b');
    }
    carton(x, y, w, h, id = 0) {
      const col = ['#ca8143', '#a95932', '#c78746', '#d69a51'][id % 4];
      this.box(x, y, w, h, this.grad(y, h, col, '#9c5131'), 3, '#503032', 2);
      this.box(x + 1, y + 1, w - 2, 4, '#f1b768');
      this.box(x + w * 0.37, y, w * 0.21, h, '#ffd88c73');
      this.line('#75432f', 1, x + w * 0.47, y + 3, x + w * 0.47, y + min(h * 0.45, 22));
      this.box(x + w * 0.64, y + h * 0.33, w * 0.28, h * 0.38, '#f6ddaa', 1);
      for (let i = 0; i < 8; i++) this.box(x + w * (0.675 + 0.026 * i), y + h * 0.51, 1, h * 0.15, '#664639');
      this.text('↑↑', x + w * 0.18, y + h * 0.76, '#683623', min(23, h * 0.41), 'monospace', w * 0.29);
    }
    book(x, y, w, h, i) {
      this.box(x, y, w, h, colors[i % 6], 3, night, 2);
      this.box(x + 6, y + 4, w - 7, h - 8, '#f4ddb0', 2);
      this.line('#b39066', 1, x + 12, y + h * 0.5, x + w - 6, y + h * 0.5);
      this.box(x + 3, y + 1, 8, h - 2, colors[i % 6], 2);
    }
    rope(x, y, len) {
      this.line('#332d32', 5, x, y, x, y + len);
      this.line('#d1a566', 2, x - 1, y, x - 1, y + len);
    }
    star(x, y, r, col) {
      const a = [];
      for (let i = 0; i < 10; i++) {
        const f = (i * PI) / 5,
          s = i % 2 ? r * 0.52 : r;
        a.push(x + sin(f) * s, y - cos(f) * s);
      }
      this.poly(col, ...a);
    }
    // Recessed structures sit behind the bright, load-bearing lips.
    support(l, side, t) {
      const c = this.c,
        w = l.width * 100,
        k = l.kind,
        z = l.zone;
      if (!l.id || z === 7 || l.kind === 'bed' || l.shortcut || l.broken) return;
      if (window.TedTerrain?.support(this, l, t)) return;
      if (l.motion === 'trolley') {
        const x = 100 * (l.ox - l.x);
        this.box(x - w * 0.46, 98, w * 0.92 + 64, 9, '#384750', 3, ink);
        for (const dx of [-1, 1]) {
          this.dot(w * 0.36 * dx, 90, 9, 9, ink);
          this.dot(w * 0.36 * dx, 90, 5, 5, '#afc5c8');
          this.dot(w * 0.36 * dx + 3 * sin(x * 0.11), 90 + 3 * cos(x * 0.11), 2, 2, ink);
        }
        this.line(gold, 3, x + w * 0.44 + 33, 97, x + w * 0.44 + 40, 102, x + w * 0.44 + 33, 107);
        return;
      }
      if (l.motion === 'hoist') {
        const x = 100 * (l.ox - l.x),
          y = 100 * (l.y - l.oy);
        for (const side of [-1, 1]) {
          const end = side * w * 0.4;
          this.line(ink, 4, x + end - 63, y - 87, x + end, y);
          this.line('#dcc898', 1.7, x + end - 63, y - 87, x + end, y);
          this.dot(x + end - 63, y - 87, 8, 8, ink);
          this.dot(x + end - 63, y - 87, 4, 4, gold);
          this.dot(end, 1, 6, 6, ink);
        }
        this.line('#433f46', 4, x - w * 0.4 - 63, y - 89, x + 226, y - 89);
        for (let i = -1; i < 2; i++)
          this.group(i * 32, 10, 0.65, 0.08 * sin(t * 4 + i), () => {
            this.poly(['#d66152', '#eedda8', '#5595b3'][i + 1], -17, 0, 17, 0, 21, 49, -17, 47);
            this.box(-8, -5, 6, 14, '#b99158', 2);
          });
        return;
      }
      if (l.motion === 'seesaw') {
        this.poly('#374856', -35, 69, 0, 12, 35, 69);
        this.dot(0, 28, 13, 13, ink);
        this.dot(0, 28, 8, 8, gold);
        this.box(-46, 64, 92, 10, snow, 5);
        return;
      }
      if (['chandelier', 'beam', 'pan'].includes(l.motion)) {
        const hx = (l.ox - l.x) * 100,
          hy = (l.y - l.oy) * 100 - 131;
        this.line(ink, 6, side * 274, hy - 33, hx, hy);
        this.line('#b4a78a', 2, side * 274, hy - 34, hx, hy - 2);
        this.dot(hx, hy, 7, 7, ink);
        this.dot(hx, hy, 3, 3, gold);
        const end = l.kind === 'beam' ? -45 : 0;
        this.line(ink, 4, hx, hy, 0, end);
        this.line('#b59d72', 1.4, hx, hy, 0, end);
        return;
      }
      if (l.motion === 'crane') {
        const hx = (l.ox - l.x) * 100 - 120,
          mid = -154 - 15 * cos(l.arm);
        this.line('#46383a', 19, hx, 58, hx, mid);
        this.line('#d59127', 13, hx, 58, hx, mid);
        this.line(ink, 19, hx - 48, mid, 0, mid);
        this.line('#ffb435', 14, hx - 48, mid, 0, mid);
        this.line(ink, 3, hx, mid - 41, 0, mid, 0, -62);
        this.dot(0, mid, 6, 6, ink);
        this.box(hx - 38, mid - 25, 32, 22, '#9ea7ae', 2, ink);
        this.box(hx - 16, mid - 38, 32, 33, '#ffc054', 3, ink);
        this.box(hx - 12, mid - 34, 24, 15, '#254758', 2);
        return;
      }
      const depth = 112 + 14 * (l.id % 3),
        ext = max(0, 440 - abs(l.x) * 100);
      const slat = '#152f3c',
        lit = '#a67950',
        beam = '#3c4242';
      if (
        [
          'pan',
          'lamp',
          'hammock',
          'aerial',
          'washing',
          'beam',
          'cargo',
          'cabin',
          'bell',
          'fish',
          'parasol',
        ].includes(k)
      ) {
        if (k === 'cabin' || k === 'parasol') return;
        this.line('#19333e', 7, 0, -132, side * max(210, ext + 46), -179);
        this.line('#455559', 2, 0, -134, side * max(210, ext + 46), -181);
        this.dot(0, -132, 7, 7, slat);
        if (k === 'washing' || k === 'hammock')
          for (const s of [-1, 1]) this.line('#e7d6a9', 2, s * (w / 2), 4, 0, -132);
        else this.rope(0, -132, 131);
        return;
      }
      if (k === 'tyre') {
        // The tyre rolls along a fixed rail. Only its tread is in the play plane.
        const rail = (l.ox - l.x) * 100;
        this.wood(rail - 112, 59, 224, 9, '#6b4835');
        for (const side of [-1, 1]) {
          this.line('#18343d', 5, rail + side * 86, 70, rail + side * 53, 92);
          this.dot(rail + side * 86, 63, 2, 2, '#d8b87b');
        }
        return;
      }
      if (!l.active || k === 'chair') return;
      c.save();
      c.scale(side, 1);
      if (z < 3) {
        const qw = w * 0.84;
        this.box(-qw * 0.5, 8, qw, depth, '#3e3834', 3, night);
        if (l.id % 3 === 0 || z === 2) {
          this.box(-qw * 0.5 + 6, 11, qw - 12, depth - 18, z === 2 ? '#416466' : '#81503d', 3);
          for (let i = 0; i < 3; i++) {
            const sy = 14 + (i * (depth - 22)) / 3;
            this.box(-qw * 0.5 + 9, sy, qw - 18, (depth - 33) / 3, z === 2 ? '#486f6a' : '#613b31', 4, slat);
            this.box(-10, sy + 8, 20, 4, lit, 2);
          }
        } else {
          this.box(-qw * 0.5 + 8, 11, qw - 16, depth - 13, '#1e2b32', 2);
          this.books(-qw * 0.5 + 11, depth - 9, Math.floor((qw - 22) / 9), 0.9);
          this.wood(-qw * 0.5 + 4, depth - 8, qw - 8, 9, '#754337');
          this.wood(-qw * 0.5 + 4, depth * 0.56, qw - 8, 7, '#704734');
          this.carton(-qw * 0.3, depth * 0.56 - 34, qw * 0.62, 34, 1);
        }
        this.box(-qw * 0.5, 9, qw, depth - 9, '#14273481', 2);
        this.line('#1429389a', 12, qw * 0.4, depth - 9, qw * 0.4 + 48, depth + 49);
        this.line('#1429389a', 12, -qw * 0.42, depth - 9, -qw * 0.42 - 35, depth + 49);
      } else if (z < 5) {
        this.box(-w * 0.41, 12, w * 0.82, depth + 45, '#674340', 2, night, 3);
        this.box(w * 0.23, 12, w * 0.18, depth + 45, '#3c3642');
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 2; i++) {
            const xx = -w * 0.32 + w * 0.28 * i,
              yy = 36 + j * 46;
            this.box(xx, yy, 18, 27, '#213746', 1, '#997064', 2);
            if ((j + i + l.id) % 4 === 0) this.box(xx + 1, yy + 1, 16, 24, '#e79959');
            this.line('#48333b', 2, xx, yy + 11, xx + 18, yy + 11);
            this.line('#48333b', 2, xx + 9, yy, xx + 9, yy + 27);
          }
        for (let j = 0; j < 8; j++) this.line('#886454', 1, w * 0.26, 24 + j * 17, w * 0.39, 24 + j * 17);
      } else if (z === 5) {
        const x = w * 0.4;
        for (const s of [-1, 1]) this.box(s * x - 5, 7, 10, depth + 52, slat, 3);
        for (let j = 0; j < 2; j++) {
          const h = j * 82;
          this.line(beam, 7, -x, h + 7, x, h + 86);
          this.line(beam, 7, x, h + 7, -x, h + 86);
          this.line('#825b41', 2, x, h + 5, -x, h + 84);
          this.dot(0, h + 46, 6, 6, '#20313a');
        }
      } else {
        this.poly(
          '#30475d',
          -w * 0.45,
          6,
          w * 0.46,
          6,
          w * 0.67,
          43,
          w * 0.39,
          84,
          w * 0.65,
          147,
          -w * 0.33,
          183,
          -w * 0.23,
          107,
          -w * 0.6,
          56,
        );
        this.poly('#466581', -w * 0.43, 9, -w * 0.11, 12, -w * 0.22, 107, -w * 0.6, 56);
        this.poly('#223a55', w * 0.18, 15, w * 0.41, 8, w * 0.67, 43, w * 0.39, 84);
        this.line('#547a91', 3, -w * 0.36, 58, -w * 0.27, 73, 0, 89);
      }
      c.restore();
    }
    ledge(l, t, m) {
      const c = this.c,
        k = l.kind,
        w = 100 * l.width,
        x = -w / 2,
        y = 0;
      if (l.broken) {
        if (l.broken < 0.7) {
          c.globalAlpha *= 1 - l.broken / 0.7;
          c.setLineDash([6, 6]);
          this.line('#fff2d4', 3, x, 0, -x, 0);
          c.setLineDash([]);
        }
        return;
      }
      if (k === 'wool-loop') {
        const x = (l.ox - l.x) * 100;
        const y = (l.y - l.oy) * 100 - 84;
        this.line('#732d52', 7, x, y, 0, -20);
        this.line('#ffc3bb', 3, x, y, 0, -20);
        this.dot(x, y, 25, 22, ink);
        this.dot(x, y, 23, 20, '#b83c70');
        for (let j = -2; j <= 2; j++)
          this.line('#ffb0c2', 3, x + j * 6 - 9, y + 12 - abs(j) * 2, x + j * 6 + 9, y - 12 + abs(j) * 2);
        const r = w * 0.5;
        this.glow(0, 0, r * 1.7, '#ffc58788');
        c.beginPath();
        c.ellipse(0, 0, r, 21, 0, 0, 2 * PI);
        for (const [width, color] of [[12, ink], [8, m.held === l ? gold : '#ff94ab'], [2, '#ffe8d8']]) {
          c.lineWidth = width;
          c.strokeStyle = color;
          c.stroke();
        }
        this.star(r, -4, 4 + sin(t * 3), snow);
        return;
      }
      if (l.shortcut) {
        this.line('#49353b', 5, 0, -49, 0, -11);
        this.box(-18, -57, 36, 9, '#61413d', 3, ink);
        this.dot(0, 2, 16, 16, '#342c35');
        this.dot(0, 2, 12, 12, gold);
        this.dot(0, 2, 8, 8, '#423946');
        this.star(11, -7, 3 + 2 * sin(3 * t), snow);
        return;
      }
      if (!l.active && l.motion === 'deploy') return;
      if (window.TedTerrain?.draw(this, l, t, m)) return;
      const edge = (h = 14, base = '#aa623d') => this.wood(x, 0, w, h, base);
      const metal = (h = 14) => {
        this.box(x, 0, w, h, this.grad(0, h, '#c1d9df', '#456579'), 3, night, 2);
        this.box(x + 3, 1, w - 6, 2, '#e4f7ff');
      };
      const post = (len = 59) => this.wood(-7, 6, 14, len);
      const redCross = (x, y) => {
        this.box(x - 10, y - 3, 20, 6, snow);
        this.box(x - 3, y - 10, 6, 20, snow);
      };
      if (!l.id) {
        this.box(-1800, 0, 3600, 1600, this.grad(0, 230, '#604036', '#142733'));
        for (let j = 0; j < 4; j++)
          for (let i = -4; i < 5; i++)
            this.wood(i * 235 + (j % 2) * 117, j * 26, 234, 26, j % 2 ? '#955439' : '#885037');
        this.box(-1800, 4, 3600, 114, this.grad(4, 114, '#0a192211', '#0b202cec'));
        this.box(-1800, 0, 3600, 5, '#ebae62');
        return;
      }
      if (!l.active) c.globalAlpha *= 0.38;
      if (k === 'stack') {
        this.carton(x + 5, 48, w - 10, 39, 2);
        this.carton(x - 4, 22, w - 9, 28, 3);
        this.carton(x, 0, w, 24, 1);
        if (l.stress) {
          this.group(-x - 16, 6, 1, 0.08 + l.stress ** 1.6 * 1.52, () => {
            this.box(0, 0, 39, 10, '#cf8543', 2, '#6f3d2d', 2);
            this.line('#ffe0a1', 2, 5, 2, 35, 2);
            this.line('#855638', 1.5, 12, 3, 12, 8);
          });
        }
        for (let i = 0; i < 4; i++) this.line('#794634', 1.6, -21 + i * 4, 8, -19 + i * 4, 17);
      } else if (k === 'toaster') {
        const hot = l.timer / 0.65;
        this.glow(0, 4, w * 0.43, '#ff9148a4');
        this.box(x + 12, -1, w - 24, 29, '#ffd58f', 10, '#b76c36', 5);
        this.box(x, 10, w, 53, this.grad(10, 53, '#ff8a63', '#a2363b'), 13, ink, 2);
        this.box(x + 8, 10, w - 16, 6, '#642e34', 3);
        this.box(x + 19, 31, w - 57, 14, '#351f26', 6);
        this.box(x + 22, 34, (w - 63) * hot, 8, '#ffd955', 4);
        this.dot(-x - 20, 38, 10, 10, '#f5dfb5');
        this.line('#572c27', 3, -x - 20, 38, -x - 20 + 7 * sin(hot * 3), 38 - 7 * cos(hot * 3));
        this.box(-x + 1, 20 + hot * 21, 13, 6, ink, 2);
      } else if (k === 'butter') {
        this.box(x - 6, 20, w + 12, 13, '#eafaff', 6, ink);
        this.box(x, 0, w, 24, this.grad(0, 24, '#fff5a7', '#ffc033'), 5, '#b97236');
        for (let i = -1; i <= 1; i++) this.box(i * w * 0.33, 16, 9, 17 + 4 * sin(t + i), '#ffdf73', 5);
        this.line(snow, 3, x + 6, 4, -x - 10, 4);
        this.star(w * 0.35, 4, 5 + sin(4 * t), snow);
      } else if (k === 'cloud') {
        this.glow(0, 9, w * 0.62, '#fff4cd7c');
        for (let i = -2; i <= 2; i++) {
          const radius = w * (0.155 - 0.018 * abs(i));
          this.dot(i * w * 0.19, 16 + 3 * sin(t + i), radius, 17, '#bfcee9');
          this.dot(i * w * 0.19, 10 + 3 * sin(t + i), radius, 14, snow);
        }
        this.box(x + 6, 0, w - 12, 12, snow, 6);
        for (let i = -2; i <= 2; i++) this.dot(i * w * 0.18, 33 + 7 * sin(2 * t + i), 2, 3, '#fbf0cb');
      } else if (k === 'books' || k === 'slices') {
        for (let j = 2; j >= 0; j--) this.book(x + (j % 2 ? 7 : 0), j * 16, w - 3 * j, 16, j + l.id);
      } else if (k === 'boxes') {
        this.carton(x + 4, 32, w - 8, 67, 1);
        this.carton(x, 0, w, 36, 3);
      } else if (k === 'crate' || k === 'cargo') {
        if (k === 'cargo') this.line('#253e4a', 3, x + 9, 0, 0, -62, -x - 9, 0);
        for (let j = 0; j < 3; j++) this.wood(x, j * 18, w, 18);
        for (const side of [-1, 1]) this.line('#e8a157', 8, x + 8, 27 + side * 21, -x - 8, 27 - side * 21);
      } else if (k === 'tyre' || k === 'pipe') {
        this.dot(0, 29, -x, 30, k === 'tyre' ? '#192736' : '#848685');
        this.dot(0, 30, -x * 0.67, 18, '#263b43');
        for (let j = 0; j < 12; j++) {
          const a = (j * PI) / 6 + (l.roll || 0);
          this.line(
            '#94adb1a6',
            3,
            cos(a) * (-x - 4),
            29 + sin(a) * 27,
            cos(a) * (-x - 13),
            29 + sin(a) * 20,
          );
        }
      } else if (k === 'rack' || k === 'railing' || k === 'gutter' || k === 'aerial' || k === 'steel') {
        if (k === 'aerial') {
          post(75);
          for (const side of [-1, 1]) this.line(ink, 4, 0, 46, side * w * 0.38, 24);
        } else if (k === 'rack') for (let i = -2; i <= 2; i++) this.box(i * w * 0.2 - 3, 5, 6, 53, '#334652');
        else if (k !== 'railing') {
          this.box(x + 4, 11, w - 8, 19, '#303e4d');
          this.box(x, 23, w, 6, '#68889a');
        }
        metal(10);
      } else if (k === 'tv') {
        this.box(x, 0, w, 83, night, 5);
        this.box(x + 7, 7, w - 14, 63, '#397084', 4);
        // An aquarium channel on the moving television.
        this.box(x + 9, 8, w - 18, 44, this.grad(8, 44, '#59b7c0', '#285782'));
        for (let j = 0; j < 7; j++)
          this.dot(((j - 3) * (w - 34)) / 7, 47 - ((t * 14 + j * 13) % 35), 2, 2, '#d2f7ec96');
        this.group((w * 0.5 - 33) * sin(t * 0.97), 30 + 6 * sin(2.6 * t), 1, 0, () => {
          this.c.scale(cos(t * 0.97) > 0 ? 1 : -1, 1);
          this.poly('#f18a40', -7, 0, -17, -8, -17, 8);
          this.dot(0, 0, 12, 7, '#ffc358');
          this.dot(6, -2, 2, 2, night);
        });
        this.text('TED • TV', 0, 66, snow, 15);
        for (let i = 0; i < 13; i++) this.box(x + 8, 8 + i * 5, w - 16, 1, '#fff3cf39');
        this.dot(-x - 9, 77, 2, 2, '#ff5544');
      } else if (k === 'sofa' || k === 'pillow' || k === 'bed' || k === 'awning') {
        const col =
          k === 'sofa' ? '#bb4442' : k === 'bed' ? '#b63e37' : k === 'pillow' ? '#ab82bc' : '#248581';
        if (k === 'sofa') {
          this.box(x + 4, 16, w - 8, 37, '#792835', 10);
          for (const side of [-1, 1]) this.wood(side * (-x - 24), 39, 12, 25);
        }
        this.box(x, 0, w, 31, this.grad(0, 31, col, '#752e40'), 13, ink, 2);
        for (let j = 7; j < w - 6; j += 9) this.box(x + j, 15, 4, 1.5, '#ffcf88');
        if (k === 'bed') {
          this.box(x, -13, w, 23, '#ffe2a8', 12);
          this.dot(-x - 31, -9, 28, 18, '#ffcf82');
          this.text('TED', 0, 23, '#ffedbb', 21);
        }
      } else if (k === 'lamp' || k === 'pan') {
        if (k === 'lamp') {
          this.glow(0, 26, 93, '#ffc855a3');
          this.box(x, 0, w, 8, gold, 4, ink);
          for (let j = -2; j <= 2; j++) {
            const p = j * w * 0.204,
              h = 23 + (2 - abs(j)) * 8;
            this.line('#be843f', 4, 0, 5, p, h, p, h + 6);
            this.glow(p, h + 5, 18, '#ffd658c2');
            this.dot(p, h + 7, 6, 8, '#fff3bd');
            this.poly('#d7edff', p - 4, h + 18, p, h + 31, p + 4, h + 18);
          }
        } else {
          this.box(x, 0, w * 0.72, 28, '#263441', 11, ink);
          this.box(x, 0, w, 7, '#84989b', 2);
          this.box(w * 0.16, 0, w * 0.34, 10, '#8c3b2b', 4);
        }
      } else if (k === 'chair' || k === 'dish') {
        post(53);
        this.group(0, 10, 1, 0, () => {
          this.box(-w * 0.37, 32, w * 0.74, 6, ink, 3);
          this.box(x, 1, w, k === 'dish' ? 13 : 22, k === 'dish' ? '#60839a' : '#874032', 9, ink);
          if (k === 'chair') for (const side of [-1, 1]) this.dot(side * w * 0.33, 41, 7, 7, ink);
        });
        metal(7);
        if (k === 'dish') this.line('#ddedf5', 4, 0, 23, 25, 8, 36, 12);
      } else if (k === 'catTree' || k === 'pine') {
        if (k === 'catTree') {
          post(96);
          for (let j = 1; j < 14; j++) this.box(-10, j * 7, 20, 4, '#e1b372', 2);
          edge(14, '#c9976a');
          this.box(x, -1, w, 7, '#ebd0a0', 3);
        } else {
          post(94);
          for (let j = 2; j >= 0; j--)
            this.poly(
              j === 1 ? '#317362' : '#1a554c',
              x - 3,
              38 + j * 21,
              0,
              -6 + j * 15,
              -x + 3,
              38 + j * 21,
            );
          this.box(x, 0, w, 9, snow, 7);
        }
      } else if (k === 'burger') {
        this.box(x, 27, w, 18, '#efac46', 8, ink);
        this.box(x + 1, 20, w - 2, 14, '#783d2c', 6);
        this.box(x - 3, 16, w + 6, 7, '#6eb94f', 3);
        this.poly('#ffca3a', x, 15, 2, 32, -x, 15);
        this.box(x, 0, w, 17, '#f6aa3f', [16, 16, 3, 3], ink);
        for (let i = -3; i <= 3; i++) this.dot(i * 14, 7, 3, 1.3, snow, i);
      } else if (k === 'fridge' || k === 'drawer' || k === 'sink' || k === 'platter') {
        if (k === 'fridge' || k === 'drawer') {
          this.box(x, 0, w, k === 'fridge' ? 94 : 37, this.grad(0, 86, '#e7efdd', '#7899aa'), 6, night);
          this.box(x + 9, 13, 6, k === 'fridge' ? 28 : 14, '#465a67', 3);
          if (k === 'fridge') {
            this.box(x, 48, w, 4, ink);
            this.box(13, 9, 29, 29, '#fdd26f', 1);
            this.paw(27, 23, 0.63, '#ae432b');
          }
        } else {
          metal(9);
          this.box(x + 4, 9, w - 8, k === 'sink' ? 37 : 8, '#638293', 8);
        }
      } else if (k === 'pot' || k === 'herbs') {
        this.poly('#9d4533', x, 6, -x, 6, -x - 13, 57, x + 13, 57);
        this.box(x, 0, w, 14, '#df7247', 4, ink);
        if (!m.basil || k === 'pot') this.plant(k === 'herbs' ? -47 : 17, 0.5, 0.92, k === 'herbs');
      } else if (k === 'washing' || k === 'hammock') {
        this.line('#ebdeb1', 3, x, 0, -x, 0);
        for (let j = 0; j < 4; j++) {
          const d = (w - 6) / 4;
          this.box(x + 4 + j * d, 0, d - 3, 24 + sin(j * 17 + t) * 7, colors[j], 3);
          this.box(x + 8 + j * d, -4, 4, 10, '#febd59');
        }
        if (k === 'hammock') this.dot(0, 24, w * 0.49, 13, '#3c837e');
      } else if (k === 'parasol') {
        post(76);
        this.poly('#e64e3b', x, 14, x + 13, 0, -x - 13, 0, -x, 14);
        for (let j = 0; j < 7; j++) this.box(x + (j * w) / 7, 10, w / 7, 9, j % 2 ? snow : '#d64033', 4);
      } else if (k === 'chimney' || k === 'tiles' || k === 'chalet') {
        if (k === 'chimney')
          for (let i = 0; i < 4; i++)
            for (let j = 0; j < 3; j++)
              this.box(x + (j * w) / 3, i * 15, w / 3 - 1, 14, (i + j) % 2 ? '#ab513d' : '#8e4338', 2);
        if (k === 'chalet') {
          this.wood(x + 5, 7, w - 10, 58);
          for (const side of [-1, 1]) this.box(side * 29 - 11, 22, 22, 22, gold, 2);
        }
        this.box(x, 0, w, 12, k === 'chalet' ? snow : '#783a38', 3, night);
        if (k === 'tiles')
          for (let i = 0; i < 6; i++) this.box(x + (w * i) / 6, 0, w / 6 - 2, 20, '#be5339', 4);
      } else if (k === 'sign' || k === 'swiss') {
        post(71);
        this.box(x, 0, w, 35, k === 'swiss' ? ruby : '#19384c', 4, snow);
        if (k === 'swiss') this.redFlag(x + 17, 17);
        this.text(
          k === 'swiss' ? 'PILATUS ↗' : 'MIAU !',
          k === 'swiss' ? 10 : 0,
          26,
          k === 'swiss' ? snow : '#ffa584',
          26,
          'Peak',
          w * 0.7,
        );
      } else if (k === 'ladder' || k === 'beam' || k === 'plank') {
        this.group(0, 0, 1, 0, () => {
          edge(15);
          if (k === 'ladder') {
            this.wood(x, 35, w, 9);
            for (let j = -2; j <= 2; j++) this.box(j * 24, 4, 6, 38, '#d69543');
          } else if (k === 'beam') {
            this.line(ink, 3, x + 9, 0, 0, -52, -x - 9, 0);

            for (let j = 0; j < w - 8; j += 18) this.line(gold, 7, x + j, 14, x + j + 7, 1);
          }
        });
      } else if (k === 'toilet') {
        this.box(x + 8, 0, w - 16, 92, '#248784', 8, ink);
        this.box(x + 18, 14, w - 36, 72, '#226368', 4, night);
        this.box(x, 0, w, 13, snow, 4);
        this.text('WC', 0, 55, snow, 27);
      } else if (k === 'ice' || k === 'snow' || k === 'moon') {
        this.poly(k === 'ice' ? '#51a6c2' : '#6b6d89', x, 2, -x, 2, -x - 6, 34, 11, 52, x + 18, 39);
        this.box(x, 0, w, 13, k === 'ice' ? '#b1faff' : '#fff7df', 7);
        for (let j = 0; j < 7; j++)
          this.poly(
            '#e0fdffb3',
            x + 9 + j * 16,
            11,
            x + 14 + j * 16,
            11,
            x + 8 + j * 16,
            30 + sin(j * 5) * 11,
          );
      } else if (k === 'bell') {
        this.dot(0, 35, 12, 15, ink);
        this.poly('#eea427', x, 34, x + 23, 0, -x - 23, 0, -x, 34);
        this.box(x, 31, w, 8, gold, 4);
        this.redFlag(0, 15);
      } else if (k === 'cabin') {
        this.rope(0, -112, 115);
        this.box(x, 0, w, 62, '#bd3035', 9, night);
        for (let j = 0; j < 4; j++)
          this.box(x + 8 + (j * (w - 11)) / 4, 8, (w - 22) / 4, 26, '#a7dfed', 4, night);
        redCross(0, 48);
        this.box(x - 3, 0, w + 6, 6, night, 2);
      } else if (k === 'choc') {
        this.box(x, 0, w, 25, '#633432', 4);
        for (let j = 0; j < 5; j++) this.box(x + (j * w) / 5, 0, w / 5 - 3, 17, '#a75d40', 4);
        this.box(x + 18, 18, w - 36, 10, '#f3b72d', 2);
      } else if (k === 'yarn') {
        this.dot(0, 27, -x, 28, '#ae3462');
        for (let j = -3; j <= 3; j++)
          this.line('#ee7d99', 4, j * 10 - 18, 44 - abs(j) * 3, j * 10 + 16, 5 + abs(j) * 3);
      } else if (k === 'fish') {
        this.dot(5, 18, w * 0.43, 20, gold);
        this.poly('#e87a3a', x, 0, x + 32, 18, x, 38);
        this.dot(-x - 22, 12, 4, 4, ink);
      } else if (k === 'star' || k === 'crown') {
        this.glow(0, 7, w * 0.8, '#ffd66c64');
        this.box(x, 0, w, 12, gold, 6);
        for (let j = -2; j <= 2; j++) this.star((w * j) / 5, 16, 13, snow);
      } else {
        edge(20, k === 'hatch' ? '#826f53' : '#ac643f');
        if (k === 'hatch') this.wood(x + 2, 8, 13, 66);
        if (k === 'carpet') this.box(x - 1, -2, w + 2, 11, '#e57443', 4);
        if (k === 'chest' || k === 'counter') {
          this.wood(x + 6, 13, w - 12, 51);
          this.box(-18, 32, 36, 6, '#ffc55c', 3);
        }
      }
      // Narrow rim on the exact collision plane.
      this.box(x + 2, -1, max(1, w - 4), 2.6, l.mat === 'ice' ? '#dcffff' : '#fff0bda6', 1);
    }
    redFlag(x, y) {
      this.box(x - 10, y - 10, 20, 20, '#e53831', 2);
      this.box(x - 6, y - 2, 12, 4, snow);
      this.box(x - 2, y - 6, 4, 12, snow);
    }
  }
  window.ClimbArt = Art;
})();
