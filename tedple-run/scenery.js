/* Drawn once, locally. All materials work when the game is opened from disk. */
(() => {
  const T = window.THREE;
  const tau = Math.PI * 2;
  function paint(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d'), width, height);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    return map;
  }
  // Neutral material maps are tinted by the individual instance. The same
  // grain drives relief and colour, with no per-frame canvas updates.
  function surface(kind) {
    return paint(256, 256, (c, w, h) => {
      let seed = 37;
      const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
      const pixels = c.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = 4 * (y * w + x);
        const fibre = y + 2 * Math.sin(x * tau / w + y * 0.038) +
          7 * Math.exp(-(((x - 91) / 34) ** 2 + ((y - 108) / 14) ** 2));
        let shade = 232 + 16 * random();
        if (kind === 'wood') {
          shade -= 14 * Math.sin(fibre * 0.61) + 28 * Math.abs(Math.sin(fibre * 1.08)) ** 12;
          shade -= 27 * Math.exp(-(((x - 91) / 20) ** 2 + ((y - 108) / 5) ** 2));
        } else if (kind === 'cloth') {
          shade -= 31 * ((x + y) % 2) + 18 * (y % 4 === 0) + 14 * random();
        } else if (kind === 'metal') shade -= 12 * Math.sin(y * 9) + 7 * random();
        else shade -= 38 * random() + 11 * Math.cos(x * 0.12 + Math.sin(y * 0.3));
        pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = shade;
        pixels.data[i + 3] = 255;
      }
      c.putImageData(pixels, 0, 0);
    });
  }
  function floor(room) {
    return paint(512, 512, (c, w, h) => {
      const wood = room === 0 || room === 3;
      c.fillStyle = [
        '#87482a',
        '#b39d82',
        '#84a3a5',
        '#774d37',
        '#737789',
        '#724838',
        '#743520',
        '#702e22',
        '#203448',
        '#436533',
        '#74968c',
      ][room];
      c.fillRect(0, 0, w, h);
      const cols = wood ? 16 : 8;
      const dx = w / cols,
        dy = wood ? 128 : 64;
      const colors = [
        ['#945634', '#94502e', '#ae6942', '#ac7046', '#814832'],
        ['#fff0cd', '#efd8b4'],
        ['#c9e1dd', '#accdce'],
        ['#b9784b', '#c28b59', '#ca8f5c', '#c9854f', '#ce9364'],
        ['#9aa5ad', '#a9b6bd'],
        ['#db9b68', '#eda975'],
        ['#c3744a', '#da9656'],
        ['#983d29', '#ae5032'],
        ['#57617b', '#505979'],
        ['#694629', '#866044'],
        ['#bfdedc', '#e3f2ed'],
      ][room];
      for (let x = 0; x < cols; x++) {
        for (let j = -1; j < h / dy; j++) {
          const y = j * dy + (wood ? (x * 53) % dy : 0);
          c.fillStyle = colors[wood ? (x * 7 + j + 5) % 5 : (x + j + 2) % 2];
          c.fillRect(x * dx + 1, y + 1, dx - 1.3, dy - 1.4);
          c.fillStyle = '#fff3d652';
          c.fillRect(x * dx + 1, y + 1, dx - 1, 1.5);
          if (wood) {
            for (let k = 0; k < 7; k++) {
              c.fillStyle = k % 2 ? '#8a43151b' : '#fff8c51e';
              c.fillRect(
                x * dx + 3 + ((x * 5 + j * 9 + k * 7 + 50) % 25),
                y + 3 + k * 4,
                1 + (k % 2),
                27 + ((k * 39 + x) % 64),
              );
            }
          }
        }
      }
      if (room === 6 || room === 7) {
        for (let y = 0; y < 512; y += 32) {
          c.fillStyle = '#421f29a1';
          c.fillRect(0, y, w, 6);
          c.fillStyle = '#ffd598ac';
          c.fillRect(0, y + 6, w, 2);
        }
      }
      if (room === 9 || room === 7) {
        const bridge = room === 9;
        const step = bridge ? 512 : 32;
        c.fillStyle = '#291e21';
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 16; j++) {
          const y = j * 32;
          for (let i = bridge ? 0 : -(j % 2) * 16; i < w; i += step) {
            const tone = (j * 7 + (i + 16) / 16) % 5;
            const plank = c.createLinearGradient(0, y, 0, y + 32);
            plank.addColorStop(0, bridge ? '#d0a16d' : '#ffa46b');
            plank.addColorStop(0.14, bridge ? '#99704d' : '#cd6842');
            plank.addColorStop(1, bridge ? '#50362a' : '#79332d');
            c.globalAlpha = 0.79 + tone * 0.05;
            c.fillStyle = plank;
            c.fillRect(i + 1, y, step - 1, bridge ? 29 : 31);
            c.globalAlpha = 1;
            if (bridge) {
              for (const x of [40, 204, 308, 472]) {
                c.fillStyle = '#362a27';
                c.beginPath();
                c.arc(x, y + 14, 2.3, 0, tau);
                c.fill();
              }
            }
          }
        }
      }
      if (wood || room === 7 || room === 9) {
        for (let i = 0; i < 6300; i++) {
          c.fillStyle = i % 3 ? '#2d181218' : '#ffe3a122';
          const x = (i * 179.73) % 512, y = (i * 79.21 + i * i * 0.119) % 512;
          c.fillRect(x, y, room === 9 ? 23 : 1, wood ? 11 : 1);
        }
      }
      if (room === 4) {
        // Painted loading-bay boundaries on the two sides of the hallway.
        for (const x of [78, 434]) {
          c.fillStyle = '#f5c453';
          c.fillRect(x - 3, 0, 6, h);
          for (let j = 0; j < h; j += 32) {
            c.fillStyle = '#283848';
            c.fillRect(x - 3, j, 6, 12);
          }
        }
      }
      const edge = c.createLinearGradient(0, 0, w, 0);
      edge.addColorStop(0, '#3d201584');
      edge.addColorStop(0.2, '#75391a00');
      edge.addColorStop(0.73, '#75391a00');
      edge.addColorStop(1, '#341b1084');
      c.fillStyle = edge;
      c.fillRect(0, 0, w, h);
      c.save();
      if (room === 0 || room === 3) {
        c.fillStyle = '#271e3050';
        c.fillRect(0, 0, w, h);
      }
      c.transform(1, -0.34, 0, 1, 0, 0);
      const beam = c.createLinearGradient(0, 0, 425, 0);
      beam.addColorStop(0, '#fffddd13');
      beam.addColorStop(0.3, '#ffce7991');
      beam.addColorStop(1, '#fff5b300');
      c.fillStyle = beam;
      for (let j = 0; j < 2; j++) for (let k = 0; k < 4; k++) c.fillRect(0, j * 512 + 70 + k * 42, 428, 35);
      c.restore();
    });
  }
  function windowView() {
    return paint(512, 384, (c, w, h) => {
      const sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#48aaea');
      sky.addColorStop(0.65, '#fff7ce');
      sky.addColorStop(1, '#89b474');
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      function poly(color, ...pts) {
        c.fillStyle = color;
        c.beginPath();
        for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
        c.closePath();
        c.fill();
      }
      for (let i = 0; i < 7; i++) {
        c.fillStyle = '#fffcece3';
        c.beginPath();
        c.ellipse(70 + i * 59, 96 + 36 * Math.sin(i * 2), 56 - i * 3, 10 + i, 0, 0, tau);
        c.fill();
      }
      poly('#779dc3', 0, 193, 108, 97, 212, 209, 425, 107, 512, 224, 512, 320, 0, 320);
      poly('#416898', 39, 310, 139, 202, 208, 159, 261, 43, 287, 64, 337, 176, 400, 231, 478, 286);
      poly('#a2c8df', 261, 43, 287, 64, 337, 176, 400, 231, 470, 302, 295, 250);
      poly('#fffbeb', 191, 174, 261, 43, 287, 64, 331, 162, 289, 123, 309, 182, 267, 92, 245, 119, 239, 93);
      poly('#56868d', 0, 228, 80, 195, 205, 263, 380, 204, 512, 210, 512, 316, 0, 316);
      poly('#6fa255', 0, 244, 84, 218, 268, 290, 512, 226, 512, 384, 0, 384);
      poly('#b4d16a', 0, 276, 190, 314, 420, 240, 512, 268, 512, 384, 0, 384);
      for (let i = 0; i < 24; i++) {
        const x = i * 23,
          y = 320 + Math.sin(i) * 26;
        poly(i % 2 ? '#265f55' : '#3f8058', x - 23, y, x, y - 55 - (i % 6) * 9, x + 23, y);
      }
      c.fillStyle = '#fffcdb';
      c.fillRect(93, 147, 5, 180);
      c.fillStyle = '#e6373d';
      c.fillRect(97, 152, 78, 70);
      c.fillStyle = '#fff';
      c.fillRect(129, 164, 14, 45);
      c.fillRect(113, 180, 46, 14);
    });
  }
  function label(icon) {
    return paint(128, 128, (c, w, h) => {
      if (icon !== 'turn') {
        c.fillStyle = icon === 'trail' ? '#ecffff' : '#5f3726';
        if (icon === 'trail') {
          c.shadowColor = '#12efff';
          c.shadowBlur = 8;
        }
        for (const [x, y, s] of [
          [24, 53, 11],
          [48, 32, 13],
          [80, 32, 13],
          [104, 53, 11],
          [64, 84, 31],
        ]) {
          c.beginPath();
          c.ellipse(x, y, s, s === 31 ? 24 : s * 1.27, 0, 0, tau);
          c.fill();
        }
      } else {
        c.fillStyle = '#232f42';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#ffcc49';
        c.beginPath();
        c.moveTo(12, 12);
        c.lineTo(64, 12);
        c.lineTo(116, 64);
        c.lineTo(64, 116);
        c.lineTo(12, 116);
        c.lineTo(64, 64);
        c.closePath();
        c.fill();
      }
    });
  }
  function shade() {
    return paint(96, 96, (c) => {
      const grad = c.createRadialGradient(48, 48, 0, 48, 48, 48);
      grad.addColorStop(0, '#27142ae6');
      grad.addColorStop(0.5, '#27142a93');
      grad.addColorStop(1, '#27142a00');
      c.fillStyle = grad;
      c.fillRect(0, 0, 96, 96);
    });
  }
  function tag(name, color) {
    return paint(256, 80, (c, w, h) => {
      c.fillStyle = color;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff8dc';
      c.font = '900 51px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText(name, w / 2, 59, w - 15);
    });
  }
  window.createTedScenery = () => ({
    wood: surface('wood'),
    cloth: surface('cloth'),
    metal: surface('metal'),
    clay: surface('clay'),
    halo: paint(96, 96, (c) => {
      const g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
      g.addColorStop(0, '#ffffffcf');
      g.addColorStop(0.43, '#ffffff55');
      g.addColorStop(1, '#ffffff00');
      c.fillStyle = g;
      c.fillRect(0, 0, 96, 96);
    }),
    floors: Array.from({ length: 11 }, (_, room) => floor(room)),
    safe: tag('← Stube', '#176266'),
    fast: tag('Balkon ×2 →', '#a23e17'),
    window: windowView(),
    paw: label('paw'),
    trail: label('trail'),
    parcels: tag('MARTIN', '#224058'),
    laundry: tag('DIANA', '#ba3040'),
    turn: label('turn'),
    shade: shade(),
  });
})();
