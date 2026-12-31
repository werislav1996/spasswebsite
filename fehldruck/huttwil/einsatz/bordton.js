// FEHLDRUCK benutzt seine zentrale Audiobank. Stimmen, Schallreflexionen,
// Einschläge, Anlauf und Abzug teilen damit Takt und Lautstärkeeinstellungen.
export function createAirSound(ctx) {
  const audio = ctx.fehlAudio
  if (!audio) return null
  const mute = () => ctx.muted || ctx.paused
  const loops = new Set()
  return {
    cue(name, at = null, detail) {
      if (!mute()) audio.play(name, at, detail)
    },
    shot(art, mode) {
      if (mute()) return
      const event = { type: 'shot', id: mode.id, air: art !== 'ground', bord: true, time: ctx.time }
      if (art === 'predator') event.predator = true
      else {
        event.acWaffe = mode.auto ? 'minigun' : mode.waffe
        if (art !== 'ac' && art !== 'ground') event.flug87 = art
      }
      audio.waffenton(event, ctx.time, false)
    },
    impact(kaliber, at = null, auto = false) {
      if (auto) kaliber = 'minigun'
      if (!mute()) audio.play('explode', at, { kaliber, klasse: kaliber === 'minigun' ? 1 : 3 })
    },
    enemy(id, from) {
      if (!mute()) audio.shot(id, false, from, ctx.time, '', false, from?.id)
      return true
    },
    loop(clip, level, pan, smooth, hz, rate, key) {
      if (mute()) return
      audio.fahrton(clip, level, pan, smooth, hz, rate, key)
      if (level) loops.add(key)
      else loops.delete(key)
    },
    silence() {
      for (const key of loops) audio.fahrton(null, 0, 0, 0.02, 18000, 1, key)
      loops.clear()
    },
  }
}
