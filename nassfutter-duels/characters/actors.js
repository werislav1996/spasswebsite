import {
  ink,
  gold,
  cream,
  colors,
  dark,
  oval,
  disc,
  box,
  path,
  line,
  local,
  grad,
  txt,
  images,
  clamp,
  layer,
} from '../core/paint.js'
import { motion, smooth } from './motion.js'
import { prize } from './ceremony.js'
export const names = ['Martin', 'Diana', 'Lara', 'General Ted']
export const accent = ['#ffad36', '#fc5797', '#be97ff', '#6cbaf9']
export const poses = [
  'idle',
  'blink',
  'focus',
  'ready',
  'action',
  'success',
  'fail',
  'surprise',
  'joy',
  'anger',
  'nerves',
  'roundWin',
  'roundLoss',
  'win',
  'loss',
  'groom',
]
const eyes = [
  [-12, 5, 11, 5],
  [-10, 6, 10, 5],
  [-12, 5, 6, 2],
  [-12, 0, 11, -1],
]
const faces = new Map()
const faceSheet = {
  win: 'victory',
  roundWin: 'victory',
  success: 'victory',
  joy: 'victory',
  anger: 'defeat',
  loss: 'defeat',
  roundLoss: 'defeat',
  fail: 'defeat',
  surprise: 'shock',
}
function portrait(id, sheet) {
  const key = sheet + id
  if (!faces.has(key)) {
    const im = images[sheet],
      cell = im.width / 2
    const pad = sheet === 'cast' ? 0 : 8
    faces.set(
      key,
      layer(
        320,
        320,
        (d) =>
          d.drawImage(
            im,
            (id % 2) * cell,
            Math.floor(id / 2) * cell + pad,
            cell,
            cell - pad * 2,
            0,
            0,
            320,
            320,
          ),
        1,
      ),
    )
  }
  return faces.get(key)
}
export function head(c, id, x, y, size, state = '', look = 0, t = 0, f = null) {
  const sheet = faceSheet[state] || 'cast',
    old = faceSheet[f?.old] || 'cast'
  local(
    c,
    x,
    y,
    0,
    () => {
      const change = f && sheet !== old ? smooth(0.18, 0.8, f.blend) : 1
      const dip = Math.sin(change * Math.PI)
      c.scale(1, 1 - 0.054 * dip)
      if (change < 1) c.drawImage(portrait(id, old), -40, -40, 80, 80)
      if (change > 0) {
        const alpha = c.globalAlpha
        c.globalAlpha *= change
        c.drawImage(portrait(id, sheet), -40, -40, 80, 80)
        c.globalAlpha = alpha
      }
      if (sheet !== 'cast') return
      const period = [3.8, 2.9, 4.6, 5.2][id]
      const phase = (t + id * 0.73) % period
      const blink =
        state === 'blink' || (id === 3 && state === 'groom')
          ? 1
          : f?.reduced
            ? 0
            : 1 - smooth(0.014, id === 3 ? 0.2 : 0.105, Math.abs(phase - period + 0.24))
      const cat = id === 3
      look = clamp(look, -1, 1)
      for (let k = 0; k < 2; k++) {
        const [ex, ey] = eyes[id].slice(k * 2, k * 2 + 2),
          s = k ? 1 : -1
        if (blink > 0.01) {
          local(c, ex, ey, 0, () => {
            c.scale(1, blink)
            oval(c, 0, 0, 5.6, 2.9, cat ? '#766e71' : id === 1 ? '#ce8562' : '#d89369')
            line(c, [-4, 0, 0, 1, 4, 0], ink, 1.55)
          })
        } else if (Math.abs(look) > 0.08 || state === 'focus') {
          const h = cat ? 2.35 : id === 0 ? 1.35 : 2.2
          oval(c, ex, ey, 4.3, h, cat ? '#bda16a' : '#ffe7cf', '#472827', 0.65)
          oval(c, ex + look * 1.7, ey, 1.75, h, '#251b19')
          disc(c, ex + look * 1.6 - 0.6, ey - 0.65, 0.54, 'white')
          if (state === 'focus')
            line(c, [ex - 4 * s, ey - h + 0.7, ex + 4 * s, ey - h - 1.8], cat ? '#38323b' : '#3e2219', 1.65)
        }
      }
      if (state === 'nerves') {
        const d = (t * 20) % 14
        path(c, [23, -9 + d, 20, -3 + d, 26, -3 + d], '#70e2ff')
        disc(c, 23, -3 + d, 3, '#70e2ff')
      }
      if (state === 'soot') for (const a of [-1, 1]) oval(c, a * 17, 12, 8, 4, '#191622aa')
    },
    size / 80,
  )
}
export function paw(c, id, x, y, r = 9, angle = 0) {
  const cat = id === 3
  local(
    c,
    x,
    y,
    angle,
    () => {
      oval(
        c,
        0,
        0,
        10,
        8.7,
        grad(c, 0, -8, 0, 9, ...(cat ? ['#bdb7b6', '#595863'] : ['#ffdaad', '#d77848'])),
        ink,
        1.7,
      )
      for (let i = -1; i <= 1; i++) line(c, [i * 4, 4, i * 3.6, 7], cat ? '#343344' : '#a45036', 1)
      if (!cat) oval(c, -7, -3, 4, 5, '#f4a87b', '#994831', 1)
    },
    r / 9,
  )
}
function hat(c, id, role, dy) {
  const cowboy = role === 'quickdraw',
    navy = role === 'battleships'
  local(c, 0, -52 - dy, -dy * 0.017, () => {
    if (cowboy || navy) {
      const brim = navy ? '#162945' : '#672e21'
      box(c, -27, -21, 54, 25, 9, navy ? cream : grad(c, 0, -21, 0, 6, '#ffc267', '#974422'), ink, 2)
      box(c, -28, -6, 56, 8, 2, navy ? ink : accent[id], ink, 1.5)
      oval(c, 0, 3, navy ? 31 : 45, 6, brim, ink, 2)
      disc(c, 0, -5, 5, gold, ink, 1.2)
      txt(c, ['M', 'D', 'L', 'T'][id], 0, -4, 8, ink)
    } else if (role === 'tanks') {
      oval(c, 0, 0, 30, 17, '#3c5544', ink)
      box(c, -33, -2, 66, 7, 3, '#758657', ink)
      disc(c, 0, -6, 5, gold, ink)
    } else if (['pong', 'fingerfootball', 'airhockey', 'tugofwar'].includes(role)) {
      box(c, -26, 1, 52, 6, 3, accent[id], ink, 1)
      line(c, [-20, 3, -4, 3], cream, 1.2)
    } else if (role === 'archery') {
      path(c, [-29, 3, 3, -18, 28, 3, 36, 6, -29, 9], '#286b56', ink)
      path(c, [12, 3, 29, -23, 33, -11, 24, 0], accent[id], ink, 1)
    }
  })
}
// Holster, Ziehen, Fahne und Rückführung folgen der Eingabezeit, nie der zufälligen Wartezeit.
export function drawPose(age, abort, reduced) {
  if (age < 0) return { x: 26, y: 17, raise: 0, flag: 0 }
  if (abort) {
    const start = reduced ? 0 : smooth(0, 0.055, age) - smooth(0.075, 0.24, age)
    return { x: 26 + 3 * start, y: 17 - 8 * start, raise: 0.3 * start, flag: 0 }
  }
  const raise = reduced ? Number(age >= 0.1 && age < 0.58) : smooth(0.015, 0.1, age) - smooth(0.43, 0.63, age)
  const recoil = reduced ? 0 : smooth(0.1, 0.14, age) - smooth(0.14, 0.28, age)
  const flag = reduced ? raise : smooth(0.1, 0.17, age) - smooth(0.4, 0.5, age)
  return { x: 26 + 18 * raise - 4 * recoil, y: 17 - 7 * raise - 4 * recoil, raise, flag }
}
function toy(c, end, shot) {
  local(c, ...end, (1 - shot.raise) * 1.38, () => {
    box(c, -3, -12, 25, 10, 3, '#ffaf35', ink)
    box(c, -3, -3, 8, 10, 2, '#9b4327', ink)
    disc(c, 4, -7, 4, cream, ink, 1)
    if (!shot.flag) return
    local(c, 22, -7, 0, () => {
      c.scale(shot.flag, 1)
      line(c, [0, 0, 20, 0], ink, 3)
      path(c, [4, 0, 23, 0, 22, 16, 13, 13, 4, 16], '#f04439', ink, 1.4)
      txt(c, '!', 13, 7, 13, cream)
    })
  })
}
// Origin at the collar, contacts expressed in local coordinates relative to it.
export function actor(c, id, p, x, y, s, t, state = 'idle', role = '', o = {}) {
  const cat = id === 3
  const f = motion(id, state, t, { ...o, role })
  const { win, loss, hop, x: shift, y: base, tilt, tail, stance } = f
  t = f.clock
  const western = role === 'quickdraw'
  const shot = western ? drawPose(o.drawAge ?? (state === 'action' ? f.age : -1), o.abort, f.reduced) : null
  const hatAge = o.hatAge ?? (loss ? f.age : -1)
  const flight = western && hatAge >= 0 && !f.reduced ? 38 * Math.max(0, 1 - ((hatAge - 0.2) / 0.2) ** 2) : 0
  if (o.track) o.track.face = f
  const jacket =
    role === 'battleships' ? ink : role === 'quickdraw' ? '#a64d22' : role === 'archery' ? '#236950' : dark[p]
  local(
    c,
    x,
    y,
    o.angle || 0,
    () => {
      if (!o.bust) oval(c, 0, 61, 35 - hop * 0.44, 6, '#07132055')
      if (cat) {
        c.beginPath()
        c.moveTo(shift + 9, base + 32)
        c.bezierCurveTo(55, 65 - hop, 70 + tail * 3, 15 + tail * 26, 51 + tail * 7, 17 + tail * 20)
        for (const [f, w] of [
          [ink, 14],
          ['#656274', 10],
          ['#99929c', 3],
        ]) {
          c.strokeStyle = f
          c.lineWidth = w
          c.stroke()
        }
      }
      if (!o.bust)
        for (const d of [-1, 1]) {
          const slip = o.collapse ?? 0
          const foot = d * (17 + stance) - slip * (d < 0 ? 19 : 9)
          const kick = d < 0 ? Math.min(0, f.heel) : Math.min(0, -f.heel)
          const a = [
            shift * 0.65 + d * 10,
            30 + base,
            d * (14 + stance) + shift * 0.3 + slip * 11,
            42 + base * 0.55 + kick * 0.4,
            foot,
            54 - hop + kick,
          ]
          line(c, a, ink, 17)
          line(c, a, cat ? '#747587' : '#304466', 12)
          oval(
            c,
            a[4] + d * 2,
            a[5] + 2,
            12,
            7,
            cat ? '#ada7aa' : role === 'quickdraw' ? '#733027' : colors[p],
            ink,
            2,
          )
          if (cat) {
            for (const k of [-1, 1])
              line(c, [a[4] + k * 3, a[5] + 3, a[4] + k * 3.4, a[5] + 7], '#6d6571', 1.1)
          } else {
            line(c, [a[4] - 7, a[5] + 5, a[4] + 7, a[5] + 5], cream, 2)
            for (const k of [-1, 1]) line(c, [a[4] + k * 2, a[5] - 3, a[4] + k * 2 + d, a[5]], ink, 1.15)
          }
        }
      // Bei der Hand-Nahaufnahme bleibt am Körper nur der zurückgeführte Ärmel sichtbar.
      if (o.hideHands)
        for (let i = 0; i < 2; i++) {
          if (!o.hideHands[i]) continue
          const d = i ? 1 : -1
          const sleeve = [shift + d * 15, base + 8, shift + d * 25, base + 17, shift + d * 14, base + 26]
          line(c, sleeve, ink, 15)
          line(c, sleeve, jacket, 11)
          disc(c, sleeve[2], sleeve[3], 5, colors[p], ink, 1.3)
        }
      local(c, shift, base, f.twist, () => {
        box(c, -21, 0, 42, 37, 13, grad(c, -21, 0, 21, 24, colors[p], jacket, ink), ink, 2.6)
        path(c, [-15, 0, 1, 18, 15, 0], accent[id], ink, 1.8)
        box(c, -21, 28, 42, 6, 3, ink)
        box(c, -5, 28, 10, 6, 1, gold)
        txt(c, ['M', 'D', 'L', 'T'][id], 0, 21, 11, cream)
        if (role === 'archery')
          for (let i = 0; i < 3; i++) line(c, [-15, 28, -36 - i * 4, -18 + i * 5], '#ba7734', 3)
        if (role === 'quickdraw') box(c, 14, 24, 13, 16, 3, '#55281e', ink)
        local(c, 0, -26 + f.talk * 2.1, tilt, () => {
          head(c, id, 0, 0, cat ? 85 : 79, state, f.look, t, f)
        })
        hat(c, id, role, flight)
      })
      for (let i = 0; i < 2; i++) {
        if (o.hideHands?.[i]) continue
        const d = i ? 1 : -1,
          start = [shift + d * 16, base + 9]
        let end = i ? [f.rx, f.ry] : [f.lx, f.ly]
        if (western && i) {
          const release = win || loss ? smooth(0.43, 0.63, o.drawAge ?? f.age) : 0
          const hx = shot.x + shift * (1 - shot.raise),
            hy = shot.y + base * (1 - shot.raise)
          if ((o.drawAge ?? 0) >= 0 || (!win && !loss))
            end = [hx + (end[0] - hx) * release, hy + (end[1] - hy) * release]
        }
        if (role === 'battleships' && state === 'focus') end = [d * 14, -15]
        if (o.hands?.[i]) {
          const target = o.hands[i],
            weight = o.gripWeight ?? 1
          end =
            weight === 1
              ? target
              : [end[0] + (target[0] - end[0]) * weight, end[1] + (target[1] - end[1]) * weight]
          const length = Math.hypot(target[0] - start[0], target[1] - start[1]) || 1
          const reach = (clamp(f.reach + (length - 38) * 0.14, -2, 8) * weight) / length
          start[0] += (target[0] - start[0]) * reach
          start[1] += (target[1] - start[1]) * reach
        }
        const bend = Math.max(3, 14 - 0.13 * Math.hypot(end[0] - start[0], end[1] - start[1]) - f.reach * 0.4)
        const elbow = [
          (start[0] + end[0]) * 0.5 + d * (id === 1 && loss ? 19 : bend),
          (start[1] + end[1]) * 0.5 + bend * 0.7,
        ]
        line(c, [...start, ...elbow, ...end], ink, 15)
        line(c, [...start, ...elbow], jacket, 11)
        line(c, [...elbow, ...end], cat ? '#827f88' : '#e79365', 10)
        disc(c, ...elbow, 6, colors[p], ink, 1)
        const wrist = [end[0] * 0.61 + elbow[0] * 0.39, end[1] * 0.61 + elbow[1] * 0.39]
        line(c, [...elbow, ...wrist], accent[id], 6)
        line(c, [...elbow, ...wrist], '#fff6', 1.25)
        if (western && i && shot.raise > 0) toy(c, end, shot)
        paw(c, id, ...end, cat ? 10 : 9, d * 0.35 + (i ? 1 : -0.5) * f.wrist)
        if (cat && win && !o.hands?.[i]) {
          oval(c, end[0], end[1] + 1, 4.7, 3.5, '#c18283', ink, 0.75)
          for (let j = -1; j < 2; j++) disc(c, end[0] + j * 4.5, end[1] - 4 + Math.abs(j), 1.65, '#e7a7a9')
        }
        if (role === 'battleships' && state === 'focus') {
          disc(c, ...end, 10, ink, gold, 1.4)
          disc(c, ...end, 6, '#478db0', cream, 1)
        }
      }
      if (o.ceremony) prize(c, id, f)
    },
    s,
  )
}
export function token(c, id, p, x, y, r, kind = '', spin = 0) {
  local(
    c,
    x,
    y,
    spin,
    () => {
      const rim =
        kind === 'coin' ? grad(c, -r, -r, r, r, '#ab5e1c', '#fff8ae', '#d7882b', '#ffde74') : colors[p]
      oval(c, 1, 3, r + 1, r, '#09101d88')
      if (kind === 'ttt' && p) box(c, -r, -r, 2 * r, 2 * r, r * 0.26, rim, ink, 2)
      else disc(c, 0, 0, r, rim, ink, 1.6)
      disc(c, 0, 0, r * 0.83, dark[p], cream, 1)
      head(c, id, 0, -0.5, r * 1.7)
      if (kind === 'coin') {
        for (let a = 0; a < 360; a += 12 + 3 * id)
          local(c, 0, 0, (a * Math.PI) / 180, () => line(c, [0, r * 0.87, 0, r * 0.96], '#713916', 1))
        txt(c, ['M', 'D', 'L', 'T'][id], 0, r * 0.61, r * 0.54, accent[id], r, 'Club', 2)
      }
    },
    1,
  )
}
