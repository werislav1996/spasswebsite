import { pavilion, group, tube, box, white, gold, blue, ball, PI } from '../core/world.js'
import { athlete } from '../characters/athlete.js'
export function stage(w, type, players = [], ranks = []) {
  w.reset()
  pavilion(w)
  const pick = type === 'pick',
    podium = type === 'podium',
    hero = type === 'title'
  const ids = podium ? players.map((p) => p.id) : pick ? [0, 1, 2, 3] : [2, 0, 3, 1]
  const rigs = ids.map((id, i) => {
    const a = athlete(w, id, pick || podium ? '' : ['baseball', 'boxing', 'bowling', 'tennis'][i])
    if (podium) {
      const rank = ranks[i],
        height = [0.83, 0.56, 0.32, 0.12][rank]
      const base = tube(a.root, [gold, 0xc5def0, 0xe49352, blue][rank], 0, -height / 2, 0, 1.22, height)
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
      span = pick
        ? Math.max(3.8, 5.65 / aspect)
        : podium
          ? Math.max(5.15, (portrait ? 6.4 : 10.44) / aspect)
          : portrait
            ? Math.max(6, 5.4 / aspect)
            : Math.max(3.96, 7.05 / aspect)
    const z = span * 1.37
    const centre = pick
      ? 0
      : podium
        ? portrait
          ? 0
          : -span * aspect * 0.226
        : portrait
          ? 0
          : span * aspect * 0.194
    w.view(
      0,
      1.48,
      z,
      0,
      pick ? 0.93 : podium ? (portrait ? -0.1 : 1.54) : portrait ? 1.59 : 1.1,
      0,
      40,
      true,
    )
    const sorted = ranks.map((r, i) => i).sort((a, b) => ranks[a] - ranks[b])
    const order = [[0], [0, 1], [1, 0, 2], [1, 0, 2, 3]][rigs.length - 1]
    rigs.forEach((a, i) => {
      const rear = i === 0 || i === 3
      const x = pick
        ? (i - 1.5) * Math.min(1.76, span * aspect * 0.217)
        : podium
          ? (order.indexOf(sorted.indexOf(i)) - (rigs.length - 1) / 2) * 1.29
          : (i - 1.5) * (portrait ? 1.1 : 1.02)
      a.root.position.set(
        centre + x + (pick || podium || portrait ? 0 : [0.07, -0.08, -0.17, 0.024][i]),
        podium ? [0.83, 0.56, 0.32, 0.12][ranks[i]] : 0,
        pick || podium ? 0 : rear ? -0.24 : 0.18,
      )
      a.root.rotation.y =
        (pick ? 0.34 * Math.sin(t * 0.9 + i) : -0.135 * x) +
        (pick || podium ? 0 : (centre / z) * 0.63) +
        0.056 * Math.sin(t + i)
      a.pose(t, {
        demo: !pick && !podium,
        podium,
        celebrating: t - entered,
        mood: podium
          ? ranks[i] === 0
            ? 'win'
            : 'loss'
          : pick && players.some((p) => p.id === i)
            ? 'win'
            : '',
        look: 0.09 * Math.sin(t * 1.55 + i),
        twist: 0.105 * Math.sin(t * 2 + i),
      })
    })
  }
}
