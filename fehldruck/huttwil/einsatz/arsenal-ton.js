import { dampedKey } from '../../arsenalklang.js'
import { griff42 } from '../../audio/waffen42.js'

const alternativ = {
  lemat: 'lematSchrot',
  flare: 'flareAlt',
  rivet: 'rivetAlt',
  shield: 'shieldAlt',
  double: 'both',
  nail: 'pressure',
  bar: 'heave',
}
const mechanik = {
  senken: 'grip',
  anlegen: 'grip',
  shell: 'shellIn',
  magIn: 'insert',
  magOut: 'out',
  underInsert: 'shellIn',
  underMag: 'insert',
  underSwitch: 'switch',
  underClose: 'lock',
  underOpen: 'open',
  underPump: 'pumpBack',
  mode: 'click',
}

export function waffenton(ctx) {
  const spuren = new Map(),
    bestellt = new Set()
  let worker
  if (typeof Worker !== 'undefined') {
    worker = new Worker(new URL('./arsenal-ton-worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => spuren.set(data.name, data.samples)
  }
  function vorbereiten(id) {
    if (bestellt.has(id)) return
    bestellt.add(id)
    worker?.postMessage(id)
  }
  function ton(e) {
    const ac = ctx.audioContext
    if (!ac || ctx.muted || ac.state !== 'running') return
    const { id, action } = e
    const schuss = e.type === 'shot'
    if (schuss && e.zweit128) return true
    let name, pegel
    if (schuss) {
      const leise = e.silencer || id === 'vss' || id === 'vp9'
      const basis =
        e.variant === 'kurier' || e.variant === 'prisma'
          ? e.variant
          : e.salve128
            ? id + 'Both'
            : (e.alt && alternativ[id]) || id
      const ka = leise && (spuren.has(basis + 'Quiet0') ? basis + 'Quiet' : dampedKey(basis))
      const k = e.serial % 4
      name = [ka && ka + k, basis + k, id + k, leise ? 'quiet0' : 'sg5500', 'carbine0'].find((n) =>
        spuren.has(n),
      )
      pegel = leise ? 0.14 : e.load === 'subsonic' ? 0.22 : 0.38
    } else {
      const a = e.type === 'dry' ? 'dry' : action
      name = [griff42(e)?.clip, id + '_' + a, mechanik[a], a, 'frame_' + id, 'click'].find((n) =>
        spuren.has(n),
      )
      pegel = e.inspection ? 0.09 : 0.15
    }
    if (!name) return
    let b = spuren.get(name)
    if (b instanceof Float32Array) {
      const data = b
      b = ac.createBuffer(1, data.length, 32000)
      b.getChannelData(0).set(data)
      spuren.set(name, b)
    }
    const src = ac.createBufferSource(),
      gain = ac.createGain()
    src.buffer = b
    src.playbackRate.value = e.load === 'subsonic' ? 0.93 : 1
    gain.gain.value = pegel
    src.connect(gain).connect(ac.destination)
    src.start()
    return true
  }
  return { vorbereiten, ton }
}
