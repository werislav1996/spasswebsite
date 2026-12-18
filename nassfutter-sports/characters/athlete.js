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
    const boot = group(shin, 0, -0.343, 0)
    legs.push({ leg, shin, boot })
    tube(leg, ink, 0, -0.091, 0, 0.273, 0.27, 0.328)
    tube(leg, c, 0, -0.201, 0, 0.276, 0.046, 0.331)
    ball(leg, body, 0, -0.246, 0, 0.192, 0.34, 0.225)
    tube(shin, body, 0, -0.16, 0, 0.17, 0.342)
    tube(shin, white, 0, -0.24, 0, 0.186, 0.164)
    tube(shin, c, 0, -0.189, 0, 0.19, 0.031)
    ball(boot, cat ? fur : white, 0, -0.01, 0.062, 0.252, 0.186, 0.409)
    ball(boot, cat ? 0x42455b : c, 0, -0.064, 0.063, 0.258, 0.087, 0.423)
    if (cat)
      for (let j = -1; j <= 1; j++) ball(boot, 0x90929b, j * 0.076, 0, 0.206, 0.103, 0.122, 0.153)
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
    ball(
      hand,
      boxing ? ink : body,
      -d * (boxing ? 0.117 : 0.071),
      -0.02,
      0.06,
      boxing ? 0.15 : 0.085,
    )
    if (boxing) {
      tube(hand, white, 0, -0.145, 0, 0.251, 0.13)
      tube(hand, ink, 0, -0.15, 0, 0.254, 0.05)
    } else if (cat)
      for (let j = -1; j <= 1; j++)
        ball(hand, 0xb9b9c2, j * 0.057, -0.01, 0.07, 0.071, 0.118, 0.102)
    arms.push({ d, shoulder, elbow, hand, upper, lower, joint })
  }
  const tool = group(arms[1].hand)
  gear(tool, sport, c)
  const shade = shadow(root, 0, 0, 1.49, 1.07)
  const food = group(chest)
  if (id === 0 && !sport) {
    ball(food, 0xd98932, 0, -0.061, 0, 0.36, 0.104, 0.32)
    ball(food, 0x6c3320, 0, -0.013, 0, 0.38, 0.08, 0.34)
    box(food, 0xffc632, 0, 0.019, 0, 0.293, 0.023, 0.276).rotation.y = 0.59
    ball(food, 0x79bd32, 0, 0.04, 0, 0.394, 0.052, 0.35)
    ball(food, 0xffac4d, 0, 0.091, 0, 0.365, 0.148, 0.34)
    for (let i = 0; i < 6; i++)
      ball(
        food,
        white,
        0.11 * Math.sin(i * 2.4),
        0.149,
        0.087 * Math.cos(i * 2.4),
        0.027,
        0.015,
        0.014,
      )
    batch(food)
  }
  const axis = new V(),
    pole = new V(),
    handTarget = new V(),
    axisRotation = new THREE.Quaternion()
  let reaction = '',
    since = -10,
    previousTime = 0,
    stride = id,
    pace = 0
  const ease = (u) => {
    u = clamp(u, 0, 1)
    return u * u * (3 - 2 * u)
  }
  const pulse = (x, width) => Math.max(0, 1 - (x / width) ** 2)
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
    react(mood, time) {
      reaction = mood
      since = time
    },
    pose(t, p = {}) {
      const dt = clamp(t - previousTime, 0, 0.09)
      previousTime = t
      pace += ((p.run || 0) - pace) * (1 - Math.exp(-dt * 18))
      stride += dt * (5 + pace * 10)
      const age = t - since,
        mode = p.mood || reaction
      const strength = p.mood ? 1 : ease(age / 0.17) * (1 - ease((age - 0.78) / 0.45))
      const win = mode === 'win' ? strength : 0,
        loss = mode === 'loss' ? strength : 0,
        near = mode === 'near' ? strength : 0,
        surprise = mode === 'surprise' ? strength : 0,
        relief = mode === 'relief' ? strength : 0
      const phase = t * 2.48 + id * 1.66,
        sway = Math.sin(phase),
        demo = p.demo
      const cycle = (p.celebrating ?? age) % 3.4
      const lift = win * pulse(cycle - 0.54, 0.29)
      const landing = win * (pulse(cycle - 0.16, 0.13) + pulse(cycle - 0.92, 0.15))
      const jump =
        (p.hop || 0) +
        near * (id === 2 ? 0.072 : 0) * pulse(cycle - 0.48, 0.23) +
        lift * [0.079, 0, 0.235, 0.035][id]
      const bite =
        id === 0 && p.podium && win
          ? ease((cycle - 0.8) / 0.65) * (1 - ease((cycle - 2.47) / 0.57))
          : 0
      const weight = clamp((p.shift || 0) + 0.14 * sway + 0.24 * loss, -1, 1)
      const crouch =
        (p.bend || 0) +
        loss * [0.23, 0.06, 0.13, 0.14][id] +
        landing * 0.31 +
        near * 0.14 +
        relief * 0.17 * pulse(cycle - 0.61, 0.31)
      const breath = 0.006 * sway
      const run = pace * (1 - strength)
      const balance = weight * 0.065 + run * 0.035 * Math.sin(stride)
      const groundY =
        0.737 +
        breath -
        (boxing ? 0.026 : 0) -
        0.19 * crouch -
        run * (0.038 + 0.033 * Math.cos(2 * stride))
      hips.position.set(balance, groundY + jump, -crouch * 0.115 + (p.step || 0) * 0.074)
      shade.scale.set(1 - jump * 0.65, 1 - jump * 0.65, 1)
      chest.rotation.set(
        0.017 * sway + crouch + (p.lean || 0) - 0.13 * lift,
        (p.twist || 0) + 0.105 * run * Math.sin(stride) + 0.079 * weight,
        (p.tilt || 0) - 0.08 * weight + 0.07 * win * sway,
      )
      head.rotation.set(
        (p.nod || 0) +
          near * [0.31, 0.08, 0.12, -0.08][id] -
          surprise * 0.21 +
          relief * 0.18 * Math.sin(cycle * 7) +
          0.033 * Math.cos(phase) +
          loss * [0.33, 0.06, 0.21, -0.15][id] -
          0.29 * crouch +
          win * (id === 1 ? 0.14 * Math.sin(7 * cycle) * pulse(cycle - 0.67, 0.58) : -0.12) +
          0.19 * bite,
        (p.look ?? 0.135 * Math.sin(phase * 0.56)) +
          near * (id === 1 ? 0.47 : 0.32 * Math.sin(age * 6)) +
          loss * (id === 1 ? 0.46 : 0.31 * Math.sin(t * 6.1)) -
          0.1 * weight,
        0.022 * sway + win * 0.065 * sway + loss * (id === 3 ? -0.23 : 0.09),
      )
      face.animate?.(t, null, false)
      if (!cat) {
        face.expression.y = clamp(
          surprise * 0.65 +
            near * 0.24 +
            lift * 0.68 +
            loss * 0.19 +
            bite * (0.37 + 0.24 * Math.sin(t * 15)),
          0,
          0.8,
        )
        face.expression.x = Math.max(
          face.expression.x,
          relief * 0.68 * pulse(age - 0.42, 0.18),
          loss * (id === 1 ? 0.4 : 0.16) + landing * 0.26,
        )
      }
      food.visible = !!(p.podium && win && id === 0)
      if (food.visible) food.position.set(0, 0.35 + 0.57 * bite, 0.485 - 0.13 * bite)
      if (cat) {
        face.expression.x = clamp(1 - Math.abs((t % 3.71) - 1.5) * 13, 0, 1)
        face.mood.set(
          win * 0.86 + relief * 0.4,
          0.15 + 0.63 * loss + near * 0.39,
          0.4 + surprise * 0.43,
          0,
        )
        face.ears.forEach(
          (ear, k) =>
            (ear.rotation.z =
              (k ? 1 : -1) *
              (-0.16 - (k ? 0.61 : 0.09) * near - 0.43 * loss + 0.19 * win + 0.085 * sway)),
        )
        tail.forEach((o, j) => {
          o.rotation.x = 0.19 + 0.07 * Math.cos(t * 3 + j * 0.3)
          o.rotation.y =
            (0.18 + 0.12 * loss) * Math.sin(phase * (1 + loss) + j * 0.21) + 0.035 * win
        })
      }
      // Feste Sohlen im Stand. Die beiden Beinsegmente treffen sich am Knie.
      for (const [i, { leg, shin, boot }] of legs.entries()) {
        const d = i ? 1 : -1,
          step = (p.step || 0) * d
        const swing = run * d * Math.sin(stride),
          upStep = run * Math.max(0, d * Math.cos(stride))
        const side = d * (boxing ? 0.166 : 0.076) - balance + (p.lateral ? swing * 0.19 : 0)
        const forward = step * 0.16 + (p.lateral ? 0.03 : 0.197) * swing + 0.1 * crouch
        const drop = groundY - 0.104 - upStep * 0.146 - lift * (id === 2 ? 0.098 : 0.02)
        const vertical = Math.hypot(drop, side),
          length = clamp(Math.hypot(vertical, forward), 0.24, 0.6609)
        const knee = Math.acos(
          clamp((length ** 2 - 0.318 ** 2 - 0.343 ** 2) / (2 * 0.318 * 0.343), -1, 1),
        )
        const thigh =
          -Math.atan2(forward, vertical) -
          Math.atan2(0.343 * Math.sin(knee), 0.318 + 0.343 * Math.cos(knee))
        leg.rotation.set(thigh, 0, Math.atan2(side, drop), 'ZXY')
        shin.rotation.x = knee
        boot.quaternion
          .copy(shin.quaternion)
          .invert()
          .multiply(axisRotation.copy(leg.quaternion).invert())
        boot.rotateX(upStep * 0.38)
        boot.rotateY(d * 0.11)
      }
      tool.rotation.set(-0.24, 0, -0.32)
      for (const [i, a] of arms.entries()) {
        const { d, shoulder, elbow, hand, upper, lower, joint } = a
        const h = hand.position.set(
          d * 0.39,
          -0.04 + 0.029 * sway,
          0.14 - run * d * 0.34 * Math.sin(stride),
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
        if (near || relief || surprise) {
          if (near)
            handTarget.set(d * 0.32, id === 1 ? 0.53 + 0.09 * Math.sin(16 * age) : 0.17, 0.39)
          if (relief) handTarget.set(d * 0.19, i ? 0.27 : 0.5, 0.36)
          if (surprise) handTarget.set(d * 0.54, 0.58, 0.35)
          h.lerp(handTarget, near + relief + surprise)
        }
        if (win) {
          if (id === 0 && p.podium)
            handTarget.set(d * 0.198, 0.353 + 0.57 * bite, 0.464 - 0.13 * bite)
          else if (id === 1)
            handTarget.set(d * (i ? 0.42 : 0.31), i ? 0.94 + 0.15 * lift : 0.16, i ? 0.18 : 0.28)
          else if (id === 3)
            handTarget.set(d * (i ? 0.36 : 0.41), i ? 1.12 : 0.13, i ? 0.341 : 0.17)
          else handTarget.set(d * (0.51 + 0.09 * sway), 1.06 + 0.13 * lift + 0.09 * d * sway, 0.16)
          h.lerp(handTarget, win)
        }
        if (loss) {
          if (id === 0) handTarget.set(d * 0.422, 0.33 + 0.1 * sway, 0.455)
          if (id === 1) handTarget.set(d * 0.33, 0.155, 0.187)
          if (id === 2) handTarget.set(d * 0.28, i ? 0.527 : 0.03, i ? 0.375 : 0.13)
          if (id === 3) handTarget.set(d * 0.204, 0.39, 0.343)
          h.lerp(handTarget, loss)
        }
        if (p.tool && d === 1) tool.rotation.set(...p.tool)
        elbow.lerpVectors(shoulder, h, 0.5)
        // Die Beugerichtung senkrecht auf die Schulter-Hand-Achse projizieren.
        axis.subVectors(h, shoulder)
        const fold = Math.sqrt(Math.max(0, 0.365 ** 2 - axis.lengthSq() / 4))
        axis.normalize()
        pole
          .set(d * 0.63, -0.83, -0.49)
          .addScaledVector(axis, -pole.dot(axis))
          .normalize()
        elbow.addScaledVector(pole, fold)
        joint.position.copy(elbow)
        link(upper, shoulder, elbow)
        link(lower, elbow, h)
      }
    },
  }
  rig.pose(0)
  return rig
}
