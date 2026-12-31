// FEHLDRUCK-Truppdienst für die offene Karte. Die Waffen, Staffelung,
// Bewegungseinbussen und der Reflex stammen aus der Kampagne. Sicht- und
// Bewegungstests bleiben auf den realen Ebenen der Huttwiler Spielwelt.
import { feldposten, emptyHanded } from '../../dienst.js'
import { verbinden, notruf52 } from '../../dienst-hilfe.js'
import { createSoldierHits, jobs } from './soldatentreffer.js'
import { observe, staffeln } from '../../dienst-trupp.js'
import { guarding } from '../../dienst-taktik.js'
import { beweglichkeit52 } from '../../dienst-wunden.js'
import { ausweichen53, vorbeiflug53 } from '../../dienst-reflex53.js'
import { haende, gehfaehig, angeschlagen } from '../../impact-pose.js'
import { dist, oben } from './soldatenwelt.js'

const profile = (u) =>
  u.impact?.pistol && !u.impact.own ? feldposten.watch : feldposten[jobs[u.kind] || 'riegel']
const { min, max, abs } = Math
const sameGroup = (a, b) => a !== b && b.hp > 0 && a.postId === b.postId && a.story === b.story
const nearby = (a, b) => sameGroup(a, b) && a.layer === b.layer && abs(a.y - b.y) < 1.25
const noop = () => {}

