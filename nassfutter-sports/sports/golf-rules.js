// Coordinates are [metres east, metres down the course]. Each waypoint carries
// the width of its fairway. Hazards are ellipses [x,z,radiusX,radiusZ].
export const courses = [
  [
    'Seeblick',
    3,
    [
      [0, 0, 15],
      [5, 55, 14],
      [0, 108, 13],
    ],
    [[19, 51, 13, 23]],
    [[-11, 96, 6, 9]],
    [1, 0],
    1,
  ],
  [
    'Apfelhain',
    4,
    [
      [0, 0, 13],
      [-24, 102, 17],
      [-31, 166, 16],
      [4, 246, 12],
    ],
    [[14, 126, 27, 32]],
    [
      [-42, 157, 8, 12],
      [16, 238, 9, 7],
    ],
    [-2, 1],
    2,
  ],
  [
    'Föhnpass',
    5,
    [
      [0, 0, 17],
      [13, 109, 16],
      [39, 205, 15],
      [22, 305, 17],
      [-19, 392, 14],
    ],
    [
      [-32, 300, 28, 39],
      [0, 209, 18, 22],
    ],
    [
      [45, 182, 8, 14],
      [-6, 391, 7, 10],
    ],
    [3, -1],
    4,
  ],
  [
    'Inselgrün',
    3,
    [
      [0, 0, 14],
      [-9, 59, 16],
      [12, 141, 13],
    ],
    [[0, 114, 79, 44]],
    [[1, 134, 4, 7]],
    [-1, -2],
    1.4,
  ],
  [
    'Rebberg',
    4,
    [
      [0, 0, 15],
      [36, 107, 15],
      [33, 209, 13],
      [8, 288, 12],
    ],
    [[-14, 166, 29, 56]],
    [
      [-4, 94, 14, 21],
      [19, 275, 8, 11],
    ],
    [4, 0],
    5,
  ],
  [
    'Mühlbach',
    4,
    [
      [0, 0, 15],
      [-38, 153, 15],
      [5, 229, 16],
      [16, 321, 15],
    ],
    [
      [2, 91, 69, 13],
      [-9, 254, 56, 12],
    ],
    [
      [-29, 131, 7, 20],
      [4, 316, 5, 14],
    ],
    [0, 3],
    2.4,
  ],
  [
    'Steilwand',
    3,
    [
      [0, 0, 16],
      [1, 62, 10],
      [-25, 166, 14],
    ],
    [[26, 129, 28, 49]],
    [
      [-17, 151, 6, 8],
      [-37, 170, 6, 13],
    ],
    [-4, 2],
    6,
  ],
  [
    'Doppelknick',
    5,
    [
      [0, 0, 17],
      [-30, 118, 18],
      [29, 273, 13],
      [22, 364, 14],
      [-9, 448, 13],
    ],
    [
      [32, 155, 37, 62],
      [-35, 315, 28, 66],
    ],
    [
      [11, 253, 8, 11],
      [11, 410, 9, 24],
      [-21, 449, 7, 9],
    ],
    [2, -4],
    4.5,
  ],
  [
    'Hafenfinal',
    4,
    [
      [0, 0, 14],
      [7, 90, 12],
      [-23, 226, 14],
      [17, 338, 13],
    ],
    [
      [26, 195, 41, 56],
      [-49, 251, 23, 44],
      [0, 310, 64, 12],
    ],
    [
      [-14, 227, 7, 14],
      [28, 337, 6, 13],
    ],
    [-3, -3],
    3,
  ],
].map(([name, par, path, water, sand, wind, hill]) => {
  const [x, z] = path.at(-1)
  return { name, par, path, water, sand, wind, hill, x, z }
})
export function roundCourses({ training, cup, cupCourse = 0, option }) {
  if (training) return [courses[option ? 0 : 2]]
  if (cup) return [courses[cupCourse] ?? courses[0]]
  return option ? courses : courses.slice(0, 3)
}
export function distance(h, b) {
  return Math.hypot(h.x - b.x, h.z - b.z)
}
export function height(h, x, z) {
  const ramp = Math.min(1, Math.hypot(x - h.x, z - h.z) / 28)
  return (
    h.hill * (0.48 * Math.sin(z * 0.031) + 0.25 * Math.cos(0.064 * x + 0.017 * z)) * ramp +
    0.014 * (x - h.x) * (1 - ramp)
  )
}
export function lie(h, x, z) {
  if (Math.abs(x) > 70 || z < -20 || z > h.z + 28) return 'Aus'
  const inside = ([a, b, r, s]) => ((x - a) / r) ** 2 + ((z - b) / s) ** 2 < 1
  if (Math.hypot(h.x - x, h.z - z) < 10.7) return 'Grün'
  if (h.water.some(inside)) return 'Wasser'
  if (h.sand.some(inside)) return 'Sand'
  let prev = h.path[0]
  for (const v of h.path.slice(1)) {
    if (z >= prev[1] && z <= v[1]) {
      const u = (z - prev[1]) / (v[1] - prev[1])
      if (Math.abs(x - prev[0] - (v[0] - prev[0]) * u) < prev[2] + u * (v[2] - prev[2]))
        return 'Fairway'
    }
    prev = v
  }
  return 'Rough'
}
export function next(h, state) {
  let far = -1,
    index = -1
  state.forEach((a, i) => {
    if (!a.finished && distance(h, a) > far) {
      index = i
      far = distance(h, a)
    }
  })
  return index
}
export function finishStroke(p, penalty, holed) {
  p.shots += penalty ? 2 : 1
  p.finished = holed || p.shots >= 10
  if (!holed && p.finished) p.shots = 11
}
export function label(strokes, par) {
  return strokes === 1
    ? 'Hole-in-One'
    : strokes === 11
      ? 'Aufgenommen'
      : {
          '-3': 'Albatross',
          '-2': 'Eagle',
          '-1': 'Birdie',
          0: 'Par',
          1: 'Bogey',
          2: 'Double Bogey',
        }[strokes - par] || '+' + (strokes - par)
}
export function inCup(distance, speed) {
  return distance <= 0.235 && speed < 5.4
}

