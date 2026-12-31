// Die Bewegung folgt dem Huttwil-Gelände. Dienstposten, Körperkapseln,
// Schutzplatten und Reaktionen stammen aus FEHLDRUCK.
import { schnitt, koerper, grob, ort, seite, gehfaehig, haende } from '../../impact-pose.js'
import { treffer } from '../../impact.js'
import { wunde } from '../../impact-wunden.js'
import { plate } from '../../dienst-taktik.js'
import { kopftreffer, restleben } from '../../trefferwert.js'
const jobs = {
  soldat: 'riegel',
  sturm: 'nahschutz',
  mg: 'heavy',
  sani: 'escort',
  funker: 'radio',
  sniper: 'sniper',
}
const T = globalThis.THREE

// Dasselbe Gelenkmodell für den Sichttest und die Nahdarstellung.
export function soldierActor(u, t) {
  const role = jobs[u.kind]
  return {
    x: u.x,
    y: u.y,
    z: u.z,
    yaw: -u.yaw,
    id: u.order,
    kind: 'guard',
    profil: role,
    group: 0,
    sw: { rolle: role },
    hp: u.hp,
    vest: u.vest,
    visor: u.visor,
    helmetOff: u.helmetOff,
    impact: u.impact,
    impactWeight: u.impactWeight,
    rang: u.kind === 'mg' || u.kind === 'sturm' ? { leader: false } : null,
    phase: u.stride,
    walk: 4 * u.speed,
    duck: u.crouch * 0.49,
    pitch: u.pitch,
    wind: 0,
    shotAt: u.shot,
    hit: u.hurt,
    reload: u.loading > 0 ? t + u.loading : 0,
    dead: u.dead ?? -1,
    fall: u.impactYaw,
    fallStyle: u.zone === 'leg' ? 'knees' : u.impactWeight > 0.75 ? 'back' : undefined,
    state: u.see || u.lift > 0.35 ? 'combat' : 'patrol',
    stun: u.stunnedUntil,
    zone: u.zone,
    impactYaw: u.impactYaw,
    direction: u.direction,
    limpUntil: u.limpUntil,
    aim: u.lift,
    shot: u.next,
  }
}
export function createSoldierHits(ctx) {
  const state = { p: ctx.player, armory: 5, hof: {}, huttwilTrace: ctx.trace, op: 'huttwil' }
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
    const e = soldierActor(u, ctx.time),
      id = info.id || 'rifle',
      t = (state.t = ctx.time)
    const pose = koerper(e, t)
    const at = point ?? pose.chest
    const zone = info.zone || (info.radius ? 'chest' : ort(e, at))
    const dir = info.dir || new T.Vector3().copy(at).sub(ctx.player).normalize()
    const explosive = !!info.radius
    const o = {
      owner: 'player',
      direct: !!point && (!explosive || !!info.zone),
      environment: explosive,
      velocity: dir,
      contact: info.contact,
      source: info.source || ctx.player,
      load: info.load,
      explosive,
      druck: explosive ? amount : 0,
      impuls: Math.min(1, amount / 120),
      hard: info.load === 'armor' || info.load === 'hard',
      serial: info.serial,
    }
    const head = kopftreffer(false, o, zone, id),
      raw = amount
    e.zone = grob(zone, at, e, pose)
    e.impactYaw = Math.atan2(dir.x, -dir.z)
    e.direction = seite(zone) || Math.sign(Math.sin(e.impactYaw - e.yaw)) || 1
    const front = Math.cos(e.impactYaw - e.yaw) < -0.334
    let material
    if (head && e.visor > 0) {
      e.visor--
      amount *= o.hard ? 0.32 : 0.165
      material = 'visor'
    } else if (front && e.zone === 'torso' && o.direct && !explosive && e.vest > 0) {
      amount = plate(state, e, amount, at, () => {}, o.hard)
      if (amount < raw) material = 'plate'
    }
    if (material) ctx.airSound?.cue('metal1')
    e.hp = restleben(e.hp, amount, head)
    e.impactWeight = Math.min(1, amount / 94 + 0.08)
    const result = treffer(
      state,
      e,
      zone,
      at,
      id,
      o,
      raw,
      amount,
      material,
      Math.hypot(at.x - o.source.x, at.y - o.source.y, at.z - o.source.z),
      pose,
    )
    wunde(state, e, result, o, pose)
    for (const k of [
      'hp',
      'impact',
      'impactWeight',
      'direction',
      'helmetOff',
      'vest',
      'visor',
      'zone',
      'impactYaw',
    ])
      u[k] = e[k]
    if (result) {
      u.stunnedUntil = Math.max(
        u.stunnedUntil,
        t + (o.load === 'soft' ? 2 : explosive ? 0.47 : amount >= 9 ? 0.19 : 0),
      )
      if (e.zone === 'arm' || e.zone === 'shoulder') u.next = Math.max(u.next, t + 0.79)
      if (e.zone === 'leg') u.limpUntil = t + 2.75
      if (result.impulse > 0) u.impulse = { x: dir.x, z: dir.z, speed: Math.min(6, result.impulse) }
    }
    if (!u.hp && point)
      ctx.strip?.start(u, { id, head, at: { x: at.x, y: at.y, z: at.z }, special: head || explosive })
    return result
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
        posture: 'stand',
        sidearm: h.sidearm,
        pistol: h.pistol,
      }
      u.helmetOff = h.helmetOff
    }
  }
  function save(u) {
    const w = u.impact
    return w
      ? {
          damage: w.damage,
          missing: w.missing,
          vest: u.vest,
          visor: u.visor,
          hand: w.hand,
          helmetOff: u.helmetOff,
          sidearm: w.sidearm,
          pistol: w.pistol,
        }
      : undefined
  }
  return { damage, raycast, restore, save, gehfaehig, haende }
}
