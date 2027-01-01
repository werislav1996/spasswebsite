// Animationen für die fünf Werkstattmodelle und den AH-64 aus dem Werkhof.
import { waermeWagen, waermePerson } from '../../swiss-waerme.js'
import { helikopter } from '../../werkhof-flugmodell88.js'
import { createCrew, soldier } from './crew.js'
import { bison } from './bison.js'
import { loadModel, fahrzeuglager, fuhrpark, sichtweite } from './fahrzeuge-modelle.js'
import { nebelgrenze } from './flugsicht.js'
import { dist, angle } from './fahrzeuge-raum.js'
import { motoren } from './fahrzeuge-ton.js'
const T = globalThis.THREE,
  V = T.Vector3
const { sin, cos, PI, abs, min } = Math
const tau = 2 * PI
const box = new T.BoxGeometry(),
  ring = new T.TorusGeometry(0.143, 0.014, 7, 24)
const tread = new T.BoxGeometry(0.52, 0.07, 0.157),
  puff = new T.IcosahedronGeometry(1, 0)
const graphite = new T.MeshStandardMaterial({ color: 0x353935, roughness: 0.92 })
const paint = new T.MeshStandardMaterial({ color: 0x596345, roughness: 0.89 })
const glass = new T.MeshStandardMaterial({ color: 0x213039, roughness: 0.37 })
const dark = new T.MeshStandardMaterial({ color: 0x191d1e, roughness: 0.81 })
const fume = new T.MeshBasicMaterial({ transparent: true, opacity: 0.7, depthWrite: false })
const shadowGeo = new T.CircleGeometry(1, 16)
const shade = new T.MeshBasicMaterial({
  color: 0x11120f,
  transparent: true,
  opacity: 0.37,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -2,
})
const amber = new T.MeshBasicMaterial({ color: 0xffb739 })
const axisRight = new V(1, 0, 0),
  axisTail = new V(-0.993, -0.116, 0).normalize()
