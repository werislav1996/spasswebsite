// Nur im laufenden Einsatz fährt der dreiteilige BLS-Triebzug. Die Wege
// und die Radaufstandshöhe stammen aus derselben Vermessung wie das Gleis.
import { fahrnina } from '../nina.js'
import { gleisplan, bettanteil, oberkante } from '../gleisplan.js'
import { trackLevel } from '../langenthal.js'
import { embedded } from '../bahnuebergaenge.js'
import { clamp, dist } from './auftraege.js'
import { crewOf } from './adlerauge-perron.js'

const T = globalThis.THREE
const cache = new WeakMap()
export const escapeDistance = 364
export const stopLine = 119

// Am ersten Abzweig auf den westwärts durchgehenden Strang wechseln.
// Danach folgt die Strecke der jeweils geradesten Fortsetzung ab dem
// Endpunkt. Alle Entfernungen sind entlang der Schiene gemessen.
export function westgleis(model, start, limit = escapeDistance) {
  const { ways, height } = model
  const { gleise } = gleisplan(ways)
  const main = gleise[0],
    join = gleise[1].pts[0]
  const path = [main.bei(start + 30), main.bei(start)]
  let length = 0
  path[0].s = -dist(path[0], path[1])
  path[1].s = 0
  function append(x, z) {
    const last = path.at(-1)
    const d = dist(last, { x, z })
    if (d < 1e-4) return
    length += d
    path.push({ x, z, s: length })
  }
  for (const [x, z] of main.pts.slice().reverse()) if (x < start) append(x, z)
  while (length < limit + 30) {
    const p = path.at(-1),
      a = path.at(-2),
      next = []
    for (const line of ways.tracks) {
      const first = line[0] === p.x && line[1] === p.z,
        last = line.at(-2) === p.x && line.at(-1) === p.z
      if (!first && !last) continue
      const pts = []
      for (let j = 0; j < line.length; j += 2) {
        const i = first ? j : line.length - 2 - j
        pts.push([line[i], line[i + 1]])
      }
      const [[x, z], [u, v]] = pts
      if (u >= x) continue
      const [ex, ez] = pts.at(-1)
      const change = Math.abs(Math.atan2(z - v, x - u) - Math.atan2(a.z - p.z, a.x - p.x))
      next.push({ pts, change: ex === join[0] && ez === join[1] ? -1 : change })
    }
    if (!next.length && length > escapeDistance + 30) break
    if (!next.length) throw Error('Adlerauge · Keine Gleisverbindung nach Westen')
    for (const [x, z] of next.sort((a, b) => a.change - b.change)[0].pts) append(x, z)
  }
  function point(s) {
    let lo = 0,
      hi = path.length - 1
    while (hi - lo > 1) {
      const k = (lo + hi) >> 1
      if (path[k].s > s) hi = k
      else lo = k
    }
    const a = path[lo],
      b = path[hi],
      t = (s - a.s) / (b.s - a.s)
    const x = a.x + (b.x - a.x) * t,
      z = a.z + (b.z - a.z) * t
    const y = trackLevel(height, x, z) - embedded(x, z) * 0.132 + 0.146
    return new T.Vector3(x, y + (oberkante - y) * bettanteil(x, z), z)
  }
  return { path, point, length }
}

function route(model, start) {
  const { path, point } = westgleis(model, start)
  // ground.block legt die Referenz im räumlichen Index ab. Der Umriss
  // bleibt einmalig für diese Strecke registriert und ist sonst leer.
  const xs = path.map((p) => p.x),
    zs = path.map((p) => p.z)
  const body = [Math.min(...xs) - 2, Math.min(...zs) - 2, Math.max(...xs) + 2, Math.max(...zs) + 2]
  model.ground.block(body)
  body.length = 0
  const views = []
  for (let s = -24; s < escapeDistance + 25; s += 8) {
    const p = point(s)
    p.y += 2.2
    views.push(p)
  }
  return { point, body, views }
}

function trainModel(model) {
  if (cache.has(model)) return cache.get(model)
  const train = fahrnina(model)
  const rail = route(model, train.park.x)
  const pool = []
  const data = { train, rail, pool }
  cache.set(model, data)
  return data
}

