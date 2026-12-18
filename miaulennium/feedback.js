// Eigene Treffer und Todesursache. Nur bestätigter Verlust von Leben und Rüstung zählt.
(() => {
  'use strict';
  const M = globalThis.MIA;
  const distance = (a, b) => Math.round(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z));
  class Feedback {
    constructor({ number, frag, death, face, icon, name, settings }) {
      Object.assign(this, { number, frag, death, face, icon, name, settings });
      this.reset();
    }
    reset() {
      this.number.hidden = this.frag.hidden = this.death.hidden = true;
      this.burst = this.down = null;
      this.until = 0;
    }
    hurt(g, d) {
      if (
        d.attacker !== g.player ||
        d.kind !== 'enemy' ||
        g.player.dead ||
        g.player.spectator ||
        !this.settings.damageNumbers
      )
        return;
      const loss = d.healthLoss + d.armorLoss;
      if (!(loss > 0)) return;
      if (!this.burst || this.burst.target !== d.victim || g.time - this.burst.time > 0.19)
        this.burst = { target: d.victim, value: 0 };
      const hit = this.burst;
      hit.value += loss;
      hit.time = g.time;
      this.number.textContent = Math.max(1, Math.round(hit.value));
      this.number.className = d.healthAfter <= 0 ? 'fatal' : d.armorLoss > 0 ? 'armoured' : '';
    }
    kill(g, d) {
      const { victim, attacker, head, weapon } = d,
        me = g.player;
      if (me.spectator) return;
      const gun = M.weapons[weapon],
        tag = gun ? this.icon(weapon) : '';
      if (victim === me) {
        const rival = attacker && attacker !== me;
        this.until = 0;
        this.burst = null;
        this.down = { time: g.time, delay: me.respawn };
        const label = !attacker
          ? 'Arena'
          : !rival
            ? 'Eigenschaden'
            : g.teams && attacker.team === me.team
              ? 'Eigenes Team'
              : head
                ? 'Kopftreffer'
                : 'Erwischt von';
        const cause = attacker && gun ? gun.name : 'Umgebung';
        const detail = rival
          ? distance(me, attacker) +
            ' m &nbsp; · &nbsp; ' +
            (attacker.dead ? 'Auch ausgeschieden' : Math.ceil(attacker.health) + ' LP übrig')
          : '';
        this.death.innerHTML =
          (rival ? this.face(attacker.index) : '') +
          '<div><small>' +
          label +
          '</small><strong>' +
          (rival ? this.name(attacker) : cause) +
          '</strong>' +
          (rival ? '<span>' + cause + ' &nbsp; · &nbsp; ' + detail + '</span>' : '') +
          '</div>' +
          (attacker ? tag : '') +
          '<i></i>';
        this.progress = this.death.querySelector('i');
      } else if (attacker === me && !me.dead && (!g.teams || victim.team !== me.team)) {
        this.until = g.time + 1.45;
        this.frag.innerHTML =
          tag +
          '<div><small>' +
          (head ? 'Kopftreffer' : 'Abschuss') +
          ' · ' +
          distance(me, victim) +
          ' m</small><strong>' +
          this.name(victim) +
          '</strong></div>';
      }
    }
    draw(g, watch) {
      const t = g.time,
        active = watch === g.player && !watch.dead && !watch.spectator;
      const age = this.burst ? t - this.burst.time : Infinity;
      this.number.hidden = !active || !this.settings.damageNumbers || age > 0.61;
      if (!this.number.hidden) {
        this.number.style.opacity = Math.min(1, (0.61 - age) / 0.19);
        this.number.style.transform = this.settings.calmDamage ? 'none' : 'translateY(' + -age * 1.2 + 'em)';
      }
      this.frag.hidden = !active || t >= this.until;
      if (!this.frag.hidden) this.frag.style.opacity = Math.min(1, (this.until - t) * 5);
      if (!g.player.dead) this.down = null;
      this.death.hidden = !this.down || watch !== g.player;
      if (!this.death.hidden)
        this.progress.style.transform =
          'scaleX(' + Math.max(0, Math.min(1, g.player.respawn / this.down.delay)) + ')';
    }
  }
  M.Feedback = Feedback;
})();
