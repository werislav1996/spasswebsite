// Zerstörbare Leuchten und Instrumente. Jede Gruppe verwendet einen gemeinsamen Instanzpuffer.
(() => {
  'use strict';
  const M = globalThis.MIA,
    T = THREE;
  function fascia(lamp, broken, ink, mapId) {
    const c = document.createElement('canvas');
    c.width = lamp ? 128 : 320;
    c.height = lamp ? 256 : 184;
    const g = c.getContext('2d'),
      w = c.width,
      h = c.height;
    const rect = (x, y, a, b, color) => {
      g.fillStyle = color;
      g.fillRect(x, y, a, b);
    };
    const line = (points, color, size = 2) => {
      g.beginPath();
      g.strokeStyle = color;
      g.lineWidth = size;
      points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    };
    rect(0, 0, w, h, '#0a111b');
    const metal = g.createLinearGradient(0, 0, 0, h);
    for (const [p, col] of [
      [0, '#e2eaee'],
      [0.06, '#52667a'],
      [0.54, '#283442'],
      [0.9, '#384652'],
      [1, '#111a21'],
    ])
      metal.addColorStop(p, col);
    rect(3, 3, w - 6, h - 6, metal);
    rect(13, 15, w - 26, h - 30, '#020911');
    for (const x of [8, w - 8])
      for (const y of [10, h - 10]) {
        g.beginPath();
        g.arc(x, y, 4, 0, Math.PI * 2);
        g.fillStyle = '#161c20';
        g.fill();
        line(
          [
            [x - 2, y + 2],
            [x + 2, y - 2],
          ],
          '#87949f',
          1.6,
        );
      }
    if (broken) {
      for (let x = 20; x < w - 20; x += 11) rect(x, 20, 5, h - 40, '#1c2530');
      for (let y = 34; y < h - 30; y += 26)
        line(
          [
            [19, y],
            [w - 48, y],
            [w - 37, y + 9],
            [w - 22, y + 9],
          ],
          '#624535',
          4,
        );
      for (let j = 0; j < 12; j++) {
        const a = j * 2.4,
          cx = w * 0.46,
          cy = h * 0.51;
        const tip = [cx + Math.cos(a) * w * 0.44, cy + Math.sin(a) * h * 0.43];
        line(
          [[cx, cy], [tip[0] * 0.57 + cx * 0.43 + 5, tip[1] * 0.57 + cy * 0.43], tip],
          j % 2 ? '#02050a' : '#79858c',
          j % 2 ? 8 : 1.6,
        );
      }
      for (const [x, y] of [
        [w * 0.48, h * 0.52],
        [w * 0.65, h * 0.4],
        [w * 0.36, h * 0.31],
      ]) {
        g.beginPath();
        g.arc(x, y, lamp ? 17 : 26, 0, Math.PI * 2);
        g.fillStyle = '#04080c';
        g.fill();
      }
      rect(21, h - 26, 8, 5, '#b53e12');
    } else if (lamp) {
      g.shadowBlur = 12;
      g.shadowColor = ink;
      for (let i = 0; i < 4; i++) {
        const y = 27 + 51 * i;
        rect(23, y, 82, 40, ink);
        rect(30, y + 5, 68, 26, '#fff9cb');
      }
      g.shadowBlur = 0;
      for (let x of [35, 86]) {
        rect(x, 17, 6, h - 34, '#21303b');
        rect(x, 17, 2, h - 34, '#8d9aa3');
      }
    } else {
      rect(20, 21, 280, 142, '#07121c');
      for (let x = 23; x < 301; x += 20) rect(x, 24, 1, 128, '#284053');
      for (let y = 26; y < 160; y += 18) rect(21, y, 278, 1, '#284053');
      g.font = 'bold 19px monospace';
      g.fillStyle = ink;
      g.fillText(
        ['O2 / DIVIDE', 'VESPER', 'FURNACE', 'SKYLINK', 'POLAR', 'CISTERN', 'PLASMA', 'OUTPOST', 'DOCK'][mapId],
        33,
        49,
      );
      for (let j = 0; j < 21; j++) rect(33 + j * 8, 134, 5, j % 5 ? 8 : 14, ink);
      const wave = [];
      for (let j = 0; j <= 43; j++)
        wave.push([
          33 + j * 4,
          89 + 13 * Math.sin(j * 0.52 + mapId) + 7 * Math.cos(j * 0.34) + (j === 17 ? 22 : 0),
        ]);
      g.shadowColor = ink;
      g.shadowBlur = 6;
      line(wave, ink, 3);
      for (let i = 0; i < 10; i++) rect(240, 37 + i * 11, 39, 7, i < 2 ? '#414452' : ink);
      g.shadowBlur = 0;
      rect(216, 27, 3, 124, '#657379');
    }
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    return new T.MeshBasicMaterial({ map: tex });
  }
  M.decorView = (scene, map, game, settings) => {
    const fixtures = game ? game.fixtures : M.fixtures(map);
    const unit = new T.BoxGeometry(1, 1, 1),
      face = new T.PlaneGeometry(1, 1),
      temp = new T.Object3D();
    const frames = new T.InstancedMesh(
      unit,
      new T.MeshStandardMaterial({ color: 0x1d2633, metalness: 0.36, roughness: 0.48 }),
      fixtures.length,
    );
    scene.add(frames);
    const displays = [];
    fixtures.forEach((f, i) => {
      temp.rotation.set(0, Math.atan2(f.nx, f.nz), 0);
      temp.position.set(f.x + 0.062 * f.nx, f.y, f.z + 0.062 * f.nz);
      temp.scale.set(f.w + 0.025, f.h + 0.025, 0.136);
      temp.updateMatrix();
      frames.setMatrixAt(i, temp.matrix);
    });
    for (const lamp of [false, true]) {
      const group = fixtures.filter((f) => f.lamp === lamp);
      if (!group.length) continue;
      const layer = (broken) => {
        const skin = fascia(lamp, broken, '#' + group[0].color.toString(16).padStart(6, '0'), map.id);
        const batch = new T.InstancedMesh(face, skin, group.length);
        batch.frustumCulled = false;
        scene.add(batch);
        return batch;
      };
      const on = layer(false),
        off = layer(true);
      for (const f of group) {
        temp.rotation.set(0, Math.atan2(f.nx, f.nz), 0);
        temp.position.set(f.x + 0.133 * f.nx, f.y, f.z + 0.133 * f.nz);
        temp.scale.set(f.w, f.h, 1);
        temp.updateMatrix();
        displays.push({ f, on, off, matrix: temp.matrix.clone(), last: false });
      }
    }
    const groups = new Set(displays.flatMap((d) => [d.on, d.off]));
    function refresh() {
      for (const batch of groups) batch.count = 0;
      for (const d of displays) {
        const batch = d.f.broken ? d.off : d.on;
        d.last = d.f.broken;
        batch.setMatrixAt(batch.count++, d.matrix);
      }
      for (const batch of groups) batch.instanceMatrix.needsUpdate = true;
    }
    refresh();
    if (!game) return;
    const count = settings.detail === 0 ? 5 : 10;
    const chips = new T.InstancedMesh(
      new T.TetrahedronGeometry(1),
      new T.MeshStandardMaterial({
        color: 0x95d1db,
        roughness: 0.26,
        metalness: 0.42,
        emissive: 0x132435,
      }),
      count * fixtures.length,
    );
    chips.frustumCulled = false;
    chips.count = 0;
    scene.add(chips);
    return () => {
      let n = 0,
        changed = false;
      for (const d of displays) {
        const f = d.f;
        if (d.last !== f.broken) changed = true;
        if (!f.broken) continue;
        const t = game.time - f.brokenAt;
        if (t > 0.64) continue;
        for (let j = 0; j < count; j++) {
          const dx = Math.sin(3.41 * j + 1) * (0.18 + t * 1.6);
          const dz = 0.15 + t * (0.8 + 0.31 * (j % 5));
          const dy = Math.cos(j * 1.7) * 0.25 + t * (j % 4) * 1.2 - 9 * t * t;
          const size = (0.05 + 0.017 * (j % 4)) * Math.min(1, (0.64 - t) * 6);
          temp.position.set(f.x + f.nx * dz + f.nz * dx, f.y + dy, f.z + f.nz * dz - f.nx * dx);
          temp.rotation.set(j + t * 11, j * 0.9 - t * 9, j * 0.35 + t * 18);
          temp.scale.set(size, size * 0.56, size * 0.27);
          temp.updateMatrix();
          chips.setMatrixAt(n++, temp.matrix);
        }
      }
      chips.count = n;
      if (n) chips.instanceMatrix.needsUpdate = true;
      if (changed) refresh();
    };
  };
})();
