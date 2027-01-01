import { dist, clamp } from './auftraege.js'
import { forward } from './fahrzeuge-raum.js'
import { fuhrpark } from './fahrzeuge-modelle.js'
import { figure } from './adlerauge-perron.js'

export const ziel = (q, name) => ({ x: q.x, y: q.y, z: q.z, name })
export const richtung = (a, b) => Math.atan2(b.x - a.x, a.z - b.z)
export const grad = (x) => clamp(x, 0, 1)

// Ein Kapitel speichert nur Entscheidungen und den letzten sicheren Abschnitt.
// Darsteller, Geschosse und Modelle entstehen beim Wiederaufnehmen neu.
export function kapitel(ctx, job, script) {
  const { infantry: army, vehicles: cars, player: p } = ctx
  const tag = 'morgenrot/' + job.kind
  let aktiv = false,
    zeit = 0
  const helfer = {
    ctx,
    job,
    p,
    army,
    cars,
    tag,
    get stufe() {
      return job.checkpoint || 0
    },
    get zeit() {
      return zeit
    },
    bei(q, d = 3) {
      return (
        ctx.phase === 'foot' &&
        !ctx.arsenal.remote &&
        !ctx.haken.fahrt &&
        !ctx.lift &&
        dist(p, q) <= d &&
        Math.abs(p.y - q.y) < 2
      )
    },
    versetzen(q, blick) {
      if (cars.current) cars.leave()
      ctx.phase = 'foot'
      ctx.clearGround(q)
      ctx.foot.reset()
      ctx.shieldUntil = ctx.time + 5
      if (blick) {
        p.yaw = richtung(p, blick)
        p.pitch = Math.atan2(blick.y - p.y - 0.7, dist(p, blick))
      }
    },
    zeitSetzen(stunde, wetter) {
      const { stunde: h, modus, wetter: w } = ctx.clock
      job.uhr ??= { stunde: h, modus, wetter: w }
      ctx.uhr.stellen('lauf', stunde, wetter, true)
      ctx.clock = ctx.uhr.tick()
    },
    weiter(n, meldung) {
      zeit = 0
      job.checkpoint = n
      if (meldung) ctx.toast(meldung)
      ctx.dirty()
      ctx.save(true)
    },
    verloren(text) {
      if (aktiv) ctx.die(job.title + ' · ' + text)
    },
    fertig(text, saved = 0, paper) {
      if (aktiv) ctx.missions.finishStory({ summary: text, saved, paper })
    },
    wache(q, kind = 'soldat') {
      return army.storySpawn(q, kind, tag)
    },
    feind(q, kind, rope = false) {
      const v = cars.storyAttack(q, kind, tag, { rope })
      if (v) v.spotted = ctx.time + 5
      return v
    },
    feinde() {
      return [...army.storyAlive(tag), ...cars.storyAlive(tag).filter((v) => v.hostile)]
    },
    platz(q, fernVon) {
      return cars.space.landing(q, fuhrpark.UH60, false, (x, z) => fernVon && dist({ x, z }, fernVon) < 27)
    },
  }
  const szene = script(helfer)
  function stop(reason) {
    if (!aktiv) return
    aktiv = false
    szene.stop?.(reason)
    if (cars.current?.story === tag) {
      const q = ziel(cars.current, 'Ausstieg')
      cars.leave()
      if (ctx.phase === 'fall') helfer.versetzen(q)
    }
    cars.storyClear(tag)
    army.storyClear(tag)
    if (job.uhr) {
      const { modus, stunde, wetter } = job.uhr
      ctx.uhr.stellen(modus, stunde, wetter, true)
      ctx.clock = ctx.uhr.tick()
    }
    if (ctx.phase === 'foot') ctx.foot.reset()
  }
  return {
    ...szene,
    start(retry) {
      aktiv = true
      zeit = 0
      return szene.start(retry)
    },
    stop,
    update(dt) {
      if (!aktiv || ctx.phase === 'dead') return
      zeit += dt
      szene.update(dt)
    },
    use() {
      if (!aktiv || !szene.prompt?.()) return false
      szene.use()
      return true
    },
    status: () => job.title + ' · ' + szene.status(),
    progress: () => grad(szene.progress()),
  }
}

