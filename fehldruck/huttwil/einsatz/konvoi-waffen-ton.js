// Kurze mechanische Einzelgeräusche und ein nahtloser Motorumlauf.
// Alle Signale entstehen lokal im Audiokontext des laufenden Einsatzes.
const { exp, sin, PI } = Math
const tau = 2 * PI
const rate = 24000
function sample(audio, id) {
  const motor = id === 'motor',
    open = id === 'open',
    latch = id === 'catch'
  const tube = id === 1,
    rotary = id === 2
  const length = motor ? 1 : open ? 0.45 : latch ? 0.22 : tube ? 0.62 : rotary ? 0.19 : 0.38
  const result = audio.createBuffer(1, Math.round(rate * length), rate)
  const data = result.getChannelData(0)
  let low = 0,
    mid = 0
  // Die Hülse trifft nach der Verschlussbewegung auf den Ring.
  const clink = (t) =>
    t < 0 ? 0 : exp(-63 * t) * (sin(tau * t * 1121) + 0.63 * sin(tau * t * 1819) + 2.1 * (mid - low))
  for (let i = 0; i < data.length; i++) {
    const t = i / rate,
      phase = tau * t,
      noise = 2 * Math.random() - 1
    low += 0.085 * (noise - low)
    mid += 0.38 * (noise - mid)
    if (motor) {
      data[i] =
        0.044 * sin(phase * 121 + 1.7 * sin(phase * 36)) +
        0.026 * sin(phase * 342) +
        0.06 * mid * (1 + sin(phase * 36))
    } else if (open || latch) {
      data[i] =
        0.085 * clink(t) +
        0.097 * clink(t - (open ? 0.24 : 0.056)) +
        (open ? 0.15 * (mid - low) * Math.max(0, sin(t * 13)) ** 2 : 0)
    } else {
      // Druckwelle, Auspuff und Nachhall werden getrennt gedämpft.
      const thump = sin(tau * ((tube ? 61 : rotary ? 122 : 87) * t + 1.8 * (1 - exp(-91 * t))))
      const tail = tube ? 10 : rotary ? 37 : 17
      const punch = (tube ? 0.52 : rotary ? 0.24 : 0.38) * thump * exp(-1.56 * tail * t)
      const snap = (tube ? mid : noise - low) * exp(-t * (rotary ? 82 : 101))
      const crack = low * exp(-tail * t) + (mid - low) * exp(-2.3 * tail * t)
      data[i] =
        punch +
        (rotary ? 0.27 : 0.45) * snap +
        (rotary ? 0.38 : 0.6) * crack +
        (rotary ? 0.018 : 0.033) * clink(t - (tube ? 0.26 : 0.087))
    }
  }
  return result
}

export function turretAudio(ctx) {
  const samples = new Map(),
    sources = new Set()
  let motor
  function play(id, delay = 0, rpm = 1) {
    const audio = ctx.audioContext
    if (!audio || ctx.muted) return
    if (!samples.has(id)) samples.set(id, sample(audio, id))
    const src = audio.createBufferSource()
    src.buffer = samples.get(id)
    src.loop = id === 'motor'
    src.playbackRate.value = src.loop
      ? 0.41
      : (0.96 + 0.08 * Math.random()) * (id === 2 ? 0.87 + rpm * 0.13 : 1)
    if (ctx.options && audio.createGain) {
      const gain = audio.createGain()
      gain.gain.value = ((ctx.options.master ?? 0.82) * (ctx.options.effects ?? 0.91)) / 0.75
      src.connect(gain)
      gain.connect(audio.destination)
    } else src.connect(audio.destination)
    sources.add(src)
    src.onended = () => {
      sources.delete(src)
      src.disconnect()
    }
    src.start(audio.currentTime + delay)
    return src
  }
  function spin(rpm) {
    if (!rpm || ctx.muted) {
      motor?.stop()
      motor = null
    } else {
      motor ??= play('motor')
      motor?.playbackRate.setTargetAtTime(0.38 + 0.85 * rpm, ctx.audioContext.currentTime, 0.044)
    }
  }
  function silence() {
    motor = null
    for (const src of sources) src.stop()
    sources.clear()
  }
  return { spin, play, silence }
}
