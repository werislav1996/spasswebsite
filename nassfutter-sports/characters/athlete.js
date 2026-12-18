import {
  V,
  PI,
  clamp,
  group,
  ball,
  bar,
  box,
  tube,
  hoop,
  batch,
  shadow,
  white,
  ink,
  gold,
  mesh,
} from '../core/world.js'
export const cast = [
  {
    name: 'Martin',
    face: 'Martin',
    color: '#ff711c',
    win: 'Zeit für den Siegerburger!',
    loss: 'Das war nur das Aufwärmen.',
  },
  {
    name: 'Diana',
    face: 'Diana',
    color: '#ed307e',
    win: 'Und jetzt bitte pünktlich zur Siegerehrung.',
    loss: 'Die Revanche steht schon im Kalender.',
  },
  {
    name: 'Lara',
    face: 'Lara',
    color: '#8c48de',
    win: 'Gipfel erreicht. Wo geht’s weiter?',
    loss: 'Ich kenne jetzt eine Abkürzung.',
  },
  {
    name: 'General Ted',
    face: 'Ted',
    color: '#087bf1',
    win: 'Die Geschäftsleitung nimmt den Pokal. Und die Sauce.',
    loss: 'Die Geschäftsleitung prüft den Entscheid.',
  },
]
const fur = 0x71727f,
  skin = 0xf3a273
export function bowlingBall(p, c, x, y, z, r) {
  const a = group(p, x, y, z)
  mesh(
    a,
    new THREE.SphereGeometry(r, 28, 18),
    new THREE.MeshPhongMaterial({ color: c, shininess: 48, specular: 0xb3d3fa }),
  )
  for (const [u, v] of [
    [-0.18, 0.37],
    [0.18, 0.37],
    [0, -0.15],
  ])
    ball(a, ink, r * u, r * v, r * Math.sqrt(1 - u * u - v * v), 0.19 * r)
  return a
}
function gear(a, s, c) {
  if (s === 'tennis') {
    tube(a, ink, 0, 0.17, 0, 0.07, 0.46)
    tube(a, white, 0, 0.39, 0, 0.063, 0.22)
    const rim = hoop(a, c, 0, 0.85, 0, 0.62, 0.82, 0.3)
    rim.geometry = new THREE.TorusGeometry(0.44, 0.043, 8, 32)
    for (let i = -3; i <= 3; i++) {
      const k = Math.sqrt(1 - (i * i) / 16)
      bar(a, white, [-0.245 * k, 0.85 + i * 0.083, 0], [0.245 * k, 0.85 + i * 0.083, 0], 0.011)
      bar(a, white, [i * 0.062, 0.85 - 0.345 * k, 0], [i * 0.062, 0.85 + 0.345 * k, 0], 0.011)
    }
    for (const j of [-1, 1]) bar(a, c, [0, 0.28, 0], [j * 0.13, 0.54, 0], 0.04)
  } else if (s === 'baseball') {
    tube(a, ink, 0, 0.15, 0, 0.07, 0.43)
    mesh(
      a,
      new THREE.CylinderGeometry(0.077, 0.04, 0.87, 16),
      new THREE.MeshLambertMaterial({ color: 0xf3bd79 }),
      0,
      0.76,
      0,
    )
    tube(a, c, 0, 0.94, 0, 0.15, 0.06)
    ball(a, 0xf3bd79, 0, 1.19, 0, 0.154, 0.085, 0.154)
  } else if (s === 'golf') {
    tube(a, ink, 0, 0.12, 0, 0.055, 0.29)
    tube(a, 0xc4d5df, 0, 0.68, 0, 0.033, 0.83)
    ball(a, ink, 0.066, 1.12, 0, 0.23, 0.12, 0.14)
  } else if (s === 'bowling') bowlingBall(a, c, 0, 0.17, 0.07, 0.235)
  batch(a)
}
const up = new V(0, 1, 0),
  diff = new V()
