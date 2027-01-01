import { byDistance, dist } from './auftraege.js'
import { fuhrpark } from './fahrzeuge-modelle.js'
import { forward } from './fahrzeuge-raum.js'
import { augen, grad, ziel, rettung } from './kapitel.js'

// Das Tablet bietet nur einen Auftrag an. Erst bei Annahme entstehen Gegner,
// Kulissen und Missionsziele. Eine ignorierte Meldung kostet keine Gebiete.
export const aufrufe = [
  [
    'dachpaar',
    'Zwei Schatten',
    'Finde die beiden Scharfschützen auf den Dächern und schalte sie aus.',
    gefecht,
  ],
  ['durchbruch', 'Durchbruch', 'Stoppe einen fahrenden BTR und sein Begleitfahrzeug.', gefecht],
  [
    'rueckholung',
    'Falsches Kennzeichen',
    'Steige in den markierten Humvee und fahre ihn selbst zum eigenen Posten zurück.',
    rueckholung,
  ],
  [
    'abwurf',
    'Verlorene Fracht',
    'Ein Paket kommt am Fallschirm. Sichere es innerhalb von 90 Sekunden nach der Landung.',
    geraet,
  ],
  ['seil', 'Am Seil', 'Fange einen Mi-8 und seinen Landetrupp ab. Prüfe das Absetzgebiet.', gefecht],
  ['stoerer', 'Funkstille', 'Finde den Störsender bei der Patrouille und schalte ihn zu Fuss aus.', geraet],
  ['jaeger', 'Jagdflug', 'Zwei Kampfhelis nähern sich nacheinander. Wehre beide ab.', gefecht],
  [
    'nachtsignal',
    'Nachtkurier',
    'Finde bei Regen den Funkspruch des Kuriers. Erreiche danach den eigenen Posten.',
    geraet,
  ],
  [
    'sanitaet',
    'Erste Hilfe',
    'Halte dich zwölf Sekunden beim verletzten Techniker auf, während die Patrouille näher kommt.',
    sanitaet,
  ],
  [
    'kessel',
    'Panzersperre',
    'Zerstöre die Strassensperre aus Panzer und Infanterie. Halte den Bereich danach zehn Sekunden.',
    gefecht,
  ],
].map(([kind, title, brief, script]) => ({ kind, title, brief, script }))

export function funkverkehr(ctx, old) {
  let index = old.folge ?? 0,
    angebot = old.angebot ?? null,
    wartet = 55
  function weiter() {
    angebot = null
    index++
    wartet = 65 + ((index * 17) % 36)
    ctx.dirty()
  }
  function update(dt, bases, posts) {
    if (angebot || !bases.length) return
    wartet -= dt
    if (wartet > 0) return
    const { kind, title, brief } = aufrufe[index % aufrufe.length]
    const ursprung = bases.sort(byDistance(ctx.player))[0]
    const ziele = posts.filter((q) => q !== ursprung && dist(q, ctx.player) > 95).sort(byDistance(ctx.player))
    if (!ziele.length) return
    const ort = ziele[(index * 7 + Math.floor(index / aufrufe.length)) % Math.min(4, ziele.length)]
    angebot = {
      kind,
      title,
      brief,
      funk: true,
      origin: ursprung.id,
      target: ort.id,
      people: kind === 'sanitaet' ? 1 : 0,
      route: index,
    }
    ctx.dirty()
    ctx.toast('Funk · ' + title + ' bei ' + ort.name + ' · Tablet → Einsätze')
  }
  return {
    weiter,
    update,
    get angebot() {
      return angebot
    },
    save: () => ({ folge: index, angebot }),
  }
}

