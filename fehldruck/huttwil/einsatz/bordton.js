// Dieselben Samples, Takes, mechanischen Lagen und Triebwerkskurven wie im Werkhof.
// Gemeinsamer Puffer mit dem Arsenal, kein zweiter AudioContext für den Fernstand.
import { trefferArt } from '../../audio/treffer50.js'
import { triebwerk88 } from '../../werkhof-flugton88.js'
import { werkhofKlang } from '../../audio/werkhof83.js'
import { mischeEigenklang } from '../../audio/nahklang.js'
export function createAirSound(ctx, clip) {
  const counts = new Map(),
    beds = new Map()
  const volume = (ctx.options?.master ?? 0.82) * (ctx.options?.effects ?? 0.91)
  let last = -1,
    salvo = -1,
    bus
  function voice(id, vol, rate = 1, delay = 0, pan = 0, cutoff = 18000, loop = false, duration) {
    const ac = ctx.audioContext
    if (!ac || ctx.muted || ctx.paused || ac.state !== 'running') return
    const buffer = clip(id)
    if (!buffer) return
    if (!bus) {
      bus = ac.createDynamicsCompressor()
      bus.threshold.value = -12
      bus.ratio.value = 5
      bus.connect(ac.destination)
    }
    const src = ac.createBufferSource(),
      gain = ac.createGain(),
      filter = ac.createBiquadFilter()
    src.buffer = buffer
    src.loop = loop
    src.playbackRate.value = rate
    filter.frequency.value = cutoff
    gain.gain.value = vol * volume
    src.connect(filter).connect(gain)
    let stereo
    if ((loop || pan) && ac.createStereoPanner) {
      stereo = ac.createStereoPanner()
      stereo.pan.value = pan
      gain.connect(stereo).connect(bus)
    } else gain.connect(bus)
    const t = ac.currentTime + delay
    src.start(t)
    if (duration) src.stop(t + duration)
    return { src, gain, filter, pan: stereo }
  }
  function cue(name) {
    if (name === 'paper') name = 'paper0'
    if (werkhofKlang[name]) {
      for (const [id, delay, rate, vol, duration] of werkhofKlang[name])
        voice(id, vol, rate, delay, 0, 15000, false, duration)
    } else
      voice(
        name,
        { camera: 0.35, latch: 0.49, bord_treffer: 0.39, bord_abpraller: 0.21, raketenstart: 0.72 }[name] ??
          0.54,
      )
  }
  function shot(art, mode) {
    const { id = 'gatling', waffe } = mode
    if (!ctx.audioContext || ctx.muted) return
    const ac = ctx.audioContext,
      t = ac.currentTime
    const count = counts.get(id) || 0
    const name = id + (([0, 2, 1, 3][count % 4] + Math.floor(count / 4)) % 4)
    counts.set(id, count + 1)
    const small = waffe === 'minigun',
      heavy = waffe === 'schwer'
    if (!small) {
      if (art === 'predator') voice('airValve', 0.42, 0.81, 0, 0.08)
      else {
        voice('chainLoad', heavy ? 0.51 : 0.28, heavy ? 0.63 : 1.32, 0.07, -0.15)
        if (heavy) voice('stamp', 0.34, 0.65, 0.12, 0.14)
      }
    }
    const b = clip(name)
    if (b) mischeEigenklang(b, id, false)
    // Gleiche Kadenz, selbst wenn mehrere Impulse in einem Bild ankommen.
    const delay = small ? Math.max(0, Math.min(0.084, last + 0.03 - t)) : 0
    last = t + delay
    voice(name, id === 'gatling' ? 0.91 * 0.74 : 0.91, 1, delay)
  }
  function impact(key) {
    const t = ctx.audioContext?.currentTime
    if (t == null || ctx.muted) return
    const small = key === 'minigun',
      heavy = key === 'schwer',
      rocket = key === 'predator'
    if (small && t < salvo) return
    if (small) salvo = t + 0.08
    const rate = small ? 2.35 : heavy ? 0.69 : rocket ? 0.83 : 1.28
    voice('explode', small ? 0.14 : heavy ? 0.76 : rocket ? 0.64 : 0.43, rate, 0, 0, small ? 2500 : 5600)
    if (heavy || rocket) voice('afterShock', heavy ? 0.6 : 0.44, heavy ? 0.73 : 0.96, 0.12, 0, 1800)
    if (!small) voice('metal1', 0.18, rate * 0.79, 0.19, 0, 3100)
  }
  function loop(id, vol, pan, smooth, hz, rate, key) {
    let v = beds.get(key)
    const t = ctx.audioContext?.currentTime
    if (!vol || ctx.muted || ctx.paused) {
      if (v) {
        v.gain.gain.setTargetAtTime(0, t, 0.018)
        v.src.stop(t + 0.1)
        beds.delete(key)
      }
      return
    }
    if (!v) {
      v = voice(id, 0, rate, 0, pan, hz, true)
      if (!v) return
      beds.set(key, v)
    }
    v.gain.gain.setTargetAtTime(vol * volume, t, smooth)
    v.src.playbackRate.setTargetAtTime(rate, t, 0.022)
    v.filter.frequency.setTargetAtTime(hz, t, 0.02)
    v.pan?.pan.setTargetAtTime(pan, t, 0.05)
  }
  function update(id, pos, spin = 0) {
    if (!ctx.audioContext) return
    const a = id ? { optik: pos } : null
    triebwerk88({ p: ctx.player, hof: { zeit: ctx.time, luft: a, systeme: id ? { [id]: a } : {} } }, loop)
    loop('gatlingMotor', 0.49 * spin, 0.08, 0.012, 1700 + 5100 * spin, 0.27 + 0.9 * spin, 'spin')
  }
  function relative(at) {
    const eye = ctx.camera?.position ?? ctx.player
    const x = at.x - eye.x,
      z = at.z - eye.z,
      y = at.y - eye.y,
      d = Math.hypot(x, y, z)
    const m = ctx.camera?.matrixWorld?.elements
    return { d, pan: m ? Math.max(-1, Math.min(1, (x * m[0] + y * m[1] + z * m[2]) / Math.max(d, 1))) : 0 }
  }
  function enemy(id, from) {
    if (ctx.muted || !ctx.audioContext) return false
    const { d, pan } = relative(from)
    if (d > 550) return true
    const k = (counts.get(id) ?? 0) % 4
    counts.set(id, k + 1)
    const name = [id + k, id + '0', 'carbine' + k].find((key) => clip(key))
    if (!name) return false
    const big = ['m82', 'rocket', 'gl'].includes(id)
    return !!voice(
      name,
      (big ? 0.56 : 0.33) / (1 + d / 53),
      1,
      Math.min(0.22, d / 335),
      pan,
      2000 + 13500 / (1 + d / 65),
    )
  }
  let nextImpact = 0
  function hit(u, result) {
    if (!ctx.audioContext || ctx.time < nextImpact) return
    const { d, pan } = relative(u)
    if (d > 125) return
    nextImpact = ctx.time + 0.045
    const id = ctx.options?.gore === 'off' ? null : trefferArt(result)
    const level = 0.53 / (1 + d / 17)
    voice(id || 'stoffSchlag', level, 1, 0, pan)
    if (!u.hp) voice('koerperFall', level, 0.9, 0.32, pan)
  }
  function silence() {
    for (const key of beds.keys()) loop(null, 0, 0, 0, 0, 0, key)
  }
  return { shot, impact, cue, update, silence, loop, hit, enemy }
}
