// Kurzaufnahmen aus assets/audio/clips.js, Herkunft in assets/audio/CREDITS.txt.
// Pro Kontakt eine Materialschicht, mit leicht wechselndem Anschlag und Anschlagabstand.
const materials = [
  { hit: 'clunk', wall: 'relay' },
  { hit: 'switch', wall: 'relay' },
  { hit: 'paper', slide: 'paper' },
  { fire: 'step0', hit: 'clunk', wall: 'wood2' },
  { fire: 'crack', drop: 'clunk', water: 'water' },
  { fire: 'slide', hit: 'clink', wall: 'clink', drop: 'wood' },
  { hit: 'creak', step: 'step0 step1' },
  { aim: 'relay', go: 'bell', fire: 'crack' },
  { radio: 'switch', water: 'water', fire: 'crack' },
  { drop: 'slide', hit: 'wood wood2', slide: 'wood2' },
  { fire: 'wood2', wall: 'wood', hit: 'clink', drop: 'clunk' },
  { fire: 'creak', hit: 'wood', water: 'water', wall: 'crack', breeze: 'bird' },
  { snip: 'switch', aim: 'relay', spring: 'clunk' },
]
const home = { menu: 'switch', win: 'bell', catWin: 'purr', catLoss: 'mrr', cat: 'mew' }
const pitch = [1.35, 1.4, 1.18, 0.86, 0.68, 1.28, 1.1, 0.95, 0.89, 1.1, 0.84, 1.28, 1.15]

export class Foley {
  constructor(mix) {
    this.mix = mix
    this.clips = new Map()
    this.last = new Map()
    this.alternate = 0
  }
  prepare(scene) {
    this.last.clear()
    this.map = materials[scene] ?? home
    if (!this.mix.ctx || this.mix.settings.mute) return
    for (const names of Object.values(this.map))
      for (const name of names.split(' ')) {
        if (this.clips.has(name)) continue
        this.clips.set(name, null)
        fetch(new URL('../assets/ton/' + name + '.mp3', import.meta.url))
          .then((r) => {
            if (!r.ok) throw Error(name)
            return r.arrayBuffer()
          })
          .then((data) => this.mix.ctx.decodeAudioData(data))
          .then((b) => this.clips.set(name, b))
          .catch(() => this.clips.delete(name))
      }
  }
  strike(kind, power, pan) {
    const names = this.map?.[kind]
    if (!names || power < 0.055) return false
    const a = this.mix.ctx,
      t = a.currentTime
    const variants = names.split(' ')
    const name = variants.length === 1 ? names : variants[this.alternate++ % variants.length]
    const clip = this.clips.get(name)
    const gap = name === 'creak' ? 0.32 : kind === 'menu' ? 0.08 : 0.052
    if (!clip || t - (this.last.get(kind) ?? -1) < gap) return false
    this.last.set(kind, t)
    const cat = kind.startsWith('cat')
    const volume =
      kind === 'menu' ? 0.15 : kind === 'breeze' ? 0.095 : name === 'creak' ? 0.24 : cat ? 0.39 : 0.46
    const signal = this.mix.scene === 7 && kind === 'go'
    const rate = (pitch[this.mix.scene] ?? 1) * (signal ? 1 : 0.96 + 0.08 * Math.random())
    return this.mix.sample(
      clip,
      rate,
      volume * Math.min(1, Math.sqrt(power)),
      pan,
      cat ? 1.15 : kind === 'menu' ? 0.13 : 0.65,
      cat ? 'voice' : 'fx',
    )
  }
}
