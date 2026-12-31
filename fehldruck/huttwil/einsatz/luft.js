import { createGunship } from './bordstation.js'
import { createRemote } from './fernflug.js'
import { flugtext } from '../../werkhof-hud80.js'
import { flugtafel88 } from '../../werkhof-flugkarte88.js'
import { flugliste88, instandsetzen88 } from '../../werkhof-flug88.js'
import { bordmeldung } from '../../swiss-trefferbild.js'
import { luftEingabe, bordstaub88, flugquittung88 } from '../../werkhof-luft.js'
import { createAirspace, bordName } from './luftraum.js'
import { flotte87, hofLadung } from '../../werkhof-flotte87.js'
import { clamp } from './auftraege.js'
const { sin, cos, PI } = Math
const T = globalThis.THREE
export const systems = {
  ac: {
    name: 'AC-130',
    hoehe: 340,
    fov: 53,
    tempo: 50,
    modi: [
      { name: '25 mm', ...hofLadung.minigun },
      { name: '40 mm', takt: 0.18, ...hofLadung.spreng },
      { name: '105 mm', takt: 4, ...hofLadung.schwer },
    ],
  },
  predator: {
    name: 'MQ-1 Predator',
    hoehe: 145,
    fov: 32,
    tempo: 38,
    modi: [{ name: 'Hellfire', takt: 2, ...hofLadung.predator }],
  },
  ...flotte87,
}
export const label = bordName
// Ein Blick durch den offenen Seitenausstieg, danach wechseln die Gurte mit in die Egoansicht.
function canopy(camera) {
  const rig = new T.Group(),
    cloth = new T.MeshBasicMaterial({ color: 0x5e6944, side: T.DoubleSide })
  const web = new T.MeshBasicMaterial({ color: 0x333830 })
  const line = new T.MeshBasicMaterial({ color: 0xe0d8bd })
  for (const side of [-1, 1]) {
    const strap = new T.Mesh(new T.BoxGeometry(0.036, 0.6, 0.012), web)
    strap.position.set(side * 0.37, 0.12, -0.39)
    strap.rotation.z = -side * 0.24
    rig.add(strap)
    for (let i = 0; i < 5; i++) {
      const a = new T.Vector3(side * 0.44, 0.395, -0.39),
        b = new T.Vector3(side * (0.5 + i * 0.66), 3.55 - i * i * 0.055, -1)
      const c = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, a.distanceTo(b), 4), line)
      c.position.copy(a).lerp(b, 0.5)
      c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize())
      rig.add(c)
    }
  }
  for (let i = -5; i <= 5; i++) {
    const m = new T.Mesh(new T.BoxGeometry(0.59, 0.28, 2), i === 0 ? web : cloth)
    m.position.set(i * 0.57, 3.56 - i * i * 0.035, -0.26)
    m.rotation.z = -i * 0.12
    rig.add(m)
  }
  rig.visible = false
  camera.add(rig)
  return rig
}
export function createAir(ctx) {
  const { camera, player: p, vehicles, missions } = ctx
  const harness = canopy(camera)
  const air = () => ctx.phase === 'support' || ctx.phase === 'ac130'
  const center = { x: 0, z: 0 }
  const world = createAirspace(ctx)
  let impacts = 0
  const gun = createGunship(ctx, center, world),
    remote = createRemote(ctx, center, systems, world)
  let active = 'ac',
    groundPhase = 'foot',
    pending = null,
    ready = false
  const current = () => (active === 'ac' ? gun : remote)
  const mode = () => systems[active].modi[current().index]
  let rideTime = 0,
    vertical = 0,
    heading = 0,
    baseY = 0
  function select(id, point) {
    if (
      !Object.hasOwn(systems, id) ||
      !['foot', 'vehicle', 'ac130', 'support'].includes(ctx.phase) ||
      ctx.haken.fahrt ||
      ctx.lift ||
      ctx.arsenal?.remote
    )
      return false
    const switching = air() && ready
    const where = point || (switching ? { ...center } : (missions.story ? missions.objective() : null) || p)
    if (!air()) {
      groundPhase = ctx.phase
      ctx.phase = 'support'
    }
    if (switching && id === active) {
      if (point) focus(point)
      return true
    }
    if (switching) current().leave()
    ready = true
    active = id
    pending = null
    ctx.fire = ctx.aim = ctx.tap = false
    // Wie im Werkhof bleiben Position und Ziel beim Umschalten erhalten.
    // Eine ausdrückliche Kartenwahl gibt der Plattform einen neuen Auftrag.
    const destination = switching && !point && world.hof.systeme[id] ? null : where
    if (id === 'ac') gun.focus(destination)
    else remote.enter(id, destination)
    ctx.airSound?.cue('camera')
    return true
  }
  function focus(q) {
    current().focus(q)
  }
  function begin() {
    ctx.phase = 'ac130'
    select('ac', missions.entry())
  }
  function end() {
    if (!air()) return
    current().leave()
    ctx.airSound?.cue('camera')
    ctx.airSound?.silence()
    ready = false
    pending = null
    if (ctx.phase === 'ac130') ride()
    else ctx.phase = groundPhase === 'vehicle' && vehicles.current ? 'vehicle' : 'foot'
    ctx.fire = ctx.aim = ctx.tap = false
  }
  function feedback(text, kills = 0, wreck = false, platform = active) {
    const art =
      {
        Abpraller: 'abpraller',
        'Antrieb aus': 'antrieb',
        'Geschütz aus': 'geschuetz',
        Zerstört: 'zerstoert',
      }[text] || 'treffer'
    flugquittung88(world.hof, platform, bordmeldung(null, art), kills, wreck, world.emit)
  }
  function next(i) {
    current().next(i)
  }
  // Das unveränderte Paket der FEHLDRUCK-Steuerung wird genau einmal
  // verbraucht. dx/dy sind bereits Radiant, inklusive Touch, Gyro und Zoom.
  function input(i) {
    if (!air()) return false
    if (i.cancel || i.use) {
      end()
      return true
    }
    const id = flugliste88[i.flug88 - 1]
    if (id && !i.inputLocked && id !== active && select(id)) {
      pending = {}
      return true
    }
    pending = i
    return true
  }
  function queue(i) {
    pending = { ...pending, ...i }
  }
  function rotate(dx, dy) {
    queue({ dx: (pending?.dx || 0) + dx * 0.0021, dy: (pending?.dy || 0) - dy * 0.0021 })
  }
  function zoom(n = 0) {
    if (air() && active === 'ac') queue(n ? { zoomStep: n } : { zoomCycle: true })
  }
  // Einzelbefehle für die integrierte Werkstatt und für die automatischen
  // Flugproben. Die Eingaben im Spiel laufen über input().
  function command(code) {
    if (!air()) return false
    const number = Number(code.match(/^Digit([1-7])$/)?.[1])
    if (number) select(flugliste88[number - 1])
    else if (code === 'KeyB' || code === 'KeyQ') next()
    else if (code === 'KeyF' || code === 'KeyE') end()
    else if (code === 'KeyM' && active === 'ac') zoom()
    else if (code === 'KeyG' && active === 'ac') queue({ flare: true })
    else {
      const key = { KeyK: 'koppeln', KeyI: 'inspect', KeyR: 'reload', KeyV: 'melee', Space: 'jump' }[code]
      if (!key) return false
      luftEingabe(world.s, { [key]: true }, world.emit)
    }
    return true
  }
  function draw(g, w, h, project, text) {
    if (air()) world.draw(g, w, h, project, text)
  }
  function panel(host, karte) {
    if (!air()) return
    const { anzeigen } = flugtafel88(host, () => world.s, world.emit, {
      prefix: 'op',
      karte,
      wartung: instandsetzen88,
      update: () => anzeigen(),
      wechsel: (_, id) => select(id),
    })
    anzeigen()
  }
  function ride() {
    ctx.haken.reset()
    const q = missions.entry()
    center.x = q.x
    center.z = q.z
    ctx.phase = 'ride'
    rideTime = 0
    heading = 0
    baseY = ctx.height(q.x, q.z) + 155
    Object.assign(p, { yaw: PI / 2, pitch: -0.53, air: true, unten: false, ebene: undefined })
    inFlight(0)
  }
  function inFlight(dt) {
    // Langsamer Bogen um die Zone. Der gewählte Posten bleibt an Steuerbord.
    rideTime += dt
    const turn = rideTime * 0.157
    p.yaw += turn - heading
    heading = turn
    const x = center.x - 72 * cos(heading),
      z = center.z - 72 * sin(heading),
      y = baseY + sin(rideTime * 1.8) * 0.26
    vehicles.insertion(x, y, z, heading)
    p.x = x + cos(heading) * 0.3 + sin(heading) * 2.02
    p.z = z + sin(heading) * 0.3 - cos(heading) * 2.02
    p.y = y + 0.37
    camera.position.set(p.x, y + 2.05, p.z)
    camera.rotation.set(p.pitch, -p.yaw, 0.015 * sin(rideTime * 1.15), 'YXZ')
    ctx.fov(84)
  }
  function jump() {
    if (ctx.phase === 'ride') {
      vehicles.insertion(null)
      ctx.phase = 'fall'
      vertical = 3
      p.x += cos(heading) * 2.2
      p.z += sin(heading) * 2.2
      p.pitch = -0.86
    } else if (ctx.phase === 'fall') {
      ctx.phase = 'chute'
      vertical = 6
      ctx.toast(ctx.mobile ? 'Schirm offen · Mit dem Stick lenken' : 'Schirm offen · Mit WASD lenken')
    }
  }
  function descend(dt) {
    p.air = true
    const chute = ctx.phase === 'chute'
    vertical = chute ? 6 : Math.min(41, vertical + dt * 16)
    const speed = chute ? 13 : 8
    const front = clamp(ctx.move.y + (chute ? 0.22 : 0.5), -1, 1)
    const dx = (sin(p.yaw) * front + cos(p.yaw) * ctx.move.x) * dt * speed
    const dz = (-cos(p.yaw) * front + sin(p.yaw) * ctx.move.x) * dt * speed
    if (ctx.floor.inside(p.x + dx, p.z + dz)) {
      p.x += dx
      p.z += dz
    }
    p.y -= vertical * dt
    const roof = ctx.netz.stand(p.x, p.z)
    const top = Math.max(ctx.height(p.x, p.z), ctx.netz.flaeche(p.x, p.z)?.y ?? -Infinity)
    if (!chute && p.y - top < 38) jump()
    if (p.y <= top + 0.12) {
      vertical = 0
      if (roof && Math.abs(roof.y - top) < 0.3) p.dachY = roof.y
      else ctx.clearGround(p)
      ctx.phase = 'foot'
      p.air = false
      p.pitch = -0.12
      p.y = ctx.floor.stand(p)
      ctx.shieldUntil = ctx.time + 5
      ctx.toast(
        p.dachY !== undefined
          ? ctx.mobile
            ? 'Dach erreicht · Abseilen über die Aktionstaste'
            : 'Dach erreicht · L zum Abseilen'
          : ctx.mobile
            ? 'Gelandet · Karte im Tablet'
            : 'Gelandet · Tab öffnet das Tablet',
      )
      ctx.dirty()
    }
  }
  function update(dt) {
    if (!air() && ready) {
      current().leave()
      ready = false
      ctx.airSound?.silence()
    }
    const i = pending || {}
    pending = null
    const controls = { fire: ctx.fire, aim: ctx.aim, x: ctx.move.x, z: ctx.move.y, ...i }
    world.defense(dt)
    gun.update(dt, air() && active === 'ac', controls)
    remote.update(dt, air() && active !== 'ac', controls)
    if (ctx.phase === 'ride') inFlight(dt)
    else if (ctx.phase === 'fall' || ctx.phase === 'chute') descend(dt)
    harness.visible = ctx.phase === 'chute'
    if (harness.visible) {
      harness.rotation.x = -p.pitch * 0.8
      harness.rotation.z = sin(ctx.time * 2) * 0.025
      harness.scale.x = Math.min(1, camera.aspect * 0.62)
    }
  }
  return {
    harness,
    panel,
    get headline() {
      return air() ? flugtext(world.hof.luft, ctx.mobile, world.hof.schwarz) : ''
    },
    select,
    air,
    begin,
    end,
    next,
    rotate,
    focus,
    ride,
    jump,
    update,
    render: remote.render,
    mode,
    center,
    command,
    feedback,
    dust(pos, v, key) {
      bordstaub88(world.hof, pos, v, key, ++impacts)
    },
    draw,
    zoom,
    input,
    hof: world.hof,
    get enemies() {
      return world.s.enemies
    },
    get state() {
      return world.hof.luft
    },
    get infrared() {
      return air() && !current().external && !!world.hof.luft?.waerme
    },
    get inverted() {
      return world.hof.schwarz
    },
    get external() {
      return !!current().external
    },
    get guided() {
      return active !== 'ac' && !!remote.guided
    },
    get contacts() {
      return current().contacts ?? []
    },
    get status() {
      return current().status()
    },
    get active() {
      return active
    },
    get index() {
      return current().index
    },
    get gun() {
      return gun.state
    },
  }
}
