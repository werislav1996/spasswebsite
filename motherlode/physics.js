// Fixed steps keep landing speed, mining yields and fuel independent of display refresh rate.
(() => {
  const M = typeof module !== 'undefined' ? require('./engine.js') : Mining;
  const { Game, WIDTH, CORE, AIR, clamp, region, regions, radio } = M;
  const half = 0.32,
    height = 0.74,
    eps = 0.00001;
  const towards = (v, to, d) => v + clamp(to - v, -d, d);
  Object.assign(Game.prototype, {
    solid(x, y) {
      return this.world.at(Math.floor(x), Math.floor(y)) !== AIR;
    },
    motion(dt, k) {
      const s = this.s,
        r = this.rig;
      const drive = Number(!!k.right) - Number(!!k.left),
        jet = !!k.up;
      const under = (y) => this.solid(s.x - half + eps, y) || this.solid(s.x + half - eps, y);
      const grounded = under(s.y + eps) || (s.y === 0 && !k.down);
      r.jet = jet;
      r.active = false;
      r.down = k.down && !jet;
      if (drive) s.dir = drive;
      if (r.down && !drive) {
        const cx = Math.floor(s.x) + 0.5;
        s.x = towards(s.x, cx, dt * 5);
        s.vx = 0;
        if (grounded && Math.abs(s.x - cx) < 0.1) this.drill(Math.floor(cx), Math.floor(s.y + eps), dt);
      } else {
        s.vx = towards(s.vx, drive * this.val(1), dt * (grounded ? 9 : 5) * this.val(1));
        const sign = Math.sign(s.vx),
          nx = s.x + s.vx * dt,
          front = nx + sign * half;
        const top = this.solid(front, s.y - height + eps),
          bottom = this.solid(front, s.y - eps);
        if (sign && (top || bottom)) {
          s.x = Math.floor(front) + (sign > 0 ? -half : 1 + half);
          s.vx = 0;
          if (sign === drive && !jet && s.y > 0)
            this.drill(Math.floor(front), Math.floor(s.y - (bottom ? eps : height - eps)), dt);
        } else s.x = nx;
      }
      if (!r.active) r.fraction = 0;
      if (s.report) return;
      const load = this.weight / this.val(3);
      const climb = this.val(6) * (1 - 0.32 * load);
      s.vy = jet ? towards(s.vy, -climb, dt * (37 + climb * 2) * (1 - 0.25 * load)) : Math.min(22, s.vy + dt * 24);
      const ny = s.y + s.vy * dt;
      if (s.vy >= 0 && ((s.y <= 0 && ny >= 0 && !k.down) || under(ny))) {
        const impact = s.vy;
        s.y = s.y <= 0 && !k.down ? 0 : Math.floor(ny);
        s.vy = 0;
        if (impact > this.val(10)) this.damage((impact - this.val(10)) * 4.2, 'Aufprall');
      } else if (s.vy < 0 && (ny < -3.1 || under(ny - height))) {
        s.y = ny < -3.1 ? -3.1 : Math.floor(ny - height) + 1 + height;
        s.vy = 0;
      } else {
        if (s.vy < 0) s.stats.flight += s.y - ny;
        s.y = ny;
      }
      if (s.vy > 14 && !r.falling) this.chat(1, 'Freier Fall! Wo ist die Bremse?');
      r.falling = s.vy > 14;
    },
    systems(dt) {
      const s = this.s,
        r = this.rig,
        z = this.zone;
      const burn =
        (s.y > 0 ? 0.095 : 0) + (Math.abs(s.vx) > 0.05 ? 0.36 : 0) + (r.jet ? 1.14 : 0) + (r.active ? 1 : 0);
      s.fuel = Math.max(0, s.fuel - dt * burn * (s.tech[5] ? 0.7 : 1));
      if (s.fuel <= 0) {
        if (!s.reserve) {
          this.rescue('Treibstoffmangel');
          return;
        }
        s.fuel = Math.min(this.val(2), s.reserve);
        s.reserve -= s.fuel;
        this.emit('info', 'Notfallreserve aktiviert');
      }
      const low = s.fuel / this.val(2);
      const alarm = low <= 0.1 ? 2 : low <= 0.25 ? 1 : 0;
      if (alarm > (this.alertFuel || 0)) {
        this.chat(
          1,
          alarm === 2
            ? 'Tank fast trocken! Reserve oder Bergung!'
            : 'Nur noch ein Viertel. Zeit für die Rückfahrt.',
        );
        this.emit('siren');
      }
      if (alarm === 2 && this.alertFuel === 2 && Math.floor(s.clock / 5) !== Math.floor((s.clock - dt) / 5))
        this.emit('siren');
      this.alertFuel = alarm;
      const ambient = [0, 1, 2, 4, 0, 18, 12, 22, 25][z] * (1 - this.val(11) / 100) * (s.tech[4] ? 0.5 : 1);
      s.heat = clamp(
        s.heat + dt * (ambient + (r.active ? 7 + z * 0.9 : 0) + (r.jet ? 3 : 0) - this.val(5)),
        18,
        150,
      );
      if (s.heat > 90 && !this.hot) {
        this.chat(1, 'Heiss! Ich kann die Pedale kaum anfassen.');
        this.emit('siren');
      }
      this.hot = s.heat > 90;
      if (s.heat > 105) this.damage(dt * (s.heat - 100) * 0.5, 'Überhitzung');
    },
    hazards(dt) {
      const s = this.s;
      for (const e of s.events) {
        e.age += dt;
        const enemy = [3, 6, 8].includes(e.r);
        if (enemy) {
          e.x = towards(e.x, s.x, dt * 1.25);
          e.y = towards(e.y, s.y - 0.4, dt * 1.35);
        } else if (e.age > 0.38) e.y += dt * (e.age - 0.38) * 12;
        if (e.age > 0.38 && Math.hypot(e.x - s.x, e.y - s.y + 0.4) < 0.76) {
          e.age = 99;
          this.damage(enemy ? 30 : 16, regions[e.r][5]);
          if (s.report) return;
        }
      }
      s.events = s.events.filter((e) => e.age < 6);
      if (s.y > CORE - 6 && !s.won && s.locks < 3) {
        const x = this.pressX;
        if (Math.abs(x - s.x) < 0.52 && s.y > CORE - 1.5 && s.damageWait <= 0) this.damage(14, 'Tresorpresse');
      }
    },
    // The can activates an independent express lift with alternating pressure gates.
    ascent(dt, k) {
      const s = this.s;
      s.vy = -47;
      s.y = Math.max(0, s.y + dt * s.vy);
      s.x = clamp(s.x + dt * 6 * ((k.right ? 1 : 0) - (k.left ? 1 : 0)), 61.5, 67.5);
      const gate = Math.floor((s.y + dt * 47) / 120);
      if (gate > 0 && s.y < gate * 120 && this.parts < 7 && (gate % 2 ? s.x < 65 : s.x > 64)) {
        this.damage(42 - this.parts * 4, 'Schachtpresse');
      }
      if (s.report) return;
      if (s.y === 0) {
        s.won = 1;
        this.surface();
        this.reward();
        this.emit('won');
      }
    },
    tick(dt, k = {}) {
      const s = this.s;
      if (s.report) return;
      s.clock += dt;
      this.alert -= dt;
      s.damageWait -= dt;
      for (const t of ['scan', 'boost', 'shield']) s[t] = Math.max(0, s[t] - dt);
      s.energy = Math.min(100, s.energy + dt * (s.tech[1] ? 5 : 2.5));
      if (s.escape) {
        this.ascent(dt, k);
        return;
      }
      this.motion(dt, k);
      if (s.report) return;
      this.systems(dt);
      if (s.report) return;
      this.hazards(dt);
      if (s.report) return;
      const y = Math.max(0, Math.floor(s.y));
      s.stats.max = Math.max(s.stats.max, y);
      s.run = Math.max(s.run, y);
      if (y > 0 && y % 50 === 0 && s.beacons.length < y / 50) {
        // Keep the real vehicle position, including fractional positions in caves.
        s.beacons.push([s.x, s.y]);
        this.emit('info', `Relais ${y} m · Bergungsstation`);
      }
      if (Math.floor(s.clock * 6) !== Math.floor((s.clock - dt) * 6)) {
        this.pickup();
        this.reward();
        const z = this.zone;
        if (!s.zones.includes(z) || s.clock >= s.radioDue) {
          if (!s.zones.includes(z)) {
            s.zones.push(z);
            this.emit('info', regions[z][1]);
          }
          this.chat(...radio[z][s.serial[z]++ % radio[z].length]);
          s.radioDue = s.clock + 27;
        }
      }
    },
  });
  if (typeof module !== 'undefined') module.exports = M;
})();
