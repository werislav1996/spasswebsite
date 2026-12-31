// Der Spieler bedient den vorderen Drehturm. Die beiden Transporter
// nehmen je vier Personen mit, der letzte Humvee fährt am Kolonnenende.
import { convoyRoute } from './konvoi-route.js'
import { createTurret } from './konvoi-waffen.js'
import { fuhrpark } from './fahrzeuge-modelle.js'
import { angle, clamp, dist, forward } from './fahrzeuge-raum.js'

const { abs, max, min, sqrt, ceil, round } = Math
const friends = 'konvoi'
const hostiles = 'konvoi/gegner'
const cars = [
  ['Humvee', 'Drehturm', 310, 0],
  ['BTR80', 'Transport 1', 185, 4],
  ['BTR80', 'Transport 2', 185, 4],
  ['Humvee', 'Schlusswagen', 135, 0],
]
const approach = (x, y, step) => x + clamp(y - x, -step, step)
const labels = ['Hinterhalt', 'Strassensperre', 'Verfolgung', 'Luftangriff', 'Bahnhof']
const orders = [
  'Beide Strassenseiten sichern',
  'Sperre räumen',
  'Heck sichern',
  'Kampfheli abwehren',
  'Zum Bahnhof durchkommen',
]
const above = (q, y) => new THREE.Vector3(q.x, q.y + y, q.z)

