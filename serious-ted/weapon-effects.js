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
  function weaponEffects(scene) {
    const metal = new T.MeshPhongMaterial({ shininess: 45, specular: 0xffefc5 });
    const cases = ST.instances(scene, new T.CylinderGeometry(0.5, 0.5, 1, 10), metal, 48);
    const bases = ST.instances(scene, new T.CylinderGeometry(0.53, 0.53, 1, 10), metal, 48);
    const light = new T.PointLight(0xffb353, 0, 1.12, 1.66);
    scene.add(light);
    const glow = new T.MeshBasicMaterial({ blending: T.AdditiveBlending, transparent: true, depthWrite: false });
    const bursts = ST.instances(scene, new T.IcosahedronGeometry(0.5, 1), glow, 56);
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
    function flash(anchor, c, r, age, style) {
      anchor.getWorldPosition(tip);
      anchor.getWorldQuaternion(quat);
      dir.set(0, 0, -1).applyQuaternion(quat);
      const k = r * Math.max(0.14, 1 - age / 0.074);
      light.position.copy(tip).addScaledVector(dir, -0.081);
      light.color.setHex(c);
      light.intensity = Math.max(0.03, k * 0.95);
      const { x, y, z } = tip;
      bursts.put(x, y, z, k * 0.72, k * 0.72, k * 1.62, 0xfff4d9, 0, 0, 0, quat);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + age * 46,
          d = k * (style === 'buck' ? 0.43 : 0.26);
        bursts.put(
          x + Math.sin(a) * d + dir.x * k * 0.65,
          y + Math.cos(a) * d + dir.y * k * 0.65,
          z + dir.z * k * 0.65,
          k * 0.21,
          k * 0.21,
          k * (i % 2 ? 1.53 : 2.11),
          c,
          -Math.cos(a) * 0.43,
          Math.sin(a) * 0.43,
          a,
        );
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
      light.intensity *= Math.exp(-dt * 34);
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
            const j = shots === 1 ? rec.serial % len : i;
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
                      ? 0.212
                      : 0.112 + ST.weapons[id].kick * 0.126) * (rec.alt ? 1.25 : 1);
            if ((first || since < 0.062) && id !== 16 && id !== 19) flash(muzzle, c, size, first ? 0 : since, style);
            if (first) {
              u.lit |= 1 << j;
              muzzle.getWorldPosition(tip);
              let puffs = 1;
              if (id === 19) puffs = 0;
              else if (id === 21) puffs = 2 + Math.round(charge * 4);
              else if (id === 12 || id === 7) puffs = 6;
              else if (id === 2 || id === 18) puffs = 4;
              else if ((id === 6 && g.p.heat > 0.51) || id === 17 || id === 25) puffs = 3;
              for (let k = 0; k < puffs; k++)
                puff(
                  tip.x,
                  tip.y + 0.011 * k,
                  tip.z - 0.046 * k,
                  id === 12 ? 0xc3efff : k % 2 ? 0x989da2 : 0x656970,
                  size,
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
