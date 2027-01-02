// The old ten tin numbers remain permanent. New routes use 10–12 in each record.
;(() => {
  const { worlds, point, distance: D, inside, clamp } = MT
  const journeys = [
    null,
    {
      building: 'Scheune',
      door: [-12, -15],
      cave: 'Dachsbau',
      guest: 'Dachs Beat',
      gate: 6,
      seal: 'Mit X durch die Gischt sprinten',
      job: 'Rüedis Hühnerexpress',
      start: [9, 26],
      task: 'Am roten Traktor bei der Kuh einsteigen und die drei Hühner einsammeln.',
      before:
        'Turbo hat ein Loch in den Zaun gerissen. Ich habe drei Passagiere zu wenig und zwölf Eier zu viel.',
      after: 'Drei Hühner im Traktor. Die nächste Fahrstunde gebe ich zu Fuss.',
      greeting: 'Ich grabe eine U-Bahn zum Hühnerhof. Seit gestern fährt hier ein Ei.',
      mail: 'Freibillette für den Hühnerexpress',
      prize: 'Herzbrötchen',
      arena: 'Rüedis Rennacker',
      indoor: 'Spring über die wandernden Heuballen bis zur Glocke.',
    },
    {
      building: 'Schiffsbauch',
      door: [-29, -15, 2.89],
      cave: 'Perlenquelle',
      guest: 'Krabbe Klara',
      gate: 3,
      seal: 'Mit E auf die Pfotensäule klettern',
      job: 'Mayos fliegende Schatzkarte',
      start: [-23, -15, 2.89],
      task: 'Hol die Karte bei Piet. Vom Schiffsdeck mit der Kanone zur Sandbank. Bei Ebbe mit R suchen.',
      before: 'Die Karte ist wieder glatt. Die rote Muschel im Südosten kommt nur bei Ebbe aus dem Wasser.',
      after: 'Gold im Sand! Der Admiral hat wieder sein Portemonnaie gebadet.',
      greeting: 'Ich gehe seitwärts zur Arbeit. So sehe ich den Montag nicht kommen.',
      mail: 'Eine Flasche Gezeitenessig',
      prize: 'Wurfschlaufe',
      arena: 'Die letzte Breitseite',
      indoor: 'Triff die drei Bullaugen mit J. Stell dich jeweils gegenüber auf die goldene Linie.',
    },
    {
      building: 'Alphütte',
      door: [10, 23],
      cave: 'Echoschacht',
      guest: 'Murmel Pia',
      gate: 9,
      seal: 'Mit offenem Gleitschirm durch den Fall',
      job: 'Gletscherblitz',
      start: [-5, 31],
      task: 'Am blauen Starttor losrennen. In 18 Sekunden durchs Tal, mit X über die steile Eisrampe und durch alle Tore.',
      before: 'Jo, ich hab die Piste gewachst. Leider auch die Bremsen. Schlägst du meine Zeit?',
      after: 'Mein Rekord ist weg. Dafür habe ich die Bremsen wiedergefunden. Im Tal.',
      greeting: 'Psst! Jedes Echo weckt mich dreimal. Dabei bin ich erst seit März wach.',
      mail: 'Ein Glas Echoschnee',
      prize: 'Käseherz',
      arena: 'Lawinenkessel',
      indoor: 'Sammle die drei Edelweiss-Ringe auf dem Eis und erreiche das Gipfelbuch.',
    },
    {
      building: 'Kühlschrank',
      door: [-4, -28],
      cave: 'Krümelkatakombe',
      guest: 'Motte Lotti',
      gate: 8,
      seal: 'Im Karton unter den Wasserfall',
      job: 'Käse auf Schienen',
      start: [19, 23],
      task: 'Am Käseblock südöstlich E halten und gemeinsam nach Norden zur Pfote schieben.',
      before:
        'Frostbert hat meinen Käse festgefroren. Schiebt ihn auf die Herdplatte, bevor die Suppe auskühlt.',
      after: 'Endlich Fondue. Jetzt fehlt nur noch eine Gabel in unserer Grösse.',
      greeting: 'Das Licht geht wirklich aus. Ich war drin. Zwei schreckliche Sekunden.',
      mail: 'Ein Stück Tarnkäse',
      prize: 'Segeltuch',
      arena: 'Eiswürfelfach',
      indoor: 'Von Fach zu Fach springen und drei Ringe sammeln. Oben die Fotokiste öffnen.',
    },
    {
      building: 'Geisterhaus',
      door: [-29, 4],
      cave: 'Spiegelkeller',
      guest: 'Frau Flimmer',
      gate: 10,
      seal: 'Ted solo hinter den Vorhang schicken',
      job: 'Hugos Luftnummer',
      start: [-21, 25],
      task: 'Vom violetten Trampolin im Südwesten durch die drei Luftringe gleiten. Der Aufwind trägt euch.',
      before: 'Buh. Ich habe Höhenangst. Wenn ihr meine Nummer übernehmt, erschrecke ich unten die Leute.',
      after: 'Die ganze Manege hat geklatscht. Ich habe vor Schreck die Wand gewechselt.',
      greeting: 'Im Spiegel wohnt meine Schwester. Die winkt immer mit der falschen Hand.',
      mail: 'Zwei Hälften eines Spiegelbilds',
      prize: 'Zuckerherz',
      arena: 'Feuerkarussell',
      indoor: 'Merke dir Hugos Farbfolge an der Tür und drücke die drei Tasten mit E.',
    },
    {
      building: 'Sonnentempel',
      door: [22, 29],
      cave: 'Mondgrab',
      guest: 'Orakel Murr',
      gate: 10,
      seal: 'Ted solo zum blauen Kristall',
      job: 'Die Augen der Ahnen',
      start: [-6, 24],
      task: 'Bei den drei Steinaugen im Süden R benutzen und die offenen Augen mit J treffen.',
      before: 'Die Ahnen schnarchen im Chor. Ein Fischli pro Auge, dann sehen sie wieder nach dem Rechten.',
      after: 'Jetzt sind alle wach. Wer übernimmt die Nachtschicht?',
      greeting: 'Ich weiss alles, ausser wo mein Karton ist. Du stehst drin.',
      mail: 'Ein Orakelspruch auf Papyrus',
      prize: 'Duftkompass',
      arena: 'Hof der blinden Sonne',
      indoor:
        'Lies die Zeichen am Eingang. Wecke die drei Altäre in der richtigen Reihenfolge mit dem Bodenstampfer.',
    },
    {
      building: 'Leitstand',
      door: [-26, -15],
      cave: 'Nachtschicht',
      guest: 'Nieti',
      gate: 12,
      seal: 'Mit J den Kristall treffen',
      job: 'Not-Aus im Walzwerk',
      start: [-14, 16],
      task: 'Als Ted solo die drei Ventile auf dem Förderband binnen 9 Sekunden von links nach rechts mit E schliessen.',
      before: 'Warnung. Die Dosen werden eckig. Ich bin rund. Ich fühle mich nicht mehr sicher.',
      after: 'Fehler behoben. Feierabend wird berechnet. Restzeit vier Jahre.',
      greeting: 'Ich war die erste sprechende Dose. Dann kam der Dosenöffner. Seitdem flüstere ich.',
      mail: 'Eine runde Reklamation',
      prize: 'Stahlherz',
      arena: 'Taktstrasse 3000',
      indoor: 'Drückt den Kolben gemeinsam auf die Pfote. Auf dem Lift wartet die Stempelkarte.',
    },
    {
      building: 'Raketendeck',
      door: [-15, 20],
      cave: 'Kiemenkrater',
      guest: 'Komet Kuno',
      gate: 5,
      seal: 'Auf den Stern vor dem Wasserfall stampfen',
      job: 'Lunas Umlaufbahn',
      start: [11, 2],
      task: 'Hüpfe über die östlichen Mondsteine. Fange die drei Satelliten in aufsteigender Höhe.',
      before: 'Meine Satelliten empfangen nur noch Kochsendungen. Fang sie ein, bevor der König das merkt.',
      after: 'Wir empfangen die Erde! Und einen Sender, der elf Stunden lang schnurrt.',
      greeting: 'Bei meinem Tempo fällt jede Sternschnuppe rückwärts ins Bett.',
      mail: 'Eine Gruesskarte vom Mond',
      prize: 'Turbo-Sohle',
      arena: 'Im Auge des Pulsars',
      indoor: 'Springe von Planet zu Planet bis zum Cockpit. Die Ringe zeigen den Kurs.',
    },
  ]
  const forms = ['', 'Feldmaus', 'Kugelfisch', 'Schneehase', 'Krümelkäfer']
  const lights = [
    null,
    ['Stallbeleuchtung', 'E an Licht 1, 2 und 3.', () => true],
    ['Nebelbojen', 'Mit aktivem Radar die Bojen 1 bis 3 mit E orten.', (a) => a.radar > 0],
    ['Blitzableiter', 'Mit X zu jedem Licht sprinten und im Sprint E drücken.', (a) => a.p.boost],
    ['Herdplatten', 'Auf die Platten 1, 2 und 3 stampfen.', (a) => a.p.landedStamp],
    ['Funkenregen', 'Bei jedem Licht wirbeln und im Wirbel E drücken.', (a) => a.p.spin],
    ['Schattentanz', 'Im Karton bei jedem Auge E drücken.', (a) => a.p.hidden],
    [
      'Wechselschicht',
      'T wechselt. Mit E scannt Ted seine Pfote und Martin zieht den Hebel. Fangt an, wo ihr wollt. Trefft euch danach an einem der drei Lichter.',
      () => true,
    ],
    ['Sternenfunk', 'Die drei Lichter in der Reihenfolge 1 bis 3 mit J treffen.', () => false],
  ]
  // Wechselschicht shares the old can2. The valve race remains an independent can10.
  const stations = ['Teds Scanner', 'Martins Hebel', 'Pausenglocke']
  const jobs = ['shiftTed', 'shiftMartin']
  const shiftCount = (r) =>
    r.can2 ? 3 : Number(r.shiftTed === true) + Number(r.shiftMartin === true)
  const lightOn = (a, n) =>
    a.record.can2 || (a.id === 7 ? n < 2 && a.record[jobs[n]] === true : a.switches > n)
  const atStation = (p, q) => p.ground && D(p, q) < 3.1 && Math.abs(p.y - q.y) < 1
  function shiftNote(r) {
    if (r.can2) return [0, 1, 2].includes(r.shiftMeet) ? 'Feierabend bei „' + stations[r.shiftMeet] + '“' : 'Feierabend!'
    return jobs.map((key, i) => (r[key] === true ? '✓ ' : '○ ') + stations[i]).join(' · ') +
      (shiftCount(r) === 2 ? ' · Jetzt zusammen bei einem Licht E drücken.' : '')
  }
  function shiftPrompt(a, q) {
    const r = a.record
    if (r.can2) return 'Wechselschicht geschafft!'
    if (shiftCount(r) === 2) {
      const partner = a.activeTed ? a.martin : a.ted
      return !partner || atStation(partner, q)
        ? 'E · Gemeinsam Feierabend bei „' + q.label + '“'
        : 'E · ' + (partner.cat ? 'Ted' : 'Martin') + ' zu „' + q.label + '“ rufen'
    }
    if (q.n === 2 || lightOn(a, q.n))
      return shiftCount(r) ? 'Noch offen · ' + (r.shiftTed === true ? stations[1] : stations[0]) :
        'Ted zum Scanner, Martin zum Hebel · Reihenfolge frei'
    if (!a.ted || a.p.cat !== (q.n === 0))
      return (q.n === 0 ? 'Ted solo · T' : 'Martin solo · ' + (a.ted ? 'T' : 'zweimal T')) + ' zum Wechseln'
    return q.n === 0 ? 'E · Teds Pfote scannen' : 'E · Walze mit dem Hebel sichern'
  }
  function factoryLight(a, n) {
    const r = a.record, q = a.map.spots.find((s) => s.type === 'switch' && s.n === n)
    if (!q || !atStation(a.p, q)) return a.hint('Stell dich direkt ans Licht.')
    if (shiftCount(r) < 2) {
      if (n === 2 || lightOn(a, n) || !a.ted || a.p.cat !== (n === 0))
        return a.hint(shiftPrompt(a, q))
      r[jobs[n]] = true
      a.switches = shiftCount(r)
      a.event('save')
      a.sound('light')
      a.hint(a.switches === 2 ? 'Schicht fertig! Trefft euch bei einem der drei Lichter und drückt E.' :
        (n === 0 ? 'Pfote erkannt! Jetzt ist Martin am Hebel dran.' : 'Walze gesichert! Ted fehlt noch am Scanner.'))
      return
    }
    const partner = a.activeTed ? a.martin : a.ted
    if (partner && !atStation(partner, q)) {
      a.follow = true
      return a.hint((partner.cat ? 'Ted' : 'Martin') + ' kommt. Drückt zusammen am Licht nochmals E.')
    }
    // Require both at the chosen station. A remote call alone earns nothing.
    if (a.ted) a.act('join')
    r.shiftMeet = n
    a.switches = 3
    a.award('can', 2)
  }
  function switchLight(a, n) {
    if (a.record.can2) return
    if (a.id === 7) return factoryLight(a, n)
    a.switches = n === a.switches ? n + 1 : n === 0 ? 1 : 0
    a.sound('light')
    a.hint(a.switches ? 'Lichter · ' + a.switches + ' / 3' : 'Reihenfolge 1 → 2 → 3')
    if (a.switches === 3) a.award('can', 2)
  }
  journeys.forEach((j, id) => {
    if (!j) return
    j.form = forms[id]
    j.lights = lights[id]
    j.to = (id % 8) + 1
    j.reward = id % 2 ? 'heart' : 'pack'
    j.need = MT.skills[j.gate][3]
  })
  function extendMap(m) {
    const id = m.world.id,
      j = journeys[id],
      east = m.stops[4]
    const spot = (pos, type, label, n = 0) => {
      const q = { ...point(...pos), type, label, n }
      m.spots.push(q)
      return q
    }
    const pad = (x, z, y, w, d, kind) => {
      const q = { ...point(x, z, y), w, d, kind }
      m.pads.push(q)
      return q
    }
    if (id !== 4) spot(j.door, 'inside', j.building).room = 'house'
    if (id === 2) {
      m.spots.find((q) => q.type === 'inside').room = 'reef'
      pad(east.x, east.z, 3, 2.4, 2.4, 'climb')
    }
    m.seal = spot([east.x, east.z, id === 2 ? 3 : 0], 'seal', j.cave)
    m.job = point(...j.start)
    m.targets = []
    switch (id) {
      case 1:
        spot(j.start, 'tractor', 'Hühnerexpress fahren')
        spot([-34, -18], 'mill', 'Mühlenaufwind zum Gipfel')
        m.targets = [
          [18, 22],
          [26, 13],
          [12, 8],
        ].map(([x, z]) => ({ ...point(x, z), ox: x, oz: z }))
        for (const q of m.pads.filter((q) => q.kind === 'hay').slice(1, 3))
          q.motion = { x: q.x, range: 0.75 }
        break
      case 2:
        spot(j.start, 'cannon', 'Zur Muschelinsel')
        m.islet = pad(17, 18, 0.48, 5, 4, 'island')
        m.targets = [m.islet]
        break
      case 3:
        spot(j.start, 'race', 'Gletscherblitz starten')
        m.ramp = { ...point(19, 13), d: 10, w: 4, h: 5 }
        pad(19, 6, 5, 4, 4, 'ice')
        m.targets = [point(4, 28), point(19, 20), point(19, 6, 5), point(27, -2)]
        break
      case 4:
        m.block = block(...j.start)
        break
      case 5:
        pad(-21, 25, 0.6, 4, 4, 'spring')
        m.targets = [point(-21, 21, 4), point(-21, 15, 3.5), point(-21, 9, 3)]
        break
      case 6:
        m.targets = [-6, 0, 6].map((x) => point(x, 22))
        break
      case 7:
        for (const q of m.spots) if (q.type === 'switch') q.label = stations[q.n]
        m.targets = [-14, -8, -2].map((x, i) => spot([x, 16, 0.32], 'valve', 'Ventil ' + (i + 1), i))
        break
      case 8:
        m.targets = [2, 4, 6].map((i) => m.pads.filter((q) => q.kind === 'moon')[i])
        break
    }
    for (const [n, q] of m.stops.entries()) {
      if (n !== 2 && n !== 3) continue
      spot([q.x + 4, q.z + 6], 'flag', 'Rastplatz ' + q.name, n)
    }
  }
  function block(x, z) {
    return { ...point(x, z), from: z, to: z - 8, w: 2.5, d: 2.5 }
  }
  function push(a, p, dt, u, oz) {
    const q = a.map.block
    p.push = false
    if (!q || p.y > 2 || Math.abs(p.x - q.x) > 1.52 || Math.abs(p.z - q.z) > 1.63) return
    const side = oz >= q.z ? 1 : -1
    if (u.use && p.ground && !a.ted && u.z * side < 0 && q.z > q.to) {
      q.z = clamp(q.z + u.z * dt * 3.8, q.to, q.from)
      p.push = true
      if (!a.pushed) {
        a.use(13)
        a.pushed = true
      }
      if (q.z === q.to) {
        if (a.map.room) {
          a.lever = true
          a.sound('light')
          a.hint('Lift aktiv! Spring auf die grüne Platte.')
        } else a.award('can', 10)
      }
    }
    p.z = q.z + side * 1.63
  }
  function interactRoute(a, q) {
    const { id, map: m, record: r, p } = a,
      j = journeys[id]
    if (r.can10 && (q.type === 'race' || q.type === 'valve')) return a.hint(j.job + ' ist geschafft.')
    switch (q.type) {
      case 'flag':
        a.save.checkpoint = { id, n: q.n }
        a.hp = a.maxHp
        a.event('save')
        a.sound('light')
        a.hint('Rastplatz gesichert · Burger aufgefüllt')
        break
      case 'seal':
        if (!r.secret1) return a.hint('Mit R im Osten schnuppern.')
        if (!r.seal) return a.hint(sealHint(a))
        if (a.ted) return a.hint('Mit G vereinen und eintreten.')
        a.enter(id, 'vault')
        break
      case 'tractor':
        if (a.ted) return a.hint('Erst mit G vereinen.')
        a.driving = true
        a.hint('Auf die Hühner zufahren · E steigt aus')
        a.sound('roll')
        break
      case 'mill':
        if (!r.can10) return a.hint('Erst die drei Hühner mit dem Traktor heimbringen.')
        if (a.ted) return a.hint('Erst mit G vereinen.')
        a.flight = { from: point(p.x, p.z, p.y), to: m.pads[5], height: 7, t: 0 }
        a.sound('skill9')
        break
      case 'cannon':
        if (a.ted) return a.hint('Erst mit G vereinen.')
        a.flight = { from: point(p.x, p.z, p.y), to: m.islet, height: 14, t: 0 }
        a.sound('boom')
        break
      case 'race':
        a.route = 0
        a.timer = 18
        a.sound('light')
        break
      case 'valve':
        if (!p.cat) return a.hint('Nur Teds Pfote passt ins Ventil. T zum Wechseln.')
        if (q.n === 0) {
          a.timer = 9
          a.route = 0
        }
        if (a.timer && q.n === a.route) advance(a, 3)
        else a.hint('Links beim ersten Ventil anfangen.')
        break
      case 'guest':
        a.award('portrait', 2)
        a.award('can', 12)
        const foundHeart = a.award(j.reward, 0) && j.reward === 'heart'
        a.say(
          [j.guest, j.greeting],
          ['Ted', 'Das kommt in meinen Rucksack. Martin, halt dich gerade!'],
          [j.guest, j.prize + ' für euch. Der Tunnel führt nach ' + worlds[j.to].entry + '.'],
          ...(foundHeart ? [['Ted', a.heartHint()]] : []),
        )
        break
      case 'shortcut':
        if (!r.can12) return a.hint('Frag zuerst ' + j.guest + '.')
        if (!a.enter(j.to)) a.hint(worlds[j.to].cost + ' Dosen für ' + worlds[j.to].entry)
        break
      default:
        return false
    }
    return true
  }
  function sealHint(a) {
    const j = journeys[a.id]
    return a.has(j.gate) ? j.seal : MT.skills[j.gate][0] + ' fehlt · Besuche ' + worlds[j.need].entry
  }
  function unlock(a) {
    if (a.record.seal || !a.record.secret1) return
    a.record.seal = true
    a.event('save')
    a.sound('secret')
    a.hint(a.ted ? 'Tunnel offen! G zum Vereinen.' : 'Tunnel offen! E zum Eintreten.')
  }
  function advance(a, n) {
    a.sound('light')
    if (++a.route >= n) {
      a.timer = 0
      a.award('can', 10)
    } else a.hint(journeys[a.id].job + ' · ' + a.route + ' / ' + n)
  }
  function fieldTick(a, dt) {
    const { p, map: m, id, record: r } = a,
      q = m.seal
    if (D(p, q) < 3.1 && r.secret1 && !r.seal) {
      if (!a.sealTip) {
        a.hint(sealHint(a))
        a.sealTip = true
      }
      if (
        [false, p.boost, p.climb && p.y >= 2.94, p.glide, p.hidden, p.cat, p.cat, false, p.landedStamp][id]
      )
        unlock(a)
    } else a.sealTip = false
    if (id === 4 && p.landedStamp) {
      const lamp = m.spots.find((q) => q.type === 'switch' && D(p, q) < 1.7)
      if (lamp) switchLight(a, lamp.n)
    }
    if (r.can10) return
    if (a.timer > 0 && (a.timer = Math.max(0, a.timer - dt)) === 0) {
      a.route = 0
      a.hint('Zeit vorbei. Am Start noch einmal versuchen!')
    }
    const target = m.targets[a.route]
    if (id === 1) {
      for (const [i, h] of m.targets.entries()) {
        h.x = h.ox + Math.sin(a.clock * 1.4 + i) * 1.75
        h.z = h.oz + Math.cos(a.clock + i) * 1.3
        if (!h.done && a.driving && D(p, h) < 2.1) {
          h.done = true
          advance(a, 3)
        }
      }
    }
    if (id === 2 && D(p, m.islet) < 3 && a.radar) {
      if (r.portrait1 && a.tide < 0.4) a.award('can', 10)
      else if (!a.tideTip) {
        a.tideTip = true
        a.hint(r.portrait1 ? 'Bei Ebbe erneut schnuppern!' : 'Piet hat die Schatzkarte.')
      }
    } else a.tideTip = false
    if (!target) return
    if (id === 3 && a.timer && D(p, target) < 2.25 && Math.abs(p.y - target.y) < 2.4) advance(a, 4)
    if (id === 5 && p.glide && D(p, target) < 2 && Math.abs(p.y - target.y) < 2.2) advance(a, 3)
    if (id === 8 && D(p, target) < 1.85 && Math.abs(p.y - target.y) < 1.5) advance(a, 3)
  }
  function projectile(a, dt) {
    const { map: m } = a
    a.cooldown = Math.max(0, a.cooldown - dt)
    const f = a.flying
    if (!f) return
    f.x += dt * f.vx
    f.z += dt * f.vz
    f.life -= dt
    if (
      f.life <= 0 ||
      m.walls.some((q) => inside(f, q) && f.y < q.y) ||
      m.obstacles.some((q) => D(q, f) < q.radius && f.y < 2.7)
    ) {
      a.flying = null
      return
    }
    const hit = (q) => D(f, q) < 1.18 && Math.abs(q.y + 1.1 - f.y) < 1.7
    if (a.id === 8 && m.seal && !a.record.can2) {
      const lamp = m.spots.find((q) => q.type === 'switch' && hit(q))
      if (lamp) {
        switchLight(a, lamp.n)
        a.flying = null
        return
      }
    }
    if (a.id === 7 && m.seal && hit(m.seal)) {
      unlock(a)
      a.flying = null
      return
    }
    if (m.sights || (a.id === 6 && m.seal && a.radar)) {
      const q = (m.sights || m.targets).find((q) => !q.done && hit(q))
      if (q) {
        q.done = true
        a.flying = null
        if (m.sights) {
          a.rings++
          a.sound('light')
          a.hint(a.rings + ' / 3 Bullaugen')
        } else if (!a.record.can10) advance(a, 3)
        return
      }
    }
    const foe = m.foes.find((q) => !q.stun && hit(q))
    if (foe) {
      foe.stun = 12
      a.flying = null
      a.sound('hit')
    }
  }
  Object.assign(MT, {
    journeys,
    lightOn,
    shiftCount,
    shiftNote,
    shiftPrompt,
    switchLight,
    extendMap,
    block,
    push,
    interactRoute,
    sealHint,
    fieldTick,
    projectile,
  })
})()
