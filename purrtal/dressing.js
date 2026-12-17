// Wall recesses for the institute. All props are flush with solid perimeter walls.
// One opaque, batched atlas per room. Labels and portal surfaces keep their own margins.
((root) => {
  'use strict';
  const T = root.THREE,
    { box, group, mesh, plane, lite, label, mat, paint, stamp } = root.PurrArt;
  const { abs, min, max, PI } = Math;
  function artwork(c, id, act) {
    const kitchen = act === 2;
    const rect = (x, y, w, h, color, r = 0) => {
      c.fillStyle = color;
      if (!r) {
        c.fillRect(x, y, w, h);
        return;
      }
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    };
    const ellipse = (x, y, w, h, color, a = 0) => {
      c.beginPath();
      c.ellipse(x, y, w, h, a, 0, PI * 2);
      c.fillStyle = color;
      c.fill();
    };
    function grad(x, y, w, h, ...colors) {
      const g = c.createLinearGradient(x, y, x + w, y + h);
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
      return g;
    }
    const vertical = (y, h, ...a) => grad(0, y, 0, h, ...a);
    const horizontal = (x, w, ...a) => grad(x, 0, w, 0, ...a);
    const shade = (x, y, w, h, color = '#100b1352') => ellipse(x, y, w, h, color);
    const brass = (x, w) => horizontal(x, w, '#805325', '#d99745', '#ffe0a4', '#ae7734');
    const steel = (x, w) => horizontal(x, w, '#375870', '#b8ced2', '#8199a1', '#526e7d', '#263d55');
    function words(text, x, y, size, color, w = 350) {
      c.fillStyle = color;
      c.font = 'bold ' + size + 'px Arial';
      c.textAlign = 'center';
      c.fillText(text, x, y, w);
    }
    const metallic = (x, y, w, h) => {
      rect(x, y, w, h, vertical(y, h, '#385161', '#d0e4ec', '#657e91', '#23384a'), h / 3);
    };
    function shelves(y, w) {
      rect(0, y - 3, w, 29, vertical(y, 30, '#ffc87b', '#bb7d45', '#7c4729', '#4f3021'));
      rect(0, y + 26, w, 12, '#1b0e1866');
    }
    // Upper observation bay, two full-height service cabinets below. Keep the
    // same atlas boundaries as the older sectors to batch each room in one pass.
    if (act >= 3) {
      const post = act === 3,
        archive = act === 4,
        night = act === 5;
      const ink = post ? '#79ffe4' : archive ? '#ff92d9' : '#bfc1ff';
      const zone = post ? 'LUFTPOST' : archive ? 'LICHTARCHIV' : 'NACHTSCHICHT';
      const badge = String(id).padStart(2, '0');
      const line = (x, y, u, v, w, color) => {
        c.strokeStyle = color;
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(u, v);
        c.stroke();
      };
      const parcel = (x, y, w, h) => {
        rect(x, y + 6, w, h, '#081b20', 5);
        rect(x, y, w, h, vertical(y, h, '#e9b66f', '#b17246'), 4);
        rect(x, y, w, h * 0.14, '#f4d998');
        rect(x + w * 0.43, y, w * 0.14, h, '#76523085');
        rect(x + 12, y + h * 0.33, w * 0.29, h * 0.5, '#fffbec');
        for (let l = 0; l < 5; l++) rect(x + 17 + l * 6, y + h * 0.58, 2 + (l % 2), h * 0.18, '#1f3540');
        stamp(c, x + w * 0.79, y + h * 0.58, min(w * 0.115, h * 0.24), '#704728');
      };
      const spool = (x, y, r) => {
        ellipse(x, y, r, r, '#0e1427');
        ellipse(x, y, r * 0.9, r * 0.9, vertical(y - r, 2 * r, '#a6c1d9', '#475672', '#b5b3cf'));
        for (let i = 0; i < 6; i++) {
          const a = (i * PI) / 3 + id * 0.5;
          ellipse(x + 0.55 * r * Math.cos(a), y + 0.55 * r * Math.sin(a), r * 0.23, r * 0.23, '#1c1b39');
        }
        ellipse(x, y, r * 0.19, r * 0.19, '#201937');
        ellipse(x, y, r * 0.098, r * 0.098, ink);
      };
      rect(0, 0, 1024, 1024, '#182c3a');
      rect(8, 8, 1008, 368, vertical(8, 368, '#0d1e2e', '#263f52', '#102132'), 12);
      for (const a of [0, 512]) {
        rect(a + 7, 390, 498, 625, vertical(390, 625, '#172335', '#10202a'), 9);
        rect(a + 18, 413, 476, 76, '#26394a', 4);
        rect(a + 27, 424, 10, 52, ink);
        words(
          a ? (post ? 'SORTIERUNG' : archive ? 'SPUREN' : 'FUNKRAUM') : zone + '  /  ' + badge,
          a + 251,
          467,
          36,
          ink,
          402,
        );
      }
      if (post) {
        for (let i = 0; i < 3; i++) {
          const x = 16 + i * 334;
          rect(x, 20, 321, 340, '#193642', 10);
          words(['EINGANG', 'TRANSIT', 'VERSAND'][i], x + 161, 83, 34, ink);
          for (let j = 0; j <= 2; j++) {
            const u = x + 102 + j * 61;
            line(u - 28, 282, u + 5, 243, 16, '#6397a3');
            line(u + 5, 243, u - 28, 204, 16, '#6397a3');
          }
          metallic(x + 12, 318, 298, 24);
          if (i === id % 3) parcel(x + 66, 124, 193, 177);
        }
        for (let row = 0; row < 3; row++) {
          const y = 510 + row * 163;
          for (const [x, w] of [
            [21, 220],
            [254, 229],
          ]) {
            rect(x, y, w, 153, vertical(y, 153, '#325867', '#183439'), 5);
            rect(x + 25, y + 27, 56, 26, '#d4ece8', 4);
            line(x + 77, y + 98, x + 145, y + 98, 13, '#0d2428');
            if ((row + (x === 21 ? 1 : 0)) % 3 === id % 3) parcel(x + 12, y + 22, w - 24, 120);
          }
          parcel(542, y + 13, 203, 127);
          parcel(754, y + 53, 238, 88);
          metallic(530, y + 141, 475, 19);
        }
      } else if (archive) {
        for (let i = 0; i < 7; i++) {
          const x = 34 + i * 140;
          rect(x, 70, 119, 229, '#080f21', 7);
          rect(x + 7, 80, 105, 206, vertical(80, 206, '#30284c', '#5e477c', '#221937'));
          stamp(c, x + 61, 180 - 24 * Math.sin(i * 1.26), 50, ink);
          for (let j = 0; j < 3; j++) rect(x + j * 42, 30, 26, 19, '#bad2e4', 4);
          for (let j = 0; j < 3; j++) rect(x + j * 42, 323, 26, 19, '#bad2e4', 4);
        }
        for (let j = 0; j < 2; j++) {
          const y = 619 + 235 * j;
          spool(142, y, 104);
          spool(363, y, 104);
          line(144, y + 92, 361, y + 92, 5, ink);
        }
        for (let j = 0; j < 12; j++) {
          const x = 546 + j * 37;
          rect(x, 527, 33, 416, horizontal(x, 33, '#553657', '#965c87', '#2b2343'), 4);
          rect(x + 8, 560, 17, 70, '#dedddb');
          rect(x + 8, 859, 17, 22, j === id % 12 ? ink : '#241c41');
        }
        metallic(531, 954, 478, 17);
      } else if (night) {
        rect(8, 8, 1008, 365, vertical(8, 365, '#0a112c', '#273869', '#846695'));
        for (let i = 0; i < 110; i++)
          ellipse(16 + ((i * 127) % 989), 18 + ((i * i * 47) % 205), 1.9, 1.9, '#e6e4ff');
        ellipse(711, 129, 76, 76, '#fff3d6');
        ellipse(685, 108, 74, 74, '#1d2b51');
        for (let i = 0; i < 26; i++) {
          const x = 8 + i * 39,
            y = 185 + Math.round(62 * (1 + Math.sin(id + i * 7.8)));
          rect(x, y, 39, 374 - y, '#121e36');
          for (let j = 0; j < 3; j++)
            for (let k = 0; k < 4; k++)
              if ((i + j * k + id) % 4 < 2) rect(x + 6 + j * 10, y + 12 + 13 * k, 4, 5, '#ffce82');
        }
        for (let i = 0; i < 3; i++) {
          rect(24, 524 + 151 * i, 456, 130, '#030e20', 12);
          line(42, 590 + 151 * i, 462, 590 + 151 * i, 2, '#354780');
          for (let j = 0; j < 100; j++) {
            const a = j * 0.24 + i + 0.02 * id;
            const h = 5 + Math.abs(42 * Math.sin(a) * Math.cos(a * 0.3));
            rect(52 + j * 4, 590 + 151 * i - h, 2, h * 2, i === 0 ? ink : '#57d7ff');
          }
        }
        for (let i = 0; i < 16; i++) {
          const x = 593 + (i % 4) * 120,
            y = 570 + Math.floor(i / 4) * 119;
          ellipse(x, y, 44, 44, '#090f25');
          ellipse(x, y - 3, 33, 33, vertical(y - 30, 60, '#9caec5', '#394870'));
          line(x, y, x + 25 * Math.cos(i + id), y + 25 * Math.sin(i + id), 7, ink);
        }
      }
      return;
    }
    const herb = (x, y, s) => {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      shade(0, 2, 54, 9);
      for (let i = -2; i <= 2; i++) {
        c.save();
        c.rotate(i * 0.25);
        const length = 115 + 17 * Math.sin(id + i * 1.7);
        rect(-2, -length, 4, length - 18, '#467142');
        for (let j = 0; j < 3; j++) {
          const d = (i + j) % 2 === 0 ? -1 : 1;
          ellipse(
            d * 12,
            -length + j * 24 - 7,
            13,
            23,
            ['#235f46', '#44793f', '#86aa5a'][(i + 3 + j) % 3],
            d * 0.97,
          );
        }
        c.restore();
      }
      rect(-40, -65, 80, 65, horizontal(-40, 80, '#863f29', '#db7640', '#fda753', '#8b4330'), 8);
      rect(-47, -73, 94, 16, horizontal(-47, 94, '#a84a2d', '#ffc371', '#b54c2b'), 4);
      c.restore();
    };
    function bowl(x, y, w, color) {
      const h = w * 0.31;
      shade(x, y, w * 0.53, 6);
      c.beginPath();
      c.moveTo(x - w / 2, y - h);
      c.quadraticCurveTo(x - w * 0.44, y + 5, x, y);
      c.quadraticCurveTo(x + w * 0.44, y + 5, x + w / 2, y - h);
      c.closePath();
      c.fillStyle = horizontal(x - w / 2, w, '#65483b', color, color, '#7c6350');
      c.fill();
      ellipse(x, y - h, w / 2, 5, '#fff2c6');
      ellipse(x, y - h, w * 0.455, 3.1, '#695143');
    }
    function jar(x, y, w, h, col) {
      shade(x, y + 2, w * 0.65, 6);
      rect(x, y - h, w, h, horizontal(x, w, '#564035', col, col, '#7c4933'), 6);
      rect(x - 2, y - h - 5, w + 4, 13, brass(x, w), 4);
      rect(x + w * 0.13, y - h * 0.69, w * 0.74, h * 0.47, '#fff1c3', 4);
      stamp(c, x + w / 2, y - h * 0.45, w * 0.23, '#743b2b');
    }
    function cupboard(x, y, w, h, right) {
      rect(x, y, w, h, '#2b3029');
      const pine = id % 2 ? ['#859988', '#526956', '#3d554a'] : ['#78958d', '#436a60', '#325457'];
      rect(x + 3, y + 3, w - 6, h - 7, vertical(y, h, ...pine), 5);
      rect(x + 15, y + 16, w - 30, h - 31, '#2c4b40', 4);
      rect(x + 18, y + 21, w - 36, h - 38, vertical(y, h, pine[2], pine[1], pine[0]), 3);
      const k = right ? x + 29 : x + w - 39;
      rect(k + 3, y + h * 0.48 + 4, 11, 53, '#1a2624aa', 4);
      rect(k, y + h * 0.48, 11, 53, brass(k, 11), 5);
    }
    function shelfWall(w, h) {
      rect(0, 0, w, h, vertical(0, h, '#553521', '#ba8150', '#ffd998', '#9f6239'));
      for (let a = 4; a < w; a += 33) rect(a, 0, 2, h, '#6e43262e');
      rect(0, 0, w, h, vertical(0, h, '#180e18ac', '#170f1300', '#fff4c300', '#2718219c'));
    }
    // Top strip of the atlas. A warm kitchen alcove or a twin extraction plant.
    if (kitchen) {
      shelfWall(1024, 384);
      for (const x of [0, 837]) cupboard(x, 0, 187, 367, x > 0);
      rect(196, 13, 631, 11, '#fff2c7', 5);
      for (let i = 0; i < 3; i++) bowl(296, 328 - 24 * i, 161, ['#e59652', '#f8deaf', '#498c84'][i]);
      herb(694, 330, 1.47);
      for (let i = 0; i < 3; i++)
        jar(408 + i * 62, 331, 51, 103 - i * 12, ['#bd613d', '#7c8854', '#eee2a0'][i]);
      shelves(337, 1024);
    } else {
      rect(0, 0, 1024, 384, vertical(0, 384, '#06121e', '#33485b', '#101b29'));
      for (let i = 0; i < 32; i++) rect(i * 32, 0, 5, 384, '#04152355');
      const copper = id % 2 ? '#f5a442' : '#f48b4d';
      for (const y of [67, 140, 240, 325]) {
        rect(0, y - 8, 1024, 47, '#09172488');
        metallic(-25, y, 1074, 30);
        for (let x = 0; x < 1024; x += 112) rect(x, y, 41, 28, vertical(y, 28, '#c4692e', copper, '#9b5428'));
      }
      for (const x of [256, 765]) {
        rect(x - 192, 10, 384, 363, vertical(0, 370, '#708898', '#263e4c', '#485b66'), 12);
        rect(x - 183, 18, 366, 346, '#142a3b', 8);
        const y = 190;
        ellipse(x, y, 160, 160, vertical(30, 320, '#48616d', '#a5b7bb', '#33485a'));
        ellipse(x, y, 145, 145, '#0c1c28');
        c.save();
        c.translate(x, y);
        c.rotate(id * 0.43);
        for (let j = 0; j < 8; j++) {
          c.rotate(PI / 4);
          c.beginPath();
          c.moveTo(-18, 22);
          c.bezierCurveTo(-31, 87, -34, 121, -9, 135);
          c.lineTo(48, 121);
          c.quadraticCurveTo(34, 49, 18, 16);
          c.closePath();
          c.fillStyle = horizontal(-30, 70, '#345266', '#8196a0', '#425e73');
          c.fill();
        }
        c.restore();
        ellipse(x, y, 37, 37, '#91a7b2');
        ellipse(x, y, 30, 30, '#1a2b34');
        for (let j = -6; j <= 6; j++) {
          const w = Math.sqrt(145 * 145 - (j * 22) ** 2);
          rect(x - w, y + j * 22, w * 2, 4, '#182b34bc');
        }
        for (const m of [-1, 1]) for (const n of [-1, 1]) ellipse(x + m * 163, y + n * 147, 7, 7, '#81939b');
      }
      rect(463, 136, 96, 84, '#152731', 6);
      for (let j = 0; j < 4; j++) rect(478, 149 + j * 15, 28 + 7 * ((id + j) % 4), 7, '#99efd4');
    }
    c.save();
    c.translate(0, 384);
    // The fridge is still running and somebody has changed the feeding rota again.
    if (kitchen) {
      rect(0, 0, 512, 640, '#2a2420');
      const enamel = horizontal(0, 512, '#895e46', '#e2a372', '#f5d2a1', '#edbb89', '#815240');
      for (const [y, h] of [
        [7, 208],
        [223, 410],
      ]) {
        rect(7, y, 498, h, enamel, 20);
        rect(23, y + 5, 464, 5, '#fce1b394', 4);
        rect(54, y + (y < 200 ? 143 : 46), 125, 23, '#562f2766', 11);
        metallic(47, y + (y < 200 ? 132 : 35), 124, 22);
      }
      words('FRISCH', 387, 74, 26, '#714431');
      c.save();
      c.translate(329, 367);
      c.rotate(0.094);
      rect(-62, -65, 157, 177, '#45251649');
      rect(-70, -72, 157, 178, '#fff3ce');
      for (let i = 0; i < 5; i++) rect(-58, -41 + i * 27, 132, 2, '#dbd1ae');
      words('TED', 7, -20, 27, '#375657');
      words('05.35', 7, 30, 38, '#975538');
      rect(-50, 54, 111, 7, '#375657');
      ellipse(5, -69, 16, 16, '#a64d41');
      ellipse(2, -74, 7, 6, '#ed956f');
      c.restore();
      stamp(c, 144, 475, 57, '#2e675b');
      for (let i = 0; i < 4; i++) rect(51, 556 + i * 12, 115, 5, '#633f32');
      c.translate(512, 0);
      shelfWall(512, 640);
      for (let i = 0; i < 2; i++) cupboard(i * 256, 0, 256, 203, !!i);
      rect(13, 210, 486, 7, '#fff5c7');
      herb(101, 397, 1.02);
      for (let i = 0; i < 3; i++) bowl(328, 395 - 21 * i, 178, ['#569882', '#f5d691', '#cb7b41'][i]);
      shelves(400, 512);
      for (let i = 0; i < 4; i++)
        jar(
          50 + i * 73,
          600,
          63,
          118 + 13 * Math.sin(i + id),
          ['#d07938', '#f8dea9', '#85965c', '#c4824b'][i],
        );
      bowl(419, 598, 103, '#ffdbab');
      shelves(604, 512);
    } else {
      // Washer. A loose sock sits just behind the blue safety glass.
      rect(0, 0, 512, 640, vertical(0, 640, '#aec2c5', '#698398', '#466277'));
      rect(8, 17, 496, 91, '#162b3a', 7);
      rect(30, 34, 130, 50, '#324b5b', 4);
      rect(43, 48, 105, 14, '#101b29', 7);
      for (let i = 0; i < 9; i++) rect(293 + i * 16, 41, 10, 17, i < (id % 6) + 2 ? '#6acbcf' : '#314e60');
      words('40 °', 437, 88, 26, '#c8e9ec');
      for (const [r, col] of [
        [49, '#172d3b'],
        [41, '#51687c'],
        [36, steel(184, 72)],
      ])
        ellipse(220, 61, r, r, col);
      rect(217, 27, 7, 20, '#fba53e');
      for (const [r, col] of [
        [220, '#233f54'],
        [210, steel(48, 416)],
        [187, '#122536'],
        [169, '#081827'],
        [157, vertical(200, 320, '#0a1728', '#375970', '#81abb3')],
      ])
        ellipse(256, 357, r, r, col);
      c.save();
      c.beginPath();
      c.arc(256, 357, 155, 0, PI * 2);
      c.clip();
      for (let i = 0; i < 16; i++)
        ellipse(
          113 + i * 21,
          443 + 28 * Math.sin(i * id),
          71,
          45,
          ['#447c91', '#35556d', '#83a5b3', '#526e86'][i % 4],
          i * 0.4,
        );
      c.save();
      c.translate(228, 353);
      c.rotate(0.48);
      rect(0, -30, 60, 144, '#d88143', 19);
      rect(-30, 70, 90, 48, '#d88143', 23);
      rect(0, -20, 60, 14, '#f7d59d');
      rect(0, 5, 60, 9, '#f7d59d');
      c.restore();
      ellipse(205, 266, 120, 51, '#d6fcff26', -0.47);
      ellipse(319, 323, 29, 91, '#d6fcff1c', -0.57);
      c.restore();
      for (let j = 0; j < 13; j++) rect(40 + j * 15, 599, 7, 20, '#142637');
      stamp(c, 446, 588, 21, '#cddbdd');
      c.translate(512, 0);
      rect(0, 0, 512, 640, vertical(0, 640, '#172d3d', '#536775', '#192c3b'));
      for (let j = 0; j < 3; j++) {
        const y = 202 + j * 203;
        for (let i = 0; i < 3; i++) {
          const x = 29 + (i % 2) * 14;
          const hue = [
            ['#b2c6ce', '#7a8f9d'],
            ['#5d8991', '#2b525f'],
            ['#f2c089', '#aa673f'],
          ][(id + i + j) % 3];
          const w = 294 + j * 33;
          rect(x, y - 52 - i * 53, w, 52, vertical(y - 52 - i * 53, 52, ...hue), 20);
          rect(x + 45, y - 48 - i * 53, 13, 46, '#e5eeee57', 3);
          rect(x + 71, y - 48 - i * 53, 5, 46, '#e5eeee4a', 3);
        }
        metallic(0, y, 512, 18);
        for (let i = 0; i < 3; i++) rect(440 + i * 13, y - 55, 7, 33, '#a2c3c5');
      }
    }
    c.restore();
  }

  // Occupancy includes the real perimeter signs. Searching after those have been placed
  // lets the same routine work with mirrored chambers and with the freeform variants.
  function dressing(parent, run, act) {
    const L = run.level,
      id = L.id;
    const obstacles = L.boxes.slice();
    run.decorBounds = [];
    if (L.shutter) obstacles.push(L.shutter);
    const mark = ([x, y, z], w, h, d) => obstacles.push([x, y, z, w, h, d]);
    for (const p of run.panels) {
      if (p.n.y) continue;
      const u = p.w + 0.46,
        v = p.h + 0.94;
      mark([p.pos.x, p.pos.y + 0.18, p.pos.z], p.n.z ? u : 0.45, v, p.n.x ? u : 0.45);
    }
    if (run.seal) mark(run.seal.pos.toArray(), 1.11, 1.11, 1.11);
    for (const m of run.machines || []) {
      mark(m.p.toArray(), 1.55, 1.55, 1.55);
      if (m.ear) mark(m.ear.toArray(), 1.15, 1.15, 1.15);
      if (m.to) mark(m.to.toArray(), m.w + 0.54, m.h + 0.54, m.d + 0.54);
    }
    for (const e of run.ears) mark(e, 1.34, 1.34, 1.34);
    for (const b of L.beams || []) {
      mark(b.from, 1.18, 1.18, 1.18);
      mark(b.target, 1.44, 1.44, 1.44);
    }
    for (const jet of L.jets || []) mark(jet, 2.1, 2.5, 2.1);
    for (const p of L.pads || []) mark(p, 1.78, 1.25, 1.78);
    for (const p of L.cans || []) mark(p, 1.1, 1.44, 1.1);
    if (L.paper) mark(L.paper, 1.47, 2.32, 1.47);
    if (L.dropper) {
      mark(L.dropper.at, 1.32, 7, 1.32);
      mark(L.dropper.switch, 1.64, 2.23, 1.64);
    }
    const [dx, dy, dz] = L.exit;
    mark([dx, dy + 1.36, dz], 3.05, 3.05, 3.05);
    parent.updateMatrixWorld(true);
    parent.traverse((obj) => {
      if (!obj.isMesh) return;
      const isSign = obj.geometry === root.PurrArt.quad && obj.scale.x < 2 && obj.scale.y > 1;
      const isSpeaker =
        obj.geometry === root.PurrArt.unit && obj.scale.y > 0.26 && obj.scale.y < 0.34 && obj.scale.x < 1;
      if (!isSign && !isSpeaker) return;
      const b = new T.Box3().setFromObject(obj);
      run.decorBounds.push(b);
      const center = b.getCenter(new T.Vector3()),
        size = b.getSize(new T.Vector3());
      mark(center.toArray(), size.x + 0.15, size.y + 0.15, size.z + 0.15);
    });
    const ink = act
      ? lite(act === 2 ? 0xe9e2d9 : 0xeeeeee, { map: paint(1024, 1024, (c) => artwork(c, id, act)) })
      : null;
    const wood = act === 2 ? lite(0xa67447) : mat.steel;
    let mascot,
      fridge = false;
    function catStencil() {
      return label(512, 320, (c) => {
        // The same cat, at six different points of the morning inspection.
        const color = '#253a43cc';
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(152, 36);
        c.lineTo(208, 75);
        c.quadraticCurveTo(256, 63, 304, 75);
        c.lineTo(360, 36);
        c.lineTo(360, 171);
        c.bezierCurveTo(357, 254, 156, 254, 152, 171);
        c.closePath();
        c.fill();
        c.globalCompositeOperation = 'destination-out';
        for (const x of [212, 300]) {
          c.beginPath();
          c.ellipse(x, 145, 21, id % 2 ? 7 : 13, 0, 0, 2 * PI);
          c.fill();
        }
        c.beginPath();
        c.moveTo(240, 171);
        c.lineTo(272, 171);
        c.lineTo(256, 186);
        c.closePath();
        c.fill();
        c.globalCompositeOperation = 'source-over';
        c.strokeStyle = color;
        c.lineWidth = 8;
        for (const x of [-1, 1])
          for (let i = 0; i < 2; i++) {
            c.beginPath();
            c.moveTo(256 + x * 119, 161 + i * 24);
            c.lineTo(256 + x * 177, 154 + i * 43);
            c.stroke();
          }
        c.textAlign = 'center';
        c.font = 'bold 30px Arial';
        c.fillText(
          [
            'PFOTEN WASCHEN',
            'TÜREN SCHLIESSEN',
            'VOR DEM ESSEN WIEGEN',
            'ABSTAND ZUR KANTE',
            'NUR HANDWÄSCHE',
            'EINE PORTION PRO KATZE',
          ][id - 1],
          256,
          289,
          475,
        );
      });
    }
    for (const [side, [x, z, angle, span]] of [
      [0, -8, 0, 12],
      [0, 8, PI, 12],
      [-6, 0, PI / 2, 16],
      [6, 0, -PI / 2, 16],
    ].entries()) {
      const g = group(parent, x, 0, z);
      g.rotation.y = angle;
      const right = Math.round(Math.cos(angle)),
        along = Math.round(Math.sin(angle));
      const blocks = obstacles.map(([ox, y, oz, w, h, d]) => {
        const facing = along * (ox - x) + right * (oz - z),
          offset = right * (ox - x) - along * (oz - z);
        const r = (along ? d : w) / 2,
          depth = (along ? w : d) / 2;
        return [offset - r - 0.14, offset + r + 0.14, y - h / 2 - 0.13, y + h / 2 + 0.13, facing - depth];
      });
      function vacancy(bottom, top, width, prefer) {
        let open = [[-span / 2 + 0.29, span / 2 - 0.29]];
        for (const [lo, hi, y0, y1, wall] of blocks) {
          if (wall > 0.24 || y0 >= top || y1 <= bottom) continue;
          open = open.flatMap(([a, b]) =>
            lo >= b || hi <= a
              ? [[a, b]]
              : [
                  [a, min(lo, b)],
                  [max(hi, a), b],
                ].filter(([u, v]) => v > u),
          );
        }
        const matches = open
          .filter(([l, r]) => r - l >= width)
          .map(([l, r]) => max(l + width / 2, min(r - width / 2, prefer)));
        return matches.sort((a, b) => abs(a - prefer) - abs(b - prefer))[0];
      }
      function fit(topCard, isLeft, prefer, y0, y1, w) {
        const cx = vacancy(y0, y1, w, prefer);
        if (cx === undefined) return false;
        const cy = (y0 + y1) / 2,
          h = y1 - y0;
        run.decorBounds.push(
          new T.Box3().setFromCenterAndSize(
            new T.Vector3(x + right * cx, cy, z - along * cx),
            new T.Vector3(along ? 0.22 : w, h + 0.18, along ? w : 0.22),
          ),
        );
        if (!act) {
          mascot ||= catStencil();
          plane(g, mascot, cx, cy, 0.012, w, h);
          return true;
        }
        const geo = new T.PlaneGeometry(w, h);
        const uv = geo.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
          const u = uv.getX(i),
            v = uv.getY(i);
          uv.setXY(
            i,
            topCard ? 0.002 + u * 0.996 : (isLeft ? 0 : 0.5) + 0.002 + u * 0.496,
            topCard ? 0.627 + v * 0.37 : 0.003 + v * 0.619,
          );
        }
        mesh(g, geo, ink, cx, cy, 0.021);
        const trim = act === 2 ? wood : mat.frame;
        box(g, mat.frame, cx, cy, 0.009, w + 0.067, h + 0.062, 0.016);
        for (const f of [-1, 1]) {
          box(g, trim, cx + (f * w) / 2, cy, 0.038, 0.044, h + 0.04, 0.055);
          box(g, trim, cx, cy + (f * h) / 2, 0.039, w + 0.04, 0.048, 0.056);
        }
        if (topCard) {
          box(g, mat.black, cx, y1 + 0.05, 0.045, w + 0.15, 0.1, 0.076);
          box(g, act === 1 ? mat.ice : mat.gold, cx, y0 - 0.037, 0.057, w * 0.72, 0.021, 0.041);
        } else if (act === 2 && isLeft) {
          fridge = true;
          for (const k of [0.753, 0.58])
            box(g, mat.steel, cx - w * 0.28, y0 + h * k, 0.054, w * 0.23, 0.048, 0.073);
        } else if (act < 3 && !isLeft) {
          // The thin front lips catch the true room light at grazing angles.
          for (const k of act === 2 ? [0.043, 0.36] : [0.038, 0.356, 0.675])
            box(g, trim, cx, y0 + h * k, 0.037, w, 0.023, 0.039);
        }
        blocks.push([cx - w / 2 - 0.24, cx + w / 2 + 0.24, y0 - 0.19, y1 + 0.15, 0]);
        return true;
      }
      if (!act) {
        if (side >= 2) fit(false, false, side === 2 ? 1.34 : -1.89, 0.83, 2.08, 2.0);
        continue;
      }
      if (side < 2) {
        // The overhead cabinet stays below the ceiling's service raceway.
        const chosen = fit(true, false, side === 0 ? 0.5 : -0.6, 3.21, 5.03, 4.9);
        if (!chosen) fit(true, false, 2.75, 3.59, 5.02, 3.8);
      }
      const left = act === 2 ? !fridge : (side + id) % 2 === 0;
      const preferred = side === 0 ? 4.2 : side === 1 ? -3.71 : along * (2.9 + ((id % 3) - 1) * 0.7);
      if (!fit(false, left, preferred, 0.33, 2.82, 1.99)) fit(false, left, preferred, 0.63, 2.64, 1.61);
      if (side >= 2 && act === 1) fit(false, !left, -along * 4.25, 0.37, 2.78, 1.93);
    }
  }
  root.PurrDress = dressing;
})(window);
