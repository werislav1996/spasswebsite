// World-space artwork. The contact contour is also used to trim the
// foreground, so acceleration and camera movement cannot slide it under Ted.
(() => {
  'use strict';
  const Z = globalThis.Zoomies,
    { ink, milk, gold, mint } = Z;
  const { sin, cos, PI, min, max } = Math,
    colors = [mint, milk, gold];
  const ready = (s) => s && Z.panorama(s.name).naturalWidth;
  function painting(b, s, left, right, t, reduce) {
    if (!s || (s.name !== 'gasse' && s.x > right) || s.x + s.w < left || !ready(s)) return;
    const { x, y, w, name } = s,
      { c, box } = b;
    const im = Z.panorama(name),
      h = s.height || (im.naturalHeight * w) / im.naturalWidth;
    c.save();
    // On tall phone screens extend the sky and the submerged lower edge.
    const city = name === 'gasse' || name === 'tram' || name === 'alpen';
    const sky = city ? '#1973e2' : name === 'first' ? '#c17db9' : '#121632';
    const bg = c.createLinearGradient(0, y - 360, 0, y);
    bg.addColorStop(0, city ? '#0c338c' : '#10102b');
    bg.addColorStop(1, sky);
    box(x, y - 1600, w, 1602, 0, bg);
    box(x, y + h - 2, w, 1600, 0, ink);
    c.drawImage(im, x, y, w, h);
    // Blend the top of the panorama into the sky above the highest roof.
    const air = c.createLinearGradient(0, y - 1, 0, y + min(h * 0.115, 95));
    air.addColorStop(0, sky);
    air.addColorStop(1, sky + '00');
    box(x, y - 1, w, 96, 0, air);
    const shade = c.createLinearGradient(0, y + h - 42, 0, y + h + 42);
    shade.addColorStop(0, '#0c123000');
    shade.addColorStop(1, ink);
    box(x, y + h - 42, w, 85, 0, shade);
    if (name === 'gasse' && left < x) {
      c.save();
      c.translate(x, 0);
      c.scale(-1, 1);
      c.drawImage(im, -1, y, w, h);
      box(-1, y - 1600, w, 1602, 0, bg);
      box(-1, y - 1, w, 96, 0, air);
      box(-1, y + h - 42, w, 85, 0, shade);
      box(-1, y + h + 40, w, 1600, 0, ink);
      c.restore();
    }
    if (!reduce && (name === 'muehle' || name === 'gasse')) {
      for (let i = 0; i < 52; i++) {
        const xx = x + (((i * 239) % 2206) * w) / 2206;
        c.globalAlpha = max(0, sin(t * 5 + i * 77)) * 0.54;
        box(xx, y + h * (0.928 + ((i * 7) % 26) * 0.0015), 6 + (i % 13), 2, 1, '#fffacd');
      }
    }
    c.restore();
  }
  function drawScenery(b, map, left, right, t, reduce) {
    painting(b, map.table, left, right, t, reduce);
    const g = map.branch;
    if (!g || (map.level.id !== 4 && g.x - 420 > right) || g.join < left) return;
    for (const s of g.scenes)
      if (s.lane === undefined || s.lane === g.j) painting(b, s, left, right, t, reduce);
  }
  // A door jamb or arch hides the join between pictures at different heights.
  // Draw these behind all prizes and behind Ted, leaving the contact line clear.
  function thresholds(b, map, left, right) {
    const { box, c, line } = b,
      g = map.branch;
    const jamb = (x, y, room) => {
      if (x < left - 128 || x > right + 128) return;
      const shadow = c.createLinearGradient(x - 112, 0, x + 112, 0);
      shadow.addColorStop(0, '#100b2800');
      shadow.addColorStop(0.5, '#100b28df');
      shadow.addColorStop(1, '#100b2800');
      box(x - 112, y - 1530, 224, 3000, 0, shadow);
      const paint = room
        ? ['#401c38', '#8e4233', '#d48142', '#ffce7d']
        : ['#26213c', '#62485e', '#ad7870', '#efbf80'];
      box(x - 26, y - 1530, 52, 3000, 0, paint[0], ink, 4);
      box(x - 21, y - 1530, 40, 3000, 0, paint[1]);
      box(x - 15, y - 1530, 13, 3000, 0, paint[2]);
      box(x - 14, y - 1530, 3, 3000, 0, paint[3]);
      for (const v of [y - 370, y - 65, y + 8]) {
        box(x - 34, v, 68, 22, 4, paint[1], paint[0], 4);
        line([x - 29, v + 5, x + 29, v + 5], paint[3], 3);
      }
      if (!room) for (let n = -10; n < 14; n++) line([x - 24, y + n * 96, x + 24, y + n * 96], paint[0], 4);
    };
    if (ready(map.table)) {
      jamb(map.table.x, 0, true);
      jamb(map.table.x + map.table.w, 0, true);
    }
    if (!g) return;
    const r = g.finals[g.j];
    if (!ready(r.scene)) return;
    jamb(g.split, r.points[0][1], map.level.world === 0);
    jamb(g.end, g.returns[g.j].points[0][1], map.level.world === 0);
  }
  // Individual architectural details behind the running edge.
  function details(b, map, q, lane, index, t) {
    const { c, box, oval, line, poly } = b;
    const { accent, far, edge, sky } = map.theme;
    const w = map.level.world;
    const n = index + map.level.id;
    const high = lane === 0,
      low = lane === 2;
    c.save();
    c.translate(q.x, q.y);
    if (w === 0) {
      if (low) {
        box(-131, -408, 262, 226, 24, '#6d254d', ink, 7);
        line([-130, -201, 130, -201], '#efa441', 5);
        box(-20, -186, 40, 195, 8, '#713947', ink, 6);
        oval(0, -185, 32, 12, '#c46948', ink, 4);
        oval(67, -10, 22, 22, '#bf3967', ink, 4);
        for (let j = -1; j <= 1; j++) oval(67 + j * 4, -10, 8, 19, null, '#ff996b', 1.7, -0.7);
      } else {
        box(-117, -48 - (n % 3) * 12, 234, 146, 45, high ? '#a42b5d' : '#494884', ink, 7);
        box(-103, -32 - (n % 3) * 12, 206, 119, 35, null, high ? '#ffa654' : '#99a5df', 3);
        for (let j = -1; j <= 1; j++) oval(j * 62, 1, 6, 5, far, ink, 2);
      }
    } else if (w === 1) {
      box(-128, -295, 256, 304, 6, '#77395e', ink, 5);
      for (let j = -1; j <= 1; j++) {
        const x = j * 76;
        box(x - 28, -246, 56, 148, 24, '#181e50', edge, 5);
        box(x - 22, -226, 44, 99, 17, n % 2 ? '#ffa356' : far);
        line([x, -232, x, -110], ink, 5);
      }
      if (high) poly([-145, -290, 0, -424, 145, -290], '#e25a46', ink, 8);
      if (low) oval(0, -20, 100, 119, '#131939', far, 16);
    } else if (w === 2) {
      if (high) {
        Z.burger(b, 0, -95, 2.46);
      } else {
        const h = low ? 270 : 145;
        box(-95, -h, 190, h + 40, 26, low ? '#8a1f42' : '#f3a637', ink, 8);
        oval(0, -h, 94, 21, '#fff0ad', ink, 6);
        for (let i = -1; i <= 1; i++) line([i * 38, -h + 36, i * 38 + 13, -h + 70], milk, 9);
        box(-81, -h + 80, 162, 52, 8, edge, ink, 4);
        Z.fish(b, 0, -h + 105, 1.9, true);
      }
    } else if (w === 3) {
      if (low) {
        for (let j = -1; j <= 1; j++)
          poly(
            [j * 83 - 45, -352, j * 83 + 45, -352, j * 83, -167 + 46 * cos(n + j)],
            '#9debff',
            '#266ebe',
            5,
          );
      } else
        for (let j = -1; j <= 1; j++) {
          const x = j * 87;
          for (let layer = 0; layer < 3; layer++) {
            const y = -181 - 56 * cos(n + j) + 64 * layer;
            poly([x - 80, y + 115, x, y, x + 80, y + 115], '#17637e', '#173560', 4);
            poly([x - 59, y + 85, x, y, x + 59, y + 85, x + 5, y + 62], milk);
          }
        }
    } else if (w === 4) {
      if (high) {
        line([-130, -233, 0, -180, 130, -233], gold, 5);
        line([0, -184, 0, 20], milk, 6);
        poly([0, -186, 94, -156, 0, -121], edge, ink, 4);
      } else {
        const y = low ? -87 : -196;
        oval(0, y, 110, 110, '#301646', edge, 10);
        for (let j = 0; j < 10; j++) {
          const a = t * 0.75 + (j * PI) / 5;
          line([0, y, 97 * cos(a), y + 97 * sin(a)], far, 6);
          oval(97 * cos(a), y + 97 * sin(a), 10, 10, j % 2 ? accent : gold);
        }
        oval(0, y, 28, 28, edge, ink, 5);
      }
    } else if (w === 5) {
      box(-128, -193, 256, 225, 18, low ? '#263f6d' : '#adcfea', ink, 6);
      for (let j = -1; j <= 1; j++) {
        const x = 75 * j;
        box(x - 26, -159, 52, 86, 24, '#284782', milk, 6);
        line([x - 11, -128, x + 11, -143], '#9adfff', 5);
      }
      if (low) box(-100, -87, 200, 96, 19, edge, ink, 7);
      else line([-126, -44, 124, -44], edge, 17);
    } else if (w === 6) {
      const y = high ? -230 : low ? -71 : -142;
      line([0, y, 0, -500], far, 27);
      c.translate(0, y);
      c.rotate(t * (n % 2 ? 1 : -1) * 0.57);
      for (let j = 0; j < 12; j++) {
        c.rotate(PI / 6);
        box(-17, -113, 34, 50, 6, far, ink, 5);
      }
      oval(0, 0, 92, 92, far, ink, 8);
      oval(0, 0, 66, 66, sky, accent, 6);
      oval(0, 0, 29, 29, edge, ink, 6);
    } else {
      c.translate(0, -122 - 81 * sin(n * 27 + t));
      c.rotate(0.17 * cos(n + t));
      if (high) Z.sofa(b, 0, 0, 1.07);
      else {
        oval(0, 0, 96, 145, sky, far, 18);
        oval(0, 0, 89, 138, null, accent, 5);
        for (let i = 0; i < 13; i++)
          oval(66 * cos(i * 36 + t), 114 * sin(i * 36 + t), 4, 4, i % 2 ? gold : milk);
      }
    }
    c.restore();
  }
  function landscapeRail(b, r, map, left, right, t, reduce) {
    const city = map.level.id === 4,
      g = map.branch;
    const onStreet = city && r.kind === 'branch' && r.part < 2 && ready(g.scenes[0]);
    if (ready(r.scene) || onStreet) {
      // Only trace the landing edges. The rest of the material is in the panorama.
      if (r.kind === 'branch' && onStreet) {
        const { c } = b;
        c.save();
        c.beginPath();
        for (const [x, y] of r.points) c.lineTo(x, y + 1);
        b.fill(null, '#271739a8', 6);
        b.fill(null, colors[r.lane] + 'c7', 2.5);
        c.restore();
      }
      return true;
    }
    if (r.kind !== 'branch') return false;
    const { c, fill, line, box } = b,
      { sky, edge, far, accent } = map.theme;
    const w = map.level.world,
      lane = r.lane;
    const top = [accent, edge, gold][lane];
    const [x0, y0] = r.points[0],
      x1 = r.points.at(-1)[0];
    c.save();
    c.beginPath();
    c.rect(x0, -1650, x1 - x0 + 1, 3400);
    c.clip();
    // On the return the open skyline comes back into view.
    if (r.part < 3) {
      for (let x = x0 + 104, i = 0; x < x1 + 95; x += 250, i++) {
        if (x < left - 190 || x > right + 190) continue;
        const idx = Math.min(r.points.length - 1, Math.round(((x - x0) / (x1 - x0)) * (r.points.length - 1)));
        const q = { x, y: r.points[idx][1] };
        details(b, map, q, lane, i, reduce ? 0 : t);
      }
    }
    const face = c.createLinearGradient(0, y0 - 80, 0, y0 + 340);
    face.addColorStop(0, far);
    face.addColorStop(1, sky);
    c.beginPath();
    for (const [x, y] of r.points) c.lineTo(x, y);
    c.lineTo(x1, 1700);
    c.lineTo(x0, 1700);
    fill(face);
    c.save();
    c.clip();
    const pitch = [126, 82, 100, 84, 106, 132, 158, 120][w];
    for (let x = x0; x < x1 + pitch; x += pitch) {
      if (x < left - pitch || x > right + pitch) continue;
      const u = (x - x0) / (x1 - x0);
      const y = r.points[min(r.points.length - 1, Math.round(u * (r.points.length - 1)))][1];
      if (w === 0) {
        for (let k = 0; k < 4; k++) b.oval(x - 13 * k, y + 70 + 82 * k, 48, 63, null, edge + '70', 4, 0.42);
      } else if (w === 1) {
        b.oval(x, y + 137, 36, 62, sky, far, 8);
        box(x - 19, y + 116, 38, 128, 4, sky);
      } else if (w === 2) {
        for (let k = 0; k < 5; k++)
          box(x + (k % 2) * 49, y + 24 + 56 * k, 92, 51, 5, k % 2 ? '#b94337' : '#df6a3e', ink, 2);
      } else if (w === 3) {
        b.poly([x - 65, y, x + 50, y, x + 22, y + 56 + 64 * cos(x)], '#d0f7ff');
      } else if (w === 4) {
        line([x, y, x + pitch, y + 206, x + pitch, y, x, y + 206], edge + 'bf', 12);
        b.oval(x + 24, y + 72, 10, 10, milk, gold, 5);
      } else if (w === 5 || w === 6) {
        box(x, y + 19, pitch - 6, 210, 12, far, ink, 6);
        for (let a = 0; a < 4; a++) line([x + 31, y + 62 + 27 * a, x + pitch - 32, y + 62 + 27 * a], sky, 10);
      } else {
        b.poly([x, y, x + pitch, y + 54, x + 46, y + 202], edge + '50', accent, 2);
      }
    }
    c.restore();
    c.beginPath();
    for (const [x, y] of r.points) c.lineTo(x, y + 12);
    fill(null, ink, 30);
    fill(null, top, 22);
    if (w === 0 || w === 2) {
      c.setLineDash([15, 9]);
      fill(null, sky, 4);
      c.setLineDash([]);
    }
    c.beginPath();
    for (const [x, y] of r.points) c.lineTo(x, y);
    fill(null, milk, 4);
    c.restore();
    return true;
  }
  function drawJunction(b, g, left, right) {
    for (const first of [true, false]) {
      const x = first ? g.x : g.turn;
      if (x > right + 210 || x < left - 240) continue;
      const base = first ? 1 : g.i;
      const list = first ? g.names : g.dests;
      const chosen = first ? g.i : g.j;
      const y = first ? 0 : g.lanes[g.i].points.at(-1)[1];
      const routes = first ? g.lanes : list.map((_, i) => g.links['' + base + i]);
      for (let j = 0; j < routes.length; j++) {
        const r = routes[j];
        if (!r || !r.locked) continue;
        b.c.save();
        b.c.beginPath();
        for (const [u, v] of r.points) {
          if (u > x + 540) break;
          b.c.lineTo(u, v);
        }
        b.c.setLineDash([16, 15]);
        b.fill(null, ink + 'bd', 8);
        b.fill(null, colors[j], 4);
        b.c.restore();
      }
      const xx = x - 92;
      b.line([xx, y - 265, xx, y], ink, 10);
      b.line([xx, y - 265, xx, y], '#bb7540', 5);
      for (let j = 0; j < 3; j++) {
        if (!routes[j]) continue;
        const dy = y - 242 + (j - base) * 40,
          active = j === chosen,
          color = colors[j];
        const label = (j === base ? '→ ' : j < base ? '↑ ' : '↓ ') + list[j];
        const width = max(140, label.length * 11.2 + 20);
        b.box(xx - width / 2, dy - 18, width, 36, 8, active ? color : ink, active ? ink : color, 3);
        b.text(label, xx, dy + 1, 20, active ? ink : color);
      }
    }
  }
  Object.assign(Z, { drawScenery, landscapeRail, drawJunction, thresholds });
})();
