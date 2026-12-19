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
      // Give the far paw an overlapping shoulder so it can lift above the belly.
      ['paw', 1190, 450, 346, 250, 'M1385 450L1536 450V700H1270Q1355 607 1385 450',
        'M1341 450H1536V677H1357C1202 677 1200 450 1341 450'],
      ['ear', 1170, 0, 358, 229, 'M1170 0H1528V229H1334Q1255 143 1170 125Z'],
    ];
    layer('trunk', 1080, 720, (c) => {
      c.scale(1080 / 1536, 1080 / 1536);
      // Continue the fur behind the moving forepaw and ear to avoid ghosting.
      c.filter = 'blur(8px)';
      c.fill(new Path2D('M714 515Q875 481 938 531Q1065 513 1028 654Q937 748 714 724Z'));
      c.fill(new Path2D('M830 76Q962 51 1074 130L1106 189L864 263Z'));
      c.filter = 'none';
      c.globalCompositeOperation = 'source-in';
      c.drawImage(art.ted, 324, -32, 1536, 1024);
      c.globalCompositeOperation = 'destination-over';
      c.drawImage(art.ted, 0, 0, 1536, 1024);
      for (const [id, x, y, w, h, path, crop = path] of parts) {
        layer(id, w, h, (p) => {
          p.translate(-x, -y);
          p.clip(new Path2D(crop));
          p.drawImage(art.ted, 0, 0, 1536, 1024);
        });
        c.globalCompositeOperation = 'destination-out';
        c.fill(new Path2D(path));
      }
      // The overlapping neck stays covered when Ted ducks. Both ears and
      // anything worn on his head follow this joint.
      layer('head', 680, 656, (p) => {
        p.translate(-768, 0);
        p.clip(new Path2D(
          'M789 360Q819 168 981 118L1100 110L1448 0V421Q1298 640 1138 634Q1033 642 993 582Q911 501 848 500Z',
        ));
        p.drawImage(c.canvas, 0, 0, 1536, 1024);
      });
      c.fill(new Path2D('M1040 80Q1122 158 1123 208L942 267Q922 520 1158 552L1413 470H1536V0H1040Z'));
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
            ? 'M847 150Q854 31 996 121L1019 211L891 251Z'
            : 'M654 534Q754 464 875 520L931 554Q1018 541 1009 624Q991 696 836 709Q705 729 654 658Z',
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
    if (!['panic', 'startled', 'grin', 'happy', 'relieved'].includes(mood)) {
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
      } else if (blink || mood === 'happy' || mood === 'grin' || mood === 'relieved') {
        joint(c, x, y, -0.09 * sign, () => {
          oval(c, 0, 0, 48, 30, '#686362');
          shape(c, 'M-44 7Q0 -26 45 6', 'transparent', '#1b1720', 14);
        });
      } else if (mood === 'tired') {
        oval(c, x, y - 11, 47, 17, '#524f53');
      }
    }
    if (mood === 'grin') shape(c, 'M1050 449Q1150 488 1257 437Q1158 584 1050 449', '#fffdf3', '#2e1926', 11);
    if (mood === 'relieved') oval(c, 1150, 475, 29, 20, '#351f29', '#241b21', 8);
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
  // Sample from the pose actually on screen, even if a new tap cuts the
  // recovery short. The first frame moves the wing. The paw and ear trail.
  function stroke(t, beat, from) {
    const idle = -0.26 * sin(t * 8);
    function sweep(start, rest, delay) {
      const age = beat - delay;
      if (age < 0) return start;
      if (age < 0.07) {
        const remaining = (1 - age / 0.07) ** 2;
        return 1 - (1 - start) * remaining * (delay ? 1 : 0.87);
      }
      if (age >= 0.21) return rest;
      const p = (age - 0.07) / 0.14;
      return 1 + (rest - 1) * p * p * (3 - 2 * p);
    }
    return {
      wing: sweep(from?.wing ?? idle, idle, 0),
      paw: sweep(from?.paw ?? 0, 0, 0.025),
      ear: sweep(from?.ear ?? 0, 0, 0.04),
    };
  }
  function draw(c, x, y, width, t, o = {}) {
    const { angle = 0, gear = -1, mood = '', beat = 1, lag = 0, land = 0, tuck = 0, lift = 0 } = o;
    const rhythm = t * 15,
      pose = stroke(t, beat, o.from);
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(width / 1536, width / 1536);
    // Keep the belly on the landing surface and the joints attached as it yields.
    c.translate(0, 460);
    c.scale(1 + land * 0.08, 1 - land * 0.19);
    c.translate(-768, -972);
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
    wing(c, gear, 838, 173, 1.2 + pose.wing * 0.84, 0.84);
    joint(c, 211, 790, 0.14 * sin(rhythm - 2) + lag * 0.5, () => c.drawImage(art.hind, -203, -105));
    const paw = 0.15 * pose.paw - lift * 0.66;
    joint(c, 1339, 584, 0.14 * sin(rhythm - 1.2) + lag * 0.35 + paw * 0.65, () =>
      c.drawImage(art.paw, -153, -137 - 29 * lift),
    );
    const wiggle = 0.035 * sin(rhythm) + 0.06 * pose.ear - 0.04 * lag;
    c.save();
    c.translate(0, 390);
    c.scale(1, 1 + 0.018 * sin(t * 9) + wiggle * 0.35);
    c.drawImage(art.trunk, 0, -390, 1536, 1024);
    c.restore();
    c.save();
    c.translate(1060 - 73 * tuck, 460 + 54 * tuck);
    c.rotate(0.22 * tuck);
    c.translate(-1060, -460);
    joint(c, 1261, 196, wiggle * 3 - 0.03 + 0.17 * tuck, () => c.drawImage(art.ear, -95, -191, 364, 248));
    c.drawImage(art.head, 768, 0);
    joint(c, 939, 201, -wiggle * 4, () => c.drawImage(art.left, -99, -125));
    eyes(c, t, mood);
    dress(c, gear, t);
    c.restore();
    joint(c, 712, 593, 0.11 * sin(rhythm - 1.6) + lag * 0.15 + paw * 0.75, () => c.drawImage(art.front, -70, -88));
    wing(c, gear, 665, 291, 0.2 - pose.wing * 1.22, 0.98);
    c.restore();
    return pose;
  }
  return { art, load, ready, draw, stroke, sprite, oval, shape };
})();
