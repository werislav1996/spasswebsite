// FEHLDRUCK-Truppdienst für die offene Karte. Die Waffen, Staffelung,
// Bewegungseinbussen und der Reflex stammen aus der Kampagne. Sicht- und
// Bewegungstests bleiben auf den realen Ebenen der Huttwiler Spielwelt.
import { feldposten } from '../../dienst.js'
import { observe, staffeln } from '../../dienst-trupp.js'
import { guarding } from '../../dienst-taktik.js'
import { beweglichkeit52 } from '../../dienst-wunden.js'
import { ausweichen53 } from '../../dienst-reflex53.js'
import { haende, gehfaehig, angeschlagen } from '../../impact-pose.js'
import { profile as cartridges } from '../../impact-profile.js'
import { profil53 } from '../../reaktionsprofil53.js'
import { dist, oben } from './soldatenwelt.js'

const duties = {
  soldat: 'riegel',
  sturm: 'nahschutz',
  mg: 'heavy',
  sani: 'escort',
  funker: 'radio',
  sniper: 'sniper',
}
const profile = (u) => feldposten[duties[u.kind] || 'riegel']
const { min, max, abs } = Math
const sameGroup = (a, b) => a !== b && b.hp > 0 && a.postId === b.postId && a.story === b.story
const nearby = (a, b) => sameGroup(a, b) && a.layer === b.layer && abs(a.y - b.y) < 1.25
const noop = () => {}

export function createSquad(ctx, units, roles, map) {
  const s = { armory: 5, sw: {}, t: 0, enemies: [], p: ctx.player }
  const actors = new WeakMap()
  const freeSlots = []
  let nextOrder = 0,
    nextBurst = 0
  function actor(u) {
    let e = actors.get(u)
    if (!e) {
      e = {
        id: freeSlots.pop() ?? s.enemies.length,
        sw: { rolle: duties[u.kind] || 'riegel' },
        kind: u.kind === 'funker' ? 'radio' : u.kind === 'sniper' ? 'sniper' : 'guard',
        ammo: profile(u).ammo,
        reload: 0,
        shot: 0,
        hit: -10,
        lastSeen: -20,
        stun: 0,
        speed: 1,
        wind: 0,
        withdrawUntil: 0,
        radioReady: 0,
        aidReady: 0,
      }
      s.enemies[e.id] = e
      actors.set(u, e)
    }
    return e
  }
  function sync(u) {
    const e = actor(u)
    Object.assign(e, {
      x: u.x,
      y: u.y,
      z: u.z,
      yaw: u.yaw,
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
    return !!(e.patient || e.medic || e.dodgeUntil > ctx.time || e.reload > ctx.time)
  }
  function canShoot(u) {
    const e = actor(u)
    return u.hp > 0 && u.stunnedUntil <= ctx.time && e.ammo > 0 && !busy(u) && haende(u) > 0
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
    e.aidReady = ctx.time + 2
    a.target = null
    a.choose = 0
  }
  // Abgebrochene oder wiederholte Aufträge hinterlassen keine
  // Sanitäts- oder Deckungsaufträge auf der wiederverwendeten Nummer.
  function forget(u) {
    const e = actors.get(u)
    if (!e) return
    if (e.patient || e.medic) release(u)
    for (const other of s.enemies) if (other?.support?.id === e.id) delete other.support
    s.enemies[e.id] = { hp: 0 }
    freeSlots.push(e.id)
    actors.delete(u)
  }
  function onDamage(u) {
    const e = sync(u)
    delete e.vorbei53
    if (e.medic || e.patient) release(u)
    if (!u.hp) return
    if (e.reload > ctx.time + 0.38 && e.reload < ctx.time + profile(u).reload + 0.22) {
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
      return
    }
    e.treating ??= t
    if (t - e.treating < 1.15) return
    b.hp = min(b.maxHp, b.hp + 24)
    b.verbandAt = t
    u.heal++
    u.lastHeal = t
    release(u)
    u.next = max(u.next, t + 0.74)
    b.next = max(b.next, t + 0.36)
    ctx.dirty()
  }
  function update(dt) {
    const t = ctx.time
    s.t = t
    if (t < nextOrder) return
    nextOrder = t + 0.18
    const orders = []
    for (const u of units) {
      if (!u.hp || dist(u, ctx.player) > 275) continue
      const e = sync(u)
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
    if (e.medic || e.dodgeUntil > ctx.time || guarding(s, e)) u.target = null
  }
  // Nur der tatsächlich zurückgelegte Abschnitt eines Geschosses kann
  // einen Ausweichreflex auslösen. Deckung und das getroffene Ziel zählen nicht.
  function suppress(from, to, options = {}, victim) {
    const { id, load } = options
    if (!cartridges[id] || !profil53(id, load).hub) return
    const x = to.x - from.x,
      y = to.y - from.y,
      z = to.z - from.z
    const d = x * x + y * y + z * z
    if (d < 0.01) return
    const radius = cartridges[id].grosskaliber ? 1.32 : cartridges[id].schwer ? 1.08 : 0.87
    for (const u of units) {
      if (!u.hp || u === victim || u.hurt > ctx.time - 0.54 || u.stunnedUntil > ctx.time) continue
      const t = ((u.x - from.x) * x + (u.y + 1.51 - 0.4 * u.crouch - from.y) * y + (u.z - from.z) * z) / d
      if (t < 0 || t >= 1) continue
      const dx = from.x + x * t - u.x,
        dy = from.y + y * t - u.y - 1.51 + 0.4 * u.crouch,
        dz = from.z + z * t - u.z
      if (dx * dx + dy * dy + dz * dz > radius * radius) continue
      const e = actor(u)
      if (e.vorbei53?.at > ctx.time - 2.28) continue
      const p = oben(u, 1.51 - 0.4 * u.crouch),
        near = p.clone()
      near.x += dx
      near.y += dy
      near.z += dz
      if (ctx.visible(near, p))
        e.vorbei53 = {
          at: ctx.time,
          seite: dx * Math.cos(u.yaw) + dz * Math.sin(u.yaw) > 0 ? 1 : -1,
          aktiv: false,
        }
    }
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
      ausweichen53(s, e, noop, noop)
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
