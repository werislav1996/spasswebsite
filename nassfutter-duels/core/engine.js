import { Input } from './input.js'
import { loadImage } from './paint.js'
export class Engine {
  constructor(canvas, audio, pause, menuFrame) {
    this.canvas = canvas
    this.audio = audio
    this.gen = 0
    this.input = new Input(canvas, () => this.game, pause)
    const c = canvas.getContext('2d', { alpha: false })
    let last = 0,
      lag = 0
    const frame = (ms) => {
      const g = this.game
      if (g && !g.paused && !g.done) {
        lag += Math.min(0.08, (ms - last) / 1000)
        while (lag >= 1 / 120) {
          this.input.tick(g, 1 / 120)
          g.update(1 / 120)
          lag -= 1 / 120
        }
        c.setTransform(canvas.width / g.w, 0, 0, canvas.height / g.h, 0, 0)
        g.render(c)
      } else {
        lag = 0
        menuFrame(ms / 1000)
      }
      last = ms
      audio.update()
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
    this.resize = () => {
      const g = this.game
      if (!g) return
      this.input.clear()
      const wide = g.meta.wide && innerWidth > innerHeight
      g.w = wide ? 720 : 400
      g.h = wide ? 400 : 720
      g.bg = null
      const parent = canvas.parentElement
      const scale = Math.min(parent.clientWidth / g.w, parent.clientHeight / g.h)
      const dpr = Math.min(2, devicePixelRatio || 1)
      canvas.style.width = g.w * scale + 'px'
      canvas.style.height = g.h * scale + 'px'
      canvas.width = Math.round(g.w * scale * dpr)
      canvas.height = Math.round(g.h * scale * dpr)
      parent.style.setProperty('--unit', scale + 'px')
      parent.style.setProperty('--half-w', (g.w * scale) / 2 + 'px')
      parent.style.setProperty('--half-h', (g.h * scale) / 2 + 'px')
    }
    window.addEventListener('resize', this.resize)
    window.addEventListener('blur', () => {
      this.input.clear()
      if (this.game && !this.game.done) pause()
    })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.game && !this.game.done) pause()
        audio.pause(true)
      } else if (!this.game?.paused) audio.pause(false)
    })
  }
  async start(opts) {
    this.stop()
    const gen = this.gen
    const { meta } = opts
    const sheet =
      meta.i === 1 || meta.i === 3 || (meta.i === 0 && opts.level === 1)
        ? 'courts'
        : meta.wide
          ? 'land'
          : [2, 5, 9, 10, 12].includes(meta.i)
            ? 'tables'
            : 'rooms'
    const [{ default: Game }] = await Promise.all([
      import('../games/' + meta.id + '/game.js'),
      loadImage(sheet, 'assets/' + sheet + '.webp'),
    ])
    if (gen !== this.gen) return
    this.audio.change(meta.i)
    const g = (this.game = new Game({ ...opts, audio: this.audio }))
    this.resize()
    g.init()
    g.start()
  }
  stop() {
    this.gen++
    this.input.clear()
    this.game?.destroy()
    this.game = null
    this.audio.change(-1)
    this.audio.pause(false)
  }
  pause() {
    if (!this.game || this.game.done || this.game.paused) return false
    this.input.clear()
    this.game.pause()
    this.audio.pause(true)
    return true
  }
  resume() {
    this.game?.resume()
    this.audio.pause(false)
  }
}
