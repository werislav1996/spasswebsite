'use strict';
(() => {
  const { Game, vec, angle, dist, weapons, powers, clamp, tau, limit } = CT;
  const { sin, cos, min, max, floor, abs } = Math;
  Object.assign(Game.prototype, {
    nearest(p, r, skip, aim) {
      let best;
      this.grid.near(p, r, (e) => {
        if (e === skip || skip?.has?.(e)) return;
        const d = dist(p, e);
        if (d < r && (aim === undefined || cos(angle(p, e) - aim) > 0.92)) {
          best = e;
          r = d;
        }
      });
      return best;
    },
    reload() {
      const p = this.p;
      if (!p.reload && p.ammo < this.capacity && !this.buffs[13] && !this.buffs[7]) {
        p.reload = p.load = this.gun.load * 0.78 ** this.k.load * (this.rank >= 1 ? 0.86 : 1);
        this.emit('reload', p);
      }
    },
    power(id) {
      if (this.k.vamp && id < 2) id = 8;
      if (this.m?.type === 'fixed' && id === 13) id = 6;
      this.message(powers[id]);
      this.emit('pickup', this.p, id);
      if (id < 2) {
        this.heal((id ? 65 : 26) * (1 + 0.65 * this.k.food));
        this.cans++;
        this.emit('mew', this.p);
        this.p.happy = 1;
        if (id === 1) this.say('Lara · Ted, bitte friss das nicht.');
      } else if (id === 8) this.p.shield = max(this.p.shield, min(200, this.p.shield + 55));
      else if (id === 9) this.pulse();
      else {
        this.buffs[id] = [0, 0, 5, 7, 4, 14, 9, 9, 0, 0, 12, 14, 10, 8][id] * (1 + 0.3 * this.k.time);
        if (id === 7 || id === 13) {
          this.p.reload = 0;
          this.p.ammo = this.capacity;
        }
      }
    },
    drop(p, id, rank) {
      if (this.drops.length >= 70) this.drops.shift();
      const weapon = rank !== undefined;
      if (weapon) this.found[id] = true;
      this.drops.push({ x: p.x, y: p.y, life: weapon ? 18 : 13, weapon, id, rank });
    },
    loot(e) {
      if (e.boss) {
        this.drop(e, 1);
        if (!this.locked) this.drop(vec(e, 0.3, 55), this.pick([27, 34, 36, 37]), 4);
        return;
      }
      if (!this.locked && (this.kills === 4 || e.elite || this.rand() < 0.053)) {
        const rank = min(4, floor(this.rand() ** 3 * 4) + this.k.luck + Number(e.elite));
        const id = (this.id + 1 + floor(this.rand() * 37)) % 38;
        this.drop(e, id, rank);
        if (this.k.options) this.drop(vec(e, 0, 75), (id + 11) % 38, rank);
      } else if (this.rand() < 0.093 || this.kills === 8)
        this.drop(e, this.health < 0.45 && this.rand() < 0.39 ? 0 : floor(this.rand() * 14));
    },
    pulse() {
      const p = this.p,
        r = 225 + 50 * this.k.pulse;
      this.blast(p, r, 145 + this.k.pulse * 60, 'wave');
      for (const b of this.bullets) if (b.hostile && dist(b, p) < r) b.life = 0;
      p.inv = max(p.inv, 0.32);
      this.emit('pulse', p, r);
    },
    link(from, to, dmg) {
      this.emit('link', from, to);
      this.hit(to, dmg);
    },
    hit(e, dmg, crit = false) {
      if (e.dead || e.ghost || e.guard) return;
      if (e.ai === 'tank' && cos(angle(e, this.p) - e.a) > 0.45) dmg *= 0.5;
      if (e.boss && e.parts > 0) dmg *= 0.58;
      e.hp -= dmg;
      e.flash = 0.085;
      this.emit('hit', e, dmg, crit);
      if (e.hp > 0) return;
      e.dead = true;
      this.emit('kill', e, crit);
      if (e.parent) {
        e.parent.parts--;
        if (e.parent.id === 32) this.summon(e, 8, 2);
        return;
      }
      if (e.egg) return;
      if (e.nest) {
        this.progress++;
        this.emit('boom', e, 65);
        this.drop(e, 8);
        return;
      }
      const k = this.k;
      this.kills++;
      this.combo++;
      this.peak = max(this.peak, this.combo);
      this.comboTime = 2.5 + k.streak * 2;
      if (this.m?.type === 'hunt' && e.id === this.m.focus) this.progress++;
      if (this.m?.type === 'clear') this.progress = min(this.m.goal - 1, this.progress + 1);
      const value = (e.boss ? 55 : e.elite ? 6 : 1) * (1 + 0.5 * k.risk);
      this.score += Math.round((100 + min(50, this.combo) * 4) * value * this.danger);
      this.xp += Math.round(12 * value * (this.buffs[5] || this.daily?.rule === 0 ? 2 : 1));
      this.heal(k.leech * 0.45 + k.vamp * 1.6);
      if (k.haste) this.pace = 2;
      if (k.zoom && this.combo % 20 === 0) this.zoom = 4;
      if (k.nip && this.kills % 15 === 0) this.buffs[6] = max(this.buffs[6], 4);
      if (crit && this.combo % 7 === 0) this.emit('mew', this.p);
      if (this.kills === 1000) this.say("1'000 Gegner später hat Ted immer noch Hunger.", true);
      else if (this.combo % 40 === 0)
        this.say(
          this.pick([
            'Diana · Wer hat diese Produktion genehmigt?',
            'Lara · Ich glaube, die Mutation entwickelt sich weiter.',
            'Der Feierabend wurde abgesagt.',
            'Martin · Ich wollte heute wirklich pünktlich Feierabend machen.',
          ]),
        );
      if (e.ai === 'split') this.summon(e, 23, 3);
      if (e.boss) {
        this.bossKills++;
        this.trophies.push(e.id);
        this.boss = null;
        this.slow = 1.15;
        this.freeze = 0.085;
        this.damage += 50000;
        this.emit('finale', e);
        this.p.inv = 2;
        for (const part of this.enemies) if (part.parent === e) part.dead = true;
        if (this.m || this.mode === 4) {
          this.finish = 1.35;
          for (const mob of this.enemies) mob.dead = true;
        } else {
          this.pending++;
          this.nextBoss = this.time + max(42, 85 - 4 * this.bossKills);
        }
      } else if (e.elite) this.freeze = 0.025;
      this.loot(e);
    },
    damageProp(o, dmg) {
      if (o.fixed || o.hp <= 0) return;
      o.hp -= dmg;
      if (o.hp > 0) return;
      this.damage += 1250 + this.arena * 650;
      this.emit('boom', o, 44);
      this.props.splice(this.props.indexOf(o), 1);
      this.say(
        this.pick([
          'Martin · Ted, das war eigentlich meine Fabrik.',
          'Diana · Der Sachschaden wird dir vom Nassfutter abgezogen.',
          'Die Versicherung hat den Chat verlassen.',
          'Martin wurde über den Sachschaden noch nicht informiert.',
        ]),
      );
    },
    blast(at, r, dmg, kind) {
      if (kind !== 'wave' || r < 200) this.emit('boom', at, r);
      this.grid.near(at, r + 65, (e) => {
        const d = max(0, dist(e, at) - e.r);
        if (d > r) return;
        this.hit(e, dmg * (1 - (0.55 * d) / r));
        if (!e.boss && !e.stationary)
          this.move(e, angle(at, e), kind === 'pull' ? -min(95, d) : kind === 'wave' ? 88 : 14);
        if (kind === 'burger' || kind === 'fire') {
          e.burn = 2;
          e.heat = 36;
        }
      });
      for (let j = this.props.length - 1; j >= 0; j--) {
        let o = this.props[j];
        if (dist(o, at) < r + o.r) this.damageProp(o, dmg);
      }
    },
    launch(p, a, v, life, dmg, kind, color, options = {}) {
      if (this.bullets.length >= 900) return;
      const b = this.pool.pop() || {};
      Object.assign(
        b,
        {
          x: p.x,
          y: p.y,
          a,
          v,
          life,
          total: life,
          dmg,
          kind,
          color,
          pierce: 0,
          blast: 0,
          bounce: 0,
          chain: 0,
          crit: false,
          ice: false,
          fire: 0,
          hostile: false,
          r: 3,
          record: null,
          seen: null,
          age: 0,
        },
        options,
      );
      this.bullets.push(b);
      return b;
    },
    shoot() {
      const p = this.p,
        k = this.k,
        w = this.gun,
        rank = this.buffs[13] ? 4 : this.rank;
      const n = w.n + k.double + k.triple + (rank === 4 ? 1 : 0) + (this.mode === 6 ? w.n : 0);
      const spread = w.spread * (1 + k.wild * 0.65) * 0.72 ** k.aim;
      p.spin = min(1, p.spin + 0.12);
      const rate =
        w.rate *
        (1 + 0.18 * k.tempo + 0.45 * k.wild) *
        (this.buffs[6] ? 2 : 1) *
        (this.boost ? 1.5 : 1) *
        (w.kind === 'spin' ? 0.35 + 0.65 * p.spin : 1);
      p.fire += 1 / min(54, rate);
      p.recoil = 0.112;
      if (!this.buffs[13] && !this.buffs[7] && this.daily?.rule !== 2 && this.rand() >= k.free * 0.18) p.ammo--;
      this.shotsFired++;
      this.gunUse[w.id] = (this.gunUse[w.id] || 0) + 1;
      const side = w.kind === 'dual' && this.shotsFired % 2 ? 13 : -13;
      const muzzle = vec(vec(p, p.a, w.id < 3 ? 31 : 43), p.a + Math.PI / 2, side);
      const origin = vec(p, p.a + Math.PI / 2, side * 0.35);
      this.emit('shot', muzzle, w, p.a);
      const v = w.speed * (1 + 0.25 * k.velocity),
        wave = w.kind === 'wave';
      for (let j = 0; j < n; j++) {
        const crit = this.rand() < min(0.9, (0.055 + k.crit * 0.12) * (w.kind === 'scope' ? 2 : 1));
        let a =
          p.a +
          (n > 1
            ? (j / (n - 1) - 0.5) * max(0.095, spread) + ((this.rand() - 0.5) * spread) / n
            : (this.rand() - 0.5) * spread);
        if (w.kind === 'helix') a += sin(this.shotsFired * 1.4) * 0.13;
        const damage =
          w.dmg *
          (1 + k.power * 0.22) *
          (1 + rank * 0.15) *
          (1 + k.glass) *
          (1 + k.rage * (1 - this.health) * 0.9) *
          (crit ? 2 : 1) *
          (w.kind === 'pointer' ? 1 + p.spin : 1);
        this.shots++;
        this.launch(origin, a, v, w.range / w.speed, damage, w.kind, w.color, {
          pierce: w.pierce + k.pierce + Number(rank >= 2),
          crit,
          record: true,
          blast: w.blast + 28 * k.blast,
          bounce: k.bounce + (w.kind === 'bounce' ? 2 : 0),
          chain: k.chain + (['chain', 'end'].includes(w.kind) ? 4 : 0),
          ice: w.kind === 'ice' || (k.ammo && this.shotsFired % 5 === 0),
          fire: 16 * k.burn + (rank >= 3 || w.kind === 'fire' ? 30 : 0),
          r: wave ? 34 : w.kind === 'chair' ? 15 : w.blast ? 8 : 4,
        });
      }
    },
    impact(b, e) {
      if (b.record) {
        this.hits++;
        b.record = false;
      }
      this.hit(e, b.dmg, b.crit);
      if (b.ice || b.kind === 'zap') e.ice = e.boss ? 0.08 : b.ice ? 0.94 : 0.17;
      if (b.fire) {
        e.burn = 2.1;
        e.heat = b.fire;
      }
      if (b.kind === 'grit') e.slow = 2;
      if (b.kind === 'mint' && !e.boss) e.panic = 1;
      if (!e.stationary && !e.boss && ['chair', 'push', 'wave'].includes(b.kind))
        this.move(e, b.a, b.kind === 'chair' ? 80 : 36);
      if (b.chain) {
        let from = e,
          chain = new Set([e]);
        for (let j = 0; j < b.chain; j++) {
          const to = this.nearest(from, 158, chain);
          if (!to) break;
          this.link(from, to, b.dmg * 0.64);
          chain.add(to);
          from = to;
        }
      }
      if (b.pierce || b.bounce) {
        (b.seen ??= new Set()).add(e);
        if (b.bounce) {
          const next = this.nearest(e, 330, b.seen);
          if (next) {
            b.a = angle(b, next);
            b.bounce--;
            return;
          }
        }
        if (b.pierce > 0) {
          b.pierce--;
          return;
        }
      }
      b.life = 0;
    },
    detonate(b) {
      if (b.hostile) {
        if (['grease', 'acid', 'web'].includes(b.kind) && dist(b, this.p) < 600) this.field(b, b.kind, 49, 3);
        return;
      }
      if (b.blast) this.blast(b, b.blast, b.dmg * 0.77, b.kind);
      if (b.kind === 'void' || b.kind === 'tin') this.field(b, b.kind, b.blast + 28, 2.8);
      if (b.kind === 'cluster')
        for (let j = 0; j < 8; j++) this.launch(b, (j * tau) / 8, 530, 0.32, 61, 'frag', b.color, { blast: 44 });
    },
    projectiles(dt, world) {
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i],
          t = b.hostile ? world : dt;
        if ((b.kind === 'seek' || b.kind === 'fish') && b.life > 0) {
          const e = this.nearest(b, 380, b.seen);
          if (e) b.a += sin(angle(b, e) - b.a) * min(1, 9 * t);
        }
        const n = Math.ceil((b.v * t) / 18) || 1,
          step = t / n;
        for (let s = 0; s < n && b.life > 0; s++) {
          b.age += step;
          b.life -= step;
          b.x += cos(b.a) * b.v * step;
          b.y += sin(b.a) * b.v * step;
          if (abs(b.x) > limit || abs(b.y) > limit) {
            b.life = 0;
            break;
          }
          if (b.kind === 'lob' && b.age < 0.43) continue;
          if (b.hostile) {
            if (dist(b, this.p) < b.r + this.p.r) {
              this.hurt(b.dmg, b);
              b.life = 0;
            }
          } else
            this.grid.near(b, b.r + 60, (e) => {
              if (e.ghost || b.seen?.has(e) || abs(e.x - b.x) > b.r + e.r || dist(e, b) > e.r + b.r) return;
              this.impact(b, e);
              return b.life <= 0;
            });
          if (b.life > 0)
            for (const o of this.props) {
              if (abs(o.x - b.x) < o.r && dist(b, o) < o.r) {
                this.damageProp(o, b.dmg);
                this.emit('chip', b);
                b.life = 0;
                break;
              }
            }
        }
        if (b.life <= 0) {
          this.detonate(b);
          b.seen = null;
          this.pool.push(b);
          this.bullets[i] = this.bullets.at(-1);
          this.bullets.pop();
        }
      }
    },
  });
})();
