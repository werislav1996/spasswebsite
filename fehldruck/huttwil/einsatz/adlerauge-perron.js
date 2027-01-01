// Die Techniker aus Adlerauge mit Arbeitsjacke und Helm. Die Figur hängt
// am jeweiligen Wagen, so bleibt auch im Bogen jede Person auf ihrem Sitz.
import { clamp } from './auftraege.js'
const T = globalThis.THREE
const smooth = (u) => u * u * (3 - 2 * u)
const phase = (t, start, duration) => smooth(clamp((t - start) / duration, 0, 1))

export function figure(kit, index, beruf = 'Adlerauge · Techniker') {
  const pilot = beruf === 'Pilot',
    kontakt = beruf === 'Informant'
  const color = pilot ? 0x444e3b : kontakt ? 0x91394c : [0xe7ab2d, 0x227ba1, 0xe96627, 0x35628e][index % 4]
  const node = new T.Group(),
    legs = []
  node.name = beruf + ' ' + (index + 1)
  function joint(root, x, y, draw) {
    const o = kit.begin()
    o.position.set(x, y, 0)
    root.add(o)
    draw()
    kit.end()
    return o
  }
  const trunk = joint(node, 0, 0.79, () => {
    kit.box(0, 0.3, 0, 0.436, 0.68, 0.287, color, 6)
    if (!kontakt && !pilot)
      for (const z of [-0.152, 0.152]) kit.box(0, 0.42, z, 0.431, 0.084, 0.032, 0xfff6d4)
    kit.ell(0, 0.78, 0, 0.287, 0.331, 0.289, index % 3 ? 0xbc8662 : 0x8c5943)
    if (pilot) {
      kit.ell(0, 0.849, 0.015, 0.359, 0.327, 0.371, 0x263231)
      kit.box(0, 0.817, -0.141, 0.293, 0.112, 0.114, 0x1a2631)
      kit.box(0, 0.858, -0.201, 0.238, 0.02, 0.008, 0x7ba2a6)
      kit.box(0, 0.971, 0, 0.066, 0.024, 0.183, index ? 0xff7426 : 0xf7e8bb)
      kit.box(0, 0.33, -0.122, 0.443, 0.432, 0.152, 0x222c25)
      for (const d of [-1, 1]) {
        kit.box(d * 0.177, 0.772, 0, 0.063, 0.158, 0.134, 0x191e1b)
        kit.box(d * 0.136, 0.391, -0.181, 0.118, 0.504, 0.116, 0xff831b)
        kit.box(d * 0.104, 0.143, -0.212, 0.176, 0.145, 0.084, 0x696446)
        kit.box(d * 0.122, 0.43, 0.148, 0.107, 0.461, 0.058, 0xff831b)
      }
      kit.box(0.109, 0.703, -0.134, 0.031, 0.031, 0.224, 0x222826)
      kit.box(0.076, 0.703, -0.232, 0.094, 0.047, 0.044, 0x121717)
      return
    }
    if (kontakt) {
      kit.ell(0, 0.886, 0.019, 0.306, 0.178, 0.301, 0x352a25)
      kit.box(0, 0.79, -0.131, 0.23, 0.045, 0.036, 0x242326)
      kit.box(0, 0.424, -0.149, 0.046, 0.42, 0.018, 0xefe7d0)
      kit.box(-0.119, 0.388, -0.151, 0.096, 0.122, 0.018, 0xffd874)
      return
    }
    kit.cyl(0, 0.927, 0, 0.372, 0.128, 0.357, index % 3 ? 0xecca41 : 0xfff6d4)
    kit.box(0, 0.89, -0.111, 0.389, 0.05, 0.242, 0xd7ac55)
  })
  for (const d of [-1, 1]) {
    const leg = joint(node, d * 0.12, 0.79, () => kit.box(0, -0.185, 0, 0.17, 0.39, 0.16, 0x364555))
    const knee = joint(leg, 0, -0.37, () => {
      kit.box(0, -0.166, 0, 0.162, 0.376, 0.153, 0x364555)
      kit.box(0, -0.336, -0.047, 0.189, 0.145, 0.253, 0x1e2123)
    })
    const arm = joint(trunk, d * 0.276, 0.586, () => {
      kit.box(0, -0.273, 0, 0.132, 0.574, 0.159, color)
      kit.box(0, -0.61, 0, 0.115, 0.142, 0.15, 0xb47d53)
    })
    legs.push({ d, leg, knee, arm })
  }
  function pose(x, y, z, yaw, stride, sit, stufe = 0) {
    node.position.set(x, y + Math.abs(stride) * 0.034 - stufe * 0.14, z)
    node.rotation.y = yaw
    trunk.rotation.x = -0.31 * stufe
    for (const { d, leg, knee, arm } of legs) {
      leg.rotation.x = 0.53 * stride * d + 1.41 * sit + stufe * (d > 0 ? 0.96 : 0.27)
      knee.rotation.x = -1.28 * sit - stufe * (d > 0 ? 1.24 : 0.42) - 0.25 * Math.max(0, stride * d)
      arm.rotation.x = -0.38 * stride * d + 0.49 * sit + stufe * (d > 0 ? 0.71 : 1.31)
    }
  }
  return { node, pose }
}

export function crewOf(model, pool, doors, number, lost = []) {
  for (const rig of pool) rig.node.visible = false
  const people = []
  for (let i = 0; i < number; i++) {
    const door = doors[i % doors.length],
      row = Math.floor(i / doors.length)
    const rig = (pool[i] ??= figure(model.kit, i))
    door.g.add(rig.node)
    const seat = door.sitze[row % door.sitze.length]
    people.push({ id: i, rig, door, seat, row, lost: lost.includes(i) })
  }
  model.kit.finish()
  function step(t) {
    for (const p of people) {
      const { id, rig, door, seat, row } = p
      rig.node.visible = !p.lost
      if (p.lost) continue
      const time = t - 1.5 - id * 1.63
      const walk = 5.4 + row * 0.85,
        aisle = time - walk - 2.08
      const length = 7.7 + row * 1.18
      const towards = phase(time, walk - 0.39, 0.55)
      const enter = clamp((time - walk) / 2.08, 0, 1)
      const sit = phase(aisle, 1.65, 0.65)
      const x = door.u - length * clamp(1 - time / walk, 0, 1) + (seat.x - door.u) * phase(aisle, 0, 1.56)
      const z = 2.95 * (1 - enter) + seat.z * phase(aisle, 1.22, 0.71)
      const y = 0.66 + 0.65 * phase(enter, 0.62, 0.38) - 0.57 * sit
      const yaw = ((towards - 1 + phase(aisle, 0, 0.7)) * Math.PI) / 2
      const stride = time > 0 && sit < 1 ? Math.sin(time * 7.3) * (1 - sit) : 0
      rig.pose(x, y, z, yaw, stride, sit)
      p.onboard = sit === 1
    }
  }
  return { people, step }
}
