'use strict';
(() => {
  // MP_WALL_FINISH. All measurements refer to one 4.6 m by 5 m repeat.
  // The bottom of the image meets the floor. Work on the existing diffuse
  // canvas once, when the original quarter of the wall atlas has loaded.
  Pain.wallFinish = (canvas, m) => {
    const c = canvas.getContext('2d'),
      source = canvas.cloneNode(false),
      theme = m.theme;
    source.getContext('2d').drawImage(canvas, 0, 0);
    const rand = Pain.surfaces.rng(48017 + m.index * 163);
    const rect = (x, y, w, h, fill) => {
      c.fillStyle = fill;
      c.fillRect(x, y, w, h);
    };
    function fade(x, y, w, h, stops, horizontal = false) {
      const gradient = c.createLinearGradient(x, y, x + (horizontal ? w : 0), y + (horizontal ? 0 : h));
      for (const [position, color] of stops) gradient.addColorStop(position, color);
      rect(x, y, w, h, gradient);
    }
    function layer(mode, alpha, draw) {
      c.save();
      c.globalCompositeOperation = mode;
      c.globalAlpha = alpha;
      draw();
      c.restore();
    }
    function ring(x, y, r, color) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, 2 * Math.PI);
      c.fill();
    }
    function fastener(x, y, recessed) {
      ring(x, y + 0.9, 3.4, recessed ? '#ffedca50' : '#111118bb');
      ring(x, y, 3.1, '#161d24');
      ring(x, y + (recessed ? 0.6 : -0.6), 2.35, recessed ? '#343237' : '#887e73');
      ring(x - 0.6, y + (recessed ? 1 : -1.4), 1.2, recessed ? '#171519' : '#ddd1bb');
    }
    // Paired highlights on a projecting rail and the shadow cast below it.
    function trim(y, metal, light) {
      rect(0, y - 1, 512, 7, '#100f17b3');
      rect(0, y, 512, 4, metal);
      rect(0, y, 512, 1.2, light);
      fade(0, y + 4, 512, 7, [
        [0, '#100e166b'],
        [1, '#100e1600'],
      ]);
    }

    function ceramic(station) {
      // Cut the *faces* from undamaged field tiles in wand.webp. The old
      // grout and the two painted courses must not show through a new joint.
      const cols = station ? 8 : 10,
        w = 512 / cols,
        rowHeight = 512 / 20;
      rect(0, 0, 512, 512, station ? '#536263' : '#66594e');
      for (let j = 0; j < 20; j++) {
        const y = Math.round(j * rowHeight),
          h = Math.round((j + 1) * rowHeight) - y,
          offset = !station && j % 2 ? w / 2 : 0;
        // Station blue is centred at 2.25 m, level with the Zürich HB signs.
        const band = station ? j === 10 || j === 11 : j === 15;
        const glaze = c.createLinearGradient(0, y, 0, y + h);
        glaze.addColorStop(0, '#ffffff88');
        glaze.addColorStop(0.11, '#fcf9e528');
        glaze.addColorStop(0.34, '#fffffa07');
        glaze.addColorStop(0.8, '#0a111407');
        glaze.addColorStop(1, '#1b150f70');
        for (let i = 0; i < cols; i++) {
          const row = Math.floor(rand() * 8),
            sx = 7 + 63.6 * Math.floor(rand() * 7) + (row % 2) * 32,
            sy = 132 + row * 30.2;
          const age = (band ? 0.095 : 0.41) + rand() * (band ? 0.06 : 0.39);
          // Draw a cut stretcher at both ends with identical wear and grain.
          for (let x = i * w - offset; x < 512; x += 512) {
            const base = station ? (band ? '#123778' : '#c4d7d9') : band ? '#831e24' : '#f1dec1';
            const left = Math.round(x) + 1,
              width = Math.round(x + w) - left;
            rect(left, y + 1, width, h - 1, base);
            c.globalAlpha = age;
            c.drawImage(source, sx, sy, 51, 21, left, y + 1, width, h - 1);
            c.globalAlpha = 1;
            if (j === 19) rect(x + 0.7, y, w - 1.4, h, '#293238ba');
            if (!station && j === 14) rect(x + 1, y + h - 6, w - 2, 4, '#97342e');
            rect(x + 1, y + 0.8, w - 2, h - 1.6, glaze);
            rect(x + 1.1, y + 1, 1, h - 3, '#fffbe949');
            rect(x + w - 2.2, y + 1, 1.3, h - 2.4, '#29232e44');
            rect(x + 2.4, y + 1.5, w - 5, 1.2, '#fffef551');
          }
        }
      }
    }

    function paper() {
      const hotel = theme === 'hotel',
        dream = theme === 'dream',
        hq = theme === 'hq';
      const rail = hq ? 376 : hotel ? 358 : 394;
      // Cut the hotel and headquarters paper on two complete pattern repeats.
      // Only the flat and the dream retain the torn edges of the old paper.
      const damask = () => {
        if (hotel || hq) {
          for (let x = -64; x < 512; x += 256) c.drawImage(source, 79, 0, 352, 348, x, 0, 256, rail);
        } else c.drawImage(source, 0, 0, 512, 348, 0, 0, 512, rail);
      };
      damask();
      layer('lighter', dream ? 0.46 : 0.37, damask);
      const dye = dream ? '#6378a6' : hotel ? '#964747' : hq ? '#426375' : '#6f796e';
      layer('color', 0.65, () => rect(0, 0, 512, rail, dye));
      // The headquarters has a taut woven finish, the flat a faded print.
      if (hq) {
        rect(0, 0, 512, rail, '#48637179');
        for (let i = 1; i < 512; i += 3) rect(i, 0, 0.8, rail, '#dae2d920');
        for (let j = 1; j < rail; j += 3) rect(0, j, 512, 0.72, '#121d2a31');
      }
      for (let x = 0; x <= 512; x += 128) {
        rect(x, 0, 1.4, rail, '#1e141840');
        rect(x + 1.4, 0, 0.9, rail, '#ffefc627');
        if (hotel) {
          for (const dx of [5, 122]) rect(x + dx, 0, 1.2, rail, '#e7b77283');
          for (let y = 28; y < rail; y += 56) {
            c.save();
            c.translate(x, y);
            c.rotate(Math.PI / 4);
            rect(-3, -3, 6, 6, '#ecbe77af');
            c.restore();
          }
        }
      }
      // Reuse the walnut panels, including their original brass cap.
      const wood = () => c.drawImage(source, 0, 349, 512, 161, 0, rail, 512, 512 - rail);
      wood();
      layer('lighter', 0.32, wood);
      if (hq) layer('color', 0.66, () => rect(0, rail, 512, 512 - rail, '#39343d'));
      trim(rail + 2, hq ? '#879498' : '#a57a4d', hq ? '#d1d9d5' : '#ffe5a3');
      trim(28, hotel ? '#a17c4b' : '#4d4641', '#ddc99c');
      if (dream) {
        fade(0, 0, 512, 512, [
          [0, '#2b436700'],
          [0.56, '#809dca46'],
          [1, '#bceaffc2'],
        ]);
        for (let i = 0; i < 46; i++) {
          const x = Math.round(14 + rand() * 480),
            y = Math.round(340 + rand() * 157);
          c.fillStyle = i % 2 ? '#d3f4ff33' : '#5780a63b';
          c.beginPath();
          c.moveTo(x - 13, 512);
          c.lineTo(x + 16, 512);
          c.lineTo(x + Math.round(rand() * 13), y);
          c.closePath();
          c.fill();
        }
      }
    }

    function concrete() {
      const lower = theme === 'garage';
      layer('lighter', 0.24, () => c.drawImage(source, 0, 0));
      // Keep the original tie pattern and vary the pour either side of a joint.
      for (const x of [0, 256]) {
        rect(x, 0, 2, 512, '#181a1f8c');
        rect(x + 2, 0, 1.1, 512, '#e5dfc765');
        for (const y of [0, 109, 291]) {
          rect(x, y, 256, 1.8, '#201e2050');
          rect(x, y + 1.8, 256, 1, '#eddfc862');
          rect(x, y + 2, 254, y === 0 ? 106 : 180, rand() > 0.5 ? '#86898713' : '#20243312');
        }
      }
      for (const x of [44, 239, 290, 485])
        for (const y of [47, 194, 346]) {
          for (let i = 0; i < 5; i++)
            fade(x - 3 + i * 1.2, y, 1 + rand() * 2, 14 + rand() * 73, [
              [0, i === 2 ? '#68351578' : '#3e2f2332'],
              [1, '#6c331300'],
            ]);
          fastener(x, y, true);
        }
      if (lower) {
        rect(0, 384, 512, 4, '#e8b653ad');
        rect(0, 378, 512, 2, '#402f20ba');
      } else {
        layer('color', 0.82, () => rect(0, 384, 512, 128, '#4c9a9b'));
        rect(0, 355, 512, 25, '#366b769e');
        rect(0, 382, 512, 6, '#e3dfc8bc');
      }
      // Abrasion, mostly where the painted skirt meets raw concrete.
      for (let i = 0; i < 720; i++) {
        const x = rand() * 512,
          y = 384 + (rand() - 0.5) * (i % 3 ? 13 : 134);
        rect(x, y, 0.5 + rand() * 3.8, 0.6 + rand() * 2.2, i % 2 ? '#453c36a3' : '#b8b09e99');
      }
    }

    function office() {
      // Mineral panels on anodised mullions. Just enough of the cast stone
      // shows through the paint to keep the fields from reading as flat fill.
      rect(0, 0, 512, 512, '#a4adae');
      layer('source-over', 0.21, () => c.drawImage(source, 0, 0, 512, 378, 0, 0, 512, 512));
      for (let x = 0; x < 512; x += 128) {
        fade(
          x,
          0,
          128,
          512,
          [
            [0, '#08182037'],
            [0.05, '#e5ece722'],
            [1, '#27334717'],
          ],
          true,
        );
        rect(x, 0, 2.5, 512, '#263644');
        rect(x + 2.5, 0, 2.5, 512, '#d5e0da');
        rect(x + 5, 0, 3, 512, '#75838c');
        for (let y = 60; y < 81; y += 4)
          for (let dx = 15; dx < 118; dx += 10) rect(x + dx, y, 6.7, 1.9, '#20323ebe');
      }
      rect(0, 389, 512, 123, '#1c3248a1');
      for (const y of [45, 91, 388]) trim(y, '#607485', '#d5e6e0');
      rect(0, 398, 512, 3, '#bd9366');
    }

    function sheet() {
      const club = theme === 'club',
        roof = theme === 'roof';
      // Join each bay on the middle of the riveted uprights instead of
      // repeating a pair of identical uprights side by side.
      const steel = () => c.drawImage(source, 37, 0, 436, 512, 0, 0, 512, 512);
      steel();
      layer('lighter', 0.37, steel);
      if (roof) rect(0, 0, 512, 512, '#667985a8');
      if (club) layer('color', 0.68, () => rect(0, 0, 512, 512, '#702947'));
      const bay = roof ? 128 : 256;
      for (let x = 0; x < 512; x += bay) {
        fade(
          x,
          0,
          bay,
          512,
          [
            [0, '#0e18225d'],
            [0.12, '#bbc1b712'],
            [1, '#0c111828'],
          ],
          true,
        );
        rect(x, 0, 3.2, 512, '#171c23');
        rect(x + 3.2, 0, 2, 512, club ? '#b47656' : '#adaba0');
        rect(x + 5.2, 0, 9.8, 512, club ? '#432736' : '#494c4e');
        rect(x + 15, 0, 3.7, 512, '#171c2388');
        for (let y = 21; y < 512; y += 64) fastener(x + 9, y, false);
      }
      if (club) {
        for (const y of [104, 111, 351, 358]) trim(y, '#ab7357', '#f3c991');
        c.lineWidth = 1.7;
        c.strokeStyle = '#edb36e85';
        for (let x = 0; x < 512; x += 64) {
          c.beginPath();
          c.moveTo(x, 346);
          c.lineTo(x + 32, 294);
          c.lineTo(x + 64, 346);
          c.stroke();
        }
      } else {
        for (const y of roof ? [74, 257, 431] : [39, 382]) {
          trim(y, '#4e565b', '#bfc5bd');
          if (!roof) rect(0, y + 6, 512, 6, '#b47738a6');
        }
      }
    }

    c.save();
    if (theme === 'diner' || theme === 'metro') ceramic(theme === 'metro');
    else if (theme === 'garage' || theme === 'park') concrete();
    else if (theme === 'office') office();
    else if (theme === 'depot' || theme === 'roof' || theme === 'club') sheet();
    else paper();
    // Contact shade at the soffit and along the existing 21 cm skirting.
    fade(0, 0, 512, 30, [
      [0, '#0b101a82'],
      [1, '#0b101a00'],
    ]);
    fade(0, 456, 512, 56, [
      [0, '#100f1300'],
      [1, '#100f138c'],
    ]);
    c.restore();
  };
})();
