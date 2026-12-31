import { createGunship } from './bordstation.js'
import { createRemote } from './fernflug.js'
import { flugliste88 } from '../../werkhof-flug88.js'
import { bordmeldung, treffersignal } from '../../swiss-trefferbild.js'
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
const service = { trupp: 'UH-60 landen', bergung: 'Rückkehr zur Basis', fracht: 'Humvee absetzen' }
export const label = (mode) =>
  mode.name === 'Schnellabsetzen' ? 'Spieler abseilen' : service[mode.dienst] || mode.name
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
  const gun = createGunship(ctx, center),
    remote = createRemote(ctx, center, systems)
  let active = 'ac',
    groundPhase = 'foot',
    black = false,
    reply,
    ready = false
  const optics = { ac: true, reaper: true }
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
    reply = null
    ctx.fire = ctx.aim = ctx.tap = false
    if (id !== 'ac') remote.enter(id)
    focus(where)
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
    ctx.airSound?.silence()
    ready = false
    reply = null
    if (ctx.phase === 'ac130') ride()
    else ctx.phase = groundPhase === 'vehicle' && vehicles.current ? 'vehicle' : 'foot'
    ctx.fire = ctx.aim = ctx.tap = false
  }
  function feedback(text) {
    const art =
      {
        Abpraller: 'abpraller',
        'Antrieb aus': 'antrieb',
        'Geschütz aus': 'geschuetz',
        Zerstört: 'zerstoert',
      }[text] || 'treffer'
    const q = bordmeldung(reply && { ...reply, alter: ctx.time - reply.t }, art)
    if (q) {
      reply = { ...q, t: ctx.time }
      ctx.airSound?.cue('bord_' + art)
    }
  }
  function next(i) {
    current().next(i)
  }
  function rotate(dx, dy) {
    current().rotate(dx, dy)
  }
  function command(code) {
    if (!air()) return false
    const number = Number(code.match(/^Digit([1-7])$/)?.[1])
    if (number) select(flugliste88[number - 1])
    else if (code === 'KeyB' || code === 'KeyQ') next()
    else if (code === 'KeyR') {
      optics[active] = !optics[active]
      ctx.airSound?.cue('camera')
    } else if (code === 'KeyV') {
      black = !black
      optics[active] = true
      ctx.airSound?.cue('camera')
    } else if (code === 'KeyF' || code === 'KeyE') end()
    else if (code === 'KeyM' && active === 'ac') gun.zoom()
    else if (code === 'KeyG' && active === 'ac') gun.flare()
    else if (code === 'KeyK') current().auto()
    else if (code === 'KeyI') current().track()
    else if (code === 'Space') current().outside()
    else return false
    return true
  }
  function draw(g, w, h) {
    if (!air()) return
    if (active === 'ac') gun.draw(g, w, h, optics.ac)
    else remote.draw?.(g, w, h, !!optics[active])
    if (reply && ctx.time - reply.t < reply.dauer)
      treffersignal(g, { ...reply, alter: ctx.time - reply.t }, clamp(h * 0.021, 12, 21), w, h)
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
      ctx.toast('Schirm offen · Mit WASD lenken')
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
      ctx.toast(p.dachY !== undefined ? 'Dach erreicht · B zum Abseilen' : 'Gelandet · Tab öffnet das Tablet')
      ctx.dirty()
    }
  }
  function update(dt) {
    if (!air() && ready) {
      current().leave()
      ready = false
      ctx.airSound?.silence()
    }
    gun.update(dt, air() && active === 'ac')
    remote.update(dt, air() && active !== 'ac')
    if (air()) ctx.airSound?.update(active, current().camera, active === 'ac' ? gun.spin : 0)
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
    mode,
    center,
    command,
    feedback,
    draw,
    zoom(n) {
      if (air() && active === 'ac') gun.zoom(n)
    },
    get infrared() {
      return air() && !current().external && !!optics[active]
    },
    get inverted() {
      return black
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
