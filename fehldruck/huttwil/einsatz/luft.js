import { flotte87, hofLadung } from '../../werkhof-flotte87.js'
import { clamp, dist } from './auftraege.js'
const { sin, cos, PI } = Math
const T = globalThis.THREE
export const systems = {
  ac: {
    name: 'AC-130',
    hoehe: 195,
    fov: 43,
    tempo: 50,
    modi: [
      { name: '25 mm', ...hofLadung.minigun },
      { name: '40 mm', takt: 0.24, ...hofLadung.spreng },
      { name: '105 mm', takt: 0.82, ...hofLadung.schwer },
    ],
  },
  predator: {
    name: 'MQ-1 Predator',
    hoehe: 145,
    fov: 32,
    tempo: 38,
    modi: [{ name: 'Hellfire', takt: 0.73, ...hofLadung.predator }],
  },
  ...flotte87,
}
const service = { trupp: 'UH-60 landen', bergung: 'Rückkehr zur Basis', fracht: 'Humvee absetzen' }
export const label = (mode) => service[mode.dienst] || mode.name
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
  let active = 'ac',
    index = 0,
    lock = 0,
    thermal = false,
    orbit = 0,
    groundPhase = 'foot'
  const center = { x: 0, z: 0 },
    reticle = new T.Vector3(),
    dir = new T.Vector3()
  let rideTime = 0,
    vertical = 0,
    heading = 0,
    baseY = 0
  const air = () => ctx.phase === 'support' || ctx.phase === 'ac130'
  const mode = () => systems[active].modi[index]
  function select(id, point) {
    if (!Object.hasOwn(systems, id)) return false
    if (!['foot', 'vehicle', 'ac130', 'support'].includes(ctx.phase) || ctx.haken.fahrt || ctx.lift)
      return false
    if (!air()) {
      groundPhase = ctx.phase
      ctx.phase = 'support'
      focus(point || p)
    } else if (point) focus(point)
    active = id
    index = 0
    lock = 0
    ctx.fire = false
    ctx.aim = false
    thermal = id === 'ac' || id === 'predator'
    return true
  }
  function focus(q) {
    center.x = q.x
    center.z = q.z
  }
  function begin() {
    ctx.phase = 'ac130'
    orbit = 0.4
    select('ac', missions.entry())
  }
  function end() {
    if (ctx.phase === 'ac130') ride()
    else if (ctx.phase === 'support')
      ctx.phase = groundPhase === 'vehicle' && vehicles.current ? 'vehicle' : 'foot'
    ctx.fire = ctx.aim = false
  }
  function next(i = (index + 1) % systems[active].modi.length) {
    if (i < systems[active].modi.length) {
      index = i
      lock = 0
    }
  }
  function rotate(dx, dz) {
    const gain = (systems[active].hoehe * 0.0016) / (ctx.aim ? 3 : 1)
    center.x = clamp(center.x + (cos(orbit) * dx - sin(orbit) * dz) * gain, -3194, 2794)
    center.z = clamp(center.z + (sin(orbit) * dx + cos(orbit) * dz) * gain, -2394, 2794)
  }
  function serviceDrop(type) {
    const { x, z } = center
    if (type === 'bergung') {
      if (!missions.spawn()) {
        ctx.toast('Zuerst einen Posten sichern')
        return
      }
      end()
      ctx.travel(missions.spawn())
      return
    }
    const pos = type === 'trupp' ? vehicles.invite(x, z) : vehicles.supply('Humvee', x, z)
    if (pos) {
      missions.waypoint({ ...pos, name: type === 'trupp' ? 'Landeplatz' : 'Humvee' })
      ctx.toast(type === 'trupp' ? 'Black Hawk im Anflug' : 'Humvee steht bereit')
    } else ctx.toast('Kein Platz · freie Fläche wählen')
  }
  function sensor(dt) {
    const system = systems[active]
    const speed = (dt * system.tempo) / (system.hoehe * 0.0016)
    rotate(ctx.move.x * speed, -ctx.move.y * speed)
    if (active === 'ac') orbit += dt * 0.019
    const { x, z } = center,
      y = ctx.height(x, z),
      h = system.hoehe
    reticle.set(x, y, z)
    camera.position.set(x - sin(orbit) * h * 0.4, y + h, z + cos(orbit) * h * 0.4)
    camera.lookAt(reticle)
    ctx.fov(system.fov / (ctx.aim ? 3 : 1))
    if (ctx.fire && ctx.time >= lock) {
      const m = mode()
      lock = ctx.time + (m.takt || 0.2)
      if (m.dienst) {
        ctx.fire = false
        serviceDrop(m.dienst)
        return
      }
      camera.getWorldDirection(dir)
      ctx.shoot(camera.position, dir, { damage: m.kraft, radius: m.radius, range: h * 2.5 })
    }
  }
  function ride() {
    ctx.haken.reset()
    const q = missions.entry()
    focus(q)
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
    if (air()) sensor(dt)
    else if (ctx.phase === 'ride') inFlight(dt)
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
    thermal: () => (thermal = !thermal),
    get infrared() {
      return air() && thermal
    },
    get active() {
      return active
    },
    get index() {
      return index
    },
  }
}
