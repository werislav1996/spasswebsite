'use strict';
(() => {
  const T = THREE;
  // Camera-space ejecta never take part in gameplay. Spent cases are detached from
  // the action at its release marker and survive a weapon change.
  const eject = { 1: 0.18, 2: 0.397, 3: 0.23, 4: 0.19, 5: 0.21, 6: 0.1, 8: 0.31, 18: 0.455, 20: 0.477 };
  const fireColours = {
    laser: 0x67ecff,
    plasma: 0x37dcff,
    arc: 0xab81ff,
    frost: 0xbdefff,
    nova: 0xbcff5c,
    swarm: 0x4bffbd,
  };
  // All flares, their hot cores and trailing sparks share one additive draw.
  // The falloff is baked once, including on touch devices and low detail.
  function falloff() {
    const n = 32, data = new Uint8Array(n * n * 4).fill(255);
    for (let i = 0; i < n * n; i++) {
      const x = (i % n + 0.5) / n - 0.5, y = (Math.floor(i / n) + 0.5) / n - 0.5;
      data[i * 4 + 3] = 255 * Math.max(0, 1 - Math.hypot(x, y) * 2) ** 1.55;
    }
    const map = new T.DataTexture(data, n, n);
    map.minFilter = map.magFilter = T.LinearFilter;
    map.needsUpdate = true;
    return map;
  }
  function weaponEffects(scene) {
    const metal = new T.MeshPhongMaterial({ shininess: 45, specular: 0xffefc5 });
    const cases = ST.instances(scene, new T.CylinderGeometry(0.5, 0.5, 1, 10), metal, 48);
    const bases = ST.instances(scene, new T.CylinderGeometry(0.53, 0.53, 1, 10), metal, 48);
    const light = new T.PointLight(0xffb353, 0, 1.12, 1.66);
    scene.add(light);
    const glow = new T.MeshBasicMaterial({ map: falloff(), blending: T.AdditiveBlending, transparent: true, depthWrite: false });
    const bursts = ST.instances(scene, new T.PlaneGeometry(), glow, 96);
    // Render in front of the translucent smoke, with depth testing against the gun.
    bursts.mesh.renderOrder = 4;
    const smoke = ST.plumes(scene, 96);
    const debris = Array.from({ length: 48 }, () => ({ t: 0 })),
      haze = Array.from({ length: 96 }, () => ({ t: 0 }));
    let exhaustAt = -1,
      drawnAfter = 0;
    let ic = 0,
      ih = 0;
    const orientation = new T.Euler(),
      casesQuaternion = new T.Quaternion();
    const tip = new T.Vector3(),
      dir = new T.Vector3(),
      quat = new T.Quaternion();
    function clear() {
      exhaustAt = -1;
      for (const a of debris) a.t = 0;
      for (const a of haze) a.t = 0;
      light.intensity = 0;
    }
    function puff(x, y, z, c, size) {
      const duration = 0.53 + Math.random() * 0.32;
      Object.assign(haze[ih++ % haze.length], {
        x,
        y,
        z,
        c,
        size,
        t: duration,
        duration,
        seed: Math.random() * 24,
        drift: Math.random() - 0.5,
        lift: 0.181 + Math.random() * 0.22,
      });
    }
    function flash(anchor, c, r, age, style, seed) {
      anchor.getWorldPosition(tip);
      anchor.getWorldQuaternion(quat);
      dir.set(0, 0, -1).applyQuaternion(quat);
      const buck = style === 'buck', belt = style === 'belt', energy = !!fireColours[style];
      const duration = buck ? 0.092 : belt ? 0.044 : style === 'auto' ? 0.05 : energy ? 0.079 : 0.067;
      const fade = Math.max(0, 1 - age / duration);
      const k = r * Math.sqrt(fade);
      // A little light reaches back over the barrel band after the core has faded.
      if (k > 0) {
        light.position.copy(tip).addScaledVector(dir, -0.094);
        light.position.y += 0.047;
        light.color.setHex(c);
        light.intensity = Math.max(light.intensity, k * (belt ? 1.36 : 1.14));
      }
      tip.addScaledVector(dir, r * (0.32 + age * 7));
      const { x, y, z } = tip;
      if (k > 0) {
        const jets = buck ? 7 : belt ? 4 : energy ? 6 : style === 'auto' ? 3 : 5;
        const width = buck ? 2.55 : energy ? 2.17 : 1.86;
        bursts.put(x, y, z, k * width, k * 1.77, 1, c);
        bursts.put(x, y, z, k * 0.96, k * 0.9, 1, 0xfff8dd);
        // Seed the shape per shot so the same flame contracts without flicker.
        for (let i = 0; i < jets; i++) {
          const a = seed * 2.4 + i * (Math.PI * 2 / jets);
          const reach = k * (0.44 + 0.13 * Math.sin(i * 13.2 + seed * 5));
          const dx = Math.cos(a) * (buck ? 1.34 : 1), dy = Math.sin(a);
          bursts.put(x + dx * reach, y + dy * reach, z, reach * 2.8, k * (energy ? 0.14 : 0.32), 1, c, 0, 0, a);
        }
      }
      const spark = r * (1 - age / 0.127);
      for (let i = 0; i < (buck ? 6 : 3); i++) {
        const a = seed * 1.87 + i * 2.4, travel = r * (0.51 + age * (4 + 0.53 * i));
        bursts.put(x + Math.cos(a) * travel, y + Math.sin(a) * travel - 1.2 * age * age, z,
          0.37 * spark, 0.096 * spark, 1, energy ? c : 0xffc566, 0, 0, a);
      }
    }
    function tick(gun, g, dt) {
      cases.clear();
      bases.clear();
      bursts.clear();
      smoke.clear();
      const { id, profile, units } = gun.userData,
        style = profile.flash;
      if ((g.drawnAfter || 0) !== drawnAfter) {
        // Discard muzzle light and smoke on holstering. Detached cases keep falling.
        drawnAfter = g.drawnAfter || 0;
        light.intensity = 0;
        for (const a of haze) a.t = 0;
      }
      light.intensity *= Math.exp(-dt * 28);
      if (id === 16 && g.p.weapon === 16 && g.time >= exhaustAt) {
        const rpm = g.p.sawRPM || 0;
        units[0].ports[0].getWorldPosition(tip);
        puff(tip.x, tip.y, tip.z, 0x82919b, 0.051 + rpm * 0.031);
        exhaustAt = g.time + 0.21 - 0.145 * rpm;
      }
      for (const u of units) {
        const { rec, t, age, charge } = ST.weaponAction(g, id, u.side);
        if (id === 16 || !rec || age > rec.length + 0.1 || id !== g.p.weapon) continue;
        if (u.lastRecord !== rec) {
          u.lastRecord = rec;
          u.ejected = false;
          u.lit = 0;
          // The six muzzle anchors use (sin(a), cos(a)). Pick the one passing
          // the upper-left firing station, and keep it for this entire shot.
          if (id === 6) {
            const n = u.muzzles.length;
            const angle = u.nodes.barrels.rotation.z - Math.PI / 4;
            u.rotorPort = (Math.round(angle * n / (2 * Math.PI)) + n) % n;
          }
        }
        if (id === 19 && age < 0.089) {
          u.muzzles[0].getWorldPosition(tip);
          light.position.copy(tip);
          light.color.setHex(0xff7621);
          light.intensity = 0.11 + 0.026 * Math.sin(g.time * 27);
        }
        const len = u.muzzles.length;
        if (style !== 'swing' && style !== 'slash' && style !== 'throw') {
          const shots = id === 2 || id === 23 || id === 24 ? len : 1;
          for (let i = 0; i < shots; i++) {
            const j = id === 6 ? u.rotorPort : shots === 1 ? rec.serial % len : i;
            const since = age - (id === 23 ? rec.length * i * 0.055 : 0);
            if (since < 0) continue;
            const first = !(u.lit & (1 << j)),
              muzzle = u.muzzles[j];
            const c = id === 9 ? [0x2df3ff, 0xff2751, 0xc272ff, 0x99ff5c][j] : fireColours[style] || 0xff952c;
            const size =
              (id === 21
                ? 0.24 + 0.24 * charge
                : id === 7 || id === 14
                  ? 0.366
                  : id === 2
                    ? 0.268
                    : id === 6
                      ? 0.265
                      : (style === 'auto' ? 0.151 : 0.112) + ST.weapons[id].kick * 0.126) * (rec.alt ? 1.25 : 1);
            if ((first || since < 0.127) && id !== 19) flash(muzzle, c, size, first ? 0 : since, style, rec.serial + j);
            if (first) {
              u.lit |= 1 << j;
              muzzle.getWorldPosition(tip);
              let puffs = 1;
              if (id === 19) puffs = 0;
              else if (id === 21) puffs = 2 + Math.round(charge * 4);
              else if (id === 12 || id === 7) puffs = 6;
              else if (id === 2 || id === 18) puffs = 4;
              else if (id === 17 || id === 25) puffs = 3;
              for (let k = 0; k < puffs; k++)
                puff(
                  tip.x,
                  tip.y + 0.011 * k,
                  tip.z - 0.046 * k,
                  id === 12 ? 0xc3efff : k % 2 ? 0x989da2 : 0x656970,
                  id === 6 ? size * (0.35 + 0.16 * (g.p.heat || 0)) : size,
                );
            }
          }
        }
        if (!u.ejected && t >= eject[id]) {
          u.ejected = true;
          for (const port of u.ports) {
            port.getWorldPosition(tip);
            const shell = [2, 3, 18].includes(id);
            Object.assign(debris[ic++ % debris.length], {
              x: tip.x,
              y: tip.y,
              z: tip.z,
              vx: id === 2 ? (port.position.x < 0 ? -1 : 1) * 0.76 : u.side * 1.31,
              vy: 1.3 + Math.random() * 0.42,
              vz: id === 2 ? 0.8 : 0.42,
              t: 1.06,
              r: id === 8 ? 0.048 : shell ? 0.033 : 0.019,
              c: shell ? 0xbc301b : 0xe5b455,
              landed: false,
            });
          }
        }
      }
      for (const a of debris) {
        if (a.t <= 0) continue;
        a.t -= dt;
        a.x += a.vx * dt;
        a.z += a.vz * dt;
        a.y += a.vy * dt - 4.905 * dt * dt;
        a.vy -= 9.81 * dt;
        if (a.y < -1.62 && !a.landed) {
          a.landed = true;
          a.vy = Math.abs(a.vy) * 0.31;
          g.emit('case', a.x);
        }
        cases.put(a.x, a.y, a.z, a.r, a.r * 2.95, a.r, a.c, a.t * 17, a.t * 26, a.t * 13);
        dir
          .set(0, 1, 0)
          .applyQuaternion(casesQuaternion.setFromEuler(orientation.set(a.t * 17, a.t * 26, a.t * 13, 'YXZ')));
        bases.put(
          a.x + dir.x * a.r * 1.34,
          a.y + dir.y * a.r * 1.34,
          a.z + dir.z * a.r * 1.34,
          a.r,
          a.r * 0.42,
          a.r,
          0xffce64,
          0,
          0,
          0,
          casesQuaternion,
        );
      }
      for (const a of haze) {
        if (a.t <= 0) continue;
        a.t -= dt;
        const u = 1 - a.t / a.duration;
        a.y += dt * (a.lift + 0.21 * u);
        a.x += dt * (a.drift * 0.36 + 0.093 * Math.sin(a.seed + u * 5));
        a.z -= dt * (0.215 + 0.44 * (1 - u));
        const size = a.size * (0.35 + 1.99 * Math.sqrt(u));
        smoke.put(
          a.x,
          a.y,
          a.z,
          size,
          size * (1.05 + 0.38 * u),
          a.c,
          0.54 * (1 - u) ** 1.61,
          a.seed + u * 1.6,
          a.drift + u * 0.8,
        );
      }
      cases.finish();
      bases.finish();
      bursts.finish();
      smoke.finish();
    }
    return { clear, tick };
  }
  ST.weaponEffects = weaponEffects;
})();
