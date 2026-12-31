import { waermePerson } from '../../swiss-waerme.js'
import { dienstfigur } from '../../actors.js'
import { soldierActor } from './soldatentreffer.js'
import { soldier } from './crew.js'
const T = globalThis.THREE
const box = new T.BoxGeometry(),
  farben = new Map()
function gear(parent, c, x, y, z, w, h, t) {
  if (!farben.has(c)) farben.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.8 }))
  const mesh = new T.Mesh(box, farben.get(c))
  mesh.scale.set(w, h, t)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
function equip(scene, kind) {
  const rig = soldier(scene),
    { body, rifle, head } = rig
  switch (kind) {
    case 'mg':
      gear(rifle, 0x30382f, 0, -0.1, -0.22, 0.15, 0.16, 0.16)
      gear(rifle, 0x181d20, 0, 0, -0.64, 0.044, 0.044, 0.34)
      gear(body, 0x6d764b, 0, 0.28, 0.27, 0.4, 0.43, 0.22)
      break
    case 'sniper': {
      gear(rifle, 0x1f2922, 0, 0.094, -0.18, 0.065, 0.073, 0.33)
      gear(rifle, 0x222724, 0, 0, -0.63, 0.04, 0.04, 0.28)
      gear(head, 0x5b6241, 0, 0.18, 0, 0.37, 0.19, 0.36)
      rig.glint = new T.Mesh(box, new T.MeshBasicMaterial({ color: 0xfff5ca }))
      rig.glint.position.set(0, 0.094, -0.35)
      rifle.add(rig.glint)
      break
    }
    case 'sani':
      gear(body, 0x385543, 0, 0.32, 0.28, 0.42, 0.36, 0.18)
      for (const f of [1, -1]) {
        const x = 0.145 * f
        gear(body, 0xfaf5e1, x, 0.37, -0.17, 0.083, 0.118, 0.03)
        gear(body, 0x379573, x, 0.37, -0.187, 0.068, 0.025, 0.02)
      }
      gear(body, 0xf0f0dc, 0, 0.32, 0.375, 0.22, 0.055, 0.012)
      gear(body, 0xf0f0dc, 0, 0.32, 0.375, 0.055, 0.22, 0.012)
      break
    case 'funker':
      gear(body, 0x282f2b, 0.08, 0.29, 0.29, 0.26, 0.38, 0.18)
      gear(body, 0x242927, 0.184, 0.73, 0.28, 0.014, 0.65, 0.014)
      gear(head, 0xb69e56, 0, 0.14, 0, 0.298, 0.048, 0.315)
      break
    case 'sturm':
      gear(body, 0x2d3437, 0, 0.35, -0.16, 0.4, 0.25, 0.081)
      gear(head, 0x252c31, 0, 0.1, -0.126, 0.28, 0.111, 0.12)
      break
  }
  return rig
}

