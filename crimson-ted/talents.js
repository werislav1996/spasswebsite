'use strict';
(() => {
  const { Game, perks, dist, angle, vec, tau } = CT;
  const { floor, round, min, max, cos, PI } = Math;
  // Drei frühe Angebote beibehalten, danach 23 statt 25 Schwellen je gleichem EP-Budget.
  const sums = [0, 80];
  function threshold(n) {
    const [num, den] = n <= 3 ? [n, 1] : n < 23 ? [60 + (n - 3) * 22, 20] : [n * 25, 23];
    const i = floor(num / den);
    for (let j = sums.length; j <= i + 1; j++) sums.push(sums[j - 1] + floor(80 + (j - 1) * 48 + j ** 1.45 * 5));
    return sums[i] + round(((sums[i + 1] - sums[i]) * (num % den)) / den);
  }
  CT.levelCost = (n) => threshold(n) - threshold(n - 1);
  for (const o of perks) o.signature = o.desc;
  const talents = [
    ['landing', 'Saubere Landung', 'Durch Geschosse springen gibt 12 Schild. Alle 5 s.', 'dash'],
    [
      'insulate',
      'Isolierpfoten',
      'Sprung kappt Stromleitungen oder räumt bei Landung drei Geschosse weg.',
      'dash',
    ],
    ['shortcut', 'Abkürzung', 'Zwei verschiedene Deckungen in 2 s streifen gibt 1,5 s Tempo. Alle 6 s.', 'speed'],
    ['corridor', 'Korridor', 'Der Impuls schiebt eine zusätzliche Gasse in Zielrichtung frei.', 'pulse'],
    ['bait', 'Falsche Fährte', 'Am Absprungort lockt ein Köder bis zu sechs Gegner für 1,2 s. Alle 8 s.', 'dash'],
    [
      'coupon',
      'Pfandbon',
      'Doppeltreffer einer Salve bringen beim Nachladen je 8 Schild, bis zu drei Bons.',
      'double',
    ],
    ['settle', 'Kassensturz', 'Nach leerem Magazin durchschlägt der erste Schuss drei weitere Ziele.', 'mag'],
    ['half', 'Halbe Portion', 'Manuell mit halbem Magazin nachladen stösst Gegner zurück. Alle 5 s.', 'load'],
    [
      'chamber',
      'Reserveschacht',
      'Abschuss mit der letzten verbrauchten Patrone gibt einen Extraschuss im nächsten Magazin.',
      'mag',
    ],
    ['loyal', 'Treuepunkte', 'Vier Salven in Folge auf dasselbe Ziel geben 35 Zusatzschaden.', 'tempo'],
    [
      'second',
      'Zweite Reihe',
      'Das zweite durchschlagene Ziel wird 1 s gebremst. Bosse erleiden 12 Schaden.',
      'pierce',
    ],
    [
      'border',
      'Randgeschäft',
      'Nach einem Abpraller entstehen zwei kurze Splitter beim nächsten Treffer.',
      'bounce',
    ],
    ['steam', 'Warme Mahlzeit', 'Feuer und Eis lösen 45 Flächenschaden aus. Pro Ziel alle 2 s.', 'burn'],
    ['terminal', 'Hausanschluss', 'Das Ende eines Kettenblitzes bremst Gegner im Umkreis für 1 s.', 'chain'],
    ['drum', 'Trommelwirbel', 'Nach drei Salven mit Treffer stösst die vierte ihre Ziele zurück.', 'tempo'],
    [
      'handover',
      'Sichere Abholung',
      'Waffentausch nahe Gegnern räumt Geschosse im Umkreis von 90 px weg. Alle 6 s.',
      'options',
    ],
    ['recycle', 'Resteverwertung', 'Ein naher verfallener Waffenfund bringt 6 Schild. Alle 4 s.', 'luck'],
    ['delivery', 'Lieferdienst', 'Impulse ziehen den nächsten Heilfund um bis zu 170 px heran.', 'food'],
    ['reserve', 'Notvorrat', 'Die Hälfte überschüssiger Dosenheilung gibt bis zu 15 Schild.', 'food'],
    ['rubble', 'Deckungswechsel', 'Zerstörte Deckung bremst Feinde im Umkreis für 1,5 s.', 'boots'],
    [
      'office',
      'Hausrecht',
      '2 s im Umkreis von 60 px bleiben markiert einen Gegner für 3 s mit 25 % mehr Trefferschaden.',
      'crit',
    ],
    ['gap', 'Mut zur Lücke', 'Sechs Gegner in 100 px Nähe verdoppeln die Impulsladung für 1 s. Alle 5 s.', 'cool'],
    [
      'traffic',
      'Feierabendverkehr',
      'Drei Abschüsse während eines Sprungs geben 10 Schild und 2 s Serie. Alle 6 s.',
      'dash',
    ],
  ];
  for (const [key, name, desc, pair] of talents)
    perks.push({ id: perks.length, key, name, desc, pair, max: 1, signature: desc });
  const rewards = {
    guard: '+11 Schild',
    heal: '+6 Leben',
    sprint: '2 s lang +25 % Tempo',
    rapid: '2 s lang +32 % Feuerrate',
    fury: '2 s lang +32 % Schaden',
    lucky: '2 s lang +32 % kritische Chance',
    pierce: '2 s lang dreifacher Durchschlag zusätzlich',
    ice: '2 s lang Eismunition',
    burn: '2 s lang Brandmunition',
    chain: '2 s lang ein Blitzsprung mehr',
    bounce: '2 s lang ein Abpraller mehr',
    blast: '2 s lang +42 px Sprengradius',
    wide: '2 s lang grössere Geschosse',
    ring: 'acht Dornen rund um Ted',
    fan: 'fünf Splitter nach vorn',
    rear: 'drei Geschosse nach hinten',
    mine: 'eine Mine am Boden',
    cold: 'Frost im Umkreis von 135 px',
    scare: '1 s Flucht in der Nähe',
    push: 'Feinde um 65 px wegstossen',
    pull: 'Feinde in einen Sog ziehen',
    shield: 'Geschosse in 155 px Nähe löschen',
    dodge: 'Sprung 0,8 s früher bereit',
    cool: 'Impuls 2 s früher bereit',
    shock: 'Blitz auf den nächsten Gegner',
    mark: 'nächstes Ziel für +45 % Schaden markieren',
    fire: 'eine Flammenspur am Boden',
    glue: 'ein Bremsfeld für 2 s',
    streak: '+2 s für eine laufende Serie',
    wall: '0,55 s Schutz',
    turret: 'ein kurzer Drohneneinsatz',
    magnet: 'nahe Power-ups heranziehen',
    ammo: 'drei Patronen ins Magazin',
  };
  // Die Karten haben feste Namen und feste Auslöser. Nie per Zufall Werte oder Effekte würfeln.
  const recipes = [
    [
      'dash',
      'Beim Absprung',
      5,
      'dash',
      'Sprungfeder:sprint|Fluchtgeld:guard|Heisser Asphalt:fire|Rücklicht:rear|Katzenspiegel:shield|Luftpost:fan|Satzladung:mine|Tunnelblick:wide|Schnellstart:rapid',
    ],
    [
      'pulse',
      'Beim aktiven Impuls',
      6,
      'pulse',
      'Winterglocke:cold|Napfsonar:mark|Nachbeben:ring|Panikknopf:scare|Sprengmeister:blast|Sprunghilfe:dodge|Stromausfall:shock|Feldküche:heal|Pfotendynamo:chain',
    ],
    [
      'reload',
      'Nach dem Laden',
      5,
      'load',
      'Kühlpatrone:ice|Zündsatz:burn|Panzerkern:pierce|Gummischrot:bounce|Sprinthebel:sprint|Wechselgeld:guard|Seitenkammer:fan|Ladekabel:cool|Glücksgriff:lucky',
    ],
    [
      'empty',
      'Beim letzten bezahlten Schuss',
      6,
      'mag',
      'Ladenschluss:push|Notschirm:wall|Restwärme:fire|Hülsenhagel:ring|Fluchtkapsel:dodge|Leergut:mine|Reserveleck:glue|Schlussstrich:shock|Notstrom:turret',
    ],
    [
      'pickup',
      'Bei einem Power-up',
      7,
      'magnet',
      'Bonustüte:fan|Mitnahmeeffekt:sprint|Vorratsdose:ammo|Funkenregen:chain|Resteessen:heal|Geschenkband:glue|Pfotenpolster:guard|Schutzfolie:shield|Ausverkauf:rapid',
    ],
    [
      'can',
      'Bei einer Heildose',
      5,
      'food',
      'Chilidosis:burn|Fischöl:sprint|Dosenpanzer:wall|Vitaminschub:fury|Kühlschrank:cold|Tischmanieren:push|Dosenöffner:pierce|Gedeck:ring|Futterneid:scare',
    ],
    [
      'swap',
      'Beim Waffentausch',
      7,
      'options',
      'Übergabe:guard|Probeschuss:fan|Kaufrausch:rapid|Preisschild:mark|Tauschbörse:magnet|Rückgaberecht:rear|Vollkasko:wall|Gebrauchtware:mine|Testpilot:turret',
    ],
    [
      'hurt',
      'Bei erlittenem Treffer',
      6,
      'safe',
      'Schreckfell:scare|Kalte Schulter:cold|Rote Karte:fury|Sprungreflex:dodge|Reissaus:sprint|Nadelkissen:ring|Kurzschluss:shock|Gegenblitz:chain|Seifenblase:push',
    ],
    [
      'absorb',
      'Wenn Schild Schaden fängt',
      6,
      'shield',
      'Glasfaser:wide|Ableitung:cool|Ersatzfell:heal|Prallplatte:bounce|Überdruck:blast|Schutzengel:turret|Rüstungssplitter:rear|Spiegelglas:shield|Funkenschutz:burn',
    ],
    [
      'red',
      'Bei Treffer unter 40 % Leben',
      9,
      'rage',
      'Letzte Reserve:guard|Augen zu:wall|Katzengold:lucky|Herzrasen:rapid|Panikrolle:dodge|Notsignal:magnet|Befreiung:push|Hilferuf:turret|Frostschock:ice',
    ],
    [
      'wave',
      'Bei Wellenbeginn',
      20,
      'leave',
      'Frühstück:heal|Schichtzulage:guard|Tagwache:turret|Weckruf:scare|Schichtplan:cool|Zustellung:magnet|Morgentau:glue|Morgensonne:burn|Eröffnung:wide',
    ],
    [
      'wreck',
      'Bei zerstörter Deckung',
      4,
      'blast',
      'Baustaub:scare|Späneflug:fan|Abbruchprämie:guard|Schuttberg:mine|Steinschlag:ring|Abrissplan:mark|Staubwolke:shield|Wiederaufbau:heal|Bruchkante:pierce',
    ],
    [
      'crit',
      'Bei kritischem Treffer',
      6,
      'crit',
      'Glückskette:chain|Todesspirale:bounce|Eiskristall:ice|Rotglut:burn|Hohlladung:blast|Pulsader:heal|Zündfunke:shock|Zielfieber:rapid|Goldrausch:magnet',
    ],
    [
      'close',
      'Bei Abschuss unter 110 px',
      5,
      'thorns',
      'Nahschutz:guard|Dichtestress:push|Kaltfrontpelz:cold|Krallentanz:ring|Rettungssatz:dodge|Rückraum:rear|Abwehrfeuer:fire|Furchtlos:wall|Unterzahl:fury',
    ],
    [
      'far',
      'Bei Abschuss über 350 px',
      5,
      'aim',
      'Weitsicht:mark|Fernladung:blast|Scharfblick:lucky|Fernzünder:mine|Satellit:turret|Rückversand:ammo|Langstrecke:sprint|Fernwärme:burn|Distanzstück:pierce',
    ],
    [
      'elite',
      'Bei Elite- oder Bossabschuss',
      3,
      'power',
      'Prämie:guard|Chefportion:heal|Siegeslicht:shock|Goldregen:ring|Ehrenrunde:sprint|Jubelruf:scare|Pokalfieber:fury|Unterstützung:turret|Orden:wall',
    ],
    [
      'combo',
      'Je zehn Serienabschüsse',
      5,
      'streak',
      'Zugabe:streak|Akkordlohn:guard|Dauerlauf:sprint|Heisshunger:heal|Schliessband:glue|Wellenreiter:cool|Flammenkranz:fire|Taktgeber:rapid|Zehnerkarte:lucky',
    ],
    [
      'fresh',
      'Erster Treffer nach Feuerpause',
      5,
      'aim',
      'Kaltakquise:ice|Startsignal:shock|Platzkarte:mark|Erster Eindruck:scare|Zweite Luft:sprint|Vorspann:wide|Anschub:push|Begrüssung:fan|Anfangsenergie:chain',
    ],
    [
      'multi',
      'Bei drei Zielen pro Salve',
      5,
      'double',
      'Drilling:ammo|Vernetzung:chain|Grossauftrag:blast|Schrotmantel:guard|Streufeld:mine|Drehscheibe:bounce|Sammelruf:pull|Dreiklang:shock|Grosskaliber:wide',
    ],
    [
      'chain',
      'Bei einem Blitzsprung',
      6,
      'chain',
      'Erdung:glue|Reihenschaltung:shock|Umspannwerk:turret|Blitzschutz:shield|Lichtbogen:burn|Netzteil:cool|Stromstoss:push|Generator:guard|Magnetspule:magnet',
    ],
    [
      'run',
      'Nach 420 px Laufweg',
      6,
      'speed',
      'Laufmasche:glue|Schweifstern:rear|Brennspur:fire|Pulsmesser:heal|Kilometergeld:guard|Dauerladung:cool|Rundenzeit:dodge|Vollgas:fury|Staubsammler:magnet',
    ],
    [
      'still',
      'Nach 2 s im Stand',
      6,
      'regen',
      'Lauerstellung:lucky|Wachposten:turret|Schneewehe:cold|Ruhepol:pull|Standfest:guard|Stillleben:heal|Standheizung:fire|Einbetoniert:wall|Schützenstand:pierce',
    ],
    [
      'crowd',
      'Bei sechs nahen Gegnern',
      8,
      'sos',
      'Freiraum:push|Winterruhe:cold|Dichtes Fell:guard|Panikraum:wall|Streubombe:ring|Massenalarm:scare|Zielscheibe:wide|Raubtier:fury|Sogwirkung:pull',
    ],
    [
      'flawless',
      'Nach 8 s ohne Schaden',
      8,
      'purr',
      'Siebenmeilen:sprint|Atempause:heal|Ruhekissen:guard|Luchsauge:mark|Leisetreter:ice|Routiniert:rapid|Konzentration:lucky|Funkstille:shield|Pfotenruhe:cool',
    ],
    [
      'hit',
      'Jede zwölfte treffende Salve',
      4,
      'tempo',
      'Dutzendware:ammo|Revolverheld:bounce|Feuerprobe:burn|Zielsucher:mark|Schneeball:ice|Funkgerät:turret|Patronengurt:pierce|Uhrwerk:fan|Füllstand:blast',
    ],
  ];
  for (const [trigger, when, cd, pair, line] of recipes) {
    for (const entry of line.split('|')) {
      const [name, reward] = entry.split(':');
      if (!rewards[reward]) throw Error(name);
      const key = 't-' + trigger + '-' + reward;
      perks.push({
        id: perks.length,
        key,
        name,
        trigger,
        reward,
        cd,
        pair,
        max: 1,
        signature: trigger + '/' + reward,
        desc: when + ' · ' + rewards[reward] + '. Alle ' + cd + ' s.',
      });
    }
  }
  const buffs = new Set([
    'sprint',
    'rapid',
    'fury',
    'lucky',
    'pierce',
    'ice',
    'burn',
    'chain',
    'bounce',
    'blast',
    'wide',
  ]);
  const core = new Set([
    'power',
    'double',
    'tempo',
    'hp',
    'regen',
    'shield',
    'armour',
    'crit',
    'life',
    'leech',
    'burn',
    'blast',
    'chain',
    'pierce',
    'bounce',
    'glass',
    'nine',
    'mag',
    'load',
    'speed',
    'safe',
    'rage',
    'dash',
    'cool',
    'triple',
    'board',
  ]);

  Object.assign(Game.prototype, {
    eligible(o) {
      const k = this.k,
        w = this.gun,
        t = o.trigger,
        q = o.key;
      if ((t === 'swap' || q === 'handover' || q === 'recycle') && this.locked) return false;
      if (
        ((q === 'reserve' || q === 'delivery' || t === 'can') && k.vamp) ||
        (q === 'vamp' && (k.reserve || k.delivery || this.effects.has('can')))
      )
        return false;
      if (
        this.daily?.rule === 2 &&
        (t === 'empty' ||
          t === 'reload' ||
          o.reward === 'ammo' ||
          ['half', 'coupon', 'settle', 'chamber'].includes(q))
      )
        return false;
      if (t === 'chain' || q === 'terminal')
        return !!(k.chain || ['chain', 'coil', 'end'].includes(w.kind) || w.effect === 'spark');
      const pierce = w.pierce + k.pierce + Number(this.rank >= 2);
      if (q === 'second') return pierce > 0;
      if (q === 'border') return !!(k.bounce || ['bounce', 'edge'].includes(w.kind) || w.effect === 'hunt');
      if (q === 'steam')
        return !!(
          ((k.ammo || w.kind === 'ice' || w.effect === 'polar') &&
            (k.burn || this.rank >= 3 || w.kind === 'fire' || w.effect === 'ember')) ||
          w.effect === 'frostfire'
        );
      const count = w.n + k.double + k.triple + Number(this.rank === 4) + (this.mode === 6 ? w.n : 0);
      if (q === 'coupon') return count > 1 || ['lid', 'boomerang'].includes(w.kind);
      if (t === 'multi') return count * (1 + pierce + k.bounce) >= 3;
      if (t === 'far') return w.range * (1 + 0.25 * k.velocity) > 350;
      if (t === 'wave' && (this.mode === 4 || this.m?.type === 'boss')) return false;
      if (t === 'wreck' || q === 'rubble') return this.props.some((p) => !p.fixed);
      if (t === 'absorb') return !!(this.p.shield || k.shield || k.leave);
      return true;
    },
    drawCards(list, n) {
      const recent = this.recentCards || [];
      const take = (filter) => {
        const fit = list.filter(filter);
        const stock = fit.length ? fit : list;
        const novel = stock.filter((o) => !recent.some((keys) => keys.includes(o.key)));
        const pool = novel.length ? novel : stock;
        const card = pool[floor(this.cardRandom() * pool.length)];
        this.choices.push(card);
        list.splice(list.indexOf(card), 1);
      };
      // Zwei verlässliche Entscheidungen für den Einstieg, daneben immer Platz für neue Ideen.
      const opening = this.level <= 10;
      const attack = ['power', 'double', 'triple', 'blast', 'tempo', 'chain', 'burn', 'pierce', 'crit', 'bounce'];
      const defence = [
        'hp',
        'shield',
        'armour',
        'regen',
        'leech',
        'safe',
        'nine',
        'life',
        'dash',
        'cool',
        'speed',
      ];
      take((o) => (opening ? attack.includes(o.key) : core.has(o.key)));
      const synergizes = (o) =>
        this.k[o.pair] ||
        (o.id >= 52 && (!o.trigger || ['hit', 'crit', 'close', 'fresh', 'multi', 'chain'].includes(o.trigger)));
      take(opening ? (o) => defence.includes(o.key) : synergizes);
      while (this.choices.length < n && list.length)
        take(
          (o) =>
            !this.choices.some(
              (c) => (c.trigger && c.trigger === o.trigger) || (c.reward && c.reward === o.reward),
            ),
        );
      this.recentCards = [this.choices.map((o) => o.key), ...recent.slice(0, 1)];
    },
    ready(key, sec) {
      if (this.timers['cd-' + key] > this.time) return false;
      this.timers['cd-' + key] = this.time + sec;
      return true;
    },
    addShield(amount) {
      this.p.shield = max(this.p.shield, min(180, this.p.shield + amount));
    },
    clearShots(at, r, n = Infinity) {
      for (const b of this.bullets)
        if (b.hostile && b.life > 0 && dist(b, at) < r + b.r) {
          b.life = 0;
          b.kind = 'spent';
          if (!--n) break;
        }
    },
    trigger(event) {
      const group = this.effects.get(event);
      if (!group || this.proccing) return;
      this.proccing = true;
      try {
        for (const card of group)
          if (this.ready(card.key, card.cd)) {
            this.reward(card.reward);
            this.lastTalent = { name: card.name, until: this.time + 1.35 };
          }
      } finally {
        this.proccing = false;
      }
    },
    reward(id) {
      const p = this.p;
      if (buffs.has(id)) {
        this.timers[id] = this.time + 2;
        return;
      }
      switch (id) {
        case 'guard':
          this.addShield(11);
          break;
        case 'heal':
          this.heal(6);
          break;
        case 'ring':
          this.burstAt(p, p.a, 8, tau, 42, '#ffdd75');
          break;
        case 'fan':
          this.burstAt(p, p.a, 5, 1.3, 52, '#95ffbe');
          break;
        case 'rear':
          this.burstAt(p, p.a + PI, 3, 0.9, 59, '#ffc98a');
          break;
        case 'mine':
          this.zone(p, 'mine', 78, 5, { dmg: 105 });
          break;
        case 'cold':
          this.around(p, 135, (e) => {
            e.ice = e.boss ? 0.12 : 1.15;
          });
          break;
        case 'scare':
          this.around(p, 165, (e) => {
            if (!e.boss) e.panic = 1;
          });
          break;
        case 'push':
          this.around(p, 155, (e) => {
            if (!e.stationary && !e.boss) this.move(e, angle(p, e), 65);
          });
          break;
        case 'pull':
          this.field(vec(p, p.a, 135), 'void', 120, 1.1);
          break;
        case 'shield':
          this.clearShots(p, 155);
          break;
        case 'dodge':
          p.dodge = max(0, p.dodge - 0.8);
          break;
        case 'cool':
          p.special = max(0, p.special - 2);
          break;
        case 'shock': {
          const e = this.nearest(p, 500);
          if (e) this.link(p, e, 115);
          break;
        }
        case 'mark': {
          const e = this.nearest(p, 620);
          if (e) e.marked = this.time + 4;
          break;
        }
        case 'fire':
          this.zone(p, 'flame', 105, 2.3, { dmg: 65 });
          break;
        case 'glue':
          this.field(p, 'tin', 120, 2);
          break;
        case 'streak':
          this.comboTime += 2;
          break;
        case 'wall':
          p.inv = max(0.55, p.inv);
          break;
        case 'turret':
          this.buffs[11] = max(this.buffs[11], 1.8);
          break;
        case 'magnet':
          this.buffs[10] = max(this.buffs[10], 2.3);
          break;
        case 'ammo':
          p.ammo = max(p.ammo, min(this.capacity, p.ammo + 3));
          break;
        default:
          throw Error('Unbekannte Wirkung ' + id);
      }
    },
    onKill(e, crit) {
      const d = dist(e, this.p);
      if (crit) this.trigger('crit');
      if (d < 110) this.trigger('close');
      if (d > 350) this.trigger('far');
      if (e.elite || e.boss) this.trigger('elite');
      if (this.combo % 10 === 0) this.trigger('combo');
      if (this.k.traffic && this.p.dash && ++this.dashKills === 3 && this.ready('traffic', 6)) {
        this.addShield(10);
        this.comboTime += 2;
      }
    },
    startReload(manual) {
      const p = this.p;
      this.aux.empty = !p.ammo;
      if (this.gun.kind === 'case') this.caseShot();
      if (this.k.half && manual && p.ammo >= this.capacity / 2 && this.ready('half', 5))
        this.around(p, 95, (e) => {
          if (!e.boss && !e.stationary) this.move(e, angle(p, e), 50);
        });
    },
    reloaded() {
      const aux = this.aux;
      if (aux.empty && this.k.settle) aux.deep = true;
      if (aux.stored) {
        this.p.ammo++;
        aux.stored = false;
      }
      if (aux.bons) {
        this.addShield(aux.bons * 8);
        aux.bons = 0;
      }
      if (aux.echo) {
        for (const pos of aux.echo) if (pos.until > this.time) this.blast(pos, 56, 55, 'frag');
        aux.echo = [];
      }
      this.trigger('reload');
    },
    startRound(w, paid, rested) {
      const aux = this.aux;
      if (!this.round?.targets.size || this.round?.weapon !== w) aux.series = 0;
      this.round = { targets: new Set(), paid, rested, weapon: w, deep: aux.deep, drum: aux.series === 3 };
      aux.deep = false;
      if (paid && this.p.ammo === 0) this.trigger('empty');
    },
    talentHit(b, e, damage) {
      const k = this.k,
        r = b.round,
        u = b.extra;
      if (!r.targets.size) {
        if (r.rested) this.trigger('fresh');
        if ((this.hitCount = (this.hitCount || 0) + 1) % 12 === 0) this.trigger('hit');
        if (k.loyal) {
          u.loyal = u.target === e ? (u.loyal || 0) + 1 : 1;
          u.target = e;
          if (u.loyal % 4 === 0) damage += 35;
        }
        if (k.drum) u.series = ((u.series || 0) + 1) % 4;
      }
      if (k.coupon && r.targets.has(e) && !r.bon && r.paid) {
        u.bons = min(3, (u.bons || 0) + 1);
        r.bon = true;
      }
      if (k.second && b.seen?.size === 1) {
        if (e.boss) damage += 12;
        else e.slow = 1;
      }
      if (k.border && b.ricochet) {
        b.ricochet = false;
        this.burstAt(b, b.a, 2, 0.86, damage * 0.3, b.color);
      }
      if (k.drum && r.drum && !e.stationary && !e.boss && !r.targets.has(e)) this.move(e, b.a, 50);
      r.targets.add(e);
      if (r.targets.size === 3) this.trigger('multi');
      return damage;
    },
    pulseTalents() {
      const p = this.p;
      if (this.k.corridor)
        this.around(p, 365, (e) => {
          if (!e.boss && !e.stationary && cos(angle(p, e) - p.a) > 0 && absCross(p, e) < 50)
            this.move(e, p.a, 140);
        });
      if (this.k.delivery) {
        const o = this.drops.filter((d) => !d.weapon && d.id < 2).sort((a, b) => dist(a, p) - dist(b, p))[0];
        if (o) Object.assign(o, vec(o, angle(o, p), min(170, dist(o, p))));
      }
    },
    tickTalents(dt, i) {
      const k = this.k,
        p = this.p;
      if (!this.trail.length || this.time - this.trail.at(-1).t >= 0.1) {
        this.trail.push({ x: p.x, y: p.y, t: this.time });
        if (this.trail.length > 20) this.trail.shift();
      }
      if (p.dash && !this.inDash) {
        this.inDash = true;
        this.dashKills = 0;
        this.cutLine = false;
        this.crossed = false;
        if (k.bait && this.ready('bait', 8)) {
          this.decoy = this.dashFrom;
          let n = 6;
          this.around(p, 275, (e) => {
            if (!e.boss && !e.stationary && n-- > 0) e.decoyUntil = this.time + 1.2;
          });
        }
      }
      if (p.dash && k.landing && this.bullets.some((b) => b.hostile && dist(p, b) < b.r + p.r + 10))
        this.crossed = true;
      if (!p.dash && this.inDash) {
        this.inDash = false;
        if (k.landing && this.crossed && this.ready('landing', 5)) this.addShield(12);
        if (k.insulate && !this.cutLine) this.clearShots(p, 65, 3);
      }
      if (k.shortcut && this.ready('nearProp', 0.1)) {
        const near = this.props.find((o) => dist(p, o) < o.r + p.r + 20);
        if (near) {
          if (this.prop && this.prop !== near && this.propUntil > this.time && this.ready('shortcut', 6))
            this.timers.sprint = this.time + 1.5;
          this.prop = near;
          this.propUntil = this.time + 2;
        }
      }
      if (k.office) {
        if (!this.office || dist(p, this.office) > 60) this.office = { x: p.x, y: p.y, t: this.time };
        if (this.time - this.office.t >= 2) {
          const e = this.nearest(p, 400);
          if (e) {
            e.office = this.time + 3;
            this.office = null;
          }
        }
      }
      if ((k.gap || this.effects.has('crowd')) && this.ready('crowdCheck', 0.15)) {
        let n = 0;
        this.around(p, 100, () => {
          n++;
        });
        if (n >= 6) {
          this.trigger('crowd');
          if (k.gap && this.ready('gap', 5)) this.timers.gap = this.time + 1;
        }
      }
      if (this.timers.gap > this.time) p.special = max(0, p.special - dt);
      if (this.effects.has('run')) {
        if (this.lastPos) this.walked = (this.walked || 0) + dist(this.lastPos, p);
        this.lastPos = { x: p.x, y: p.y };
        if (this.walked >= 420) {
          this.walked -= 420;
          this.trigger('run');
        }
      }
      if (p.walk || p.dash) this.sinceMove = this.time;
      if (this.time - (this.sinceMove || 0) > 2) this.trigger('still');
      if (this.time - max(0, this.lastHurt) > 8) this.trigger('flawless');
    },
  });
  function absCross(p, e) {
    return Math.abs((e.x - p.x) * Math.sin(p.a) - (e.y - p.y) * Math.cos(p.a));
  }
})();
