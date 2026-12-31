// Stellplätze und Sicht beruhen auf denselben Räumen, Möbeln und Dachflächen wie der Rundgang.
const T = globalThis.THREE
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const oben = (p, h = 1.4) => new T.Vector3(p.x, p.y + h, p.z)
const golden = Math.PI * (3 - Math.sqrt(5))

// Nur einmal je betretenem Haus die massiven Bauteile aus dem Instanzpuffer lesen.
// Im lokalen System ist jede Wand, Decke und Schrankseite ein Einheitswürfel.
function raumKoerper(r) {
  const boxes = [],
    m = new T.Matrix4(),
    s = new T.Vector3()
  r.gruppe.updateWorldMatrix(true, true)
  r.gruppe.traverse((o) => {
    if (!o.isInstancedMesh || o.geometry.type !== 'BoxGeometry' || o.material.transparent) return
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m)
      m.premultiply(o.matrixWorld)
      s.setFromMatrixScale(m)
      if (Math.max(s.x, s.z) < 0.32 || s.y < 0.044) continue
      const e = m.elements
      const a = (Math.abs(e[0]) + Math.abs(e[4]) + Math.abs(e[8])) / 2
      const b = (Math.abs(e[1]) + Math.abs(e[5]) + Math.abs(e[9])) / 2
      const c = (Math.abs(e[2]) + Math.abs(e[6]) + Math.abs(e[10])) / 2
      boxes.push({
        x0: e[12] - a,
        x1: e[12] + a,
        y0: e[13] - b,
        y1: e[13] + b,
        z0: e[14] - c,
        z1: e[14] + c,
        inv: m.clone().invert().elements,
      })
    }
  })
  return boxes
}
function blockiert(boxes, a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    dz = b.z - a.z
  const x0 = Math.min(a.x, b.x),
    x1 = Math.max(a.x, b.x)
  const y0 = Math.min(a.y, b.y),
    y1 = Math.max(a.y, b.y)
  const z0 = Math.min(a.z, b.z),
    z1 = Math.max(a.z, b.z)
  next: for (const o of boxes) {
    if (x1 < o.x0 || x0 > o.x1 || z1 < o.z0 || z0 > o.z1 || y1 < o.y0 || y0 > o.y1) continue
    const e = o.inv
    let l = 0,
      h = 1
    for (let i = 0; i < 3; i++) {
      const p = a.x * e[i] + a.y * e[i + 4] + a.z * e[i + 8] + e[i + 12]
      const d = dx * e[i] + dy * e[i + 4] + dz * e[i + 8]
      if (Math.abs(d) < 1e-9) {
        if (Math.abs(p) > 0.5) continue next
      } else {
        const u = (-0.5 - p) / d,
          v = (0.5 - p) / d
        l = Math.max(l, Math.min(u, v))
        h = Math.min(h, Math.max(u, v))
        if (l > h) continue next
      }
    }
    return true
  }
  return false
}
function insideRoom(r, p) {
  if ((p.x - r.X) ** 2 + (p.z - r.Z) ** 2 > r.reichweite ** 2) return false
  const [x, d] = r.lokal(p.x, p.z),
    y = p.y - r.Y
  if (d < 0 || y < (r.keller?.y ?? 0) - 0.1) return false
  for (const e of r.etagen) {
    if (y >= e.y - 0.05 && y <= e.y + e.h + 0.05 && x >= e.l && x <= e.r && d >= e.v && d <= e.t) return true
  }
  const ceiling = r.form?.hoehe(x, d) ?? ((d < r.v && r.vorhoehe) || r.h)
  return y >= -0.1 && y <= ceiling && r.boden(x, d) !== undefined
}

