export const ink = '#111e32',
  cream = '#fff1cc',
  gold = '#ffca67',
  colors = ['#55f5cc', '#ff806c'],
  dark = ['#08786f', '#af3541']
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  len = (x, y) => Math.hypot(x, y),
  tau = 2 * Math.PI
export function grad(c, x, y, u, v, ...stops) {
  const g = c.createLinearGradient(x, y, u, v)
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s))
  return g
}
function paint(c, fill, border, w) {
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (border) {
    c.strokeStyle = border
    c.lineWidth = w
    c.stroke()
  }
}
export function box(c, x, y, w, h, r, f, b, t = 2) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  paint(c, f, b, t)
}
export function oval(c, x, y, w, h, f, b, t = 2) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, tau)
  paint(c, f, b, t)
}
export function disc(c, x, y, r, f, b, t) {
  oval(c, x, y, r, r, f, b, t)
}
export function path(c, ps, f, b, w = 2) {
  c.beginPath()
  for (let i = 0; i < ps.length; i += 2) c.lineTo(ps[i], ps[i + 1])
  if (f) c.closePath()
  paint(c, f, b, w)
}
export function line(c, ps, b, w = 2) {
  path(c, ps, null, b, w)
}
export function local(c, x, y, a, fn, s = 1) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(s, s)
  fn()
  c.restore()
}
export function txt(c, s, x, y, size = 18, col = cream, max = 380, font = 'Club', stroke = 0) {
  c.font = size + 'px ' + font + ', sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  if (stroke) {
    c.lineWidth = stroke
    c.strokeStyle = ink
    c.strokeText(s, x, y, max)
  }
  c.fillStyle = col
  c.fillText(s, x, y, max)
}
export function badge(c, s, x, y, w, col = gold, h = 34, size = 17) {
  box(c, x - w / 2, y - h / 2, w, h, Math.min(h / 2, 11), '#0a1c30ee', col, 1.5)
  txt(c, s, x, y + 1, size, col, w - 12)
}
export function screw(c, x, y, r = 4) {
  disc(c, x, y, r, gold, ink, 1)
  line(c, [x - r * 0.5, y + r * 0.5, x + r * 0.5, y - r * 0.5], '#904525', 1)
}
export function wood(c, x, y, w, h) {
  box(c, x, y, w, h, 12, grad(c, x, y, x + w, y + h, '#7c371f', '#e39a51', '#9e542a', '#6e321f'), ink, 3)
  c.save()
  c.clip()
  for (let i = 0; i < h; i += 5) {
    c.beginPath()
    c.moveTo(x, y + i)
    c.bezierCurveTo(x + w * 0.35, y + i + Math.sin(i * 0.26) * 10, x + w * 0.75, y + i - 6, x + w, y + i)
    c.strokeStyle = i % 3 ? '#481d172d' : '#fff1a52b'
    c.lineWidth = 1.5
    c.stroke()
  }
  c.restore()
  for (const a of [x + 9, x + w - 9]) for (const b of [y + 9, y + h - 9]) screw(c, a, b)
}
export function arrow(c, x, y, dx, dy, col = cream) {
  local(c, x, y, Math.atan2(dy, dx), () => {
    const l = len(dx, dy)
    line(c, [0, 0, l, 0], ink, 7)
    line(c, [0, 0, l, 0], col, 4)
    path(c, [l + 6, 0, l - 7, -7, l - 7, 7], col, ink, 1)
  })
}
export function ball(c, x, y, r, fill) {
  oval(c, x + 2, y + 4, r, r * 0.92, '#06152166')
  disc(c, x, y, r, fill, ink, 1.5)
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r)
  ;['#ffffffbb', '#ffffff11', '#0000', '#06102566'].forEach((s, i) => g.addColorStop(i / 3, s))
  disc(c, x, y, r, g)
}
export function layer(w, h, draw, scale = 1.5) {
  const cv = document.createElement('canvas')
  cv.width = w * scale
  cv.height = h * scale
  const c = cv.getContext('2d')
  c.scale(scale, scale)
  c.lineCap = c.lineJoin = 'round'
  draw(c)
  return cv
}
export const images = {}
export async function loadImage(key, url) {
  if (!images[key]) {
    const im = new Image()
    im.src = url
    images[key] = im
  }
  try {
    await images[key].decode()
  } catch (error) {
    delete images[key]
    throw error
  }
  return images[key]
}
export function backdrop(c, sheet, i, w = 400, h = 720) {
  const im = images[sheet],
    cols = sheet === 'tables' ? 3 : 2,
    rows = sheet === 'land' ? 3 : 2
  const sw = im.width / cols,
    sh = im.height / rows,
    pad = 7
  c.drawImage(
    im,
    (i % cols) * sw + pad,
    Math.floor(i / cols) * sh + pad,
    sw - 2 * pad,
    sh - 2 * pad,
    0,
    0,
    w,
    h,
  )
}
