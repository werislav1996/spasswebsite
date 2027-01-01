// Spielregeln ohne DOM oder Renderer. Ein Stand gehört genau einer Huttwil-Welt.
export const saveKey = 'fehldruck.huttwil.morgenrot.v1'
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const byDistance = (point) => (a, b) => dist(point, a) - dist(point, b)
export const clamp = (v, l, h) => Math.min(h, Math.max(l, v))
export function readWorld() {
  try {
    const data = JSON.parse(localStorage.getItem(saveKey))
    if (data?.version === 1 && data.infantry && data.vehicles && data.arsenal && data.missions) return data
  } catch {}
  return {}
}
export function createMissions(ctx) {
  const army = ctx.infantry,
    posts = army.posts,
    old = ctx.saved.missions || {}
  const get = (id) => posts.find((p) => p.id === id)
  const bases = () => posts.filter((p) => p.captured)
  const base = () => {
    if (!['foot', 'vehicle'].includes(ctx.phase)) return
    const p = army.postAt()
    if (p?.captured) return p
  }
  const first = get('brocki') || posts[0]
  const records = old.records || {}
  const funk = ctx.funkverkehr?.(ctx, old.funk ?? {})
  const empfang = () =>
    !current && ['foot', 'vehicle'].includes(ctx.phase) && !ctx.lift && !ctx.haken?.fahrt
      ? funk?.angebot
      : null
  const isStory = (job) =>
    !!job &&
    (job.kind === 'konvoi' ||
      job.kind === 'adlerauge' ||
      !!ctx.chapters?.some((j) => j.kind === job.kind) ||
      !!(job.funk && funk))
  let story = null
  let current = old.current || null,
    completed = old.completed || 0
  let mark = old.mark || null,
    last = get(old.last)
  const entry = () => get(mark?.post) || first
  const objective = () =>
    story
      ? (story.objective() ?? get(current.origin))
      : current
        ? (get(current.target) ?? get(current.origin))
        : mark?.post
          ? get(mark.post)
          : mark?.welt
            ? ctx.welt?.ziel(mark.welt)
            : mark || (!bases().length ? first : null)
  function waypoint(point) {
    mark = point
      ? point.id && get(point.id)
        ? { post: point.id }
        : point.welt
          ? { welt: point.welt }
          : { x: point.x, z: point.z, name: point.name || 'Wegpunkt' }
      : null
    ctx.dirty()
  }
  // Pro Posten wechselt die Auswahl nach jeder Rückkehr. Ziele bleiben im Spielstand stabil.
  function choices() {
    const here = base()
    if (!here || current) return []
    const other = posts.filter((p) => p !== here).sort(byDistance(here))
    const free = other.filter((p) => !p.captured)
    const pick = (list, index) => list[index % Math.min(list.length, 6)]
    const jobs = []
    function add(kind, title, target, brief) {
      jobs.push({ kind, title, origin: here.id, target: target.id, brief, progress: 0 })
    }
    if (free.length)
      add(
        'capture',
        'Vorstoss',
        pick(free, completed),
        'Befreie Gebäude, Dach und Umfeld. Sichere den neuen Posten vor Ort.',
      )
    add(
      'scout',
      'Höhenblick',
      pick(other, completed + 1),
      'Mit der Gämse auf ein Dach im Zielgebiet. Beobachte dort fünf Sekunden lang die Umgebung.',
    )
    add(
      'return',
      'Kurier',
      pick(other, completed + 2),
      'Hole die Meldung zu Fuss am markierten Eingang ab und bring sie zurück zum Ausgangsposten.',
    )
    add(
      'drive',
      'Nachschub',
      pick(other, completed + 3),
      'Fahre als Fahrer mit einem Bodenfahrzeug zur Versorgungszone im Umkreis von 45 m.',
    )
    add(
      'defend',
      'Gegenangriff',
      here,
      'Wehre einen neuen Angriff aus der Luft und von der Strasse ab. Bleib vor Ort, bis alle Angreifer gefallen oder abgezogen sind.',
    )
    return jobs
  }
  function storyChoices() {
    const here = base()
    if (!here || current || !ctx.createStory) return []
    return [
      {
        kind: 'konvoi',
        title: 'Konvoi',
        origin: here.id,
        route: (records.konvoi?.completed || 0) % 2,
        people: 8,
        brief:
          'Der Fahrer übernimmt die Strecke. Halte vom Turm aus den Weg zum Bahnhof frei. Mit 1, 2 und 3 wechselst du zwischen MG, Granatwerfer und Minigun.',
      },
      {
        kind: 'adlerauge',
        title: 'Adlerauge',
        origin: here.id,
        people: records.konvoi?.saved || 8,
        brief:
          'Sichere vom Soldatendenkmal aus die Evakuierung am Bahnhof. Empfohlen sind Intervention oder Gotthard mit Zielfernrohr im Arsenal. Schütze die Menschen bis zur Abfahrt und begleite den Zug mit dem Zielfernrohr.',
      },
      ...(ctx.chapters || []).map(({ kind, title, brief, people, label }) => ({
        kind,
        title,
        brief,
        people,
        label,
        origin: here.id,
        route: records[kind]?.completed || 0,
      })),
    ]
  }
  function restartStory(retry = true) {
    if (story || !isStory(current)) return
    if (!current.funk || retry) {
      if (ctx.phase === 'support') ctx.flight.end()
      if (ctx.vehicles.current) ctx.vehicles.leave()
      ctx.lift = null
      ctx.haken.reset()
      ctx.phase = 'foot'
    }
    story = ctx.createStory(ctx, current)
    if (story.start(retry) === false) {
      cancel()
      ctx.toast('Kein freier Platz für diesen Einsatz · Versuche es später erneut')
      return false
    }
    ctx.dirty()
  }
  function stopStory(reason) {
    if (!story) return
    if (ctx.phase === 'support') ctx.flight.end()
    const previous = story
    story = null
    previous.stop(reason)
  }
  function finishStory(result = {}) {
    if (!story) return
    const { kind, people, title } = current
    const saved = clamp(Math.round(result.saved ?? people), 0, people)
    const old = records[kind]
    records[kind] = {
      completed: (old?.completed || 0) + 1,
      saved,
      people,
      best: Math.max(saved, old?.best || 0),
      ...(result.summary ? { summary: result.summary } : {}),
      ...(result.paper ? { paper: result.paper } : {}),
    }
    stopStory('success')
    current = null
    completed++
    ctx.dirty()
    ctx.save(true)
    ctx.ui.storyReport(title, records[kind], kind)
  }
  function start(kind) {
    const job =
      empfang()?.kind === kind ? empfang() : [...storyChoices(), ...choices()].find((j) => j.kind === kind)
    if (!job) return false
    if (kind === 'defend' && !ctx.vehicles.reinforce(get(job.target), true)) {
      ctx.toast('Gebiet noch umkämpft oder kein freier Anflug')
      return false
    }
    if (isStory(job) && ctx.arsenal?.remote) {
      ctx.toast('Zuerst mit F zum Soldaten zurückkehren')
      return false
    }
    mark = null
    current = job
    ctx.welt?.pause()
    if (isStory(job)) {
      if (restartStory(false) === false) return false
      if (job.funk) funk.weiter()
      ctx.save(true)
    }
    ctx.dirty()
    return true
  }
  function cancel() {
    stopStory('cancel')
    current = null
    ctx.dirty()
    ctx.save?.(true)
  }
  function complete() {
    const title = current.title
    current = null
    completed++
    ctx.dirty()
    ctx.toast(title + ' abgeschlossen · Neue Aufträge an jedem eigenen Posten')
  }
  function capture(post) {
    const etappe = ctx.welt?.erobert(post)
    last = post
    if (mark?.post === post.id) mark = null
    if (current?.kind === 'capture' && current.target === post.id) complete()
    ctx.dirty()
    if (story) ctx.toast(post.name + ' gesichert')
    else ctx.ui.captured(post, bases().length === 1, etappe)
  }
  function update(dt) {
    const p = ctx.player,
      here = base()
    if (here) last = here
    if (story) return story.update(dt)
    if (!current && funk && !funk.angebot && ['foot', 'vehicle'].includes(ctx.phase))
      funk.update(dt, bases(), posts)
    if (!current || isStory(current) || !['foot', 'vehicle'].includes(ctx.phase)) return
    const d = dist(p, get(current.target))
    switch (current.kind) {
      case 'defend':
        if (here?.id === current.target && army.remaining(here) === 0) complete()
        break
      case 'scout':
        current.progress =
          ctx.phase === 'foot' && d < 85 && p.dachY !== undefined && !ctx.haken.fahrt
            ? current.progress + dt
            : 0
        if (current.progress >= 5) complete()
        break
      case 'return':
        if (ctx.phase !== 'foot' || d > 9) break
        if (current.returning) {
          complete()
          break
        }
        current.returning = true
        current.target = current.origin
        ctx.toast('Meldung gesichert · Zurück zum Ausgangsposten')
        ctx.dirty()
        break
      case 'drive':
        if (ctx.vehicles.current?.role === 'Fahrer' && d < 45) complete()
        break
    }
  }
  function title() {
    if (story) return story.title()
    if (!bases().length) return '01  /  Einen Aussenposten einnehmen'
    if (!current) return 'Freies Spiel'
    if (current.kind === 'defend') return 'Gegenangriff · Bereich verteidigen'
    if (current.kind === 'return')
      return current.returning ? 'Meldung zurückbringen' : 'Meldung zu Fuss abholen'
    if (current.kind === 'scout') return 'Dach beobachten · ' + Math.floor(current.progress) + ' / 5 s'
    return current.kind === 'drive' ? 'Nachschub · Als Fahrer anliefern' : 'Vorstoss · Posten übernehmen'
  }
  return {
    get,
    bases,
    base,
    entry,
    objective,
    waypoint,
    choices,
    storyChoices,
    empfang,
    ablehnen() {
      if (empfang()) funk.weiter()
    },
    restartStory,
    stopStory,
    finishStory,
    records,
    get story() {
      return story
    },
    get hasStory() {
      return isStory(current)
    },
    start,
    cancel,
    capture,
    verlust(post) {
      if (last === post) last = bases()[0]
      if (funk?.angebot?.origin === post.id) funk.weiter()
    },
    update,
    title,
    get current() {
      return current
    },
    get completed() {
      return completed
    },
    spawn: () => (last?.captured ? last : bases()[0]),
    save: () => ({
      current,
      records,
      completed,
      mark,
      last: last?.id,
      ...(funk ? { funk: funk.save() } : {}),
    }),
  }
}
