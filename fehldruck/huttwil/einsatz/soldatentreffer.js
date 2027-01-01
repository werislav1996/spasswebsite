// Die Feldposten verwenden dieselbe Treffer-, Reaktions- und Fallauflösung
// wie der Werkhof. Nur Boden, Sicht und die Zuordnung zum Posten sind lokal.
import { schnitt, koerper, gehfaehig, haende } from '../../impact-pose.js'
import { ergaenzen, radien, ruheWerte } from '../../impact-gelenke.js'
import { add, vec } from '../../space.js'
import { injure, fireBack } from '../../combat.js'
import { bodyStep, fallProfil, fallAuswahl, weaponStep, nachstoss, druckstoss } from '../../dienst-sturz.js'
import { sicht51 } from '../../anzeige-spuren.js'
import { spurProfil52, spurTakt } from '../../faehrte51.js'
import { verletzt } from '../../impact-dienst.js'
import { releasePair, rescue, versorgung } from '../../dienst-hilfe.js'
import { dienstBoden } from './soldatenwege.js'
import { feldposten } from '../../dienst.js'
export const jobs = {
  soldat: 'riegel',
  sturm: 'nahschutz',
  mg: 'heavy',
  sani: 'escort',
  funker: 'radio',
  sniper: 'sniper',
}
const T = globalThis.THREE
const figures = new WeakMap()

// Eine stabile Identität für Sichttest, Schuss, Helfer und Nahdarstellung.
export function soldierActor(u, t) {
  let e = figures.get(u)
  if (!e) {
    const role = jobs[u.kind] || 'riegel'
    e = {
      id: u.order,
      kind: 'guard',
      profil: role,
      group: 0,
      slot: u.order,
      sw: { rolle: role },
      rang: u.kind === 'mg' || u.kind === 'sturm' ? { leader: false } : null,
      home: u.home,
      ammo: feldposten[role].ammo,
      reload: 0,
      speed: 1,
      withdrawUntil: 0,
      radioReady: 0,
      aidReady: 0,
      route: [],
      wind: 0,
      attacks: 0,
      lastSeen: -20,
    }
    figures.set(u, e)
  }
  Object.assign(e, {
    x: u.x,
    y: u.y,
    z: u.z,
    yaw: -u.yaw,
    pitch: u.pitch,
    hp: u.hp,
    vest: u.vest,
    visor: u.visor,
    burn: u.burn,
    helmetOff: u.helmetOff,
    impact: u.impact,
    impactWeight: u.impactWeight,
    phase: u.stride,
    walk: 4 * u.speed,
    duck: u.crouch * 0.49,
    eye: 1.56 - u.crouch * 0.49,
    shotAt: u.shot,
    hit: u.hurt,
    dead: u.dead ?? -1,
    state: u.hp <= 0 ? (e.ko ? 'ko' : 'dead') : u.see || u.alert > t ? 'combat' : 'patrol',
    visible: !!u.see,
    stun: u.stunnedUntil,
    zone: u.zone,
    impactYaw: u.impactYaw,
    direction: u.direction,
    limpUntil: u.limpUntil,
    raise: u.lift,
    shot: u.next,
  })
  return e
}

