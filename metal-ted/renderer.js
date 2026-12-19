/* METAL TED — original-photo cast and hand-built industrial arcade art.
 * SUCHANKER: METAL_RENDERER / ORIGINAL_FOTOS / TED_KATZENRIG / BOSS_MASCHINEN
 * Attachment pixels remain unchanged; photos are clipped only at runtime.
 */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2,
    INK = '#182321',
    CREAM = '#fff3cf',
    GROUND = 420;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    n = (v, f = 0) => (Number.isFinite(v) ? v : f);
  // The magazine can already be empty while the bolt, pump or coils are still moving.
  const RECOVERY = { mg: 0.06, shotgun: 0.15, rocket: 0.265, charge: 0.19, flame: 0.09 };
  const hash = (x) => {
    const v = Math.sin(x * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const col = { martin: '#dc7040', diana: '#b25483', lara: '#5d8b9a', ted: '#d0c9a6' };
  const palettes = {
    burgerhof: {
      sky: '#80a8a9',
      haze: '#d4c7a0',
      far: '#5e7772',
      mid: '#596b5b',
      steel: '#758076',
      light: '#b6b79c',
      rust: '#ab5f39',
      floor: '#81785e',
      accent: '#e8aa46',
    },
    abriss: {
      sky: '#91a5a6',
      haze: '#cfb196',
      far: '#6c7980',
      mid: '#666e69',
      steel: '#7c7b69',
      light: '#bcb396',
      rust: '#a2674b',
      floor: '#736b5d',
      accent: '#e3a64c',
    },
    chefetage: {
      sky: '#687f84',
      haze: '#a6b9ac',
      far: '#4a646a',
      mid: '#465c58',
      steel: '#5c7779',
      light: '#9cae9a',
      rust: '#6d8279',
      floor: '#596760',
      accent: '#e3b754',
    },
  };
  const WORLD_PALETTE = {
    burgerhof: {
      sky: '#84a9ad',
      haze: '#edcf9a',
      distant: '#aba58b',
      far: '#7c8b78',
      ink: '#344237',
      wall: '#a85f46',
      side: '#603f35',
      trim: '#edcb8e',
      roof: '#385744',
      glass: '#315f60',
      light: '#f8d9a0',
      floor: '#535d55',
      accent: '#c8793f',
    },
    abriss: {
      sky: '#9ebcc0',
      haze: '#eddbb2',
      distant: '#b5b59d',
      far: '#88947c',
      ink: '#3d4d39',
      wall: '#c4bb99',
      side: '#777a60',
      trim: '#f0ddb0',
      roof: '#52654b',
      glass: '#3f6b66',
      light: '#f0dba1',
      floor: '#99885f',
      accent: '#ddb842',
    },
    chefetage: {
      sky: '#647d8f',
      haze: '#a9c0bf',
      distant: '#718e9b',
      far: '#536f7d',
      ink: '#203b44',
      wall: '#9eb8b4',
      side: '#426a73',
      trim: '#deebd2',
      roof: '#244b57',
      glass: '#205f72',
      light: '#c5e6cf',
      floor: '#3d626a',
      accent: '#8ad2be',
    },
  };
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }
  function path(c, pts, close = true) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    if (close) c.closePath();
  }
  function poly(c, pts, fill, stroke = INK, lw = 2) {
    path(c, pts);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.lineJoin = 'round';
      c.stroke();
    }
  }
  function line(c, pts, color = INK, lw = 2) {
    path(c, pts, false);
    c.strokeStyle = color;
    c.lineWidth = lw;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke();
  }
  function rect(c, x, y, w, h, fill, stroke = null, lw = 2) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.strokeRect(x, y, w, h);
    }
  }
  function rounded(c, x, y, w, h, r, fill, stroke = INK, lw = 2) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.stroke();
    }
  }
  function ell(c, x, y, rx, ry, fill, stroke = null, lw = 2) {
    c.beginPath();
    c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, TAU);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.stroke();
    }
  }
  function star(c, x, y, r, r2, fill, points = 8, rotation = 0) {
    const p = [];
    for (let i = 0; i < points * 2; i++) {
      const a = rotation + (i * Math.PI) / points,
        s = i % 2 ? r2 : r;
      p.push([x + Math.cos(a) * s, y + Math.sin(a) * s]);
    }
    poly(c, p, fill, null);
  }
  function text(c, s, x, y, size = 16, color = CREAM, align = 'left', stroke = INK) {
    c.save();
    c.font = '900 ' + size + 'px ArcadeDisplay, Impact, monospace';
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    if (stroke) {
      c.lineWidth = Math.max(2, size * 0.13);
      c.strokeStyle = stroke;
      c.strokeText(s, x, y);
    }
    c.fillStyle = color;
    c.fillText(s, x, y);
    c.restore();
  }
  function bolt(c, x, y, r = 2) {
    ell(c, x, y, r, r, '#c4c2a7', INK, 0.8);
    line(
      c,
      [
        [x - r * 0.5, y],
        [x + r * 0.5, y],
      ],
      '#54625b',
      0.8
    );
  }
  function plate(c, x, y, w, h, color, accent) {
    rect(c, x, y, w, h, color, INK, 2);
    line(
      c,
      [
        [x + 1, y + 1],
        [x + w - 1, y + 1],
      ],
      accent || '#b6b69b',
      2
    );
    line(
      c,
      [
        [x + w - 1, y + 1],
        [x + w - 1, y + h - 1],
        [x + 1, y + h - 1],
      ],
      '#303e37',
      2
    );
    if (w > 40 && h > 22) {
      for (let z = 0; z < 11; z++) {
        const px = x + 6 + hash(z * 4 + w) * Math.max(1, w - 14),
          py = y + 7 + hash(z * 9 + h) * Math.max(1, h - 14);
        rect(c, Math.floor(px), Math.floor(py), 2 + Math.floor(hash(z + 4) * 5), 2, z % 3 ? '#172f2830' : '#e7dbad55');
      }
    }
    for (const a of [
      [x + 4, y + 4],
      [x + w - 4, y + 4],
      [x + 4, y + h - 4],
      [x + w - 4, y + h - 4],
    ])
      bolt(c, ...a, 1.5);
  }
  function stripes(c, x, y, w, h, color = '#e0b656') {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    rect(c, x, y, w, h, '#283632');
    for (let a = x - h; a < x + w + h; a += 18)
      poly(
        c,
        [
          [a, y + h],
          [a + 10, y + h],
          [a + 10 + h, y],
          [a + h, y],
        ],
        color,
        null
      );
    c.restore();
  }
  function pipe(c, pts, width = 12, color = '#a1a48e') {
    line(c, pts, INK, width + 4);
    line(c, pts, '#444f44', width);
    line(c, pts, color, width * 0.54);
  }
  const PHOTO = {
    ted: {
      r: [245, 235, 330, 345],
      p: [
        [253, 281],
        [278, 267],
        [335, 279],
        [356, 301],
        [443, 279],
        [487, 248],
        [514, 249],
        [526, 279],
        [527, 343],
        [542, 408],
        [560, 466],
        [538, 508],
        [496, 548],
        [434, 566],
        [365, 551],
        [302, 511],
        [274, 458],
        [257, 386],
      ],
    },
    diana: {
      r: [224, 182, 459, 695],
      p: [
        [457, 190],
        [569, 208],
        [639, 249],
        [673, 302],
        [657, 397],
        [645, 489],
        [665, 584],
        [651, 685],
        [598, 786],
        [514, 847],
        [441, 865],
        [357, 815],
        [283, 736],
        [248, 663],
        [232, 573],
        [232, 427],
        [256, 321],
        [316, 254],
        [391, 213],
      ],
    },
    handL: {
      r: [20, 446, 254, 340],
      p: [
        [60, 477],
        [81, 455],
        [101, 462],
        [109, 551],
        [137, 566],
        [164, 570],
        [179, 583],
        [207, 595],
        [242, 631],
        [266, 709],
        [261, 746],
        [222, 774],
        [151, 778],
        [83, 749],
        [43, 707],
        [28, 658],
        [36, 596],
        [64, 569],
      ],
    },
    handR: {
      r: [638, 412, 262, 368],
      p: [
        [801, 439],
        [820, 419],
        [841, 420],
        [856, 443],
        [852, 539],
        [872, 578],
        [889, 626],
        [893, 681],
        [879, 716],
        [838, 747],
        [764, 774],
        [695, 762],
        [658, 733],
        [648, 697],
        [666, 634],
        [690, 593],
        [724, 584],
        [747, 561],
        [791, 548],
      ],
    },
  };

  for (const [id, colors] of Object.entries({
    express: [
      '#111735',
      '#805182',
      '#5e527c',
      '#34365a',
      '#353259',
      '#49587c',
      '#252e4b',
      '#ffbf78',
      '#282d43',
      '#76a9c7',
      '#ffdf9b',
      '#232e42',
      '#e49a57',
    ],
    frost: [
      '#548eaf',
      '#f6ece0',
      '#a4c3d4',
      '#6e9eb9',
      '#284d61',
      '#99bace',
      '#4b758c',
      '#f2fbff',
      '#446682',
      '#c9ecff',
      '#ffdb87',
      '#7eacbb',
      '#f5c65c',
    ],
    hafen: [
      '#16354b',
      '#5b908e',
      '#446579',
      '#294854',
      '#233844',
      '#737d77',
      '#3a5257',
      '#efbd6d',
      '#2a414e',
      '#6c99a7',
      '#ffe795',
      '#425557',
      '#e08842',
    ],
    finale: [
      '#1e1628',
      '#95483e',
      '#4c3042',
      '#392938',
      '#231e2c',
      '#704e49',
      '#3d3645',
      '#ffb164',
      '#312937',
      '#764954',
      '#ffcd84',
      '#41363e',
      '#ff6649',
    ],
  }))
    WORLD_PALETTE[id] = Object.fromEntries(
      'sky haze distant far ink wall side trim roof glass light floor accent'.split(' ').map((k, i) => [k, colors[i]])
    );
  class MetalRenderer {
    // Moving horizons, industrial interiors and foreground weather.
    _horizon(c, id, cam, w) {
      const p = WORLD_PALETTE[id],
        t = this.reducedMotion ? 0 : this.time;
      const sky = c.createLinearGradient(0, 0, 0, 420);
      sky.addColorStop(0, p.sky);
      sky.addColorStop(1, p.haze);
      rect(c, 0, 0, w, 420, sky);
      const train = id === 'express',
        ice = id === 'frost',
        port = id === 'hafen',
        reactor = id === 'finale';
      if (train || ice || port || reactor) {
        const moon = train ? '#fae7bd' : ice ? '#fff5d4' : '#c9efec';
        if (!reactor) {
          for (const r of [84, 57, 35]) ell(c, w * 0.74, 114, r, r, r === 35 ? moon : moon + '24');
        }
        for (let depth = 0; depth < 2; depth++) {
          const size = depth ? 297 : 395,
            shift = cam * (depth ? 0.31 : 0.13) + (train ? t * (depth ? 157 : 54) : 0);
          const tint = depth ? p.far : p.distant;
          for (let i = Math.floor(shift / size) - 1; i < (w + shift) / size + 1; i++) {
            const x = i * size - shift,
              top = depth ? 175 + hash(i + 42) * 105 : 80 + hash(i + 31) * 101;
            if (ice || train) {
              poly(
                c,
                [
                  [x - 123, 420],
                  [x + size * 0.47, top],
                  [x + size + 121, 420],
                ],
                tint,
                null
              );
              poly(
                c,
                [
                  [x + size * 0.47, top],
                  [x + size * 0.65, top + 57],
                  [x + size * 0.52, top + 43],
                  [x + size * 0.41, top + 67],
                  [x + size * 0.35, top + 44],
                  [x + size * 0.23, top + 75],
                ],
                ice ? '#f3ffffac' : '#8989bb',
                null
              );
              if (depth)
                for (let k = 0; k < 9; k++) {
                  const xx = x + k * 35,
                    h = 60 + hash(i * 37 + k) * 90;
                  poly(
                    c,
                    [
                      [xx - 27, 405],
                      [xx, 405 - h],
                      [xx + 27, 405],
                    ],
                    ice ? '#3b697c' : '#182440',
                    null
                  );
                }
              if (train && depth && i % 3 === 0) {
                rect(c, x, 293, 195, 118, '#252d4d');
                poly(
                  c,
                  [
                    [x - 24, 294],
                    [x + 16, 261],
                    [x + 180, 261],
                    [x + 225, 294],
                  ],
                  '#364465',
                  null
                );
                for (let j = 0; j < 5; j++) rect(c, x + 11 + j * 37, 310, 21, 32, '#f0bd73');
                text(c, 'NACHTBAHNHOF', x + 98, 278, 14, CREAM, 'center');
              }
            } else if (port) {
              poly(
                c,
                [
                  [x - 42, 342],
                  [x + 260, 342],
                  [x + 210, 399],
                  [x, 399],
                ],
                tint,
                null
              );
              rect(c, x + 35, 278, 71, 64, tint);
              rect(c, x + 22, 261, 98, 22, tint);
              for (let j = 0; j < 4; j++) rect(c, x + 33 + j * 21, 267, 13, 9, '#facb7f');
              if (depth) {
                line(
                  c,
                  [
                    [x + 185, 341],
                    [x + 185, top - 40],
                    [x + 40, top + 17],
                    [x + 247, top + 17],
                  ],
                  tint,
                  9
                );
                line(
                  c,
                  [
                    [x + 53, top + 17],
                    [x + 53, top + 69],
                  ],
                  tint,
                  2
                );
                rect(c, x + 20, top + 70, 63, 27, '#905742');
              }
            } else {
              rect(c, x, top - 108, 240, 470, tint, INK, 4);
              for (let j = 0; j < 8; j++) rect(c, x + 14, top - 94 + j * 49, 212, 12, '#161d2d');
              pipe(
                c,
                [
                  [x + 14, 420],
                  [x + 14, 100],
                  [x + 49, 75],
                  [x + 273, 75],
                  [x + 273, 420],
                ],
                18,
                '#6c5560'
              );
              ell(c, x + 128, 229, 83, 83, '#241d2d', '#bc5341', 5);
              star(c, x + 128, 229, 67, 36, '#d75936', 8, t * 0.34);
              ell(c, x + 128, 229, 27, 27, '#ffc075', INK, 4);
            }
          }
        }
      } else this._backdrop(c, id, cam, w);
      if (port || train) {
        for (let j = 0; j < 3; j++) {
          const x = ((((j * 547 - cam * 0.31) % (w + 420)) + w + 420) % (w + 420)) - 130;
          poly(
            c,
            [
              [x, 350],
              [x - 91 + Math.sin(t + j) * 136, 38],
              [x + 32 + Math.sin(t + j) * 136, 38],
            ],
            '#fff4bc15',
            null
          );
        }
      } else if (!reactor)
        for (let i = 0; i < 5; i++) {
          const x = (i * 57 + cam * 0.12 + t * 23) % (w + 100),
            y = 108 + Math.sin(i * 84 + t) * 21;
          line(
            c,
            [
              [x - 6, y - 3],
              [x, y + 2],
              [x + 7, y - 3],
            ],
            p.ink,
            1.8
          );
        }
    }
    _newBuilding(c, b, id) {
      const { x, w, roofY: y, type, sign } = b,
        p = WORLD_PALETTE[id],
        h = 420 - y;
      const room = type === 'warm' || type === 'lab' || type === 'hangar',
        cargo = type === 'box' || type === 'flat',
        frozen = id === 'frost',
        train = id === 'express';
      const body = cargo ? (x % 3 ? '#92533b' : '#426684') : p.wall;
      poly(
        c,
        [
          [x + w, y],
          [x + w + 22, y - 16],
          [x + w + 22, 409],
          [x + w, 420],
        ],
        p.side,
        INK,
        3
      );
      plate(c, x, y, w, h, body, p.trim);
      rect(c, x + 6, y + 7, w - 12, h - 17, p.side);
      if (cargo) {
        for (let u = x + 9; u < x + w - 15; u += 24) {
          rect(c, u, y + 9, 15, h - 19, body);
          rect(c, u, y + 9, 3, h - 19, '#ffffff24');
        }
        for (const u of [x + 18, x + w - 29])
          pipe(
            c,
            [
              [u, y + 12],
              [u, 407],
            ],
            6,
            '#9faba4'
          );
        for (let i = 0; i < 4; i++) bolt(c, x + 15 + (i % 2) * (w - 30), y + 11 + Math.floor(i / 2) * (h - 22));
      } else if (train) {
        rounded(c, x + 5, y + 5, w - 10, h - 13, 10, '#374464', INK, 2);
        rect(c, x + 5, y + h * 0.58, w - 10, 11, '#d2994f');
        for (let xx = x + 21; xx < x + w - 65; xx += 78) {
          rounded(c, xx, y + 39, 60, 63, 7, '#152837', INK, 3);
          rect(c, xx + 5, y + 43, 50, 44, '#fac273');
          poly(
            c,
            [
              [xx + 9, y + 45],
              [xx + 39, y + 45],
              [xx + 8, y + 77],
            ],
            '#fff7ca80',
            null
          );
          rect(c, xx + 25, y + 39, 5, 64, '#3e4b5c');
        }
        for (const u of [x + 24, x + w - 85])
          for (let i = 0; i < 2; i++) this._arrivalWheel(c, u + i * 45, 446, 24, 0.5);
      } else {
        const light = type === 'warm' ? '#ffb354' : p.accent;
        for (let xx = x + 13; xx < x + w - 60; xx += 97) {
          rect(c, xx, y + 45, 79, h - 56, room ? '#162d35' : p.glass, INK, 2);
          if (room) {
            rect(c, xx + 7, y + 52, 65, 5, light);
            poly(
              c,
              [
                [xx + 7, y + 58],
                [xx + 72, y + 58],
                [xx + 98, 419],
                [xx - 19, 419],
              ],
              light + '16',
              null
            );
            for (let j = 0; j < 4; j++) {
              rect(c, xx + 10, 330 + j * 20, 59, 16, p.roof, INK, 1);
              rect(c, xx + 17, 334 + j * 20, 24, 4, light);
              bolt(c, xx + 57, 338 + j * 20);
            }
          } else {
            for (let j = 0; j < 4; j++) rect(c, xx + 5, y + 54 + j * 24, 69, 16, p.roof, INK, 1);
            stripes(c, xx, 388, 79, 10, light);
          }
        }
        if (type === 'bunker') for (let i = 0; i < 4; i++) plate(c, x + (i * (w - 23)) / 3, y, 23, h, p.roof);
      }
      plate(c, x - 4, y - 7, w + 8, 13, p.roof, p.trim);
      if (frozen) {
        line(
          c,
          [
            [x - 4, y - 10],
            [x + w + 7, y - 10],
          ],
          '#f7ffff',
          13
        );
        for (let u = x + 2; u < x + w - 10; u += 13) {
          const len = hash(u) * 41;
          poly(
            c,
            [
              [u, y - 4],
              [u + 9, y - 4],
              [u + 4, y + len],
            ],
            '#c9eeff',
            '#78abcf',
            1
          );
        }
      }
      const sw = Math.min(w - 32, Math.max(134, sign.length * 13));
      plate(c, x + (w - sw) / 2, y + 9, sw, 28, p.roof);
      text(c, sign, x + w / 2, y + 23, 18, p.light, 'center');
    }
    _dynamicWorld(c, g, cam, w) {
      const world = g.world,
        id = world.id,
        t = this.reducedMotion ? 0 : this.time,
        p = WORLD_PALETTE[id],
        inView = (x, width = 0) => x + width > cam - 110 && x < cam + w + 110;
      if (id === 'express') {
        rect(c, cam, 426, w, 120, '#17223c');
        for (let i = Math.floor(cam / 80) * 80; i < cam + w; i += 80) {
          plate(c, i, 432, 68, 38, '#465570');
          this._arrivalWheel(c, i + 35, 470, 17, t * 7);
        }
        line(
          c,
          [
            [cam, 489],
            [cam + w, 489],
          ],
          '#8c9eb6',
          6
        );
        if (g.zone?.kind === 'tunnel')
          for (let i = Math.floor(cam / 160) * 160; i < cam + w; i += 160)
            pipe(
              c,
              [
                [i, 415],
                [i, 125],
                [i + 50, 85],
                [i + 139, 85],
              ],
              15,
              '#303345'
            );
      }
      if (id === 'hafen') {
        const sea = g.zone?.kind === 'sea' || g.zone?.kind === 'roadstead';
        const level = sea ? 419 : 475;
        rect(c, cam, level, w, 540, '#164256');
        for (let j = 0; j < 6; j++)
          for (let i = -1; i < w / 72 + 2; i++) {
            const x = cam + i * 72 - ((t * 47) % 72),
              y = level + 6 + 17 * j + Math.sin(i * 0.8 + t * 2 + j) * 5;
            line(
              c,
              [
                [x, y],
                [x + 19, y - 4],
                [x + 41, y + 3],
                [x + 66, y - 1],
              ],
              j % 2 ? '#548e96' : '#89c3bf',
              j ? 2 : 4
            );
          }
      }
      for (const b of world.buildings) {
        if (!inView(b.x, b.w)) continue;
        if (id === 'burgerhof' && ['shop', 'diner'].includes(b.type)) {
          const x = b.x + (b.x === 570 ? 232 : 99),
            y = b.roofY;
          rounded(c, x - 36, y - 57, 113, 47, 15, '#52283b', INK, 3);
          text(c, 'GRILL', x + 20, y - 32, 23, Math.sin(t * 5 + x) < -0.92 ? '#c56050' : '#ffe598', 'center');
          pipe(
            c,
            [
              [x + 157, y],
              [x + 157, y - 31],
              [x + 174, y - 31],
            ],
            16,
            '#777d75'
          );
          for (let j = 0; j < 6; j++) {
            const u = (t * 0.55 + j / 6) % 1;
            ell(
              c,
              x + 181 + u * 45,
              y - 31 - u * 74,
              8 + u * 18,
              7 + u * 12,
              'rgba(255,246,215,' + (1 - u) * 0.48 + ')'
            );
          }
        }
        if (id === 'burgerhof' && b.type === 'workshop') {
          for (let i = 0; i < 6; i++) {
            const u = (t * 1.7 + i / 6) % 1,
              x = b.x + 216 + u * (i - 3) * 24;
            line(
              c,
              [
                [x, 322 + u * u * 56],
                [x + 3, 329 + u * u * 56],
              ],
              '#fbbb4a',
              2
            );
          }
          for (let j = 0; j < 5; j++) rounded(c, b.x + 405, 402 - j * 15, 76, 17, 6, '#333b39', INK, 2);
        }
        if (id === 'abriss' && b.type === 'pumpHouse') {
          const x = b.x + 184;
          ell(c, x, 333, 57, 52, '#afa685', INK, 4);
          for (let i = 0; i < 3; i++) {
            const ang = t * 1.6 + (i * TAU) / 3;
            line(
              c,
              [
                [x, 333],
                [x + Math.cos(ang) * 49, 333 + Math.sin(ang) * 45],
              ],
              '#796e5c',
              10
            );
          }
          ell(c, x, 333, 20, 21, '#424e44', INK, 3);
        }
        if (id === 'chefetage' && ['production', 'office'].includes(b.type)) {
          const x = b.x + 75,
            y = b.roofY + 71;
          for (let j = 0; j < 3; j++) {
            const u = x + j * 119,
              angle = Math.sin(t * 2 + j);
            line(
              c,
              [
                [u, y],
                [u + 36, y + 22],
                [u + 35 + angle * 35, y + 54],
              ],
              INK,
              13
            );
            line(
              c,
              [
                [u, y],
                [u + 36, y + 22],
                [u + 35 + angle * 35, y + 54],
              ],
              '#b5d4be',
              8
            );
            ell(c, u + 36, y + 22, 8, 8, '#d7a940', INK, 1.5);
            line(
              c,
              [
                [u + 21 + angle * 35, y + 65],
                [u + 35 + angle * 35, y + 53],
                [u + 50 + angle * 35, y + 65],
              ],
              '#243c43',
              6
            );
          }
        }
      }
      for (const s of world.surfaces) {
        if (!inView(s.from, s.to - s.from)) continue;
        const width = s.to - s.from;
        if (s.kind === 'oil') ell(c, s.from + width / 2, 426, width * 0.5, 9, '#242736bd');
        else if (s.kind === 'ice') {
          rect(c, s.from, 420, width, 23, '#a9e5f9');
          for (let i = s.from; i < s.to - 33; i += 54)
            line(
              c,
              [
                [i, 438],
                [i + 27, 423],
              ],
              '#ecfdff',
              3
            );
        } else this._belt(c, s.from, 420, width, t * (g.flags?.belt || 1));
      }
      for (const gap of world.gaps)
        if (inView(gap.from, gap.to - gap.from)) {
          rect(c, gap.from, 420, gap.to - gap.from, 330, gap.ice ? '#19415a' : '#101529');
          for (const x of [gap.from - 21, gap.to]) stripes(c, x, 420, 21, 14);
        }
      const tunnel = world.tunnel;
      if (inView(tunnel.entry, tunnel.exit - tunnel.entry)) {
        const { entry, exit, floor } = tunnel;
        if (g.player?.underground || g.cameraY > 40) {
          rect(c, entry - 62, 424, exit - entry + 77, 405, '#152832', INK, 3);
          for (let x = entry - 43; x < exit - 114; x += 124) {
            plate(c, x, 441, 117, 151, '#263d3e');
            for (let j = 0; j < 4; j++) rect(c, x + 9, 465 + j * 27, 98, 13, '#1d3134');
            rect(c, x + 33, 443, 46, 5, '#7bdabd');
            poly(
              c,
              [
                [x + 33, 448],
                [x + 78, 448],
                [x + 119, 594],
                [x, 594],
              ],
              '#7bdabd12',
              null
            );
          }
          pipe(
            c,
            [
              [entry - 46, 466],
              [exit - 212, 466],
            ],
            10,
            '#677f7c'
          );
          line(
            c,
            [
              [entry - 50, floor],
              [exit - 216, floor],
              [exit, 420],
            ],
            '#cee0a5',
            9
          );
          for (let x = entry; x < exit - 215; x += 54)
            line(
              c,
              [
                [x, floor + 10],
                [x + 25, floor + 10],
              ],
              '#6c9a96',
              5
            );
          // The walkable edge stays bright. Recessed pipework continues below it.
          const wet = id === 'burgerhof' || id === 'hafen',
            accent = wet ? '#426365' : '#364955';
          for (let x = entry - 40; x < exit - 130; x += 154) {
            line(
              c,
              [
                [x, floor + 22],
                [x + 67, floor + 105],
                [x + 134, floor + 22],
              ],
              '#20343f',
              11
            );
            pipe(
              c,
              [
                [x + 30, floor + 24],
                [x + 30, floor + 71],
                [x + 74, floor + 71],
              ],
              13,
              accent
            );
            rect(c, x + 69, floor + 60, 7, 22, '#547073');
            if (!wet)
              for (let j = 0; j < 3; j++) rect(c, x + 84 + j * 14, floor + 65, 8, 5, j === 1 ? '#c99850' : '#527a76');
          }
          if (wet) {
            rect(c, entry - 60, floor + 103, exit - entry + 72, 115, '#173842');
            for (let x = entry - 53; x < exit - 24; x += 36) {
              const y = floor + 104 + Math.sin(x * 0.03 + t * 2) * 3;
              line(
                c,
                [
                  [x, y],
                  [x + 26, y],
                ],
                '#467273',
                3
              );
              line(
                c,
                [
                  [x + 8, y + 21],
                  [x + 21, y + 21],
                ],
                '#24515a',
                3
              );
            }
          }
          text(c, tunnel.label.toUpperCase(), entry + 144, 499, 19, '#bdefdb', 'center');
          text(c, '↗', exit - 156, 536, 28, '#ffdc64', 'center');
        }
        const rattle = g.opening?.grateAt == null ? Infinity : g.time - g.opening.grateAt,
          shake = !this.reducedMotion && rattle < 0.46 ? Math.sin(rattle * 72) * 3 * (1 - rattle / 0.46) : 0,
          grateX = entry + shake;
        plate(c, grateX - 56, 420, 112, 14, '#263d3d');
        for (let j = -5; j <= 5; j++)
          rect(c, grateX + j * 10, 422, 4, 10, rattle < 0.46 ? '#ffe290' : '#89a29a');
        text(c, '↓ SCHACHT', entry, 454, 14, '#ffdf78', 'center');
      }
      const bridge = world.bypass;
      if (bridge && inView(bridge.from - 120, bridge.to - bridge.from + 160)) {
        const x = bridge.from + (bridge.crew ? 167 : 45);
        plate(c, x - 90, 196, 180, 29, bridge.crew ? '#214437' : '#67342d');
        text(c, bridge.crew ? '↑ HALTEN · KRANSTEG' : 'STEG GESPERRT', x, 211, 17, bridge.crew ? '#bfff92' : '#ffd897', 'center');
        if (bridge.crew) {
          for (const [left, right] of bridge.gaps) {
            for (const end of [left - 30, right]) stripes(c, end, bridge.y - 11, 30, 12);
            text(c, '↗', left - 29, bridge.y - 37, 32, '#ffe275', 'center');
          }
          text(c, '↓ ELITETRUPP', bridge.to - 71, bridge.y - 37, 17, '#ffe275', 'center');
        }
      }
      for (const r of world.routes)
        if (r !== bridge && r.access !== 'grate' && inView(r.from)) {
          const title = r.access === 'ladder' ? '↑ HALTEN' : r.access === 'lift' ? '↑ LIFT' : '↗ SPRUNG';
          plate(c, r.from - 104, 348, 96, 24, '#214044');
          text(c, title, r.from - 56, 361, 13, '#ffe698', 'center');
        }
      for (const l of world.ladders)
        if (inView(l.x)) {
          const { rail, first, pitch } = root.METAL_LADDER;
          for (const dx of [-rail, rail])
            line(
              c,
              [
                [l.x + dx, l.top - 20],
                [l.x + dx, l.bottom],
              ],
              INK,
              7
            );
          for (let y = l.top + first; y < l.bottom; y += pitch)
            line(
              c,
              [
                [l.x - rail, y],
                [l.x + rail, y],
              ],
              '#ffce54',
              5
            );
          for (const dx of [-rail, rail])
            line(
              c,
              [
                [l.x + dx, l.top - 20],
                [l.x + dx, l.bottom],
              ],
              '#df933a',
              3
            );
          for (let y = l.bottom - 79; y > l.top + 35; y -= 130)
            line(
              c,
              [
                [l.x - 9, y],
                [l.x, y - 11],
                [l.x + 9, y],
              ],
              '#fff6cd',
              4
            );
          const climb = g.opening?.lightAt == null ? Infinity : g.time - g.opening.lightAt;
          if (climb < 0.95 && l.routeId === g.opening.upper.id) {
            const y = this.reducedMotion ? l.top + 50 : l.bottom - (l.bottom - l.top) * climb / 0.95;
            for (let rung = l.top + first; rung < l.bottom; rung += pitch) {
              if (Math.abs(y - rung) > pitch) continue;
              line(c, [[l.x - rail, rung], [l.x + rail, rung]], '#ffb43866', 15);
              line(c, [[l.x - rail, rung], [l.x + rail, rung]], '#fff9bf', 5);
              star(c, l.x - rail, rung, 8, 3, '#fff8b0', 4);
            }
          }
        }
      if (id === 'abriss' && inView(1580, 1100)) {
        for (const x of [1600, 2130]) {
          line(
            c,
            [
              [x, 420],
              [x, -78],
            ],
            '#685644',
            14
          );
          stripes(c, x - 7, -79, 14, 63);
        }
        pipe(
          c,
          [
            [2110, -55],
            [2110, -183],
            [2590, -183],
          ],
          11,
          '#dcae47'
        );
        const q = world.platforms.find((a) => a.type === 'crane');
        for (const x of [q.x + 45, q.x + q.w - 45])
          line(
            c,
            [
              [x, -183],
              [x, q.y],
            ],
            '#453d33',
            3
          );
        text(c, 'KRAN  →', q.x + q.w / 2, -109, 23, '#ffdb72', 'center');
      }
      for (const a of world.traps)
        if (inView(a.x) && !(a.kind === 'laser' && g.flags?.powerOff)) {
          if (a.kind === 'ball') {
            const x = a.x + Math.sin(t * 1.6) * 43;
            line(
              c,
              [
                [a.x, a.y - 260],
                [x, a.y - 57],
              ],
              INK,
              4
            );
            ell(c, x, a.y - 57, 31, 31, '#4d5558', INK, 3);
            bolt(c, x, a.y - 62, 6);
          } else if (a.kind === 'saw') {
            star(c, a.x, a.y - 12, 34, 25, '#ccd1bc', 17, t * 5);
            ell(c, a.x, a.y - 12, 15, 15, '#ae7b46', INK, 2);
          } else if (a.kind === 'mine') star(c, a.x, a.y - 6, 21, 12, '#e75036', 9, t);
          else {
            plate(c, a.x - 19, a.y - 6, 38, 9, p.roof);
            stripes(c, a.x - 16, a.y - 4, 32, 5, '#f6a14b');
          }
        }
      const load = g.flags?.load;
      if (load) {
        line(
          c,
          [
            [load.x, 74],
            [load.x, load.y - 50],
          ],
          INK,
          4
        );
        plate(c, load.x - 57, load.y - 55, 114, 55, '#806343');
        stripes(c, load.x - 56, load.y - 53, 112, 9);
      }
      const van = g.flags?.van;
      if (van && !van.done) {
        c.save();
        c.translate(van.x, 420);
        plate(c, -89, -100, 173, 75, '#c45a32');
        plate(c, -100, -75, 48, 55, '#699695');
        text(c, 'BURGER!', 21, -61, 22, CREAM, 'center');
        for (const x of [-65, 55]) this._arrivalWheel(c, x, -18, 21, -t * 11);
        c.restore();
      }
      if (g.flags?.pursuit && g.player.x < 4210) {
        const x = g.flags.pursuit.x;
        poly(
          c,
          [
            [x - 81, 379],
            [x + 84, 371],
            [x + 61, 418],
            [x - 55, 416],
          ],
          '#385360',
          INK,
          3
        );
        plate(c, x - 26, 345, 54, 36, '#a25240');
        pipe(
          c,
          [
            [x + 17, 364],
            [x + 72, 347],
          ],
          9,
          '#b0b29a'
        );
        for (let i = 0; i < 6; i++) ell(c, x - 63 - i * 12, 411 + Math.sin(t * 7 + i) * 5, 13, 4, '#a6dce3');
      }
      if (g.gate) {
        const x = g.gate.x;
        stripes(c, x - 7, 300, 14, 120);
        text(c, g._activeGate.type === 'climb' ? '← LEITER' : '!', x, 276, 22, '#ffdb72', 'center');
        const b = g._activeGate.beacon;
        if (b) {
          plate(c, b.x - 25, 352, 50, 68, p.roof);
          text(c, '♥ ' + b.hp, b.x, 377, 15, '#ffce6b', 'center');
        }
      }
      for (const q of world.props) {
        if (q.type !== 'wall' || !q.destroyed || !inView(q.x - 87, 204)) continue;
        const roomNames = {
          burgerhof: 'WERKSTATT 9',
          abriss: 'BAULEITUNG',
          chefetage: 'ROOT · MIAU',
          express: 'POSTFACH 9',
          frost: 'RÄUCHERKAMMER',
          hafen: 'SCHNURR FM',
          finale: 'BAUPLAN 0',
        };
        c.save();
        c.translate(q.x, q.y);
        rect(c, -86, -187, 197, 186, '#16252a', INK, 4);
        plate(c, -83, -184, 191, 25, p.roof);
        text(c, roomNames[id], 12, -171, 16, '#ffdc8a', 'center');
        rect(c, -67, -156, 58, 6, '#ffe8ad');
        poly(
          c,
          [
            [-67, -150],
            [-9, -150],
            [67, -3],
            [-83, -3],
          ],
          '#ffe7ad18',
          null
        );
        for (let j = 0; j < 4; j++) plate(c, -74, -94 + j * 22, 42, 21, '#4b6666');
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 3; i++) {
            const x = 43 + 18 * i,
              y = -7 - j * 24;
            rect(c, x, y - 22, 16, 22, '#af824a', INK, 1);
            rect(c, x + 1, y - 16, 14, 7, '#f3d285');
          }
        if (id === 'hafen' || id === 'chefetage' || id === 'finale') {
          plate(c, -69, -136, 59, 39, '#587371');
          rect(c, -64, -130, 48, 27, '#102c31');
          for (let i = 0; i < 9; i++) rect(c, -62 + i * 5, -107, 3, -11 - 8 * Math.cos(t * 5 + i * 2), '#8cf6ca');
        } else {
          line(
            c,
            [
              [-65, -139],
              [7, -139],
            ],
            '#b2a580',
            4
          );
          for (let j = 0; j < 3; j++) {
            const x = -52 + j * 23;
            line(
              c,
              [
                [x, -137],
                [x, -107],
              ],
              '#859c9b',
              3
            );
            ell(c, x, -115, 6, 13, id === 'frost' ? '#9cc3c5' : '#b8874b', INK, 2);
          }
        }
        c.restore();
      }
      if (g.escape && inView(world.length - 169)) {
        const x = world.length - 128;
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 4 - j; i++) {
            const u = x + 40 * i + 20 * j - 58,
              v = 392 - j * 53;
            plate(c, u, v - 22, 37, 48, '#e6c17c');
            ell(c, u + 18, v - 22, 18, 6, '#c5d0b0', INK, 2);
            text(c, 'F', u + 18, v, 21, '#872c25', 'center');
          }
      }
    }
    _belt(c, x, y, w, t) {
      rect(c, x, y, w, 15, '#264047', INK, 2);
      for (let xx = x + 10; xx < x + w - 8; xx += 23) this._arrivalWheel(c, xx, y + 8, 6, t * 3);
      for (let xx = x + 20 + ((((t * 53) % 40) + 40) % 40); xx < x + w - 10; xx += 40)
        line(
          c,
          [
            [xx, y + 1],
            [xx + 9, y + 1],
          ],
          '#ffcb63',
          3
        );
    }
    _weather(c, g, w, h) {
      const id = g.mission.id,
        t = this.reducedMotion ? 0 : this.time;
      const snow = id === 'frost' && g.zone?.kind !== 'warm',
        rain = id === 'hafen' || (id === 'express' && g.zone?.kind !== 'tunnel');
      if (rain || snow)
        for (let i = 0; i < 116; i++) {
          const x = (hash(i + 82) * w + w - ((t * (snow ? 36 : 117) + i * 13) % w)) % w,
            y = (hash(i) * h + t * (snow ? 41 : 429) * (1 + (i % 3) * 0.16)) % h;
          if (snow) ell(c, x, y, (i % 3) + 1, (i % 3) + 1, '#ffffffab');
          else
            line(
              c,
              [
                [x, y],
                [x - 5, y + 13],
              ],
              '#bfedff55',
              1.3
            );
        }
      if (rain && !this.reducedMotion && t % 9.8 < 0.085) rect(c, 0, 0, w, h, '#e5ecff26');
      if (id === 'abriss' || id === 'finale')
        for (let i = 0; i < 48; i++) {
          const x = (hash(i) * w + t * 23) % w,
            y = (hash(i + 73) * h + t * 29) % h;
          rect(c, x, y, 3, 2, id === 'abriss' ? '#fee5a689' : '#ff9a6255');
        }
    }
    _object(c, q) {
      const { x, y, w, h, type: k, stage = 0 } = q;
      if (!q.destroyed && ['crate', 'barrel', 'cage'].includes(k)) {
        this._prop(c, q);
        if (q.crew) {
          plate(c, x - 34, y - h - 28, 68, 23, '#245446');
          text(c, 'CREW', x, y - h - 16, 16, '#ffe58b', 'center');
        }
        if (stage)
          line(
            c,
            [
              [x - 11, y - h + 3],
              [x, y - h * 0.57],
              [x - 8, y - 5],
            ],
            INK,
            2
          );
        return;
      }
      c.save();
      c.translate(x, y - (q.open || 0) * h);
      if (q.destroyed) {
        if (k === 'wall') {
          for (let i = 0; i < 5; i++) rect(c, -52 + i * 19, -9 + (i % 2) * 5, 14, 8, '#8f8575', INK, 1);
        } else if (k === 'car') {
          poly(
            c,
            [
              [-75, 0],
              [-63, -27],
              [-30, -19],
              [12, -34],
              [58, -29],
              [74, 0],
            ],
            '#483e3a',
            INK,
            3
          );
          this._arrivalWheel(c, 40, -7, 13, 0.8);
        } else if (k !== 'cage')
          for (let j = 0; j < 4; j++)
            rect(c, -20 + j * 13, -5 - (j % 2) * 4, 9, 5 + (j % 2) * 4, k === 'window' ? '#b2f7f2' : '#584a38');
        c.restore();
        return;
      }
      const color =
        {
          door: '#67786b',
          power: '#e49534',
          switch: '#419184',
          metal: '#747d85',
          fridge: '#bdd9d6',
          vending: '#bf503f',
          machine: '#677361',
          wall: '#777363',
          sign: '#a64738',
        }[k] || '#717e78';
      if (k === 'car') {
        poly(
          c,
          [
            [-73, -14],
            [-70, -45],
            [-40, -52],
            [-21, -79],
            [34, -79],
            [54, -52],
            [71, -44],
            [71, -14],
          ],
          '#ae5a39',
          INK,
          3
        );
        poly(
          c,
          [
            [-34, -51],
            [-16, -73],
            [29, -73],
            [44, -51],
          ],
          '#b0d3c8',
          INK,
          2
        );
        line(
          c,
          [
            [4, -73],
            [4, -51],
          ],
          INK,
          3
        );
        for (const u of [-45, 45]) this._arrivalWheel(c, u, -15, 16, 0);
      } else if (k === 'camera') {
        if (!this._lastGame?.flags.powerOff)
          poly(
            c,
            [
              [-15, -5],
              [-111, 95],
              [70, 95],
            ],
            '#ef6c5935',
            null
          );
        line(
          c,
          [
            [0, -56],
            [0, -22],
          ],
          INK,
          5
        );
        plate(c, -22, -32, 43, 23, color);
        ell(c, -23, -19, 5, 12, '#fa6b47', INK, 2);
      } else if (k === 'window') {
        rect(c, -w / 2, -h, w, h, '#70becc6a', '#d5f7ee', 4);
        for (const u of [-36, -20, 13])
          line(
            c,
            [
              [u, -9],
              [u + 23, -65],
            ],
            '#def9ee88',
            4
          );
      } else if (k === 'pipe') {
        pipe(
          c,
          [
            [0, 0],
            [0, -h + 17],
            [19, -h + 17],
          ],
          15,
          '#a39e83'
        );
        ell(c, 1, -44, 14, 14, '#983e27', INK, 3);
        bolt(c, 0, -44, 5);
      } else if (k === 'lamp') {
        line(
          c,
          [
            [0, 0],
            [0, -h],
          ],
          INK,
          6
        );
        ell(c, 0, -h + 8, 13, 19, '#ffe399', INK, 3);
      } else if (k === 'scaffold' || k === 'brace') {
        for (const s of [-1, 1])
          pipe(
            c,
            [
              [(s * w) / 2, 0],
              [(-s * w) / 2, -h],
            ],
            5,
            '#b78756'
          );
        bolt(c, 0, -h / 2, 10);
      } else {
        plate(c, -w / 2, -h, w, h, color);
        if (k === 'vending' || k === 'fridge') {
          plate(c, -w * 0.4, -h + 8, w * 0.8, 33, k === 'vending' ? '#5f3032' : '#7f9e9e');
          for (const j of [-1, 0, 1]) rect(c, j * 12 - 4, -h + 15, 8, 17, '#ffdc7b');
          rect(c, w * 0.21, -37, 6, 21, INK);
        } else if (k === 'machine') {
          ell(c, 0, -59, 34, 34, '#263c40', INK, 4);
          star(c, 0, -59, 30, 12, '#9fb6a8', 6, this.time * 2);
          bolt(c, 0, -59, 7);
          stripes(c, -46, -14, 92, 10);
        } else if (k === 'wall') {
          for (let j = 1; j < 6; j++) {
            line(
              c,
              [
                [-45, -j * 20],
                [45, -j * 20],
              ],
              '#494c42',
              2
            );
            line(
              c,
              [
                [(j % 2) * 29 - 18, -j * 20],
                [(j % 2) * 29 - 18, -j * 20 + 19],
              ],
              INK,
              2
            );
          }
          line(
            c,
            [
              [5, -117],
              [-11, -82],
              [9, -74],
              [-3, -30],
            ],
            INK,
            4
          );
        } else if (k === 'switch') {
          line(
            c,
            [
              [0, -34],
              [q.used ? 10 : -12, -58],
            ],
            INK,
            7
          );
          ell(c, q.used ? 10 : -12, -58, 8, 8, q.used ? '#76e785' : '#ffae48', INK, 2);
          text(c, 'E', 0, -17, 17, CREAM, 'center');
        } else if (k === 'sign') {
          text(c, '0 % MAUS', 0, -31, 17, '#ffe479', 'center');
        } else if (k === 'power') {
          poly(
            c,
            [
              [5, -41],
              [-13, -19],
              [-2, -19],
              [-5, -4],
              [14, -27],
              [4, -27],
            ],
            '#fff692',
            INK,
            2
          );
        } else {
          for (let i = 0; i < h - 10; i += 12) rect(c, -w / 2 + 5, -h + 6 + i, w - 10, 5, '#364949');
          stripes(c, -w / 2, -11, w, 9);
        }
      }
      if (q.secret) star(c, w / 2 - 5, -h + 4, 9, 4, '#ffe179', 4, this.time);
      if (stage)
        for (let j = 0; j < stage; j++)
          line(
            c,
            [
              [-17 + j * 13, -h + 9],
              [-8 + j * 13, -h * 0.61],
              [-15 + j * 13, -10],
            ],
            INK,
            2
          );
      if (stage >= 2)
        for (let i = 0; i < 4; i++) {
          const u = (this.time + i * 0.25) % 1;
          ell(c, i * 7, -h - u * 35, 7 + u * 6, 12, stage === 3 ? '#ff9148bb' : '#3a393aa9');
        }
      c.restore();
    }
    _equipment(c, e) {
      const k = e.role,
        t = this.time,
        a = e.state === 'attack',
        f = e.fireFlash > 0;
      if (e.entry && e.state === 'enter') {
        const r = e.entry;
        if (r.kind === 'rope')
          line(
            c,
            [
              [0, -550],
              [0, -48],
            ],
            '#ffe296',
            3
          );
        if (r.kind === 'lift') plate(c, -52, -1, 104, 13, '#b79a59');
        if (r.kind === 'window') {
          rect(c, -40, -104, 80, 107, '#32657778', INK, 3);
          line(
            c,
            [
              [-40, -100],
              [-40 - r.progress * 22, -45],
            ],
            '#80bdb8',
            6
          );
        }
        if (r.kind === 'skiff' || r.kind === 'tunnel')
          poly(
            c,
            [
              [-70, -13],
              [67, -13],
              [43, 14],
              [-43, 14],
            ],
            '#495355',
            INK,
            3
          );
      }
      if (e.skiff) {
        poly(
          c,
          [
            [-76, -23],
            [68, -23],
            [47, 4],
            [-52, 4],
          ],
          '#455869',
          INK,
          3
        );
        stripes(c, -44, -17, 83, 9, '#d05a40');
        for (let j = 0; j < 6; j++) ell(c, -56 - j * 9, -3 + Math.sin(t * 8 + j) * 5, 9, 4, '#d9ffffaa');
      }
      if (e.disabled) {
        text(c, '×', 0, -108, 25, '#ff9475', 'center');
      }
      if (e.field > this._lastGame?.time || e.frozen > this._lastGame?.time)
        ell(c, 0, -49, 42, 61, '#88deff4d', '#abffff', 2);
      if (e.elite) {
        star(c, -3, -122, 11, 6, '#ffcb4b', 5, t);
      }
      if (k === 'sniper') {
        plate(c, -15, -66, 33, 10, '#435347');
        rect(c, 6, -49, 82, 7, INK);
        plate(c, 30, -62, 27, 10, '#879684');
        rect(c, 74, -53, 18, 15, '#465359', INK, 2);
        if (e.telegraph)
          line(
            c,
            [
              [92, -46],
              [(e._aimX - e.x) * e.dir, e._aimY - e.y],
            ],
            '#ff4739',
            2.5
          );
      }
      if (k === 'heavy') {
        plate(c, -32, -59, 44, 46, '#555943');
        for (let j = 0; j < 5; j++) rect(c, -24 + j * 8, -51, 5, 15, '#e9be67');
        for (let j = 0; j < 3; j++) plate(c, 5, -46 + j * 7, 60, 6, '#5f6461');
        ell(c, 64, -36, 6, 13, a ? '#ee5d35' : '#262d2c', INK, 2);
        if (e.state === 'recover')
          for (let j = 0; j < 3; j++) ell(c, 63, -52 - ((t * 27 + j * 17) % 50), 6, 9, '#ffffff70');
      }
      if (k === 'medic' || k === 'mechanic') {
        plate(c, -34, -61, 34, 45, k === 'medic' ? '#d8e2c4' : '#c28149');
        if (k === 'medic') {
          rect(c, -23, -54, 10, 29, '#c5383a');
          rect(c, -31, -44, 26, 9, '#c5383a');
        } else {
          line(
            c,
            [
              [24, -23],
              [47, -69],
            ],
            '#c0c5b0',
            9
          );
          line(
            c,
            [
              [40, -80],
              [44, -66],
              [58, -70],
            ],
            '#c0c5b0',
            7
          );
        }
      }
      if (k === 'flamer') {
        rounded(c, -37, -76, 23, 59, 9, '#aa4c30', INK, 3);
        pipe(
          c,
          [
            [-21, -23],
            [23, -26],
            [41, -47],
          ],
          6,
          '#cf9860'
        );
        star(c, 56, -45, f ? 24 : 9, 5, '#ffab34', 6, t * 9);
      }
      if (k === 'rocketeer') {
        pipe(
          c,
          [
            [-29, -63],
            [52, -63],
          ],
          16,
          '#46503e'
        );
        poly(
          c,
          [
            [44, -75],
            [71, -63],
            [44, -52],
          ],
          '#c85c32'
        );
      }
      if (k === 'brawler') {
        for (const x of [-17, 31]) ell(c, x + (a ? 13 : 0), -43 + Math.sin(9 * t + x) * 7, 16, 17, '#b44836', INK, 3);
      }
      if (k === 'para') {
        poly(
          c,
          [
            [-29, -93],
            [-16, -113],
            [15, -111],
            [25, -93],
          ],
          '#626d3b'
        );
        line(
          c,
          [
            [-24, -58],
            [18, -24],
          ],
          '#ffcd75',
          6
        );
        plate(c, -30, -61, 19, 43, '#677444');
      }
      if (k === 'biker') {
        for (const x of [-41, 41]) this._arrivalWheel(c, x, -17, 20, t * 13);
        poly(
          c,
          [
            [-49, -41],
            [-17, -21],
            [40, -50],
            [53, -25],
            [4, -12],
          ],
          '#b84b38'
        );
        line(
          c,
          [
            [41, -17],
            [27, -52],
            [12, -53],
          ],
          INK,
          5
        );
        ell(c, 48, -39, 7, 9, '#ffe791', INK, 1);
      }
      if (k === 'generator') {
        for (const u of [-28, 28]) {
          pipe(
            c,
            [
              [u, -25],
              [u, -101],
            ],
            6,
            '#969c86'
          );
          ell(c, u, -104, 9, 9, '#78fbd7', INK, 2);
        }
        ell(c, 0, -53, 44 + Math.sin(t * 4) * 4, 65, '#72e9c22e', '#86f4db', 2);
      }
      if (k === 'exo') {
        for (const s of [-1, 1]) {
          plate(c, s * 30 - 12, -64, 26, 53, e.armor > 0 ? '#727877' : '#434849');
          plate(c, s * 27 - 15, -74, 33, 19, '#a67645');
        }
        if (e.armor > 0) plate(c, -19, -63, 38, 42, '#4a5353');
        ell(c, 0, -71, 6, 6, '#ff6746', INK, 2);
      }
      if (k === 'commander') {
        poly(
          c,
          [
            [-22, -92],
            [-27, -112],
            [17, -108],
            [25, -95],
          ],
          '#363e50'
        );
        star(c, 0, -102, 8, 4, '#e2bd58');
        line(
          c,
          [
            [-18, -60],
            [-33, -117],
          ],
          INK,
          3
        );
        ell(c, -33, -117, 4, 4, '#ff7264');
        for (let i = 0; i < 3; i++)
          line(
            c,
            [
              [-17, -49 + i * 8],
              [-8, -44 + i * 8],
              [0, -49 + i * 8],
            ],
            '#ffca72',
            3
          );
      }
    }
    _robot(c, e) {
      const t = this.time,
        k = e.role;
      c.save();
      c.translate(e.x, e.y);
      c.scale(e.dir, 1);
      if (k === 'disguise') {
        plate(c, -29, -57, 58, 57, '#ad8652');
        rect(c, -20, -39, 40, 11, INK);
        for (const x of [-9, 9]) ell(c, x, -34 + Math.sin(t * 3), 3, 4, '#ffe494');
        for (const x of [-16, 16]) ell(c, x, -2, 9, 5, INK);
      } else if (k === 'turret') {
        plate(c, -34, -19, 68, 19, '#595f5b');
        pipe(
          c,
          [
            [0, -12],
            [0, -48],
          ],
          18,
          '#65807c'
        );
        rounded(c, -26, -71, 54, 46, 11, e.armor > 0 ? '#78877e' : '#875a45', INK, 3);
        rect(c, 6, -58, 50, 14, '#243a3f', INK, 2);
        ell(c, 2, -57, 7, 7, e.disabled ? '#666' : '#ff7956', INK, 2);
      } else {
        if (e.wall)
          line(
            c,
            [
              [0, -39],
              [0, e.baseY - e.y],
            ],
            '#93a8a3',
            5
          );
        else
          line(
            c,
            [
              [0, -35],
              [0, -113],
            ],
            '#cee6dc',
            2
          );
        for (let j = -1; j <= 1; j++)
          for (const s of [-1, 1]) {
            const x = s * (36 + 9 * j);
            line(
              c,
              [
                [0, -35],
                [x, -38 + j * 13],
                [x + s * 10, -9 + Math.sin(t * 11 + j) * 8],
              ],
              INK,
              7
            );
            ell(c, x, -38 + j * 13, 4, 4, '#899e90');
          }
        ell(c, 0, -39, 29, 23, '#465762', INK, 3);
        for (const x of [0, 14]) ell(c, x, -42, 6, 6, '#f65453', INK, 2);
      }
      if (e.telegraph) text(c, '!', 0, -98, 25, '#ffbd48', 'center');
      c.restore();
    }
    _ride(c, v, occupied) {
      const k = v.type,
        t = this.time,
        s = v.dir || 1,
        boost = v.boost > 0;
      c.save();
      c.translate(v.x, v.y);
      c.scale(s, 1);
      if (k === 'boat') {
        poly(
          c,
          [
            [-81, -40],
            [97, -49],
            [60, -4],
            [-63, 0],
          ],
          '#c56245',
          INK,
          4
        );
        line(
          c,
          [
            [-62, -20],
            [65, -27],
          ],
          '#fff1aa',
          5
        );
        for (let j = 0; j < 7; j++) ell(c, -58 - j * 8, -6 + Math.sin(t * 9 + j) * 6, 11, 4, '#bcecffaa');
      } else if (k === 'walker') {
        for (const d of [-1, 1]) {
          const u = t * 10 + d * 1.57,
            y = occupied ? Math.max(0, Math.sin(u)) * 16 : 0,
            x = 32 * d + (occupied ? Math.cos(u) * 15 : 0);
          pipe(
            c,
            [
              [d * 20, -66],
              [x + 12, -40 - y],
              [x, -10 - y],
            ],
            12,
            '#ac9c75'
          );
          plate(c, x - 17, -15 - y, 37, 14, '#5d6d5d');
        }
      } else {
        for (const x of [-47, 48]) this._arrivalWheel(c, x, -21, k === 'jeep' ? 25 : 20, n(v.trackTime) * 7);
        if (k === 'forklift') {
          pipe(
            c,
            [
              [67, -15],
              [67, -121],
            ],
            9,
            '#8f754a'
          );
          const y = boost ? -73 : -13;
          pipe(
            c,
            [
              [68, y - 23],
              [68, y],
              [127, y],
            ],
            7,
            '#c89a46'
          );
        }
      }
      const color = { jeep: '#8b9a62', boat: '#588698', walker: '#a57642', forklift: '#d5a338' }[k];
      plate(c, -62, k === 'walker' ? -88 : -64, 124, k === 'walker' ? 49 : 32, color);
      stripes(c, -58, -49, 66, 10);
      if (k === 'jeep' || k === 'forklift')
        line(
          c,
          [
            [-41, -63],
            [-31, -107],
            [18, -107],
            [38, -65],
          ],
          INK,
          6
        );
      if (occupied) {
        this._face(c, 'ted', 0, -89 - n(v.boarding) * 66, 45, 48, boost ? -0.24 : Math.sin(t * 4) * 0.05);
        c.save();
        c.translate(15, -64);
        c.rotate(Math.atan2(v.aim.y, v.aim.x * s));
        this._gun(c, root.METAL_VEHICLES[k].gun, v.fireFlash, true, 60, v.shotTime, v.shotCycle);
        c.restore();
      } else text(c, '▼', 0, -139 + Math.sin(t * 4) * 6, 24, '#ffdb6f', 'center');
      if (v.hp < v.maxHp * 0.6)
        for (let i = 0; i < 4; i++) ell(c, -48 - i * 7, -71 - ((t * 53 + i * 18) % 59), 9, 12, '#38363499');
      c.restore();
    }
    _machine(c, b, t) {
      const k = b.family,
        hit = b.hurt > 0,
        hot = b.weakOpen,
        red = hot ? '#ffdd70' : '#ff694c';
      const sea = k === 'frigate' || k === 'patrol',
        ice = k === 'titan' || k === 'blower',
        rail = k === 'engine' || k === 'railgun';
      const color = sea ? '#446879' : ice ? '#78a7c2' : rail ? '#494d63' : k === 'napf' ? '#783c43' : '#b78946';
      const arm = (x, y, toX, toY, claw = true) => {
        const elbow = (x + toX) * 0.5;
        pipe(
          c,
          [
            [x, y],
            [elbow, y - 53],
            [toX, toY],
          ],
          19,
          color
        );
        for (const [u, v] of [
          [x, y],
          [elbow, y - 53],
          [toX, toY],
        ]) {
          ell(c, u, v, 13, 13, '#515a59', INK, 3);
          bolt(c, u, v, 6);
        }
        if (claw)
          for (const s of [-1, 1])
            line(
              c,
              [
                [toX, toY],
                [toX + s * 26, toY + 22],
                [toX + s * 15, toY + 46],
              ],
              '#b8b6a3',
              10
            );
      };
      const action = b.state === 'attack' ? Math.sin((Math.PI * b.timer) / b.duration) : 0;
      const intact = (name) => !b.parts?.some((q) => q.name === name && q.hp <= 0);
      if (k === 'patrol') {
        // Shallow planing hull and a single forward turret.
        poly(
          c,
          [
            [-140, -68],
            [-48, -58],
            [113, -58],
            [96, -13],
            [-53, -4],
          ],
          '#326574',
          INK,
          4
        );
        line(
          c,
          [
            [-101, -49],
            [-45, -32],
            [102, -41],
          ],
          '#f5af46',
          8
        );
        for (let x = -30; x < 98; x += 36) ell(c, x, -32, 8, 8, '#273e49', '#86abb4', 2);
        poly(
          c,
          [
            [-27, -60],
            [-9, -132],
            [55, -132],
            [83, -60],
          ],
          '#93a59b',
          INK,
          4
        );
        poly(
          c,
          [
            [-13, -113],
            [42, -113],
            [49, -90],
            [-20, -90],
          ],
          '#263d4b',
          INK,
          2
        );
        line(
          c,
          [
            [9, -113],
            [5, -90],
          ],
          '#93a59b',
          4
        );
        if (intact('Radar')) {
          line(
            c,
            [
              [-34, -116],
              [-38, -184],
            ],
            INK,
            5
          );
          ell(c, -38, -178, 15 + Math.cos(3 * t) * 9, 6, '#abc0ba', INK, 2);
          ell(c, 29, -140, 9, 8, Math.sin(5 * t) > 0 ? '#ff8e5e' : '#97382e', INK, 2);
        }
        if (intact('Bugkanone')) {
          ell(c, -62, -72, 24, 21, '#8b9594', INK, 3);
          for (const y of [-91, -78])
            pipe(
              c,
              [
                [-67, y],
                [-139 + 8 * action, y - 17],
              ],
              8,
              '#586b77'
            );
        }
        for (let j = 0; j < 10; j++) ell(c, -101 + j * 25, Math.sin(j + t * 4) * 5, 20, 6, '#b1ecf2bb');
      } else if (k === 'titan') {
        // The refrigeration plant walks on four hydraulic feet. Its drive
        // glows for the same overheat interval as the damage model.
        const boiling = b.overheat > this._lastGame?.time,
          glow = boiling ? '#ff7844' : '#8deeff';
        for (let j = -1.5; j < 2; j++) {
          const x = j * 61,
            step = action * Math.max(0, Math.sin(t * 8 + j * 3)) * 22;
          pipe(
            c,
            [
              [x, -87],
              [x - 12, -53 - step],
              [x, -21 - step],
            ],
            20,
            '#7997a9'
          );
          plate(c, x - 25, -22 - step, 54, 21, '#344d64');
          stripes(c, x - 23, -20 - step, 50, 7, '#efb64d');
        }
        rounded(c, -112, -198, 223, 135, 22, '#345571', INK, 5);
        poly(
          c,
          [
            [-125, -197],
            [-95, -234],
            [95, -234],
            [124, -191],
            [99, -171],
            [-105, -171],
          ],
          '#a5cbd3',
          INK,
          4
        );
        for (let x = -93; x <= 98; x += 31)
          poly(
            c,
            [
              [x - 9, -174],
              [x + 8, -174],
              [x + 1, -142 + Math.sin(x) * 12],
            ],
            '#dcffff',
            '#638c9a',
            1
          );
        if (intact('Tank'))
          for (const x of [80, 110]) {
            rounded(c, x, -194, 23, 123, 9, '#648a98', INK, 3);
            rect(c, x + 6, -178, 11, 87, glow);
          }
        for (const x of [-57, 30]) {
          ell(c, x, -114, 42, 42, '#182e46', '#8cb6be', 5);
          star(c, x, -114, 37, 13, glow, 7, t * (boiling ? 9 : 3) + x);
          ell(c, x, -114, 12, 12, '#567683', INK, 3);
        }
        pipe(
          c,
          [
            [20, -220],
            [-54, -220],
            [-84, -200],
            [-161 + 9 * action, -200],
          ],
          23,
          '#668b9b'
        );
        for (let j = 0; j < 4; j++) plate(c, -155 + j * 14, -217, 7, 34, glow);
        plate(c, -46, -164, 95, 26, '#132d41');
        text(c, boiling ? 'HEISS' : '−40 °C', 1, -151, 17, glow, 'center');
        if (boiling)
          for (let i = 0; i < 6; i++) {
            const u = (t + i / 6) % 1;
            ell(c, 63 + u * 35, -233 - u * 78, 8 + u * 15, 9 + u * 12, 'rgba(220,245,251,' + (0.62 - u * 0.55) + ')');
          }
      } else if (sea) {
        poly(
          c,
          [
            [-190, -79],
            [157, -71],
            [117, -4],
            [-117, -1],
          ],
          color,
          INK,
          4
        );
        line(
          c,
          [
            [-144, -24],
            [130, -24],
          ],
          '#dc8456',
          10
        );
        for (let j = -4; j <= 4; j++) ell(c, j * 28, -52, 7, 7, '#f4c784', INK, 2);
        plate(c, -65, -129, 146, 50, '#859a9e');
        plate(c, -32, -165, 90, 38, color);
        for (const x of [-22, 4, 30]) rect(c, x, -155, 15, 12, '#9afcf8', INK, 2);
        if (intact('Radar')) {
          pipe(
            c,
            [
              [18, -163],
              [18, -246],
            ],
            7,
            '#7f9499'
          );
          ell(c, 18, -235, 26 + Math.sin(t * 2) * 14, 8, '#98a9ac', INK, 3);
        }
        if (intact('Heck')) {
          plate(c, 79, -200, 39, 121, '#617781');
          rect(c, 79, -193, 39, 17, '#a33f38');
        }
        for (const u of [-121, 94]) {
          if (u < 0 && !intact('Bugkanone')) continue;
          ell(c, u, -84, 28, 21, '#617878', INK, 3);
          pipe(
            c,
            [
              [u, -91],
              [u - 67, -108 - action * 26],
            ],
            10,
            '#798986'
          );
        }
        for (let j = 0; j < 10; j++) ell(c, -151 + j * 32, Math.sin(j + t * 3) * 6, 24, 5, '#aee3e2aa');
      } else if (rail) {
        for (let j = 0; j < 5; j++) this._arrivalWheel(c, -105 + j * 52, -29, 29, t * 2);
        plate(c, -130, -59, 260, 21, '#8f5742');
        rounded(c, -123, -151, 241, 96, 35, color, INK, 4);
        if (k === 'engine') {
          plate(c, 28, -211, 100, 149, color);
          plate(c, 41, -190, 70, 51, '#eabb70');
          poly(
            c,
            [
              [-99, -151],
              [-108, -227],
              [-56, -227],
              [-66, -151],
            ],
            '#303b48',
            INK,
            4
          );
          for (let i = 0; i < 6; i++) {
            const u = (t * 0.5 + i / 6) % 1;
            ell(c, -79 + u * 91, -230 - u * 69, 14 + u * 23, 14 + u * 12, '#686a7688');
          }
          arm(61, -129, -139 - action * 60, -110 + action * 51);
        } else {
          ell(c, 25, -142, 69, 40, '#62687b', INK, 4);
          pipe(
            c,
            [
              [25, -149],
              [-157, -185 - action * 23],
            ],
            26,
            '#7d7f7e'
          );
        }
        for (let j = 0; j < 4; j++) rect(c, -109 + j * 31, -122, 17, 37, '#252d37', INK, 2);
        ell(c, -122, -99, 15, 18, '#ffdf76', INK, 3);
      } else if (k === 'napf') {
        for (const s of [-1, 1]) {
          pipe(
            c,
            [
              [s * 49, -101],
              [s * 81, -57],
              [s * 65, -22],
            ],
            35,
            '#918981'
          );
          plate(c, s * 70 - 36, -35, 78, 35, color);
          stripes(c, s * 70 - 31, -18, 68, 9);
        }
        poly(
          c,
          [
            [-115, -201],
            [100, -201],
            [68, -78],
            [0, -52],
            [-73, -78],
          ],
          color,
          INK,
          5
        );
        for (const s of [-1, 1])
          arm(s * 75, -157, s * (127 + 21 * Math.sin(t * 3 + s)) - action * 65, -92 + Math.sin(t * 2 + s) * 32);
        plate(c, -55, -248, 110, 67, '#454758');
        for (const s of [-1, 1])
          poly(
            c,
            [
              [s * 49, -235],
              [s * 57, -280],
              [s * 14, -244],
            ],
            color,
            INK,
            4
          );
        rect(c, -44, -229, 88, 17, '#161c28', INK, 2);
        line(
          c,
          [
            [-35, -223],
            [0, -216],
            [33, -224],
          ],
          red,
          5
        );
        if (b.phase === 1) plate(c, -63, -175, 126, 97, '#74767b');
        else {
          ell(c, 0, -121, 52, 52, '#232434', '#d29067', 6);
          star(c, 0, -121, b.phase === 4 ? 50 : 36, 24, red, 11, t);
          ell(c, 0, -121, 18, 18, '#fff4c6');
        }
        text(c, '0', 0, -198, 22, '#ffb978', 'center');
      } else if (k === 'martin') {
        for (const u of [-72, 72]) {
          pipe(
            c,
            [
              [u, -73],
              [u, -20],
            ],
            18,
            '#7f7452'
          );
          plate(c, u - 29, -24, 57, 23, '#986748');
        }
        ell(c, 0, -66, 128, 42, '#e8983c', INK, 4);
        rounded(c, -126, -116, 252, 43, 18, '#693732', INK, 4);
        for (let j = -4; j <= 4; j++) ell(c, j * 26, -124, 25, 13, '#89b73f', INK, 2);
        ell(c, 0, -146, 127, 41, '#e9a951', INK, 4);
        for (let j = -4; j <= 4; j++) ell(c, j * 23, -164 + Math.sin(j) * 8, 5, 2, '#fff7b7');
        this._face(c, 'martin', 14, -209, 83, 83, action * 0.33);
        arm(-105, -98, -151, -84 + action * 37);
      } else {
        if (k !== 'press3000') this._tracks(c, -113, -44, 229, t, b.state === 'attack');
        plate(c, -94, -98, 191, 60, color);
        stripes(c, -88, -62, 176, 13);
        if (k === 'press3000') {
          plate(c, -119, -212, 242, 33, '#68838a');
          for (const u of [-105, 104]) plate(c, u - 8, -185, 18, 188, '#68838a');
          for (let j = -1; j <= 1; j++) {
            const y = -139 + Math.sin(t * 4 + j * 2) * 37;
            pipe(
              c,
              [
                [j * 62, -184],
                [j * 62, y],
              ],
              17,
              '#97aba8'
            );
            plate(c, j * 62 - 26, y, 52, 24, '#9d9675');
            stripes(c, j * 62 - 24, y + 14, 48, 8);
          }
          arm(93, -172, -142, -119 + action * 55);
        } else {
          plate(c, -36, -164, 123, 83, color);
          plate(c, -23, -153, 72, 44, ice ? '#cceeff' : '#40524a');
          if (k === 'forkKing') {
            pipe(
              c,
              [
                [-91, -17],
                [-91, -187],
              ],
              14,
              '#ded4a3'
            );
            const y = -13 - action * 87;
            pipe(
              c,
              [
                [-96, y - 56],
                [-96, y],
                [-200, y],
              ],
              10,
              '#c18d51'
            );
            this._face(c, 'martin', 12, -137, 49, 49);
          } else if (k === 'digger') {
            arm(16, -112, -152 - action * 54, -101 + action * 47, false);
            poly(
              c,
              [
                [-158 - action * 54, -104 + action * 47],
                [-119 - action * 54, -47 + action * 47],
                [-205 - action * 54, -47 + action * 47],
              ],
              '#de9f3b',
              INK,
              3
            );
          } else if (ice) {
            const r = 56;
            ell(c, -84, -71, r, r, '#2b465c', '#c8e6ec', 5);
            star(c, -84, -71, r - 6, 17, '#89c5d4', 9, t * 5);
            ell(c, -84, -71, 16, 16, red, INK, 3);
            pipe(
              c,
              [
                [42, -142],
                [43, -202],
                [-89, -202],
              ],
              23,
              '#a6c1d1'
            );
            if (intact('Antrieb')) for (let j = 0; j < 4; j++) rect(c, 56, -147 + j * 10, 20, 5, '#334d5c');
          }
        }
      }
      if (hit) star(c, -71, -102, 34, 9, '#fff2a3', 9, t);
    }
    _parts(c, b, t) {
      if (b.family === 'lara') {
        for (const x of [-97, 97]) {
          plate(c, x - 16, -19, 32, 15, '#4a6d67');
          poly(
            c,
            [
              [x - 11, -3],
              [x, 24 + Math.sin(t * 17) * 7],
              [x + 10, -3],
            ],
            '#94ffed',
            '#326981',
            1
          );
        }
      }
      if (b.family === 'diana' && b.phase > 1)
        for (const s of [-1, 1]) {
          const y = -91 + Math.sin(t * 3 + s * 1.5) * 47,
            x = s * 144 - 16 * Math.sin(t * 3 + s);
          pipe(
            c,
            [
              [s * 61, -133],
              [s * 99, -193],
              [x, y],
            ],
            16,
            '#ad7f58'
          );
          this._face(c, s < 0 ? 'handL' : 'handR', x, y - 28, 39, 67, s * 0.21);
        }
      if (b.phaseGuard) {
        ell(c, 0, -97, 145, 117, '#87e2ff18', '#bcf6ff', 3);
        text(c, 'SCHUTZ', 0, -215, 16, '#cbffff', 'center');
      }
      if (b.family === 'lara' && b.parts?.some((q) => q.hp > 0)) ell(c, 0, -96, 164, 136, '#78fcfa17', '#8dfbf0', 3);
      for (const q of b.parts || []) {
        if (q.hp <= 0) {
          ell(c, q.x, q.y, 16, 16, '#20282a', '#a8784d', 2);
          for (let i = 0; i < 3; i++)
            line(
              c,
              [
                [q.x - 9 + i * 8, q.y],
                [q.x - 3 + i * 8, q.y + 13 + i * 5],
              ],
              i ? '#c97244' : '#aaa788',
              3
            );
          continue;
        }
        ell(c, q.x, q.y, 17, 17, '#313936', '#e9b15e', 3);
        ell(c, q.x, q.y, 9 + Math.sin(t * 4) * 1.5, 9, '#ff8062', INK, 2);
        bolt(c, q.x, q.y, 4);
      }
    }

    constructor(surface, images = {}) {
      this.canvas = surface;
      this.ctx = surface.getContext('2d', { alpha: false });
      this.images = images;
      this.time = 0;
      this._particlePool = [];
      this.particles = [];
      this.bursts = [];
      this.floaters = [];
      this.ghosts = [];
      this.shake = 0;
      this.flash = 0;
      this._catStride = 0;
      this._tankStride = 0;
      this.reducedMotion = false;
      this.photos = {};
      this._portraits = new Map();
      this._cards = new Map();
      this._backgrounds = new Map();
      this._worldTiles = new Map();
      this._worldMaps = new Map();
      this._worldTileLimit = 10;
      this._lastGame = null;
      this._makePhotos();
      this.resize();
    }
    resize() {
      const r = this.canvas.getBoundingClientRect
        ? this.canvas.getBoundingClientRect()
        : { width: this.canvas.width, height: this.canvas.height };
      this.width = Math.max(1, n(r.width, 960));
      this.height = Math.max(1, n(r.height, 540));
      this.viewWidth = clamp((this.width / this.height) * 540, 600, 1280);
      this.viewHeight = 540;
      this.scale = Math.min(this.width / this.viewWidth, this.height / 540);
      this.offsetX = (this.width - this.viewWidth * this.scale) / 2;
      this.offsetY = (this.height - 540 * this.scale) / 2;
      this.dpr = Math.min(2, n(root.devicePixelRatio, 1));
      const w = Math.round(this.width * this.dpr),
        h = Math.round(this.height * this.dpr);
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      return { width: this.width, height: this.height, viewWidth: this.viewWidth, viewHeight: 540 };
    }

    // ORIGINAL_FOTOS: runtime crops only, original asset files are never modified.
    _makePhotos() {
      this.photos.lara = this.images.lara;
      for (const key of Object.keys(PHOTO)) {
        const src = this.images[key.startsWith('hand') ? 'diana' : key];
        if (!src) continue;
        const def = PHOTO[key],
          [x, y, w, h] = def.r,
          out = canvas(w + 24, h + 24),
          c = out.getContext('2d');
        c.translate(12 - x, 12 - y);
        path(c, def.p);
        c.strokeStyle = INK;
        c.lineWidth = 16;
        c.lineJoin = 'round';
        c.stroke();
        c.save();
        c.clip();
        c.drawImage(src, 0, 0);
        c.restore();
        this.photos[key] = out;
      }
      if (this.images.martin) {
        const out = canvas(536, 536),
          c = out.getContext('2d');
        ell(c, 268, 268, 265, 265, INK);
        c.drawImage(this.images.martin, 12, 12, 512, 512);
        this.photos.martin = out;
      }
    }
    _face(c, id, x, y, w, h, rotation = 0) {
      const img = this.photos[id];
      if (!img) return;
      c.save();
      c.translate(x, y);
      c.rotate(rotation);
      c.imageSmoothingEnabled = true;
      c.drawImage(img, -w / 2, -h / 2, w, h);
      c.restore();
    }
    portrait(id, size = 96) {
      size = clamp(Math.round(size), 16, 512);
      const key = id + ':' + size;
      if (this._portraits.has(key)) return this._portraits.get(key);
      const out = canvas(size, size),
        c = out.getContext('2d');
      const ratios = { ted: 0.96, martin: 1, diana: 0.68, lara: 0.86 },
        w = size * (ratios[id] || 1) * 0.95,
        h = size * 0.95;
      if (!this.photos[id] && root.METAL_BOSSES[id] && id !== 'squad') {
        c.save();
        c.translate(size * 0.5, size * 0.87);
        c.scale(size / 370, size / 370);
        this._machine(c, { family: id, phase: 1 }, 0);
        c.restore();
      } else this._face(c, id === 'squad' ? 'lara' : id, size / 2, size / 2, w, h, 0);
      const uri = out.toDataURL('image/png');
      this._portraits.set(key, uri);
      return uri;
    }
    missionCard(id, width = 480, height = 240) {
      const key = id + ':' + width + ':' + height;
      if (this._cards.has(key)) return this._cards.get(key);
      const out = canvas(width, height),
        c = out.getContext('2d'),
        world = this._worldFor(id),
        cam = root.METAL_WORLD.definitions[id].card;
      c.save();
      c.scale(width / 960, height / 540);
      this._horizon(c, id, cam, 960);
      this._ground(c, id, cam, 960);
      c.save();
      c.translate(-cam, 0);
      this._worldDecor(c, id, cam, 960, { world, cameraX: cam, arrivals: [] }, world);
      this._dynamicWorld(c, { world }, cam, 960);
      for (const q of world?.ramps || []) if (q.x2 > cam && q.x1 < cam + 960) this._ramp(c, q, id);
      for (const q of world?.platforms || []) if (q.x + q.w > cam && q.x < cam + 960) this._platform(c, q, id);
      c.restore();
      const family = root.METAL_WORLD.definitions[id].boss;
      this._boss(
        c,
        { family, x: 780, y: 420, phase: 1, hp: 1, maxHp: 1, telegraph: 0, state: 'idle', attack: '', timer: 0 },
        0,
        true
      );
      this._ted(
        c,
        {
          x: 230,
          y: 420,
          vx: 0,
          vy: 0,
          facing: 1,
          aim: { x: 1, y: 0 },
          weapon: 'mg',
          grounded: true,
          animTime: 0,
          invulnerable: 0,
        },
        0
      );
      c.restore();
      const uri = out.toDataURL('image/png');
      this._cards.set(key, uri);
      return uri;
    }

    event(e) {
      if (!e || !e.type) return;
      const x = n(e.x, this._lastGame?.player?.x || 0),
        y = n(e.y, this._lastGame?.player?.y || GROUND) - (e.type === 'jump' || e.type === 'land' ? 0 : 0);
      if (e.type === 'bonus') this.floaters.push({ x, y, text: e.label, color: '#ffdc6a', life: 1.5, max: 1.5 });
      if (e.type === 'start' || e.type === 'restore') {
        this.particles = [];
        this.bursts = [];
        this.floaters = [];
        this.ghosts = [];
        this.shake = 0;
        this.flash = 0;
        this._catStride = 0;
        this._tankStride = 0;
        return;
      }
      if (e.type === 'explosion') {
        const size = clamp(n(e.size, 45), 14, 155);
        this.bursts.push({ x, y, kind: 'explosion', life: 0.5, max: 0.5, size, seed: Math.random() * 100 });
        this._scatter(x, y, Math.min(22, Math.ceil(size * 0.25)), '#ffbb42', 'spark', size * 0.08);
        this._scatter(x, y, 7, '#536456', 'debris', size * 0.06);
        this.shake = Math.max(this.shake, size * 0.09);
        this.flash = Math.max(this.flash, 0.065);
      } else if (e.type === 'enemyShoot') {
        this.bursts.push({ x, y, kind: 'muzzle', life: 0.095, max: 0.095, size: 12 });
      } else if (e.type === 'hit') {
        const shield = e.blocked || e.material === 'shield',
          metal = e.material === 'metal' || e.target === 'boss',
          glass = e.material === 'glass',
          wood = e.material === 'wood',
          weak = !!e.weakpoint;
        if (!shield && ['arc', 'acid', 'ice', 'charge', 'mini', 'food', 'plasma'].includes(e.weapon))
          this._scatter(x, y, 5, root.METAL_WEAPONS[e.weapon].color, 'star', 2.4);
        this._scatter(
          x,
          y,
          weak ? 11 : shield ? 7 : e.target === 'player' ? 9 : 5,
          weak ? '#fff5ac' : shield ? '#b8f6ff' : metal ? '#ffd786' : glass ? '#c7f9ff' : '#edbc82',
          wood || glass ? 'debris' : 'spark',
          weak ? 4.5 : shield ? 3.6 : 2.5
        );
        if (shield || weak || metal)
          this.bursts.push({
            x,
            y,
            kind: weak ? 'weakpoint' : shield ? 'ricochet' : 'armor',
            life: weak || shield ? 0.23 : 0.15,
            max: weak || shield ? 0.23 : 0.15,
            size: weak ? 24 : shield ? 22 : 11,
            side: e.side,
          });
        if (e.target === 'player') {
          this.shake = Math.max(this.shake, 5);
          this.bursts.push({ x, y: y - 25, kind: 'hurt', life: 0.3, max: 0.3, size: 45 });
        } else if (weak) this.shake = Math.max(this.shake, 1.5);
      } else if (e.type === 'shoot') {
        const aim = { x: n(e.dx, 1), y: n(e.dy) },
          side = e.facing || 1;
        if (['pistol', 'mg', 'shotgun'].includes(e.weapon) && !e.vehicle) {
          this.particles.push({
            x: x - aim.x * 22,
            y: y - aim.y * 22,
            vx: -side * (25 + Math.random() * 30) - aim.y * 50,
            vy: -90 - Math.random() * 35,
            life: 0.48,
            max: 0.48,
            size: e.weapon === 'shotgun' ? 6 : 3.5,
            color: e.weapon === 'shotgun' ? '#d7874b' : '#d4be77',
            kind: 'casing',
            rot: 0,
            spin: side * 13,
          });
        }
        if (e.weapon === 'rocket') {
          this._scatter(x - aim.x * 23, y - aim.y * 23, 5, '#bbb79b', 'smoke', 1.4);
          this.shake = Math.max(this.shake, e.vehicle ? 3.2 : 1.8);
        }
        if (e.weapon === 'shotgun') this.shake = Math.max(this.shake, 1.4);
      } else if (e.type === 'arrivalStart') {
        if (['truck', 'forklift', 'command'].includes(e.kind)) this._scatter(x, y - 5, 6, '#b4ab86', 'dust', 1.2);
      } else if (e.type === 'arrivalOpen') {
        this._scatter(x, y - 2, 4, '#b9b59b', 'dust', 0.8);
      } else if (e.type === 'enemyLand') {
        this._scatter(x, y - 2, 6, '#b7ab85', 'dust', 1.5);
      } else if (e.type === 'jump' || e.type === 'land') {
        this._scatter(x, y - 2, e.type === 'land' ? 7 : 4, '#b7ab85', 'dust', 1.5);
      } else if (e.type === 'nova') {
        this.bursts.push({ x, y: y - 35, kind: 'nova', life: 0.7, max: 0.7, size: 210 });
        this._scatter(x, y - 35, 24, '#eee8ad', 'star', 9);
        this.shake = 9;
        this.flash = 0.09;
      } else if (e.type === 'pickup' || e.type === 'rescue') {
        this._scatter(x, y - 20, 7, '#fce6a5', 'star', 2.5);
        const wp = root.METAL_WEAPONS?.[e.weapon];
        const label =
          e.type === 'rescue'
            ? 'GERETTET!'
            : wp?.name ||
              {
                heal: 'FUTTER +',
                ammo: 'MUNITION +',
                grenade: 'DOSEN +',
                shield: 'SCHUTZ',
                nova: 'MIAU +',
                overdrive: 'OVERDRIVE!',
              }[e.pickup] ||
              'VERSORGUNG';
        this.floaters.push({ x, y: y - 55, text: label, color: '#fff0af', life: 1.5, max: 1.5 });
      } else if (e.type === 'bossDefeat') {
        this._scatter(x, y, 38, '#a6aa8d', 'debris', 12);
        this.bursts.push({ x, y, kind: 'explosion', life: 1.1, max: 1.1, size: 150, seed: 1 });
        this.shake = 12;
      } else if (e.type === 'enemyDown') {
        const knock = x >= n(this._lastGame?.player?.x) ? 1 : -1;
        this.ghosts.push({
          x,
          y: y + 40,
          family: e.family,
          role: e.role,
          dir: -knock,
          vx: knock * 80,
          vy: -160,
          life: 0.68,
          max: 0.68,
        });
        this._scatter(x, y, 7, '#baae7f', 'dust', 2);
      } else if (e.type === 'propBreak') {
        this._scatter(x, y, 12, e.kind === 'barrel' ? '#9e7852' : '#b6a06b', 'debris', 3);
      } else if (e.type === 'hazardImpact') {
        this._scatter(x, GROUND - 3, 10, '#c1ad7c', 'dust', 3);
        this.shake = Math.max(this.shake, 5);
      } else if (e.type === 'shieldBreak') {
        this.bursts.push({ x, y, kind: 'nova', life: 0.35, max: 0.35, size: 65 });
        this._scatter(x, y, 8, '#d8e6b3', 'star', 4);
      } else if (e.type === 'bossPhase') {
        this._scatter(x, y, 16, '#b5b69d', 'debris', 6);
        this.shake = 6;
      } else if (e.type === 'vehicleEnter') {
        this._scatter(x, y, 8, '#bcaf7c', 'dust', 3);
      }
      if (this.particles.length > 260) this.particles.splice(0, this.particles.length - 260);
      if (this.bursts.length > 28) this.bursts.splice(0, this.bursts.length - 28);
      if (this.floaters.length > 8) this.floaters.splice(0, this.floaters.length - 8);
      if (this.ghosts.length > 14) this.ghosts.splice(0, this.ghosts.length - 14);
    }
    _scatter(x, y, count, color, kind, force) {
      for (let i = 0; i < count; i++) {
        const a = i * 2.399963 + Math.random() * 0.5,
          spd = (16 + Math.random() * 23) * force,
          life = 0.28 + Math.random() * 0.45;
        this.particles.push(
          Object.assign(this._particlePool.pop() || {}, {
            x,
            y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - force * 15,
            life,
            max: life,
            size: kind === 'dust' ? 4 + Math.random() * 7 : 2 + Math.random() * 4,
            color,
            kind,
            rot: a,
            spin: (Math.random() - 0.5) * 15,
          })
        );
      }
    }
    _effects(dt) {
      for (const g of this.ghosts) {
        g.life -= dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.vy += 600 * dt;
      }
      this.ghosts = this.ghosts.filter((g) => g.life > 0);
      for (const p of this.particles) {
        p.life -= dt;
        if (!this.reducedMotion) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += p.kind === 'smoke' ? -34 * dt : p.kind === 'dust' ? 30 * dt : 410 * dt;
          p.rot += p.spin * dt;
          if (p.kind === 'smoke') p.size += dt * 10;
        }
      }
      for (let j = this.particles.length - 1; j >= 0; j--)
        if (this.particles[j].life <= 0) {
          const p = this.particles.splice(j, 1)[0];
          if (this._particlePool.length < 240) this._particlePool.push(p);
        }
      for (const list of [this.bursts, this.floaters]) {
        for (const p of list) p.life -= dt;
        for (let i = list.length - 1; i >= 0; i--) if (list[i].life <= 0) list.splice(i, 1);
      }
      this.shake = Math.max(0, this.shake - dt * 35);
      this.flash = Math.max(0, this.flash - dt);
    }

    render(game, dt = 0, options = {}) {
      if (!game) return;
      dt = game.paused ? 0 : clamp(n(dt), 0, 0.06);
      this.time += dt;
      this.reducedMotion = !!options.reducedMotion;
      this._effects(dt);
      this._lastGame = game;
      const c = this.ctx,
        cam = n(game.cameraX),
        id = game.mission?.id || 'burgerhof',
        world = this._worldFor(id, game);
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      rect(c, 0, 0, this.width, this.height, '#111e1a');
      c.save();
      c.translate(this.offsetX, this.offsetY);
      c.scale(this.scale, this.scale);
      c.beginPath();
      c.rect(0, 0, this.viewWidth, 540);
      c.clip();
      const shake = this.reducedMotion ? 0 : this.shake;
      c.save();
      c.translate(Math.sin(this.time * 71) * shake * 0.6, Math.cos(this.time * 83) * shake * 0.45);
      const width = game.viewWidth,
        zoom = game.zoom || 1,
        cy = game.cameraY || 0;
      c.scale(zoom, zoom);
      this._horizon(c, id, cam, width);
      rect(c, 0, 420, width, 540 / zoom, WORLD_PALETTE[id].floor);
      c.save();
      c.translate(-cam, -cy);
      this._worldDecor(c, id, cam, width, game, world);
      this._dynamicWorld(c, game, cam, width);
      for (const p of game.ramps || world?.ramps || [])
        if (p.x2 > cam - 70 && p.x1 < cam + (game.viewWidth || this.viewWidth) + 70) this._ramp(c, p, id);
      for (const p of game.platforms || [])
        if (!p.gone && p.x + p.w > cam - 70 && p.x < cam + (game.viewWidth || this.viewWidth) + 70)
          this._platform(c, p, id);
      for (const p of game.solids || world?.solids || [])
        if (p.x + p.w > cam - 70 && p.x < cam + (game.viewWidth || this.viewWidth) + 70) this._worldSolid(c, p, id);
      this._arrivals(c, game, false);
      for (const p of game.props || []) if (Math.abs(p.x - (cam + width / 2)) < width / 2 + 145) this._object(c, p);
      this._hazards(c, game, false);
      for (const p of game.pickups || [])
        if (
          (p.y <= 420 || game.player.underground) &&
          p.x > cam - 60 &&
          p.x < cam + (game.viewWidth || this.viewWidth) + 60
        )
          this._pickup(c, p);
      if (
        game.vehicle?.available &&
        !game.player?.vehicle &&
        game.vehicle.x >= cam - 140 &&
        game.vehicle.x < cam + width + 140
      )
        this._vehicle(c, game.vehicle, false);
      for (const e of game.enemies || [])
        if (
          !e.dead &&
          !e.hidden &&
          (e.routeId !== 'underground' || game.player.underground) &&
          e.x > cam - 130 &&
          e.x < cam + (game.viewWidth || this.viewWidth) + 130
        )
          this._enemy(c, e);
      this._arrivals(c, game, true);
      if (game.boss && game.boss.family !== 'squad') {
        this._boss(c, game.boss, cam);
        this._weakspot(c, game);
      }
      if (game.player) this._ted(c, game.player, dt);
      this._projectiles(c, game);
      this._hazards(c, game, true);
      this._drawEffects(c);
      this._sceneLabels(c, game);
      for (const f of game.fx || []) {
        const a = f.from,
          b = f.to;
        line(
          c,
          [
            [a.x, a.y - 42],
            [(a.x + b.x) / 2 - 9, (a.y + b.y) / 2 - 63],
            [b.x, b.y - 42],
          ],
          f.kind === 'arc' ? '#9ffaff' : '#a4ff99',
          4
        );
      }
      c.restore();
      this._weather(c, game, width, 540 / zoom);
      if (this.flash > 0 && !this.reducedMotion)
        rect(c, 0, 0, this.viewWidth, 540, 'rgba(255,241,186,' + Math.min(0.18, this.flash * 2) + ')');
      c.restore();
      if (options.mode === 'play' && !game.paused && (game.state === 'playing' || game.state === 'boss')) {
        c.save();
        c.scale(zoom, zoom);
        c.translate(-cam, -cy);
        if (options.grenadePreview) this._grenadeGuide(c, game);
        if (options.aimIndicator?.active) this._aimIndicator(c, game, options.aimIndicator);
        c.restore();
      }
      c.restore();
    }

    // SUCHANKER: SICHTBARE_VERSTAERKUNG — engine positions and phases drive every entrance.
    _arrivals(c, game, front) {
      const cam = n(game.cameraX);
      for (const a of game.arrivals || []) {
        if (a.state === 'done' || a.hidden || a.x < cam - 280 || a.x > cam + (game.viewWidth || this.viewWidth) + 280)
          continue;
        const x = n(a.x),
          y = n(a.y, GROUND),
          open = clamp(n(a.open), 0, 1),
          moving = a.state === 'approach' || a.state === 'depart',
          phase = n(a.wheelPhase),
          t = this.time;
        if (a.kind === 'door' && game.world) {
          this._worldDoor(c, a, front, game.world.id);
          continue;
        }
        c.save();
        c.translate(x, y);
        if (a.kind === 'door') {
          if (!front) {
            if (Number.isFinite(a.roofY)) {
              const ry = a.roofY - y;
              line(
                c,
                [
                  [-91, 0],
                  [-91, ry + 15],
                  [91, ry + 15],
                  [91, 0],
                ],
                '#526b55',
                9
              );
              line(
                c,
                [
                  [-89, ry + 57],
                  [-45, ry + 15],
                  [45, ry + 15],
                  [89, ry + 57],
                ],
                '#94a382',
                5
              );
              plate(c, -103, ry, 206, 16, '#657c64', '#c1c7a0');
              stripes(c, -97, ry + 7, 194, 7, '#c1a759');
              line(
                c,
                [
                  [91, ry + 20],
                  [91, -3],
                ],
                '#90a081',
                4
              );
              for (let yy = ry + 29; yy < -5; yy += 19)
                line(
                  c,
                  [
                    [82, yy],
                    [100, yy],
                  ],
                  '#bcc19b',
                  3
                );
            }
            ell(c, 0, 4, 74, 7, '#13282166');
            plate(c, -64, -145, 128, 145, '#506858', '#9ca98b');
            rect(c, -47, -130, 94, 130, '#10251e', INK, 3);
            const shutter = 129 * (1 - open);
            c.save();
            c.beginPath();
            c.rect(-46, -130, 92, 130);
            c.clip();
            for (let yy = -130; yy < -130 + shutter; yy += 10) {
              rect(c, -46, yy, 92, 8, '#879079', INK, 0.8);
              line(
                c,
                [
                  [-44, yy + 1],
                  [44, yy + 1],
                ],
                '#b6b798',
                1.5
              );
            }
            c.restore();
            if (open < 0.96) plate(c, -46, -130 + shutter - 8, 92, 9, '#565e45');
            this._sign(
              c,
              -52,
              -164,
              104,
              22,
              a.family === 'lara' ? 'KONTROLLE' : a.family === 'diana' ? 'WERKSTATT' : 'DEPOT',
              '#d3b363'
            );
            rect(c, -43, -1, 86, 5, '#b4b094');
            ell(c, 52, -133, 5, 5, open > 0.1 ? '#e9d173' : '#657b5d', INK, 1.5);
          } else {
            stripes(c, -60, -135, 10, 135, '#c3a851');
            stripes(c, 50, -135, 10, 135, '#c3a851');
            bolt(c, -55, -117);
            bolt(c, 55, -117);
          }
        } else if (a.kind === 'truck') {
          if (!front) {
            ell(c, 0, 5, 140, 11, '#13282160');
            this._arrivalWheel(c, -91, -19, 23, phase);
            this._arrivalWheel(c, 79, -19, 23, phase);
            plate(c, -137, -45, 272, 22, '#3d5142', '#9eac83');
            poly(
              c,
              [
                [-132, -46],
                [-132, -103],
                [-101, -127],
                [-52, -127],
                [-43, -45],
              ],
              '#8b8253',
              INK,
              3
            );
            poly(
              c,
              [
                [-122, -103],
                [-97, -120],
                [-63, -120],
                [-57, -86],
                [-123, -86],
              ],
              '#253f37',
              INK,
              3
            );
            line(
              c,
              [
                [-116, -101],
                [-93, -116],
                [-70, -116],
              ],
              '#a0b9a166',
              3
            );
            plate(c, -127, -80, 72, 31, '#79805a');
            rect(c, -132, -70, 12, 15, '#f3d185', INK, 2);
            rect(c, -121, -76, 7, 20, '#334a3c');
            plate(c, -42, -150, 172, 106, '#7b8b63', '#bcc297');
            rect(c, -36, -143, 160, 20, '#a88c4c', INK, 1.5);
            text(c, 'NASSFUTTER', 45, -133, 14, '#fff0b9', 'center');
            for (let i = 0; i < 8; i++) rect(c, 1 + i * 15, -115, 7, 62, '#465e4680');
            // Side exit and ramp correspond to the passengers' physical start position.
            rect(c, -38, -124, 59, 81, '#142b22', INK, 2);
            c.save();
            c.beginPath();
            c.rect(-38, -124, 59, 81);
            c.clip();
            plate(c, -38 - open * 58, -124, 59, 81, '#6c815a', '#adb98e');
            c.restore();
            if (open > 0.01) {
              const endX = -15 - 100 * open,
                endY = -43 + 43 * open;
              poly(
                c,
                [
                  [-27, -43],
                  [-3, -43],
                  [endX + 14, endY],
                  [endX - 14, endY],
                ],
                '#849075',
                INK,
                2
              );
              for (let i = 1; i < 5; i++) {
                const u = i / 5;
                line(
                  c,
                  [
                    [-27 + -100 * open * u, -43 + 43 * open * u],
                    [-3 + -100 * open * u, -43 + 43 * open * u],
                  ],
                  '#293f31',
                  2
                );
              }
            }
            pipe(
              c,
              [
                [116, -45],
                [116, -111],
                [124, -111],
              ],
              6,
              '#bec1a0'
            );
            rect(c, 126, -62, 7, 11, '#c86842', INK, 1);
            if (moving && !this.reducedMotion) {
              for (let i = 0; i < 3; i++) ell(c, 132 + i * 12, -47 - i * 6, 9 + i * 4, 5 + i * 3, '#9fa89155');
            }
          } else {
            line(
              c,
              [
                [-40, -43],
                [130, -43],
              ],
              '#b9bd93',
              4
            );
          }
        } else if (a.kind === 'forklift') {
          if (!front) {
            ell(c, 0, 4, 107, 9, '#13282166');
            this._arrivalWheel(c, -54, -18, 22, phase);
            this._arrivalWheel(c, 48, -16, 17, phase);
            poly(
              c,
              [
                [-73, -42],
                [-56, -76],
                [30, -76],
                [70, -50],
                [67, -24],
                [-68, -24],
              ],
              '#c49243',
              INK,
              3
            );
            plate(c, 12, -70, 55, 36, '#b48d44', '#e4bf70');
            stripes(c, 16, -58, 44, 10, '#dfbf67');
            line(
              c,
              [
                [-70, -28],
                [-70, -146],
                [-55, -146],
                [-55, -27],
              ],
              '#263e31',
              9
            );
            line(
              c,
              [
                [-69, -142],
                [-57, -142],
              ],
              '#c2c59a',
              4
            );
            line(
              c,
              [
                [-71, -42],
                [-119, -42],
              ],
              '#536b51',
              9
            );
            line(
              c,
              [
                [-119, -42],
                [-119, -49],
              ],
              '#99aa81',
              5
            );
            const lift = a.state === 'open' ? Math.sin(open * Math.PI) * 7 : 0;
            plate(c, -122, -75 - lift, 42, 31, '#9f8955', '#d5bc7a');
            text(c, 'F', -102, -58 - lift, 17, '#f5df94', 'center');
            rect(c, -30, -50, 31, 10, '#253f30', INK, 2);
            rect(c, -1, -77, 9, 32, '#3e5740', INK, 2);
            line(
              c,
              [
                [14, -67],
                [1, -87],
                [-9, -84],
              ],
              '#233c31',
              4
            );
            line(
              c,
              [
                [-43, -52],
                [-43, -131],
                [23, -131],
                [32, -66],
              ],
              '#6e805c',
              7
            );
            rect(c, -49, -139, 81, 10, '#c4a758', INK, 2);
            if (moving || a.state === 'open') {
              ell(c, 15, -146, 6, 6, '#f0bd51', INK, 2);
              if (!this.reducedMotion && Math.sin(t * 12) > 0) star(c, 15, -146, 12, 4, '#f5d88066', 4);
            }
            if (open > 0.01)
              line(
                c,
                [
                  [-15, -43],
                  [-110 * open - 15 * (1 - open), -43 * (1 - open)],
                ],
                '#87936c',
                6
              );
          } else {
            line(
              c,
              [
                [30, -127],
                [34, -58],
              ],
              '#acb185',
              4
            );
          }
        } else if (a.kind === 'command') {
          if (!front) {
            ell(c, 0, 5, 113, 9, '#13282166');
            this._arrivalWheel(c, -66, -16, 18, phase);
            this._arrivalWheel(c, 63, -16, 18, phase);
            plate(c, -98, -43, 196, 23, '#43695e', '#a5b69a');
            poly(
              c,
              [
                [-87, -44],
                [-74, -92],
                [-20, -104],
                [64, -104],
                [87, -76],
                [88, -44],
              ],
              '#537f70',
              INK,
              3
            );
            plate(c, 22, -91, 53, 37, '#32594d', '#83a98c');
            rect(c, 29, -84, 39, 20, '#1b3d31', INK, 2);
            line(
              c,
              [
                [32, -75],
                [40, -75],
                [45, -81],
                [50, -68],
                [56, -76],
                [65, -76],
              ],
              '#c8d98c',
              2
            );
            rect(c, -37, -98, 45, 55, '#1a3a2c', INK, 2);
            c.save();
            c.beginPath();
            c.rect(-37, -98, 45, 55);
            c.clip();
            plate(c, -37 - open * 44, -98, 45, 55, '#72957a');
            c.restore();
            line(
              c,
              [
                [71, -98],
                [78, -158],
              ],
              '#a5ba9b',
              3
            );
            ell(c, 78, -158, 5, 5, '#e7ce68', INK, 1.5);
            line(
              c,
              [
                [87, -79],
                [98, -132],
              ],
              '#8daa88',
              2
            );
            c.save();
            c.translate(48, -112);
            c.rotate(-0.15 + (moving ? Math.sin(t * 3) * 0.12 : 0));
            ell(c, 0, 0, 22, 7, '#88aa90', INK, 2);
            line(
              c,
              [
                [-19, 0],
                [0, 15],
                [19, 0],
              ],
              '#274d3c',
              2
            );
            line(
              c,
              [
                [0, 4],
                [0, 19],
              ],
              '#829e7d',
              4
            );
            c.restore();
            text(c, 'LARA', -63, -68, 13, '#e1dbab', 'center');
            stripes(c, -87, -38, 172, 8, '#c3ad61');
            if (open > 0.01)
              poly(
                c,
                [
                  [-28, -43],
                  [-2, -43],
                  [-110 * open - 15 * (1 - open) + 13, -43 * (1 - open)],
                  [-110 * open - 15 * (1 - open) - 13, -43 * (1 - open)],
                ],
                '#7e9c7a',
                INK,
                2
              );
          } else {
            line(
              c,
              [
                [-98, -22],
                [98, -22],
              ],
              '#aec09b',
              3
            );
          }
        }
        c.restore();
      }
    }
    _arrivalWheel(c, x, y, r, phase) {
      ell(c, x, y, r, r, '#263a31', INK, 3);
      ell(c, x, y, r * 0.66, r * 0.66, '#869775', INK, 2);
      ell(c, x, y, r * 0.22, r * 0.22, '#344f3d', INK, 1.5);
      for (let i = 0; i < 4; i++) {
        const a = n(phase) + (i * Math.PI) / 2;
        line(
          c,
          [
            [x + Math.cos(a) * r * 0.27, y + Math.sin(a) * r * 0.27],
            [x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56],
          ],
          '#b8c29d',
          2
        );
      }
    }

    // SUCHANKER: SCHAUPLAETZE — fixed architecture, bounded native Canvas tiles.
    _worldFor(id, game = null) {
      if (game?.world) return game.world;
      if (!root.METAL_WORLD?.build) return null;
      if (!this._worldMaps.has(id)) this._worldMaps.set(id, root.METAL_WORLD.build(id));
      return this._worldMaps.get(id);
    }
    _worldSky(id) {
      const key = 'v4-sky:' + id;
      if (this._backgrounds.has(key)) return this._backgrounds.get(key);
      const out = canvas(1728, 420),
        c = out.getContext('2d'),
        p = WORLD_PALETTE[id] || WORLD_PALETTE.burgerhof,
        g = c.createLinearGradient(0, 0, 0, 420);
      g.addColorStop(0, p.sky);
      g.addColorStop(1, p.haze);
      rect(c, 0, 0, 1728, 420, g);
      if (id === 'burgerhof') {
        ell(c, 1320, 91, 43, 43, '#f9e4b3');
        for (let k = 0; k < 7; k++) {
          const x = k * 278 - 40,
            y = 76 + hash(k + 7) * 50;
          ell(c, x, y, 76, 14, '#f3e4c53c');
          ell(c, x + 58, y + 4, 57, 11, '#f3e4c53c');
        }
        for (let i = 0; i < 23; i++) {
          const x = i * 83 - 12,
            h = 68 + hash(i + 4) * 90,
            y = 352 - h;
          rect(c, x, y, 78, h, p.distant);
          poly(
            c,
            [
              [x - 4, y],
              [x + 39, y - 26],
              [x + 82, y],
            ],
            p.distant,
            null
          );
          for (let j = 0; j < 3; j++)
            for (let q = 0; q < 2; q++) rect(c, x + 12 + j * 20, y + 17 + q * 29, 9, 14, '#e7d6b266');
          if (i % 4 === 0) rect(c, x + 57, y - 25, 9, 29, p.distant);
        }
        for (let i = 0; i < 13; i++) {
          const x = i * 145 - 30,
            y = 330 - hash(i + 80) * 30;
          rect(c, x, y, 110, 90, p.far);
          poly(
            c,
            [
              [x - 7, y],
              [x + 56, y - 35],
              [x + 116, y],
            ],
            p.far,
            null
          );
          for (let j = 0; j < 4; j++) rect(c, x + 9 + j * 24, y + 15, 13, 20, '#c1bca055');
        }
        line(
          c,
          [
            [0, 368],
            [1728, 368],
          ],
          '#7d8d7c',
          5
        );
      } else if (id === 'abriss') {
        poly(
          c,
          [
            [0, 335],
            [0, 255],
            [160, 202],
            [330, 267],
            [492, 181],
            [676, 242],
            [887, 164],
            [1082, 231],
            [1280, 193],
            [1491, 254],
            [1728, 198],
            [1728, 420],
            [0, 420],
          ],
          p.distant,
          null
        );
        poly(
          c,
          [
            [0, 350],
            [100, 296],
            [264, 335],
            [450, 281],
            [640, 329],
            [840, 274],
            [1090, 326],
            [1370, 288],
            [1728, 332],
            [1728, 420],
            [0, 420],
          ],
          p.far,
          null
        );
        for (let i = 0; i < 6; i++) {
          const x = i * 320 + 80,
            top = 181 + hash(i + 5) * 44;
          line(
            c,
            [
              [x, 363],
              [x, top],
              [x + 214, top],
            ],
            '#849686',
            5
          );
          for (let q = 0; q < 6; q++)
            line(
              c,
              [
                [x + q * 34, top],
                [x + q * 34 + 17, top - 18],
                [x + q * 34 + 34, top],
              ],
              '#849686',
              2
            );
          line(
            c,
            [
              [x + 177, top],
              [x + 177, top + 72],
            ],
            '#849686',
            2
          );
        }
        for (let i = 0; i < 14; i++) {
          const x = i * 138,
            y = 356 - hash(i + 18) * 36;
          rect(c, x, y, 87, 64, '#9ba28e');
          rect(c, x + 8, y + 10, 70, 8, '#bdbda044');
        }
      } else {
        ell(c, 1390, 100, 31, 31, '#d6e3d344');
        for (let i = 0; i < 19; i++) {
          const x = i * 96 - 9,
            h = 72 + hash(i + 45) * 178,
            y = 363 - h;
          rect(c, x, y, 79, h, p.distant);
          rect(c, x + 8, y - 8, 62, 8, p.distant);
          for (let yy = y + 15; yy < 350; yy += 19)
            for (let xx = x + 10; xx < x + 70; xx += 15)
              rect(c, xx, yy, 6, 8, hash(xx + yy) > 0.66 ? '#d7ddba66' : '#a7c1bc44');
        }
        for (let i = 0; i < 8; i++) {
          const x = i * 249,
            y = 279 + hash(i + 10) * 30;
          rect(c, x, y, 200, 141, p.far);
          rect(c, x + 6, y + 7, 188, 12, '#7fa8a55c');
          for (let j = 0; j < 6; j++) rect(c, x + 11 + j * 31, y + 39, 20, 53, '#759f9e66');
        }
        line(
          c,
          [
            [0, 365],
            [1728, 365],
          ],
          '#436c75',
          6
        );
      }
      this._backgrounds.set(key, out);
      return out;
    }
    _backdrop(c, id, cam, w) {
      const sky = this._worldSky(id),
        shift = -((cam * 0.17) % sky.width);
      for (let x = shift - sky.width; x < w; x += sky.width) c.drawImage(sky, x, 0);
    }
    _ground(c, id, cam, w) {
      const p = WORLD_PALETTE[id] || WORLD_PALETTE.burgerhof;
      rect(c, 0, GROUND, w, 120, p.floor);
      rect(c, 0, GROUND, w, 4, p.trim);
    }
    _worldDecor(c, id, cam, w, game, world = this._worldFor(id, game)) {
      if (world) {
        const first = Math.floor(Math.max(0, cam) / 768),
          last = Math.floor(Math.min(world.length, cam + w) / 768);
        for (let i = first; i <= last; i++) c.drawImage(this._worldTile(world, i), i * 768, 0);
        this._worldMotion(c, world, cam, w, game);
        this._idleWorldDoors(c, world, game);
      }
      if (game?.checkpoint) {
        const bx = game.saved.filter(Number.isFinite).at(-1) ?? -300;
        rect(c, bx, 336, 7, 84, '#263b30', INK, 2);
        poly(
          c,
          [
            [bx + 7, 337],
            [bx + 71, 343],
            [bx + 58, 370],
            [bx + 7, 366],
          ],
          '#d5a54d',
          INK,
          2
        );
        text(c, 'TED', bx + 35, 353, 17, '#263b31', 'center', null);
      }
    }
    _worldTile(world, index) {
      const key = world.id + ':' + index;
      if (this._worldTiles.has(key)) {
        const v = this._worldTiles.get(key);
        this._worldTiles.delete(key);
        this._worldTiles.set(key, v);
        return v;
      }
      const out = canvas(768, 540),
        c = out.getContext('2d'),
        from = index * 768,
        to = from + 768;
      c.translate(-from, 0);
      this._worldFloor(c, world, from, to);
      this._worldInterior(c, world, from, to);
      const rear = (d) =>
        ['fence', 'tree', 'crane'].includes(d.type) ||
        (d.type === 'tanks' && world.buildings.some((b) => d.x + n(d.w, 190) > b.x && d.x < b.x + b.w));
      for (const d of world.decor || [])
        if (rear(d) && d.x + n(d.w, 190) > from - 60 && d.x < to + 120) this._worldDecoration(c, d, world.id);
      for (const b of world.buildings || [])
        if (b.x + b.w + n(b.depth, 26) > from - 70 && b.x < to + 70) this._worldBuilding(c, b, world);
      for (const d of world.decor || [])
        if (!rear(d) && d.x + n(d.w, 190) > from - 60 && d.x < to + 160) this._worldDecoration(c, d, world.id);
      this._worldTiles.set(key, out);
      while (this._worldTiles.size > this._worldTileLimit)
        this._worldTiles.delete(this._worldTiles.keys().next().value);
      return out;
    }
    _worldFloor(c, world, from, to) {
      const p = WORLD_PALETTE[world.id];
      for (const z of world.sections) {
        if (z.to < from || z.from > to) continue;
        const x = Math.max(from, z.from),
          right = Math.min(to, z.to),
          ww = right - x,
          indoor = world.id === 'chefetage' && z.kind !== 'security';
        rect(
          c,
          x,
          GROUND,
          ww,
          120,
          world.id === 'abriss'
            ? z.kind === 'underpass'
              ? '#8d8871'
              : '#aaa07c'
            : indoor
              ? z.kind === 'office'
                ? '#506f71'
                : z.kind === 'vault'
                  ? '#415f65'
                  : '#617b79'
              : p.floor
        );
        rect(c, x, GROUND, ww, 5, p.trim);
        rect(c, x, GROUND + 5, ww, 8, world.id === 'burgerhof' ? '#b4ad90' : '#53685d');
        if (world.id === 'burgerhof') {
          for (let xx = Math.floor(x / 66) * 66; xx < right; xx += 66) {
            rect(c, xx, 430, 64, 18, '#b7ae8c', '#727d68', 1);
            rect(c, xx + 3, 432, 58, 3, '#ded0a6');
          }
          for (let xx = Math.floor(x / 310) * 310; xx < right; xx += 310) {
            rect(c, xx + 34, 488, 137, 4, '#d7c59355');
            rect(c, xx + 74, 454, 47, 11, '#354b40', INK, 1);
            for (let k = 0; k < 6; k++) rect(c, xx + 79 + k * 6, 456, 2, 7, '#7c8b73');
            if (z.kind === 'depot' || z.kind === 'forecourt') stripes(c, xx + 191, 449, 45, 7, '#d6b366');
          }
          for (let xx = Math.floor(x / 185) * 185; xx < right; xx += 185) {
            line(
              c,
              [
                [xx + 13, 478],
                [xx + 43, 476],
                [xx + 77, 482],
                [xx + 126, 483],
              ],
              '#172b2540',
              5
            );
            line(
              c,
              [
                [xx + 13, 487],
                [xx + 43, 485],
                [xx + 77, 491],
                [xx + 126, 492],
              ],
              '#172b2538',
              4
            );
            for (let j = 0; j < 13; j++) {
              const px = xx + hash(xx + j * 7) * 175,
                py = 451 + hash(xx + j * 29) * 74;
              rect(c, px, py, 2 + hash(j) * 4, 1.4, j % 2 ? '#c7c4a633' : '#182e2730');
            }
            rect(c, xx + 19, 433, 7, 3, '#5a705855');
          }
        } else if (world.id === 'abriss') {
          for (let xx = Math.floor(x / 48) * 48; xx < right; xx += 48) {
            const seed = Math.floor(xx / 7);
            poly(
              c,
              [
                [xx, 442 + hash(seed) * 45],
                [xx + 10, 436 + hash(seed) * 45],
                [xx + 23, 446 + hash(seed) * 45],
                [xx + 16, 452 + hash(seed) * 45],
              ],
              '#d3c39a66',
              null
            );
            line(
              c,
              [
                [xx + 24, 495],
                [xx + 38, 490],
                [xx + 42, 498],
              ],
              '#7d806566',
              2
            );
          }
          if (z.kind === 'underpass')
            for (let xx = Math.floor(x / 160) * 160; xx < right; xx += 160)
              line(
                c,
                [
                  [xx, 437],
                  [xx + 48, 512],
                ],
                '#646d5d44',
                4
              );
          for (let xx = Math.floor(x / 44) * 44; xx < right; xx += 44) {
            line(
              c,
              [
                [xx + 3, 481],
                [xx + 16, 487],
                [xx + 28, 481],
              ],
              '#6f72564c',
              3
            );
            line(
              c,
              [
                [xx + 3, 496],
                [xx + 16, 502],
                [xx + 28, 496],
              ],
              '#6f72564c',
              3
            );
          }
        } else {
          for (let xx = Math.floor(x / 94) * 94; xx < right; xx += 94) {
            line(
              c,
              [
                [xx, 434],
                [xx - 17, 540],
              ],
              '#c8d2b72b',
              1.3
            );
            if (indoor) rect(c, xx + 5, 454, 73, 4, '#96b4a83b');
          }
          for (let yy = 454; yy < 540; yy += 31)
            line(
              c,
              [
                [x, yy],
                [right, yy],
              ],
              '#233e4155',
              1.3
            );
          if (z.kind === 'production' || z.kind === 'vault') {
            line(
              c,
              [
                [x, 443],
                [right, 443],
              ],
              '#d8c57b',
              2
            );
            line(
              c,
              [
                [x, 447],
                [right, 447],
              ],
              '#203f42',
              3
            );
          }
        }
      }
      const g = c.createLinearGradient(0, 472, 0, 540);
      g.addColorStop(0, '#152d2500');
      g.addColorStop(1, '#152d2566');
      rect(c, from, 472, to - from, 68, g);
    }
    // Whole section interiors replace the sky behind production, offices and the final vault.
    _worldInterior(c, world, from, to) {
      if (world.id !== 'chefetage') return;
      for (const z of world.sections) {
        if (z.kind === 'security' || z.to < from || z.from > to) continue;
        const left = Math.max(from, z.from),
          right = Math.min(to, z.to),
          office = z.kind === 'office',
          vault = z.kind === 'vault';
        c.save();
        c.beginPath();
        c.rect(left, 0, right - left, GROUND);
        c.clip();
        const wall = c.createLinearGradient(0, 66, 0, 420);
        wall.addColorStop(0, vault ? '#294a55' : office ? '#688e96' : '#547c81');
        wall.addColorStop(1, vault ? '#416c6b' : office ? '#91afa6' : '#84a194');
        rect(c, left, 0, right - left, GROUND, wall);
        rect(c, left, 0, right - left, 79, vault ? '#193b47' : '#304f5d');
        rect(c, left, 74, right - left, 18, '#799b95', INK, 2);
        line(
          c,
          [
            [left, 94],
            [right, 94],
          ],
          '#c8d7bb',
          3
        );
        for (let xx = Math.floor((left - z.from) / 320) * 320 + z.from; xx < right; xx += 320) {
          if (office) {
            rect(c, xx + 15, 108, 282, 168, '#356978', INK, 2);
            for (let j = 0; j < 4; j++) {
              const wx = xx + 18 + j * 70;
              rect(c, wx, 112, 65, 156, j % 2 ? '#6596a2' : '#7aabb0');
              poly(
                c,
                [
                  [wx + 3, 115],
                  [wx + 60, 115],
                  [wx + 3, 235],
                ],
                '#cfdfce25',
                null
              );
              line(
                c,
                [
                  [wx + 3, 191],
                  [wx + 63, 191],
                ],
                '#bdd0ba',
                3
              );
            }
            line(
              c,
              [
                [xx + 13, 278],
                [xx + 300, 278],
              ],
              '#2b5563',
              6
            );
          } else if (vault) {
            rect(c, xx + 24, 113, 270, 174, '#244c58', INK, 3);
            for (let j = 0; j < 6; j++) {
              const wx = xx + 38 + j * 43;
              rect(c, wx, 127, 28, 147, '#3f726e', INK, 1);
              rect(c, wx + 7, 136, 14, 46, '#92b59c');
              rect(c, wx + 4, 211, 20, 6, '#b3b47c');
            }
            line(
              c,
              [
                [xx + 34, 298],
                [xx + 285, 298],
              ],
              '#203f49',
              12
            );
            line(
              c,
              [
                [xx + 34, 298],
                [xx + 285, 298],
              ],
              '#7c9c8c',
              6
            );
          } else {
            rect(c, xx + 27, 113, 263, 66, '#355f6a', INK, 2);
            for (let j = 0; j < 5; j++) {
              const wx = xx + 31 + j * 52;
              rect(c, wx, 117, 46, 57, '#96b8b0');
              line(
                c,
                [
                  [wx + 2, 145],
                  [wx + 44, 145],
                ],
                '#c8d9be',
                2
              );
              poly(
                c,
                [
                  [wx + 3, 120],
                  [wx + 39, 120],
                  [wx + 3, 160],
                ],
                '#d4dfc52b',
                null
              );
            }
            pipe(
              c,
              [
                [xx + 18, 207],
                [xx + 294, 207],
              ],
              12,
              '#b2c5ad'
            );
            for (let j = 0; j < 5; j++) rect(c, xx + 38 + j * 48, 198, 8, 18, '#607f76', INK, 1);
          }
          // Ceiling truss and pendant lamps are above both playable heights.
          line(
            c,
            [
              [xx, 0],
              [xx + 80, 75],
              [xx + 160, 0],
              [xx + 240, 75],
              [xx + 320, 0],
            ],
            '#1e414e',
            8
          );
          line(
            c,
            [
              [xx, 1],
              [xx + 80, 73],
              [xx + 160, 1],
              [xx + 240, 73],
              [xx + 320, 1],
            ],
            '#789e98',
            3
          );
          rect(c, xx + 5, 91, 11, 327, '#537b76', INK, 1.5);
          rect(c, xx + 7, 94, 4, 319, '#9ab8a6');
          line(
            c,
            [
              [xx + 131, 80],
              [xx + 131, 101],
            ],
            '#173c49',
            3
          );
          rect(c, xx + 95, 100, 73, 8, '#2d5360', INK, 1.5);
          rect(c, xx + 101, 107, 61, 4, vault ? '#9fcebb' : '#e8dfb3');
          c.save();
          c.globalAlpha = 0.045;
          poly(
            c,
            [
              [xx + 101, 112],
              [xx + 162, 112],
              [xx + 229, 342],
              [xx + 36, 342],
            ],
            '#f3e8bd',
            null
          );
          c.restore();
        }
        // Cutaway threshold marks the transition from the outdoor security approach.
        rect(c, z.from, 84, 16, 336, '#bacbb7', INK, 2);
        stripes(c, z.from + 3, GROUND - 94, 10, 88, '#c5b46b');
        c.restore();
      }
    }
    _wallTexture(c, x, y, w, h, material, seed = 0) {
      c.save();
      c.beginPath();
      c.rect(x, y, w, h);
      c.clip();
      if (material === 'brick') {
        for (let yy = y + 5, row = 0; yy < y + h; yy += 17, row++) {
          line(
            c,
            [
              [x, yy],
              [x + w, yy],
            ],
            '#efd5ab70',
            1
          );
          for (let xx = x - (row % 2) * 22; xx < x + w; xx += 44) {
            line(
              c,
              [
                [xx, yy],
                [xx, yy + 17],
              ],
              '#e8c99f60',
              1
            );
            if (hash(xx + yy + seed) > 0.65)
              rect(c, xx + 3, yy + 4, 36, 9, hash(xx + seed) > 0.5 ? '#5e352b44' : '#ecc0873b');
          }
        }
      } else if (material === 'steel') {
        for (let xx = x + 6; xx < x + w; xx += 22) {
          rect(c, xx, y, 7, h, '#223b3429');
          rect(c, xx + 7, y, 2, h, '#e1dfb835');
        }
        for (let i = 0; i < (w * h) / 2600; i++) {
          const px = x + hash(i * 13 + seed) * w,
            py = y + hash(i * 27 + seed) * h;
          line(
            c,
            [
              [px, py],
              [Math.min(x + w, px + 5 + hash(i) * 12), py - 1],
            ],
            i % 3 ? '#243d3555' : '#eee2ba88',
            1.3
          );
          if (i % 4 === 0) rect(c, px + 3, py + 3, 5, 3, '#a9774b55');
        }
      } else if (material === 'tile') {
        for (let yy = y + 12; yy < y + h; yy += 40)
          line(
            c,
            [
              [x, yy],
              [x + w, yy],
            ],
            '#d1e0cb40',
            1
          );
        for (let xx = x + 10; xx < x + w; xx += 68)
          line(
            c,
            [
              [xx, y],
              [xx, y + h],
            ],
            '#32525935',
            1
          );
      } else {
        for (let xx = x + 12; xx < x + w; xx += 93)
          line(
            c,
            [
              [xx, y],
              [xx, y + h],
            ],
            '#61736133',
            1.2
          );
        for (let i = 0; i < (w * h) / 2300; i++) {
          const px = x + hash(i * 3 + seed) * w,
            py = y + hash(i * 11 + seed) * h;
          rect(c, px, py, 3 + hash(i + 1) * 8, 2, '#e9dfbd40');
          if (i % 6 === 0)
            line(
              c,
              [
                [px, py],
                [px + 9, py + 4],
                [px + 12, py + 13],
              ],
              '#52665340',
              1
            );
        }
      }
      c.restore();
    }
    _worldWindow(c, x, y, w, h, id, lit = false) {
      const p = WORLD_PALETTE[id];
      rect(c, x - 3, y - 3, w + 6, h + 6, p.trim, INK, 1.7);
      rect(c, x, y, w, h, lit ? '#d7bc7b' : p.glass, INK, 1.2);
      const shade = c.createLinearGradient(0, y, 0, y + h);
      shade.addColorStop(0, '#dce8cd18');
      shade.addColorStop(1, '#132c2777');
      rect(c, x + 1, y + 1, w - 2, h - 2, shade);
      rect(c, x + w * 0.12, y + h * 0.72, w * 0.29, h * 0.22, lit ? '#967d4c' : '#20483e');
      rect(c, x + w * 0.61, y + h * 0.62, w * 0.25, h * 0.32, lit ? '#a68c55' : '#20483e');
      line(
        c,
        [
          [x + 2, y + 2],
          [x + w - 2, y + 2],
        ],
        '#e3e7c87d',
        2
      );
      poly(
        c,
        [
          [x + 2, y + 2],
          [x + w * 0.65, y + 2],
          [x + 2, y + h * 0.75],
        ],
        '#e4eed12b',
        null
      );
      line(
        c,
        [
          [x + w * 0.5, y],
          [x + w * 0.5, y + h],
        ],
        p.trim,
        3
      );
      line(
        c,
        [
          [x, y + h * 0.52],
          [x + w, y + h * 0.52],
        ],
        p.trim,
        2
      );
      rect(c, x - 6, y + h + 2, w + 12, 5, p.trim, INK, 1);
    }
    _worldBuilding(c, b, world) {
      if (!['burgerhof', 'abriss', 'chefetage'].includes(world.id)) return this._newBuilding(c, b, world.id);
      const p = WORLD_PALETTE[world.id],
        x = b.x,
        y = b.roofY,
        w = b.w,
        h = b.h,
        depth = n(b.depth, 26),
        seed = n(b.detailSeed),
        street = world.id === 'burgerhof',
        site = world.id === 'abriss';
      // The side and rear walls belong to the scenery; the traversable action plane stays in front.
      ell(c, x + w * 0.53, GROUND + 8, w * 0.58, 9, '#18382d24');
      poly(
        c,
        [
          [x + w, y],
          [x + w + depth, y - 18],
          [x + w + depth, GROUND - 10],
          [x + w, GROUND],
        ],
        p.side,
        INK,
        2.3
      );
      rect(c, x, y, w, h, p.wall, INK, 2.5);
      this._wallTexture(c, x + 3, y + 4, w - 6, h - 7, street ? 'brick' : site ? 'concrete' : 'tile', seed);
      if (street) this._streetBuilding(c, b, world);
      else if (site) this._siteBuilding(c, b, world);
      else this._centralBuilding(c, b, world);
      if (
        b.cutaway &&
        ['garage', 'workshop', 'apartment', 'siteOffice', 'bridgeHouse', 'pumpHouse', 'diner', 'shop'].includes(b.type)
      )
        this._cutawayGround(c, b, world);
      // The front roof lip is at roofY. Decorative depth lies behind that same edge.
      poly(
        c,
        [
          [x - 6, y],
          [x + depth - 6, y - 18],
          [x + w + depth + 7, y - 18],
          [x + w + 7, y],
        ],
        p.roof,
        INK,
        2.3
      );
      rect(c, x + 3, y + 10, w - 6, 9, '#102b225e');
      line(
        c,
        [
          [x + 3, GROUND - 13],
          [x + w - 3, GROUND - 13],
        ],
        '#19362c',
        3
      );
      line(
        c,
        [
          [x - 5, y - 1],
          [x + w + 6, y - 1],
        ],
        p.trim,
        3
      );
      rect(c, x - 5, y + 1, w + 10, 8, p.roof, INK, 1.4);
      for (let xx = x + 14; xx < x + w; xx += 80) rect(c, xx, y + 3, 31, 2, '#d9ddba3b');
      // Pipes and roof machinery use individual building geometry, never a repeating facade image.
      if (!['ruin', 'diner', 'gatehouse'].includes(b.type)) {
        pipe(
          c,
          [
            [x + w - 10, y + 15],
            [x + w - 10, GROUND - 4],
            [x + w + 7, GROUND - 4],
          ],
          5,
          p.trim
        );
        if (!b.routeId) {
          plate(c, x + w * 0.68, y - 33, 46, 16, p.side, p.trim);
          for (let q = 0; q < 4; q++) rect(c, x + w * 0.68 + 5 + q * 9, y - 28, 4, 7, p.roof);
        }
      }
      if (b.routeId) {
        for (const xx of [x + 7, x + w - 7])
          line(
            c,
            [
              [xx, y - 33],
              [xx, y - 2],
            ],
            p.roof,
            3
          );
        line(
          c,
          [
            [x + 7, y - 33],
            [x + w - 7, y - 33],
          ],
          p.roof,
          2
        );
      }
    }
    _cutawayGround(c, b, world) {
      const x = b.x + 12,
        w = b.w - 24,
        top = b.type === 'apartment' ? GROUND - 143 : b.roofY + 59,
        street = world.id === 'burgerhof',
        color = street ? '#655d40' : '#536f5e';
      rect(c, x, top, w, GROUND - top - 10, street ? '#344a35' : '#354f43', INK, 2.2);
      rect(c, x + 6, top + 7, w - 12, GROUND - top - 24, color);
      this._wallTexture(c, x + 8, top + 9, w - 16, GROUND - top - 29, street ? 'brick' : 'concrete', b.detailSeed + 90);
      if (['shop', 'diner'].includes(b.type)) {
        // Open short-order kitchen, warm serving lamps and alternating stools.
        rect(c, x + 9, top + 11, w - 18, 78, '#63473f');
        for (let xx = x + 18; xx < x + w - 49; xx += 69) {
          line(
            c,
            [
              [xx + 18, top + 6],
              [xx + 18, top + 34],
            ],
            INK,
            3
          );
          poly(
            c,
            [
              [xx + 8, top + 26],
              [xx + 28, top + 26],
              [xx + 40, top + 42],
              [xx - 4, top + 42],
            ],
            '#c9583d',
            INK,
            2
          );
          ell(c, xx + 18, top + 44, 18, 4, '#ffe097');
          poly(
            c,
            [
              [xx, top + 45],
              [xx + 36, top + 45],
              [xx + 52, 369],
              [xx - 17, 369],
            ],
            '#ffd76a1f',
            null
          );
          line(
            c,
            [
              [xx + 25, 389],
              [xx + 25, 413],
            ],
            '#a3a899',
            6
          );
          rounded(c, xx + 7, 382, 37, 9, 4, '#bf5436', INK, 2);
          ell(c, xx + 18, 365, 18, 5, '#e4d7ad', INK, 1);
          ell(c, xx + 18, 359, 12, 6, '#db8f40');
          line(
            c,
            [
              [xx + 7, 361],
              [xx + 29, 361],
            ],
            '#64913b',
            3
          );
        }
        plate(c, x + 8, 367, w - 16, 12, '#a87446');
        stripes(c, x + 11, 375, w - 22, 4, '#e6bb76');
      } else if (b.type === 'bridgeHouse') {
        for (let xx = x + 26; xx < x + w - 12; xx += 88) {
          line(
            c,
            [
              [xx, top + 10],
              [Math.min(xx + 62, x + w - 9), GROUND - 18],
            ],
            '#a6ae88',
            4
          );
          line(
            c,
            [
              [xx, GROUND - 18],
              [Math.min(xx + 62, x + w - 9), top + 10],
            ],
            '#869a7a',
            3
          );
        }
        rect(c, x + 11, GROUND - 21, w - 22, 8, '#9eac88', INK, 1.4);
      } else {
        const rooms = Math.max(2, Math.floor(w / 125)),
          rw = w / rooms;
        for (let i = 0; i < rooms; i++) {
          const xx = x + i * rw + 12;
          plate(c, xx, top + 15, Math.min(69, rw - 26), 26, street ? '#88926b' : '#869d81');
          for (let k = 0; k < 3; k++)
            line(
              c,
              [
                [xx + 9 + k * 17, top + 22],
                [xx + 9 + k * 17, top + 33],
              ],
              street ? '#dfc591' : '#d0d1a8',
              3
            );
          rect(c, xx - 3, GROUND - 33, Math.min(rw - 18, 99), 7, street ? '#b8a372' : '#b1b58c', INK, 1.5);
          line(
            c,
            [
              [xx + 4, GROUND - 25],
              [xx + 4, GROUND - 12],
            ],
            '#718365',
            3
          );
        }
      }
      for (const xx of [x - 4, x + w - 3])
        rect(c, xx, top - 2, 7, GROUND - top + 1, street ? '#c4ab79' : '#c0c29b', INK, 1.3);
      rect(c, x, top - 4, w, 7, street ? '#b9a16e' : '#b9bea0', INK, 1.2);
      rect(c, x + 4, top + 3, w - 8, 8, '#19372b55');
      if (b.type === 'apartment') this._sign(c, x + 9, top - 30, w - 18, 23, b.sign, '#d8c18b');
    }
    _streetBuilding(c, b, world) {
      const { x, w, roofY: y, h } = b,
        p = WORLD_PALETTE.burgerhof,
        seed = b.detailSeed,
        door = world.doors.find((d) => d.buildingId === b.id),
        dx = door ? door.x - x : w * 0.63;
      if (b.type === 'shop' || b.type === 'diner') {
        const diner = b.type === 'diner';
        rect(c, x + 5, y + 14, w - 10, 44, diner ? '#a44e40' : '#4e7560', INK, 2);
        this._sign(c, x + 20, y + 23, w - 40, 27, b.sign, diner ? '#e0b366' : '#dec691');
        const wy = Math.max(y + 79, GROUND - 131),
          ww = Math.max(82, Math.min(w * 0.39, dx - 67));
        this._worldWindow(c, x + 18, wy, ww, 88, 'burgerhof', diner);
        for (let i = 0; i < 4; i++) {
          rect(c, x + 30 + (i * ww) / 4, wy + 67, ww / 7, 17, '#c28c56', INK, 1);
          ell(c, x + 31 + (i * ww) / 4 + ww / 14, wy + 66, ww / 14, 5, '#e4c17b', INK, 1);
        }
        rect(c, x + 12, wy - 24, w - 24, 18, '#dcb77e', INK, 2);
        for (let xx = x + 12; xx < x + w - 12; xx += 29)
          poly(
            c,
            [
              [xx, wy - 24],
              [xx + 16, wy - 24],
              [xx + 22, wy - 6],
              [xx + 5, wy - 6],
            ],
            diner ? '#a54f3d' : '#46715b',
            null
          );
        rect(c, x + 12, wy - 6, w - 24, 5, '#dfc397', INK, 1);
        line(
          c,
          [
            [x + 16, wy - 4],
            [x + 9, wy + 13],
          ],
          '#344d3b',
          2
        );
        line(
          c,
          [
            [x + w - 16, wy - 4],
            [x + w - 9, wy + 13],
          ],
          '#344d3b',
          2
        );
        if (diner) {
          ell(c, x + w - 44, y + 35, 30, 19, '#d3a163', INK, 2);
          ell(c, x + w - 44, y + 31, 25, 9, '#e0b171', INK, 1);
          line(
            c,
            [
              [x + w - 68, y + 38],
              [x + w - 20, y + 38],
            ],
            '#567a44',
            5
          );
          line(
            c,
            [
              [x + w - 68, y + 43],
              [x + w - 20, y + 43],
            ],
            '#8b5235',
            5
          );
        }
      } else if (b.type === 'garage' || b.type === 'workshop') {
        rect(c, x + 7, y + 17, w - 14, h - 24, b.type === 'garage' ? '#5e8066' : '#98754f', INK, 2);
        this._wallTexture(c, x + 9, y + 19, w - 18, h - 28, 'steel', seed);
        this._sign(c, x + 16, y + 14, w - 32, 24, b.sign, '#d9bd7f');
        const wy = y + 65,
          ww = Math.min(98, w * 0.26);
        this._worldWindow(c, x + 19, wy, ww, 42, 'burgerhof');
        plate(c, x + 24, GROUND - 66, ww - 4, 49, '#566c54', '#aeb492');
        for (let q = 0; q < 4; q++)
          line(
            c,
            [
              [x + 32, GROUND - 56 + q * 9],
              [x + ww + 10, GROUND - 56 + q * 9],
            ],
            '#263e31',
            3
          );
        for (let i = 0; i < 2; i++) {
          ell(c, x + w - 40 - i * 23, GROUND - 22, 19, 19, '#344939', INK, 2);
          ell(c, x + w - 40 - i * 23, GROUND - 22, 9, 9, '#859176', INK, 1);
        }
      } else if (b.type === 'depot') {
        rect(c, x + 6, y + 17, w - 12, h - 22, '#7f8d6c', INK, 2);
        this._wallTexture(c, x + 8, y + 18, w - 16, h - 24, 'steel', seed);
        this._sign(c, x + 24, y + 21, w - 48, 30, b.sign, '#d4b66f');
        const openingX = x + 14,
          openingY = y + 66;
        rect(c, openingX, openingY, w - 28, GROUND - openingY - 8, '#344c39', INK, 2);
        rect(c, openingX + 7, openingY + 7, w - 42, GROUND - openingY - 21, '#657052');
        for (let xx = openingX + 18; xx < x + w - 25; xx += 70) {
          line(
            c,
            [
              [xx, openingY + 10],
              [xx, GROUND - 15],
            ],
            '#c0b37b',
            5
          );
          for (let yy = openingY + 35; yy < GROUND - 15; yy += 40) {
            line(
              c,
              [
                [xx, yy],
                [Math.min(xx + 64, x + w - 18), yy],
              ],
              '#c0b37b',
              4
            );
            for (let k = 0; k < 3; k++) {
              const px = xx + 9 + k * 18;
              rect(c, px, yy - 24, 12, 23, '#b5b795', INK, 0.8);
              ell(c, px + 6, yy - 24, 6, 2, '#e0d3a1', INK, 0.7);
              rect(c, px + 2, yy - 16, 8, 7, '#6a8a65');
            }
          }
        }
        for (const xx of [x + 4, x + w - 15]) {
          rect(c, xx, y + 13, 11, h - 14, '#b4aa75', INK, 2);
          stripes(c, xx + 1, GROUND - 80, 9, 76, '#c8aa5b');
        }
      } else {
        const floors = Math.max(1, Math.floor((h - 50) / 79)),
          cols = Math.max(2, Math.floor(w / 92));
        this._sign(c, x + 20, GROUND - 48, w - 40, 28, b.sign, '#d8c18b');
        for (let row = 0; row < floors; row++)
          for (let k = 0; k < cols; k++) {
            const ww = (w - 44) / cols - 19;
            this._worldWindow(
              c,
              x + 22 + (k * (w - 44)) / cols,
              y + 30 + row * 77,
              ww,
              46,
              'burgerhof',
              hash(row + k + seed) > 0.6
            );
          }
        if (b.type === 'apartment') {
          line(
            c,
            [
              [x + 18, y + 97],
              [x + w - 18, y + 97],
            ],
            '#50634c',
            4
          );
          for (let xx = x + 24; xx < x + w - 18; xx += 16)
            line(
              c,
              [
                [xx, y + 82],
                [xx, y + 96],
              ],
              '#50634c',
              2
            );
        }
      }
      rect(c, x + 3, GROUND - 12, w - 6, 12, '#7d7d5f', INK, 1.5);
      for (let xx = x + 9; xx < x + w - 9; xx += 58) rect(c, xx, GROUND - 9, 42, 2, '#d4c49255');
    }
    _siteBuilding(c, b, world) {
      const { x, w, roofY: y, h } = b,
        p = WORLD_PALETTE.abriss,
        seed = b.detailSeed;
      if (b.type === 'ruin') {
        rect(c, x + 11, y + 15, w - 22, h - 24, '#425b4c', INK, 2);
        const cols = Math.max(2, Math.floor(w / 112)),
          cw = (w - 30) / cols;
        for (let k = 0; k < cols; k++) {
          const xx = x + 15 + k * cw;
          rect(c, xx + 5, y + 22, cw - 14, h - 35, k % 2 ? '#929782' : '#a5a58b');
          this._wallTexture(c, xx + 6, y + 23, cw - 16, h - 36, 'concrete', seed + k);
          poly(
            c,
            [
              [xx + 8, y + 26],
              [xx + cw - 19, y + 26],
              [xx + cw - 13, y + 55],
              [xx + cw - 28, y + 69],
              [xx + cw - 10, y + 96],
              [xx + cw - 34, y + 122],
              [xx + 8, y + 133],
            ],
            '#253e32',
            INK,
            2
          );
          for (let q = 0; q < 3; q++)
            line(
              c,
              [
                [xx + cw - 25 + q * 5, y + 43],
                [xx + cw - 19 + q * 5, y + 19],
              ],
              '#bdbe9f',
              1.8
            );
          rect(c, xx, y + 8, 9, h - 8, '#d0c7a5', INK, 1.5);
          line(
            c,
            [
              [xx + 2, y + 15],
              [xx + 2, GROUND - 8],
            ],
            '#efe0b7',
            2
          );
          for (let q = 0; q < 4; q++) {
            const rx = xx + 9 + (q * cw) / 5,
              ry = GROUND - 7 - hash(q + k + seed) * 12;
            poly(
              c,
              [
                [rx, ry],
                [rx + 9, ry - 12],
                [rx + 19, ry - 3],
                [rx + 24, GROUND],
                [rx, GROUND],
              ],
              q % 2 ? '#b8af89' : '#7c8067',
              INK,
              1
            );
          }
        }
        line(
          c,
          [
            [x + 11, y + 14],
            [x + w - 11, y + 14],
          ],
          '#d9c99b',
          8
        );
        this._sign(c, x + 18, y + 32, Math.min(w - 36, 255), 26, b.sign, '#d9bd72');
        if (b.routeId) {
          for (let xx = x + 20; xx < x + w - 10; xx += 96) {
            line(
              c,
              [
                [xx, y + 15],
                [xx, GROUND - 4],
              ],
              '#777f64',
              6
            );
            line(
              c,
              [
                [xx, y + 25],
                [Math.min(xx + 80, x + w - 12), GROUND - 7],
              ],
              '#b9b187',
              3
            );
          }
        }
      } else if (b.type === 'siteOffice') {
        rect(c, x + 5, y + 15, w - 10, h - 20, '#a1ad98', INK, 2);
        this._wallTexture(c, x + 7, y + 18, w - 14, h - 24, 'steel', seed);
        rect(c, x + 7, y + 19, w - 14, 31, '#b6a05f', INK, 1);
        this._sign(c, x + 19, y + 23, w - 38, 23, b.sign, '#ddc889');
        this._worldWindow(c, x + 20, y + 69, Math.min(101, w * 0.31), 52, 'abriss');
        rect(c, x + 22, GROUND - 31, 95, 18, '#7b8b71', INK, 1);
        for (let k = 0; k < 5; k++) rect(c, x + 28 + k * 16, GROUND - 27, 7, 9, '#3a5745');
        for (const xx of [x + 12, x + w - 19]) {
          rect(c, xx, y + 10, 7, h - 10, '#d7d0ad', INK, 1);
          stripes(c, xx, GROUND - 45, 7, 40, '#c8a34a');
        }
      } else if (b.type === 'bridgeHouse') {
        rect(c, x + 8, y + 15, w - 16, h - 24, '#929b83', INK, 2);
        const ow = Math.max(65, (w - 50) * 0.48);
        rect(c, x + 18, y + 65, ow, GROUND - y - 70, '#536b5c', INK, 2);
        this._worldWindow(c, x + w - 103, y + 61, 74, 51, 'abriss');
        this._sign(c, x + 18, y + 23, w - 36, 26, b.sign, '#d4c487');
        for (let yy = y + 122; yy < GROUND - 8; yy += 26)
          line(
            c,
            [
              [x + w - 109, yy],
              [x + w - 16, yy],
            ],
            '#c5c3a144',
            2
          );
      } else {
        rect(c, x + 8, y + 15, w - 16, h - 22, '#a9ad94', INK, 1.5);
        this._wallTexture(c, x + 10, y + 17, w - 20, h - 26, 'concrete', seed);
        this._sign(c, x + 18, y + 22, w - 36, 26, b.sign, '#dfc98d');
        pipe(
          c,
          [
            [x + 27, GROUND - 12],
            [x + 27, y + 78],
            [x + 109, y + 78],
            [x + 109, GROUND - 50],
          ],
          15,
          '#7f9b8b'
        );
        ell(c, x + 109, GROUND - 47, 25, 25, '#97b29b', INK, 2);
        ell(c, x + 109, GROUND - 47, 13, 13, '#2c5346', INK, 2);
        line(
          c,
          [
            [x + 109, GROUND - 64],
            [x + 109, GROUND - 30],
          ],
          '#d3c78e',
          4
        );
        line(
          c,
          [
            [x + 92, GROUND - 47],
            [x + 126, GROUND - 47],
          ],
          '#d3c78e',
          4
        );
        this._worldWindow(c, x + w - 105, y + 67, 74, 52, 'abriss');
      }
      rect(c, x + 1, GROUND - 10, w - 2, 10, '#8a8c72', INK, 1.5);
      for (let i = 0; i < 5; i++) {
        const px = x + hash(seed + i * 5) * w;
        rect(c, px, GROUND - 8, 12 + hash(i) * 20, 3, '#d8c79d70');
      }
    }
    _centralBuilding(c, b, world) {
      const { x, w, roofY: y, h } = b,
        p = WORLD_PALETTE.chefetage,
        cut = b.cutaway,
        seed = b.detailSeed;
      rect(c, x + 7, y + 14, w - 14, h - 20, cut ? '#466d70' : '#a6bbb8', INK, 2);
      if (b.type === 'vault') {
        rect(c, x + 15, y + 51, w - 30, h - 66, '#31555d', INK, 3);
        this._wallTexture(c, x + 18, y + 54, w - 36, h - 72, 'tile', seed);
        const cx = x + w * 0.54,
          cy = y + 83 + (h - 83) * 0.5,
          rr = Math.min(83, (h - 90) * 0.48, w * 0.25);
        ell(c, cx, cy, rr + 10, rr + 10, '#768e89', INK, 3);
        ell(c, cx, cy, rr, rr, '#a8b9a3', INK, 3);
        ell(c, cx, cy, rr * 0.76, rr * 0.76, '#537e77', INK, 2);
        for (let k = 0; k < 8; k++) {
          const a = (k * TAU) / 8;
          bolt(c, cx + Math.cos(a) * (rr + 5), cy + Math.sin(a) * (rr + 5), 3);
        }
        line(
          c,
          [
            [cx - rr * 0.48, cy],
            [cx + rr * 0.48, cy],
          ],
          '#bfcfb2',
          7
        );
        line(
          c,
          [
            [cx, cy - rr * 0.48],
            [cx, cy + rr * 0.48],
          ],
          '#bfcfb2',
          7
        );
        ell(c, cx, cy, 12, 12, '#d8c483', INK, 2);
        for (const xx of [x + 26, x + w - 42]) {
          rect(c, xx, y + 70, 15, h - 93, '#a9b6a0', INK, 1.5);
          for (let yy = y + 78; yy < GROUND - 35; yy += 20) rect(c, xx + 3, yy, 9, 6, '#3d675d');
        }
      } else if (b.type === 'production') {
        const innerY = y + 58;
        rect(c, x + 14, innerY, w - 28, GROUND - innerY - 13, '#4a7270', INK, 2);
        this._wallTexture(c, x + 16, innerY + 2, w - 32, GROUND - innerY - 19, 'tile', seed);
        for (let xx = x + 38; xx < x + w - 30; xx += 94) {
          line(
            c,
            [
              [xx, innerY],
              [xx, GROUND - 20],
            ],
            '#8fae99',
            5
          );
          rounded(c, xx - 18, GROUND - 107, 41, 70, 8, '#99b5a3', INK, 2);
          ell(c, xx + 2, GROUND - 107, 20, 6, '#c0cbb0', INK, 2);
          rect(c, xx - 8, GROUND - 88, 21, 18, '#416f65', INK, 1);
          pipe(
            c,
            [
              [xx + 2, GROUND - 108],
              [xx + 2, innerY + 15],
              [Math.min(xx + 75, x + w - 23), innerY + 15],
            ],
            8,
            '#a5bdab'
          );
        }
        line(
          c,
          [
            [x + 21, GROUND - 29],
            [x + w - 21, GROUND - 29],
          ],
          '#233f42',
          14
        );
        line(
          c,
          [
            [x + 21, GROUND - 29],
            [x + w - 21, GROUND - 29],
          ],
          '#8fa99a',
          8
        );
        for (let xx = x + 28; xx < x + w - 22; xx += 22) ell(c, xx, GROUND - 29, 7, 7, '#476a62', INK, 1.2);
      } else if (b.type === 'office' || (b.type === 'administration' && cut)) {
        rect(c, x + 15, y + 58, w - 30, GROUND - y - 72, '#5e8581', INK, 2);
        const cw = Math.max(96, (w - 32) / Math.max(2, Math.floor(w / 135)));
        for (let xx = x + 25; xx < x + w - 30; xx += cw) {
          rect(c, xx, y + 73, Math.min(cw - 21, x + w - xx - 20), 54, '#98bdb7', INK, 1.3);
          line(
            c,
            [
              [xx + 8, y + 91],
              [Math.min(xx + cw - 25, x + w - 25), y + 91],
            ],
            '#d0dfc38a',
            3
          );
          rect(c, xx + 7, GROUND - 47, Math.min(cw - 24, x + w - xx - 25), 8, '#bbbf9d', INK, 2);
          line(
            c,
            [
              [xx + 14, GROUND - 40],
              [xx + 14, GROUND - 13],
            ],
            '#8fa394',
            4
          );
          rect(c, xx + 16, GROUND - 82, 37, 29, '#b3c8b2', INK, 2);
          rect(c, xx + 20, GROUND - 78, 29, 20, '#2c5a5e', INK, 1);
          rect(c, xx + 25, GROUND - 74, 17, 3, '#9cd1b6');
          line(
            c,
            [
              [xx + 34, GROUND - 53],
              [xx + 34, GROUND - 47],
            ],
            '#a5b9a1',
            3
          );
        }
      } else if (b.type === 'gatehouse') {
        this._worldWindow(c, x + 18, y + 60, Math.min(w * 0.38, 136), 70, 'chefetage', true);
        rect(c, x + 22, GROUND - 51, Math.min(w * 0.37, 130), 34, '#436a68', INK, 1.5);
        text(c, 'KONTROLLE', x + 33, GROUND - 36, 13, '#d2dec2');
        const gx = x + w - 30;
        line(
          c,
          [
            [gx, GROUND - 4],
            [gx, GROUND - 75],
          ],
          '#667d6c',
          9
        );
        ell(c, gx, GROUND - 78, 10, 10, '#d1be79', INK, 2);
        line(
          c,
          [
            [gx, GROUND - 79],
            [gx - 15, y + 51],
          ],
          '#d1d2b0',
          10
        );
        for (let yy = y + 63; yy < GROUND - 78; yy += 24)
          line(
            c,
            [
              [gx - 14, yy],
              [gx - 9, yy + 12],
            ],
            '#a55c4e',
            7
          );
      } else {
        const rows = Math.max(1, Math.floor((h - 64) / 76)),
          cols = Math.max(2, Math.floor(w / 86));
        for (let row = 0; row < rows; row++)
          for (let k = 0; k < cols; k++)
            this._worldWindow(
              c,
              x + 18 + (k * (w - 26)) / cols,
              y + 63 + row * 72,
              (w - 30) / cols - 12,
              48,
              'chefetage',
              hash(k + row + seed) > 0.74
            );
      }
      rect(c, x + 8, y + 17, w - 16, 31, '#355f68', INK, 1.5);
      text(
        c,
        b.sign,
        x + w / 2,
        y + 33,
        Math.min(20, ((w - 34) / Math.max(9, b.sign.length)) * 1.45),
        '#dce7cb',
        'center',
        null
      );
      line(
        c,
        [
          [x + 12, y + 49],
          [x + w - 12, y + 49],
        ],
        '#8ac6b7',
        3
      );
      for (const xx of [x + 2, x + w - 11]) {
        rect(c, xx, y + 9, 9, h - 9, '#c2cdb9', INK, 1.4);
        rect(c, xx + 2, y + 12, 3, h - 15, '#e2e7d1');
      }
      rect(c, x + 6, GROUND - 12, w - 12, 12, '#45676a', INK, 1.5);
    }
    _worldDecoration(c, d, id) {
      const p = WORLD_PALETTE[id],
        x = d.x,
        y = n(d.y, GROUND),
        seed = n(d.seed),
        w = n(d.w, 190);
      c.save();
      c.translate(x, y);
      if (d.type === 'lamp') {
        line(
          c,
          [
            [0, 0],
            [0, -166],
            [28, -180],
            [50, -180],
          ],
          p.roof,
          6
        );
        line(
          c,
          [
            [0, -2],
            [0, -162],
          ],
          p.trim,
          2
        );
        poly(
          c,
          [
            [33, -185],
            [58, -185],
            [62, -173],
            [29, -173],
          ],
          p.roof,
          INK,
          2
        );
        rect(c, 35, -174, 20, 5, '#efdb9d');
        plate(c, -10, -12, 20, 12, p.side);
      } else if (d.type === 'tree') {
        line(
          c,
          [
            [9, 0],
            [7, -91],
            [-13, -117],
            [7, -92],
            [34, -128],
          ],
          '#756d4d',
          13
        );
        for (let i = 0; i < 7; i++) {
          const a = i * 2.39;
          ell(c, 12 + Math.cos(a) * 39, -128 + Math.sin(a) * 23, 35, 29, i % 2 ? '#6d8a5d' : '#87966a', INK, 1.5);
        }
        rect(c, -28, -9, 80, 8, '#8d9473', INK, 1.5);
      } else if (d.type === 'car') {
        const color = seed % 2 ? '#a66e53' : '#6e9791';
        ell(c, 69, 1, 92, 7, '#17382d33');
        for (const xx of [12, 124]) this._arrivalWheel(c, xx, -14, 17, 0);
        poly(
          c,
          [
            [-13, -20],
            [-9, -49],
            [22, -58],
            [43, -83],
            [89, -83],
            [116, -56],
            [150, -48],
            [157, -20],
          ],
          color,
          INK,
          3
        );
        poly(
          c,
          [
            [31, -58],
            [48, -76],
            [85, -76],
            [106, -56],
          ],
          '#3d655d',
          INK,
          2
        );
        line(
          c,
          [
            [68, -76],
            [69, -57],
          ],
          '#c3c9aa',
          2
        );
        rect(c, -10, -39, 18, 9, '#e4c883', INK, 1);
        rect(c, 141, -39, 13, 10, '#bd6a4b', INK, 1);
        line(
          c,
          [
            [-9, -19],
            [154, -19],
          ],
          '#d0caa5',
          4
        );
        line(
          c,
          [
            [21, -50],
            [21, -22],
          ],
          '#284737',
          1.5
        );
        line(
          c,
          [
            [105, -51],
            [105, -23],
          ],
          '#284737',
          1.5
        );
        rect(c, 77, -47, 11, 3, '#c9c8a2');
      } else if (d.type === 'dumpster') {
        plate(c, 0, -54, 76, 46, '#557d5c', '#9eb38c');
        poly(
          c,
          [
            [-5, -54],
            [3, -64],
            [76, -64],
            [82, -54],
          ],
          '#8a9d75',
          INK,
          2
        );
        for (let i = 0; i < 4; i++) rect(c, 10 + i * 17, -47, 5, 31, '#314f3b');
        for (const xx of [8, 64]) ell(c, xx, -5, 6, 6, '#284636', INK, 1);
        rect(c, 21, -38, 32, 18, '#d6c894', INK, 1);
        text(c, 'M', 37, -28, 16, '#42634b', 'center', null);
      } else if (d.type === 'hydrant') {
        rounded(c, -11, -48, 22, 46, 5, '#b26e49', INK, 2);
        ell(c, 0, -47, 14, 7, '#d39b5a', INK, 2);
        rect(c, -21, -31, 42, 10, '#a86b43', INK, 2);
        bolt(c, 0, -24, 5);
        rect(c, -15, -6, 30, 7, '#8c7551', INK, 1.5);
      } else if (d.type === 'bench') {
        for (let i = 0; i < 3; i++) rect(c, 0, -56 + i * 10, 99, 7, '#a98d5d', INK, 1.3);
        rect(c, -4, -22, 108, 9, '#c0a16e', INK, 1.8);
        for (const xx of [11, 83])
          line(
            c,
            [
              [xx, -57],
              [xx, -2],
            ],
            '#48644d',
            5
          );
      } else if (d.type === 'fence') {
        const fw = n(d.w, 190);
        for (let xx = 0; xx < fw; xx += 48)
          line(
            c,
            [
              [xx, 0],
              [xx, -89],
            ],
            p.roof,
            4
          );
        for (let yy = -69; yy < -8; yy += 22)
          line(
            c,
            [
              [0, yy],
              [fw, yy],
            ],
            p.side,
            2
          );
        for (let xx = 0; xx < fw; xx += 22)
          line(
            c,
            [
              [xx, -85],
              [Math.min(fw, xx + 40), -8],
            ],
            p.side,
            1
          );
        line(
          c,
          [
            [0, -87],
            [fw, -87],
          ],
          p.roof,
          3
        );
      } else if (d.type === 'barrier') {
        // Background site board: thin supports and tall warning panel, no collision silhouette.
        for (const xx of [4, 104])
          line(
            c,
            [
              [xx, -4],
              [xx + 5, -80],
            ],
            '#7d8b70',
            5
          );
        plate(c, -3, -82, 120, 28, '#b9a064', '#e2ce8e');
        stripes(c, 1, -77, 112, 17, '#d4b95c');
      } else if (d.type === 'crane') {
        const cw = n(d.w, 360),
          top = -286,
          mx = 38;
        line(
          c,
          [
            [mx - 23, -4],
            [mx - 15, top],
            [mx + 14, top],
            [mx + 23, -4],
          ],
          '#717c61',
          8
        );
        for (let yy = -35; yy > top + 10; yy -= 44) {
          line(
            c,
            [
              [mx - 20, yy],
              [mx + 18, yy - 40],
              [mx - 18, yy - 40],
              [mx + 20, yy],
            ],
            '#b3a66d',
            3
          );
        }
        line(
          c,
          [
            [mx - 58, top],
            [cw - 12, top],
          ],
          '#d1b05b',
          13
        );
        for (let xx = mx - 57; xx < cw - 31; xx += 41)
          line(
            c,
            [
              [xx, top],
              [xx + 20, top - 24],
              [xx + 41, top],
            ],
            '#8c8555',
            3
          );
        rect(c, mx - 57, top - 20, 39, 34, '#a4a16e', INK, 2);
        plate(c, mx - 17, top - 10, 52, 42, '#ae9852', '#e4c778');
        rect(c, mx - 9, top - 3, 34, 23, '#466c5b', INK, 2);
        plate(c, mx - 32, -18, 67, 18, '#7f8b66');
      } else if (d.type === 'excavator') {
        const s = n(d.w, 240) / 240;
        c.scale(s, s);
        this._tracks(c, 0, -35, 151, 0, false);
        poly(
          c,
          [
            [10, -35],
            [11, -77],
            [80, -77],
            [102, -56],
            [146, -49],
            [145, -35],
          ],
          '#b69746',
          INK,
          3
        );
        poly(
          c,
          [
            [31, -76],
            [36, -123],
            [87, -123],
            [103, -76],
          ],
          '#d3b35c',
          INK,
          3
        );
        poly(
          c,
          [
            [42, -115],
            [78, -115],
            [90, -81],
            [39, -81],
          ],
          '#46685a',
          INK,
          2
        );
        rect(c, 113, -76, 35, 35, '#c9aa54', INK, 2);
        for (let q = 0; q < 4; q++) rect(c, 119 + q * 6, -70, 3, 21, '#576047');
        line(
          c,
          [
            [101, -81],
            [139, -156],
            [197, -118],
          ],
          '#554f35',
          17
        );
        line(
          c,
          [
            [101, -81],
            [139, -156],
            [197, -118],
          ],
          '#d3b151',
          10
        );
        line(
          c,
          [
            [125, -104],
            [142, -139],
            [191, -109],
          ],
          '#aeb18b',
          4
        );
        poly(
          c,
          [
            [190, -127],
            [220, -118],
            [231, -83],
            [205, -79],
            [190, -96],
          ],
          '#8b8d61',
          INK,
          3
        );
        for (let q = 0; q < 3; q++)
          line(
            c,
            [
              [207 + q * 8, -81],
              [210 + q * 8, -72],
            ],
            '#d0b770',
            4
          );
      } else if (d.type === 'pipes') {
        for (let k = 0; k < 3; k++) {
          const px = k * 43;
          pipe(
            c,
            [
              [px, 0],
              [px, -67 - k * 19],
              [px + 72, -67 - k * 19],
            ],
            12,
            p.trim
          );
          ell(c, px + 25, -67 - k * 19, 10, 10, p.accent, INK, 2);
          line(
            c,
            [
              [px + 25, -75 - k * 19],
              [px + 25, -59 - k * 19],
            ],
            p.roof,
            2
          );
        }
      } else if (d.type === 'tanks') {
        const tw = Math.max(150, n(d.w, 190));
        for (let k = 0; k < 2; k++) {
          const tx = k * tw * 0.48,
            hh = 134 + k * 34;
          rounded(c, tx, -hh, tw * 0.42, hh - 16, 17, '#94b3a3', INK, 3);
          ell(c, tx + tw * 0.21, -hh + 7, tw * 0.21, 13, '#c0ceaf', INK, 2);
          rect(c, tx + 11, -hh + 29, tw * 0.42 - 22, 36, '#416f6b', INK, 1);
          text(c, k ? 'WET' : 'FOOD', tx + tw * 0.21, -hh + 47, 15, '#dce4bd', 'center', null);
          pipe(
            c,
            [
              [tx + tw * 0.21, -hh],
              [tx + tw * 0.21, -hh - 25],
              [tx + tw * 0.4, -hh - 25],
            ],
            7,
            '#abc2a8'
          );
          for (const foot of [tx + 13, tx + tw * 0.42 - 14])
            line(
              c,
              [
                [foot, -23],
                [foot, -2],
              ],
              '#587b68',
              7
            );
        }
      } else if (d.type === 'conveyor') {
        const cw = n(d.w, 280);
        for (let xx = 17; xx < cw; xx += 72)
          line(
            c,
            [
              [xx, -39],
              [xx - 4, -2],
            ],
            '#739781',
            6
          );
        rect(c, 0, -55, cw, 22, '#2a5352', INK, 3);
        rect(c, 3, -52, cw - 6, 6, '#aec5a8');
        for (let xx = 15; xx < cw - 8; xx += 23) ell(c, xx, -41, 7, 7, '#7c9e85', INK, 1.3);
        line(
          c,
          [
            [18, -118],
            [18, -61],
          ],
          '#789b85',
          4
        );
        line(
          c,
          [
            [18, -118],
            [cw - 18, -118],
            [cw - 18, -61],
          ],
          '#789b85',
          4
        );
        text(c, 'NASSFUTTER', cw / 2, -102, 14, '#d5ddbb', 'center', null);
      } else if (d.type === 'sign') {
        const label = d.label || 'WEITER',
          sw = label.length > 14 ? 164 : 138;
        line(
          c,
          [
            [0, -3],
            [0, -75],
          ],
          p.roof,
          5
        );
        this._sign(c, -14, -94, sw, 25, label, id === 'chefetage' ? '#c7d4ad' : '#ddc38a');
        if (label.startsWith('SPRUNG')) {
          poly(
            c,
            [
              [5, -111],
              [13, -120],
              [21, -111],
              [16, -111],
              [16, -101],
              [10, -101],
              [10, -111],
            ],
            p.trim,
            INK,
            1.5
          );
        }
      }
      c.restore();
    }
    _worldMotion(c, world, cam, w, game) {
      const t = this.reducedMotion ? 0 : this.time,
        p = WORLD_PALETTE[world.id];
      for (const d of world.decor || []) {
        if (d.x + n(d.w, 190) < cam - 100 || d.x > cam + w + 100) continue;
        const x = d.x,
          y = n(d.y, GROUND);
        if (d.type === 'crane') {
          const xx = x + n(d.w, 360) - 64,
            sway = Math.sin(t * 0.65 + n(d.seed)) * (this.reducedMotion ? 0 : 12);
          line(
            c,
            [
              [xx, y - 286],
              [xx + sway, y - 142],
            ],
            '#445a47',
            2
          );
          plate(c, xx + sway - 10, y - 147, 20, 24, '#bb9d54');
          line(
            c,
            [
              [xx + sway, y - 122],
              [xx + sway, y - 109],
              [xx + sway - 10, y - 102],
            ],
            '#a8a77a',
            6
          );
        } else if (d.type === 'conveyor') {
          const cw = n(d.w, 280),
            shift = (t * 25) % 38;
          c.save();
          c.beginPath();
          c.rect(x + 4, y - 93, cw - 8, 40);
          c.clip();
          for (let xx = x - 35 + shift; xx < x + cw; xx += 38) {
            rect(c, xx, y - 82, 21, 26, '#c6cba6', INK, 1.3);
            ell(c, xx + 10.5, y - 82, 10.5, 3, '#e0daba', INK, 1);
            rect(c, xx + 3, y - 75, 15, 12, '#7a9c75');
            text(c, 'F', xx + 11, y - 68, 10, '#e9e5bd', 'center', null);
          }
          c.restore();
        } else if (d.type === 'lamp') {
          c.save();
          c.globalAlpha = this.reducedMotion ? 0.12 : 0.105 + Math.sin(t * 1.5 + d.seed) * 0.025;
          poly(
            c,
            [
              [x + 34, y - 171],
              [x + 58, y - 171],
              [x + 107, y - 10],
              [x - 14, y - 10],
            ],
            '#f2df9b',
            null
          );
          c.restore();
        }
      }
      for (const b of world.buildings || []) {
        if (b.x + b.w < cam - 40 || b.x > cam + w + 40) continue;
        if (world.id === 'burgerhof' && ['shop', 'diner'].includes(b.type)) {
          const yy = Math.max(b.roofY + 79, GROUND - 131) - 1,
            sway = Math.sin(t * 1.6 + b.detailSeed) * (this.reducedMotion ? 0 : 1.7);
          for (let xx = b.x + 13; xx < b.x + b.w - 12; xx += 29)
            poly(
              c,
              [
                [xx, yy],
                [Math.min(xx + 28, b.x + b.w - 12), yy],
                [Math.min(xx + 27, b.x + b.w - 12), yy + 6 + sway],
                [xx + 2, yy + 6 + sway],
              ],
              Math.floor((xx - b.x) / 29) % 2 ? '#d6b881' : b.type === 'diner' ? '#a7513e' : '#47745a',
              INK,
              0.8
            );
        }
        if (world.id === 'chefetage') {
          const on = game?.state === 'victory' || Math.sin(t * 2 + b.detailSeed) > -0.7;
          for (const xx of [b.x + 16, b.x + b.w - 16])
            ell(c, xx, b.roofY + 16, 3.5, 3.5, on ? '#bfdc9c' : '#51786b', INK, 0.8);
        }
      }
    }
    _idleWorldDoors(c, world, game) {
      const active = new Set((game?.arrivals || []).filter((a) => a.kind === 'door').map((a) => a.id));
      for (const d of world.doors || [])
        if (!active.has(d.id) && d.x > n(game?.cameraX) - 100 && d.x < n(game?.cameraX) + this.viewWidth + 100) {
          this._worldDoor(c, { ...d, open: 0 }, false, world.id);
          this._worldDoor(c, { ...d, open: 0 }, true, world.id);
        }
    }
    _worldDoor(c, a, front, id) {
      const p = WORLD_PALETTE[id] || WORLD_PALETTE.burgerhof,
        x = n(a.x),
        y = n(a.y, GROUND),
        open = clamp(n(a.open), 0, 1),
        site = id === 'abriss',
        central = id === 'chefetage';
      const header = ['garage', 'workshop'].includes(a.style) ? 43 : 58,
        frameY = Math.max(-145, n(a.roofY, y - 220) - y + header),
        innerY = frameY + 7,
        hh = -innerY;
      c.save();
      c.translate(x, y);
      if (!front) {
        rect(c, -50, frameY + 5, 100, -frameY - 5, central ? '#23464d' : site ? '#354a3c' : '#243e2c', INK, 2.3);
        rect(c, -45, innerY, 90, hh, central ? '#2b5556' : '#273f2d');
        const shutter = hh * (1 - open);
        c.save();
        c.beginPath();
        c.rect(-45, innerY, 90, hh);
        c.clip();
        for (let yy = innerY; yy < innerY + shutter; yy += 9) {
          rect(c, -45, yy, 90, 8, central ? '#7ea39b' : site ? '#9caa88' : '#8f9d75', INK, 0.8);
          line(
            c,
            [
              [-43, yy + 1],
              [43, yy + 1],
            ],
            p.trim,
            1.2
          );
        }
        c.restore();
        if (open < 0.98) rect(c, -45, innerY + shutter - 5, 90, 6, p.roof, INK, 1);
        rect(c, -55, frameY, 110, 8, p.trim, INK, 2);
        rect(c, -45, -2, 90, 4, p.trim);
        ell(c, 49, frameY + 4, 3.5, 3.5, open > 0.2 ? '#e8d17b' : central ? '#9ac6a3' : '#916f42', INK, 1);
      } else {
        for (const xx of [-54, 46]) {
          rect(c, xx, frameY + 8, 8, -frameY - 8, p.roof, INK, 1.2);
          if (site || !central) stripes(c, xx + 1, frameY + 12, 6, -frameY - 14, site ? '#d2b75d' : '#b6af72');
          else rect(c, xx + 3, frameY + 14, 2, -frameY - 16, '#b7d4b8');
        }
      }
      c.restore();
    }

    _sign(c, x, y, w, h, label, color = '#d9ad57') {
      rect(c, x - 3, y - 3, w + 6, h + 6, INK);
      rect(c, x, y, w, h, color, '#f0d28a', 2);
      rect(c, x + 2, y + h - 6, w - 4, 4, '#9f693c');
      text(
        c,
        label,
        x + w / 2,
        y + h / 2 - 1,
        Math.min(23, (w / Math.max(8, label.length)) * 1.2),
        '#273e32',
        'center',
        null
      );
      bolt(c, x + 5, y + 5);
      bolt(c, x + w - 5, y + 5);
    }
    _ramp(c, p, id) {
      const palette = WORLD_PALETTE[id] || WORLD_PALETTE.burgerhof,
        x1 = p.x1,
        y1 = p.y1,
        x2 = p.x2,
        y2 = p.y2,
        metal = p.material === 'metal',
        dx = x2 - x1,
        dy = y2 - y1;
      // Open supports keep the ground route visible; the collision slope is the bright top edge.
      for (let xx = x1 + 38; xx < x2 - 20; xx += 78) {
        const yy = y1 + ((xx - x1) / dx) * dy;
        line(
          c,
          [
            [xx, yy + 8],
            [xx, GROUND - 3],
          ],
          metal ? '#5d7b6b' : '#7e7552',
          5
        );
        if (yy < GROUND - 80)
          line(
            c,
            [
              [xx, yy + 36],
              [Math.min(xx + 51, x2), GROUND - 5],
            ],
            metal ? '#93a98a' : '#ad9b6a',
            3
          );
      }
      poly(
        c,
        [
          [x1, y1],
          [x2, y2],
          [x2, y2 + 10],
          [x1, y1 + 10],
        ],
        metal ? '#657f6b' : '#9d8859',
        INK,
        2
      );
      line(
        c,
        [
          [x1, y1],
          [x2, y2],
        ],
        '#e8d599',
        3
      );
      const count = Math.ceil(dx / 23);
      for (let i = 0; i < count; i++) {
        const u = i / count,
          xx = x1 + dx * u,
          yy = y1 + dy * u;
        line(
          c,
          [
            [xx + 3, yy + 4],
            [Math.min(x2, xx + 17), yy + 4 + (p.type === 'stairs' ? 0 : (dy / dx) * 14)],
          ],
          metal ? '#b4c1a0' : '#cdb37c',
          2
        );
      }
      const rise = y2 < y1;
      line(
        c,
        [
          [rise ? x1 : x2, (rise ? y1 : y2) - 2],
          [rise ? x1 : x2, (rise ? y1 : y2) + 10],
        ],
        palette.trim,
        4
      );
      for (const u of [0.2, 0.55, 0.88]) {
        const xx = x1 + dx * u,
          yy = y1 + dy * u;
        line(
          c,
          [
            [xx, yy - 3],
            [xx, yy - 31],
          ],
          palette.roof,
          2.5
        );
      }
      line(
        c,
        [
          [x1 + dx * 0.2, y1 + dy * 0.2 - 31],
          [x1 + dx * 0.88, y1 + dy * 0.88 - 31],
        ],
        palette.roof,
        2
      );
    }
    _worldSolid(c, p, id) {
      if (p.concealed) return;
      const color = id === 'burgerhof' ? '#a28b58' : '#879c85';
      plate(c, p.x, p.y, p.w, p.h, color, id === 'chefetage' ? '#b3d1b0' : '#d7bd7d');
      if (p.material === 'wood')
        line(
          c,
          [
            [p.x + 7, p.y + 7],
            [p.x + p.w - 7, p.y + p.h - 6],
          ],
          '#615e3c',
          4
        );
      else stripes(c, p.x + 5, p.y + 6, p.w - 10, 8, '#d7bf71');
    }

    _platform(c, p, id) {
      const y = n(p.y),
        x = n(p.x),
        w = n(p.w, 100),
        h = Math.max(10, n(p.h, 14)),
        pal = WORLD_PALETTE[id] || WORLD_PALETTE.burgerhof;
      if (p.type === 'carRoof') return;
      if (p.type === 'car') {
        this._object(c, { x: x + w / 2, y, type: 'car', w: 145, h: 79 });
        for (const u of [x + 30, x + w - 30])
          pipe(
            c,
            [
              [u, 419],
              [u, y + 10],
            ],
            9,
            '#7f8677'
          );
      }
      if (p.type === 'lift') {
        for (const u of [x + 17, x + w - 17])
          line(
            c,
            [
              [u, p.startY - 33],
              [u, 419],
            ],
            '#59665e',
            4
          );
        stripes(c, x, y + 10, w, 9);
      }
      if (p.type === 'train') {
        rect(c, x, y - 124, w, 124, '#282d4a', INK, 3);
        rect(c, x, y - 124, w, 8, '#96949c');
        for (let u = x + 13; u < x + w - 48; u += 62) {
          rounded(c, u, y - 96, 47, 54, 6, '#6e7194', INK, 2);
          rect(c, u + 4, y - 90, 39, 33, '#f9c56f');
        }
        line(
          c,
          [
            [x, y - 24],
            [x + w, y - 24],
          ],
          '#cc7b4b',
          5
        );
        rect(c, x, y, w, 44, '#414c72', INK, 3);
        for (let u = x + 14; u < x + w - 38; u += 58) rect(c, u, y + 13, 35, 17, '#ffd484', INK, 2);
      }
      if (p.type === 'belt') {
        this._belt(c, x, y, w, this.time * (this._lastGame?.flags.belt || 1));
        return;
      }
      if (p.type === 'float' || p.type === 'ice') {
        rounded(c, x, y, w, 24, 9, p.type === 'float' ? '#ce7335' : '#a1e2fa', INK, 3);
        line(
          c,
          [
            [x + 5, y],
            [x + w - 6, y],
          ],
          '#d5faff',
          4
        );
        return;
      }
      if (p.fallAt) stripes(c, x, y - 8, w, 8, '#ff7849');
      if (p.glass) {
        rect(c, x, y - 105, w, 105, '#96c8bd25');
        rect(c, x, y - 112, w, 8, '#7b9e96', INK, 2);
        for (let xx = x + 3; xx < x + w; xx += 43) {
          line(
            c,
            [
              [xx, y - 104],
              [xx, y - 2],
            ],
            '#a8c5b1',
            3
          );
          poly(
            c,
            [
              [xx + 4, y - 98],
              [Math.min(xx + 32, x + w - 2), y - 98],
              [xx + 4, y - 52],
            ],
            '#d5e7cf2a',
            null
          );
        }
        line(
          c,
          [
            [x, y - 43],
            [x + w, y - 43],
          ],
          '#a8c5b1',
          2
        );
        line(
          c,
          [
            [x + 2, y - 110],
            [x + w - 2, y - 110],
          ],
          '#d9e3c2',
          2
        );
      }
      if (p.type === 'bridge') {
        for (const xx of [x + 6, x + w - 12]) {
          rect(c, xx, y + h, 9, GROUND - y - h, '#8c977d', INK, 1.5);
          rect(c, xx - 5, GROUND - 10, 19, 10, '#b3b08b', INK, 1.4);
        }
        for (let xx = x + 5; xx < x + w - 2; xx += 31) {
          line(
            c,
            [
              [xx, y - 3],
              [xx, y - 34],
            ],
            '#6d8269',
            3
          );
          line(
            c,
            [
              [xx, y + 10],
              [Math.min(xx + 31, x + w - 3), y + 25],
              [Math.min(xx + 62, x + w - 3), y + 10],
            ],
            '#9b9f7a',
            3
          );
        }
        line(
          c,
          [
            [x + 3, y - 34],
            [x + w - 3, y - 34],
          ],
          '#6d8269',
          3
        );
      } else if (p.type === 'grate' && !p.glass && !p.buildingId) {
        for (const xx of [x + 7, x + w - 11])
          line(
            c,
            [
              [xx, y + 10],
              [xx, GROUND - 4],
            ],
            '#72866d',
            5
          );
        line(
          c,
          [
            [x + 10, y + 28],
            [x + w - 12, GROUND - 6],
          ],
          '#8c9c78',
          3
        );
        for (let xx = x + 5; xx < x + w - 2; xx += 40)
          line(
            c,
            [
              [xx, y - 3],
              [xx, y - 29],
            ],
            pal.roof,
            2
          );
        line(
          c,
          [
            [x + 4, y - 29],
            [x + w - 4, y - 29],
          ],
          pal.roof,
          2
        );
      }
      const base =
        p.type === 'roof' ? (id === 'burgerhof' ? '#7c7753' : id === 'abriss' ? '#90947a' : '#5b8179') : '#5a7865';
      if (p.type === 'roof') {
        rect(c, x, y, w, h, base, INK, 2);
        line(
          c,
          [
            [x + 2, y + h - 3],
            [x + w - 2, y + h - 3],
          ],
          pal.side,
          2
        );
        for (let xx = x + 6; xx < x + w - 7; xx += 38) {
          rect(c, xx, y + 6, 24, 2, '#c1c59a55');
        }
      } else {
        rect(c, x, y + h - 3, w, 3, base, INK, 1);
        for (let xx = x + 5; xx < x + w - 4; xx += 13)
          line(
            c,
            [
              [xx, y + 3],
              [xx + 6, y + h - 2],
            ],
            '#b7c2a0',
            2
          );
        line(
          c,
          [
            [x, y],
            [x, y + h],
            [x + w, y + h],
            [x + w, y],
          ],
          INK,
          1.5
        );
      }
      rect(c, x, y, w, 3, id === 'chefetage' ? '#d1dec0' : '#e3cc8e');
      for (let xx = x + 7; xx < x + w - 6; xx += 73) bolt(c, xx, y + h * 0.6, 1.4);
    }

    _prop(c, p) {
      const x = n(p.x),
        y = n(p.y, GROUND),
        w = n(p.w, 42),
        h = n(p.h, 45);
      c.save();
      c.translate(x, y);
      if (p.type === 'barrel') {
        ell(c, 0, -3, w * 0.49, 7, '#283d30');
        rounded(c, -w / 2, -h, w, h - 3, 6, '#9e6540', INK, 3);
        rect(c, -w / 2, -h + 9, w, 6, '#454e3b', INK, 1);
        rect(c, -w / 2, -15, w, 6, '#454e3b', INK, 1);
        ell(c, 0, -h + 3, w * 0.48, 5, '#c39459', INK, 2);
        text(c, '!', 0, -h * 0.49, 22, '#ffe3a1', 'center');
      } else if (p.type === 'cage') {
        rect(c, -w / 2, -h, w, h, '#33493a', INK, 3);
        ell(c, 0, -17, 15, 10, '#ae9e70', INK, 2);
        poly(
          c,
          [
            [-12, -24],
            [-13, -38],
            [-3, -30],
            [8, -33],
            [15, -43],
            [17, -24],
          ],
          '#b8a77a',
          INK,
          2
        );
        ell(c, -3, -24, 2, 3, '#243627');
        ell(c, 8, -25, 2, 3, '#243627');
        for (let j = -w / 2 + 5; j < w / 2; j += 11) rect(c, j, -h + 3, 4, h - 6, '#a2aa8b', '#293e30', 1);
        rect(c, -w / 2, -h + 3, w, 7, '#b1b59a');
        rect(c, -6, -h * 0.6, 12, 14, '#ddba5b', INK, 2);
      } else {
        plate(c, -w / 2, -h, w, h, '#9e8251', '#cfb476');
        line(
          c,
          [
            [-w / 2 + 6, -h + 7],
            [w / 2 - 6, -8],
          ],
          '#4b5337',
          6
        );
        line(
          c,
          [
            [-w / 2 + 6, -9],
            [w / 2 - 6, -h + 8],
          ],
          '#4b5337',
          6
        );
        line(
          c,
          [
            [-w / 2 + 6, -h + 5],
            [w / 2 - 6, -10],
          ],
          '#bdaa6a',
          3
        );
        if (p.loot || p.type === 'weapon') text(c, '?', 0, -h / 2, 25, '#fff0b4', 'center');
      }
      c.restore();
    }
    _pickup(c, p) {
      const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3.5 + n(p.id) * 0.83) * 4,
        x = p.x,
        y = p.y + bob;
      ell(c, x, p.y + 19, 20, 4, '#192f2855');
      c.save();
      c.translate(x, y);
      const type = p.type,
        weapon = root.METAL_WEAPONS?.[p.weapon];
      if (type === 'weapon') {
        plate(c, -23, -17, 46, 34, '#b88a4d', '#ffe3a0');
        rect(c, -19, -13, 38, 26, '#f0d19a', INK, 1);
        text(c, weapon?.letter || 'H', 0, 0, 30, weapon?.color || '#b24b31', 'center', '#fff0b7');
      } else if (type === 'rescue') {
        poly(
          c,
          [
            [-13, 0],
            [-15, -18],
            [-4, -9],
            [8, -12],
            [16, -22],
            [17, -1],
          ],
          '#c0ab77',
          INK,
          2
        );
        ell(c, 1, 4, 15, 13, '#c0ab77', INK, 2);
        ell(c, -5, 1, 2, 3, INK);
        ell(c, 8, 1, 2, 3, INK);
      } else {
        const color =
          {
            heal: '#d2b85e',
            ammo: '#9caa68',
            grenade: '#93a295',
            shield: '#8bb7a1',
            nova: '#cfb5cd',
            overdrive: '#e7aa51',
          }[type] || '#dbbc6e';
        plate(c, -17, -17, 34, 34, color);
        if (type === 'heal') {
          rect(c, -11, -11, 22, 22, '#ede0ac', INK, 1);
          poly(
            c,
            [
              [-8, -2],
              [-2, -5],
              [-2, -9],
              [5, -9],
              [5, -5],
              [10, -2],
              [7, 5],
              [-5, 5],
            ],
            '#b45236',
            null
          );
        } else if (type === 'ammo') {
          for (let i = -1; i <= 1; i++) {
            rounded(c, i * 9 - 3, -8, 6, 18, 2, '#e1cb79', INK, 1);
            poly(
              c,
              [
                [i * 9 - 3, -8],
                [i * 9, -13],
                [i * 9 + 3, -8],
              ],
              '#d1834a',
              INK,
              1
            );
          }
        } else if (type === 'grenade') {
          rounded(c, -9, -8, 18, 21, 4, '#435f46', INK, 2);
          rect(c, -6, -13, 12, 6, '#cfbd79', INK, 1);
          line(
            c,
            [
              [6, -14],
              [12, -17],
              [14, -10],
            ],
            '#e8d9a2',
            2
          );
        } else if (type === 'shield') {
          poly(
            c,
            [
              [-11, -9],
              [0, -14],
              [12, -9],
              [10, 4],
              [0, 13],
              [-10, 4],
            ],
            '#d9e2bb',
            INK,
            2
          );
          line(
            c,
            [
              [0, -8],
              [0, 7],
            ],
            '#5b886c',
            3
          );
        } else if (type === 'overdrive') {
          poly(
            c,
            [
              [0, -14],
              [-10, 3],
              [-1, 3],
              [-4, 14],
              [11, -4],
              [3, -4],
              [8, -14],
            ],
            '#fff0ad',
            INK,
            2
          );
        } else if (root.METAL_POWER[type]) text(c, root.METAL_POWER[type][0], 0, 0, 23, CREAM, 'center');
        else star(c, 0, 0, 13, 6, '#fff0cc', 5);
      }
      if (!this.reducedMotion && Math.sin(this.time * 5) > 0.8) {
        star(c, 22, -20, 5, 1.5, '#fff2ab', 4);
        star(c, -20, 14, 3, 1, '#fff2ab', 4);
      }
      c.restore();
    }

    // World-space grips: the loaded diagonal stays on the same two rungs.
    // Only the other pair arcs to its next support, even when aim reverses.
    _climbPose(p) {
      const l = p.ladder,
        grid = root.METAL_LADDER,
        rung = grid.rung(l, p.y),
        last = Math.ceil((l.bottom - l.top - grid.first) / grid.pitch) - 1,
        t = clamp(rung - grid.phase(l, p.y), 0, 1),
        reach = t * t * (3 - 2 * t),
        side = rung % 2 ? -1 : 1,
        arc = this.reducedMotion ? 0 : Math.sin(t * Math.PI),
        over = clamp(1 - (p.y - l.top - 2) / 45, 0, 1),
        transfer = over * over * (3 - 2 * over);
      const paw = (front, fixed) => {
        const sign = front === fixed ? side : -side,
          bar = fixed ? rung : Math.max(0, rung + 1 - 2 * reach),
          x = l.x + sign * (grid.rail - 3 + (fixed ? 0 : arc * 5)),
          y = l.top + grid.first + Math.min(last, bar + (front ? 0 : 3)) * grid.pitch;
        // Plant the forepaw over the lip before the hind paws follow.
        const weight = front ? Math.min(1, transfer * 2) : transfer;
        return {
          x: x + (p.x + sign * 21 - x) * weight,
          y: y + ((front ? l.top : p.y) - y) * weight,
        };
      };
      return {
        hang: 1 - transfer,
        sway: arc * side * (1 - transfer),
        hand: paw(true, true),
        foot: paw(false, true),
        freeHand: paw(true, false),
        freeFoot: paw(false, false),
      };
    }

    // TED_KATZENRIG: separately animated rear/front paws, body, tail, original head and weapon.
    _ted(c, p, dt) {
      const x = n(p.x),
        y = n(p.y, GROUND),
        dir = p.facing === -1 ? -1 : 1,
        t = n(p.animTime, this.time),
        speed = Math.abs(n(p.vx)),
        moving = speed > 12,
        grounded = p.grounded !== false,
        climbing = !!(p.climbing && p.ladder),
        jump = !grounded && !climbing,
        duck = !!p.crouch,
        flash = n(p.fireFlash),
        grippingGun = climbing && !(p.throwTime > 0 || p.reload > 0) &&
          (flash > 0 || (p.shotSerial > 0 && p.shotTime < Math.min(0.22, p.shotCycle)) || p.charge > 0),
        hurt = n(p.hurtTime),
        invisible = n(p.invulnerable) > 0 && Math.floor(this.time * 13) % 3 === 0;
      const travel = Math.sign(n(p.vx)) * dir,
        stepRate = clamp(speed / 235, 0.25, 1.4);
      if (moving && grounded) this._catStride += clamp(n(dt), 0, 0.06) * 18 * stepRate * travel;
      const run = moving ? this._catStride : t * 2.8;
      if (p.vehicle) {
        const driveDir = p.moveFacing === -1 ? -1 : p.moveFacing === 1 ? 1 : Math.sign(n(p.vx)) || dir;
        if (moving) this._tankStride += (clamp(n(dt), 0, 0.06) * speed) / 235;
        this._vehicle(
          c,
          {
            ...p.vehicle,
            boarding: p.boarding,
            x,
            y,
            w: 150,
            h: 115,
            hp: p.vehicle.hp,
            maxHp: p.vehicle.maxHp,
            fireFlash: flash,
            shotTime: p.shotTime,
            shotCycle: p.shotCycle,
            dir: driveDir,
            moveFacing: driveDir,
            aimFacing: dir,
            aim: p.aim,
            vx: n(p.vx),
            trackTime: this._tankStride,
            occupied: true,
          },
          true
        );
        return;
      }
      if (!climbing) ell(c, x, y + 2, 39, 6, '#172e2880');
      c.save();
      c.translate(x, y);
      c.scale(dir, 1);
      if (p.anim === 'defeat') {
        c.translate(0, 4);
        c.rotate(0.18);
      }
      if (invisible) c.globalAlpha = 0.58;
      const climb = climbing ? this._climbPose(p) : null,
        hang = climb?.hang || 0,
        sway = (climb?.sway || 0) * dir,
        bob = grounded && !duck ? (moving ? Math.abs(Math.sin(run)) * 2.1 : Math.sin(run) * 0.55) : 0,
        bodyY = -29 + bob + (duck ? 12 : 0) + n(p.landed) * 29 - n(p.proud) * 3 - 5 * hang,
        bodyRot = climb
          ? -0.9 * hang + sway * 0.07
          : jump ? clamp(n(p.vy) * 0.00015, -0.12, 0.16) : moving ? -0.035 * travel : 0;
      // Tail is anchored to the rump and sways independently of travel direction.
      c.save();
      if (climb) c.translate(-27 * Math.cos(bodyRot), bodyY - 27 * Math.sin(bodyRot));
      else c.translate(-27, bodyY);
      c.beginPath();
      c.moveTo(0, 0);
      if (climb)
        c.bezierCurveTo(-18, -4 + hang * 8, -36 + sway * 5, -17 + hang * 24, -35 + sway * 7, -31 + hang * 25);
      else c.bezierCurveTo(-18, -4, -36, -17, -35 + Math.sin(t * 3) * 4, -31 + Math.sin(t * 4) * 5);
      c.strokeStyle = INK;
      c.lineWidth = 13;
      c.lineCap = 'round';
      c.stroke();
      c.strokeStyle = '#6d756c';
      c.lineWidth = 9;
      c.stroke();
      c.restore();
      const paw = (px, phase, back) => {
        const swing = moving && grounded ? Math.sin(run + phase) : 0,
          lift = moving && grounded ? Math.max(0, Math.cos(run + phase)) : 0,
          py = jump ? -9 : -lift * (duck ? 4 : 8),
          px2 = px + (jump ? (back ? -8 : 5) : swing * (duck ? 5 : 9));
        this._catPaw(c, px, bodyY + 9, px2, py, back);
      };
      if (!climb) {
        paw(-22, Math.PI, true);
        paw(19, 0, true);
      }
      c.save();
      c.translate(0, bodyY);
      c.rotate(bodyRot);
      ell(c, -3, 0, 35, 19, '#727c6c', INK, 2.5);
      ell(c, -1, 8, 28, 10, '#9e9f83');
      if (this.images.ted) {
        c.save();
        c.beginPath();
        c.ellipse(-3, 0, 33, 17, 0, 0, TAU);
        c.clip();
        c.drawImage(this.images.ted, 280, 515, 330, 350, -36, -18, 67, 38);
        c.globalAlpha = 0.12;
        ell(c, -3, 0, 34, 18, '#b2b691');
        c.restore();
      }
      for (let i = 0; i < 8; i++)
        line(
          c,
          [
            [-25 + i * 6, -10],
            [-28 + i * 6, -3],
          ],
          '#485a4b',
          2.2
        );
      line(
        c,
        [
          [-13, -16],
          [-10, 13],
        ],
        INK,
        8
      );
      line(
        c,
        [
          [-13, -16],
          [-10, 13],
        ],
        '#bcab6c',
        5
      );
      line(
        c,
        [
          [15, -15],
          [18, 11],
        ],
        INK,
        8
      );
      line(
        c,
        [
          [15, -15],
          [18, 11],
        ],
        '#b4aa6a',
        5
      );
      line(
        c,
        [
          [-11, -11],
          [16, -13],
        ],
        '#657547',
        6
      );
      rounded(c, -24, -7, 12, 15, 2, '#8b8e5c', INK, 1.5);
      bolt(c, -17, -1, 2);
      c.restore();
      if (climb) {
        // Bend the knees away from the dark rails. The hips stay inside
        // the tilted torso, even when Ted aims across the ladder.
        const grip = (point, front) => {
          const px = (point.x - x) * dir,
            py = point.y - y,
            startX = front ? 0 : -7 * hang + Math.sign(px) * 12 * (1 - hang),
            startY = bodyY + (front ? -2 : 8),
            joint = [(startX + px) * 0.5 + (front ? -6 : 4), (startY + py - 4) * 0.5];
          this._catPaw(c, startX, startY, px - 4, py, !front, joint);
        };
        grip(climb.freeFoot, false);
        grip(climb.foot, false);
        if (!grippingGun && !(p.throwTime > 0 || p.reload > 0)) grip(climb.freeHand, true);
        grip(climb.hand, true);
      } else {
        paw(-20, 0, false);
        paw(21, Math.PI, false);
      }
      // Original cat face remains large enough to read at the normal gameplay scale.
      const aimPitch = clamp(n(p.aim?.y), -1, 1),
        headY = (duck ? -22 : bodyY - 31 + (jump ? -1 : 0)) + aimPitch * 3,
        headX = 23 + (moving ? 1 : 0) - hang * 7 + sway * 2,
        headRot =
          (p.startle > 0 ? -0.33 : p.hp === 1 ? Math.sin(t * 13) * 0.075 : p.idle > 3 ? Math.sin(t * 3) * 0.13 : 0) +
          aimPitch * 0.19 +
          (climb ? sway * 0.035 : jump ? -0.05 : Math.sin(t * 2.4) * 0.018) +
          (p.anim === 'victory' ? Math.sin(this.time * 7) * 0.09 : 0) +
          (hurt > 0 ? -0.13 : 0);
      line(
        c,
        [
          [5, bodyY - 6],
          [18, bodyY - 10],
          [28, bodyY - 7],
        ],
        '#bdad65',
        5
      );
      bolt(c, 15, bodyY - 8, 2);
      // SUCHANKER: SCHUSSABSCHLUSS — the simulation owns the clock, even on redraw and retry.
      // Only the gun and its cycle follow the shot. The mount follows Ted's current stance and aim.
      const age = p.shotSerial > 0 ? n(p.shotTime, 2) : 2,
        cycle = n(p.shotCycle, 0.24),
        pumpEnd = p.lastShotWeapon === 'shotgun' ? cycle * root.METAL_WEAPONS.shotgun.pump.end : 0,
        finishing = age < Math.max(0.075, RECOVERY[p.lastShotWeapon] || 0.12, pumpEnd),
        gun = finishing ? p.lastShotWeapon : p.weapon || 'pistol',
        muzzle = root.METAL_MUZZLE.position(p, gun),
        angle = Math.atan2(muzzle.dy, muzzle.dx * dir);
      c.save();
      c.translate((muzzle.pivotX - x) * dir, muzzle.pivotY - y);
      c.rotate(angle + (finishing ? 0 : n(p.switching) * 1.85));
      if (grippingGun) this._catPaw(c, 0, 3, 11, 11, false);
      this._gun(
        c,
        gun,
        finishing ? flash : 0,
        true,
        muzzle.length,
        gun === p.lastShotWeapon ? age : 2,
        cycle,
        p.charge,
        p.lastShotCharge
      );
      c.restore();
      // The face stays in front of the shoulder mount at steep aim angles and while crouched.
      this._face(c, 'ted', headX, headY - 2, duck ? 43 : 51, duck ? 44 : 53, headRot);
      if (p.reload > 0) {
        const h = Math.sin((p.reload / 0.43) * Math.PI);
        this._catPaw(c, -7, bodyY, -7 + h * 20, bodyY + h * 17, false);
        plate(c, -8, bodyY + h * 14, 11, 17, '#c9a358');
      }
      if (p.swimming) {
        for (let j = 0; j < 3; j++) ell(c, -39 + j * 32, -7 + Math.sin(t * 6 + j) * 4, 23, 7, '#67c1d3b0');
      }
      if (p.skin)
        line(
          c,
          [
            [7, bodyY - 7],
            [-15, bodyY - 10],
            [-35, bodyY - 24 + Math.sin(t * 5) * 4],
          ],
          p.skin === 1 ? '#f65043' : '#62edfa',
          7
        );
      if (!climb && p.idle > 5 && p.idle % 8 < 2) this._catPaw(c, 15, bodyY, 27, headY + 21 + Math.sin(t * 9) * 4, false);
      if (p.proud > 0 || p.switching > 0) star(c, 51, headY - 26, 9, 4, '#ffdf64', 5, t * 4);
      if (p.helper > 0) this._drone(c, -34 * dir, -110 + Math.sin(t * 4) * 6);
      if (this._lastGame?.mission.id === 'frost' && this._lastGame.zone?.kind !== 'warm' && !this.reducedMotion) {
        const u = (t * 1.3) % 1;
        ell(c, 47 + u * 22, headY + 8 - u * 19, 3 + u * 9, 3 + u * 6, 'rgba(255,255,255,' + (0.74 - u * 0.72) + ')');
      }
      if (n(p.throwTime) > 0) {
        c.save();
        c.translate(24, bodyY + 5);
        c.rotate(-1.1);
        line(
          c,
          [
            [0, 0],
            [15, -8],
          ],
          '#8f9780',
          8
        );
        ell(c, 16, -8, 7, 5, '#b2b496', INK, 2);
        c.restore();
      }
      if (p.shield) {
        c.save();
        c.globalAlpha = 0.5 + Math.sin(t * 5) * 0.13;
        c.strokeStyle = '#e8e7b1';
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(0, -41, 56, 53, 0, 0, TAU);
        c.stroke();
        c.restore();
      }
      if (n(p.overdrive) > 0) {
        star(c, -16, -66, 7, 3, '#f3b14b', 5, t);
        line(
          c,
          [
            [-37, -21],
            [-49, -21],
          ],
          '#ffd66a',
          3
        );
      }
      c.restore();
    }
    _catPaw(c, hipX, hipY, footX, footY, back, joint = null) {
      const limb = [[hipX, hipY], [footX, footY - 6]];
      if (joint) {
        limb.splice(1, 0, joint);
        line(c, limb, INK, 12);
        line(c, limb, back ? '#71806a' : '#98a082', 8);
      } else line(c, limb, back ? '#394b42' : '#5d6b5b', 10);
      ell(c, footX + 4, footY - 4, 10, 5, back ? '#657466' : '#9b9d82', INK, 1.8);
      line(
        c,
        [
          [footX + 4, footY - 4],
          [footX + 4, footY - 1],
        ],
        '#354a3c',
        1
      );
    }
    // SUCHANKER: WAFFEN_CHARAKTER — each gun has a distinct mechanical firing cycle.
    _gun(c, id, flash = 0, hero = false, muzzleLength = null, shotTime = 2, shotCycle = null, charge = 0, power = 0) {
      const age = clamp(n(shotTime, 2), 0, 2),
        recovery = RECOVERY[id] || 0.12,
        // Start at the physical muzzle, kick back, then return more slowly under load.
        pulse = age === 2 ? clamp(flash / 0.075, 0, 1)
          : Math.min(1, age / 0.018) * Math.max(0, 1 - age / recovery),
        force =
          {
            pistol: 2.5,
            mg: 1.8,
            shotgun: 7.5,
            rocket: 6,
            flame: 0.7,
            paper: 1.2,
            charge: 9,
            food: 8,
            arc: 2,
            ice: 3,
            acid: 2.4,
            mini: 4,
            plasma: 5,
          }[id] || 2;
      const cycle = Math.max(0.1, n(shotCycle, root.METAL_WEAPONS?.[id]?.rate || 0.52)),
        recoil = force * pulse * (this.reducedMotion ? 0.4 : 1),
        slide = id === 'shotgun' && root.METAL_WEAPONS.shotgun.pump,
        pump = slide && age > cycle * slide.start && age < cycle * slide.end
          ? Math.sin(((age / cycle - slide.start) / (slide.end - slide.start)) * Math.PI) * 10
          : 0;
      c.save();
      c.translate(-recoil, 0);
      const main = hero ? '#7e8970' : '#687668',
        accent = hero ? '#cfad5d' : '#a6ab8a';
      if (muzzleLength === 60) rect(c, 39, -4, 21, 8, main, INK, 2);
      if (['ice', 'food', 'mini', 'arc', 'plasma', 'charge', 'acid'].includes(id)) {
        const color = root.METAL_WEAPONS[id].color;
        plate(c, -5, -8, 35, 17, '#3e4e50');
        rect(c, 20, -4, 24, 8, color, INK, 2);
        if (id === 'arc') for (let j = 0; j < 4; j++) ell(c, 10 + j * 8, 0, 4, 14 - j, color, INK, 1.5);
        if (id === 'plasma') ell(c, 18, 0, 12, 12, color, INK, 3);
        if (id === 'acid') rounded(c, -9, -18, 16, 33, 7, color, INK, 2);
        if (id === 'mini') for (let i = -1; i <= 1; i++) plate(c, 10, i * 10 - 4, 33, 8, color);
        if (id === 'food') for (const x of [2, 18]) rounded(c, x, -16, 15, 29, 5, color, INK, 2);
        if (id === 'charge') {
          const discharge = Math.max(0, 1 - age / recovery),
            energy = Math.max(charge, discharge * power);
          for (const y of [-12, 6]) {
            plate(c, 3, y, 40, 6, color);
            if (energy) rect(c, 5, y + 1, 36 * energy, 3, CREAM);
          }
          if (charge) ell(c, 44, 0, 3 + charge * 12, 3 + charge * 12, '#ffee8baa', CREAM, 1);
          if (discharge) ell(c, 44, 0, 4 + (1 - discharge) * 10, 6 + 9 * power, null, CREAM, 3 * discharge);
        }
        if (id === 'ice') star(c, 24, 0, 16, 7, color, 6, age * 2);
      } else if (id === 'rocket') {
        rounded(c, 0, -9, 40, 18, 5, main, INK, 2.2);
        ell(c, 40, 0, 4, 10, '#293d33', INK, 2);
        rect(c, 2, -12, 16, 5, accent, INK, 1.5);
        rect(c, 10, 9, 8, 9, '#5e6550', INK, 2);
        line(
          c,
          [
            [7, -6],
            [34, -6],
          ],
          '#b7bc9c',
          2
        );
        rect(c, -4, -7, 6, 14, '#ad8750', INK, 1.5);
      } else if (id === 'flame') {
        rounded(c, -9, -11, 22, 23, 5, '#b47446', INK, 2);
        rect(c, 6, -6, 28, 12, '#6c7767', INK, 2);
        rect(c, 28, -9, 16, 18, '#263e30', INK, 2);
        for (let i = 0; i < 3; i++) rect(c, 29 + i * 4, -9, 2, 18, '#b6985a');
        pipe(
          c,
          [
            [1, 11],
            [-6, 20],
            [-18, 16],
          ],
          4,
          '#8f9b77'
        );
        ell(c, 39, 0, 3, 4, flash > 0 ? '#fff2b7' : '#c87a35');
      } else if (id === 'shotgun') {
        rect(c, 0, -5, 44, 10, main, INK, 2);
        rect(c, 20, -8, 23, 4, '#b7b295', INK, 1);
        rounded(c, 8 - pump, 4, 19, 8, 2, '#ad764b', INK, 1.6);
        for (let i = 0; i < 4; i++)
          line(
            c,
            [
              [10 - pump + i * 4, 6],
              [10 - pump + i * 4, 10],
            ],
            '#6f5434',
            1.3
          );
        if (hero && muzzleLength === 44 && pump > 0) {
          ell(c, 18 - pump, 11, 9, 5, '#9b9d82', INK, 1.5);
          for (const x of [15, 20]) line(c, [[x - pump, 8], [x - pump, 11]], '#485a4b', 1.5);
        }
        poly(
          c,
          [
            [0, 3],
            [8, 4],
            [5, 17],
            [-3, 14],
          ],
          '#9f7349',
          INK,
          2
        );
        line(
          c,
          [
            [4, -3],
            [39, -3],
          ],
          '#c3c5a5',
          1.5
        );
      } else if (id === 'paper') {
        rounded(c, -4, -10, 28, 23, 3, main, INK, 2);
        rect(c, 22, -8, 22, 15, '#adb49a', INK, 2);
        ell(c, 37, 0, 7, 9, '#364f40', INK, 2);
        const a = hero ? this.time * (flash > 0 ? 34 : 3) : 0.6;
        for (let i = 0; i < 3; i++) {
          const q = a + (i * TAU) / 3;
          line(
            c,
            [
              [37, 0],
              [37 + Math.cos(q) * 6, Math.sin(q) * 7],
            ],
            '#ece6bc',
            1.7
          );
        }
        rect(c, -2, -15, 18, 7, '#e8e1b9', INK, 1.5);
        line(
          c,
          [
            [1, -12],
            [13, -12],
          ],
          '#8d9b7d',
          1
        );
      } else if (id === 'mg') {
        rounded(c, -3, -7, 28, 15, 2, main, INK, 2);
        rect(c, 24, -4, 20, 8, '#3c5143', INK, 2);
        for (let i = 0; i < 4; i++) rect(c, 26 + i * 5, -4, 2, 8, '#b2b49a');
        poly(
          c,
          [
            [5, 8],
            [17, 8],
            [13, 22],
            [3, 20],
          ],
          '#a59253',
          INK,
          2
        );
        rect(c, 5, -12, 12, 5, accent, INK, 1.4);
        rect(c, 12 - (flash > 0 ? 4 : 0), -5, 8, 3, '#243d2f');
      } else {
        rounded(c, 0, -5, 27, 12, 2, main, INK, 2);
        rect(c, 24, -3, 11, 7, '#354d3a', INK, 1.5);
        poly(
          c,
          [
            [4, 6],
            [14, 6],
            [10, 19],
            [2, 18],
          ],
          '#ab8653',
          INK,
          2
        );
        rect(c, 4, -8, 8, 3, accent, INK, 1);
        line(
          c,
          [
            [1, -3],
            [23, -3],
          ],
          '#bbc1a1',
          1.4
        );
      }
      if (flash > 0) this._muzzleFlash(c, muzzleLength ?? (id === 'pistol' ? 35 : 44), id, false);
      c.restore();
    }
    // SUCHANKER: GEMEINSAME_MUENDUNG — flash transform equals the engine shot origin.
    _muzzleFlash(c, length, weapon, tank = false) {
      if (tank) {
        star(c, length, 0, 27, 5, '#f8b03c', 6, this.time * 9);
        star(c, length, 0, 14, 3, '#fff2b1', 6);
        return;
      }
      if (weapon === 'flame') {
        const w = 34 + Math.sin(this.time * 61) * 5;
        poly(
          c,
          [
            [length - 2, -4],
            [length + w * 0.45, -10],
            [length + w, 0],
            [length + w * 0.5, 10],
            [length - 2, 4],
          ],
          '#e88b32',
          null
        );
        poly(
          c,
          [
            [length - 1, -3],
            [length + w * 0.72, 0],
            [length - 1, 3],
          ],
          '#ffe6a1',
          null
        );
      } else if (weapon === 'shotgun') {
        for (const sign of [-1, 0, 1])
          poly(
            c,
            [
              [length - 2, sign * 2],
              [length + 17, sign * 13],
              [length + 27, sign * 12],
              [length + 10, sign * 4],
            ],
            '#f4bd61',
            null
          );
        star(c, length, 0, 20, 7, '#fff0ba', 7, this.time);
      } else if (weapon === 'mg') {
        poly(
          c,
          [
            [length - 3, -4],
            [length + 12, -7],
            [length + 28, 0],
            [length + 12, 7],
            [length - 3, 4],
          ],
          '#f4ba4f',
          null
        );
        star(c, length, 0, 11, 3, '#fff1b7', 5);
      } else if (weapon === 'paper') {
        star(c, length, 0, 14, 4, '#c6e4c3', 4, this.time * 15);
        line(
          c,
          [
            [length + 8, -9],
            [length + 18, -4],
          ],
          '#e8f0ca',
          2
        );
        line(
          c,
          [
            [length + 8, 9],
            [length + 18, 4],
          ],
          '#e8f0ca',
          2
        );
      } else if (weapon === 'rocket') {
        ell(c, length, 0, 12, 9, '#f5b44a');
        star(c, length, 0, 20, 4, '#ffdda0', 5, this.time * 3);
      } else {
        star(c, length, 0, 13, 4, '#e9a247', 5, this.time * 9);
        star(c, length, 0, 7, 3, '#fff2c0', 5);
      }
    }

    // SUCHANKER: GEGNER_SILHOUETTEN — faces are original; equipment and poses identify the role.
    _enemy(c, e) {
      if (e.hidden) return;
      if (e.entry?.kind === 'drop' && e.state === 'enter' && e.entry.progress < 0.9) {
        const a = e.entry;
        line(
          c,
          [
            [a.targetX - 27, a.targetY - 4],
            [a.targetX + 27, a.targetY - 4],
          ],
          '#ffe271',
          4
        );
        text(c, '↓', a.targetX, a.targetY - 31, 24, '#ffb447', 'center');
      }
      if (['turret', 'spider'].includes(e.role) || (e.role === 'disguise' && !e.revealed)) return this._robot(c, e);
      const family = e.family || 'martin',
        role = e.role || 'gunner',
        x = n(e.x),
        y = n(e.y, GROUND),
        dir = e.dir === 1 ? 1 : -1,
        t = n(e.animTime, this.time),
        moving = Math.abs(n(e.vx)) > 6,
        entry = e.state === 'enter' ? e.entry : null,
        air = !!entry && ['drop', 'jetpack'].includes(entry.kind),
        sentry = e.state === 'sentry',
        jet = role === 'jetpack',
        tele = n(e.telegraph),
        hurt = n(e.hurt),
        aiming = tele > 0 || e.state === 'aim' || e.state === 'attack';
      const body =
          {
            gunner: '#a27646',
            shield: '#687247',
            lobber: '#96683f',
            runner: '#8c526b',
            jetpack: '#624c67',
            bomber: '#a56f42',
            officer: '#3f7775',
            drone: '#5b7c70',
            stamper: '#63766b',
          }[role] || '#70836d',
        light = family === 'martin' ? '#dfb96d' : family === 'diana' ? '#c49a9d' : '#a4bda4';
      if (!e.ghost)
        ell(
          c,
          x,
          e.platformId ? n(e.baseY, y) + 1 : sentry && e.rooftop ? y + 1 : GROUND + 1,
          jet ? 21 : 27,
          5,
          '#17312755'
        );
      c.save();
      c.translate(x, y);
      c.scale(dir, e.crouch ? 0.57 : 1);
      const stride = moving ? Math.sin(t * (role === 'shield' ? 8 : role === 'runner' ? 16 : 12)) : 0,
        bob = jet
          ? Math.sin(t * 5) * 2
          : moving
            ? Math.abs(stride) * (role === 'shield' ? 1 : 2)
            : Math.sin(t * 2) * 0.4;
      c.translate(0, bob);
      if (hurt > 0) {
        c.translate(-Math.min(4, hurt * 25), 0);
        c.globalAlpha = 0.82 + Math.sin(this.time * 90) * 0.15;
      }
      if (entry?.kind === 'drop' && entry.startY < 0 && entry.progress < 0.86) {
        const spread = 1 - clamp((entry.progress - 0.65) / 0.21, 0, 1) * 0.8;
        c.save();
        c.translate(0, -138);
        c.scale(spread, 1);
        c.beginPath();
        c.moveTo(-45, 0);
        c.bezierCurveTo(-42, -55, 42, -55, 45, 0);
        c.quadraticCurveTo(22, -11, 0, 0);
        c.quadraticCurveTo(-22, -11, -45, 0);
        c.fillStyle = family === 'martin' ? '#bb9e5c' : family === 'diana' ? '#ac7d86' : '#94b09b';
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = 2.5;
        c.stroke();
        line(
          c,
          [
            [-45, 0],
            [-12, 77],
            [0, 0],
            [12, 77],
            [45, 0],
          ],
          '#d1c5a0',
          1.7
        );
        line(
          c,
          [
            [0, -40],
            [0, -1],
          ],
          '#e3d5ac',
          2
        );
        c.restore();
      }
      if (jet) {
        plate(c, -35, -70, 29, 43, '#656b64', '#b8ae9b');
        for (const px of [-33, -15]) {
          rounded(c, px, -74, 12, 51, 4, '#819286', INK, 2);
          rect(c, px + 1, -31, 10, 13, '#354c40', INK, 2);
          const tail = air ? 30 : 16 + Math.sin(t * 21) * 5;
          poly(
            c,
            [
              [px, -18],
              [px + 6, -18 + tail],
              [px + 12, -18],
            ],
            '#e89143',
            INK,
            1
          );
          poly(
            c,
            [
              [px + 3, -18],
              [px + 6, -18 + tail * 0.65],
              [px + 9, -18],
            ],
            '#ffebb5',
            null
          );
        }
        line(
          c,
          [
            [-32, -72],
            [-19, -84],
            [-7, -70],
          ],
          '#b3b794',
          3
        );
      }
      if (role === 'lobber') {
        plate(c, -29, -64, 28, 38, '#af8547', '#e5c784');
        for (let i = 0; i < 6; i++) {
          c.save();
          c.translate(-24 + i * 4, -64);
          c.rotate((i - 2) * 0.08);
          rect(c, -2, -22, 5, 27, '#e6c275', INK, 1);
          line(
            c,
            [
              [-1, -19],
              [-1, 2],
            ],
            '#f8df94',
            1
          );
          c.restore();
        }
      }
      if (role === 'stamper') {
        plate(c, -37, -76, 34, 53, '#738c7a', '#bfca9d');
        pipe(
          c,
          [
            [-23, -73],
            [-23, -105],
            [-9, -105],
          ],
          8,
          '#b8c4a7'
        );
        rect(c, -16, -115, 39, 14, '#ac9759', INK, 2);
        stripes(c, -12, -113, 31, 8, '#d9be6c');
        for (let yy = -64; yy < -30; yy += 10) rect(c, -32, yy, 17, 4, '#304d3d');
      }
      const heavy = role === 'shield' || role === 'stamper',
        legWidth = heavy ? 15 : 11;
      for (const [side, off] of [
        [-1, Math.PI],
        [1, 0],
      ]) {
        const step = moving ? Math.sin(t * (role === 'runner' ? 16 : heavy ? 8 : 12) + off) : 0,
          hip = side * 8,
          kneeX = hip + step * (heavy ? 7 : 10),
          footX = hip - step * (heavy ? 7 : 10),
          tuck = air ? 8 : jet ? 5 : 0;
        line(
          c,
          [
            [hip, -26],
            [kneeX, -15 - tuck * 0.5],
            [footX, -5 - tuck],
          ],
          '#263c31',
          legWidth
        );
        line(
          c,
          [
            [hip, -26],
            [kneeX, -15 - tuck * 0.5],
          ],
          body,
          legWidth - 4
        );
        if (heavy) plate(c, kneeX - 6, -21 - tuck, 13, 14, '#91a185', '#c9cba7');
        rounded(c, footX - 7, -8 - tuck, heavy ? 22 : 18, 9, 3, heavy ? '#526a50' : '#394e3c', INK, 2);
        rect(c, footX - 5, -1 - tuck, heavy ? 19 : 15, 2, '#aeb08d');
        if (role === 'runner') {
          ell(c, kneeX, -15, 5, 6, '#b7a76f', INK, 1.5);
          line(
            c,
            [
              [hip - 2, -27],
              [kneeX - 2, -18],
            ],
            '#e7c6a0',
            2.5
          );
        }
      }
      const charging = role === 'runner' && e.state === 'attack',
        lean = charging
          ? 0.34
          : role === 'runner' && moving
            ? 0.13
            : air
              ? 0.06
              : e.state === 'recover' && role === 'stamper'
                ? 0.07
                : 0;
      c.save();
      c.translate(0, -30);
      c.rotate(lean);
      poly(
        c,
        [
          [-16, -28],
          [8, -30],
          [18, -15],
          [14, 5],
          [-14, 5],
          [-19, -11],
        ],
        body,
        INK,
        2.3
      );
      poly(
        c,
        [
          [-10, -27],
          [1, -20],
          [8, -28],
          [9, 1],
          [-10, 1],
        ],
        light,
        INK,
        1.5
      );
      rect(c, -16, -1, 32, 7, '#3b4937', INK, 1);
      rect(c, -2, 0, 8, 5, '#c6b16c', INK, 1);
      line(
        c,
        [
          [-15, -25],
          [-18, -13],
          [-14, -4],
        ],
        '#203a2d',
        3
      );
      line(
        c,
        [
          [7, -26],
          [14, -18],
          [13, -8],
        ],
        light,
        2
      );
      if (role === 'gunner') {
        line(
          c,
          [
            [-16, -27],
            [15, 2],
          ],
          '#413e28',
          8
        );
        for (let i = 0; i < 6; i++) {
          const bx = -14 + i * 5,
            by = -26 + i * 4.7;
          rect(c, bx, by, 7, 4, '#e2bd6e', INK, 0.6);
        }
        plate(c, -24, -11, 12, 16, '#7d784e');
      }
      if (role === 'shield') {
        plate(c, -16, -28, 31, 31, '#697c55', '#b3be8e');
        for (const xx of [-12, 10]) bolt(c, xx, -22, 2);
      }
      if (role === 'lobber') {
        poly(
          c,
          [
            [-10, -25],
            [7, -25],
            [15, 10],
            [-17, 10],
          ],
          '#ded0a4',
          INK,
          1.7
        );
        rect(c, -8, -11, 15, 11, '#a66f42', INK, 1);
        line(
          c,
          [
            [-9, -20],
            [9, -20],
          ],
          '#f4e4b7',
          2
        );
      }
      if (role === 'runner') {
        poly(
          c,
          [
            [-16, -28],
            [-8, -27],
            [-4, 2],
            [-13, 2],
          ],
          '#d4a0a5',
          INK,
          1
        );
        line(
          c,
          [
            [3, -27],
            [12, -10],
            [13, 1],
          ],
          '#efd9b2',
          3
        );
      }
      if (role === 'bomber') {
        poly(
          c,
          [
            [-17, -28],
            [-9, -29],
            [-3, 5],
            [-13, 5],
          ],
          '#dab05e',
          INK,
          1
        );
        poly(
          c,
          [
            [9, -28],
            [15, -23],
            [17, 4],
            [8, 4],
          ],
          '#dab05e',
          INK,
          1
        );
        line(
          c,
          [
            [-17, -6],
            [16, -6],
          ],
          '#efe0a5',
          4
        );
        plate(c, -25, -4, 15, 21, '#736346');
        line(
          c,
          [
            [-20, -19],
            [-20, 8],
          ],
          '#c5c6a7',
          4
        );
        line(
          c,
          [
            [-26, -18],
            [-14, -18],
          ],
          '#c5c6a7',
          5
        );
      }
      if (family === 'lara') {
        poly(
          c,
          [
            [-4, -24],
            [2, -24],
            [5, -12],
            [0, -4],
            [-4, -12],
          ],
          '#e5c575',
          INK,
          1
        );
      }
      if (role === 'officer') {
        plate(c, -18, -29, 10, 7, '#b7aa63');
        plate(c, 8, -30, 11, 7, '#b7aa63');
        for (let i = 0; i < 3; i++) rect(c, -13 + i * 4, -19, 3, 3, i % 2 ? '#d8d5b3' : '#d38d52');
        line(
          c,
          [
            [-13, -10],
            [7, -10],
          ],
          '#b1c0a0',
          1.4
        );
      }
      if (role === 'drone') {
        line(
          c,
          [
            [-15, -26],
            [14, 1],
          ],
          '#3c5345',
          6
        );
        plate(c, -23, -10, 16, 16, '#78967c');
        rect(c, -20, -6, 10, 5, '#c3d291');
      }
      if (role === 'shield') {
        line(
          c,
          [
            [11, -19],
            [26, -12],
            [29, 1],
          ],
          light,
          9
        );
        plate(c, 20, -35, 34, 64, '#667756', '#c4c79a');
        rect(c, 25, -25, 24, 12, '#283d32', INK, 1);
        stripes(c, 24, 7, 26, 15, '#cfb363');
        bolt(c, 37, -7, 4);
        line(
          c,
          [
            [24, -31],
            [50, -31],
          ],
          '#d0d2a2',
          2
        );
      } else if (role === 'lobber' || role === 'bomber') {
        const a = aiming ? -1.1 : entry ? -0.2 : 0.2;
        line(
          c,
          [
            [-12, -15],
            [-25, -4],
          ],
          body,
          9
        );
        c.save();
        c.translate(11, -19);
        c.rotate(a);
        line(
          c,
          [
            [0, 0],
            [17, -5],
            [25, -12],
          ],
          light,
          8
        );
        rounded(c, 19, -26, 17, 16, 4, role === 'lobber' ? '#c49854' : '#73877a', INK, 2);
        if (role === 'lobber') for (let i = 0; i < 3; i++) rect(c, 20 + i * 5, -30, 3, 9, '#e7c77b', INK, 0.7);
        if (aiming) star(c, 28, -29, 5, 2, '#f6c45e', 5);
        c.restore();
      } else if (role === 'drone') {
        line(
          c,
          [
            [9, -18],
            [21, -10],
            [25, -21],
          ],
          light,
          8
        );
        plate(c, 16, -31, 25, 24, '#a1ad87');
        rect(c, 19, -28, 19, 13, '#2f594d', INK, 1);
        rect(c, 23, -24, 11, 3, '#d2c177');
        line(
          c,
          [
            [36, -29],
            [38, -42],
          ],
          '#d1d9ad',
          2
        );
        const dx = -40 + Math.sin(t * 3) * 5,
          dy = sentry ? -47 : -79 + Math.sin(t * 5) * 5;
        this._drone(c, dx, dy, tele);
      } else if (role === 'stamper') {
        line(
          c,
          [
            [10, -20],
            [23, -28],
            [31, -39],
          ],
          light,
          8
        );
        ell(c, 32, -40, 5, 7, '#c6a77a', INK, 2);
        plate(c, -28, -11, 20, 25, '#7b8e75');
        line(
          c,
          [
            [-25, 1],
            [-10, 1],
          ],
          '#c9c7a0',
          3
        );
      } else if (role === 'runner') {
        line(
          c,
          [
            [-13, -19],
            [-25, -4],
            [-18, 5],
          ],
          light,
          8
        );
        line(
          c,
          [
            [12, -18],
            [25, -29],
            [33, -21],
          ],
          light,
          8
        );
        if (this.photos.handR && (e.state === 'recover' || e.state === 'aim' || sentry))
          this._face(c, 'handR', 31, -27, 17, 23, -0.2);
      } else {
        const angle = jet ? 0.1 : aiming ? 0 : sentry ? 0.36 : 0.18;
        c.save();
        c.translate(12, -16);
        c.rotate(angle);
        line(
          c,
          [
            [-20, 3],
            [-4, 9],
            [12, 5],
          ],
          light,
          8
        );
        this._gun(c, role === 'officer' ? 'paper' : 'mg', n(e.fireFlash), false);
        line(
          c,
          [
            [-1, 5],
            [7, 10],
            [14, 4],
          ],
          light,
          7
        );
        c.restore();
      }
      const headW = family === 'diana' ? 37 : family === 'lara' ? 42 : 48,
        headH = family === 'martin' ? 47 : 53;
      this._face(c, family, 1 + (aiming ? 2 : 0), -45, headW, headH, Math.sin(t * 2) * 0.015);
      c.restore();
      this._equipment(c, e);
      if (n(e.burnTime) > 0) {
        for (const bx of [-15, 4, 17]) {
          const tip = -18 - Math.sin(t * 15 + bx) * 8;
          poly(
            c,
            [
              [bx - 6, -4],
              [bx - 3, tip],
              [bx + 3, tip + 8],
              [bx + 7, -4],
            ],
            '#de8c3d99',
            null
          );
          line(
            c,
            [
              [bx, -5],
              [bx, tip + 9],
            ],
            '#f9d77a',
            2
          );
        }
      }
      if (tele > 0.03) {
        const ay = -107 - tele * 4;
        poly(
          c,
          [
            [-7, ay + 8],
            [0, ay - 7],
            [7, ay + 8],
          ],
          '#f8cc6e',
          INK,
          2
        );
        text(c, '!', 0, ay + 3, 12, '#542f1c', 'center', null);
      }
      if (hurt > 0 && e.hp > 0) {
        rect(c, -22, -111, 44, 5, '#243b2e', INK, 1);
        rect(c, -21, -110, 42 * clamp(e.hp / e.maxHp, 0, 1), 3, '#f4bb5a');
      }
      c.restore();
    }
    _drone(c, x, y, tele = 0) {
      c.save();
      c.translate(x, y);
      for (const px of [-21, 21]) {
        line(
          c,
          [
            [0, 0],
            [px, -4],
          ],
          '#415b46',
          4
        );
        ell(c, px, -6, 13, 3, '#c3c5a0', INK, 1);
        line(
          c,
          [
            [px - 14, -6],
            [px + 14, -6],
          ],
          '#e0dbb2',
          2
        );
      }
      rounded(c, -12, -8, 24, 17, 5, '#7e9983', INK, 2);
      ell(c, 1, 0, 5, 5, tele ? '#f6c361' : '#b8d2ad', INK, 1.5);
      rect(c, -5, 10, 10, 5, '#2e4736', INK, 1);
      c.restore();
    }

    // BOSS_MASCHINEN: pilots remain front-facing and clearly visible above their machines.
    _boss(c, b, cam = 0, card = false) {
      const x = n(b.x),
        y = n(b.y, GROUND),
        family = b.family || b.id || 'martin';
      if (x + 220 < cam || x - 220 > cam + (card ? 960 : this._lastGame?.viewWidth || this.viewWidth)) return;
      ell(c, x, y + 4, 133, 12, '#102b2477');
      c.save();
      c.translate(x, y);
      const t = this.time,
        shake = n(b.hurt) > 0 && !b.weakOpen ? Math.sin(t * 100) * 2 : 0,
        angry = b.phase >= 2;
      c.translate(shake, 0);
      if (b.dead) {
        const d = clamp(n(b.timer), 0, 2.4);
        c.translate(0, Math.min(30, d * 22));
        c.rotate(Math.sin(d * 9) * 0.015 + d * 0.015);
      }
      if (family === 'martin' && b.phase < 3) this._martinBoss(c, b, t, angry);
      else if (family === 'diana') this._dianaBoss(c, b, t, angry);
      else if (family === 'lara') this._laraBoss(c, b, t, angry);
      else this._machine(c, b, t);
      this._parts(c, b, t);
      if (angry) {
        for (let i = 0; i < 4; i++) {
          const u = (t * 0.6 + i * 0.25) % 1,
            cx = -83 + i * 46 + Math.sin(u * 6 + i) * 10,
            cy = -95 - u * 95;
          ell(c, cx, cy, 9 + u * 15, 10 + u * 12, 'rgba(37,48,36,' + (1 - u) * 0.3 + ')');
        }
      }
      if (n(b.telegraph) > 0.01) {
        const tt = n(b.telegraph);
        c.save();
        c.globalAlpha = 0.45 + Math.sin(t * 24) * 0.3;
        stripes(c, -115, -240, 230, 8, '#e9b94c');
        c.restore();
        text(c, '!', 0, -253, 29, '#f8ce6a', 'center');
      }
      c.restore();
      if (b.dead && this.photos[family]) {
        const d = clamp(n(b.timer), 0, 2.4),
          px = x - d * 80,
          py = y - 188 - d * 210 + d * d * 85;
        c.save();
        c.translate(px, py);
        c.rotate(-d * 2);
        plate(c, -27, 20, 54, 14, '#66795b');
        this._face(c, family, 0, -8, family === 'diana' ? 49 : 59, 63, 0);
        if (family === 'martin') {
          ell(c, 35, 13, 15, 7, '#d5a05b', INK, 2);
          line(
            c,
            [
              [22, 15],
              [47, 15],
            ],
            '#6d913f',
            4
          );
          line(
            c,
            [
              [22, 19],
              [47, 19],
            ],
            '#a05a35',
            4
          );
        }
        c.restore();
      }
    }
    _tracks(c, x, y, w, t, moving = true) {
      rounded(c, x, y, w, 41, 20, '#263a2f', INK, 4);
      rounded(c, x + 6, y + 5, w - 12, 30, 15, '#617258', INK, 2);
      for (let q = 0; q < Math.floor(w / 30); q++) {
        const cx = x + 19 + (q * (w - 38)) / (Math.floor(w / 30) - 1);
        ell(c, cx, y + 20, 13, 13, '#86906b', INK, 2);
        ell(c, cx, y + 20, 5, 5, '#344a35', INK, 1);
        const a = t * 4 + q;
        line(
          c,
          [
            [cx - Math.cos(a) * 9, y + 20 - Math.sin(a) * 9],
            [cx + Math.cos(a) * 9, y + 20 + Math.sin(a) * 9],
          ],
          '#b2b08b',
          2
        );
      }
      const shift = (t * 26) % 17;
      for (let xx = x + 7 - shift; xx < x + w - 7; xx += 17) {
        rect(c, xx, y + 1, 9, 4, '#9b9f79');
        rect(c, xx, y + 36, 9, 4, '#9b9f79');
      }
    }
    _bossPose(b) {
      const progress = clamp(n(b.timer) / Math.max(0.001, n(b.duration, 1)), 0, 1),
        windup = b.state === 'aim' ? progress : 0,
        attack = b.state === 'attack' ? progress : 0,
        recovery = b.state === 'recover' ? progress : 0;
      let slamLift = 0;
      if (b.attack === 'slam' && b.state === 'aim') slamLift = 60 * windup;
      else if (b.attack === 'slam' && b.state === 'attack') {
        const tm = n(b.timer);
        slamLift =
          tm < 0.38
            ? 60 - 142 * Math.pow(clamp(tm / 0.38, 0, 1), 2)
            : tm < 0.63
              ? -82
              : -82 * (1 - clamp((tm - 0.63) / 0.32, 0, 1));
      }
      return { windup, attack, recovery, slamLift };
    }
    _martinBoss(c, b, t, angry) {
      const pose = this._bossPose(b),
        bob =
          this.reducedMotion || b.weakOpen
            ? 0
            : b.state === 'attack' && b.attack === 'ram'
              ? Math.sin(t * 12) * 1.5
              : b.state === 'recover'
                ? Math.sin(Math.PI * pose.recovery) * 1.2
                : Math.sin(t * 3) * 0.35;
      this._tracks(
        c,
        -127,
        -44,
        254,
        b.state === 'attack' && b.attack === 'ram' ? n(b.x) * 0.012 : 0,
        b.state === 'attack' && b.attack === 'ram'
      );
      c.save();
      c.translate(0, bob);
      poly(
        c,
        [
          [-119, -43],
          [-113, -92],
          [-76, -121],
          [71, -121],
          [114, -92],
          [122, -43],
        ],
        angry ? '#657052' : '#8c8552',
        INK,
        4
      );
      plate(c, -108, -87, 78, 38, '#657454', '#c3bb83');
      plate(c, 33, -87, 75, 38, '#657454', '#c3bb83');
      for (let i = 0; i < 6; i++) rect(c, -100 + i * 10, -79, 5, 19, '#2c422d');
      for (let i = 0; i < 6; i++) rect(c, 40 + i * 10, -79, 5, 19, '#2c422d');
      // Open turret, visible pilot and controls.
      rect(c, -48, -159, 97, 55, '#394d35', INK, 3);
      ell(c, 1, -151, 55, 12, '#b5a76c', INK, 3);
      poly(
        c,
        [
          [-29, -173],
          [21, -173],
          [37, -131],
          [-37, -131],
        ],
        '#bd7744',
        INK,
        3
      );
      line(
        c,
        [
          [-28, -155],
          [-49, -140],
          [-62, -155],
        ],
        '#b29867',
        13
      );
      line(
        c,
        [
          [23, -154],
          [48, -144],
          [57, -164],
        ],
        '#c2a477',
        13
      );
      for (const xx of [-61, 58]) {
        line(
          c,
          [
            [xx, -155],
            [xx, -122],
          ],
          '#263d2d',
          5
        );
        ell(c, xx, -159, 6, 6, '#d9b96d', INK, 2);
      }
      if (!b.dead) this._face(c, 'martin', 0, -192, 78, 76, Math.sin(t * 2) * 0.025);
      // Burger cannon and bolted muzzle.
      c.save();
      c.translate(-62, -112);
      const recoil =
        b.state === 'attack' && ['mg', 'ketchup'].includes(b.attack)
          ? -Math.pow(1 - (n(b.timer) % (b.attack === 'mg' ? 0.17 : 0.28)) / (b.attack === 'mg' ? 0.17 : 0.28), 2) * 7
          : 0;
      c.translate(recoil, 0);
      rounded(c, -86, -15, 93, 30, 6, '#6d7955', INK, 3);
      plate(c, -91, -20, 19, 41, '#a3a274');
      for (let j = 0; j < 3; j++) rect(c, -67 + j * 17, -13, 7, 26, '#3e543c', INK, 2);
      c.restore();
      plate(c, -25, -91, 53, 50, b.weakOpen ? '#b16836' : '#8b7449');
      if (b.weakOpen) {
        rect(c, -18, -83, 39, 33, '#392f22', INK, 2);
        for (let i = 0; i < 4; i++) rect(c, -14 + i * 9, -78, 5, 24, '#ffba56');
        ell(c, 4, -66, 9, 10, '#ffe3a2');
      } else {
        ell(c, 1, -69, 20, 9, '#c48c42', INK, 2);
        poly(
          c,
          [
            [-18, -68],
            [19, -68],
            [14, -61],
            [-12, -61],
          ],
          '#577b41',
          INK,
          1
        );
        line(
          c,
          [
            [-16, -59],
            [15, -59],
          ],
          '#d9ad57',
          5
        );
      }
      for (const px of [-108, 104]) {
        pipe(
          c,
          [
            [px, -68],
            [px, -132],
            [px + 9, -132],
          ],
          10,
          '#a39d6d'
        );
        rect(c, px - 7, -134, 23, 6, '#384d33', INK, 2);
      }
      if (angry) {
        const arm = Math.sin(t * 2) * 9;
        for (const s of [-1, 1]) {
          line(
            c,
            [
              [s * 85, -99],
              [s * 137, -142 + arm],
              [s * 158, -113],
            ],
            '#354d35',
            17
          );
          line(
            c,
            [
              [s * 85, -99],
              [s * 137, -142 + arm],
              [s * 158, -113],
            ],
            '#b1a76f',
            10
          );
          rounded(c, s * 158 - 20, -121, 40, 37, 5, '#7d8a59', INK, 3);
          stripes(c, s * 158 - 15, -108, 30, 9);
        }
      }
      text(c, 'M–01', 72, -103, 13, '#f6d491', 'center');
      c.restore();
    }
    _dianaBoss(c, b, t, angry) {
      const pose = this._bossPose(b),
        slam = b.attack === 'slam' && (b.state === 'aim' || b.state === 'attack'),
        leap = b.attack === 'leap' && b.state === 'attack',
        cycle = leap
          ? -Math.sin(pose.attack * Math.PI) * 19
          : b.attack === 'leap' && b.state === 'aim'
            ? pose.windup * 9
            : b.state === 'recover'
              ? Math.sin(Math.PI * pose.recovery) * 2
              : 0;
      for (const s of [-1, 1]) {
        line(
          c,
          [
            [s * 53, -90],
            [s * 82, -48 + cycle * s],
            [s * 93, -17 + (leap ? cycle : 0)],
          ],
          '#263e36',
          27
        );
        line(
          c,
          [
            [s * 53, -90],
            [s * 82, -48 + cycle * s],
            [s * 93, -17 + (leap ? cycle : 0)],
          ],
          '#9b9674',
          17
        );
        ell(c, s * 82, -48 + cycle * s, 14, 14, '#797d61', INK, 3);
        rounded(c, s * 92 - 35, -25 + (leap ? cycle : 0), 70, 24, 6, '#586c59', INK, 3);
        stripes(c, s * 92 - 28, -20 + (leap ? cycle : 0), 56, 8);
      }
      poly(
        c,
        [
          [-87, -82],
          [-76, -161],
          [-43, -183],
          [48, -183],
          [78, -157],
          [87, -82],
        ],
        angry ? '#805764' : '#90736e',
        INK,
        4
      );
      plate(c, -72, -151, 144, 53, '#596e5b', '#b8b696');
      plate(c, -45, -99, 91, 31, b.weakOpen ? '#c89953' : '#a4a27c');
      for (let i = 0; i < 5; i++) rect(c, -33 + i * 16, -93, 9, 17, b.weakOpen ? '#ffe5a3' : '#3a5140');
      // Open cockpit face and the original hand gestures.
      rounded(c, -35, -193, 70, 61, 10, '#243f35', INK, 3);
      poly(
        c,
        [
          [-25, -152],
          [-19, -183],
          [18, -183],
          [28, -152],
        ],
        '#7a4562',
        INK,
        2
      );
      if (!b.dead) {
        this._face(c, 'diana', 2, -199, 61, 87, Math.sin(t * 2) * 0.02);
        this._face(c, 'handL', -43, -178, 25, 34, -0.15);
        this._face(c, 'handR', 46, -180, 25, 34, 0.15);
      }
      for (const s of [-1, 1]) {
        if (angry && s === 1) {
          line(
            c,
            [
              [s * 82, -142],
              [s * 107, -126],
            ],
            '#5d6d58',
            17
          );
          star(c, s * 115, -126, 7, 2, '#f0c666', 6, t * 2);
          continue;
        }
        const lift =
            s < 0 && slam
              ? pose.slamLift
              : leap
                ? Math.sin(pose.attack * Math.PI) * 27
                : b.state === 'recover'
                  ? -8 * (1 - pose.recovery)
                  : s > 0 && slam
                    ? pose.windup * 12
                    : Math.sin(t * 2 + s) * 3,
          elbowX = s * (slam && s < 0 ? 111 : 126),
          elbowY = -153 - lift * 0.65,
          handX = s * (slam && s < 0 ? 130 : 157),
          handY = -120 - lift;
        line(
          c,
          [
            [s * 72, -143],
            [elbowX, elbowY],
            [handX, handY],
          ],
          '#2b4538',
          24
        );
        line(
          c,
          [
            [s * 72, -143],
            [elbowX, elbowY],
            [handX, handY],
          ],
          '#a8a482',
          15
        );
        ell(c, elbowX, elbowY, 15, 15, '#5f7560', INK, 3);
        bolt(c, elbowX, elbowY, 6);
        rounded(c, handX - 25, handY - 8, 50, 45, 8, '#9da179', INK, 3);
        for (let j = 0; j < 4; j++) {
          const xx = handX - 21 + j * 12,
            hh = j === 1 ? 47 : 19;
          rounded(c, xx, handY - hh, 10, hh + 12, 4, j === 1 ? '#c1bb91' : '#8b9675', INK, 2);
        }
        stripes(c, handX - 21, handY + 19, 42, 10);
      }
      text(c, 'D–02', 0, -118, 15, '#f2d09b', 'center');
    }
    _laraBoss(c, b, t, angry) {
      const pose = this._bossPose(b),
        steps = b.state === 'recover' ? Math.sin(Math.PI * pose.recovery) * 3 : b.state === 'aim' ? pose.windup * 2 : 0;
      for (const s of [-1, 1]) {
        const xx = s * 91;
        line(
          c,
          [
            [s * 82, -92],
            [xx + s * 20, -50 + steps * s],
            [xx + s * 32, -13],
          ],
          '#1e3c33',
          23
        );
        line(
          c,
          [
            [s * 82, -92],
            [xx + s * 20, -50 + steps * s],
            [xx + s * 32, -13],
          ],
          '#8da18a',
          13
        );
        ell(c, xx + s * 20, -50 + steps * s, 12, 12, '#567767', INK, 3);
        rounded(c, xx + s * 32 - 29, -22, 58, 22, 5, '#5c7c64', INK, 3);
      }
      // Lagerleitstand: crates, printer banks and a raised command seat.
      poly(
        c,
        [
          [-127, -90],
          [-121, -140],
          [114, -140],
          [128, -91],
        ],
        '#456c62',
        INK,
        4
      );
      plate(c, -116, -131, 70, 62, '#6d8e79', '#b6c6a6');
      plate(c, 48, -131, 70, 62, '#6d8e79', '#b6c6a6');
      for (const s of [-1, 1]) {
        const x = s < 0 ? -108 : 56;
        rect(c, x, -121, 54, 17, '#203d35', INK, 2);
        rect(c, x + 4, -117, 46, 5, '#d1d2a5');
        for (let i = 0; i < 4; i++) rect(c, x + 5 + i * 12, -96, 7, 16, '#3b5949');
      }
      plate(c, -39, -130, 80, 65, b.weakOpen ? '#b18f47' : '#7b9a82');
      if (b.weakOpen) {
        rect(c, -28, -119, 58, 43, '#233d31', INK, 3);
        star(c, 1, -98, 22, 10, '#e4c26b', 8, t * 0.7);
        ell(c, 1, -98, 10, 11, '#f8e4a0');
      } else {
        text(c, 'WET', 1, -108, 20, '#e3d7a2', 'center');
        text(c, 'FOOD', 1, -87, 17, '#e3d7a2', 'center');
      }
      plate(c, -136, -151, 272, 19, '#b6ad79', '#ded3a7');
      stripes(c, -126, -146, 252, 8, '#c8b15a');
      rounded(c, -38, -219, 80, 67, 10, '#31584c', INK, 3);
      rect(c, -28, -210, 60, 44, '#73957e', INK, 2);
      poly(
        c,
        [
          [-27, -160],
          [-25, -197],
          [18, -199],
          [33, -160],
        ],
        '#476b67',
        INK,
        2.5
      );
      poly(
        c,
        [
          [-8, -192],
          [5, -193],
          [12, -173],
          [0, -161],
        ],
        '#e1c37d',
        INK,
        1.5
      );
      if (!b.dead) this._face(c, 'lara', 0, -219, 74, 89, 0);
      const command =
        b.state === 'aim'
          ? pose.windup
          : b.state === 'attack'
            ? b.attack === 'stamp'
              ? 1 - clamp(n(b.timer) / 0.86, 0, 1) * 0.55
              : 0.75
            : b.state === 'recover'
              ? 0.25 * (1 - pose.recovery)
              : 0;
      line(
        c,
        [
          [-20, -188],
          [-49, -171],
          [-69, -177],
        ],
        '#a4ae8e',
        12
      );
      line(
        c,
        [
          [24, -188],
          [52, -197 - command * 13],
          [72, -207 - command * 22],
        ],
        '#aeb898',
        12
      );
      ell(c, 74, -209 - command * 22, 7, 9, '#d7b68b', INK, 2);
      plate(c, -92, -181, 31, 24, '#3e6456');
      rect(c, -88, -178, 23, 13, '#bed4aa', INK, 1);
      rect(c, 80, -175, 18, 23, '#ddd0a3', INK, 2);
      line(
        c,
        [
          [98, -170],
          [108, -170],
          [108, -159],
          [98, -159],
        ],
        '#d8caa0',
        3
      );
      if (angry) {
        for (const s of [-1, 1]) {
          const xx = s * 115,
            sy = -173 - Math.sin(t * 2 + s) * 8;
          line(
            c,
            [
              [s * 89, -141],
              [xx, sy],
              [s * 154, sy],
            ],
            '#294c3d',
            15
          );
          line(
            c,
            [
              [s * 89, -141],
              [xx, sy],
              [s * 154, sy],
            ],
            '#a8b79a',
            9
          );
          plate(c, s * 154 - 23, sy - 10, 46, 33, '#517c66');
          rect(c, s * 154 - 30, sy + 20, 60, 11, '#af9b5f', INK, 3);
        }
      }
      text(c, 'L–03', 1, -139, 12, '#293f30', 'center', null);
    }

    _vehicle(c, v, occupied) {
      if (v.type && v.type !== 'tank') return this._ride(c, v, occupied);
      const x = n(v.x),
        y = n(v.y, GROUND),
        dir = v.dir === -1 ? -1 : 1,
        aimDir = v.aimFacing === -1 ? -1 : v.aimFacing === 1 ? 1 : dir;
      c.save();
      c.translate(x, y);
      c.scale(dir, 1);
      ell(c, 0, 3, 81, 8, '#15322666');
      this._tracks(c, -76, -38, 152, n(v.trackTime, this._tankStride), occupied && Math.abs(n(v.vx)) > 12);
      poly(
        c,
        [
          [-72, -39],
          [-62, -83],
          [-32, -103],
          [38, -103],
          [69, -78],
          [73, -39],
        ],
        '#89955f',
        INK,
        3
      );
      plate(c, -56, -67, 111, 24, '#6b8255', '#c6cd8d');
      rect(c, -47, -63, 38, 5, '#d9cb89');
      for (let i = 0; i < 3; i++) rect(c, -43 + i * 11, -56, 6, 9, '#344c32');
      const recoil = n(v.fireFlash) > 0 ? -3 : 0,
        va = v.aim || { x: dir, y: 0 },
        muzzle = root.METAL_MUZZLE.position({ x, y, facing: aimDir, moveFacing: dir, aim: va, vehicle: {} }, 'mg'),
        angle = Math.atan2(muzzle.dy, muzzle.dx * aimDir);
      c.save();
      c.translate((muzzle.pivotX - x) * dir, muzzle.pivotY - y);
      c.scale(aimDir * dir, 1);
      c.rotate(angle);
      rounded(c, recoil, -9, muzzle.length, 17, 5, '#5f7750', INK, 3);
      plate(c, muzzle.length - 10 + recoil, -15, 10, 30, '#9da86b');
      if (n(v.fireFlash) > 0) this._muzzleFlash(c, muzzle.length, 'mg', true);
      c.restore();
      ell(c, 1, -97, 33, 10, '#344f37', INK, 3);
      if (occupied) {
        c.save();
        c.scale(aimDir * dir, 1);
        if (v.hp < v.maxHp * 0.5) star(c, -44, -87, 15, 7, '#f9923c', 6, this.time);
        this._face(c, 'ted', 0, -118 - n(v.boarding) * 90, 45, 47, clamp(n(va.y), -1, 1) * 0.17);
        c.restore();
        line(
          c,
          [
            [-22, -96],
            [-16, -86],
            [13, -86],
            [21, -96],
          ],
          '#b8b888',
          8
        );
      } else {
        text(c, 'FUTTER', 0, -78, 13, '#f1e4ad', 'center');
        text(c, 'PANZER', 0, -63, 12, '#f1e4ad', 'center');
        if (Math.sin(this.time * 3) > 0.1) {
          poly(
            c,
            [
              [-9, -133],
              [9, -133],
              [9, -122],
              [17, -122],
              [0, -107],
              [-17, -122],
              [-9, -122],
            ],
            '#f4d080',
            INK,
            2
          );
        }
      }
      c.restore();
    }

    _projectiles(c, game) {
      for (const p of game.projectiles || []) {
        if (p.x < game.cameraX - 90 || p.x > game.cameraX + game.viewWidth + 90) continue;
        const r = Math.max(2, n(p.r, 4)),
          kind = p.kind || 'pistol',
          enemy = p.team === 'enemy',
          a = Math.atan2(n(p.vy), n(p.vx, 1));
        c.save();
        c.translate(p.x, p.y);
        c.rotate(a);
        if (['ice', 'food', 'mini', 'arc', 'plasma', 'charge', 'acid'].includes(kind)) {
          const color = root.METAL_WEAPONS[kind].color;
          line(
            c,
            [
              [-r * 3, 0],
              [0, 0],
            ],
            color,
            4
          );
          if (kind === 'ice' || kind === 'arc') star(c, 0, 0, r * 1.5, r * 0.6, color, 6, this.time * 8);
          else if (kind === 'food' || kind === 'mini') plate(c, -r, -r * 0.69, r * 2, r * 1.4, color);
          else ell(c, 0, 0, r * 1.4, r, color, CREAM, 1.5);
        } else if (kind === 'pallet' || kind === 'rubble') {
          plate(c, -18, -11, 36, 22, kind === 'pallet' ? '#b88043' : '#929187');
          stripes(c, -17, -9, 33, 6);
        } else if (kind === 'grenade') {
          c.rotate(this.time * 7);
          rounded(c, -6, -7, 12, 14, 3, '#79966d', INK, 2);
          rect(c, -4, -10, 8, 4, '#d7c98b', INK, 2);
          if (Math.sin(this.time * 20) > 0) ell(c, 0, -11, 2.5, 2.5, '#f9d873');
        } else if (kind === 'rocket') {
          for (let j = 0; j < 3; j++) {
            c.save();
            c.globalAlpha = 0.2 - j * 0.045;
            ell(c, -24 - j * 18, Math.sin(this.time * 12 + j) * 3, 7 + j * 3, 6 + j * 2, '#b5b7a0');
            c.restore();
          }
          poly(
            c,
            [
              [-17, -4],
              [5, -4],
              [13, 0],
              [5, 4],
              [-17, 4],
            ],
            '#d0c08a',
            INK,
            2
          );
          rect(c, -10, -4, 9, 8, '#b56842');
          poly(
            c,
            [
              [-16, -3],
              [-31 - Math.sin(this.time * 40) * 5, 0],
              [-16, 3],
            ],
            '#ffbd49',
            null
          );
          poly(
            c,
            [
              [-15, -2],
              [-23, 0],
              [-15, 2],
            ],
            '#fff1ac',
            null
          );
        } else if (kind === 'flame') {
          const rr = r * (1.15 + Math.sin(this.time * 33 + p.x) * 0.08),
            tail = 34 + rr * 0.5;
          c.globalAlpha = 0.8;
          poly(
            c,
            [
              [-tail, -rr * 0.34],
              [-rr * 0.3, -rr * 0.75],
              [rr * 0.8, -rr * 0.35],
              [rr * 1.3, 0],
              [rr * 0.8, rr * 0.4],
              [-rr * 0.4, rr * 0.8],
              [-tail, rr * 0.3],
            ],
            '#df7932',
            null
          );
          ell(c, 0, 0, rr * 1.15, rr * 0.75, '#f2ad43');
          poly(
            c,
            [
              [-tail * 0.7, -2],
              [rr * 0.45, -rr * 0.36],
              [rr * 0.8, 0],
              [rr * 0.3, rr * 0.35],
              [-tail * 0.7, 2],
            ],
            '#ffe8ac',
            null
          );
        } else if (kind === 'paper') {
          c.rotate(this.time * 8);
          poly(
            c,
            [
              [-9, -7],
              [7, -5],
              [10, 6],
              [-6, 9],
            ],
            enemy ? '#e9bd88' : '#edf0d3',
            INK,
            1.5
          );
          line(
            c,
            [
              [-3, -3],
              [5, 0],
            ],
            enemy ? '#b37450' : '#719574',
            1
          );
          line(
            c,
            [
              [-3, 1],
              [3, 3],
            ],
            enemy ? '#b37450' : '#719574',
            1
          );
        } else if (enemy) {
          if (kind === 'screw') {
            c.rotate(this.time * 5);
            rect(c, -8, -3, 16, 6, '#c6bca0', INK, 1.6);
            rect(c, 5, -6, 4, 12, '#c6bca0', INK, 1.6);
            for (let x = -6; x < 4; x += 4)
              line(
                c,
                [
                  [x, -3],
                  [x + 3, 3],
                ],
                '#6a7963',
                1
              );
          } else if (kind === 'tool') {
            c.rotate(this.time * 9);
            line(
              c,
              [
                [-10, 0],
                [10, 0],
              ],
              '#aeb69a',
              7
            );
            line(
              c,
              [
                [-13, -6],
                [-17, 0],
                [-13, 6],
              ],
              '#cdd0ac',
              5
            );
            ell(c, 13, 0, 7, 7, '#d2d3ae', INK, 2);
            ell(c, 13, 0, 3, 3, '#566e54');
          } else if (kind === 'fries') {
            c.rotate(this.time * 4);
            poly(
              c,
              [
                [-9, -4],
                [10, -4],
                [7, 11],
                [-7, 11],
              ],
              '#b16842',
              INK,
              2
            );
            for (let j = -1; j < 2; j++) rect(c, j * 6 - 2, -15 + (j + 1) * 2, 4, 16, '#ebc773', INK, 1);
          } else if (kind === 'ketchup') {
            ell(c, 0, 0, 11, 8, '#a55335', INK, 1.5);
            ell(c, 3, -2, 5, 3, '#e89451');
            line(
              c,
              [
                [-10, 0],
                [-21, 0],
              ],
              '#b7623b88',
              4
            );
          } else if (kind === 'drone') {
            this._drone(c, 0, 0, 1);
            c.save();
            c.globalAlpha = 0.45;
            ell(c, -9, 0, 3, 3, '#ffe8a5');
            c.restore();
          } else {
            ell(c, 0, 0, r + 3, r + 3, '#381d16', null);
            ell(c, 0, 0, r + 1, r + 1, '#f2aa57', null);
            ell(c, 1, -1, Math.max(1.6, r * 0.52), Math.max(1.6, r * 0.52), '#fff0b0');
          }
          line(
            c,
            [
              [-r - 3, 0],
              [-r - 11, 0],
            ],
            '#ec945d88',
            2
          );
        } else if (kind === 'shotgun') {
          // Six overlapping black outlines would look like an extra barrel inside the flash.
          const spread = clamp((root.METAL_WEAPONS.shotgun.life - n(p.life)) / 0.075, 0, 1);
          line(
            c,
            [
              [-11, 0],
              [-4, 0],
            ],
            '#f0c67e99',
            2
          );
          ell(c, 0, 0, 3.3 + spread, 1.5 + spread * 1.3, '#ffe4b0', 'rgba(24,35,33,' + spread ** 2 + ')', 1.4);
        } else if (kind === 'mg') {
          rect(c, -18, -2.5, 24, 5, '#48512d');
          rect(c, -17, -1.4, 23, 2.8, '#ffe7a1');
          rect(c, -28, -0.8, 9, 1.6, '#e9c26677');
        } else {
          rect(c, -11, -2.5, 15, 5, '#3c4b2b');
          rect(c, -9, -1.5, 14, 3, '#fff3d2');
          rect(c, -15, -1, 5, 2, '#e9c266aa');
        }
        c.restore();
      }
    }
    _hazards(c, game, front) {
      for (const h of game.hazards || []) {
        const x = n(h.x),
          y = n(h.y, GROUND),
          w = Math.max(18, n(h.w, 72)),
          hh = Math.max(8, n(h.h, 12)),
          top = y - hh / 2,
          bottom = y + hh / 2,
          warn = h.stage === 'warn' || h.warning || n(h.telegraph) > 0;
        if (warn && !front) {
          c.save();
          c.globalAlpha = 0.14 + Math.sin(this.time * 16) * 0.035;
          rect(c, x - w / 2, top, w, hh, '#f0bd6a');
          c.restore();
          c.save();
          c.globalAlpha = 0.65 + Math.sin(this.time * 16) * 0.16;
          stripes(c, x - w / 2, bottom - 7, w, 7, '#ffd38a');
          c.restore();
          line(
            c,
            [
              [x - w / 2, bottom - 21],
              [x - w / 2, bottom - 3],
              [x + w / 2, bottom - 3],
              [x + w / 2, bottom - 21],
            ],
            '#f6d18d',
            2
          );
          text(c, '!', x, bottom - 31, 21, '#ffe0a0', 'center');
          // Vent sparks belong to the real warning window, including after a retry.
          if (game.world?.id === 'burgerhof' && h.kind === 'steam' && bottom === game.world.tunnel.floor) {
            for (let i = 0; i < 8; i++) {
              const u = ((this.reducedMotion ? 0 : h.timer * 2.8) + i * 0.37) % 1;
              const side = i % 2 ? 1 : -1;
              const sx = x + side * (9 + u * (21 + i * 4)),
                sy = bottom - 5 - 134 * u + 117 * u * u;
              line(c, [[sx, sy], [sx + side * 5, sy - 7 + 12 * u]], i % 3 ? '#ffbb44' : '#fff7a2', 3);
            }
          }
        } else if (!warn && front) {
          if (h.kind === 'stamp' || h.kind === 'press' || h.kind === 'slam') {
            const headH = Math.min(43, hh),
              plateY = bottom - headH;
            line(
              c,
              [
                [x, top],
                [x, plateY],
              ],
              '#203f33',
              23
            );
            line(
              c,
              [
                [x, top],
                [x, plateY],
              ],
              '#94a58b',
              15
            );
            for (let yy = top + 7; yy < plateY; yy += 19) rect(c, x - 9, yy, 18, 5, '#526e58', INK, 1);
            plate(
              c,
              x - w / 2,
              plateY,
              w,
              headH,
              h.kind === 'press' ? '#a09464' : h.kind === 'slam' ? '#9b7d76' : '#91a184'
            );
            stripes(c, x - w / 2 + 2, bottom - 10, w - 4, 8, '#e9c378');
            if (h.kind === 'stamp') text(c, 'STOP', x, plateY + 15, Math.min(20, w / 3), '#354c3b', 'center', null);
          } else if (h.kind === 'wave') {
            c.strokeStyle = '#ffe1a0';
            c.lineWidth = 4;
            c.beginPath();
            c.ellipse(x, bottom, w / 2, hh, 0, Math.PI, TAU);
            c.stroke();
            c.strokeStyle = '#c6814e';
            c.lineWidth = 6;
            c.beginPath();
            c.ellipse(x, bottom, w * 0.35, hh * 0.7, 0, Math.PI, TAU);
            c.stroke();
          } else {
            const color =
              h.kind === 'laser' || h.kind === 'core'
                ? '#ff4761'
                : h.kind === 'beam' || h.kind === 'icicle'
                  ? '#76ecff'
                  : h.kind === 'steam'
                    ? '#e6fff8'
                    : '#ff8745';
            c.save();
            c.globalAlpha = 0.65;
            rect(c, x - w / 2, top, w, hh, color);
            c.restore();
            line(
              c,
              [
                [x - w / 2, y],
                [x + w / 2, y],
              ],
              CREAM,
              3
            );
            if (h.kind === 'fire' || h.kind === 'steam')
              for (let j = 0; j < 7; j++)
                ell(c, x - w * 0.4 + (w * j) / 8, y + Math.sin(this.time * 8 + j) * 9, 7, 18, color);
          }
        }
      }
    }

    _drawEffects(c) {
      for (const g of this.ghosts) {
        c.save();
        c.globalAlpha = Math.min(1, g.life / 0.2);
        c.translate(g.x, g.y - 42);
        c.rotate((1 - g.life / g.max) * (g.vx > 0 ? 1 : -1) * 1.2);
        this._enemy(c, {
          ...g,
          x: 0,
          y: 42,
          ghost: true,
          dir: g.dir,
          state: 'recover',
          animTime: 0,
          vx: 0,
          telegraph: 0,
          hurt: 0,
        });
        c.restore();
      }
      for (const p of this.particles) {
        c.save();
        c.globalAlpha = clamp(p.life / p.max, 0, 1);
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        if (p.kind === 'star') star(c, 0, 0, p.size * 1.5, p.size * 0.5, p.color, 4);
        else if (p.kind === 'dust' || p.kind === 'smoke') ell(c, 0, 0, p.size, p.size * 0.65, p.color);
        else if (p.kind === 'casing') {
          rect(c, -p.size, -1.5, p.size * 1.7, 3, p.color, INK, 0.7);
          rect(c, p.size * 0.5, -1.5, p.size * 0.2, 3, '#f0d395');
        } else if (p.kind === 'debris')
          poly(
            c,
            [
              [-p.size, -p.size],
              [p.size, -p.size * 0.5],
              [p.size * 0.6, p.size],
              [-p.size * 0.8, p.size * 0.7],
            ],
            p.color,
            INK,
            1
          );
        else rect(c, -p.size / 2, -1, p.size * 1.6, 2, p.color);
        c.restore();
      }
      for (const b of this.bursts) {
        const u = 1 - b.life / b.max;
        c.save();
        c.translate(b.x, b.y);
        if (b.kind === 'explosion') {
          const grow = Math.sin((Math.min(1, u * 1.7) * Math.PI) / 2),
            alpha = Math.min(1, (1 - u) * 2);
          c.globalAlpha = alpha;
          for (let i = 0; i < 7; i++) {
            const a = i * 2.399963,
              bx = Math.cos(a) * b.size * 0.3 * grow,
              by = Math.sin(a) * b.size * 0.25 * grow - b.size * u * 0.28,
              rr = b.size * (0.22 + hash(i + b.seed) * 0.13) * (1 - u * 0.3);
            ell(c, bx, by, rr, rr * 0.85, u > 0.4 ? '#686d51' : '#bb6432', INK, 2);
            ell(c, bx - rr * 0.13, by - rr * 0.13, rr * 0.77, rr * 0.68, u > 0.5 ? '#9a9166' : '#efa441');
            if (u < 0.7) ell(c, bx - rr * 0.22, by - rr * 0.2, rr * 0.46, rr * 0.4, '#ffe3a0');
          }
          if (u < 0.24) star(c, 0, 0, b.size * (1 + u), b.size * 0.35, '#fff0b2', 10, u);
        } else if (b.kind === 'muzzle') {
          c.globalAlpha = 1 - u;
          star(c, 0, 0, b.size, 3, '#f6b555', 6, u);
          star(c, 0, 0, b.size * 0.55, 2, '#fff2b9', 5);
        } else if (b.kind === 'armor' || b.kind === 'ricochet' || b.kind === 'weakpoint') {
          const weak = b.kind === 'weakpoint',
            color = weak ? '#fff6ac' : b.kind === 'ricochet' ? '#c1e6de' : '#ffd596';
          c.globalAlpha = 1 - u;
          star(c, 0, 0, b.size * (1 + u * 0.5), weak ? 7 : 3, color, weak ? 8 : 5, u);
          if (b.kind === 'ricochet') {
            // A short, cold fan on the side the round came from.
            c.scale(b.side || -1, 1);
            const r = b.size * (this.reducedMotion ? 0.9 : 0.7 + u);
            for (const slope of [-0.95, -0.36, 0.55]) {
              const ray = [[r * 0.45, r * slope * 0.45], [r * 1.2, r * slope * 1.2]];
              line(c, ray, '#204659', 4);
              line(c, ray, '#9af5ff', 2);
            }
            star(c, 0, 0, r * 0.66, 4, '#ffffff', 4, 0.15);
          }
          if (weak) {
            c.strokeStyle = '#f9f1b1';
            c.lineWidth = 2.5;
            c.beginPath();
            c.arc(0, 0, b.size * (0.55 + u), 0, TAU);
            c.stroke();
          }
        } else if (b.kind === 'nova') {
          const radius = b.size * u;
          c.globalAlpha = (1 - u) * 0.8;
          c.strokeStyle = '#faf0bf';
          c.lineWidth = 12 * (1 - u) + 2;
          c.beginPath();
          c.ellipse(0, 0, radius, radius * 0.55, 0, 0, TAU);
          c.stroke();
          c.strokeStyle = '#9fbca3';
          c.lineWidth = 5;
          c.beginPath();
          c.ellipse(0, 0, radius * 0.86, radius * 0.47, 0, 0, TAU);
          c.stroke();
          if (u < 0.4) text(c, 'MIAU!', 0, -20 - u * 30, 30, '#fff4c8', 'center');
        } else if (b.kind === 'hurt') {
          c.globalAlpha = 1 - u;
          for (let i = 0; i < 5; i++) {
            const a = (i * TAU) / 5 + u;
            line(
              c,
              [
                [Math.cos(a) * 20, Math.sin(a) * 20],
                [Math.cos(a) * (25 + u * 15), Math.sin(a) * (25 + u * 15)],
              ],
              '#f3c583',
              3
            );
          }
        }
        c.restore();
      }
      for (const f of this.floaters) {
        c.save();
        c.globalAlpha = Math.min(1, f.life / 0.3);
        text(c, f.text, f.x, f.y - (1 - f.life / f.max) * 25, 17, f.color, 'center');
        c.restore();
      }
    }
    // True damage rect supplied by the engine; decoration cannot promise another hit zone.
    _weakspot(c, game) {
      const w = game.getBossWeakspot?.();
      if (!w || !w.open || game.boss?.dead) return;
      c.save();
      c.globalAlpha = this.reducedMotion ? 0.85 : 0.72 + Math.sin(this.time * 9) * 0.15;
      const { x, y } = w,
        ww = w.w,
        hh = w.h,
        leg = Math.min(10, ww * 0.2, hh * 0.3);
      rect(c, x + 2, y + 2, ww - 4, hh - 4, '#ffe69d15');
      for (const [sx, sy] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const xx = x + sx * ww,
          yy = y + sy * hh;
        line(
          c,
          [
            [xx + (sx ? -leg : leg), yy],
            [xx, yy],
            [xx, yy + (sy ? -leg : leg)],
          ],
          '#1b3428',
          4
        );
        line(
          c,
          [
            [xx + (sx ? -leg : leg), yy],
            [xx, yy],
            [xx, yy + (sy ? -leg : leg)],
          ],
          '#fff0a4',
          1.8
        );
      }
      c.restore();
    }
    // SUCHANKER: ECHTE_GRANATENBAHN — the preview samples the same launch and fuse as the shot.
    _grenadeGuide(c, game) {
      if (!game.player || n(game.player.grenades) <= 0 || !root.METAL_GRENADE?.trajectory) return;
      const points = root.METAL_GRENADE.trajectory(game.player, game);
      if (!Array.isArray(points) || points.length < 2) return;
      const step = Math.max(1, Math.ceil(points.length / 19));
      c.save();
      for (let i = 0; i < points.length; i += step) {
        const p = points[i];
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
        c.globalAlpha = 0.65 - (i / points.length) * 0.2;
        ell(c, p.x, p.y, 2.8, 2.8, '#152f24');
        ell(c, p.x, p.y, 1.5, 1.5, '#ffe29a');
      }
      const end = points[points.length - 1];
      if (Number.isFinite(end.x) && Number.isFinite(end.y)) {
        c.globalAlpha = 0.8;
        c.strokeStyle = '#1b3327';
        c.lineWidth = 4;
        c.beginPath();
        c.ellipse(end.x, end.y, 13, 7, 0, 0, TAU);
        c.stroke();
        c.strokeStyle = '#ffe1a1';
        c.lineWidth = 1.6;
        c.stroke();
        line(
          c,
          [
            [end.x - 5, end.y],
            [end.x + 5, end.y],
          ],
          '#ffe1a1',
          1.6
        );
      }
      c.restore();
    }

    // SUCHANKER: FREIES_ZIELKREUZ — input world point, no DPR or camera-shake offset.
    _aimIndicator(c, game, indicator) {
      if (!indicator?.active || !Number.isFinite(indicator.x) || !Number.isFinite(indicator.y) || !game.player) return;
      const x = indicator.x,
        y = indicator.y,
        stick = indicator.kind === 'stick';
      if (stick) {
        const p = root.METAL_MUZZLE.position(game.player),
          dx = x - p.x,
          dy = y - p.y,
          d = Math.hypot(dx, dy);
        if (d > 25) {
          const ux = dx / d,
            uy = dy / d,
            end = Math.min(54, d - 16);
          c.save();
          c.globalAlpha = 0.38;
          for (let a = 8; a < end; a += 12)
            line(
              c,
              [
                [p.x + ux * a, p.y + uy * a],
                [p.x + ux * Math.min(a + 5, end), p.y + uy * Math.min(a + 5, end)],
              ],
              '#f7df9c',
              1.3
            );
          c.restore();
        }
      }
      c.save();
      c.translate(x, y);
      const tone = stick ? '#f2cf82' : '#fff1be';
      for (const [sx, sy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const pts = [
          [sx * 12, sy * 5],
          [sx * 12, sy * 12],
          [sx * 5, sy * 12],
        ];
        line(c, pts, '#142c23', 4);
        line(c, pts, tone, 1.6);
      }
      ell(c, 0, 0, 2.2, 2.2, '#132d23');
      ell(c, 0, 0, 1, 1, tone);
      c.restore();
    }

    _sceneLabels(c, game) {
      if (game.nearWeapon && !game.player?.vehicle) {
        const q = game.nearWeapon;
        c.save();
        c.globalAlpha = 0.75;
        line(
          c,
          [
            [q.x - 29, q.y - 21],
            [q.x - 29, q.y + 21],
            [q.x + 29, q.y + 21],
            [q.x + 29, q.y - 21],
          ],
          '#f8dfa0',
          2
        );
        c.restore();
      }
      if (game.gate?.active) {
        const x = game.gate.x;
        rect(c, x - 4, 395, 8, 25, '#536c48', INK, 2);
        ell(c, x, 392, 5, 5, Math.sin(this.time * 9) > 0 ? '#eec373' : '#ad7c3e', INK, 2);
        text(c, 'VERSTÄRKUNG', x, 372, 13, '#f3d18b', 'center');
      }
      if (game.nearVehicle && !game.player?.vehicle && game.vehicle) {
        const v = game.vehicle;
        text(c, 'E  EINSTEIGEN', v.x, v.y - 158, 16, '#fff0b8', 'center');
      }
      if (game.player?.vehicle) {
        const p = game.player,
          frac = clamp(n(p.vehicle.hp, 1) / Math.max(1, n(p.vehicle.maxHp, 1)), 0, 1);
        rect(c, p.x - 40, p.y - 159, 80, 7, '#213c2c', INK, 2);
        rect(c, p.x - 38, p.y - 157, 76 * frac, 3, '#d8d58c');
      }
    }
    dispose() {
      this.particles = [];
      this.bursts = [];
      this.floaters = [];
      this.ghosts = [];
      this._backgrounds.clear();
      this._worldTiles.clear();
      this._worldMaps.clear();
      this._portraits.clear();
      this._cards.clear();
    }
  }
  root.MetalRenderer = MetalRenderer;
})(typeof window !== 'undefined' ? window : globalThis);
