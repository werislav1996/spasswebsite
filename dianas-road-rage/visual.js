'use strict';
const canvas = $('scene'),
  c = canvas.getContext('2d', { alpha: false }),
  ink = '#130d29';
let resized = false;
let W,
  H,
  horizon,
  laneWidth,
  clock = 0,
  elapsed = 0,
  frame = 0,
  prevTime = performance.now();
const photos = {};
for (let n of ['diana', 'handL', 'handR', ...rivals]) {
  let im = new Image();
  im.src = '../assets/cast/' + n + '.webp';
  photos[n] = im;
}
function resize() {
  resized = true;
  const scale = save.high ? Math.min(1.75, devicePixelRatio) : Math.min(1, devicePixelRatio);
  W = innerWidth;
  H = innerHeight;
  canvas.width = W * scale;
  canvas.height = H * scale;
  c.setTransform(scale, 0, 0, scale, 0, 0);
  horizon = H * (W < H ? 0.395 : 0.355);
  laneWidth = Math.min(W * 0.29, H * 0.247);
}
addEventListener('resize', resize);
resize();
function rect(x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
function poly(col, ...p) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  c.fill();
}
function oval(x, y, w, h, col) {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}
function line(col, width, ...p) {
  c.strokeStyle = col;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.stroke();
}
function label(s, x, y, size, col = '#fff') {
  c.font = size + 'px Club,Arial';
  c.textAlign = 'center';
  c.fillStyle = col;
  c.fillText(s, x, y);
}
function photo(n, x, y, w, h) {
  const im = photos[n];
  if (im.naturalWidth) c.drawImage(im, x - w / 2, y - h / 2, w, h);
}
function grad(y, y2, ...cols) {
  let p = c.createLinearGradient(0, y, 0, y2);
  cols.forEach((k, i) => p.addColorStop(i / (cols.length - 1), k));
  return p;
}
function hash(n) {
  const val = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return val - Math.floor(val);
}
// Panoramas are drawn on a shared 240-unit horizon. Each landmark belongs to the
// same vanishing plane, so its silhouette remains stable when Diana leans.
const signs = ['ZÜRICH', 'BERN', 'GOTTHARD', 'LUZERN', 'EMMENTAL', 'LUGANO', 'BASEL', 'FINALE'];
const landscapeAt = (i, z) => (i === 7 ? [0, 4, 1, 2, 5, 3, 6][Math.floor(z / 480) % 7] : i);
const isNight = (i) => i === 6 || i === 7 || !g;
function swiss(x, y, size) {
  rect(x, y, size, size, '#ed1445');
  rect(x + size * 0.4, y + size * 0.17, size * 0.2, size * 0.66, '#fff5e9');
  rect(x + size * 0.17, y + size * 0.4, size * 0.66, size * 0.2, '#fff5e9');
}
function alpineHouse(x, y, scale, lit) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  rect(-22, -28, 44, 28, '#713958');
  rect(-20, -28, 28, 28, '#ffb77c');
  poly('#461f49', -29, -26, 0, -49, 29, -26);
  poly('#da5856', -29, -26, 0, -49, 20, -33, 6, -35, -1, -42, -22, -26);
  rect(12, -44, 5, 12, '#592546');
  for (let j = -1; j <= 1; j++) rect(j * 13 - 4, -23, 7, 12, lit ? '#fff580' : '#48244d');
  rect(-24, -13, 48, 4, '#48244d');
  rect(-4, -9, 8, 9, '#48244d');
  c.restore();
}
function landmark(region, turn, z) {
  const h = horizon;
  c.save();
  const center = W < H ? 0.3 : region === 1 || region === 3 ? 0.7 : 0.28;
  c.translate(W * (g ? center : 0.505) - h * turn * 0.12, h);
  c.scale(h / 240, h / 240);
  const dark = '#1b1238',
    stone = region === 6 ? '#2c2564' : '#542255',
    sun = region === 6 ? '#60f6ff' : '#ffb07b',
    roof = '#262349';
  if (region === 0) {
    // The twin crowned towers and nave of Zürich's Grossmünster.
    rect(-75, -51, 157, 53, dark);
    poly('#592d65', -100, -50, -43, -82, 59, -85, 95, -50);
    for (let j = -3; j < 4; j++) rect(j * 19, -44, 7, 30, sun);
    for (const x of [-37, 10]) {
      rect(x, -107, 35, 107, stone);
      rect(x, -107, 8, 107, '#ce5278');
      for (let k = 0; k < 3; k++) {
        rect(x - 2, -102 + k * 33, 39, 3, dark);
        for (let j = 0; j < 2; j++) {
          rect(x + 11 + j * 10, -92 + k * 33, 5, 17, dark);
          rect(x + 12 + j * 10, -91 + k * 33, 2, 9, sun);
        }
      }
      rect(x - 4, -110, 43, 6, dark);
      rect(x + 5, -125, 25, 17, roof);
      poly(dark, x, -124, x + 17, -145, x + 34, -124);
      for (const u of [0, 29]) poly(dark, x + u - 2, -106, x + u + 3, -132, x + u + 8, -106);
      line('#efb6a5', 1, x + 17, -146, x + 17, -153);
    }
  } else if (region === 1) {
    // Bern Parliament, oxidised copper cupola and the Zytglogge.
    oval(-26, -63, 32, 40, '#13596b');
    rect(-112, -47, 170, 48, stone);
    for (let j = -8; j <= 3; j++) {
      rect(j * 13, -41, 5, 36, '#ed846a');
      rect(j * 13, -39, 2, 27, sun);
    }
    rect(-60, -69, 68, 25, stone);
    for (let j = -2; j < 3; j++) rect(j * 11 - 29, -66, 6, 16, '#ffda93');
    for (let j = 0; j < 3; j++) line('#49c7b3', 2, -51 + j * 13, -70, -45 + j * 8, -93, -28, -102);
    rect(-32, -111, 12, 13, roof);
    line(dark, 1.5, -26, -111, -26, -137);
    swiss(-26, -136, 14);
    poly(roof, -72, -46, -26, -64, 19, -46);
    rect(69, -95, 47, 95, '#b35259');
    rect(75, -91, 39, 91, '#f59970');
    poly(roof, 60, -92, 90, -142, 122, -92);
    rect(88, -149, 5, 14, roof);
    oval(93, -70, 18, 18, dark);
    oval(93, -70, 15, 15, '#ffda88');
    line(dark, 2, 85, -76, 93, -70, 98, -80);
    oval(93, -8, 12, 22, dark);
  } else if (region === 2) {
    // The granite arch of the Teufelsbrücke.
    const x = 0;
    c.beginPath();
    c.arc(x, 4, 67, Math.PI, Math.PI * 2);
    c.lineWidth = 15;
    c.strokeStyle = '#493854';
    c.stroke();
    rect(-123, -78, 246, 9, stone);
    rect(-123, -80, 246, 3, '#ffe1ac');
    for (let n = -6; n <= 6; n++) rect(n * 18, -88, 2, 9, roof);
    line(roof, 1, -116, -88, 116, -88);
    for (let side of [-1, 1]) poly('#253458', side * 56, 0, side * 94, -105, side * 149, -95, side * 219, 0);
    rect(76, -104, 37, 10, '#e6204d');
    rect(84, -102, 22, 4, '#ffedb7');
  } else if (region === 3) {
    // Chapel bridge and octagonal water tower.
    for (let j = -7; j <= 7; j++) {
      let x = j * 23;
      rect(x, -38, 4, 38, dark);
      line(dark, 3, x, -27, x + 22, -2);
    }
    rect(-165, -24, 335, 9, stone);
    poly('#b3445c', -180, -37, -156, -50, 149, -50, 180, -37);
    rect(-177, -40, 351, 3, '#ffb170');
    rect(-35, -90, 58, 90, '#ec906c');
    rect(-15, -90, 21, 90, '#b75368');
    rect(6, -90, 17, 90, '#783452');
    poly(roof, -43, -87, -6, -142, 31, -87);
    poly('#764465', -43, -87, -6, -142, -19, -87);
    for (let j = -1; j < 2; j++) rect(-9 + j * 18, -73, 6, 14, dark);
    line(roof, 1, -6, -140, -6, -157);
    swiss(-6, -156, 10);
  } else if (region === 4) {
    for (let j = -3; j <= 3; j++) oval(j * 99, 3, 128, 32 + hash(j) * 49, j % 2 ? '#427d61' : '#64a461');
    alpineHouse(-3, 0, 1.37, true);
    alpineHouse(92, -8, 0.81, false);
    for (const side of [-1, 1])
      for (let j = 1; j < 5; j++) {
        const x = side * 52 * j;
        line('#5c2941', 3, x, -1, x, -24);
        line('#f9c78d', 3, x, -18, x + 50, -18);
        line('#f9c78d', 3, x, -9, x + 50, -9);
      }
  } else if (region === 5) {
    for (let j = -5; j < 6; j++) alpineHouse(j * 30, -17 - hash(j) * 27, 0.8, true);
    rect(-11, -81, 23, 83, '#ffba86');
    rect(3, -81, 9, 83, '#c35f64');
    poly(roof, -16, -80, 0, -126, 15, -80);
    oval(0, -63, 6, 10, dark);
    for (let j = -6; j <= 6; j++) alpineHouse(j * 32, 0, 0.78, j % 2);
  } else {
    for (let k = 0; k < 2; k++) {
      c.save();
      c.translate(k ? 17 : -63, 0);
      for (let j = 0; j < (k ? 27 : 17); j++) {
        let w = 75 - j * 1.72;
        rect(0, -j * 6 - 6, w, 7, stone);
        rect(2, -j * 6 - 6, w - 4, 1.6, j % 4 ? '#a6a6ea' : '#37e4e6');
        rect(3, -j * 6 - 3, w * 0.28, 1, '#fff2b0');
        rect(w * 0.69, -j * 6 - 6, w * 0.31, 4, '#642971');
      }
      c.restore();
    }
  }
  c.restore();
}
function environment(i, z, turn) {
  const stage = tracks[i],
    h = horizon,
    night = isNight(i),
    region = landscapeAt(i, z),
    city = [0, 1, 6].includes(region);
  rect(
    0,
    0,
    W,
    h + 1,
    g ? grad(0, h, stage[4], stage[5], stage[6]) : grad(0, h, '#140938', '#581593', '#ed308f', '#ffb35a'),
  );
  const sunshine = W * (g ? 0.69 : 0.66) - turn * W * 0.07,
    skyY = h * 0.67;
  if (save.high) {
    const glow = c.createRadialGradient(sunshine, skyY, h * 0.12, sunshine, skyY, h);
    glow.addColorStop(0, stage[6] + 'aa');
    glow.addColorStop(1, stage[6] + '00');
    rect(0, 0, W, h, glow);
    for (let j = 0; j < 38; j++) {
      let x = ((((hash(j) * W * 1.6 - z * 0.14) % (W * 1.6)) + 1.6 * W) % (1.6 * W)) - W * 0.3,
        y = h * (hash(j + 36) * 0.7 + 0.06);
      if (night) rect(x, y, 2, 2, '#fff8');
      else
        poly(
          '#fff2',
          x,
          y,
          x + h * hash(j + 51),
          y,
          x + h * 0.24,
          y + h * 0.015,
          x - h * 0.09,
          y + h * 0.015,
        );
    }
  }
  oval(
    sunshine,
    skyY,
    0.34 * h,
    0.34 * h,
    !g ? grad(skyY - 0.34 * h, skyY + 0.34 * h, '#ffef7d', '#ff398e') : night ? '#ccc9ff' : '#fff8b9',
  );
  if (!night || !g)
    for (let j = 0; j < 7; j++) {
      const y = j * 0.036;
      let width = h * Math.sqrt(0.34 ** 2 - y * y);
      rect(sunshine - width, skyY + h * y, 2 * width, 1 + j * 0.7, g ? stage[5] : '#6a197c');
    }
  for (let j = -2; j < W / (h * 0.55) + 3; j++) {
    const x = (j * 0.55 - turn * 0.14) * h,
      y = h * (region === 2 ? 0.12 : 0.39) + hash(j) * h * 0.32;
    poly(
      stage[7],
      x - h * 0.74,
      h,
      x - h * 0.2,
      y + h * 0.2,
      x,
      y,
      x + h * 0.18,
      y + h * 0.12,
      x + h * 0.74,
      h,
    );
    poly(
      '#30144940',
      x,
      y,
      x + h * 0.18,
      y + h * 0.12,
      x + h * 0.74,
      h,
      x + h * 0.16,
      h,
      x - h * 0.02,
      y + h * 0.14,
    );
    poly(
      region === 2 ? '#ddf7ff' : '#ffc6ce8c',
      x - h * 0.19,
      y + h * 0.19,
      x,
      y,
      x + h * 0.18,
      y + h * 0.12,
      x + h * 0.07,
      y + h * 0.1,
      x + h * 0.05,
      y + h * 0.07,
      x - h * 0.02,
      y + h * 0.13,
      x - h * 0.04,
      y + h * 0.075,
    );
  }
  if (city) {
    for (let j = -2; j < W / (h * 0.125) + 4; j++) {
      let w = 0.13 * h,
        x = j * w - h * 0.19 * turn,
        y = h * (0.71 + 0.23 * hash(j + 11));
      rect(x, y, w, h - y, '#30184e');
      rect(x + w * 0.79, y, w * 0.21, h - y, '#623067');
      if (j % 4 === 0) {
        rect(x + w * 0.43, y - 0.11 * h, w * 0.04, 0.11 * h, ink);
        rect(x + w * 0.43, y - 0.11 * h, 2, 2, '#ff476d');
      }
      if (save.high)
        for (let k = 1; k < 6; k++)
          if (k * h * 0.04 + y < h)
            rect(x + w * 0.11, k * h * 0.04 + y, w * 0.47, h * 0.012, k % 3 ? '#f690ae77' : '#ffc97a');
    }
  }
  landmark(region, turn, z);
  const ground = ['#473061', '#854564', '#476788', '#42749b', '#66a96e', '#288b96', '#372567'][region];
  rect(0, h, W, H - h, grad(h, H, ground, region === 4 ? '#164745' : '#150e31'));
  if (save.high) {
    if ([3, 5, 6].includes(region)) {
      for (let j = 0; j < 48; j++) {
        const x = W * hash(j + 3.5),
          r = hash(j + 7);
        rect(x, h, r * h * 0.049, r * r * h * 0.29, j % 2 ? '#fff5ab22' : '#ffafcd28');
      }
    }
    for (let j = 0; j < 30; j++) {
      const x = hash(j) * W,
        y = h + ((hash(j + 35) + z * 0.0007) % 1) ** 2 * (H - h);
      rect(x, y, 6 + hash(j * 3) * 51, 1 + hash(j) * 2, j % 2 ? '#ffcd9b2b' : '#94efff21');
    }
  }
}
function project(d, x = 0) {
  const k=10/Math.max(.1,d+10);
  const at=arcadeFrame?.(d,x);
  const curve=at ? at.x/3.68 : (roadBend*d*d*.0035)/(1+d/95);
  const ground = W < H && W <= 740 && g?.mode !== 'duel' ? Math.min(H * 0.83, H - 186) : H * 0.83;
  return [W / 2 + laneWidth * k * (x - camera + curve), horizon + (ground - horizon) * k - (at?.y||0)*laneWidth*k/3.68, laneWidth * k];
}
let arcadeFrame, camera = 0,
  roadBend = 0;