function gefecht(m) {
  const { ctx, job, p, cars, tag } = m
  const ort = ctx.missions.get(job.target),
    art = job.kind
  let ziele = [],
    halt = 0,
    zahl = 0
  function start() {
    const a = job.route * 2.4
    switch (art) {
      case 'dachpaar':
        for (const d of [-48, 48]) m.wache({ ...forward(ort, a, d), roof: true }, 'sniper')
        break
      case 'durchbruch':
        cars.storyColumn(ort, 'BTR80', tag)
        cars.storyColumn(forward(ort, a, 72), 'Humvee', tag)
        break
      case 'seil':
        if (!m.feind(ort, 'Mi8', true)) m.feind(ort, 'Mi8')
        m.wache(ort, 'funker')
        break
      case 'jaeger': {
        const v = m.feind(forward(p, a + (m.stufe ? Math.PI : 0), 112), 'Apache')
        v.home = ziel(p, 'Jagdflug')
        break
      }
      case 'kessel':
        m.feind(ort, 'Steinbock')
        for (const [i, k] of ['sturm', 'mg', 'soldat'].entries()) m.wache(forward(ort, a + 2 * i, 12), k)
        break
    }
    ziele = m.feinde()
    zahl = ziele.length
    return !!zahl
  }
  function update(dt) {
    ziele = m.feinde()
    zahl = Math.max(zahl, ziele.length)
    if (ziele.length) {
      if (art === 'jaeger') ziele[0].home = ziel(p, 'Jagdflug')
      return
    }
    if (art === 'jaeger' && !m.stufe) {
      m.weiter(1, 'Zweiter Apache im Anflug')
      start()
      return
    }
    if (art === 'seil' || art === 'kessel') {
      halt = dist(p, ort) < 42 && Math.abs(p.y - ort.y) < 6 ? halt + dt : 0
      if (halt < (art === 'seil' ? 3 : 10)) return
    }
    m.fertig('Einsatz bei ' + ort.name + ' abgeschlossen. Die Strecke ist wieder frei.')
  }
  return {
    start,
    update,
    objective: () => {
      const q = ziele.slice().sort(byDistance(p))[0]
      return q ? ziel(q, q.role || q.name) : ort
    },
    title: () => (ziele.length ? 'Angriff stoppen' : 'Bereich sichern'),
    status: () =>
      ziele.length
        ? ziele.length + ' Ziele'
        : 'Halten · ' + Math.ceil((art === 'seil' ? 3 : 10) - halt) + ' s',
    progress: () => (art === 'jaeger' ? m.stufe * 0.5 : 0.8 * (1 - ziele.length / Math.max(1, zahl))),
  }
}

function rueckholung(m) {
  const { ctx, job, cars, tag } = m
  const basis = ctx.missions.get(job.origin)
  let wagen,
    verfolgt = false
  function start() {
    const q = cars.space.park(ctx.missions.get(job.target), fuhrpark.Humvee)
    if (!q) return false
    wagen = cars.storyVehicle(q, 'Humvee', tag)
    wagen.boardable = true
    for (const d of [-9, 9]) m.wache(forward(q, q.yaw, d), 'soldat')
  }
  function update() {
    if (!wagen.hp) return m.verloren('Humvee zerstört')
    if (cars.current !== wagen) return
    if (!verfolgt) {
      verfolgt = true
      m.feind(forward(wagen, wagen.yaw, 58), 'Humvee')
    }
    if (dist(wagen, basis) < 45 && wagen.role === 'Fahrer')
      m.fertig('Humvee bei ' + basis.name + ' abgeliefert.')
  }
  return {
    start,
    update,
    objective: () => (cars.current === wagen ? basis : ziel(wagen, 'Humvee')),
    title: () => (cars.current === wagen ? 'Zum eigenen Posten' : 'Humvee zurückholen'),
    status: () => (cars.current === wagen ? 'Fahren · ' + basis.name : 'Humvee finden'),
    progress: () => (verfolgt ? 0.6 : 0.1),
  }
}

function standort(m) {
  const { ctx, cars, job } = m
  return cars.space.place(
    ctx.missions.get(job.target),
    (x, z) => ctx.floor.frei(x, z) && !ctx.netz.flaeche(x, z) && cars.space.clear(x, z),
    6,
    62,
  )
}
function sanitaet(m) {
  const { ctx, p } = m
  let trupp,
    ort,
    dauer = 0,
    alarm = false
  function start() {
    ort = standort(m)
    if (!ort) return false
    trupp = rettung(ctx, 1)
    trupp.stellen(0, ort, 0, 0, 0.94)
  }
  function update(dt) {
    if (!alarm && dist(p, ort) < 36) {
      alarm = true
      for (let i = 0; i < 3; i++) m.wache(forward(ort, ort.yaw + i * 0.25, 39), 'sturm')
    }
    if (m.bei(ort, 3) && ctx.visible(augen(p), augen(ort))) dauer += dt
    if (dauer >= 12) m.fertig('Der Techniker ist versorgt und in Sicherheit.', 1)
  }
  return {
    start,
    update,
    stop: () => trupp?.stop(),
    objective: () => ziel(ort, 'Techniker'),
    title: () => 'Erste Hilfe leisten',
    status: () => 'Beim Techniker · ' + Math.ceil(12 - dauer) + ' s',
    progress: () => dauer / 12,
  }
}

