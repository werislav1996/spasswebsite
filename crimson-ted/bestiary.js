'use strict';
(() => {
  const { Game, enemies, bosses, dist, angle, vec, tau, limit, clamp } = CT;
  const { sin, cos, min, max, abs, floor, PI, hypot } = Math;
  const originals = {
    2: 'Holt vor dem geraden Ansturm Anlauf. Weiche quer aus.',
    5: 'Panzer dämpft Frontaltreffer. Greife von hinten an.',
    7: 'Umläuft Ted in einem Bogen und schwenkt dann ein.',
    8: 'Springt zweimal hintereinander. Halte auch die zweite Landung frei.',
    14: 'Spannt kurz vor dem Kontakt einen zusätzlichen Frontschild auf.',
    15: 'Wechselt bei jeder Umrundung die Richtung. Ziele vor die Bürste.',
    16: 'Beschleunigt nach dem Anlauf und hinterlässt eine Bremsfläche.',
    20: 'Fliegt in einer Acht über Deckung. Warte am Wendepunkt.',
    23: 'Jagt in Pulsen und wird unter halbem Leben schneller.',
    24: 'Wirft bei Frontaltreffern eine Energiekugel zurück.',
  };
  for (const e of enemies) {
    if (originals[e.id]) e.desc = originals[e.id];
    e.signature = e.ai + '/' + e.desc;
  }

  // Namen, Heimatarena, Basisbild, aktive Fähigkeit, Ausweichhinweis.
  const first = [
    ['Schubkarrenratte', 0, 2, 'cart', 'Schiebt drei Nachbarn vor sich her. Brich seitlich aus.'],
    ['Giesskannenkröte', 0, 8, 'spray', 'Drei Wasserstösse nacheinander. Lauf hinter der ersten Welle.'],
    ['Scherenschrecke', 0, 4, 'pincer', 'Zwei Zangen schliessen sich. Nutze die Mitte.'],
    ['Kompostkäfer', 0, 5, 'roll', 'Die Kompostkugel wächst im Flug. Weiche früh aus.'],
    ['Gartenschläfer', 0, 7, 'burrow', 'Versetzt sich an den markierten Punkt. Verlasse den Ring.'],
    ['Klettenläufer', 0, 0, 'burr', 'Zieht Verfolger an Teds letzte Position. Lauf im Bogen.'],
    ['Schneckenzaun', 0, 1, 'fence', 'Spannt klebrige Schnüre. Schiesse auf die Enden.'],
    ['Saatkrähe', 0, 6, 'seed', 'Legt drei Keime. Zerstöre sie vor dem Schlüpfen.'],
    ['Sonnensegelfalter', 0, 6, 'shade', 'Schützt eine Gruppe vor dem ersten Treffer. Erst den Falter jagen.'],
    ['Kabelmaus', 3, 0, 'wire', 'Setzt zwei Pole unter Strom. Triff einen Pol oder laufe um das Kabel.'],
    ['Retourenroboter', 3, 17, 'return', 'Speichert Treffer und gibt sie als Fächer zurück. Seitlich ausweichen.'],
    ['Preisschildkrabbe', 3, 3, 'stamp', 'Drei Stempel platzen von aussen nach innen. Wechsle die Seite.'],
    ['Kartonsauger', 3, 15, 'box', 'Versteckt sich hinter drei Panzerlagen. Greife beim Öffnen an.'],
    [
      'Vorführfernseher',
      3,
      16,
      'frame',
      'Feuert einen Rahmen mit einer seitlichen Lücke. Durch die Lücke laufen.',
    ],
    ['Akkudieb', 3, 19, 'battery', 'Lähmt einen Nachbarn für einen Doppelsprung. Beide Landezonen meiden.'],
    ['Rolltreppenmolch', 3, 18, 'belt', 'Ein Förderstreifen schiebt Richtung Ausgang. Quer absteigen.'],
    ['Frequenzfloh', 3, 20, 'mirror', 'Imitiert die letzte Sprungrichtung. Beobachte die zweite Marke.'],
    ['Ladenschlussdrohne', 3, 19, 'gate', 'Zwei Sperren laufen zusammen. Schiesse die Schlösser ab.'],
    ['Pfandsammler', 8, 12, 'collect', 'Trägt einen Waffenfund kurz weg. Ein Treffer stoppt ihn.'],
    ['Schichtleiter', 8, 14, 'order', 'Kommandiert einen synchronen Vorstoss. Stell dich seitlich zur Gruppe.'],
    ['Dosenkurier', 8, 10, 'parcel', 'Übergibt dem nächsten Verbündeten Panzerung. Unterbrich den Kurier.'],
    ['Kreidehund', 8, 7, 'track', 'Folgt Teds zwei Sekunden alter Spur. Wechsle die Laufbahn.'],
    ['Pausenglocke', 8, 13, 'bell', 'Versetzt eine Gruppe kurz in Ruhe, danach stürmt sie los. Abstand halten.'],
  ];
  function register(name, home, skin, gait, skill, desc, j, hp, speed, r) {
    // 27–34 gehören den Bossen, 35 dem Missionsnest. Keine Ableitung des Typs aus der Nummer.
    enemies.push({
      id: enemies.length + 9,
      ai: 'special',
      name,
      home,
      skin,
      gait,
      skill,
      desc,
      crest: j,
      hp,
      speed,
      r,
      signature: gait + '/' + skill,
    });
  }
  first.forEach(([name, home, skin, skill, desc], i) =>
    register(
      name,
      home,
      skin,
      'pilot',
      skill,
      desc,
      i,
      skill === 'wire' ? 40 : 54 + (i % 5) * 11,
      84 + (i % 3) * 6,
      15 + (i % 5),
    ),
  );

  // Jede Art hat eine eigene Bewegung oder Reaktion. Der Angriff ist unabhängig davon.
  const species = [
    ['Maus', 0, 0, 33, 113, 'spring', 'Zickzack beim Annähern'],
    ['Grille', 0, 4, 44, 94, 'vault', 'springt durch Deckung'],
    ['Käfer', 0, 5, 112, 65, 'shell', 'panzert sich beim Stillstand'],
    ['Kurier', 1, 12, 61, 110, 'cross', 'schneidet den Laufweg'],
    ['Taube', 1, 6, 35, 121, 'glide', 'segelt in weiten Bögen'],
    ['Wächter', 1, 14, 125, 61, 'block', 'bleibt vor dem Ziel stehen'],
    ['Aal', 2, 8, 46, 103, 'ripple', 'schlängelt sich in kurzen Wellen'],
    ['Spinne', 2, 3, 62, 83, 'backup', 'weicht beim Zielen zurück'],
    ['Assel', 2, 5, 88, 76, 'curl', 'rollt sich nach Treffern zusammen'],
    ['Sauger', 3, 15, 73, 96, 'zig', 'fährt in rechten Winkeln'],
    ['Drohne', 3, 19, 41, 115, 'circle', 'umkreist Ted gegen den Uhrzeigersinn'],
    ['Späher', 3, 20, 53, 95, 'kite', 'hält Schussdistanz'],
    ['Praktikant', 4, 13, 42, 114, 'rush', 'sprintet nach einem Angriff'],
    ['Direktor', 4, 12, 107, 67, 'evade', 'weicht der Schusslinie aus'],
    ['Bote', 4, 11, 51, 94, 'hop', 'überspringt Hindernisse in Sätzen'],
    ['Koch', 5, 9, 104, 76, 'charge', 'stürmt aus kurzer Distanz'],
    ['Bräter', 5, 10, 86, 80, 'side', 'wechselt nach jedem Angriff die Flanke'],
    ['Burger', 5, 21, 65, 96, 'bounce', 'prallt beim Näherkommen zurück'],
    ['Hamster', 6, 7, 55, 107, 'rage', 'beschleunigt nach Treffern'],
    ['Klon', 6, 22, 78, 82, 'fade', 'phasiert in der Ferne'],
    ['Probe', 6, 26, 71, 85, 'echo', 'verfolgt Teds alte Spur'],
    ['Parasit', 7, 26, 38, 122, 'leecher', 'heilt sich in Teds Nähe'],
    ['Brut', 7, 25, 112, 68, 'root', 'verwurzelt sich beim Zielen'],
    ['Schwarm', 7, 23, 36, 114, 'coil', 'verengt seine Spirale'],
    ['Mutant', 8, 24, 94, 83, 'ambush', 'lauert und schnellt hervor'],
  ];
  const attacks = {
    fan: ['Fächer', 'Dreifachsalve, durch die Lücken laufen'],
    rail: ['Schienen', 'zwei parallele Schüsse, Mitte frei'],
    chill: ['Reif', 'legt ein Netz vor Ted, abdrehen'],
    heat: ['Glut', 'entzündet den eigenen Standort, Abstand halten'],
    wheel: ['Rad', 'Speichenring, durch eine Lücke treten'],
    bite: ['Reiss', 'beisst nach einem geraden Satz, ausweichen'],
    mortar: ['Mörser', 'markiert die letzte Position, weiterlaufen'],
    cross: ['Kreuz', 'vier Schüsse diagonal, Achsen nutzen'],
    pulse: ['Stoss', 'drückt Ted im Nahbereich weg, Abstand halten'],
    lure: ['Sog', 'zieht Ted heran, gegensteuern'],
    heal: ['Sanitäts', 'heilt den schwächsten Nachbarn, zuerst treffen'],
    veil: ['Schirm', 'gibt einem Verbündeten einen Schild, Quelle ausschalten'],
    blink: ['Flimmer', 'springt zur Seite, Ziel nachführen'],
    frost: ['Klebe', 'legt eine Netzspur, nicht folgen'],
    venom: ['Gift', 'spuckt zwei Säurekugeln, seitlich weg'],
    halo: ['Kranz', 'verzögerte Explosion um den Gegner, zurücktreten'],
    flank: ['Flanken', 'zwei seitliche Explosionen, gerade laufen'],
    split: ['Spalt', 'Geschoss trennt sich im Flug, Richtung wechseln'],
    sweep: ['Fächerwind', 'schwenkt über drei Winkel, hinterherlaufen'],
    seedling: ['Brut', 'ruft einen Schwärmer, früh abfangen'],
    wall: ['Wall', 'drei gestaffelte Geschosse, aussen bleiben'],
    mine: ['Minen', 'hinterlässt eine verzögerte Falle, aus dem Ring laufen'],
    hammer: ['Hammer', 'schwere Pfanne, quer ausweichen'],
    knot: ['Knoten', 'zieht Nachbarn zusammen, Flächenschaden nutzen'],
    guide: ['Peil', 'lenkt einmal nach, spät abbiegen'],
    star: ['Stern', 'versetzte Doppelwelle, Lücke wechseln'],
    rushLine: ['Lanzen', 'Schuss entlang der Anlauflinie, quer laufen'],
    acid: ['Laugen', 'Säure am Zielort, Boden verlassen'],
    alarm: ['Alarm', 'beschleunigt zwei Nachbarn, Verstärker jagen'],
    bang: ['Knall', 'stösst beim Rückzug Geschosse aus, nicht nachsetzen'],
  };
  // Zehn ausgewählte Angriffe je Bewegung. Pro Arena zunächst freie Plätze belegen,
  // dann gezielt auf eine zweite Heimat ausweichen (32 je Arena und 17 Gäste).
  const patterns = [
    'fan bite chill heat wheel venom mortar split lure mine',
    'rail cross halo blink frost sweep pulse guide knot hammer',
    'fan wheel mortar pulse heal veil mine wall acid alarm',
    'cross lure blink fan heat knot guide bang rail rushLine',
    'wheel venom heal mortar bite sweep split flank frost star',
    'pulse hammer rail heal seedling veil rushLine alarm chill halo',
    'lure heat acid blink cross venom wall frost mine sweep',
    'chill fan rail heal seedling guide knot flank mortar split',
    'wheel venom pulse bite frost halo acid hammer star bang',
    'rail pulse cross heat bang rushLine blink mine sweep wall',
    'guide fan heal veil wheel flank star split chill knot',
    'frost wall mortar lure seedling acid sweep hammer alarm bite',
    'mine pulse rushLine fan bang cross star split venom blink',
    'heal veil alarm lure rail chill sweep wall guide knot',
    'fan blink hammer bite mortar flank rushLine heat frost seedling',
    'heat hammer acid wheel bang bite fan mine mortar split',
    'star wall sweep guide cross pulse halo rail venom rushLine',
    'seedling frost heal alarm blink lure veil chill knot flank',
    'bite blink fan chill guide heat sweep alarm wall wheel',
    'cross venom split rail mortar veil bang halo pulse acid',
    'lure star seedling heal hammer mine knot rushLine frost flank',
    'bite venom wheel cross heat guide bang star alarm seedling',
    'chill mortar veil rail split frost wall heal mine sweep',
    'blink halo fan acid rushLine lure hammer knot flank pulse',
    'guide bite frost heat mortar alarm split blink rail sweep',
  ];
  const left = [23, 32, 32, 23, 32, 32, 32, 32, 12];
  species.forEach(([base, home, skin, hp, speed, gait, trait], i) => {
    patterns[i].split(' ').forEach((skill, j) => {
      let arena = left[home] ? home : left.indexOf(max(...left));
      left[arena]--;
      const [title, warning] = attacks[skill];
      register(
        title + '-' + base,
        arena,
        skin,
        gait,
        skill,
        trait + ' · ' + warning,
        j,
        hp + (skill === 'hammer' ? 16 : 0),
        speed,
        hp > 90 ? 21 : hp > 55 ? 17 : 14,
      );
    });
  });
  const byId = new Map([...enemies, ...bosses].map((e) => [e.id, e]));
  const packs = Array.from({ length: 9 }, (_, id) => enemies.filter((e) => e.home === id));
  CT.enemyById = byId;
  CT.packs = packs;
  function segment(p, a, b) {
    const dx = b.x - a.x,
      dy = b.y - a.y;
    const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
  }
  CT.segment = segment;

  Object.assign(Game.prototype, {
    recruit(m) {
      if (!this.localPack || this.packWave !== this.wave) {
        this.packWave = this.wave;
        const pool = packs[this.arena].slice();
        const count = this.wave < 2 ? 3 : 6;
        const pick = (list) => list[floor(this.packRandom() * list.length)];
        this.localPack = this.localPack?.slice(-4) || [];
        while (this.localPack.length < count) {
          const e = pick(pool);
          if (!this.localPack.includes(e)) this.localPack.push(e);
        }
        if (this.wave > 2) this.localPack.push(pick(packs[8]));
      }
      const e = this.localPack[floor(this.packRandom() * this.localPack.length)];
      if (m?.type === 'clear' && ['seed', 'seedling'].includes(e.skill)) return;
      if (e.skill === 'collect' && !this.drops.some((o) => o.weapon)) return;
      return e.id;
    },
    around(pos, r, fn) {
      this.grid.near(pos, r + 40, (e) => {
        if (dist(pos, e) <= r + e.r) fn(e);
      });
    },
    zone(at, kind, r, life, extra = {}) {
      if (this.zones.length >= 72) return;
      this.zones.push({ x: at.x, y: at.y, kind, r, life, total: life, delay: 0, ...extra });
    },
    breakPole(b) {
      if (!this.poles) return false;
      for (const z of this.zones) {
        if (z.pole && z.life > 0 && (dist(b, z) < b.r + 12 || (z.to && dist(b, z.to) < b.r + 12))) {
          z.life = 0;
          this.emit('chip', b);
          return true;
        }
      }
      return false;
    },
    barrier(e, at, a, kind, offset = 0) {
      if (this.zones.filter((z) => z.pole && z.to).length >= 2) return;
      const c = vec(at, a + PI / 2, offset),
        left = vec(c, a, -85),
        right = vec(c, a, 85);
      if (
        [left, right].some(
          (q) => max(abs(q.x), abs(q.y)) > limit - 65 || this.props.some((o) => dist(q, o) < o.r + 12),
        )
      )
        return;
      if ([...this.targets, this.ally].some((t) => t && segment(t, left, right) < (t.r || 20) + 45)) return;
      this.zone(left, kind, 9, 2.6, { to: right, owner: e, pole: true, delay: 1, slide: Math.sign(offset) });
    },
    tickZones(dt) {
      const p = this.p;
      this.poles = false;
      for (let j = this.zones.length - 1; j >= 0; j--) {
        const z = this.zones[j];
        if (z.life <= 0 || z.owner?.dead) {
          this.zones.splice(j, 1);
          continue;
        }
        if (z.pole) this.poles = true;
        if (z.follow && !z.follow.dead) {
          z.x = z.follow.x;
          z.y = z.follow.y;
        }
        z.life -= dt;
        if (z.delay > 0) {
          z.delay -= dt;
          continue;
        }
        const d = dist(p, z);
        if (z.kind === 'thread') {
          if (z.to.dead) {
            z.life = 0;
            continue;
          }
          const center = { x: (z.x + z.to.x) / 2, y: (z.y + z.to.y) / 2 };
          this.around(center, dist(z, z.to) / 2 + 20, (e) => {
            if (segment(e, z, z.to) < e.r + z.r && !z.seen?.has(e)) {
              (z.seen ??= new Set()).add(e);
              this.hit(e, z.dmg);
            }
          });
        } else if (z.pole && z.to) {
          if (z.kind === 'gate') {
            const move = vec({ x: 0, y: 0 }, z.owner.lock, dt * 48 * z.slide);
            z.x += move.x;
            z.y += move.y;
            z.to.x += move.x;
            z.to.y += move.y;
          }
          if (segment(p, z, z.to) < p.r + z.r) {
            if (p.dash && this.k.insulate) {
              z.life = 0;
              this.cutLine = true;
            } else if (z.kind === 'fence') this.mud = true;
            else if (!z.hit && !p.dash) {
              this.hurt(12, z);
              z.hit = true;
            }
          }
        } else if (z.kind === 'flame') this.around(z, z.r, (e) => this.hit(e, z.dmg * dt));
        else if (z.kind === 'mine' && z.total - z.life > 0.25 && this.nearest(z, z.r)) {
          z.life = 0;
          this.blast(z, z.r + 18, z.dmg, 'frag');
        } else if (z.kind === 'belt' && d < z.r && !p.dash) this.move(p, z.a, dt * 118);
        if (z.life <= 0) {
          if (z.kind === 'bomb') this.blast(z, z.r, z.dmg, 'frag');
          if (z.kind === 'follow') this.launch(z, z.a, 785, 0.72, z.dmg, 'frag', z.color);
          if (z.kind === 'seed') this.summon(z, 0, 1);
          if (z.kind === 'push' && d < z.r && !p.dash) this.move(p, z.a, 48);
          if (z.kind === 'hop' && !z.owner.dead) {
            Object.assign(z.owner, { x: z.x, y: z.y });
            this.move(z.owner, 0, 0);
            if (d < z.r) this.hurt(14, z);
          }
          if (z.kind === 'timer') this.volley(z, z.n, z.speed, 'orb', z.span, z.offset);
          this.zones.splice(j, 1);
        }
      }
    },
    specialMove(e, d, to, a, v) {
      const t = e.age,
        before = e.cool,
        p = this.p;
      if (e.skill === 'track' && this.trail.length) a = angle(e, this.trail[0]);
      if (e.skill === 'return' && e.flash > 0.07 && !(e.absorbedAt > this.time)) {
        e.absorbedAt = this.time + 0.07;
        e.stored = min(3, (e.stored || 0) + 1);
      }
      if (e.cargo) {
        const o = e.cargo;
        if (e.flash || this.time > e.dropAt || !o.life) e.cargo = null;
        else {
          o.x = e.x;
          o.y = e.y;
          o.life += this.lastWorld;
          a += PI;
        }
      }
      switch (e.gait) {
        case 'spring':
          a += sin(t * 7) * 0.9;
          break;
        case 'vault':
          e.air = t % 2.1 < 0.41;
          if (e.air) v *= 1.7;
          break;
        case 'shell':
          if (t % 3 < 0.62) {
            v = 0;
            e.plate = 1;
          }
          break;
        case 'cross':
          a = angle(e, vec(p, p.da ?? p.a, min(135, d * 0.55)));
          break;
        case 'glide':
          a += sin(t * 2) * 1.22;
          e.air = true;
          break;
        case 'block':
          if (d < 132 && t % 3 < 1.65) v = 0;
          break;
        case 'ripple':
          a += cos(t * 12);
          v *= 1 + 0.27 * sin(t * 7);
          break;
        case 'backup':
          if (before < 1.2 && d < 210) a += PI;
          break;
        case 'curl':
          if (e.flash > 0) {
            e.plate = 1;
            v *= 0.25;
          }
          break;
        case 'zig':
          a = (Math.round(a / (PI / 2)) * PI) / 2;
          break;
        case 'circle':
          a -= min(1.3, d / 144);
          e.air = true;
          break;
        case 'kite':
          if (d < 190) a += PI;
          else if (d < 270) a += 1.4;
          break;
        case 'rush':
          if (t - e.lastCast < 0.65) v *= 2.3;
          break;
        case 'evade':
          if (cos(p.a - to) < -0.93) a += 1.12;
          break;
        case 'hop':
          e.air = t % 1.6 < 0.45;
          v *= e.air ? 1.96 : 0.72;
          break;
        case 'charge':
          if (d < 145) v *= 1.8;
          break;
        case 'side':
          a += (e.cast % 2 ? 1 : -1) * min(d / 160, 1.1);
          break;
        case 'bounce':
          if (d < 125 && t % 1.6 < 0.6) {
            a += PI;
            v *= 1.6;
          }
          break;
        case 'rage':
          if (e.hp < e.max) v *= 1.45;
          break;
        case 'fade':
          e.ghost = t % 2.4 < 0.5 && d > 170;
          break;
        case 'echo':
          if (this.trail.length) a = angle(e, this.trail[0]);
          break;
        case 'leecher':
          if (d < 100) e.hp = min(e.max, e.hp + this.lastWorld * 10);
          break;
        case 'root':
          if (before < 1 && d < 400) v = 0;
          break;
        case 'coil':
          a += max(0.12, 1.45 - t * 0.18);
          break;
        case 'ambush':
          v *= t % 2.6 < 1.24 ? 0.34 : 1.55;
          break;
      }
      if (e.sideStep > this.time) a += PI / 2;
      if (e.forceUntil > this.time) {
        a = e.forced;
        v *= 1.8;
      }
      if (e.cool <= 0.64 && d < 435 && !e.prep && this.casts < 6 && !e.ghost) {
        this.casts++;
        e.cool = 0.64;
        e.prep = true;
        e.lock = angle(e, p);
        e.point = { x: p.x, y: p.y };
      }
      if (e.prep) {
        v *= 0.3;
        if (e.cool <= 0) {
          e.prep = false;
          e.cast++;
          e.lastCast = t;
          e.cool = 3.8 + this.packRandom() * 1.8;
          this.castAbility(e);
        }
      }
      e.a = a;
      e.velocity = v;
    },
    castAbility(e) {
      const p = this.p,
        a = e.lock,
        q = e.point,
        s = e.skill;
      const shoot = (off = 0, kind = 'orb', speed = 224, at = e) =>
        this.launch(at, a + off, speed, 2.1, 12, kind, '#ff9749', { hostile: true, r: kind === 'pan' ? 13 : 8 });
      const ring = (at, r = 55, time = 0.9) => this.field(at, 'warn', r, time);
      const later = (n, span, offset, life) =>
        this.zone(e, 'timer', 12, life, { owner: e, n, span, offset, speed: 190 });
      const allies = (n, fn) => {
        this.grid.near(e, 180, (t) => {
          if (t !== e && !t.stationary && !t.boss && dist(e, t) < 180) {
            fn(t);
            this.emit('link', e, t);
            return --n <= 0;
          }
        });
      };
      const jump = (at, time) => this.zone(at, 'hop', 49, time, { owner: e });
      switch (s) {
        case 'cart':
          allies(3, (t) => {
            this.move(t, a, 63);
            t.forced = a;
            t.forceUntil = this.time + 0.6;
          });
          break;
        case 'spray':
          for (let j = 0; j < 3; j++) this.zone(vec(q, a, (j - 1) * 75), 'push', 57, 0.55 + j * 0.32, { a });
          break;
        case 'pincer':
          for (const side of [-1, 1])
            for (let j = 0; j < 3; j++) ring(vec(q, a + PI / 2, side * (132 - j * 32)), 34, 0.45 + j * 0.24);
          break;
        case 'roll':
          shoot(0, 'roll', 145);
          break;
        case 'burrow':
          e.wait = 0.7;
          jump(q, 0.72);
          break;
        case 'burr':
          allies(5, (t) => {
            t.forced = angle(t, q);
            t.forceUntil = this.time + 1.1;
          });
          break;
        case 'wire':
        case 'fence':
          this.barrier(e, q, a + PI / 2, s);
          break;
        case 'seed':
          for (let j = -1; j <= 1; j++)
            this.zone(vec(e, a + j * 0.86, 62), 'seed', 13, 2, { pole: true, owner: e });
          break;
        case 'shade':
          allies(4, (t) => {
            t.plate = 1;
          });
          break;
        case 'return':
          this.volley(e, 1 + (e.stored || 0), 214, 'orb', 0.85);
          e.stored = 0;
          break;
        case 'stamp':
          for (let j = 0; j < 3; j++) ring(vec(q, a + PI / 2, j * 60), 43, 1.2 - j * 0.25);
          break;
        case 'box':
          e.plate = e.cast % 2 ? 3 : 0;
          if (!e.plate) shoot();
          break;
        case 'frame':
          for (let j = -2; j <= 2; j++) if (j !== 1) shoot(0, 'orb', 190, vec(e, a + PI / 2, j * 43));
          break;
        case 'battery':
          jump(q, 0.7);
          allies(1, (t) => {
            t.ice = 1;
            jump(vec(q, a, 90), 1.42);
          });
          break;
        case 'belt':
          for (let j = -1; j <= 1; j++) this.zone(vec(q, a, 78 * j), 'belt', 47, 1.85, { a });
          break;
        case 'mirror':
          jump(vec(q, p.da ?? a, 115), 0.8);
          break;
        case 'gate':
          for (const off of [-112, 112]) this.barrier(e, q, a + PI / 2, 'gate', off);
          break;
        case 'collect':
          e.cargo = this.drops.find((o) => o.weapon && dist(o, e) < 210);
          e.dropAt = this.time + 3;
          break;
        case 'order':
          allies(3, (t) => {
            t.wait = 0.36;
            t.forced = angle(t, q);
            t.forceUntil = this.time + 1.2;
          });
          break;
        case 'parcel':
          allies(1, (t) => {
            t.plate = 3;
          });
          break;
        case 'track':
          if (this.trail.length) ring(this.trail[0], 60, 0.85);
          break;
        case 'bell':
          allies(6, (t) => {
            t.wait = 1;
            t.forced = angle(t, q);
            t.forceUntil = this.time + 1.8;
          });
          break;
        case 'fan':
          for (const off of [-0.38, 0, 0.38]) shoot(off);
          break;
        case 'rail':
          for (const side of [-1, 1]) shoot(0, 'orb', 240, vec(e, a + PI / 2, side * 39));
          break;
        case 'chill':
          this.field(vec(q, p.da ?? a, 80), 'web', 53, 2.4);
          break;
        case 'heat':
          this.field(e, 'grease', 73, 2.6);
          break;
        case 'wheel':
          this.volley(e, 7, 174);
          break;
        case 'bite':
          e.forced = a;
          e.forceUntil = this.time + 0.48;
          this.move(e, a, 42);
          break;
        case 'mortar':
          ring(q, 65);
          break;
        case 'cross':
          this.volley(e, 4, 210, 'orb', tau, PI / 4);
          break;
        case 'pulse':
          if (dist(e, p) < 180 && !p.dash) this.move(p, a, 52);
          break;
        case 'lure':
          if (dist(e, p) < 320 && !p.dash) this.move(p, a, -37);
          break;
        case 'heal': {
          let best;
          this.around(e, 175, (t) => {
            if (t !== e && !t.boss && !t.stationary && (!best || t.hp / t.max < best.hp / best.max)) best = t;
          });
          if (best) {
            best.hp = min(best.max, best.hp + 38);
            this.emit('link', e, best);
          }
          break;
        }
        case 'veil':
          allies(1, (t) => {
            t.plate = 1;
          });
          break;
        case 'blink':
          this.emit('warp', e);
          this.move(e, a + PI / 2, 126);
          this.emit('warp', e);
          break;
        case 'frost':
          for (let j = 0; j < 3; j++) this.field(vec(e, a, -42 * j), 'web', 32, 3);
          break;
        case 'venom':
          this.volley(e, 2, 200, 'acid', 0.53);
          break;
        case 'halo':
          ring(e, 108, 1.1);
          break;
        case 'flank':
          for (const side of [-1, 1]) ring(vec(q, a + PI / 2, side * 84), 55);
          break;
        case 'split':
          shoot(0, 'divide');
          break;
        case 'sweep':
          shoot(-0.42);
          later(1, 0, 0, 0.26);
          later(1, 0, 0.42, 0.53);
          break;
        case 'seedling':
          this.summon(e, 23, 1);
          break;
        case 'wall':
          for (let j = -1; j <= 1; j++) shoot(0, 'orb', 210 + j * 34, vec(e, a + PI / 2, j * 36));
          break;
        case 'mine':
          ring(vec(e, a, -48), 65, 1.65);
          break;
        case 'hammer':
          shoot(0, 'pan', 267);
          break;
        case 'knot':
          allies(5, (t) => this.move(t, angle(t, e), min(60, dist(e, t))));
          break;
        case 'guide':
          shoot(0, 'guide', 178);
          break;
        case 'star':
          this.volley(e, 5, 172);
          later(5, tau, PI / 5, 0.56);
          break;
        case 'rushLine':
          shoot(0, 'orb', 365);
          break;
        case 'acid':
          this.field(q, 'acid', 41, 1.65);
          break;
        case 'alarm':
          allies(2, (t) => {
            t.forced = angle(t, p);
            t.forceUntil = this.time + 1.5;
          });
          break;
        case 'bang':
          this.move(e, a, -68);
          this.volley(e, 4, 150, 'orb', 1.6);
          break;
        default:
          throw Error('Unbekannter Angriff ' + s);
      }
    },
  });
})();
