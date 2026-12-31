import { fahrklang } from '../../swiss-fuhrpark.js'

// Der eigene Wagen nutzt die SWISSMAN-Mischung mit getrennten Ketten,
// Bremslast und Lenkeinschlag. Die Werkstattmotoren bleiben als räumliche
// Quelle für fremde Fahrzeuge und als Klangfarbe des eigenen Modells.
function cabin(ctx, v, c) {
  const vehicle = v && {
    id: v.id,
    kind: c.air ? 'heli' : c.tank ? 'tank' : 'car',
    speed: v.speed,
    steer: v.steer,
    antrieb: {
      last: v.throttle || 0,
      bremslicht: v.braking ? 1 : 0,
      lastL: v.speed + v.turn * 1.42,
      lastR: v.speed - v.turn * 1.42,
    },
    lafette: { rotor: v.power },
  }
  const sw = { seat: v?.id, ride: { flotte: v ? [vehicle] : [] } }
  fahrklang({ p: ctx.player, sw }, (clip, level, pan, smooth, hz, rate, key) => {
    const tone = v?.kind === 'Mi8' ? 0.84 : c?.btr ? 0.87 : 1
    ctx.airSound.loop(clip, level * (v?.power ?? 0), pan, smooth, hz, rate * tone, key)
  })
}

// Kurze nahtlose Motoraufnahmen werden einmal pro Bauart synthetisiert.
// Keine Autoplay-Kontexte. Ton läuft nur über den Audiokontext des Einsatzes.
const { sin, cos, PI, abs, min, max, hypot } = Math
const profiles = {
  // Blattschläge bzw. Zündfolge pro Sekunde, Grundton und mechanische Resonanz
  UH60: [17, 68, 433],
  Mi8: [16, 48, 369],
  Apache: [18, 72, 488],
  Humvee: [32, 64, 192],
  BTR80: [29, 58, 203],
  Steinbock: [23, 46, 161],
}
function sample(audio, kind, air) {
  const n = 24000,
    buffer = audio.createBuffer(1, n, n),
    data = buffer.getChannelData(0)
  const [rpm, freq, ring] = profiles[kind]
  let noise = 0
  for (let i = 0; i < n; i++) {
    const a = (2 * PI * i) / n
    const pulse = ((1 + cos(a * rpm)) / 2) ** (air ? 5 : 3)
    const low = sin(a * freq) + 0.44 * sin(a * freq * 2)
    const high = sin(a * ring + 0.4 * sin(a * 3))
    const grit = 2 * Math.random() - 1
    noise = noise * 0.87 + grit * 0.13
    data[i] = air
      ? 0.19 * low * (pulse + 0.29) + 0.035 * high + noise * (1.46 * pulse + 0.17) + grit * 0.026 * pulse
      : 0.22 * low * (pulse + 0.55) +
        0.061 * high +
        noise * (0.39 + 0.26 * pulse) +
        grit * (kind === 'Steinbock' ? 0.057 : 0.019) * pulse
  }
  return buffer
}
export function motoren(ctx) {
  const samples = new Map(),
    playing = new Map()
  let inside
  function stop(v) {
    if (v === inside) {
      cabin(ctx)
      inside = null
    }
    const a = playing.get(v)
    if (!a) return
    a.source.stop()
    a.source.disconnect()
    a.pan?.disconnect()
    a.gain.disconnect()
    playing.delete(v)
  }
  function tick(v, c, own) {
    const player = ctx.player,
      audio = ctx.audioContext
    const dx = v.x - player.x,
      dz = v.z - player.z
    const d = own ? 0 : hypot(dx, v.y - player.y, dz)
    if (!audio || ctx.muted || v.power < 0.015 || d > (c.air ? 315 : 125)) return stop(v)
    let voice = playing.get(v)
    if (voice && voice.source.context !== audio) (stop(v), (voice = null))
    if (!voice) {
      const source = audio.createBufferSource(),
        gain = audio.createGain(),
        pan = audio.createStereoPanner?.()
      if (!samples.has(v.kind)) samples.set(v.kind, sample(audio, v.kind, c.air))
      source.buffer = samples.get(v.kind)
      source.loop = true
      gain.gain.value = 0
      source.connect(gain)
      if (pan) {
        gain.connect(pan)
        pan.connect(audio.destination)
      } else gain.connect(audio.destination)
      source.start(0, Math.random())
      playing.set(v, (voice = { source, gain, pan }))
    }
    const canHear = own && ctx.airSound?.loop && ctx.phase === 'vehicle'
    if (canHear) {
      cabin(ctx, v, c)
      inside = v
    } else if (inside === v) {
      cabin(ctx)
      inside = null
    }
    const t = audio.currentTime
    const dt = ctx.time - (voice.time ?? ctx.time)
    const radial = dt > 0 && dt < 1 ? min(95, max(-95, (d - voice.distance) / dt)) : 0
    voice.distance = d
    voice.time = ctx.time
    const rev = abs(v.speed / c.top)
    const frequency = c.air ? 0.21 + 0.79 * v.power + rev * 0.048 : 0.6 + rev * 0.8
    const volume = ((c.air ? 0.31 : 0.28) * v.power) / (1 + (d / (c.air ? 38 : 14)) ** 1.55)
    voice.gain.gain.setTargetAtTime(volume * (canHear ? 0.36 : 1), t, 0.06)
    voice.source.playbackRate.setTargetAtTime(frequency * (343 / (343 + radial)), t, 0.1)
    if (voice.pan) {
      const lateral = (dx * cos(player.yaw) + dz * sin(player.yaw)) / max(2, d)
      voice.pan.pan.setTargetAtTime(own ? 0 : min(1, max(-1, lateral)), t, 0.09)
    }
  }
  return {
    tick,
    stop,
    stopAll: () => {
      for (const v of playing.keys()) stop(v)
    },
  }
}
