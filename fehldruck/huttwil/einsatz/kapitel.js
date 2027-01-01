import { warteplatz, folge, umweg, gehen, ausweichen } from './rettungswege.js'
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
      if (!fernVon) return cars.space.landing(q, fuhrpark.UH60)
      // Ein ausreichend grosser Landeplatz kann hinter einer Häuserzeile liegen.
      // Für den Rettungsflug eine zweite Fläche mit freiem Zugang wählen.
      const belegt = []
      for (let i = 0; i < 12; i++) {
        const b = cars.space.landing(
          q,
          fuhrpark.UH60,
          false,
          (x, z) => dist({ x, z }, fernVon) < 27 || belegt.some((a) => dist({ x, z }, a) < 8),
        )
        if (!b) break
        if (gehen(ctx, fernVon, b)) return b
        belegt.push(b)
      }
      return belegt.find((b) => umweg(ctx, fernVon, b))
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

// Das Personal nutzt die gleichen lokalen Türen und Sitzkoordinaten wie
// die Absetztrupps. Erst beim Einstieg geht die Figur in die Kabine über.
export function rettung(ctx, anzahl, beruf = 'Techniker') {
  const pool = (ctx.rettungFiguren ??= [])
  const versatz = beruf === 'Pilot' ? 4 : beruf === 'Informant' ? 6 : 0
  const kabine = new globalThis.THREE.Group()
  const leute = Array.from({ length: anzahl }, (_, i) => {
    const rig = (pool[versatz + i] ??= figure(ctx.model.kit, i, beruf))
    ctx.scene.add(rig.node)
    rig.node.visible = false
    rig.node.scale.setScalar(0.92)
    return { rig, i, platz: null, schritt: 0 }
  })
  ctx.model.kit.finish()
  function stellen(i, q, yaw = 0, gang = 0, sitz = 0) {
    const l = leute[i]
    l.platz = { x: q.x, y: q.y, z: q.z }
    l.rig.node.visible = true
    l.rig.pose(q.x, q.y, q.z, yaw, gang, sitz)
  }
  let anBord = 0
  function warten(i, ort, yaw, sitz) {
    const l = leute[i]
    const q = warteplatz(
      ctx,
      ort,
      leute.slice(0, i).map((f) => f.platz),
    )
    if (l.rig.node.parent !== ctx.scene) ctx.scene.add(l.rig.node)
    Object.assign(l, {
      innen: false,
      tuer: false,
      weg: null,
      seite: undefined,
      suche: 0,
      einstieg: 0,
      blockiert: 0,
    })
    anBord = 0
    stellen(i, q ?? ort, yaw, 0, sitz)
  }
  function anflug(v, dt = 0) {
    const c = fuhrpark[v.kind]
    if (!kabine.parent) ctx.scene.add(kabine)
    kabine.position.set(v.x, v.y, v.z)
    kabine.rotation.set(v.pitch ?? 0, -v.yaw, v.bank ?? 0, 'YXZ')
    anBord = 0
    for (const l of leute) {
      if (!l.innen && !l.tuer) {
        const q = ausweichen(ctx, l.platz, v, c, dt * 3.8)
        if (q) {
          l.schritt += dist(q, l.platz) * 3.9
          l.weg = null
          stellen(l.i, q, -richtung(l.platz, q), Math.sin(l.schritt))
        }
        continue
      }
      // Die erste Stufe bindet an den Heli. Bei zu frühem Abheben setzen
      // diese Personen den Einstieg fort, die übrigen warten am Boden.
      if (l.tuer && !l.innen) {
        v.openFor = 1.1
        l.einstieg = grad(l.einstieg + dt / 1.62)
        hinsetzen(l, c, l.einstieg)
        l.innen = l.einstieg === 1
      }
      if (l.innen) {
        if (l.rig.node.parent !== kabine) hinsetzen(l, c, 1)
        else l.rig.node.getWorldPosition(l.platz)
        anBord++
      }
    }
  }
  function hinsetzen(l, c, t) {
    if (l.rig.node.parent !== kabine) kabine.add(l.rig.node)
    const sitzseite = l.i % 2 ? 1 : -1
    const s = l.seite ?? sitzseite
    const reihe = c.seats[Math.floor(l.i / 2)]
    const seitlich = s * (c.width * 0.5 + 0.58)
    const phase = (start, dauer) => {
      const k = grad((t - start) / dauer)
      return k * k * (3 - 2 * k)
    }
    // Erst über die Schwelle, dann im Gang zur Sitzreihe drehen.
    const stufe = phase(0.01, 0.41),
      schritt = phase(0.05, 0.5),
      drehung = phase(0.49, 0.37),
      sitz = phase(0.74, 0.26)
    const lokalX = seitlich + (s * 0.4 - seitlich) * schritt + (sitzseite * c.seatX - s * 0.4) * sitz
    const lokalY = (l.boden ?? 0) * (1 - stufe) + c.seatY * stufe
    const lokalZ = c.exit + (reihe - c.exit) * drehung
    const kniebeuge = Math.sin(Math.PI * stufe)
    l.rig.pose(
      lokalX,
      lokalY,
      lokalZ,
      ((s + (sitzseite - s) * drehung) * Math.PI) / 2,
      Math.sin(t * 12) * (1 - sitz) * 0.54,
      sitz,
      kniebeuge,
    )
    l.platz = l.rig.node.getWorldPosition((l.welt ??= new globalThis.THREE.Vector3()))
  }
  function einsteigen(v, dt) {
    const c = fuhrpark[v.kind]
    anflug(v, dt)
    if (anBord === anzahl) return true
    const tuer = (seite) => {
      const q = forward(v, v.yaw, -c.exit, seite * (c.width * 0.5 + 0.58))
      return { ...q, y: ctx.height(q.x, q.z) }
    }
    const tueren = [tuer(-1), tuer(1)]
    // Eine aufwendige Wegsuche pro Bild genügt auch bei vier Personen.
    let gesucht = false
    for (const l of leute) {
      if (l.innen || l.tuer) continue
      v.openFor = 1.1
      if (v.door < 0.72 || ctx.vehicles.contains(l.platz.x, l.platz.z, 0.29)) continue
      const a = l.platz
      if (l.weg && dist(l.ziel, tueren[l.seite < 0 ? 0 : 1]) > 0.25) l.weg = null
      if (!l.weg) {
        if (gesucht || ctx.time < l.suche) continue
        gesucht = true
        const seite = l.i % 2 ? 1 : -1
        for (const s of [seite, -seite]) {
          const q = tueren[s < 0 ? 0 : 1]
          const weg = umweg(ctx, a, q)
          if (weg) {
            Object.assign(l, { weg, seite: s, ziel: q })
            break
          }
        }
        if (!l.weg) {
          l.suche = ctx.time + 0.7
          l.blockiert++
          continue
        }
      }
      const besetzt = leute.some(
        (k) => k !== l && !k.innen && k.seite === l.seite && (k.tuer || (k.weg && k.i < l.i)),
      )
      if (besetzt && dist(a, l.ziel) < 1.15) {
        stellen(l.i, a, -richtung(a, l.ziel))
        continue
      }
      const { q, meter, blockiert } = folge(ctx, a, l.weg, dt * 3.5)
      l.schritt += meter * 3.9
      if (meter > 0) stellen(l.i, q, -richtung(a, q), Math.sin(l.schritt))
      if (blockiert) {
        l.weg = null
        l.suche = ctx.time + 0.3
        l.blockiert++
      } else if (!l.weg.length) {
        l.tuer = true
        l.boden = q.y - v.y
        hinsetzen(l, c, 0)
      } else l.blockiert = 0
    }
    return false
  }
  return {
    leute,
    stellen,
    warten,
    anflug,
    einsteigen,
    get blockiert() {
      return leute.some((l) => l.blockiert >= 3 && !l.innen)
    },
    get anBord() {
      return anBord
    },
    stop() {
      kabine.removeFromParent()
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
