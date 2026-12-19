import { clamp } from './paint.js'
const eventTime = (e) => (e.timeStamp > 1e12 ? e.timeStamp - performance.timeOrigin : e.timeStamp)
const sets = [
  ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'Space'],
  ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter'],
]
export class Input {
  constructor(canvas, getGame, pause, sync) {
    this.canvas = canvas
    this.getGame = getGame
    this.pointers = new Map()
    this.cursors = []
    const dispatch = (g, k, p, x, y, time) => {
      if (!g || g.paused || g.done || g.after || (!g.meta.live && g.turn !== p)) return
      g.input(k, p, x, y, time)
    }
    this.dispatch = dispatch
    const touch = (k, e) => {
      const g = getGame()
      if (!g || g.paused || g.done) return
      e.preventDefault()
      if (k !== 'down' && !this.pointers.has(e.pointerId)) return
      sync?.(g, eventTime(e))
      if (g.done || g.destroyed) return
      const r = canvas.getBoundingClientRect(),
        x = ((e.clientX - r.left) * g.w) / r.width,
        y = ((e.clientY - r.top) * g.h) / r.height
      const id = e.pointerId
      if (k === 'down') {
        if (g.after || e.button > 0 || this.pointers.has(id)) return
        const p = g.meta.live ? Number(y < g.h / 2) : g.turn
        if ([...this.pointers.values()].includes(p)) return
        this.pointers.set(id, p)
        canvas.setPointerCapture(id)
        g.cursor = null
      }
      if (!this.pointers.has(id)) return
      const p = this.pointers.get(id)
      if (k === 'up' || k === 'cancel') {
        this.pointers.delete(id)
        g.fingers[p] = null
      } else {
        const finger = (g.fingers[p] ??= { x, y })
        finger.x = x
        finger.y = y
      }
      // Ältere WebViews melden Epochendaten, performance.now() zählt ab timeOrigin.
      dispatch(g, k, p, x, y, eventTime(e))
    }
    for (const [type, k] of Object.entries({
      pointerdown: 'down',
      pointermove: 'move',
      pointerup: 'up',
      pointercancel: 'cancel',
      lostpointercapture: 'cancel',
    }))
      canvas.addEventListener(type, (e) => touch(k, e), { passive: false })
    canvas.addEventListener('contextmenu', (e) => e.preventDefault())
    const key = (e) => {
      const g = getGame()
      if (!g || g.done) return
      if (e.code === 'Escape' && e.type === 'keydown') {
        // Dieselbe Taste darf das gerade geöffnete Pausenfenster nicht sofort wieder schliessen.
        if (!g.paused || e.repeat) e.preventDefault()
        if (!g.paused && !e.repeat) pause()
        return
      }
      if (g.paused) return
      const p = sets.findIndex((set) => set.includes(e.code))
      if (p < 0) return
      e.preventDefault()
      if (e.repeat) return
      sync?.(g, eventTime(e))
      if (g.done || g.destroyed) return
      const i = sets[p].indexOf(e.code),
        down = e.type === 'keydown',
        id = 'key' + p
      if (!g.meta.live && g.turn !== p && down) return
      const cur = this.cursor(g, p)
      if (i < 4) {
        if (down) g.keys.add(e.code)
        else g.keys.delete(e.code)
        return
      }
      if (down) {
        if ([...this.pointers.values()].includes(p) || g.after) return
        this.pointers.set(id, p)
      } else if (!this.pointers.delete(id)) return
      dispatch(g, down ? 'down' : 'up', p, cur.x, cur.y, eventTime(e))
    }
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
  }
  cursor(g, p) {
    return (this.cursors[p] ??= { player: p, x: g.w / 2, y: p ? g.h * 0.28 : g.h * 0.72 })
  }
  tick(g, dt) {
    if (!g.keys.size || g.after || g.done) return
    for (let p = 0; p < 2; p++) {
      if (!g.meta.live && g.turn !== p) continue
      const [l, r, u, d] = sets[p].map((k) => Number(g.keys.has(k))),
        cur = this.cursor(g, p)
      if (!(u || d || l || r)) continue
      const speed = dt * (this.pointers.has('key' + p) ? 145 : 245)
      cur.x = clamp(cur.x + (r - l) * speed, 1, g.w - 1)
      cur.y = clamp(cur.y + (d - u) * speed, 1, g.h - 1)
      if (g.meta.live && g.keyboard) g.keyboard(p, r - l, d - u, dt)
      else {
        g.cursor = cur
        if (this.pointers.has('key' + p)) this.dispatch(g, 'move', p, cur.x, cur.y, performance.now())
      }
    }
  }
  clear() {
    const g = this.getGame()
    for (const [id, p] of this.pointers) {
      if (g && !g.done && !g.destroyed) g.input('cancel', p, 0, 0, performance.now())
      if (typeof id === 'number' && this.canvas.hasPointerCapture(id)) this.canvas.releasePointerCapture(id)
    }
    this.pointers.clear()
    this.cursors = []
    g?.keys.clear()
    if (g) {
      g.fingers.fill(null)
      g.cursor = null
    }
  }
}
