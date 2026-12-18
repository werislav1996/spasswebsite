'use strict';
(() => {
  // Props are children of their existing hosts. No new solids or save IDs.
  const ink = 0x111c27,
    iron = 0x425366,
    brass = 0xad7545,
    paper = 0xdac9a5,
    amber = 0xffbc73;
  const pi = Math.PI;
  function disc(c, x, y, r, colour) {
    c.fillStyle = colour;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * pi);
    c.fill();
  }
  function text(c, str, x, y, size, colour, font = 'Arial') {
    c.font = 'bold ' + size + 'px ' + font;
    c.fillStyle = colour;
    c.fillText(str, x, y);
  }
  function garage({ box, bar, group, plane }, m, animated, canvasMap, props) {
    const panel = group();
    panel.position.set(0.04, 2.13, -10.825);
    const layout = canvasMap(768, 384, (c) => {
      c.fillStyle = '#122431';
      c.fillRect(0, 0, 768, 384);
      c.fillStyle = '#e4a654';
      c.fillRect(0, 0, 179, 384);
      text(c, 'B2', 12, 120, 107, '#17202b');
      text(c, 'PARKDECK', 17, 162, 27, '#17202b');
      text(c, 'WEST', 17, 194, 27, '#17202b');
      c.fillStyle = '#1f2e36';
      c.fillRect(5, 219, 169, 67);
      text(c, m.items[1].plate, 12, 247, 27, '#fff2c6', 'monospace');
      text(c, 'C · 07', 15, 274, 22, '#efb14d', 'monospace');
      text(c, 'FREI', 58, 333, 28, '#17202b');
      disc(c, 33, 323, 12, '#206e54');
      for (let i = 0; i < 4; i++) {
        const y = [24, 119, 199, 294][i];
        for (let j = 0; j < 12; j++) {
          const x = 207 + 45 * j;
          c.strokeStyle = '#728392';
          c.lineWidth = 3;
          c.strokeRect(x, y, 34, 65);
          const match = i === 2 && j === 6;
          const free = !match && (j * 5 + 2 * i) % 7 < 2;
          c.fillStyle = match ? '#ffd35d' : free ? '#56d6a6' : '#a24c42';
          c.fillRect(x + 5, y + 5, 24, free || match ? 55 : 13);
        }
      }
      c.fillStyle = '#e1aa67';
      c.fillRect(203, 189, 529, 5);
      for (const x of [247, 694]) {
        text(c, '‹', x, 119, 50, '#e1aa67');
        text(c, '›', x, 295, 50, '#e1aa67');
      }
    });
    box(panel, 0, 0, 0.044, 3.85, 1.97, 0.088, ink);
    plane(panel, layout, 0, 0, 0.092, 3.7, 1.85);
    box(panel, 0, 1, 0.08, 3.93, 0.09, 0.17, iron);
    box(panel, 0, 0.949, 0.15, 3.66, 0.024, 0.03, 0xb2d8db, true);
    // Conduit, service intercom and armoured receiver on the concrete return.
    for (const x of [2.42, 2.58]) bar(panel, x, 0.37, 0.05, 0.042, 4.98, 0.042, iron);
    box(panel, 2.5, -0.36, 0.078, 0.83, 1.22, 0.15, 0xae452c);
    box(panel, 2.5, -0.36, 0.162, 0.69, 1.09, 0.027, 0xd68536);
    for (let j = 0; j < 6; j++) box(panel, 2.64, -0.02 - 0.05 * j, 0.18, 0.27, 0.018, 0.01, ink);
    box(panel, 2.33, -0.37, 0.199, 0.093, 0.56, 0.07, ink);
    for (const y of [-0.68, -0.06]) box(panel, 2.33, y, 0.207, 0.165, 0.15, 0.1, ink);
    const lamp = box(panel, 2.63, -0.57, 0.18, 0.14, 0.082, 0.014, amber, true);
    animated.push((s, g) => lamp.tint.setHex(g.phase ? 0x74c89e : amber));
    for (const b of m.blocks.filter((b) => b.kind === 'machine')) {
      const p = props[b.id];
      box(p, 0, b.h, 0, b.w + 0.1, 0.093, b.d + 0.15, iron);
      box(p, 0, b.h - 0.055, b.d / 2 + 0.05, b.w * 0.85, 0.029, 0.053, amber, true);
      for (let i = 0; i < 4; i++) box(p, 0, 0.22 + i * 0.06, b.d / 2, b.w * 0.63, 0.023, 0.021, ink);
    }
  }

  function metro({ box, bar, plane, root }, m, animated, canvasMap, props) {
    const departures = canvasMap(640, 256, (c) => {
      c.fillStyle = '#121f30';
      c.fillRect(0, 0, 640, 256);
      text(c, 'ABFAHRTEN', 16, 46, 34, '#e2e1d6');
      text(c, 'GLEIS', 521, 46, 30, '#a7c2db');
      for (const [i, line] of [
        '09:41  ZÜRICH HB    04',
        '09:55  WIEDIKON     03',
        '10:02  ALTSTETTEN   02',
      ].entries()) {
        for (const [j, ch] of [...line].entries()) {
          const x = 14 + j * 28,
            y = 62 + i * 63;
          c.fillStyle = '#273644';
          c.fillRect(x, y, 25, 52);
          text(c, ch, x + 2, y + 39, 36, i ? '#c6d3db' : '#ffc762', 'monospace');
          c.fillStyle = '#101722a0';
          c.fillRect(x, y + 25, 25, 2);
        }
      }
    });
    box(root, 4.08, 2.54, -9.756, 3.99, 1.67, 0.135, ink);
    plane(root, departures, 4.08, 2.54, -9.684, 3.83, 1.53);
    const route = canvasMap(1024, 128, (c) => {
      c.fillStyle = '#c5d2d1';
      c.fillRect(0, 0, 1024, 128);
      c.fillStyle = '#193953';
      c.fillRect(0, 0, 115, 128);
      text(c, '04', 16, 90, 71, '#ffda7e');
      c.fillStyle = '#275581';
      c.fillRect(146, 39, 862, 12);
      for (const [i, stop] of ['HAFEN', 'LANGSTRASSE', 'ZÜRICH HB', 'NORD'].entries()) {
        const x = 211 + i * 233;
        disc(c, x, 45, 21, '#153661');
        disc(c, x, 45, 12, i === 2 ? '#ef5030' : '#faf0de');
        c.textAlign = 'center';
        text(c, stop, x, 106, 29, '#162a42');
      }
    });
    // trainZ is local to the coach. Parenting also handles the arrival and visibility.
    for (const b of m.carriage.parts) {
      if (b.kind === 'wall' && b.d > 10) {
        const side = -Math.sign(b.x);
        plane(props[b.id], route, side * 0.092, 2.63, -24 - b.trainZ, 4.32, 0.54, (side * pi) / 2);
      }
      if (b.kind !== 'seat' || ![-14, -24].includes(b.trainZ)) continue;
      const p = props[b.id],
        y = b.h * 0.655;
      const luggageSide = b.trainZ === -14 ? 1 : -1;
      if (Math.sign(b.x) === luggageSide) {
        box(p, 0, y + 0.146, 0.21, 0.43, 0.29, 0.64, 0x835033);
        for (const z of [0.015, 0.405]) box(p, 0, y + 0.146, z, 0.451, 0.31, 0.047, 0x301e1d);
        box(p, 0, y + 0.307, 0.21, 0.074, 0.037, 0.21, brass);
      } else {
        box(p, 0, y + 0.013, -0.17, 0.45, 0.026, 0.64, paper);
        for (let j = 0; j < 8; j++)
          box(p, 0, y + 0.03, 0.08 - j * 0.069, 0.37, 0.005, j ? 0.018 : 0.05, j ? iron : 0xa23321);
        bar(p, 0.06, y + 0.079, 0.38, 0.11, 0.158, 0.11, 0xbe5333);
        bar(p, 0.06, y + 0.158, 0.38, 0.129, 0.018, 0.129, paper);
      }
    }
  }

  function club({ box, bar, group, root, plane }, m, animated, canvasMap, props) {
    const flyers = canvasMap(840, 404, (c) => {
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate(157 + i * 260, 202);
        c.rotate([-0.066, 0.024, -0.033][i]);
        const base = ['#d89756', '#9dc6ca', '#d95172'][i];
        c.fillStyle = base;
        c.fillRect(-134, -178, 268, 356);
        c.strokeStyle = '#191525';
        c.lineWidth = 5;
        c.strokeRect(-124, -168, 248, 336);
        c.textAlign = 'center';
        text(c, ['STEREO', 'DJ MINUS', 'B-SEITE'][i], 0, -109, 45, '#191525');
        disc(c, 0, 5, 93, '#191525');
        for (let r = 36; r <= 82; r += 12) {
          c.strokeStyle = base;
          c.lineWidth = 2;
          c.beginPath();
          c.arc(0, 5, r, -1.17 + i, 1.6 + i);
          c.stroke();
        }
        disc(c, 0, 5, 29, base);
        disc(c, 0, 5, 6, '#191525');
        text(c, ['33 ⅓', 'MONTAG', 'ROTLICHT'][i], 0, 145, 29, '#191525');
        c.fillStyle = '#f0e8c48f';
        for (const x of [-125, 77]) c.fillRect(x, -189, 48, 24);
        c.restore();
      }
    });
    plane(root, flyers, -2.03, 2.24, -28.8, 4.18, 2.01);
    plane(root, flyers, 8.56, 2.37, -8.67, 3.97, 1.91);
    box(root, -2.03, 3.41, -28.746, 4.29, 0.13, 0.16, ink);
    box(root, -2.03, 3.35, -28.668, 4.12, 0.055, 0.04, 0xf09cef, true);
    // Gold records face the turntable from the cloakroom partition.
    const records = group();
    records.position.set(-3.412, 2.01, -6.86);
    records.rotation.y = pi / 2;
    for (const x of [-1.84, 0, 1.84]) {
      box(records, x, 0, 0.033, 1.53, 1.96, 0.066, 0x301628);
      box(records, x, 0, 0.071, 1.39, 1.81, 0.021, ink);
      bar(records, x, 0.169, 0.094, 1.16, 0.039, 1.16, x ? 0xbf8644 : 0x9baec0).rotation.x = pi / 2;
      bar(records, x, 0.169, 0.122, 0.374, 0.024, 0.374, 0x822938).rotation.x = pi / 2;
      box(records, x, -0.671, 0.099, 0.73, 0.174, 0.036, brass);
      box(records, x, 1.014, 0.11, 1.02, 0.045, 0.069, 0xec699a, true);
    }
    const rack = m.blocks.find((b) => b.kind === 'coat'),
      rail = props[rack.id];
    box(rail, 0, 2.36, 0, 3.42, 0.35, 0.52, 0x491e36);
    box(rail, 0, 2.18, 0.25, 3.3, 0.031, 0.036, 0xff875b, true);
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.45;
      box(rail, x, 2.37, 0.269, 0.316, 0.19, 0.03, ink);
      box(rail, x, 2.37, 0.289, 0.12, 0.054, 0.01, brass);
      box(rail, x, 1.85, 0.2, 0.081, 0.147, 0.021, i % 2 ? paper : 0xe26d6e).rotation.z = 0.17;
    }
    // LP sleeves on the low booth beside the cloakroom.
    const booth = m.blocks.find((b) => b.kind === 'booth' && b.z === -6);
    const crate = group(props[booth.id]);
    crate.position.set(-0.4, booth.h * 0.655, 0.2);
    box(crate, 0, 0.146, 0, 0.6, 0.292, 0.61, 0x3a2738);
    for (let i = 0; i < 8; i++)
      box(
        crate,
        0,
        0.345,
        (i - 3.5) * 0.064,
        0.47,
        0.174 + (i % 3) * 0.021,
        0.042,
        [paper, 0x8a304a, 0x17567c][i % 3],
      ).rotation.x = -0.13;
    const record = props[m.items[0].id];
    for (const x of [-0.14, 0.14]) box(record, x, 0.69, 0.364, 0.19, 0.085, 0.017, 0x8ad4d1, true);
    box(record, 0, 0.38, 0.363, 0.88, 0.013, 0.019, brass);
    const counter = m.blocks.find((b) => b.kind === 'counter'),
      top = props[counter.id];
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.43,
        z = 0.12 * (i % 2 ? -1 : 1);
      bar(top, x, counter.h + 0.105, z, 0.12, 0.21, 0.12, i % 3 ? 0x779490 : brass);
      bar(top, x, counter.h + 0.215, z, 0.107, 0.018, 0.107, i % 2 ? 0xff7549 : 0xb0395a);
    }
    // A silhouette behind the serving window ducks at the bass cue. It lives
    // on the wall behind the bar, outside the walkable path and all hitboxes.
    const hatch = group();
    hatch.position.set(-10.94, 0, -22.56);
    hatch.rotation.y = pi / 2;
    box(hatch, 0, 2.11, 0.029, 1.82, 1.59, 0.073, ink);
    box(hatch, 0, 2.11, 0.071, 1.66, 1.421, 0.027, 0xbd657c, true);
    const staff = group(hatch);
    box(staff, 0, 0.234, 0.102, 0.623, 0.463, 0.044, ink);
    box(staff, 0, 0.499, 0.102, 0.137, 0.217, 0.044, ink);
    bar(staff, 0, 0.709, 0.102, 0.366, 0.044, 0.414, ink).rotation.x = pi / 2;
    box(staff, 0.17, 0.708, 0.105, 0.126, 0.079, 0.041, ink).rotation.z = -0.29;
    box(staff, 0.049, 0.866, 0.111, 0.394, 0.103, 0.041, ink).rotation.z = 0.223;
    box(hatch, 0, 0.684, 0.15, 1.82, 1.397, 0.061, 0x241c32);
    box(hatch, 0, 1.426, 0.15, 1.917, 0.114, 0.29, brass);
    animated.push((s, g) => {
      const beat = (s + 0.25) % 1.6;
      const duck = g.phase === 1 && !g.reduce ? Math.sin(Math.PI * Math.min(beat / 0.72, 1)) : 0;
      staff.position.y = 1.428 - 0.914 * duck;
      staff.rotation.z = -0.17 * duck;
    });
    // The bottle shelves fit between the two windows behind the counter.
    const shelves = group();
    shelves.position.set(-10.98, 1.67, -19.15);
    shelves.rotation.y = pi / 2;
    box(shelves, 0, 0.53, 0.017, 4.8, 1.61, 0.034, 0x232e44);
    for (let row = 0; row < 2; row++) {
      const y = row * 0.72 - 0.17;
      box(shelves, 0, y, 0.116, 4.81, 0.08, 0.232, 0x6a3039);
      box(shelves, 0, y - 0.036, 0.233, 4.76, 0.024, 0.016, row ? 0xff5181 : 0x54dbdd, true);
      for (let i = 0; i < 13; i++) {
        const x = (i - 6) * 0.355,
          h = 0.28 + ((i * 3 + row) % 4) * 0.042;
        const shade = [0x9c4858, 0x358e77, 0xb87831, 0x405582][(i + row) % 4];
        bar(shelves, x, y + 0.04 + h / 2, 0.135, 0.148, h, 0.148, shade);
        bar(shelves, x, y + 0.108 + h, 0.135, 0.061, 0.136, 0.061, shade);
        bar(shelves, x, y + 0.18, 0.135, 0.152, 0.106, 0.152, paper);
      }
    }
  }

  function park({ box, bar, group, plane, root }, m, animated, canvasMap, props) {
    // Four hand-drawn views share one texture. No extra cameras or render passes.
    const feeds = canvasMap(768, 448, (c) => {
      for (let i = 0; i < 4; i++) {
        c.save();
        c.translate((i % 2) * 384, i < 2 ? 0 : 224);
        c.fillStyle = '#0e1c24';
        c.fillRect(0, 0, 384, 224);
        c.beginPath();
        c.rect(12, 11, 360, 199);
        c.clip();
        c.fillStyle = '#395665';
        c.fillRect(12, 11, 360, 199);
        const vp = 110 + i * 57;
        c.fillStyle = '#172e39';
        c.fillRect(0, 0, 384, 105);
        for (let j = -3; j <= 3; j++) {
          c.strokeStyle = '#6f9496';
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(vp + j * 27, 105);
          c.lineTo(vp + j * 112, 211);
          c.stroke();
        }
        for (let j = 0; j < 3; j++) {
          c.fillStyle = '#9dc9c7';
          c.fillRect(38 + j * 121, 45, 57, 4);
          c.fillStyle = '#20323f';
          c.fillRect(56 + j * 123, 43, 24, 87);
          c.fillStyle = '#84a3a3';
          c.fillRect(56 + j * 123, 85, 24, 6);
        }
        if (i === 1) {
          c.translate(184, 135);
          c.rotate(-0.08);
          c.fillStyle = '#d3e1d5';
          c.fillRect(-67, -49, 108, 62);
          c.fillRect(41, -29, 43, 42);
          c.fillStyle = '#263e47';
          c.fillRect(45, -25, 32, 18);
          c.fillRect(-57, -29, 86, 11);
          for (const x of [-39, 57]) disc(c, x, 12, 14, '#111e28');
          c.rotate(0.08);
          c.translate(-184, -135);
        } else {
          c.fillStyle = '#172833';
          c.fillRect(33 + i * 34, 115, 102, 33);
          c.fillRect(51 + i * 34, 98, 60, 19);
          c.fillStyle = '#7ea4af';
          c.fillRect(56 + i * 34, 101, 48, 11);
        }
        text(c, ['P3 WEST', 'RAMPE', 'KASSE', 'DACH'][i], 25, 193, 23, '#bee0d9', 'monospace');
        disc(c, 338, 35, 7, '#eb6255');
        c.fillStyle = '#101a273b';
        for (let y = 0; y < 211; y += 4) c.fillRect(0, y, 384, 2);
        c.restore();
      }
    });
    for (const [x, z, w] of [
      [1.55, -12.82, 3.81],
      [8.48, -27.19, 3.56],
    ]) {
      const consoleRack = group();
      consoleRack.position.set(x, 2.28, z);
      const h = (w * 448) / 768;
      box(consoleRack, 0, 0, 0.082, w + 0.14, h + 0.14, 0.164, ink);
      plane(consoleRack, feeds, 0, 0, 0.168, w, h);
      box(consoleRack, 0, -h / 2 - 0.14, 0.127, w + 0.15, 0.15, 0.254, iron);
      for (let i = 0; i < 8; i++)
        box(
          consoleRack,
          -0.64 + i * 0.18,
          -h / 2 - 0.14,
          0.256,
          0.116,
          0.064,
          0.023,
          i === 1 ? amber : ink,
          i === 1,
        );
      const scan = box(consoleRack, 0, 0, 0.176, w - 0.1, 0.009, 0.009, 0x729d9d, true);
      animated.push((s, g) => {
        scan.visible = !g.reduce;
        scan.position.y = h * (0.47 - ((s * 0.19) % 0.94));
      });
    }
    const keys = group();
    keys.position.set(-1.8, 2.04, -12.816);
    box(keys, 0, 1.12, 0.101, 2.39, 0.129, 0.21, iron);
    box(keys, 0, 1.052, 0.181, 2.24, 0.033, 0.071, 0xe6cc9b, true);
    const wallCamera = group();
    wallCamera.position.set(4.25, 3.25, -12.46);
    wallCamera.rotation.set(0.22, -0.41, 0);
    box(root, 4.25, 3.26, -12.66, 0.119, 0.113, 0.36, iron);
    box(wallCamera, 0, 0, 0, 0.372, 0.28, 0.712, paper);
    box(wallCamera, 0, 0.157, 0.081, 0.42, 0.054, 0.91, iron);
    bar(wallCamera, 0, 0, 0.368, 0.203, 0.113, 0.203, ink).rotation.x = pi / 2;
    box(wallCamera, 0.136, 0.078, 0.361, 0.038, 0.039, 0.019, 0xf6423a, true);
    const barrier = m.blocks.find((b) => b.kind === 'barrier' && b.z === -9);
    for (let j = 0; j < 10; j++) {
      box(props[barrier.id], (j - 4.5) * 0.46, 0.438, 0.347, 0.221, 0.619, 0.01, 0xeea549).rotation.z = -0.45;
    }
    box(keys, 0, 0, 0.054, 2.29, 2.09, 0.108, iron);
    box(keys, 0, 0, 0.11, 2.17, 1.97, 0.015, 0x192833);
    for (let i = 0; i < 4; i++) {
      const y = 0.79 - i * 0.47;
      box(keys, 0, y, 0.131, 2.14, 0.084, 0.043, paper);
      for (let j = 0; j < 6; j++) {
        const x = (j - 2.5) * 0.344;
        box(keys, x, y - 0.077, 0.155, 0.037, 0.061, 0.075, iron);
        if ((i + 2 * j) % 5 === 1) continue;
        box(
          keys,
          x,
          y - 0.18,
          0.178,
          0.115,
          0.163,
          0.029,
          [0xa33a32, 0x568694, 0xd19532][(i + j) % 3],
        ).rotation.z = 0.23;
        box(keys, x + 0.06, y - 0.25, 0.186, 0.031, 0.206, 0.025, brass).rotation.z = 0.34;
      }
    }
  }

  function dream({ box, plane, group, root }, m, animated, canvasMap, props) {
    // Frost and negative paw prints are one shared transfer on the two fridges.
    const ice = canvasMap(384, 576, (c) => {
      const frost = c.createLinearGradient(0, 0, 384, 0);
      frost.addColorStop(0, '#d3eefacc');
      frost.addColorStop(0.6, '#e6f5ff40');
      frost.addColorStop(1, '#ebfbffe6');
      c.fillStyle = frost;
      c.fillRect(0, 0, 384, 576);
      c.strokeStyle = '#ffffff9b';
      c.lineWidth = 2;
      for (let i = 0; i < 63; i++) {
        c.save();
        c.translate(i % 2 ? 0 : 384, (i * 93) % 576);
        c.rotate((i % 2 ? 0 : pi) + Math.sin(i * 3.1));
        c.beginPath();
        const length = 20 + ((i * 37) % 99);
        c.moveTo(0, 0);
        c.lineTo(length, 0);
        for (let k = 9; k < length - 6; k += 8) {
          c.moveTo(k + 11, 9);
          c.lineTo(k, 0);
          c.lineTo(k + 11, -9);
        }
        c.stroke();
        c.restore();
      }
      for (let i = 0; i < 5; i++) {
        c.save();
        c.translate(127 + 114 * (i % 2) + 27 * Math.sin(i), 509 - i * 105);
        c.rotate((i % 2 ? 1 : -1) * 0.35);
        c.shadowColor = '#f4ffff';
        c.shadowBlur = 11;
        const blue = '#2f5e7dbb';
        disc(c, 0, 14, 23, blue);
        for (const side of [-1, 1]) {
          disc(c, 17 * side, 28, 16, blue);
          disc(c, 38 * side, -12, 12, blue);
          disc(c, 15 * side, -34, 13, blue);
        }
        c.restore();
      }
    });
    for (const b of m.blocks.filter((b) => b.kind === 'giant' && b.z === -5)) {
      const sign = -Math.sign(b.x);
      const print = plane(props[b.id], ice, sign * (b.w / 2 + 0.008), 2.29, 0, 2.96, 4.44, (sign * pi) / 2);
      if (sign < 0) print.scale.x = -1;
      animated.push((s, g) => {
        const t = g.progress.freezeAt ?? s;
        print.material.opacity = g.reduce ? 0.84 : 0.8 + 0.14 * Math.sin(t * 1.7);
      });
    }
    // Drops stop on the exact same world tick as the shards at the switch.
    for (let i = 0; i < 5; i++) {
      const drop = box(root, i % 2 ? -1.68 : 1.68, 2, -26 - i * 0.77, 0.046, 0.139, 0.046, 0xa3e4ff, true);
      animated.push((s, g) => {
        const time = g.progress.freezeAt ?? s;
        drop.position.y = 3.74 - 3.57 * ((time * (g.reduce ? 0 : 0.73) + i * 0.351) % 1) ** 2;
      });
    }
    // The time on the first ice door repeats in a pair of oversized kitchen clocks.
    for (const side of [-1, 1]) {
      const clock = group();
      clock.position.set(side * 3.66, 3.18, side < 0 ? -12.624 : -13.816);
      for (let j = 0; j < 12; j++) {
        const a = (j * pi) / 6;
        box(
          clock,
          1.33 * Math.sin(a),
          1.33 * Math.cos(a),
          0.01,
          0.088,
          j % 3 ? 0.2 : 0.39,
          0.02,
          0x8bb1c8,
          true,
        ).rotation.z = -a;
      }
      const minute = group(clock);
      box(minute, 0, 0.47, 0.052, 0.063, 1.32, 0.044, 0xbad9e2, true);
      box(clock, 0.192, 0.335, 0.023, 0.115, 0.78, 0.042, 0x82a8c4, true).rotation.z = -pi / 6;
      animated.push((s, g) => {
        minute.rotation.z = -pi / 30 + (g.reduce ? 0 : side * (g.progress.freezeAt ?? s) * 0.61);
      });
    }
  }

  function depot({ box, bar, group, plane, root }, m, animated, canvasMap, props) {
    const cargo = m.items[4];
    const beam = box(root, cargo.x, 1.437, -47, 2.273, 0.031, 0.042, 0xff5852, true);
    const eyes = [-1, 1].map((sign) => {
      const x = cargo.x + sign * 1.132;
      box(root, x, 1.292, -47, 0.104, 0.587, 0.134, iron);
      return box(root, x, 1.512, -47, 0.144, 0.067, 0.166, 0xab3e31, true);
    });
    animated.push((s, g) => {
      const broken = g.phase === 2 && Math.abs(cargo.z + 47) < cargo.d / 2;
      beam.visible = g.phase === 2 && !broken;
      for (const lamp of eyes) lamp.tint.setHex(broken || g.has(4) ? 0x65f0ac : 0xd84126);
    });
    const station = group();
    station.position.set(1.43, 2.17, -11.818);
    const dispatch = canvasMap(896, 384, (c) => {
      c.fillStyle = '#1b2f3a';
      c.fillRect(0, 0, 896, 384);
      text(c, 'FREIHAFEN   /   VERSAND', 29, 52, 37, '#ffce77');
      text(c, 'B   07', 738, 52, 36, '#a4babe', 'monospace');
      for (let i = 0; i < 4; i++) {
        const y = 74 + i * 73;
        c.fillStyle = '#334652';
        c.fillRect(19, y, 857, 63);
        const card = i === 1 ? '#ecd19b' : '#b6c5c4';
        for (const [x, width] of [
          [26, 98],
          [135, 405],
          [551, 153],
          [715, 153],
        ]) {
          c.fillStyle = card;
          c.fillRect(x, y + 6, width, 51);
          c.fillStyle = '#403a3450';
          c.fillRect(x, y + 50, width, 7);
        }
        text(c, ['A2', 'B4', 'C1', 'C7'][i], 42, y + 44, 35, '#20323b');
        text(c, ['HOTEL EDELWEISS', 'IMBISS', 'PARKHAUS WEST', 'DIREKTION'][i], 148, y + 44, 34, '#293a44');
        text(c, [42, 80, 65, 12][i] + ' kg', 575, y + 44, 33, '#2a3641');
        text(c, ['06.05', '06.40', '11.30', '17.00'][i], 735, y + 44, 34, '#273a44');
      }
      c.beginPath();
      c.ellipse(617, 182, 92, 35, -0.075, 0, 2 * pi);
      c.lineWidth = 7;
      c.strokeStyle = '#ab3426';
      c.stroke();
    });
    box(station, 0, 0, 0.06, 5.19, 2.295, 0.12, ink);
    plane(station, dispatch, 0, 0, 0.126, 5.02, 2.15);
    box(station, 0, 1.195, 0.096, 5.36, 0.13, 0.193, iron);
    box(station, 0, 1.135, 0.172, 5.16, 0.045, 0.061, 0xffd99a, true);
    // Punch clock with two full card racks, a lever and a brass bell.
    box(station, -3.46, -0.12, 0.103, 1.18, 1.36, 0.206, 0x526969);
    box(station, -3.46, -0.32, 0.214, 0.91, 0.107, 0.036, ink);
    box(station, -3.46, -0.14, 0.248, 0.52, 0.27, 0.018, paper);
    box(station, -3.46, 0.26, 0.214, 0.85, 0.308, 0.031, ink);
    for (let i = 0; i < 4; i++) box(station, -3.73 + 0.18 * i, 0.26, 0.232, 0.129, 0.199, 0.012, paper);
    bar(station, -3.45, 0.625, 0.11, 0.24, 0.132, 0.21, brass);
    box(station, -2.786, 0.11, 0.101, 0.043, 0.65, 0.043, iron).rotation.z = -0.26;
    box(station, -2.702, 0.417, 0.1, 0.13, 0.134, 0.116, 0xab4634);
    for (const x of [3.11, 4.08]) {
      box(station, x, -0.071, 0.074, 0.89, 1.97, 0.148, iron);
      for (let j = 0; j < 7; j++) {
        const y = 0.67 - j * 0.24;
        box(station, x, y, 0.158, 0.82, 0.04, 0.102, ink);
        if (j % 3)
          box(station, x, y + 0.099, 0.171, 0.63, 0.145, 0.028, j % 2 ? paper : 0xb4724e).rotation.z =
            0.043 * j;
      }
    }
    const desk = m.blocks[m.items[0].mount],
      top = props[desk.id];
    // Keep the central manifest and its interaction light readable from the entrance.
    for (let i = 0; i < 4; i++) {
      box(
        top,
        0.88,
        desk.h + 0.037 + 0.071 * i,
        -0.17,
        0.546,
        0.07,
        0.68,
        i % 2 ? 0xbc874b : paper,
      ).rotation.y = i * 0.066;
    }
    bar(top, -1.02, desk.h + 0.038, -0.32, 0.35, 0.076, 0.35, ink);
    box(top, -1.079, desk.h + 0.33, -0.32, 0.042, 0.561, 0.052, iron).rotation.z = 0.21;
    box(top, -0.946, desk.h + 0.742, -0.32, 0.53, 0.047, 0.047, iron).rotation.z = 0.59;
    bar(top, -0.722, desk.h + 0.815, -0.32, 0.33, 0.201, 0.33, 0xbc642c);
    box(top, -0.722, desk.h + 0.709, -0.32, 0.23, 0.02, 0.181, amber, true);
    for (const b of m.blocks.filter((b) => b.kind === 'box' && b.z > -11)) {
      const p = props[b.id];
      box(p, 0.23, 0.72, b.d / 2 + 0.01, 0.48, 0.36, 0.018, paper);
      for (let i = 0; i < 9; i++)
        box(p, 0.07 + i * 0.04, 0.755, b.d / 2 + 0.021, i % 3 ? 0.016 : 0.03, 0.152, 0.01, ink);
      box(p, 0.196, 0.626, b.d / 2 + 0.021, 0.283, 0.039, 0.013, 0x8e392f);
    }
  }

  function roof({ box, group, oval, bar, plane }, m, animated, canvasMap, props) {
    const reception = m.blocks.find((b) => b.kind === 'desk' && b.z === -6);
    const desk = props[reception.id];
    // Brass pilasters frame both returns of the security door. The glass
    // stays clear and breaking it exposes a second, recessed wall.
    for (const side of [-1, 1]) {
      const wall = group();
      wall.position.set(side * 5.58, 0, side < 0 ? -11.822 : -10.542);
      for (const y of [0.27, 1.13, 3.91]) box(wall, 0, y, 0.017, 8.63, 0.047, 0.035, brass);
      for (const x of [-3.39, 3.39]) {
        box(wall, x, 2.1, 0.035, 0.91, 4.2, 0.07, 0x583736);
        for (const s of [-1, 1]) box(wall, x + s * 0.351, 2.1, 0.077, 0.05, 4.2, 0.037, brass);
        for (let i = -1; i <= 1; i++) {
          const h = i ? 1.16 : 1.59;
          box(wall, x + i * 0.134, 2.42, 0.122, 0.09, h, 0.096, 0xe5bc7d, true);
          box(wall, x + i * 0.134, 2.42 - h / 2, 0.123, 0.118, 0.128, 0.103, brass);
        }
      }
    }
    const engraving = canvasMap(768, 320, (c) => {
      c.fillStyle = '#1d2935';
      c.fillRect(0, 0, 768, 320);
      c.strokeStyle = '#af8754';
      c.lineWidth = 3;
      c.strokeRect(10, 10, 748, 300);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          const x = 384 + side * (55 + i * 14);
          c.beginPath();
          c.moveTo(x, 207);
          c.lineTo(x, 38 + i * 18);
          c.lineTo(384 + side * (75 + i * 30), 38 + i * 18);
          c.stroke();
        }
      }
      c.textAlign = 'center';
      text(c, '72', 384, 164, 78, '#cfb887', 'Georgia');
      text(c, 'D I R E K T I O N', 384, 269, 39, '#d9c79c', 'Georgia');
    });
    box(desk, 0, 0.678, 0.468, 2.31, 1.29, 0.103, 0x472d27);
    for (let i = -8; i <= 8; i++) box(desk, i * 0.13, 0.687, 0.529, 0.041, 1.22, 0.026, 0x714b36);
    box(desk, 0, 1.28, 0.578, 2.41, 0.052, 0.065, brass);
    plane(desk, engraving, 0, 0.72, 0.548, 1.65, 0.686);
    const y = reception.h;
    bar(desk, -0.91, y + 0.037, 0, 0.358, 0.074, 0.358, brass);
    bar(desk, -0.91, y + 0.29, 0, 0.042, 0.53, 0.042, brass);
    oval(desk, -0.91, y + 0.556, 0, 0.692, 0.263, 0.342, 0x146454);
    box(desk, -0.91, y + 0.487, 0, 0.592, 0.054, 0.313, 0xefd292, true);
    for (let i = 0; i < 3; i++)
      box(desk, 1.009, y + 0.048 + i * 0.099, 0, 0.536, 0.095, 0.741, i === 1 ? paper : 0x692d2a).rotation.y =
        -0.09 * i;
    for (const b of m.blocks.filter((b) => b.kind === 'vent')) {
      const p = props[b.id];
      box(p, 0, b.h + 0.007, b.d * 0.451, b.w * 0.978, 0.027, b.d * 0.089, 0xb1c8d8);
      const grille = group(p);
      // Front-facing on the first pair, west-facing along the maintenance lane.
      const west = b.x < 0 && b.z < -44;
      grille.position.set(west ? -b.w / 2 : 0, b.h / 2, west ? 0 : b.d / 2);
      if (west) grille.rotation.y = -pi / 2;
      const size = b.h * 0.84;
      grille.scale.set(size, size, 1);
      box(grille, 0, 0, 0.022, 1.05, 1.05, 0.017, ink);
      const fan = group(grille);
      for (let i = 0; i < 5; i++) {
        const blade = group(fan);
        blade.rotation.z = i * pi * 0.4;
        box(blade, 0, 0.257, 0.049, 0.178, 0.412, 0.023, 0x768390).rotation.z = 0.21;
      }
      bar(grille, 0, 0, 0.065, 0.216, 0.029, 0.216, 0x293844).rotation.x = pi / 2;
      for (let i = -4; i <= 4; i++) box(grille, 0, i * 0.115, 0.093, 1.04, 0.031, 0.023, iron);
      animated.push((s, g) => {
        fan.rotation.z = g.reduce ? 0 : s * (b.x < 0 ? 1.49 : -1.86);
      });
    }
  }

  const places = { garage, metro, club, park, dream, depot, roof };
  window.Pain.locations = function (k, m, animated, canvasMap, props) {
    // These transfers have a solid backing, so a second pass for their back faces is redundant.
    const plane = (...args) => {
      const transfer = k.plane(...args);
      transfer.material.forceSinglePass = true;
      return transfer;
    };
    places[m.theme]?.({ ...k, plane }, m, animated, canvasMap, props);
  };
})();
