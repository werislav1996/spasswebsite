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
  let current = old.current || null,
    completed = old.completed || 0
  let mark = old.mark || null,
    last = get(old.last)
  const entry = () => get(mark?.post) || first
  const objective = () =>
    current ? get(current.target) : mark?.post ? get(mark.post) : mark || (!bases().length ? first : null)
  function waypoint(point) {
    mark = point
      ? point.id && get(point.id)
        ? { post: point.id }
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
  function start(kind) {
    const job = choices().find((j) => j.kind === kind)
    if (!job) return false
    if (kind === 'defend' && !ctx.vehicles.reinforce(get(job.target), true)) {
      ctx.toast('Gebiet noch umkämpft oder kein freier Anflug')
      return false
    }
    mark = null
    current = job
    ctx.dirty()
    return true
  }
  function cancel() {
    current = null
    ctx.dirty()
  }
  function complete() {
    const title = current.title
    current = null
    completed++
    ctx.dirty()
    ctx.toast(title + ' abgeschlossen · Neue Aufträge an jedem eigenen Posten')
  }
  function capture(post) {
    last = post
    if (mark?.post === post.id) mark = null
    if (current?.kind === 'capture' && current.target === post.id) complete()
    ctx.dirty()
    ctx.ui.captured(post, bases().length === 1)
  }
  function update(dt) {
    const p = ctx.player,
      here = base()
    if (here) last = here
    if (!current || !['foot', 'vehicle'].includes(ctx.phase)) return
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
    start,
    cancel,
    capture,
    update,
    title,
    get current() {
      return current
    },
    get completed() {
      return completed
    },
    spawn: () => (last?.captured ? last : bases()[0]),
    save: () => ({ current, completed, mark, last: last?.id }),
  }
}