function mat(a, b, x0, x1, col) {
  poly(
    col,
    a[0] + a[2] * x0,
    a[1] + 0.5,
    a[0] + a[2] * x1,
    a[1] + 0.5,
    b[0] + b[2] * x1,
    b[1] - 0.5,
    b[0] + b[2] * x0,
    b[1] - 0.5,
  );
}
// Hide the neighbouring carriageway behind the mountain. Both mouths
// remain visible where the roads divide and join again.
function visibleRoad(x,z) {
  if (!g || !raceRoad.forkAt(g,z) || !raceRoad.forkAt(g,g.z)) return true;
  return raceRoad.side(x)===raceRoad.side(g.x) || !raceRoad.tube(g,z,1);
}
function road(i, z) {
  let n = Math.floor(z / 4),
    b = project((n + 71) * 4 - z);
  const night = isNight(i) || tunnel();
  const tramLine = [0, 6].includes(landscapeAt(i, z)) && !tunnel();
  for (let j = n + 70; j >= n - 2; j--) {
    const a = project(j * 4 - z);
    if(g && raceRoad.forkAt(g,j*4)) {
      for(const side of [-1,1]) {
        const d=j*4-z, p=project(d,side), q=project(d+4,side);
        if (!visibleRoad(side,j*4)) continue;
        const bore=raceRoad.tube(g,j*4,side);
        const stripe=side<0?'#ffda50':'#48f2ff';
        if (!bore) {
          mat(p,q,side,1.98*side,side<0?'#798bad':'#353755');
          mat(p,q,1.1*side,1.16*side,j%3?'#bce2fa':'#657192');
        }
        mat(p,q,-1,1,bore?'#201c39':j%2?'#403650':'#463c55');
        if(j%3===0)mat(p,q,-.025,.025,'#fffbea');
        // Project the roof above the vanishing point at every aspect ratio.
        const roof=v=>[v[0],horizon-(v[1]-horizon)*.82,v[2]];
        if (bore) {
          mat(roof(q),roof(p),-1,1,j%2?'#2a2240':'#302747');
          if(j%3===0)mat(roof(q),roof(p),-.14,.14,'#fff3ce');
        }
        for (const edge of [-1,1]) {
          mat(p,q,.91*edge,edge,j%2?stripe:'#fff1e4');
          const px=p[0]+edge*p[2],qx=q[0]+edge*q[2];
          if (bore) {
            poly(j%2?'#372950':'#42365f',px,p[1]+1,qx,q[1]+1,qx,roof(q)[1]-1,px,roof(p)[1]-1);
            line('#50efff',Math.max(1,p[2]*.025),px,p[1]-.72*p[2],qx,q[1]-.72*q[2]);
          } else {
            poly('#575369',px,p[1],qx,q[1],qx,q[1]-.14*q[2],px,p[1]-.14*p[2]);
            line('#e2efff',Math.max(1,p[2]*.025),px,p[1]-.14*p[2],qx,q[1]-.14*q[2]);
          }
        }
      }
      b=a;
      continue;
    }
    mat(a, b, -2.95, 2.95, j % 2 ? '#282138' : '#30253e');
    if (tramLine) {
      for (const offset of [2.31, 2.69]) mat(a, b, offset, offset + 0.022, '#a298ba');
    }
    if (save.high) {
      for (let side of [-1, 1]) {
        mat(a, b, side * 2.9, side * 2.95, night ? (j % 2 ? '#44e6fc' : '#ff469c') : '#827db6');
        mat(a, b, side * 2.82, side * 2.89, night ? '#9037b855' : '#474165');
      }
    }
    mat(a, b, -2.05, 2.05, night ? (j % 2 ? '#201c39' : '#211f3f') : j % 2 ? '#403650' : '#463c55');
    for (let side of [-1, 1]) {
      mat(a, b, 2.05 * side, 2.18 * side, j % 2 ? '#f55877' : '#fff3d4');
      mat(a, b, side * 1.96, side * 1.99, night ? '#ab80ff' : '#ffe0a7');
      if (save.high) {
        mat(a, b, side * 1.66, side * 1.7, '#160f2314');
        mat(a, b, side * 0.34, side * 0.38, '#160f2314');
        if (night) mat(a, b, side * 1.72, side * 1.91, j % 3 ? '#fd51bb25' : '#41fbff23');
      }
    }
    if (j % 3 === 0) for (let l = -1; l <= 1; l++) mat(a, b, l - 0.022, l + 0.022, '#fff2dcdf');
    b = a;
  }
}
function streetcar(region) {
  // The VBZ blue and BVB green streetcars run outside the four racing lanes.
  const paint = region === 0 ? '#1755b5' : '#308b61';
  line('#171334', 0.026, -0.12, -1.1, -0.2, -1.3, 0.06, -1.42, 0.21, -1.32, 0.12, -1.1);
  line('#171334', 0.026, -0.22, -1.42, 0.25, -1.42);
  rect(-0.4, -1.13, 0.8, 1.1, ink);
  rect(-0.36, -1.09, 0.72, 0.99, '#e6ecfb');
  rect(-0.36, -0.51, 0.72, 0.39, paint);
  rect(-0.32, -1.04, 0.64, 0.48, '#140d2f');
  rect(-0.29, -0.86, 0.58, 0.26, '#49548a');
  poly('#79faff77', -0.29, -0.86, 0.19, -0.86, 0, -0.6, -0.29, -0.6);
  for (let side of [-1, 1]) rect(side * 0.25 - 0.06, -0.3, 0.12, 0.09, '#ffde7b');
  label(region === 0 ? '4 BELLEVUE' : '8 RHEIN', 0, -0.91, 0.13, '#ffeb7a');
  swiss(-0.07, -0.47, 0.14);
}
// Short groups of spectators, scaled and occluded by the same projection as signs.
function spectators(region, j) {
  const team = ['#64dbff','#ffda52','#fa544d','#94c2ff','#ef478a','#63e0a2','#b870ff'][region] || '#ffcd54';
  const t = calmArcade.matches ? 0 : clock;
  for (let n = 0; n < 3; n++) {
    const x = n * .24, bounce = .019 * Math.sin(t * 10 + n * 2 + j);
    const arm = .18 * Math.sin(t * 7 + j + n);
    const jersey = n === 1 ? '#fff3de' : team;
    line(ink,.055,x-.046,0,x-.04,-.18,x+.04,-.18,x+.046,0);
    line(jersey,.125,x,-.17,x,-.32+bounce);
    line(jersey,.043,x-.12,-.435+arm,x,-.29+bounce,x+.13,-.43-arm*.6);
    oval(x,-.42+bounce,.083,.095,ink);
    oval(x-.014,-.405+bounce,.065,.067,n===1?'#b86c52':'#f8ba85');
    if (n === 2) {
      line(ink,.017,x+.13,-.43-arm*.6,x+.16,-.81-arm*.6);
      swiss(x+.16,-.81-arm*.6,.16);
    }
  }
  rect(-.15,-.156,.89,.12,ink);
  for(let k=0;k<6;k++)rect(-.133+k*.144,-.14,.116,.088,k%2?team:'#fff7de');
}
function roadside(x, y, u, j, side, i) {
  c.save();
  c.translate(x, y);
  c.scale(u * side, u);
  const night = isNight(i) || tunnel();
  const region = landscapeAt(i, g?.z || 0);
  if (g && (j + side) % 9 === 1) {
    spectators(region, j);
  } else if ([0, 6].includes(region) && side === 1 && j % 13 === 8) {
    streetcar(region);
  } else if (j % 11 === 4) {
    rect(-0.018, -1.62, 0.036, 1.62, ink);
    swiss(0, -1.62, 0.48);
  } else if (region === 5 && j % 2 === 1) {
    line('#3b1b38', 0.083, 0, 0, 0.14, -0.65, 0.05, -1.27);
    for (let q = -3; q < 4; q++) {
      const r = q * 0.55;
      poly(
        q % 2 ? '#0a5249' : '#077165',
        0.04,
        -1.23,
        0.05 + Math.sin(r) * 0.67,
        -1.2 - Math.cos(r) * 0.54,
        0.04 + Math.sin(r) * 0.45,
        -1.48 - Math.cos(r) * 0.45,
      );
    }
  } else if (region === 4 && j % 4 === 0) {
    alpineHouse(0.4, 0, 0.025, true);
  } else if (j % 5 === 0) {
    // Curved lamps
    line('#221b37', 0.047, 0, 0, 0, -1.37, -0.36, -1.6, -0.68, -1.6);
    rect(-0.73, -1.63, 0.36, 0.085, ink);
    rect(-0.7, -1.55, 0.3, 0.03, '#fffcb5');
    if (night) poly('#ffeb8e16', -0.7, -1.52, -0.4, -1.52, -0.16, 0, -1.4, 0);
  } else if (j % 5 === 2) {
    rect(-0.03, -1, 0.06, 1, ink);
    rect(-0.4, -1.23, 0.8, 0.52, ink);
    rect(-0.38, -1.21, 0.76, 0.48, i === 1 ? '#ed4431' : '#12755b');
    rect(-0.36, -1.19, 0.72, 0.44, '#fffaee');
    rect(-0.35, -1.18, 0.7, 0.42, i === 1 ? '#ed4431' : '#12755b');
    c.scale(side, 1);
    label(signs[i], 0, -0.99, 0.15);
    label('↑  ' + ((Math.abs(j) % 8) + 1) + ' km', 0, -0.82, 0.14, '#ffe881');
  } else if ([2, 3, 4, 5].includes(region) || j % 5 === 1) {
    rect(-0.05, -0.6, 0.1, 0.6, '#261438');
    for (let n = 0; n < 3; n++) {
      let y = -0.15 - n * 0.29,
        w = 0.45 - n * 0.065;
      poly('#1c2342', -w, y, 0, y - 0.78, w, y);
      if (g?.weather === 'snow')
        poly('#dffbff', -w * 0.42, y - 0.46, 0, y - 0.8, w * 0.42, y - 0.46, 0, y - 0.55);
      poly(i === 2 ? '#238586' : '#6e3471', 0, y - 0.78, w, y, 0, y - 0.14);
    }
  } else {
    const h = 1 + hash(j) * 1.6;
    rect(-0.1, -h, 1.9, h, '#22163d');
    rect(-0.1, -h, 0.25, h, '#4c2762');
    rect(-0.12, -h, 2, 0.054, j % 2 ? '#ff83bf' : '#43eded');
    for (let k = 0; k < 5; k++) rect(0.24, -h + 0.2 + k * 0.14, 0.77, 0.056, k % 2 ? '#ffb095' : '#ff7193');
    if (save.high && u > 13) {
      const trim = j % 2 ? '#ff83bf' : '#43eded';
      rect(1.12, -h + 0.1, 0.59, h - 0.1, '#341d4c');
      for (let r = 0; r < 9 && r * 0.18 < h - 0.28; r++) {
        for (let col = 0; col < 3; col++) {
          const lit = hash(j * 113 + r * 3 + col) > 0.49;
          rect(
            1.18 + col * 0.17,
            -h + 0.18 + r * 0.18,
            0.105,
            0.09,
            lit ? (col === 2 ? trim : '#ffd088') : '#1f1735',
          );
        }
      }
      rect(0.16, -0.33, 0.9, 0.33, '#0f1029');
      for (let k = 0; k < 4; k++) rect(0.2 + k * 0.21, -0.28, 0.17, 0.23, k === 2 ? '#362555' : '#447697');
      rect(0.1, -0.36, 1, 0.045, trim);
      rect(0.29, -h - 0.18, 0.03, 0.18, ink);
      rect(0.275, -h - 0.21, 0.065, 0.04, '#ff596f');
    }
    c.translate(0.52, -0.62);
    c.scale(side * 0.01, 0.01);
    rect(-52, -26, 104, 52, '#fe2877');
    label(
      ['FONDUE', 'GIPFELI', 'CH 01', 'BADI', 'TAKE AWAY', 'RÖSTI', 'NEON FM'][Math.abs(j) % 7],
      0,
      10,
      30,
    );
  }
  c.restore();
}
// Keep hand art in a single helper. Even turbo, post-impact and dual gestures
// must obey the same Ted rule as a normal wave.
function friendlyHands() {
  return !!(
    g?.friendly ||
    g?.npc?.some((a) => a.id === 'ted') ||
    (!g &&
      !$('modal').hidden &&
      ($('sheet').querySelector('img[src$="ted.webp"]') || $('enemy')?.textContent === names.ted))
  );
}
function gesture(side, x, y, friend = friendlyHands()) {
  c.save();
  c.translate(x, y);
  if (friend) {
    c.rotate(0.12 * Math.sin(9 * clock));
    const glove = '#ffbd75',
      highlight = '#ffebac';
    // The thumb is always on the outer edge of a closed fist.
    line(ink, 22, 15, 1, 22, -17, 18, -35);
    line(glove, 14, 15, 1, 22, -17, 18, -35);
    oval(1, 4, 26, 22, ink);
    oval(1, 4, 22, 18, glove);
    rect(-12, 8, 25, 21, ink);
    rect(-9, 12, 19, 14, '#ff3296');
    for (let j = 0; j < 4; j++) {
      const yy = -11 + j * 8;
      line(ink, 12, -19 + j * 1.8, yy, 1, yy);
      line(glove, 8, -19 + j * 1.8, yy, 1, yy);
      line(highlight, 2, -19 + j * 1.8, yy - 1, -11 + j, yy - 1);
    }
    line(highlight, 2, 18, -34, 21, -20);
    label('♥', -11, -28, 23, '#ff4c91');
  } else {
    c.scale(side, 1);
    photo(side === -1 ? 'handL' : 'handR', 0, 0, 53, 72);
  }
  c.restore();
}
function tailLights(a, y, w) {
  for (let s of [-1, 1]) {
    const blink = a.blink === s && indicatorLit(g.t);
    if (a.damage && (!a.damageSide || a.damageSide === s)) {
      line(ink, 3, w * s, y - 6, (w - 7) * s, y + 2, (w - 4) * s, y + 8);
      if (a.damage >= 2) {
        rect(w * s - 7, y, 14, 6, '#462535');
        line('#ffb890', 1.8, w * s - 6, y + 5, w * s, y + 1, w * s + 3, y + 5);
        continue;
      }
    }
    if (a.brake) oval(w * s, y + 4, 16, 10, '#ff174e69');
    rect(w * s - 8, y, 16, 7, ink);
    rect(w * s - 7, y + 1, 14, 5, blink ? '#ffac26' : a.brake ? '#ff053f' : '#ed2f55');
    rect(w * s - 5, y + 2, 10, 2, blink ? '#fff9ba' : a.brake ? 'white' : '#ff927d');
    if (a.brake || blink || isNight(g?.i))
      poly(blink ? '#fab50036' : '#ff1a6842', w * s - 8, 0, w * s + 8, 0, w * s + 10, 27, w * s - 10, 27);
  }
}
function speech(a, top, color) {
  const text =
    a.concern ? 'ALLES GUT? ♥' : a.signal && a.reaction
      ? a.reaction
      : a.id && a.signal
        ? { ted: 'MIAU!', lara: 'VORTRITT!', martin: 'BURGER!' }[a.id]
        : a.id
          ? a.daze
            ? '?!'
            : names[a.id]
          : '';
  if (!text) return;
  c.save();
  c.translate(0, top - 10 + Math.sin(clock * 7) * 1.8);
  const size = 18,
    fill = a.signal ? '#fff4ac' : ink;
  c.font = size + 'px Club,Arial';
  let w = Math.max(62, c.measureText(text).width + 16);
  rect(-w / 2, -17, w, 22, fill);
  poly(fill, -5, 4, 4, 4, 0, 11);
  label(text, 0, 0, size, a.signal ? ink : color);
  c.restore();
}
function cow() {
  for (let s of [-1, 1]) {
    line(ink, 7, 14 * s, -17, 18 * s, -3 + Math.sin(clock * 9 + s) * 2);
    line('#ffe8c8', 5, 14 * s, -20, 18 * s, -5 + Math.sin(clock * 9 + s) * 2);
  }
  oval(0, -22, 28, 19, ink);
  oval(0, -22, 26, 17, '#ffefdc');
  oval(-13, -23, 9, 13, '#6a2e32');
  oval(18, -40, 15, 14, ink);
  oval(18, -40, 13, 12, '#bc613d');
  for (let s of [-1, 1]) {
    poly('#ffc575', 18 + s * 8, -50, 18 + s * 16, -57, 18 + s * 13, -44);
    oval(18 + s * 5, -42, 2, 2, ink);
  }
  oval(18, -34, 11, 6, '#fc9a95');
  oval(14, -35, 1, 2, ink);
  oval(21, -35, 1, 2, ink);
  rect(14, -26, 8, 9, '#ffb624');
  line(ink, 2, -23, -27, -32, -18, -34, -24 + Math.sin(clock * 8) * 4);
}
function truck(a) {
  const k = a.kind,
    bus = k === 2,
    camper = k === 3;
  const body = { 2: '#ffb927', 3: '#e4e6f2', 10: '#ffcc4a', 11: '#ff6a23', 12: '#f34159', 13: '#32d7b5' }[k];
  rect(-34, -17, 14, 18, ink);
  rect(20, -17, 14, 18, ink);
  rect(-40, -82, 80, 76, ink);
  rect(-37, -79, 74, 70, body);
  rect(-36, -77, 72, 4, '#fff8');
  rect(-36, -72, 5, 61, '#fff3');
  rect(29, -73, 8, 58, '#231b4b40');
  if (bus || camper) {
    rect(-33, -71, 66, 32, ink);
    rect(-31, -68, 62, 26, '#344173');
    poly('#a3dbef77', -31, -68, 6, -68, -9, -42, -31, -42);
    rect(-37, -37, 74, 4, bus ? '#db192a' : '#058bc2');
    if (bus) {
      rect(-23, -68, 46, 12, ink);
      label('POSTAUTO', 0, -58, 11, '#ffdc60');
      swiss(-6, -31, 13);
    } else {
      rect(-28, -93, 56, 10, ink);
      rect(-24, -91, 32, 8, '#bb675d');
      line(ink, 2, -18, -95, -18, -83);
      line(ink, 2, 1, -95, 1, -83);
      for (let n = 0; n < 4; n++) rect(19, -73 + n * 13, 11, 2, ink);
      rect(18, -77, 2, 48, ink);
      rect(30, -77, 2, 48, ink);
      label('CH', -12, -21, 15, ink);
    }
  } else {
    rect(-1, -72, 2, 52, '#170c3833');
    if (k === 11) {
      for (let n = -2; n <= 2; n++) line('#fff9df', 5, n * 13 - 4, -44, n * 13 + 4, -54);
      poly('#ec1533', -12, -57, 0, -76, 12, -57);
      label('!', 0, -59, 15);
      for (let side of [-1, 1])
        rect(side * 24 - 6, -89, 12, 7, Math.sin(clock * 17) > 0 ? '#ffed47' : '#ff7619');
    } else if (k === 10) {
      poly('#c56b1d', -22, -46, -22, -61, 8, -71, 24, -54, 24, -46);
      poly('#fff896', -22, -61, 8, -71, 24, -57, -22, -57);
      for (let j = 0; j < 3; j++) oval(-13 + j * 14, -53, 3, 3, '#ffdd53');
    } else if (k === 12) {
      oval(0, -58, 21, 12, '#feb33a');
      rect(-21, -58, 42, 6, '#174846');
      rect(-20, -52, 40, 5, '#ffe295');
    } else {
      poly(ink, -17, -46, -16, -73, -4, -66, 4, -66, 16, -73, 17, -46);
      for (let side of [-1, 1]) oval(side * 7, -57, 3, 4, '#fff183');
    }
    label(
      { 10: 'KÄSEREI', 11: 'PANNENHILFE', 12: 'BURGER', 13: 'FUTTER' }[k],
      0,
      -29,
      k === 11 ? 12 : 15,
      ink,
    );
  }
  rect(-38, -14, 76, 5, ink);
  rect(-9, -14, 18, 5, '#ffebcb');
  tailLights(a, -20, 27);
}
function vehicle(a, d) {
  const [x, y, u] = project(d, a.x);
  if (x < -u || x > W + u) return;
  c.save();
  c.translate(x, y);
  c.scale(u / 100, u / 100);
  if (a.prop) {
    const art = propArt(a.prop, a.prop === 'cones' && Math.floor(g.t * 3) % 2 === 0);
    if (a.speed) {
      c.translate(0, -38);
      c.rotate(g.t * 3);
      c.translate(0, 38);
    }
    c.drawImage(art, -48, -94, 96, 96);
    c.restore();
    return;
  }
  if (pickups.includes(a.kind)) {
    c.translate(0, -7 + Math.sin(g.t * 5 + a.z) * 4);
    oval(0, -13, 25, 22, '#fff49642');
  }
  const k = a.kind,
    color = a.id
      ? { ted: '#37dfc5', martin: '#ff9f22', lara: '#9570ff' }[a.id]
      : { 0: '#52b7ed', 1: '#f55e96', 5: '#c2e84e' }[k] || '#fe9458';
  oval(0, 0, 43, 5, '#130d2990');
  let height = 48;
  if (!a.id && [2, 3, 10, 11, 12, 13].includes(k)) {
    truck(a);
    height = 85;
  } else if (k === 4) {
    for (let s of [-1, 1]) {
      rect(26 * s - 12, -45, 24, 46, ink);
      for (let j = 0; j < 4; j++) rect(s * 26 - 10, -41 + j * 10 + ((clock * 42) % 10), 20, 5, '#4c3952');
    }
    rect(-21, -68, 42, 48, ink);
    rect(-17, -65, 34, 33, '#64cfdb');
    rect(-24, -73, 48, 6, '#93c53c');
    rect(-16, -38, 32, 27, '#65a72d');
    poly('#e24435', -10, -32, 0, -16, 10, -32);
    tailLights(a, -49, 25);
    height = 70;
  } else if (k === 6) {
    oval(0, -17, 16, 9, '#f7b13c');
    rect(-15, -17, 30, 8, '#652536');
    rect(-14, -11, 28, 4, '#9cca43');
    rect(-15, -7, 30, 6, '#ffa93a');
  } else if (k === 7) {
    rect(-11, -24, 22, 24, '#9a9bb9');
    rect(-11, -20, 22, 16, '#24d9ca');
    label('TED', 0, -9, 13, ink);
  } else if (k === 8) {
    oval(0, -11, 7, 13, ink);
    line('#fd8045', 7, -14, -11, 0, -30, 14, -11);
    line(ink, 6, -15, -27, 0, -40, 15, -27);
    oval(0, -29, 10, 13, '#6096f3');
    oval(0, -46, 11, 11, ink);
    oval(0, -46, 8, 8, '#fec642');
    rect(-6, -17, 12, 5, a.damage > 1 ? ink : a.brake ? '#fff896' : '#f11332');
    if (a.damage) {
      const s = a.damageSide || 1;
      line('#fff4db', 2, s * 4, -26, s * 10, -19, s * 5, -17);
      line(ink, 4, s * 12, -28, s * 18, -22);
    }
  } else if (k === 9) {
    cow();
    height = 60;
  } else if (k === 14) {
    c.save();
    c.translate(0, -15);
    c.rotate(clock * 6);
    oval(0, 0, 15, 15, '#d02575');
    for (let j = -2; j <= 2; j++) line('#ff99af', 2, -8, j * 4 - 3, 9, j * 4 + 2);
    c.restore();
  } else {
    const sport = k === 5 || a.id === 'lara',
      top = sport ? -36 : -47;
    rect(-32, -15, 12, 16, ink);
    rect(20, -15, 12, 16, ink);
    poly(ink, -37, -6, -37, -28, -28, top, 28, top, 37, -28, 37, -6);
    poly(color, -35, -8, -35, -27, -27, top + 2, 27, top + 2, 35, -27, 35, -8);
    poly('#332344', -30, -27, -25, top + 5, 25, top + 5, 30, -27);
    poly('#875882', -29, -28, -24, top + 6, -4, top + 6, -17, -28);
    rect(-34, -24, 68, 4, '#ffffff5a');
    rect(-34, -12, 68, 4, '#211733');
    rect(-9, -16, 18, 6, '#ffedb2');
    if (sport) {
      rect(-42, -33, 84, 4, ink);
      rect(-42, -35, 84, 2, color);
      for (const side of [-1, 1]) rect(side * 21, -31, 4, 8, ink);
    }
    if (a.id === 'martin') {
      rect(-39, -31, 78, 4, '#ef4735');
      rect(-39, -27, 78, 3, '#d2e146');
    }
    if (a.id === 'ted')
      for (const side of [-1, 1]) poly(color, side * 36, -27, side * 36, -54, side * 20, -40);
    tailLights(a, -23, 23);
    if (a.id && a.skill > 0) {
      const pulse = Math.sin(clock * 28) * 6;
      if (a.id === 'lara') {
        line('#ffffac', 2, -37, -22, -48, -10, -36, 8, 0, 15, 36, 8, 48, -10, 37, -22);
        label('★', 0, 12, 18, '#fff1ac');
      } else
        for (const side of [-1, 1]) {
          poly(color + 'b9', side * 25 - 5, -10, side * 25 + 5, -10, side * 27, 20 + pulse);
          poly('#fff3b9', side * 25 - 3, -10, side * 25 + 3, -10, side * 25, 12 + pulse);
        }
    }
    if (a.id) {
      c.translate(0, Math.sin(clock * 5 + a.turn) * 2);
      height = 77;
      const portrait = riderHeads.frame(a.id, a.glance || 0);
      if (portrait) c.drawImage(portrait, -32 + 5 * (a.glance || 0), -86, 64, 64);
      else photo(a.id, 0, -54, 44, 49);
      if (a.id === 'ted' && a.signal) label('♥', 26, -70, 23, '#ff6298');
      if (a.id === 'lara' && a.signal) label('★', 0, -78, 20, '#ffe390');
    }
  }
  // A minimum screen size keeps the warning visible before the car is close.
  if (a.blink && !a.concern && d > 0 && d < 145) {
    c.save();
    c.translate(0, -height - 5);
    const scale = clamp(100 / u, 0.85, 8);
    c.scale(scale * a.blink, scale);
    const amber = indicatorLit(g.t) ? '#ffdf50' : '#ed8a25';
    line(ink, 8, -5, -17, 4, -10, -5, -3);
    line(amber, 4, -5, -17, 4, -10, -5, -3);
    c.restore();
  } else if (u > 18 && (a.id || (a.signal && a.reaction))) speech(a, -height, color);
  if (a.brake && d > 0 && d < 105) {
    const w = k === 8 ? 7 : 22;
    rect(-w, k === 8 ? -22 : -30, w * 2, Math.max(4, 220 / u), '#ff0036');
  }
  c.restore();
}

