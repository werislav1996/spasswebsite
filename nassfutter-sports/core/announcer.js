import { selectLine, speechWindow } from './commentary.js'
import { clips } from './stimmen.js'

// The referee gets the first word. A quip is optional and must never delay
// the next decision, a count, a round bell or the start of another match.
export class Announcer {
  constructor(bus, caption) {
    this.bus = bus
    this.caption = caption
    this.recent = new Map()
    this.raw = new Map()
    this.banks = new Map()
    this.history = new Map()
    this.active = new Set()
    this.sequence = 0
    this.until = 0
    this.lastJoke = -Infinity
    this.lastAside = -Infinity
    this.previewIndex = 0
  }
  get enabled() {
    const p = this.bus.p
    return !p.muted && p.voice > 0 && p.level > 0
  }
  prepare(bank) {
    if (!this.enabled || !this.bus.ctx || !clips[bank]) return
    if (this.banks.has(bank)) return this.banks.get(bank)
    // Keep the small compressed files for offline replays but decode at most
    // one playing field and the podium at a time.
    if (bank !== 'finale')
      for (const name of this.banks.keys()) {
        if (name !== 'finale') this.banks.delete(name)
      }
    if (!this.raw.has(bank)) {
      const url = new URL('../assets/stimmen/' + bank + '.mp3', import.meta.url)
      this.raw.set(
        bank,
        fetch(url).then((response) => {
          if (!response.ok) throw Error('Sprache ' + response.status)
          return response.arrayBuffer()
        }),
      )
    }
    const sound = this.raw
      .get(bank)
      .then((data) => this.bus.ctx.decodeAudioData(data.slice(0)))
      .catch(() => {
        if (this.banks.get(bank) === sound) this.banks.delete(bank)
        this.raw.delete(bank)
        return null
      })
    this.banks.set(bank, sound)
    return sound
  }
  after(bank, id, delay, rival) {
    if (!this.enabled || !this.bus.ctx) return
    this.prepare(bank)
    const wait = Math.max(delay, this.until - this.bus.ctx.currentTime + 0.18)
    clearTimeout(this.followup)
    this.followup = setTimeout(() => this.say(bank, id, { priority: 2, rival }), wait * 1000)
  }
  // Beim Überspringen der Wiederholung zählt eine noch stumme Pointe
  // nicht als gehört. Auch die nächste Sportart behält ihren ersten Spruch.
  finishTail() {
    const tail = this.tail
    this.tail = null
    if (!tail || this.bus.ctx.currentTime < tail.start) return
    this.history.get(tail.key).take = tail.take
    this.recent.set(tail.line, tail.start)
    if (tail.bank !== 'finale') this.lastJoke = tail.start
  }
  stop() {
    this.finishTail()
    clearTimeout(this.followup)
    this.sequence++
    for (const source of this.active) {
      const time = this.bus.ctx.currentTime
      source.fade.gain.setTargetAtTime(0, time, 0.004)
      source.stop(time + 0.022)
    }
    this.active.clear()
    this.caption('')
    this.until = 0
    this.priority = 0
    this.loading = false
    this.bus.duck(false)
  }
  reset() {
    this.stop()
    this.lastAside = -Infinity
  }
  preview() {
    const samples = [
      ['bowling', 'nine'],
      ['golf', 'water'],
      ['tennis', 'double'],
      ['baseball', 'home'],
      ['boxing', 'rest'],
      ['finale', 'ted', 'duel30'],
      ['finale', 'diana', 'duel10'],
      ['finale', 'lara', 'duel21'],
      ['finale', 'martin', 'duel03'],
      ['bowling', 'lastStrike'],
      ['bowling', 'spare'],
      ['golf', 'putt'],
    ]
    const [bank, id, rival] = samples[this.previewIndex++ % samples.length]
    return this.say(bank, id, { preview: true, rival })
  }
  async say(
    bank,
    id,
    {
      priority = 1,
      brief = false,
      preview = false,
      delay = bank === 'bowling' ? 0.18 : 0.1,
      budget,
      rival,
    } = {},
  ) {
    const variants = clips[bank]?.[id],
      ctx = this.bus.ctx
    if (!variants || !ctx || !this.enabled) return false
    const personal = bank === 'finale' && clips.finale[rival]
    const now = ctx.currentTime,
      key = bank + '/' + (personal ? rival : id)
    const prior = this.history.get(key)
    const referee = priority === 3
    if (!preview && !referee) {
      if (priority === 0 && now - this.lastAside < 7) return false
      if (prior && now - prior.time < (priority === 0 ? 12 : 2)) return false
      if ((this.loading || now < this.until) && priority <= this.priority) return false
    }
    this.stop()
    this.priority = priority
    this.loading = true
    const seq = this.sequence
    const buffer = await this.prepare(bank)
    if (seq !== this.sequence) return false
    this.loading = false
    if (!this.enabled) return false
    if (!buffer || ctx.currentTime - now > (preview ? 10 : 1.15)) {
      if (preview) this.caption('Keine Hörprobe verfügbar. Bitte erneut versuchen.')
      return false
    }
    const time = ctx.currentTime
    const take = preview ? 0 : (prior?.take ?? -1) + 1
    const room = preview
      ? Infinity
      : (budget ?? speechWindow(bank, id, priority)) - (time - now) - delay
    const gap = bank === 'boxing' ? 0.22 : bank === 'finale' ? 0.34 : 0.26
    const tails = variants.slice(1)
    const rotate = (lines) => lines.map((_, i) => lines[(i + take) % lines.length])
    let choices = []
    if (
      this.bus.p.voice === 2 &&
      !brief &&
      (preview || bank === 'finale' || time - this.lastJoke >= 12)
    ) {
      choices = [...rotate(personal || []), ...rotate(tails)].filter(
        ([line]) => preview || time - (this.recent.get(line) ?? -Infinity) >= 60,
      )
    }
    const parts = selectLine(variants[0], choices, room, gap)
    if (!parts.length) {
      this.priority = 0
      return false
    }
    if (!preview) {
      this.history.set(key, { time, take: prior?.take ?? -1 })
      if (parts.length === 2) {
        this.tail = { bank, key, take, line: parts[1][0], start: time + delay + parts[0][2] + gap }
      }
      this.lastAside = time
    }
    this.bus.duck(true)
    this.caption(parts[0][0])
    let when = time + delay
    for (const [, offset, length] of parts) {
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.fade = ctx.createGain()
      source.connect(source.fade).connect(this.bus.voice)
      this.active.add(source)
      source.onended = () => {
        source.disconnect()
        source.fade.disconnect()
        this.active.delete(source)
        if (seq !== this.sequence) return
        // Die Pointe erst in der Sprechpause einblenden.
        if (this.active.size) {
          this.caption(parts.map((v) => v[0]).join(' '))
        } else {
          this.finishTail()
          this.until = 0
          this.bus.duck(false)
          this.caption('')
        }
      }
      source.start(when, offset, length)
      when += length + gap
    }
    this.until = when - gap
    return true
  }
}
