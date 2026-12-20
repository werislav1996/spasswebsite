(() => {
  'use strict';
  const M = (globalThis.MIA ||= {});
  M.teamModes = ['ctc', 'tdm', 'dom', 'assault'];
  M.modes = {
    assault: [
      'Assault',
      'Überlade drei Anlagen der Reihe nach. Bleib dafür im goldenen Ring. Nach dem Seitenwechsel zählen die erreichten Ziele und die benötigte Zeit.',
    ],
    ctc: ['Capture the Can', 'Hol die gegnerische Dose und bring sie zur eigenen. Deine Dose muss zu Hause sein.'],
    dm: ['Deathmatch', 'Jeder gegen jeden. Ein Frag zählt einen Punkt, eine Selbsteliminierung kostet einen.'],
    tdm: ['Team Deathmatch', 'Gemeinsam bis zum Fraglimit. Halte deinem Team den Rücken frei.'],
    dom: ['Domination', 'Berühre die drei Relais. Alle zwei Sekunden zählt jedes gehaltene Relais einen Punkt.'],
    lms: [
      'Last Man Standing',
      'Du startest mit allen regulären Waffen. Wer als Letzter ein Leben übrig hat, gewinnt.',
    ],
    insta: ['Instagib', 'Ein Strahl, ein Treffer. Alle kämpfen mit unbegrenzter Schockenergie.'],
  };
  M.power = {
    small: 'Vitalzelle',
    health: 'Medikit',
    mega: 'Übergesundheit',
    light: 'Kevlar',
    heavy: 'Panzerung',
    shield: 'Schutzfeld',
    damage: 'Doppelschaden',
    invis: 'Tarnfeld',
    jump: 'Sprungverstärker',
  };
  M.skillNames = ['Neuling', 'Rekrut', 'Veteran', 'Profi', 'Meister', 'Titan'];
  M.ladder = [
    ['Qualifikation', 1, 'dm', 4, 5, 0],
    ['Stahlliga', 2, 'dm', 6, 10, 0],
    ['Team-Liga', 7, 'tdm', 8, 15, 1],
    ['Relais-Liga', 5, 'dom', 8, 60, 1],
    ['Polarkreis', 4, 'ctc', 6, 2, 2],
    ['Orbitalfinale', 0, 'ctc', 8, 3, 2],
    ['Elite', 3, 'insta', 5, 10, 3],
    ['Der letzte Vertrag', 6, 'lms', 2, 4, 5],
  ].map(([name, map, mode, count, limit, skill], stage) => ({
    name,
    map,
    mode,
    count,
    limit,
    lives: limit,
    skill,
    stage,
    minutes: mode === 'ctc' ? 12 : 8,
    boss: stage === 7,
  }));
  // Optional after 08/08. No stage number, rival slot or ninth armour tier.
  M.assaultFinal = Object.freeze({
    name: 'Abschlussliga', assaultFinal: true, map: 8, mode: 'assault', count: 8,
    limit: 3, minutes: 3, skill: 4, friendly: false,
  });
  // Jede Liga stellt ihre freischaltbare Figur auf die Gegenseite. Bei einer Wiederholung
  // mit derselben Figur tritt ein anderer Ligakämpfer an. Axiom bleibt der Endgegner.
  M.rivalIndex = (stage, index) => {
    const featured = 8 + stage;
    return stage !== 7 && featured === index ? 8 + ((stage + 1) % 7) : featured;
  };
  const point = (a) => ({ x: a.x, y: a.y, z: a.z });
  const colors = ['Rot', 'Blau'];
  const timers = ['hit', 'dodge', 'dodgeDelay', 'damage', 'invis', 'shield', 'jumpBoost', 'confirm', 'grace'];
  const MAX = Number.MAX_SAFE_INTEGER;
  // Relativ zum Blick beim Einschlag. Ein senkrechter Treffer hat keine Seite.
  function hitSector(victim, source) {
    if (!source || !(Math.hypot(source.x, source.z) > 1e-5)) return null;
    const angle = Math.atan2(source.x, -source.z) - victim.yaw;
    return ((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8;
  }
  // Wandeinbauten liegen bündig auf vorhandenen Festkörpern. Die Kollisionsform
  // bleibt erhalten, auch wenn das Schutzglas zerspringt.
  M.fixtures = function (map) {
    const fixtures = [];
    const color = [0x74dbff, 0xffae4c, 0xff7828, 0x77f8df, 0x9afaff, 0x40ebca, 0x70c8ff, 0xffb651, 0x69e6ff][
      map.id
    ];
    const add = (b, nx, nz, height, lamp = false, shift = 0) => {
      const w = lamp ? 0.68 : 1.58,
        h = lamp ? 1.32 : 0.92;
      const y = b.y - b.h / 2 + height;
      if ((nx ? b.d : b.w) < w || height + h / 2 > b.h + 0.01) return;
      fixtures.push({
        x: b.x + (nx * b.w) / 2 + nz * shift,
        y,
        z: b.z + (nz * b.d) / 2 - nx * shift,
        nx,
        nz,
        w,
        h,
        lamp,
        color: lamp ? 0xffbd57 : color,
        broken: false,
        brokenAt: -1,
      });
    };
    for (const b of map.boxes) {
      if (b.passage) continue;
      const x = Math.sign(b.x),
        z = Math.sign(b.z);
      switch (b.style) {
        case 'gate':
          add(b, x, 0, 1.58, b.z < 0);
          add(b, -x, 0, 1.65, b.z > 0);
          break;
        case 'column':
        case 'pillar':
          add(b, 0, -z, b.h > 8 ? 1.84 : 1.55, true);
          break;
        case 'screen':
        case 'vent':
        case 'antenna':
        case 'tower':
          add(b, 0, -z, Math.min(1.58, b.h / 2), b.style === 'tower');
          break;
        case 'core':
          for (const side of [-1, 1]) add(b, side, 0, 4.32, true);
          break;
        case 'support':
          if (map.id === 6) for (const side of [-1, 1]) add(b, 0, side, 1.65);
          break;
        case 'crate':
          if (b.h >= 1.6 && Math.abs(b.z) > 1) add(b, 0, b.y < 0 && b.w < 3 ? z : -z, Math.min(1.35, b.h / 2), b.w < 3);
          break;
        case 'armor':
          if (map.id === 8 && Math.abs(b.x) === 38 && b.y < 4) add(b, x, 0, 1.68, true);
          break;
      }
    }
    return fixtures;
  };
  // Nur die tatsächliche Auflagefläche entscheidet, auch bei gestapelten Wegen.
  function surfaceUnder(g, a) {
    const style = g.trace({ x: a.x, y: a.y + 0.32, z: a.z }, { x: 0, y: -1, z: 0 }, 0.72)?.style;
    if (style === 'snow' || style === 'ice') return 'snow';
    if (style === 'glass') return 'glass';
    if (style === 'dune' || style === 'sand') return 'sand';
    if (
      ['stone', 'rock', 'pillar', 'column', 'apse'].includes(style) ||
      ([1, 5, 7].includes(g.map.id) && ['deck', 'wall', 'ramp', 'steps'].includes(style))
    )
      return 'stone';
    return 'metal';
  }
  class Game extends M.World {
    constructor(opts = {}, fx = () => {}) {
      super(M.makeMap(opts.map || 0));
      this.options = opts;
      this.fixtures = M.fixtures(this.map);
      this.mode = opts.mode || 'ctc';
      this.skill = opts.skill ?? 1;
      this.teams = M.teamModes.includes(this.mode);
      this.limit = opts.limit || { dom: 80, ctc: 3 }[this.mode] || 15;
      this.friendly = !!opts.friendly;
      this.time = 0;
      this.hurtSeq = 0;
      this.remaining = (opts.minutes ?? 8) * 60 || Infinity;
      this.scores = [0, 0];
      this.overtime = false;
      this.done = false;
      this.won = false;
      this.leader = -1;
      this.first = false;
      this.rng = opts.rng || Math.random;
      this.fx = fx;
      this.projectiles = [];
      this.actors = [];
      // Im Einzelkampf auch an Abzweigungen starten. Die Basen und ihre
      // Sichtschutze bleiben für Mannschaftsspiele reserviert.
      this.starts = this.map.spawns;
      if (!this.teams) {
        const m = this.map,
          avoid = [...m.pads, ...m.portals, ...m.items];
        const free = m.nodes.filter(
          (n) =>
            !n.kind &&
            n.links.length >= 2 &&
            Math.abs(n.x) < m.distance - 7 &&
            this.fits(n) &&
            !avoid.some((p) => M.close(p, n, 1.65)) &&
            Math.abs(this.floor(n) - n.y) < 0.1,
        );
        const starts = [];
        for (const n of free)
          if (!starts.some((p) => M.close(n, p, 6))) {
            const route = n.links
              .map((j) => m.nodes[j])
              .find((v) => !v.kind && this.clear({ ...n, y: n.y + 1.6 }, { ...v, y: v.y + 1.6 }));
            if (route) starts.push({ ...point(n), yaw: Math.atan2(route.x - n.x, n.z - route.z) });
          }
        if (starts.length >= 4) this.starts = starts.concat(m.spawns.slice(0, 2), m.spawns.slice(-2));
      }
      if (this.mode === 'assault') {
        this.roundTime = this.remaining === Infinity ? 180 : this.remaining;
        this.remaining = this.roundTime;
        this.attack = 0;
        this.progress = 0;
        this.firstTime = 0;
        this.suddenWinner = -1;
      }
      this.points = this.map.points.map((p) => ({ ...p, team: -1 }));
      this.tick = 2;
      this.cans = this.map.bases.map((p, team) => ({ ...p, team, carrier: null, home: true, wait: 0 }));
      this.items = this.mode === 'insta' ? [] : this.map.items.map((i) => ({ ...i, wait: 0 }));
      const index = opts.boss && opts.index === 15 ? 0 : opts.index || 0,
        others = Array.from({ length: 16 }, (_, i) => i).filter((i) => i !== index);
      for (let j = others.length - 1; j > 0; j--) {
        const k = Math.floor(this.rng() * (j + 1));
        [others[j], others[k]] = [others[k], others[j]];
      }
      if (Number.isInteger(opts.stage) && M.ladder[opts.stage]) {
        const pos = others.indexOf(M.rivalIndex(opts.stage, index));
        if (pos > 0) [others[0], others[pos]] = [others[pos], others[0]];
      }
      this.duel = [0, 0];
      this.finalePhase = false;
      for (let id = 0; id < (opts.count || 8); id++) {
        const a = {
          id,
          index: id ? (opts.boss ? 15 : others[id - 1]) : index,
          regalia: id === 0 ? opts.regalia || 0 : id === 1 && Number.isInteger(opts.stage) ? opts.stage + 1 : 0,
          bestStreak: 0,
          bot: id !== 0 || !!opts.auto,
          team: this.teams ? (id + (opts.team || 0)) % 2 : -1,
          score: 0,
          deaths: 0,
          frags: 0,
          captures: 0,
          returns: 0,
          lives: opts.lives || 5,
          combo: 0,
          streak: 0,
          lastKill: -10,
          picks: 0,
          headshots: 0,
        };
        this.spawn(a);
        this.actors.push(a);
      }
      this.player = this.actors[0];
      this.rival = this.actors[1];
    }
    event(message, voice, priority = 1) {
      this.fx('event', this.player, { message, voice, priority });
    }
    spawn(a) {
      let chosen,
        best = -Infinity;
      for (const p of this.starts) {
        if (this.teams && p.team !== a.team) continue;
        let value = this.rng() * 3;
        for (const b of this.actors)
          if (b !== a && !b.dead) {
            const d = Math.hypot(b.x - p.x, b.y - p.y, b.z - p.z);
            if (d < 1.2) value -= 200;
            if (!this.teams || a.team !== b.team) {
              value -= 45 / (1 + d);
              if (this.clear({ x: p.x, y: p.y + 1.6, z: p.z }, { x: b.x, y: b.y + 1, z: b.z })) value -= 25;
            }
          }
        if (value > best) {
          chosen = p;
          best = value;
        }
      }
      // Beim ersten Betreten schaut der Mensch aus dem Hangar auf Schiff und Sockel.
      // Bei jedem Wiedereinstieg hat wieder der sichere Weg Vorrang.
      if (
        this.map.id === 8 &&
        this.mode === 'ctc' &&
        !a.deaths &&
        (!a.bot || this.options.humanTeams?.includes(a.team)) &&
        !this.actors.some((b) => b.team === a.team)
      ) {
        chosen = this.starts.find((p) => p.hero && p.team === a.team) || chosen;
      }
      const p = chosen || this.map.spawns[0],
        dominion = this.map.id === 8,
        insta = this.mode === 'insta',
        all = this.mode === 'lms';
      Object.assign(a, point(p), {
        vx: 0,
        vy: 0,
        vz: 0,
        yaw: p.yaw || 0,
        pitch: 0,
        grounded: true,
        dead: false,
        health: 100,
        armor: all ? 75 : 0,
        carry: -1,
        streak: 0,
        combo: 0,
        lastKill: -10,
        launch: 0,
        warp: 0,
        weapon: insta || dominion ? 4 : all ? 9 : 2,
        airJump: false,
        wallUsed: false,
        jumpPressed: false,
        haste: 0,
        adrenaline: a.adrenaline ?? 0,
        respawn: 0,
        dual: false,
        brain: null,
        deathTime: 0,
        owned: M.weapons.map((w, j) => (insta ? j === 4 : (all && j !== 11) || [0, 2, 12].includes(j))),
        ammo: M.weapons.map((w, j) => (insta ? (j === 4 ? MAX : 0) : all && j !== 11 ? w.max : j === 2 ? 48 : 0)),
      });
      if (dominion && !insta && !all) {
        a.owned[4] = true;
        a.ammo[4] = M.weapons[4].ammo;
      }
      for (const k of timers) a[k] = 0;
      a.grace = 1;
      delete a.pickWeapon;
      M.resetMotion(a);
      M.resetCombat(a);
    }
    breakDecor(p, wall, radius = 0) {
      if (wall && !wall.nx && !wall.nz) return;
      for (const panel of this.fixtures) {
        if (panel.broken) continue;
        const { nx, nz } = panel,
          dx = p.x - panel.x,
          dy = p.y - panel.y,
          dz = p.z - panel.z;
        if (radius) {
          // Eine Explosion auf der anderen Wandseite darf das Glas nicht treffen.
          if (
            dx * nx + dz * nz < -0.002 ||
            dx * dx + dy * dy + dz * dz > radius * radius ||
            !this.clear(p, { x: panel.x + nx * 0.15, y: panel.y, z: panel.z + nz * 0.15 })
          )
            continue;
        } else if (
          !wall ||
          nx !== wall.nx ||
          nz !== wall.nz ||
          Math.abs(dx * nx + dz * nz) > 0.018 ||
          Math.abs(dy) > panel.h / 2 ||
          Math.abs(dx * nz - dz * nx) > panel.w / 2
        )
          continue;
        panel.broken = true;
        panel.brokenAt = this.time;
        this.fx(
          'break',
          { x: panel.x + nx * 0.16, y: panel.y, z: panel.z + nz * 0.16 },
          { normal: { x: nx, y: 0, z: nz }, nx, ny: 0, nz, color: panel.color, material: 'glass' },
        );
      }
    }
    footfall(a, wasGrounded, x, z, vy, y = a.y, dt = 1 / 60) {
      const travel = Math.hypot(a.x - x, a.z - z);
      a.walkSpeed = 0;
      if (a.dead || a.remote || a.warp > 0 || travel > 1.25) {
        a.swimDistance = 0;
        return;
      }
      const line = this.map.waterY;
      if (a.swimming || y < line) {
        // Ein Übergang ersetzt den normalen Kontakt, auch beim Ausstieg über eine Treppe.
        const entering = y >= line && (a.y < line || (y > line && a.y === line));
        const crossing = entering || (y < line && a.y >= line);
        a.swimDistance += Math.hypot(travel, a.y - y);
        if (!crossing && a.swimDistance < 2.6) return;
        const water = crossing ? (entering ? 'enter' : 'surface') : 'swim';
        a.swimDistance = crossing ? 0 : a.swimDistance - 2.6;
        if (crossing) {
          // Ein kurzer Stoss knapp unter der Linie kann im nächsten Tick schon wieder sinken.
          if (this.time < a.nextWaterAccent) return;
          a.nextWaterAccent = this.time + 0.2;
        }
        this.fx('foot', a, {
          actor: a, material: 'water', water, side: 0,
          weight: water === 'enter' ? Math.min(1.6, 0.93 + Math.abs(vy) / 24) : water === 'surface' ? 0.8 : 0.42,
        });
        return;
      }
      a.swimDistance = 0;
      if (!a.grounded) return;
      const impact = a.impact || -vy;
      const landing = !wasGrounded && impact > 1.5;
      if (landing) {
        a.landing = Math.min(1, impact / 12);
        a.stepSide *= -1;
        a.stride = a.stepSide > 0 ? Math.PI : 0;
      } else {
        if (!wasGrounded || !travel) return;
        a.walkSpeed = travel / dt;
        // Ein Fusswechsel pro 2,28 m. Der Restweg bleibt auch beim Stoppen erhalten.
        a.stride = (a.stride + travel * Math.PI / 2.28) % (2 * Math.PI);
        const side = a.stride >= Math.PI ? 1 : -1;
        if (side === a.stepSide) return;
        a.stepSide = side;
      }
      this.fx('foot', a, {
        actor: a,
        material: surfaceUnder(this, a),
        side: a.stepSide,
        landing,
        weight: landing ? Math.min(1.8, 0.95 + impact / 26) : Math.min(1, a.walkSpeed / 8),
      });
    }
    hurt(v, k, n, weapon, head = false, source = null) {
      if (v.dead || this.done || !Number.isFinite(n) || n <= 0) return false;
      if (k && v !== k && this.teams && v.team === k.team && !this.friendly) return false;
      if (k && v !== k && (v.grace > 0 || v.shield > 0) && this.mode !== 'insta') return false;
      let damage = n * (k?.damage > 0 ? 2 : 1);
      if (this.mode === 'insta' && k) damage = 10000;
      const health = v.health,
        armor = v.armor;
      const absorbed = Math.min(armor, damage * 0.65);
      v.armor = armor - absorbed;
      v.health = Math.max(0, health - (damage - absorbed));
      if (v.health === health && v.armor === armor) return false;
      v.hit = 0.26;
      if (k && k !== v) k.confirm = 0.14;
      this.fx('hurt', point(v), {
        seq: ++this.hurtSeq,
        at: this.time,
        victim: v,
        attacker: k || null,
        weapon: k ? weapon : -1,
        kind: !k ? 'world' : k === v ? 'self' : this.teams && k.team === v.team ? 'team' : 'enemy',
        sector: k ? hitSector(v, source) : null,
        armorLoss: armor - v.armor,
        healthLoss: health - v.health,
        armorAfter: v.armor,
        healthAfter: v.health,
      });
      if (v.health > 0) return true;
      v.dead = true;
      v.deaths++;
      v.lives--;
      v.respawn = this.mode === 'insta' ? 1.05 : this.mode === 'ctc' ? 3.6 : 2.2;
      v.deathTime = this.time;
      this.drop(v);
      const valid = k && k !== v && (!this.teams || k.team !== v.team);
      const credited = k || v,
        delta = valid ? 1 : -1;
      if (valid) {
        k.frags++;
        k.adrenaline = Math.min(100, k.adrenaline + 25);
        if (head) k.headshots++;
        k.combo = this.time - k.lastKill < 3 ? k.combo + 1 : 1;
        k.lastKill = this.time;
        k.streak++;
        k.bestStreak = Math.max(k.bestStreak, k.streak);
        if (k === this.player && v === this.rival) this.duel[0]++;
        if (k === this.rival && v === this.player) this.duel[1]++;
        if (!this.first) {
          this.event('Erster Abschuss', 'first');
          this.first = true;
        } else if (k === this.player) {
          if (k.streak % 5 === 0) {
            const tier = Math.min(3, k.streak / 5 - 1);
            const series = ['Abschussserie', 'Durchmarsch', 'Unaufhaltsam', 'Arenalegende'];
            this.event(series[tier] + ' × ' + k.streak, ['spree', 'rampage', 'unstoppable', 'legend'][tier], 2);
          } else if (k.combo >= 2)
            this.event(
              k.combo === 2 ? 'Doppelschlag' : k.combo === 3 ? 'Dreifachtreffer' : 'Mehrfachtreffer',
              k.combo === 2 ? 'double' : k.combo === 3 ? 'triple' : 'multi',
            );
          else if (head) this.event('Kopftreffer', 'head');
        }
      }
      credited.score += delta;
      if (this.mode === 'tdm') this.scores[credited.team] += delta;
      if (this.mode === 'assault' && this.overtime && valid && this.suddenWinner < 0) this.suddenWinner = k.team;
      this.fx('kill', v, { victim: v, attacker: k, weapon, head });
      if (this.options.boss && v === this.rival && v.lives === 1 && !this.finalePhase) {
        this.finalePhase = true;
        this.event('Axiom · Letztes Leben', 'laststand', 3);
      }
      return true;
    }
    home(c, announce = true) {
      if (c.carrier) c.carrier.carry = -1;
      Object.assign(c, point(this.map.bases[c.team]), { carrier: null, home: true, wait: 0 });
      if (announce) this.event('Dose ' + colors[c.team] + ' zurück', c.team ? 'blueBack' : 'redBack', 2);
    }
    drop(a) {
      if (a.carry < 0) return;
      const c = this.cans[a.carry],
        floor = this.floor(a);
      a.carry = -1;
      c.carrier = null;
      if (!Number.isFinite(floor) || floor < this.map.killY) {
        this.home(c);
        return;
      }
      Object.assign(c, { x: a.x, y: floor, z: a.z, wait: 18, home: false });
      this.event('Dose ' + colors[c.team] + ' fallen gelassen', null, 2);
    }
    flags(dt) {
      for (const c of this.cans) {
        if (c.carrier) Object.assign(c, point(c.carrier));
        else if (!c.home && (c.wait -= dt) <= 0) this.home(c);
      }
      for (const a of this.actors)
        if (!a.dead) {
          const own = this.cans[a.team],
            other = this.cans[1 - a.team];
          if (!own.carrier && M.close(a, own, 1.55)) {
            if (!own.home) {
              a.returns++;
              a.adrenaline = Math.min(100, a.adrenaline + 25);
              a.score += 2;
              this.home(own);
            } else if (a.carry >= 0) {
              a.captures++;
              a.adrenaline = Math.min(100, a.adrenaline + 50);
              a.score += 7;
              this.scores[a.team]++;
              this.home(other, false);
              this.event(colors[a.team] + ' punktet!', a.team ? 'blueScore' : 'redScore', 3);
            }
          }
          if (!other.carrier && M.close(a, other, 1.45)) {
            a.carry = other.team;
            a.invis = 0;
            other.home = false;
            other.carrier = a;
            other.wait = 0;
            Object.assign(other, point(a));
            this.event(
              colors[a.team] + ' hat die Dose!',
              other.team === this.player.team ? 'stolen' : a.team ? 'blueCan' : 'redCan',
              2,
            );
          }
        }
    }
    pick(a, i) {
      const t = i.type,
        w = i.weapon,
        gun = M.weapons[w];
      let wait = 24;
      if (t === 'weapon' || t === 'ammo') {
        if (a.ammo[w] >= gun.max && !(t === 'weapon' && (!a.owned[w] || (w === 2 && !a.dual)))) return;
        if (t === 'weapon') {
          if (w === 2 && a.owned[w]) a.dual = true;
          if (!a.owned[w] && a.weapon === 2 && w > 2 && w < 12 && !a.bot) a.pickWeapon = w;
          a.owned[w] = true;
        }
        a.ammo[w] = Math.min(gun.max, a.ammo[w] + gun.ammo);
        wait = w === 11 ? 100 : t === 'ammo' ? 17 : 21;
      } else if (['small', 'health', 'mega'].includes(t)) {
        const max = t === 'health' ? 100 : 199;
        if (a.health >= max) return;
        a.health = Math.min(max, a.health + { small: 8, health: 30, mega: 100 }[t]);
        wait = t === 'mega' ? 65 : 20;
      } else if (t === 'light' || t === 'heavy') {
        const amt = t === 'light' ? 50 : 150;
        if (a.armor >= amt) return;
        a.armor = amt;
        wait = t === 'light' ? 25 : 45;
      } else {
        if (t === 'invis' && a.carry !== -1) return;
        a[t === 'jump' ? 'jumpBoost' : t] = t === 'shield' ? 10 : 25;
        wait = 72;
      }
      i.wait = wait;
      a.picks++;
      this.fx('pickup', i, {
        actor: a,
        item: i,
        label: gun ? (t === 'ammo' ? 'Munition · ' : '') + gun.name : M.power[t],
      });
    }
    ranking() {
      return this.actors
        .slice()
        .sort(
          (a, b) =>
            (this.mode === 'lms' ? b.lives - a.lives : 0) ||
            b.score - a.score ||
            a.deaths - b.deaths ||
            a.id - b.id,
        );
    }
    target() {
      const score = this.scores[this.attack];
      return this.points[this.attack ? 2 - score : score];
    }
    assault(dt) {
      if (this.overtime) return;
      const p = this.target(),
        side = this.attack;
      const crew = this.actors.filter((a) => a.team === side && !a.dead && M.close(a, p, 1.92));
      if (crew.length) {
        this.progress += (dt * (1 + 0.25 * (crew.length - 1))) / 2.35;
        if (this.progress >= 1) {
          p.team = side;
          this.scores[side]++;
          this.progress = 0;
          for (const a of crew) a.score += 3;
          this.event('Anlage ' + 'ABC'[this.points.indexOf(p)] + ' überladen');
        }
      }
      const complete = this.scores[side] === 3;
      if (side === 0) {
        if (!complete && this.remaining > 0) return;
        this.firstTime = this.roundTime - this.remaining;
        this.attack = 1;
        this.progress = 0;
        this.remaining = this.roundTime;
        this.projectiles.length = 0;
        for (const i of this.items) i.wait = 0;
        for (const p of this.points) p.team = -1;
        for (const a of this.actors) this.spawn(a);
        this.event('Wechsel · Blau greift an', 'fight', 3);
      } else if (this.scores[1] > this.scores[0] || complete || this.remaining <= 0) {
        if (this.scores[1] !== this.scores[0]) this.suddenWinner = this.scores[1] > this.scores[0] ? 1 : 0;
        else if (complete && Math.abs(this.firstTime - (this.roundTime - this.remaining)) > 0.001)
          this.suddenWinner = this.firstTime < this.roundTime - this.remaining ? 0 : 1;
        else {
          this.overtime = true;
          this.event('Gleichstand · Nächster Abschuss entscheidet', 'overtime', 3);
        }
      }
    }
    check() {
      const lms = this.mode === 'lms',
        r = this.ranking();
      let top, second, id;
      if (this.mode === 'assault') {
        if (this.suddenWinner < 0) return;
        id = this.suddenWinner;
      } else if (lms) {
        const alive = this.actors.filter((a) => a.lives > 0);
        if (alive.length > 1) return;
        id = (alive[0] || r[0]).id;
      } else {
        if (this.teams) {
          id = this.scores[1] > this.scores[0] ? 1 : 0;
          top = this.scores[id];
          second = this.scores[1 - id];
        } else {
          id = r[0].id;
          top = r[0].score;
          second = r[1].score;
        }
        if (top !== second && this.leader !== id) {
          if (this.leader !== -1) {
            if (this.teams) this.event(colors[id] + ' führt', id ? 'blueLead' : 'redLead');
            else if (id === 0 || this.leader === 0)
              this.event(id ? 'Führung verloren' : 'Du führst', id ? 'lost' : 'lead');
          }
          this.leader = id;
        }
        if (!this.overtime && this.remaining > 0 && top < this.limit) return;
        if (top === second) {
          if (!this.overtime) this.event('Verlängerung', 'overtime', 3);
          this.overtime = true;
          return;
        }
      }
      this.done = true;
      this.winner = id;
      this.won = id === (this.teams ? this.player.team : 0);
      this.event(
        this.won ? 'Sieg' : 'Niederlage',
        this.won ? (this.options.boss ? 'complete' : 'victory') : 'defeat',
        5,
      );
    }

    step(dt, input = {}) {
      if (this.done) return;
      this.time += dt;
      if (this.mode !== 'lms') {
        const before = Math.ceil(this.remaining);
        this.remaining = Math.max(0, this.remaining - dt);
        if (before !== Math.ceil(this.remaining)) {
          const s = before - 1;
          if (s === 60 || s === 10)
            this.event(s === 60 ? 'Letzte Minute' : '10 Sekunden', s === 60 ? 'minute' : 'ten');
          if (s > 0 && s <= 5) this.event(String(s), ['', 'one', 'two', 'three', 'four', 'five'][s]);
        }
      }
      this.lifts(dt);
      for (const i of this.items) i.wait = Math.max(0, i.wait - dt);
      for (const a of this.actors) {
        if (a.dead) {
          if ((this.mode !== 'lms' || a.lives > 0) && (a.respawn -= dt) <= 0) this.spawn(a);
          continue;
        }
        for (const k of timers) a[k] = Math.max(0, a[k] - dt);
        let i = a.bot ? M.bot(this, a, dt) : typeof input === 'function' ? input(a) : input;
        if (i.fire || i.alt) a.grace = 0;
        if (a.pickWeapon !== undefined) {
          if (i.weapon === undefined) i = { ...i, weapon: a.pickWeapon };
          delete a.pickWeapon;
        }
        const { grounded, x, y, z, vy } = a;
        this.move(a, a.remote ? {} : i, dt);
        this.footfall(a, grounded, x, z, vy, y, dt);
        if (a.dead) continue;
        M.combat(this, a, i, dt);
        if (a.dead) continue;
        for (const item of this.items) if (!item.wait && M.close(a, item, 1.12)) this.pick(a, item);
        if (this.mode === 'dom')
          for (const p of this.points)
            if (p.team !== a.team && M.close(a, p, 1.8)) {
              p.team = a.team;
              a.score += 2;
              this.event('Relais ' + 'ABC'[this.points.indexOf(p)] + ' · ' + colors[a.team]);
            }
      }
      M.projectiles(this, dt);
      if (this.mode === 'ctc') this.flags(dt);
      if (this.mode === 'assault') this.assault(dt);
      if (this.mode === 'dom' && (this.tick -= dt) <= 0) {
        this.tick += 2;
        for (const p of this.points) if (p.team !== -1) this.scores[p.team]++;
      }
      this.check();
    }
  }
  M.Game = Game;
})();
