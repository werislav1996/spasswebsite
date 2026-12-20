'use strict';
(() => {
  const { Game, weapons, vec, dist, angle, tau, clamp, limit } = CT;
  const { sin, cos, min, max, abs, floor, PI } = Math;
  // Originalnummern bleiben für Profile, Kampagne und die temporäre Superwaffe reserviert.
  const classic = {
    0: 'Erster Schuss eines Magazins durchschlägt zwei Gegner',
    2: 'Letzte Patrone ist ein sicherer Volltreffer',
    3: 'Treffer unter 160 px verursachen 50 % mehr Schaden',
    4: 'Jeder dritte Schuss läuft ohne Streuung durch ein weiteres Ziel',
    5: 'Im letzten Magazindrittel steigt die Feuerrate um 35 %',
    8: 'Mittleres Schrotkorn drückt die erste Reihe weg',
    9: 'Die zweite Ladung ist zu einem engen Fächer gebündelt',
    10: 'Abwechselnd nach links und rechts versetzte Garben',
    13: 'Die beiden äusseren Raketen drehen zum nächsten Ziel ein',
    18: 'Schneidet beim Auftreffen ein feindliches Geschoss weg',
    19: 'Der Plasmakern wächst auf dem Flug und trifft mit grösserem Radius',
    25: 'Jeder Durchschlag verstärkt den nächsten Treffer um 18 %',
    33: 'Fegt feindliche Projektile aus der Flugbahn',
    37: 'Kettenblitz und 15 % mehr Schaden in der letzten Bossphase',
  };
  for (const w of weapons) {
    if (classic[w.id]) w.desc = classic[w.id];
    w.family = w.kind;
    w.signature = w.kind + '/' + (classic[w.id] ? w.desc : 'original');
  }
  const colors = [
    '#ffbb42',
    '#82e886',
    '#72d6ff',
    '#e7a4ff',
    '#f76440',
    '#ffe894',
    '#77ffe8',
    '#a3c5ff',
    '#ff89a8',
    '#c3ff67',
  ];
  function add(name, family, desc, stats, effect = '', design = 0) {
    const [dmg, rate, mag, load, speed, spread, range, pierce, n, blast = 0] = stats;
    const id = weapons.length;
    weapons.push({
      id,
      name,
      family,
      kind: family,
      desc,
      dmg,
      rate,
      mag,
      load,
      speed,
      spread,
      range,
      pierce,
      n,
      blast,
      kick: min(12, 3 + dmg / 25),
      color: colors[design % colors.length],
      effect,
      design,
      signature: family + '/' + effect,
    });
  }
  add(
    'Pfandwerfer',
    'lid',
    'Deckel kehren zurück. Nach einem Treffer fangen gibt eine Patrone.',
    [60, 2.6, 6, 1.1, 740, 0, 280, 8, 1],
    '',
    0,
  );
  add(
    'Heckenschere',
    'shears',
    'Zwei Klingen kreuzen sich nach 155 px. Im Schnittpunkt doppelter Schaden.',
    [62, 3.2, 10, 1.3, 550, 0, 350, 3, 2],
    '',
    1,
  );
  add(
    'Giesskannenorgel',
    'rain',
    'Überspringt die erste Deckung und wässert einen Querstreifen.',
    [38, 2.3, 9, 1.5, 520, 0.52, 295, 1, 5, 46],
    '',
    2,
  );
  add(
    'Wäscheklammer',
    'peg',
    'Verspannt zwei Ziele. Ein Doppeltreffer reisst die Klammer heraus.',
    [48, 6, 20, 1.1, 885, 0.03, 690, 0, 1],
    '',
    3,
  );
  add(
    'Rasenkantenschneider',
    'edge',
    'Läuft an der ersten Kante weiter und schneidet seitlich durchs Gras.',
    [74, 4, 12, 1.35, 660, 0.06, 460, 4, 1],
    '',
    4,
  );
  add(
    'Maulwurfspost',
    'dig',
    'Gräbt unter den ersten Zielen und sprengt beim dritten oder nach 240 px zurück.',
    [136, 2.4, 8, 1.5, 615, 0.06, 240, 2, 1, 120],
    '',
    5,
  );
  add(
    'Kassenscanner',
    'scan',
    'Der Fächer schwenkt zurück und löst vorgemerkte Treffer aus.',
    [32, 2.7, 14, 1.3, 970, 0.56, 640, 2, 5],
    '',
    6,
  );
  add(
    'Reststromspule',
    'coil',
    'Blitze bevorzugen ausgelassene Ziele. Nach Feuerpause stärker.',
    [66, 4.4, 16, 1.2, 940, 0.03, 600, 0, 1],
    '',
    7,
  );
  add(
    'Steckerleiste',
    'socket',
    'Jeder dritte Schuss setzt einen Kontakt. Ein Paar zündet einen Lichtbogen.',
    [42, 8, 24, 1.2, 815, 0.05, 560, 0, 1],
    '',
    8,
  );
  add(
    'Rückstelltaste',
    'reset',
    'Schiebt Ziele zurück. Nachladen trifft ihre früheren Positionen.',
    [42, 3, 9, 1.1, 720, 0.32, 500, 1, 3],
    '',
    9,
  );
  add(
    'Pixelfehler',
    'pixel',
    'Dauerfeuer verdichtet den Fächer. Scharfe Drehungen öffnen ihn.',
    [20, 6, 27, 1.25, 950, 0.75, 640, 1, 4],
    '',
    10,
  );
  add(
    'Garantiefall',
    'case',
    'Das leere Gehäuse fliegt beim Nachladen als Granate weiter.',
    [36, 4.5, 9, 1, 810, 0.16, 590, 1, 2],
    '',
    11,
  );

  // Jede Baureihe definiert ihre eigene Flug- oder Abzugsregel. Jede Ladung verändert den Treffer.
  const payload = {
    ember: 'entzündet die getroffene Reihe',
    polar: 'friert das erste Ziel ein',
    spark: 'leitet Strom an zwei Nachbarn',
    shard: 'zerspringt in einem rückwärts gerichteten Fächer',
    sink: 'zieht den Pulk zum Treffer',
    resin: 'legt eine bremsende Pfütze',
    thorn: 'setzt einen zeitversetzten Sprengsatz',
    repel: 'schleudert das Ziel quer zur Schussrichtung',
    hunt: 'lenkt nach dem ersten Treffer zum nächsten Gegner',
    cut: 'frisst Projektile am Einschlag',
    howl: 'treibt Gegner in die Flucht',
    drill: 'wird mit jedem Durchschlag stärker',
    flare: 'lässt einen Feuerring zurück',
    cross: 'spaltet zwei senkrechte Geschosse ab',
    drain: 'heilt bei einem Abschuss',
    pin: 'hält den Gegner am Ort fest',
    fuse: 'sprengt verwundete Ziele unter halbem Leben',
    frost: 'vereist einen Ring um das Ziel',
    anchor: 'zieht das Ziel zu Ted',
    rear: 'feuert einen Rückschuss zu Ted',
    mine: 'hinterlässt eine Kontaktmine',
    echo: 'trifft nach einer Pause dieselbe Stelle erneut',
    mark: 'markiert das Ziel für den nächsten Treffer',
    halo: 'streut beim Abschuss sechs Splitter',
    shield: 'wandelt einen Nahabschuss in Schild um',
    saw: 'schneidet entlang der Blickrichtung weiter',
    arc: 'verbindet den Treffer elektrisch mit Ted',
    switch: 'tauscht die Laufrichtung naher Gegner gegen einen Seitenschritt',
    chop: 'zerstört Deckung und streut Trümmer',
    frostfire: 'verbrennt vereiste Ziele mit einem Hitzestoss',
  };
  // Werte je Reihe wie in add. Die Zuordnung von Name und Ladung ist absichtlich fest.
  const series = [
    [
      'weave',
      'Schlängelt sich um die Schussachse',
      [51, 6, 23, 1.25, 720, 0.02, 720, 1, 1],
      'Feuerotter:ember|Eisader:polar|Blitzmuschel:spark|Scherbenschlange:shard|Strudelnatter:sink|Klebeband:resin|Stachelrochen:thorn|Seitenwind:repel|Spürhund:hunt|Sicherungsdraht:cut',
    ],
    [
      'fork',
      'Teilt sich nach 190 px in zwei schräge Bahnen',
      [82, 3.9, 13, 1.45, 800, 0, 700, 1, 1],
      'Schreckgabel:howl|Zinkenbohrer:drill|Zwillingssonne:flare|Doppelkreuz:cross|Aderlass:drain|Klammeraffe:pin|Sollbruchstelle:fuse|Schneegabel:frost|Enterhaken:anchor|Rückspiegel:rear',
    ],
    [
      'brake',
      'Bremst nach 160 px bis zum Stillstand ab',
      [65, 4.8, 18, 1.4, 760, 0.09, 790, 4, 1],
      'Stolperdraht:mine|Nachhall:echo|Parkuhr:mark|Sternstopp:halo|Schutzbremse:shield|Bandsäge:saw|Freileitung:arc|Drehkreuz:switch|Betonfräse:chop|Gletscherglut:frostfire',
    ],
    [
      'accelerate',
      'Beschleunigt nach kurzer Anlaufzeit auf dreifaches Tempo',
      [89, 3.6, 12, 1.15, 500, 0.025, 640, 2, 1],
      'Spätzünder:thorn|Expressfracht:repel|Spürbolzen:hunt|Sturmschild:cut|Sirenenstart:howl|Tunnelzug:drill|Sonnenwind:flare|Kreuzfahrt:cross|Blutkonserve:drain|Nagelpost:pin',
    ],
    [
      'braid',
      'Zwei Läufe schiessen über Kreuz und tauschen die Seiten',
      [32, 5.2, 20, 1.25, 820, 0.14, 680, 1, 2],
      'Zwillingszünder:fuse|Kaltfront:frost|Ankertau:anchor|Rückstich:rear|Maschendraht:mine|Doppelruf:echo|Etikettierer:mark|Sternzwirn:halo|Sicherheitsgurt:shield|Sägefaden:saw',
    ],
    [
      'skip',
      'Springt nach 170 px um 115 px nach vorn und über Deckung',
      [75, 4.3, 15, 1.4, 840, 0.055, 720, 1, 1],
      'Lichtschritt:arc|Seitensprung:switch|Abrissbirne:chop|Saunagang:frostfire|Gluthüpfer:ember|Gefriersprung:polar|Funkenfloh:spark|Glassprung:shard|Sprungbrunnen:sink|Honigfalle:resin',
    ],
    [
      'boomerang',
      'Kehrt nach 330 px auf einer geraden Bahn um',
      [75, 3.8, 14, 1.15, 840, 0.09, 720, 5, 1],
      'Umlaufbahn:halo|Rückendeckung:shield|Sägebumerang:saw|Erdschleife:arc|Kehrschaufel:switch|Abbruchhammer:chop|Polwechsel:frostfire|Flammenbogen:ember|Eisbogen:polar|Rückleiter:spark',
    ],
    [
      'pendulum',
      'Schwenkt jede Salve abwechselnd nach links und rechts',
      [32, 4.2, 20, 1.3, 760, 0.24, 540, 1, 3],
      'Glaspendel:shard|Gezeiten:sink|Harztropfen:resin|Zeitbombe:thorn|Wuchtkeule:repel|Jagdsichel:hunt|Scheibenwischer:cut|Nachtalarm:howl|Schwenkbohrer:drill|Glühkolben:flare',
    ],
    [
      'crown',
      'Jede vierte Salve schickt zusätzlich einen Ring um Ted',
      [60, 5, 19, 1.6, 940, 0.045, 760, 0, 1],
      'Königskreuz:cross|Blutdiamant:drain|Dornenkrone:pin|Kronkorken:fuse|Eiskrone:frost|Enterring:anchor|Bumerangkranz:rear|Minenkranz:mine|Domglocke:echo|Siegelring:mark',
    ],
    [
      'focus',
      'Die erste Kugel nach einer Feuerpause ist ein breiter Stoss',
      [76, 4.25, 16, 1.25, 1000, 0.025, 880, 1, 1],
      'Leimspritze:resin|Zeitstempel:thorn|Bahnweiche:repel|Zielfernrohr:hunt|Torschluss:cut|Schweigeminute:howl|Kernprobe:drill|Zündkerze:flare|Lotkreuz:cross|Blutbank:drain',
    ],
    [
      'rearGuard',
      'Ein dritter Lauf deckt bei jeder Salve den Rücken',
      [36, 4.8, 18, 1.4, 780, 0.15, 600, 1, 3],
      'Rückenstachel:pin|Risikopolice:fuse|Schneepflug:frost|Schlepptau:anchor|Gegenverkehr:rear|Heckmine:mine|Rückkopplung:echo|Spurbuch:mark|Sternheck:halo|Leibwache:shield',
    ],
    [
      'lance',
      'Die Spitze wächst alle 90 px um einen Schneidring',
      [97, 3.25, 11, 1.35, 980, 0.02, 780, 4, 1],
      'Sägezahn:saw|Kabeltrommel:arc|Windfahne:switch|Kernbrecher:chop|Gletscherbrand:frostfire|Fackelspeer:ember|Eiszapfen:polar|Blitzlanze:spark|Porzellan:shard|Gezeitenstab:sink',
    ],
    [
      'salute',
      'Letzter Schuss des Magazins schickt eine zusätzliche Breitseite',
      [53, 6.4, 9, 1, 800, 0.05, 640, 1, 1],
      'Wolfsgruss:howl|Spiralbohrer:drill|Lagerfeuer:flare|Fadenkreuz:cross|Spendeautomat:drain|Stempeluhr:pin|Glasbruch:fuse|Kühltruhe:frost|Schiffsgruss:anchor|Rückporto:rear',
    ],
    [
      'swerve',
      'Zieht nach 200 px eine scharfe Kurve zum nächsten Ziel',
      [54, 6.1, 21, 1.3, 770, 0.055, 720, 1, 1],
      'Kurvenmine:mine|Flüstertüte:echo|Kreidestift:mark|Sternschnuppe:halo|Kurvenschild:shield|Kreissäge:saw|Stromschiene:arc|Weichensteller:switch|Räumdienst:chop|Temperaturschock:frostfire',
    ],
    [
      'pulseTrain',
      'Jeder zweite Abzug schickt zwei zeitversetzte Geschosse hinterher',
      [42, 6, 24, 1.45, 820, 0.045, 680, 0, 1],
      'Zündfolge:ember|Schneekanone:polar|Spannungsspitze:spark|Glaskaskade:shard|Abflussreiniger:sink|Kleisterpumpe:resin|Dornenhagel:thorn|Schieberegler:repel|Spurensucher:hunt|Fangnetz:cut',
    ],
  ];
  series.forEach(([family, aim, stats, entries], i) => {
    entries.split('|').forEach((entry, j) => {
      const [name, effect] = entry.split(':');
      if (!payload[effect]) throw Error(name);
      const spec = stats.slice();
      // Langsame Flächenladungen und schwere Durchschläge brauchen andere Magazine.
      if (['flare', 'sink', 'arc', 'frost'].includes(effect)) {
        spec[0] *= 0.88;
        spec[2] -= 2;
      }
      if (['drill', 'pin', 'mark'].includes(effect)) {
        spec[0] *= 1.12;
        spec[1] *= 0.94;
      }
      spec[0] = Math.round(spec[0]);
      spec[1] = +spec[1].toFixed(2);
      add(name, family, aim + ' · ' + payload[effect], spec, effect, 12 + i * 10 + j);
    });
  });

  Object.assign(Game.prototype, {
    weaponHistory(id) {
      if (this.history.at(-1) !== id) this.history.push(id);
      if (this.history.length > 12) this.history.shift();
    },
    nextWeapon(boss = false, other = null) {
      // Eine Ziehung verbraucht einen Platz, auch wenn Ted den Fund liegen lässt.
      if (!this.deck.length) {
        this.deck = weapons.map((w) => w.id).filter((id) => id !== this.id);
        for (let i = this.deck.length - 1; i; i--) {
          const j = floor(this.gunRandom() * (i + 1));
          [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
      }
      const visible = new Set(this.drops.filter((d) => d.weapon).map((d) => d.id));
      const previous = weapons[this.history.at(-1)]?.family;
      let best = -1,
        score = -Infinity;
      for (let i = 0; i < this.deck.length; i++) {
        const id = this.deck[i],
          w = weapons[id];
        if (id === this.id || id === this.gun.id || id === other || visible.has(id)) continue;
        const s =
          (this.history.includes(id) ? -8 : 0) +
          (w.family === previous ? -2 : 0) +
          (other != null && w.family === weapons[other].family ? -12 : 0) +
          (boss && (w.blast || w.pierce >= 3 || ['chain', 'end', 'coil'].includes(w.kind)) ? 1 : 0);
        if (s > score) {
          best = i;
          score = s;
        }
        if (score === (boss ? 1 : 0)) break;
      }
      if (best < 0) {
        // Nur noch sichtbare Funde übrig. Ein neuer Durchlauf darf keinen davon verdoppeln.
        this.deck.length = 0;
        return this.nextWeapon(boss, other);
      }
      const id = this.deck.splice(best, 1)[0];
      this.weaponHistory(id);
      return id;
    },
    burstAt(at, a, n, span, dmg, color, speed = 530, life = 0.42) {
      for (let j = 0; j < n; j++)
        this.launch(
          at,
          a + (span === tau ? (j * tau) / n : (j / max(1, n - 1) - 0.5) * span),
          speed,
          life,
          dmg,
          'frag',
          color,
        );
    },
    caseShot() {
      this.launch(this.p, this.p.a, 560, 0.55, 55, 'caseShell', '#ffbd40', {
        blast: 60 + 50 * (1 - this.p.ammo / this.capacity),
        r: 9,
      });
    },
    prepareRound(w, b, j, n, first, last, rested) {
      if (!b) return;
      const p = this.p,
        a = p.a,
        hand = this.shotsFired % 2 ? 1 : -1;
      b.weapon = w;
      b.round = this.round;
      b.main = j === 0;
      b.spawnAngle = b.a;
      b.start = { x: p.x, y: p.y };
      b.last = last;
      b.extra = this.aux;
      if (w.id === 0 && first) b.pierce += 2;
      if (w.id === 2 && last && !b.crit) {
        b.crit = true;
        b.dmg *= 2;
      }
      if (w.id === 4 && this.shotsFired % 3 === 0) {
        b.pierce++;
        b.a = a;
      }
      if (w.id === 8 && j === floor(n / 2)) b.kind = 'push';
      if (w.id === 9 && p.ammo % 2 === 0) b.a = a + (b.a - a) * 0.35;
      if (w.id === 10) b.a += 0.08 * hand;
      if (w.id === 13 && (j === 0 || j === 2)) b.kind = 'seek';
      if (w.effect === 'ember') b.fire += 28;
      if (w.effect === 'spark') b.chain += 2;
      if (w.effect === 'hunt') b.bounce++;
      if (w.effect === 'drill') b.pierce += 3;
      if (w.effect === 'polar') b.ice = true;
      if (this.timers.pierce > this.time || this.round.deep) b.pierce += 3;
      if (this.timers.ice > this.time) b.ice = true;
      if (this.timers.burn > this.time) b.fire += 22;
      if (this.timers.chain > this.time) b.chain++;
      if (this.timers.bounce > this.time) b.bounce++;
      if (this.timers.blast > this.time) b.blast += 42;
      if (this.timers.wide > this.time) b.r += 10;
      switch (w.family) {
        case 'lid':
          b.r = 10;
          b.life = 1.6;
          break;
        case 'shears':
        case 'braid': {
          const reach = w.family === 'shears' ? 155 : 210;
          const offset = (j % 2 ? 1 : -1) * (w.family === 'shears' ? 36 : 20);
          Object.assign(b, vec(p, a + PI / 2, offset));
          b.a = angle(b, vec(p, a, reach));
          b.r = w.family === 'shears' ? 15 : 5;
          if (w.family === 'braid' && hand === 1) b.a += offset * 0.0018;
          break;
        }
        case 'rain':
          b.a += sin((p.da || 0) - a) * p.input * 0.08;
          break;
        case 'edge':
          b.r = 10;
          break;
        case 'scan':
          b.a += hand * 0.09;
          break;
        case 'coil':
          b.chain += 3;
          if (rested) b.dmg *= 1.45;
          break;
        case 'socket':
          b.contact = this.shotsFired % 3 === 0 && !j;
          break;
        case 'pixel':
          b.a = a + (b.a - a) * max(0.06, 1 - this.aux.focus);
          break;
        case 'case':
          if (!j && !this.round.paid && this.shotsFired % 3 === 0) this.caseShot();
          break;
        case 'pendulum':
          b.a += hand * 0.1;
          break;
        case 'crown':
          if (!j && this.shotsFired % 4 === 0) this.burstAt(p, a, 8, tau, b.dmg * 0.58, w.color);
          break;
        case 'focus':
          if (rested) {
            b.r = 18;
            b.kind = 'wave';
            b.dmg *= 1.35;
          }
          break;
        case 'rearGuard':
          b.a = a + (j === 2 ? PI : j === 0 ? 0 : j % 2 ? 0.09 : -0.09);
          break;
        case 'salute':
          if (!j && (last || (!this.round.paid && this.shotsFired % w.mag === 0)))
            this.burstAt(p, a, 7, 1.5, b.dmg, w.color);
          break;
        case 'pulseTrain':
          if (!j && hand < 0)
            for (const delay of [0.075, 0.15])
              this.zone(p, 'follow', 0, delay, { a, dmg: b.dmg * 0.72, color: w.color });
      }
    },
    steerRound(b, dt) {
      const w = b.weapon,
        f = w.family;
      if (f === 'lid' && !b.returning && b.age * b.v >= 280) this.returnLid(b);
      if (b.returning) {
        b.a = angle(b, this.p);
        if (dist(b, this.p) < 24) {
          if (b.touched && b.round.paid && b.extra === this.aux && this.ready('refund', 1))
            this.p.ammo = min(this.capacity, this.p.ammo + 1);
          b.life = 0;
        }
      }
      if (f === 'weave') b.a = b.spawnAngle + 0.37 * cos(b.age * 30);
      if (f === 'brake' && b.age > 0.21) b.v *= Math.exp(-10 * dt);
      if (f === 'accelerate' && b.age > 0.16) b.v = min(1800, b.v + dt * 4600);
      if (f === 'lance' || w.id === 19) b.r = min(25, 4 + floor((b.age * b.v) / 90) * 3);
      if (w.id === 33) this.clearShots(b, 28, 1);
      if (b.turned) return;
      const traveled = b.age * b.v;
      if (f === 'fork' && traveled >= 190) {
        b.turned = true;
        this.burstAt(b, b.a, 2, 0.66, b.dmg * 0.75, b.color, b.v, 0.48);
      } else if (f === 'skip' && traveled >= 170) {
        b.turned = true;
        this.emit('link', b, vec(b, b.a, 115));
        Object.assign(b, vec(b, b.a, 115));
      } else if (f === 'boomerang' && traveled >= 330) {
        b.turned = true;
        b.a += PI;
        b.seen = null;
      } else if (f === 'swerve' && traveled >= 200) {
        b.turned = true;
        const e = this.nearest(b, 365, b.seen);
        if (e) b.a = angle(b, e);
      }
    },
    returnLid(b) {
      b.returning = true;
      b.seen = null;
      b.pierce = 8;
      b.a = angle(b, this.p);
    },
    edgeRound(b, o) {
      if (b.weapon?.effect === 'chop') {
        this.burstAt(b, b.a + PI, 5, 1.7, b.dmg * 0.66, b.color);
        if (o) this.damageProp(o, 180);
      }
      if (b.kind === 'lid' && !b.returning) {
        this.returnLid(b);
      } else if (b.kind === 'edge' && !b.turned) {
        b.turned = true;
        const normal = o ? angle(o, b) : abs(b.x) > limit ? (b.x > 0 ? PI : 0) : b.y > 0 ? -PI / 2 : PI / 2;
        b.a = normal + (sin(b.a - normal) > 0 ? 1 : -1) * (PI / 2 - 0.03);
        b.life = 1;
        b.ricochet = true;
      } else return false;
      if (o) Object.assign(b, vec(o, angle(o, b), o.r + 2));
      b.x = clamp(b.x, -limit + 1, limit - 1);
      b.y = clamp(b.y, -limit + 1, limit - 1);
      return true;
    },

    roundHit(b, e) {
      const w = b.weapon,
        p = this.p,
        aux = b.extra;
      let damage = b.dmg;
      if (w.id === 3 && dist(b, b.start) < 160) damage *= 1.5;
      if (w.id === 18) this.clearShots(b, 56, 1);
      if (w.id === 25 || w.effect === 'drill') b.dmg = min(b.dmg * 1.18, w.dmg * 12);
      if (w.family === 'shears' && abs(dist(b, b.start) - 155) < 42) damage *= 2;
      if (w.family === 'peg') {
        if (!aux.peg || aux.peg.dead) aux.peg = e;
        else {
          if (aux.peg === e) damage += b.dmg;
          else this.zone(aux.peg, 'thread', 12, 1.4, { to: e, dmg: 46 });
          aux.peg = null;
        }
      }
      if (w.family === 'scan') {
        if (e.scanned > this.time && e.scanner !== b.round) {
          damage *= 2.4;
          e.scanned = 0;
        } else if (b.round.targets.size < 6) {
          e.scanned = this.time + 2;
          e.scanner = b.round;
        }
      }
      if (w.family === 'reset') {
        (aux.echo ||= []).push({ x: e.x, y: e.y, until: this.time + 3 });
        if (aux.echo.length > 8) aux.echo.shift();
        if (!e.stationary && !e.boss) this.move(e, b.a, 55);
      }
      if (e.marked > this.time) {
        damage *= 1.45;
        e.marked = 0;
      }
      if (e.office > this.time) damage *= 1.25;
      if (w.effect === 'fuse' && e.hp < e.max / 2) this.blast(e, 72, damage * 0.68, 'frag');
      if (w.effect === 'frostfire') {
        if (e.ice > 0) {
          damage *= 2;
          b.fire = 40;
        } else b.ice = true;
      }
      b.touched = true;
      return this.talentHit(b, e, damage);
    },
    afterHit(b, e) {
      const w = b.weapon,
        a = b.a,
        dmg = b.dmg,
        free = !e.dead && !e.boss && !e.stationary;
      if (this.k.chamber && b.last && b.round.paid && e.dead) b.extra.stored = true;
      if (w.effect === 'halo' && e.dead) this.burstAt(e, a, 6, tau, dmg * 0.4, b.color);
      if (w.effect === 'drain' && e.dead && this.ready('drain', 0.33)) this.heal(2);
      if (w.effect === 'shield' && e.dead && dist(e, this.p) < 185 && this.ready('ward', 0.5)) this.addShield(4);
      if (free && w.effect === 'repel') this.move(e, a + PI / 2, 90);
      if (free && w.effect === 'anchor') this.move(e, angle(e, this.p), min(115, max(0, dist(e, this.p) - 48)));
      if (free && w.effect === 'pin') e.wait = max(e.wait, 0.62);
      if (free && w.effect === 'howl') e.panic = 1.35;
      if (w.effect === 'mark') e.marked = this.time + 2;
      if (b.firstEffect) return;
      b.firstEffect = true;
      switch (w.effect) {
        case 'shard':
          this.burstAt(b, a + PI, 4, 1.4, dmg * 0.5, b.color);
          break;
        case 'sink':
          this.blast(b, 118, dmg * 0.44, 'pull');
          break;
        case 'resin':
          this.field(b, 'tin', 74, 2);
          break;
        case 'thorn':
          this.zone(b, 'bomb', 85, 0.66, { dmg: dmg * 0.9, follow: e });
          break;
        case 'cut':
          this.clearShots(b, 125);
          break;
        case 'flare':
          this.zone(b, 'flame', 75, 1.4, { dmg: 32 });
          break;
        case 'cross':
          this.burstAt(b, a + PI / 2, 2, tau, dmg * 0.72, b.color);
          break;
        case 'frost':
          this.around(b, 102, (t) => {
            if (!t.boss) t.ice = 0.72;
          });
          break;
        case 'rear':
          this.burstAt(b, angle(b, this.p), 1, 0, dmg * 0.75, b.color);
          break;
        case 'mine':
          this.zone(b, 'mine', 62, 3, { dmg: 65 });
          break;
        case 'echo':
          this.zone(b, 'bomb', 45, 0.42, { dmg });
          break;
        case 'saw':
          this.launch(b, a, 690, 0.31, dmg * 0.62, 'frag', b.color, { r: 13, pierce: 5 });
          break;
        case 'arc':
          this.zone(b, 'thread', 13, 0.28, { to: this.p, dmg: dmg * 0.6 });
          break;
        case 'switch':
          this.around(b, 135, (t) => {
            if (!t.boss && !t.stationary) t.sideStep = this.time + 0.8;
          });
          break;
      }
    },
    endRound(b) {
      const aux = b.extra;
      if (b.contact) {
        if (aux.contact) {
          this.zone(aux.contact, 'thread', 18, 0.75, { delay: 0.45, to: { x: b.x, y: b.y }, dmg: 140 });
          aux.contact = null;
        } else aux.contact = { x: b.x, y: b.y };
      }
      if (b.kind === 'dig') this.burstAt(b, b.a + PI, 5, 1.3, 45, b.color);
      if (b.kind === 'lid') aux.lids = max(0, (aux.lids || 0) - 1);
    },
  });
})();
