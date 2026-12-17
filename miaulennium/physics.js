// Welt in Metern, Positionen an den Füssen. Alle Strahlen nutzen dieselben
// geschlossenen Volumen wie die Bewegung, inklusive schräger Oberflächen.
(() => {
  'use strict';
  const M = (globalThis.MIA ||= {}),
    R = 0.37,
    H = 1.85,
    EPS = 0.0001;
  const clamp = (x, l, h) => Math.min(h, Math.max(l, x));
  function top(b, x, z) {
    if (!b.axis) return b.y + b.h * 0.5;
    const f = b.axis === 'x' ? (x - b.x) / b.w : (z - b.z) / b.d;
    return b.y + b.sign * b.h * clamp(f, -0.5, 0.5);
  }
  function inside(b, x, z, r = 0) {
    return Math.abs(x - b.x) < b.w * 0.5 + r && Math.abs(z - b.z) < b.d * 0.5 + r;
  }
  class World {
    constructor(map) {
      this.map = map;
      this.solids = map.boxes.concat(map.ramps, map.lifts);
      // Horizontal broad phase. Lifts only travel vertically.
      this.grid = new Map();
      for (const b of this.solids) {
        for (let x = Math.floor((b.x - b.w / 2 - R) / 6); x <= Math.floor((b.x + b.w / 2 + R) / 6); x++)
          for (let z = Math.floor((b.z - b.d / 2 - R) / 6); z <= Math.floor((b.z + b.d / 2 + R) / 6); z++) {
            const k = x + z * 65536;
            if (!this.grid.has(k)) this.grid.set(k, []);
            this.grid.get(k).push(b);
          }
      }
    }
    nearby(x, z) {
      return this.grid.get(Math.floor(x / 6) + 65536 * Math.floor(z / 6)) || [];
    }
    floor(p) {
      let y = -Infinity;
      for (const b of this.nearby(p.x, p.z))
        if (inside(b, p.x, p.z, 0.001)) {
          const h = top(b, p.x, p.z);
          if (h <= p.y + 0.401 && h > y) y = h;
        }
      return y;
    }
    fits(p) {
      for (const b of this.nearby(p.x, p.z))
        if (inside(b, p.x, p.z, R - EPS) && p.y + H > b.y - b.h * 0.5 + EPS && p.y < top(b, p.x, p.z) - 0.025)
          return false;
      return true;
    }
    clear(a, b) {
      const x = b.x - a.x,
        y = b.y - a.y,
        z = b.z - a.z,
        len = Math.hypot(x, y, z);
      return len < 0.01 || !this.trace(a, { x: x / len, y: y / len, z: z / len }, len - 0.005);
    }
    trace(o, v, max) {
      let best = max,
        result = null;
      const ix = 1 / (v.x || 1e-12),
        iy = 1 / (v.y || 1e-12),
        iz = 1 / (v.z || 1e-12);
      for (const b of this.solids) {
        const x = b.x - o.x,
          z = b.z - o.z,
          y = b.y - o.y;
        if (
          Math.abs(x) > b.w * 0.5 + Math.abs(v.x) * best ||
          Math.abs(z) > b.d * 0.5 + Math.abs(v.z) * best ||
          Math.abs(y) > b.h * 0.5 + Math.abs(v.y) * best
        )
          continue;
        const dx = (ix < 0 ? -0.5 : 0.5) * b.w,
          dz = (iz < 0 ? -0.5 : 0.5) * b.d,
          dy = (iy < 0 ? -0.5 : 0.5) * b.h;
        const ax = (x - dx) * ix,
          bx = (x + dx) * ix,
          az = (z - dz) * iz,
          bz = (z + dz) * iz;
        const ay = (y - dy) * iy,
          by = (y + dy) * iy;
        let lo = Math.max(ax, az, ay),
          hi = Math.min(bx, bz, by, best);
        if (hi < lo || hi < EPS) continue;
        let nx = 0,
          ny = 0,
          nz = 0;
        if (lo === ax) nx = ix < 0 ? 1 : -1;
        else if (lo === az) nz = iz < 0 ? 1 : -1;
        else ny = iy < 0 ? 1 : -1;
        if (b.axis) {
          const sx = b.axis === 'x' ? (b.sign * b.h) / b.w : 0,
            sz = b.axis === 'z' ? (b.sign * b.h) / b.d : 0;
          const dh = v.y - v.x * sx - v.z * sz,
            offset = y - sx * x - sz * z;
          if (Math.abs(dh) < 1e-9) {
            if (offset < 0) continue;
          } else if (dh > 0) hi = Math.min(hi, offset / dh);
          else if (offset / dh >= lo) {
            lo = offset / dh;
            const k = 1 / Math.sqrt(1 + sx * sx + sz * sz);
            nx = -sx * k;
            ny = k;
            nz = -sz * k;
          }
        }
        if (lo > hi || hi < EPS || lo < -0.001 || lo >= best) continue;
        best = Math.max(EPS, lo);
        result = { x: o.x + v.x * best, y: o.y + v.y * best, z: o.z + v.z * best, nx, ny, nz, distance: best };
      }
      return result;
    }
    lifts(dt) {
      for (const b of this.map.lifts) {
        const old = b.y;
        b.pause = Math.max(0, (b.pause || 0) - dt);
        if (!b.pause) {
          b.dir ||= 1;
          b.y = clamp(b.y + b.dir * dt * 3.8, b.lo, b.hi);
          if (b.y === b.hi || b.y === b.lo) {
            b.dir *= -1;
            b.pause = 1.3;
          }
        }
        for (const a of this.actors)
          if (!a.dead && a.grounded && inside(b, a.x, a.z, R - 0.01) && Math.abs(a.y - old - b.h * 0.5) < 0.015) {
            a.y += b.y - old;
            if (!this.fits(a)) this.hurt(a, null, 10000, -1);
          }
      }
    }
    move(a, i, dt) {
      const wet = a.y < this.map.waterY,
        g = this.map.gravity || 23;
      let x = i.x || 0,
        z = i.z || 0;
      const mag = Math.max(1, Math.hypot(x, z));
      x /= mag;
      z /= mag;
      a.warp = Math.max(0, a.warp - dt);
      a.launch = Math.max(0, a.launch - dt);
      if (a.vy > 0.1) a.grounded = false;
      if (i.dodge && a.grounded && !a.dodgeDelay && (x || z)) {
        a.vx = 16.8 * x;
        a.vz = 16.8 * z;
        a.vy = 5.4;
        a.grounded = false;
        a.dodge = 0.32;
        a.dodgeDelay = 0.65;
        this.fx('dodge', a, { actor: a });
      } else if (i.jump && (a.grounded || wet)) {
        a.vy = wet ? 7 : a.jumpBoost ? 13 : 8.8;
        a.grounded = false;
        this.fx('jump', a, { actor: a });
      }
      const speed = wet ? 6 : 9.5;
      // Retain knockback and pad momentum. Air steering changes only the requested component.
      if (a.grounded || wet) {
        const f = 1 - Math.exp(-(wet ? 8 : 26) * dt);
        a.vx += (x * speed - a.vx) * f;
        a.vz += (z * speed - a.vz) * f;
      } else if ((x || z) && !a.dodge && !a.launch) {
        const f = Math.max(0, Math.min(20 * dt, speed - x * a.vx - z * a.vz));
        a.vx += x * f;
        a.vz += z * f;
        const lateral = (a.vx * z - a.vz * x) * Math.min(1, dt * 2.8);
        a.vx -= lateral * z;
        a.vz += lateral * x;
      }
      const steps = Math.max(1, Math.ceil((Math.max(Math.abs(a.vx), Math.abs(a.vz), Math.abs(a.vy)) * dt) / 0.22));
      const sub = dt / steps;
      for (let j = 0; j < steps; j++) {
        const snap = a.grounded;
        for (const ax of ['x', 'z']) {
          const v = ax === 'x' ? 'vx' : 'vz',
            delta = a[v] * sub;
          if (!delta) continue;
          const old = a[ax];
          a[ax] += delta;
          let step = a.y;
          for (const b of this.nearby(a.x, a.z)) {
            if (!inside(b, a.x, a.z, R - EPS) || a.y + H <= b.y - b.h / 2 + EPS) continue;
            const h = top(b, a.x, a.z);
            if (h <= a.y + EPS) continue;
            if (h - a.y <= 0.405 && (snap || a.vy <= 0)) step = Math.max(step, h);
            else {
              a[ax] = old;
              a[v] = 0;
              step = a.y;
              break;
            }
          }
          if (step > a.y) {
            const prev = a.y;
            a.y = step;
            if (!this.fits(a)) {
              a.y = prev;
              a[ax] = old;
              a[v] = 0;
            }
          }
        }
        const prev = a.y;
        a.vy = Math.max(wet ? -3 : -47, a.vy - (wet ? g * 0.32 : g) * sub);
        a.y += a.vy * sub;
        a.grounded = false;
        let land = -Infinity;
        for (const b of this.nearby(a.x, a.z)) {
          if (!inside(b, a.x, a.z, R - 0.002)) continue;
          const h = top(b, a.x, a.z),
            bottom = b.y - b.h / 2;
          if (a.vy <= 0 && prev >= h - 0.012 && a.y <= h + (snap ? 0.405 : 0)) land = Math.max(h, land);
          if (a.vy > 0 && prev + H <= bottom + EPS && a.y + H >= bottom) {
            a.y = bottom - H;
            a.vy = 0;
          }
        }
        if (land > -Infinity) {
          a.y = land;
          a.grounded = true;
          a.vy = 0;
          a.launch = 0;
        }
      }
      if (!a.warp)
        for (const p of this.map.portals)
          if (M.close(a, p, 1.35)) {
            this.fx('teleport', a, { actor: a, color: 0x75ffff });
            Object.assign(a, { x: p.to.x, y: p.to.y + 0.03, z: p.to.z, vx: 0, vz: 0, vy: 0, warp: 0.7 });
            this.fx('teleport', a, { actor: a, color: 0x75ffff });
            break;
          }
      if (!a.launch && a.vy <= 0.1)
        for (const p of this.map.pads)
          if (M.close(a, p, 1.35)) {
            Object.assign(a, { vx: p.vx, vy: p.vy, vz: p.vz, launch: 0.55, grounded: false });
            this.fx('pad', a, { actor: a });
            break;
          }
      if (a.y < this.map.killY) this.hurt(a, null, 10000, -1);
      for (const b of this.map.hazards || [])
        if (inside(b, a.x, a.z, 0.18) && a.y < b.y + b.h / 2 && a.y + H > b.y - b.h / 2)
          this.hurt(a, null, 75 * dt, -1);
    }
  }
  M.World = World;
  M.close = (a, b, r) => Math.abs(a.y - b.y) < 1.45 && (a.x - b.x) ** 2 + (a.z - b.z) ** 2 < r * r;
})();
