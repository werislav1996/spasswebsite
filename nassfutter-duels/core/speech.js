import { cues } from '../characters/cues.js'

// Only fixed captions from comments.js have an audio cue. A player's name never leaves the device.
export class Dialogue {
  constructor(mix) {
    this.mix = mix
    this.buffers = new Map()
    this.version = 0
    this.queue = []
  }

  get enabled() {
    const s = this.mix.settings
    return !!(
      (this.mix.ctx || this.mediaOnly) &&
      !this.mix.paused &&
      !s.mute &&
      s.speech &&
      s.voice &&
      s.master
    )
  }

  useMediaPlayer() {
    if (this.mediaOnly === undefined) {
      this.mediaOnly = typeof Audio !== 'undefined' && !!new Audio().canPlayType('audio/mpeg')
    }
  }

  // WebKit on Windows can play MP3 while omitting the Web Audio API.
  // Seek muted to avoid leaking the first sentence of a bank. Do not use fragment URLs.
  playMedia() {
    const line = this.queue.shift()
    if (!line || !this.enabled) return
    const player = new Audio()
    this.line = line
    this.source = player
    player.muted = true
    player.volume = (this.mix.settings.voice * this.mix.settings.master) / 10000
    player.onloadedmetadata = () => {
      if (this.source === player) player.currentTime = line.offset
    }
    player.onseeked = () => {
      if (this.source === player && Math.abs(player.currentTime - line.offset) < 0.15) player.muted = false
    }
    const finish = () => {
      if (this.source !== player) return
      this.releaseMedia()
      this.mediaNext = performance.now() + 200
    }
    player.onerror = player.onended = finish
    player.src = new URL('../assets/stimmen/' + line.bank + '.mp3', import.meta.url).href
    player.play().catch(finish)
  }

  releaseMedia() {
    const player = this.source
    this.source = null
    if (!player) return
    player.onloadedmetadata = player.onseeked = player.onerror = player.onended = null
    player.pause()
    player.removeAttribute('src')
    player.load()
  }

  updateMedia() {
    if (this.source) {
      if (this.source.currentTime >= this.line.offset + this.line.length) {
        this.releaseMedia()
        this.mediaNext = performance.now() + 200
      }
    } else if (this.queue.length && performance.now() >= this.mediaNext) this.playMedia()
  }

  load(bank) {
    const cached = this.buffers.get(bank)
    if (cached) {
      this.buffers.delete(bank)
      this.buffers.set(bank, cached)
      return cached
    }
    const request = fetch(new URL('../assets/stimmen/' + bank + '.mp3', import.meta.url))
      .then((response) => {
        if (!response.ok) throw Error(bank)
        return response.arrayBuffer()
      })
      .then((data) => this.mix.ctx.decodeAudioData(data))
      .catch(() => {
        if (this.buffers.get(bank) === request) this.buffers.delete(bank)
        return null
      })
    this.buffers.set(bank, request)
    if (this.buffers.size > 3) this.buffers.delete(this.buffers.keys().next().value)
    return request
  }

  stop() {
    this.version++
    this.queue = []
    if (this.mediaOnly) {
      this.releaseMedia()
      return
    }
    if (this.source) {
      const now = this.mix.ctx.currentTime
      this.envelope.gain.cancelScheduledValues(now)
      this.envelope.gain.setTargetAtTime(0, now, 0.005)
      this.source.stop(now + 0.025)
      this.source = null
      this.mix.mix()
    }
  }

  speak(lines, lead = 0.05) {
    this.stop()
    if (!this.enabled) return
    const ctx = this.mix.ctx
    for (const [id, text] of lines) {
      const cue = cues[id]?.[text]
      if (!cue) continue
      const [bank, offset, length] = cue
      this.queue.push({ id, text, bank, offset, length, buffer: ctx ? this.load(bank) : null })
    }
    if (this.mediaOnly) this.playMedia()
    else this.next(ctx.currentTime + lead)
  }

  async next(time) {
    const line = this.queue.shift()
    if (!line || !this.enabled) return
    const token = this.version
    const buffer = await line.buffer
    if (token !== this.version || !this.enabled) return
    const ctx = this.mix.ctx
    if (!buffer || line.offset + line.length > buffer.duration || ctx.currentTime - time > 2.5) {
      this.mix.voice(line.id)
      this.next(ctx.currentTime + 0.45)
      return
    }
    const src = ctx.createBufferSource()
    src.buffer = buffer
    const envelope = ctx.createGain()
    src.connect(envelope).connect(this.mix.bus.voice)
    this.envelope = envelope
    this.source = src
    this.start = Math.max(time, ctx.currentTime)
    this.line = line
    this.mix.mix()
    src.onended = () => {
      src.disconnect()
      envelope.disconnect()
      if (this.source !== src || this.version !== token) return
      this.source = null
      this.mix.mix()
      this.next(ctx.currentTime + 0.2)
    }
    src.start(this.start, line.offset, line.length)
  }

  // Follow the actual syllables of the decoded clip, even if the game runs at 30 Hz.
  energy(id) {
    if (this.mediaOnly || !this.source || this.line.id !== id) return 0
    const elapsed = this.mix.ctx.currentTime - this.start
    if (elapsed < 0 || elapsed > this.line.length) return 0
    const b = this.source.buffer,
      samples = b.getChannelData(0)
    const pos = Math.floor((this.line.offset + elapsed) * b.sampleRate)
    let sum = 0
    for (let i = -16; i < 16; i++) sum += Math.abs(samples[pos + i * 37] || 0)
    return Math.min(1, sum / 4)
  }
}
