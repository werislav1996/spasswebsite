// Screen-space animation in a 512 x 269 view. The simulation owns the
// target, impact, healing and end time. No second animation timer or random state.
globalThis.TedoomFinishers = (() => {
  'use strict';
  // anchor is the extraction point in the front-facing enemy cell, in pixels from the top.
  const moves = {
    martin: {name: 'Gurtriss', anchor: 87, zoom: 2.06, col: '#ffc756', dir: -1, endY: 158},
    diana: {name: 'Krallenkreuz', anchor: 83, zoom: 2.04, col: '#ff542f', dir: 1, endY: 176},
    lara: {name: 'Panzerheber', anchor: 88, zoom: 2.05, col: '#9bdcff', dir: -1, endY: 161},
    caco: {name: 'Fangzahn', anchor: 114, zoom: 1.68, col: '#d490ff', dir: 1, endY: 163},
    zombie: {name: 'Schrägzug', anchor: 80, zoom: 2.07, col: '#ff9a59', dir: 1, endY: 175},
    gunner: {name: 'Rückstoß', anchor: 88, zoom: 2.03, col: '#ffa242', dir: 1, endY: 157},
    gatling: {name: 'Trommelwirbel', anchor: 89, zoom: 2.04, col: '#ffc96c', dir: -1, endY: 169},
    shadow: {name: 'Im zweiten Anlauf', anchor: 118, zoom: 1.85, col: '#98b4ff', dir: 1, endY: 172},
    mother: {name: 'Kettenbruch', anchor: 116, zoom: 1.67, col: '#ffa641', dir: -1, endY: 156},
    knight: {name: 'Doppelschlag', anchor: 86, zoom: 1.96, col: '#bafa4a', dir: 1, endY: 173},
    skeleton: {name: 'Rippenspiel', anchor: 78, zoom: 2.06, col: '#ffe2a2', dir: -1, endY: 166},
    spider: {name: 'Netzschleuder', anchor: 105, zoom: 1.78, col: '#94eaff', dir: 1, endY: 158},
    reviver: {name: 'Flammenfänger', anchor: 84, zoom: 1.95, col: '#ffae32', dir: -1, endY: 176},
    general: {name: 'Orden ab!', anchor: 70, zoom: 2.05, col: '#ffda6b', dir: 1, endY: 161},
    worker: {name: 'Eigene Klinge', anchor: 87, zoom: 1.96, col: '#d1e1ed', dir: -1, endY: 163},
    vacuum: {name: 'Gegen den Sog', anchor: 123, zoom: 1.78, col: '#ff6c30', dir: 1, endY: 175},
    soul: {name: 'Geisterklatsche', anchor: 116, zoom: 1.75, col: '#5dffdc', dir: -1, endY: 157},
    cat: {name: 'Zerrspiel', anchor: 119, zoom: 1.82, col: '#ff7960', dir: 1, endY: 169},
    skull: {name: 'Aufschlag', anchor: 115, zoom: 1.74, col: '#ff902d', dir: -1, endY: 172},
    pinky: {name: 'Maulsperre', anchor: 118, zoom: 1.84, col: '#ff828e', dir: -1, endY: 156},
    baron: {name: 'Milchtritt', anchor: 88, zoom: 1.96, col: '#a2ff4c', dir: 1, endY: 173}
  };
  const cores = {
    reactor: {
      name: 'Reaktor',
      caption: 'REAKTOR ZERLEGT!',
      color: '#90ff34',
      anchor: 82,
      cy: 310,
      dir: -1,
      mask: new Path2D('M116 249L141 241L171 231H202L247 244V378L217 389H143L116 378Z')
    },
    heart: {
      name: 'Höllenkern',
      caption: 'HÖLLENKERN ERBEUTET!',
      color: '#ff3a4d',
      anchor: 91,
      cy: 646,
      dir: 1,
      mask: new Path2D(
        'M113 622L94 608L121 579L165 558L181 536L207 558L242 572L271 603L246 625L239 665L254 692L190 740H173L110 693L122 668Z'
      )
    },
    cannon: {
      name: 'Waffenkern',
      caption: 'KANONE GEBROCHEN!',
      color: '#52baff',
      anchor: 84,
      cy: 991,
      dir: -1,
      mask: new Path2D('M106 934L146 921L153 907H214L223 921L253 924V1054L219 1062H136L106 1052Z')
    }
  };
  function normalType(f) {
    return Object.hasOwn(moves, f.enemyType) ? f.enemyType : 'martin';
  }
  function bossForm(f) {
    return Object.hasOwn(cores, f.variant) ? f.variant : 'reactor';
  }
  function spec(f) {
    return f.boss ? cores[bossForm(f)] : moves[normalType(f)];
  }
  function nameOf(f) {
    return spec(f).name;
  }
  const {sin, cos, PI, abs, hypot, min, max, round, atan2} = Math;
  const clamp = (v) => min(1, max(0, v)),
    mix = (a, b, f) => a + (b - a) * f,
    smooth = (v) => {
      v = clamp(v);
      return v * v * (3 - 2 * v);
    };
  const pt = (a, b, f) => [mix(a[0], b[0], f), mix(a[1], b[1], f)];
  const ink = '#1c1019',
    ivory = '#ffefb0',
    ruby = '#ac1b1b';

  function create(r) {
    const g = r.g,
      {pouch: pack, morsel: crumb, doomBossFinishers: atlas} = r.images;
    let t = 0,
      extra = 0,
      reduced = false,
      faceRect;
    const ease = (a, b) => smooth((t - a) / (b - a)),
      pulse = (a, b, c) => ease(a, b) * (1 - ease(b, c));
    // Ted lowers the weapon before his paws reach forward.
    const reachTime = () => (t < 12 ? max(0, ((t - 3.6) * 12) / 8.4) : t);
    const reach = (end) => smooth(reachTime() / end);
    function path(keys) {
      const now = reachTime();
      for (let j = 1; j < keys.length; j++)
        if (now <= keys[j][0]) {
          const p = keys[j - 1],
            q = keys[j];
          return pt([p[1], p[2]], [q[1], q[2]], smooth((now - p[0]) / (q[0] - p[0])));
        }
      return keys[keys.length - 1].slice(1);
    }
    function at(x, y, a, draw, s = 1, sy = s) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.scale(s, sy);
      draw();
      g.restore();
    }
    function fill(x, y, w, h, c) {
      g.fillStyle = c;
      g.fillRect(round(x), round(y), w, h);
    }
    function dot(x, y, a, b, c) {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, a, b, 0, 0, 2 * PI);
      g.fill();
    }
    function line(x, y, X, Y, w, c) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(X, Y);
      g.stroke();
    }
    function poly(c, ...p) {
      g.beginPath();
      g.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.closePath();
      g.fillStyle = c;
      g.fill();
    }
    function fade(n, f) {
      if (n <= 0) return;
      g.save();
      g.globalAlpha *= clamp(n);
      f();
      g.restore();
    }
    function glow(x, y, r, c, alpha = 1) {
      fade(alpha, () => {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, c);
        gr.addColorStop(1, c + '00');
        fill(x - r, y - r, 2 * r, 2 * r, gr);
      });
    }

    function limb(side, [x, y], roll, hold, close, depth) {
      const grasp = smooth(hold);
      // Let the forelegs exit at the sides on narrow screens.
      const spread = 195 + min(extra * 0.57, 170);
      const wrist = atan2(x - (256 + side * spread), max(145, 360 - y)) + side * 0.242;
      const angle = max(-0.77, min(0.77, 0.79 * wrist + 0.25 * roll - side * 0.065 * close));
      return (front) => {
        if (y < 370 + extra) r.paws.paint(g, side, x, y, angle, 0.302 * depth, grasp, front);
      };
    }
    // Capture the face in actual canvas pixels, including roll, for renderer diagnostics.
    function drawTarget(sprite, anchor) {
      const dx = -sprite.width / 2;
      g.drawImage(sprite, dx, -anchor);
      const rect = r.portraitRects.get(sprite);
      const m = g.getTransform();
      const p = m.transformPoint({x: dx + rect.x + rect.width / 2, y: rect.y + rect.height / 2 - anchor});
      const width = abs(m.a) * rect.width + abs(m.c) * rect.height,
        height = abs(m.b) * rect.width + abs(m.d) * rect.height;
      faceRect = {x: p.x - width / 2, y: p.y - height / 2, width, height, face: rect.face};
    }
    function pouch(pos, size, angle, split, tearAngle, kick) {
      const [x, y] = pos;
      function half(s) {
        let [dx, dy, turn] = kick(s);
        at(
          x + s * split * 62 + dx,
          y + s * split * tearAngle + dy,
          angle + s * split * 0.39 + turn,
          () => {
            g.beginPath();
            g.moveTo(s * 74, -87);
            g.lineTo(0, -87);
            for (let j = 0; j <= 14; j++) g.lineTo(6 * sin(j * 16) + 3 * cos(9 * j), -84 + j * 12);
            g.lineTo(s * 74, 87);
            g.clip();
            g.drawImage(pack, -69, -84);
            for (let j = 0; j < 14; j++)
              line(
                6 * sin(j * 16) + 3 * cos(9 * j),
                -84 + j * 12,
                6 * sin((j + 1) * 16) + 3 * cos(9 * (j + 1)),
                -72 + j * 12,
                5,
                '#fbeada'
              );
          },
          size / 138
        );
      }
      if (split > 0) {
        half(-1);
        half(1);
      } else at(x, y, angle, () => g.drawImage(pack, -69, -84), size / 138);
    }
    function streak(x, y, X, Y, start, end, c, number = 3) {
      const p = ease(start, end);
      if (!p) return;
      const a = atan2(Y - y, X - x),
        len = hypot(X - x, Y - y);
      fade(1 - ease(end, end + 10), () =>
        at(x, y, a, () => {
          for (let i = 0; i < number; i++) {
            let off = 12 * (i - (number - 1) / 2),
              d = (len - abs(off) * 1.8) * p;
            poly('#520d13', 0, off, d * 0.34, off - 5, d, off + 3, d * 0.55, off + 6);
            poly(c, 0, off, d * 0.43, off - 3, d, off + 1, d * 0.6, off + 3);
            line(d * 0.32, off, d * 0.93, off, 1.7, '#fff6c8');
          }
        })
      );
    }
    function debris(x, y, start, colour, count = 22, dx = 0, kind = 0, power = 1) {
      const age = (t - start) / 26;
      if (age < 0 || age > 1.45) return;
      fade(1 - smooth((age - 0.54) / 0.85), () => {
        for (let j = 1; j <= count; j += reduced ? 4 : 1) {
          let a = 2.4 * j + start + 0.9,
            q = (64 + (0.5 + 0.5 * sin(j * 36.75)) * 171) * power;
          let vx = dx + q * sin(a),
            vy = q * cos(a) - 68;
          let u = x + vx * age,
            v = y + vy * age + age * age * 174;
          let col = j % 3 === 0 ? ivory : colour;
          if (kind === 1)
            at(u, v, a + age * j, () => {
              fill(-4, -9, 8, 18, ink);
              fill(-3, -8, 6, 14, colour);
              fill(-2, -7, 2, 12, ivory);
              fill(-4, 5, 8, 3, '#926532');
            });
          else if (kind === 2)
            at(u, v, a + age * j, () => {
              poly(ink, -9, -5, 6, -8, 12, 3, -1, 8);
              poly(col, -7, -4, 5, -6, 10, 2, -2, 5);
              line(-5, -3, 3, -5, 2, ivory);
            });
          else if (kind === 3) {
            fill(u, v, 2 + (j % 5), 3 + (j % 7), j % 3 ? '#9c1115' : '#e93b28');
            fill(u, v, 2, 2, '#ef4228');
          } else line(u, v, u - vx * 0.059, v - (vy + age * 348) * 0.059, 1 + (j % 3), col);
        }
      });
    }
    function wire(x, y, X, Y, sag, col, w) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo((x + X) / 2, (y + Y) / 2 + sag, X, Y);
      g.stroke();
    }
    function bolt(x, y, col) {
      dot(x, y, 6, 6, ink);
      dot(x, y, 4.5, 4.5, col);
      line(x - 2, y + 2, x + 2, y - 2, 1.5, ink);
    }
    function belt(x, y, X, Y, sag, col) {
      wire(x, y, X, Y, sag, '#211720', 14);
      let n = round(hypot(X - x, Y - y) / 13);
      for (let i = 0; i <= n; i++) {
        let p = i / max(n, 1);
        at(mix(x, X, p), mix(y, Y, p) + 2 * p * (1 - p) * sag, atan2(Y - y + (2 - 4 * p) * sag, X - x), () => {
          fill(-5, -10, 10, 22, '#291822');
          fill(-4, -9, 8, 19, col);
          fill(-3, -8, 3, 16, '#ffda91');
          fill(-5, 6, 10, 3, '#8d522d');
        });
      }
    }
    function tooth(x, y, dir) {
      poly(ink, x - 7, y, x + 6, y, x + 3, y + dir * 19);
      poly('#dbc596', x - 5, y, x + 4, y, x + 3, y + dir * 17);
      line(x - 3, y, x + 2, y + 10 * dir, 1.6, '#fff5d1');
    }
    function jaw(x, y, amount = 1) {
      for (let j = -2; j <= 2; j++) {
        for (let s of [-1, 1]) tooth(x + j * 14, y + s * (amount * 25 - abs(j) * 3), -s);
      }
    }
    function rune(x, y, r, a, col, n = 8) {
      at(x, y, a, () => {
        for (let j = 0; j < n; j++) {
          const h = (PI * 2) / n;
          line(r, 0, cos(h) * r, sin(h) * r, 2, col);
          line(r - 6, 0, r + 8, 0, 3, col);
          fill(r - 2, -2, 4, 4, ivory);
          g.rotate(h);
        }
      });
    }

    function regular(target, move) {
      const {anchor, zoom, col, dir, endY} = move;
      const type = target.type;
      const recover = ease(65, 78),
        split = ease(44, 54),
        shudder = reduced ? 0 : pulse(43, 45, 55);
      const camera = ease(0, 13);
      g.translate(round(5 * sin(t * 2.3) * shudder), round(4 * cos(t * 2.93) * shudder));
      let leftPos, rightPos, bag, socket, x, y, angle, bagWidth, rotation, scale;
      let curlLeft = false,
        curlRight = false,
        leftRoll = 0,
        rightRoll = 0,
        grabLeft = 26,
        grabRight = 26,
        closeLeft = 4,
        closeRight = 4;
      let cover = () => {},
        front = () => {},
        tear = 0,
        foodX = 0,
        onTop = 1;
      // Register the bag on the moving torso before the pull. The front-facing
      // sprite still comes from the current map, including its damage and leader art.
      function actor(dx = 0, dy = 0, roll = 0, depth = 1, fly = false) {
        const after = ease(45, 72);
        x = 256 + dx + dir * after * (fly ? 120 : 89);
        y = 169 + dy + after * (fly ? -313 - extra : 246 + extra);
        rotation = roll + dir * after * (fly ? 1.08 : 0.52);
        scale = zoom * depth * (0.75 + 0.22 * camera) * (1 - 0.25 * after);
        socket = [x, y];
        bag = socket.slice();
        bagWidth = round((51 * scale) / zoom);
        angle = rotation;
        const dead = t >= 51 && !fly;
        const sprite = dead
          ? r.enemySprite({...target, hp: 0, state: 'dead', deadTime: 0.1, deathWeapon: 1}, 0, false)
          : r.enemySprite(target, 0, true);
        function pose() {
          g.drawImage(sprite, -sprite.width / 2, -anchor);
        }
        if (type === 'shadow' && !reduced)
          for (let j = 1; j < 4; j++) fade(0.21 / j, () => at(x + j * 28 * cos(t * 0.22), y + 2 * j, roll, pose, scale));
        at(x, y, rotation, () => drawTarget(sprite, anchor), scale);
        if (t < 51)
          at(x, y, rotation, () => {
            const mouth = ['caco', 'shadow', 'mother', 'vacuum', 'soul', 'cat', 'skull', 'pinky'].includes(type);
            let q = bagWidth * 0.51;
            if (mouth) {
              dot(0, 0, q * 1.37, q * 0.85, '#350e16');
              dot(0, 0, q * 1.31, q * 0.73, ink);
            } else {
              poly('#25151a', -q - 5, -q, 0, -q - 7, q + 4, -q + 1, q + 6, q - 2, q * 0.6, q + 6, -q - 2, q + 2);
              for (let i = -2; i < 3; i++) {
                let s = i * 10;
                line(s, -q, s + 3, -q + 6 + 5 * sin(i * 9), 3, col);
                line(s, q, s - 2, q - 4 - 6 * cos(i * 14), 3, '#87372a');
              }
              for (let s of [-1, 1]) {
                bolt(s * (q + 3), q - 3, '#aa8566');
                bolt(s * (q + 2), -q + 4, '#ceb694');
              }
            }
          });
      }
      function pull(start, end, tx, ty, roll = 0, size = 112) {
        const f = ease(start, end);
        bag = pt(socket, [tx, ty], f);
        angle = mix(rotation, roll, f);
        bagWidth = mix(bagWidth, size, f);
      }
      function clasp(a, b = a) {
        grabLeft = a;
        grabRight = b;
      }
      function left(keys) {
        leftPos = path([[0, 76, 355 + extra], ...keys]);
      }
      function right(keys) {
        rightPos = path([[0, 436, 355 + extra], ...keys]);
      }
      function scrape(atTime, dx, dy) {
        debris(dx, dy, atTime, col, 16, 0, 0, 0.7);
      }
      // Paths are [time, x, y]. Once a paw closes, the pouch edge takes over
      // its position, including the rotation and the recoil of its own half.
      switch (type) {
        case 'martin': {
          const tug = ease(22, 39);
          actor(-68 * tug + 10 * pulse(17, 21, 30), 9 * tug, -0.17 * tug, 1 - 0.09 * tug);
          pull(21, 40, 373, 154, 0.32, 110);
          left([
            [9, 138, 190],
            [14, 196, 156],
            [22, 185, 150],
            [35, 123, 174],
            [39, 148, 190]
          ]);
          right([
            [9, 374, 226],
            [17, 312, 153]
          ]);
          curlLeft = t >= 14;
          clasp(38, 17);
          leftRoll = -0.32;
          tear = 23;
          foodX = 96;
          if (t < 33) belt(x - 71, y + 1, bag[0] - 8, bag[1], 12 * (1 - ease(20, 31)), '#ba7c34');
          else if (t < 52) belt(x - 71, y + 1, x - 32, y + 31 * ease(33, 40), 10, '#ba7c34');
          debris(247, 161, 32, col, 13, 65, 1);
          front = () => {
            if (t < 32) bolt(bag[0] - bagWidth * 0.37, bag[1] + 2, '#eab459');
          };
          break;
        }
        case 'diana': {
          const cross = pulse(11, 21, 29),
            tearOut = ease(29, 43);
          actor(6 * sin(t) * cross + 65 * tearOut, 8 * cross - 14 * tearOut, 0.16 * tearOut, 1 - 0.25 * tearOut);
          left([
            [10, 145, 124],
            [21, 312, 212],
            [28, 213, 164]
          ]);
          right([
            [9, 367, 126],
            [22, 198, 214],
            [28, 297, 164]
          ]);
          leftRoll = 0.3 * cross;
          rightRoll = -0.32 * cross;
          onTop = -1;
          clasp(28);
          pull(28, 43, 209, 115, -0.14, 134);
          cover = () => {
            streak(177, 111, 319, 219, 12, 21, '#ffe9b4');
            streak(340, 114, 195, 218, 13, 22, '#ff8a43');
          };
          scrape(20, 253, 163);
          debris(251, 155, 30, ruby, 23, -18, 3);
          tear = -27;
          break;
        }
        case 'lara': {
          const lift = ease(15, 27),
            jerk = pulse(19, 28, 39);
          actor(-52 * ease(29, 42), -18 * jerk, 0.13 * jerk - 0.09 * ease(30, 40));
          pull(26, 41, 335, 166, 0.22, 103);
          bag[1] -= 70 * pulse(26, 33, 41);
          angle += 0.62 * pulse(26, 33, 41);
          left([
            [10, 183, 223],
            [15, 220, 200],
            [25, 189, 120],
            [32, 159, 113],
            [36, 216, 158]
          ]);
          right([
            [12, 319, 204],
            [19, 305, 172],
            [29, 320, 135],
            [34, 361, 109]
          ]);
          curlLeft = t > 15 && t < 32;
          clasp(38, 32);
          leftRoll = -0.46 * lift;
          tear = 13;
          cover = () => {
            if (t < 42)
              at(
                x - 42 - 116 * ease(26, 41),
                y - 34 - 11 * ease(27, 37) + 82 * ease(34, 42),
                -0.16 * lift - 1.93 * ease(26, 42),
                () => {
                  let h = 75 - 59 * lift;
                  poly(ink, -4, 0, 87, -3, 91, h - 6, 77, h + 5, 5, h + 3);
                  poly('#766255', 0, 1, 83, 1, 84, h - 7, 75, h, 7, h);
                  poly('#41393a', 6, 6, 78, 6, 74, h - 4, 13, h - 4);
                  line(2, 2, 82, 2, 3, '#ebc794');
                  for (let s of [8, 76]) bolt(s, 7, '#c4b9a6');
                  for (let j = 0; j < 3; j++) line(24, 8 + j * h * 0.22, 61, 8 + j * h * 0.22, 3, '#a38b73');
                }
              );
          };
          debris(223, 174, 20, ivory, 28, -44);
          debris(235, 132, 28, '#796b67', 10, -90, 2);
          break;
        }
        case 'caco': {
          const drag = 25 * pulse(13, 20, 26) + 53 * pulse(23, 32, 41),
            snap = ease(32, 44);
          actor(
            11 * sin(t * 0.2) + 44 * snap,
            -24 + drag - 73 * snap,
            0.12 * sin(t * 0.31) + 0.14 * snap,
            1 - 0.16 * snap,
            true
          );
          left([
            [10, 169, 127],
            [17, 194, 155],
            [25, 194, 149],
            [32, 193, 192],
            [38, 173, 221]
          ]);
          right([
            [10, 316, 152],
            [15, 286, 139]
          ]);
          curlLeft = t >= 13;
          clasp(37, 15);
          pull(28, 41, 224, 194, -0.11, 108);
          bag[1] += 10 * pulse(16, 21, 24) + 23 * pulse(25, 32, 38);
          cover = () => {
            if (t < 29) jaw(x, y, 1.23 + drag * 0.007);
          };
          if (t > 16 && t < 37)
            for (let j = -1; j <= 1; j++) wire(x + j * 21, y - 6, bag[0] + j * 22, bag[1], 8, '#e7bf8f', 2);
          debris(251, 162, 33, '#efe0b1', 9, 0, 2);
          tear = -14;
          foodX = 25;
          break;
        }
        case 'zombie': {
          const unzip = ease(15, 30);
          actor(59 * ease(25, 43), -11 * unzip, 0.18 * unzip);
          pull(21, 40, 131, 210, -0.36, 109);
          left([
            [9, 150, 144],
            [16, 226, 110],
            [20, 229, 148]
          ]);
          right([
            [9, 390, 190],
            [14, 304, 123],
            [23, 318, 108],
            [33, 323, 135]
          ]);
          clasp(18, 37);
          curlRight = t >= 14;
          leftRoll = 0.29;
          rightRoll = 0.18;
          tear = 36;
          foodX = -92;
          if (t < 32) belt(x + 55, y - 60, bag[0] - 17, bag[1] + 21, 17 * unzip, '#bc5233');
          cover = () => {
            if (t < 30) belt(x + 50, y - 54, mix(x - 45, x + 31, unzip), mix(y + 34, y - 40, unzip), 2, '#914932');
          };
          for (let i = 0; i < 5; i++) debris(222 + 17 * i, 196 - 18 * i, 17 + 3 * i, '#b2592a', 2, -76, 1);
          break;
        }
        case 'gunner': {
          const recoil = ease(21, 29);
          actor(46 * recoil, -14 * recoil, 0.22 * recoil, 1 - 0.13 * recoil);
          pull(22, 35, 154, 150, -0.3, 83);
          bag[1] -= 75 * pulse(22, 29, 38);
          if (!reduced) angle -= 2 * PI * ease(22, 35);
          left([
            [10, 202, 199],
            [19, 208, 183],
            [27, 103, 154],
            [33, 115, 132]
          ]);
          right([
            [9, 439, 133],
            [15, 405, 140],
            [22, 307, 166],
            [29, 324, 121],
            [36, 322, 152]
          ]);
          clasp(33, 38);
          curlRight = t > 15;
          rightRoll = 0.48;
          foodX = -135;
          tear = -24;
          if (t < 29) {
            let mx = x + 84 - recoil * 35;
            dot(mx, y - 1, 30, 30, ink);
            dot(mx, y - 1, 26, 26, '#82624d');
            dot(mx, y - 1, 18, 18, ink);
            if (t > 18) glow(mx, y, 55, '#ffa138', pulse(18, 22, 29));
          }
          debris(288, 170, 22, col, 27, -230);
          debris(298, 165, 22, '#a4291a', 4, -140, 1);
          break;
        }
        case 'gatling': {
          const wind = ease(10, 31),
            a = wind * PI * 2;
          actor(-42 * ease(26, 42), 3 * sin(a), -0.17 * wind);
          pull(26, 40, 360, 170, 0.21, 104);
          angle += sin(a) * 0.31;
          left([
            [10, 184, 187],
            [13, 200, 180],
            [26, 178, 188],
            [34, 165, 179]
          ]);
          rightPos = pt([444, 356 + extra], [x + 76 * cos(a), y + 64 * sin(a)], reach(10));
          clasp(36, 29);
          curlLeft = t >= 12;
          curlRight = t >= 10;
          rightRoll = sin(a) * 0.64;
          onTop = 1;
          foodX = 83;
          tear = 16;
          if (t < 38) {
            let turns = ease(26, 38);
            for (let i = 0; i < 16; i++) {
              let u = a - (i * PI) / 8,
                r = 53 - i * 0.99 + turns * i * 13;
              at(x + cos(u) * r, y + sin(u) * r, u, () => {
                fill(-10, -6, 20, 12, ink);
                fill(-8, -4, 16, 8, '#bb782b');
                fill(-6, -3, 11, 3, ivory);
              });
            }
          }
          debris(276, 164, 29, '#d69138', 15, 65, 1);
          break;
        }
        case 'shadow': {
          const dodge = pulse(5, 13, 24),
            lunge = pulse(13, 22, 42);
          actor(101 * dodge - 65 * lunge + 95 * ease(28, 43), -18 * lunge, -0.21 * lunge + 0.24 * dodge, 1 + 0.09 * lunge);
          pull(26, 43, 144, 192, -0.22, 111);
          left([
            [4, 108, 158],
            [11, 264, 171],
            [18, 87, 206],
            [25, 155, 159]
          ]);
          right([
            [10, 396, 233],
            [16, 351, 141],
            [23, 211, 147]
          ]);
          clasp(24, 21);
          leftRoll = 0.39 * dodge;
          rightRoll = 0.34 * lunge;
          tear = -32;
          foodX = -86;
          cover = () => streak(126, 138, 284, 169, 5, 11, '#a6abff', 2);
          debris(202, 155, 24, col, 25, 152);
          break;
        }
        case 'mother': {
          let rip = ease(13, 25);
          actor(-30 * ease(26, 43), -17 - 21 * rip, -0.12 * rip, 1 - 0.08 * rip, true);
          pull(31, 43, 282, 174, 0.09, 139);
          for (let s of [-1, 1]) {
            let u = x + s * (56 + 107 * rip),
              v = y + 29 - 19 * rip;
            if (t < 23) belt(x + s * 13, y + 18, u, v, 27, '#bd6730');
            if (t < 30)
              at(u, v, s * rip, () => {
                dot(0, 0, 19, 17, ink);
                dot(0, 0, 17, 16, '#c9b588');
                fill(-8, 9, 16, 12, '#ae8c5f');
                for (let d of [-1, 1]) dot(7 * d, 0, 5, 6, ink);
              });
            debris(256 + 99 * s, 161, 22, '#e0a148', 8, s * 138, 2);
            if (s < 0) leftPos = pt([69, 341 + extra], [u - 7, v + 8], reach(12));
            else rightPos = pt([443, 341 + extra], [u + 7, v + 8], reach(12));
          }
          curlLeft = curlRight = t >= 12 && t < 25;
          clasp(25, 26);
          closeLeft = closeRight = 6;
          tear = 4;
          cover = () => {
            if (t < 25) jaw(x, y, 0.7 + 0.45 * rip);
          };
          break;
        }
        case 'knight': {
          let a = pulse(8, 13, 21),
            b = pulse(16, 23, 32),
            smash = ease(30, 43);
          actor(24 * a - 33 * b + 43 * smash, 8 * (a + b) + 35 * smash, 0.21 * a - 0.31 * b + 0.12 * smash);
          pull(29, 42, 189, 91, -0.32, 112);
          left([
            [7, 102, 231],
            [13, 229, 146],
            [19, 142, 201],
            [25, 181, 192]
          ]);
          right([
            [11, 382, 224],
            [17, 417, 158],
            [23, 275, 154],
            [27, 318, 188]
          ]);
          curlLeft = t >= 6;
          curlRight = t >= 15;
          clasp(24, 27);
          tear = 19;
          foodX = -119;
          for (let s of [-1, 1]) {
            let j = s === -1 ? 13 : 23,
              z = ease(j, j + 14);
            fade(1 - z, () =>
              at(x + s * (48 + 85 * z), y - 24 - 68 * z, s * 0.35 + 2 * s * z, () => {
                poly(ink, -24, -24, 20, -24, 25, 27, -22, 22);
                fill(-20, -18, 39, 37, '#55565d');
                line(-18, -15, 17, -15, 3, '#cfcbc2');
                bolt(1, 4, '#c8ab79');
              })
            );
            debris(256 + s * 43, 141, j, '#9ba08b', 6, s * 100, 2);
          }
          break;
        }
        case 'skeleton': {
          const notes = [10, 17, 24],
            rattle = notes.reduce((acc, n, i) => acc + (i === 1 ? -1 : 1) * pulse(n - 3, n, n + 4), 0);
          actor(-63 * ease(24, 43) + 11 * rattle, 6 * rattle, 0.08 * rattle - 0.13 * ease(25, 42));
          pull(28, 41, 345, 132, 0.33, 103);
          left([
            [5, 117, 173],
            [10, 220, 136],
            [17, 143, 217],
            [24, 220, 185],
            [31, 192, 137]
          ]);
          right([
            [8, 382, 212],
            [17, 295, 163],
            [24, 352, 222],
            [29, 292, 165]
          ]);
          clasp(35, 26);
          leftRoll = -0.1;
          tear = -38;
          foodX = 99;
          cover = () =>
            notes.forEach((n, i) => {
              let d = ease(n, n + 14),
                s = i === 1 ? -1 : 1;
              fade(1 - d, () =>
                at(x + s * d * 141, y + (i - 1) * 22 - 58 * d, s * d * 3, () => {
                  line(-49, 0, 49, 0, 14, ink);
                  line(-48, 0, 48, 0, 10, '#ccb486');
                  line(-42, -2, 43, -2, 3, '#fff2cd');
                  for (let j of [-1, 1]) dot(j * 48, 0, 6, 8, '#e3c293');
                })
              );
              scrape(n, 256 - s * 35, 166 + (i - 1) * 22);
            });
          break;
        }
        case 'spider': {
          let stretch = ease(13, 27);
          actor(63 * ease(29, 42), -10 * stretch, 0.14 * stretch, 1 - 0.09 * stretch);
          pull(27, 38, 212, 160, -0.18, 121);
          left([
            [10, 210, 166],
            [14, 206, 169],
            [27, 81, 217],
            [33, 146, 148]
          ]);
          right([
            [11, 300, 167],
            [14, 302, 169],
            [27, 431, 217],
            [33, 311, 147]
          ]);
          curlLeft = curlRight = t > 12;
          clasp(32, 32);
          foodX = -52;
          tear = 27;
          cover = () => {
            if (t > 31) return;
            for (let j = 0; j < 10; j++) {
              const a = (j * PI) / 5,
                c = cos(a),
                s = sin(a),
                r = 65 + abs(c) * 97 * stretch;
              let u = x + c * r,
                v = y + s * 54 + abs(c) * 43 * stretch;
              line(x, y, u, v, 1.8, '#eef5ffb8');
              for (let k = 1; k <= 3; k++) {
                let f = k * 0.285,
                  h = a + PI / 5;
                wire(
                  mix(x, u, f),
                  mix(y, v, f),
                  x + cos(h) * (65 + abs(cos(h)) * 97 * stretch) * f,
                  y + (sin(h) * 54 + abs(cos(h)) * 43 * stretch) * f,
                  5,
                  '#b8dcf4bc',
                  1.2
                );
              }
            }
          };
          debris(256, 180, 28, col, 31, 0, 0, 1.35);
          break;
        }
        case 'reviver': {
          const spin = ease(11, 28) * PI * 1.5;
          actor(-58 * ease(28, 43), -11 * sin(spin), -0.2 * ease(23, 39));
          pull(28, 43, 337, 108, 0.37, 116);
          left([
            [9, 220, 154],
            [16, 164, 221],
            [24, 218, 201],
            [30, 236, 173]
          ]);
          const u = x + 68 * cos(spin),
            v = y + 61 * sin(spin);
          rightPos = pt([430, 340 + extra], [u, v], reach(10));
          clasp(28, 31);
          curlRight = t >= 11;
          rightRoll = 0.56 * sin(spin);
          tear = 33;
          foodX = 54;
          if (t < 35)
            fade(1 - ease(27, 34), () => {
              rune(x, y, 65, spin, col, 7);
              for (let j = 1; j < 19; j++) {
                let q = spin - j * 0.107,
                  fx = x + 68 * cos(q),
                  fy = y + 61 * sin(q);
                glow(fx, fy, 29, '#fe4314', 0.65);
                fill(fx, fy, 6, 8, ivory);
              }
            });
          debris(248, 128, 30, '#ff572a', 44, 0, 0, 1.3);
          break;
        }
        case 'general': {
          let ribbon = ease(13, 25),
            salute = pulse(9, 16, 25);
          actor(66 * ease(25, 43), -27 + 10 * ribbon, 0.18 * ease(29, 42));
          pull(20, 39, 161, 158, -0.28, 115);
          bag[1] += 61 * pulse(18, 27, 38);
          left([
            [10, 206, 132],
            [16, 227, 141],
            [25, 184, 209]
          ]);
          right([
            [8, 428, 221],
            [14, 309, 69],
            [18, 333, 81],
            [27, 361, 211]
          ]);
          curlLeft = t >= 12;
          clasp(16, 33);
          rightRoll = -0.78 * salute;
          tear = -17;
          foodX = -125;
          if (t < 30)
            for (let s of [-1, 1]) {
              line(x + s * 29, y - 32, bag[0], bag[1] + 13, 10, '#442028');
              line(x + s * 29, y - 32, bag[0], bag[1] + 13, 5, '#c73b22');
            }
          cover = () => {
            for (let n = -1; n <= 1; n++) {
              let f = ease(21 + abs(n) * 3, 42);
              if (t > 49) continue;
              at(
                mix(bag[0], 201, f) + n * (24 + 106 * f),
                bag[1] - 4 - 188 * f + 6 * max(0, t - 37) + 45 * n * f,
                f * 7,
                () => {
                  const pts = [];
                  for (let j = 0; j < 10; j++) {
                    let r = j % 2 ? 6 : 14;
                    pts.push(r * sin((j * PI) / 5), -r * cos((j * PI) / 5));
                  }
                  poly('#e6a632', ...pts);
                  dot(0, 0, 4, 4, ivory);
                }
              );
            }
          };
          scrape(25, 234, 178);
          break;
        }
        case 'worker': {
          const slash = ease(14, 25);
          actor(-58 * ease(24, 43), 0, -0.24 * slash);
          pull(25, 41, 351, 181, 0.21, 110);
          left([
            [8, 117, 212],
            [14, 141, 203],
            [24, 233, 183],
            [32, 170, 194]
          ]);
          right([
            [12, 379, 196],
            [19, 308, 155],
            [25, 332, 137]
          ]);
          curlLeft = t >= 10;
          clasp(35, 21);
          leftRoll = 0.45 * slash;
          onTop = -1;
          foodX = 110;
          tear = -28;
          cover = () => {
            if (t < 24) line(x - 37, y - 32, x + 34, y + 32, 12, '#4f2d25');
            if (t < 34)
              at(leftPos[0], leftPos[1] + 7 + ease(25, 34) * 136, -0.18 + 1.4 * slash, () => {
                fill(-10, -40, 20, 34, ink);
                fill(-25, -44, 50, 8, '#b59551');
                poly(ink, -11, -45, 13, -45, 1, -165);
                poly('#9eaaae', -8, -45, 10, -45, 2, -157);
                poly('#f8f6cf', -9, -45, -2, -45, 2, -146);
              });
            streak(143, 110, 350, 158, 17, 25, ivory, 1);
          };
          debris(256, 153, 23, col, 24, 78);
          break;
        }
        case 'vacuum': {
          const suck = pulse(12, 23, 34),
            rip = ease(30, 42);
          actor(47 * rip, -24 * suck, 0.16 * rip, 1 + 0.13 * suck);
          left([
            [7, 122, 211],
            [15, 218, 129]
          ]);
          right([
            [8, 380, 213],
            [14, 298, 129]
          ]);
          clasp(12, 12);
          pull(12, 19, 256, 196, 0, 92);
          bag = pt(bag, socket, ease(19, 27));
          bagWidth = mix(bagWidth, 40, ease(19, 27));
          bag = pt(bag, [169, 152], rip);
          bagWidth = mix(bagWidth, 129, rip);
          angle = -0.37 * rip;
          tear = 9;
          foodX = -88;
          if (t < 36)
            for (let j = 0; j < 26; j++) {
              let a = j * 2.4 + t * 0.114,
                r = 24 + ((j * 29 + 360 - t * 8) % 144);
              line(
                x + r * cos(a),
                y + 0.72 * r * sin(a),
                x + (r + 29) * cos(a - 0.08),
                y + 0.72 * (r + 29) * sin(a - 0.08),
                2,
                '#dbd9b3a8'
              );
            }
          cover = () => {
            for (let j = -2; j <= 2; j++) {
              let f = pulse(11, 19, 24) + ease(28, 38),
                q = ease(30, 41);
              for (let s of [-1, 1])
                fade(1 - q, () =>
                  line(
                    x + j * 14 + s * q * 64,
                    y + s * 27,
                    x + j * 14 + j * 4 * f + s * q * 87,
                    y + s * 28 * f + q * j * 22,
                    5,
                    '#9f9390'
                  )
                );
            }
          };
          debris(250, 165, 33, '#a49587', 15, 0, 2);
          break;
        }
        case 'soul': {
          const catchIt = ease(11, 23),
            free = ease(24, 41);
          actor(-62 * free, -25 - 14 * sin(0.22 * t), -0.29 * free, 1 - 0.23 * free, true);
          pull(22, 38, 336, 146, 0.34, 103);
          bag[1] -= 60 * pulse(22, 29, 40);
          left([
            [10, 55, 104],
            [15, 129, 112],
            [22, 247, 132],
            [28, 166, 206],
            [35, 245, 155]
          ]);
          right([
            [10, 457, 104],
            [15, 383, 112],
            [22, 265, 132],
            [28, 367, 187],
            [34, 401, 118]
          ]);
          clasp(35, 34);
          leftRoll = 0.6 * catchIt;
          rightRoll = -0.6 * catchIt;
          tear = -21;
          fade(1 - ease(22, 36), () => {
            glow(x, y, 88, col, 0.6);
            for (let j = 0; j < 3; j++)
              at(x, y, t * 0.095 + (j * PI) / 3, () => {
                g.strokeStyle = col;
                g.lineWidth = 2;
                g.beginPath();
                g.ellipse(0, 0, 79 - 43 * catchIt, 29, 0, 0, 2 * PI);
                g.stroke();
              });
          });
          front = () => {
            fade(pulse(20, 23, 29), () => glow(256, 130, 85, col));
          };
          debris(256, 131, 22, col, 44, 0, 0, 1.3);
          break;
        }
        case 'cat': {
          let tug = sin(clamp((t - 11) / 24) * PI * 3) * pulse(10, 13, 39),
            snap = ease(32, 42);
          actor(30 * tug + 51 * snap, -18 + 10 * abs(tug), tug * 0.16, 1 + 0.07 * abs(tug));
          left([
            [6, 149, 193],
            [10, 224, 144]
          ]);
          right([
            [6, 366, 187],
            [11, 285, 146]
          ]);
          clasp(10, 11);
          pull(12, 32, 256, 197, 0, 85);
          bag[0] += tug * 76;
          angle = 0.41 * tug - 0.34 * snap;
          bag = pt(bag, [159, 128], snap);
          bagWidth += 36 * snap;
          tear = -36;
          foodX = -80;
          if (t < 36)
            for (let s of [-1, 1]) {
              line(x + s * 56, y - 8, bag[0] + s * 17, bag[1] + 4, 8, ink);
              line(x + s * 56, y - 8, bag[0] + s * 17, bag[1] + 4, 4, '#c58b53');
            }
          debris(256, 164, 33, '#eece7b', 12, -125, 2);
          break;
        }
        case 'skull': {
          const dive = ease(0, 19),
            bat = ease(19, 39);
          actor(
            72 * (1 - dive) - 101 * bat,
            -95 + 93 * dive - 174 * bat,
            -0.87 * bat,
            0.63 + 0.41 * dive - 0.28 * bat,
            true
          );
          pull(19, 34, 321, 162, 0.33, 95);
          bag[1] -= 53 * pulse(18, 26, 34);
          if (!reduced) angle += 2 * PI * ease(19, 34);
          left([
            [9, 151, 298],
            [15, 182, 248],
            [20, 245, 179],
            [25, 185, 67],
            [34, 164, 197]
          ]);
          right([
            [12, 395, 232],
            [22, 362, 225],
            [29, 372, 167],
            [34, 375, 160]
          ]);
          curlLeft = t > 13;
          clasp(35, 31);
          leftRoll = 0.22;
          tear = 28;
          foodX = 104;
          if (t < 19) for (let j = -2; j <= 2; j++) line(x + j * 21, y - 101, x + j * 21 + 14, y - 153, 4, col);
          front = () => streak(202, 253, 225, 86, 17, 24, '#ffdd86');
          debris(233, 162, 20, col, 42, -35, 0, 1.36);
          break;
        }
        case 'pinky': {
          let pry = ease(12, 25),
            hit = ease(29, 43);
          actor(-73 * hit, -14 - 14 * pry, -0.22 * hit, 1 + 0.08 * pry);
          pull(29, 41, 365, 125, 0.21, 111);
          left([
            [10, 193, 169],
            [15, 214, 135],
            [25, 203, 86],
            [30, 189, 92]
          ]);
          right([
            [11, 310, 162],
            [17, 294, 186],
            [24, 264, 217],
            [29, 279, 165]
          ]);
          clasp(36, 26);
          curlLeft = t >= 13;
          curlRight = t >= 15;
          leftRoll = 0.43;
          rightRoll = -0.4;
          tear = 21;
          foodX = 123;
          cover = () => {
            if (t < 33) jaw(x, y, 0.97 + 1.15 * pry);
          };
          if (t < 34) dot(x + 61, y + 12, 5, 5, ivory);
          debris(275, 199, 26, '#dbbf8b', 6, 79, 2);
          break;
        }
        case 'baron': {
          const kicks = [10, 16, 21, 26],
            q = kicks.reduce((z, k, i) => z + (i % 2 ? 1 : -1) * pulse(k - 3, k, k + 3), 0);
          actor(12 * q + 30 * ease(32, 41), 10 * abs(q), 0.14 * q, 1 - 0.13 * ease(31, 42));
          left([
            [5, 166, 211],
            [10, 234, 132],
            [15, 159, 207],
            [21, 239, 157],
            [25, 184, 207],
            [30, 223, 164]
          ]);
          right([
            [8, 382, 174],
            [12, 362, 219],
            [16, 283, 128],
            [21, 361, 201],
            [26, 277, 162],
            [30, 293, 168]
          ]);
          curlLeft = curlRight = true;
          clasp(28);
          pull(32, 43, 221, 194, -0.15, 128);
          tear = 0;
          for (let j = 0; j < 4; j++) {
            let n = kicks[j],
              u = j % 2 ? 293 : 218,
              v = j < 2 ? 142 : 169;
            fade(pulse(n - 1, n + 1, n + 7), () => glow(u, v, 58, col, 0.9));
            debris(u, v, n, col, 10, 0, 0, 0.6);
          }
          break;
        }
      }
      // Pull the grip points apart with the two halves of the pouch. Each
      // kick is [horizontal offset, vertical offset, rotation] for one side.
      const finish = ease(42, 57);
      if (t >= 42) angle = atan2(sin(angle), cos(angle));
      bag[0] = mix(bag[0], 256 + foodX * 0.23, finish);
      bag[1] = mix(bag[1], endY, finish) + (285 + extra) * recover;
      bagWidth = mix(bagWidth, 128, finish);
      angle = mix(angle, 0, finish);
      const [bx, by] = bag;
      const separation = split * (1 - 0.2 * ease(60, 70));
      const pop = pulse(44, 54, 69),
        flick = pulse(53, 62, 73);
      function kick(s) {
        const m = s * pop,
          q = s * flick;
        switch (type) {
          case 'martin':
            return s > 0 ? [49 * pop, 5 * flick, 0.08 * pop] : [23 * pop, 17 * flick, 0.1 * flick];
          case 'diana':
            return [14 * m, -26 * m + 18 * q, -0.16 * m];
          case 'lara':
            return [-18 * pop, -(s < 0 ? 48 : 4) * pop, 0.17 * m];
          case 'caco':
            return [-24 * flick, 43 * pop - 49 * flick, 0.15 * m];
          case 'zombie':
            return [-26 * pop, 17 * m + 11 * flick, 0.24 * pop];
          case 'gunner':
            return [-47 * pop + 25 * flick, 12 * pop - 0.5 * q, -0.22 * pop];
          case 'gatling':
            return [18 * pop * sin(t * 0.73), 24 * m * cos(t * 0.73), 0.24 * m];
          case 'shadow':
            return [-46 * pop + 63 * flick, 12 * m, -0.2 * flick];
          case 'mother':
            return [47 * m, 21 * pop, -0.16 * m];
          case 'knight':
            return [-15 * pop, -54 * pop + 38 * flick, 0.18 * pop];
          case 'skeleton':
            return [19 * q, 21 * m * sin(t * 0.65), 0.05 * pop];
          case 'spider':
            return [54 * m - 34 * q, 27 * pop, -0.2 * q];
          case 'reviver':
            return [29 * pop * cos(t * 0.24), 42 * m * sin(t * 0.24), 0.29 * pop];
          case 'general':
            return s < 0 ? [-4 * pop, 20 * pop, -0.18 * pop] : [12 * pop, -60 * flick, -0.33 * flick];
          case 'worker':
            return [35 * pop, 4 * pop, -0.17 * m];
          case 'vacuum':
            return [45 * m - 33 * q, -18 * pop + 53 * flick, 0.18 * pop];
          case 'soul':
            return [50 * m, -45 * pop, 0.09 * m];
          case 'cat':
            return [32 * sin(t * 0.63) * pop, 17 * pop, 0.2 * sin(t * 0.63) * pop];
          case 'skull':
            return [7 * pop, -37 * pop + 43 * flick, 0.14 * m];
          case 'pinky':
            return [12 * m, 43 * m, -0.14 * pop];
          default:
            return [13 * pop, 27 * m * cos(t * 0.69), 0.09 * pop];
        }
      }
      const holdPoint = (s) => {
        const [dx, dy, turn] = kick(s),
          theta = angle + s * separation * 0.39 + turn;
        return [
          bx + dx + s * (bagWidth * 0.466 * cos(theta) + separation * 62),
          by + dy + s * (bagWidth * 0.466 * sin(theta) + separation * tear) + 6
        ];
      };
      const leftGrip = ease(grabLeft, grabLeft + closeLeft),
        rightGrip = ease(grabRight, grabRight + closeRight);
      leftPos = pt(leftPos, holdPoint(-1), leftGrip);
      rightPos = pt(rightPos, holdPoint(1), rightGrip);
      if (t >= 44) {
        fade(1 - ease(49, 63), () => glow(bx, by, 152, col, 0.43));
        debris(256 + dir * 45, 141, 44, col, 25, dir * 68, 3);
        debris(256, 156, 44, col, 26, dir * 115, 0);
        if (['martin', 'lara', 'gunner', 'gatling', 'knight', 'spider', 'general', 'vacuum'].includes(type))
          debris(265, 151, 44, '#807377', 11, dir * 79, 2);
        if (!reduced)
          for (let j = 0; j < 20; j++) {
            let z = ease(44, 58),
              u = 256 + (j % 2 ? 1 : -1) * z * (210 + 37 * sin(84 * j)),
              v = 138 + (((j * 73) % 235) - 102) * z + ease(54, 86) * 22;
            fade(1 - ease(61, 83), () => {
              fill(u, v, 4 + (j % 6), 4 + (j % 8) + z * 4, '#760812be');
              fill(u - 3, v + 3, 6, 4, '#af2516ad');
            });
          }
      }
      const depth = 0.86 + 0.2 * clamp((bagWidth - 51) / 77);
      const leftArm = limb(
        -1,
        leftPos,
        mix(leftRoll, angle * 0.75 + separation * 0.13 + kick(-1)[2], leftGrip),
        leftGrip,
        curlLeft ? 1 : leftGrip,
        mix(0.94, depth, leftGrip)
      );
      const rightArm = limb(
        1,
        rightPos,
        mix(rightRoll, angle * 0.75 - separation * 0.13 + kick(1)[2], rightGrip),
        rightGrip,
        curlRight ? 1 : rightGrip,
        mix(0.94, depth, rightGrip)
      );
      const order = onTop === 1 ? [leftArm, rightArm] : [rightArm, leftArm];
      for (const paint of order) paint(false);
      pouch(bag, bagWidth, angle, separation, tear, kick);
      cover();
      for (const paint of order) paint(true);
      front();
      if (t > 46) spray(46, foodX);
    }
    // SEARCH ANCHOR: TEDOOM_THREE_BOSS_FINALS
    // Use only the equipment from column one. The old arms in the atlas are
    // outside the masks. Both halves start at the same socket on the torso.
    function boss(target, core) {
      const {color, anchor, cy, dir, mask} = core;
      const cannon = core === cores.cannon,
        heart = core === cores.heart;
      const reach = ease(10, 40),
        grip = ease(35, 46),
        pull = ease(46, 92),
        yank = ease(88, 111);
      const fall = ease(121, 184),
        release = ease(176, 202),
        burst = ease(118, 144);
      const beat = heart ? pulse(18, 25, 36) - pulse(27, 34, 43) : 0;
      const tremor = reduced ? 0 : pulse(86, 114, 123) * sin(t * 0.73);
      const scale = 1.48 + 0.67 * ease(0, 35) - 0.38 * pull;
      const sx = 256 + dir * (56 * pull + 86 * fall),
        sy = 161 - 19 * pull + (310 + extra) * fall;
      const a = dir * (0.075 * pull + 0.49 * fall);
      const sprite = r.enemySprite(target, 0, true);
      at(sx, sy, a, () => drawTarget(sprite, anchor), scale);
      const radius = scale * 18;
      dot(sx, sy, radius + 6, radius + 7, '#35161a');
      dot(sx, sy, radius + 3, radius + 4, '#916c5c');
      dot(sx, sy, radius, radius + 1, ink);
      for (let i = 0; i < 10; i++) {
        const u = (i * PI) / 5;
        fill(sx + sin(u) * radius - 2, sy + cos(u) * radius - 2, 4, 4, i % 2 ? color : '#65332c');
      }
      const cx = mix(sx, 256 - dir * 52, pull) + dir * 52 * yank + 3 * tremor;
      const y = mix(sy, 190, pull) - 25 * yank + (300 + extra) * release;
      const angle = (cannon ? -0.35 : heart ? 0.09 : 0.24) * pulse(47, 91, 118);
      const width = mix(radius * 1.97, 133, pull) + yank * 6;
      // The cords stretch with the extracted core, then snap one by one.
      if (pull > 0 && t < 117)
        for (let i = -1; i <= 1; i++) {
          const snap = ease(91 + i * 6, 102 + i * 6),
            x = sx + i * 10;
          wire(
            x,
            sy,
            mix(cx + i * 25, x, snap),
            mix(y, sy, snap),
            (i === 0 ? 85 : -49) * (1 - snap),
            i === 0 ? color : '#9a2722',
            5
          );
          debris(x, sy, 91 + i * 6, color, 7, dir * 35, 0, 0.5);
        }
      // Martin's power cell breaks away from his pouch. Ted holds it continuously.
      const split = cannon ? ease(158, 176) : burst;
      const tear = heart ? -38 : cannon ? 19 : 35;
      const rest = width * 0.45;
      const hands = [-1, 1].map((side) => {
        const lift = side * beat * 20;
        const x = cx + side * (rest * cos(angle) + 62 * split + 123 * (1 - reach) + 20 * (1 - grip));
        const v = y + side * (rest * sin(angle) + tear * split) + (200 + extra) * (1 - reach) + lift;
        return limb(side, [x, v], angle - side * split * 0.35, grip, grip, 0.93 + 0.16 * pull);
      });
      for (const paint of hands) paint(false);
      if (cannon && t >= 118) pouch([cx, y], width, 0, split, tear, () => [0, 0, 0]);
      const separation = cannon ? burst * 174 : split * 62;
      fade(cannon ? 1 - burst : 1 - release, () => {
        for (const side of [-1, 1]) {
          const spin = angle + side * burst * (cannon ? 1.3 : 0.37);
          at(
            cx + side * separation,
            y + side * burst * tear + (cannon ? burst * 73 : 0),
            spin,
            () => {
              g.beginPath();
              g.rect(side < 0 ? -155 : 0, -160, 155, 320);
              g.clip();
              g.translate(-181, -cy);
              g.clip(mask);
              g.drawImage(atlas, 0, 0);
            },
            width / 144
          );
        }
      });
      if (core === cores.reactor && t < 118) {
        const x = cx + (reduced ? 0 : sin(t * 0.15) * 50 * (1 - grip));
        glow(x, y, 18, '#ff200c', 0.85);
        dot(x, y, 5, 5, '#ed170a');
        dot(x, y, 2, 2, ivory);
      }
      for (const paint of hands) paint(true);
      if (t >= 118) {
        fade(1 - ease(118, 141), () => glow(256, 165, 133, color, reduced ? 0.16 : 0.73));
        debris(256, 165, 118, color, 52, 0, 0, 1.2);
        debris(256, 165, 118, heart ? '#b21c23' : '#816451', 21, 0, 2, 1.1);
        debris(256, 144, 118, ruby, 28, dir * 44, 3);
        if (cannon) debris(256, 164, 158, ivory, 14, 0, 0, 0.68);
        spray(cannon ? 160 : 120, 0);
      }
    }
    function spray(start, foodX) {
      for (let j = 0; j < 36; j += reduced ? 4 : 1) {
        const f = (t - start - (j % 7) * 0.85) / 22;
        if (f < 0 || f > 1.7) continue;
        const u = 256 + foodX * 0.35 + (foodX * 0.41 + sin(j * 81) * 91) * f,
          v = 164 + f * f * 199 - f * (55 + ((j * 29) % 125)),
          h = 7 + (j % 8) + f * 10;
        at(u, v, j + f * 8, () => g.drawImage(crumb, -h / 2, -h / 2, h, h * 0.94));
      }
    }
    function draw(state, options) {
      const f = state.finisher,
        move = spec(f),
        e = state.enemies.find((q) => q.id === f.enemyId);
      const target = {
        ...e,
        id: f.enemyId,
        type: f.boss ? 'boss' : normalType(f),
        hp: 1,
        state: 'idle',
        hit: 0,
        anim: 0,
        attackProgress: 0,
        staggerTime: 0,
        deadTime: 0,
        timer: 0,
        finisherReady: false
      };
      if (f.boss) target.bossForm = bossForm(f);
      const elapsed = f.elapsed,
        impact = f.impactDone,
        age = elapsed - f.impactTime;
      // Keyframes are in hundredths. The model's impact flag is authoritative
      // even when a slow frame skips the exact key or a save is restored.
      const hit = f.boss ? 118 : 44,
        end = f.boss ? 220 : 86;
      t = impact
        ? hit + (end - hit) * clamp(age / (f.duration - f.impactTime))
        : hit * min(0.999999, clamp(elapsed / f.impactTime));
      reduced = !!options.reducedMotion;
      const w = r.width,
        h = r.height,
        scale = min(h / 269, w / 428),
        top = (h - 269 * scale) * 0.45;
      extra = max(0, (h - top) / scale - 269);
      g.save();
      g.imageSmoothingEnabled = false;
      fill(0, 0, w, h, f.boss ? '#17070852' : '#1709093d');
      g.save();
      g.translate(w / 2, top);
      g.scale(scale, scale);
      g.translate(-256, 0);
      if (f.boss) boss(target, move);
      else regular(target, move);
      g.restore();
      if (impact && !reduced && t < hit + 4) fade(1 - ease(hit, hit + 4), () => fill(0, 0, w, h, '#ff672c38'));
      // Lower and raise the actual selected weapon. Let drawWeapon own recoil,
      // switching and the scale of the muzzle, also for non-shotgun slots.
      const drop = f.boss ? ease(0, 13) - ease(201, 220) : ease(0, 5.6) - ease(75, 86);
      if (drop < 1) {
        g.translate(0, h * drop);
        r.drawWeapon(state, options);
        r.lastWeaponPose = null;
      }
      g.restore();
      const frame = t < (f.boss ? 40 : 18) ? 0 : !impact ? 1 : t < (f.boss ? 166 : 64) ? 2 : 3;
      let caption = '';
      if (impact && age > 0.2) caption = f.boss ? (e?.crowned ? 'KRONE GEBROCHEN!' : move.caption) : 'VERBANNT!';
      return {
        enemyId: f.enemyId,
        type: target.type,
        boss: f.boss,
        variant: f.variant,
        move: move.name,
        face: faceRect.face,
        frame,
        elapsed,
        progress: elapsed / f.duration,
        impact,
        faceRect,
        caption
      };
    }
    return {draw};
  }
  return {create, nameOf};
})();
