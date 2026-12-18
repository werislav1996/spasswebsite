(() => {
  'use strict';
  const M = globalThis.MIA;
  const duration = [0.4, 0.7, 1];
  const labels = { self: 'Eigenschaden', world: 'Umwelt', team: 'Team' };
  const loss = (n) => '−' + Math.max(1, Math.round(n));
  const arc = (i) => `
    <g class="damage-arc" data-sector="${i}" transform="rotate(${i * 45} 150 150)" opacity="0">
      <path class="arc-rim" pathLength="100" d="M78 58 A117 117 0 0 1 222 58"/>
      <path class="arc-fill" pathLength="100" d="M78 58 A117 117 0 0 1 222 58"/>
      <path class="arc-edge" pathLength="100" d="M82 63 A111 111 0 0 1 218 63"/>
    </g>`;

  class DamageHud {
    constructor(root, settings, sound) {
      this.root = root;
      this.settings = settings;
      this.sound = sound;
      root.innerHTML = `<svg viewBox="0 0 300 300" aria-hidden="true">
        ${Array.from({ length: 8 }, (_, i) => arc(i)).join('')}
      </svg>`;
      this.arcs = root.querySelectorAll('.damage-arc');
      // #vitals selbst wird beim Aktualisieren des Spielstands neu aufgebaut.
      const log = document.createElement('div');
      log.className = 'damage-log';
      log.innerHTML = `
        <div class="damage-loss" hidden>
          <b class="damage-kind" hidden></b>
          <span class="lost-health" aria-label="Lebensverlust">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/></svg><b></b>
          </span>
          <span class="lost-armor" aria-label="Rüstungsverlust">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5l9-3 9 3v7l-9 10-9-10zM12 3v18"/></svg><b></b>
          </span>
        </div>`;
      root.append(log);
      this.log = log;
      this.critical = document.createElement('strong');
      this.critical.className = 'damage-critical';
      this.critical.setAttribute('role', 'status');
      this.critical.textContent = 'KRITISCH';
      document.getElementById('bottom').append(this.critical);
      this.losses = log.querySelector('.damage-loss');
      this.kind = log.querySelector('.damage-kind');
      this.health = log.querySelector('.lost-health');
      this.armor = log.querySelector('.lost-armor');
      this.active = new Map();
      this.reset();
    }

    reset() {
      this.actor = null;
      this.clock = 0;
      this.receipt = null;
      this.active.clear();
      this.impact = null;
      this.root.style.setProperty('--wash', 0);
      this.root.classList.remove('multiple');
      for (const node of this.arcs) node.setAttribute('opacity', '0');
      this.losses.hidden = this.critical.hidden = true;
    }

    push(d) {
      if (d.victim?.spectator || !(d.healthLoss + d.armorLoss > 0)) return;
      if (this.actor && d.victim && this.actor !== d.victim) this.reset();
      this.actor = d.victim;
      this.sound.fx('hurt', d.victim, d, d.victim);

      const key = d.kind === 'world' ? null : d.sector;
      const node = this.arcs[key];
      const t = d.at ?? this.clock;
      let lane = this.active.get(key);
      if (!lane) {
        lane = { hits: [], grade: 0, health: 0, armor: 0 };
        this.active.set(key, lane);
      }
      // Ein kurzer Feuerstoss zählt als ein Treffer. Ein späterer kleiner Treffer
      // verlängert den noch sichtbaren Bogen, ohne dessen Kontur zu verkleinern.
      while (lane.hits.length && t - lane.hits[0].at > 0.100001) {
        const old = lane.hits.shift();
        lane.health -= old.health;
        lane.armor -= old.armor;
      }
      lane.hits.push({ at: t, health: d.healthLoss, armor: d.armorLoss });
      lane.health += d.healthLoss;
      lane.armor += d.armorLoss;
      const total = lane.health + lane.armor + 1e-8;
      lane.grade = Math.max(lane.grade, total >= 40 ? 2 : total >= 15 ? 1 : 0);
      lane.until = this.clock + duration[lane.grade];
      if (node) {
        node.dataset.grade = lane.grade;
        node.dataset.loss = lane.armor > 1e-8 ? (lane.health > 1e-8 ? 'mixed' : 'armor') : 'health';
        node.setAttribute('opacity', '1');
      }

      // Der Seitenrand gehört zur letzten Quelle. Bei Umwelt bleibt er richtungslos.
      this.impact = lane;
      this.root.classList.toggle('multiple', this.active.size > 1);
      this.root.classList.toggle('ambient', !node);
      this.log.classList.toggle('from-left', key >= 5 && key <= 7);
      this.root.style.setProperty('--angle', 180 + key * 45 + 'deg');
      this.root.style.setProperty('--tint', lane.health > 1e-8 ? '250 51 22' : '38 153 255');

      // Bei anhaltendem Schaden wächst der sichtbare Verlust fortlaufend.
      let r = this.receipt;
      if (!r || r.kind !== d.kind || t - r.at > 0.100001) {
        r = this.receipt = { kind: d.kind, health: 0, armor: 0 };
      }
      r.at = t;
      r.until = Math.max(lane.until, this.clock + 0.7);
      r.health += d.healthLoss;
      r.armor += d.armorLoss;
      this.kind.hidden = !labels[d.kind];
      this.kind.textContent = labels[d.kind] || '';
      this.health.hidden = !r.health;
      this.armor.hidden = !r.armor;
      if (r.health) this.health.lastElementChild.textContent = loss(r.health);
      if (r.armor) this.armor.lastElementChild.textContent = loss(r.armor);
      this.losses.hidden = false;
      this.losses.style.opacity = 1;
    }

    update(dt, actor) {
      if (!actor || actor.dead || actor.spectator || (this.actor && this.actor !== actor)) {
        if (this.actor) this.reset();
        return;
      }
      this.actor = actor;
      this.clock += dt;
      const calm = this.settings.calmDamage;
      this.root.classList.toggle('calm', calm);
      const critical = actor.health > 0 && actor.health < 30;
      if (this.critical.hidden === critical) this.critical.hidden = !critical;
      for (const [key, lane] of this.active) {
        const node = this.arcs[key];
        const remaining = lane.until - this.clock;
        if (remaining <= 0) {
          if (node) node.setAttribute('opacity', '0');
          this.active.delete(key);
        } else if (node && remaining < duration[lane.grade] / 3) {
          node.setAttribute('opacity', calm ? 1 : (3 * remaining) / duration[lane.grade]);
        }
      }
      if (this.impact) {
        const { grade, until } = this.impact;
        const fade = Math.max(0, Math.min(1, (until - this.clock) * 3 / duration[grade]));
        this.root.style.setProperty('--wash', calm ? 0 : fade * [0.24, 0.55, 1][grade]);
        if (!fade) this.impact = null;
        this.root.classList.toggle('multiple', this.active.size > 1);
      }
      if (this.receipt) {
        const left = this.receipt.until - this.clock;
        if (left <= 0) {
          this.receipt = null;
          this.losses.hidden = true;
        } else if (left < 0.17) this.losses.style.opacity = calm ? 1 : left / 0.17;
      }
    }
  }

  M.DamageHud = DamageHud;
})();
