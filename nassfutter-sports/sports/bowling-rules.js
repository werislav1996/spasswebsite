export function scorecard(frames, limit = 10) {
  const rolls = frames.flat(),
    totals = []
  let pos = 0,
    sum = 0
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i],
      bonus = f[0] === 10 || f[0] + f[1] === 10
    const need = bonus ? 3 : 2
    if (rolls.length - pos < need) break
    sum += rolls.slice(pos, pos + need).reduce((a, b) => a + b, 0)
    totals.push(sum)
    pos += f.length
    if (i === limit - 1) break
  }
  return { sum, totals }
}
export function record(frames, n, limit = 10) {
  const f = frames.at(-1),
    last = frames.length === limit
  const reset =
    f.length === 0 ||
    (last &&
      ((f[0] === 10 && f.length === 1) ||
        (f.length === 2 && (f[1] === 10 || (f[0] + f[1] === 10 && f[0] !== 10)))))
  const strike = n === 10 && reset,
    spare = !reset && f.at(-1) + n === 10
  f.push(n)
  const over = last
    ? f.length === 3 || (f.length === 2 && f[0] + f[1] < 10)
    : n === 10 || f.length === 2
  if (over && !last) frames.push([])
  return { strike, spare, over, done: last && over, rack: strike || spare || over }
}
export function rack() {
  const pins = []
  for (let row = 0; row < 4; row++)
    for (let col = 0; col <= row; col++)
      pins.push({
        x: (col - row / 2) * 0.305,
        z: -18.29 - row * 0.264,
        vx: 0,
        vz: 0,
        angle: 0,
        omega: 0,
        dir: 0,
        off: false,
        r: 0.061,
        m: 1.55,
      })
  return pins
}
// The belly and shoulder are swept discs in the lane plane. An impulse above the
// base changes both linear momentum and tipping velocity about the support edge.
export function simulate(b, pins, dt) {
  // Die Kugel legt auch bei hohem Tempo pro Schritt höchstens gut 5 cm zurück.
  const count = Math.max(1, Math.ceil(dt * Math.max(240, Math.abs(b.vz) * 20)))
  b.impact = 0
  let total = 0
  for (let i = 0; i < count; i++) total += advance(b, pins, dt / count)
  return total
}
function advance(b, pins, dt) {
  // Die trockeneren letzten Meter übertragen mehr Seitendrall auf die Bahn.
  const u = Math.max(0, Math.min(1, (-b.z - 8.8) / 6))
  const grip = 0.12 + 0.88 * u * u * (3 - 2 * u)
  b.spin ??= b.hook || 0
  b.vx += b.spin * grip * 3.1 * dt
  b.spin *= Math.exp(-grip * dt * 1.2)
  // Rollwiderstand wirkt entlang der aktuellen Bahn, auch bei schrägem Abwurf.
  const drag = Math.max(0, 1 - ((0.37 + 0.43 * grip) * dt) / Math.max(0.01, Math.hypot(b.vx, b.vz)))
  b.vx *= drag
  b.vz *= drag
  b.x += b.vx * dt
  b.z += b.vz * dt
  if (!b.gutter && Math.abs(b.x) > 0.548 && b.z > -18.26) {
    b.gutter = true
    b.rail = Math.sign(b.x) * 0.663
    b.spin = 0
  }
  if (b.gutter) {
    b.rail ??= Math.sign(b.x || 1) * 0.663
    b.vx += ((b.rail - b.x) * 345 - 21 * b.vx) * dt
    b.vz = Math.min(0, b.vz + 0.65 * dt)
  }
  let hits = 0
  function collide(a, c, offset) {
    const dx = c.x - a.x - offset * Math.sin(a.dir),
      dz = c.z - a.z - offset * Math.cos(a.dir)
    const dist = Math.hypot(dx, dz) || 0.001,
      overlap = a.r + c.r - dist
    if (overlap <= 0) return
    const x = dx / dist,
      z = dz / dist,
      inv = 1 / a.m + 1 / c.m
    const turn = offset ? Math.min(2, 0.17 * a.omega * Math.cos(a.angle)) : 0
    const approach =
      (a.vx - c.vx + turn * Math.sin(a.dir)) * x + (a.vz - c.vz + turn * Math.cos(a.dir)) * z
    const restitution = a === b ? 0.42 : offset ? 0.28 : 0.37
    const kick = (approach * (1 + restitution)) / inv
    const sliding = (a.vz - c.vz) * x - (a.vx - c.vx) * z + (a === b ? b.spin * 1.8 : 0)
    const friction =
      Math.sign(sliding) * Math.min((Math.abs(sliding) / inv) * 0.23, Math.max(0, kick) * 0.085)
    for (const [p, d] of [
      [a, -1],
      [c, 1],
    ]) {
      p.x += (d * x * overlap) / inv / p.m
      p.z += (d * z * overlap) / inv / p.m
      if (kick <= 0) continue
      p.vx += (d * (x * kick - z * friction)) / p.m
      p.vz += (d * (z * kick + x * friction)) / p.m
      if (p !== b && p.angle < 1.5) {
        p.omega += kick * (p === c && offset ? 2.35 : 1.98)
        if (p.angle < 0.3) p.dir = Math.atan2(p.vx, p.vz)
      }
    }
    if (kick > 0.55) {
      hits++
      if (kick > b.impact) {
        b.impact = kick
        b.impactX = c.x
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = pins[i]
    if (a.off) continue
    if (!b.gutter) collide(b, a, 0)
    for (let j = 0; j < 10; j++) {
      const c = pins[j]
      if (i === j || c.off) continue
      if (i < j) collide(a, c, 0)
      if (a.angle > 0.24) collide(a, c, 0.19 * Math.sin(a.angle))
    }
    const drag = Math.max(0, 1 - dt * (1.6 + 2.5 / (Math.hypot(a.vx, a.vz) + 0.001)))
    a.vx *= drag
    a.vz *= drag
    a.x += dt * a.vx
    a.z += dt * a.vz
    a.omega += dt * (48 * Math.sin(a.angle - 0.21) - a.omega * 0.47)
    a.angle += a.omega * dt
    if (a.angle < 0) {
      a.angle = 0
      a.omega = 0
    }
    if (a.angle > Math.PI / 2 || Math.abs(a.x) > 0.63 || a.z < -19.63) {
      a.angle = Math.PI / 2
      if (a.omega > 3.6 && !a.rebounded) {
        a.rebounded = true
        a.omega = -Math.min(2.8, a.omega * 0.17)
      } else a.omega = 0
    }
  }
  return hits
}

// Messpunkte nach dem tiefsten Punkt über die Zeit interpolieren. Dadurch
// hängt der Drall nicht vom letzten zufällig gelieferten Pointer-Event ab.
export function release(s, start, aim) {
  const low = s.path.reduce((m, a) => (a[1] < m[1] ? a : m))
  const swing = s.dy - low[1]
  const duration = Math.max(0, s.age - low[2])
  const slope = (s.dx - low[0]) / Math.max(0.075, swing)
  const pace = Math.min(4, Math.max(0.3, swing / Math.max(0.08, duration)))
  let bend = 0
  if (duration > 0.025 && swing > 0.09) {
    let j = s.path.indexOf(low) + 1
    for (let k = 1; k <= 9; k++) {
      const t = low[2] + (duration * k) / 10
      while (j < s.path.length && s.path[j][2] < t) j++
      if (j >= s.path.length) break
      const [x, y, at] = s.path[j - 1]
      const [x1, y1, end] = s.path[j]
      const f = (t - at) / Math.max(0.00001, end - at)
      const offset = x + (x1 - x) * f - low[0]
      const forward = y + (y1 - y) * f - low[1]
      bend += (forward * slope - offset) / (9 * swing)
    }
  }
  const trim = (v, dead) => Math.sign(v) * Math.max(0, Math.abs(v) - dead)
  const hook = Math.max(-0.55, Math.min(0.55, trim(bend, 0.012) * 2.25))
  const direction = Math.max(-1, Math.min(1, trim(slope - bend * 0.72, 0.026)))
  const speed = 6.1 + 1.55 * pace + Math.min(1, s.back * 4)
  return {
    x: start,
    z: 0,
    vx: speed * ((aim - start) / 18.29 + direction * 0.069),
    vz: -speed,
    hook,
    spin: hook,
    r: 0.108,
    m: 6.5,
    dir: 0,
  }
}