function link(m, a, b) {
  diff.subVectors(b, a)
  m.position.copy(a).addScaledVector(diff, 0.5)
  m.scale.y = diff.length() + 0.045
  m.quaternion.setFromUnitVectors(up, diff.normalize())
}
export function athlete(w, id, sport = '', parent = w.scene) {
  const cfg = cast[id],
    cat = id === 3,
    c = cfg.color,
    body = cat ? fur : skin
  const root = group(parent),
    hips = group(root, 0, 0.76, 0),
    chest = group(hips),
    head = group(chest, 0, 0.77, 0.016)
  const face = MT.faces.attach(head, cfg.face)
  if (!face) throw Error('Das Porträt von ' + cfg.name + ' konnte nicht geladen werden.')
  head.scale.setScalar(cat ? 0.89 : 0.69)
  const kit = group(chest)
  const wide = id === 0 ? 0.68 : cat ? 0.649 : 0.566
  ball(kit, ink, 0, 0.015, 0, wide, 0.41, 0.455)
  tube(kit, c, 0, 0.363, 0, wide, 0.56, 0.445)
  ball(kit, c, 0, 0.61, 0, wide + 0.012, 0.26, 0.459)
  tube(kit, white, 0, 0.135, 0, wide + 0.008, 0.048, 0.45)
  tube(kit, body, 0, 0.713, 0, 0.25, 0.19)
  tube(kit, white, 0, 0.676, 0, 0.35, 0.057, 0.345)
  for (const d of [-1, 1]) {
    bar(kit, white, [d * 0.258, 0.63, 0.09], [d * 0.185, 0.15, 0.18], 0.032)
    bar(kit, white, [d * 0.17, 0.33, -0.2], [d * 0.17, 0.63, -0.17], 0.036)
  }
  const badge = group(kit, 0.091, 0.502, 0.216)
  MT.paw(badge, 0, 0, 0, 0.142, white)
  MT.paw(kit, 0, 0.444, -0.226, 0.245, white)
  batch(kit)
  const tail = []
  let tip = group(hips, 0, 0.02, -0.19)
  if (cat)
    for (let j = 0; j < 8; j++) {
      tip = group(tip, 0, 0, -0.105)
      tail.push(tip)
      ball(tip, j > 5 ? 0x4a4e60 : fur, 0, 0, 0, 0.137, 0.139, 0.21)
    }
  const legs = [],
    arms = [],
    boxing = sport === 'boxing'
  for (const d of [-1, 1]) {
    const leg = group(hips, d * 0.169, 0, 0),
      shin = group(leg, 0, -0.318, 0)
    legs.push({ leg, shin })
    tube(leg, ink, 0, -0.091, 0, 0.273, 0.27, 0.328)
    tube(leg, c, 0, -0.201, 0, 0.276, 0.046, 0.331)
    ball(leg, body, 0, -0.246, 0, 0.192, 0.34, 0.225)
    tube(shin, body, 0, -0.16, 0, 0.17, 0.342)
    tube(shin, white, 0, -0.24, 0, 0.186, 0.164)
    tube(shin, c, 0, -0.189, 0, 0.19, 0.031)
    ball(shin, cat ? fur : white, 0, -0.353, 0.062, 0.252, 0.186, 0.409)
    ball(shin, cat ? 0x42455b : c, 0, -0.407, 0.063, 0.258, 0.087, 0.423)
    if (cat)
      for (let j = -1; j <= 1; j++) ball(shin, 0x90929b, j * 0.076, -0.343, 0.206, 0.103, 0.122, 0.153)
    const shoulder = new V(d * 0.311, 0.561, 0),
      elbow = new V(),
      hand = group(chest)
    const upper = tube(chest, c, 0, 0, 0, 0.2, 1),
      lower = tube(chest, body, 0, 0, 0, 0.159, 1)
    ball(chest, c, ...shoulder.toArray(), 0.217)
    const joint = ball(chest, body, 0, 0, 0, 0.171)
    ball(
      hand,
      boxing ? c : body,
      0,
      0,
      0,
      boxing ? 0.342 : 0.203,
      boxing ? 0.348 : 0.222,
      boxing ? 0.384 : 0.22,
    )
    ball(hand, boxing ? ink : body, -d * (boxing ? 0.117 : 0.071), -0.02, 0.06, boxing ? 0.15 : 0.085)
    if (boxing) {
      tube(hand, white, 0, -0.145, 0, 0.251, 0.13)
      tube(hand, ink, 0, -0.15, 0, 0.254, 0.05)
    } else if (cat)
      for (let j = -1; j <= 1; j++) ball(hand, 0xb9b9c2, j * 0.057, -0.01, 0.07, 0.071, 0.118, 0.102)
    arms.push({ d, shoulder, elbow, hand, upper, lower, joint })
  }
  const tool = group(arms[1].hand)
  gear(tool, sport, c)
  shadow(root, 0, 0, 1.49, 1.07)
  root.traverse((o) => {
    if (o.isMesh && !o.material.transparent) o.castShadow = true
  })
  const rig = {
    root,
    head,
    hips,
    chest,
    arms,
    tool,
    face,
    id,
    pose(t, p = {}) {
      const phase = t * 2.5 + id * 1.66,
        sway = Math.sin(phase),
        run = p.run || 0,
        hit = p.hit || 0
      const win = p.mood === 'win',
        loss = p.mood === 'loss',
        demo = p.demo
      const bounce = win ? Math.abs(Math.sin(t * (4 + id))) : 0
      const crouch = (p.bend || 0) + (loss ? [0.23, 0.06, 0.1, 0.21][id] : 0)
      hips.position.y =
        0.76 +
        0.009 * sway +
        run * 0.035 * Math.abs(Math.cos(12 * t)) +
        bounce * [0.17, 0.045, 0.24, 0.09][id] -
        crouch * 0.23
      chest.rotation.set(
        0.025 * sway + crouch + (p.lean || 0),
        p.twist || 0,
        (p.tilt || 0) + (win ? 0.07 * sway : 0),
      )
      head.rotation.set(
        0.04 * Math.cos(phase) + (loss ? [0.35, 0.05, 0.18, -0.14][id] : 0) - crouch * 0.32,
        (p.look ?? 0.135 * Math.sin(phase * 0.56)) + (loss ? 0.27 * Math.sin(phase) : 0),
        0.026 * sway + (win ? 0.1 * sway : 0),
      )
      face.animate?.(t, null, win && sway > 0.2)
      if (cat) {
        face.expression.x = clamp(1 - Math.abs((t % 3.71) - 1.5) * 13, 0, 1)
        face.mood.set(win ? 0.8 : 0, loss ? 0.7 : 0.15, 0.4, 0)
        face.ears.forEach(
          (ear, k) => (ear.rotation.z = (k ? 1 : -1) * ((loss ? -0.55 : -0.16) + 0.085 * sway)),
        )
        tail.forEach((o, j) => {
          o.rotation.x = 0.19 + 0.07 * Math.cos(t * 3 + j * 0.3)
          o.rotation.y = 0.22 * Math.sin(phase + j * 0.21)
        })
      }
      for (const [i, { leg, shin }] of legs.entries()) {
        const d = i ? 1 : -1
        leg.rotation.x = -0.1 - crouch * 0.5 + run * d * 0.59 * Math.sin(t * 12)
        leg.rotation.z = d * (boxing ? 0.29 : 0.121)
        shin.rotation.x = 0.14 + crouch * 0.94 + run * Math.max(0, -d * Math.cos(t * 12)) * 0.55
      }
      tool.rotation.set(-0.24, 0, -0.32)
      for (const [i, a] of arms.entries()) {
        const { d, shoulder, elbow, hand, upper, lower, joint } = a
        const h = hand.position.set(
          d * 0.39,
          -0.04 + 0.029 * sway,
          0.14 + run * d * 0.41 * Math.sin(t * 12),
        )
        if (demo && d === 1) {
          h.set(0.44, 0.4 + 0.13 * sway, 0.36)
          tool.rotation.z = -0.35 - 0.23 * sway
          if (sport === 'bowling') h.set(0.23, 0.14 + 0.09 * sway, 0.46)
          if (sport === 'tennis') {
            h.set(0.34, 0.3 + 0.06 * sway, 0.3)
            tool.rotation.z = 0.1 + 0.08 * sway
          }
          if (sport === 'golf') tool.rotation.z = -2.78
        }
        if (boxing) h.set(d * 0.27, (demo ? 0.5 : 0.71) + d * 0.045 * sway, 0.5)
        if (p.hands?.[i]) h.fromArray(p.hands[i])
        if (win) h.set(d * (0.44 + 0.16 * sway), [1.12, 0.87, 1.1, 0.92][id] + 0.12 * d * sway, 0.17)
        if (loss) h.set(d * 0.42, id === 1 ? 0.22 : -0.088, id === 2 ? 0.39 : 0.12)
        if (p.tool && d === 1) tool.rotation.set(...p.tool)
        elbow.lerpVectors(shoulder, h, 0.5)
        const fold = Math.sqrt(Math.max(0, 0.36 ** 2 - shoulder.distanceToSquared(h) / 4))
        elbow.x += d * fold * 0.54
        elbow.y -= fold * 0.72
        elbow.z -= fold * 0.37
        joint.position.copy(elbow)
        link(upper, shoulder, elbow)
        link(lower, elbow, h)
      }
    },
  }
  rig.pose(0)
  return rig
}