export function createSoldierHits(ctx) {
  const owners = new Map(),
    groups = new Map()
  const fuss = dienstBoden(ctx, owners)
  const state = {
    p: {},
    armory: 5,
    hof: { wagen: [], zeit: 0, seed: 1, welle: 1 },
    mode: 'play',
    enemies: [],
    flags: {},
    damage: {},
    clouds: [],
    projectiles: [],
    marks: [],
    w: { slots: [] },
    stats: { kills: 0, heads: 0, hits: 0, ko: 0 },
    energy: 0,
    schwer142: { fuss, eigenerBoden: true, huttwil: true, boxen: [], waende: [], wagen: [] },
    huttwilTrace(a, v, range) {
      const end = ctx.vehicles?.raycast?.(a, v, range)?.distance ?? range
      return ctx.trace?.(a, v, end) ?? end
    },
    huttwilSicht: (a, b) => ctx.clear?.(a, b) ?? ctx.visible?.(a, b) ?? true,
  }
  function frame() {
    const p = ctx.player
    if (ctx.state && ctx.phase === 'foot') state.p = p
    else {
      if (state.p === p) state.p = {}
      Object.assign(state.p, {
        x: p.x,
        y: p.y,
        z: p.z,
        yaw: p.yaw || 0,
        eye: ctx.phase === 'vehicle' ? 1.52 : (p.eyeHeight ?? 1.68),
        hp: p.hp ?? 100,
        lean: p.lean || 0,
        pitch: p.pitch || 0,
      })
    }
    state.t = ctx.time
    state.difficulty = ctx.state?.difficulty || 'normal'
    state.hof.zeit = (((ctx.clock?.stunde ?? 15) + 9) % 24) * 40
    const arsenal = ctx.arsenal?.state
    if (arsenal) {
      state.w = arsenal.w
      state.clouds = arsenal.clouds ?? []
      state.fireZones = arsenal.fireZones
    }
  }
  function emit(q) {
    if (q.type !== 'say' && q.type !== 'watch' && (q.type !== 'sound' || q.name === 'stuetze52'))
      ctx.feldEffekt?.(q)
    if (q.type === 'hostile') {
      const sound = ctx.fehlAudio
      if (sound && !ctx.muted) sound.shot(q.id, false, q.pos, q.time, '', q.alt, q.attacker)
      const sounded = !!sound || ctx.airSound?.enemy?.(q.id, q.pos)
      if (!ctx.feldFX) for (const end of q.pellets || [q.end]) if (end) ctx.fx(q.pos, end, 'enemy', !!sounded)
      return
    }
    if (ctx.muted) return
    const audio = ctx.fehlAudio
    if (q.type === 'sound') audio?.play(q.name, q.pos, q.detail)
    if (q.type === 'say' && state.enemies[q.actor]?.hp)
      audio?.voice(q.speaker || 'Wache', q.pos, q.text, state.enemies[q.actor])
    if (q.type === 'nachstoss') audio?.play('nachstoss', q.at, q)
  }
  function raycast(units, from, dir, limit) {
    let best = null
    for (const u of units) {
      if (u.hp <= 0) continue
      const x = u.x - from.x,
        y = u.y + 0.9 - from.y,
        z = u.z - from.z
      const d = Math.max(0, Math.min(limit, x * dir.x + y * dir.y + z * dir.z))
      if ((x - dir.x * d) ** 2 + (y - dir.y * d) ** 2 + (z - dir.z * d) ** 2 > 2.75) continue
      const hit = schnitt(soldierActor(u, ctx.time), ctx.time, from, dir, limit)
      if (hit) {
        limit = hit.d
        best = { target: u, distance: hit.d, zone: hit.zone, contact: hit }
      }
    }
    return best
  }
  function damage(u, amount, point, info = {}) {
    frame()
    const e = soldierActor(u, ctx.time)
    const id = info.id || 'rifle'
    const at = point ?? koerper(e, ctx.time).chest
    const dir = info.dir || new T.Vector3().copy(at).sub(ctx.player).normalize()
    const explosive = !!(info.radius || info.explosive)
    const o = {
      owner: info.owner ?? 'player',
      direct: info.direct ?? (!!point && !info.thermal && (!explosive || !!info.zone)),
      environment: info.environment ?? (explosive || !point || !!info.thermal),
      thermal: !!info.thermal,
      brand: !!info.brand,
      still: !!info.still,
      velocity: dir,
      contact: info.contact || (info.zone ? { zone: info.zone } : undefined),
      source: info.source || ctx.player,
      load: info.load,
      explosive,
      exposure: info.exposure,
      druck: info.druck ?? (explosive ? amount : 0),
      impuls: Math.min(1, amount / 120),
      hard: info.load === 'armor' || info.load === 'hard',
      serial: info.serial,
      ko: !!info.ko,
    }
    let event
    injure(
      state,
      e,
      amount,
      at,
      id,
      (q) => {
        if (q.type === 'kill') event = q
        emit(q)
      },
      o,
    )
    sync(u, e)
    u.hurt = e.hit
    if (event) {
      u.dead = e.dead
      if (!event.ko && o.owner === 'player') ctx.arsenal?.creditKill?.(event.head && o.direct && !explosive)
      if (point) ctx.strip?.start(u, event)
    }
    if (e.hp && e.push > 0) {
      u.impulse = { x: Math.sin(e.fall), z: -Math.cos(e.fall), speed: e.push }
      e.push = 0
    }
    if (e.cover && e.withdrawUntil > ctx.time) u.refuge = { ...e.cover, until: e.withdrawUntil }
    const result = e.impact?.last
    return result?.at === ctx.time ? result : undefined
  }
  function sync(u, e) {
    for (const k of [
      'x',
      'y',
      'z',
      'hp',
      'impact',
      'impactWeight',
      'direction',
      'helmetOff',
      'vest',
      'visor',
      'zone',
      'impactYaw',
      'limpUntil',
      'wundSeit52',
      'verbandAt',
      'blut51',
      'schreckBis',
      'disarmed',
      'vorbei53',
      'burn',
      'ko',
    ])
      u[k] = e[k]
    u.yaw = -e.yaw
    u.shot = e.shotAt
    u.next = Math.max(u.next, e.shot)
    u.stunnedUntil = Math.max(u.stunnedUntil, e.stun)
  }
  function restore(u, s) {
    const h = s?.injury
    u.vest = h?.vest ?? (u.kind === 'mg' ? 46 : u.kind === 'sturm' ? 23 : 0)
    u.visor = h?.visor ?? (u.kind === 'mg' ? 1 : 0)
    if (h?.damage) {
      u.impact = {
        damage: h.damage,
        missing: h.missing || {},
        clock: ctx.time,
        hand: h.hand || 1,
        posture: h.ground ? 'ground' : 'stand',
        sidearm: h.sidearm,
        pistol: h.pistol,
        own: h.own,
        mag: h.mag ?? (h.pistol ? 6 : undefined),
        reserve: h.reserve ?? (h.pistol ? 6 : undefined),
      }
      u.helmetOff = h.helmetOff
      u.disarmed = h.disarmed
    }
    const e = soldierActor(u, ctx.time)
    // Die Dienstpose verwendet die numerische Truppnummer auch für die Körperbreite.
    const group = u.story || u.postId || 0
    if (!groups.has(group)) groups.set(group, groups.size)
    e.group = groups.get(group)
    e.disarmed = u.disarmed
    while (state.enemies.length < e.id) state.enemies.push({ hp: 0, dead: -1, escaped: true })
    state.enemies[e.id] = e
    owners.set(e, u)
  }
  function save(u) {
    const w = u.impact
    return w
      ? {
          damage: w.damage,
          missing: w.missing,
          vest: u.vest,
          visor: u.visor,
          ground: w.posture !== 'stand',
          own: w.own,
          mag: w.mag,
          reserve: w.reserve,
          disarmed: u.disarmed,
          hand: w.hand,
          helmetOff: u.helmetOff,
          sidearm: w.sidearm,
          pistol: w.pistol,
        }
      : undefined
  }
  function forget(u) {
    const e = figures.get(u)
    if (!e) return
    releasePair(state, e)
    state.enemies[e.id] = { hp: 0, dead: -1, escaped: true }
    owners.delete(e)
    figures.delete(u)
  }
  function order(_s, helper, q, speed, dt) {
    const d = Math.hypot(q.x - helper.x, q.z - helper.z) || 1
    const scale = Math.min((speed * dt) / d, 1)
    helper.walk = fuss.move(helper, (q.x - helper.x) * scale, (q.z - helper.z) * scale) ? speed : 0
  }
  function gegenfeuer(s, e, source, aim, boss, send, profile, person = null) {
    const u = owners.get(e)
    if (!['foot', 'vehicle', 'support'].includes(ctx.phase) || !ctx.visible(source, aim)) return false
    if (person?.hit)
      return fireBack({ ...s, p: person }, e, source, aim, boss, send, profile, (_s, n) => person.hit(n))
    return fireBack(s, e, source, aim, boss, send, profile, (_s, n, src) => ctx.hitPlayer(n, u.role, src))
  }
  // Nur wenn der Körper nach der üblichen Fallzeit am Boden senkrecht
  // verkeilt ist. Dieselbe Gelenklage dient der Nahfigur und Nachtreffern.
  function verkeilungLoesen(e) {
    const b = e.bodyFall
    if (b.air || state.t - b.start < 2.65 || (b.arc > 0.85 && b.arc < 2.29)) return
    const y = fuss.floorAt(e.x, e.z, e.y)
    if (!Number.isFinite(y) || Math.abs(e.y - y) > 1.5) return
    const fussort = { x: e.x, y: y + radien[0], z: e.z }
    // Zuerst entlang des Impulses, an Wänden oder Dachkanten quer dazu.
    let yaw = b.yaw,
      pose
    for (const winkel of [yaw, yaw + Math.PI / 2, yaw - Math.PI / 2, yaw + Math.PI]) {
      const richtung = vec(winkel)
      const kopf = add(fussort, richtung, 1.5)
      if (!fuss.inside(kopf.x, kopf.z) || !state.huttwilSicht(fussort, kopf)) continue
      const n = [fussort, add(fussort, richtung, 0.73), add(fussort, richtung, 1.15)]
      for (const i of [1, 2]) n[i].y = fuss.floorAt(n[i].x, n[i].z, y) + radien[i]
      if (!n.every((p) => Math.abs(p.y - fussort.y) < 0.45)) continue
      pose = n
      yaw = winkel
      break
    }
    // Ohne Platz zum Ausstrecken bleiben die Beine angezogen.
    const n = pose ?? [fussort, add(fussort, vec(yaw), 0.35), add(fussort, vec(yaw), 0.77)]
    e.y = y
    const { art, start, nachAt, strength } = b
    const arc = Math.atan2(1.15, n[2].y - n[0].y)
    e.bodyFall = {
      art,
      start,
      nachAt,
      strength,
      time: state.t,
      yaw,
      arc,
      roll: yaw - e.yaw,
      fold: pose ? 0 : 0.7,
      still: 0,
      air: false,
      landed: true,
    }
    e.bodyFall.rest = ruheWerte(e, ergaenzen(e, n))
  }
  function update(dt) {
    frame()
    const t = ctx.time
    const options = ctx.options || {}
    state.blutverlust51 = !!options.blutverlust
    options.versteckt51 = sicht51(state, options)
    fallProfil(state, options)
    spurProfil52(state, options)
    for (const [e, u] of owners)
      if (
        u.hp &&
        (u.impact ||
          u.working ||
          u.burn ||
          e.burn ||
          u.see ||
          u.alert > t ||
          u.speed ||
          u.x !== e.x ||
          u.z !== e.z)
      )
        soldierActor(u, t)
    spurTakt(state)
    const detailed = fallAuswahl(state)
    for (const [e, u] of owners) {
      // Auch spätere Druckwellen und Nachtreffer wecken die Fallphysik erneut.
      if (!u.hp && (u.dead == null || t - (e.bodyFall?.start ?? u.dead) > 5)) continue
      if (!u.hp && e.bodyFall) {
        bodyStep(state, e, dt, emit, detailed.has(e))
        verkeilungLoesen(e)
      }
      if (e.drop || e.sideDrop || e.parts || e.zeug51) weaponStep(state, e, dt, emit)
      if (!e.hp) {
        if (e.impact) e.impact.clock = t
        sync(u, e)
        continue
      }
      u.working = false
      if (e.hp !== u.hp) ctx.dirty?.()
      // Dieselbe Hilfs- und Verletzungsfolge wie im Hauptspiel. Sie
      // besitzt während des Griffs beide Figuren, einschliesslich der
      // Schuss- und Schrittzeiten. Kein paralleler Marschbefehl.
      if (e.assisting != null) {
        const patient = state.enemies[e.assisting]
        u.working = rescue(state, e, dt, emit, order)
        sync(owners.get(patient), patient)
        sync(u, e)
      } else if (e.rescuedBy != null) u.working = true
      else if (e.impact || e.burn || e.schreckBis != null || e.wundSeit52 != null) {
        u.working =
          versorgung(state, e, dt, emit, order) ||
          !!(e.impact && verletzt(state, e, dt, emit, gegenfeuer, () => false))
      }
      if (e.impact || u.working || e.schreckBis != null) sync(u, e)
      if (u.working) {
        u.speed = e.walk / 4
        u.stride += e.walk * dt * 3.8
        u.see = !!e.visible
        u.lift = 0
        u.target = null
        u.burst = 0
      }
    }
  }
  function incoming(u, source, aim, profile, range, person) {
    frame()
    const e = soldierActor(u, ctx.time)
    e.burstLeft = u.burst ? profile.burst - u.burst : 0
    const fired = gegenfeuer(state, e, source, aim, false, emit, { ...profile, range }, person)
    if (fired) e.attacks++
    return fired
  }
  function follow(from, dir, distance, options) {
    if (options?.radius || !state.enemies.some((e) => e.bodyFall)) return
    frame()
    nachstoss(state, from, dir, distance, options, emit)
  }
  function pressure(src, reach, power) {
    if (!state.enemies.some((e) => e.bodyFall)) return
    frame()
    druckstoss(state, src, reach, power)
  }
  return {
    state,
    emit,
    frame,
    actor: (u) => figures.get(u),
    sync,
    damage,
    raycast,
    restore,
    save,
    forget,
    update,
    incoming,
    follow,
    pressure,
    gehfaehig,
    haende,
  }
}
