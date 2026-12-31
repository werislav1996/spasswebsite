// Alle Teile eines Körpersegments haben nicht-indizierte Positionen, Normalen und Farben.
const T = globalThis.THREE
function mergeGeometries(parts) {
  const combined = new T.BufferGeometry()
  for (const name of ['position', 'normal', 'color']) {
    const a = new Float32Array(parts.reduce((n, p) => n + p.attributes[name].array.length, 0))
    let i = 0
    for (const p of parts) {
      a.set(p.attributes[name].array, i)
      i += p.attributes[name].array.length
    }
    combined.setAttribute(name, new T.BufferAttribute(a, 3))
  }
  return combined
}
const V = T.Vector3,
  { sin, cos, PI } = Math,
  { clamp, lerp } = T.MathUtils
const sat = (t) => clamp(t, 0, 1),
  ease = (t) => ((t = sat(t)), t * t * (3 - 2 * t))
const cloth = 0x47533d,
  boot = 0x232622,
  trim = 0x333b2e,
  web = 0x747256,
  patch = 0xb94a33,
  gun = 0x202628
const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.83 })
const pieces = {}
function part(name, fn) {
  if (pieces[name]) return pieces[name]
  let gs = []
  function make(g, c, x, y, z, w, h, d, rot = 0) {
    g = g.index ? g.toNonIndexed() : g
    g.deleteAttribute('uv')
    g.scale(w, h, d)
    g.rotateX(rot)
    g.translate(x, y, z)
    const colors = new Float32Array(g.attributes.position.count * 3),
      color = new T.Color(c)
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    gs.push(g)
  }
  fn(
    (...a) => make(new T.BoxGeometry(1, 1, 1), ...a),
    (...a) => make(new T.SphereGeometry(0.5, 10, 7), ...a),
    (...a) => make(new T.CylinderGeometry(0.47, 0.5, 1, 9), ...a),
  )
  return (pieces[name] = mergeGeometries(gs))
}
export function soldier(parent) {
  const node = new T.Group()
  parent.add(node)
  function add(geo, par = node) {
    let m = new T.Mesh(geo, mat)
    m.castShadow = true
    m.receiveShadow = true
    par.add(m)
    return m
  }
  const body = add(
    part('chest', (b, s, c) => {
      s(cloth, 0, 0.06, 0, 0.36, 0.26, 0.27)
      c(cloth, 0, 0.286, 0, 0.41, 0.461, 0.284)
      b(trim, 0, 0.3, -0.032, 0.375, 0.402, 0.276)
      b(boot, 0, 0.07, 0, 0.389, 0.078, 0.273)
      for (let j of [-1, 1]) {
        b(web, j * 0.139, 0.422, -0.009, 0.058, 0.204, 0.319)
        b(trim, j * 0.19, 0.073, 0, 0.077, 0.142, 0.196)
        b(web, j * 0.104, 0.32, 0.187, 0.157, 0.293, 0.137)
      }
      b(cloth, 0, 0.29, 0.199, 0.308, 0.341, 0.163)
      b(trim, 0, 0.294, 0.287, 0.28, 0.047, 0.031)
      for (let i = -1; i <= 1; i++) {
        b(web, 0.103 * i, 0.235, -0.189, 0.091, 0.16, 0.066)
        b(trim, 0.103 * i, 0.27, -0.228, 0.093, 0.052, 0.018)
      }
      b(boot, 0, 0.491, 0, 0.197, 0.135, 0.166)
      b(patch, 0, 0.411, -0.18, 0.136, 0.043, 0.021)
    }),
  )
  const sling = add(
    part('sling', (b, s, c) => {
      // Slung equipment
      b(gun, 0.154, 0.277, -0.228, 0.06, 0.405, 0.071, -0.23)
      c(gun, 0.154, 0.026, -0.17, 0.032, 0.18, 0.032, -0.23)
      b(gun, 0.162, 0.235, -0.284, 0.04, 0.08, 0.11)
    }),
    body,
  )
  // The weapon follows both hands, independently of the run cycle.
  const rifle = add(
    part('rifle', (b, s, c) => {
      b(trim, 0, 0, 0.113, 0.067, 0.097, 0.195)
      b(boot, 0, 0, 0.204, 0.074, 0.124, 0.031)
      b(gun, 0, 0, -0.1, 0.076, 0.11, 0.27)
      b(trim, 0, -0.086, -0.019, 0.048, 0.132, 0.055, 0.22)
      b(gun, 0, -0.094, -0.156, 0.053, 0.174, 0.073, -0.14)
      b(boot, 0, 0, -0.336, 0.066, 0.085, 0.21)
      b(gun, 0, 0, -0.506, 0.031, 0.033, 0.173)
      b(boot, 0, 0, -0.594, 0.048, 0.048, 0.065)
      b(boot, 0, 0.079, -0.075, 0.048, 0.047, 0.128)
      b(0x4d6a70, 0, 0.079, -0.144, 0.03, 0.032, 0.012)
      b(boot, 0, 0.041, -0.437, 0.024, 0.085, 0.038)
    }),
  )
  const head = add(
    part('helmet', (b, s, c) => {
      s(boot, 0, 0.094, -0.02, 0.21, 0.269, 0.22)
      s(0x94755a, 0, 0.106, -0.076, 0.18, 0.135, 0.145)
      s(trim, 0, 0.041, -0.065, 0.187, 0.145, 0.181)
      s(cloth, 0, 0.183, -0.008, 0.272, 0.194, 0.294)
      c(trim, 0, 0.135, -0.013, 0.284, 0.041, 0.303)
      b(0x14191b, 0, 0.121, -0.118, 0.22, 0.084, 0.083)
      b(0x3c5254, 0, 0.13, -0.163, 0.178, 0.032, 0.009)
      b(boot, 0, 0.198, -0.152, 0.067, 0.065, 0.03)
      for (let j of [-1, 1]) s(boot, j * 0.118, 0.086, -0.012, 0.057, 0.14, 0.087)
    }),
    body,
  )
  head.position.set(0, 0.51, -0.035)
  const legs = [],
    arms = []
  for (let side of [-1, 1]) {
    const thigh = add(
      part('thigh', (b, s, c) => {
        c(cloth, 0, -0.5, 0, 0.178, 1, 0.182)
        b(trim, 0, -0.574, 0.012, 0.191, 0.32, 0.18)
        s(cloth, 0, 0, 0, 0.187, 0.35, 0.192)
      }),
    )
    const calf = add(
      part('shin', (b, s, c) => {
        c(cloth, 0, -0.42, 0, 0.14, 0.83, 0.151)
        s(trim, 0, -0.04, -0.047, 0.16, 0.48, 0.16)
        c(boot, 0, -0.82, 0, 0.143, 0.371, 0.151)
      }),
    )
    const shoe = add(
      part('shoe', (b, s) => {
        s(boot, 0, -0.024, -0.06, 0.16, 0.147, 0.283)
        b(0x121613, 0, -0.074, -0.062, 0.149, 0.048, 0.264)
      }),
    )
    legs.push({ side, thigh, calf, shoe })
    arms.push({
      side,
      upper: add(
        part('arm', (b, s, c) => {
          c(cloth, 0, -0.49, 0, 0.149, 0.98, 0.141)
          s(cloth, 0, 0, 0, 0.16, 0.51, 0.16)
          c(patch, 0, -0.363, 0, 0.156, 0.176, 0.151)
        }),
      ),
      lower: add(
        part('fore', (b, s, c) => {
          c(trim, 0, -0.45, 0, 0.113, 0.865, 0.124)
          s(boot, 0, -0.935, 0, 0.11, 0.442, 0.146)
          s(trim, 0, 0, 0, 0.128, 0.54, 0.132)
        }),
      ),
    })
  }
  // Two-link IK for boots and hands, including knee flexion during a landing.
  const down = new V(0, -1, 0)
  function bone(m, a, b) {
    let delta = b.clone().sub(a)
    m.position.copy(a)
    m.scale.y = delta.length()
    m.quaternion.setFromUnitVectors(down, delta.normalize())
  }
  function joint(a, b, dir, len) {
    let diff = b.clone().sub(a),
      mid = a.clone().lerp(b, 0.5),
      h = Math.sqrt(Math.max(0.001, len * len - diff.lengthSq() * 0.25))
    diff.normalize()
    dir.addScaledVector(diff, -dir.dot(diff)).normalize()
    return mid.addScaledVector(dir, h)
  }
  function pose(stride, move, sit, crouch, rope, time, gunner = false, action = null) {
    let phase = Math.sin(stride),
      sway = Math.cos(stride)
    const hip =
      0.94 - 0.425 * sit - (action ? 0.49 : 0.313) * crouch - 0.105 * rope - 0.052 * move * Math.abs(sway)
    body.position.set(0, hip, 0.003)
    body.rotation.x = -0.055 - 0.22 * move - 0.82 * crouch + 0.29 * rope
    body.rotation.y = 0.078 * phase * move
    head.rotation.x = -body.rotation.x * 0.73 + 0.03 * Math.sin(time * 4)
    head.rotation.y = Math.sin(time * 1.7) * 0.164 * (1 - move)
    sling.visible = !action
    rifle.visible = !!action
    if (action) {
      const { lift, kick, pitch, fall, hit } = action
      body.rotation.x = -0.115 - 0.23 * move - 0.35 * crouch + 0.14 * hit + 0.12 * fall
      body.rotation.y = 0.05 * phase * move - 0.18 * lift
      head.rotation.x = -body.rotation.x * 0.85 + lift * pitch
      head.rotation.y = 0.18 * lift + 0.18 * (1 - lift) * Math.sin(time * 3)
      rifle.position.set(
        0.075,
        hip + 0.34 + 0.145 * lift - 0.06 * crouch,
        -0.305 - 0.096 * crouch + 0.067 * kick,
      )
      rifle.rotation.set(
        lerp(-0.462 - 0.12 * move - 0.33 * fall, pitch, lift) + 0.071 * kick,
        0.41 * (1 - lift),
        0,
        'YXZ',
      )
    }
    for (const { side: j, thigh, calf, shoe } of legs) {
      let a = new V(0.103 * j, hip, 0),
        b = new V(
          j * (0.118 + 0.06 * rope),
          0.106 + 0.16 * move * Math.max(0, sway * j) + rope * (0.12 + j * 0.072),
          -0.38 * sit - 0.397 * phase * j * move - 0.15 * crouch - 0.277 * rope,
        )
      if (action) {
        b.z += j * (0.132 + 0.206 * crouch) * (1 - move) + 0.092 * crouch
        b.x += j * 0.061 * (1 - move)
      }
      let knee = joint(a, b, new V(j * 0.13, 0, -1), 0.429)
      bone(thigh, a, knee)
      bone(calf, knee, b)
      shoe.position.copy(b)
      shoe.rotation.x = 0.2 * move * Math.min(0, sway * j) + 0.37 * rope
    }
    for (const { side: j, upper, lower } of arms) {
      const a = new V(0.214 * j, 0.427, 0).applyEuler(body.rotation).add(body.position)
      const b = new V(0.104 * j, 0.216 + 0.026 * j + 0.103 * move, -0.29 + j * phase * 0.18 * move)
        .applyEuler(body.rotation)
        .add(body.position)
      if (action)
        b.set(0.005 * j, j === 1 ? -0.064 : -0.041, j === 1 ? -0.02 : -0.301)
          .applyEuler(rifle.rotation)
          .add(rifle.position)
      if (gunner) b.set(0.113 * j, 0.423, -0.466)
      b.lerp(new V(0.03 * j, hip + 0.563 + j * 0.136, -0.31), rope)
      let elbow = joint(a, b, new V(j * 0.68, -1, 0.52), 0.306)
      bone(upper, a, elbow)
      bone(lower, elbow, b)
    }
  }
  pose(0, 0, 1, 0, 0, 0)
  return {
    node,
    pose,
    rifle,
    head,
    body,
    muzzle: () => rifle.localToWorld(new V(0, 0, -0.633)),
    eye: () => head.localToWorld(new V(0, 0.108, -0.12)),
  }
}
const ropeMat = new T.MeshStandardMaterial({ color: 0x756241, roughness: 1 }),
  hardware = new T.MeshStandardMaterial({ color: 0x272e2d }),
  stripe = new T.MeshStandardMaterial({ color: 0xf6b53e })
