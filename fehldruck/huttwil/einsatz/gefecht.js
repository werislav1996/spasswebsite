import { clamp } from './auftraege.js'
const T = globalThis.THREE
const vector = () => new T.Vector3()
export function createCombat(ctx) {
  const { player: p, scene, netz, height } = ctx
  const pool = [],
    sphere = new T.IcosahedronGeometry(1, 1),
    line = new T.BoxGeometry(1, 1, 1)
  const shot = vector(),
    up = vector(),
    aim = vector()
  let i = 0,
    noise
  function audible(from, type) {
    const ac = ctx.audioContext
    if (!ac || ctx.muted || type === 'hit') return
    const d = ctx.camera.position.distanceTo(from)
    const boom = type === 'explosion' || type === 'tank'
    if (d > (boom ? 540 : 280)) return
    if (!noise) {
      noise = ac.createBuffer(1, ac.sampleRate * 0.65, ac.sampleRate)
      const a = noise.getChannelData(0)
      for (let n = 0; n < a.length; n++) a[n] = Math.random() * 2 - 1
    }
    const s = ac.createBufferSource(),
      g = ac.createGain(),
      f = ac.createBiquadFilter(),
      t = ac.currentTime
    s.buffer = noise
    f.frequency.value = boom ? 260 : type === 'enemy' ? 1450 : 2900
    f.frequency.exponentialRampToValueAtTime(boom ? 50 : 380, t + (boom ? 0.55 : 0.14))
    g.gain.value = (boom ? 1.8 : 0.35) / (1 + d / (boom ? 110 : 42))
    g.gain.exponentialRampToValueAtTime(0.0001, t + (boom ? 0.59 : 0.16))
    s.connect(f)
    f.connect(g)
    g.connect(ac.destination)
    s.start(t)
    s.stop(t + (boom ? 0.63 : 0.17))
  }
  function fx(a, b, type = 'enemy', silent = false, size = 1) {
    const ball = type === 'explosion' || type === 'hit'
    if (!silent) audible(ball ? b : a, type)
    let o = pool[i]
    if (!o) {
      o = new T.Mesh(line, new T.MeshBasicMaterial({ transparent: true, depthWrite: false }))
      pool.push(o)
      scene.add(o)
    }
    i = (i + 1) % 80
    o.visible = true
    o.geometry = ball ? sphere : line
    o.userData = { birth: ctx.time, life: ball ? (type === 'hit' ? 0.145 : 0.68) : 0.075, ball, size }
    o.material.opacity = 1
    o.material.color.setHex(
      { explosion: 0xff9028, hit: 0xfff3b9, enemy: 0xff5533, tank: 0xffbb56 }[type] || 0xffe388,
    )
    if (ball) {
      o.position.copy(b)
      o.scale.setScalar(size * 0.25)
    } else {
      const l = aim.copy(a).distanceTo(b),
        r = type === 'tank' ? 0.055 : 0.012
      o.position.copy(a).lerp(b, 0.5)
      o.lookAt(b.x, b.y, b.z)
      o.scale.set(r, r, l)
    }
  }
  function update() {
    for (const o of pool) {
      if (!o.visible) continue
      const { birth, life, ball, size } = o.userData,
        t = (ctx.time - birth) / life
      if (t >= 1) {
        o.visible = false
        continue
      }
      o.material.opacity = 1 - t
      if (ball) {
        o.scale.setScalar((0.25 + Math.sqrt(t)) * size)
        o.position.y += size * 0.008
      }
    }
  }
  // Sichtschutz im Raum berücksichtigt Türe, Möbel und Zwischendecken.
  // Ausserhalb schneiden wir das echte Dachnetz und das Höhenprofil.
  function clear(a, b) {
    const interior = ctx.infantry?.insideVisible(a, b)
    if (interior !== undefined) return interior
    if (!netz.sichtbar(a, b)) return false
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 2.5)
    for (let k = 1; k < n; k++) {
      const f = k / n
      if (height(a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f) > a.y + (b.y - a.y) * f + 0.07) return false
    }
    return true
  }
  function visible(a, b) {
    return !ctx.arsenal?.obscured(a, b) && clear(a, b)
  }
  function trace(a, dir, max = 1600) {
    const at = (t) => up.copy(a).addScaledVector(dir, t)
    // Kürzere Abschnitte halten die Zahl der abgefragten Dachzellen klein.
    let last = 0
    for (let end = Math.min(4, max); end > last; end = Math.min(max, end + Math.min(60, end))) {
      const b = at(end)
      if (!clear(a, b) || (b.y < height(b.x, b.z) && ctx.infantry?.insideVisible(a, b) === undefined)) {
        let lo = last,
          hi = end
        while (hi - lo > 0.045) {
          const m = (lo + hi) * 0.5,
            q = at(m)
          if (clear(a, q) && (q.y >= height(q.x, q.z) || ctx.infantry?.insideVisible(a, q) !== undefined))
            lo = m
          else hi = m
        }
        return lo
      }
      last = end
    }
    return max
  }
  function shoot(from, dir, { damage = 30, range = 1600, radius = 0, spread = 0, silent = false } = {}) {
    const direction = vector().copy(dir)
    if (spread) direction.add(shot.randomDirection().multiplyScalar(Math.random() * spread)).normalize()
    const army = ctx.infantry,
      cars = ctx.vehicles
    const unit = army.raycast(from, direction, range),
      car = cars.raycast(from, direction, unit?.distance ?? range)
    const hit = car || unit,
      limit = hit?.distance ?? range
    const to = vector().copy(from).addScaledVector(direction, limit)
    // Beim direkten Treffer an der offenen Tür keine verlängerte Strahlprobe
    // durch die nächste Wand. Rauch beeinflusst Sicht, aber hält keine Kugeln auf.
    const direct = hit && clear(from, to)
    if (!direct) to.copy(from).addScaledVector(direction, trace(from, direction, limit))
    fx(from, to, radius > 2 ? 'tank' : 'rifle', silent)
    let confirmed = false
    function apply(system, target, amount) {
      system.damage(target, amount, to)
      confirmed = true
    }
    if (direct) apply(car ? cars : army, hit.target, damage)
    if (radius > 0) {
      fx(from, to, 'explosion', silent && radius < 2, clamp(radius * 0.34, 0.6, 8))
      const center = to.clone().addScaledVector(direction, -0.21)
      for (const system of [army, cars]) {
        for (const target of system === army ? army.units : cars.list) {
          if (target.hp <= 0 || target === cars.current || (direct && target === hit.target)) continue
          const body = vector().copy(target)
          body.y += system === army ? 1 : Math.min(target.h * 0.5 || 1, 2)
          const d = center.distanceTo(body)
          if (d < radius && clear(center, body)) apply(system, target, damage * (1 - d / radius))
        }
      }
    } else if (direct || limit < range || from.distanceTo(to) < range - 0.05) fx(from, to, 'hit', true, 0.14)
    if (confirmed) ctx.hitUntil = ctx.time + 0.19
    return to
  }
  function hitPlayer(amount, label = 'Treffer', from) {
    if (!['foot', 'vehicle', 'support'].includes(ctx.phase) || ctx.time < ctx.shieldUntil || p.hp <= 0) return
    if (ctx.vehicles.current) {
      ctx.vehicles.damage(ctx.vehicles.current, amount, from || p)
      return
    }
    if (from && ctx.arsenal?.blocked(from)) return
    p.hp = Math.max(0, p.hp - amount)
    ctx.lastHit = ctx.time
    if (p.hp <= 0) ctx.die(label)
  }
  return { visible, trace, fx, shoot, hitPlayer, effects: update }
}
