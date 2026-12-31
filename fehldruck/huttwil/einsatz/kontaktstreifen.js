// Eigene Kamera für die offene Karte. Papier, Einschlag, Lautschrift und
// Piktogramme stammen aus demselben Zeichner wie im Hauptspiel.
import { develop } from '../../strip.js'
const T = globalThis.THREE
const w = 208,
  h = 123

export function createContactStrip(ctx) {
  const { renderer, scene } = ctx,
    host = document.getElementById('opStrip')
  const camera = new T.PerspectiveCamera(43, w / h, 0.035, 1750)
  camera.layers.enable(1)
  const target = new T.WebGLRenderTarget(w, h)
  target.texture.colorSpace = T.SRGBColorSpace
  const pool = []
  let seq,
    lastSpecial = -10

  function reset() {
    seq = null
    host.hidden = true
    host.replaceChildren()
  }
  function start(unit, e) {
    if (ctx.options.strip === 'off' || ctx.phase === 'dead') return
    if (seq && ctx.time - seq.start < 0.89) {
      host.dataset.count = '×' + ++seq.count
      return
    }
    const multi = ctx.options.strip === 'full' && e.special && ctx.time - lastSpecial >= 1.5
    if (multi) lastSpecial = ctx.time
    seq = { unit, e, start: ctx.time, index: 0, count: 1, multi, ready: Promise.resolve() }
    unit.stripUntil = ctx.time + 0.72
    host.dataset.count = ''
    host.replaceChildren()
  }
  function capture(q, i) {
    const { unit: u, e } = q
    const focus = new T.Vector3(u.x, u.y, u.z)
    const height = e.vehicle
      ? Math.max(0.9, u.h * 0.48 || 1.25)
      : i === 0
        ? 1.4 - 0.44 * u.crouch
        : i === 1
          ? Math.max(0.55, Math.min(1.55, e.at.y - u.y))
          : 0.7
    focus.y += height
    const eye = ctx.camera.position
    const bearing = Math.atan2(eye.x - u.x, eye.z - u.z)
    const distance = e.vehicle ? (u.heli ? 15 : 8) : [1.86, 2.36, 3.85][i]
    find: for (const scale of [1, 0.69, 0.42])
      for (const side of [
        [-0.38, 0.32, 0],
        [0.34, -0.32, 0],
        [-0.61, 0.61, 0],
      ][i].concat([1.22, -1.22, 2.5])) {
        const angle = bearing + side
        camera.position.set(
          focus.x + Math.sin(angle) * distance * scale,
          focus.y + [0.15, -0.09, 1.6][i] * scale,
          focus.z + Math.cos(angle) * distance * scale,
        )
        if (ctx.visible(focus, camera.position)) break find
      }
    camera.lookAt(focus)
    const previous = renderer.getRenderTarget(),
      pixels = pool.pop() ?? new Uint8Array(w * h * 4)
    let transfer
    try {
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      transfer = renderer.readRenderTargetPixelsAsync(target, 0, 0, w, h, pixels)
    } finally {
      renderer.setRenderTarget(previous)
    }
    const p = new T.Vector3().copy(e.at).project(camera)
    const hit = { x: ((p.x + 1) * w) / 2, y: ((1 - p.y) * h) / 2 }
    q.ready = Promise.allSettled([q.ready, transfer]).then(([, read]) => {
      try {
        if (seq !== q || read.status !== 'fulfilled' || ctx.options.strip === 'off') return
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const c = canvas.getContext('2d'),
          frame = c.createImageData(w, h)
        for (let j = 0; j < h; j++)
          frame.data.set(pixels.subarray((h - j - 1) * 4 * w, (h - j) * 4 * w), j * 4 * w)
        c.putImageData(frame, 0, 0)
        develop(c, e, i, q.multi, false, hit, ctx.options)
        if (innerWidth < 760 || innerHeight < 470) host.replaceChildren()
        host.append(canvas)
      } finally {
        if (pool.length < 4) pool.push(pixels)
      }
    })
  }
  function render() {
    if (!seq) return
    const age = ctx.time - seq.start
    if (age >= 1.16 || ctx.phase === 'dead' || ctx.options.strip === 'off') return reset()
    host.hidden = false
    if (age > 0.89 && !seq.out) {
      seq.out = true
      ctx.airSound?.cue('paper')
    }
    host.style.transform = 'translate(-50%,' + -130 * Math.max(0, (age - 0.91) / 0.24) + '%)'
    if (seq.index < (seq.multi ? 3 : 1) && age >= [0, 0.095, 0.24][seq.index]) capture(seq, seq.index++)
  }
  return {
    start,
    render,
    reset,
    get ready() {
      return seq?.ready
    },
  }
}