// Der Sitz gehört zum Hubschrauber. Bis die Person die offene Tür erreicht,
// bleibt sie am Boden, danach folgt sie auch beim Abheben dem Kabinenboden.
export function rettung(ctx, anzahl, beruf = 'Techniker') {
  const pool = (ctx.rettungFiguren ??= [])
  const versatz = beruf === 'Pilot' ? 4 : beruf === 'Informant' ? 6 : 0
  const leute = Array.from({ length: anzahl }, (_, i) => {
    const rig = (pool[versatz + i] ??= figure(ctx.model.kit, i, beruf))
    ctx.scene.add(rig.node)
    rig.node.visible = false
    rig.node.scale.setScalar(0.92)
    return { rig, i, platz: null }
  })
  ctx.model.kit.finish()
  function stellen(i, q, yaw = 0, gang = 0, sitz = 0) {
    const l = leute[i]
    l.platz = { x: q.x, y: q.y, z: q.z }
    l.rig.node.visible = true
    l.rig.pose(q.x, q.y, q.z, yaw, gang, sitz)
  }
  let anBord = 0
  function einsteigen(v, dt) {
    const c = fuhrpark[v.kind]
    anBord = 0
    for (const l of leute) {
      const { i, platz: a } = l
      const seite = i % 2 ? 1 : -1
      const sitz = forward(v, v.yaw, c.seats[Math.floor(i / 2)], seite * c.seatX)
      sitz.y = v.y + c.seatY
      if (l.innen) {
        stellen(i, sitz, -v.yaw + (seite * Math.PI) / 2, 0, 1)
        anBord++
        continue
      }
      v.openFor = 1.1
      if (v.door < 0.72) continue
      const ziel = l.tuer ? sitz : forward(v, v.yaw, c.exit, seite * (c.width * 0.5 + 0.56))
      ziel.y ??= ctx.height(ziel.x, ziel.z)
      const d = Math.hypot(dist(a, ziel), ziel.y - a.y)
      const t = Math.min(1, (dt * (l.tuer ? 1.65 : 3.4)) / Math.max(d, 0.001))
      const q = { x: a.x + (ziel.x - a.x) * t, z: a.z + (ziel.z - a.z) * t, y: a.y + (ziel.y - a.y) * t }
      if (!l.tuer) q.y = ctx.height(q.x, q.z)
      stellen(i, q, -richtung(a, ziel), Math.sin(ctx.time * 12 + i), l.tuer ? 0.4 : 0)
      if (t === 1) {
        if (l.tuer) l.innen = true
        else l.tuer = true
      }
    }
    return anBord === anzahl
  }
  return {
    leute,
    stellen,
    einsteigen,
    get anBord() {
      return anBord
    },
    stop() {
      for (const l of leute) l.rig.node.removeFromParent()
    },
  }
}

// Sichere Standorte auf dem tatsächlichen Geschoss, auch zwischen Möbeln.
export function innenziel(raum, x, d, level = 0, name = raum.name) {
  const y = raum.Y + (level ? raum.stock[level - 1].y : 0)
  for (let k = 0; k < 210; k++) {
    const a = x + 0.14 * Math.sqrt(k) * Math.cos(k * 2.4),
      b = d + 0.14 * Math.sqrt(k) * Math.sin(k * 2.4)
    const h = raum.boden(a, b, y)
    if (h != null && Math.abs(h - y) < 0.06)
      return { ...raum.sicht(a, b, 0, 0, level), y: h, name, room: raum.key, level }
  }
}
export const augen = (q) => ({ x: q.x, y: q.y + 1.24, z: q.z })
