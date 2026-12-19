/* Small, render-only rig. Coordinates are relative to the carton, positive
   right/up/towards the viewer. The simulation owns the end of the paw. */
(() => {
  'use strict';
  const { abs, sin, cos, hypot, min, max, exp } = Math;
  const lerp = (a, b, u) => a + (b - a) * u;
  function ease(a, b, x) {
    const u = min(1, max(0, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  const loadAt = (age, strain) => ease(0, 0.075, age) * (0.18 + 0.82 * strain);
  const compression = (s) => (s < 0 ? 0 : (0.32 + 0.68 * ease(0, 0.045, s)) * (1 - ease(0.045, 0.215, s)));

  class ClimberPose {
    static tuck(idle) {
      return min(1, max(0, (idle - 28) * 1.4));
    }
    constructor() {
      this.side = this.lean = this.lift = this.lag = this.tip = this.bell = this.turn = 0;
      this.dodge = this.duck = 0;
      this.ready = false;
    }
    act(e) {
      if (e.type === 'grip') {
        this.gripAt = e.time;
        this.catchSpeed = e.catchSpeed;
        this.release = null;
      }
      if (e.type === 'release') {
        // A quick push may start and end between two rendered frames.
        this.release = {
          time: e.time,
          mat: e.mat,
          load: loadAt(e.time - (this.gripAt ?? -Infinity), e.strain),
        };
        this.gripAt = null;
        this.catchSpeed = 0;
      }
      if (e.type === 'land') {
        // A narrow overlap takes precedence over the tilt of the carton.
        const corner = lerp(min(1, max(-1, -e.angle * 4)), Math.sign(e.edge), abs(e.edge));
        this.landing = { time: e.time, strength: min(1, e.speed / 14.5), corner, edge: abs(e.edge) };
      }
    }
    contact(m, still, resting) {
      const hold = !resting && m.grip;
      const material = hold ? m.held.mat : this.release?.mat;
      const card = material === 'card' || material === 'paper';
      const brake = !resting && m.on?.smooth ? m.brake : 0;
      // Use the simulated contact age, including a restored grip. Claws
      // seat immediately; the shoulder takes the load over the next 75 ms.
      if (hold) this.gripAt ??= m.time - hold.age;
      const age = hold ? m.time - this.gripAt : 0;
      const releaseAge = this.release ? m.time - this.release.time : Infinity;
      const recoil =
        still || resting || hold ? 0 : (this.release?.load || 0) * (1 - ease(0, 0.105, releaseAge));
      this.scratch = resting || m.on?.smooth ? 0 : min(1, hold ? m.sliding * 1.48 : m.scrabble * 2.6);
      this.catch = hold
        ? min(1, (this.catchSpeed || hold.rescueSpeed || 0) / 9) * (1 - ease(0.05, 0.18, age))
        : 0;
      this.load = hold ? loadAt(still ? 0.075 : age, m.strain) : recoil;
      this.flex = this.load * (card ? 1 : 0.64) + brake * 0.42;
      this.squeeze = hold
        ? min(1, (card ? 0.38 : 0.55) + this.load * 0.43 + this.catch * 0.17 - this.scratch * 0.25)
        : 0.38 * brake;
      this.brace = max(this.flex, this.catch, brake);
      this.impact = this.corner = 0;
      if (this.landing && !resting) {
        const { time, strength, corner, edge } = this.landing;
        const t = m.time - time;
        // Delay the far wall by up to 45 ms. A glancing edge contact
        // buckles the near corner briefly without a full-body landing.
        const depth = strength * (still ? 0.48 : 1);
        const near = depth * compression(t);
        const far = lerp(near, depth * (1 - 0.84 * edge) * compression(t - 0.045), abs(corner));
        this.impact = (near + far) * 0.5;
        this.corner = (near - far) * Math.sign(corner) * 0.092;
        if (t > 0.26) this.landing = null;
      }
    }
    update(m, dt, tilt, still, resting, tuck = 0) {
      this.contact(m, still, resting);
      const x = resting ? 0 : (m.px - m.x) * (1 - tuck);
      const y = resting ? 0.34 : lerp(m.py - m.y, 0.34, tuck);
      const targetSide = resting ? 1 : m.pawSide;
      this.resting = resting;
      const follow = (value, goal, rate) =>
        !this.ready || still ? goal : lerp(value, goal, 1 - exp(-dt * rate));
      // The two identical sleeves are assigned by role. Exchange their
      // shoulders across the bib; the working wrist never lags the cursor.
      this.side = follow(this.side, targetSide, 22);
      const length = hypot(x, y - 0.38);
      const reach = ease(0.37, 1.92, length);
      const up = ease(0.55, 1.94, y),
        down = ease(0.03, -1.34, y);
      const hang = !resting && m.pivot;
      const speed = resting || still ? 0 : min(1, max(-1, m.vx / 6));
      this.lag = follow(this.lag, speed, 8);
      this.tip = follow(this.tip, this.lag, 5);
      this.turn = follow(this.turn, tilt, 12);
      this.bell = follow(this.bell, this.turn * 1.35 + (speed - this.lag) * 1.35 + 0.22 * this.lag, 9);
      const target = (0.293 * reach * x) / max(0.4, length) + targetSide * down * 0.115;
      this.lean = follow(this.lean, target - (hang ? 0.085 * this.lag : 0), 16);
      this.lift = follow(this.lift, 0.235 * up - 0.162 * down + (hang ? 0.07 : 0), 18);
      // Duck under a close overhead grip. Keep the eyes clear as a ring
      // traverses the face, without moving the contact or switching paws.
      const near = ease(0.55, 0.93, y) * (1 - ease(1.15, 1.61, y)) * (1 - ease(0.04, 0.86, abs(x)));
      this.dodge = follow(this.dodge, min(1, max(-1, x / 0.32)) * near, 18);
      this.duck = follow(this.duck, near, 18);
      this.ready = true;
      this.reach = reach;
      this.up = up;
      this.down = down;
      this.x = this.lean - (0.32 - 0.18 * reach) * sin(this.turn) - this.dodge * 0.14;
      this.y =
        this.lift - 0.21 * (1 - cos(this.turn)) - 0.13 * this.duck - 0.064 * this.flex - 0.084 * this.catch;
      this.roll = 0.64 * this.turn - this.lean * 0.82 + (hang ? 0.19 * this.lag : 0);
      return this;
    }
    // Follow the top edge even when the box tips, folds, or has been dented.
    rim(x, scale, offset) {
      const c = cos(this.turn),
        s = sin(this.turn);
      const y = (0.33 - 2 * x * this.corner) * scale;
      return [x * c - y * s, x * s + y * c + offset - 0.022];
    }
    arm(x, y, primary, chestY, tremor = 0) {
      const side = primary ? this.side : -this.side;
      const working = primary && !this.resting;
      const lift = working ? this.up : 0;
      const push = working ? this.down : 0;
      const across = working ? ease(0.05, 0.82, -side * x) : 0;
      const spread = 0.292 + (working ? 0.112 * this.reach : 0) + push * 0.093 - 0.26 * across;
      const flex = working ? this.flex : this.brace * 0.44;
      const skid = working ? this.scratch : 0;
      const ax = this.x + side * (spread + 0.056 * flex - 0.042 * skid);
      const ay =
        chestY +
        0.073 +
        0.063 * lift +
        0.13 * side * sin(this.turn) -
        push * 0.353 -
        across * 0.094 -
        0.07 * flex +
        0.044 * skid;
      const dx = x - ax,
        dy = y - ay;
      const distance = hypot(dx, dy);
      // Fold in depth on short reaches and progressively open the elbow.
      const extension = ease(0.22, 1.42, distance);
      const high = working ? ease(0.45, 0.78, y) * (1 - ease(0.32, 0.68, abs(x - this.x))) : 0;
      const low = working ? ease(0.19, -0.48, y) * (1 - ease(0.51, 1.15, abs(x))) : 0;
      // After the nadir the planted paw stays on the same ring. Roll
      // the forearm in front of the supporting paw as the box passes it.
      const cross = across * ease(0.73, 0.32, y);
      // A close grip belongs on the camera side of the muzzle. Only route
      // the wrist backwards once it has cleared the ears.
      const close = working
        ? (1 - ease(1.18, 1.55, y)) * ease(0.18, 0.5, y) * (1 - ease(0.46, 0.77, abs(x - this.x)))
        : 0;
      const forward = lerp(0.51 + low * 0.14 - high * 0.81 + 0.17 * cross, 0.806, close);
      const bend = (working ? 0.086 + 0.083 * (1 - extension) : 0.122) + 0.117 * flex - 0.068 * skid;
      let elbowX = ax + dx * 0.48 + side * (bend + 0.094 * high) + tremor;
      const elbowY =
        ay + dy * (0.48 - 0.081 * push) - bend * ease(0.04, 0.45, abs(dx)) - (working ? 0.05 : 0.015);
      // Bring the forearm around the flap rather than through the carton.
      elbowX = lerp(elbowX, side * (0.684 + 0.092 * flex) + this.x * 0.4, low * (1 - across));
      const elbowZ = lerp(0.365 + low * 0.27 - high * 0.53 + 0.35 * cross, 0.527, close);
      const wx = lerp(elbowX, x, 0.77) + side * low * (1 - across) * 0.079;
      const wy = lerp(elbowY, y, 0.77) - extension * 0.027;
      const z = lerp(elbowZ, forward, 0.86);
      const rootX = this.x + side * 0.144;
      const rootY = chestY - 0.012;
      return {
        x,
        y,
        z: forward,
        elbowX,
        elbowY,
        elbowZ,
        extension,
        high,
        low,
        angle: Math.atan2(x - elbowX, y - elbowY),
        joints: [
          [rootX, rootY, 0.065, 0.06],
          [lerp(rootX, ax, 0.72), ay - 0.025 + push * 0.291, 0.134 + push * 0.22, 0.178],
          [ax, ay, 0.215 - high * 0.096 + low * 0.285 + 0.21 * cross, 0.159],
          [
            lerp(ax, elbowX, 0.53),
            lerp(ay, elbowY, 0.53),
            (elbowZ + 0.202 + 0.34 * low + 0.32 * cross) * 0.5,
            0.136,
          ],
          [elbowX, elbowY, elbowZ, 0.121],
          [lerp(elbowX, wx, 0.48), lerp(elbowY, wy, 0.48), lerp(elbowZ, z, 0.48), 0.116],
          [wx, wy, z, 0.091],
          [x, y, forward, 0.082],
          [x, y, forward + 0.02, 0.021],
        ],
      };
    }
  }
  if (typeof module !== 'undefined') module.exports = ClimberPose;
  else window.ClimberPose = ClimberPose;
})();
