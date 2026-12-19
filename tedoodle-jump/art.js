/* Silhouettes, decorations and stitch work are drawn in game coordinates.
   Ted is rendered in a separate transparent 3D viewport at sprite resolution. */
(() => {
  'use strict';
  const { PI, sin, cos, min, max, abs } = Math,
    TAU = 2 * PI;
  const { W, H, stride, center, dx, wrap, enemies, foePosition } = JumpGame;
  const clamp = (t) => max(0, min(1, t));
  const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
  const catUnit = 79;
  const teal = '#23344c',
    mint = '#4ac4ae',
    pink = '#ff7658',
    gold = '#ffc551',
    paper = '#fff4d8';
  const powers = [
    [
      'Sofafeder',
      '2,2-fache Höhe',
      'Eine Feder unter Martins Sofakissen schleudert Ted nach oben. Seine Ohren legen sich an, das Kissen wippt zweimal nach.',
      '<path fill="none" d="M23 46c-22 10-18-13 7-9s10 12-7 6-15-15 8-14c17 1 9 11-5 5"/><rect fill="#ef8885" x="4" y="10" rx="8" width="44" height="18"/><path d="M10 20h6m6 0h6m6 0h6" stroke="#fff0d7"/>',
    ],
    [
      'Garnpropeller',
      '3 Sekunden',
      'Eine Wollmütze trägt Ted sanft nach oben. Du lenkst weiter zwischen den Ablagen hindurch. Die Quaste saust im Kreis und Ted schielt ihr nach.',
      '<path fill="#72cbb3" d="M8 38C8 13 44 13 44 38Z"/><rect x="5" y="35" width="42" height="9" fill="#f8bc54" rx="4"/><path d="M26 18v-7"/><path fill="#f28688" d="M26 12C0 29 0-5 26 12C52-5 52 29 26 12Z"/><circle fill="#ffdb80" cx="26" cy="12" r="3"/>',
    ],
    [
      'Dosenexpress',
      '1,6 Sekunden',
      'Ted sitzt in einer offenen Thunfischdose und schiesst kerzengerade nach oben. Er ist dabei geschützt. Der Deckel klappert, unten regnet es Fischlikrümel.',
      '<path fill="#ffb845" d="m13 31 6 15 6-9 5 10 9-16"/><path fill="#ed8064" d="M7 12v19c4 8 34 8 38 0V12"/><ellipse fill="#fbe3ac" cx="26" cy="12" rx="19" ry="6"/><path fill="#fff1cc" d="m15 22 6 3q7-7 16 1-9 8-16 2l-6 3Z"/>',
    ],
    [
      'Seifenblase',
      '1 Treffer, bis 12 s',
      'Eine schillernde Blase fängt die nächste Berührung mit einem Hindernis ab. Sie macht «Plopp», Ted blinzelt und hüpft weiter. Gegen einen Sturz hilft das Wollnetz.',
      '<circle cx="26" cy="26" r="21" fill="#93daee"/><path d="M12 24q2-11 13-12" stroke="white" fill="none" stroke-width="5"/><path d="M21 41q11 4 18-7" fill="none" stroke="#ffeac6" stroke-width="4"/><circle cx="33" cy="19" r="3" fill="white" stroke="none"/>',
    ],
    [
      'Fischlimagnet',
      '8 Sekunden',
      'Fischlis im Umkreis von 140 Spieleinheiten fliegen in kleinen Bögen zum Glöckchen. Bei jedem fünften Fang macht Ted ein zufriedenes Kaugeräusch.',
      '<path d="M9 8v21a17 17 0 0 0 34 0V8H32v21a6 6 0 0 1-12 0V8Z" fill="#ee6d75"/><path d="M9 8v10h11V8ZM32 8v10h11V8Z" fill="#d6f0f0"/>',
    ],
    [
      'Papierschirm',
      '3 Landungen',
      'Der kleine Schirm öffnet sich erst beim Fallen und halbiert dann die Sinkgeschwindigkeit. Teds Hinterpfoten baumeln, während du die Landung ausrichtest.',
      '<path d="M26 7v34c0 9 11 8 11 0" fill="none"/><path d="M3 28Q7 8 26 9q19-1 23 19-8-7-14 0-8-7-18 0-6-7-14 0Z" fill="#f78b90"/><path d="M17 28Q18 14 26 9q8 5 9 19-8-7-18 0Z" fill="#ffdb80"/>',
    ],
  ];

  const icons = Object.fromEntries(
    powers.map(([title, time, desc, art], i) => {
      const svg =
        '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 52 52" width="52" height="52" stroke="' +
        teal +
        '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">' +
        art +
        '</svg>';
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      return [JumpGame.powers[i], { title, time, desc, svg, img }];
    }),
  );
  const photos = {};
  for (const key of ['martin', 'ted', 'lara', 'diana']) {
    const img = new Image();
    img.src = '../assets/cast/' + key + '.webp';
    photos[key] = img;
  }
  let c;
  function ink(f, s, w = 2) {
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (s) {
      c.strokeStyle = s;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function blob(x, y, rx, ry, f, s, w = 2, a = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, TAU);
    ink(f, s, w);
  }
  function box(x, y, w, h, rad, f, s, b = 2) {
    c.beginPath();
    c.roundRect(x, y, w, h, rad);
    ink(f, s, b);
  }
  function line(points, s, w = 2, f = null) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    ink(f, s, w);
  }
  function curve(x, y, bx, by, tx, ty, s, w = 2) {
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(bx, by, tx, ty);
    ink(null, s, w);
  }
  function heart(x, y, z, f) {
    c.save();
    c.translate(x, y);
    c.scale(z, z);
    c.beginPath();
    c.moveTo(0, 6);
    c.bezierCurveTo(-16, -4, -3, -11, 0, -5);
    c.bezierCurveTo(4, -11, 15, -4, 0, 6);
    ink(f);
    c.restore();
  }
  function star(x, y, z, f) {
    line(
      [
        x,
        y - z,
        x + z * 0.28,
        y - z * 0.26,
        x + z * 0.85,
        y,
        x + z * 0.23,
        y + z * 0.22,
        x,
        y + z,
        x - z * 0.27,
        y + z * 0.22,
        x - z * 0.85,
        y,
        x - z * 0.25,
        y - z * 0.22,
        x,
        y - z,
      ],
      null,
      0,
      f,
    );
  }
  function fish(x, y, z, a) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(z, z);
    line([-5, 0, -15, -7, -15, 7, -5, 1], '#a66030', 1.5, gold);
    blob(2, 0, 11, 7, gold, '#a66030', 1.6);
    blob(6, -1, 1.35, 1.35, teal);
    blob(0, -3, 4, 1.15, paper);
    c.restore();
  }
  function cloud(x, y, k) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.beginPath();
    c.moveTo(-64, 0);
    c.bezierCurveTo(-68, -16, -53, -25, -38, -22);
    c.bezierCurveTo(-33, -61, 24, -68, 31, -30);
    c.bezierCurveTo(55, -33, 52, -16, 51, -16);
    c.bezierCurveTo(78, -17, 79, 11, 52, 11);
    c.lineTo(-42, 11);
    c.quadraticCurveTo(-63, 12, -64, 0);
    ink('#fffae9', '#dfd4bc', 1.8);
    for (const d of [-1, 1]) {
      curve(7 * d - 3, -16, 7 * d, -12, 7 * d + 3, -16, '#6c817d', 1.65);
      blob(d * 17, -11, 4, 2, '#f5afa3');
    }
    c.restore();
  }

  // The crew watches from a cardboard spaceship made out of Martin's moving box.
  function picnic(t) {
    c.save();
    c.translate(105 + 28 * sin(t * 0.33), 156 + 15 * cos(t * 0.67));
    c.rotate(0.052 * sin(t * 0.8) - 0.09);
    c.scale(0.9, 0.9);
    // Corrugated fins, parcel tape and two flickering wool thrusters.
    for (const k of [-1, 1]) {
      const x = 40 * k;
      line([x, 5, x + k * 39, 31, x + k * 39, 38, x, 34, x, 5], '#603f5d', 2.3, '#de775b');
      blob(x, 37, 9, 13 + 3 * sin(t * 12), gold);
      blob(x, 35, 5, 10 + 3 * cos(t * 14), paper);
      box(x - 13, 22, 26, 11, 3, '#696881', '#38355a', 2);
    }
    box(-62, -20, 124, 48, 8, '#d59367', '#49364d', 3);
    box(-58, 16, 116, 8, 3, '#f6c38d');
    line([-62, -20, -38, -33, 38, -33, 62, -20, -62, -20], '#614852', 2, '#ebac75');
    for (const [i, name] of ['martin', 'lara', 'diana'].entries()) {
      const x = (i - 1) * 38;
      blob(x, 0, 17, 17, '#fff1bf', '#58425a', 2);
      c.save();
      blob(x, 0, 14.5, 14.5, '#b9e1dd');
      c.clip();
      if (photos[name].naturalWidth) c.drawImage(photos[name], x - 15, -16 + 1.7 * sin(t * 2 + i), 30, 32);
      c.restore();
    }
    c.translate(0, -34);
    line([-29, 0, -22, -18, 22, -18, 29, 0, -29, 0], teal, 2, pink);
    blob(0, -18, 23, 6, '#8f485a', paper, 2.2);
    heart(0, -7, 0.61, paper);
    c.save();
    c.translate(1, -25 + 2 * sin(t * 2));
    c.rotate(0.18);
    box(-9, -7, 18, 17, 1, '#fff7c6', '#bb8550', 1.2);
    for (let j = -1; j < 2; j++) line([-5, j * 3, 5, j * 3], '#bf7847', 1.3);
    c.restore();
    star(36, -19, 7 + sin(t * 3) * 2, gold);
    star(-33, -29, 5, paper);
    c.restore();
  }
  function milkClouds(t, offset) {
    c.save();
    c.globalAlpha = 0.76;
    for (let i = 0; i < 3; i++) {
      const x = i % 2 ? 317 : 86 + 32 * sin(t * 0.44 + i),
        y = ((i * 302 + offset * 0.12 + 273) % 920) - 80;
      c.save();
      c.translate(x, y);
      c.rotate(0.15 * sin(t * 0.5 + i));
      const edge = '#ae7b92';
      blob(24, 0, 19, 14, null, edge, 7);
      blob(24, 0, 19, 14, null, paper, 4);
      blob(0, 23, 46, 7, '#f0bcc2', edge, 2);
      box(-30, -10, 60, 32, 13, i % 2 ? '#9cd7d4' : '#f2a0a7', edge, 2);
      blob(0, -9, 30, 9, '#b2715d', paper, 3);
      for (let j = -1; j <= 1; j++) blob(j * 12, -15 - 7 * (1 - abs(j)), 10, 10, paper);
      heart(0, 10, 0.84, paper);
      for (let j = -1; j <= 1; j++)
        curve(j * 9, -34, j * 9 + sin(j + t * 2) * 9, -44, j * 10, -56, '#fff9eb', 2.5);
      c.restore();
    }
    c.restore();
  }
  function scenery(z, t, offset, moon = false) {
    const palette = [
      ['#fcf0ce', '#fff4de', '#ffe4b9'],
      ['#8fd1d6', '#fff3d0', '#aad0a0'],
      ['#b2d3e9', '#f9ede3', '#afc6d8'],
      ['#83c8da', '#fee9bc', '#ffb47c'],
      ['#bfa4dd', '#fbc6c0', '#ffe1bc'],
      ['#233260', '#554e86', '#b68cb7'],
    ][z];
    const g = c.createLinearGradient(0, 0, 0, H);
    palette.forEach((color, i) => g.addColorStop(i / 2, color));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    if (z === 0) {
      // Faint room sketches stay behind the inked landing surfaces.
      for (let k = -1; k < 3; k++) {
        let y = k * 440 + ((offset * 0.12) % 440) + 104;
        if (y > H) continue;
        c.save();
        c.translate(0, y);
        c.globalAlpha = 0.35;
        box(45, 0, 310, 298, 72, '#eed8b0', '#bf8566', 7);
        box(53, 8, 294, 280, 64, '#a7dbe2', '#ffedbe', 6);
        cloud(122, 128, 1.14);
        cloud(300, 197, 0.75);
        box(198, 6, 8, 286, 3, '#fff1d3');
        box(51, 150, 296, 8, 3, '#fff1d3');
        for (let side of [-1, 1]) {
          const x = 200 + side * 146;
          for (let i = 0; i < 3; i++)
            box(x + side * i * 12 - 15, -8, 30, 314 - i * 9, 14, i === 1 ? '#da796b' : '#e18b72');
          box(x - 15 + (side === 1 ? 0 : -24), 184, 54, 15, 7, '#ffcd65');
        }
        box(27, 291, 346, 16, 8, '#fff2cd', '#b4815b', 3);
        // Pennants and a hanging plant frame the landing path.
        curve(23, -49, 174, 32, 379, -46, '#ab7454', 2);
        for (let j = 1; j < 10; j++) {
          const a = j / 10,
            b = 1 - a,
            x = 23 * b * b + 348 * a * b + 379 * a * a,
            y = -49 * b * b + 64 * a * b - 46 * a * a;
          line(
            [x - 10, y, x + 10, y, x + sin(t * 1.9 + j) * 3, y + 17],
            null,
            0,
            [pink, mint, gold][j % 3],
          );
        }
        for (let j = -2; j <= 2; j++)
          blob(79 + j * 8, 247 + abs(j) * 5, 9, 25, '#539574', '#43685a', 1.6, j * 0.42);
        box(55, 260, 48, 30, 7, '#c26047', '#a25741', 2);
        box(51, 257, 56, 10, 3, '#ec8e5f');
        c.restore();
      }
    } else if (z === 1 || z === 3) {
      c.save();
      c.globalAlpha = 0.72;
      c.translate(0, 88 + sin(offset * 0.002) * 16);
      blob(322, 92, 47, 47, '#fff4ca77');
      blob(322, 92, 38, 38, '#ffdf86', '#fff4be', 4);
      for (let i = 0; i < 11; i++) {
        let a = (i / 11) * TAU;
        line([322 + cos(a) * 52, 92 + sin(a) * 52, 322 + cos(a) * 58, 92 + sin(a) * 58], paper, 2.6);
      }
      for (let side of [-1, 1]) {
        blob(322 + side * 8, 91, 2.2, 3.2, teal);
        blob(322 + side * 16, 96, 5, 2.6, '#f59178');
      }
      curve(318, 97, 322, 102, 326, 97, teal, 1.9);
      cloud(66 + 7 * cos(0.41 * t), 127, 0.96);
      cloud(395 + 10 * sin(t * 0.33), 181, 0.69);
      cloud(186 + 12 * sin(0.11 * t), 70, 0.45);
      for (let i = 0; i < 7; i++) {
        const x = i * 89 - 64,
          y = 257 + 28 * cos(2 * i);
        line([x - 93, 381, x, y, x + 92, 381], null, 0, i % 2 ? '#9fbfc3' : '#aac8ce');
        line(
          [
            x - 31,
            y + 41,
            x,
            y,
            x + 31,
            y + 41,
            x + 13,
            y + 34,
            x + 7,
            y + 42,
            x - 5,
            y + 29,
            x - 12,
            y + 39,
            x - 18,
            y + 34,
          ],
          null,
          0,
          '#fff4dd',
        );
      }
      for (let i = 0; i < 11; i++) blob(i * 53, 358 + 19 * sin(i * 2), 63, 57, '#7eb4a0');
      for (let i = 0; i < 8; i++) {
        let x = i * 73 - 24,
          y = 362 + 16 * cos(i * 4);
        box(x, y, 74, 207, 0, ['#f3c08f', '#ffe7bf', '#ebb395'][i % 3]);
        box(x + 12, y - 29, 11, 27, 1, '#bd785d');
        line([x - 7, y + 3, x + 33, y - 36, x + 78, y + 3], null, 0, i % 2 ? '#bc7865' : '#946765');
        for (let j = 0; j < 4; j++)
          box(x + 12 + (j % 2) * 30, y + 11 + Math.floor(j / 2) * 37, 15, 21, 3, '#91aa9e', '#fff2d2', 3);
      }

      c.restore();
      for (let k = 0; k < 3; k++) cloud(35 + k * 194, 535 + sin(t * 0.5 + k) * 12 + k * 63, 0.82);
      if (z === 1)
        for (let side of [0, 400])
          for (let k = 0; k < 22; k++) {
            let y = ((offset * 0.28 + k * 40) % 840) - 60;
            blob(
              side + (side ? -1 : 1) * (18 + sin(k) * 13),
              y,
              13,
              35,
              k % 2 ? '#86b482' : '#689d75',
              null,
              0,
              side ? -0.59 : 0.59,
            );
          }
    } else if (z === 2) {
      for (let j = -1; j < 5; j++) {
        const y = j * 202 + ((offset * 0.16) % 202);
        curve(0, y, 200, y + 54, 400, y, '#919ca9', 2);
        for (let i = 0; i < 5; i++) {
          c.save();
          c.translate(37 + 78 * i, y + 9 + 18 * Math.sin((PI * i) / 4));
          c.rotate(0.12 * sin(t + i));
          const shade = ['#f4eedc', '#9cb9d5', '#ebaaa7', '#f9d790', '#8dd1bf'][i];
          box(-27, 0, 54, 68, 5, shade);
          box(-27, 51, 54, 6, 0, '#ffffff60');
          box(-20, -7, 6, 15, 2, '#b7916e');
          box(13, -7, 6, 15, 2, '#b7916e');
          c.restore();
        }
      }
    } else {
      if (z === 5) {
        blob(305, 147, 65, 65, '#fff7dc40');
        blob(305, 147, 53, 53, '#ffebb8');
        for (const [x, y, r] of [
          [286, 125, 11],
          [330, 157, 12],
          [299, 178, 7],
        ])
          blob(x, y, r, r, '#f6d9a6');
        blob(82, 521, 30, 30, '#cd97b8');
        blob(82, 521, 56, 9, null, '#f8c190', 5, -0.44);
      }
      for (let i = 0; i < 24; i++)
        star((17 + i * 83) % 400, (i * 73 + offset * 0.09) % 720, 2 + sin(i + t) * 1.2, '#fff4cd');
      for (let k = 0; k < 6; k++)
        cloud(
          (k * 175 + sin(t * 0.4) * 16) % 410,
          ((k * 141 + offset * 0.22) % 845) - 58,
          0.67 + 0.35 * (k % 2),
        );
    }
    if (z === 5 && !moon) picnic(t);
    if (z === 4) milkClouds(t, offset);
    if (z !== 5) {
      c.fillStyle = z === 0 ? '#fffaeb42' : '#fff8e372';
      c.fillRect(0, 0, W, H);
    }
    // A ruled climbing journal with pencil ticks, indexed to the world scroll.
    c.save();
    const rule = z === 5 ? '#fff7d528' : '#447dae28';
    for (let j = -1; j <= 31; j++) {
      const y = j * 24 + (offset % 24);
      line([0, y, 400, y], rule, 0.9);
    }
    for (const x of [17.5, 20.5]) line([x, 0, x, H], z === 5 ? '#ffd48766' : '#cd533c57', 1);
    for (let k = -1; k < 33; k++) {
      const y = k * 25 + (offset % 100);
      line([400, y, k % 4 ? 394 : 387, y], z === 5 ? '#ffe59388' : '#34476563', k % 4 ? 1 : 1.6);
    }
    c.restore();
  }
  function letter(x, y, size, angle = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size, size);
    box(-13, -9, 26, 18, 3, paper, teal, 2);
    line([-12, -7, 0, 2, 12, -7], '#a15145', 1.8);
    heart(0, 2, 0.59, '#d94d61');
    c.restore();
  }
  function crew(name, x, y, r, angle) {
    const img = photos[name];
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    blob(0, 0, r + 3, r + 3, paper, teal, 2);
    blob(0, 0, r, r, name === 'martin' ? gold : name === 'lara' ? mint : '#eca2a7');
    c.clip();
    if (img.naturalWidth) {
      const h = 2 * r, w = h * img.naturalWidth / img.naturalHeight;
      c.drawImage(img, -w / 2, -h / 2, w, h);
    }
    c.restore();
  }
  // The props belong to the paper, so they scroll past a stationary camera
  // edge exactly once. The existing cast portraits remain local file assets.
  function sight(kind, x, y, t, motion) {
    c.save();
    c.translate(x, y);
    switch (kind) {
      case 'martin': {
        const drop = motion ? clamp((t - 0.07) / 0.8) : 1;
        crew('martin', 0, -13, 25, 0.13 * drop);
        curve(-6, 14, -16, 19, -34, 7 + 8 * drop, teal, 12);
        curve(-6, 14, -16, 19, -34, 7 + 8 * drop, mint, 8);
        blob(-35, 7 + 8 * drop, 6, 6, '#ffd3ad', teal);
        letter(-45 - 9 * drop + 13 * sin(TAU * drop), 10 + 152 * drop ** 1.4, 1.12, 0.45 * cos(9 * drop));
        break;
      }
      case 'can':
        crew('lara', 27, -44, 24, -0.18 + 0.05 * sin(t * 3));
        c.rotate(-0.31 + 0.08 * sin(t * 3));
        blob(22, 1, 13, 12, null, teal, 7);
        blob(22, 1, 13, 12, null, gold, 3.5);
        line([-15, 12, -43, -15, -39, -19, -13, -3], teal, 2, mint);
        box(-47, -22, 11, 7, 2, gold, teal);
        box(-18, -13, 39, 31, 6, mint, teal);
        box(-22, -16, 46, 6, 3, gold, teal);
        heart(1, 3, 0.9, paper);
        for (let i = 0; i < 4; i++) {
          const a = (t * 1.55 + i / 4) % 1;
          blob(-48 - 22 * a, -16 + 43 * a * a, 2.6, 4.5, '#94dbe4', '#4d8094', 1, 0.4);
        }
        break;
      case 'line': {
        const sag = 19 + 5 * sin(t * 2.1);
        crew('diana', -29, -6, 21, 0.09 * sin(t * 2.1));
        curve(-19, 10, 127, 10 + sag, W - x, -8, '#845a4a', 2.5);
        for (let i = 0; i < 4; i++) {
          const u = 0.14 + i * 0.21;
          const py = 10 + 2 * u * (1 - u) * sag - 18 * u * u;
          box(-19 + (W - x + 19) * u, py - 7, 6, 16, 2, i % 2 ? gold : mint, teal, 1.4);
        }
        blob(-16, 10, 6, 5, '#ffd3ad', teal, 1.5);
        break;
      }
      case 'vane':
        line([0, 37, 0, -36], teal, 4);
        blob(0, -38, 4, 4, gold, teal);
        c.rotate(0.045 * sin(t * 5));
        line([-28, -12, 34, -12], teal, 3);
        line([-34, -12, -17, -22, -17, -2, -34, -12], teal, 2, gold);
        line([17, -12, 39, -24, 33, -12, 39, 0, 17, -12], teal, 2, pink);
        blob(0, -12, 5, 5, mint, teal);
        break;
      case 'antenna':
        line([0, 26, 0, -49], teal, 4);
        for (let i = 0; i < 3; i++) {
          const h = -38 + 13 * i, w = 14 + i * 8;
          line([-w, h, w, h], '#4d5b68', 4);
          line([-w, h - 1, w, h - 1], paper, 1.6);
        }
        blob(0, -51, 5, 5, pink, teal);
        star(0, -51, 6 + 2 * sin(t * 6), gold);
        break;
      case 'spoon':
        c.rotate(0.54 + 0.06 * sin(t * 2));
        box(-5, -26, 10, 64, 5, '#b9d6dd', teal, 2);
        blob(0, -30, 15, 20, '#c3dce3', teal, 2);
        blob(-2, -32, 9, 13, '#8397a9');
        for (let i = -1; i <= 1; i++) blob(i * 9, -21 + 4 * abs(i), 9, 8, paper, '#b58489', 1.4);
        break;
      case 'picnic':
        for (const [i, name] of ['martin', 'diana', 'lara'].entries()) {
          const col = (i - 1) * 67;
          const row = -111 - 12 * (i % 2);
          curve(col, row + 22, col - 17, row + 35, col - 31, row + 11, paper, 2);
          star(col - 31, row + 11, 4 + sin(t * 4 + i), gold);
          crew(name, col, row, 23, 0.1 * sin(2.5 * t + i));
        }
        line([57, 0, 64, -22, 100, -22, 107, 0, 57, 0], teal, 2, pink);
        blob(82, -22, 19, 6, '#854454', paper, 2.1);
        fish(82, -25, 0.84, -0.15);
        heart(82, -9, 0.64, paper);
        letter(-76, -12, 1.08, -0.2);
        break;
    }
    c.restore();
  }
  function postalScenery(g, py, t, motion) {
    const bottom = g.zoneAt(g.camera);
    const next = g.sections[bottom + 1];
    const offset = motion ? g.camera : 0;
    scenery(bottom, t, offset, true);
    // Stitch the next sheet into the gap below its first platform. Both rooms
    // stay visible while the boundary crosses the screen, even on a retry.
    if (next && py(next.y) > -40) {
      const cut = py(next.y) + 40;
      c.save();
      c.beginPath();
      c.rect(0, 0, W, cut);
      c.clip();
      scenery(bottom + 1, t, offset, true);
      c.restore();
      line([0, cut, W, cut], '#fffae1a8', 6);
      c.setLineDash([8, 6]);
      line([0, cut, W, cut], '#a3646388', 2);
      c.setLineDash([]);
    }
  }
  function postalMark(p, g, s) {
    const r = p.w / 2;
    if (p.mark === 'chimney') {
      box(-29, 15, 58, 31, 2, '#ca7961', '#714536', 1.8);
      line([-28, 29, 28, 29, 1, 29, 1, 45], '#ffca99', 2);
      for (const d of [-1, 1]) line([d * 14, 16, d * 14, 29], '#ffca99', 2);
    } else if (p.mark === 'table') {
      for (const d of [-1, 1]) box(d * (r - 17) - 5, 12, 10, 34, 3, '#c48250', teal);
      box(-r, 14, p.w, 15, 3, paper, teal);
      for (let x = -r; x < r - 8; x += 9) box(x, 15 + ((x + r) % 18 ? 7 : 0), 9, 7, 0, pink);
    } else {
      const done = g.stamps & (1 << p.zone);
      if (p.mark === 'roof') {
        for (let j = -2; j <= 2; j++) box(j * 15 - 7, 13, 14, 12, 4, '#dd795d', teal, 1.4);
      }
      if (p.mark === 'start' || p.mark === 'goal') {
        const side = p.mark === 'start' ? 1 : -1;
        const x = side * (r + 4);
        line([x - 6, -7, x + 6, -7, x + 1, -12, x + 6, -7, x + 1, -2], teal, 2.4);
      }
      if (p.mark === 'vent' && !done) {
        for (let i = 0; i < 3; i++) {
          const h = -41 - 26 * (i + (s.motion ? (g.time * 1.8) % 1 : 0));
          line([-7, h, 0, h - 6, 7, h], '#894132', 4);
          line([-7, h, 0, h - 6, 7, h], gold, 2);
        }
      }
      letter(0, 6, 0.92);
      if (done) line([-5, 6, -1, 10, 6, 1], '#00866f', 3);
    }
  }
  // TEDOODLE_STAR_THREAD · join wrapped coordinates by the shorter arc.
  function starThread(g, py) {
    c.save();
    c.setLineDash([3, 5]);
    for (const p of g.pads) {
      if (!p.next || py(p.y) < -20 || py(p.y) > H + 100) continue;
      const q = g.pads.find((pad) => pad.id === p.next);
      if (!q || q.vanish) continue;
      const x = center(p, g.time), delta = dx(center(q, g.time), x);
      const active = p.id === g.trail?.pad;
      c.globalAlpha = active ? 1 : p.used ? 0.2 : 0.68;
      repeat(x, abs(delta) + 8, (u) => {
        const stitch = (colour, size) =>
          curve(u, py(p.y), u + delta * 0.57, py(q.y) + 28, u + delta, py(q.y) + 9, colour, size);
        stitch('#8d4b2e', active ? 5 : 3.7);
        stitch('#ffd86e', active ? 3.2 : 2);
      });
    }
    c.restore();
  }
  // The drawing and both sets of paws sample one spring at the actual impact.
  // Positive angles tip the right lip down. Rails stay level behind moving pots.
  function response(hit, time, motion) {
    const age = hit ? time - hit.time : Infinity;
    if (age < 0 || age >= 0.22) return { tilt: 0, sink: 0 };
    const side = max(-1, min(1, 2 * hit.offset / hit.w));
    const force = (0.52 + 0.48 * clamp(hit.speed / 610)) * (motion ? 1 : 0.35);
    const spring = smooth(age / 0.022) * (1 - smooth((age - 0.022) / 0.08)) -
      (motion ? 0.26 * sin(PI * clamp((age - 0.092) / 0.128)) : 0);
    const load = force * spring;
    switch (hit.kind) {
      case 'basket': return { tilt: side * 0.107 * load, sink: 1.6 * load };
      case 'plant': return { tilt: side * 0.038 * load, sink: 1.4 * load };
      case 'board': return { tilt: side * 0.022 * load, sink: 2 * load };
      case 'box': return { tilt: side * 0.067 * load, sink: 2.5 * load };
      case 'foam': return { tilt: 0, sink: 3 * load };
      case 'home':
      case 'soft': return { tilt: 0, sink: (4.2 + 1.8 * hit.support) * load };
      default: return { tilt: 0, sink: 0 };
    }
  }
  function platform(p, x, y, g, s) {
    const w = p.w,
      b = p.bonus;
    c.save();
    c.translate(x, y);
    const hit = p.contact, kind = p.kind;
    const age = hit ? g.time - hit.time : Infinity;
    const { tilt, sink } = response(hit, g.time, s.motion);
    if (p.vanish) {
      const drop = clamp((g.time - p.vanish) / (kind === 'foam' ? 0.16 : 0.23));
      if (drop >= 1) {
        c.restore();
        return;
      }
      c.globalAlpha = 1 - drop;
      if (s.motion && kind === 'box') {
        c.translate(0, drop * drop * 26);
        c.rotate((hit?.offset < 0 ? -1 : 1) * 0.32 * drop);
      }
    }
    const dir = p.amp && cos(p.phase + g.time * p.rate) > 0 ? 1 : -1;
    if (p.amp) {
      const shift = dx(p.x, x);
      line([shift - w / 2 - p.amp, 15, shift + w / 2 + p.amp, 15], '#694d45', 3);
      for (const i of [-1, 1]) blob(shift + i * (w / 2 + p.amp), 15, 4, 4, gold, teal, 1.5);
      blob(shift + dir * p.amp, -3, 12, 3, '#ffeba888');
    }
    c.translate(0, sink);
    c.rotate(tilt);
    if (kind === 'soft' || kind === 'home') c.scale(1 + sink * 0.009, 1 - sink / 19);
    if (kind === 'box') {
      const side = hit?.offset < 0 ? -1 : 1;
      const fold = hit ? smooth((age - 0.012) / 0.08) * (s.motion ? 10 : 4) : 0;
      const r = w / 2;
      c.save();
      c.scale(side, 1);
      line([-r, 0, r, fold, r - fold * 0.6, 14, r, 25, -r, 25, -r, 0], '#764831', 2, '#d89751');
      line([-r, 0, 0, 0, r, fold, r, 7 + fold, 0, 7, -r, 7, -r, 0], '#764831', 1.6, '#e8b56f');
      line([0, 0, 4, 7, -3, 13, 4, 20, 2, 25], '#804634', 2.6);
      if (fold) line([r - fold * 0.6, 14, r - fold * 1.8, 12, r - fold, 19], '#804634', 1.7);
      box(-r + 6, 12, 11, 6, 1, '#fff0be');
      c.restore();
    } else if (kind === 'foam') {
      const pop = hit ? smooth((age - 0.034) / 0.19) : 0;
      for (let i = -2; i <= 2; i++) {
        const drift = s.motion ? pop * (i % 2 ? -13 : 7) : 0;
        const radius = 12 - pop * (9 + cos(i * 3));
        blob(i * (w / 5 + 3 * pop), 9 + abs(i) + drift, radius, radius, paper, '#b58489', 1.4);
      }
      c.globalAlpha *= 1 - pop;
      box(-w / 2, -1, w, 12, 7, '#fffcec', '#8c6871', 2);
    } else if (kind === 'vent') {
      box(-w / 2, 0, w, 25, 4, '#ce7661', '#7c3e33', 2);
      box(-w / 2 - 3, 0, w + 6, 9, 3, '#ffe7c5', teal, 2);
      for (let k = -1; k <= 1; k++)
        curve(10 * k, -2, k * 10 + sin(g.time * 6) * 8, -13, 10 * k, -26, '#fff8df', 3);
    } else {
      const soft = kind !== 'board';
      const color =
        kind === 'basket'
          ? '#93b6d8'
          : kind === 'plant'
            ? '#9ec879'
            : !soft
              ? '#edb563'
              : b
                ? '#ffd075'
                : p.id % 2
                  ? mint
                  : pink;
      const l = -w / 2,
        r = w / 2;
      // Hand-drawn double contour, shadow and short pencil hatch marks.
      curve(l + 6, 17, 0, 23 + sin(p.id), r - 8, 17, '#78432244', 4);
      box(l + 3, 5, w - 6, 13, 6, '#dea05b', teal, 1.8);
      for (let tx = l + 6; tx < r - 8; tx += 5) line([tx, 17, tx + 3, 14], '#62402699', 0.9);
      if (kind === 'basket') {
        box(-w / 2 + 5, 8, w - 10, 20, 7, '#c4dbe2', teal, 1.9);
        for (let i = -2; i <= 2; i++) box(i * 11 - 2, 16, 5, 7, 2, '#7994a8');
      }
      if (kind === 'plant') {
        box(w * 0.22, 9, 17, 15, 4, '#d57145', teal, 1.9);
        for (let i = -1; i <= 1; i++) blob(w * 0.22 + 8 + 6 * i, -3, 4, 10, '#388559', teal, 1, i * 0.52);
      }
      const skew = sin(p.id * 2) * 1.2;
      if (soft) {
        c.beginPath();
        c.moveTo(l + 6, 0);
        c.quadraticCurveTo(0, -2.7 + skew, r - 6, 0);
        c.bezierCurveTo(r + 2, -0.5, r + 4, 13, r - 6, 14.5);
        c.quadraticCurveTo(0, 15.4 - skew, l + 6, 14.5);
        c.bezierCurveTo(l - 3, 14, l - 2, 0, l + 6, 0);
        c.closePath();
        ink(color, teal, 2.2);
        curve(l + 2, 4, l + 7, -1, l + 16, -0.7, teal, 0.9);
        curve(r - 15, 15, r + 1, 16, r + 1, 7, teal, 0.9);
      } else box(l, 0, w, 15, 3, color, teal, 2.25);
      curve(l + 7, 3, 1, 1 + skew, r - 11, 3, '#fffbdaaa', 1.6);
      for (let tx = l + 6; tx < r - 3; tx += 6) line([tx, 13, tx + 2, 10 + sin(tx)], '#56392342', 1.2);
      c.setLineDash([3, 4]);
      line([-w / 2 + 6, 10, w / 2 - 6, 10], paper, 1.4);
      c.setLineDash([]);
      for (let j = -1; j <= 1; j += 2) {
        if (s.wear[1] === 1) for (let i = 1; i < 4; i++) blob(j * (8 + i * 7), 6, 2.5, 2.5, paper);
        if (s.wear[1] === 2)
          for (let i = 1; i < 4; i++) line([j * (8 + i * 7), 1, j * (8 + i * 7), 14], '#ffffff70', 3);
        if (s.wear[1] === 3) star(j * w * 0.29, 7, 5, paper);
      }
      if (!b) {
        blob(0, 7.5, 11, 8.4, paper, teal, 1.4);
        heart(0, 8, 0.72, p.used ? '#c7ad96' : '#d7495a');
        if (!p.used)
          for (const j of [-1, 1]) line([j * w / 6, 0, j * w / 6, 4], paper, 2.3);
      } else if (!g.moon || p.fork) star(0, 8, 7, paper);
    }
    if (!g.moon && b && ['foam', 'vent', 'box'].includes(kind)) star(0, 6, 6, kind === 'foam' ? '#ce7369' : paper);
    if (b && p.leg) {
      // Three small stitches show which landing this is, even without hints.
      for (let i = 1; i <= 3; i++)
        blob((i - 2) * 9, 18, 3, 3, i <= p.leg ? gold : paper, teal, 1.3);
    }
    if (hit?.mid && hit.first && age < 0.3) {
      c.save();
      c.globalAlpha *= 1 - smooth((age - 0.085) / 0.215);
      const end = w / 6;
      line([-end, 0, end, 0], '#fff4bd', 5);
      c.setLineDash([4, 4]);
      line([-end, 0, end, 0], '#ffae1e', 2);
      for (const side of [-1, 1]) star(side * end, -2, 5, '#fffce4');
      c.restore();
    }
    if (p.amp) line([dir * 17, 3, dir * 23, 7, dir * 17, 11], teal, 2.1);
    if (p.mark) postalMark(p, g, s);
    if (p.wind) {
      const d = p.wind;
      line([-w / 2 + 5, -1, -w / 2 + 5, -33], teal, 2);
      line(
        [-w / 2 + 5, -33, -w / 2 + 5 + d * 24, -27 + sin(g.time * 8) * 2, -w / 2 + 5, -20],
        teal,
        1.4,
        pink,
      );
    }
    if (p.power && !p.used) {
      if (p.power === 'spring') {
        c.save();
        c.translate(0, 0);
        const h = 14 + sin(g.time * 4) * 3;
        for (let j = 0; j < 3; j++) blob(0, (-h * (j + 0.5)) / 3, 12, 3, null, teal, 1.7, -0.09);
        box(-18, -h - 6, 36, 7, 3, pink, teal, 1.9);
        line([-12, -h - 4, 9, -h - 4], paper, 1.3);
        c.restore();
        star(22, -h - 4, 4.5, gold);
      } else {
        const art = icons[p.power].img;
        const py = -23 + sin(g.time * 4) * 2.4;
        blob(0, py, 18, 18, paper, teal, 2);
        if (art.naturalWidth) c.drawImage(art, -15, py - 15, 30, 30);
        star(17, py - 9, 5, '#fff9d7');
        star(-19, py + 4, 3.5, gold);
      }
    }
    c.restore();
  }
  function repeat(x, w, fn) {
    fn(x);
    if (x < w) fn(x + W);
    if (x > W - w) fn(x - W);
  }
  const at = (c, x, y, a, scale, draw) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(scale, scale);
    draw();
    c.restore();
  };
  function drawEnemy(c, kind, t, wind = 0, r = -1, travel = 0) {
    const ink = teal,
      ivory = '#fff9e8',
      red = pink;
    const ping = r >= 0,
      bend = ping ? smooth(r / 0.35) : 0;
    const flash = ping ? Math.sin(PI * clamp(r / 0.34)) : 0;
    const flick = sin(t * 21) * wind;
    const stroke = (fill, edge = ink, w = 2.4) => {
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (edge) {
        c.lineWidth = w;
        c.strokeStyle = edge;
        c.stroke();
      }
    };
    const oval = (x, y, a, b, color, edge = ink, angle = 0) => {
      c.beginPath();
      c.ellipse(x, y, a, b, angle, 0, PI * 2);
      stroke(color, edge);
    };
    const box = (x, y, w, h, r, color, edge = ink) => {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      stroke(color, edge);
    };
    const path = (d, fill = null, color = ink, w = 2.4) => {
      const p = new Path2D(d);
      if (fill) {
        c.fillStyle = fill;
        c.fill(p);
      }
      if (color) {
        c.lineWidth = w;
        c.strokeStyle = color;
        c.stroke(p);
      }
    };
    const face = (x, y, k = 1) =>
      at(c, x, y, 0, k, () => {
        const blink = t % 3.4 > 3.27;
        for (const s of [-1, 1]) {
          oval(s * 13, 5, 4, 2.5, '#ec7a6c', null);
          if (blink) {
            path('M' + (s * 8 - 2) + ' 0h4');
            continue;
          }
          oval(s * 8, 0, 3 + flash, 4 + flash * 2, ink, null);
          oval(s * 8 - 1, -1.5, 1, 1.4, ivory, null);
        }
        if (ping) oval(0, 6, 2.7, 3.5, ink, null);
        else path('M-4 4Q0 9 4 4', null, ink, 1.9);
      });
    c.save();
    c.lineCap = c.lineJoin = 'round';
    if (kind === 'sock') {
      at(c, 0, -30, 0.035 * flick, 1, () => {
        c.scale(1 + 0.32 * bend, 1 - 0.78 * bend);
        path('M-15 0H15L16 44Q17 65 -4 65L-25 65C-45 65 -43 39 -26 37L-15 35Z', red);
        path('M-25 37Q-41 38 -39 53Q-38 65 -24 65L-20 65Q-12 48 -25 37Z', gold);
        path('M15 39Q-5 40 -2 64Q19 63 15 39Z', mint);
        path('M-14 16H14M-15 20H14', null, ivory, 2);
        box(-19, 0, 38, 12, 5, ivory);
        for (let x = -13; x < 15; x += 7) path('M' + x + ' 3v6', null, '#ceae89', 1.5);
        face(0, 29, 0.88);
        path('M-7 34L-5 40L-2 36M3 36L6 40L8 34', ivory, ink, 1.25);
      });
      at(c, 0, -33, flick * 0.14, 1, () => {
        box(-5, -11, 10, 21, 2, gold);
        oval(0, -1, 2.8, 2.8, ivory);
      });
    } else if (kind === 'bird') {
      const wing = sin(t * (ping ? 27 : 14));
      for (const x of [-6, 7])
        at(c, x, 18, -0.2 + wind * 0.38, 1, () => path('M0 0V8M-5 9L0 7L4 10', null, '#c75c33', 3));
      path('M17 1L40 -8L34 7L44 10L20 15Z', '#777eaf');
      oval(2, 4, 28, 18 + wind * 3, '#a4a9d4');
      oval(-14, -4, 16 + wind * 4, 15 + wind * 6, mint);
      oval(-16, -15 - wind * 4, 16, 15, '#858bba');
      oval(-21, -17 - wind * 4, 7, 7 + flash * 2, ivory);
      oval(-23, -17 - wind * 4, 3, 4, ink, null);
      path('M-30 -15L-42 -9L-29 -7Z', gold);
      at(c, 1, 1, -0.42 + wing * 0.58 - wind * 0.4, 1, () => {
        path('M-3 0Q6 -16 33 -7Q29 0 23 2Q25 9 18 8Q8 16 -3 0Z', '#747da4');
        path('M8 -5Q12 1 12 5M16 -6Q20 -2 19 2', null, ivory, 2);
      });
    } else if (kind === 'plane') {
      const spin = sin(t * (wind ? 13 : 35));
      path('M16 -1L28 -22L35 -21L34 6L17 10Z', red);
      oval(-4, -7, 17, 15, '#a1e6e4');
      path('M-15 -11Q-11 -17 -5 -17', null, ivory, 3);
      oval(-13, 17, 5, 5, ink);
      oval(14, 16, 5, 5, ink);
      path('M-23 -9Q-39 4 -24 13Q5 19 35 6L35 -3Z', red);
      oval(10, 9, 18, 6, gold, ink, 0.36);
      at(c, -38, 0, ping ? PI * 0.5 * (1 - smooth((r - 1.76) / 0.24)) : 0, 1, () =>
        oval(0, 0, 3.2, ping ? 17 : 3 + 14 * Math.abs(spin), mint),
      );
      oval(-33, 0, 6, 6, gold);
      face(-13, 0, 0.7);
      if (ping) path('M-3 -31L1 -41M5 -32L11 -37', null, ink, 2.5);
    } else if (kind === 'cream') {
      oval(0, 25, 33, 6, '#f9b8b5');
      oval(23, 4, 13, 11, mint);
      oval(24, 4, 7, 5, ivory);
      path('M-26 -7Q-25 25 -10 25H9Q25 27 25 -7Z', mint);
      face(-2, 6);
      // Steam bubbles trail the rising foam. Only the rounded cap can nudge Ted.
      path(
        'M-27 -4C-39 -12 -27 -24 -17 -20Q-12 -44 3 -31Q15 -37 20 -19C35 -24 38 -4 25 -4Q16 3 9 -6Q-5 -1 -10 -6Q-20 1 -27 -4Z',
        ivory,
      );
      if (travel > 4) {
        for (let j = 0; j < 5; j++) {
          const phase = (j / 5 + t * 1.2) % 1,
            size = 2.9 + 3.3 * phase;
          oval(11 * sin(j * 4 + phase * 4), -17 - travel * phase, size, size, ivory, '#8ea7b0');
        }
        at(c, 0, -21 - travel, 0, 0.56 + 0.44 * smooth(travel / 46), () => {
          path(
            'M-18 8C-34 4 -24 -13 -12 -10C-8 -25 10 -23 13 -11C28 -14 32 6 17 9Q9 16 0 9Q-9 15 -18 8Z',
            ivory,
          );
          oval(-10, -4, 4, 2, '#b8e8e2', null);
          oval(12, 0, 2.5, 2.5, '#b8e8e2', null);
        });
      }
      for (let j = 0; j < 3; j++)
        if (wind > (j + 0.25) / 4) oval(14 * j - 15, -37 - 6 * j + sin(t * 6 + j) * 3, 3 + j, 3 + j, ivory);
    } else if (kind === 'sardine') {
      oval(0, -3, 25, 24, '#c5ebed');
      path('M-16 -21Q-12 -26 -4 -26', null, ivory, 3);
      at(c, 0, -8, 0.13 * sin(t * 8), 1, () => {
        path('M8 -3L21 -10L20 7L8 2Z', gold);
        oval(-3, -1, 15, 11, '#fa9a50');
        oval(-10, -3, 3.5, 4, ink, null);
        path('M-17 0L-22 1L-16 4Z', red);
        path('M3 -8Q6 -3 3 3', null, ivory, 2);
      });
      if (ping) at(c, -22, 1, -1.35 * (1 - bend), 1, () => box(0, -6, 48, 8, 4, red));
      oval(0, 10, 30, 13, '#589898');
      oval(0, 5, 39, 10, mint);
      for (let j = -2; j <= 2; j++) oval(j * 13, 6, 3.5, 3.5, (j + Math.floor(t * 6)) % 3 ? ivory : gold);
      path('M9 -26L12 -36');
      oval(12, -37, 4, 4, red);
    } else {
      for (const s of [-1, 1])
        at(c, s * 26, -8, s * (0.4 + 0.15 * sin(t * 10)), 1, () => {
          path('M0 2Q-14 -23 0 -25Q18 -21 10 -2Z', ivory);
          path('M-2 -17L3 -6', null, '#7792a2', 2);
        });
      for (const s of [-1, 1])
        at(c, s * 24, 18, t * (ping ? -8 : 8), 1, () => {
          for (let j = 0; j < 4; j++) {
            c.rotate(PI / 2);
            path('M0 0Q3 -9 11 -11', null, ink, 3);
          }
        });
      box(-33, -12, 66, 33, 15, '#57828f');
      oval(0, -9, 33, 15, red);
      box(-13, -28, 26, 12, 6, '#fb9c7e');
      box(-22, -11, 44, 22, 10, ink);
      for (const s of [-1, 1]) {
        oval(s * 10, -1, 3, 5, ping ? gold : mint, null);
        if (!ping) at(c, s * 10, -6, 0.4 * s, 1, () => path('M-4 0H4', null, ivory, 2));
      }
      box(-14, 12, 28, 12, 4, '#98cec9');
      path('M-8 18H8', null, ink, 4);
    }
    c.restore();
  }
  function enemyIcon(canvas, kind, t = 0) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 108, 108);
    ctx.lineJoin = ctx.lineCap = 'round';
    const r = t - 0.22;
    const tilt = kind === 'sock' ? sin(t * 6) * 0.38 : kind === 'bird' ? 0.15 * sin(t * 13) : -0.08;
    at(ctx, 54, 55 + 3 * sin(t * 6), tilt, 1.12, () => drawEnemy(ctx, kind, t + 0.6, 0, r));
  }
  function pathWarning(o, py) {
    const spec = enemies[o.kind];
    const duration = {
      sock: PI / 6.4,
      plane: PI / 3.25,
      bird: PI / 2.6,
      cream: 0.41,
      sardine: 1.5,
      vacuum: 2.55,
    }[o.kind];
    repeat(o.homeX, spec.span + 33, (x) => {
      c.save();
      c.setLineDash([4, 5]);
      c.beginPath();
      for (let j = 0; j <= 22; j++) {
        const t = duration * (j / 22 + (o.kind === 'sock' ? 0.5 : 0));
        const q = foePosition(o, t / o.speed);
        if (o.kind === 'sardine') c.lineTo(x + spec.span * (j / 11 - 1), py(o.homeY));
        else c.lineTo(x + dx(q.x, o.homeX), py(q.y));
      }
      ink(null, '#fff5d6', 4.3);
      ink(null, '#9c3d46', 2);
      c.restore();
    });
  }
  function foe(o, x, py, g, motion) {
    const spec = enemies[o.kind],
      warning = o.phase === 'warn';
    const t = motion ? g.time : 0;
    const wind = warning ? clamp(o.age / spec.warn) : 0;
    const exiting = o.phase === 'exit';
    const release = exiting ? clamp(1 - o.exit / 0.68) : 0;
    const reply = o.stop > 0 ? 2 - o.stop : exiting ? release * 0.68 : -1;
    let rotation = 0;
    let facing = o.side;
    if (o.classicPhase !== undefined) facing = cos(o.classicPhase) * o.side > 0 ? -1 : 1;
    else if (o.kind === 'plane' || o.kind === 'bird')
      facing *= sin(o.time * o.speed * (o.kind === 'plane' ? 3.25 : 2.6)) >= 0 ? 1 : -1;
    c.save();
    c.translate(x, py(o.y));
    if (o.phase === 'waiting') c.globalAlpha = 0.67;
    if (exiting) {
      c.globalAlpha = 1 - smooth((release - 0.45) / 0.55);
      if (motion) {
        if (o.kind === 'sock') c.translate(0, -51 * smooth(release));
        if (o.kind === 'sardine') c.translate(0, -90 * release * release);
        if (o.kind === 'vacuum' || o.kind === 'bird') {
          const dir = o.reason === 'away' ? -o.side : facing;
          c.translate(88 * dir * release * release, -54 * release);
          rotation = dir * 0.44 * release;
        }
        if (o.reason !== 'away' && o.kind !== 'cream') {
          for (let j = -1; j <= 1; j++) {
            const fx = j * release * 56,
              fy = 54 * release * release - (23 + 12 * j) * release;
            blob(
              fx,
              fy,
              o.kind === 'bird' ? 6 : 3,
              2.3,
              o.kind === 'vacuum' ? gold : paper,
              teal,
              1.1,
              j + t * 5,
            );
          }
        }
      }
    }
    if (o.kind === 'sock') {
      rotation = Math.atan2(dx(o.homeX, o.x), 61 + o.homeY - o.y);
      line([dx(o.homeX, o.x), o.y - o.homeY - 67, 0, 0], teal, 2);
      c.rotate(rotation);
      c.translate(3, -9);
      rotation = 0;
    }
    if (o.kind === 'sardine' && !exiting && o.loot && !o.loot.taken && o.loot.fx === undefined) {
      const beam = o.y - o.loot.y,
        side = dx(o.homeX, o.x);
      line([-6, 6, side - 12, beam, side + 12, beam, 6, 6], null, 0, '#ffdb5b4d');
      if (beam > 20)
        for (let j = 0; j < 3; j++) {
          const f = (j / 3 + t * 0.63) % 1;
          blob(f * side, 9 + f * (beam - 12), 1.8, 1.8, paper);
        }
    }
    if (o.kind === 'vacuum' && o.phase === 'active') {
      for (const side of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const d = 1 - ((j / 3 + t * o.speed * 1.9) % 1);
          const x = side * (30 + 80 * d);
          line([x, d * 26, x - side * 13, d * 20], '#fef8d9', 2);
        }
      }
    }
    if (o.kind === 'vacuum' && warning) {
      for (let j = 0; j < 2; j++) {
        const v = (j * 0.5 + wind * 1.45) % 1;
        blob((j ? 1 : -1) * 28 * (1 - v), 25 - v * 15, 2.9, 2.2, gold, teal, 1);
      }
    }
    c.save();
    if (o.kind === 'cream') c.translate(0, o.y - o.homeY + 14);
    if (o.kind === 'plane' && o.landed && motion)
      c.translate(0, 4 * sin(PI * clamp((g.time - o.landed) / 0.16)));
    c.rotate(rotation + (motion && warning ? 0.042 * sin(t * 22) : 0));
    const size = o.kind === 'sock' ? 0.54 : 0.59;
    c.scale(size * facing, size);
    drawEnemy(c, o.kind, t, wind, reply, (o.y - o.homeY) / size);
    c.restore();
    if (o.stop > 0 && o.kind === 'cream') {
      box(-23, -6, 46, 11, 6, paper, teal, 1.8);
      for (const i of [-1, 0, 1]) blob(i * 7, -6, 5, 2.8, paper);
    }
    if (o.stop > 0) {
      const arm = o.kind === 'cream' ? -20 : -24;
      star(0, arm, 6, gold);
      c.beginPath();
      c.arc(0, arm, 8, -PI / 2, -PI / 2 + PI * o.stop);
      ink(null, '#146b69', 2.5);
    }
    if (warning) {
      const markX = o.kind === 'cream' ? 27 : -21 * facing;
      const markY = o.kind === 'cream' ? -39 : -25;
      const size = motion ? 10 + sin(wind * PI * 3) : 10;
      blob(markX, markY, size, size, gold, teal, 1.7);
      if (o.practice) heart(markX, markY, 0.63, '#c5364b');
      else {
        line([markX, markY - 5, markX, markY + 1], teal, 2.7);
        blob(markX, markY + 5, 1.6, 1.6, teal);
      }
    }
    c.restore();
  }
  function outfit(active, x, y, t, air, hatX, hatY) {
    c.save();
    const a = air ? 0.72 : 0;
    if (active === 1) {
      // The head turns on its own joint and moves away from the body's centre.
      x = hatX;
      const cy = hatY;
      c.beginPath();
      c.arc(x, cy, 21, PI, TAU);
      ink(mint, teal, 2);
      box(x - 26, cy - 4, 52, 10, 5, gold, teal, 2);
      line([x, cy - 19, x, cy - 30], teal, 3);
      for (const d of [-1, 1]) {
        blob(
          x + 20 * d * cos(t * 24),
          cy - 29 + sin(t * 24) * 5 * d,
          17 * abs(cos(t * 24)) + 4,
          4,
          pink,
          teal,
          1.5,
        );
      }
      blob(x, cy - 29, 5, 5, gold, teal, 2);
    }
    if (active === 2) {
      for (let j = 0; j < 11; j++) {
        const b = (t * 1.8 + j * 0.139) % 1;
        star(
          x + (j % 2 ? 1 : -1) * (10 + 18 * b) * cos(j),
          y + 13 + b * 85,
          8 - 5 * b,
          j % 2 ? gold : paper,
        );
      }
      box(x - 42, y - 27, 84, 43, 8, '#df6556', teal, 2.7);
      for (const h of [-26, 10]) box(x - 44, y + h, 88, 6, 3, '#ffd08c', teal, 2);
      fish(x, y - 5, 1.36, 0);
    }
    if (active === 3) {
      const k = 80 + 3 * sin(t * 5);
      x += (hatX - x) * 0.26;
      blob(x, y - 54, k, k, '#86e6ff26', '#fdfbe8', 3);
      c.beginPath();
      c.arc(x, y - 54, k - 7, 3.68, 4.35);
      ink(null, '#ffffffd9', 6);
      c.beginPath();
      c.arc(x, y - 54, k - 3, 0.46, 1.34);
      ink(null, '#fcb9c4', 3);
      star(x + 43, y - 121, 10, paper);
      for (let j = 0; j < 3; j++)
        blob(
          x + 81 + 12 * j,
          y - 55 - 48 * ((t * 0.62 + j * 0.29) % 1),
          8 - j,
          8 - j,
          '#c2f4f540',
          paper,
          1.6,
        );
    }

    if (active === 5) {
      const open = air ? smooth((a - 0.4) / 0.14) * smooth((1 - a) / 0.12) : 0;
      if (open > 0) {
        c.save();
        c.translate(x, y - 130);
        c.rotate(0.08 * sin(t * 6));
        c.scale(open, open);
        for (let i = -1; i < 2; i++) line([i * 59, 8, i * 19, 40], teal, 1.7);
        for (let i = -1; i < 2; i++) {
          const left = i * 42 - 21,
            right = left + 42;
          c.beginPath();
          c.moveTo(left, 8);
          c.quadraticCurveTo(left * 0.76, -32, 0, -31);
          c.quadraticCurveTo(right * 0.76, -32, right, 8);
          c.quadraticCurveTo(i * 42, -3, left, 8);
          ink(i === 0 ? gold : pink, teal, 2.2);
        }
        blob(0, -33, 4, 4, gold, teal, 1.7);
        c.restore();
      }
    }

    c.restore();
  }
  // Preparation can be cancelled by steering past a lip. Once Ted touches,
  // the sub-tick timestamp drives the whole pose, even across a batched jump.
  function landingPose(g, previous, motion) {
    const hit = g.contact;
    const age = hit ? g.time - hit.time : Infinity;
    const recent = age < 0.12;
    const closing = !recent && g.approach;
    const prepare = recent ? 0 : closing ? smooth(1 - (closing.time - g.time) / 0.065)
      : max(0, (previous?.prepare || 0) - (g.time - (previous?.time ?? g.time)) / 0.035);
    const target = recent ? hit : closing || (prepare ? previous.target : null);
    const load = (0.32 + 0.68 * smooth(age / 0.014)) * (1 - smooth((age - 0.017) / 0.038));
    const push = smooth((age - 0.018) / 0.028) * (1 - smooth((age - 0.05) / 0.066));
    const brace = max(prepare, 1 - smooth((age - 0.031) / 0.065));
    const edge = target ? Math.sign(target.offset) *
      smooth((abs(target.offset) - target.w / 6) / (target.w / 3 + 5)) : 0;
    // The release tick clears stand before the first upward displacement.
    // Once airborne the root and all toes travel with Ted immediately.
    const planted = recent && g.y === hit.y;
    const { tilt, sink } = response(hit, g.time, motion);
    return {
      time: g.time, target, prepare, brace, edge, planted,
      load: load * (motion ? 1 : 0.56), push: push * (motion ? 1 : 0.62),
      tilt: planted ? tilt : 0, sink: planted ? sink : 0,
    };
  }

  // Screen-space foot targets relative to Ted. At the last ten units of
  // overlap, plant the inside paw on the lip and pull the far hind leg in.
  function pawGoal(pose, side, back) {
    const { edge, target, tilt, sink, prepare, load, push, planted } = pose;
    const outside = max(0, side * edge);
    const gap = max(0, abs(target.offset) - target.w / 2 + 5);
    const span = back ? 10 : 13 + prepare * 3;
    const x = side * max(span, gap) - edge * (back ? 4 : 2) - side * outside * load * 4;
    const depth = sink + tilt * (target.offset + x);
    const rise = outside * (back ? 10 - 5 * load : 7) + (planted ? 0 : back ? 4 * prepare : 10 * push);
    return { x, y: depth - rise };
  }

  // TedCat already solves the elbows and hocks. On this instance only, bend
  // the distal part of each leg towards its planted toes before skinning.
  function fitPaws(painter, cat) {
    for (const leg of cat.legs) {
      const bend = leg.skin.bend;
      leg.skin.bend = (points) => {
        const pose = painter.landing;
        if (pose?.brace) {
          const foot = leg.foot, p = foot.position;
          const yaw = cat.root.rotation.y;
          const goal = pawGoal(pose, -leg.side, leg.back);
          const shift = (goal.x / catUnit - cos(yaw) * p.x - sin(yaw) * p.z) * pose.brace;
          const lift = (0.068 - goal.y / catUnit - p.y) * pose.brace;
          const a = shift * cos(yaw), b = shift * sin(yaw);
          p.x += a;
          p.y += lift;
          p.z += b;
          foot.rotation.x *= 1 - pose.brace;
          for (let i = 2; i < points.length; i++) {
            const f = smooth((i - 1) / (points.length - 3));
            points[i][0] += a * f;
            points[i][1] += lift * f;
            points[i][2] += b * f;
          }
        }
        bend(points);
      };
    }
  }

  function flatCat(x, y, g, s, pose, turn) {
    const { brace, push, load, edge } = pose;
    const arch = sin(PI * clamp(0.5 - (0.5 * g.vy) / g.force));
    const bodyY = -20 + 7 * load - 4 * push;
    const lean = 4 * turn - edge * brace * 5;
    const swing = s.motion ? 6 * sin(g.time * 5) : 0;
    const tail = 1 - 2 * smooth((turn + 0.14) / 0.58);
    c.save();
    c.translate(x, y);
    curve(10 * tail, bodyY, tail * 40, bodyY - 5 + 9 * load,
      29 * tail - 6 * turn, bodyY - 19 + swing - 9 * push, '#505a65', 8);
    for (const back of [true, false]) {
      if (!back) {
        blob(lean * 0.45, bodyY, 16, 15 + 3 * push, '#59616b', teal, 2, lean * 0.04);
        line([lean - 12, bodyY - 2, lean + 12, bodyY - 2], JumpProgress.palette[0][s.wear[0]], 4);
      }
      for (const side of [-1, 1]) {
        const goal = brace ? pawGoal(pose, side, back) : { x: 0, y: 0 };
        const px = (side * (back ? 12 : 8) + lean * 0.42) * (1 - brace) + goal.x * brace;
        const py = -4.5 - (5 * arch + (back ? 0 : 5 * push)) * (1 - brace) + goal.y * brace;
        const knee = side * ((back ? 17 : 9) + 3 * load);
        const fur = back ? '#505a65' : '#818894';
        curve(lean * 0.5 + 8 * side, bodyY, knee, bodyY + 4, px, py, teal, 9);
        curve(lean * 0.5 + 8 * side, bodyY, knee, bodyY + 4, px, py, fur, 6);
        blob(px, py, 5.5, 4.5, fur, teal, 1.3);
        line([px + side, py + 1.5, px + side, py + 3.5], teal, 0.9);
      }
    }
    if (photos.ted.naturalWidth) {
      c.translate(lean, bodyY - 18 + 2 * load - 2 * push);
      c.rotate(0.08 * turn - 0.12 * edge * brace);
      c.drawImage(photos.ted, -22, -23, 44, 45);
    }
    c.restore();
  }
  class Painter {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.particles = [];
      this.turn = 0;
      try {
        const T = window.THREE;
        this.surface = document.createElement('canvas');
        this.r = new T.WebGLRenderer({
          canvas: this.surface,
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: true,
        });
        this.r.setSize(248, 248, false);
        this.scene = new T.Scene();
        this.scene.add(new T.HemisphereLight(0xfff6e7, 0xc4c2c2, 1.8));
        const light = new T.DirectionalLight(0xfff7db, 2.1);
        light.position.set(-3, 5, 4);
        this.scene.add(light);
        const rim = new T.DirectionalLight(0xffdbc0, 1.7);
        rim.position.set(3, 3, -4);
        this.scene.add(rim);
        this.cam = new T.OrthographicCamera(-1, 1, 1.48, -0.52, 1, 12);
        this.cam.position.z = 5;
        this.cat = new TedCat();
        fitPaws(this, this.cat);
        this.scene.add(this.cat.root);
        this.head = new T.Vector3();
        this.surface.addEventListener('webglcontextlost', () => {
          this.cat = null;
        });
      } catch {
        this.cat = null;
      }
      this.resize();
    }
    reset() {
      this.particles = [];
      this.turn = 0;
      this.landing = null;
      if (this.cat) this.cat.time = 0;
    }
    resize() {
      const dpi = min(2, max(1, (devicePixelRatio * this.canvas.clientWidth) / 400));
      this.canvas.width = Math.round(400 * dpi);
      this.canvas.height = Math.round(720 * dpi);
      this.ctx.setTransform(this.canvas.width / 400, 0, 0, this.canvas.height / 720, 0, 0);
      this.ctx.lineCap = this.ctx.lineJoin = 'round';
    }
    burst(ev, g) {
      if (
        ![
          'fish',
          'heal',
          'stitch',
          'trail',
          'land',
          'shoo',
          'pop',
          'net',
          'hit',
          'record',
          'power',
          'stomp',
          'tickle',
        ].includes(ev.type)
      )
        return;
      for (let i = 0; i < (ev.type === 'record' ? 28 : ev.type === 'land' ? 4 : 7); i++) {
        const angle = 2.4 * i + g.time;
        this.particles.push({
          x: ev.x ?? g.x,
          y: ev.y ?? g.y + 26,
          at: ev.time ?? g.time,
          kind: ev.type,
          vx: cos(angle) * (34 + 7 * (i % 9)),
          vy: sin(angle) * 48 + 95,
        });
      }
      if (this.particles.length > 90) this.particles.splice(0, this.particles.length - 90);
    }
    pose(g, dt, s) {
      const cat = this.cat;
      const air = g.freeze <= 0,
        fly = g.effects.can || g.effects.prop;
      const pose = this.landing = landingPose(g, this.landing, s.motion);
      const { load, push, edge, brace, prepare } = pose;
      const a = fly ? 0.49 : clamp(0.5 - (0.5 * g.vy) / g.force),
        stumble = clamp(g.knock * 6);
      this.turn += (clamp((g.vx / stride + 1) / 2) * 2 - 1 - this.turn) * (1 - Math.exp(-13 * dt));
      const fear = max(g.vy < -790 ? 0.56 : 0, g.effects.can ? 0.29 : 0, g.wave > 0.3 ? 0.38 : 0, stumble);
      this.hx = (4 * this.turn - edge * brace * 5) / catUnit;
      this.hy = (-53 + 9 * load - 6 * push) / catUnit;
      if (!cat) return;
      cat.setCollar(parseInt(JumpProgress.palette[0][s.wear[0]].slice(1), 16));
      const bank = edge * brace;
      // Keep yaw through the approach but turn the chest towards the supporting paw.
      cat.root.rotation.y = PI + this.turn * (0.76 - 0.49 * brace) - 0.13 * bank;
      cat.update(dt, {
        idle: true,
        jump: air ? (g.vy < 0 ? min(a, 0.84 + 0.16 * prepare) : a) : -1,
        duck: !air && !g.stand ? 0.16 : 0.125 * load,
        lean: -this.turn * 0.18 + 0.42 * bank,
        look: this.turn * 0.152 + 0.068 * bank,
        bank,
        proud: push,
        near: prepare - push * 0.65,
        panic: fear,
        stumble,
      });
      cat.head.rotation.z += 0.1 * cos(a * TAU) * this.turn + 0.13 * bank;
      cat.head.rotation.x += 0.16 * sin(a * TAU) + 0.17 * push - 0.12 * prepare;
      this.r.render(this.scene, this.cam);
      cat.head.getWorldPosition(this.head);
      this.hx = this.head.x;
      this.hy = -this.head.y - 0.24;
    }
    drawCat(x, y, g, s) {
      const unit = catUnit,
        k = unit / 109;
      const hx = x + unit * this.hx,
        hy = y + unit * this.hy;
      c.save();
      c.translate(x, y);
      if (s.motion && (g.vy > 530 || g.vy < -535) && !g.freeze) {
        const dir = g.vy > 0 ? 1 : -1;
        const fade = clamp((abs(g.vy) - 530) / 250);
        c.globalAlpha = fade * 0.8;
        for (const d of [-1, 1]) {
          const x0 = d * 20;
          curve(x0, dir * 2 - 21, x0 + d * 3, dir * 13 - 21, x0 + d * 4, dir * 22 - 21, '#425574', 1.4);
          line([x0 + d * 6, dir * 6 - 21, x0 + d * 7, dir * 16 - 21], '#425574', 1.15);
        }
        c.globalAlpha = 1;
      }
      c.scale(k, k);
      if (g.effects.umbrella && g.vy < 0) outfit(5, 0, 0, g.time, true);
      c.restore();
      if (this.cat) {
        c.save();
        c.shadowBlur = 3;
        c.shadowColor = '#fff8df';
        c.drawImage(this.surface, x - unit, y - 1.48 * unit, unit * 2, unit * 2);
        c.restore();
      } else flatCat(x, y, g, s, this.landing, this.turn);
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      if (g.effects.prop) outfit(1, 0, 0, g.time, true, (hx - x) / k, (hy - y) / k);
      if (g.effects.can) outfit(2, 0, 0, g.time, true);
      if (g.effects.bubble) outfit(3, 0, 0, g.time, true, (hx - x) / k, (hy - y) / k);
      if (g.effects.magnet)
        for (let j = 0; j < 5; j++) {
          const a = g.time * 4 + (j * TAU) / 5;
          star(61 * cos(a), -35 + 29 * sin(a), 6, gold);
        }
      c.restore();
    }
    laundry(seconds, s) {
      c = this.ctx;
      c.save();
      c.fillStyle = '#15344180';
      c.fillRect(0, 0, W, H);
      const t = s.motion ? seconds : 1;
      const pop = smooth(t / 0.34),
        hop = sin(PI * clamp((t - 0.22) / 0.34));
      c.translate(200, 495 + 260 * (1 - pop) - 14 * hop);
      blob(0, 7, 121, 19, '#142c3d44');
      box(-109, -99, 218, 95, 20, '#789b9c', teal, 4);
      for (let i = -3; i <= 3; i++)
        blob(i * 26, -92 + cos(3 * i) * 7, 29, 21, [pink, gold, mint, paper][(i + 3) & 3], teal, 2);
      c.save();
      c.translate(0, -93 + 140 * (1 - smooth((t - 0.23) / 0.19)) - 17 * hop);
      if (this.cat) {
        this.landing = null;
        this.cat.root.rotation.y = PI;
        this.cat.update(0.02, { idle: true, panic: 0, duck: 0.25 });
        this.r.render(this.scene, this.cam);
        c.drawImage(this.surface, -149, -220, 298, 298);
      } else if (photos.ted.naturalWidth) c.drawImage(photos.ted, -66, -152, 132, 132);
      c.save();
      c.translate(14, (this.cat ? -89 : -157) - 265 * (1 - smooth((t - 0.46) / 0.34)));
      c.rotate(0.42);
      box(-25, -13, 56, 23, 8, pink, teal, 2.5);
      box(18, -13, 17, 46, 8, pink, teal, 2);
      box(-28, -16, 13, 29, 4, paper, teal, 2);
      line([1, -10, 1, 6], paper, 5);
      c.restore();
      c.restore();
      box(-110, -89, 220, 93, 23, '#a8d8cf', teal, 4);
      for (let i = -5; i <= 5; i++) box(i * 17 - 4, -63, 8, 46, 4, '#508886');
      box(-121, -98, 242, 23, 11, paper, teal, 4);
      heart(0, -86, 1.42, '#d94d61');
      c.restore();
    }
    render(g, dt, s) {
      c = this.ctx;
      const py = (y) => H + g.camera - y,
        t = s.motion ? g.time : 0;
      if (g.moon) postalScenery(g, py, t, s.motion);
      else scenery(g.stage, t, s.motion ? g.camera : 0);
      const shade = JumpProgress.palette[2][s.wear[2]];
      // The first platform rises out of the living-room sofa.
      const first = py(0);
      if (first < H + 84) {
        c.save();
        c.translate(200, first);
        box(-168, -34, 336, 124, 38, '#357879', teal, 3);
        for (let j = -1; j <= 1; j++) box(j * 98 - 47, -28, 94, 80, 17, '#538e86', teal, 2);
        box(-164, 34, 328, 61, 22, '#427777', teal, 3);
        for (let side of [-1, 1]) {
          box(side * 164 - 23, -4, 46, 98, 21, '#659d8a', teal, 3);
          blob(side * 110, 9, 24, 19, side > 0 ? gold : pink, teal, 2, side * 0.52);
        }
        c.restore();
      }
      if (g.moon) {
        for (const room of g.sections)
          for (const item of room.sights) {
            const y = py(item.y);
            if (y > -170 && y < H + 170) sight(item.kind, item.x, y, t, s.motion);
          }
      }
      if (g.record > 0 && abs(py(g.record * 100) - 360) < 380) {
        const y = py(g.record * 100);
        c.setLineDash([7, 8]);
        line([0, y, 400, y], '#9e496e', 2);
        c.setLineDash([]);
        box(0, y - 21, 94, 22, 5, '#7f3156');
        c.font = 'bold 13px system-ui';
        c.fillStyle = paper;
        c.fillText('Best · ' + g.record + ' m', 6, y - 5, 82);
      }
      if (g.netCharge) {
        curve(5, 720, 20 + sin(t * 2) * 3, 513, 6, 720 - g.netCharge * 144, shade, 4);
        blob(7, 720 - g.netCharge * 144, 7, 7, shade, teal, 1.5);
      }
      starThread(g, py);
      let shadow = null;
      // Platforms appear behind Ted so his face stays visible on the way up.
      for (const p of g.pads) {
        const y = py(p.y);
        if (y < -60 || y > 780) continue;
        const x = center(p, g.time);
        if (!p.vanish && p.y <= g.y && abs(dx(g.x, x)) < p.w / 2 + 10 && (!shadow || shadow.y < p.y)) shadow = p;
        repeat(x, p.w / 2 + 2 * p.amp + 8, (u) => platform(p, u, y, g, s));
      }
      if (shadow && g.y - shadow.y < 160) {
        const near = 1 - (g.y - shadow.y) / 160;
        const delta = dx(g.x, center(shadow, g.time));
        const left = max(-10 - near * 10, -shadow.w / 2 - delta);
        const right = min(10 + near * 10, shadow.w / 2 - delta);
        const { tilt, sink } = response(shadow.contact, g.time, s.motion);
        const shadeY = py(shadow.y) + sink + tilt * delta + 2;
        repeat(wrap(g.x + (left + right) / 2), 20, (x) =>
          blob(x, shadeY, (right - left) / 2, 3, '#3c253630', null, 0, tilt));
      }
      for (const f of g.fishes) {
        if (f.taken || (f.pad.power && !f.pad.used)) continue;
        const y = py(f.fy ?? f.y);
        if (y < -10 || y > 730) continue;
        const x = f.fx ?? wrap(center(f.pad, g.time) + f.offset);
        fish(x, y + 1.9 * sin(4 * t + f.y), 0.71, 0.14 * sin(5 * t + f.y));
      }
      for (const o of g.foes) {
        if ((o.gone && (!o.exit || !s.motion || o.reason === 'miss')) || py(o.y) > H + 90 || py(o.y) < -104)
          continue;
        if (o.phase === 'warn' && o.classicPhase === undefined) pathWarning(o, py);
        repeat(o.x, 132, (x) => foe(o, x, py, g, s.motion));
      }
      if (g.note) {
        const n = g.note,
          y = py(n.y),
          theta = Math.atan2(n.vx, n.vy);
        repeat(n.x, 29, (x) => {
          c.save();
          c.translate(x, y);
          c.rotate(theta);
          if (s.motion) {
            for (let i = 1; i < 5; i++)
              blob(2 * sin(i + t * 18), i * 7, 5 - i, 5 - i, i % 2 ? '#ed6a4a' : gold);
          }
          c.rotate(-0.18 + 0.1 * cos(t * 21));
          blob(-2, 0, 8, 6, gold, teal, 2.3, -0.32);
          line([5, -1, 5, -21, 16, -16, 16, -10, 5, -14], teal, 2.5, gold);
          star(-10, -10, 5, '#ffbc1a');
          c.restore();
        });
      }
      if (g.wave) {
        c.globalAlpha = g.wave * 1.8;
        repeat(g.waveX, 205, (x) =>
          blob(x, py(g.waveY), 205 * (1 - g.wave / 0.49), 205 * (1 - g.wave / 0.49), null, '#fff2b4', 4),
        );
        c.globalAlpha = 1;
      }
      if (g.net) {
        const y = py(g.net.y),
          age = 0.65 - (g.net.until - g.time),
          sag = age < 0.11 ? 9 * sin((age / 0.11) * PI) : 0;
        c.globalAlpha = clamp((0.65 - age) * 3);
        for (let k = 0; k < 3; k++)
          curve(
            4,
            y - 32 + k * 6,
            g.net.x,
            y + 32 + 2 * sag + k * 6,
            396,
            y - 32 + k * 6,
            k % 2 ? gold : shade,
            4,
          );
        for (let i = 1; i < 20; i++) {
          const u = i / 20,
            a = 1 - u,
            x = 4 * a * a + 2 * a * u * g.net.x + 396 * u * u,
            yy = y - 32 + 2 * a * u * (64 + 2 * sag);
          line([x - 4, yy, x + 5, yy + 12], shade, 2);
          line([x + 4, yy, x - 5, yy + 12], paper, 2);
        }
        c.globalAlpha = 1;
      }
      this.particles = this.particles.filter((o) => g.time - o.at < 0.5);
      if (s.motion)
        for (const o of this.particles) {
          const t = g.time - o.at,
            x = wrap(o.x + t * o.vx),
            y = py(o.y + t * o.vy - 145 * t * t);
          c.globalAlpha = clamp(1 - 2 * t);
          if (o.kind === 'heal') heart(x, y, 0.91, pink);
          else if (o.kind === 'land') blob(x, y, 4, 3, '#fff7dd');
          else star(x, y, 4 + 5 * t, o.kind === 'fish' ? gold : paper);
        }
      c.globalAlpha = 1;
      this.pose(g, dt, s);
      if (g.hit > 0 && s.motion && Math.floor(g.time * 10) % 2) c.globalAlpha = 0.67;
      if (!g.gone || g.complete) repeat(g.x, 82, (x) => this.drawCat(x, py(g.y), g, s));
      c.globalAlpha = 1;
    }
  }
  window.JumpArt = { Painter, icons, enemyIcon };
})();
