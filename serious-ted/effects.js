'use strict';
(() => {
  const T = THREE,
    temp = new T.Object3D(),
    tint = new T.Color(),
    up = new T.Vector3(0, 1, 0),
    dir = new T.Vector3();
  function instances(scene, geometry, material, capacity) {
    const mesh = new T.InstancedMesh(geometry, material, capacity);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    mesh.setColorAt(0, tint.set(0xffffff));
    return {
      mesh,
      clear() {
        mesh.count = 0;
      },
      put(x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, q = null) {
        if (mesh.count >= capacity) return;
        temp.position.set(x, y, z);
        temp.scale.set(w, h, d);
        if (q) temp.quaternion.copy(q);
        else temp.rotation.set(rx, ry, rz, 'YXZ');
        temp.updateMatrix();
        mesh.setMatrixAt(mesh.count, temp.matrix);
        mesh.setColorAt(mesh.count++, tint.set(c));
      },
      finish() {
        mesh.visible = !!mesh.count;
        if (mesh.count) mesh.instanceColor.needsUpdate = mesh.instanceMatrix.needsUpdate = true;
      },
    };
  }
  function effects(scene) {
    const mat = new T.MeshBasicMaterial({ vertexColors: false }),
      lit = new T.MeshLambertMaterial({ flatShading: true });
    const orb = instances(scene, new T.IcosahedronGeometry(1, 1), mat, 640);
    const bits = instances(scene, new T.BoxGeometry(), lit, 850);
    const lines = instances(scene, new T.CylinderGeometry(1, 1, 1, 5), mat, 400);
    const rings = instances(
      scene,
      new T.RingGeometry(0.92, 1, 40),
      new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, opacity: 0.86 }),
      120,
    );
    const shadow = instances(
      scene,
      new T.CircleGeometry(1, 16),
      new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.27 }),
      260,
    );
    // Shared soft glow for plasma, impact sparks and explosions.
    const disk = document.createElement('canvas');
    disk.width = disk.height = 64;
    const ctx = disk.getContext('2d'),
      f = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    f.addColorStop(0, '#fff');
    f.addColorStop(0.25, '#ffffff96');
    f.addColorStop(1, '#ffffff00');
    ctx.fillStyle = f;
    ctx.fillRect(0, 0, 64, 64);
    const shine = instances(
      scene,
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(disk),
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      }),
      170,
    );
    const systems = [orb, bits, lines, rings, shadow, shine],
      pool = Array.from({ length: 820 }, () => ({ t: 0 })),
      q = new T.Quaternion();
    let cursor = 0;
    function add(o, t, c, s, speed = 0, kind = 0) {
      const a = pool[cursor++ % pool.length];
      Object.assign(a, {
        x: o.x,
        y: o.y,
        z: o.z,
        t,
        max: t,
        c,
        s,
        kind,
        vx: (Math.random() - 0.5) * speed,
        vy: Math.random() * speed * 0.79,
        vz: (Math.random() - 0.5) * speed,
      });
      return a;
    }
    function event(k, a, b, c, d) {
      if (k === 'line') Object.assign(add(a, 0.086, c, d, 1, 1), { end: { x: b.x, y: b.y, z: b.z } });
      if (k === 'impact' || k === 'spawn') for (let j = 0; j < 5; j++) add(a, 0.26, b || 0x4fffff, 0.13, 6);
      if (k === 'boom' || k === 'kill') {
        const r = k === 'boom' ? b * 0.57 : a.r * 1.4;
        for (let j = 0; j < 12; j++)
          add(a, 0.35 + Math.random() * 0.51, [0xffc649, 0xff4a10, 0x61404a][j % 3], 0.16 * r, 9 + r * 1.2);
        for (let j = 0; j < 7; j++)
          add(a, 0.29 + j * 0.054, j < 2 ? 0xfff27a : j < 5 ? 0xff7a14 : 0x6a4f52, r * (j < 3 ? 1 : 0.62), r * 2, 2);
      }
    }
    function segment(a, b, r, col) {
      dir.set(b.x - a.x, b.y - a.y, b.z - a.z);
      const len = dir.length();
      if (!len) return;
      q.setFromUnitVectors(up, dir.normalize());
      lines.put((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, r, len, r, col, 0, 0, 0, q);
    }
    function tick(g, dt, t, cam) {
      for (const s of systems) s.clear();
      for (const a of pool) {
        if (a.t <= 0) continue;
        const scale = a.s * (a.t / a.max);
        if (a.kind === 1) segment(a, a.end, scale, a.c);
        else {
          a.x += a.vx * dt;
          a.y += a.vy * dt;
          a.z += a.vz * dt;
          a.vy -= dt * (a.kind ? 2 : 19);
          if (a.kind === 2) {
            orb.put(a.x, a.y, a.z, scale, scale, scale, a.c);
            if (a.c !== 0x6a4f52) shine.put(a.x, a.y, a.z, scale * 6, scale * 6, 1, 0xff7625, 0, 0, 0, cam.quaternion);
          } else bits.put(a.x, a.y, a.z, scale, scale * 2, scale, a.c, t * 6, a.x, t);
        }
        a.t -= dt;
      }
      if (g) {
        for (const a of g.bullets) {
          const near = Math.hypot(a.x - g.p.x, a.y - g.p.y, a.z - g.p.z);
          if (!a.enemy && near < 1.42) continue;
          const r = Math.min(near * 0.105, a.seen ? 0.87 : a.enemy ? 0.31 : a.id === 14 ? 0.56 : 0.24);
          orb.put(a.x, a.y, a.z, r, r, r, a.color);
          if (!a.seen) shine.put(a.x, a.y, a.z, r * 6, r * 6, 1, a.color, 0, 0, 0, cam.quaternion);
          if (near > 4)
            segment(
              a,
              { x: a.x - a.vx * 0.07, y: a.y - a.vy * 0.07, z: a.z - a.vz * 0.07 },
              r * 0.39,
              a.enemy ? 0xffbd13 : a.color,
            );
        }
        for (const a of g.marks) {
          const col = a.friendly ? 0x42ffff : 0xff271b;
          rings.put(a.x, 0.12, a.z, a.r, a.r, 1, col, -Math.PI / 2);
          const size = a.r * Math.min(1, a.t);
          rings.put(a.x, 0.13, a.z, size, size, 1, col, -Math.PI / 2);
          if (a.t < 0.35) lines.put(a.x, 12, a.z, 0.22, 24, 0.22, col);
        }
        for (const e of g.enemies) {
          shadow.put(e.x, 0.079, e.z, e.r * 1.12, e.r, 1, 0x231523, -Math.PI / 2);
          if (e.wind > 0) {
            const r = e.r * (1.2 + Math.sin(t * 24) * 0.18);
            rings.put(e.x, 0.095, e.z, r, r, 1, 0xff371d, -Math.PI / 2);
            orb.put(e.x, e.y + e.r * 1.34, e.z, 0.18, 0.26, 0.18, 0xff3720);
          }
        }
        for (const i of g.map.items) {
          if (i.taken) continue;
          const c = i.k === -1 ? 0xffbf24 : ST.colors[i.k],
            h = 0.83 + 0.18 * Math.sin(i.key + t * 3);
          rings.put(i.x, 0.1, i.z, 1, 1, 1, c, -Math.PI / 2);
          if (i.k <= 1 && i.k >= 0) {
            bits.put(i.x, h, i.z, 0.37, 1.26, 0.34, c, 0, t);
            bits.put(i.x, h, i.z, 1.22, 0.37, 0.34, c, 0, t);
          } else if (i.k === 10) {
            bits.put(i.x, h, i.z, 1.32, 0.81, 0.99, 0x535734, 0, t);
            bits.put(i.x, h + 0.22, i.z, 1.34, 0.14, 1.01, c, 0, t);
          } else if (i.k === -1) {
            rings.put(i.x, 0.11, i.z, 1.32, 1.32, 1, c, -Math.PI / 2);
            if (ST.dist(i, g.p) > 22) lines.put(i.x, 1.8, i.z, 0.019, 3.6, 0.019, c);
          } else {
            orb.put(i.x, h, i.z, 0.52, 0.64, 0.52, c);
            rings.put(i.x, h, i.z, 0.81, 0.81, 1, 0xffefab, 0.25, t);
          }
        }
        const goal = ST.waypoint(g);
        if (goal && !goal.t) {
          rings.put(goal.x, 2.6, goal.z, 2.62, 2.62, 1, 0xffb124, 0, t * 0.4);
          lines.put(goal.x, 9, goal.z, 0.111, 18, 0.111, 0xffdc4a);
        }
      }
      for (const s of systems) s.finish();
    }
    return { tick, event };
  }
  Object.assign(ST, { effects, instances });
})();
