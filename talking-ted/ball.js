// Teppichkoordinaten: x quer durch den Raum, floor = Bodenkontakt, z = Höhe.
// Der Schatten bleibt auf dem Teppich, auch wenn die Hand den Ball anhebt.
(() => {
  'use strict';
  const { abs, min, max, sin, cos, PI, hypot } = Math;
  const clamp = (n, low, high) => min(high, max(low, n));
  const unit = n => clamp(n, 0, 1);
  const ease = n => unit(n) ** 2 * (3 - 2 * unit(n));
  const throwWindow = 100; // ms bis zur letzten tatsächlichen Bewegung
  const eventTime = stamp => Number.isFinite(stamp) ? stamp : performance.now();

  function windowStart(samples, t) {
    const [a, b, c] = samples;
    if (t <= a.t) return a;
    const dt = b.t - a.t;
    const f = unit((t - a.t) / max(.001, dt));
    function coordinate(key) {
      const step = b[key] - a[key];
      const linear = a[key] + f * step;
      // Bei stetiger Beschleunigung die Krümmung mit dem nächsten Punkt
      // schätzen. An Wendepunkten, bei grossen Lücken und vor einem
      // Überschwingen bleibt es bei der Geraden zwischen a und b.
      if (!c || step * (c[key] - b[key]) <= 0) return linear;
      const next = c.t - b.t;
      if (next < dt / 2 || next > 2 * dt) return linear;
      const bend = ((c[key] - b[key]) * dt / next - step) * dt / (c.t - a.t);
      return abs(bend) <= abs(step) ? linear - f * (1 - f) * bend : linear;
    }
    return { x: coordinate('x'), y: coordinate('y') };
  }

  const toys = [
    { name: 'Wollknäuel', r: 38, bounce: .33, brake: 282, sound: 'thud' },
    { name: 'Schellenball', r: 34, bounce: .56, brake: 146, sound: 'click' },
    { name: 'Gummiball', r: 36, bounce: .77, brake: 184, sound: 'bounce' },
  ];

  // Nächster Punkt auf der relativen Bahn im selben Physikschritt. Neben
  // der räumlichen Distanz muss auch die projizierte Pfotenkante passen.
  function touches(a, b, p, q) {
    if (!p || p.side !== q.side) return false;
    const x = a.x - p.x, y = (a.floor - p.floor) / .56, z = a.height - p.height;
    const dx = b.x - q.x - x, dy = (b.floor - q.floor) / .56 - y, dz = b.height - q.height - z;
    const t = unit(-(x * dx + y * dy + z * dz) / max(.000001, dx * dx + dy * dy + dz * dz));
    const u = x + t * dx, v = y + t * dy, w = z + t * dz;
    // Etwas innerhalb des Fells bleiben, auch wenn der Ball beim Stups nachgibt.
    const radius = b.r * .93 + q.r;
    return hypot(u, v, w) <= radius && hypot(u, v * .56 - w) <= radius;
  }

  class TedBall {
    constructor(audio, random = Math.random) {
      this.audio = audio;
      this.random = random;
      this.kind = 0;
      this.active = this.rolling = false;
      this.cat = this.drag = null;
      this.clock = this.angle = this.pan = 0;
      this.remainder = 0;
      this.size = 1;
      this.play = .32;
      this.layout({ half: 850, top: 730, bottom: 845, chair: 280, sofa: -650 });
    }

    layout({ half, top, bottom, chair, sofa, beside = 0, seatY = top - 105 }) {
      const oldHalf = this.half;
      const oldTop = this.top;
      const oldDepth = this.depth;
      const depth = bottom - top;
      const narrow = half < 475;
      // Seitlich der Sesselbeine bleibt auf kleinen Flächen ein Durchlass.
      const edge = half - min(116, half * .25);
      const leg = min(chair * .74, half * .46);
      const lane = min(100, max(78, half * .28));
      Object.assign(this, { half, top, bottom, depth, chair, sofa, beside, seatY, leg,
        box: { x: -edge, y: top + depth * .13, w: lane },
        pillow: { x: edge, y: top + depth * .13, w: lane * 1.03 },
        r: toys[this.kind].r * (narrow ? .94 : 1),
      });
      if (!this.active) return this.park();
      this.x = clamp(this.x * half / oldHalf, -this.limit, this.limit);
      this.floor = top + depth * unit((this.floor - oldTop) / oldDepth);
      if (this.cat) {
        const moving = this.mode === 'leap' || this.mode === 'return';
        for (const target of moving ? [this.cat, this.from, this.to] : [this.cat]) {
          target.x = clamp(target.x * half / oldHalf, -this.reach, this.reach);
          target.y = target.scale === 1 ? seatY : clamp(target.y, seatY, bottom);
        }
      }
      this.hidden = null;
      if (this.cat) this.cat.foot = null;
      if (this.mode === 'search' || this.mode === 'hold') this.switch('chase');
      this.sweep = this.bell = this.retrieving = null;
      this.cancel();
    }

    get limit() { return this.half - this.r - 3; }
    get reach() { return this.half - 103; }
    get y() { return this.floor - this.r - this.z; }
    get material() { return toys[this.kind].name; }
    get power() { return hypot(this.vx, this.vy * 1.8); }
    get homeX() { return min(this.limit, max(this.beside, min(this.half * (this.half < 538 ? .795 : .63), 397))); }
    get homeY() { return this.top + this.depth * .77; }

    park() {
      this.x = this.homeX;
      this.floor = this.homeY;
      this.z = this.vx = this.vy = this.vz = 0;
      this.squash = this.bump = this.goal = this.hide = 0;
      this.hidden = null;
    }

    start(sound = true) {
      if (this.active) {
        this.kind = (this.kind + 1) % toys.length;
        this.r = toys[this.kind].r * (this.half < 475 ? .94 : 1);
        this.x = clamp(this.x, -this.limit, this.limit);
        this.floor = max(this.floor, this.top + this.depth * .55);
        this.hidden = this.drag = null;
        this.hide = 0;
      } else {
        this.cat = null;
        this.age = 0;
        this.active = true;
      }
      this.idle = this.kicks = this.cool = this.remainder = 0;
      this.sweep = this.bell = this.retrieving = this.overhead = null;
      this.switch(this.cat ? 'chase' : 'watch');
      this.vx = this.x > 0 ? -540 : 540;
      this.vy = -35;
      this.vz = 310;
      if (sound) {
        this.sound(1);
        this.listenForBell();
      }
    }

    stop() {
      if (this.rolling) this.audio.loop('roll', false);
      this.active = this.rolling = false;
      this.cat = this.drag = this.hidden = null;
      this.park();
    }

    switch(mode) {
      this.mode = mode;
      this.timer = 0;
      if (mode !== 'stalk') this.sweep = null;
      if (mode === 'chase' || mode === 'search') {
        this.cat.foot = null;
        this.cat.pawSide = Math.sign(this.x - this.cat.x) || 1;
      }
      if (mode === 'return' || mode === 'leap') {
        this.from = { ...this.cat };
        this.to = mode === 'leap' ? {
          x: clamp(this.x + this.vx * .18, -this.reach, this.reach),
          y: this.top + this.depth * .66, scale: .62,
        } : { x: 0, y: this.seatY, scale: 1 };
        this.audio.fx('spring', 0, .45);
      }
    }

    hit(x, y) {
      const radius = max(49, this.r * 1.38);
      return hypot(x - this.x, y - this.y) <= radius ||
        (this.active && ((abs(x - this.box.x) < this.box.w && abs(y - this.box.y + 35) < 63) ||
          (this.hidden && abs(x - this.x) < 90 && abs(y - this.top) < 90)));
    }

    down(x, y, stamp) {
      if (!this.hit(x, y)) return false;
      if (!this.active) this.start(false);
      this.idle = this.kicks = this.vx = this.vy = this.vz = 0;
      this.retrieving = this.overhead = this.bell = null;
      this.hidden = null;
      this.hide = 0;
      if (this.cat && this.mode !== 'leap') this.switch('chase');
      if (hypot(x - this.x, y - this.y) > this.r * 1.45) {
        // Ein Tipp auf den Karton bzw. unter das Möbel ruft den Ball zurück.
        this.x = clamp(x, -this.limit, this.limit);
        this.floor = this.top + this.depth * .56;
        this.z = 0;
      }
      const t = eventTime(stamp);
      this.drag = { dx: this.x - x, dy: this.y - y, distance: 0,
        stamp: t, samples: [{ x, y, t }] };
      return true;
    }

    move(x, y, stamp) {
      const d = this.drag;
      if (!d) return;
      const t = max(d.stamp, eventTime(stamp));
      const points = d.samples;
      const last = points[points.length - 1];
      const dx = x - last.x, dy = y - last.y;
      if (dx || dy) {
        d.distance += hypot(dx, dy);
        // Eine Pause erst beim Weiterziehen in die Bahn aufnehmen. Gleiche
        // Zeitstempel liefern einen einzigen Punkt ohne künstliche Teilzeiten.
        if (last.t < d.stamp && d.stamp < t) points.push({ x: last.x, y: last.y, t: d.stamp });
        if (last.t === t) points.pop();
        points.push({ x, y, t });
        while (points.length > 2 && points[1].t < t - throwWindow) points.shift();
      }
      d.stamp = t;
      this.angle += dx / this.r * .4;
      this.x = clamp(x + d.dx, -this.limit, this.limit);
      const foot = y + d.dy + this.r;
      this.floor = clamp(foot, this.top, this.bottom);
      this.z = clamp(this.floor - foot, 0, this.floor - this.r * 2);
    }

    up(x, y, stamp) {
      if (!this.drag) return;
      this.move(x, y, stamp);
      const { samples, distance, stamp: now } = this.drag;
      this.drag = null;
      this.idle = this.remainder = 0;
      if (distance < 9) {
        this.vx = (this.x < 0 ? 1 : -1) * (560 + this.random() * 360);
        this.vy = this.floor < this.top + this.depth * .45 ? 142 : -88;
        this.vz = 220;
      } else {
        const q = samples[samples.length - 1];
        const t0 = max(samples[0].t, q.t - throwWindow);
        const p = windowStart(samples, t0);
        const dx = q.x - p.x, dy = q.y - p.y, ms = q.t - t0;
        const impulse = ease((95 - (now - q.t)) / 45);
        if (!impulse || !ms) return;
        const factor = min(940 / max(ms, 18), 1810 / max(1, hypot(dx, dy)));
        this.vx = dx * factor * impulse;
        this.vy = clamp(dy * factor * .26, -410, 410) * impulse;
        this.vz = clamp(-dy * factor * .39, -500, 750) * impulse;
      }
      if (this.vz > 0 && this.z > 0) this.vz = min(this.vz, Math.sqrt(3500 * max(0, this.y - this.r)));
      if (this.power > 80) {
        this.sound(.65);
        this.listenForBell();
      }
    }

    cancel() {
      if (!this.drag) return;
      this.drag = null;
      this.vx = this.vy = this.vz = this.idle = 0;
    }

    listenForBell() {
      if (this.kind !== 1) return;
      this.bell = { at: this.clock, side: Math.sign(this.x - (this.cat?.x || 0)) || 1,
        x: this.cat?.lookX ?? this.x, y: this.cat?.lookY ?? this.y };
    }

    sound(gain, name = toys[this.kind].sound) {
      if (this.cool > 0 || gain < .08) return;
      this.audio.fx(name, this.x / this.half, min(1, gain), this.kind === 1 && name === 'click');
      this.cool = .095;
    }

    center() {
      const r = this.r * (.95 + .08 * unit((this.floor - this.top) / this.depth));
      return { x: this.x, floor: this.floor, height: this.z + r * (1 - this.squash), r };
    }

    update(dt, size = 1, play = .32) {
      if (!this.active || !(dt > 0)) return;
      this.size = size;
      this.play = play;
      // Kanten und Boden immer im gleichen Takt prüfen. Eine Aufteilung pro
      // Bild verschiebt den ersten Abpraller etwa bei 75 oder 144 Hz.
      const h = 1 / 120, period = this.remainder + min(dt, .12);
      const steps = Math.floor(period / h + 1e-9);
      this.remainder = max(0, period - steps * h);
      for (let i = 0; i < steps && this.active; i++) {
        this.clock += h;
        this.age += h;
        this.timer += h;
        this.cool -= h;
        if (!this.drag) this.idle += h;
        const before = this.center(), vx = this.vx, vy = this.vy;
        this.squash *= Math.exp(-14 * h);
        this.bump = max(0, this.bump - h);
        this.goal = max(0, this.goal - h);
        if (!this.drag && this.mode !== 'hold' && this.mode !== 'return') this.integrate(h);
        if (this.kind === 1 && !this.drag && vx * this.vx + vy * this.vy < -2500) this.listenForBell();
        this.hunt(h, before);
      }
      const roll = this.active && !this.drag && !this.hidden && this.z < 2 && this.power > 83;
      const pan = this.x / this.half;
      if (roll !== this.rolling || (roll && abs(pan - this.pan) > .09)) {
        this.audio.loop('roll', roll, pan);
        this.rolling = roll;
        this.pan = pan;
      }
    }

    integrate(h) {
      const mat = toys[this.kind];
      this.x += this.vx * h;
      this.floor += this.vy * h;
      this.angle += h * (this.vx + .38 * this.vy) / this.r;
      this.z += (this.vz - 1040 * h) * h;
      this.vz -= 2080 * h;
      if (this.z <= 0) {
        this.z = 0;
        if (this.vz < -110) {
          if (this.kind === 2 && this.overhead && this.mode === 'chase') {
            this.overhead = false;
            this.switch('chase');
            this.cat.turn = .24;
          }
          this.sound(-this.vz / 950);
          this.squash = min(.21, -this.vz * .00022);
          this.vz *= -mat.bounce;
          this.vx *= .92;
          this.vy *= .92;
        } else {
          this.vz = 0;
          const friction = max(0, 1 - mat.brake * h / max(.001, this.power));
          this.vx *= friction;
          this.vy *= friction;
        }
      }

      if (abs(this.x) > this.limit) {
        this.x = Math.sign(this.x) * this.limit;
        this.sound(abs(this.vx) / 1000);
        this.vx *= -(.42 + .43 * mat.bounce);
      }
      if (this.floor > this.bottom) {
        this.floor = this.bottom;
        this.vy *= -.56;
      }

      if (this.hidden) {
        this.hide += h;
        this.vx *= Math.exp(-12 * h);
        this.vy *= Math.exp(-15 * h);
        this.floor = max(this.top - 42, this.floor);
        return;
      }
      // Beim Herausangeln durch dieselbe Öffnung zurück auf den Teppich rollen.
      if (this.retrieving && this.floor <= this.box.y + 6 && this.vy > 0) return;
      this.retrieving = false;
      if (this.z < 60) {
        // Die Tiefe des Teppichs ist gegenüber der Breite verkürzt.
        for (const x of [-this.leg, this.leg]) {
          this.collide(x, this.top + 2, this.r + 17, .56, false);
        }
        this.collide(this.pillow.x, this.pillow.y - 7, this.pillow.w + 15, .81, true);
        const dx = abs(this.x - this.box.x);
        if (this.floor <= this.box.y + 6 && dx < this.box.w * .63 && this.z < 27) {
          this.goal = .75;
          this.hideUnder('goal');
          return;
        }
        for (const s of [-1, 1]) {
          this.collide(this.box.x + s * this.box.w * .84, this.box.y - 6, this.r * .85, .53, false);
        }
      }
      if (this.floor > this.top) return;
      if (this.z < 17 && abs(this.x) < this.leg - 25) {
        this.hideUnder('chair');
      } else if (this.z < 23 && this.x < -this.chair && abs(this.x - this.sofa) < 233) {
        this.hideUnder('sofa');
      } else {
        this.floor = this.top + .1;
        this.sound(abs(this.vy) / 390, 'thud');
        this.vy = abs(this.vy) * .59;
      }
    }

    collide(x, y, radius, restitution, soft) {
      const k = soft ? .39 : .56;
      const dx = this.x - x, dy = (this.floor - y) / k;
      const d = hypot(dx, dy);
      if (d >= radius) return;
      const nx = d ? dx / d : 0, ny = d ? dy / d : 1;
      this.x = clamp(x + nx * radius, -this.limit, this.limit);
      this.floor = min(this.bottom, y + k * ny * radius);
      const toward = this.vx * nx + this.vy / k * ny;
      if (toward >= 0) return;
      this.vx -= (1 + restitution) * toward * nx;
      this.vy -= (1 + restitution) * toward * ny * k;
      if (soft) {
        this.bump = .45;
        this.vz = clamp(-toward * .33, 110, 350);
        this.sound(-toward / 490, 'spring');
      } else this.sound(-toward / 740);
    }

    hideUnder(what) {
      this.hidden = what;
      this.hide = 0;
      this.vy = -80;
      this.vx *= .19;
      this.sound(.55, what === 'goal' ? 'click' : 'thud');
      if (this.cat && this.mode !== 'leap' && this.mode !== 'return') this.switch('search');
      if (what === 'sofa' && !this.audio.busy) this.audio.say('ball', 'ball_03');
    }
    hunt(h, before) {
      if (this.mode === 'watch') {
        if (this.timer < .7) return;
        this.cat = { x: 0, y: this.seatY, scale: 1,
          run: 0, jump: 0, paw: 0, crouch: 0, wiggle: 0, rest: 0, vx: 0, vy: 0 };
        this.switch('leap');
      }
      const c = this.cat;
      const listening = this.bell && this.clock - this.bell.at < .09;
      c.lookX = listening ? this.bell.x : this.x;
      c.lookY = listening ? this.bell.y : this.y;
      c.turn = max(0, (c.turn || 0) - h);
      c.wiggle = c.paw = c.run = c.rest = c.crouch = c.jump = 0;
      c.flight = c.push = c.land = c.extension = 0;
      if (this.mode === 'leap' || this.mode === 'return') {
        c.foot = null;
        c.pawSide = Math.sign(this.x - c.x) || 1;
        const back = this.mode === 'return';
        const t = unit(this.timer / (back ? 1 : .66));
        const { f, air, push, land, reach } = TedMotion.leap(t);
        if (back) {
          // Mit der letzten Pfotenbewegung rollt das Spielzeug an seinen Platz.
          const remain = max(h, 1 - this.timer + h);
          this.vx = (this.homeX - this.x) * 1.55 / remain;
          this.vy = (this.homeY - this.floor) * 1.55 / remain;
          const step = min(h, remain / 1.55);
          this.angle += this.vx * step / this.r;
          this.x += this.vx * step;
          this.floor += this.vy * step;
          this.z = max(0, this.z - 1000 * h);
        }
        for (const key of ['x', 'y', 'scale']) c[key] = this.from[key] + f * (this.to[key] - this.from[key]);
        c.push = push; c.land = land; c.flight = air; c.extension = reach;
        c.jump = (back ? 126 : 102) * air;
        c.paw = .27 * air;
        if (t >= .78 && this.timer - h < .78 * (back ? 1 : .66)) this.audio.fx('thud', c.x / this.half, .42);
        if (t === 1) {
          if (this.mode === 'return') this.stop();
          else this.switch(this.hidden ? 'search' : 'stalk');
        }
        return;
      }

      // Erst schauen und mit der Hüfte wackeln, dann zum erwarteten Abpraller.
      const t = this.timer;
      if (this.mode === 'stalk') {
        c.crouch = ease(t * 5);
        c.wiggle = c.crouch * (.5 + .5 * sin(27 * t));
        if (this.sweep && t < .31) {
          const { foot, dir } = this.sweep;
          c.paw = 1 - ease((t - .095) / .215);
          c.foot = TedMotion.forepaw(c, c.scale * this.size, {
            x: foot.x + dir * 49 * ease(t / .14), floor: foot.floor,
            height: foot.height + 19 * sin(PI * t / .31),
          }, h);
        } else c.foot = null;
        if (t > .6) this.switch('chase');
      } else if (this.mode === 'rest') {
        c.crouch = .87;
        c.foot = null;
        c.rest = ease(t * 1.7);
        if (t > 2.75) this.switch('return');
      } else if (this.mode === 'hold') {
        // Nur die langsame Wolle bleibt unter der Pfote. Beim Heranziehen
        // bewegt sich das Knäuel um kleine Wegstücke ohne Positionssprung.
        c.crouch = .84;
        c.paw = 1;
        const { x, pull } = this.grip;
        const next = x + pull * ease((t - .06) / .28);
        this.angle += (next - this.x) / this.r;
        this.x = next;
        this.reachBall(h, before, true, false);
      } else {
        const searching = this.mode === 'search';
        const finish = !this.drag && (this.idle > 13 || this.kicks >= 4);
        const lead = searching ? 0 : c.turn ? .2 : .135;
        let future = this.x + this.vx * lead;
        if (abs(future) > this.limit) future = Math.sign(future) * (2 * this.limit - abs(future));
        // Die Seite erst wechseln, wenn der Ball deutlich am Standbein vorbei ist.
        if ((this.x - c.x) * c.pawSide < -49 && (c.foot == null || abs(this.x - c.x) > 115)) {
          c.pawSide *= -1;
          c.foot = null;
        }
        const tx = clamp(future - c.pawSide * 76 * this.size, -this.reach, this.reach);
        const ty = clamp(this.floor - 4, this.top + (searching ? 3 : 10), this.bottom - 7);
        const dx = tx - c.x, dy = ty - c.y;
        const wasFast = abs(c.vx) > 520;
        // Massenträgheit lässt Ted beim Richtungswechsel erst ein Stück rutschen.
        c.vx += clamp(clamp(dx * 7, -980, 980) - c.vx, -3650 * h, 3650 * h);
        c.vy += clamp(clamp(dy * 8, -285, 285) - c.vy, -2150 * h, 2150 * h);
        c.x = clamp(c.x + c.vx * h, -this.reach, this.reach);
        c.y = clamp(c.y + c.vy * h, this.top, this.bottom);
        const dist = hypot(c.x - this.x, (c.y - this.floor) * 1.6);
        c.run = unit(hypot(c.vx, c.vy * 1.5) / 710);
        c.crouch = .33 + .36 * (1 - c.run);
        if (wasFast && dx * c.vx < 0 || c.turn) c.crouch = .87;
        if (c.run > .45 && Math.floor(this.clock * 8) !== Math.floor((this.clock - h) * 8)) {
          this.audio.fx('step', c.x / this.half, c.run * .33);
        }
        c.scale = .58 + .084 * unit((c.y - this.top) / this.depth);
        const close = ease((206 - dist) / 109);
        const soft = !this.kind && !searching && this.power < 225 && this.z < 1 && !this.vz;
        if (searching) {
          const wait = this.kind === 1 && this.hidden === 'chair' ? 1.32 : .93;
          c.crouch = .89;
          c.paw = close * ease((t - wait) * 4);
          c.wiggle = .36 * (1 + sin(11 * t));
        } else {
          c.paw = close * ease((t - .09) / .22);
          if (this.kind === 2 && this.z > 115 && dist < 140) this.overhead = true;
        }
        this.reachBall(h, before, soft, finish);
      }
      if (this.idle > 23 && !this.drag && this.mode !== 'return') this.switch('return');
    }

    reachBall(h, before, soft, finish) {
      const c = this.cat, previous = c.foot, b = this.center();
      const holding = this.mode === 'hold', search = this.mode === 'search';
      const k = c.scale * this.size;
      const high = soft ? b.r + 10 * k : 5;
      // Vor dem Auflegen die Zehen heben. Bei der Suche erst unter den Rand greifen.
      const target = { x: b.x + c.pawSide * (soft ? 6 : -b.r * .52), floor: b.floor,
        height: b.height + high + (soft ? 26 * sin(PI * c.paw) : 0) };
      c.foot = TedMotion.forepaw(c, k, target, h);
      if (this.drag || c.paw < .64 || (!search && !holding && this.timer < .27)) return;
      const contact = touches(before, b, previous, c.foot);
      if (holding) {
        if (!contact) this.switch('chase');
        else if (this.timer >= .52) this.kick(true);
        return;
      }
      if (!contact) return;
      c.vx = c.vy = c.run = 0;
      if (!search && (soft || finish && !this.z && !this.vz)) {
        this.vx = this.vy = 0;
        this.squash = .055;
        this.grip = { x: this.x, pull: clamp((c.x - this.x) * .31, -24, 24) };
        this.switch(finish ? 'rest' : 'hold');
      } else this.kick(false);
    }

    kick(soft) {
      const c = this.cat, found = this.hidden;
      this.hidden = null;
      this.retrieving = !!found;
      this.kicks++;
      const dir = abs(this.x) < this.half * .22 ? (this.random() < .5 ? 1 : -1) : -Math.sign(this.x);
      const drive = .9 + .22 * this.play;
      this.vx = dir * drive * (soft ? 315 + this.random() * 145 : 620 + this.random() * 504);
      this.vy = this.floor < this.top + this.depth * .4 ? 134 : this.random() * 260 - 188;
      this.vz = (100 + 290 * this.random()) * (soft ? .32 : 1);
      if (found) {
        this.vy = 295;
        this.vx *= found === 'goal' ? .08 : .38;
      }
      this.squash = soft ? .08 : .17;
      this.cool = 0;
      this.sound(soft ? .39 : .85);
      this.listenForBell();
      this.sweep = { foot: c.foot, dir };
      this.switch('stalk');
      if (this.kicks === 2 && this.random() < .45 && !this.audio.busy) this.audio.say('ball');
    }

    drawToys(ctx) {
      if (this.active) {
        ctx.save();
        ctx.globalAlpha *= ease(this.age * 4) * (this.mode === 'return' ? 1 - ease(this.timer * 1.8) : 1);
        drawBox(ctx, this.box, this.goal);
        drawPillow(ctx, this.pillow, this.bump);
        ctx.restore();
      }
    }

    draw(ctx) {
      ctx.save();
      if (this.hidden) {
        // Nur das letzte Stück verschwindet hinter der niedrigen Kante.
        ctx.beginPath();
        ctx.rect(-this.half, this.top - this.r * 2 + this.hide * 360, this.half * 2, 300);
        ctx.clip();
      }
      const { r } = this.center();
      shadow(ctx, this.x + this.z * .07, this.floor - 2, r * 1.43 + this.z * .18, r * .38, .67 / (1 + this.z * .016));
      ctx.translate(this.x, this.y + this.r - r + this.squash * r);
      ctx.scale(r * (1 + this.squash * .62), r * (1 - this.squash));
      ctx.save();
      ctx.rotate(this.angle);
      ctx.drawImage(texture(this.kind), -1.125, -1.125, 2.25, 2.25);
      ctx.restore();
      const shine = ctx.createRadialGradient(.38, -.55, .02, .17, -.34, 1.31);
      shine.addColorStop(0, this.kind ? '#ffffd9bb' : '#ffe7ac52');
      shine.addColorStop(.41, '#ffeabc0c');
      shine.addColorStop(.81, '#320c1877');
      shine.addColorStop(.94, '#1a060ba5');
      shine.addColorStop(1, '#8a47255e');
      oval(ctx, 0, 0, 1, 1, shine);
      if (this.kind) oval(ctx, .38, -.59, .16, .083, '#fffbe4d6', .54);
      ctx.restore();
    }
  }

  function oval(c, x, y, rx, ry, color, tilt = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, tilt, 0, 2 * PI);
    c.fill();
  }

  function shadow(c, x, y, rx, ry, strength) {
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, 'rgba(26,8,13,' + strength + ')');
    g.addColorStop(1, '#210d0b00');
    oval(c, 0, 0, 1, 1, g);
    c.restore();
  }

  function path(c, d, fill, stroke, width = 1) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(p);
    }
  }

  const skins = [];
  function texture(kind) {
    // Fasern, Nähte und Messingglanz pro Spielzeug nur einmal rasterisieren.
    if (skins[kind]) return skins[kind];
    const img = document.createElement('canvas');
    img.width = img.height = 288;
    const c = img.getContext('2d');
    c.translate(144, 144);
    c.scale(1.28, 1.28);
    c.lineCap = c.lineJoin = 'round';
    if (!kind) {
      for (let i = 0; i < 185; i++) {
        c.rotate(2.4);
        const r = 99 + 6 * sin(i * 77);
        oval(c, r, 0, 1.1, 3.2, '#e56b54ad', i);
      }
    }
    oval(c, 0, 0, 100, 100, ['#9e213a', '#ffc138', '#127d9e'][kind]);
    c.clip();
    if (!kind) {
      for (let b = 0; b < 8; b++) {
        c.rotate(1.47 + b * .51);
        for (let n = -4; n <= 4; n++) {
          const y = b < 4 ? n * 10 : 45 + n * 9;
          const p = new Path2D();
          p.moveTo(-113, y);
          p.bezierCurveTo(-57, y - 50, 40, y - 43, 111, y + 9);
          for (const [col, w] of [['#8e1630', 12], [n % 2 ? '#f65648' : '#e44641', 9], ['#ff9a70', 2.2]]) {
            c.strokeStyle = col;
            c.lineWidth = w;
            c.stroke(p);
          }
          c.setLineDash([1, 6]);
          c.strokeStyle = '#ffc195bc';
          c.lineWidth = 2.2;
          c.stroke(p);
          c.setLineDash([]);
        }
      }
    } else if (kind === 1) {
      path(c, 'M-105 -8 Q0 41 105 -8 V110 H-105 Z', '#e44930', '#8c3313', 8);
      path(c, 'M-105 -13 Q0 36 105 -13', null, '#fff493', 6);
      for (const x of [-56, 0, 56]) {
        c.save();
        c.translate(x, x ? -22 : -16);
        c.rotate(-x * .005);
        oval(c, 0, -18, 10, 25, '#693512');
        oval(c, 0, -16, 7, 21, '#26151b');
        oval(c, 0, 67, 11, 13, '#ffc755');
        oval(c, 0, 66, 9, 11, '#561424');
        c.restore();
      }
    } else {
      path(c, 'M-99 -68 Q0 4 99 -68 V60 Q0 123 -99 60 Z', '#f7e9bd');
      path(c, 'M-102 -52 Q0 18 102 -52 V46 Q0 109 -102 46 Z', '#eb6a39');
      for (const x of [-74, 0, 74]) {
        c.save();
        c.translate(x, x ? 8 : 25);
        c.rotate(-x * .006);
        path(c, 'M0 -29 L8 -10 L29 -8 L13 6 L18 26 L0 15 L-18 26 L-13 6 L-29 -8 L-8 -10Z', '#fff2c1');
        c.restore();
      }
    }
    return skins[kind] = img;
  }

  function drawBox(c, box, goal) {
    c.save();
    c.translate(box.x, box.y);
    const s = box.w / 100;
    c.scale(s, s);
    shadow(c, 0, 0, 123, 22, .78);
    const kick = sin(29 * goal) * goal;
    c.rotate(kick * .058);
    c.lineJoin = 'round';
    path(c, 'M-85 0 L-97 -77 L-76 -102 L65 -104 L89 -87 L85 0 Z', '#9e602d', '#713d20', 3);
    path(c, 'M-84 -2 L-89 -81 L88 -83 L85 -2 Z', '#4c2519');
    path(c, 'M-86 -2 L-53 -24 L56 -25 L85 -2 Z', '#8a5129');
    const g = c.createLinearGradient(-85, -75, 92, 0);
    g.addColorStop(0, '#b67035');
    g.addColorStop(.7, '#e5a75c');
    g.addColorStop(1, '#ffcd7d');
    path(c, 'M-84 1 L-89 -81 L89 -83 L84 1 L53 1 L54 -32 Q56 -68 1 -68 Q-53 -68 -53 -34 L-53 1 Z', g, '#77431e', 3);
    path(c, 'M-89 -81 L-101 -98 L-14 -98 L0 -82 Z M0 -82 L13 -100 L100 -104 L89 -83 Z', '#edb66a', '#9b632c', 2);
    path(c, 'M-85 -79 L83 -81 M-82 -1 L-83 -72 M56 -3 L58 -34 Q56 -71 4 -71', null, '#f5c07a', 2);
    path(c, 'M-75 -10 V-28 M-80 -24 L-75 -30 L-70 -24 M-65 -10 V-28 M-70 -24 L-65 -30 L-60 -24', null, '#74411f', 2);
    oval(c, 69, -23, 8, 6, '#8b4824');
    for (let n = -1; n <= 1; n++) oval(c, 69 + n * 6.5, -34 + 3 * n * n, 2.8, 3.8, '#8b4824', n * .55);
    if (goal) {
      c.globalAlpha *= min(1, 2 * goal);
      for (let i = -1; i <= 1; i++) {
        c.save();
        c.translate(i * (65 + 30 * (1 - goal)), -104 - sin(4 * goal) * 32 - (i ? 0 : 18));
        c.rotate(i * .42);
        path(c, 'M0 -15 Q1 -2 11 0 Q1 2 0 15 Q-1 2 -11 0 Q-1 -2 0 -15Z', '#fff4a7', '#d58922', 1.4);
        c.restore();
      }
    }
    c.restore();
  }

  function drawPillow(c, p, bump) {
    c.save();
    c.translate(p.x, p.y);
    const s = p.w / 100, squish = sin(bump * 28) * bump;
    c.scale(s * (1 + squish * .12), s * (1 - squish * .27));
    shadow(c, 1, 1, 119, 26, .7);
    const g = c.createRadialGradient(35, -69, 4, 6, -57, 93);
    g.addColorStop(0, '#f2b775');
    g.addColorStop(.36, '#d76b46');
    g.addColorStop(.68, '#ae4030');
    g.addColorStop(1, '#6b2830');
    const hem = 'M-93 2 Q-76 -15 -96 -54 Q-101 -64 -77 -59 Q-17 -94 75 -65 Q103 -74 95 -54 Q79 -14 95 -2 Q101 7 76 2 Q10 20 -75 3 Q-105 9 -93 2Z';
    path(c, hem, g, '#612e25', 3);
    path(c, 'M-92 -4 Q-30 17 92 -9 M-92 -54 Q-61 -31 -46 -33 M95 -59 Q69 -38 38 -38', null, '#e8915a', 3);
    c.setLineDash([3, 4]);
    c.scale(.95, .95);
    path(c, hem, null, '#ffe29a', 1.2);
    c.setLineDash([]);
    shadow(c, 3, -43, 33, 16, .52);
    oval(c, 4, -39, 8, 5, '#651a1b');
    oval(c, 4, -42, 7, 4.5, '#ffb95e');
    c.restore();
  }

  globalThis.TedBall = TedBall;
})();