export function createConvoy(ctx, job) {
  const { vehicles, infantry, player, height } = ctx
  const route = convoyRoute(ctx.model.ways.land.streets, job.route)
  const { at, length } = route
  const startAt = 58
  // Bremsweg vor engen Kurven und vor Haltepunkten mitrechnen, damit
  // die Fahrer nicht am Scheitelpunkt schlagartig das Tempo ändern.
  const speed = new Float32Array(length + 1)
  for (let s = length; s >= 0; s--) {
    const bend = abs(angle(at(s + 6).yaw - at(s - 6).yaw))
    const limit = clamp(sqrt(36 / max(0.001, bend)), 4.7, 15.6)
    speed[s] = s === length ? 0 : min(limit, sqrt(speed[s + 1] ** 2 + 7.4))
  }
  // Eine freie Sichtlinie zum Fahrzeug an der Sperre ist Voraussetzung
  // für den einzigen Halt, bei dem der Fahrer eine Freigabe braucht.
  function ground(s) {
    const q = at(s)
    return { ...q, y: height(q.x, q.z) }
  }
  function selectStop() {
    const mid = round(length * 0.38)
    for (let s = mid; s < mid + 175; s += 6) {
      const a = ground(s),
        b = ground(s + 43)
      if (abs(angle(a.yaw - b.yaw)) > 0.18 || !vehicles.space.fits(b.x, b.z, b.yaw, fuhrpark.BTR80)) continue
      if (ctx.visible(above(a, 2.51), above(b, 1.63))) return s
    }
    return mid
  }
  const stops = [
    round(length * 0.16),
    (job.barrier ??= selectStop()),
    round(length * 0.6),
    round(length * 0.82),
    length,
  ]
  let stage, distance, velocity, wait, hold, unloading, finished, active
  let blocked, heli, fleet, pursuers, announced, told, warned
  const convoy = () => fleet?.filter((v) => v && v.hp > 0) ?? []
  const progress = () => clamp(((distance ?? startAt) - startAt) / (length - startAt), 0, 1)
  const passengers = () => convoy().reduce((n, v) => n + v.people, 0)
  const lost = () => cars.length - convoy().length
  const target = () => fleet.find((v) => v?.hp > 0 && v.people)
  const tag = (i = stage) => hostiles + '/' + i
  const clear = (i) => {
    vehicles.storyClear(tag(i))
    infantry.storyClear(tag(i))
  }

  function start(retry = false) {
    if (active) return
    if (vehicles.current) vehicles.leave()
    stage = clamp(Number.isInteger(job.checkpoint) ? job.checkpoint : 0, 0, stops.length - 1)
    distance = stops[stage - 1] ?? startAt
    wait = stage ? 1.75 : 3.2
    velocity = hold = 0
    active = true
    unloading = finished = warned = false
    blocked = heli = null
    pursuers = []
    announced = new Set()
    told = new Set()
    job.people = 8
    job.checkpoint = stage
    job.progress = progress()
    vehicles.reserveLane(friends, route.near)
    fleet = cars.map(([kind, name, hp, people], i) => {
      const remaining = job.condition?.[i] ?? hp
      if (!remaining) return null
      const q = ground(distance - i * 12)
      const v = vehicles.storyCar(q, kind, friends, { name, gunner: i === 0, people, hp })
      v.hp = clamp(remaining, retry ? hp * 0.57 : 1, hp)
      return v
    })
    if (job.armament) job.turret = structuredClone(job.armament)
    else delete job.turret
    ctx.turret = createTurret(ctx, job)
    ctx.shieldUntil = ctx.time + wait
    ctx.toast(
      stage
        ? 'Kontrollpunkt · ' + labels[stage]
        : 'Fahrer · ' + route.name + ' bis Bahnhof. Du hast den Turm.',
    )
    ctx.dirty()
  }

  function place(v, s, pace, dt) {
    const q = ground(s)
    const turn = angle(q.yaw - v.yaw)
    Object.assign(v, q, { speed: pace, turn: turn / dt, steer: clamp(turn / dt, -1, 1), throttle: pace / 16 })
    const slope = vehicles.space.lean(v, fuhrpark[v.kind])
    v.pitch = approach(v.pitch, slope.pitch, dt * 1.6)
    v.bank = approach(v.bank, slope.bank, dt * 1.68)
    if (v === vehicles.current) player.yaw = angle(player.yaw + turn)
    else if (v.convoy) v.aim = q.yaw
  }
  function drive(dt) {
    if (!active || !(dt > 0) || ctx.phase === 'dead') return
    if (wait > 0) {
      wait = max(0, wait - dt)
      return
    }
    const left = stops[stage] - distance
    const cruise = min(speed[Math.floor(distance)], sqrt(7.4 * max(0, left)))
    velocity = approach(velocity, cruise, dt * (velocity < cruise ? 2.9 : 4.1))
    distance = min(stops[stage], distance + velocity * dt)
    if (distance >= stops[stage] - 0.02) {
      distance = stops[stage]
      velocity = 0
    }
    for (const [i, v] of fleet.entries()) if (v?.hp > 0) place(v, distance - 12 * i, velocity, dt)
    // Dieselben Biegungen wie die Kolonne. Jeder Verfolger kann einzeln
    // liegenbleiben und bleibt dann an seiner tatsächlichen Trefferstelle.
    for (const [i, v] of pursuers.entries()) {
      if (!v.hp || v.antriebsausfall) continue
      const gap = distance - 59 - i * 13 - v.roadAt
      const wanted = clamp(velocity + gap * 0.42, 0, v.laufwerk ? 7.8 : 18.5)
      const speed = approach(v.speed, wanted, dt * 4.1)
      v.roadAt = min(distance - 54 - i * 13, v.roadAt + dt * speed)
      place(v, v.roadAt, speed, dt)
      if (!v.storyTarget?.hp) v.storyTarget = convoy().at(-1)
    }
    if (heli?.hp > 0 && !heli.storyTarget?.hp) heli.storyTarget = target()
    job.progress = progress()
  }

  function point(s, side = 0) {
    const q = at(s),
      p = forward(q, q.yaw, 0, side)
    return { ...p, y: height(p.x, p.z) }
  }
  function squad(s, roles, side) {
    for (const [i, role] of roles.entries()) {
      const q = point(s + i * 5, side * (i % 2 ? 8 : 5))
      infantry.storySpawn({ ...q, roof: role === 'sniper' }, role, tag())
    }
  }
  function chase(s) {
    const q = ground(s)
    const v = vehicles.storyAttack(q, 'Humvee', tag())
    if (!v) return
    v.storyTarget = convoy().at(-1)
    v.roadAt = s
    v.speed = 14
    pursuers.push(v)
  }
  function once(key, trigger, callback) {
    if (distance < trigger || announced.has(key)) return
    announced.add(key)
    callback()
  }
  function events() {
    const end = stops[stage],
      beginning = stops[stage - 1] ?? startAt
    if (stage) once('frei', beginning + 185, () => clear(stage - 1))
    switch (stage) {
      case 0:
        once('erste', beginning + 75, () => {
          squad(beginning + 150, ['soldat', 'sturm', 'mg'], 1)
          ctx.toast('Fahrer · Rechts voraus, am Strassenrand!')
        })
        once('halt', end - 111, () => {
          squad(end + 28, ['sturm', 'mg', 'soldat'], -1)
          squad(end + 15, ['soldat', 'soldat'], 1)
          ctx.toast(target().name + ' · Hinterhalt auf beiden Seiten!')
        })
        break
      case 1:
        once('zweite', beginning + 162, () => {
          const v = vehicles.storyAttack(point(beginning + 242, -9), 'Humvee', tag())
          if (v) v.storyTarget = target()
          squad(beginning + 241, ['soldat', 'sturm'], -1)
          ctx.toast(target().name + ' · Bewaffneter Wagen links!')
        })
        once('sperre', end - 125, () => {
          const q = ground(end + 43)
          q.yaw += Math.PI
          blocked = vehicles.storyAttack(q, 'BTR80', tag())
          squad(end + 51, ['mg', 'soldat', 'sturm'], 1)
          squad(end + 46, ['soldat', 'soldat'], -1)
          ctx.toast('Fahrer · Radpanzer auf der Strasse. Granatwerfer auf 2!')
        })
        break
      case 2:
        once('wagen', beginning + 105, () => {
          chase(distance - 100)
          ctx.toast(convoy().at(-1).name + ' · Einer hinter uns!')
        })
        once('paar', beginning + 263, () => {
          chase(distance - 112)
          ctx.toast('Fahrer · Zweiter Wagen von hinten!')
        })
        once('flanke', end - 145, () => squad(end - 67, ['sturm', 'soldat', 'mg'], 1))
        break
      case 3:
        once('luft', beginning + 97, () => {
          const q = point(distance + 72, -81)
          heli = vehicles.storyAttack({ ...q, y: q.y + 41 }, 'Apache', tag())
          if (heli) heli.storyTarget = target()
          ctx.toast(target().name + ' · Kampfheli links voraus!')
        })
        once('rand', end - 178, () => squad(end - 108, ['mg', 'sturm', 'soldat'], -1))
        break
      case 4:
        once('ort', beginning + 74, () => {
          squad(beginning + 169, ['sniper', 'soldat', 'sturm'], 1)
          ctx.toast('Fahrer · Achtung, Dächer rechts!')
        })
        once('bahnhof', end - 119, () => {
          squad(end - 8, ['mg', 'soldat'], 1)
          squad(end - 32, ['sturm', 'soldat'], -1)
          ctx.toast('Fahrer · Bahnhof voraus. Ausstieg sichern!')
        })
    }
  }

  function checkpoint() {
    job.checkpoint = ++stage
    job.condition = fleet.map((v) => v?.hp ?? 0)
    job.armament = structuredClone(job.turret)
    hold = 0
    wait = 1.6
    warned = false
    blocked = heli = null
    pursuers = []
    announced.clear()
    ctx.toast('Kontrollpunkt · ' + labels[stage] + ' · ' + passengers() + ' an Bord')
    ctx.dirty()
  }
  function countSaved() {
    return fleet.reduce((n, v) => {
      let bits = v?.exited ?? 0
      for (; bits; bits >>= 1) n += bits & 1
      return n
    }, 0)
  }
  function update(dt) {
    if (!active || finished || ctx.phase === 'dead') return
    if (!fleet[0]?.hp) return ctx.die('Konvoi · Geschützwagen zerstört')
    if (!passengers() && !countSaved()) return ctx.die('Konvoi · Beide Transporter verloren')
    for (const [i, v] of fleet.entries()) {
      if (v && !v.hp && !told.has(i)) {
        told.add(i)
        ctx.toast('Fahrer · ' + v.name + ' verloren')
      }
    }
    if (wait > 0) return
    events()
    if (distance < stops[stage]) return
    hold += dt
    if (stage === 1) {
      if (blocked?.hp > 0) {
        if (!warned && hold > 26) {
          warned = true
          ctx.toast('Fahrer · Noch 20 Sekunden. Die Sperre muss weg!')
        }
        if (hold > 46) ctx.die('Konvoi · Strassensperre nicht geräumt')
        return
      }
      if (hold < 3) return
      // Den zerstörten Sperrwagen vor der Weiterfahrt von der Fahrbahn räumen.
      if (blocked) blocked.remove = true
    } else if (stage === 0) {
      if (hold < 8 && infantry.storyAlive(tag()).some((u) => dist(u, player) < 85)) return
    } else if (stage === 2) {
      if (hold < 4 && pursuers.some((v) => v.hp > 0)) return
    } else if (stage === 3) {
      if (hold < 5 && heli?.hp > 0) return
    } else {
      if (!unloading) {
        unloading = true
        for (const v of convoy()) if (v.people) vehicles.storyUnload(v)
        ctx.toast('Transport · Türen auf. Den Ausstieg sichern!')
      }
      const saved = countSaved()
      if (hold < 7 || convoy().some((v) => v.people && v.exited !== 15)) return
      finished = true
      ctx.missions.finishStory({ saved, lost: lost() })
      return
    }
    checkpoint()
  }
  function stop(reason = 'cancel') {
    if (!active) return
    active = false
    if (ctx.phase === 'support') ctx.flight.end()
    ctx.turret?.dispose()
    ctx.turret = null
    vehicles.storyClear(friends)
    fleet = []
    for (let i = 0; i < stops.length; i++) clear(i)
    if (reason !== 'death') {
      const q = reason === 'success' ? ground(length) : ctx.missions.get(job.origin)
      ctx.clearGround(q ?? ground(startAt))
      ctx.phase = 'foot'
      player.pitch = -0.04
      ctx.shieldUntil = ctx.time + 5
    }
  }
  function objective() {
    if (!active) return null
    const v = blocked?.hp > 0 ? blocked : heli?.hp > 0 ? heli : pursuers.find((v) => v.hp > 0)
    if (v) return { x: v.x, z: v.z, name: v.name }
    return { ...at(stops[stage]), name: labels[stage] }
  }
  function title() {
    if (unloading) return 'Ausstieg sichern · ' + countSaved() + '/' + job.people
    if (blocked?.hp > 0 && hold > 0) return 'Sperre räumen · ' + ceil(46 - hold) + ' s'
    return orders[stage] ?? 'Konvoi'
  }
  function status() {
    return convoy().length + '/4 Wagen · ' + passengers() + '/8 Personen · ' + round(length - distance) + ' m'
  }
  return { start, stop, drive, update, title, status, objective, progress, convoy }
}
