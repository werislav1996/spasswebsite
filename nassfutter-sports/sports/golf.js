import {
  group,
  mesh,
  ball,
  tube,
  box,
  tree,
  white,
  ink,
  clamp,
  shadow,
  resort,
  stands,
  paint,
  batch,
  PI,
} from '../core/world.js'
import { athlete } from '../characters/athlete.js'
import {
  roundCourses,
  distance,
  height,
  lie,
  next,
  finishStroke,
  label,
  advanceBall,
} from './golf-rules.js'
const clubs = [
  ['Driver', 56, 0.34],
  ['Holz', 47, 0.42],
  ['Eisen', 36, 0.57],
  ['Wedge', 24, 0.85],
  ['Putter', 8.2, 0],
]
function landscape(w, h) {
  const s = w.scene,
    p = group(s)
  s.fog.density = 0.0028
  const terrain = new THREE.PlaneGeometry(160, h.z + 60, 80, Math.ceil((h.z + 60) / 2))
  terrain.rotateX(-PI / 2)
  terrain.translate(0, 0, -h.z / 2)
  const pos = terrain.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setY(i, height(h, pos.getX(i), -pos.getZ(i)))
  terrain.computeVertexNormals()
  const map = paint(512, 1024, (c, W, H) => {
    const colors = {
      Fairway: ['#75c944', '#88d64b'],
      Grün: ['#abe861', '#b6eb64'],
      Sand: ['#ffdb91', '#ffdf95'],
      Wasser: ['#1eafe1', '#24b8df'],
      Rough: ['#2cab66', '#33af5d'],
      Aus: ['#248d67', '#28925f'],
    }
    for (let i = 0; i < W; i += 2)
      for (let j = 0; j < H; j += 2) {
        const x = (i / W) * 160 - 80,
          z = h.z + 30 - (j / H) * (h.z + 60)
        c.fillStyle = colors[lie(h, x, z)][Math.floor((z + 80) / 8) % 2]
        c.fillRect(i, j, 2, 2)
      }
  })
  mesh(s, terrain, new THREE.MeshLambertMaterial({ map })).receiveShadow = true
  for (let i = 0; i < 132; i++) {
    const x = 67 * Math.sin(i * 73.36),
      z = ((i * 29.11) % (h.z + 28)) - 7
    if (lie(h, x, z) === 'Rough' && Math.hypot(x, z) > 14 && distance(h, { x, z }) > 15)
      tree(p, x, height(h, x, z) - 0.26, -z, 1.3 + (i % 7) * 0.33, i % 3 === 1)
  }
  for (const d of [-1, 1]) ball(p, 0x0d6ec7, 1.9 * d, height(h, 1.9 * d, 0), 0, 0.27)
  batch(p)
  for (const d of [-1, 1]) {
    const x = h.x + 10 * d,
      z = h.z + 6
    const gallery = stands(w, x, -z, 8, -d * 0.86, 1, true)
    gallery.position.y = height(h, x, z)
    gallery.scale.setScalar(1.23)
  }
  const pin = group(s, h.x, 0.042, -h.z)
  tube(pin, ink, 0, 0, 0, 0.46, 0.036)
  tube(pin, white, 0, 1.46, 0, 0.063, 2.91)
  const flag = box(pin, 0xff4934, 0.62, 2.62, 0, 1.21, 0.57, 0.052)
  const breeze = Math.atan2(h.wind[1], h.wind[0] || 0.001)
  w.ticks.push((t) => {
    flag.rotation.y = breeze + 0.23 * Math.sin(t * 4.2) + 0.048 * Math.sin(t * 10)
    flag.position.set(
      0.6 * Math.cos(flag.rotation.y),
      2.62 + 0.03 * Math.sin(5.8 * t),
      -0.6 * Math.sin(flag.rotation.y),
    )
  })
  return map.image
}
export function create({
  cpu = 0,
  w,
  P,
  option,
  training,
  cup,
  cupCourse = 0,
  flash,
  score,
  tools,
  sound,
  say,
  stat,
  done,
}) {
  const total = P.map(() => 0),
    holes = roundCourses({ training, cup, cupCourse, option }),
    limit = holes.length
  let h,
    players,
    rigs,
    ball3,
    dot,
    dots,
    guide = [],
    map,
    who,
    club,
    angle,
    phase,
    t = 0,
    timer = 0,
    force = 0,
    grip = null,
    hole = 0,
    b,
    trial = 0
  tools.innerHTML = `<canvas width="154" height="210" aria-label="Bahnenübersicht"></canvas><select aria-label="Schläger">${clubs.map(([name], i) => `<option value="${i}">${name}</option>`).join('')}</select><meter min="0" max="1" value="0"></meter>`
  const select = tools.querySelector('select'),
    meter = tools.querySelector('meter'),
    ctx = tools.querySelector('canvas').getContext('2d')
  select.onchange = () => {
    club = +select.value
    info()
  }
  function build() {
    w.reset()
    h = holes[hole]
    const old = w.scene.children.length
    resort(w, false)
    for (const obj of w.scene.children.slice(old)) {
      obj.scale.set(3, 1.3, 3)
      obj.position.z = -h.z / 2
      obj.scale.z = Math.max(3, h.z / 72 + 1)
    }
    map = landscape(w, h)
    rigs = P.map((p) => athlete(w, p.id, 'golf'))
    players = P.map(() => ({
      x: training && option ? h.x : 0,
      z: training && option ? h.z - 4 - (trial % 5) : 0,
      shots: 0,
      finished: false,
    }))
    ball3 = ball(w.scene, white, 0, 0, 0, 0.169)
    dot = shadow(w.scene, 0, 0, 0.39, 0.39)
    dots = Array.from({ length: 11 }, () => ball(w.scene, white, 0, 0, 0, 0.102))
    who = 0
    address()
  }
  function info(hint) {
    const d = distance(h, b),
      wind = Math.atan2(h.wind[0], h.wind[1]) - angle
    const arrow = '↑↗→↘↓↙←↖'.charAt((Math.round((wind * 4) / PI) + 16) % 8)
    const sideSlope =
      (height(h, b.x + Math.cos(angle), b.z - Math.sin(angle)) -
        height(h, b.x - Math.cos(angle), b.z + Math.sin(angle))) /
      2
    const slope =
      Math.abs(sideSlope) < 0.003
        ? 'eben'
        : 'Gefälle ' + (sideSlope > 0 ? '← ' : '→ ') + Math.abs(sideSlope * 100).toFixed(1) + ' %'
    score(
      [
        P[who].name,
        h.name + ' · ' + (cup ? 'Bahn ' + (cupCourse + 1) : (hole + 1) + '/' + limit) + ' · Par ' + h.par,
        d.toFixed(1) + ' m',
        arrow + ' ' + Math.hypot(...h.wind).toFixed(1) + ' m/s',
        lie(h, b.x, b.z) + ' · Schlag ' + (players[who].shots + 1),
      ],
      phase === 'ready'
        ? hint || (club === 4 ? 'Putten · ' + slope : 'Zielen · Zurückziehen · Abschlagen')
        : '',
    )
  }
  function address() {
    const a = players[who]
    b = { x: a.x, z: a.z, y: height(h, a.x, a.z) + 0.083 }
    const d = distance(h, a)
    club = d < 16 ? 4 : d < 64 || lie(h, b.x, b.z) === 'Sand' ? 3 : d < 142 ? 2 : d < 194 ? 1 : 0
    angle = Math.atan2(h.x - a.x, h.z - a.z)
    rigs.forEach((o, i) => {
      o.root.visible = i === who
    })
    guide = []
    force = 0
    grip = null
    meter.value = 0
    phase = 'ready'
    timer = 0
    select.disabled = !!(cpu && who)
    select.value = club
    const r = rigs[who]
    r.root.position.set(b.x - 0.93 * Math.cos(angle), b.y - 0.083, -b.z - 0.93 * Math.sin(angle))
    r.root.rotation.y = PI / 2 - angle
    flash(P[who].name + ' ist dran', 0.86)
    info()
  }
  function input(type, g) {
    if (phase !== 'ready' || (cpu && who && g.id !== 'cpu')) return
    if (type === 'down' && grip === null) {
      grip = g.id
      g.aim = angle
      g.action = null
      return
    }
    if (g.id !== grip) return
    guide = []
    if (type === 'cancel') {
      grip = null
      angle = g.aim
      force = meter.value = 0
      info()
      return
    }
    if (!g.action && Math.max(Math.abs(g.dx), Math.abs(g.dy), g.back) > 0.025) {
      g.action =
        !g.key && g.back < 0.035 && Math.abs(g.dx) > Math.abs(g.dy) * 1.35 ? 'aim' : 'strike'
    }
    if (type === 'up') grip = null
    if (!g.action) return
    if (g.action === 'aim') {
      angle = g.aim + g.dx * (club === 4 ? 0.64 : 1.26)
      info()
      return
    }
    const swing = g.dy + g.back
    const low = g.path.reduce((m, a) => (a[1] < m[1] ? a : m))
    const pace = clamp(0.9 + (swing / Math.max(0.075, g.age - low[2])) * 0.055, 0.9, 1.05)
    const power = Math.max(g.back * 3.45, swing * 1.84)
    force = clamp(power * (club === 4 ? 0.92 + 0.15 * power : pace), 0, 1)
    meter.value = force
    const a = angle + (g.dx - low[0]) * (club === 4 ? 0.14 : 0.27)
    const [, speed, loft] = clubs[club],
      ground = lie(h, b.x, b.z)
    const velocity =
      speed *
      force *
      (ground === 'Sand' ? (club === 3 ? 0.82 : 0.48) : ground === 'Rough' ? 0.84 : 1)
    const launch = {
      vx: velocity * Math.sin(a) * Math.cos(loft),
      vz: velocity * Math.cos(a) * Math.cos(loft),
      vy: velocity * Math.sin(loft),
    }
    if (type !== 'up') {
      const preview = { ...b, ...launch }
      // Dieselbe Bahn wie der Schlag, bis zum ersten Bodenkontakt oder Puttende.
      for (let i = 0; i < 1680; i++) {
        const ended = advanceBall(h, preview, 1 / 120)
        if (
          training &&
          club === 4 &&
          guide.length < dots.length &&
          Math.hypot(preview.x - b.x, preview.z - b.z) >= (guide.length + 1) * 0.32
        )
          guide.push([preview.x, preview.z])
        if (ended) break
        if (club !== 4 && preview.vy <= 0 && preview.y <= height(h, preview.x, preview.z) + 0.087)
          break
      }
      const length = Math.hypot(preview.x - b.x, preview.z - b.z)
      info(
        (training && swing < 0.036 ? 'Probe · ' : '') +
          Math.round(force * 100) +
          ' % · ' +
          (club === 4 ? 'Putt' : 'Flug') +
          ' ≈ ' +
          length.toFixed(club === 4 ? 1 : 0) +
          ' m',
      )
      return
    }
    if (swing < 0.036) {
      force = meter.value = 0
      info('Probeschwung · Vorwärts wischen zum Schlag')
      return
    }
    Object.assign(b, launch)
    phase = 'strike'
    timer = 0
    select.disabled = true
  }
  function resolve(penalty, holed) {
    const a = players[who],
      d = Math.hypot(b.x - a.x, b.z - a.z)
    if (!penalty) {
      a.x = b.x
      a.z = b.z
    }
    finishStroke(a, penalty, holed)
    if (holed) {
      stat(who, 'golf', a.shots)
      sound('cheer')
    }
    const msg = penalty
      ? lie(h, b.x, b.z) + ' · +1'
      : holed || a.finished
        ? training && option && holed
          ? 'Eingelocht!'
          : label(a.shots, h.par)
        : d.toFixed(1) + ' m'
    const surface = lie(h, b.x, b.z)
    const remaining = distance(h, b)
    if (holed || penalty || surface === 'Sand' || remaining < 0.95)
      rigs[who].react(
        holed ? (a.shots > h.par ? 'relief' : 'win') : remaining < 0.95 ? 'near' : 'loss',
        t + 0.22,
      )
    if (penalty) {
      if (surface === 'Wasser') sound('water')
      sound('miss')
      say(surface === 'Wasser' ? 'water' : 'out')
    } else if (holed) {
      sound('cup')
      const overPar = a.shots - h.par
      let result = 'over'
      if (training && option) result = 'putt'
      else if (a.shots === 1) result = 'ace'
      else if (overPar <= -2) result = 'eagle'
      else if (overPar <= 1) result = ['birdie', 'par', 'bogey'][overPar + 1]
      const lastHole = !training && hole + 1 === limit && players.every((p) => p.finished)
      const finalPutt = lastHole && club === 4 && result === 'over'
      say(finalPutt ? 'finishPutt' : result, {
        priority: 2,
        delay: 0.14,
        budget: lastHole ? 3.2 : 1.4,
      })
    } else if (a.finished) say('limit')
    else if (surface === 'Sand') {
      if (!b.sandContact) sound('sand')
      say('sand')
    } else if (remaining < 0.95) say('near')
    else if (club === 4 && d < 1.3 && remaining > 2) say('short')
    else if (surface === 'Grün' && club !== 4) say('green')
    else if (d > 100 && surface === 'Fairway') say('nice')
    const feedback =
      training && club === 4 && !penalty && !holed
        ? (b.z < h.z - 0.3
            ? 'Zu kurz'
            : b.z > h.z + 0.3
              ? 'Zu lang'
              : b.x < h.x
                ? 'Links vorbei'
                : 'Rechts vorbei') +
          ' · ' +
          remaining.toFixed(1) +
          ' m übrig'
        : msg
    flash(feedback, 1.3)
    phase = 'rest'
    timer = 0
  }
  function physics(dt) {
    const falling = -b.vy
    const result = advanceBall(h, b, dt)
    if (!result && falling > 1 && b.vy >= 0) {
      const sand = lie(h, b.x, b.z) === 'Sand'
      b.sandContact = sand
      sound(
        sand ? 'sand' : 'grass',
        clamp((b.x - h.x) / 35, -0.72, 0.72),
        clamp(falling / 15, 0.26, 1.1),
      )
    }
    if (result) return resolve(result === 'penalty', result === 'cup')
    if (timer > 14) resolve(false, false)
  }
  build()
  return {
    input,
    step(dt) {
      t += dt
      timer += dt
      if (cpu && who && phase === 'ready' && timer > 1.3) {
        const d = distance(h, b)
        const inaccuracy = (Math.random() - 0.5) * (0.29 - 0.044 * cpu)
        const power = clamp(Math.sqrt(d / [220, 177, 125, 61, 16][club]) * (1 + inaccuracy), 0.13, 1)
        const move = { id: 'cpu', dx: inaccuracy, dy: power * 0.25, back: power * 0.29,
          age: 0.41, path: [[0, -power * 0.29, 0.16]] }
        input('down', move)
        input('up', move)
      }
      if (phase === 'strike' && timer > 0.19) {
        sound(club === 4 ? 'putt' : club === 0 ? 'golf' : 'iron', 0, 0.52 + force * 0.66)
        if (lie(h, b.x, b.z) === 'Sand') sound('sand', 0, 0.78)
        phase = 'flight'
        timer = 0
        info()
      }
      if (phase === 'flight') {
        for (let i = 0; i < (club === 4 ? 1 : 3) && phase === 'flight'; i++) physics(dt)
      }
      if (phase === 'rest' && timer > 1.4) {
        if (training) {
          trial++
          players[0] = {
            x: option ? h.x : 0,
            z: option ? h.z - [4, 2, 6, 8][trial % 4] : 0,
            shots: 0,
            finished: false,
          }
          address()
          return
        }
        who = next(h, players)
        if (who < 0) {
          players.forEach((a, i) => (total[i] += a.shots))
          if (++hole >= limit)
            return done(
              total.map((v) => -v),
              'Golf · Schläge',
            )
          build()
        } else address()
      }
    },
    draw() {
      const r = rigs[Math.max(0, who)],
        ready = phase === 'ready',
        dx = Math.sin(angle),
        dz = Math.cos(angle)
      const putting = club === 4,
        follow = phase === 'flight' || phase === 'rest'
      const swing = ready
        ? -force
        : phase === 'strike'
          ? Math.min(0, timer / 0.19 - 1)
          : clamp(timer * 4, 0, 1)
      r.root.rotation.y = PI / 2 - angle
      const arc = swing * (putting ? 0.31 : 1)
      r.pose(t, {
        shift: -arc * 0.94,
        step: 0.29,
        tilt: 0.09 * arc,
        bend: 0.24 - 0.095 * Math.max(0, arc),
        nod: 0.31 - 0.35 * (follow ? clamp((timer - 0.07) * 3.8, 0, 1) : 0),
        look: 0.44 + (follow ? 0.24 * clamp(timer * 3, 0, 1) : 0),
        twist: arc * 0.63,
        hands: [
          [-0.05 - 0.27 * arc, 0.17 + 0.47 * arc * arc, 0.34],
          [0.02 - 0.27 * arc, 0.09 + 0.47 * arc * arc, 0.35],
        ],
        tool: [2.34, arc * 0.38, arc * 1.79],
      })
      const dist = putting ? 3.76 : follow ? 8.4 : 5.05
      if (
        phase === 'rest' &&
        timer > 0.41 &&
        (players[who].finished || ['Wasser', 'Sand', 'Aus'].includes(lie(h, b.x, b.z)))
      ) {
        const p = r.root.position
        w.view(p.x + 3.26 * dz, p.y + 1.23, p.z + 3.26 * dx, p.x, p.y + 1.01, p.z, 43, true)
      } else
        w.view(
          b.x - dx * dist,
          b.y + (putting ? 2.8 : follow ? 4.4 : 2.39),
          -b.z + dz * dist,
          b.x + dx * 3,
          b.y + (follow ? -1 : 0.01),
          -b.z - dz * 3,
          50,
        )
      ball3.position.set(b.x, b.y, -b.z)
      ball3.scale.setScalar(follow && !putting ? 0.45 : 0.172)
      dot.position.set(b.x, height(h, b.x, b.z) + 0.043, -b.z)
      dots.forEach((o, i) => {
        const n = (i + 1) * (putting ? 0.54 : 1.36),
          path = training && putting && force > 0,
          [x, z] = (path && guide[i]) || [b.x + dx * n, b.z + dz * n]
        o.visible = ready && (!path || !!guide[i])
        o.position.set(x, height(h, x, z) + 0.1, -z)
      })
      ctx.drawImage(map, 0, 0, 154, 210)
      function mark(x, z, c, r) {
        ctx.fillStyle = c
        ctx.beginPath()
        ctx.arc(((x + 80) / 160) * 154, ((h.z + 30 - z) / (h.z + 60)) * 210, r, 0, PI * 2)
        ctx.fill()
      }
      mark(h.x, h.z, '#ff3030', 6)
      mark(b.x, b.z, 'white', 5)
      if (ready) mark(b.x + dx * distance(h, b), b.z + dz * distance(h, b), '#15264a', 3.7)
    },
    dispose() {
      select.onchange = null
    },
  }
}