export function world(ctx) {
  const { floor, height, innen, netz } = ctx,
    rooms = innen.raeume
  const geometry = new Map()
  const posts = rooms.map((r) => {
    const { x, z } = r.ziel
    const near = Math.min(...rooms.filter((g) => g !== r).map((g) => dist(g.ziel, r.ziel)))
    const radius = Math.max(18, Math.min(32, near * 0.47))
    return { id: r.key, name: r.name, x, z, y: height(x, z), radius, captured: false }
  })
  const byId = new Map(posts.map((p) => [p.id, p]))
  const roomAt = (p) => rooms.find((r) => insideRoom(r, p))
  function postAt(p = ctx.player) {
    if (p.layer === 'room') return byId.get(p.postId)
    if (p === ctx.player && ctx.phase === 'vehicle' && p.y > height(p.x, p.z) + 4) return null
    const room = roomAt(p)
    if (room) return byId.get(room.key)
    if (p.dachY !== undefined || p.layer === 'roof') {
      const id = netz.stand(p.x, p.z)?.id
      const roof = rooms.find((r) => r.id === id)
      if (roof) return byId.get(roof.key)
    }
    let found = null,
      closest = Infinity
    for (const post of posts) {
      const d = dist(post, p)
      if (d <= post.radius && d < closest) {
        found = post
        closest = d
      }
    }
    return found
  }
  function openSky(a, b) {
    if (!netz.sichtbar(a, b)) return false
    const n = Math.ceil(dist(a, b) / 2)
    for (let i = 1; i < n; i++) {
      const k = i / n
      if (height(a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k) > a.y + (b.y - a.y) * k + 0.07) return false
    }
    return true
  }
  function insideVisible(a, b) {
    const ra = roomAt(a),
      rb = roomAt(b),
      r = ra || rb
    if (!r) return
    if (ra !== rb) {
      if (ra && rb) return false
      const [x, d] = r.lokal((ra ? b : a).x, (ra ? b : a).z)
      const [u, v] = r.lokal((ra ? a : b).x, (ra ? a : b).z)
      if (d >= 0) return false
      const f = -d / (v - d)
      const h = (ra ? b.y : a.y) * (1 - f) + (ra ? a.y : b.y) * f - r.Y
      // Automatische Schiebetür. Die lichte Breite folgt innenraeume.update.
      const [px, pd] = r.lokal(ctx.player.x, ctx.player.z),
        reichweite = r.tor ? 4.95 : 3.86
      if (ctx.phase !== 'foot' || Math.abs(ctx.player.y - r.Y) > 1) return false
      const fraction = Math.max(0, Math.min(1, (reichweite - Math.hypot(px, pd)) / (reichweite - 1.4)))
      if (
        h <= 0 ||
        h >= (r.tor ?? 2.34) ||
        Math.abs(x * (1 - f) + u * f) >= r.breite * 0.5 * fraction * fraction * (3 - 2 * fraction)
      )
        return false
      // Von der offenen Tür aus reicht der Blick bis auf die Strasse.
      // Ab der Schwelle gelten wieder Gelände und übrige Gebäude.
      if (d < -reichweite) {
        const outside = ra ? b : a,
          inside = ra ? a : b
        const q = new T.Vector3().copy(outside).lerp(inside, (-1.2 - d) / (v - d))
        if (!openSky(outside, q)) return false
      }
    }
    if (!geometry.has(r)) geometry.set(r, raumKoerper(r))
    return !blockiert(geometry.get(r), a, b)
  }
  // Deterministische Spirale. Kein Zufall beim Laden alter Einsätze.
  function free(x, z, radius = 10, min = 0, accept = () => true, angle = 0) {
    const n = Math.ceil((radius * radius - min * min) * 2) + 1
    for (let i = 0; i < n; i++) {
      const a = angle + i * golden,
        d = Math.sqrt(min * min + i * 0.5)
      const p = { x: x + d * Math.sin(a), z: z + d * Math.cos(a) }
      if (floor.frei(p.x, p.z) && accept(p)) return { ...p, y: height(p.x, p.z) }
    }
  }
  // Ein Posten auf dem Dach braucht eine einsehbare Kante und festen Stand.
  function lookout(origin, id, samples = 440) {
    for (let i = 2; i < samples; i++) {
      const a = i * golden,
        d = Math.sqrt(i * 0.86)
      const x = origin.x + d * Math.sin(a),
        z = origin.z + d * Math.cos(a)
      const roof = netz.stand(x, z)
      if (!roof || roof.steil || roof.y < origin.y + 3 || (id && roof.id !== id)) continue
      const p = { x, z, y: roof.y }
      if (roomAt(oben(p, 1.2))) continue
      const view = { x: origin.x - 6 * Math.sin(a), z: origin.z - 6 * Math.cos(a) }
      if (!floor.frei(view.x, view.z)) continue
      view.y = height(view.x, view.z)
      if (!openSky(oben(p, 1.2), oben(view, 1.68))) continue
      // Eine zweite Perspektive verhindert, dass nur ein einzelner Pixel zwischen
      // Dachkante und Aufbauten überhaupt anvisierbar ist.
      for (let j = 0; j < 30; j++) {
        const l = j * 2.4,
          r = 8 + j * 0.78
        const q = { x: x + Math.sin(l) * r, z: z + Math.cos(l) * r }
        if (!floor.frei(q.x, q.z)) continue
        q.y = height(q.x, q.z)
        if (openSky(oben(p, 1.2), oben(q, 1.68))) return p
      }
    }
  }
  function populate(add) {
    const guards = ['sturm', 'mg', 'funker', 'soldat', 'sani']
    for (const [idx, post] of posts.entries()) {
      const r = rooms[idx]
      const opts = { postId: post.id, layer: 'room' }
      for (const e of [{ nr: 0, y: 0, start: r.start }, ...r.etagen]) {
        const [x, d] = e.start
        // Die erprobten Einstiegspunkte der Stockwerke liegen an begehbaren Wegen.
        // Entlang des freien Korridors etwas vom Eingang oder der Treppe abrücken.
        let start = r.sicht(...e.start, e.nr)
        for (let k = 1; k <= 12; k++) {
          const a = x + Math.sin(e.start[2]) * k * 0.24,
            b = d + Math.cos(e.start[2]) * k * 0.24
          const y = r.boden(a, b, r.Y + e.y)
          if (y == null || Math.abs(y - r.Y - e.y) > 0.1) break
          start = r.sicht(a, b, 0, 0, e.nr)
        }
        add(
          post.id + '/raum/' + e.nr,
          { ...start, y: r.Y + e.y },
          e.nr === 0 ? 'soldat' : guards[(idx + e.nr + 5) % 5],
          { ...opts, level: e.nr },
        )
      }
      if (r.galerie) {
        const start = r.sicht(...r.galerie)
        add(post.id + '/galerie', { ...start, y: r.boden(...r.galerie.slice(0, 2)) }, 'mg', {
          ...opts,
          level: 1,
        })
      }
      if (idx % 2 === 0 || post.id === 'brocki') {
        const pos = lookout(post, r.id)
        if (pos) add(post.id + '/dach', pos, 'sniper', { layer: 'roof', postId: post.id })
      }
      const placed = []
      for (let i = 0; i < 3; i++) {
        const p = free(
          post.x,
          post.z,
          post.radius - 3,
          6 + i * 3,
          (p) => placed.every((q) => dist(q, p) > 7) && postAt(p)?.id === post.id,
          idx * 0.35 + i * 2.1,
        )
        if (!p) continue
        placed.push(p)
        add(post.id + '/wache/' + i, p, i ? guards[(idx + i) % 5] : 'soldat', { postId: post.id })
      }
    }
    const roads = ctx.model.ways.land.streets,
      patrols = []
    for (const [i, road] of roads.entries()) {
      if (patrols.length >= 94) break
      const line = road.lines.reduce((a, b) => (a.length >= b.length ? a : b))
      for (let j = 0; j < line.length - 2; j += 2) {
        const k = (j + 2 * Math.floor(line.length / 4)) % (line.length - 2)
        const x = (line[k] + line[k + 2]) / 2,
          z = (line[k + 1] + line[k + 3]) / 2
        if (
          !floor.frei(x, z) ||
          posts.some((p) => dist({ x, z }, p) < p.radius + 18) ||
          patrols.some((q) => dist({ x, z }, q) < 67)
        )
          continue
        const p = { x, z, y: height(x, z) }
        const kPatrol = patrols.push(p)
        add('strasse/' + i, p, guards[i % 5])
        if (kPatrol % 5 === 0) {
          const roof = lookout(p)
          if (roof) add('dach/' + i, roof, 'sniper', { layer: 'roof' })
        }
        break
      }
    }
    // Die benannten Strassen liegen im Siedlungskern. In den äusseren Sektoren
    // führen einzelne Streifen über Flurwege, Höfe und freie Wiesen.
    const surfaces = new Set(['road', 'path', 'walk', 'gravel', 'drive', 'yard', 'paved'])
    for (let i = 0; i < 30; i++) {
      const center = { x: -2698 + (i % 6) * 996, z: -1880 + Math.floor(i / 6) * 1035 }
      if (patrols.some((p) => dist(center, p) < 410)) continue
      let site
      for (let k = 0; k < 180; k++) {
        const a = k * golden,
          r = Math.sqrt(k) * 29
        const p = { x: center.x + Math.sin(a) * r, z: center.z + Math.cos(a) * r }
        if (!floor.frei(p.x, p.z) || patrols.some((q) => dist(p, q) < 260)) continue
        const surface = ctx.model.ways.cover(p.x, p.z)
        if (!surfaces.has(surface) && !['field', 'turf', 'crop'].includes(surface)) continue
        p.y = height(p.x, p.z)
        if (!site) site = p
        if (surfaces.has(surface)) {
          site = p
          break
        }
      }
      if (site) {
        patrols.push(site)
        add('flur/' + i, site, i % 3 ? 'soldat' : 'sturm')
      }
    }
  }
  return { posts, byId, postAt, insideVisible, roomAt, free, lookout, populate }
}
