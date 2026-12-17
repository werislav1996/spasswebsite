'use strict';
(() => {
  const { clamp, missions, dist } = ST;
  const routes = [
    [0, 25, -8],
    [0, -40, -23],
    [0, 0, 0],
    [0, 43, 12],
    [0, -32, 8],
    [0, 31, 58],
    [0, -22, -60],
    [0, 35, 0],
  ];
  const layouts = [
    [
      [-26, 8, 12, 12],
      [24, -16, 12, 14],
      [-17, -25, 5, 5],
      [28, 18, 7, 7],
    ],
    [
      [-25, -18, 7, 7],
      [25, 18, 7, 7],
      [-25, 18, 7, 7],
      [25, -18, 7, 7],
    ],
    [
      [-18, -17, 5, 5],
      [18, -17, 5, 5],
      [-18, 8, 5, 5],
      [18, 8, 5, 5],
      [32, 0, 4, 4],
      [-32, 0, 4, 4],
    ],
    [
      [-26, 0, 11, 23],
      [22, 18, 14, 8],
      [26, -20, 12, 11],
      [-10, 24, 6, 6],
    ],
    [
      [-29, 8, 8, 8],
      [20, -24, 9, 10],
      [30, 12, 5, 5],
    ],
    [
      [-20, -16, 11, 6],
      [17, 8, 7, 14],
      [-22, 18, 7, 10],
      [28, -20, 7, 6],
    ],
    [
      [-18, 12, 8, 23],
      [24, -4, 10, 26],
      [-25, -21, 11, 7],
    ],
    [
      [-28, 0, 8, 8],
      [28, 0, 8, 8],
      [-14, 21, 5, 5],
      [14, -21, 5, 5],
    ],
  ];
  const secrets = [
    [
      'Die Notreserve',
      'Laras Laborbericht',
      'Der Prototyp verschiesst Kalorien. Der Rückstoss entspricht drei Sonntagsbraten.',
    ],
    ['Martins Denkmal', 'Ehrenurkunde', 'Für aussergewöhnliche Tapferkeit am Selbstbedienungsbuffet.'],
    ['Die Burgerdisco', 'Tanzverbot', 'Die Patties haben den Rhythmus im Blut. Und etwas zu viel Senf.'],
    ['Das Bettenlager', 'Schlafprotokoll', 'Testperson Ted bevorzugte den Karton, in dem die Betten geliefert wurden.'],
    [
      'Das falsche Frühstück',
      'Feindbefehl',
      'Die königliche Leibwache verteidigt die letzte Dose mit ihrem Mindesthaltbarkeitsdatum.',
    ],
  ];
  function level(id) {
    const m = missions[id],
      floors = [],
      blocks = [],
      rooms = [],
      items = [],
      links = [],
      centres = [];
    const rect = (x, z, w, d) => ({ x, z, w, d });
    const item = (x, z, k, g = -1) => items.push({ x, z, k, g, key: items.length });
    for (let i = 0; i < 3; i++) {
      const x = routes[id][i],
        z = -132 * i,
        w = 96 + 8 * ((i + id) % 3),
        c = { x, z, w, d: 96, i };
      centres.push(c);
      floors.push(c);
      if (i) {
        const gate = { ...rect((x + centres[i - 1].x) / 2, z + 66, id === 1 ? 13 : 20, 40), link: i };
        links.push(gate);
        floors.push(gate);
        item(gate.x - 3, gate.z, 10);
        item(gate.x + 3, gate.z, ((id + i) % 7) + 3);
      }
      const layout = layouts[(id + (i === 1 ? 3 : i === 2 ? 5 : 0)) % 8];
      for (const [lx, lz, a, b] of layout) {
        const x1 = x + lx * (id % 2 && i === 1 ? -1 : 1);
        blocks.push({
          ...rect(x1, z + lz, a, b),
          h: (Math.max(a, b) > 9 ? 9 : 6 + ((id + i) % 6)) * (id === 7 ? 1.45 : 1),
          kind: id,
          i,
        });
      }
      for (const sign of [-1, 1]) {
        if (id === 3) blocks.push({ ...rect(x + sign * 38, z - 41, 20, 6), h: 8, i, diner: true });
        if (id === 7) blocks.push({ ...rect(x + sign * 39, z - 37, 10, 10), h: 23, i });
      }
      for (let j = 0; j < 8; j++) {
        const a = ((j + 0.5) * Math.PI) / 4;
        item(
          x + Math.cos(a) * 38,
          z + Math.sin(a) * 38,
          [0, 10, 2, 3 + ((id + i) % 7), 0, 10, 2, 3 + ((id + i + 4) % 7)][j],
        );
      }
      item(x, z + 20, -1, m.loot[i]);
      item(x + 5, z + 25, 10);
      for (const side of [-1, 1]) {
        if (rooms.length === 5) break;
        const rz = z + (((id * 7 + i * 4) % 3) - 1) * side * 24,
          rx = x + (side * w) / 2;
        const r = {
          ...rect(rx + side * 8, rz, 18, 16),
          door: { x: rx, z: rz },
          side,
          id: rooms.length,
          i,
          open: false,
          found: false,
        };
        rooms.push(r);
      }
    }
    const inside = (a, x, z, r = 0) => Math.abs(x - a.x) <= a.w / 2 + r && Math.abs(z - a.z) <= a.d / 2 + r;
    function legal(x, z, r = 0, cleared = 3, fly = false) {
      const pad = Math.min(0.45, r);
      const zone = floors.find((a) => inside(a, x, z, -pad) && (a.link || a.i || 0) <= cleared);
      if (!zone) {
        if (
          !rooms.some(
            (a) =>
              a.open && inside(a, x, z, -pad) && (Math.abs(x - a.door.x) > 1 + pad || Math.abs(z - a.z) < 2.9 - pad),
          )
        )
          return false;
      }
      return fly || !blocks.some((b) => inside(b, x, z, r));
    }
    // Parametric intersection with horizontal slabs, shared by shots and line of sight.
    function trace(a, v, max) {
      for (const b of blocks) {
        const dx = v.x || 1e-8,
          dz = v.z || 1e-8,
          dy = v.y || 1e-8;
        const x = (b.x - a.x) / dx,
          z = (b.z - a.z) / dz,
          y = (b.h * 0.5 - a.y) / dy;
        const hx = Math.abs((b.w * 0.5) / dx),
          hz = Math.abs((b.d * 0.5) / dz),
          hy = Math.abs((b.h * 0.5) / dy);
        const lo = Math.max(x - hx, z - hz, y - hy, 0);
        if (lo < max && lo <= Math.min(x + hx, z + hz, y + hy)) max = lo;
      }
      return max;
    }
    return {
      m,
      centres,
      floors,
      links,
      blocks,
      items,
      rooms,
      legal,
      inside,
      trace,
      exit: { x: centres[2].x, z: -305 },
    };
  }
  function move(g, p, dx, dz, r = 0.45, fly = false) {
    const legal = (x, z) => g.map.legal(x, z, r, g.cleared, fly);
    if (legal(p.x + dx, p.z)) p.x += dx;
    if (legal(p.x, p.z + dz)) p.z += dz;
  }
  // One shared flow field per pursuit target. Cells are two world units across.
  function field(g) {
    const c = g.map.centres[g.area],
      n = 61,
      total = n * n,
      grid = new Int16Array(total),
      todo = new Int16Array(total);
    const cell = (p) =>
      clamp(Math.round((p.x - c.x) / 2) + 30, 0, 60) + n * clamp(Math.round((p.z - c.z) / 2) + 30, 0, 60);
    const pos = (i) => ({ x: c.x + ((i % n) - 30) * 2, z: c.z + (((i / n) | 0) - 30) * 2 });
    const nodes = Array.from({ length: total }, (_, i) => pos(i));
    const edges = nodes.map((p, i) =>
      [i - 1, i + 1, i + n, i - n].filter(
        (j) =>
          nodes[j] &&
          dist(p, nodes[j]) < 3 &&
          g.map.legal(nodes[j].x, nodes[j].z, 1.2, g.area) &&
          Math.abs(nodes[j].z - c.z) < 48,
      ),
    );
    let last = -1;
    return (a, p) => {
      let start = cell(p);
      if (last !== start) {
        last = start;
        grid.fill(-1);
        if (!edges[start].length) {
          let best = 1e5;
          nodes.forEach((v, i) => {
            if (edges[i].length && dist(v, p) < best) {
              start = i;
              best = dist(v, p);
            }
          });
        }
        let head = 0,
          end = 1;
        todo[0] = start;
        grid[start] = 0;
        while (head < end) {
          const i = todo[head++];
          for (const j of edges[i])
            if (grid[j] === -1) {
              grid[j] = grid[i] + 1;
              todo[end++] = j;
            }
        }
      }
      const k = cell(a);
      let best = 1e5,
        target = p;
      for (const j of edges[k])
        if (grid[j] >= 0 && grid[j] < best) {
          target = nodes[j];
          best = grid[j];
        }
      return target;
    };
  }
  Object.assign(ST, { level, move, field, secrets });
})();
