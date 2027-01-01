import { prepare } from '../plan.js'
import { clamp, dist, byDistance } from './auftraege.js'

// Derselbe amtliche Datensatz und dieselben Pfade wie im Ortsplan.
const ink = {
  water: '#3c798c',
  forest: '#243f3d',
  field: '#2a3c39',
  road: '#596669',
  paved: '#39494c',
  parking: '#364549',
  platform: '#526163',
  house: '#82908b',
  track: '#d5ae78',
}
const gold = '#ffda79',
  mint = '#8ff4cf',
  red = '#ff7d66'
export function createMap(ctx) {
  const { player, missions, infantry, vehicles } = ctx
  let layers,
    x = 0,
    z = 0,
    k = 0,
    canvas,
    c,
    w,
    h,
    pick = null
  const xy = (p) => [(p.x - x) * k + w / 2, (p.z - z) * k + h / 2]
  function center(q) {
    x = q.x
    z = q.z
    draw()
  }
  function resize() {
    if (!canvas?.isConnected) return
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (w < 1 || h < 1) return
    const scale = Math.min(2, devicePixelRatio)
    canvas.width = w * scale
    canvas.height = h * scale
    c.setTransform(scale, 0, 0, scale, 0, 0)
    if (!k) k = clamp(w / 1050, 0.38, 1.25)
    draw()
  }
  function draw() {
    if (!c || !w || !h) return
    c.fillStyle = '#203033'
    c.fillRect(0, 0, w, h)
    c.save()
    c.translate(w / 2 - x * k, h / 2 - z * k)
    c.scale(k, k)
    for (const [type, paths] of layers) {
      if (!ink[type]) continue
      c.fillStyle = c.strokeStyle = ink[type]
      c.lineWidth = 1 / k
      const dx = w / (2 * k),
        dz = h / (2 * k)
      for (const q of paths) {
        if (q.x0 > x + dx || q.x1 < x - dx || q.z0 > z + dz || q.z1 < z - dz) continue
        if (type === 'track') c.stroke(q.path)
        else c.fill(q.path, 'evenodd')
      }
    }
    c.restore()
    const grid = k < 0.45 ? 500 : k < 1.2 ? 200 : k < 2 ? 100 : 50,
      spacing = k * grid
    c.strokeStyle = '#ccdcd520'
    c.lineWidth = 1
    c.beginPath()
    for (let i = (w / 2 - x * k) % spacing; i < w; i += spacing) {
      c.moveTo(i, 0)
      c.lineTo(i, h)
    }
    for (let i = (h / 2 - z * k) % spacing; i < h; i += spacing) {
      c.moveTo(0, i)
      c.lineTo(w, i)
    }
    c.stroke()
    const q = missions.objective()
    const lage = ctx.welt.lage()
    const ziele = ctx.welt.ziele()
    for (const f of ziele) {
      if (!f.range) continue
      const aktiv = f.welt === pick?.welt || f.welt === q?.welt
      c.beginPath()
      c.arc(...xy(f), f.range * k, 0, Math.PI * 2)
      c.fillStyle = aktiv ? '#ff765b1c' : '#ff765b09'
      c.fill()
      c.strokeStyle = aktiv ? red : '#ff876980'
      c.setLineDash([5, 5])
      c.stroke()
      c.setLineDash([])
    }
    if (q) {
      c.beginPath()
      c.moveTo(...xy(player))
      c.lineTo(...xy(q))
      c.strokeStyle = gold
      c.setLineDash([4, 5])
      c.stroke()
      c.setLineDash([])
    }
    for (const u of infantry.units) {
      if (u.hp <= 0 || u.spotted < ctx.time || !u.spotted) continue
      c.fillStyle = red
      const [a, b] = xy(u)
      c.fillRect(a - 2, b - 2, 4, 4)
    }
    for (const v of vehicles.list) {
      if (v.hp <= 0 || (v.hostile && dist(v, player) > 250)) continue
      const [a, b] = xy(v)
      c.strokeStyle = v.hostile ? red : mint
      c.lineWidth = 2
      c.strokeRect(a - 4, b - 2, 8, 4)
    }
    const posts = [...infantry.posts].sort((a, b) => Number(a === q) - Number(b === q))
    c.font = 'bold 11px Text, sans-serif'
    for (const p of posts) {
      const [a, b] = xy(p),
        selected = p === q || p === pick
      const angriff = p === lage.angriff && !lage.pausiert
      const color = angriff ? gold : p.captured ? mint : red
      c.beginPath()
      c.arc(a, b, p.radius * k, 0, Math.PI * 2)
      c.fillStyle = color + '1f'
      c.fill()
      c.strokeStyle = angriff ? color : color + '66'
      c.lineWidth = angriff ? 3 : 1
      c.stroke()
      c.save()
      c.translate(a, b)
      c.rotate(Math.PI / 4)
      c.fillStyle = color
      c.fillRect(-5, -5, 10, 10)
      c.strokeStyle = selected ? gold : '#0b181b'
      c.lineWidth = 2
      c.strokeRect(-6, -6, 12, 12)
      c.restore()
      if (k >= 0.63 || selected || angriff) {
        c.fillStyle = '#101f22e8'
        c.fillRect(a + 9, b - 9, c.measureText(p.name).width + 8, 18)
        c.fillStyle = selected || angriff ? gold : '#f4f0df'
        c.fillText(p.name, a + 13, b + 4)
      }
    }
    for (const ziel of ziele) {
      const [a, b] = xy(ziel)
      if (a < -9 || b < -9 || a > w + 9 || b > h + 9) continue
      const farbe = ziel.range ? red : gold
      c.fillStyle = '#0b181b'
      c.strokeStyle = farbe
      c.lineWidth = 2
      c.beginPath()
      c.arc(a, b, 9, 0, Math.PI * 2)
      c.fill()
      c.stroke()
      c.fillStyle = farbe
      if (ziel.range) {
        c.beginPath()
        c.moveTo(a - 5, b + 2)
        c.lineTo(a, b - 4)
        c.lineTo(a + 5, b + 2)
        c.stroke()
        c.fillRect(a - 4, b + 4, 8, 1.5)
      } else {
        c.fillRect(a - 6, b - 3, 7, 6)
        c.fillRect(a + 2, b - 2, 3, 5)
      }
      if (ziel.welt !== pick?.welt && ziel.welt !== q?.welt && k < 0.65) continue
      const breite = c.measureText(ziel.name).width + 10
      const links = clamp(a + breite + 12 < w ? a + 12 : a - breite - 12, 0, w - breite)
      c.fillStyle = '#101f22ed'
      c.fillRect(links, b - 10, breite, 20)
      c.fillStyle = farbe
      c.fillText(ziel.name, links + 5, b + 4)
    }
    const train = missions.story?.train?.()
    for (const landmark of [ctx.monument, train]) {
      if (!landmark) continue
      const [a, b] = xy(landmark)
      c.fillStyle = '#112023'
      c.fillRect(a - 7, b - 10, 14, 20)
      c.fillStyle = landmark === train ? mint : gold
      c.fillRect(a - 3, b - 7, 6, 14)
      if (k > 0.35 || missions.story || landmark === pick) {
        c.fillStyle = '#101f22e8'
        c.fillRect(a + 9, b - 9, c.measureText(landmark.name).width + 8, 18)
        c.fillStyle = gold
        c.fillText(landmark.name, a + 13, b + 4)
      }
    }
    if (q && !q.id && !q.welt) {
      c.strokeStyle = gold
      c.lineWidth = 3
      c.beginPath()
      c.arc(...xy(q), 8, 0, Math.PI * 2)
      c.stroke()
    }
    c.save()
    c.translate(...xy(player))
    c.rotate(player.yaw)
    c.beginPath()
    c.moveTo(0, -11)
    c.lineTo(8, 9)
    c.lineTo(0, 6)
    c.lineTo(-8, 9)
    c.closePath()
    c.fillStyle = '#fff'
    c.fill()
    c.strokeStyle = '#233434'
    c.stroke()
    c.restore()
    c.fillStyle = '#112023'
    c.fillRect(12, h - 32, spacing + 16, 22)
    c.fillStyle = '#f6f5ea'
    c.fillText(grid + ' m', 20, h - 19)
    c.fillRect(20, h - 15, spacing, 2)
  }
  function mount(root, select) {
    layers ??= prepare(ctx.model.ways, ctx.model.buildings)
    canvas = root.querySelector('canvas')
    c = canvas.getContext('2d', { alpha: false })
    const active = new Map()
    let anchor
    function pinch() {
      const [a, b] = [...active.values()]
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    function zoom(m) {
      k = clamp(k * m, 0.07, 6)
      draw()
    }
    canvas.onwheel = (e) => {
      e.preventDefault()
      zoom(Math.exp(-e.deltaY * 0.0015))
    }
    canvas.onpointerdown = (e) => {
      active.set(e.pointerId, { x: e.clientX, y: e.clientY })
      canvas.setPointerCapture(e.pointerId)
      anchor = active.size === 1 ? { x: e.clientX, z: e.clientY } : null
    }
    canvas.onpointermove = (e) => {
      const a = active.get(e.pointerId)
      if (!a) return
      const dx = e.clientX - a.x,
        dz = e.clientY - a.y,
        old = active.size === 2 ? pinch() : 0
      a.x = e.clientX
      a.y = e.clientY
      if (old > 0) zoom(pinch() / old)
      else {
        x = clamp(x - dx / k, -3195, 2795)
        z = clamp(z - dz / k, -2395, 2795)
        draw()
      }
    }
    canvas.onpointercancel = (e) => {
      active.delete(e.pointerId)
      anchor = null
    }
    canvas.onpointerup = (e) => {
      active.delete(e.pointerId)
      if (!anchor || Math.hypot(e.clientX - anchor.x, e.clientY - anchor.z) > 7) return
      const point = { x: x + (e.offsetX - w / 2) / k, z: z + (e.offsetY - h / 2) / k, name: 'Wegpunkt' }
      if (!ctx.floor.inside(point.x, point.z)) return
      const nearest = [...ctx.welt.ziele(), ...infantry.posts, ctx.monument, missions.story?.train?.()]
        .filter(Boolean)
        .sort(byDistance(point))[0]
      pick = dist(point, nearest) * k < 19 ? nearest : point
      select(pick)
      draw()
    }
    const actions = {
      in: () => zoom(1.6),
      out: () => zoom(1 / 1.6),
      location: () => center(player),
      all: () => {
        k = Math.min(w / 3450, h / 1460)
        center({ x: 0, z: 120 })
      },
    }
    for (const b of root.querySelectorAll('[data-map]')) b.onclick = actions[b.dataset.map]
    pick = missions.objective() || missions.base()
    if (!pick) pick = [...infantry.posts].sort(byDistance(player))[0]
    x = player.x
    z = player.z
    resize()
    select(pick)
  }
  return {
    mount,
    resize,
    center,
    choose(q) {
      pick = q
      center(q)
    },
  }
}
