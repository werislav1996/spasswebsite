import { fuhrpark } from './fahrzeuge-modelle.js'
import { verkehrsraum, angle, clamp, dist, forward } from './fahrzeuge-raum.js'
import { werkstatt } from './fahrzeuge-bild.js'

const T = globalThis.THREE,
  V = T.Vector3
const { PI, cos, sin, min, max, atan2, abs } = Math
const bearing = (a, b) => atan2(b.x - a.x, a.z - b.z)
const approach = (x, y, amount) => x + clamp(y - x, -amount, amount)
const angular = (x, y, amount) => angle(x + clamp(angle(y - x), -amount, amount))
const driver = (c) => (c.air ? 'Pilot' : 'Fahrer')
const vec = (v, h = 0) => new V(v.x, v.y + h, v.z)
const point = (v) => ({ x: v.x, y: v.y, z: v.z })
const roles = ['sturm', 'soldat', 'mg', 'funker', 'soldat', 'mg', 'sani', 'sturm']
const departing = (v) => v.mode === 'depart' || v.mode === 'withdraw'
const arriving = (v) => v.mode === 'route' || v.mode === 'arrival' || v.mode === 'deploy'
const targetable = (phase) => ['foot', 'vehicle', 'support'].includes(phase)

// Spiellogik lebt unabhängig von Meshes, Audio und Entfernung zur Kamera.
// Zustände der Anfahrt, des Absetzens und der Abfahrt sind speicherbar.
export function createVehicles(ctx) {
  const { player: p, height } = ctx
  const saved = ctx.saved?.vehicles
  const list = []
  const orders = new Set(saved?.orders)
  let raids = saved?.raids || 0
  let current = null,
    serial = saved?.serial || 0
  const space = verkehrsraum(ctx, contains)
  const view = werkstatt(ctx, release)

  function make(kind, pos, mode, hostile, id) {
    const c = fuhrpark[kind]
    const yaw = pos.yaw || 0
    return {
      kind,
      name: c.title,
      id: id || 'mobil/' + ++serial,
      mode,
      hostile,
      role: driver(c),
      x: pos.x,
      y: pos.y ?? height(pos.x, pos.z),
      z: pos.z,
      hp: c.hp,
      maxHp: c.hp,
      h: c.h,
      yaw,
      pitch: 0,
      bank: 0,
      aim: yaw,
      elevation: 0,
      speed: 0,
      lift: 0,
      steer: 0,
      turn: 0,
      door: 0,
      openFor: 0,
      power: mode === 'park' ? 0 : 1,
      exited: 0,
      age: 0,
      recoil: 0,
      delay: 1.9,
      salvo: 0,
      stunnedUntil: 0,
      wreckAge: 0,
    }
  }
  function spawn(kind, pos, mode, hostile) {
    const v = make(kind, pos, mode, hostile)
    list.push(v)
    return v
  }
  function remove(v) {
    view.destroy(v)
    list.splice(list.indexOf(v), 1)
  }
  function save() {
    // Niemals Objekte des laufenden Spiels als veränderliche Kopien zurückgeben.
    const units = list.map((v) => ({
      ...v,
      mode: v === current ? 'park' : v.mode,
      speed: v === current ? 0 : v.speed,
      role: driver(fuhrpark[v.kind]),
      stunnedUntil: 0,
      settling: v === current || v.settling,
    }))
    return { orders: [...orders], raids, serial, units: JSON.parse(JSON.stringify(units)) }
  }
  function contains(x, z, r = 0.3, ignore) {
    return list.some((v) => {
      if (v === ignore) return false
      const c = fuhrpark[v.kind],
        dx = x - v.x,
        dz = z - v.z
      if (abs(dx) > c.length + r || abs(dz) > c.length + r) return false
      if (c.air && v.y > height(v.x, v.z) + 2.4) return false
      const s = sin(v.yaw),
        t = cos(v.yaw)
      return abs(dx * t + dz * s) < c.width * 0.5 + r && abs(dx * s - dz * t) < c.length * 0.5 + r
    })
  }
  const ride = make('UH60', { x: 0, y: 0, z: 0 }, 'ride', false, 'absetzflug')
  const ready = view.prepare(ride)
  function insertion(x, y, z, yaw) {
    if (x == null) {
      view.destroy(ride)
      return
    }
    Object.assign(ride, { x, y, z, yaw, door: 1, aim: yaw })
    view.update(ride, min(0.08, max(0.001, ctx.time - (ride.last ?? 0))), true)
    ride.last = ctx.time
  }
  function spawnRoad(kind, post, patrol = false) {
    const c = fuhrpark[kind]
    const lane = space.lanes(post, c, 105, patrol ? 12 : 9, !patrol)
    const pos = lane.length ? { ...lane[0], yaw: bearing(lane[0], lane[1]) } : space.park(post, c)
    if (!pos) return
    const v = spawn(kind, pos, patrol ? 'patrol' : 'route', true)
    Object.assign(v, { path: lane, next: 1, sign: 1, troops: !patrol, home: point(post) })
    if (!patrol) v.postId = post.id
    return v
  }
  function approachFlight(kind, lz, post, rope) {
    const c = fuhrpark[kind]
    let start = forward(lz, lz.yaw, -112)
    if (!ctx.floor.inside(start.x, start.z)) start = forward(lz, lz.yaw, 112)
    const yaw = bearing(start, lz)
    let high = lz.y + 38
    for (let n = 0; n < 115; n += 8) {
      const u = forward(start, yaw, n)
      high = max(high, space.obstacle(u.x, u.z, c.rotor) + 9)
    }
    const v = spawn(kind, { ...start, y: high, yaw }, 'arrival', !!post)
    Object.assign(v, {
      target: { ...lz, yaw },
      rope,
      home: point(post || lz),
      postId: post?.id,
      troops: !!post,
    })
    return v
  }
  // Reguläre Verstärkung rückt einmal pro umkämpftem Posten an.
  // Erst ein freiwilliger Verteidigungsauftrag löst eine weitere Welle aus.
  function reinforce(post, counter = false) {
    if (!post) return false
    if (counter ? !post.captured || threats(post) : post.captured || orders.has(post.id)) return false
    const wave = counter ? raids + 1 : orders.size
    const first = !counter && (post.id === 'brocki' || wave === 0)
    const rope = first || wave % 2 === 0
    const road = spawnRoad(first || wave % 3 === 1 ? 'BTR80' : 'Humvee', post)
    const kind = first || wave % 3 !== 2 ? 'Mi8' : 'UH60'
    let lz = space.landing(post, fuhrpark[kind], rope)
    const fast = rope || !lz
    if (!lz) lz = space.landing(post, fuhrpark[kind], true)
    const heli = lz && approachFlight(kind, lz, post, fast)
    // Separates Begleitflugzeug. Es bleibt auch beim Verlust des Transporters aktiv.
    if (!road && !heli) return false
    if (first || wave % 3 === 0) {
      const q = forward(post, (lz?.yaw || 0) + 1.29, 98)
      const gunship = spawn(
        'Apache',
        { ...q, y: space.obstacle(q.x, q.z, 7.4) + 36, yaw: bearing(q, post) },
        'cover',
        true,
      )
      Object.assign(gunship, { home: point(post), postId: post.id, orbit: bearing(post, q) })
    }
    if (counter) raids++
    else orders.add(post.id)
    ctx.dirty()
    return true
  }
  function threats(post) {
    return list.filter(
      (v) =>
        v.hostile && v.hp > 0 && ((v.postId === post.id && !departing(v)) || dist(v, post) <= post.radius),
    ).length
  }
  function airborne() {
    return list.filter((v) => v.hp > 0 && v.hostile && arriving(v)).length
  }
  // Verfügbare Unterstützung hat keinen Zähler und keine Nachladezeit.
  // Verlassene Fahrzeuge werden nach mehreren weiteren Lieferungen ersetzt.
  function trimStock() {
    const idle = list.filter((v) => v !== current && v.stock && !v.hostile)
    while (idle.length >= 7) remove(idle.shift())
  }
  function invite(x, z, kind = 'UH60') {
    if (kind !== 'UH60' && kind !== 'Mi8') return null
    const c = fuhrpark[kind]
    const reserved = (x, z) =>
      list.some((v) => {
        const u = fuhrpark[v.kind]
        return (
          u.air &&
          (v.mode === 'arrival' || v.mode === 'park') &&
          dist(v.mode === 'arrival' ? v.target : v, { x, z }) < c.rotor + u.rotor + 1
        )
      })
    const lz = space.landing({ x, z }, c, false, reserved)
    if (!lz) return null
    trimStock()
    const v = approachFlight(kind, lz, null, false)
    v.stock = true
    ctx.dirty()
    return point(lz)
  }
  function supply(kind, x, z) {
    if (!['Humvee', 'BTR80', 'Steinbock'].includes(kind)) return null
    const pos = space.park({ x, z }, fuhrpark[kind])
    if (!pos) return null
    trimStock()
    const v = spawn(kind, pos, 'park', false)
    v.stock = true
    view.prepare(v)
    ctx.dirty()
    return point(v)
  }
  function release(v, q, index) {
    const role = roles[index % roles.length]
    const source = v.id + '/' + index
    ctx.infantry.deploy(q.x, height(q.x, q.z), q.z, v.postId, role, source)
    v.exited |= 1 << index
    ctx.dirty()
  }
  function startDrop(v) {
    const ground = height(v.x, v.z)
    Object.assign(v, {
      mode: 'deploy',
      speed: 0,
      bank: 0,
      pitch: 0,
      turn: 0,
      drop: { ground, mode: v.rope ? 'rope' : 'land', elapsed: -0.91 },
    })
    ctx.dirty()
  }
  if (saved?.units) {
    for (const u of saved.units) if (Object.hasOwn(fuhrpark, u.kind)) list.push(u)
  } else {
    // Patrouillen abseits des Absprunggebiets. Keine weiteren Wellen pro
    // Bild erzeugen. Sie bewegen sich erst in der Nähe des Spielers.
    for (const [kind, x, z] of [
      ['Steinbock', 226, -172],
      ['Humvee', -243, 85],
      ['BTR80', 552, 12],
      ['Steinbock', -1025, 351],
      ['Humvee', 1209, -330],
      ['BTR80', -541, 562],
    ])
      spawnRoad(kind, { x, y: height(x, z), z }, true)
  }

  function clearControls() {
    p.air = false
    p.unten = false
    p.ebene = p.dachY = undefined
  }
  function nearby() {
    if (ctx.phase !== 'foot') return
    let closest = null,
      distance = Infinity
    for (const v of list) {
      const c = fuhrpark[v.kind],
        d = dist(p, v)
      if (v.hp <= 0 || abs(v.y - p.y) > 1.7 || d > c.length * 0.5 + 1.96 || d > distance) continue
      if (
        v.mode !== 'park' &&
        !(
          v.hostile &&
          !c.air &&
          !v.drop &&
          ((abs(v.speed) < 1.2 && v.hp <= 0.33 * v.maxHp) || v.stunnedUntil > ctx.time)
        )
      )
        continue
      if (!ctx.visible(vec(p, 1.2), vec(v, v.h * 0.49))) continue
      closest = v
      distance = d
    }
    return closest
  }
  function prompt() {
    if (current) return 'Aussteigen'
    const v = nearby()
    return v ? (v.hostile ? 'Übernehmen · ' : 'Einsteigen · ') + v.name : ''
  }
  function leave() {
    if (!current) return false
    const v = current,
      c = fuhrpark[v.kind]
    current = null
    const jump = c.air && v.y > height(v.x, v.z) + 8
    if (v.hp > 0) {
      changeMode(v, jump ? 'abandoned' : 'park')
      if (!jump) v.speed = v.lift = v.turn = 0
      v.role = driver(c)
      v.settling = c.air && !jump
      v.openFor = 1.4
      v.door = 1
    }
    let nearest
    const free = (x, z) => space.clear(x, z) && ctx.floor.valid(x, z)
    for (const side of [1, -1]) {
      const q = forward(v, v.yaw, -(c.exit || 0), side * (c.width * 0.5 + 1.15))
      if (jump || free(q.x, q.z)) {
        nearest = q
        break
      }
    }
    const q = nearest || space.place(v, free, c.width * 0.5 + 1, 72, 0.81) || v
    clearControls()
    Object.assign(p, { x: q.x, y: jump ? v.y + 1 : height(q.x, q.z), z: q.z })
    if (ctx.phase !== 'dead') ctx.phase = jump ? 'fall' : 'foot'
    ctx.dirty()
    return true
  }
  function interact() {
    if (current) return leave()
    const v = nearby()
    if (!v) return false
    const c = fuhrpark[v.kind]
    Object.assign(v, {
      mode: 'drive',
      hostile: false,
      role: driver(c),
      speed: 0,
      turn: 0,
      steer: 0,
      aim: v.yaw,
      elevation: 0,
      door: 1,
      openFor: 1,
      delay: 0,
      troops: false,
      stunnedUntil: 0,
    })
    current = v
    ctx.phase = 'vehicle'
    Object.assign(p, point(v), { yaw: v.yaw, pitch: 0 })
    clearControls()
    view.prepare(v)
    view.update(v, 0, true)
    ctx.dirty()
    return true
  }
  function seat() {
    const v = current
    if (!v) return false
    const c = fuhrpark[v.kind],
      roles = [driver(c), 'Schütze']
    if (c.seats.length) roles.push('Passagier')
    v.role = roles[(roles.indexOf(v.role) + 1) % roles.length]
    if (v.role !== 'Schütze') {
      p.yaw = v.yaw + (v.role === 'Passagier' && !c.hum ? PI / 2 : 0)
      p.pitch = 0
    }
    v.aim = p.yaw
    v.elevation = p.pitch
    ctx.toast(v.name + ' · ' + v.role)
    return true
  }
  function driveCamera() {
    if (!current) return false
    const { at, q } = view.optic(current)
    ctx.camera.position.copy(at)
    ctx.camera.quaternion.copy(q)
    return true
  }
  function orient(v, c, dt) {
    const slope = space.lean(v, c)
    v.pitch = approach(v.pitch, slope.pitch, dt * 1.75)
    v.bank = approach(v.bank, slope.bank, dt * 1.69)
  }
  function drive(v, c, dt) {
    const piloting = v.role === driver(c),
      keys = ctx.held
    const throttle = piloting ? clamp(+keys.has('KeyW') - keys.has('KeyS') - ctx.axis.y, -1, 1) : 0
    const steer = piloting ? clamp(+keys.has('KeyD') - keys.has('KeyA') + ctx.axis.x, -1, 1) : 0
    const lift = piloting ? +keys.has('Space') - +(keys.has('ControlLeft') || keys.has('ControlRight')) : 0
    const top = c.top * (v.hp < v.maxHp * 0.32 ? 0.52 : 1)
    v.speed = approach(v.speed, throttle * top * (throttle < 0 ? 0.52 : 1), dt * (throttle ? 5.7 : 8.4))
    v.steer = approach(v.steer, steer, dt * 4.2)
    v.turn = v.steer * (c.air ? 0.94 : c.tank ? 1.1 : clamp(v.speed * 0.41, -1.1, 1.1))
    const change = v.turn * dt
    const yaw = angle(v.yaw + change)
    const q = forward(v, yaw, v.speed * dt)
    if (c.air) {
      const y0 = height(v.x, v.z)
      v.lift = approach(v.lift, lift * 8.2, dt * 12)
      const free =
        ctx.floor.inside(q.x, q.z) &&
        space.obstacle(q.x, q.z, c.rotor) < v.y + 2.72 &&
        (v.y > height(q.x, q.z) + 3 || space.fits(q.x, q.z, yaw, c, v))
      if (free) {
        v.x = q.x
        v.z = q.z
      } else v.speed *= 0.29
      const ground = height(v.x, v.z)
      const roof = space.obstacle(v.x, v.z, c.rotor)
      const blocked = roof > ground + 2.7 || !space.fits(v.x, v.z, yaw, c, v)
      const lower = blocked ? max(ground + 3.5, roof + 1) : ground
      const y = v.y + v.lift * dt
      v.y = clamp(y, min(lower, max(v.y, ground)), max(ground + 260, lower))
      if (v.lift < 0 && y < lower) v.lift = 0
      if (y < lower && !blocked && v.y - y0 < 0.35) v.speed *= 0.84
      if (v.y - ground > 1.2) {
        v.pitch = approach(v.pitch, (-v.speed / top) * 0.13, dt * 0.65)
        v.bank = approach(v.bank, -v.turn * 0.23, dt * 0.84)
      } else orient(v, c, dt)
      v.yaw = yaw
    } else {
      if (space.fits(q.x, q.z, yaw, c, v)) {
        Object.assign(v, q, { yaw, y: height(q.x, q.z) })
      } else {
        v.speed = 0
        if (space.fits(v.x, v.z, yaw, c, v)) v.yaw = yaw
      }
      orient(v, c, dt)
    }
    Object.assign(p, point(v))
    const gun = v.role === 'Schütze'
    const arc = gun || v.role === 'Passagier' ? PI : c.air ? 1.14 : 1.52
    v.aim = p.yaw = angle(v.yaw + clamp(angle(p.yaw + change - v.yaw), -arc, arc))
    v.elevation = p.pitch = clamp(p.pitch, gun && !c.air ? -0.27 : -1.24, c.air ? 1.16 : 0.72)
    v.delay = max(0, v.delay - dt)
    if (ctx.phase !== 'vehicle' || !ctx.fire || v.delay || (!gun && !(piloting && c.air))) return
    // Das Fadenkreuz und der Schuss verwenden exakt dieselbe Optik.
    view.update(v, 0, true)
    const { at, dir } = view.optic(v)
    const heavy = !!c.tank
    ctx.shoot(at, dir, {
      damage: heavy ? 310 : c.air ? 89 : c.btr ? 76 : 48,
      range: heavy ? 1350 : 870,
      radius: heavy ? 7.8 : c.air ? 2.8 : c.btr ? 1.8 : 0,
      spread: heavy ? 0.0005 : 0.0026,
    })
    v.delay = heavy ? 1.72 : c.air ? 0.139 : 0.116
    v.recoil = 1
  }

  function changeMode(v, mode) {
    v.mode = mode
    v.age = 0
  }
  function road(v, c, dt) {
    const patrol = v.mode === 'patrol'
    const target = v.path[v.next]
    if (!target) {
      v.speed = v.turn = 0
      if (patrol) {
        v.sign *= -1
        v.next = v.sign > 0 ? 1 : v.path.length - 2
      } else if (v.mode === 'withdraw') v.remove = true
      else startDrop(v)
      return
    }
    const d = dist(target, v)
    const course = bearing(v, target)
    const yaw = angular(v.yaw, course + (v.sign < 0 ? PI : 0), dt * 1.87)
    const speed = approach(v.speed, (patrol ? 4.9 : 8.35) * v.sign, dt * 5.4)
    const step = min(d, abs(speed) * dt)
    const q = forward(v, course, step)
    if (space.fits(q.x, q.z, yaw, c, v) && !(ctx.phase === 'foot' && dist(p, q) < c.width * 0.58 + 1.45)) {
      v.blocked = 0
      v.turn = angle(yaw - v.yaw) / dt
      v.steer = clamp(v.turn * 0.76, -1, 1)
      Object.assign(v, q, { y: height(q.x, q.z), yaw, speed })
      if (step >= d - 0.008) v.next += v.sign
    } else {
      v.speed = v.turn = 0
      v.blocked = (v.blocked || 0) + dt
      if (v.blocked > 1.7) {
        if (patrol) {
          v.sign *= -1
          v.next += v.sign
          v.blocked = 0
        } else if (v.mode === 'route') startDrop(v)
        else v.remove = true
      }
    }
    orient(v, c, dt)
  }
  function arrival(v, c, dt) {
    const target = v.target,
      d = dist(v, target)
    const yaw = bearing(v, target)
    const step = min(d, dt * min(18, 2 + d * 0.79))
    if (d > 0.001) Object.assign(v, forward(v, yaw, step))
    v.speed = step / dt
    const goal = target.y + (v.rope ? 9.5 : 0)
    const desired = d > 1 ? max(goal + min(30, d * 0.63), space.obstacle(v.x, v.z, c.rotor) + 1) : goal
    v.y = approach(v.y, desired, dt * 6.58)
    v.pitch = approach(v.pitch, -v.speed * 0.006, dt * 0.3)
    if (d < 0.02 && abs(v.y - goal) < 0.02) {
      v.y = goal
      if (v.hostile) startDrop(v)
      else {
        changeMode(v, 'park')
        v.openFor = 2.5
        ctx.toast(v.name + ' gelandet · Zum Einsteigen ans Fahrzeug')
        ctx.dirty()
      }
    }
  }
  function cover(v, c, dt) {
    const d = dist(v, v.home)
    const bearingNow = bearing(v.home, v)
    const yaw = bearing(v, p)
    const radius = c.apache ? 55 : 44
    const desiredYaw = angular(v.yaw, yaw, dt * 1.37)
    const q = forward(v.home, bearingNow + dt * (c.apache ? 0.22 : -0.18), approach(d, radius, dt * 7.1))
    const altitude = max(space.obstacle(q.x, q.z, c.rotor) + 8, v.home.y + 28, height(q.x, q.z) + 23)
    v.y = approach(v.y, altitude, dt * 7.5)
    if (v.y >= space.obstacle(q.x, q.z, c.rotor) + 2.5) Object.assign(v, q)
    v.yaw = desiredYaw
    v.pitch = approach(v.pitch, -0.09, dt * 0.36)
    v.bank = approach(v.bank, c.apache ? 0.15 : -0.13, dt * 0.39)
    v.speed = 9
    if (v.age > (c.apache ? 43 : 15) || dist(v.home, p) > 240) changeMode(v, 'depart')
  }
  function depart(v, c, dt) {
    v.yaw = angular(v.yaw, bearing(v.home, v), dt * 0.96)
    v.speed = approach(v.speed, 23, dt * 5.1)
    v.bank = approach(v.bank, 0, dt * 0.55)
    v.pitch = approach(v.pitch, -0.15, dt * 0.59)
    v.y += dt * 5.2
    const q = forward(v, v.yaw, v.speed * dt)
    if (ctx.floor.inside(q.x, q.z)) Object.assign(v, q)
    else v.remove = true
    if (v.age > 14 || dist(v.home, v) > 310) v.remove = true
  }
  function deploy(v, c, dt) {
    v.drop.elapsed += dt
    // Ein Sitz ist erst nach dem Kontakt mit dem Boden frei.
    if (v.exited === (1 << (2 * c.seats.length)) - 1) {
      if (v.drop.after == null) v.drop.after = 0
      v.drop.mode = ''
      v.drop.after += dt
      if (v.drop.after < 0.83) return
      v.drop = null
      v.troops = false
      changeMode(v, c.air ? 'cover' : 'guard')
      ctx.dirty()
    }
  }
  // Zielerfassung, Nachführgeschwindigkeit, Schussfolge und Sichtprüfung
  // sind voneinander getrennt. Deckung unterbricht eine laufende Salve.
  function attack(v, c, dt) {
    const d = dist(v, p)
    const active = targetable(ctx.phase) && p.hp > 0 && d < (c.tank ? 200 : c.air ? 188 : 114)
    if (!active || departing(v) || (v.mode === 'arrival' && v.age < 3.5)) {
      v.delay = max(0.71, v.delay)
      return
    }
    const origin = vec(
      v,
      c.air ? (c.apache ? 0.91 : c.mi ? 0.79 : 0.51) : c.tank ? 1.95 : c.hum ? 2.56 : 2.04,
    )
    if (c.air) Object.assign(origin, forward(v, v.yaw, c.apache ? 1.24 : c.mi ? 5.42 : 5.89))
    const goal = vec(p, current ? current.h * 0.52 : 1.1)
    const yaw = bearing(origin, p),
      pitch = atan2(goal.y - origin.y, max(dist(origin, p), 0.01))
    v.aim = angular(v.aim, yaw, (c.tank ? 1.28 : 2.16) * dt)
    v.elevation = approach(v.elevation, pitch, 1.04 * dt)
    if (abs(angle(v.aim - yaw)) > 0.14 || abs(v.elevation - pitch) > 0.095 || (!c.air && pitch < -0.38))
      return
    if (c.apache && abs(angle(v.yaw - yaw)) > 1.72) return
    v.delay -= dt
    if (v.delay > 0) return
    const direction = goal.clone().sub(origin)
    const range = direction.length()
    if (!ctx.visible(origin, goal) || raycast(origin, direction.normalize(), range, v)) {
      v.delay = 0.36
      v.salvo = 0
      return
    }
    const chance = clamp((c.tank ? 0.46 : 0.42) - d * 0.0016 - (current?.speed > 5 ? 0.13 : 0), 0.11, 0.48)
    const hit = Math.random() < chance
    const to = goal.clone()
    if (!hit) {
      const miss = 1.35 + 2.6 * Math.random()
      const side = Math.random() < 0.5 ? miss : -miss
      to.x += cos(yaw) * side
      to.z += sin(yaw) * side
      to.y += Math.random() * 0.94
    }
    ctx.fx(origin, to, c.tank ? 'tank' : 'enemy')
    if (c.tank) ctx.fx(origin, to, 'explosion', true, 1.4)
    if (hit) ctx.hitPlayer(c.tank ? 17 : c.apache ? 6 : c.btr ? 6 : 4, v.name, origin)
    v.recoil = 1
    if (++v.salvo >= (c.tank ? 1 : c.apache ? 5 : 4)) {
      v.salvo = 0
      v.delay = (c.tank ? 4.8 : 3.25) + Math.random() * 0.81
    } else v.delay = c.apache ? 0.162 : 0.124
  }
  function ai(v, c, dt) {
    switch (v.mode) {
      case 'patrol':
      case 'route':
      case 'withdraw':
        road(v, c, dt)
        break
      case 'arrival':
        arrival(v, c, dt)
        break
      case 'deploy':
        deploy(v, c, dt)
        break
      case 'cover':
        cover(v, c, dt)
        break
      case 'depart':
        depart(v, c, dt)
        break
      case 'guard':
        if (v.age > 21 || dist(p, v.home) > 200) {
          v.next -= 2
          v.sign = -1
          changeMode(v, 'withdraw')
        }
        break
    }
    if (v.hostile) attack(v, c, dt)
  }

  function boom(v) {
    const at = vec(v, v.h * 0.41)
    ctx.fx(at, at, 'explosion', false, 3.9)
    v.speed = v.turn = v.lift = 0
    v.fall = null
    v.mode = 'wreck'
    v.wreckAge = 0
    ctx.dirty()
  }
  function damage(v, amount, at) {
    if (!(amount > 0) || !v || v.hp <= 0) return
    const c = fuhrpark[v.kind]
    const rotor = c.air && at && at.y > v.y + c.h && dist(at, v) < 13.2
    const armor = rotor ? 1.22 : c.tank ? 0.32 : c.btr ? 0.55 : c.air ? 0.76 : 0.84
    v.hp = max(0, v.hp - amount * (amount >= 95 ? 1 : armor))
    if (v.hp === 0) {
      v.hostile = false
      if (v.drop) v.drop.mode = ''
      if (current === v) {
        leave()
        ctx.toast(v.name + ' zerstört')
        ctx.hitPlayer(24, v.name, at)
      }
      const y0 = height(v.x, v.z)
      if (c.air && v.y > y0 + 1.7) {
        changeMode(v, 'crash')
        v.fall = { vy: min(v.lift, 0), vx: sin(v.yaw) * max(5, v.speed), vz: -cos(v.yaw) * max(5, v.speed) }
        ctx.fx(vec(v), vec(v, 1.7), 'explosion', false, 1.86)
      } else boom(v)
    }
    ctx.dirty()
  }
  function crash(v, dt) {
    if (v.fall) {
      const f = v.fall
      f.vy -= 9.81 * dt
      v.y += f.vy * dt
      v.x += f.vx * dt
      v.z += f.vz * dt
      v.yaw = angle(v.yaw + dt * (1.24 + v.age * 0.41))
      v.bank = approach(v.bank, -0.49, dt * 0.62)
      v.pitch = approach(v.pitch, -0.36, dt * 0.52)
      const floor = max(height(v.x, v.z), ctx.netz?.flaeche(v.x, v.z)?.y ?? -Infinity)
      if (v.y <= floor) {
        v.y = floor
        boom(v)
      }
    } else {
      v.wreckAge += dt
      if (v.wreckAge > 3.5) {
        v.drop = null
        v.troops = false
      }
      if (v.wreckAge > 88 && dist(v, p) > 40) v.remove = true
    }
  }
  // Gedrehte Rumpfbox statt Bildschirmdistanz. So treffen auch Schüsse aus
  // der Luft vom AC-130 und die bewegte Flugbahn eines angeschlagenen Helis.
  const box = new T.Box3(),
    ray = new T.Ray(),
    q = new T.Quaternion(),
    rot = new T.Euler(),
    hit = new V()
  function raycast(from, dir, limit = 1600, ignore = null) {
    let distance = limit,
      target = null
    for (const v of list) {
      if (v === current || v === ignore || !v.hp || dist(v, from) > distance + 16) continue
      const c = fuhrpark[v.kind]
      q.setFromEuler(rot.set(v.pitch, -v.yaw, v.bank, 'YXZ')).invert()
      ray.origin.copy(from).sub(v).applyQuaternion(q)
      ray.direction.copy(dir).applyQuaternion(q)
      box.min.set(-c.width * 0.5, c.air ? 0.47 : 0.11, -c.length * 0.55)
      box.max.set(c.width * 0.5, c.h, c.length * 0.45)
      if (ray.intersectBox(box, hit)) {
        const d = hit.distanceTo(ray.origin)
        if (d < distance) {
          target = v
          distance = d
        }
      }
      if (c.air) {
        // Der Mast und die Heckstrebe sind eigene Trefferzonen. Der leere
        // Raum zwischen den rotierenden Blättern bleibt durchlässig.
        const z = c.mi ? -0.11 : c.apache ? 0.18 : -1.93
        box.min.set(-0.55, c.h * 0.73, z - 0.59)
        box.max.set(0.55, c.mi ? 4.94 : c.apache ? 4.51 : 4.14, z + 0.59)
        if (ray.intersectBox(box, hit)) {
          const d = hit.distanceTo(ray.origin)
          if (d < distance) {
            target = v
            distance = d
          }
        }
        box.min.set(-0.41, c.h * 0.47, c.length * 0.4)
        box.max.set(0.41, c.mi ? 5.2 : 4.13, c.mi ? 12.82 : 8.81)
        if (ray.intersectBox(box, hit)) {
          const d = hit.distanceTo(ray.origin)
          if (d < distance) {
            target = v
            distance = d
          }
        }
      }
    }
    return target ? { target, distance } : null
  }

  function update(dt) {
    if (!(dt > 0)) return
    for (let i = list.length - 1; i >= 0; i--) {
      const v = list[i],
        c = fuhrpark[v.kind]
      if (v.mode === 'patrol' && dist(v, p) > 330) {
        // Schaltet auch den Ton einer zurückgelassenen Patrouille ab.
        view.update(v, dt)
        continue
      }
      v.age += dt
      v.recoil = max(0, v.recoil - dt * (c.tank ? 4 : 11))
      if (!v.hp) crash(v, dt)
      else if (current === v) {
        if (ctx.phase === 'vehicle') drive(v, c, dt)
        else v.speed = v.steer = v.lift = v.turn = 0
      } else if (v.mode === 'abandoned') {
        if (v.age > 1.2) damage(v, v.maxHp, vec(v))
      } else if (v.mode === 'park') {
        if (c.air && v.settling) {
          const floor = height(v.x, v.z)
          v.y = max(floor, v.y - dt * 2.1)
          v.settling = v.y > floor
        }
        if (v.age < 1 || v.settling) orient(v, c, dt)
      } else if (v.stunnedUntil > ctx.time) {
        v.speed = v.turn = v.steer = 0
        v.delay = max(0.9, v.delay)
      } else ai(v, c, dt)
      if (v.remove) {
        remove(v)
        continue
      }
      v.openFor = max(0, v.openFor - dt)
      v.door = approach(v.door, v.drop || v.openFor > 0 ? 1 : 0, dt * 1.3)
      const running = v.hp && (v.mode !== 'park' || v.settling)
      v.power = approach(v.power, running ? 1 : 0, dt * (v.fall ? 0.23 : c.air ? 0.78 : 2))
      view.update(v, dt, v === current)
    }
  }
  return {
    ready,
    list,
    update,
    save,
    raycast,
    damage,
    threats,
    reinforce,
    interact,
    seat,
    driveCamera,
    leave,
    prompt,
    insertion,
    invite,
    supply,
    contains,
    airborne,
    silence: view.stopAll,
    get current() {
      return current
    },
  }
}