// Für die Übersicht aus der Luft wird der entfernte Trupp in einem Aufruf gezeichnet.
function distantModel() {
  const points = [],
    colors = []
  function chunk(x, y, z, w, h, d, c) {
    const p = box.clone().scale(w, h, d).translate(x, y, z).toNonIndexed().attributes.position
    const color = new T.Color(c)
    for (let i = 0; i < p.count; i++) colors.push(color.r, color.g, color.b)
    points.push(...p.array)
  }
  for (const i of [-1, 1]) chunk(i * 0.105, 0.44, i * 0.075, 0.17, 0.88, 0.18, 0x333e32)
  chunk(0, 1.08, 0, 0.53, 0.62, 0.43, 0x596248)
  chunk(0, 1.28, 0, 0.562, 0.085, 0.45, 0xab4332)
  chunk(0, 1.53, 0, 0.28, 0.31, 0.31, 0x3b4736)
  chunk(0.15, 1.19, -0.48, 0.09, 0.13, 0.79, 0x1c2526)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

export function soldiersView(ctx) {
  const group = new T.Group(),
    pool = new Map(),
    dummy = new T.Object3D()
  group.name = 'Huttwil · Besatzungen'
  ctx.scene.add(group)
  const distant = new T.InstancedMesh(distantModel(), new T.MeshStandardMaterial({ vertexColors: true }), 512)
  distant.frustumCulled = false
  const warm = new T.InstancedMesh(distant.geometry, distant.material, distant.instanceMatrix.count)
  warm.frustumCulled = false
  warm.visible = distant.visible = false
  waermePerson(warm, true)
  group.add(distant, warm)
  const world = {
    armory: 5,
    op: 'huttwil',
    p: ctx.player,
    hof: { wagen: [] },
    t: 0,
    huttwilBoden(e, x, z) {
      const h = ctx.height?.(x, z) ?? e.y
      return { x, z, y: Math.abs(h - e.y) < 0.2 ? h : e.y, stufe: false }
    },
  }
  function detailed(u, t) {
    const actor = soldierActor(u, t)
    const grade = u.kind === 'mg' ? 'laborVisier' : u.kind === 'sturm' ? 'laborWeste' : null
    const r = dienstfigur(group, actor, world, grade)
    if (u.kind === 'sniper') {
      r.glint = new T.Mesh(box, new T.MeshBasicMaterial({ color: 0xfff5ca }))
      r.glint.position.set(0, 0.094, 0.34)
      r.weapon.add(r.glint)
    }
    if (u.kind === 'sani') {
      for (const sign of [-1, 1]) {
        gear(r.node, 0xf0f0dc, sign * 0.293, 1.34, 0.05, 0.048, 0.154, 0.135)
        gear(r.node, 0x379573, sign * 0.32, 1.34, 0.05, 0.015, 0.036, 0.097)
        gear(r.node, 0x379573, sign * 0.32, 1.34, 0.05, 0.015, 0.097, 0.036)
      }
    }
    return r
  }
  const rooms = new Map(ctx.innen.raeume.map((r) => [r.key, r.gruppe]))
  // Eine eigene Abzugsfigur pro Rolle verhindert, dass die Rückblende
  // ein gerade für einen anderen Trupp verwendetes Skelett verändert.
  const album = new Map()
  function foto(u, actor, t) {
    if (!album.has(u.kind)) album.set(u.kind, detailed(u, t))
    const rig = album.get(u.kind),
      live = u.rig?.node,
      visible = live?.visible
    rig.node.visible = false
    rig.stellen(actor, { ...world, t }, 2, ctx.options)
    rig.node.visible = true
    if (live) live.visible = false
    return () => {
      rig.node.visible = false
      if (live) live.visible = visible
    }
  }
  function release(u) {
    if (!u.rig) return
    if (u.rig.node.userData.ir) waermePerson(u.rig.node, false)
    u.rig.node.visible = false
    pool.get(u.rig.key).push(u.rig)
    u.rig = null
  }
  function draw(units, t) {
    world.t = t
    const cam = ctx.camera?.position ?? ctx.player
    const ir = ctx.vehicleIR || ctx.flight?.infrared || (ctx.phase === 'foot' && ctx.arsenal?.status?.thermal)
    let count = 0,
      countIR = 0
    for (const u of units) {
      const r = u.layer === 'room' && rooms.get(u.postId)
      const d2 = (u.x - cam.x) ** 2 + (u.z - cam.z) ** 2 + (u.y - cam.y) ** 2
      if (
        (u.hp <= 0 &&
          !(t < u.stripUntil) &&
          (d2 > 110 ** 2 || ctx.options?.versteckt51?.has(soldierActor(u, t)))) ||
        (r && (!r.visible || !r.parent.visible)) ||
        d2 > 1600 ** 2
      ) {
        release(u)
        continue
      }
      const thermal = ir && !ctx.arsenal?.obscured?.(cam, { x: u.x, y: u.y + 1.4, z: u.z })
      const range = u.story ? 1100 : u.kind === 'sniper' && u.lift > 0.4 ? 265 : 110
      if (d2 > range ** 2 && u.hp > 0 && (thermal ? countIR : count) < distant.instanceMatrix.count) {
        release(u)
        dummy.position.set(u.x, u.y, u.z)
        dummy.rotation.y = u.yaw
        dummy.scale.y = 1 - 0.3 * u.crouch
        dummy.updateMatrix()
        if (thermal) warm.setMatrixAt(countIR++, dummy.matrix)
        else distant.setMatrixAt(count++, dummy.matrix)
        continue
      }
      // Grosse Kameraentfernung und Zoom gemeinsam betrachten. Der
      // Kontaktstreifen erzwingt dieselbe Nahfigur auch bei Lufttreffern.
      const near =
        (u.hp <= 0 && d2 < 44 ** 2) ||
        t < u.stripUntil ||
        d2 < (u.rig?.stellen ? 44 : 36) ** 2 ||
        (d2 < 1100 ** 2 && ctx.camera?.fov < 12 && (u.story || u.kind === 'sniper'))
      const key = u.kind + (near ? '/nah' : '')
      if (u.rig && u.rig.key !== key) release(u)
      if (!u.rig) {
        if (!pool.has(key)) pool.set(key, [])
        u.rig = pool.get(key).pop() ?? (near ? detailed(u, t) : equip(group, u.kind))
        u.rig.key = key
        u.rig.node.visible = true
      }
      const { node, pose, glint } = u.rig
      if (node.userData.ir) waermePerson(node, false)
      if (near) {
        u.rig.stellen(
          soldierActor(u, t),
          world,
          (u.hp <= 0 && d2 < 44 ** 2) || t < u.stripUntil || d2 < 11 ** 2 ? 2 : d2 < 24 ** 2 ? 1 : 0,
          ctx.options || { gore: 'full', blutmenge: 1 },
        )
      } else {
        const fall = u.hp > 0 ? 0 : Math.min(1, (t - u.dead) * 1.85)
        node.position.set(u.x, u.y + fall * 0.17, u.z)
        node.rotation.set(fall * 1.55, u.yaw, fall * 0.25, 'YXZ')
        pose(u.stride, u.speed, 0, u.crouch, 0, t, false, {
          lift: u.loading > 0 ? 0 : u.lift,
          kick: Math.max(0, 1 - (t - u.shot) * 8),
          pitch: u.pitch,
          fall,
          hit: Math.max(0, 1 - (t - u.hurt) * 4),
        })
      }
      if (thermal) waermePerson(node, true, u, t)
      if (glint) {
        glint.visible = !thermal && u.hp > 0 && u.lift > 0.8 && u.next - t < 0.95 && u.stunnedUntil <= t
        glint.scale.setScalar(0.085 + 0.044 * Math.sin(t * 13))
      }
    }
    warm.count = countIR
    warm.visible = countIR > 0
    if (countIR) warm.instanceMatrix.needsUpdate = true
    distant.count = count
    distant.visible = count > 0
    if (count) distant.instanceMatrix.needsUpdate = true
  }
  return { draw, release, foto }
}