const geraete = new WeakMap()
function kiste(ctx, art) {
  let pool = geraete.get(ctx.model)
  if (!pool) geraete.set(ctx.model, (pool = {}))
  if (!pool[art]) {
    const { kit } = ctx.model,
      { box, cyl, ell, wire } = kit
    const g = kit.begin()
    g.name = art
    const funk = art === 'stoerer',
      farbe = funk ? 0x405f52 : 0xf49832
    box(0, 0.37, 0, 1.1, 0.74, 0.87, farbe, 6)
    box(0, 0.756, 0, 1.14, 0.055, 0.87, farbe)
    for (const s of [-1, 1]) {
      box(s * 0.36, 0.395, 0, 0.075, 0.79, 0.898, 0x222b32)
      box(0, 0.4, s * 0.441, 0.395, 0.239, 0.018, 0xfff6d6)
      for (const t of [-1, 1]) box(0, 0.41 + t * 0.05, s * 0.453, 0.298, 0.036, 0.009, 0x26353c)
      if (funk) {
        cyl(s * 0.35, 2, 0, 0.046, 2.5, 0.046, 0x293039)
        ell(s * 0.35, 3.27, 0, 0.103, 0.103, 0.103, 0xff4437, 8)
        box(0, 1.08, s * 0.144, 0.54, 0.52, 0.28, 0x314043)
        box(0, 1.07, s * 0.292, 0.42, 0.275, 0.026, 0x72d489, 8)
      }
    }
    kit.end()
    let schirm
    if (art === 'abwurf') {
      schirm = kit.begin()
      ell(0, 5.6, 0, 5.1, 1.88, 5.1, 0xe55524)
      for (let i = 0; i < 12; i++) {
        const x = Math.sin((i * Math.PI) / 6),
          z = Math.cos((i * Math.PI) / 6)
        ell(1.91 * x, 5.37, 1.91 * z, 1.46, 1.18, 1.46, i % 3 ? 0xe55524 : 0xffefc4)
        wire(0.46 * x, 0.78, 0.38 * z, x * 2.35, 5.19, z * 2.35, 0.024, 0xd1cbbc)
      }
      kit.end()
      g.add(schirm)
    }
    kit.finish()
    pool[art] = { g, schirm }
  }
  const modell = pool[art]
  ctx.scene.add(modell.g)
  return modell
}
function geraet(m) {
  const { job, ctx, p } = m
  const abwurf = job.kind === 'abwurf',
    nacht = job.kind === 'nachtsignal'
  const basis = ctx.missions.get(job.origin)
  let ort,
    modell,
    hoehe = abwurf ? 76 : 0
  function start() {
    if (nacht) m.zeitSetzen(23, 'regen')
    if (m.stufe) return
    ort = standort(m)
    if (!ort) return false
    modell = kiste(ctx, job.kind)
    if (modell.schirm) modell.schirm.visible = true
    for (const [i, art] of ['funker', 'mg', 'sturm'].entries())
      m.wache(forward(ort, ort.yaw + i * 1.6, 17 + i * 3), art)
    update()
  }
  function update() {
    if (m.stufe) {
      if (dist(p, basis) < 28 && Math.abs(p.y - basis.y) < 6)
        m.fertig('Die verschlüsselte Nachricht ist bei ' + basis.name + ' eingetroffen.')
      return
    }
    if (abwurf) {
      hoehe = Math.max(0, 76 - 4 * m.zeit)
      modell.schirm.visible = hoehe > 0
      if (m.zeit >= 109) return m.verloren('Das Paket wurde abgeholt')
    }
    modell.g.position.set(ort.x, ort.y + hoehe, ort.z)
  }
  function prompt() {
    if (!m.stufe && !hoehe && m.bei(ort, 2.5) && ctx.visible(augen(p), augen(ort)))
      return nacht ? 'Mitnehmen' : abwurf ? 'Sichern' : 'Abschalten'
  }
  function use() {
    if (nacht) {
      modell.g.removeFromParent()
      m.weiter(1, 'Nachricht gesichert · Zurück nach ' + basis.name)
    } else m.fertig(abwurf ? 'Das Paket ist in Sicherheit.' : 'Der Störsender ist abgeschaltet.')
  }
  return {
    start,
    update,
    use,
    prompt,
    stop: () => modell?.g.removeFromParent(),
    objective: () =>
      m.stufe
        ? basis
        : { ...ziel(ort, nacht ? 'Nachricht' : abwurf ? 'Fracht' : 'Störsender'), y: ort.y + hoehe },
    title: () => (m.stufe ? 'Zurück zum Posten' : 'Ziel erreichen'),
    status: () =>
      m.stufe
        ? basis.name
        : hoehe
          ? 'Landung in ' + Math.ceil(19 - m.zeit) + ' s'
          : abwurf
            ? Math.ceil(109 - m.zeit) + ' s'
            : 'Zu Fuss zum Ziel',
    progress: () => (m.stufe ? 0.72 : 0.45 * grad(1 - dist(p, ort) / 300)),
  }
}
