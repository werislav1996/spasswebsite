import {
  gold,
  ink,
  cream,
  colors,
  dark,
  local,
  line,
  path,
  oval,
  disc,
  box,
  grad,
  tau,
} from '../core/paint.js'
import { smooth } from './motion.js'

function glint(c, x, y, r, color) {
  path(
    c,
    [
      x,
      y - r,
      x + r * 0.23,
      y - r * 0.23,
      x + r * 0.8,
      y,
      x + r * 0.23,
      y + r * 0.23,
      x,
      y + r,
      x - r * 0.23,
      y + r * 0.23,
      x - r * 0.8,
      y,
      x - r * 0.23,
      y - r * 0.23,
    ],
    color,
  )
}
function burger(c) {
  oval(c, 0, 5, 15, 6, '#e29134', ink, 1.5)
  box(c, -16, 0, 32, 7, 3, '#713123', ink, 1.4)
  path(c, [-15, -2, 15, -2, 7, 5, -2, 1, -11, 3], '#ffc843')
  for (let k = -2; k <= 2; k++) oval(c, k * 6, -2, 5, 3, '#72ba37', '#37652f', 0.7)
  box(c, -15, -6, 30, 4, 1, '#ed4e2d')
  c.beginPath()
  c.ellipse(0, -6, 15, 10, 0, Math.PI, tau)
  c.closePath()
  c.fillStyle = grad(c, 0, -16, 0, -6, '#ffe78c', '#d67423')
  c.fill()
  c.strokeStyle = ink
  c.lineWidth = 1.1
  c.stroke()
  for (const [x, y] of [
    [-7, -10],
    [2, -13],
    [9, -9],
    [-2, -9],
  ])
    oval(c, x, y, 1.3, 0.62, cream)
}
function crown(c) {
  path(
    c,
    [-18, 6, -21, -9, -10, -2, 0, -15, 10, -2, 21, -9, 18, 6],
    grad(c, -15, -12, 16, 6, '#f08f22', '#fff0a1', '#ffbd36', '#da7020'),
    ink,
    1.6,
  )
  box(c, -19, 3, 38, 5, 2, gold, ink, 1.25)
  for (const [x, y] of [
    [-21, -9],
    [0, -15],
    [21, -9],
  ])
    disc(c, x, y, 2.4, cream, '#a76021', 1)
  path(c, [0, -9, 4, -3, 0, 2, -4, -3], '#e53263', '#983044', 1)
}

export function prize(c, id, f) {
  const { item: q, age: a, clock: t } = f
  if (q < 0.001) return
  if (id === 0) {
    if (f.win) local(c, f.rx, f.ry - 14 - Math.sin(q * Math.PI) * 21, (q - 1) * 0.67, () => burger(c), q)
    else
      local(
        c,
        f.rx + 1,
        f.ry - 9,
        0.17,
        () => {
          path(c, [-11, -13, -6, -10, -3, -14, 1, -10, 6, -14, 10, -12, 8, 13, -8, 13], '#e1b072', ink, 1.2)
          line(c, [-9, -4, 9, -4], '#ffe4af', 2)
          line(c, [-6, 3, -3, 1, 3, 6, 6, 2], '#a85a30', 1.7)
        },
        q,
      )
  }
  if (id === 1 && f.win)
    local(
      c,
      f.rx + 8,
      f.ry + 3,
      0.24 * Math.sin(a * 10) * Math.exp(-Math.max(0, a - 0.8) * 3),
      () => {
        path(c, [-5, -3, 5, -3, 9, 10, 0, 17, -9, 10], '#bd3851', ink, 1)
        disc(c, 0, 14, 10, '#bd7225', ink, 1.5)
        disc(c, 0, 13, 9, gold, cream, 1)
        glint(c, 0, 13, 6, '#a45b24')
      },
      q,
    )
  if (id === 2 && f.win) {
    for (let j = 0; j < 4; j++) {
      const u = (a + j * 0.23) % 1
      glint(
        c,
        f.rx + 7 * Math.sin(5 * u + j),
        f.ry - 9 - 24 * u,
        (j ? 3.8 : 6) * Math.sin(u * Math.PI) * q,
        j % 2 ? cream : '#e9b6ff',
      )
    }
  }
  if (id === 3 && f.win)
    local(c, f.x - 7, f.y - 55 - 13 * (1 - q), -0.23 + 0.04 * Math.sin(t * 2), () => crown(c), q)
}

// The camera and particles use the same elapsed time as the actor. No emitters survive the dialog.
export function stage(c, p, state, age, reduced) {
  const win = state === 'win',
    loss = state === 'loss',
    t = reduced ? 1.48 : age
  const col = win ? gold : loss ? '#7184a0' : colors[p]
  const halo = c.createRadialGradient(135, 105, 12, 135, 105, 112)
  halo.addColorStop(0, col + '58')
  halo.addColorStop(1, col + '00')
  c.fillStyle = halo
  c.fillRect(0, 0, 270, 225)
  if (win) {
    for (let i = 0; i < 14; i++)
      local(c, 135, 105, (i * tau) / 14 + t * 0.09, () => {
        const fade = grad(c, 0, 0, 0, 113, '#ffffc14d', '#ffbe2800')
        path(c, [0, 0, -12, 111, 12, 111], fade)
      })
    for (const d of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        const a = 0.44 + j * 0.199,
          x = 135 + d * 104 * Math.sin(a),
          y = 110 + 92 * Math.cos(a)
        local(
          c,
          x,
          y,
          d * (a - 1.7),
          () => {
            oval(c, 0, 0, 10, 4, j % 2 ? '#ffd877' : '#d7994b')
            oval(c, -5, -7, 3.2, 8, '#e5b158')
          },
          smooth(0.08 + j * 0.05, 0.35 + j * 0.05, t),
        )
      }
    }
    for (let j = 0; j < 32; j++) {
      const u = (t - (j % 6) * 0.055) / 1.62
      if (u < 0 || u > 1) continue
      const x = 135 + (j % 2 ? 1 : -1) * (22 + u * (93 + (j % 4) * 21))
      const y = 176 - (540 + (j % 7) * 39) * u + 720 * u * u
      local(
        c,
        x,
        y,
        8 * u + j,
        () => box(c, -3, -6, 6, 12, 1, [cream, gold, colors[0], colors[1]][j % 4]),
        1 - u * 0.35,
      )
    }
    for (let i = 0; i < 5; i++)
      glint(c, [37, 66, 213, 234, 189][i], [108, 53, 39, 125, 12][i], 6 + 3 * Math.sin(t * 4 + i), cream)
  } else if (loss) {
    for (let i = 0; i < 3; i++) {
      const u = (t * 1.4 + i * 0.16) % 2.4
      if (u < 1)
        local(c, 209 + i * 8, 72 - u * 28, 0.3, () => oval(c, 0, 0, 3, 8, '#87c6ea'), Math.sin(u * Math.PI))
    }
  } else {
    for (const d of [-1, 1]) glint(c, 135 + d * 89, 75, 7 + 3 * Math.sin(t * 4), colors[p])
  }
  oval(c, 135, 211, 89, 14, ink)
  oval(c, 135, 207, 88, 13, dark[p], col, 2.5)
  oval(c, 135, 205, 72, 9, '#1021379f')
}
