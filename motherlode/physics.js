// Fixed steps keep landing speed, mining yields and fuel independent of display refresh rate.
(() => {
  const M = typeof module !== 'undefined' ? require('./engine.js') : Mining;
  const { Game, CORE, AIR, clamp, regions, radio, pool, pursuers, towards, thrust, roll } = M;
  const { half, eps } = M;
  const height = 0.74;
  Object.assign(Game.prototype, {
    solid(x, y) {
      return this.world.at(Math.floor(x), Math.floor(y)) !== AIR;
    },
    returnPath(headroom = 2) {
      const s = this.s, sonar = this.sonar;
      if (![s.x, s.y, headroom].every(Number.isFinite)) return 'unknown';
      const visible = Math.max(0, Math.floor(s.y - headroom));
      const cx = Math.floor(s.x), cy = Math.floor(s.y - 0.35);
      const top = Math.max(0, Math.min(visible, cy - sonar));
      const left = Math.floor(s.x - half + eps), right = Math.floor(s.x + half - eps);
      let wet = pool(s.seed, s.x, s.y - 0.35) === 10;
      for (let y = Math.floor(s.y - height - eps); y >= top; y--) {
        if (y >= visible && pool(s.seed, s.x, y) === 10) wet = true;
        for (let x = left; x <= right; x++) {
          if (y < visible && Math.hypot(x - cx, y - cy) > sonar) continue;
          if (this.surveyTile(x, y) !== AIR) return 'blocked';
        }
      }
      if (wet) return 'water';
      if (s.vx) return 'drift';
      return top > 0 ? 'unknown' : 'open';
    },
    motion(dt, k) {
      const s = this.s,
        r = this.rig;
      // The surface rail can tow a broken or empty machine between all buildings.
      const tow = s.y === 0 && (!s.hp || !s.fuel);
      if (tow) k = { left: k.left, right: k.right };
      const drive = Number(!!k.right) - Number(!!k.left),
        jet = !!k.up;
      if (s.docked && !drive && !jet && !k.down) return;
      s.docked = false;
      const x = s.x, vx = s.vx, mass = this.mass,
        wet = pool(s.seed, s.x, s.y - 0.35) === 10;
      const under = (y) => this.solid(s.x - half + eps, y) || this.solid(s.x + half - eps, y);
      const grounded = under(s.y + eps) || (s.y === 0 && !k.down);
      if (jet && !r.jet) this.emit('ignition');
      r.jet = jet;
      r.mass = mass;
      r.broken = null;
      let target;
      if (drive) s.dir = drive;
      if (k.down && !drive && !jet) {
        const cx = Math.floor(s.x) + 0.5;
        s.x = towards(s.x, cx, dt * 5);
        s.vx = 0;
        if (grounded && Math.abs(s.x - cx) < 0.1) target = [Math.floor(cx), Math.floor(s.y + eps)];
      } else {
        const speed = this.val(1) * (wet ? 0.7 : 1);
        s.vx = roll(s.vx, drive, speed, grounded, mass, dt);
        const sign = Math.sign(s.vx),
          nx = s.x + s.vx * dt,
          front = nx + sign * half;
        const top = this.solid(front, s.y - height + eps),
          bottom = this.solid(front, s.y - eps);
        if (sign && (top || bottom)) {
          s.x = Math.floor(front) + (sign > 0 ? -half : 1 + half);
          s.vx = 0;
          if (sign === drive && !jet && s.y > 0)
            target = [Math.floor(front), Math.floor(s.y - (bottom ? eps : height - eps)), sign];
        } else s.x = nx;
      }
      if (target) this.drill(target[0], target[1], dt, target[2]);
      else r.contact = null;
      if (!r.contact) r.fraction = 0;
      if (s.report) return;
      r.dx = s.x - x;
      r.ax = (s.vx - vx) / dt;
      r.grounded = false;
      r.groundTile = AIR;
      const climb = this.climb * (wet ? 0.7 : 1);
      s.vy = jet
        ? thrust(s.vy, climb, mass, dt)
        : Math.min(wet ? 5 : 22, s.vy + dt * (wet ? 8 : 24));
      const ny = s.y + s.vy * dt;
      if (s.vy >= 0 && ((s.y <= 0 && ny >= 0 && !k.down) || under(ny))) {
        const impact = s.vy;
        s.y = s.y <= 0 && !k.down ? 0 : Math.floor(ny);
        s.vy = 0;
        r.grounded = true;
        r.groundTile = this.world.at(Math.floor(s.x - half + eps), s.y);
        if (r.groundTile === AIR) r.groundTile = this.world.at(Math.floor(s.x + half - eps), s.y);
        if (impact >= 4) {
          const hp = s.hp, landing = { x: s.x, y: s.y, impact, mass, damage: 0 };
          this.emit('land', landing);
          if (impact > this.val(10)) this.damage((impact - this.val(10)) * 4.2, 'Aufprall');
          landing.damage = hp - s.hp;
          if (s.report) return;
        }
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
      // Hard rock loads the pump. A stronger bit cuts the time spent under load.
      const cut = r.contact || r.broken;
      const drillBurn = cut ? 1 + 1.5 * (regions[M.region(cut.y)][6] - 1) : 0;
      const burn = M.burn(s.y > 0, M.moving(s.y, s.vx), !!r.jet) + drillBurn;
      s.fuel = Math.max(0, s.fuel - dt * burn * this.consumption);
      if (s.fuel <= 0 && (s.y !== 0 || burn > 0 || s.reserve > 0)) {
        if (!s.reserve) {
          this.rescue('Treibstoffmangel');
          return;
        }
        s.fuel = Math.min(this.val(2), s.reserve);
        s.reserve -= s.fuel;
        this.emit('info', 'Notfallreserve aktiviert');
      }
      const { alarm, risk, margin } = this.fuelStatus;
      if (alarm > (this.alertFuel || 0)) {
        const line = alarm === 2
          ? 'Tank fast trocken! Reserve oder Bergung!'
          : 'Nur noch ein Viertel. Zeit für die Rückfahrt.';
        if (risk === 2) this.chat(1, 'Das reicht kaum direkt hoch! Tank, Depot oder Bergung prüfen.');
        else if (risk === 1 && alarm === 1) this.chat(1, 'Weniger als zwei Liter Spielraum für den direkten Rückflug.');
        else this.chat(1, line);
        this.emit('siren');
      }
      if (alarm === 2 && this.alertFuel === 2 && Math.floor(s.clock / 5) !== Math.floor((s.clock - dt) / 5))
        this.emit('siren');
      // A rounded litre can come and go every few seconds on the way up.
      if ((!alarm && margin >= 3) || s.y <= 0) this.alertFuel = 0;
      else this.alertFuel = Math.max(this.alertFuel || 0, alarm);
      const liquid = pool(s.seed, s.x, s.y - 0.35);
      const ambient = M.heat[z] * this.model.heat * (1 - this.val(11) / 100) * (s.tech[4] ? 0.5 : 1);
      const contact = liquid === 10 ? -16 : liquid === 12 && !s.shield ? 54 : 0;
      s.heat = clamp(
        s.heat +
          dt * (ambient + contact + (cut ? 6 + regions[z][6] : 0) + (r.jet ? 3 : 0) - this.val(5)),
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
      const boss = s.warden;
      if (boss) {
        if (s.y < CORE - 6 || Math.abs(s.x - 64.5) > 10) {
          s.warden = null;
          this.emit('info', 'Die Krake zieht sich zurück.');
        } else {
          boss.timer -= dt;
          if (boss.timer <= 1.3 && boss.aim === null) {
            boss.aim = s.x;
            this.emit('siren');
          }
          if (boss.timer <= 0) {
            if (Math.abs(s.x - boss.aim) < 1.1) this.damage(42 + boss.phase * 12, 'Tentakel');
            if (s.report) return;
            boss.timer = 4 - boss.phase * .55;
            boss.aim = null;
          }
        }
      }
      for (const e of s.events) {
        e.age += dt;
        const enemy = pursuers.includes(e.r);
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
        if (Math.abs(x - s.x) < 0.52 && s.y > CORE - 1.5 && s.damageWait <= 0)
          this.damage(14, 'Tresorpresse');
      }
    },
    // The can activates an independent express lift with alternating pressure gates.
    ascent(dt, k) {
      const s = this.s;
      const signal = this.signal;
      s.vy = -47;
      if (s.y >= 1200 && s.y - dt * 47 < 1200)
        this.chat(1, 'Lara, der Schacht füllt sich mit Fischen. Sie schwimmen neben dem Lift!');
      if (s.y >= 480 && s.y - dt * 47 < 480)
        this.chat(0, 'Den Deckel nicht schütteln. Ich komme dir mit einem Teller entgegen.');
      s.y = Math.max(0, s.y + dt * s.vy);
      s.x = clamp(s.x + dt * 6 * ((k.right ? 1 : 0) - (k.left ? 1 : 0)), 61.5, 67.5);
      if (signal >= 0 && s.y < M.signals[signal] && Math.abs(s.x - 64.5) <= 1.05) {
        s.signals[signal] = 1;
        this.chat(
          3,
          [
            '„Hier Expedition 07. Wir sind durch das Ventil gefallen.“ Das ist eine Liveübertragung!',
            '„Uns geht es gut. Der Mond ist bewohnbar. Einziger Nachteil …“',
            '„… wir haben den Dosenöffner auf der Erde vergessen.“ Ted, hol dein Werkzeug!',
          ][signal],
        );
        this.emit('info', 'Expedition 07 · ' + s.signals.filter(Boolean).length + ' / 3 Signale');
      }
      const gate = Math.floor((s.y + dt * 47) / 120);
      if (gate > 0 && s.y < gate * 120 && this.parts < 7 && (gate % 2 ? s.x < 65 : s.x > 64)) {
        this.damage(42 - this.parts * 4, 'Schachtpresse');
      }
      if (s.report) return;
      if (s.y === 0) {
        s.won = 1;
        if (s.signals.every(Boolean)) this.credit(12000);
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
      const wasBelow = s.y > 0;
      this.motion(dt, k);
      if (s.report) return;
      if (wasBelow && s.y <= 0) s.run = 0;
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
