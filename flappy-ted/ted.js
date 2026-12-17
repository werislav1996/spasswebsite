/* Articulated Ted. Joint coordinates refer to the original 1536 × 1024 pose.
   The hit model lives in flight.js and does not depend on any drawing here. */
const Ted = (() => {
  'use strict';
  const art = {};
  const { sin, cos, PI } = Math;
  function load(key, src = 'art/' + key + '.webp') {
    const img = new Image();
    img.src = src;
    art[key] = img;
    return img.decode();
  }
  function layer(key, w, h, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    paint(canvas.getContext('2d'));
    art[key] = canvas;
  }
  function build() {
    // Partition at the joints so increasing a paw angle never leaves a ghost paw.
    const parts = [
      ['hind', 0, 695, 348, 325, 'M0 695H114Q190 832 348 910V1020H0Z'],
      ['paw', 1270, 450, 266, 250, 'M1385 450L1536 450V700H1270Q1355 607 1385 450'],
      ['ear', 1170, 0, 358, 229, 'M1170 0H1528V229H1334Q1255 143 1170 125Z'],
    ];
    layer('trunk', 1080, 720, (c) => {
      c.scale(1080 / 1536, 1080 / 1536);
      c.drawImage(art.ted, 0, 0, 1536, 1024);
      for (const [id, x, y, w, h, path] of parts) {
        layer(id, w, h, (p) => {
          p.translate(-x, -y);
          p.clip(new Path2D(path));
          p.drawImage(art.ted, 0, 0, 1536, 1024);
        });
        c.globalCompositeOperation = 'destination-out';
        c.fill(new Path2D(path));
      }
    });
    // Blend the actual photograph into the face with an elliptical feathered mask.
    layer('face', 640, 560, (c) => {
      c.drawImage(art.photo, -2, -1, 654, 682);
      c.globalCompositeOperation = 'destination-in';
      c.translate(305, 326);
      c.scale(1, 0.84);
      const mask = c.createRadialGradient(0, 0, 90, 0, 0, 300);
      mask.addColorStop(0, 'white');
      mask.addColorStop(0.56, '#ffffffe0');
      mask.addColorStop(1, '#fff0');
      c.fillStyle = mask;
      c.fillRect(-390, -420, 800, 900);
    });
    layer('gold', 458, 458, (c) => {
      c.filter = 'sepia(1) saturate(5) hue-rotate(-14deg)';
      c.drawImage(art.wings, 0, 0, 887, 887, 0, 0, 458, 458);
    });
    // A second crop for lifting the left ear and the forward paw off the body.
    for (const [name, x, y, w, h] of [
      ['left', 840, 76, 183, 172],
      ['front', 642, 505, 371, 208],
    ]) {
      layer(name, w, h, (c) => {
        c.translate(-x, -y);
        const mask = new Path2D(
          name === 'left'
            ? 'M857 157Q859 33 994 131L1004 218L887 242Z'
            : 'M654 534Q900 476 993 573Q1055 668 880 692Q721 738 654 649Z',
        );
        c.clip(mask);
        c.drawImage(art.ted, 0, 0, 1536, 1024);
      });
    }
  }
  const ready = Promise.all(
    ['ted', 'wings', 'icons', 'objects', 'sky', 'scenery']
      .map((k) => load(k))
      .concat(load('photo', '../assets/cast/ted.webp')),
  ).then(build);
  function sprite(c, id, x, y, w, h = w * 0.89) {
    const a = art.icons,
      sw = a.width / 4,
      sh = a.height / 3;
    c.drawImage(a, (id % 4) * sw + 2, Math.floor(id / 4) * sh + 2, sw - 4, sh - 4, x - w / 2, y - h / 2, w, h);
  }
  function oval(c, x, y, w, h, fill, stroke = '', lw = 8) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, 2 * PI);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.stroke();
    }
  }
  function shape(c, path, fill, stroke = '#16254c', lw = 10) {
    const p = new Path2D(path);
    c.fillStyle = fill;
    c.fill(p);
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.lineJoin = 'round';
    c.stroke(p);
  }
  function joint(c, x, y, angle, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    fn();
    c.restore();
  }
  function wing(c, gear, x, y, angle, size) {
    joint(c, x, y, angle, () => {
      c.scale(size, size);
      if (gear === 6)
        shape(
          c,
          'M0 0 Q-135 -350 -480 -360 Q-362 -280 -500 -122 Q-298 -201 -317 -38 Q-182 -118 -170 12 Q-66 -62 0 0',
          '#452963',
          '#1d193c',
          18,
        );
      else if (gear === 7) c.drawImage(art.gold, -417, -353, 465, 419);
      else c.drawImage(art.wings, 0, 0, 887, 887, -417, -353, 465, 419);
    });
  }
  function dress(c, gear, t) {
    if (gear === 0) sprite(c, 5, 1137, 306, 555, 374);
    if (gear === 2) {
      sprite(c, 10, 1125, 43, 452, 366);
      oval(c, 1123, -92, Math.abs(sin(t * 26)) * 199 + 9, 16, '#f54635', '#762234');
    }
    if (gear === 3) {
      shape(c, 'M968 145L916 -82L1047 2L1120 -127L1200 -3L1320 -88L1276 122Z', '#ffc321', '#8b4a07', 15);
      oval(c, 1127, 55, 30, 36, '#ed3636', '#fff94a', 12);
    }
    if (gear === 4) {
      shape(c, 'M833 234Q860 -120 1122 -75Q1343 -80 1385 193Q1065 132 833 234', '#606838');
      shape(c, 'M843 189Q1114 88 1392 167L1484 227Q1160 185 842 249Z', '#33452e');
      shape(c, 'M1110 13L1128 47L1172 49L1139 79L1145 114L1110 96L1075 114L1083 75L1053 48L1094 45Z', '#ffc833');
    }
    if (gear === 5) {
      oval(c, 1110, 322, 382, 373, '#86dfff3b', '#d9f6ff', 27);
      oval(c, 1110, 322, 402, 393, '#ffffff00', '#375e8a', 14);
      joint(c, 1306, 81, 0.55, () => oval(c, 0, 0, 87, 28, '#ffffffbc'));
    }
    if (gear === 9) {
      shape(c, 'M868 163Q887 -131 658 -29Q942 -275 1355 124Z', '#5555c9');
      shape(c, 'M854 117Q1161 29 1353 86L1360 174Q1165 121 853 200Z', '#fffdf1');
      oval(c, 650, -31, 72, 72, 'white', '#303767');
    }
  }
  function eyes(c, t, mood) {
    const blink = t % 3.6 > 3.46;
    if (!['panic', 'startled', 'grin', 'happy'].includes(mood)) {
      c.save();
      c.globalAlpha = blink || mood === 'offended' ? 1 : mood === 'tired' ? 0.95 : 0.6;
      c.drawImage(art.face, 832, 2);
      c.restore();
    }
    for (const [x, y, sign] of [
      [1043, 318, -1],
      [1228, 308, 1],
    ]) {
      if (mood === 'panic' || mood === 'startled') {
        const r = mood === 'panic' ? 64 : 53;
        oval(c, x, y, r, r * 0.96, '#cba65d', '#231820', 13);
        oval(c, x + 6, y + 5, r * 0.76, r * 0.86, '#110f13');
        oval(c, x - 15, y - 24, 12, 14, 'white');
        oval(c, x + 24, y + 17, 5, 6, '#fff9');
      } else if (blink || mood === 'happy' || mood === 'grin') {
        joint(c, x, y, -0.09 * sign, () => {
          oval(c, 0, 0, 48, 30, '#686362');
          shape(c, 'M-44 7Q0 -26 45 6', 'transparent', '#1b1720', 14);
        });
      } else if (mood === 'tired') {
        oval(c, x, y - 11, 47, 17, '#524f53');
      }
    }
    if (mood === 'grin') shape(c, 'M1050 449Q1150 488 1257 437Q1158 584 1050 449', '#fffdf3', '#2e1926', 11);
    if (mood === 'panic') {
      oval(c, 1150, 484, 54, 62, '#361822', '#28202a');
      oval(c, 1150, 518, 31, 17, '#ff939e');
    }
    if (mood === 'tired' || mood === 'startled') {
      joint(c, 1344, 233 + 46 * sin(t * 5), 0.18, () =>
        shape(c, 'M0 -62Q-59 23 0 29Q56 22 0 -62', '#a7f3ff', '#2b659c', 6),
      );
    }
  }
  function draw(c, x, y, width, t, o = {}) {
    const { angle = 0, gear = -1, mood = '', beat = 1, lag = 0, land = 0 } = o;
    const rhythm = t * 15,
      effort = beat < 0.33 ? sin(beat * 19) : sin(t * 8) * 0.5;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(width / 1536, width / 1536);
    c.translate(-768, -512);
    joint(c, 230, 473, -0.24 + 0.23 * sin(t * 4 - 0.8) - lag * 0.45, () => {
      c.drawImage(art.wings, 887, 0, 887, 887, -539, -502, 628, 626);
    });
    if (gear === 8)
      joint(c, 385, 275, sin(t * 5) * 0.08, () => {
        shape(c, 'M0 0L-160 -517', 'transparent', '#44373f', 22);
        shape(c, 'M-156 -505L-515 -441L-475 -210L-81 -280Z', '#e42b36');
        shape(c, 'M-310 -433L-290 -308M-363 -358L-237 -381', 'transparent', 'white', 39);
      });
    if (gear === 1)
      shape(
        c,
        'M938 254Q484 54 -270 ' + (258 + 80 * sin(t * 8)) + 'L-145 293L-246 415Q474 219 870 378Z',
        '#d93147',
        '#78193d',
        15,
      );
    wing(c, gear, 838, 173, 1.2 + effort * 0.52, 0.84);
    joint(c, 211, 790, 0.14 * sin(rhythm - 2) + lag * 0.5, () => c.drawImage(art.hind, -203, -105));
    joint(c, 1339, 584, 0.14 * sin(rhythm - 1.2) + lag * 0.35, () => c.drawImage(art.paw, -91, -143, 284, 256));
    const wiggle = 0.035 * sin(rhythm) + 0.07 * sin(beat * 21) * Math.max(0, 1 - beat * 3);
    joint(c, 1261, 196, wiggle * 3 - 0.03, () => c.drawImage(art.ear, -95, -196, 364, 248));
    c.save();
    c.translate(0, 390);
    c.scale(1 + land * 0.09, 1 + 0.018 * sin(t * 9) + wiggle * 0.45 - land * 0.28);
    c.drawImage(art.trunk, 0, -390, 1536, 1024);
    c.restore();
    joint(c, 939, 201, -wiggle * 4, () => c.drawImage(art.left, -99, -125));
    joint(c, 712, 593, 0.11 * sin(rhythm - 1.6) + lag * 0.15, () => c.drawImage(art.front, -70, -88));
    wing(c, gear, 665, 291, 0.12 + effort * 0.73, 0.98);
    eyes(c, t, mood);
    dress(c, gear, t);
    c.restore();
  }
  return { art, load, ready, draw, sprite, oval, shape };
})();