function bar(parent, x, y, z, a, b, d, mat = graphite) {
  const m = new T.Mesh(box, mat)
  m.position.set(x, y, z)
  m.scale.set(a, b, d)
  parent.add(m)
  return m
}
// Schwenkbare Optik für die bewaffneten Varianten der Transporthelikopter.
// Die Gondel sitzt unter der Nase, vor dem Kabinenboden und über dem Radstand.
function noseMount(body, c) {
  const mount = new T.Group()
  const y = c.mi ? 0.79 : 0.51,
    z = c.mi ? -5.42 : -5.89
  bar(body, 0, y + 0.23, z, 0.36, 0.39, 0.35, dark)
  mount.position.set(0, y, z)
  body.add(mount)
  bar(mount, 0, 0, 0, 0.42, 0.31, 0.46, graphite)
  bar(mount, 0.095, 0.026, -0.242, 0.15, 0.14, 0.041, glass)
  bar(mount, -0.09, -0.03, -0.64, 0.072, 0.078, 1.16, dark)
  bar(mount, -0.09, -0.03, -1.12, 0.103, 0.11, 0.15, graphite)
  return mount
}
function cockpit(body, c) {
  const wheel = new T.Group(),
    [x, y, z] = c.front
  body.add(wheel)
  wheel.position.set(x, y - 0.241, z - (c.hum ? 0.282 : 0.237))
  wheel.rotation.x = -0.34
  wheel.add(new T.Mesh(ring, dark))
  for (const a of [0, PI, -PI / 2])
    bar(wheel, 0.071 * cos(a), 0.071 * sin(a), 0, 0.14, 0.036, 0.026).rotation.z = a
  bar(wheel, 0, 0, 0.012, 0.143, 0.093, 0.06, dark)
  bar(wheel, 0, 0.141, 0.008, 0.037, 0.02, 0.031, amber)
  return wheel
}
// Die Kettenglieder folgen den Rollen des K-71 auf zwei geschlossenen Bahnen.
// Einmal beim Laden abtasten, auch wenn mehrere Panzer in Sicht kommen.
function trackPath() {
  const chain = []
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 16; i++) {
      const a = (PI * i) / 16
      chain.push(new V(0, 0.708 - s * 0.352 * cos(a), s * (3.02 + 0.352 * sin(a))))
    }
    if (s < 0) chain.push(new V(0, 0.054, -2.265), new V(0, 0.054, 2.265))
  }
  const route = new T.CurvePath()
  chain.forEach((v, i) => route.add(new T.LineCurve3(v, chain[(i + 1) % chain.length])))
  const total = route.getLength()
  const samples = Array.from({ length: 840 }, (_, i) => {
    const p = route.getPoint(i / 840),
      dir = route.getPoint((i / 840 + 0.001) % 1).sub(p)
    return { y: p.y, z: p.z, pitch: -Math.atan2(dir.y, dir.z) }
  })
  return { total, samples }
}
const { total, samples } = trackPath()
function tracks(body) {
  const obj = new T.Object3D(),
    pos = [0, 0]
  const belt = new T.InstancedMesh(tread, graphite, 168)
  body.add(belt)
  function move(dt, speed, turn) {
    for (let j = 0; j < 2; j++) {
      const side = j ? 1 : -1
      pos[j] = (pos[j] + (dt * (speed - turn * side * 1.42)) / total) % 1
      for (let i = 0; i < 84; i++) {
        const u = (i / 84 - pos[j] + 2) % 1
        const p = samples[Math.floor(u * samples.length)]
        obj.position.set(1.426 * side, p.y, p.z)
        obj.rotation.x = p.pitch
        obj.updateMatrix()
        belt.setMatrixAt(84 * j + i, obj.matrix)
      }
    }
    belt.instanceMatrix.needsUpdate = true
  }
  move(0, 0, 0)
  return move
}
// Fernsilhouette überbrückt auch die asynchrone Ladezeit.
function silhouette(c) {
  const body = new T.Group()
  const w = c.width,
    h = c.h,
    l = c.length
  if (c.air) {
    bar(body, 0, h * 0.56, -l * 0.09, w, h * 0.59, l * 0.72, paint)
    bar(body, 0, h * 0.62, -l * 0.44, w * 0.86, h * 0.37, 0.96, glass)
    bar(body, 0, h * 0.68, l * 0.56, 0.47, 0.46, l * 0.83, paint)
    bar(body, 0, h * 0.85, l * 0.95, 0.38, h * 0.43, 0.72, paint)
    const rotor = bar(body, 0, h * 1.08, 0, c.rotor * 2, 0.074, 0.36, dark)
    rotor.name = 'Rotor'
  } else {
    bar(body, 0, h * 0.45, 0, w, h * 0.53, l, paint)
    bar(body, 0, h * 0.73, -0.19, w * 0.81, h * 0.24, l * 0.49, paint)
    bar(body, 0, h * 0.75, -l * 0.274, w * 0.81, h * 0.17, 0.12, glass)
    bar(body, 0, h * 0.88, -l * 0.37, 0.19, 0.13, l * 0.62, dark)
    for (const s of [-1, 1]) bar(body, w * 0.41 * s, 0.33, 0, 0.42, 0.62, l * 0.89, dark)
  }
  return body
}
function smoke() {
  const count = 11,
    mesh = new T.InstancedMesh(puff, fume, count),
    m = new T.Object3D(),
    tint = new T.Color()
  mesh.frustumCulled = false
  function update(t, pos, wreck) {
    for (let i = 0; i < count; i++) {
      const f = (t * 0.41 + i / count) % 1
      m.position.copy(pos)
      m.position.x += f * f * 1.91 + 0.28 * sin(i + f * 9)
      m.position.z += f * 0.73 + 0.33 * cos(i + f * 5)
      m.position.y += f * (wreck ? 6 : 3.4)
      m.scale.setScalar((wreck ? 0.46 : 0.23) * (1 + f * 2.81) * min(1, (1 - f) * 6))
      m.rotation.set(i + f, i + 2 * f, 0)
      m.updateMatrix()
      mesh.setMatrixAt(i, m.matrix)
      tint.setHex(wreck && f < 0.19 ? (i % 2 ? 0xfe6516 : 0xffae31) : wreck ? 0x2d2c2c : 0x776d62)
      tint.multiplyScalar(0.65 + f * 0.74)
      mesh.setColorAt(i, tint)
    }
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
  }
  return { mesh, update }
}

