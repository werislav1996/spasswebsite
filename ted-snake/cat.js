(function () {
  'use strict';
  const { clamp, measure, sample, contour, smooth, runs } = Fur;
  const { head, face } = TedPortrait;
  const { ease, pulse, walk, foot, menuPose, follow, tailAngles } = TedMotion;
  const { sin, cos, PI } = Math;
  const food = new Image();
  food.src = 'food.webp';
  function oval(c, x, y, w, h, color, r = 0) {
    c.beginPath();
    c.ellipse(x, y, w, h, r, 0, 2 * PI);
    c.fillStyle = color;
    c.fill();
  }
  function star(c, x, y, r, color) {
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4,
        l = i % 2 ? r * 0.3 : r;
      c.lineTo(x + l * cos(a), y + l * sin(a));
    }
    c.fillStyle = color;
    c.fill();
  }
  function snack(c, x, y, w, kind, t) {
    if (!food.naturalWidth) return;
    c.save();
    c.translate(x, y + sin(t * 3 + kind) * 0.045 * w);
    c.rotate(sin(t * 2 + kind) * 0.09);
    const glow = c.createRadialGradient(0, 0, 0, 0, 0, w * 0.78);
    glow.addColorStop(0, '#ffcc56ac');
    glow.addColorStop(1, '#ffae2300');
    oval(c, 0, 0, w * 0.78, w * 0.78, glow);
    c.drawImage(food, (kind % 3) * 300, Math.floor(kind / 3) * 300, 300, 300, -w / 2, -w / 2, w, w);
    star(c, 0.36 * w, -0.35 * w, w * (0.095 + 0.055 * sin(t * 4)), '#fff9ca');
    if (w > 48) star(c, -0.48 * w, 0.21 * w, w * (0.062 + 0.04 * cos(t * 5)), '#fff9ca');
    c.restore();
  }
  function paw(c, x, y, a, w, ginger, rear, raised = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(w, w);
    const g = c.createRadialGradient(-0.094, 0.23, 0.03, 0, 0.2, 0.36);
    g.addColorStop(0, ginger ? '#ffd089' : '#c0b7b0');
    g.addColorStop(0.55, ginger ? '#dc975a' : '#91888a');
    g.addColorStop(1, ginger ? '#85482a' : raised ? '#786e74' : '#534854');
    oval(c, 0, 0.28, 0.256, 0.234, '#1a0d2360');
    oval(c, 0, 0.04 + 0.07 * raised, 0.212, 0.395 - 0.135 * raised, g);
    oval(c, 0, 0.235, 0.242, 0.216, g);
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.132,
        y = 0.338 - 0.034 * Math.abs(j);
      const toe = c.createRadialGradient(x - 0.029, y, 0.01, x, y, 0.147);
      toe.addColorStop(0, ginger ? '#ffd08a' : '#c9bdb2');
      toe.addColorStop(0.65, ginger ? '#db995d' : '#a39a96');
      toe.addColorStop(1, ginger ? '#814528' : '#5c5359');
      oval(c, x, y, 0.109, 0.145, toe, -j * 0.26);
    }
    if (w > 42) {
      c.lineWidth = 0.007;
      for (let i = 0; i < 390; i++) {
        const x = 0.209 * sin(741 * i),
          y = (0.3 - 0.08 * raised) * cos(i * 212.7) + 0.07 + 0.09 * raised;
        c.strokeStyle = i % 3 ? '#ffeadb2b' : '#291a2d26';
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 0.011 * sin(i), y + 0.04);
        c.stroke();
      }
    }
    if (rear) {
      oval(c, 0, 0.18, 0.12, 0.082, '#a87978');
      for (const j of [-1, 0, 1]) oval(c, j * 0.114, 0.32 - Math.abs(j) * 0.028, 0.043, 0.05, '#ce9893');
    }
    c.restore();
  }
  // Solve the two leg segments around a planted toe. Elbows bend towards the
  // rump, hocks towards the chest. Keep each joint on its own side of a seam.
  function paws(c, paths, len, u, w, ginger) {
    for (const rear of [true, false]) {
      const anchor = rear ? len - 0.24 : Math.min(0.9, len * 0.41);
      const root = sample(paths, anchor);
      const axis = Math.atan2(root.ty, root.tx);
      for (const side of [-1, 1]) {
        const step = foot(w, rear, side);
        const offset = (rear ? 0.12 : -0.14) + step.d;
        const spread = side * ((rear ? 0.505 : 0.492) + step.flex * 0.085);
        const outside = (d, lateral) => [
          (root.x + root.tx * d - root.ty * lateral) * u,
          (root.y + root.ty * d + root.tx * lateral) * u,
        ];
        const [ax, ay] = outside(0, side * 0.225);
        const [px, py] = outside(offset, spread);
        const y = py - step.height * u * 0.6;
        const sign = rear ? -1 : 1;
        const len2 = Math.hypot(px - ax, y - ay);
        const bend = Math.sqrt(Math.max(0, (0.335 * u) ** 2 - (len2 * 0.5) ** 2));
        const elbowX = (ax + px) / 2 + (side * sign * (y - ay) * bend) / len2;
        const elbowY = (ay + y) / 2 - (side * sign * (px - ax) * bend) / len2;
        const angle = axis + PI / 2 - side * (0.38 + 0.76 * step.flex - 0.37 * step.d);
        const size = u * (0.72 + step.height * 0.58);
        oval(
          c,
          px,
          py + u * 0.095,
          u * (0.195 - 0.039 * step.flex),
          u * 0.119,
          step.planted ? '#17220f66' : '#17220f32',
          axis
        );
        c.save();
        c.lineCap = c.lineJoin = 'round';
        const shade = c.createLinearGradient(ax, ay, px, y);
        shade.addColorStop(0, ginger ? '#834a28' : '#524b55');
        shade.addColorStop(1, ginger ? '#e99c5f' : '#a19897');
        c.strokeStyle = shade;
        c.lineWidth = u * (rear ? 0.32 : 0.285);
        c.beginPath();
        c.moveTo(ax, ay);
        c.lineTo(elbowX, elbowY);
        c.lineTo(px, y);
        c.stroke();
        c.restore();
        paw(
          c,
          px + sin(angle) * size * 0.245,
          y - cos(angle) * size * 0.245,
          angle,
          size,
          ginger,
          rear && step.flex > 0.63
        );
      }
    }
  }
  function tail(p, t, root, step, flick, v, reduced) {
    const path = [];
    const angles = tailAngles(v, t, Math.atan2(root.ty, root.tx));
    // Direction changes still propagate through the joints with idle motion disabled.
    if (reduced) t = 0;
    let x = p.x,
      y = p.y;
    for (let i = 0; i <= 32; i++) {
      const f = i / 32;
      const n = Math.min(7, Math.floor(f * 8));
      const diff = angles[n + 1] - angles[n];
      const angle = angles[n] + (f * 8 - n) * Math.atan2(sin(diff), cos(diff));
      const wave = sin(t * 3.35 - f * 3.1) * 0.86 + sin(step - f * 3) * 0.21;
      const bend =
        angle +
        f * wave +
        f * f * (1.47 + 0.49 * sin(t * 1.7) + flick * 1.14) +
        0.16 * f ** 3 * sin(t * 6.9 - f * 2.4);
      const tx = cos(bend),
        ty = sin(bend);
      path.push({ x, y, tx, ty, d: f * 1.73, r: (0.215 - 0.062 * f) * Math.sqrt(clamp((1 - f) * 9)) });
      x += tx * 0.054;
      y += ty * 0.054;
    }
    return path;
  }
  function shadow(c, path, u, r) {
    c.save();
    c.lineJoin = c.lineCap = 'round';
    c.beginPath();
    for (const p of path) c.lineTo(p.x * u, (p.y + 0.092) * u);
    for (const [width, alpha] of [
      [1.14, 0.078],
      [1.045, 0.14],
      [0.97, 0.22],
    ]) {
      c.lineWidth = 2 * u * r * width;
      c.strokeStyle = 'rgba(18,32,18,' + alpha + ')';
      c.stroke();
    }
    c.restore();
  }
  function gameCat(bottom, top, fur, state, cat, alpha, u, t, v, i, reduced = false) {
    const paths = runs(state, cat, alpha).map(smooth);
    const len = measure(paths),
      h = paths[0][0],
      last = paths.at(-1).at(-1);
    const { dir, dead } = cat;
    const w = walk(v, alpha, state, cat);
    const stride = w.cycle;
    const age = t - v.bite;
    const biteAt = v.meal ? v.meal.at - v.bite : 0.1;
    const chewTime = t - (v.meal?.at ?? -20);
    const joy = pulse(chewTime, 0, 0.16, 0.63);
    const pounce = dead || reduced ? 0 : pulse(age, 0, biteAt, 0.18 + biteAt);
    const gold = pulse(chewTime, -0.06, 0.1, 1.05) * (v.meal?.bonus === 2 ? 1 : 0);
    const cold = cat.slow > state.ms ? (reduced ? 0.7 : 0.5 + 0.5 * sin(t * 6.8)) : 0;
    const shiver = reduced || dead ? 0 : cold;
    const proud = pulse(t - (v.record ?? -10), 0.24, 0.55, 1.17);
    const jump = reduced ? 0 : pulse(t - (v.start ?? -10), 0, 0.095, 0.32);
    // Fatal moves have no path through the blocked cell. Compress on the last safe tile.
    const after = t - v.death;
    const impact = dead ? pulse(after, -v.approach, 0, 0.23) : 0;
    const recoil = dead ? pulse(after, 0.08, 0.24, 0.51) - 0.42 * pulse(after, 0.3, 0.44, 0.64) : 0;
    const legs = sample(paths, Math.max(0, len - 0.38));
    const ginger = i === 1;
    v.arrived ??= new Set();
    const moments = [];
    for (const b of v.swallows) {
      if (v.arrived.has(b)) continue;
      const d = (t - b) * 5.3 + 0.36;
      if (d >= len) {
        v.arrived.add(b);
        v.flick = t;
      } else if (d > 0) moments.push(d);
    }
    const tailAge = t - (v.flick ?? -10);
    const flick = pulse(tailAge, 0, 0.12, 0.46) - 0.65 * pulse(tailAge, 0.18, 0.36, 0.62);
    const wag = flick + gold * 0.54 * sin(21 * t) + 0.25 * joy + 0.67 * recoil;
    const trail = tail(last, t, legs, w.back, reduced ? 0 : wag, v, reduced);
    const width = cat.fat > state.ms ? 0.496 : 0.413;
    const strip = contour(paths, len, width, moments);
    const breathe = sin(t * 3.55 + i);
    for (const section of strip)
      for (let j = 0; j < section.length; j++) {
        const p = section[j],
          prev = section[j - 1] || p,
          next = section[j + 1] || p;
        p.curve = clamp((prev.tx * next.ty - prev.ty * next.tx) * 0.27, -0.105, 0.105);
        const shoulders = Math.exp(-((p.d - 0.85) ** 2) * 3);
        const hips = Math.exp(-((p.d - len + 0.29) ** 2) * 3.7);
        const chest = Math.exp(-((p.d - 1.21) ** 2) * 1.6);
        const sway =
          0.068 * shoulders * w.shoulder +
          0.081 * hips * w.hip +
          0.016 * sin(p.d * 1.29 - t * 4.4) +
          shiver * 0.028 * sin(t * 61 - p.d * 1.4);
        const brake = dead ? shoulders * pulse(after, 0, 0.09, 0.31) : 0;
        p.x -= p.ty * sway + p.tx * brake * 0.12;
        p.y += p.tx * sway - w.spring * shoulders - p.ty * brake * 0.12;
        p.r *=
          1 +
          chest * (0.031 * breathe + 0.07 * joy) +
          shoulders * (0.069 * cos(2 * stride) + 0.12 * jump) +
          hips * 0.071 * sin(w.back * 2 - 0.8) +
          0.23 * brake +
          0.022 * sin(p.d * 2.3 - t * 4.6);
      }
    shadow(bottom, trail, u, 0.16);
    for (const path of paths) shadow(bottom, path, u, width);
    paws(bottom, paths, len, u, w, ginger);
    fur.draw([trail, ...strip], u, ginger);
    const [dx, dy] = Snake.directions[dir];
    let target = 5,
      gazeX = dx * 0.6,
      gazeY = dy * 0.6;
    for (const id of state.food.keys()) {
      const [gx, gy] = Snake.xy(state, id);
      let xx = gx + 0.5 - h.x,
        yy = gy + 0.5 - h.y;
      if (state.wrap) {
        xx -= state.n * Math.round(xx / state.n);
        yy -= state.n * Math.round(yy / state.n);
      }
      const d = Math.hypot(xx, yy) || 0.001;
      if (d < target) {
        target = d;
        gazeX = xx / d;
        gazeY = yy / d;
      }
    }
    const glance =
      cat.body.length >= 40 && target > 3 && !dead ? pulse((t - (v.start ?? 0)) % 8.6, 4.6, 5.1, 5.88) : 0;
    const focus = dead ? 0 : Math.max(ease((4.1 - target) / 3), pounce, jump);
    const [lookX, lookY] = follow(
      v,
      t,
      dead ? 0 : gazeX * (1 - glance) + glance * (dx ? -dx : -0.93),
      dead ? 0 : gazeY * (1 - glance) + glance * (dy ? -dy : 0.46)
    );
    const alarm = clamp((cat.body.length / (state.n ** 2 - state.walls.size) - 0.67) * 3.6);
    // Close exactly as the food disappears, even with the next snack in reach.
    const chew = pulse(age, -biteAt * 0.58, biteAt * 0.58, biteAt);
    const open = dead === 'self' ? clamp(1 - after * 1.95)
      : chewTime < 0.045 ? chew
      : Math.max(joy * (0.46 + 0.42 * sin(chewTime * 35)), clamp(1.5 - target), jump * 0.5);
    // A shoulder tangent still points along the previous leg as the head turns.
    const shoulders = sample(paths, Math.min(0.97, len * 0.5));
    const bank = shoulders.ty * dx - shoulders.tx * dy;
    const [nx, ny] = Snake.directions[cat.turns[0] ?? dir];
    const lead = (dx * ny - dy * nx) * ease((alpha - 0.48) * 2);
    const turn = ease(alpha * 1.6);
    const weight = 0.16 * (dx * turn - shoulders.tx * (1 - turn));
    const tilt = dead
      ? 0
      : weight +
        bank * (0.14 + 0.23 * sin(alpha * PI)) +
        lead * 0.14 +
        sin(t * 20) * alarm * 0.055 +
        sin(stride) * 0.043;
    // Two cats heading for one cell can lean in. On a swap their noses already meet.
    let lean = 0.12;
    if (dead === 'head') {
      const other = state.cats[1 - i];
      const swap = Snake.nextCell(state, cat.body[0], dir) === other.body[0];
      lean = swap ? 0 : dir % 2 === other.dir % 2 ? 0.46 : 0.18;
    }
    const reach = pounce * 0.163 + impact * lean;
    const bob = dead
      ? 0
      : 0.018 * sin(stride * 2 - 0.4) + joy * 0.052 + w.spring * 0.5 + proud * 0.095 + jump * 0.17;
    const sway = dead || reduced ? 0 : 0.027 * w.shoulder;
    const x = (h.x + reach * dx - dy * sway + shiver * 0.044 * sin(t * 66)) * u;
    const y = (h.y + reach * dy + dx * sway - bob + shiver * 0.029 * cos(t * 63)) * u;
    if (v.meal && chewTime < 0 && !dead) {
      const f = ease(age / biteAt);
      const [gx, gy] = Snake.xy(state, v.meal.cell);
      // Keep the last fraction of a bite on the food side of a wrapped edge.
      const edge = state.n * u;
      const mouthX = state.wrap ? x + edge * Math.round(((gx + 0.5) * u - x) / edge) : x;
      const mouthY = state.wrap ? y + edge * Math.round(((gy + 0.5) * u - y) / edge) : y;
      snack(
        top,
        (gx + 0.5) * u * (1 - f) + (mouthX + 0.17 * dx * u) * f,
        (gy + 0.5) * u * (1 - f) + (mouthY + 0.39 * u) * f,
        u * (1 - f) * 0.95,
        v.meal.kind,
        t
      );
    }
    if (cat.shield > state.ms) {
      top.beginPath();
      top.arc(x, y, u * 0.82, 0, 2 * PI);
      top.fillStyle = '#64edff30';
      top.fill();
      top.strokeStyle = '#91feff';
      top.lineWidth = 2;
      top.stroke();
    }
    const soundAge = t - (v.heard ?? -20);
    const ear = joy * 0.4 + clamp(1 - soundAge * 2.7) * sin(soundAge * 19);
    const forwardX = dx * turn - shoulders.tx * (1 - turn);
    const forwardY = dy * turn - shoulders.ty * (1 - turn);
    const ahead = ease((alpha - 0.54) / 0.46);
    const yaw = dead
      ? dead === 'self'
        ? dx * 0.32
        : 0
      : (0.32 * forwardX + 0.09 * (nx - dx) * ahead) * (1 - glance) + 0.13 * lookX + glance * lookX * 0.32;
    const pitch = dead ? 0 : 0.16 * forwardY + 0.07 * lookY + glance * 0.13 - proud * 0.22;
    const opt = {
      t,
      lookX,
      lookY,
      joy,
      open,
      ginger,
      dead,
      alarm,
      ear: ear + 0.45 * focus - 0.47 * jump,
      tilt: tilt * 0.81 + glance * 0.21 + shiver * sin(t * 71) * 0.044,
      impact,
      reduced,
      after,
      yaw,
      pitch,
      focus,
      gold,
      horizontal: dx !== 0,
      fold: dead ? 0.38 : w.index === 4 ? 0.84 : w.index === 3 ? 0.32 : 0,
      sniff: focus,
      puff: joy * (0.82 + 0.18 * sin(chewTime * 35)),
      lick: pulse(chewTime, 0.52, 0.68, 0.84),
      shut: proud * 0.59,
    };
    const draw = (x, y) => head(top, x, y, u * (1.53 + 0.12 * pounce + 0.04 * joy + 0.07 * jump), opt);
    draw(x, y);
    if (!reduced && (gold > 0 || proud > 0)) {
      const twinkle = Math.max(proud, gold);
      for (const side of [-1, 1])
        star(
          top,
          x + side * 0.58 * u,
          y - u * (0.57 + 0.11 * sin(t * 9 + side)),
          u * 0.14 * twinkle,
          '#ffb51b'
        );
    }
    if (cold > 0.1) {
      for (const side of [-1, 1]) {
        top.beginPath();
        top.strokeStyle = '#65b4d9';
        top.lineWidth = 0.054 * u;
        top.moveTo(x + side * 0.74 * u, y - 0.31 * u);
        top.lineTo(x + side * 0.86 * u, y - 0.19 * u);
        top.lineTo(x + side * 0.75 * u, y - 0.06 * u);
        top.lineTo(x + side * 0.84 * u, y + 0.07 * u);
        top.stroke();
      }
    }
    if (state.wrap) {
      const edge = state.n * u;
      if (x < u * 0.75 || x > edge - u * 0.75) draw(x + (x < edge / 2 ? edge : -edge), y);
      if (y < u * 0.75 || y > edge - u * 0.75) draw(x, y + (y < edge / 2 ? edge : -edge));
    }
    for (const d of moments) {
      const p = sample(paths, d);
      star(top, (p.x - 0.21 * p.ty) * u, (p.y + 0.21 * p.tx) * u, 0.095 * u, '#fff2a6');
    }
  }
  // One continuous menu path, with the shoulders following the lunge later than the nose.
  function menuCat(bottom, top, fur, w, h, t, pointer, twitch, mobile, fx = {}) {
    const u = mobile ? Math.min(w * 0.142, h * 0.076) : Math.min(h * 0.153, w * 0.091);
    const { beat, yawn, sleep, lift, wipe, lick, pet } = menuPose(t, fx.seed, fx.pet);
    const wiggle = pulse(beat, 0.85, 1.77, 2.26) * sin(beat * 23);
    const flick = pulse(beat, 6.37, 6.6, 7.14);
    const crouch = pulse(beat, 1.59, 2, 2.25);
    const strike = pulse(beat, 2.03, 2.31, 2.95);
    const gulp = pulse(beat, 2.37, 2.57, 3.45);
    const breath = sin(t * 2.45) + sleep * 0.6 * sin(t * 2.45) + 0.12 * pet * sin(t * 64);
    const curves = mobile
      ? [
          [0.33, 0.339],
          [0.5, 0.34, 0.73, 0.371, 0.805, 0.332],
          [0.938, 0.251, 0.734, 0.266, 0.45, 0.266],
          [0.16, 0.266, 0.101, 0.27, 0.101, 0.353],
          [0.101, 0.445, 0.239, 0.425, 0.446, 0.425],
          [0.59, 0.425, 0.712, 0.422, 0.814, 0.42],
        ]
      : [
          [0.253, 0.71],
          [0.336, 0.71, 0.478, 0.758, 0.478, 0.64],
          [0.478, 0.54, 0.4, 0.557, 0.243, 0.557],
          [0.125, 0.557, 0.09, 0.565, 0.09, 0.719],
          [0.09, 0.874, 0.16, 0.873, 0.344, 0.873],
          [0.522, 0.873, 0.675, 0.861, 0.801, 0.873],
          [0.924, 0.876, 0.926, 0.84, 0.926, 0.679],
          [0.926, 0.632, 0.926, 0.577, 0.926, 0.547],
        ];
    const path = [];
    let [a, b] = curves.shift();
    for (const [x1, y1, x2, y2, x3, y3] of curves) {
      for (let i = 0; i < 32; i++) {
        const r = i / 32,
          s = 1 - r;
        const cubic = (f, g, j, k) => s ** 3 * f + 3 * s * s * r * g + 3 * s * r * r * j + r ** 3 * k;
        path.push({ x: (cubic(a, x1, x2, x3) * w) / u, y: (cubic(b, y1, y2, y3) * h) / u });
      }
      a = x3;
      b = y3;
    }
    measure([path]);
    const anchorX = path[0].x,
      anchorY = path[0].y;
    for (const p of path) {
      const drive = pulse(beat - p.d * 0.088, 2.03, 2.31, 2.95);
      const follow = Math.exp(-p.d * 0.92);
      const ripple = 0.026 * sin(p.d * 1.64 - t * 2.6) + 0.039 * drive;
      const rump = Math.exp(-((path.at(-1).d - p.d) ** 2) * 1.73);
      p.x += follow * (0.13 * crouch - 0.29 * drive) - p.ty * ripple + 0.085 * wiggle * rump;
      p.y += follow * (0.055 * crouch - 0.031 * breath + 0.12 * sleep - 0.06 * yawn) + p.tx * ripple;
    }
    const len = measure([path]),
      p = path[0],
      last = path.at(-1);
    const trail = [];
    for (let i = 0; i <= 40; i++) {
      const f = i / 40;
      const curl =
        (sin(t * 2.9 - f * 3.3) + 0.45 * sin(t * 4.7 - f * 3)) * (1 - 0.82 * sleep) +
        f * f * (1.18 * flick + 0.64 * wiggle + 0.5 * pet);
      const wave = mobile ? 0.107 * curl : 0.178 * curl;
      const x = last.x + (mobile ? 0.883 * sin(f * 1.78) + wave * f : f * f * (wave - 0.086));
      const y = last.y - (mobile ? 1.14 * f * f + 0.11 * f * sin(t * 2) : f * 1.86 + 0.09 * f * cos(t * 2.9));
      trail.push({ x, y, r: (0.192 - 0.056 * f) * Math.sqrt(clamp((1 - f) * 10)) });
    }
    measure([trail]);
    // Each swallowed fish travels all the way to the rump before the next loop.
    const distance = ((beat - 2.4) / 4.14) * (len + 0.5);
    const bulges = distance > 0 && distance < len + 0.54 ? [distance] : [];
    const body = contour([path], len, 0.414 + 0.006 * breath, bulges);
    shadow(bottom, trail, u, 0.155);
    shadow(bottom, path, u, 0.417);
    const x = p.x * u,
      y = p.y * u;
    let raised;
    for (const side of [-1, 1]) {
      const bat = side === -1 ? pulse(beat, 1.91, 2.19, 2.82) : pulse(beat, 2.15, 2.41, 2.91);
      const wash = side < 0 ? lift : 0;
      const padX =
        x + (0.026 + side * 0.363 - 0.231 * bat - 0.058 * wash - 0.029 * wipe + side * sleep * 0.052) * u;
      const padY =
        y + (0.417 - 0.19 * bat + 0.044 * crouch + 0.105 * wash - 0.472 * wipe - 0.126 * sleep) * u;
      oval(bottom, padX, y + 0.626 * u, 0.21 * u, 0.103 * u, '#1e351c41');
      const pad = [
        top,
        padX,
        padY,
        0.24 + side * 0.093 + bat * 0.92 + sin(t * 2 + side) * 0.034 - wash * 2.44 - 0.73 * wipe,
        u * (0.775 + 0.075 * bat + 0.065 * wash),
        false,
        false,
        wash,
      ];
      if (wash > 0.01) raised = pad;
      else paw(...pad);
      const wag =
        0.053 * sin(t * 3 + side) * (1 - sleep) + 0.12 * gulp + side * 0.069 * wiggle + 0.104 * flick;
      paw(
        bottom,
        (last.x + side * 0.272) * u,
        (last.y - 0.311 - wag) * u,
        PI + side * (0.235 + wag),
        u * 0.68,
        false,
        true
      );
    }
    fur.draw([trail, ...body], u, false);
    const fishX = (anchorX - (mobile ? 1.045 : 1.14) + 0.058 * sin(t * 2.3)) * u;
    const fishY = (anchorY + 0.053 * sin(t * 3.45)) * u;
    const tracking = 1 - clamp(strike + crouch + gulp + lift + sleep);
    const idleX = beat < 0 ? x + u * 0.23 * sin(t * 1.25) : fishX,
      idleY = beat < 0 ? y : fishY;
    const lx = clamp((((pointer?.x ?? idleX) - x) / u) * tracking - (1 - tracking), -1, 1);
    const ly = clamp((((pointer?.y ?? idleY) - y) / u) * tracking + 0.12 * strike, -1, 1);
    const hx = x + u * (lx * 0.054 - 0.105 * strike - 0.046 * lift + 0.047 * pet * sin(t * 8.5));
    const hy =
      y +
      u *
        (-0.067 +
          0.028 * breath +
          ly * 0.032 +
          0.084 * crouch -
          0.045 * gulp -
          0.128 * yawn +
          0.139 * sleep +
          0.076 * lift -
          0.066 * pet);
    head(top, hx, hy, u * (1.575 + 0.075 * strike + 0.025 * breath), {
      t,
      lookX: lx,
      lookY: ly,
      joy: Math.max(gulp, pet * 0.83),
      yawn,
      lick,
      shut: Math.max(sleep, pet, wipe),
      focus: Math.max(crouch, strike),
      sniff: beat > 0 && beat < 1.9 ? 1 : 0,
      puff: gulp * (0.85 + 0.15 * sin(t * 32)),
      fold: sleep * 0.45,
      yaw: lx * 0.31 * (1 - sleep) + 0.1 * pet * sin(t * 8.5),
      pitch: ly * 0.145 + 0.18 * lift + 0.062 * sleep,
      ginger: false,
      alarm: 0,
      open: Math.max(
        0.064 * (1 - sleep) + 0.046 * breath,
        yawn,
        lick * 0.43,
        pulse(beat, 2.01, 2.3, 2.52),
        gulp * (0.42 + 0.4 * sin(beat * 32))
      ),
      ear: clamp(1 - (t - twitch) * 2.7) * sin((t - twitch) * 19) + 0.43 * crouch - 0.6 * strike,
      tilt:
        lx * 0.103 -
        0.055 +
        ly * 0.049 -
        0.14 * strike +
        0.054 * sin(t * 1.9) -
        sleep * 0.145 +
        0.18 * wipe +
        0.13 * pet * sin(t * 6.1),
    });
    if (raised) {
      const [, px, py, a, w] = raised;
      const wristX = px - sin(a) * w * 0.19,
        wristY = py + cos(a) * w * 0.19;
      top.save();
      const coat = top.createLinearGradient(px - 0.16 * u, py, px + 0.15 * u, py);
      coat.addColorStop(0, '#655c65');
      coat.addColorStop(0.38, '#aa9ea1');
      coat.addColorStop(1, '#675f6a');
      top.strokeStyle = coat;
      top.lineWidth = 0.294 * u;
      top.lineCap = 'round';
      top.beginPath();
      top.moveTo(x - 0.4 * u, y + 0.451 * u);
      top.quadraticCurveTo(px - 0.18 * u, py + 0.249 * u, wristX, wristY);
      top.stroke();
      top.lineWidth = 0.008 * u;
      // Fixed strand locations in arm coordinates keep the coat from sparkling as Ted washes.
      let seed = 9183;
      const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      for (let j = 0; j < 720; j++) {
        const m = random();
        const f = (1 - m) ** 2,
          g = 2 * m * (1 - m);
        const sx = f * (x - 0.4 * u) + g * (px - 0.18 * u) + m * m * wristX + 0.29 * u * (random() - 0.5);
        const sy = f * (y + 0.451 * u) + g * (py + 0.249 * u) + m * m * wristY + 0.14 * u * (random() - 0.5);
        top.strokeStyle = j % 3 ? '#ffeddd24' : '#42323931';
        top.beginPath();
        top.moveTo(sx, sy);
        top.lineTo(sx + (0.012 + 0.008 * cos(j)) * u, sy - 0.045 * u);
        top.stroke();
      }
      top.restore();
      paw(...raised);
    }
    if (pet > 0.01) {
      const age = t - fx.pet;
      top.save();
      top.translate(hx + (0.63 + 0.13 * sin(age * 5)) * u, hy - (0.47 + 0.36 * age) * u);
      top.globalAlpha = pet;
      const pixel = 0.04 * u;
      top.fillStyle = '#ad4234';
      ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'].forEach((row, j) => {
        for (let i = 0; i < row.length; i++)
          if (row[i] === '1') top.fillRect(i * pixel, j * pixel, pixel + 0.35, pixel + 0.35);
      });
      top.restore();
    }
    if (sleep > 0.1) {
      top.save();
      top.fillStyle = '#243919';
      top.textAlign = 'center';
      for (let i = 0; i < 3; i++) {
        const z = (t * 0.69 + i / 3) % 1;
        top.globalAlpha = sleep * sin(z * PI);
        top.font = Math.ceil((0.19 + 0.14 * z) * u) + 'px "Jersey 10",monospace';
        top.fillText('z', hx + (0.71 + 0.21 * z + 0.05 * sin(z * 7)) * u, hy - (0.32 + 0.56 * z) * u);
      }
      top.restore();
    }
    const catchUp = ease((beat - 2.12) / 0.3);
    const spawn = ease((beat - 3.77) / 0.42);
    if (beat >= 0 && (beat < 2.42 || beat > 3.77)) {
      const f = beat < 2.42 ? catchUp : 0;
      const size =
        beat < 2.42 ? (1 - f) * (t < 7.4 ? 1 : ease(beat / 0.36)) : spawn * (1 - ease((beat - 6.9) / 0.49));
      top.save();
      top.translate(
        fishX * (1 - f) + (hx + 0.086 * u) * f,
        fishY * (1 - f) + (hy + 0.44 * u) * f + 0.168 * u * sin(f * PI)
      );
      top.rotate(-0.13 + 0.14 * sin(4 * t) + f * 0.56);
      top.scale(-1, 1);
      snack(top, 0, 0, u * 0.594 * size, 0, t);
      top.restore();
    }
    if (beat > 2.39 && beat < 2.95) {
      const f = (beat - 2.39) / 0.56;
      for (let j = 0; j < 7; j++) {
        const a = 2 + j * 0.55;
        const r = u * (0.19 + f * 0.64);
        star(
          top,
          hx - u * 0.49 + r * cos(a),
          hy + u * 0.28 + r * sin(a),
          u * 0.07 * (1 - f),
          j % 2 ? '#ffb12c' : '#fff7b7'
        );
      }
    }
    return { x: hx, y: hy, r: 0.78 * u };
  }
  window.TedArt = { snack, star, oval, gameCat, menuCat, face, food };
})();