export function createSquad(ctx, units, roles, map, hits = createSoldierHits(ctx)) {
  const { state: s, emit } = hits
  const freeSlots = []
  let nextOrder = 0,
    nextBurst = 0
  function actor(u) {
    if (!hits.actor(u)) {
      u.order = freeSlots.pop() ?? s.enemies.length
      hits.restore(u)
    }
    return hits.actor(u)
  }
  for (const u of units) actor(u)
  function sync(u) {
    const e = actor(u)
    Object.assign(e, {
      x: u.x,
      y: u.y,
      z: u.z,
      yaw: -u.yaw,
      hp: u.hp,
      visible: u.see,
      impact: u.impact,
      state: u.alert > ctx.time ? 'combat' : 'patrol',
      hit: u.hurt,
      stun: u.stunnedUntil,
      shot: u.next,
    })
    return e
  }
  function save(u) {
    const e = actor(u),
      t = ctx.time
    if (e.ammo === profile(u).ammo && !e.radio && e.reload <= t && u.alert <= t && u.next <= t) return
    return {
      ammo: e.ammo,
      reload: max(0, e.reload - t),
      radio: e.radio,
      ready: max(0, u.next - t),
      alert: max(0, u.alert - t),
      stun: max(0, u.stunnedUntil - t),
    }
  }
  function restore(u, data) {
    if (!data) return
    const e = actor(u),
      job = profile(u),
      t = ctx.time
    const duration = (value, limit) => (Number.isFinite(value) ? min(limit, max(0, value)) : 0)
    e.ammo = Number.isInteger(data.ammo) ? min(job.ammo, max(0, data.ammo)) : job.ammo
    e.reload = t + (duration(data.reload, 5) || (!e.ammo ? job.reload : 0))
    e.radio = !!data.radio
    u.alert = t + duration(data.alert, 15)
    u.next = t + duration(data.ready, 8)
    u.stunnedUntil = t + duration(data.stun, 6)
  }
  const loading = (u) => max(0, actor(u).reload - ctx.time)
  const busy = (u) => {
    const e = actor(u)
    return !!(
      u.working ||
      e.assisting != null ||
      e.rescuedBy != null ||
      e.patient ||
      e.medic ||
      e.dodgeUntil > ctx.time ||
      e.reload > ctx.time
    )
  }
  function canShoot(u) {
    const e = actor(u)
    return (
      u.hp > 0 && u.stunnedUntil <= ctx.time && e.ammo > 0 && !busy(u) && !emptyHanded(e) && haende(u) > 0
    )
  }

  // Während einer Behandlung oder eines Magazinwechsels bleibt genau
  // eine freie Wache mit eigener Sichtlinie am bisherigen Standort.
  function guard(u, until) {
    const e = actor(u)
    e.withdrawUntil = until
    let other,
      best = Infinity
    for (const a of units) {
      if (!nearby(u, a) || !a.see || actor(a).support || !canShoot(a)) continue
      const d = dist(a, u),
        cost = d + (a.kind === 'mg' ? 0 : 5)
      if (d >= 14 || cost >= best || !ctx.visible(oben(a), oben(u))) continue
      other = a
      best = cost
    }
    if (!other) return
    const helper = actor(other)
    helper.support = { id: e.id, until }
    other.target = null
    other.next = min(other.next, ctx.time + 0.27)
  }
  function fired(u) {
    const e = actor(u)
    if (e.ammo <= 0) return
    if (--e.ammo === 0) {
      u.burst = 0
      const duration = profile(u).reload
      e.reload = ctx.time + duration
      u.next = max(u.next, e.reload)
      u.choose = 0
      guard(u, e.reload)
    }
    ctx.dirty()
  }
  function release(a) {
    const e = actor(a)
    if (e.patient) {
      const patient = actor(e.patient)
      patient.withdrawUntil = ctx.time
      delete patient.medic
    }
    if (e.medic) return release(e.medic)
    delete e.patient
    delete e.treating
    if (e.assisting == null) delete e.behandlung
    e.aidReady = ctx.time + 2
    a.target = null
    a.choose = 0
  }
  // Abgebrochene oder wiederholte Aufträge hinterlassen keine
  // Sanitäts- oder Deckungsaufträge auf der wiederverwendeten Nummer.
  function forget(u) {
    const e = hits.actor(u)
    if (!e) return
    if (e.patient || e.medic) release(u)
    for (const other of s.enemies) if (other?.support?.id === e.id) delete other.support
    freeSlots.push(e.id)
    hits.forget(u)
  }
  function onDamage(u) {
    const e = sync(u)
    delete e.vorbei53
    if (e.medic || e.patient) release(u)
    if (!u.hp) return
    if (e.beltBroken && !e.ammo && !e.reload) e.reload = ctx.time + profile(u).reload
    if (
      !e.impact?.last?.lader53 &&
      e.reload > ctx.time + 0.38 &&
      e.reload < ctx.time + profile(u).reload + 0.22
    ) {
      // Eine gestörte Handbewegung verlängert das Nachladen, sie darf
      // weder das Magazin auffüllen noch den Schützen vorzeitig freigeben.
      e.reload = min(ctx.time + 3.95, e.reload + 0.51)
      u.next = max(u.next, e.reload)
    }
    if (u.hp < 0.48 * u.maxHp && ctx.time >= e.withdrawUntil) guard(u, ctx.time + 2.4)
  }
  // Kein Wiederbeleben. Die medizinische Hilfe braucht Sichtkontakt,
  // einen freien Weg auf derselben Etage und einen ungestörten Verband.
  function treat(u, e) {
    const t = ctx.time
    if (!e.patient) {
      if (
        u.kind !== 'sani' ||
        u.heal >= 2 ||
        u.layer === 'roof' ||
        e.aidReady > t ||
        t - u.lastHeal < 9 ||
        u.stunnedUntil > t ||
        busy(u) ||
        haende(u) < 2 ||
        !gehfaehig(u)
      )
        return
      e.aidReady = t + 0.5
      const b = units.find(
        (q) =>
          nearby(u, q) &&
          q.hp < q.maxHp * 0.7 &&
          !busy(q) &&
          dist(q, u) < 6.5 &&
          t - q.hurt > 0.75 &&
          ctx.visible(oben(u), oben(q)),
      )
      if (!b) return
      actor(b).medic = u
      e.patient = b
      e.deadline = t + 5.8
      guard(b, e.deadline)
    }
    const b = e.patient
    if (
      !b.hp ||
      b.working ||
      t >= e.deadline ||
      u.stunnedUntil > t ||
      b.stunnedUntil > t ||
      !nearby(u, b) ||
      !ctx.visible(oben(u), oben(b)) ||
      dist(u, ctx.player) < 2.2
    )
      return release(u)
    if (dist(u, b) > 1.16) {
      delete e.treating
      if (e.assisting == null) delete e.behandlung
      return
    }
    if (e.treating == null) {
      e.treating = t
      e.behandlung = t
      notruf52(s, e, 'Halt still, ich verbinde dich!', emit)
      emit({ type: 'sound', name: 'hilfe51', pos: oben(u), detail: { action: 'treat', target: e.id } })
    }
    if (t - e.treating < 1.15) return
    b.hp = min(b.maxHp, b.hp + 24)
    const patient = sync(b)
    verbinden(patient, t)
    hits.sync(b, patient)
    notruf52(s, e, 'Er ist in Sicherheit!', emit)
    emit({ type: 'sound', name: 'hilfe51', pos: oben(u), detail: { action: 'bandaged', target: e.id } })
    u.heal++
    u.lastHeal = t
    release(u)
    u.next = max(u.next, t + 0.74)
    b.next = max(b.next, t + 0.36)
    ctx.dirty()
  }
  function update(dt) {
    const t = ctx.time
    hits.frame()
    if (t < nextOrder) return
    nextOrder = t + 0.18
    const orders = []
    for (const u of units) {
      if (!u.hp || dist(u, ctx.player) > 275) continue
      const e = sync(u)
      if (u.working && (e.patient || e.medic)) release(u)
      e.speed = 1
      if (u.target && u.layer !== 'roof' && !busy(u))
        orders.push({ e, ziel: u.target, tempo: roles[u.kind].speed })
    }
    // staffeln lässt den nächsten Partner zurückfallen, wenn sich die
    // Bewegungsziele überschneiden. Ausgeführt wird der Schritt in posten.js.
    staffeln(s, orders, dt, noop, (_s, e, _point, pace) => {
      e.walk = pace
      e.speed = pace
    })
  }
  function pace(u) {
    const e = actor(u)
    const factor =
      beweglichkeit52(u, ctx.time) *
      (!gehfaehig(u) ? 0.28 : angeschlagen(u, 'leg') ? 0.66 : angeschlagen(u, 'arm') ? 0.91 : 1)
    if (e.patient) return factor * 0.8
    return factor * (e.speed > 1 ? min(1, e.speed / roles[u.kind].speed) : 1)
  }
  function steer(u) {
    const e = actor(u)
    if (e.patient) {
      u.target = dist(u, e.patient) > 1.16 ? { x: e.patient.x, y: e.patient.y, z: e.patient.z } : null
      return
    }
    if (u.layer !== 'roof' && u.refuge?.until > ctx.time) u.target = u.refuge
    if (e.medic || e.dodgeUntil > ctx.time || guarding(s, e)) u.target = null
  }
  // Nur der tatsächlich zurückgelegte Abschnitt eines Geschosses kann
  // einen Ausweichreflex auslösen. Deckung und das getroffene Ziel zählen nicht.
  function suppress(from, to, options = {}, victim) {
    const v = new globalThis.THREE.Vector3().subVectors(to, from),
      d = v.length()
    if (d < 0.1) return
    hits.frame()
    vorbeiflug53(s, from, v.normalize(), { d, victim: victim && actor(victim) }, options, () => true)
  }
  function warn(u, e) {
    if (u.kind !== 'funker' || e.radio || e.radioReady > ctx.time || busy(u) || u.stunnedUntil > ctx.time)
      return
    e.radioReady = ctx.time + 4
    for (const q of units) if (sameGroup(u, q) && dist(u, q) < 88) q.alert = max(q.alert, ctx.time + 10)
    const post = map.byId.get(u.postId)
    if (post && !post.captured && ctx.vehicles?.reinforce?.(post)) {
      e.radio = true
      ctx.toast('Funkkontakt · Verstärkung bei ' + post.name)
      ctx.dirty()
    }
  }
  // Ein MG hält die zuletzt gesehene Stelle kurz unter Feuer. Es gibt
  // keine Zielverfolgung oder Trefferwertung hinter einer Wand.
  function lastContact(u, e) {
    const q = e.lastEdge,
      t = ctx.time
    if (
      !q ||
      u.kind !== 'mg' ||
      t - q.at < 0.24 ||
      t - q.at > 1.75 ||
      e.heldAt >= q.at ||
      u.next > t ||
      t < nextBurst ||
      !canShoot(u) ||
      dist(u, q) > roles[u.kind].range
    )
      return
    const a = oben(u, 1.35 - u.crouch * 0.5),
      b = oben(q, 0)
    if (!ctx.visible(a, b)) return
    const dir = b.clone().sub(a),
      range = dir.length()
    if (ctx.vehicles?.raycast?.(a, dir.normalize(), range)) return
    e.heldAt = t
    nextBurst = t + 0.21
    u.shot = t
    u.spotted = t + 3
    u.next = t + profile(u).delay
    const sounded = ctx.airSound?.enemy?.(profile(u).id, a)
    ctx.fx(a, b, 'enemy', !!sounded)
    fired(u)
  }
  function before(u, dt, enemy, distance) {
    const e = sync(u),
      t = ctx.time
    s.t = t
    if (!e.ammo && e.reload <= t) {
      e.ammo = profile(u).ammo
      e.reload = 0
      ctx.dirty()
    }
    if (!['foot', 'vehicle', 'support'].includes(ctx.phase) || ctx.player.hp <= 0) return
    if (e.vorbei53 && !e.vorbei53.aktiv) {
      ausweichen53(s, e, emit, notruf52)
      u.impact = e.impact
      if (e.vorbei53?.aktiv) {
        if (e.medic || e.patient) release(u)
        e.dodgeUntil = t + 0.72
        u.stunnedUntil = max(u.stunnedUntil, e.stun)
        u.next = max(u.next, e.shot)
        u.burst = 0
        u.target = null
        u.crouch = max(u.crouch, 0.82)
        u.choose = e.dodgeUntil
      }
    }
    if (u.see) {
      // Die Sichtprüfung läuft langsamer als die Bewegung. Nur eine
      // bestätigte Probe darf die letzte bekannte Position verschieben.
      if (!u.think || e.observedAt !== u.think) {
        e.observedAt = u.think
        observe(s, e)
        if (enemy) e.lastEdge.y = enemy.y
        e.lastSeen = t
      }
      warn(u, e)
    } else lastContact(u, e)
    if (u.kind === 'sani') treat(u, e)
    if (busy(u)) {
      u.see = false
      u.peekUntil = 0
    }
  }
  return {
    update,
    before,
    steer,
    pace,
    profile,
    canShoot,
    fired,
    onDamage,
    forget,
    suppress,
    save,
    restore,
    busy,
    loading,
  }
}