const cylinder = new T.CylinderGeometry(1, 1, 1, 8)
function rod(parent, material, r) {
  let m = new T.Mesh(cylinder, material)
  parent.add(m)
  m.castShadow = true
  return (a, b) => {
    let v = b.clone().sub(a)
    m.position.copy(a).lerp(b, 0.5)
    m.scale.set(r, Math.max(0.001, v.length()), r)
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), v.normalize())
  }
}
function rig(parent, s, c) {
  const group = new T.Group()
  parent.add(group)
  const r = c.ropeX * s,
    h = c.ropeH,
    z = c.exit
  let a = new V(r, h, z)
  rod(group, hardware, 0.046)(new V(s * 1.06, h, z), a)
  rod(group, hardware, 0.033)(new V(s * 1.08, h + 0.28, z), new V(r * 0.935, h, z))
  rod(group, stripe, 0.053)(a, new V(r - s * 0.1, h, z))
  const line = rod(group, ropeMat, 0.026),
    end = rod(group, stripe, 0.038),
    slack = rod(group, ropeMat, 0.029)
  return {
    group,
    update(alt, length, t) {
      group.visible = length > 0
      if (!group.visible) return
      let y = h - length * (h + alt - 0.04),
        x = r + 0.08 * Math.sin(t * 3) * Math.sin(length * Math.PI)
      const b = new V(x, y, z)
      line(a, b)
      end(b, new V(x, y + 0.17, z))
      slack(b, new V(x + s * 0.44 * length, y, z - 0.084 * length))
    },
  }
}
// Each troop object exists from seat to rally point. Only its parent changes on exit.
export function createCrew(scene, c, fx) {
  const cabin = new T.Group(),
    landed = new T.Group()
  scene.add(cabin, landed)
  const troops = [],
    rigs = []
  for (let s of [-1, 1]) {
    if (c.air) rigs.push(rig(cabin, s, c))
    for (let [index, z] of c.seats.entries()) {
      const unit = soldier(cabin)
      unit.node.scale.setScalar(c.unitScale)
      troops.push({ ...unit, s, index, z })
    }
  }
  const driver = c.air || c.tank ? null : soldier(cabin)
  if (driver) {
    driver.node.scale.setScalar(0.835)
    driver.node.position.set(...c.driver)
  }
  let time = 0,
    length = 0
  function reset() {
    for (let u of troops) {
      cabin.add(u.node)
      u.status = 'seat'
      u.ai = null
      u.node.scale.setScalar(c.unitScale)
      u.distance = 0
      u.step = 0
      u.node.position.set(u.s * c.seatX, c.seatY, u.z)
      u.node.rotation.set(0, c.hum ? 0 : (u.s * PI) / 2, 0)
      u.pose(0, 0, 1, 0, 0, time)
    }
    if (driver) driver.node.visible = true
    length = 0
    rigs.forEach((r) => (r.group.visible = false))
  }
  reset()
  const count = () => troops.filter((u) => u.status === 'ground').length
  function drop(u) {
    u.node.updateWorldMatrix(true, false)
    scene.updateMatrixWorld(false)
    landed.attach(u.node)
    u.status = 'ground'
    u.node.position.y = 0.031

    u.direction = new V(u.s, 0, (u.index - (c.seats.length - 1) * 0.5) * 0.57)
      .normalize()
      .applyQuaternion(cabin.quaternion)
    u.direction.y = 0
    u.direction.normalize()
    u.turn = new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), Math.atan2(-u.direction.x, -u.direction.z))
    u.node.quaternion.copy(u.turn)
    u.target = (c.air ? 5.1 : 3.8) + 0.43 * u.index
    fx('land')
  }
  function update(dt, state, root, mode, elapsed) {
    time += dt
    cabin.position.copy(root.position)
    cabin.quaternion.copy(root.quaternion)
    if (driver) {
      driver.node.visible = state.view !== 'front' && !state.crash
      driver.pose(0, 0, 1, 0, 0, time)
    }
    const rope = mode === 'rope'
    length = clamp(length + dt * (rope ? 1.22 : -1.55), 0, 1)
    rigs.forEach((r) => r.update(state.alt, length, time))
    for (let u of troops) {
      const { s, node, index, z, pose } = u
      if (u.status === 'ground') {
        // During the opponent test the infantry simulation owns grounded actors.
        if (state.battle) continue
        let move = clamp((u.target - u.distance) * 2, 0, 1)
        let ds = Math.min(u.target - u.distance, dt * 2.94 * move)
        u.distance += ds
        node.position.addScaledVector(u.direction, ds)
        node.quaternion.slerp(u.turn, 1 - Math.exp(-dt * 10))
        if (Math.floor(u.distance / 0.87) > u.step) {
          u.step++
          fx('foot')
        }
        pose(u.distance * 3.6, move, 0, 0.18 * (1 - move), 0, time)
        continue
      }
      if (u.status === 'fall') {
        u.v -= 9.81 * dt
        node.position.y += u.v * dt
        pose(0, 0, 0, 0.46, 0, time)
        if (node.position.y <= 0.031) drop(u)
        continue
      }
      if (!state.health) {
        if (u.status === 'outside') {
          landed.attach(node)
          u.status = 'fall'
          u.v = -1.5
        }
        if (state.crash) node.visible = false
        continue
      }
      node.visible = true
      const t = elapsed - (rope ? 0.84 : 0) - index * (rope ? 2.42 : 1.81) - (s === -1 ? 0.27 : 0)
      if (!mode || t < 0) {
        pose(0, 0, 1, 0, 0, time)
        continue
      }
      const stand = ease(t / 0.41),
        aisle = ease(t / 0.51),
        dz = Math.abs(z - c.exit)
      const crossStart = 0.44 + dz / 2.34,
        walk = ease((t - 0.42) / (crossStart - 0.42))
      const cross = ease((t - crossStart) / 0.86),
        edge = c.air ? 1.68 : 1.54
      let x = lerp(c.seatX, c.hum ? 0.705 : 0.374, aisle),
        h = c.seatY,
        rot = (s * PI) / 2
      x = lerp(x, edge, cross)
      let crouch = c.low ? 0.97 : 0.78
      let turn = c.hum ? lerp(0, (-s * PI) / 2, stand) : lerp(rot, z < c.exit ? s * PI : 0, stand)
      turn = lerp(
        turn,
        z < c.exit ? (-s * PI) / 2 + s * 2 * PI : (-s * PI) / 2,
        ease((t - crossStart + 0.29) / 0.45),
      )
      let out = t - crossStart - 0.86,
        grab = 0,
        move = stand * 0.53,
        finish = false
      if (t >= crossStart) {
        u.status = 'exit'
        h -= 0.025 * cross
      }
      if (out >= 0) {
        u.status = 'outside'
        if (rope) {
          let grip = ease(out / 0.52),
            dtDown = Math.max(0, out - 0.52),
            duration = state.alt / 4.45 + 0.44
          let f = sat(dtDown / duration)
          x = lerp(edge, c.ropeX + 0.31 * c.unitScale, grip)
          turn = lerp((-s * PI) / 2, (s * PI) / 2, grip)
          grab = grip * (1 - ease((f - 0.93) / 0.07))
          h = lerp(c.seatY, -state.alt + 0.031, f)
          move *= 1 - grip
          crouch = lerp(crouch, 0.68 * ease((f - 0.88) / 0.12), grip)
          if (!u.slid && f > 0.03) {
            u.slid = true
            fx('rope')
          }
          finish = f >= 1
        } else {
          let f = sat(out / 0.59)
          x = lerp(edge, edge + 0.66, f)
          h = lerp(c.seatY - 0.025, 0.031, f * f)
          crouch = lerp(crouch, 0.38, f)
          finish = f >= 1
        }
      }
      node.position.set(x * s, h, lerp(z, c.exit, walk))
      node.rotation.set(0, turn, 0)
      pose(t * 10, move, 1 - stand, stand * crouch, grab, time)
      if (finish) drop(u)
    }
  }
  function refill() {
    reset()
    for (let u of troops) {
      u.slid = false
      u.node.visible = true
    }
  }
  function clear() {
    scene.remove(cabin, landed)
  }
  return {
    refill,
    clear,
    update,
    count,
    troops,
    rigs,
    get length() {
      return length
    },
  }
}