export function createTrain(ctx, number, lost) {
  const { train, rail, pool } = trainModel(ctx.model)
  const { root, park, tuerpaare, teile } = train
  const original = park.gruppe.parent
  const crew = crewOf(ctx.model, pool, tuerpaare, number, lost)
  const axis = new T.Vector3()
  let running = false,
    doors = 0,
    previous = -1,
    rolling = false
  const current = {
    x: park.x,
    y: oberkante,
    z: park.z,
    name: 'BLS NINA · Gleis 1',
    h: 3.9,
    people: number,
    boarded: 0,
    lost: 0,
    speed: 0,
    travel: 0,
    hp: 165,
    maxHp: 165,
  }
  function locate(s) {
    if (previous === s) return
    previous = s
    current.travel = s
    const mid = rail.point(s)
    Object.assign(current, { x: mid.x, y: mid.y, z: mid.z })
    rail.body.length = 0
    const left = [],
      right = []
    for (const { a, e, g } of teile) {
      const l = rail.point(s - a),
        r = rail.point(s - e)
      axis.subVectors(r, l).normalize()
      g.rotation.set(0, -Math.atan2(axis.z, axis.x), Math.asin(axis.y), 'YXZ')
      g.position
        .copy(l)
        .lerp(r, 0.5)
        .addScaledVector(axis, -(a + e) / 2)
      g.updateMatrixWorld(true)
    }
    for (const u of [-park.L, -7.08, 7.08, park.L]) {
      const p = rail.point(s - u),
        q = rail.point(s - u - 1)
      const f = 1.52 / dist(p, q)
      const nx = (q.z - p.z) * f,
        nz = (p.x - q.x) * f
      left.push(p.x + nx, p.z + nz)
      right.unshift(p.x - nx, p.z - nz)
    }
    rail.body.push(...left, ...right)
  }
  function door(u) {
    doors = clamp(u, 0, 1)
    const slide = doors * doors * (3 - 2 * doors)
    for (const { paar } of tuerpaare)
      for (const { o, s } of paar) {
        o.position.x = s * 0.885 * slide
        o.position.z = Math.min(1, doors * 6) * 0.107
      }
  }
  function count() {
    current.boarded = crew.people.filter((p) => p.onboard && !p.lost).length
    current.lost = crew.people.filter((p) => p.lost).length
  }
  function casualty() {
    const p = crew.people.find((p) => p.onboard && !p.lost)
    if (!p) return false
    p.lost = true
    p.rig.node.visible = false
    count()
    return true
  }
  function start(loaded) {
    if (running) return
    running = true
    park.gruppe.removeFromParent()
    park.ring.length = 0
    ctx.scene.add(root)
    locate(0)
    door(0)
    crew.step(loaded ? Infinity : 0)
    count()
    root.updateMatrixWorld(true)
  }
  function board(t) {
    door(t / 1.35)
    crew.step(t)
    count()
    if (current.boarded + current.lost < current.people) return false
    return true
  }
  function move(dt, blocked) {
    const target = blocked ? Math.min(13, Math.sqrt(3.6 * Math.max(0, stopLine - current.travel))) : 13
    const before = current.speed
    current.speed += clamp(target - before, -dt * 1.9, dt * 1.2)
    const to = current.travel + ((before + current.speed) * dt) / 2
    if (blocked && to >= stopLine) current.speed = 0
    locate(Math.min(to, blocked ? stopLine : escapeDistance))
    current.name = 'BLS NINA · Richtung Langenthal'
    const sound = ctx.airSound,
      camera = ctx.camera.position
    const k = current.speed / 13,
      volume = (0.59 * k) / (1 + dist(camera, current) / 70)
    if (rolling || k > 0) sound?.loop?.('railRun', volume, 0, 0.12, 5400, 0.56 + k * 0.64, 'adlerauge')
    rolling = k > 0
    return current.travel >= escapeDistance
  }
  function stop() {
    if (!running) return
    if (rolling) ctx.airSound?.loop?.('railRun', 0, 0, 0.12, 5400, 1, 'adlerauge')
    root.removeFromParent()
    rail.body.length = 0
    park.ring.push(...park.umriss)
    original.add(park.gruppe)
    running = false
  }
  return {
    start,
    stop,
    move,
    board,
    door,
    crew,
    current,
    casualty,
    views: rail.views,
    get open() {
      return doors
    },
    get running() {
      return running
    },
  }
}
