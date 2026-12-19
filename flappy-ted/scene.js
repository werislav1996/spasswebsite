const Scene = (() => {
  'use strict';
  const { art, oval, shape, sprite } = Ted;
  const { PI, sin, cos, max, min } = Math;
  const { H, clamp } = Flight;
  const LAND_TIME = 0.69;
  const smooth = (p) => p * p * (3 - 2 * p);
  const canvas = document.querySelector('#scene'),
    c = canvas.getContext('2d');
  const app = document.querySelector('#app');
  let w, h, dpr, scale, width, x, offset, background;
  function resize() {
    w = innerWidth;
    h = innerHeight;
    dpr = min(devicePixelRatio, 2, Math.sqrt(3500000 / (w * h)));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    scale = min(h / H, w / 454);
    width = w / scale;
    x = min(425, max(101, width * 0.247));
    offset = (h - H * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();
  function clear(world) {
    const key = world < 0 ? 'sky' : 'world' + world;
    if (background !== key) {
      background = key;
      app.style.backgroundImage = 'url(art/' + key + '.webp)';
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    c.lineCap = 'round';
    c.lineJoin = 'round';
  }
  function line(x1, y1, x2, y2, color, size = 2) {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = color;
    c.lineWidth = size;
    c.stroke();
  }
  function box(x, y, w, h, color, r = 0, stroke = '', lw = 3) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.stroke();
    }
  }
  function feather(px, py, size, angle) {
    c.save();
    c.translate(px, py);
    c.rotate(angle);
    c.scale(size / 78, size / 78);
    shape(c, 'M-36 0Q-16 -24 37 -8Q19 -4 11 4L7 1L8 6Q-16 22 -36 0', '#fffef2', '#c7e2fa', 1.5);
    shape(c, 'M-46 5Q-12 -8 26 -6Q-16 -5 -46 7', '#d2e5fc', '#dfedff', 1);
    c.restore();
  }
  const sceneryBounds = [
    [70, 8, 249, 331],
    [422, 37, 291, 294],
    [769, 79, 375, 168],
    [1167, 74, 357, 233],
    [9, 347, 374, 311],
    [391, 394, 369, 255],
    [776, 342, 358, 326],
    [1194, 349, 301, 303],
    [10, 747, 361, 246],
    [379, 725, 391, 269],
    [776, 690, 367, 312],
    [1155, 681, 376, 333],
  ];
  function scenery(id, px, py, sw, sh) {
    const [l, t, bw, bh] = sceneryBounds[id];
    const height = sh ?? (sw * bh) / bw;
    c.drawImage(art.scenery, l, t, bw, bh, px - sw / 2, py - height / 2, sw, height);
  }
  function balloon(px, py, s) {
    scenery(0, px, py, 56 * s);
  }
  function menu(t, s) {
    clear(-1);
    const portrait = w <= h,
      u = min(w, h * 1.62);
    const top = portrait ? document.querySelector('h1').getBoundingClientRect().bottom : 0;
    const bottom = portrait ? document.querySelector('#choices').getBoundingClientRect().top : 0;
    const size = portrait ? min(w * 0.69, (bottom - top) * 0.99) : u * 0.35;
    const phase = t % 3.7;
    const drift = phase < 3 ? (phase / 3) ** 1.6 : (1 - (phase - 3) / 0.7) ** 2;
    const px = portrait ? w * 0.54 : w / 2 + u * 0.231;
    const py =
      (portrait ? (top + bottom) * 0.5 : h * 0.457) + (drift - 0.37) * size * 0.147 + sin(t * 6) * size * 0.013;
    if (!portrait) {
      balloon(w * 0.922 + sin(t * 0.24) * u * 0.016, h * 0.258 + cos(t * 0.5) * h * 0.028, u * 0.00084);
      balloon(w * 0.527 + sin(t * 0.17) * u * 0.018, h * 0.74 + sin(t * 0.42) * h * 0.017, u * 0.00045);
    }
    for (let i = 0; i < 13; i++) {
      const time = (t * 0.15 + i * 0.317) % 1;
      const side = i % 4 === 0 ? 1 : -1;
      c.globalAlpha = Math.min(1, time * 8, (1 - time) * 6);
      feather(
        px + side * size * (0.25 + 0.54 * time + 0.13 * sin(i * 25 + time * 7)),
        py + size * (-0.39 + time * 0.92 + 0.11 * sin(i * 2 + time * 11)),
        size * (0.045 + (i % 5) * 0.016),
        i + time * 5.7,
      );
    }
    c.globalAlpha = 1;
    Ted.draw(c, px, py, size, t, {
      gear: s.gear,
      beat: phase < 3 ? t % 0.47 : t % 0.26,
      angle: 0.045 * sin(t * 3.4) - 0.105 + 0.125 * drift,
      lag: cos(t * 3.4) * 0.26,
      mood: phase > 2.34 && phase < 3.1 ? 'tired' : 'menu',
    });
  }
  // Pixel bounds of each painted cap inside its cell on the 4 × 4 sheet.
  const crops = [
    [37, 16, 280, 302],
    [21, 47, 297, 288],
    [62, 14, 251, 312],
    [14, 24, 296, 303],
    [13, 33, 303, 296],
    [7, 67, 309, 256],
    [23, 23, 292, 295],
    [6, 35, 308, 295],
    [6, 17, 307, 301],
    [9, 18, 308, 291],
    [66, 14, 249, 304],
    [8, 36, 309, 262],
    [7, 37, 310, 279],
    [18, 22, 298, 292],
    [34, 16, 274, 295],
    [13, 17, 304, 299],
  ];
  function prop(id, px, py, sw, sh) {
    const [l, t, r, b] = crops[id];
    c.drawImage(
      art.objects,
      313 * (id % 4) + l - 2,
      313 * Math.floor(id / 4) + t - 2,
      r - l + 4,
      b - t + 4,
      px - sw / 2,
      py - sh / 2,
      sw,
      sh,
    );
  }
  function pole(id, px, edge, dir, t) {
    const m = Flight.stem[id],
      a = Flight.cap[id] + 6;
    const len = dir > 0 ? H - edge : edge;
    const base = edge + dir * 65;
    c.save();
    c.translate(px, base);
    c.scale(1, dir);
    const depth = max(1, len - 60);
    if (id === 11) {
      // The signs are hung from the two mounting points in the artwork.
      for (const dx of [-32, 32]) {
        line(dx, 2, dx, depth, '#172b42', 7);
        line(dx - 1, 2, dx - 1, depth, '#8298a8', 2);
      }
    } else if (m < 10) {
      line(0, -5, 0, depth, '#162644', m * 2);
      line(-2, -5, -2, depth, id === 0 ? '#ffb230' : '#91a6be', m * 0.78);
      if (id === 0) for (let i = 0; i < depth; i += 16) box(-7, i, 14, 6, '#6a371b', 2, '#f6b542', 1.6);
    } else if (id === 1) {
      for (let i = 0; i < depth; i += 81) prop(1, 0, i + 42, m * 2 + 8, 88);
    } else if (id === 3) {
      box(-m, 0, m * 2, depth, '#e34d39', 7, '#691d26');
      for (let i = 0; i < depth; i += 124) {
        box(-m + 4, i, m * 2 - 8, 118, '#f44e30', 9, '#912235');
        box(-m + 12, i + 16, 11, 44, '#e6f5ef', 5, '#713137');
        box(6, i + 15, 24, 18, '#ffe48c', 3);
      }
    } else if (id === 4 || id === 5) {
      box(-m, 0, m * 2, depth, '#373e69', 0, '#1b224a');
      for (let i = 0; i < depth; i += 48) {
        for (let j = -1; j <= 1; j++) box(j * 22 - 8, i, 16, 31, '#ffcc76', 2);
        box(-m, i, m * 2, 9 + 10 * (1 + sin(t * 2 + i)), '#647ca2', 1, '#182346');
      }
    } else if (id === 7) {
      box(-m, 0, m * 2, depth, '#8865a0', 0, '#443864');
      for (let i = 0; i < depth; i += 52) {
        shape(c, 'M-38 ' + i + 'l18 24 24 -9 12 10 22 -4v33h-76Z', '#6282a5', '#465174', 3);
      }
    } else if (id === 8 || id === 9 || id === 13 || id === 15 || id === 14) {
      for (let i = 0; i < depth; i += 57) prop(id, 0, i + 32, m * 2 + 9, 91);
    } else if (id === 10) {
      for (let i = 0; i < depth; i += 55) {
        box(-m, i, m * 2, 53, i % 2 ? '#3648a4' : '#00868a', 8, '#152642');
        for (const j of [-22, 22]) box(j - 4, i, 8, 52, '#efba6a', 2, '#352538', 1.5);
      }
    }
    c.restore();
    const height = Flight.heights[id];
    prop(id, px, edge + dir * (height / 2 - 3), a * 2, height);
  }
  function gate(f, g, t) {
    const px = x + g.x;
    if (px < -75 || px > width + f.spacing * 0.5) return;
    const [top, bottom] = Flight.limits(g);
    if (g.pickup >= 0) {
      const u = px - f.spacing * 0.42;
      oval(c, u, g.y, 30, 30, '#fffadaad', '#fffce4', 3);
      sprite(c, 6 + g.pickup, u, g.y, 51 + 5 * sin(t * 6));
    }
    if (px > width + 75) return;
    pole(g.upper, px, g.orbit?.top ?? top, -1, t);
    if (g.orbit) {
      const {width:w,bottom:edge,top:rim} = g.orbit;
      const h=top-edge, mid=(edge+top)/2;
      box(px-w/2,edge,w,h,'#33437e',5,'#15143a');
      for(let j=-3;j<=3;j++) line(px+j*11,edge+2,px+j*11,top-2,'#7595c6',2);
      box(px-11,edge,22,h,'#e3d7ae',4,'#15143a');
      oval(c,px,mid,7,7,'#e87c37','#fff3b9',2);
      if (!g.orbit.crossed) sprite(c,9,px,(edge+rim)/2,43+3*sin(t*5));
    }
    pole(g.lower, px, bottom, 1, t);
    if (g.warn) {
      oval(c, px, top + 23, 19, 19, '#ffdd42', '#9d3419', 3);
      c.font = '30px Lilita';
      c.fillStyle = '#9d3419';
      c.textAlign = 'center';
      c.fillText('!', px, top + 34);
      line(px - 39, top + 29, px + 39, top + 29, '#ffdd4ea6', 4);
    }
    if (g.strike && g.x > 45) {
      c.save();
      c.translate(px, top);
      shape(c, 'M0 -131L-32 -62H-8L-22 0L26 -78H1L30 -131Z', '#fff9bf', '#ffc400', 4);
      c.restore();
    }
  }
  function environment(f, t) {
    const world = f.world;
    const drift = (speed, shift = 0) => width + 160 - ((t * speed + shift * (width + 320)) % (width + 320));
    if (world === -1) {
      balloon(drift(14, 0.26), 154 + sin(t * 0.6) * 17, 1.3);
      balloon(drift(11, 0.58), 370 + sin(t * 0.8) * 13, 0.63);
    }
    if (world === 1) {
      c.save();
      c.translate(drift(83, 0.32), 160 + 36 * sin(t * 2.4));
      c.rotate(0.25 * sin(t * 3.2));
      scenery(7, 0, 0, 57);
      c.restore();
    }
    if (world === 2) {
      scenery(6, drift(27, 0.21), 537, 358);
    }
    if (world === 3) {
      line(0, 116, width, 210, '#36547c', 3);
      const u = drift(52, 0.6);
      prop(6, u, 149 + (94 * u) / width, 63, 64);
      for (let i = 0; i < 3; i++) scenery(1, drift(114, 0.31 * i), 90 + ((t * 125 + i * 271) % 692), 25 + i * 7);
    }
    if (world === 4) {
      c.save();
      c.globalAlpha = 0.22;
      ['#ff9d96', '#ffe494', '#84f786', '#4ae4ff', '#a2aaff'].forEach((color, i) => {
        c.beginPath();
        c.arc(width * 0.7, H + 60, 410 - i * 15, PI, 2 * PI);
        c.strokeStyle = color;
        c.lineWidth = 15;
        c.stroke();
      });
      c.restore();
    }
    if (world === 5) {
      c.save();
      c.translate(drift(104, 0.37), 217 + 52 * sin(t * 0.7));
      c.rotate(0.18);
      scenery(2, 0, 0, 225);
      c.restore();
      scenery(3, drift(90, 0.32), 628 + 2 * cos(t * 19), 121);
    }
    if (world === 6) {
      scenery(4, drift(25, 0.16), 197 + 29 * sin(t * 0.5), 161);
      prop(12, drift(39, 0.49), 121 + 27 * sin(t), 85, 63);
      prop(14, drift(58, 0.68), 482 + 23 * cos(t), 42, 49);
    }
    if (world === 7) {
      scenery(5, drift(53, 0.51), 542 + 29 * sin(t * 1.3), 159);
      sprite(c, 9, drift(72, 0.25), 153 + 36 * cos(t * 2), 67);
    }
    // A brief, decorative shower follows each change in chaos weather.
    if (f.mode === 'chaos' && f.t % 5 < 2.6 && f.weather > 0) {
      for (let j = 0; j < 7; j++) {
        const age = (f.t % 5) - j * 0.13;
        if (age < 0) continue;
        c.save();
        c.translate((width + 190) * ((j * 0.39 + 0.07) % 1) - age * 108, -66 + age * 519);
        c.rotate(t * 2 + j);
        c.globalAlpha = 0.68;
        if (f.weather % 3 === 0) scenery(7, 0, 0, 42);
        else if (f.weather % 3 === 1) prop(15, 0, 0, 41, 41);
        else prop(14, 0, 0, 40, 43);
        c.restore();
      }
    }
    const rain = world === 4;
    for (let i = 0; i < (rain ? 135 : 24); i++) {
      const px = drift(rain ? 197 : (i % 4) * 9 + 7, i * 0.618),
        py = (H * i * 0.713 + t * (rain ? 580 : 20 + (i % 12))) % H;
      if (rain) line(px, py, px - 9, py + 28, '#ccdfff69', 2);
      else if (world === 1 && i % 3 === 0) {
        c.save();
        c.translate(px, py);
        c.rotate(i + t);
        box(-3, -14, 6, 29, '#ffcb51', 2, '#cc7928', 1);
        c.restore();
      } else oval(c, px, py, world === 3 ? 5 : 2, world === 3 ? 5 : 2, '#fffde69c');
    }
    if (['wind', 'storm', 'chaos', 'dream'].includes(f.rule)) {
      for (let i = 0; i < 8; i++) {
        let px = drift(190, i * 0.313);
        if (f.velocity < f.speed) px = width - px;
        line(px, i * 84 + 61, px + 72, i * 84 + 61, '#ffffff80', 2);
      }
    }
  }
  function landing(world, px, front, drop) {
    // Split the opening around Ted, so he lands inside the prop.
    const id = [8, 9, 8, 5, 8, 10, 11, 5][world] ?? 9;
    const [w, h, split] = {
      5: [204, 106, 659],
      8: [178, 113, 650],
      9: [212, 133, 643],
      10: [184, 149, 668],
      11: [212, 187, 671],
    }[id];
    c.save();
    c.translate(0, drop);
    if (front) {
      c.beginPath();
      c.rect(px - w / 2, split, w, H - split);
      c.clip();
    }
    scenery(id, px, H - h / 2, w, h);
    c.restore();
  }
  function airStroke(g, age) {
    const at = g.closest;
    const top = at.edge === 'top';
    const rim = at.orbitRim ? g.orbit[at.edge] : Flight.limits(g)[top ? 0 : 1];
    const p = age / 0.24;
    c.save();
    c.translate(x + g.x + at.x, rim + at.offset);
    c.scale(1, top ? 1 : -1);
    c.globalAlpha = 1 - p * p;
    // The long tip stays visible as the trailing edge leaves a portrait screen.
    c.translate(17 * p, 3 + 6 * p);
    shape(c, 'M-7 1 Q8 -4 52 9 Q13 3 -7 6 Z', '#fffef3', '#258eb6', 1.4);
    line(5, 12, 25, 13, '#edffff', 2.6);
    c.restore();
  }
  function rescue(hit, age) {
    const p = age / 0.29;
    c.save();
    c.translate(x + hit.contactX, hit.contactY);
    c.globalAlpha = 1 - p * p;
    if (hit.kind === 'balloon') {
      if (p < 0.24) sprite(c, 8, 0, 0, 48 * (1 - p * 3));
      for (let i = 0; i < 7; i++) {
        c.rotate(2 * PI / 7);
        const r = 5 + (i % 2 ? 30 : 40) * p;
        line(r, 0, r + 9, 2, '#a21535', 5);
        line(r, -1, r + 8, 0, i % 2 ? '#fff6bc' : '#ff5354', 3);
      }
    } else {
      if (hit.side === 'side') c.rotate(PI / 2);
      const stretch = sin(p * PI);
      oval(c, 0, 0, 22 + 11 * stretch, 20 - 12 * stretch, '#93edff66', '#59bcde', 4);
      oval(c, -2, -2, 21 + 11 * stretch, 19 - 12 * stretch, 'transparent', '#fff', 2);
    }
    c.restore();
  }
  function game(f, t, s, fx) {
    clear(f.world);
    c.translate(0, offset);
    c.scale(scale, scale);
    c.save();
    c.beginPath();
    c.rect(0, 0, width, H);
    c.clip();
    const wash = [
      '#fff1ce48',
      '#d6fff842',
      '#efdbfe38',
      '#cbeaff35',
      '#15144838',
      '#ffefdb44',
      '#110b3f20',
      '#f6c4ed28',
    ];
    if (f.world >= 0) box(0, 0, width, H, wash[f.world]);
    c.save();
    c.globalAlpha = 0.72;
    environment(f, s.motion ? t : 0);
    c.restore();
    for (const g of f.gates) gate(f, g, t);
    if (f.mode === 'training' && s.guide && f.state === 'flying') {
      let y = f.y,
        v = f.vy;
      for (let i = 1; i < 113; i++) {
        v = min(Flight.TERMINAL, v + Flight.STEP * f.gravity);
        y += v * Flight.STEP;
        if (i % 10 === 0) oval(c, x + f.velocity * i * Flight.STEP, y, 4, 4, '#fff', '#094c99', 2);
      }
    }
    const breezeAge = fx.breeze ? t - fx.breeze.start : Infinity;
    if (breezeAge < 0.24) airStroke(fx.breeze.gate, breezeAge);
    if (fx.rescue && t - fx.rescue.start < 0.29) rescue(fx.rescue, t - fx.rescue.start);
    const crash = f.state === 'crash';
    let px = x,
      py = f.y,
      rot = f.angle,
      target = x,
      propDrop = 0,
      tuck = 0,
      lift = 0,
      land = 0;
    if (crash) {
      const hit = f.impact;
      const p = min(1, fx.dead / LAND_TIME);
      const side = hit.side === 'side';
      const speed = side ? hit.velocity / 240 : Math.abs(hit.vy) / Flight.TERMINAL;
      const recoil = (0.57 + 0.43 * min(1, speed)) * smooth(min(1, fx.dead / 0.07)) *
        (1 - smooth(clamp((fx.dead - 0.07) / 0.26, 0, 1)));
      if (hit.side === 'top') tuck = recoil;
      if (hit.side === 'bottom') lift = recoil;
      rot = hit.angle * (1 - smooth(s.motion ? p : min(1, fx.dead / 0.2)));
      if (s.motion) {
        target += min(width * 0.19, hit.velocity * LAND_TIME * (side ? 0.26 : 0.85));
        px += (target - x) * (1 - (1 - p) ** (side ? 3 : 2));
        // Follow the incoming descent, then accelerate into the prop. A low
        // contact only settles towards the opening, without an extra arc.
        const drop = 636 - hit.y;
        const slope = clamp(hit.vy * LAND_TIME, 0, max(0, drop));
        py = hit.y + (drop > 0 ? drop * p * p + slope * p * (1 - p) : drop * smooth(p));
        // Bring the rim up under a low hit instead of hiding Ted behind it.
        propDrop = max(0, hit.y - 565) * (1 - smooth(p));
        rot += 0.44 * tuck - 0.39 * lift - (side ? 0.16 * recoil : 0);
      } else {
        py = fx.landed ? 636 : hit.y;
      }
      if (fx.landed) land = 1 - smooth(clamp((fx.dead - LAND_TIME) / 0.2, 0, 1));
      if (s.motion || fx.landed) landing(f.world, target, false, propDrop);
    } else if (f.state === 'ready' && s.motion) py += 9 * sin(t * 4);
    const threat = f.gates.some((g) => g.x > 42 && g.x < 156 && Flight.clearance(f.y,{...g,x:0},f.angle) < 25);
    let mood = crash
      ? fx.landed
        ? 'offended'
        : 'panic'
      : fx.moodTime > 0
        ? fx.mood
        : threat
          ? 'startled'
          : f.vy > 365
            ? 'panic'
            : f.t > 14 && f.t % 6 < 1.9
              ? 'tired'
              : '';
    if (!crash && breezeAge < 0.55) mood = breezeAge < 0.09 ? 'startled' : 'relieved';
    if (f.safe > 0) c.globalAlpha = 0.8;
    if (f.shield) {
      line(px, py, px - 14, py - 72, '#fff');
      sprite(c, 8, px - 14, py - 80, 53);
    }
    fx.pose = Ted.draw(c, px, py, 84, t, {
      angle: rot,
      lag: fx.lag,
      beat: f.state === 'ready' ? 1 : f.t - f.lastFlap + fx.dead,
      from: fx.from,
      tuck,
      lift,
      gear: f.auto > 0 ? 2 : s.gear,
      mood,
      land,
    });
    c.globalAlpha = 1;
    if (f.bubble > 0) oval(c, px, py, 53, 53, '#37d5ff35', '#afffff', 4);
    if (crash && (s.motion || fx.landed)) landing(f.world, target, true, propDrop);
    for (const a of fx.feathers) {
      c.globalAlpha = min(1, a.life * 2);
      feather(x + a.x, a.y, a.size, a.angle);
    }
    c.globalAlpha = 1;
    c.restore();
    if (offset > 0) {
      box(0, -offset / scale, width, offset / scale, '#0e326976');
      box(0, H, width, offset / scale, '#0e326976');
    }
    for (const py of [1, H - 1]) line(0, py, width, py, '#fff9', 3);
  }
  return { menu, game, LAND_TIME };
})();