function impactTrail(r, pose) {
  if (calmArcade.matches) return;
  const side = r.contactSide || 1;
  const { f, scrape } = pose;
  const d = r.z - g.z;
  const [x, y, width] = project(d, r.x);
  if (!scrape && !r.airborne) {
    const length = Math.min(2.2, r.z - r.crashZ);
    if (length > 0) {
      const [tx, ty] = project(d - length, r.x - r.vx * length / Math.max(2, r.speed));
      line('#190f28a8', 5, x, y, tx, ty);
    }
  }
  const u = width / 175;
  c.save();
  c.translate(x, y);
  c.scale(u * side, u);
  for (let i = 0; i < (scrape ? 9 : 5); i++) {
    const v = scrape ? (hash(i) + 1.8 * f) % 1 : f * 2;
    if (v >= 1) continue;
    const dx = 43 + v * (15 + hash(i + 2) * 58);
    const dy = -57 + v * (80 + hash(i) * 74) - Math.sin(v * Math.PI) * (scrape ? 7 : 66 * hash(i));
    c.globalAlpha = (1 - v) * (1 - f);
    if (scrape) line(i % 2 ? '#ffbe22' : '#fff6b5', 3, dx, dy, dx + 8, dy + 20);
    else {
      c.save();
      c.translate(dx, dy);
      c.rotate(i + v * 7);
      rect(-4, -3, 10, 6, i % 2 ? '#ffc65a' : r.color || paints[save.paint]);
      c.restore();
    }
  }
  c.restore();
}
function stuntTyre(spin, x, y, width, rim) {
  c.save();
  c.translate(x, y);
  c.scale(width, 1);
  oval(0, 0, 42, 42, ink);
  oval(0, 0, 32, 32, rim);
  oval(0, 0, 27, 27, '#282139');
  c.rotate(calmArcade.matches ? 0 : spin);
  for (let i = 0; i < 3; i++) {
    c.rotate(Math.PI / 3);
    line(rim, 4, 0, -28, 0, 28);
  }
  c.restore();
}
// Reveal the far wheel in three-quarter view as the fork comes up.
function liftedFrontWheel(ride, lift, side, rim, accent, gripX, gripY) {
  c.save();
  c.scale(side, 1);
  const flying = Math.min(1, ride.jump * 1.6);
  c.globalAlpha *= Math.min(1, lift * 4 + flying);
  const x = 145 * lift + flying * (82 + 16 * ride.steerAngle);
  const y = -42 - 120 * lift - 94 * Math.sin(ride.pitch);
  c.lineCap = 'round';
  line(ink, 29, 0, -51, x * .62, y + 44 * lift, x * .73, y - 25);
  line(accent, 18, 0, -51, x * .62, y + 44 * lift, x * .73, y - 25);
  line('#fff1dc', 4, 12, -56, x * .62, y + 39 * lift);
  stuntTyre(ride.spin, x, y, .35 + .54 * lift + .14 * flying, rim);
  poly(ink, x - 41, y - 9, x - 35, y - 36, x - 10, y - 49, x + 23, y - 43, x + 31, y - 32, x - 6, y - 36);
  poly(accent, x - 36, y - 18, x - 31, y - 33, x - 9, y - 44, x + 18, y - 39, x - 8, y - 40);
  const grip = side * gripX, bar = gripY;
  line(ink, 16, x, y, grip, bar, 0, bar + 12);
  line('#cbd5eb', 8, x, y, grip, bar, 0, bar + 12);
  line(accent, 10, x, y, mix(x, grip, .48), mix(y, bar, .48));
  oval(x, y, 9, 9, ink);
  oval(x, y, 5, 5, '#fff5cc');
  c.restore();
}
const neonColors = [null, '#ff1999', '#32f8ff', '#ffef52'];
function underglow(neon) {
  const halo = c.createRadialGradient(0, -10, 5, 0, -10, 95);
  halo.addColorStop(0, neon + 'b0');
  halo.addColorStop(1, neon + '00');
  c.save();
  c.scale(1, .34);
  rect(-100, -132, 200, 200, halo);
  c.restore();
}
function bikeShadow(rider) {
  const [x, y, width] = project(rider.z - g.z, rider.x);
  const u = rider === g ? Math.min(width / 198, H / 1010) : width / 222;
  const fade = Math.min(1, (rider.jump || 0) / 3);
  c.save();
  c.translate(x, y);
  c.scale(u, u);
  c.globalAlpha *= 1 - .35 * fade;
  oval(0, -4, 88 - 18 * fade, 12 - 4 * fade, '#10092180');
  if (save.neon) {
    c.globalAlpha *= 1 - fade;
    underglow(neonColors[save.neon]);
  }
  c.restore();
}
function bike(x, y, u, hero = false, ghost = false, rider = g, metre = 0) {
  const live = !hero && !ghost;
  const ride = ridePose(hero ? {} : rider);
  const { impact: pose, stunt, spin, steerAngle, lead, tuck, brake } = ride;
  const model = rider?.bike ?? save.bike,
    neon = neonColors[save.neon],
    rim = ['#6d6f93', '#f8c359', '#5eedff'][save.rims];

  const lean = hero ? -.14 + .02 * Math.sin(clock * 2) : ride.lean * .29 + (pose?.roll || 0);
  const accent = ghost ? '#7dfff8' : rider?.color || paints[save.paint];
  const boost = live && rider.boost;
  const wheel = stunt?.lift || 0, side = stunt?.side || 1;
  const hand = hero ? $('modal').hidden : live && rider.hand;
  const brace = pose?.pitch || 0, nose = Math.sin(ride.pitch) * 94;
  const barSin = Math.sin(steerAngle), barCos = Math.cos(steerAngle);
  const fork = 18 * ride.front, tail = 16 * ride.rear;
  const bodyX = -side * 12 * wheel + lead * 9;
  const bodyY = -23 * wheel - nose * .43 + (fork - tail) * .4 + 13 * tuck + 6 * brace;
  function grip(s) {
    const bent = live && (s < 0 ? rider.leftDamage : rider.rightDamage) >= 2;
    return [s * 68 * barCos - 21 * barSin + side * 25 * wheel,
      -116 - 66 * wheel - nose + fork + s * 30 * barSin + (bent ? 8 : 0)];
  }
  c.save();
  c.translate(x, y - ride.jump * metre);
  c.scale(u, u);
  if (ghost) c.globalAlpha = .42;
  if (!live) oval(0, -4, 88, 12, '#10092180');
  const portraitBasis = (pose || wheel) && c.getTransform();
  if (pose?.yaw) {
    // The front tyre leads, the tail slides in the impact direction.
    const slide = Math.sin(pose.yaw);
    if (Math.abs(slide) > .18) {
      stuntTyre(spin, -31 * slide, -49, .68, rim);
      line(accent, 13, -31 * slide, -49, -8 * slide, -118, 0, -94);
    }
    c.translate(78 * slide, 0);
    c.transform(1 - .36 * Math.abs(slide), 0, slide * .48, 1, 0, 0);
  }
  c.translate(0, nose * .5);
  c.rotate(lean);
  if (hero && neon) underglow(neon);
  const b = hero ? Math.sin(clock * 5) * 1.5 : 0;
  // Keep the tyre in contact with the road as the fork compresses.
  const time = hero ? (performance.now() - careerBounceAt) / 440 : 1;
  const compression = time >= 0 && time < 1 ? 19 * Math.sin(time * 2 * Math.PI) * (1 - time) ** 2 : 0;
  if (wheel || ride.air) liftedFrontWheel(ride, wheel, side, rim, accent, ...grip(side));
  // Tyre and polished forks
  c.save();
  c.scale([0.72, 0.9, 1, 1.2, 1.35][model], 1);
  oval(0, -42, 26, 42, ink);
  rect(-26, -57, 52, 38, ink);
  rect(-17, -45, 34, 37, '#322946');
  oval(0, -9, 17, 6, '#322946');
  for (let j = 0; j < 4; j++) {
    const yy = -8 - j * 10 - ((hero ? clock * 15 : spin * 90 / (2 * Math.PI)) % 10);
    line('#171327', 3, -16, yy - 5, 0, yy, 16, yy - 5);
  }
  for (let s of [-1, 1]) line(rim, 3, s * 19, -18, s * 21, -47 + compression);
  c.restore();
  if (wheel) {
    c.save();
    c.globalAlpha *= wheel;
    stuntTyre(spin, 0, -42, .87, rim);
    line(ink, 16, 0, -39, side * 52, -81);
    line('#cbd5eb', 7, 0, -39, side * 52, -81);
    c.restore();
  }
  c.translate(0, compression + tail);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    c.translate(-s * side * 29 * wheel, 0);
    if (save.exhaust === 0 && s === -1 && model < 2) {
      c.restore();
      continue;
    }
    if (model === 4) {
      poly(ink, 33, -32, 48, -93, 73, -83, 52, -30);
      poly(neon || accent, 40, -40, 50, -87, 65, -78, 48, -37);
    }
    if (boost || hero) {
      const reach = boost ? 80 : 14;
      poly('#fa137a99', 24, -49, 51, -49, 39, -30 + reach + 8 * Math.sin(clock * 31), 33, -13);
      poly('#ffef83', 30, -49, 45, -49, 39, -30 + reach * 0.55, 33, -23);
    }
    line(ink, 17, 17, -29, 45, -97);
    line('#a6a4c4', 8, 17, -29, 45, -97);
    poly(ink, 22, -37, 35, -87, 59, -82, 51, -35);
    poly('#6c6a8c', 26, -41, 37, -82, 54, -79, 47, -38);
    poly('#d5ecf6', 32, -51, 39, -82, 48, -80, 41, -52);
    oval(37, -40, 15, 10, '#b7b6cc');
    oval(37, -40, 11, 7, ink);
    if (save.exhaust === 2) {
      oval(53, -44, 12, 9, '#f6c47f');
      oval(53, -44, 8, 6, ink);
      oval(37, -40, 12, 8, '#f6c47f');
      oval(37, -40, 9, 6, ink);
    }
    if (boost) oval(37, -40, 8, 5, '#fff7bd');
    c.restore();
  }
  c.translate(0, b);
  if (wheel) {
    // The tank and saddle connect the tail to the exposed steering head.
    c.save();
    c.scale(side * wheel, 1);
    c.globalAlpha *= wheel;
    poly(ink, -62, -93, -4, -119, 42, -165, 89, -174, 98, -139, 67, -87, 22, -61, -40, -60);
    poly(accent, -56, -89, 0, -109, 51, -160, 83, -165, 91, -141, 54, -98, -30, -70);
    poly('#fff3cd', 42, -139, 60, -156, 81, -159, 84, -153);
    poly('#83175b', -32, -81, 66, -124, 53, -105, 17, -77);
    line('#403355', 12, -47, -93, -6, -109, 12, -131);
    oval(29, -88, 20, 20, ink);
    oval(29, -88, 14, 14, '#766d8d');
    for (let j = 0; j < 3; j++) line(ink, 3, 20, -87 + j * 5, 37, -94 + j * 5);
    c.restore();
  }
  // Seated rider and coloured panels
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    c.save();
    c.translate(s * side * 19 * wheel, -9 * wheel);
    const knee = 56 + 9 * tuck, kneeY = -81 - 8 * tuck;
    line(ink, 29, 23, -125 + 6 * tuck, knee, kneeY, 56, -47);
    line('#432661', 18, 24, -125 + 6 * tuck, knee, kneeY, 55, -47);
    poly(ink, 40, -58, 68, -60, 72, -36, 45, -35);
    rect(48, -46, 21, 5, accent);
    c.restore();
    const level = live && (s < 0 ? rider.leftDamage : rider.rightDamage);
    const [gx, gy] = grip(s);
    c.translate(s * gx - 68, gy + 116 - tail);
    line(ink, 9, 42, -110, 68, -116, 78, -116);
    line('#c8d7ef', 3, 42, -112, 64, -117);
    if (level) {
      c.translate(52, -119);
      c.rotate(level >= 2 ? 0.92 : 0.38);
      c.translate(-52, 119);
    }
    line(ink, 9, 52, -119, 75, -145);
    oval(78, -146, 15, 9, ink);
    oval(78, -147, 11, 5, level > 1 ? '#433249' : '#8bc1de');
    c.restore();
  }
  c.save();
  c.translate(bodyX, bodyY);
  poly(ink, -45, -155, -25, -171, 25, -171, 45, -155, 30, -97, -30, -97);
  poly(accent, -39, -151, -22, -166, 22, -166, 39, -151, 26, -101, -26, -101);
  poly('#461551', -34, -143, 0, -127, 34, -143, 27, -114, 0, -102, -27, -114);
  const driver = rider?.driver || 'diana';
  const glance = hero ? 1 : clamp((rider.glance || 0) + lead * .13 - (pose?.yaw || 0) * .67, -1, 1);
  const twist = hero ? 0 : glance;
  label(driver[0].toUpperCase(), -twist * 6, -116, 34, '#fff9cf');
  if (!hero) {
    line(ink, 26, -24, -148, twist * 10, -163, 24, -148);
    line(accent, 18, -24, -148, twist * 10, -163, 24, -148);
    line('#fff1e6', 4, -24, -149, twist * 10, -164, 24, -149);
  }
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    const up = hand && (hero || rider.side === s || rider.side === 2);
    const lift = up ? (hero ? 1 : handLift(rider)) : 0;
    const recoil = pose?.scrape && rider.contactSide === s ? Math.sin(Math.PI * pose.f) : 0;
    const [gx, gy] = grip(s);
    const endX = mix(s * (gx - bodyX), 96, lift);
    const endY = mix(gy - bodyY - tail, -183 + 7 * Math.sin((hero ? clock : rider.t) * 4 + s), lift);
    const elbow = 51 + 25 * lift + s * side * 16 * wheel + 10 * brake + 13 * brace - 7 * recoil;
    const elbowY = -130 + 10 * brake + 13 * brace - 13 * recoil + 13 * s * barSin;
    const sx = 29 - 7 * recoil, sy = -150 - 12 * recoil;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    line(ink, 30, sx, sy, elbow, elbowY, endX, endY);
    line(accent, 21, sx, sy, elbow, elbowY, endX, endY);
    line('#fff0d9', 5, sx + 2, sy - 5, elbow, elbowY - 6, endX, endY - 4);
    oval(endX, endY, 13, 13, ink);
    if (lift > .32) {
      gesture(s, endX, endY - 24, rider?.friendly || driver === 'ted' || friendlyHands());
    }
    c.restore();
  }
  c.restore();
  c.save();
  c.translate(-side * 26 * wheel, 6 * wheel);
  c.scale(1 - .22 * wheel, 1);
  c.rotate(-side * .28 * wheel);
  // The five silhouettes run from a small scooter to a wide electric hyperbike.
  c.save();
  c.scale([0.73, 0.94, 1.05, 1.12, 1.2][model], 1);
  // Nose and light cluster
  poly(ink, -65, -115, -35, -108, 0, -102, 35, -108, 65, -115, 54, -78, 20, -58, -20, -58, -54, -78);
  poly(accent, -58, -109, -25, -102, 0, -97, 25, -102, 58, -109, 49, -82, 17, -65, -17, -65, -49, -82);
  poly('#821256', -49, -92, -23, -89, 0, -82, 23, -89, 49, -92, 18, -66, -18, -66);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    poly(ink, 4, -94, 52, -106, 43, -85, 10, -78);
    poly(hero ? '#fff6b4' : rider.braking ? '#fff5bc' : '#ff275e', 9, -91, 46, -100, 39, -88, 13, -83);
    line('#fffbde', 2, 12, -90, 43, -98);
    c.restore();
  }
  if (model === 0) {
    oval(0, -86, 48, 30, ink);
    oval(0, -87, 44, 27, accent);
    rect(-39, -92, 78, 5, '#ffeed6');
    oval(0, -93, 20, 15, ink);
    oval(0, -94, 17, 12, hero || rider.braking ? '#fff6ce' : '#ff1042');
    oval(-4, -98, 11, 3, '#fffab2');
    for (const side of [-1, 1]) oval(side * 39, -82, 9, 6, '#ffb250');
  } else if (model === 1) {
    for (let side of [-1, 1]) poly('#ffead9', side * 8, -114, side * 34, -128, side * 26, -107);
  } else if (model === 2) {
    for (const side of [-1, 1])
      for (let j = 0; j < 3; j++) line('#ffad58', 3, side * (23 + 4 * j), -78, side * (27 + 4 * j), -71);
  } else if (model === 3) {
    rect(-66, -110, 132, 8, ink);
    rect(-65, -109, 130, 3, '#ffdf46');
    label('RR', 0, -90, 21, '#ffe555');
  } else {
    for (let s of [-1, 1]) {
      poly(ink, s * 47, -110, s * 81, -123, s * 56, -80);
      line(neon || accent, 5, s * 40, -100, s * 72, -113, s * 51, -85);
    }
    line(neon || accent, 3, -46, -81, 0, -75, 46, -81);
  }
  if (live && rider.damage) {
    for (const s of [-1, 1]) {
      const level = s < 0 ? rider.leftDamage : rider.rightDamage;
      if (!level) continue;
      c.save();
      c.scale(s, 1);
      if (level >= 2) {
        if (model === 0) oval(39, -82, 10, 7, ink);
        else poly(ink, 6, -94, 51, -105, 42, -85, 10, -79);
        line('#fa695e', 3, 26, -89, 35, -97, 37, -92);
      }
      line(ink, 5, 45, -103, 22, -91, 32, -89, 16, -75);
      line('#fff4d4', 2.5, 46, -105, 23, -93, 34, -91, 17, -77);
      line('#f3d699', 2, 43, -89, 29, -78);
      c.restore();
    }
    if (rider.damage === 3) {
      for (let j = 0; j < 5; j++) {
        const v = calmArcade.matches ? j / 5 : (rider.t * 1.4 + j / 5) % 1;
        oval((rider.damageSide || 1) * (51 + v * 55), -80 - v * 81,
          6 + v * 14, 7 + v * 13, j % 2 ? '#504964a0' : '#cbc0d098');
      }
    }
  }
  c.restore();
  rect(-24, -72, 48, 17, ink);
  rect(-22, -70, 44, 13, '#fff7e5');
  label(save.plate || 'ZH 1', 0, -59, (save.plate || '').length > 7 ? 10 : 12, ink);
  c.restore();
  const breath = calmArcade.matches ? 0 : 3 * Math.sin((hero ? clock : rider.t) * 3);
  c.translate(19 * twist + bodyX, -199 + bodyY - breath + 5 * Math.abs(twist));
  if (portraitBasis) {
    // Keep the portrait round even in a side view of the bike.
    const { a, b, c: skew, d } = portraitBasis;
    const { e, f } = c.getTransform();
    c.setTransform(a, b, skew, d, e, f);
    c.rotate(lean);
  }
  c.rotate(hero ? 0.06 * Math.sin(clock * 2) : -lean * 0.36 + twist * 0.1);
  const portrait = riderHeads.frame(driver, glance, hero ? save.helmet || 1 : save.helmet, accent);
  const size = hero ? 154 : 142;
  if (portrait) c.drawImage(portrait, -size / 2, -size / 2, size, size);
  else photo(driver, 0, 2, 79, 112);
  if (live && rider.damage && rider.hit > 0.8 && rider.crashType !== 'scrape') label('★   ★', 0, -58, 30, '#ffda57');
  c.restore();
}
function finishGate(d) {
  const [x, y, u] = project(d);
  c.save();
  c.translate(x, y);
  c.scale(u, u);
  for (let s of [-1, 1]) rect(s * 2.15 - 0.06, -1.65, 0.12, 1.65, ink);
  rect(-2.2, -1.8, 4.4, 0.52, ink);
  for (let x = -10; x < 10; x++)
    for (let j = 0; j < 2; j++)
      if ((x + j) % 2 === 0) rect(x * 0.22, -1.75 + j * 0.21, 0.22, 0.21, '#f8ebce');
  rect(-0.64, -1.8, 1.28, 0.52, '#ff2475');
  c.scale(0.01, 0.01);
  label('ZIEL', 0, -141, 42);
  c.restore();
}
// Divide the existing display surface, so the same projection, model and
// gameplay coordinates are used in solo, split-screen and the fallback.
function drawScene() {
  const first = g,
    second = window.duelPeer;
  if (!first || !second || first.mode !== 'duel') {
    if (first && save.use3D && window.drawRace3D?.(first, null)) return;
    horizon = H * (W < H ? 0.395 : 0.355);
    drawArcade();
    return;
  }
  const w = W,
    h = H,
    wide = W >= H;
  W = wide ? w / 2 : w;
  H = wide ? h : h / 2;
  laneWidth = Math.min(W * 0.29, H * 0.247);
  try {
    for (let i = 0; i < 2; i++) {
      g = i ? second : first;
      const opponent = i ? first : second;
      c.save();
      try {
        c.translate(i * (w - W), i * (h - H));
        c.beginPath();
        c.rect(0, 0, W, H);
        c.clip();
        if (!save.use3D || !window.drawRace3D?.(g, opponent)) {
          horizon = H * (W < H ? 0.395 : 0.355);
          drawArcade(opponent);
        }
      } finally {
        c.restore();
      }
    }
  } finally {
    g = first;
    W = w;
    H = h;
    horizon = H * (W < H ? 0.395 : 0.355);
    laneWidth = Math.min(W * 0.29, H * 0.247);
  }
  if (wide) rect(W * 0.5 - 1, 0, 2, H, '#55feff');
  else rect(0, H * 0.5 - 1, W, 2, '#55feff');
}
// Painted chevrons stay readable even when the arcade font lacks arrows.
function arcadePad(marker, d) {
  const [x, y, u] = project(d, marker.x);
  const color = { jump: '#ffd648', repair: '#35ed89', shortcut: '#20e8ff' }[marker.kind];
  if (marker.kind === 'jump') {
    // Five metres of chevrons end at the actual take-off edge.
    const edge = [x, y, u], start = project(d - 5, marker.x);
    mat(start, edge, -.43, .43, ink);
    mat(start, edge, -.39, .39, color);
    mat(project(d - .16, marker.x), edge, -.43, .43, '#fff5dc');
    for (const step of [1.6, 3, 4.4]) {
      const [cx, cy, w] = project(d - step, marker.x);
      const [fx, fy] = project(d - step + .78, marker.x);
      line(ink, w * .055, cx - w * .24, cy, fx, fy, cx + w * .24, cy);
    }
    return;
  }
  c.save();
  c.translate(x, y);
  c.scale(u, u);
  poly(ink, -0.49, 0.18, -0.37, -0.19, 0.37, -0.19, 0.49, 0.18);
  poly(color, -0.45, 0.145, -0.35, -0.16, 0.35, -0.16, 0.45, 0.145);
  if (marker.kind === 'repair') {
    rect(-0.05, -0.13, 0.1, 0.24, ink);
    rect(-0.15, -0.055, 0.3, 0.09, ink);
  } else {
    for (let n = 0; n < 3; n++) {
      const dx = (n - 1) * .23, w = .105;
      poly(ink, dx - w, 0.1, dx, -0.13, dx + w, 0.1, dx, 0.005);
    }
  }
  c.restore();
}
const calmArcade = matchMedia('(prefers-reduced-motion: reduce)');
function arcadeWeather() {
  if (!save.high || !g || tunnel() || g.weather === 'clear') return;
  const snow = g.weather === 'snow',
    fog = g.weather === 'fog';
  const veil = fog ? '#d6dbffd0' : snow ? '#defaff77' : '#534b9266';
  rect(0, 0, W, H * 0.72, grad(0, H * 0.72, '#33426428', veil, '#bacfff00'));
  if (fog || calmArcade.matches) return;
  const storm = g.weather === 'storm';
  const count = Math.min(175, Math.round((W * H) / (storm ? 5100 : 8700)));
  for (let j = 0; j < count; j++) {
    const k = 0.45 + hash(j + 19) * 0.75;
    const y = ((hash(j + 7) + clock * k * (snow ? 0.28 : 1.5)) % 1) * H;
    const x = hash(j) * W + (snow ? Math.sin(clock * 2 + j) * 12 : 0);
    if (snow) rect(x, y, 3 * k, 3 * k, '#f6ffffdc');
    else line('#c8eeff75', k, x, y, x + 3 * k, y + 14 * k);
  }
}
function drawArcade(opponent) {
  const i = g?.i || 0,
    z = g ? g.z : clock * 13;
  arcadeFrame = g ? (raceRoad.modern(g) ? raceRoad.frame(g) : null) :
    raceRoad.frame({i,z,x:0,roadVersion:2,mode:'endless'});
  roadBend = bend(z, i);
  camera = g ? g.x * 0.76 : -0.62;
  c.save();
  const pose = g && ridePose(g).impact;
  if (pose?.shake && save.high && !calmArcade.matches)
    c.translate(Math.sin((g.t - g.crashAt) * 58) * pose.shake * 3, 0);
  if (g && save.high) {
    c.translate(W * 0.5, H * 0.5);
    if (!calmArcade.matches) c.rotate(g.lean * -0.014);
    const zoom = 1.05 + Math.min(0.035, g.speed * 0.0003);
    c.scale(zoom, zoom);
    c.translate(-W * 0.5, -H * 0.5);
  }
  environment(i, z, roadBend);
  if (tunnel() && raceRoad.forkAt(g,z)) rect(0,0,W,H,'#29223e');
  road(i, z);
  if (tunnel() && !raceRoad.forkAt(g,z)) {
    rect(0, 0, W, horizon, '#19152a');
    for (let j = 0; j < 9; j++) {
      const [x, y, u] = project((9 - j) * 10 - (z % 10));
      rect(x - 2.6 * u, y - 1.68 * u, 5.2 * u, 0.09 * u, '#503962');
      rect(x - 0.56 * u, y - 1.66 * u, 1.12 * u, 0.055 * u, '#ffeaaa');
      for (let side of [-1, 1]) {
        rect(x + side * 2.56 * u, y - 1.68 * u, 0.06 * u, 1.68 * u, '#593f76');
        rect(x + side * 2.56 * u, y - 0.98 * u, 0.065 * u, 0.61 * u, j % 2 ? '#14e4ff' : '#ff51b0');
      }
    }
  }
  if (g?.i===2 && raceRoad.modern(g)) {
    for(const m of [raceRoad.fork-20,raceRoad.fork-90]) {
      const d=m-raceRoad.local(g,z);
      if(d<0||d>140)continue;
      const [x,y,u]=project(d);
      c.save();
      c.translate(x,y); c.scale(u,u);
      for(const side of [-1,1]) {
        rect(side*2.08-.025,-1.72,.05,1.72,'#bbb8ce');
        rect(side-1,-1.86,2,.52,side<0?'#126448':'#164b9c');
        label(side<0?'↖ PASS':'TUNNEL ↗',side,-1.52,.33);
      }
      c.restore();
    }
  }
  const layers = [];
  for (let j = Math.floor(z / 15); j < Math.floor(z / 15) + 19; j++) {
    for (let s of [-1, 1]) {
      let d = j * 15 - z + (s === 1 ? 7 : 0);
      if (g && (!visibleRoad(s,z+d)||raceRoad.tube(g,z+d,s))) continue;
      if (d > -3) layers.push({ d, side: s, j });
    }
  }
  if (g) {
    for (let a of [...g.traffic, ...g.npc, ...g.features]) {
      const d = a.z - z;
      if (d > -4 && d < 255 && visibleRoad(a.x,a.z)) layers.push({ d, a });
    }
    if (g.len - z > -3 && g.len - z < 250) layers.push({ d: g.len - z, finish: true });
    if (g.ghost && g.t >= 0) {
      const n = g.t * 5,
        j = Math.floor(n),
        a = g.ghost[j],
        b = g.ghost[j + 1];
      if (a && b) {
        let d = mix(a[0], b[0], n - j) - z;
        if (d > -3 && d < 200 && visibleRoad(a[1],z+d)) layers.push({ d, ghost: mix(a[1], b[1], n - j) });
      }
    }
  } else {
    for (let j = 0; j < 5; j++)
      layers.push({ d: 11 + j * 13 + Math.sin(clock + j) * 3, a: { x: lane(j % 4), kind: j } });
  }
  if (g)
    for (const marker of g.markers || []) {
      let d = marker.z - z;
      if (d <= -2 || d > 185 || marker.used || !visibleRoad(marker.x,marker.z)) continue;
      arcadePad(marker, d);
    }
  if (g) bikeShadow(g);
  if (opponent && visibleRoad(opponent.x,opponent.z) && opponent.z >= z - 2 && opponent.z < z + 200) {
    bikeShadow(opponent);
    layers.push({ d: opponent.z - z, ghost: opponent.x, peer: opponent });
  }
  layers.sort((a, b) => b.d - a.d);
  for (let item of layers) {
    let { a, d, j, side, finish, ghost } = item;
    if (a) vehicle(a, d);
    else if (finish) finishGate(d);
    else if (ghost !== undefined) {
      const [x, y, u] = project(d, ghost);
      const rider = item.peer || { x: ghost, z: z + d, t: g.t };
      const impact = item.peer && ridePose(rider).impact;
      if (impact) impactTrail(rider, impact);
      bike(x, y, u / 222, false, !item.peer, rider, u / 3.68);
    } else {
      let [x, y, u] = project(d, side * 2.48);
      if (x >= -2 * u && x <= W + 2 * u) roadside(x, y, u, j, side, i);
    }
  }
  arcadeWeather();
  if (g) {
    const [x, y, u] = project(0, g.x);
    if (pose) impactTrail(g, pose);
    bike(x, y, Math.min(u / 198, H / 1010), false, false, g, u / 3.68);
    scatterFX(g);
    if (!calmArcade.matches && g.boost) {
      for (let j = 0; j < 20; j++) {
        const angle = j * 2.4,
          dist = ((hash(j) + clock * 1.6) % 1) * 0.55 + 0.25;
        const dx = Math.sin(angle) * W,
          dy = Math.cos(angle) * H;
        line(
          '#ff9ded9a',
          1 + (j % 4),
          W * 0.5 + dx * dist,
          H * 0.48 + dy * dist,
          W * 0.5 + dx * (dist + 0.14),
          H * 0.48 + dy * (dist + 0.14),
        );
      }
    }
    if (g.npc.length && save.high)
      for (let a of g.npc) {
        let d = a.z - z;
        if (d >= -4 && d < 200) continue;
        const s = a.x > g.x ? 1 : -1;
        let x = W * 0.5 + s * Math.min(W * 0.36, H * 0.58);
        let y = H * (0.5 + 0.075 * a.turn);
        rect(x - 47, y - 13, 94, 26, '#190f31ce');
        label(names[a.id] + ' ' + (d > 0 ? '+' : '') + Math.floor(d) + 'm', x, y + 6, 18);
      }
  } else {
    const portrait = W / H < 0.75;
    const size = portrait ? Math.min(W / 355, H / 525) : Math.min(H / 344, W / 530);
    const cx = W * (portrait ? 0.61 : 0.712),
      cy = H * (portrait ? 0.793 : 0.935);
    if (save.high) {
      const halo = c.createRadialGradient(cx, cy - 145 * size, 0, cx, cy - 145 * size, 180 * size);
      halo.addColorStop(0, '#ff75ab77');
      halo.addColorStop(1, '#ee136800');
      rect(0, 0, W, H, halo);
    }
    bike(cx, cy, size, true);
  }
  c.restore();
}
function animate(now) {
  const dt = clamp((now - prevTime) / 1000, 0, .08);
  prevTime = now;
  poll();
  if (state !== 'paused') clock += dt;
  if (state === 'play') {
    elapsed += dt;
    // The same wall-clock boundary can round a few ulps below a full tick
    // when timestamps arrive in 30, 60 or 120 Hz batches.
    while (elapsed + 1e-9 >= 1 / 120 && state === 'play') {
      simulate(1 / 120);
      elapsed = Math.max(0, elapsed - 1 / 120);
    }
    if (frame % 3 === 0) hud();
  } else elapsed = 0;
  if (state === 'replay') replayStep(dt);
  sound();
  if (state !== 'paused' || resized || frame % 20 === 0) {
    drawScene();
    resized = false;
  }
  frame++;
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
