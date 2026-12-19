(function () {
  'use strict';
  const { oval, star, snack } = TedArt;
  const { xy } = Snake;
  function box(c, x, y, w, h, r, fill, stroke) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  function feature(c, b, world) {
    const { kind, x, y, w, h } = b;
    c.save();
    c.translate(x, y);
    c.lineWidth = 0.045;
    if (kind === 'rug' || kind === 'ice' || kind === 'belt') {
      const isBelt = kind === 'belt';
      box(
        c,
        0.03,
        0.03,
        w - 0.06,
        h - 0.06,
        0.16,
        isBelt ? '#303447' : kind === 'rug' ? '#814358' : '#619ebfa1',
        isBelt ? '#636477' : kind === 'rug' ? '#e89870' : '#b4edff'
      );
      if (isBelt)
        for (let j = 0.22; j < w; j += 0.52) {
          c.strokeStyle = '#ffd25c';
          c.lineWidth = 0.102;
          c.beginPath();
          c.moveTo(j, 0.28);
          c.lineTo(j + 0.2, 0.5);
          c.lineTo(j, 0.72);
          c.stroke();
        }
      if (kind === 'ice')
        for (let i = 0; i < w; i++) {
          c.strokeStyle = '#dcfeff88';
          c.beginPath();
          c.moveTo(i + 0.17, 0.59);
          c.lineTo(i + 0.55, 0.21);
          c.moveTo(i + 0.46, 0.53);
          c.lineTo(i + 0.66, 0.33);
          c.stroke();
        }
      if (kind === 'rug') box(c, 0.23, 0.23, w - 0.46, h - 0.46, 0.1, 'transparent', '#e8987090');
      c.restore();
      return;
    }
    const colors = {
      sofa: '#c35854',
      box: '#b8793d',
      leg: '#bd7540',
      fridge: '#9bc5cd',
      chair: '#b67541',
      table: '#bc7643',
      fence: '#a76836',
      flowers: '#638345',
      pond: '#398cc3',
      tub: '#89c7e0',
      washer: '#c1d6de',
      crate: '#976543',
      bench: '#686092',
      rack: '#647589',
      maze: '#799358',
    };
    box(c, 0.02, 0.09, w - 0.04, h - 0.06, 0.18, '#171322cc');
    box(c, 0.04, 0.015, w - 0.08, h - 0.14, 0.17, colors[kind], '#fff2d687');
    if (kind === 'box' || kind === 'crate') {
      c.lineWidth = 0.09;
      c.strokeStyle = '#603526';
      c.beginPath();
      c.moveTo(0.18, 0.16);
      c.lineTo(w - 0.18, h - 0.3);
      c.moveTo(w - 0.18, 0.16);
      c.lineTo(0.18, h - 0.3);
      c.stroke();
      box(c, w * 0.39, 0.02, w * 0.22, h - 0.16, 0, '#f3c774ac');
    } else if (kind === 'sofa') {
      for (let j = 0.38; j < w - 0.5; j += 1.28) box(c, j, 0.29, 1.26, h - 0.52, 0.18, '#e87867', '#8a3543');
      for (const j of [0.02, w - 0.45]) box(c, j, 0.12, 0.43, h - 0.27, 0.16, '#ff9b7c');
    } else if (['table', 'leg', 'chair', 'fence'].includes(kind)) {
      for (let i = 0.43; i < h - 0.18; i += 0.43) box(c, 0.1, i, w - 0.2, 0.045, 0, '#ffd3a341');
      for (const j of [0.22, w - 0.22]) oval(c, j, 0.23, 0.065, 0.065, '#6f4241');
      if (kind === 'chair') box(c, 0.04, 0.04, 0.92, 0.22, 0.07, '#fcbb76');
    } else if (kind === 'flowers') {
      for (let j = 0.49; j < w; j++)
        for (let k = 0.43; k < h; k++) {
          for (let z = 0; z < 6; z++)
            oval(
              c,
              j + 0.21 * Math.sin(z * 1.05),
              k + 0.21 * Math.cos(z * 1.05),
              0.15,
              0.15,
              (j + k) % 2 < 1 ? '#ff8c91' : '#fff1cf'
            );
          oval(c, j, k, 0.15, 0.15, '#ffbd42');
        }
    } else if (kind === 'pond' || kind === 'tub') {
      box(c, 0.15, 0.15, w - 0.3, h - 0.44, 0.46, '#448ec0', kind === 'tub' ? 'white' : '#76d5f3');
      for (let j = 0.49; j < w - 0.23; j += 0.7)
        oval(c, j, 0.48 + 0.16 * Math.sin(j * 4), 0.14, 0.1, '#dcfaffb8');
    } else if (kind === 'washer') {
      for (const [radius, color] of [
        [0.76, '#657993'],
        [0.62, '#324466'],
        [0.43, '#6babce'],
      ])
        oval(c, w / 2, h / 2, radius, radius, color);
      oval(c, 0.29, 0.26, 0.115, 0.115, '#ed7571');
    } else if (kind === 'fridge') {
      box(c, 0.14, 0.18, w - 0.28, h - 0.48, 0.1, '#395775');
      for (let i = 0.45; i < h - 0.4; i += 0.92) {
        box(c, 0.23, i, 0.63, 0.44, 0.06, '#f5b44d');
        box(c, 0.89, i, 0.55, 0.44, 0.06, '#9aefbd');
        box(c, 0.13, i + 0.45, w - 0.26, 0.07, 0.01, '#edfeff');
      }
      box(c, w - 0.38, 0.14, 0.33, h - 0.45, 0.07, '#d6eff5');
    } else if (kind === 'bench' || kind === 'rack') {
      for (let j = 0.5; j < w; j++)
        for (let k = 0.5; k < h; k++) {
          box(c, j - 0.37, k - 0.42, 0.74, 0.68, 0.08, kind === 'rack' ? '#b88a60' : '#3d395d');
          box(c, j - 0.23, k - 0.16, 0.46, 0.14, 0.05, kind === 'rack' ? '#f5d2a6' : '#8ff6d0');
        }
    } else if (kind === 'maze') {
      box(c, 0.1, 0.09, w - 0.2, h - 0.32, 0.025, '#344c27', '#1c3520');
    }
    c.restore();
  }
  function floor(s, w) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = w;
    const c = canvas.getContext('2d'),
      m = s.mission?.world;
    const colors = ['#d6cb90', '#e6d392', '#b3d384', '#b1d9c2', '#bdd7c6', '#cfccc2'];
    const n = s.n;
    c.scale(w / n, w / n);
    c.fillStyle = colors[m] || '#c9e095';
    c.fillRect(0, 0, n, n);
    const shade = c.createRadialGradient(n * 0.45, n * 0.4, 0.5, n * 0.5, n * 0.5, 0.7 * n);
    shade.addColorStop(0, '#f5ffc021');
    shade.addColorStop(1, '#37502e24');
    c.fillStyle = shade;
    c.fillRect(0, 0, n, n);
    for (let x = 0; x < n; x++)
      for (let y = 0; y < n; y++) {
        c.fillStyle = (x + y) % 2 ? '#f3ffa90a' : '#415f2909';
        c.fillRect(x, y, 1, 1);
        c.lineWidth = n / w;
        c.strokeStyle = '#324c2624';
        c.strokeRect(x, y, 1, 1);
        if (x > 0 && y > 0) c.fillRect(x - 0.028, y - 0.028, 0.056, 0.056);
      }
    // Pixel matrix and the marked edge of the original handheld display.
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#22422109';
    for (let y = 0; y < w; y += Math.max(3, Math.round(w / 225))) c.fillRect(0, y, w, 1);
    c.restore();
    for (let k = 0; k < 4; k++) {
      c.fillStyle = '#213a24';
      if (!s.wrap) {
        c.fillRect(0, 0, n, 0.058);
        for (let j = 0; j < n; j++) c.fillRect(j + 0.456, 0, 0.088, 0.124);
      }
      c.translate(n, 0);
      c.rotate(Math.PI / 2);
    }
    if (s.wrap)
      for (let k = 0; k < 4; k++) {
        c.fillStyle = '#2a522d';
        for (let j = 0; j < n; j++) c.fillRect(j + 0.18, 0, 0.64, 0.075);
        c.translate(n, 0);
        c.rotate(Math.PI / 2);
      }
    for (const b of [...s.floor, ...s.blocks]) feature(c, b, m);
    return canvas;
  }
  function drawGate(c, state, gate) {
    const ink = '#172e38', tint = gate.letter === 'A' ? '#ffd25e' : '#9ce9ff';
    const closed = gate.state === 'closed', waiting = gate.state === 'waiting';
    const rail = waiting ? '#ffb049' : '#48e6a3';
    c.save();
    c.font = 'bold 0.62px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const cell of gate.cells) {
      const [x, y] = xy(state, cell);
      c.save();
      c.translate(x + 0.5, y + 0.5);
      // Replace the cached furniture beneath the passage, including both
      // tiles of the bath. The other two levels have horizontal passages.
      c.fillStyle = closed ? ink : waiting ? '#ffe4ab' : '#d7f3c2';
      c.fillRect(-0.5, -0.5, 1, 1);
      c.save();
      if (gate.cells.includes(cell + state.n) || gate.cells.includes(cell - state.n)) c.rotate(Math.PI / 2);
      for (const edge of [-0.43, 0.43]) {
        box(c, -0.5, edge - 0.07, 1, 0.14, 0, ink);
        if (waiting) {
          for (let i = 0; i < 3; i++) box(c, -0.45 + i / 3, edge - 0.05, 0.18, 0.1, 0, rail);
        } else box(c, -0.5, edge - 0.045, 1, 0.09, 0, closed ? tint : rail);
      }
      if (closed) for (const x of [-0.4, 0.32]) box(c, x, -0.38, 0.08, 0.76, 0, tint);
      c.restore();
      c.fillStyle = closed ? tint : ink;
      c.fillText(gate.letter, 0, 0.03);
      c.restore();
    }
    const [x, y] = xy(state, gate.pad);
    const fresh = state.pads.has(gate.pad);
    c.lineWidth = 0.065;
    oval(c, x + 0.5, y + 0.5, 0.48, 0.48, ink);
    oval(c, x + 0.5, y + 0.5, 0.415, 0.415, fresh ? tint : closed ? '#a6b4bf' : rail);
    c.fillStyle = ink;
    c.fillText(gate.letter, x + 0.5, y + 0.53);
    c.restore();
  }
  // The destination is already occupied while the patrol is still on its way.
  function markHazard(c, x, y, alpha) {
    c.save();
    c.translate(x, y);
    c.globalAlpha = Math.min(1, 2 * (1 - alpha));
    c.fillStyle = '#ed62484d';
    c.fillRect(-0.47, -0.47, 0.94, 0.94);
    c.strokeStyle = '#772b32';
    c.lineWidth = 0.075;
    c.beginPath();
    c.moveTo(-0.4, 0);
    c.lineTo(0, -0.4);
    c.moveTo(-0.4, 0.4);
    c.lineTo(0.4, -0.4);
    c.moveTo(0, 0.4);
    c.lineTo(0.4, 0);
    c.stroke();
    c.restore();
  }
  // Four LCD corners stay visible over a passing tail. The centre stays empty.
  function fishMarker(c, state, unit) {
    const cell = Snake.fishPreview(state);
    if (cell === null) return;
    const [x, y] = xy(state, cell);
    c.save();
    c.scale(unit, unit);
    c.translate(x + 0.5, y + 0.5);
    c.beginPath();
    for (let j = 0; j < 4; j++) {
      c.moveTo(-0.14, -0.39);
      c.lineTo(-0.39, -0.39);
      c.lineTo(-0.39, -0.14);
      c.rotate(Math.PI / 2);
    }
    c.lineWidth = 0.19;
    c.strokeStyle = '#efffc1';
    c.stroke();
    c.lineWidth = 0.105;
    c.strokeStyle = '#213a24';
    c.stroke();
    c.restore();
  }
  function field(c, state, unit, t, alpha) {
    c.save();
    c.scale(unit, unit);
    const locate = (id) => xy(state, id).map((v) => v + 0.5);
    for (const gate of state.gates) drawGate(c, state, gate);
    for (const id of state.pads) {
      if (state.gates.some((gate) => gate.pad === id)) continue;
      const [x, y] = locate(id);
      c.lineWidth = 0.055;
      box(c, x - 0.42, y - 0.42, 0.84, 0.84, 0.15, '#432853', '#ffe69a');
      oval(c, x, y, 0.27, 0.27, '#fb784f');
      oval(c, x, y - 0.055, 0.245, 0.19, '#ffe171');
    }
    if (state.exit !== null) {
      const [x, y] = locate(state.exit),
        locked = state.pads.size > 0;
      c.lineWidth = 0.065;
      box(c, x - 0.37, y - 0.45, 0.74, 0.9, 0.06, '#132938', locked ? '#ae92ae' : '#4bf6b0');
      if (locked) {
        box(c, x - 0.15, y - 0.18, 0.3, 0.38, 0.1, '#c4b3c8');
        oval(c, x, y, 0.054, 0.07, '#322745');
      } else {
        c.beginPath();
        c.moveTo(x - 0.14, y - 0.24);
        c.lineTo(x + 0.13, y);
        c.lineTo(x - 0.14, y + 0.24);
        c.strokeStyle = '#9bffcb';
        c.lineWidth = 0.1;
        c.stroke();
      }
    }
    for (const id of state.portals) {
      const [x, y] = locate(id);
      oval(c, x, y, 0.49, 0.49, '#2b1144');
      c.strokeStyle = '#b687ff';
      c.lineWidth = 0.078;
      for (let j = 0; j < 3; j++) {
        const a = j * 2.094 + t * 2;
        c.beginPath();
        c.arc(x, y, 0.43, a, a + 1.64);
        c.stroke();
        star(c, x + 0.4 * Math.cos(a), y + 0.4 * Math.sin(a), 0.13, '#fdd3ff');
      }
    }
    for (const m of state.movers) {
      const [x0, y0] = locate(m.from), [x1, y1] = locate(m.pos);
      const x = x0 + alpha * (x1 - x0), y = y0 + alpha * (y1 - y0);
      if (m.from !== m.pos && alpha < 1) markHazard(c, x1, y1, alpha);
      c.save();
      c.translate(x, y);
      if (m.type === 'bot') {
        oval(c, 0, 0, 0.47, 0.47, '#191527');
        oval(c, 0, -0.05, 0.435, 0.407, '#abb5c2');
        oval(c, 0, -0.05, 0.382, 0.36, '#302d49');
        oval(c, 0, -0.15, 0.15, 0.15, '#6c6582');
        oval(c, 0, -0.15, 0.084, 0.084, '#ff765a');
        box(c, -0.15, 0.12, 0.3, 0.054, 0.027, '#ef5a67');
      } else {
        // Signed distance along the horizontal or vertical rail, in radii.
        c.save();
        c.rotate(((x - 0.5 - m.x) + (y - 0.5 - m.y)) / 0.4);
        oval(c, 0, 0, 0.4, 0.4, '#fd795d');
        c.strokeStyle = '#a73657';
        c.lineWidth = 0.045;
        for (let j = 0; j < 4; j++) {
          c.beginPath();
          c.ellipse(0, 0, 0.28, 0.12, j * 0.68, 0, Math.PI * 2);
          c.stroke();
        }
        c.restore();
      }
      if (m.turning) {
        const dx = 0.31 * m.dx * m.sign, dy = 0.31 * m.dy * m.sign;
        oval(c, dx, dy, 0.165, 0.165, '#35251f');
        oval(c, dx, dy, 0.115, 0.115, '#fff17a');
      }
      c.restore();
    }
    c.restore();
    for (const [id, kind] of state.food) {
      const [x, y] = locate(id);
      snack(c, x * unit, y * unit, unit * 1.03, kind, t);
    }
  }
  function stage(root) {
    const [background, body, actors] = root.querySelectorAll('canvas');
    const base = background.getContext('2d'),
      top = actors.getContext('2d');
    let fur = Fur.renderer(body),
      w,
      h,
      dpr,
      map,
      owner;
    body.addEventListener('webglcontextlost', (event) => event.preventDefault());
    body.addEventListener('webglcontextrestored', () => {
      fur = Fur.renderer(body);
    });
    function clear() {
      const width = root.clientWidth,
        height = root.clientHeight;
      const scale = Math.min(2, devicePixelRatio);
      if (width !== w || height !== h || dpr !== scale) {
        w = width;
        h = height;
        dpr = scale;
        for (const canvas of [background, body, actors]) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        map = null;
      }
      for (const c of [base, top]) {
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, w, h);
      }
      fur.clear(w, h);
    }
    return {
      menu(t, mouse, twitch, mobile, fx) {
        clear();
        return TedArt.menuCat(base, top, fur, w, h, t, mouse, twitch, mobile, fx);
      },
      game(state, alpha, t, fx, reduced = false) {
        clear();
        if (!map || owner !== state) {
          map = floor(state, background.width);
          owner = state;
        }
        const u = w / state.n;
        base.drawImage(map, 0, 0, w, h);
        field(base, state, u, reduced ? 0 : t, alpha);
        state.cats.forEach((cat, i) => TedArt.gameCat(base, top, fur, state, cat, alpha, u, t, fx[i], i, reduced));
        fishMarker(top, state, u);
      },
    };
  }
  window.SnakeStage = stage;
})();
