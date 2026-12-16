/* Secondary action in the 1200 × 780 painted room. All cycles use the
   view clock, including the sound cues for objects in the distance. */
(() => {
  'use strict';
  const { sin, cos, PI, abs, max, min } = Math;
  const shade = '#223749',
    linen = '#ffe0a4';
  function cellar(a, t) {
    for (const y of [48, 68]) {
      a.line('#172f3e', 15, 0, y, 295, y, 329, y + 37, 329, 318);
      a.line('#735147', 10, 0, y, 294, y, 329, y + 37, 329, 318);
      a.line('#bd8657', 2, 0, y - 4, 294, y - 4, 332, y + 36, 332, 318);
      for (let x = 60; x < 300; x += 100) a.box(x, y - 9, 12, 18, '#425262', 3);
    }
    a.group(386, 91, 1, 0, () => {
      const silk = '#e3eff086';
      for (let i = 0; i <= 6; i++) {
        const angle = (i * PI) / 12;
        a.line(silk, 1.1, 0, 0, 106 * cos(angle), 106 * sin(angle));
        if (i)
          for (const r of [24, 46, 69, 93])
            a.line(
              silk,
              1,
              r * cos(angle),
              r * sin(angle),
              (r - 4) * cos(angle - PI / 24),
              (r - 4) * sin(angle - PI / 24),
              r * cos(angle - PI / 12),
              r * sin(angle - PI / 12),
            );
      }
    });
    a.group(748, 0, 1, 0.044 * sin(t * 1.21), () => {
      a.line(shade, 4, 0, 0, 0, 147);
      a.box(-8, 131, 16, 22, '#784934', 3);
      a.dot(0, 159, 11, 15, '#e09656');
      a.poly('#36525b', -13, 141, 13, 141, 39, 162, -39, 162);
      a.line('#cc8d52', 4, -39, 162, 39, 162);
      a.c.globalAlpha *= 0.96 - 0.41 * max(0, sin(t * 1.16)) ** 32 * (0.5 + 0.5 * sin(t * 19));
      a.dot(0, 164, 10, 9, '#fff3b2');
      a.glow(0, 167, 137, '#ffd371ac');
      a.poly(a.grad(170, 346, '#ffd77849', '#ffdc7800'), -33, 164, 33, 164, 176, 523, -176, 523);
      for (let j = 0; j < 30; j++) {
        const y = (j * 49 + 9 * t) % 310;
        a.dot((24 + y * 0.31) * sin(j * 1.9 + 0.44 * t), 178 + y, 1.5, 1.1, '#ffe7a7a8');
      }
    });
  }
  function lounge(a, t) {
    a.box(348, 73, 498, 9, shade, 4);
    for (const side of [-1, 1])
      a.group(side < 0 ? 381 : 809, 78, 1, 0, () => {
        a.c.scale(side, 1);
        for (let i = 0; i < 5; i++) {
          const x = -65 + i * 22,
            y = 265 + 9 * sin(i + t * 1.5),
            dx = 22 + 14 * sin(1.7 * t - i * 0.32);
          a.poly(
            ['#ab5851', '#c16c5a'][i % 2],
            x,
            1,
            x + 28,
            1,
            x + 43,
            154,
            x + dx + 30,
            y,
            x + dx,
            y - 3,
            x + 16,
            148,
          );
          a.line('#ffcd8d76', 2, x + 4, 3, x + 21, 150, x + dx + 5, y - 6);
        }
        a.line('#eeac60', 7, -45, 153, 60, 157);
      });
    const x = 590 + 257 * sin(t * 0.39);
    a.group(x, 709, 1, 0, () => {
      a.dot(0, 15, 54, 10, '#0f232d71');
      a.box(-47, -4, 94, 19, '#2a4553', 9);
      a.dot(0, -5, 47, 13, '#9faaa2');
      a.dot(-11, -9, 14, 6, '#475461');
      const dir = cos(t * 0.39) > 0 ? 1 : -1;
      a.dot(dir * 29, 3, 5, 2, '#93ffda');
      for (let i = 0; i < 3; i++)
        a.line('#8b8574', 2, dir * 39, 12, dir * 51 + 6 * sin(t * 10 + i), 17 + 5 * cos(t * 10 + i));
    });
  }
  function kitchen(a, t) {
    a.box(322, 532, 552, 13, '#526769', 3);
    for (let i = 0; i < 3; i++) {
      a.box(333 + i * 178, 548, 174, 133, '#446869', 5, shade);
      a.box(377 + i * 178, 560, 86, 6, '#9daba2', 3);
    }
    for (const i of [-1, 1]) a.box(745 + 56 * i - 15, 491, 30, 10, shade, 4);
    a.box(689, 482, 112, 49, '#873f34', 13);
    a.box(687, 481, 116, 9, '#daa160', 4);
    a.box(700, 494, 5, 27, '#f7a961', 2);
    a.group(745, 480 - 3 * max(0, sin(5 * t)), 1, 0.028 * sin(9 * t), () => {
      a.dot(0, -3, 56, 9, '#c37951');
      a.dot(0, -13, 10, 6, shade);
    });
    for (let i = 0; i < 5; i++) {
      const f = (t * 0.42 + i * 0.2) % 1,
        x = 742 + 18 * sin(8 * f + i);
      a.dot(x, 459 - 103 * f, 7 + 17 * f, 13 + 21 * f, '#fff7d628');
    }
    // A loose spoon slips off the hook and rattles on the worktop.
    a.line(shade, 5, 510, 375, 664, 375);
    for (let i = 0; i < 3; i++) {
      const u = i === 1 ? max(0, (t % 11) - 6) : 0;
      const y = 375 + min(145, 446 * u * u) - max(0, 16 - 35 * abs(u - 0.58)) * abs(sin((u - 0.57) * 12));
      a.group(535 + i * 39 + min(36, 41 * u), y, 1, 0.05 * sin(t * 2 + i) + min(1.54, 2.66 * u), () => {
        if (u > 3) a.c.globalAlpha *= max(0, 4 - u);
        a.box(-3, 0, 6, 60, '#a2b7ad', 3);
        a.dot(0, 61, 10, 16, '#899e99');
        a.dot(3, 58, 3, 9, '#c7d4bf');
      });
    }
  }
  function balcony(a, t) {
    a.line('#3e5261', 3, 118, 117, 405, 149, 619, 165, 825, 151, 1100, 120);
    for (let i = 0; i < 7; i++) {
      const x = 284 + 97 * i,
        y = 164 - abs(3 - i) * 8;
      a.group(x, y, 1, -0.18 + 0.17 * sin(t * 2.2 + i * 0.8), () => {
        const col = ['#b95657', '#efcf97', '#4f90a5'][i % 3];
        if (i % 2) a.poly(col, -25, 0, 25, 0, 23, 59, 4, 59, 0, 24, -5, 59, -23, 59);
        else a.poly(col, -24, 0, 24, 0, 41, 19, 29, 30, 21, 24, 24, 66, -24, 63, -21, 24, -30, 31, -40, 18);
        for (const side of [-1, 1]) a.box(side * 16 - 3, -9, 6, 17, '#9c6444', 2);
      });
    }
    a.box(0, 655, 1200, 14, '#34556a', 4);
    for (let x = 30; x < 1200; x += 86) a.box(x, 668, 8, 112, '#355569');
    for (const x of [405, 789]) a.group(x, 657, 1, 0.043 * sin(t * 2 + x), () => a.plant(0, 0, 1.62));
    for (let i = 0; i < 3; i++)
      a.moth(
        583 + 212 * sin(t * 0.36 + i * 2),
        384 + 95 * cos(t * 0.7 + i) + 11 * sin(t * 3),
        0.51 + i * 0.08,
        t + i,
      );
  }
  function birds(a, t, eagle = false) {
    const x = ((t * (eagle ? 49 : 86) + 400) % 1540) - 160;
    for (let i = 0; i < (eagle ? 1 : 7); i++) {
      const flap = sin(t * (eagle ? 1.9 : 6) + i);
      a.group(
        x - i * 31,
        198 + 56 * sin(t * 0.53) + (i % 2 ? 1 : -1) * i * 12,
        eagle ? 1.52 : 0.6 + 0.11 * sin(i),
        -0.09 + 0.1 * sin(t + i),
        () => {
          const y = -11 + (eagle ? 4 : 12) * flap;
          for (const s of [-1, 1])
            a.poly('#263653d9', 0, 1, s * 13, y, s * 31, y - 2, s * 21, y + 4, s * 13, y + 4, 0, 6);
          if (eagle) a.poly(shade, 0, -3, 5, 11, -6, 11);
        },
      );
    }
  }
  function city(a, t) {
    birds(a, t);
    // Blue-and-white tram below the red train, on the lakefront.
    const x = 1360 - ((t * 102 + 370) % 1670);
    a.line('#314457', 2, 0, 679, 1200, 679);
    a.group(x, 702, 0.81, 0, () => {
      a.line(shade, 3, 51, 0, 68, -17, 51, -28, 39, -28);
      for (let i = 0; i < 3; i++) {
        const dx = i * 78;
        a.box(dx, 0, 76, 34, '#c4caba', 4);
        a.box(dx, 20, 76, 13, '#245582');
        for (let j = 0; j < 5; j++) a.box(dx + 4 + j * 14, 5, 11, 13, j % 3 ? '#43647c' : '#ffe099', 1);
        a.box(dx + 39, 4, 12, 27, '#567587', 2);
        a.box(dx + 5, 33, 67, 4, shade, 2);
      }
      a.glow(-2, 23, 27, '#ffdf859e');
    });
  }
  function works(a, t) {
    for (const side of [-1, 1]) {
      const x = 600 + side * (327 + 53 * cos(0.48 * t + side)),
        y = 342 + 74 * sin(t * 0.68 + side);
      a.line('#533f4a', 2, x, 234, x, y);
      a.box(x - 17, 228, 34, 18, '#c98746', 3);
      a.line(shade, 3, x - 43, y + 25, x, y, x + 43, y + 25);
      a.box(x - 57, y + 25, 114, 15, '#5a4754', 3);
    }
    a.box(585, 483, 320, 12, '#554954', 2);
    const x = 714 + 35 * sin(0.4 * t);
    if (sin(t * 1.5) > -0.2) {
      a.glow(x, 482, 33 + 6 * sin(t * 8), '#ffdaa0b2');
      for (let i = 0; i < 14; i++) {
        const u = (t * 1.55 + i * 0.073) % 1,
          dx = 59 * cos(i * 4) * u,
          dy = -41 * u + 118 * u * u;
        a.line('#ffc96e', 1.7, x + dx, 482 + dy, x + dx * 1.06, 482 + dy + 5 * u);
      }
    }
    for (let i = 0; i < 12; i++) {
      const u = (t * 0.35 + i * 0.27) % 1;
      a.dot(620 + 35 * sin(u * 4 + i), 502 + 131 * u, 3 + 9 * u, 5 + 7 * u, '#f8daad20');
    }
  }
  function mountains(a, t) {
    birds(a, t, true);
    // Let one trail of powder fan out across the slope, well behind Ted.
    for (let i = 0; i < 28; i++) {
      const f = ((t % 18) - 2 - i * 0.064) / 4.8;
      if (f < 0 || f > 1) continue;
      a.group(803 - 176 * f + 31 * f * sin(i), 306 + 165 * f * f + 13 * f * cos(i * 7), 1, 0, () => {
        a.c.globalAlpha *= sin(PI * f) * 0.68;
        a.dot(0, 0, 6 + 29 * f, 4 + 19 * f, '#e6f4f9', -0.51);
      });
    }
  }
  function sky(a, t) {
    for (let n = 0; n < 3; n++) {
      const c = a.c;
      c.beginPath();
      c.moveTo(0, 0);
      for (let x = 0; x <= 1220; x += 20)
        c.lineTo(
          x,
          177 + 38 * n + 52 * sin(t * 0.32 + x * 0.009 + n * 0.42) + 24 * cos(x * 0.017 - t * 0.29),
        );
      c.lineTo(1220, 0);
      c.closePath();
      c.fillStyle = a.grad(0, 273, '#5bcfd400', ['#68ffd538', '#9fe9ff27', '#f9bdea27'][n]);
      c.fill();
    }
    const s = (t + 2) % 7;
    if (s < 1.35)
      a.group(838 - s * 310, 87 + s * 142, 1, 0, () => {
        a.c.globalAlpha *= sin((s / 1.35) * PI);
        a.poly('#ffe5ae96', 0, -2, 155, -71, 2, 3);
        a.star(0, 0, 6, '#fff5cc');
      });
    for (let i = 0; i < 4; i++)
      a.group(
        297 + i * 194 + 42 * sin(0.46 * t + i),
        433 + 100 * sin(0.51 * t + i * 3.4),
        0.87 + 0.19 * sin(i),
        0.36 * sin(t * 0.5 + i),
        () => {
          const string = i % 2 ? '#ffc2ba' : '#a4e4e7';
          a.line(string, 2, 11, 5, 23, 41, 16, 53, 20, 61, 35, 67);
          a.dot(0, 0, 23, 23, i % 2 ? '#b96483' : '#4a8da2');
          for (let j = -2; j < 3; j++) a.line(string, 1.8, -17, j * 5 + 6, -4, j * 7 + 3, 16, j * 5 - 6);
          a.line(string, 2, -4, -22, 1, -7, 15, 14);
        },
      );
  }
  const scenes = [cellar, lounge, kitchen, balcony, city, works, mountains, sky];
  window.TedScenery = {
    draw(a, z, t) {
      a.c.save();
      a.c.globalAlpha *= 0.82;
      scenes[z](a, t);
      a.c.restore();
    },
  };
})();
