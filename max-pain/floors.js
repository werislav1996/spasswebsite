'use strict';
(() => {
  // MP_FLOORS. All detail is baked once into the existing floor colour map.
  // Units here are texture pixels. Each repeat spans whole tiles in the plan.
  window.Pain.floorDetail = function (g, m, density, pitch) {
    const w = g.canvas.width,
      h = g.canvas.height;
    const px = (x) => (x + m.w) * density;
    const py = (z) => (z + m.l) * density;
    const random = Pain.surfaces.rng(Math.imul(m.index + 17, 0x9e3779b1));
    const repeats = new Map();
    function repeat(key, width, height, draw) {
      if (repeats.has(key)) return repeats.get(key);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
      const c = canvas.getContext('2d');
      c.scale(canvas.width / width, canvas.height / height);
      draw(c, width, height);
      const pattern = g.createPattern(canvas, 'repeat');
      // Rounding the canvas to integral pixels must not move a joint after
      // twenty rows. Restore the fractional pitch of floorMap's underlay.
      pattern.setTransform(new DOMMatrix().scale(width / canvas.width, height / canvas.height));
      repeats.set(key, pattern);
      return pattern;
    }
    // Seamless value noise at three physical scales. Write the small swatch
    // directly, with no readback or pixel loop over the complete level.
    const mineral = repeat('mineral', 256, 256, (c) => {
      const image = c.createImageData(256, 256),
        data = image.data;
      const sum = new Float32Array(256 * 256);
      for (const span of [32, 8, 2]) {
        const n = 256 / span;
        const field = new Float32Array(n * n);
        for (let i = 0; i < field.length; i++) field[i] = random() - 0.5;
        for (let y = 0; y < 256; y++) {
          const row = Math.floor(y / span) * n,
            next = (row + n) % field.length,
            fy = (y % span) / span;
          for (let x = 0; x < 256; x++) {
            const i = Math.floor(x / span),
              j = (i + 1) % n,
              fx = (x % span) / span;
            const a = field[row + i] * (1 - fx) + field[row + j] * fx;
            const b = field[next + i] * (1 - fx) + field[next + j] * fx;
            sum[256 * y + x] += a * (1 - fy) + b * fy;
          }
        }
      }
      for (let i = 0; i < sum.length; i++) {
        const value = sum[i] + (random() - 0.51) * 0.82;
        data[i * 4] = value > 0 ? 194 : 7;
        data[i * 4 + 1] = value > 0 ? 197 : 14;
        data[i * 4 + 2] = value > 0 ? 188 : 22;
        data[i * 4 + 3] = value > 0 ? 72 * value : -168 * value;
      }
      c.putImageData(image, 0, 0);
    });
    // Grain bends around the knot within a board. The ends and the thin
    // shadow of the bevel follow the original three-row stagger exactly.
    function timber(width, height) {
      return repeat('oak' + height, width * 4, height * 12, (c) => {
        for (let row = 0; row < 12; row++) {
          const y = row * height;
          for (let i = -1; i < 4; i++) {
            const x = width * (i + (row % 3) / 3);
            const knot = 0.26 + random() * 0.46;
            const center = 0.31 + random() * 0.38;
            const wave = 0.07 + random() * 0.16;
            const rise = random() * 0.065 - 0.032;
            c.fillStyle = random() < 0.5 ? '#ea974b21' : '#25141d30';
            c.fillRect(x, y, width, height);
            for (let j = 1; j < 8; j++) {
              const at = (j - random() * 0.35) / 8;
              const off = Math.sign(at - center) * Math.max(0, 1 - 3.1 * Math.abs(at - center));
              const before = y + at * height;
              const mid = before + height * off * wave;
              c.beginPath();
              c.moveTo(x, before);
              c.bezierCurveTo(
                x + width * 0.22,
                before,
                x + width * (knot - 0.09),
                mid,
                x + width * knot,
                mid,
              );
              c.bezierCurveTo(
                x + width * (knot + 0.08),
                mid,
                x + width * 0.83,
                before,
                x + width,
                before + height * rise,
              );
              c.lineWidth = 0.42 + random() * 0.54;
              c.strokeStyle = j % 3 ? '#1b0e1863' : '#ffc37952';
              c.stroke();
            }
            if (wave > 0.158) {
              c.beginPath();
              c.ellipse(
                x + knot * width,
                y + center * height,
                width * 0.061,
                height * 0.082,
                rise,
                0,
                Math.PI * 2,
              );
              c.fillStyle = '#2e151a98';
              c.fill();
            }
            c.fillStyle = '#170f17b3';
            c.fillRect(x, y + height - 1.12, width, 1.12);
            c.fillRect(x, y, 1.12, height);
            c.fillStyle = '#ffcf8a60';
            c.fillRect(x + 1.4, y + 0.15, width - 2.5, 0.7);
          }
        }
      });
    }
    // Fine threads over a larger woven lozenge remain visible at
    // oblique camera angles, leaving the original gold borders unobscured.
    function carpet() {
      return repeat('weave', 84, 84, (c) => {
        for (let i = 0; i < 84; i += 2) {
          c.fillStyle = i % 4 ? '#210c1d45' : '#ffb16e23';
          c.fillRect(0, i, 84, 0.97);
          c.fillStyle = '#2d101a39';
          c.fillRect(i, 0, 0.85, 84);
        }
        for (let y = 0; y <= 84; y += 21)
          for (let x = y % 42 ? 21 : 0; x <= 84; x += 42) {
            c.save();
            c.translate(x, y);
            c.rotate(Math.PI / 4);
            c.strokeStyle = '#ff975327';
            c.lineWidth = 1.48;
            c.strokeRect(-12.7, -12.7, 25.4, 25.4);
            c.strokeStyle = '#280f1b60';
            c.strokeRect(-9.2, -9.2, 18.4, 18.4);
            c.fillStyle = '#d3985350';
            c.fillRect(-2.46, -2.46, 4.92, 4.92);
            c.restore();
          }
        for (let i = 0; i < 430; i++) {
          c.fillStyle = i % 2 ? '#ffb96845' : '#160d1d68';
          c.fillRect(random() * 84, random() * 84, 0.92 + random() * 2.5, 0.97);
        }
      });
    }
    function tread() {
      return repeat('tread', 16, 16, (c) => {
        c.fillStyle = '#17273555';
        c.fillRect(0, 0, 16, 16);
        for (let i = 0; i < 4; i++) {
          c.save();
          c.translate(4 + (i % 2) * 8, i < 2 ? 4 : 12);
          c.rotate(i === 1 || i === 2 ? 0.68 : -0.68);
          c.fillStyle = '#080e1c99';
          c.fillRect(-3.19, -0.84, 6.38, 2.42);
          c.fillStyle = '#c1d7d959';
          c.fillRect(-3.11, -1.09, 6.22, 1.1);
          c.restore();
        }
      });
    }
    // Diner has small green corner inserts. Marble and freezer panels have
    // hairline veins. Only the bevels are shared with polished ceramics.
    function slab(type, size) {
      return repeat(type + size, size * 6, size * 6, (c, width, height) => {
        const cement = type === 'cement';
        const mosaic = type === 'mosaic';
        const veined = type === 'marble' || type === 'frost';
        for (let j = 0; j < 6; j++)
          for (let i = 0; i < 6; i++) {
            const x = i * size,
              y = j * size;
            if (mosaic) {
              c.fillStyle = random() < 0.27 ? '#6687884d' : '#b7a48442';
              c.fillRect(x, y, size, size);
            }
            c.fillStyle = cement ? '#060d1993' : '#10182694';
            c.fillRect(x, y, size, 1.26);
            c.fillRect(x, y, 1.26, size);
            c.fillStyle = cement ? '#bbc5bc56' : '#f0ebce54';
            c.fillRect(x + 1.3, y + 1.4, size - 2.1, 0.79);
            c.fillRect(x + 1.3, y + 1.4, 0.71, size - 2.1);
            if ((veined && random() < 0.78) || (cement && random() < 0.39)) {
              c.save();
              c.translate(x + size / 2, y + size / 2);
              c.rotate((Math.floor(random() * 4) * Math.PI) / 2);
              c.translate(-size / 2, -size / 2);
              c.beginPath();
              let t = size * (0.06 + random() * 0.88);
              const rate = (0.5 * size - t) * (veined ? 1.26 : 0.8);
              c.moveTo(0, t);
              for (let step = 1; step <= 14; step++) {
                t += rate / 10 + (random() - 0.5) * size * (cement ? 0.21 : 0.139);
                if (t < 0 || t > size) break;
                c.lineTo((step / 14) * size, t);
              }
              c.strokeStyle = cement ? '#040d146b' : '#aec6c835';
              c.lineWidth = cement ? 1.37 : 0.77;
              c.stroke();
              c.strokeStyle = cement ? '#050c1126' : '#ccddec10';
              c.lineWidth = 3.8;
              c.stroke();
              c.restore();
            }
            if (cement || mosaic)
              for (let n = 0; n < size; n++) {
                c.fillStyle = n % 3 ? '#030d183f' : '#ead5ab47';
                c.fillRect(
                  x + random() * size,
                  y + random() * size,
                  0.5 + random() * 1.83,
                  0.6 + random() * 1.64,
                );
              }
          }
        if (mosaic)
          for (let y = 0; y <= height + 0.1; y += size)
            for (let x = 0; x <= width + 0.1; x += size) {
              c.save();
              c.translate(x + 0.53, y + 0.53);
              c.rotate(Math.PI / 4);
              c.fillStyle = '#dfbd8a9c';
              c.fillRect(-4.45, -4.45, 8.9, 8.9);
              c.fillStyle = '#0c2c32e6';
              c.fillRect(-3.45, -3.45, 6.9, 6.9);
              c.restore();
            }
      });
    }

    const rectangles = m.zones.map((z) => ({
      x: px(z.left),
      y: py(-z.end),
      w: (z.right - z.left) * density,
      h: (z.end - z.start) * density,
      type: z.finish,
    }));
    const traffic = m.theme === 'park' || m.theme === 'garage';
    const industrial = traffic || m.theme === 'depot';
    const base = [
      'wood',
      'cement',
      'mosaic',
      'tile',
      'wood',
      'disco',
      'cement',
      'frost',
      'cement',
      'marble',
      'tile',
      'marble',
    ][m.index];
    pitch ??= [0.28, 2, 0.68, 1, 0.48, 0.9, 2, 1.2, 1.5, 0.86, 1, 1][m.index] * density;
    const exclude = (x, y, width, height) => {
      g.beginPath();
      g.rect(0, 0, w, h);
      g.rect(x, y, width, height);
      g.clip('evenodd');
    };
    function surface(area, index) {
      const { x, y, w: width, h: height, type } = area;
      g.save();
      // In overlapping zones, the later finish wins, as in floorMap.
      for (let j = index + 1; j < rectangles.length; j++) {
        const r = rectangles[j];
        if (r.x < x + width && r.x + r.w > x && r.y < y + height && r.y + r.h > y)
          exclude(r.x, r.y, r.w, r.h);
      }
      g.translate(x, y);
      const walkway = type === 'runner' && ['metro', 'depot', 'roof'].includes(m.theme);
      const textile = type === 'rug' || (type === 'runner' && !walkway);
      const size = index < 0 ? pitch : (type === 'tile' ? 0.4 : 0.64) * density;
      if (type === 'wood')
        g.fillStyle = index < 0 ? timber(pitch * 6, pitch) : timber(1.92 * density, 0.23 * density);
      else if (walkway || (m.theme === 'roof' && type === 'hazard')) g.fillStyle = tread();
      else if (textile) g.fillStyle = carpet();
      else g.fillStyle = slab(type === 'hazard' ? 'cement' : type, type === 'hazard' ? 1.5 * density : size);
      if (type === 'mosaic') {
        const join = py(-27);
        const pattern = g.fillStyle;
        g.fillStyle = slab('cement', size);
        g.fillRect(0, 0, width, join);
        g.fillStyle = pattern;
        g.fillRect(0, join, width, height - join);
      } else g.fillRect(0, 0, width, height);
      g.fillStyle = mineral;
      g.globalAlpha =
        type === 'cement' || type === 'hazard' ? 0.66 : textile ? 0.22 : type === 'wood' ? 0.32 : 0.45;
      g.fillRect(0, 0, width, height);
      g.restore();
    }

    // Worn paint and iron gratings are floor finishes, not obstacles.
    // Keep dimensions in metres here to match the loading bays and doors.
    function stripe(x, z, length, angle = 0, hatched = false) {
      g.save();
      g.translate(x, z);
      g.rotate(angle);
      const depth = hatched ? 0.235 : 0.111;
      g.beginPath();
      g.rect(-length / 2, -depth / 2, length, depth);
      g.clip();
      g.fillStyle = hatched ? '#111b22cf' : '#e7ae50bb';
      g.fillRect(-length / 2, -depth / 2, length, depth);
      if (hatched) {
        g.transform(1, 0, -0.77, 1, 0, 0);
        g.fillStyle = '#dc9f42d4';
        for (let i = -length / 2 - 0.31; i < length / 2 + 0.2; i += 0.55)
          g.fillRect(i, -depth / 2, 0.257, depth);
      }
      g.fillStyle = '#2a313e90';
      for (let i = 0; i < length * 13; i++)
        g.fillRect(
          (random() - 0.5) * length,
          (random() - 0.6) * depth,
          0.028 + random() * 0.116,
          0.018 + random() * 0.047,
        );
      g.restore();
    }
    function drain(x, z, length, angle = 0) {
      g.save();
      g.translate(x, z);
      g.rotate(angle);
      g.fillStyle = '#141a22';
      g.fillRect(-length / 2, -0.16, length, 0.32);
      g.fillStyle = '#788283';
      g.fillRect(-length / 2 + 0.028, -0.138, length - 0.056, 0.276);
      g.fillStyle = '#13202c';
      for (let i = -length / 2 + 0.088; i < length / 2 - 0.09; i += 0.108)
        g.fillRect(i, -0.103, 0.063, 0.206);
      g.fillStyle = '#d5d8c876';
      g.fillRect(-length / 2, -0.147, length, 0.028);
      g.restore();
    }
    function concrete() {
      // Scuffs from scrubbing the bays are broad, curved and soft. Neither
      // tyre clue gets a second set of directional tracks.
      for (let i = 0; i < m.l * 0.79; i++) {
        const x = (random() - 0.5) * 2 * m.w,
          z = -random() * m.l;
        if (m.zones.some((r) => r.left < x && x < r.right && -z > r.start && -z < r.end)) continue;
        const phase = random() * Math.PI * 2,
          span = random() + 0.43;
        const r = 0.41 + random() * 1.12;
        for (let j = 0; j < 6; j++) {
          g.beginPath();
          g.arc(x, z, r + 0.024 * j, phase + random() * 0.22, phase + span + random() * 0.24);
          g.strokeStyle = j === 5 ? '#d6c4a323' : '#080a144b';
          g.lineWidth = random() * 0.026 + 0.011;
          g.stroke();
        }
      }
      for (const b of m.blocks) {
        if (b.kind !== 'pillar' || b.hp || b.gone) continue;
        const dx = b.w / 2 + 0.37,
          dz = b.d / 2 + 0.37;
        for (const s of [-1, 1])
          for (const t of [-1, 1]) {
            stripe(b.x + s * (dx - 0.21), b.z + t * dz, 0.54);
            stripe(b.x + s * dx, b.z + t * (dz - 0.21), 0.54, Math.PI / 2);
          }
      }
      for (const door of m.doors) {
        stripe(door.x, door.z + 0.598, door.w, 0, true);
        if (door.style === 'roller') drain(door.x, door.z + 1.057, door.w * 0.85);
      }
      if (m.theme === 'depot') {
        // Painted pallet bays flank the manifest desk. Their open ends
        // face the aisle and stay visible when a crate is destroyed.
        for (const [x, z] of [
          [-6, -8],
          [4.64, -6.12],
          [4, -20],
          [7, -26],
        ]) {
          stripe(x, z - 1.91, 3.369);
          for (const side of [-1, 1]) {
            stripe(x + side * 1.644, z, 3.874, Math.PI / 2);
            stripe(x + side * 1.236, z + 1.9, 0.93);
          }
        }
        for (const z of [-37.42, -41.35, -53.78]) stripe(0, z, 5.31, 0, true);
      } else if (m.theme === 'garage') {
        drain(2.214, -5.26, 3.69, Math.PI / 2);
      }
    }
    function wallFeet() {
      const fade = g.createLinearGradient(0, 0, 0, 0.49);
      fade.addColorStop(0, '#050811a8');
      fade.addColorStop(0.38, '#0b0e1838');
      fade.addColorStop(1, '#0b0e1800');
      for (const b of m.blocks) {
        if (!['wall', 'pillar'].includes(b.kind) || b.trainZ !== undefined || b.overhead || b.gone || b.hp)
          continue;
        g.save();
        g.translate(b.x, b.z);
        g.fillStyle = fade;
        for (let i = 0; i < 4; i++) {
          const run = i % 2 ? b.d : b.w,
            edge = (i % 2 ? b.w : b.d) / 2;
          g.translate(0, edge);
          g.fillRect(-run / 2, 0, run, 0.49);
          g.translate(0, -edge);
          g.rotate(Math.PI / 2);
        }
        g.restore();
      }
    }

    g.save();
    // Do not put chips, skid marks or seams on either clue's actual tread.
    for (const item of m.items)
      if (item.profile) {
        const car = m.blocks[item.mount];
        const { sign, wheelX, wheelZ, length } = item.profile;
        const depth = length + 0.53;
        for (const side of [-1, 1])
          exclude(
            px(car.x + side * wheelX - 0.18),
            py(car.z + sign * wheelZ + Math.min(0, sign * depth)),
            0.36 * density,
            depth * density,
          );
      }
    surface({ x: 0, y: 0, w, h, type: base }, -1);
    rectangles.forEach(surface);
    g.translate(px(0), py(0));
    g.scale(density, density);
    if (industrial) concrete();
    if (m.theme === 'diner') {
      drain(-2.13, -5.31, 2.344);
      drain(6.64, -23.39, 1.51);
    } else if (m.theme === 'hq') {
      drain(-6.37, -40.27, 2.38);
      drain(7.54, -39.14, 2.14);
    } else if (m.theme === 'metro') {
      // The tactile platform edge runs beside the real train opening.
      for (const z of [-13.21, -17.07, -20.93, -24.79, -28.65]) stripe(3.607, z, 3.71, Math.PI / 2);
    }
    // MP_APPROACH. Paint the tested launch distance for this particular obstacle.
    for (const obstacle of m.blocks) {
      if (!obstacle.vault) continue;
      const x = obstacle.x,
        z = obstacle.z + obstacle.takeoff;
      const span = Math.min(obstacle.w, 2.2);
      stripe(x, z, span);
      for (const side of [-1, 1]) {
        stripe(x + side * (span / 2 - 0.04), z - 0.19, 0.44, Math.PI / 2);
        stripe(x + side * 0.165, z - 0.39, 0.44, side * 0.56);
      }
      if (obstacle.kind === 'pallet') {
        for (const edge of [-1, 1]) stripe(x, obstacle.z + edge * 0.61, obstacle.w + 0.33, 0, true);
      }
    }
    if (m.theme === 'diner') {
      // Twin marks from a dolly. The kitchen route hugs the right side of
      // the dining room, away from the booths and the cross-dive lane.
      for (const lane of [-0.236, 0.236]) {
        g.save();
        g.translate(lane, 0);
        g.strokeStyle = '#231a164a';
        g.lineWidth = 0.069;
        g.beginPath();
        g.moveTo(6.7, -25.7);
        g.lineTo(6.7, -19.6);
        g.bezierCurveTo(6.7, -18.3, 4.24, -18.65, 4.24, -16.46);
        g.lineTo(4.24, -13.5);
        g.bezierCurveTo(4.24, -11.6, 2.64, -11.1, 2.64, -9.5);
        g.bezierCurveTo(2.64, -7.3, 1.2, -5.5, -1.67, -5.5);
        g.moveTo(6.7, -26.4);
        g.lineTo(6.7, -32.52);
        g.stroke();
        g.restore();
      }
      drain(6.87, -27.04, 2.9);
      stripe(6.92, -27.53, 2.79, 0, true);
    }
    if (m.theme === 'roof') {
      for (const x of [-7.75, 0, 6.62]) stripe(x, -45, x === 0 ? 5.12 : 3.2, 0, true);
    }
    wallFeet();
    g.restore();
  };
})();