export function werkstatt(ctx, release) {
  const actors = new Map(),
    sound = motoren(ctx)
  const lager = ctx.renderer ? fahrzeuglager(ctx) : null
  const load = lager?.load ?? loadModel
  const modelReady = (id) => !lager || lager.ready(id)
  let cargo,
    disposed = false
  // Auch ein bereits abgesetzter Trupp oder ein entfernter Wagen kann
  // die letzte benutzte Kopie einer dieser gemeinsamen Formen sein.
  const gemeinsam = new Set([box, ring, tread, puff, shadowGeo, graphite, paint, glass, dark, fume, shade, amber])
  function besatzung(node) {
    node.traverse((o) => {
      if (!o.isMesh) return
      gemeinsam.add(o.geometry)
      gemeinsam.add(o.material)
    })
  }
  // Für den Werkhof-Shader liegen die Wärmequellen in Fahrzeugkoordinaten.
  // Nur die Motorlage stammt aus der individuellen GLB-Vermessung.
  const thermik = { hof: true, t: 0 }
  function temperatur(a, v, show) {
    const t = ctx.time,
      c = a.c
    if (v.recoil > (a.ruecklauf || 0)) a.ausgeloest = t
    a.ruecklauf = v.recoil
    if (!v.hp || v.antriebsausfall) a.motorAus ??= t - v.wreckAge
    else a.motorAus = undefined
    const view =
      ctx.flight?.infrared || ctx.vehicleIR || (ctx.phase === 'foot' && ctx.arsenal?.status?.thermal)
    const ir = !!(
      show &&
      view &&
      !ctx.arsenal?.obscured?.(ctx.camera.position, { x: v.x, y: v.y + c.h * 0.57, z: v.z })
    )
    if (!ir && !a.root.userData.ir && !a.team?.node.userData.ir && !a.gunner?.node.userData.ir) return
    if (!a.waerme) {
      a.waerme = waermeWagen(a.root, {
        glb: !c.apache,
        w: c.width,
        d: c.length,
        h: c.h,
        motor85: [-c.smoke[2] / c.length, c.air ? 0.27 : 0.23, c.smoke[1], c.air ? 1.01 : 0.87],
      })
    }
    thermik.t = t
    a.waerme.zeige(
      {
        x: v.x,
        y: v.y,
        z: v.z,
        hp: v.hp,
        yaw: v.yaw,
        turret: v.aim,
        speed: v.speed,
        kind: c.air ? 'heli' : c.tank ? 'tank' : c.btr ? 'apc' : 'car',
        hit: t - v.wreckAge,
        motorAus85: a.motorAus,
        antriebsausfall: v.antriebsausfall,
        ausgeloest: a.ausgeloest,
      },
      thermik,
      ir,
    )
    if (a.gunner) waermePerson(a.gunner.node, ir, v, t)
    if (a.team) waermePerson(a.team.node, ir, v, t)
  }
  function add(v) {
    const c = fuhrpark[v.kind],
      root = new T.Group(),
      proxy = silhouette(c)
    root.name = v.id
    root.visible = false
    const shadeNode = new T.Mesh(shadowGeo, shade)
    shadeNode.visible = false
    shadeNode.scale.set(c.width * 0.65, c.length * 0.56, 1)
    root.add(proxy)
    ctx.scene.add(root, shadeNode)
    const a = { root, proxy, shade: shadeNode, angle: 0, c }
    actors.set(v, a)
    if (c.apache && ctx.model.kit) {
      const body = new T.Group()
      root.add(body)
      body.position.y = 1.83
      a.rotate = helikopter(ctx.model.kit, body, 'apache')
      ctx.model.kit.finish()
      a.body = body
    }
    return a
  }
  async function build(a, v) {
    if (a.body || a.c.apache) return
    if (a.loading) return a.loading
    a.loading = load(v.kind)
      .then(({ body, materials, doors }) => {
        if (actors.get(v) !== a) {
          for (const m of materials.values()) m.dispose()
          return
        }
        // Auch bei bereits aktiver Infrarotkamera das nachgeladene
        // Modell beim nächsten Takt mit seinen neuen Netzen erfassen.
        a.waerme?.zeige(v, thermik, false)
        body.visible = false
        a.root.add(body)
        const get = (name) => body.getObjectByName(name)
        const c = a.c
        Object.assign(a, {
          body,
          materials,
          doors,
          main: get('MainRotor'),
          tail: get('TailRotor'),
          wheels: body.children.filter((n) => n.name.startsWith('Wheel')),
          turret: get('Turret'),
          mount: get('Mount'),
        })
        if (a.mount) a.mountRest = a.mount.position.z
        if (c.air) a.nose = noseMount(body, c)
        if (v.bison) bison(ctx.model.kit, a)
        if (c.tank) a.tracks = tracks(body)
        if (c.btr || c.hum) a.wheel = cockpit(body, c)
        if (c.hum) {
          a.gunner = soldier(a.turret)
          besatzung(a.gunner.node)
          a.gunner.node.position.set(0, -0.72, 0.056)
          a.gunner.node.scale.setScalar(0.94)
          a.gunner.pose(0, 0, 0, 0, 0, 0, true)
        }
      })
      .catch((err) => {
        if (disposed || actors.get(v) !== a) return
        console.warn('Fahrzeugmodell', v.kind, err)
        ctx.toast('Modell fehlt · ' + v.name + ' wird vereinfacht gezeigt')
      })
    return a.loading
  }
  function destroy(v) {
    const a = actors.get(v)
    if (!a) return
    sound.stop(v)
    a.waerme?.dispose()
    a.root.removeFromParent()
    a.shade.removeFromParent()
    a.smoke?.mesh.removeFromParent()
    a.smoke?.mesh.dispose()
    a.team?.node.removeFromParent()
    if (a.materials) for (const m of a.materials.values()) m.dispose()
    a.body?.traverse((n) => {
      if (n.isInstancedMesh) {
        if (a.c.apache || v.bison) n.geometry.dispose()
        n.dispose()
      }
    })
    actors.delete(v)
  }
  async function prepare(v) {
    const a = actors.get(v) || add(v)
    await build(a, v)
    // Während des Ladebilds gibt es noch keinen Spieltakt. Die Texturen
    // des Einstiegshubschraubers vor dem ersten Einsatz einzeln übertragen.
    if (v.mode === 'ride') {
      while (!modelReady(v.kind) && lager.render(v.kind)) {
        await new Promise((done) => setTimeout(done, 0))
      }
    }
  }
  // Beim Schwenk gibt es sofort die Silhouette und die reguläre Trefferhülle.
  // Die Auswahl folgt in allen Flugstationen der aktuellen Blickrichtung.
  let candidate,
    loading = false
  function loadNext() {
    if (!candidate) return
    const { a, v } = candidate
    candidate = null
    if (actors.get(v) !== a) return
    loading = true
    build(a, v).finally(() => {
      loading = false
    })
  }
  function render() {
    lager?.render(ctx.phase === 'ride' ? 'UH60' : ctx.vehicles?.current?.kind)
  }
  function contextLost() {
    lager?.contextLost()
    for (const res of gemeinsam) res.dispose()
    // In der Wärmeansicht hängen die normalen Lacke nicht an der Szene.
    for (const a of actors.values()) {
      a.waerme?.dispose()
      a.root.userData.ir = false
      a.waerme = undefined
      if (a.materials) for (const m of a.materials.values()) m.dispose()
    }
    if (cargo) for (const m of cargo.materials.values()) m.dispose()
  }
  async function loadCargo() {
    cargo = await load('Humvee')
    return cargo.body
  }
  function restore() {
    lager?.restore()
    if (cargo) cargo.body.visible = false
    for (const [v, a] of actors) {
      if (!a.body || modelReady(v.kind)) continue
      a.body.visible = false
      a.proxy.visible = v.mode !== 'ride' && v !== ctx.vehicles?.current
    }
  }
  function dispose() {
    disposed = true
    candidate = null
    for (const v of actors.keys()) destroy(v)
    if (cargo) {
      cargo.body.removeFromParent()
      for (const m of cargo.materials.values()) m.dispose()
      cargo = null
    }
    lager?.dispose()
    for (const res of gemeinsam) res.dispose()
    gemeinsam.clear()
    sound.stopAll()
  }
  function crew(a, v, dt, ground, d) {
    // Das Abseilen der Werkstatt bewegt sich relativ zur Null-Ebene des
    // Landeplatzes. Ein eigener Ursprung erhält die absoluten Geländehöhen.
    if (!a.team) {
      const node = new T.Group()
      ctx.scene.add(node)
      a.team = { node, frame: new T.Object3D(), unit: createCrew(node, a.c, () => {}) }
      besatzung(node)
    }
    const { node, frame, unit } = a.team
    node.visible = a.root.visible && d < (v.drop && v.story ? 1100 : v.drop ? 128 : 50)
    if (!v.drop && !v.fall && !node.visible) return
    node.position.y = v.drop?.ground ?? ground
    frame.position.copy(a.root.position)
    frame.position.y -= node.position.y
    frame.quaternion.copy(a.root.quaternion)
    const state = {
      battle: !v.convoy,
      health: v.hp,
      alt: frame.position.y,
      view: 'outside',
      crash: v.hp <= 0,
    }
    unit.update(dt, state, frame, v.drop?.mode || '', v.drop?.elapsed ?? 0)
    unit.troops.forEach((u, i) => {
      if (u.status === 'ground' && !(v.exited & (1 << i))) release(v, u.node.position, i)
      if (!v.convoy && v.exited & (1 << i)) u.node.visible = false
    })
  }
  function animate(a, v, dt, own) {
    const c = a.c
    if (a.rotate) {
      const at = {
        x: v.x + sin(v.aim),
        y: v.y + 0.9 + Math.tan(v.elevation),
        z: v.z - cos(v.aim),
        optik: { x: v.x, y: v.y + 0.9, z: v.z },
      }
      a.rotate(ctx.time, a.angle, at, v.yaw, v.recoil)
      return
    }
    if (v.hp !== a.hp) {
      a.hp = v.hp
      for (const [src, m] of a.materials) {
        m.color.copy(src.color).multiplyScalar(v.hp ? 0.61 + (0.39 * v.hp) / v.maxHp : 0.112)
        m.roughness = v.hp ? src.roughness : 0.99
      }
    }
    if (v.door !== a.door) {
      for (const door of a.doors) {
        const t = door.name.startsWith('FrontDoor') && v.hostile ? 0 : v.door
        const values = door.interpolant.evaluate(t * door.duration)
        if (door.translation) door.node.position.fromArray(values)
        else door.node.quaternion.fromArray(values)
      }
      a.door = v.door
    }
    if (c.air) {
      a.nose.rotation.set(v.elevation, -angle(v.aim - v.yaw), 0, 'YXZ')
      a.nose.position.z = (c.mi ? -5.42 : -5.89) + v.recoil * 0.08
      a.main.rotation.y = a.angle
      a.tail.rotateOnAxis(c.mi ? axisRight : axisTail, dt * v.power * (c.mi ? 102 : 124))
      if (!v.hp) a.main.rotation.z = v.fall ? 0.09 : 0.17
    } else {
      for (const tire of a.wheels) {
        const steers = !c.tank && Number(tire.name[5]) < (c.hum ? 1 : 2)
        tire.rotation.order = 'YXZ'
        tire.rotation.y = steers ? -v.steer * 0.42 : 0
        tire.rotation.x -=
          (dt * (v.speed - v.turn * (tire.name.endsWith('R') ? 1 : -1) * (c.tank ? 1.42 : 1))) / c.radius
      }
      if (abs(v.speed) + abs(v.turn) > 0.01) a.tracks?.(dt, v.speed, v.turn)
      if (a.wheel) a.wheel.rotation.z = -v.steer * 2.12
      a.turret.rotation.y = -angle(v.aim - v.yaw)
      a.mount.rotation.x = v.hp ? v.elevation : -0.29
      a.mount.position.z = a.mountRest + v.recoil * (c.tank ? 0.35 : 0.053)
      // Für den Spieler zeichnet das Konvoi-Geschütz einen eigenen Nahbereich.
      if (v.convoy) a.mount.visible = !(own && ctx.phase === 'vehicle')
      if (a.gunner) a.gunner.node.visible = !!(v.hp && (v.hostile || v.escort) && !own)
    }
  }
  function update(v, dt, own = false) {
    const air = ctx.flight?.air()
    const focus = air ? ctx.flight.center : ctx.player
    const d = own ? 0 : dist(v, focus)
    let a = actors.get(v)
    const limit = sichtweite(v, ctx.time)
    const mission = limit > 720
    if (!a && !v.drop && d > limit) return
    a ??= add(v)
    const c = a.c, auge = air && ctx.camera?.position
    const show = d < limit && (!auge ||
      (v.x - auge.x) ** 2 + (v.y - auge.y) ** 2 + (v.z - auge.z) ** 2 < nebelgrenze(ctx.clock?.dunst) ** 2)
    if (!show && !a.root.visible && !v.troops && !v.drop && !a.team) {
      sound.tick(v, c, own)
      return
    }
    const ground = show || v.troops ? ctx.height(v.x, v.z) : v.y
    a.root.visible = show
    a.root.position.set(v.x, v.y + 0.036, v.z)
    a.root.rotation.set(v.pitch, -v.yaw, v.bank, 'YXZ')
    a.shade.visible = show && d < 185 && v.y - ground < 19
    if (a.shade.visible) {
      a.shade.position.set(v.x, ground + 0.061, v.z)
      a.shade.rotation.set(-PI / 2, -v.yaw, 0, 'YXZ')
    }
    if (show && !a.body && !a.loading && !c.apache && d < (mission ? limit : 350)) {
      if (own) build(a, v)
      else if (!loading && (!candidate || d < candidate.d)) candidate = { a, v, d }
    }
    const detail = !!a.body && (c.apache || mission || d < 270) && modelReady(v.kind)
    // Die Fernsilhouette ist ein geschlossener Körper. Vom Cockpit oder
    // aus der Absprungkamera darf sie beim Nachladen nie die Sicht sperren.
    a.proxy.visible = !detail && !own
    if (a.body) a.body.visible = detail
    if (show) {
      a.angle = (a.angle + dt * v.power * (c.mi ? -20.12 : 27.05)) % tau
      if (detail || (own && a.body)) animate(a, v, dt, own)
      else if (c.air) a.proxy.getObjectByName('Rotor').rotation.y = a.angle
    }
    if (v.troops && (v.drop || d < 50 || a.team)) crew(a, v, dt, ground, d)
    else if (a.team) {
      a.team.node.removeFromParent()
      a.team = null
    }
    const damaged = show && v.hp <= v.maxHp * 0.5 && (mission || d < 425) && v.wreckAge < 42
    if (a.smoke) a.smoke.mesh.visible = damaged
    if (damaged) {
      if (!a.smoke) {
        a.smoke = smoke()
        ctx.scene.add(a.smoke.mesh)
      }
      a.smoke.update(ctx.time, a.root.localToWorld(new V(...c.smoke)), !v.hp)
    }
    temperatur(a, v, show)
    sound.tick(v, c, own)
  }
  function optic(v) {
    const a = actors.get(v),
      c = fuhrpark[v.kind],
      dir = new V()
    const gun = v.role === 'Schütze'
    if (gun && a?.nose) {
      const q = a.nose.getWorldQuaternion(new T.Quaternion())
      const at = a.nose.localToWorld(new V(0.095, 0.026, -0.28))
      return { at, dir: dir.set(0, 0, -1).applyQuaternion(q), q }
    }
    if (gun && a?.mount) {
      const q = a.mount.getWorldQuaternion(new T.Quaternion())
      const at = a.mount.localToWorld(
        new V(0, c.tank ? 0.43 : c.btr ? 0.307 : 0.26, c.tank ? -0.74 : c.btr ? -0.232 : 0.405),
      )
      return { at, dir: new V(0, 0, -1).applyQuaternion(q), q }
    }
    const seat = v.role === 'Passagier'
    const front = seat ? [c.seatX, c.seatY + 0.94, c.seats[0]] : c.front
    const at = a?.root ? a.root.localToWorld(new V(...front)) : new V(v.x, v.y + v.h, v.z)
    const q = new T.Quaternion().setFromEuler(new T.Euler(v.elevation, v.yaw - v.aim, 0, 'YXZ'))
    if (a) q.premultiply(a.root.quaternion)
    dir.set(0, 0, -1).applyQuaternion(q)
    return { at, dir, q }
  }
  return {
    update,
    prepare,
    loadNext,
    render,
    contextLost,
    restore,
    dispose,
    loadCargo,
    modelReady,
    destroy,
    optic,
    stopAll: sound.stopAll,
  }
}
