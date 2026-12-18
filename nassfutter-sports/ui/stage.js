import { pavilion, group, tube, box, white, gold, blue, ball, PI } from '../core/world.js'
import { athlete } from '../characters/athlete.js'
export function stage(w, type, players = [], ranks = [], sport) {
  w.reset()
  pavilion(w)
  if (type === 'lesson') return lesson(w, players[0].id, sport)
  const podium = type === 'podium',
    lobby = type === 'lobby'
  const ids = podium ? players.map((p) => p.id) : [2, 0, 3, 1]
  const rigs = ids.map((id, i) => {
    const a = athlete(w, id, podium ? '' : ['baseball', 'boxing', 'bowling', 'tennis'][i])
    if (podium) {
      const rank = ranks[i],
        height = [0.83, 0.56, 0.32, 0.12][rank]
      const base = tube(
        a.root,
        [gold, 0xc5def0, 0xe49352, blue][rank],
        0,
        -height / 2,
        0,
        1.22,
        height,
      )
      base.receiveShadow = true
      if (rank < 3) {
        for (const d of [-1, 1]) {
          const ribbon = box(a.chest, blue, d * 0.075, 0.51, 0.229, 0.056, 0.29, 0.027)
          ribbon.rotation.z = -d * 0.46
        }
        const medal = tube(a.chest, [gold, 0xc5def0, 0xe49352][rank], 0, 0.368, 0.267, 0.205, 0.045)
        medal.rotation.x = PI / 2
      }
    }
    return a
  })
  if (podium) {
    const confetti = []
    for (let i = 0; i < 74; i++)
      confetti.push(
        box(
          w.scene,
          [gold, 0xff475e, 0x08b8de, white][i % 4],
          Math.sin(17 * i) * 5,
          0,
          Math.cos(13 * i) * 2,
          0.07,
          0.13,
          0.016,
        ),
      )
    w.ticks.push((t) =>
      confetti.forEach((m, i) => {
        m.position.y = 5.5 - ((i * 0.217 + t * (1 + (i % 3) * 0.2)) % 5.6)
        m.rotation.set(i + t * 3, t * 4 + i, Math.sin(t * 3 + i))
      }),
    )
  }
  let entered
  return (t) => {
    entered ??= t
    const aspect = w.cam.aspect,
      portrait = aspect < 1.12,
      span = podium
        ? Math.max(5.15, (portrait ? 6.4 : 10.44) / aspect)
        : portrait
          ? Math.max(6, 5.4 / aspect)
          : lobby
            ? Math.max(4.47, 9.44 / aspect)
            : Math.max(3.96, 7.05 / aspect)
    const z = span * 1.37
    const centre = podium
      ? portrait
        ? 0
        : -span * aspect * 0.226
      : portrait
        ? 0
        : span * aspect * (lobby ? 0.27 : 0.194)
    w.view(0, 1.48, z, 0, podium ? (portrait ? -0.1 : 1.54) : portrait ? 1.59 : 1.1, 0, 40, true)
    const sorted = ranks.map((r, i) => i).sort((a, b) => ranks[a] - ranks[b])
    const order = [[0], [0, 1], [1, 0, 2], [1, 0, 2, 3]][rigs.length - 1]
    rigs.forEach((a, i) => {
      a.root.visible = !(lobby && portrait)
      const rear = i === 0 || i === 3
      const x = podium
        ? (order.indexOf(sorted.indexOf(i)) - (rigs.length - 1) / 2) * 1.29
        : (i - 1.5) * (portrait ? 1.1 : 1.02)
      a.root.position.set(
        centre + x + (podium || portrait ? 0 : [0.07, -0.08, -0.17, 0.024][i]),
        podium ? [0.83, 0.56, 0.32, 0.12][ranks[i]] : 0,
        podium ? 0 : rear ? -0.24 : 0.18,
      )
      a.root.rotation.y = -0.135 * x + (podium ? 0 : (centre / z) * 0.63) + 0.056 * Math.sin(t + i)
      a.pose(t, {
        demo: !podium,
        podium,
        celebrating: t - entered,
        mood: podium ? (ranks[i] === 0 ? 'win' : 'loss') : '',
        look: 0.09 * Math.sin(t * 1.55 + i),
        twist: 0.105 * Math.sin(t * 2 + i),
      })
    })
  }
}

// Ein langsamer Schwung mit der gewählten Figur. Bei reduzierter Bewegung
// bleibt sie in der Kontaktpose, die Bedienung funktioniert sofort.
function lesson(w, id, sport) {
  const rig = athlete(w, id, sport)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let start
  return (t) => {
    start ??= t
    const narrow = w.cam.aspect <= 1.1
    const span = Math.max(3.65, 5.9 / w.cam.aspect)
    w.view(0, 1.48, span * 1.37, 0, 1.05, 0, 40, true)
    rig.root.position.set(narrow ? 0 : span * w.cam.aspect * 0.274, 0, 0)
    rig.root.rotation.y = sport === 'golf' ? -0.94 : -0.52
    const u = reduced.matches ? 0.53 : ((t - start) % 2.45) / 2.45
    const stroke = Math.sin(Math.PI * u) ** 4
    const arc = -Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * u)
    const pose = {
      step: 0.42 + 0.28 * stroke,
      shift: arc * 0.73,
      twist: 0.52 * arc,
      bend: 0.09,
      look: -0.12,
    }
    if (sport === 'golf') {
      pose.bend = 0.23
      pose.nod = 0.23
      pose.hands = [
        [-0.08 - arc * 0.27, 0.16 + 0.49 * arc * arc, 0.37],
        [0.02 - arc * 0.27, 0.09 + 0.49 * arc * arc, 0.38],
      ]
      pose.tool = [2.34, arc * 0.38, arc * 1.79]
    } else if (sport === 'bowling') {
      pose.bend += 0.39 * stroke
      pose.hands = [
        [-0.46 - 0.27 * stroke, 0.21 + 0.26 * stroke, 0.13],
        [0.41, 0.13 - 0.53 * stroke + 0.46 * arc, 0.61 * arc + 0.28 * stroke],
      ]
      pose.tool = [1.85, 0, 0]
    } else if (sport === 'boxing') {
      pose.twist = -0.26 * stroke
      pose.hands = [
        [-0.23, 0.74, 0.41],
        [0.25 - 0.18 * stroke, 0.61 + 0.28 * stroke, 0.41 + 0.61 * stroke],
      ]
    } else {
      const bat = sport === 'baseball'
      const grip = [0.32 - 0.53 * arc, 0.4 + 0.12 * stroke, 0.17 + 0.38 * stroke]
      pose.hands = [bat ? [grip[0] - 0.09, grip[1], grip[2]] : [-0.41, 0.34, 0.22], grip]
      pose.tool = [0.21 + 1.37 * stroke, 0, arc * 1.78 - 0.24]
    }
    rig.pose(reduced.matches ? 0 : t, pose)
  }
}
