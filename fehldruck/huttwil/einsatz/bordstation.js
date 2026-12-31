// Der Kreisflug und die Bordwaffen sind die des Werkhofs. Eine neue
// Kartenwahl versetzt das Zentrum des Orbits, nicht den Abzug oder Verschluss.
import { anlegen, bordDaten, kaliber, wechsel } from '../../swiss-bord.js'
import { bordTakt } from '../../werkhof-bord.js'
import { hofLadung } from '../../werkhof-flotte87.js'
import { orbit, flugkurs88 } from '../../werkhof-luftbahn.js'
import { schutzStart, schutzSchritt } from '../../werkhof-abwehr.js'
import { bordInfo, bordRadius, bordRahmen, bordVisier } from '../../swiss-fernstand.js'
import { clamp, dist } from './auftraege.js'
import { createRemoteModel } from './fernflug-bild.js'
const T = globalThis.THREE

export function createGunship(ctx, center) {
  const { camera } = ctx,
    model = createRemoteModel(ctx, 'ac')
  const a = {
    kind: 'ac',
    art: 'ac',
    state: 'fahrt',
    pull: 0,
    optik: new T.Vector3(),
    flugschutz: schutzStart(),
    zelle88: 100,
  }
  anlegen(a)
  const anchor = new T.Vector3(),
    mark = new T.Vector3(),
    ray = new T.Vector3()
  const emit = (e) => ctx.airSound?.cue(e.name)
  let external = false,
    auto = false,
    target,
    yaw = 0.82,
    pitch = 0.43,
    stepZoom = 0,
    cycle = false,
    flare = false
  let readyAt = 0,
    nextCheck = 0,
    warned = null
  function orbitPoint() {
    const b = orbit(ctx.time)
    a.optik.set(anchor.x + b.x, anchor.y + b.y, anchor.z + b.z)
    a.kurs = flugkurs88(a, ctx.time)
  }
  function pointAt(q) {
    center.x = clamp(q.x, -3194, 2794)
    center.z = clamp(q.z, -2394, 2794)
    mark.set(center.x, q.y ?? ctx.height(center.x, center.z), center.z)
    a.x = mark.x
    a.y = mark.y
    a.z = mark.z
  }
  function focus(q) {
    auto = false
    target = null
    pointAt(q)
    anchor.copy(mark)
    orbitPoint()
  }
  function leave() {
    external = auto = flare = cycle = false
    stepZoom = 0
    a.abzug = a.sperre = false
    a.stoss = 0
    target = warned = null
    model.hide()
  }
  function rotate(dx, dy) {
    if (!dx && !dy) return
    if (external) {
      yaw += dx * 0.004
      pitch = clamp(pitch + dy * 0.004, -0.33, 1.35)
      return
    }
    const b = a.optik
    const yaw0 = Math.atan2(mark.x - b.x, b.z - mark.z)
    const pitch0 = Math.atan2(mark.y - b.y, dist(mark, b))
    const k =
      (Math.tan((a.bildwinkel * Math.PI) / 360) / Math.tan((53 * Math.PI) / 360)) *
      (0.6 + 0.004 * a.zelle88) *
      0.00143
    const az = yaw0 + dx * k,
      el = clamp(pitch0 - dy * k, -1.54, -0.12)
    ray.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el))
    const d = ctx.trace(b, ray, 1250)
    mark.copy(b).addScaledVector(ray, d)
    if (d >= 1249.9) mark.y = ctx.height(mark.x, mark.z)
    pointAt(mark)
    auto = false
  }
  function track() {
    const list = [...(ctx.vehicles.list || []), ...(ctx.infantry.units || [])]
      .filter(
        (u) =>
          u.hp > 0 &&
          u.hostile !== false &&
          u.layer !== 'room' &&
          dist(u, center) < 240 &&
          ctx.visible(a.optik, { x: u.x, y: u.y + 1, z: u.z }),
      )
      .sort((x, y) => String(x.id).localeCompare(String(y.id)))
    if (!list.length) {
      target = null
      ctx.toast('Kein freier Sichtkontakt')
      return
    }
    if (!target) target = list.reduce((x, y) => (dist(x, center) < dist(y, center) ? x : y))
    else target = list[(list.indexOf(target) + 1) % list.length]
    auto = true
    ctx.airSound?.cue('hofPeiler88')
  }
  function warning(dt, active) {
    const defence = a.flugschutz,
      t = ctx.time
    // Nur aktive feindliche Funker in der laufenden Spielwelt können
    // eine Aufschaltung beginnen. Deckung oder Ausfall hebt sie auf.
    if (!active || warned?.hp <= 0) warned = null
    if (active && t >= nextCheck) {
      nextCheck = t + 0.28
      const ok = (u) =>
        u.kind === 'funker' &&
        u.hp > 0 &&
        u.layer === 'street' &&
        dist(u, center) < 135 &&
        u.stunnedUntil <= t &&
        ctx.visible(a.optik, { x: u.x, y: u.y + 1.35, z: u.z })
      if (warned && !ok(warned)) warned = null
      if (!warned && t >= readyAt) {
        warned = ctx.infantry.units?.find(ok)
        if (warned) {
          readyAt = t + 3.4
          ctx.airSound?.cue('scopeWarn')
        }
      }
    }
    if (warned && t >= readyAt) {
      defence.flug.push({ x: warned.x, y: warned.y + 1.35, z: warned.z, id: warned.id, rest: 3.1 })
      readyAt = t + 5.5
      warned = null
      ctx.airSound?.cue('raketenstart')
    }
    const state = { luft: active ? a : null, zeit: t }
    schutzSchritt(state, a, { flare }, dt, emit)
    flare = false
  }
  function shoot() {
    const [id, , speed] = bordDaten[a.waffe],
      load = hofLadung[a.waffe]
    camera.getWorldDirection(ray)
    ctx.launch(camera.position, ray, {
      speed,
      damage: load.kraft,
      radius: load.radius,
      range: 1430,
      caliber: a.waffe,
      art: 'ac',
      id,
      bord: true,
    })
    ctx.airSound?.shot('ac', { id, waffe: a.waffe })
  }
  function move(dt, active) {
    warning(dt, active)
    if (!active) return
    orbitPoint()
    if (ctx.move.x || ctx.move.y) rotate(ctx.move.x * dt * 290, -ctx.move.y * dt * 290)
    if (auto && !external) {
      if (!target || target.hp <= 0 || !ctx.visible(a.optik, { ...target, y: target.y + 1.1 })) {
        target = null
        auto = false
      } else pointAt({ x: target.x, z: target.z, y: target.y + 1.1 })
    }
    // Nach langen Schwenks zieht der Orbit weich nach. Die Marke selbst
    // bleibt am getroffenen Gelände und bewegt sich nicht mit dem Flugzeug.
    if (dist(mark, anchor) > 180) anchor.lerp(mark, Math.min(1, dt * 0.65))
    if (external) {
      const az = a.kurs + yaw
      camera.position
        .copy(a.optik)
        .addScaledVector(
          ray.set(-Math.sin(az) * Math.cos(pitch), Math.sin(pitch), Math.cos(az) * Math.cos(pitch)),
          49,
        )
      camera.lookAt(a.optik)
      model.draw(a, true)
      ctx.fov(52)
    } else {
      camera.position.copy(a.optik)
      camera.lookAt(mark)
      model.hide()
    }
  }
  function update(dt, active) {
    const i = active
      ? {
          fire: !external && ctx.fire,
          aim: ctx.aim,
          zoomCycle: cycle,
          zoomStep: stepZoom,
          inputLocked: external,
        }
      : {}
    bordTakt(a, dt, i, active, 1, emit, () => move(dt, active), shoot)
    if (active && !external) ctx.fov(a.bildwinkel)
    cycle = false
    stepZoom = 0
  }
  function next(i) {
    if (i !== undefined && !kaliber[i]) return
    const key = i === undefined ? wechsel(a) : kaliber[i]
    if (a.waffe === key) return
    a.waffe = key
    a.stoss = 0
    a.sperre = !!ctx.fire
    ctx.airSound?.cue('latch')
  }
  function outside() {
    external = !external
    a.sperre = !!ctx.fire
    a.stoss = 0
    ctx.airSound?.cue('camera')
  }
  function draw(g, w, h, thermal) {
    if (external) return
    const small = w < 820 || h < 520
    const base = clamp(h * 0.018, 11, 17),
      cx = w / 2,
      cy = h / 2
    g.save()
    bordRahmen(g, w, h)
    bordVisier(g, cx, cy, bordRadius(h, base, a.pull), a.bord[a.waffe])
    bordInfo(g, a, w, h, base, small, a.bildwinkel, ctx.inFlight?.('ac') ?? 0, thermal)
    const q = a.flugschutz
    g.textAlign = 'right'
    g.fillStyle = '#fff'
    const label = 'G  /  FLARES  ' + q.vorrat + (q.kuehlung ? '  ' + q.kuehlung.toFixed(1) + ' s' : '')
    g.strokeText(label, w * 0.768, h * 0.725)
    g.fillText(label, w * 0.768, h * 0.725)
    const message = q.flug.length
      ? 'WARNUNG   /   G · FLARES   ' + q.flug[0].rest.toFixed(1) + ' s'
      : warned
        ? 'AUFSCHALTUNG'
        : a.stoerung > ctx.time
          ? 'DATENLINK GESTÖRT'
          : ''
    if (message) {
      g.textAlign = 'center'
      g.fillStyle = '#ffcf73'
      g.strokeText(message, cx, h * 0.31)
      g.fillText(message, cx, h * 0.31)
    }
    if (q.taeuschung) {
      const u = ctx.time - q.taeuschung.t
      g.strokeStyle = '#ffd390'
      g.globalAlpha = 1 - u / 1.23
      g.lineWidth = 2
      for (const sign of [-1, 1])
        for (let k = 0; k < 6; k++) {
          const x = sign * w * (0.28 + 0.12 * u),
            y = h * (0.7 + u * (k * 0.042 - 0.18))
          g.beginPath()
          g.moveTo(cx + x, y)
          g.lineTo(cx + x * 0.94, y - 8)
          g.stroke()
        }
    }
    g.restore()
  }
  return {
    focus,
    leave,
    update,
    next,
    rotate,
    track,
    outside,
    draw,
    get index() {
      return kaliber.indexOf(a.waffe)
    },
    get camera() {
      return a.optik
    },
    get spin() {
      return a.bord.minigun.spin
    },
    get external() {
      return external
    },
    get contacts() {
      return auto && target ? [target] : []
    },
    get state() {
      return a
    },
    status: () =>
      external ? 'Aussenansicht · Feuer gesichert' : (auto ? 'AUTO · ' : '') + Math.round(a.zelle88) + ' %',
    auto() {
      if (auto) auto = false
      else track()
    },
    zoom(n = 0) {
      if (n) stepZoom = n
      else cycle = true
    },
    flare() {
      flare = true
    },
  }
}