export function advanceBall(h, b, dt) {
  const ground = lie(h, b.x, b.z)
  if (ground === 'Aus' || (ground === 'Wasser' && b.y <= height(h, b.x, b.z) + 0.089))
    return 'penalty'
  const step = 0.15,
    base = height(h, b.x, b.z) + 0.083
  let speed = Math.hypot(b.vx, b.vz)
  if (b.y <= base + 0.004 && b.vy <= 0) {
    b.y = base
    if (inCup(distance(h, b), speed)) {
      b.y -= 0.16
      return 'cup'
    }
    if (b.vy < -2 && ground !== 'Sand') {
      b.vy *= -0.29
      b.vx *= 0.78
      b.vz *= 0.78
    } else {
      b.vy = 0
      const drag = { Grün: 1.68, Fairway: 2.63, Sand: 16, Rough: 6.4 }[ground] || 4
      if (speed < 0.13) return 'rest'
      const k = Math.max(0, 1 - (drag * dt) / speed)
      b.vx = b.vx * k - (6 * dt * (height(h, b.x + step, b.z) + 0.083 - base)) / step
      b.vz = b.vz * k - (6 * dt * (height(h, b.x, b.z + step) + 0.083 - base)) / step
    }
  } else {
    b.vy -= 9.81 * dt
    b.vx += (h.wind[0] * 0.31 - b.vx * 0.059) * dt
    b.vz += (h.wind[1] * 0.31 - b.vz * 0.059) * dt
  }
  b.x += b.vx * dt
  b.z += b.vz * dt
  b.y += b.vy * dt
}
