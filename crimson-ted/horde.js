'use strict';
(() => {
  const { Game, dist, angle, vec, tau, limit, enemies, bosses, arenas, clamp } = CT;
  const { min, max, sin, cos, floor, abs, hypot } = Math;
  const nest = { id: 35, ai: 'nest', name: 'Mutationsnest', hp: 280, r: 34, speed: 0 };
  Object.assign(Game.prototype, {
    spawn(id, pos, elite = false, extra = {}) {
      const spec = id === 35 ? nest : CT.enemyById.get(id),
        boss = spec.ai === 'boss';
      const hp =
        spec.hp *
        (elite ? 2.9 : 1) *
        (1 + this.k.risk * 0.25) *
        (boss ? 1 + this.bossKills * 0.08 : 1 + min(2, this.time / 350)) *
        Math.sqrt(this.danger);
      const e = {
        ...spec,
        ...pos,
        elite,
        boss,
        hp,
        max: hp,
        r: spec.r * (elite ? 1.24 : 1),
        num: ++this.seq,
        a: angle(pos, this.p),
        cool: 1 + this.rand() * 1.6,
        flash: 0,
        burn: 0,
        ice: 0,
        slow: 0,
        panic: 0,
        wait: 0,
        run: 0,
        step: 0,
        brace: 0,
        contactAngle: 0,
        age: 0,
        cast: 0,
        stationary: id === 35,
        ...extra,
      };
      this.move(e, 0, 0);
      this.enemies.push(e);
      return e;
    },
    point(a, d) {
      const p = this.p;
      for (let j = 0; j < 12; j++) {
        const pos = vec(p, a, d);
        if (abs(pos.x) < limit - 60 && abs(pos.y) < limit - 60 &&
            (!this.m?.ambush || dist(pos, this.ally) > 240) &&
            !this.props.some((o) => dist(pos, o) < o.r + 40))
          return pos;
        a += 2.4;
        d = max(305, d * 0.93);
      }
      const inward = angle(p, { x: 0, y: 0 }), fallback = vec(p, inward, 360);
      // Bei getrennten Wegen kann Diana genau am üblichen Ersatzpunkt stehen.
      return this.m?.ambush && dist(fallback, this.ally) < 305 ? vec(p, inward, 980) : fallback;
    },
    reinforce(a, d) {
      const m = this.m,
        pack = arenas[this.arena].pack;
      if (m?.type === 'clear' && this.spawned >= m.goal) return;
      let id = this.pick(pack.slice(0, min(pack.length, 2 + floor(this.time / 10) + (m ? m.id : 0))));
      if (m?.id !== 0 && this.packRandom() < (this.time < 18 ? 0.24 : m ? 0.36 : 0.52)) id = this.recruit(m) ?? id;
      if (m && (this.spawned % 3 === 0 || m.id === 0)) id = m.focus;
      if (this.daily && this.spawned % 3 === 0) id = this.daily.focus;
      if (this.practice?.section === 'enemies') id = this.spawned % 3 === 0 ? this.practice.id : 0;
      this.spawned++;
      return this.spawn(id, this.point(a, d), this.time > 30 && this.rand() < min(0.12, this.time / 1750));
    },
    summon(e, id, count) {
      if (this.m?.type === 'clear' || this.enemies.length > 680) return;
      for (let j = 0; j < count; j++) {
        let pos = vec(e, this.rand() * tau, e.r + 34);
        if (dist(pos, this.p) < 140 || (this.m?.ambush && dist(pos, this.ally) < 140))
          pos = this.point(angle(this.p, e) + (j - (count - 1) / 2) * 0.45, 160);
        this.spawn(id, pos, false, { wait: 0.38 });
      }
    },
    // Eine ganze Reihe versetzen, wenn Ted oder Diana den geplanten Anlauf kreuzen.
    formation(ids, origin, dir, distance, sentry = false) {
      for (let step = 0; step < 9; step++) {
        const center = vec(origin, dir, distance + step * 52);
        const row = ids.map((_, i) => vec(center, dir + Math.PI / 2, (i - (ids.length - 1) / 2) * 48));
        if (sentry) {
          // Der erste Posten ist schon bei der Wegwahl oberhalb des Funktexts sichtbar.
          const { forward, side } = this.m.ambush.lookout;
          row[0] = vec(vec(center, dir, -forward), dir - Math.PI / 2, side);
        }
        if (row.some((pos, i) => abs(pos.x) > limit - 60 || abs(pos.y) > limit - 60 ||
            dist(pos, this.p) <= 240 || (this.ally && dist(pos, this.ally) <= 240) ||
            this.props.some(o => dist(pos, o) < o.r + CT.enemyById.get(ids[i]).r))) continue;
        ids.forEach((id, i) => this.spawn(id, row[i], false, { wait: sentry ? 1.15 : 0.28, sentry }));
        this.spawned += ids.length;
        return true;
      }
      return false;
    },
    startBoss() {
      const id = this.m?.arena ?? this.bossKills % 8;
      const e = (this.boss = this.spawn(27 + id, this.point(1.24 + id * 1.7, 380), false, {
        cool: 1.75,
        parts: 0,
      }));
      this.nextBoss = Infinity;
      this.say(e.name + ' · ' + e.intro, true);
      this.emit('boss', e);
      if (id === 3 || id === 5) {
        e.parts = id === 3 ? 2 : 3;
        for (let j = 0; j < e.parts; j++)
          this.spawn(id === 3 ? 15 : 8, vec(e, (tau * j) / e.parts, 86), false, {
            parent: e,
            hp: 225,
            max: 225,
            r: 22,
            stationary: true,
            orbit: (tau * j) / e.parts,
            ai: 'part',
          });
      }
    },
    direct(dt) {
      const wave = 1 + floor(this.time / 26);
      if (this.wave !== wave) {
        this.wave = wave;
        this.p.shield = min(200, this.p.shield + 30 * this.k.shield + 20 * this.k.leave);
        this.xp += 80 * this.k.leave;
        this.trigger('wave');
        this.message('Welle ' + wave);
        this.emit('wave', this.p);
      }
      if (this.time >= this.nextBoss && !this.boss && !this.m) this.startBoss();
      if (this.mode === 4 || this.m?.type === 'boss') return;
      this.clock -= dt;
      if (this.clock > 0) return;
      const p = this.p,
        w = this.gun,
        dirs = [0, 0, 0, 0, 0, 0, 0, 0];
      for (const e of this.enemies)
        if (abs(p.x - e.x) < 320 && abs(p.y - e.y) < 320) dirs[floor(((angle(p, e) + tau) * 8) / tau) % 8]++;
      for (let j = 0; j < 8; j++) {
        const q = vec(p, ((j + 0.5) * tau) / 8, 205);
        if (abs(q.x) > limit || abs(q.y) > limit || this.props.some((o) => dist(q, o) < o.r + 46)) dirs[j] += 8;
      }
      const open = dirs.indexOf(min(...dirs)),
        tight = dirs[open] > 1;
      const level = this.time / 28 + this.level * 0.18 + min(3, this.kills / 140) + (this.m?.id || 0) * 0.06;
      const firepower = clamp((w.dmg * w.rate * w.n) / 550, 0.75, 1.45);
      const intensity =
        (this.mode === 2 ? 3.5 : this.mode === 6 ? 3 : 1) *
        this.danger *
        (this.m?.type === 'protect' || this.m?.type === 'fixed' ? 0.87 : 1) *
        (this.time < 36 && this.mode !== 2 ? 0.87 + (this.time * 0.13) / 36 : 1) *
        (0.8 + 0.2 * firepower) *
        (this.health < 0.32 ? 0.68 : 1);
      const cap = min(this.practice ? 24 : 680, (24 + level * 22) * intensity);
      const rest = this.waveTime > 22.5 && this.mode !== 2;
      const size = min(18, 1 + floor(level * 0.65 + (this.mode === 2 ? 4 : 0)));
      this.clock = clamp(size / ((1.5 + level * 1.08) * intensity), 0.18, 1.15) * (rest ? 3 : 1);
      const wavePlan = this.m?.defense?.waves[this.defenseWave];
      if (wavePlan && this.progress < wavePlan.at) this.clock = min(this.clock, wavePlan.at - this.progress);
      if (wavePlan && this.progress >= wavePlan.at) {
        const ring = this.targets[0];
        if (wavePlan.weapon) {
          this.drop(vec(ring, -Math.PI / 2, ring.r + 110), this.nextWeapon(), 2);
          this.clock = wavePlan.pause;
        } else {
          if (tight || this.enemies.length + wavePlan.ids.length > cap ||
              !this.formation(wavePlan.ids, ring, wavePlan.dir, ring.r + 104)) return;
          this.clock = 2.4;
        }
        this.say(wavePlan.call, true);
        this.defenseWave++;
        return;
      }
      if (tight || this.enemies.length >= cap || (rest && this.enemies.length > 10)) return;
      if (this.shortcut && this.busStop) {
        const { sentries, ahead, couriers, approach, call } = this.m.ambush;
        const gate = this.targets[0];
        if (!this.watchPosted) {
          const dir = angle(this.busStop, this.shortcut);
          if (this.enemies.length + sentries.length <= cap &&
              this.formation(sentries, this.busStop, dir, dist(this.busStop, this.shortcut) - ahead, true))
            this.watchPosted = true;
          return;
        }
        if (dist(p, gate) < approach) {
          const dir = angle(this.busStop, gate);
          if (this.enemies.length + couriers.length <= cap &&
              this.formation(couriers, vec(gate, dir, -160), dir + Math.PI / 2, 275)) {
            this.say(call, true);
            this.busStop = null;
          }
          return;
        }
      }
      const a = this.rand() * tau;
      const slots = this.m?.defense || this.m?.ambush ? min(size, floor(cap) - this.enemies.length) : size;
      for (let j = 0; j < slots; j++) {
        let dir = (a + (this.time > 49 && j % 2 ? Math.PI : 0) + (this.rand() - 0.5) * 1.2 + tau) % tau;
        if (floor((dir * 8) / tau) === open) dir += tau / 5;
        this.reinforce(dir, (this.daily ? 615 : clamp(this.screenR, 450, 780)) + this.rand() * 95);
      }
    },
    field(pos, kind, r, life, data = {}) {
      if (this.fields.length >= 128) this.fields.shift();
      this.fields.push({ x: pos.x, y: pos.y, kind, r, life, total: life, ...data });
    },
    tickFields(dt) {
      this.mud = false;
      for (let j = this.fields.length - 1; j >= 0; j--) {
        const o = this.fields[j],
          d = dist(this.p, o);
        o.life -= dt;
        if (o.life <= 0) {
          this.fields.splice(j, 1);
          if (o.kind === 'warn') {
            if (o.jump && !o.jump.dead) {
              o.jump.x = o.x;
              o.jump.y = o.y;
              this.move(o.jump, 0, 0);
            }
            if (d < o.r) this.hurt(22, o);
            this.emit('boom', o, o.r);
            for (let a = this.props.length - 1; a >= 0; a--) {
              const b = this.props[a];
              if (dist(o, b) < o.r) this.damageProp(b, 200);
            }
          }
          if (o.kind === 'egg' && !o.egg.dead) {
            o.egg.dead = true;
            this.summon(o, 4, 4);
          }
          continue;
        }
        if (o.kind === 'void' || o.kind === 'tin') {
          this.grid.near(o, o.r, (e) => {
            if (dist(e, o) > o.r) return;
            if (o.kind === 'void') {
              if (!e.boss && !e.stationary) this.move(e, angle(e, o), dt * 190);
              this.hit(e, 85 * dt);
            } else e.slow = 0.55;
          });
        } else if (d < o.r && ['web', 'acid', 'grease'].includes(o.kind)) {
          this.mud = true;
          if (o.kind !== 'web') this.hurt(8, o, true);
        }
      }
      for (let j = this.props.length - 1; j >= 0; j--) {
        const o = this.props[j];
        if (o.ttl && (o.ttl -= dt) <= 0) this.props.splice(j, 1);
      }
    },
    volley(e, n, speed, kind = 'orb', span = tau, offset = 0) {
      for (let j = 0; j < n; j++) {
        const a =
          angle(e, this.p) + offset + (span === tau ? (j * tau) / n : ((j - (n - 1) / 2) * span) / max(1, n - 1));
        this.launch(
          e,
          a,
          speed,
          kind === 'orb' ? 3 : min(2, dist(e, this.p) / speed + 0.18),
          kind === 'pan' ? 18 : 12,
          kind,
          kind === 'web' ? '#ffd7fa' : kind === 'acid' ? '#b5ff55' : '#ff703b',
          { hostile: true, r: kind === 'pan' ? 13 : 8 },
        );
      }
    },
    command(e, dt) {
      const p = this.p,
        d = dist(p, e),
        phase = e.hp / e.max < 0.33 ? 2 : e.hp / e.max < 0.68 ? 1 : 0;
      e.phase = phase;
      if (e.id === 33) e.guard = e.age % 5 < 1.35;
      if (e.id === 30 && d < 490 && e.age % 4 < 2.85)
        this.move(p, angle(p, e), dt * (40 + phase * 11 + e.parts * 12));
      if (e.id === 34 && phase !== e.form) {
        e.form = phase;
        if (phase) {
          this.emit('boom', e, 160);
          this.say(phase === 1 ? 'Lara · Die Formel verändert ihre Gestalt!' : 'Diana · Letzte Mahnung!', true);
          for (let j = 0; j < 8; j++) this.field(vec(e, (j * tau) / 8, 315), 'acid', 70, 14);
        }
      }
      if (e.cool > 0) return;
      const n = e.cast++,
        alt = n % 2;
      e.cool = 2.65 - phase * 0.52;
      switch (e.id) {
        case 27:
          if (alt) this.summon(e, 0, 5 + phase);
          else {
            this.field(p, 'warn', 115, 0.98, { jump: e });
            e.wait = 0.97;
            this.volley(e, 7 + phase * 2, 168);
          }
          break;
        case 28:
          this.volley(e, 3 + phase, 287, 'pan', 1.36);
          this.field(e, 'grease', 99, 6);
          if (alt) this.summon(e, 9, 3);
          break;
        case 29: {
          this.volley(e, 5 + phase, 235, 'web', 2.5);
          const pos = this.point(this.rand() * tau, 255);
          const egg = this.spawn(35, pos, false, { egg: true, hp: 95, max: 95, r: 24 });
          this.field(egg, 'egg', 40, 4, { egg });
          if (phase) this.summon(e, 4, phase);
          break;
        }
        case 30:
          this.volley(e, 6 + 2 * phase, 202, 'junk', tau, n * 0.34);
          if (alt) this.field(p, 'warn', 76, 0.86);
          break;
        case 31:
          if (alt) {
            this.say('Diana · Unangekündigtes Meeting! Raum bitte verlassen.', true);
            this.field(p, 'warn', 167, 1.65);
            this.summon(e, 12, 2);
          } else {
            this.volley(e, 5, 282, 'file', 1.55);
            for (let j = -2; j <= 2; j++) {
              const o = vec(vec(e, e.a, 98), e.a + Math.PI / 2, j * 49);
              if (dist(p, o) > 74) this.props.push({ ...o, kind: 4, r: 25, hp: 75, max: 75, ttl: 5, spin: 0 });
            }
          }
          break;
        case 32:
          this.volley(e, 4 + (3 - e.parts) * 2, 195 + phase * 30, 'grease', alt ? tau : 1.8);
          if (e.parts < 2) this.summon(e, 10, 2);
          break;
        case 33:
          this.summon(e, 19, 1 + phase);
          this.volley(e, 6 + phase * 3, 253, 'orb', alt ? tau : 1.7);
          if (phase === 2) this.field(p, 'warn', 90, 0.8);
          break;
        case 34:
          this.volley(e, 8 + phase * 3, 195 + phase * 18, phase === 1 ? 'web' : 'orb', tau, n * 0.28);
          this.field(p, 'warn', 89 + phase * 14, 1.12);
          if (alt) this.summon(e, [23, 4, 26][phase], 3 + phase);
          if (phase === 2) this.field(e, 'grease', 110, 5);
      }
    },
    horde(dt) {
      this.lastWorld = dt;
      this.casts = 0;
      for (const mob of this.enemies) if (mob.prep && !mob.dead) this.casts++;
      const p = this.p,
        frozen = this.buffs[4] > 0;
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (e.dead) continue;
        e.flash = max(0, e.flash - dt);
        e.brace = max(0, e.brace - dt);
        if (e.burn > 0) {
          e.burn -= dt;
          this.hit(e, dt * e.heat);
          if (e.dead) continue;
        }
        if (e.parent) {
          Object.assign(e, vec(e.parent, e.orbit + e.parent.age * 1.8, 84));
          this.grid.update(e);
          e.a = e.orbit + e.parent.age * 1.8;
          if (dist(e, p) < e.r + p.r) this.hurt(13, e);
          continue;
        }
        if (e.egg || (frozen && !e.boss)) continue;
        e.age += dt;
        e.cool -= dt;
        e.ice -= dt;
        e.slow -= dt;
        e.panic -= dt;
        e.wait -= dt;
        if (e.nest) {
          if (e.cool <= 0) {
            this.summon(e, this.m?.focus ?? 4, 2);
            e.cool = 6;
          }
          continue;
        }
        if (e.ice > 0 || e.wait > 0) continue;
        const ally = this.ally,
          defend = ally && (ally.type !== 'Martin' || this.progress) && e.num % 3 === 1;
        const target = defend ? ally : e.decoyUntil > this.time ? this.decoy : p,
          d = dist(e, target),
          to = angle(e, target),
          ai = e.ai;
        let a = to,
          v =
            e.speed *
            (e.elite ? 1.25 : 1) *
            (e.slow > 0 ? 0.45 : 1) *
            (this.daily?.rule === 1 ? 1.24 : 1) *
            (1 + min(0.65, this.time / 560)) *
            (this.mode === 5 ? 1.16 : 1);
        if (e.boss) {
          this.command(e, dt);
          v *= 1 + e.phase * 0.28;
          if (e.id === 29) a += sin(e.age * 3) * 1.15;
        }
        if (ai === 'special') {
          this.specialMove(e, d, to, a, v);
          a = e.a;
          v = e.velocity;
        }
        if (e.id === 14 && d < 120 && !e.braced) {
          e.plate = 1;
          e.braced = true;
        }
        if (e.id === 23) v *= (e.hp < e.max / 2 ? 1.4 : 1) * (1 + 0.24 * sin(e.age * 7));
        if (e.id === 20) a += 0.6 * cos(e.age * 2.5);
        if (ai === 'slime' && e.cool <= 0) {
          this.field(e, e.id === 18 ? 'web' : 'acid', e.id === 18 ? 38 : 28, 3.2);
          e.cool = 0.85;
        }
        if (ai === 'swarm') a += sin(e.num + e.age * 5) * 0.85;
        if (ai === 'orbit')
          a += (e.id === 15 && floor(e.age / 2) % 2 ? -1 : 1) * (e.num % 2 ? 1 : -1) * (d > 120 ? 1.03 : 0.43);
        if (ai === 'suck' && d < 260 && !defend) this.move(p, to + Math.PI, dt * 52);
        if (ai === 'phase') {
          e.ghost = e.age % 3 < 0.69 && d > 85;
          if (e.ghost) v *= 2;
        }
        if (ai === 'rush' || ai === 'jump') {
          if (e.cool <= 0 && d < 390 && d > 80) {
            e.wait = 0.45;
            e.run = ai === 'jump' ? 0.37 : 0.56;
            e.cool = e.id === 8 && e.cast++ % 2 === 0 ? 1.08 : 3.4;
            e.aim = to;
            continue;
          }
          if (e.run > 0) {
            a = e.aim;
            e.run -= dt;
            v = ai === 'jump' ? 595 : e.id === 16 ? 625 : 505;
            if (e.id === 16 && e.run <= 0) this.field(e, 'web', 55, 1.7);
          }
        }
        if (ai === 'bomb' && dist(e, p) < 73) {
          this.field(e, 'warn', 95, 0.65);
          this.hit(e, 9999);
          continue;
        }
        if (['spit', 'lob', 'heal', 'call', 'warp'].includes(ai)) {
          if (d < 295) a += 1.53;
          if (e.cool <= 0 && d < 530) {
            e.cool = ai === 'call' ? 6 : 2.9;
            if (ai === 'spit' || ai === 'lob')
              this.volley(e, e.id === 11 ? 2 : 1, 204, ai === 'lob' ? 'grease' : 'acid', 0.3);
            if (ai === 'heal')
              this.grid.read(e, 170, (b) => {
                if (b !== e && b.hp < b.max && dist(e, b) < 170 && !b.boss) {
                  b.hp = min(b.max, b.hp + 33);
                  this.emit('link', e, b);
                  return true;
                }
              });
            if (ai === 'call') this.summon(e, e.id === 12 ? 13 : 23, 3);
            if (ai === 'warp') {
              this.emit('warp', e);
              Object.assign(e, this.point(this.rand() * tau, 235));
              this.grid.update(e);
              this.emit('warp', e);
              e.wait = 0.45;
              continue;
            }
          }
        }
        if (e.panic > 0) a += Math.PI;
        let sx = 0, sy = 0;
        if (!e.run && !e.boss && e.wait <= 0) {
          this.grid.read(e, e.r + 31, (b) => {
            if (e === b) return;
            const dx = e.x - b.x,
              dy = e.y - b.y,
              r = e.r + b.r;
            if (abs(dx) > r || abs(dy) > r) return;
            const s = dx * dx + dy * dy;
            if (s >= r * r) return;
            const force = (r / Math.sqrt(s || 0.01) - 1) * 10;
            sx += (dx || 0.03) * force;
            sy += (dy || 0.03) * force;
          });
          sx = clamp(sx, -185, 185);
          sy = clamp(sy, -185, 185);
        }
        if (d < target.r + e.r + 2 && !e.run && e.panic <= 0 && cos(a - to) > 0.6) v = 0;
        e.a = a;
        const x = e.x, y = e.y, fly = this.airborne(e);
        this.moveBy(e, (cos(a) * v + sx) * dt, (sin(a) * v + sy) * dt, true, fly);
        if (!fly) e.step += hypot(e.x - x, e.y - y) / e.r;
        if (dist(e, p) < e.r + p.r + (e.id === 9 ? 6 : 0) && !e.ghost) {
          if (p.inv <= 0 && this.k.thorns) this.hit(e, this.k.thorns * 85);
          if (!e.dead) this.hurt(e.boss ? 22 : e.elite ? 18 : 10 + floor(e.r / 6), e);
        }
        if (defend && d < e.r + ally.r && ally.inv <= 0) {
          ally.hp -= 12;
          ally.inv = 0.65;
        }
      }
    },
  });
})();
